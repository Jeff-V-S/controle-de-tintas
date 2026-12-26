import { falta, lista, grava, apaga } from './_comum.js';

const COLECOES = ['tintas', 'pinturas', 'entradas'];

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const f = falta();
  if (f) return res.status(503).json({ erro: f });
  try {
    if (req.method === 'GET') {
      const linhas = await lista();
      return res.status(200).json(Object.fromEntries(COLECOES.map(c =>
        [c, linhas.filter(l => l.col === c).map(l => ({ id: l.id, data: l.data }))])));
    }
    const { col, id, data } = req.body || {};
    if (!COLECOES.includes(col) || !/^[\w-]{1,60}$/.test(id || '')) return res.status(400).json({ erro: 'Registro inválido.' });
    if (req.method === 'PUT') {
      const v = JSON.stringify(data);
      if (!data || typeof data !== 'object' || Array.isArray(data) || v.length > 20000) return res.status(400).json({ erro: 'Registro inválido.' });
      await grava(col, id, v);
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'DELETE') {
      await apaga(col, id);
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ erro: 'Método não aceito.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'O banco de dados não respondeu.' });
  }
}
