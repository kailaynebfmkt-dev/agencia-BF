// Recebe o formulário, valida, filtra spam e grava no Supabase.
import { createHmac } from 'node:crypto';

const OPCOES = {
  ramo: ['Clínica de estética', 'Clínica odontológica', 'Imobiliária', 'Arquitetura e interiores', 'Restaurante/Gastronomia', 'Comércio/Loja', 'Serviços', 'Outro'],
  tem_site: ['Sim', 'Não'],
  tipo_previa: ['Site Essencial', 'Site Cinematográfico', 'Sistema Web', 'Quero ajuda para escolher'],
  fotos_videos: ['Sim', 'Não', 'Talvez'],
  investimento: ['Até R$ 1.000', 'R$ 1.000 a R$ 2.000', 'R$ 2.000 a R$ 4.000', 'Acima de R$ 4.000', 'Ainda não sei'],
};

const texto = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function validar(b) {
  const d = {
    nome: texto(b.nome, 120),
    whatsapp: texto(b.whatsapp, 30).replace(/\D/g, ''),
    email: texto(b.email, 160),
    empresa: texto(b.empresa, 120),
    instagram: texto(b.instagram, 120).replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[^A-Za-z0-9._].*$/, '').slice(0, 30),
    cidade: texto(b.cidade, 80),
    mensagem: texto(b.mensagem, 2000),
    utm_source: texto(b.utm_source, 200),
    utm_medium: texto(b.utm_medium, 200),
    utm_campaign: texto(b.utm_campaign, 200),
    utm_content: texto(b.utm_content, 200),
    url_origem: texto(b.url_origem, 1000),
    referrer: texto(b.referrer, 1000),
  };
  for (const [campo, lista] of Object.entries(OPCOES)) d[campo] = lista.includes(b[campo]) ? b[campo] : '';

  if (!d.nome) return { erro: 'Preencha seu nome completo.' };
  if (!/^[1-9]{2}9\d{8}$/.test(d.whatsapp)) return { erro: 'Confira o WhatsApp: DDD + 9 dígitos.' };
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return { erro: 'Confira o e-mail.' };
  if (!d.empresa) return { erro: 'Preencha o nome da empresa.' };
  if (!d.cidade) return { erro: 'Preencha a cidade.' };
  if (!d.tipo_previa) return { erro: 'Escolha o formato da Prévia.' };
  if (b.consentimento !== true) return { erro: 'Marque a autorização de contato.' };
  return { dados: d };
}

/* ---------- Aviso no WhatsApp (Green API) ---------- */
export function mensagemAviso(d, agora = new Date()) {
  // uma linha só por campo, sem caracteres quebrados (emoji cortado ao meio)
  const linha = (v, max = 120) => Array.from(String(v || '').toWellFormed().replace(/\s+/g, ' ').trim()).slice(0, max).join('') || '—';
  // 11 dígitos = DDD + número (o DDD 55 existe no RS); só não duplica se já vier com o código do país
  const fone = d.whatsapp.length > 11 && d.whatsapp.startsWith('55') ? d.whatsapp : `55${d.whatsapp}`;
  const quando = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' }).format(agora);
  const montar = (mensagem) => [
    '🎬 *Novo lead da Prévia!*',
    '',
    `👤 *Nome:* ${linha(d.nome)}`,
    `🏢 *Empresa:* ${linha(d.empresa)}`,
    `🧩 *Ramo:* ${linha(d.ramo)}`,
    `📍 *Cidade:* ${linha(d.cidade)}`,
    `🌐 *Já tem site:* ${linha(d.tem_site)}`,
    `🎞️ *Formato:* ${linha(d.tipo_previa)}`,
    `📸 *Fotos/vídeos:* ${linha(d.fotos_videos)}`,
    `💰 *Investimento:* ${linha(d.investimento)}`,
    `📷 *Instagram:* ${linha(d.instagram)}`,
    `💬 *Mensagem:* ${mensagem}`,
    '',
    `👉 Chamar agora: https://wa.me/${fone}`,
    `📊 Origem: ${linha(d.utm_source, 60)} / ${linha(d.utm_campaign, 100)}`,
    `🕒 ${quando}`,
  ].join('\n');

  // máximo de 1.000 caracteres: quem encolhe é o campo "Mensagem"
  const letras = Array.from(String(d.mensagem || '').toWellFormed().trim() || '—');
  let texto = montar(letras.join(''));
  while (texto.length > 1000 && letras.length > 1) {
    letras.splice(-Math.min(letras.length - 1, texto.length - 999));
    texto = montar(`${letras.join('')}…`);
  }
  return texto;
}

// Nunca lança erro: se o aviso falhar, o lead já está salvo e o visitante não percebe.
async function avisarWhatsApp(d) {
  const { GREENAPI_URL: url, GREENAPI_ID_INSTANCE: instancia, GREENAPI_TOKEN: token } = process.env;
  // quem recebe o aviso: só números, com o código do país
  const destino = (process.env.AVISO_WHATSAPP || '5551999871257').replace(/\D/g, '');
  if (!url || !instancia || !token) { console.warn('Aviso WhatsApp: GREENAPI_URL / GREENAPI_ID_INSTANCE / GREENAPI_TOKEN não configuradas'); return; }
  try {
    const r = await fetch(`${url.replace(/\/$/, '')}/waInstance${instancia}/sendMessage/${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chatId: `${destino}@c.us`, message: mensagemAviso(d), linkPreview: false }),
      signal: AbortSignal.timeout(8000),
    });
    const corpo = await r.json().catch(() => ({}));
    // o log não leva a URL (tem o token) nem a mensagem (dados do lead). 466 = limite do plano
    if (!r.ok || !corpo.idMessage) console.error('Aviso WhatsApp não foi aceito. HTTP', r.status);
  } catch (e) {
    console.error('Aviso WhatsApp falhou:', e.name);
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  if (!b || typeof b !== 'object') return res.status(400).json({ ok: false, erro: 'Envio inválido.' });

  // honeypot preenchido = robô: responde "ok" e não grava nada
  if (b.website) return res.status(200).json({ ok: true });

  const { dados, erro } = validar(b);
  if (erro) return res.status(400).json({ ok: false, erro });

  const url = process.env.SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const falha = () => res.status(500).json({ ok: false, erro: 'Não conseguimos enviar agora. Chame a gente no WhatsApp (51) 99987-1257.' });
  if (!url || !chave) { console.error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY não configuradas'); return falha(); }

  // o IP é guardado só como hash, para limitar envios
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const ipHash = createHmac('sha256', chave).update(ip).digest('hex');

  const headers = { 'Content-Type': 'application/json', apikey: chave };
  if (chave.startsWith('eyJ')) headers.Authorization = `Bearer ${chave}`; // chave no formato antigo (JWT)

  try {
    const r = await fetch(`${url.replace(/\/$/, '')}/rest/v1/rpc/registrar_lead`, {
      method: 'POST', headers, body: JSON.stringify({ dados, ip: ipHash }),
    });
    if (!r.ok) { console.error('Supabase', r.status, await r.text()); return falha(); }
    if ((await r.json()) === 'limite') {
      return res.status(429).json({ ok: false, erro: 'Recebemos vários envios seguidos. Tente mais tarde ou chame no WhatsApp (51) 99987-1257.' });
    }
    await avisarWhatsApp(dados); // só depois de salvo; espera no máximo 8 s
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return falha();
  }
}
