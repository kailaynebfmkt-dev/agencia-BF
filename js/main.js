import { contadores, depoimentos, exemplos, faq } from './conteudo.js';
import { evento } from './rastreio.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const temMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
const economia = navigator.connection?.saveData === true;
const temObs = 'IntersectionObserver' in window;
document.documentElement.classList.add('js');

const el = (tag, props = {}, ...filhos) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...filhos.filter(Boolean));
  return n;
};
const video = (src, poster) => el('video', { src, poster: poster || '', muted: true, loop: true, playsInline: true, preload: 'none' });

/* Vídeos só tocam enquanto estão na tela */
const tocador = temObs ? new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
}), { threshold: 0.2 }) : null;

/* ---------- Origem do visitante (UTM) ---------- */
function origem() {
  const q = new URLSearchParams(location.search);
  const atual = {
    utm_source: q.get('utm_source') || '', utm_medium: q.get('utm_medium') || '',
    utm_campaign: q.get('utm_campaign') || '', utm_content: q.get('utm_content') || '',
    fbclid: q.get('fbclid') || '',
    url_origem: location.href, referrer: document.referrer || '',
  };
  try {
    const salvo = JSON.parse(sessionStorage.getItem('bf-origem'));
    // um novo clique em anúncio substitui a origem salva; sem parâmetros, mantém
    const temCampanha = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'fbclid'].some((p) => q.get(p));
    if (salvo && !temCampanha) return salvo;
    sessionStorage.setItem('bf-origem', JSON.stringify(atual));
  } catch {}
  return atual;
}
const dadosOrigem = origem();

/* ---------- Conteúdo editável ---------- */
function prova() {
  $('#contadores').append(...contadores.map((c) => el('li', {},
    el('b', { textContent: c.numero }), el('span', { textContent: c.rotulo }))));

  $('#depoimentos').append(...depoimentos.map((d) => el('figure', { className: d.print ? 'revelar print' : 'revelar' },
    d.print
      ? el('img', { src: d.print, alt: `Depoimento: ${d.texto}`, width: d.largura, height: d.altura, loading: 'lazy', decoding: 'async' })
      : el('blockquote', { textContent: `“${d.texto}”` }),
    d.nome && el('figcaption', { textContent: [d.nome, d.empresa].filter(Boolean).join(' · ') }))));
}

/* contagem suave; valores com XX ficam como estão */
function contar() {
  if (reduz || !temObs) return;
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    obs.unobserve(e.target);
    const final = e.target.textContent;
    const m = final.match(/^(\D*)(\d[\d.]*)(.*)$/);
    if (!m) return;
    const t0 = performance.now();
    const passo = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 1600));
      const n = Math.round(Number(m[2].replace(/\./g, '')) * (1 - (1 - k) ** 3));
      e.target.textContent = `${m[1]}${n.toLocaleString('pt-BR')}${m[3]}`;
      if (k < 1) requestAnimationFrame(passo); else e.target.textContent = final;
    };
    requestAnimationFrame(passo);
  }), { threshold: 0.6 });
  $$('#contadores b').forEach((b) => obs.observe(b));
}

function perguntas() {
  $('#faq-lista').append(...faq.map((f, i) => {
    const resposta = el('div', { className: 'resposta', id: `r${i}` }, el('div', {}, el('p', { textContent: f.r })));
    const botao = el('button', { type: 'button', textContent: f.p });
    botao.setAttribute('aria-expanded', 'false');
    botao.setAttribute('aria-controls', `r${i}`);
    const caixa = el('div', { className: 'pergunta' }, el('h3', {}, botao), resposta);
    botao.addEventListener('click', () => {
      const abre = !caixa.classList.contains('aberta');
      caixa.classList.toggle('aberta', abre);
      botao.setAttribute('aria-expanded', String(abre));
    });
    return caixa;
  }));
}

/* ---------- Os três formatos ---------- */
const PRIORIDADE = { clinica: 0, imobiliaria: 1 };

/* grade com todos os sites cinematográficos, aberta por botão */
function verTodos(bloco, lista) {
  const grade = el('ul', { className: 'todos', id: 'todos-sites', hidden: true }, ...lista.map((ex) =>
    el('li', {}, el('a', { href: ex.url, target: '_blank', rel: 'noopener' },
      el('img', { src: ex.note, alt: '', loading: 'lazy', decoding: 'async', width: 800, height: 500 }),
      el('b', { textContent: ex.nome }), el('span', { textContent: 'Abrir site' })))));
  const botao = el('button', { type: 'button', className: 'btn btn-linha ver-todos', textContent: `Ver todos os ${lista.length} sites` });
  botao.setAttribute('aria-expanded', 'false');
  botao.setAttribute('aria-controls', 'todos-sites');
  botao.addEventListener('click', () => {
    grade.hidden = !grade.hidden;
    botao.setAttribute('aria-expanded', String(!grade.hidden));
    botao.textContent = grade.hidden ? `Ver todos os ${lista.length} sites` : 'Fechar a lista';
  });
  $('.formato-cena', bloco).append(botao);
  bloco.append(grade);
}

function formatos() {
  $$('.formato').forEach((bloco) => {
    const lista = [...(exemplos[bloco.dataset.formato] || [])]
      .sort((a, b) => (PRIORIDADE[a.segmento] ?? 2) - (PRIORIDADE[b.segmento] ?? 2));
    const note = $('.note-tela', bloco);
    const fone = $('.fone', bloco);
    const tela = $('.fone-tela', bloco);
    const seletor = $('.seletor', bloco);
    const abrir = $('.abrir-exemplo', bloco);

    if (!lista.length) {
      note.append(el('p', { className: 'vago', textContent: '[Exemplo de clínica ou imobiliária]' }));
      fone.hidden = true;
      return;
    }

    const legenda = el('p', { className: 'legenda' });
    seletor.before(legenda);
    let perto = !temObs;
    let atual = 0;
    const mostrar = () => {
      const ex = lista[atual];
      // vídeo só quando o bloco está perto da tela e a pessoa aceita movimento
      const toca = ex.video && !reduz && !economia && perto;
      $$('video', note).forEach((v) => tocador?.unobserve(v));
      const midia = toca
        ? video(ex.video, ex.note)
        : el('img', { src: ex.note, alt: `Exemplo: ${ex.nome}`, loading: 'lazy', decoding: 'async' });
      if (toca) { midia.setAttribute('aria-label', `Exemplo: ${ex.nome}`); tocador?.observe(midia); }
      note.replaceChildren(midia);
      note.classList.toggle('rolavel', !!ex.rolavel);
      note.scrollTop = 0;
      if (ex.rolavel) { note.tabIndex = 0; note.setAttribute('data-rolar', ''); } else note.removeAttribute('tabindex');
      legenda.textContent = ex.legenda || '';
      legenda.hidden = !ex.legenda;
      fone.hidden = !ex.celular;
      if (ex.celular) tela.replaceChildren(el('img', { src: ex.celular, alt: '', loading: 'lazy', decoding: 'async' }));
      abrir.hidden = !ex.url;
      if (ex.url) abrir.href = ex.url;
      $$('button', seletor).forEach((b, i) => b.setAttribute('aria-pressed', String(i === atual)));
    };

    if (lista.length > 1) {
      seletor.append(...lista.map((ex, i) => {
        const b = el('button', { type: 'button', textContent: ex.nome });
        b.addEventListener('click', () => { atual = i; mostrar(); });
        return b;
      }));
    }
    mostrar();
    if (bloco.dataset.formato === 'cinematografico') verTodos(bloco, lista);
    if (temObs) {
      const o = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        o.disconnect(); perto = true; mostrar();
      }, { rootMargin: '300px' });
      o.observe(bloco);
    }
  });

  $$('[data-tipo]').forEach((a) => a.addEventListener('click', () => {
    const r = $$('input[name="tipo_previa"]').find((i) => i.value === a.dataset.tipo);
    if (r) r.checked = true;
  }));
}

/* ---------- Movimento ---------- */
function heroVideo() {
  const v = $('.hero-video');
  if (reduz || economia) return;
  // só depois que a página carregou, para não atrasar a primeira tela
  const ligar = () => {
    v.muted = true;
    v.addEventListener('playing', () => v.classList.add('pronto'), { once: true });
    v.src = matchMedia('(max-width: 799px)').matches ? v.dataset.alto : v.dataset.largo;
    if (tocador) tocador.observe(v); else v.play().catch(() => {});
  };
  if (document.readyState === 'complete') ligar(); else addEventListener('load', ligar, { once: true });
}

function revelar() {
  if (reduz || !temObs) return;
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  // só esconde o que está abaixo da tela: nada pisca nem some se algo falhar
  $$('.revelar').forEach((n) => {
    if (n.getBoundingClientRect().top > innerHeight) { n.classList.add('oculto'); obs.observe(n); }
  });
}

/* envolve cada palavra dos títulos para entrarem uma a uma; só os que ainda estão fora da tela */
function titulos() {
  if (reduz || !temObs) return;
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('main h2').forEach((h) => {
    if (h.getBoundingClientRect().top < innerHeight) return;
    let i = 0;
    const envolver = (no) => [...no.childNodes].forEach((n) => {
      if (n.nodeType !== 3) return envolver(n);
      const partes = n.textContent.split(/(\s+)/).filter(Boolean).map((t) => {
        if (!t.trim()) return ' ';
        const s = el('span', { className: 'p', textContent: t });
        s.style.setProperty('--i', i++);
        return s;
      });
      n.replaceWith(...partes);
    });
    envolver(h);
    h.classList.add('por-palavra');
    obs.observe(h);
  });
}

function parallax() {
  if (reduz) return;
  const alvos = $$('[data-parallax]');
  let pedido = false;
  const mover = () => {
    pedido = false;
    alvos.forEach((a) => {
      const r = a.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight / 2 + r.height / 2);
      a.style.transform = `translate3d(0, ${(-p * a.dataset.parallax).toFixed(1)}px, 0) scale(1.05)`;
    });
  };
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(mover); } }, { passive: true });
  mover();
}

function inclinacao() {
  if (reduz || !temMouse) return;
  $$('[data-tilt]').forEach((m) => {
    const area = m.parentElement;
    area.addEventListener('pointermove', (e) => {
      const r = area.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      m.style.transform = `rotateY(${(x * 9).toFixed(2)}deg) rotateX(${(-y * 6).toFixed(2)}deg)`;
    });
    area.addEventListener('pointerleave', () => { m.style.transform = ''; });
  });
}

function cursor() {
  const c = $('.cursor');
  if (reduz || !temMouse) return;
  let x = -100; let y = -100; let cx = x; let cy = y; let rodando = false;
  const passo = () => {
    cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
    c.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    rodando = Math.abs(x - cx) + Math.abs(y - cy) > 0.3;
    if (rodando) requestAnimationFrame(passo);
  };
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    c.classList.add('ativo');
    c.classList.toggle('sobre', !!e.target.closest('a, button, label, summary, select'));
    if (!rodando) { rodando = true; requestAnimationFrame(passo); }
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => c.classList.remove('ativo'));
}

function barraEBotao() {
  const topo = $('#topo-nav');
  const wa = $('.wa');
  const solido = () => topo.classList.toggle('solido', scrollY > 40);
  solido();
  addEventListener('scroll', solido, { passive: true });
  if (!temObs) { wa.classList.add('visivel'); return; }
  // o botão some no topo e sobre o formulário, para não cobrir campos
  const visiveis = new Set();
  const obs = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
    wa.classList.toggle('visivel', !visiveis.size);
  });
  obs.observe($('.hero'));
  obs.observe($('#previa'));
}

/* ---------- Pixel da Meta: chegou ao formulário (uma vez) ---------- */
function viuFormulario() {
  if (!temObs) return;
  const obs = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    obs.disconnect();
    if (typeof fbq === 'function') { fbq('track', 'ViewContent', { content_name: 'Formulario Previa' }); }
  });
  obs.observe($('#previa'));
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
  tel.addEventListener('input', () => { tel.value = mascara(tel.value); });

  const falhar = (msg, campo) => { erro.textContent = msg; erro.hidden = false; campo?.focus(); };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    erro.hidden = true;
    const d = Object.fromEntries(new FormData(form));
    for (const [nome, rotulo] of [['nome', 'seu nome completo'], ['whatsapp', 'seu WhatsApp'], ['empresa', 'o nome da empresa'], ['cidade', 'a cidade']]) {
      if (!String(d[nome] || '').trim()) return falhar(`Preencha ${rotulo}.`, form.elements[nome]);
    }
    if (d.whatsapp.replace(/\D/g, '').length !== 11) return falhar('Confira o WhatsApp: DDD e 9 dígitos.', tel);
    if (d.email && !form.elements.email.checkValidity()) return falhar('Confira o e-mail.', form.elements.email);
    if (!d.tipo_previa) return falhar('Escolha o formato da Prévia.', form.elements.tipo_previa[0]);
    if (!d.consentimento) return falhar('Marque a autorização de contato para enviar.', form.elements.consentimento);

    botao.disabled = true;
    botao.textContent = 'Enviando…';
    try {
      const r = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...d, ...dadosOrigem, consentimento: true }),
      });
      const corpo = await r.json().catch(() => ({}));
      if (!r.ok || !corpo.ok) throw new Error(corpo.erro || '');
      if (!d.website) {
        if (typeof fbq === 'function') {
          fbq('track', 'Lead', {
            content_name: 'Previa gratuita',
            content_category: d.tipo_previa,
            value: 0,
            currency: 'BRL',
          });
        }
        evento('Lead'); // Google
      }
      const msg = `Olá! Acabei de solicitar minha Prévia gratuita pelo site. Minha empresa é ${d.empresa.trim()}.`;
      $('#obrigado-wa').href = `https://wa.me/5551999871257?text=${encodeURIComponent(msg)}`;
      form.hidden = true;
      const ok = $('#obrigado');
      ok.hidden = false;
      ok.focus({ preventScroll: true });
      ok.scrollIntoView({ block: 'center' });
    } catch (ex) {
      botao.disabled = false;
      botao.textContent = 'Solicitar minha Prévia gratuita';
      falhar(ex.message && ex.name !== 'TypeError' ? ex.message : 'Não foi possível enviar agora. Tente novamente ou fale conosco no WhatsApp (51) 99987-1257.');
    }
  });
}

/* ---------- Início ---------- */
document.addEventListener('click', (e) => {
  if (e.target.closest('a[href^="https://wa.me/"]')) {
    if (typeof fbq === 'function') { fbq('track', 'Contact'); }
    evento('Contact'); // Google
  }
});
prova();
perguntas();
formatos();
formulario();
viuFormulario();
barraEBotao();
revelar();
titulos();
contar();
parallax();
inclinacao();
cursor();
heroVideo();
