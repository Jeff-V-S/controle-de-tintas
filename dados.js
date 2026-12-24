import { falta, redis, autorizado } from './_comum.js';

const COLECOES = ['tintas', 'pinturas', 'entradas'];
const objeto = r => (Array.isArray(r) ? Object.fromEntries(r.flatMap((x, i) => (i % 2 ? [] : [[x, r[i + 1]]]))) : r || {});

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const f = falta();
  if (f) return res.status(503).json({ erro: f });
  if (!autorizado(req)) return res.status(401).json({ erro: 'Entre com a senha.' });
  try {
    if (req.method === 'GET') {
      const r = await Promise.all(COLECOES.map(c => redis('HGETALL', c)));
      return res.status(200).json(Object.fromEntries(COLECOES.map((c, i) =>
        [c, Object.entries(objeto(r[i])).map(([id, v]) => ({ id, data: JSON.parse(v) }))])));
    }
    const { col, id, data } = req.body || {};
    if (!COLECOES.includes(col) || !/^[\w-]{1,60}$/.test(id || '')) return res.status(400).json({ erro: 'Registro inválido.' });
    if (req.method === 'PUT') {
      const v = JSON.stringify(data);
      if (!data || typeof data !== 'object' || Array.isArray(data) || v.length > 20000) return res.status(400).json({ erro: 'Registro inválido.' });
      await redis('HSET', col, id, v);
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'DELETE') {
      await redis('HDEL', col, id);
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ erro: 'Método não aceito.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'O banco de dados não respondeu.' });
  }
}
