// Painel de leads. A proteção real está no banco (RLS) e em /api/users, não neste arquivo.

// Para mudar os status, altere aqui E no "check" da tabela leads (supabase/schema.sql).
const STATUS = {
  novo: ['Novo', '#2563eb'],
  contato: ['Entrei em contato', '#7c3aed'],
  conversando: ['Conversando', '#b45309'],
  reuniao: ['Reunião marcada', '#be185d'],
  previa: ['Prévia enviada', '#0e7490'],
  proposta: ['Proposta enviada', '#4338ca'],
  fechado: ['Fechado', '#15803d'],
  perdido: ['Perdido', '#52525b'],
};
const PAPEIS = { admin: 'Admin', equipe: 'Equipe' };

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...filhos) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...filhos.filter((f) => f !== null && f !== undefined));
  return n;
};
const dataHora = (iso) => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const diaLocal = (data) => { const d = new Date(data); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const semAcento = (s) => String(s || '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const rotulo = (s) => STATUS[s]?.[0] || s;
const telefone = (n) => n.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
const origem = (l) => [l.utm_source, l.utm_medium, l.utm_campaign, l.utm_content].filter(Boolean).join(' / ') || 'Direto';

// o link de convite / recuperação chega no endereço; leia antes que o Supabase o limpe
const hash = new URLSearchParams(location.hash.slice(1));
let precisaSenha = ['invite', 'recovery'].includes(hash.get('type'));
const erroLink = hash.get('error_description');

let db;
let leads = [];
let aberto = null;
let eu = null; // perfil de quem está logado

function avisar(msg) {
  const a = $('#aviso');
  a.textContent = msg || ''; a.hidden = !msg;
  if (msg) a.scrollIntoView({ block: 'nearest' });
}

/* ---------- Leads ---------- */
function seletorStatus(lead) {
  const s = el('select', { className: 'status', ariaLabel: `Status de ${lead.nome}` },
    ...Object.entries(STATUS).map(([v, [r]]) => el('option', { value: v, textContent: r })));
  s.value = lead.status;
  s.style.setProperty('--cor', STATUS[lead.status]?.[1] || '#52525b');
  s.addEventListener('change', async () => {
    const antes = lead.status;
    s.disabled = true;
    const { data, error } = await db.from('leads').update({ status: s.value }).eq('id', lead.id).select('id');
    s.disabled = false;
    if (error || !data?.length) { s.value = antes; return avisar('Não foi possível mudar o status.'); }
    avisar('');
    lead.status = s.value;
    desenhar();
    if (aberto === lead) { $('#d-status').replaceChildren(seletorStatus(lead)); carregarHistorico(lead); }
  });
  return s;
}

function filtrados() {
  const f = Object.fromEntries(new FormData($('#filtros')));
  const busca = semAcento(f.busca).trim();
  return leads.filter((l) =>
    (!busca || semAcento(`${l.nome} ${l.empresa}`).includes(busca)) &&
    (!f.status || l.status === f.status) &&
    (!f.tipo || l.tipo_previa === f.tipo) &&
    (!f.invest || l.investimento === f.invest) &&
    (!f.cidade || semAcento(l.cidade).trim() === f.cidade) &&
    (!f.de || diaLocal(l.criado_em) >= f.de) &&
    (!f.ate || diaLocal(l.criado_em) <= f.ate));
}

function desenhar() {
  const hoje = diaLocal(Date.now());
  const caixa = (n, texto, cor) => {
    const li = el('li', {}, el('b', { textContent: n }), el('span', { textContent: texto }));
    if (cor) li.style.setProperty('--cor', cor);
    return li;
  };
  $('#contadores').replaceChildren(
    caixa(leads.length, 'Total de leads'),
    caixa(leads.filter((l) => diaLocal(l.criado_em) === hoje).length, 'Novos hoje'),
    ...Object.entries(STATUS).map(([v, [r, cor]]) => caixa(leads.filter((l) => l.status === v).length, r, cor)));

  // a lista de cidades vem dos próprios leads (sem repetir por acento ou maiúscula)
  const cidades = new Map(leads.map((l) => [semAcento(l.cidade).trim(), l.cidade.trim()]));
  const campoCidade = $('#filtros [name="cidade"]');
  const escolhida = campoCidade.value;
  campoCidade.replaceChildren(el('option', { value: '', textContent: 'Todas' }),
    ...[...cidades].sort((a, b) => a[0].localeCompare(b[0])).map(([value, textContent]) => el('option', { value, textContent })));
  campoCidade.value = cidades.has(escolhida) ? escolhida : '';

  for (const [campo, coluna] of [['tipo', 'tipo_previa'], ['invest', 'investimento']]) {
    const select = $(`#filtros [name="${campo}"]`);
    const ja = new Set([...select.options].map((o) => o.value));
    for (const v of new Set(leads.map((l) => l[coluna]))) if (v && !ja.has(v)) select.append(el('option', { value: v, textContent: v }));
  }

  const lista = filtrados();
  $('#vazio').hidden = lista.length > 0;
  $('#linhas').replaceChildren(...lista.map(cartao));
}

const dado = (rotulo, valor) => el('div', {}, el('dt', { textContent: rotulo }), el('dd', {}, valor || 'Não informado'));

// botão grande de contato (WhatsApp ou Instagram)
function contato(titulo, texto, href) {
  if (!href) return el('span', { className: 'contato vazio-contato' }, el('small', { textContent: titulo }), el('b', { textContent: 'Não informado' }));
  return el('a', { className: 'contato', href, target: '_blank', rel: 'noopener' }, el('small', { textContent: titulo }), el('b', { textContent: texto }));
}
const contatos = (l) => el('div', { className: 'contatos' },
  contato('WhatsApp', telefone(l.whatsapp), `https://wa.me/55${l.whatsapp.replace(/\D/g, '')}`),
  contato('Instagram da empresa', `@${l.instagram}`, l.instagram ? `https://www.instagram.com/${encodeURIComponent(l.instagram)}/` : ''));

function cartao(l) {
  const mais = el('button', { type: 'button', className: 'ver', textContent: 'Ver detalhes e anotações' });
  mais.addEventListener('click', () => abrir(l));
  return el('li', { className: 'lead' },
    el('header', {},
      el('div', {},
        el('h2', { textContent: l.empresa }),
        el('p', { textContent: `${l.nome} · ${l.cidade}` }),
        el('small', { textContent: `Recebido em ${dataHora(l.criado_em)}` })),
      seletorStatus(l)),
    contatos(l),
    el('dl', {},
      dado('Formato da Prévia', l.tipo_previa), dado('Quer investir', l.investimento),
      dado('Fotos e vídeos', l.fotos_videos), dado('Ramo', l.ramo),
      dado('Já tem site?', l.tem_site), dado('Origem', origem(l))),
    l.mensagem ? el('p', { className: 'recado', textContent: l.mensagem }) : null,
    mais);
}

const COLUNAS = [
  ['Data', (l) => dataHora(l.criado_em)], ['Nome', (l) => l.nome], ['WhatsApp', (l) => telefone(l.whatsapp)], ['E-mail', (l) => l.email],
  ['Empresa', (l) => l.empresa], ['Ramo', (l) => l.ramo], ['Instagram', (l) => l.instagram], ['Cidade', (l) => l.cidade],
  ['Já tem site', (l) => l.tem_site], ['Formato da Prévia', (l) => l.tipo_previa], ['Fotos e vídeos', (l) => l.fotos_videos],
  ['Investimento', (l) => l.investimento], ['Mensagem', (l) => l.mensagem], ['Status', (l) => rotulo(l.status)],
  ['utm_source', (l) => l.utm_source], ['utm_medium', (l) => l.utm_medium], ['utm_campaign', (l) => l.utm_campaign],
  ['utm_content', (l) => l.utm_content], ['Página de entrada', (l) => l.url_origem], ['Veio de', (l) => l.referrer],
];

// exporta o que está filtrado na tela
function exportarCsv() {
  const celula = (v) => {
    let t = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`; // impede que o Excel execute fórmulas vindas do formulário
    return `"${t.replace(/"/g, '""')}"`;
  };
  const linhas = [COLUNAS.map(([c]) => c), ...filtrados().map((l) => COLUNAS.map(([, f]) => f(l)))];
  const csv = '﻿' + linhas.map((l) => l.map(celula).join(';')).join('\r\n');
  const a = el('a', { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), download: `leads-agencia-bf-${diaLocal(Date.now())}.csv` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function listaDoLead(tabela, lead, alvo, vazio, item) {
  const { data, error } = await db.from(tabela).select('*').eq('lead_id', lead.id).order('criado_em', { ascending: false });
  if (aberto !== lead) return;
  $(alvo).replaceChildren(...(error ? [el('li', { textContent: 'Não foi possível carregar.' })]
    : data.length ? data.map(item) : [el('li', { textContent: vazio })]));
}
const assinatura = (quando, quem) => el('small', { textContent: `${dataHora(quando)} · ${quem || 'sem autor'}` });
const carregarNotas = (lead) => listaDoLead('lead_notes', lead, '#d-notas', 'Nenhuma anotação ainda.',
  (n) => el('li', {}, assinatura(n.criado_em, n.autor_nome), el('p', { textContent: n.texto })));
const carregarHistorico = (lead) => listaDoLead('lead_status_history', lead, '#d-historico', 'O status ainda não foi alterado.',
  (h) => el('li', {}, assinatura(h.criado_em, h.usuario_nome), el('p', { textContent: `${rotulo(h.de)} → ${rotulo(h.para)}` })));

function abrir(l) {
  aberto = l;
  $('#d-titulo').textContent = `${l.empresa} · ${l.nome}`;
  $('#d-status').replaceChildren(seletorStatus(l));
  const bloco = (titulo, campos) => el('section', {}, el('h3', { textContent: titulo }),
    el('dl', {}, ...campos.map(([r, v]) => dado(r, v))));
  $('#d-dados').replaceChildren(
    contatos(l),
    bloco('Contato e empresa', [['Nome', l.nome], ['E-mail', l.email ? el('a', { href: `mailto:${l.email}`, textContent: l.email }) : ''],
      ['Empresa', l.empresa], ['Ramo', l.ramo], ['Cidade', l.cidade], ['Já tem site?', l.tem_site]]),
    bloco('O que pediu', [['Formato da Prévia', l.tipo_previa], ['Quer investir', l.investimento], ['Fotos e vídeos', l.fotos_videos],
      ['Mensagem', l.mensagem], ['Autorizou contato', l.consentimento ? 'Sim' : 'Não'], ['Recebido em', dataHora(l.criado_em)]]),
    bloco('De onde veio', [['utm_source', l.utm_source], ['utm_medium', l.utm_medium], ['utm_campaign', l.utm_campaign],
      ['utm_content', l.utm_content], ['Página de entrada', l.url_origem], ['Veio de', l.referrer]]));
  $('#d-form').reset();
  for (const id of ['#d-notas', '#d-historico']) $(id).replaceChildren(el('li', { textContent: 'Carregando…' }));
  $('#detalhe').showModal();
  carregarNotas(l);
  carregarHistorico(l);
}

async function carregar() {
  const todos = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await db.from('leads').select('*').order('criado_em', { ascending: false }).range(de, de + 999);
    if (error) return avisar('Não foi possível carregar os leads.');
    todos.push(...data);
    if (data.length < 1000) break;
  }
  avisar('');
  leads = todos;
  desenhar();
}

/* ---------- Usuários (só Admin) ---------- */
async function apiUsuarios(metodo, corpo) {
  const { data: { session } } = await db.auth.getSession();
  const r = await fetch('/api/users', {
    method: metodo,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` },
    body: corpo && JSON.stringify(corpo),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.erro || 'Não foi possível concluir.');
  return j;
}

async function carregarUsuarios() {
  try {
    const { usuarios } = await apiUsuarios('GET');
    $('#usuarios').replaceChildren(...usuarios.map((u) => {
      let acao = el('small', { textContent: 'você' });
      if (u.id !== eu.id) {
        acao = el('button', { type: 'button', textContent: 'Remover acesso' });
        acao.addEventListener('click', async () => {
          if (!window.confirm(`Remover o acesso de ${u.nome} (${u.email})?`)) return;
          try { await apiUsuarios('DELETE', { id: u.id }); avisar(''); carregarUsuarios(); } catch (e) { avisar(e.message); }
        });
      }
      return el('tr', {}, ...[u.nome, u.email, PAPEIS[u.papel], acao].map((c) => el('td', {}, c)));
    }));
  } catch (e) { avisar(e.message); }
}

function trocarAba(aba) {
  document.querySelectorAll('[data-aba]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.aba === aba)));
  $('#sec-leads').hidden = aba !== 'leads';
  $('#sec-usuarios').hidden = aba !== 'usuarios';
  avisar('');
  if (aba === 'usuarios') carregarUsuarios(); else carregar();
}

/* ---------- Acesso ---------- */
async function mostrar(session) {
  const tela = (id) => ['#login', '#nova-senha', '#painel'].forEach((s) => { $(s).hidden = s !== id; });
  if (!session) {
    leads = []; aberto = null; eu = null;
    $('#detalhe').close();
    ['#linhas', '#usuarios', '#d-dados', '#d-notas', '#d-historico', '#contadores'].forEach((s) => $(s).replaceChildren());
    return tela('#login');
  }
  if (precisaSenha) return tela('#nova-senha');
  if (eu?.id === session.user.id) return;
  const { data, error } = await db.from('profiles').select('id,nome,papel').eq('id', session.user.id).maybeSingle();
  if (error || !data) {
    await db.auth.signOut();
    return avisar('Este usuário não tem acesso ao painel.');
  }
  eu = data;
  $('#quem').textContent = `${eu.nome} (${PAPEIS[eu.papel]})`;
  $('#aba-usuarios').hidden = eu.papel !== 'admin';
  tela('#painel');
  trocarAba('leads');
}

async function iniciar() {
  const opcoes = (nome, lista) => $(`#filtros [name="${nome}"]`).append(...lista.map(([value, textContent]) => el('option', { value, textContent })));
  const par = (l) => l.map((v) => [v, v]);
  opcoes('status', Object.entries(STATUS).map(([v, [r]]) => [v, r]));
  opcoes('tipo', par(['Site Essencial', 'Site Cinematográfico', 'Sistema Web', 'Quero ajuda para escolher']));
  opcoes('invest', par(['Até R$ 1.000', 'R$ 1.000 a R$ 2.000', 'R$ 2.000 a R$ 4.000', 'Acima de R$ 4.000', 'Ainda não sei']));

  const cfg = await fetch('/api/config').then((r) => r.json()).catch(() => ({}));
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return avisar('Supabase não configurado: defina SUPABASE_URL e SUPABASE_ANON_KEY na Vercel.');
  db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);

  $('#login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    avisar('');
    const { error } = await db.auth.signInWithPassword({ email: f.email.value, password: f.senha.value });
    if (error) return avisar('E-mail ou senha incorretos.');
    f.reset();
  });
  $('#esqueci').addEventListener('click', async () => {
    const email = $('#login').email.value.trim();
    if (!email) return avisar('Digite seu e-mail no campo acima e clique de novo.');
    await db.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/admin` });
    avisar('Se este e-mail tiver acesso, você receberá um link para criar uma nova senha.');
  });
  $('#nova-senha').addEventListener('submit', async (e) => {
    e.preventDefault();
    const { error } = await db.auth.updateUser({ password: e.target.senha.value });
    if (error) return avisar('Não foi possível salvar a senha. Use pelo menos 8 caracteres.');
    precisaSenha = false;
    e.target.reset(); avisar('');
    const { data: { session } } = await db.auth.getSession();
    mostrar(session);
  });

  // no celular os filtros começam fechados; em tela larga ficam sempre abertos
  const larga = matchMedia('(min-width: 700px)');
  const ajustarFiltros = () => { $('#caixa-filtros').open = larga.matches; };
  larga.addEventListener('change', ajustarFiltros);
  ajustarFiltros();
  $('#sair').addEventListener('click', () => db.auth.signOut());
  document.querySelectorAll('[data-aba]').forEach((b) => b.addEventListener('click', () => trocarAba(b.dataset.aba)));
  $('#atualizar').addEventListener('click', carregar);
  $('#exportar').addEventListener('click', exportarCsv);
  $('#filtros').addEventListener('input', desenhar);
  $('#filtros').addEventListener('submit', (e) => e.preventDefault());
  $('#filtros').addEventListener('reset', () => setTimeout(desenhar));
  $('#convite').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const botao = f.querySelector('button');
    botao.disabled = true;
    try {
      await apiUsuarios('POST', Object.fromEntries(new FormData(f)));
      f.reset(); avisar('Convite enviado por e-mail.');
      carregarUsuarios();
    } catch (ex) { avisar(ex.message); }
    botao.disabled = false;
  });
  $('#d-fechar').addEventListener('click', () => $('#detalhe').close());
  $('#d-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const lead = aberto;
    const texto = form.texto.value.trim();
    if (!texto || !lead) return;
    const botao = form.querySelector('button');
    botao.disabled = true;
    const { error } = await db.from('lead_notes').insert({ lead_id: lead.id, texto });
    botao.disabled = false;
    if (error) return window.alert('Não foi possível salvar a anotação.');
    form.reset();
    carregarNotas(lead);
  });

  if (erroLink) avisar('O link expirou ou já foi usado. Peça um novo em "Esqueci minha senha".');
  // não chame o banco dentro do callback do Supabase: adia para o próximo ciclo
  db.auth.onAuthStateChange((ev, session) => {
    if (ev === 'PASSWORD_RECOVERY') precisaSenha = true;
    setTimeout(() => mostrar(session));
  });
}

iniciar();
