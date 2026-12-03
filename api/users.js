// Gerenciar usuários do painel. Só quem tem papel "admin" passa.
//   GET    -> lista     POST {nome, email, papel} -> convite     DELETE {id} -> remove acesso

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function chaveHeaders(chave) {
  const h = { 'Content-Type': 'application/json', apikey: chave };
  if (chave.startsWith('eyJ')) h.Authorization = `Bearer ${chave}`; // chave no formato antigo (JWT)
  return h;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const responder = (n, o) => res.status(n).json(o);
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const anon = process.env.SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon || !service) return responder(500, { erro: 'Supabase não configurado no servidor.' });
  if (!['GET', 'POST', 'DELETE'].includes(req.method)) return responder(405, { erro: 'Método não permitido.' });

  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return responder(401, { erro: 'Faça login.' });

  const admin = chaveHeaders(service);
  try {
    // 1) quem está chamando? o Supabase valida o token
    const eu = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anon, Authorization: `Bearer ${token}` } });
    if (!eu.ok) return responder(401, { erro: 'Sessão expirada. Entre de novo.' });
    const { id: meuId } = await eu.json();
    if (!UUID.test(meuId || '')) return responder(401, { erro: 'Sessão inválida.' });

    // 2) é admin?
    const p = await fetch(`${url}/rest/v1/profiles?id=eq.${meuId}&select=papel`, { headers: admin });
    if (!p.ok) throw new Error(`profiles ${p.status}`);
    if ((await p.json())[0]?.papel !== 'admin') return responder(403, { erro: 'Apenas Admin gerencia usuários.' });

    if (req.method === 'GET') {
      const r = await fetch(`${url}/rest/v1/profiles?select=id,nome,email,papel,criado_em&order=criado_em`, { headers: admin });
      if (!r.ok) throw new Error(`lista ${r.status}`);
      return responder(200, { usuarios: await r.json() });
    }

    let b = req.body;
    if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
    if (!b || typeof b !== 'object') return responder(400, { erro: 'Envio inválido.' });

    if (req.method === 'POST') {
      const nome = String(b.nome || '').trim().slice(0, 120);
      const email = String(b.email || '').trim().toLowerCase().slice(0, 160);
      const papel = b.papel === 'admin' ? 'admin' : 'equipe';
      if (!nome || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return responder(400, { erro: 'Informe nome e e-mail válidos.' });

      const destino = `${(process.env.SITE_URL || `https://${req.headers.host}`).replace(/\/$/, '')}/admin`;
      const c = await fetch(`${url}/auth/v1/invite?redirect_to=${encodeURIComponent(destino)}`, {
        method: 'POST', headers: admin, body: JSON.stringify({ email, data: { nome } }),
      });
      if (!c.ok) {
        const t = await c.text();
        console.error('convite', c.status, t);
        if (/already|exists/i.test(t)) return responder(409, { erro: 'Este e-mail já está cadastrado no Supabase.' });
        return responder(502, { erro: 'O Supabase não enviou o convite. Confira o envio de e-mail (SMTP) do projeto.' });
      }
      const novo = await c.json();
      const g = await fetch(`${url}/rest/v1/profiles`, { method: 'POST', headers: admin, body: JSON.stringify({ id: novo.id, nome, email, papel }) });
      if (!g.ok) throw new Error(`gravar perfil ${g.status}`);
      return responder(200, { ok: true });
    }

    // DELETE: apaga o login; o perfil cai junto (cascade). Ninguém remove a si mesmo,
    // então sempre sobra pelo menos um Admin.
    if (!UUID.test(b.id || '')) return responder(400, { erro: 'Usuário inválido.' });
    if (b.id.toLowerCase() === meuId.toLowerCase()) return responder(400, { erro: 'Você não pode remover o próprio acesso.' });
    const d = await fetch(`${url}/auth/v1/admin/users/${b.id}`, { method: 'DELETE', headers: admin });
    if (!d.ok) throw new Error(`remover ${d.status}`);
    return responder(200, { ok: true });
  } catch (e) {
    console.error(e);
    return responder(500, { erro: 'Não foi possível concluir. Tente de novo.' });
  }
}
