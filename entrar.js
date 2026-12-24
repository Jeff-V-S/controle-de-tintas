import { falta, redis, senhaCerta, cookieNovo } from './_comum.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não aceito.' });
  const f = falta();
  if (f) return res.status(503).json({ erro: f });
  try {
    // No máximo 10 tentativas a cada 15 minutos por endereço.
    const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '?').split(',')[0].trim();
    const k = 'tentativas:' + ip;
    const n = await redis('INCR', k);
    if (n === 1) await redis('EXPIRE', k, 900);
    if (n > 10) return res.status(429).json({ erro: 'Muitas tentativas. Espere 15 minutos.' });
    if (!senhaCerta(req.body?.senha ?? '')) return res.status(401).json({ erro: 'Senha incorreta.' });
    await redis('DEL', k);
    res.setHeader('Set-Cookie', cookieNovo());
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'O banco de dados não respondeu.' });
  }
}
