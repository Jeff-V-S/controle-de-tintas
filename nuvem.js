// Liga a página ao banco do Vercel: busca os registros e grava as mudanças.
{
  const api = async (metodo = 'GET', corpo) => {
    const r = await fetch('/api/dados', { method: metodo, headers: corpo ? { 'Content-Type': 'application/json' } : {}, body: corpo && JSON.stringify(corpo) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.erro || 'Sem resposta do site.'), { code: r.status === 400 ? 'invalid_argument' : 'unavailable' });
    return j;
  };
  const ouvintes = [];
  let dados = null, antes = '', vez = 0;
  const avisa = o => o.f({ docs: dados[o.c].map(x => ({ id: x.id, data: () => x.data })), metadata: { fromCache: false } });
  const busca = async () => {
    const v = ++vez, j = await api();
    if (v !== vez) return;
    const t = JSON.stringify(j);
    if (t !== antes) { antes = t; dados = j; ouvintes.forEach(avisa); }
  };
  const muda = async (metodo, col, id, data) => {
    await api(metodo, { col, id, data });
    await busca().catch(() => {});
  };
  const db = {
    doc: p => { const [col, id] = p.split('/'); return { set: d => muda('PUT', col, id, d), delete: () => muda('DELETE', col, id) }; },
    collection: c => ({ onSnapshot: f => { const o = { c, f }; ouvintes.push(o); if (dados) avisa(o); } }),
  };
  const downloads = {
    save: async ({ filename, data }) => {
      const a = document.createElement('a'), u = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
      a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
    },
  };
  // Primeira carga: insiste até o banco responder. Depois, atualiza a cada 20 s com a tela aberta.
  const atualiza = () => { if (!document.hidden) busca().catch(() => {}); };
  (async () => {
    for (;;) try { await busca(); break; } catch (e) { await new Promise(r => setTimeout(r, 4000)); }
    setInterval(atualiza, 20000);
    document.addEventListener('visibilitychange', atualiza);
  })();
  window.claude = { use: async n => (n === 'db' ? db : n === 'downloads' ? downloads : null) };
}
