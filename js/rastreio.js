// Tag do Google. Os IDs vêm de /api/config (variáveis de ambiente).
// O Pixel da Meta fica no <head> das páginas; os eventos dele, em main.js.
// Sem IDs configurados, nada é carregado.

function script(src) {
  const s = document.createElement('script');
  s.async = true; s.src = src;
  document.head.append(s);
}

const pronto = fetch('/api/config')
  .then((r) => (r.ok ? r.json() : {}))
  .catch(() => ({}))
  .then((c) => {
    const ids = [c.ga4Id, c.googleAdsId].filter(Boolean);
    if (ids.length) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      ids.forEach((id) => window.gtag('config', id));
      script(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids[0])}`);
    }
    return c;
  });

/** tipo: 'Lead' (envio do formulário) ou 'Contact' (clique no WhatsApp). */
export function evento(tipo) {
  pronto.then((c) => {
    if (!window.gtag) return;
    window.gtag('event', tipo === 'Lead' ? 'generate_lead' : 'contact');
    if (tipo === 'Lead' && c.googleAdsId && c.googleAdsLeadLabel) {
      window.gtag('event', 'conversion', { send_to: `${c.googleAdsId}/${c.googleAdsLeadLabel}` });
    }
  });
}
