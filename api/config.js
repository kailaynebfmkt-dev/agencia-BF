// Entrega ao navegador APENAS valores públicos. A chave service_role nunca sai daqui.
export default function handler(req, res) {
  const e = process.env;
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
  res.status(200).json({
    supabaseUrl: e.SUPABASE_URL || '',
    supabaseAnonKey: e.SUPABASE_ANON_KEY || '',
    metaPixelId: e.META_PIXEL_ID || '',
    ga4Id: e.GA4_ID || '',
    googleAdsId: e.GOOGLE_ADS_ID || '',
    googleAdsLeadLabel: e.GOOGLE_ADS_LEAD_LABEL || '',
  });
}
