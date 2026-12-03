// Pixel da Meta + tag do Google. Os IDs vêm de /api/config (variáveis de ambiente).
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
    if (c.metaPixelId) {
      if (!window.fbq) {
        const f = (window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); });
        window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
        script('https://connect.facebook.net/en_US/fbevents.js');
      }
      window.fbq('init', c.metaPixelId);
      window.fbq('track', 'PageView');
    }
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
    window.fbq?.('track', tipo);
    if (!window.gtag) return;
    window.gtag('event', tipo === 'Lead' ? 'generate_lead' : 'contact');
    if (tipo === 'Lead' && c.googleAdsId && c.googleAdsLeadLabel) {
      window.gtag('event', 'conversion', { send_to: `${c.googleAdsId}/${c.googleAdsLeadLabel}` });
    }
  });
}
