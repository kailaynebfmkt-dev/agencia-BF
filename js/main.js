import { sites } from './data.js';
import { contadores, clientes, depoimentos, exemploEssencial, faq } from './conteudo.js';
import { evento } from './rastreio.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

const el = (tag, props = {}, ...filhos) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...filhos.filter(Boolean));
  return n;
};
const externo = { target: '_blank', rel: 'noopener' };

/* ---------- Origem do visitante (UTM) ---------- */
// Guarda a primeira entrada da visita, para não perder a campanha se a página recarregar.
function origem() {
  const q = new URLSearchParams(location.search);
  const atual = {
    utm_source: q.get('utm_source') || '', utm_medium: q.get('utm_medium') || '',
    utm_campaign: q.get('utm_campaign') || '', utm_content: q.get('utm_content') || '',
    url_origem: location.href, referrer: document.referrer || '',
  };
  try {
    const salvo = JSON.parse(sessionStorage.getItem('bf-origem'));
    if (salvo && !q.get('utm_source')) return salvo;
    sessionStorage.setItem('bf-origem', JSON.stringify(atual));
  } catch {}
  return atual;
}
const dadosOrigem = origem();

/* ---------- Conteúdo ---------- */
function montarConteudo() {
  $('#contadores').append(...contadores.map((c) => el('li', {}, el('b', { textContent: c.numero }), el('span', { textContent: c.rotulo }))));
  $('#clientes').append(...clientes.map((c) => el('li', {}, c.logo
    ? el('img', { src: c.logo, alt: c.nome, loading: 'lazy', decoding: 'async' })
    : el('span', { textContent: c.nome }))));
  $('#depoimentos').append(...depoimentos.map((d) => el('figure', {},
    el('blockquote', { textContent: `“${d.texto}”` }),
    el('figcaption', { textContent: `${d.nome} · ${d.empresa}` }))));
  $('#faq-lista').append(...faq.map((f) => el('details', { name: 'faq' }, el('summary', { textContent: f.p }), el('p', { textContent: f.r }))));

  const ex = $('#exemplo-essencial');
  if (exemploEssencial.url) {
    ex.append(el('a', { className: 'exemplo', href: exemploEssencial.url, ...externo },
      exemploEssencial.imagem && el('img', { src: exemploEssencial.imagem, alt: `Site ${exemploEssencial.nome}`, loading: 'lazy' }),
      el('span', { textContent: `Abrir ${exemploEssencial.nome}` })));
  } else {
    ex.append(el('div', { className: 'exemplo exemplo-vazio' }, el('span', { textContent: '[Exemplo real do Site Essencial]' })));
  }

  // Nível 2: sites reais. O vídeo de prévia só carrega com mouse em cima (computador).
  const temMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  $('#vitrine').append(...sites.map((s) => {
    const midia = el('span', { className: 'vitrine-midia' },
      el('img', { src: s.imagem, alt: `Site ${s.nome}`, width: 800, height: 500, loading: 'lazy', decoding: 'async' }));
    const a = el('a', { href: s.url, ...externo }, midia, el('b', { textContent: s.nome }), el('small', { textContent: s.tipo }));
    if (temMouse && !reduce && s.video) {
      let v;
      a.addEventListener('pointerenter', () => {
        v ||= midia.appendChild(el('video', { src: s.video, muted: true, loop: true, playsInline: true }));
        v.hidden = false; v.play().catch(() => {});
      });
      a.addEventListener('pointerleave', () => { if (v) { v.pause(); v.hidden = true; } });
    }
    return el('li', {}, a);
  }));
}

/* ---------- Visual de cinema ---------- */
function poltronas() {
  const svg = $('.seats');
  const seat = (x, y, s, fill, rim) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="9" y="0" width="52" height="66" rx="20" fill="${fill}"/><rect x="0" y="34" width="13" height="50" rx="6" fill="${fill}"/><rect x="57" y="34" width="13" height="50" rx="6" fill="${fill}"/><path d="M13 12Q35 -2 57 12" fill="none" stroke="${rim}" stroke-width="2" stroke-linecap="round"/></g>`;
  let out = '';
  for (let i = -1; i < 21; i++) out += seat(i * 74 + 10, 50, 0.78, '#1d0b27', 'rgba(146,38,169,.35)');
  for (let i = -1; i < 17; i++) out += seat(i * 92 - 16, 88, 1, '#14081c', 'rgba(196,107,219,.5)');
  svg.innerHTML = out;
}

function rolagem() {
  const nav = $('#nav');
  const wa = $('.wa-float');
  const naNav = () => nav.classList.toggle('is-solid', scrollY > 40);
  naNav(); addEventListener('scroll', naNav, { passive: true });
  if (!('IntersectionObserver' in window)) { wa.classList.add('is-visible'); return; }

  // o botão flutuante some no hero e sobre o formulário (para não cobrir os campos)
  const visiveis = new Set();
  const obs = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
    wa.classList.toggle('is-visible', !visiveis.size);
  });
  obs.observe($('.hero')); obs.observe($('#previa'));

  if (reduce) return;
  const entra = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visto'); entra.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  // só esconde o que está abaixo da tela: nada pisca nem fica invisível se algo falhar
  $$('.reveal').forEach((n) => { if (n.getBoundingClientRect().top > innerHeight) { n.classList.add('oculto'); entra.observe(n); } });
}

/* ---------- Formulário ---------- */
const mascara = (v) => {
  let d = v.replace(/\D/g, '');
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2); // preenchimento automático com +55
  d = d.slice(0, 11);
  if (d.length <= 2) return d && `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

function formulario() {
  const form = $('#form-lead');
  const erro = $('#form-erro');
  const botao = $('button[type="submit"]', form);
  const tel = form.elements.whatsapp;
  tel.maxLength = 20;
  tel.addEventListener('input', () => { tel.value = mascara(tel.value); tel.setCustomValidity(''); });

  $$('[data-tipo]').forEach((a) => a.addEventListener('click', () => {
    const r = $$('input[name="tipo_previa"]', form).find((i) => i.value === a.dataset.tipo);
    if (r) r.checked = true;
  }));

  const falhar = (msg, campo) => {
    erro.textContent = msg; erro.hidden = false;
    campo?.focus();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    erro.hidden = true;
    const d = Object.fromEntries(new FormData(form));
    for (const [nome, rotulo] of [['nome', 'seu nome completo'], ['whatsapp', 'seu WhatsApp'], ['empresa', 'o nome da empresa'], ['cidade', 'a cidade']]) {
      if (!String(d[nome] || '').trim()) return falhar(`Preencha ${rotulo}.`, form.elements[nome]);
    }
    if (d.whatsapp.replace(/\D/g, '').length !== 11) return falhar('Confira o WhatsApp: DDD + 9 dígitos.', tel);
    if (d.email && !form.elements.email.checkValidity()) return falhar('Confira o e-mail.', form.elements.email);
    if (!d.tipo_previa) return falhar('Escolha o tipo de Prévia.', form.elements.tipo_previa[0]);
    if (!d.consentimento) return falhar('Marque a autorização de contato para enviar.', form.elements.consentimento);

    botao.disabled = true; botao.textContent = 'Enviando…';
    try {
      const r = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...d, ...dadosOrigem, consentimento: true }),
      });
      const corpo = await r.json().catch(() => ({}));
      if (!r.ok || !corpo.ok) throw new Error(corpo.erro || '');
      if (!d.website) evento('Lead');
      const msg = `Oi! Acabei de pedir minha Prévia gratuita pelo site. Minha empresa é ${d.empresa.trim()}.`;
      $('#obrigado-wa').href = `https://wa.me/5551999871257?text=${encodeURIComponent(msg)}`;
      form.hidden = true;
      const ok = $('#obrigado');
      ok.hidden = false; ok.focus({ preventScroll: true });
      ok.scrollIntoView({ block: 'center' });
    } catch (ex) {
      botao.disabled = false; botao.textContent = 'Quero minha Prévia gratuita';
      falhar(ex.message && ex.name !== 'TypeError' ? ex.message : 'Não conseguimos enviar agora. Tente de novo ou chame a gente no WhatsApp (51) 99987-1257.');
    }
  });
}

/* ---------- Início ---------- */
document.addEventListener('click', (e) => {
  if (e.target.closest('a[href^="https://wa.me/"]')) evento('Contact');
});
montarConteudo();
poltronas();
formulario();
rolagem();
