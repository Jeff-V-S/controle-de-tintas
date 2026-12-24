// Liga a página ao banco do Vercel: pede a senha, busca os registros e grava as mudanças.
{
  const css = document.createElement('style');
  css.textContent = '#porta{position:fixed;inset:0;z-index:9;background:#0f2a56;display:grid;place-items:center;padding:16px;overflow:auto}#porta form{width:min(380px,100%);background:var(--bg);padding:24px;border-radius:6px}#porta img{display:block;width:180px;height:auto;margin:0 auto 18px;background:#fff;padding:8px;border-radius:4px}#porta button{width:100%;margin-top:14px}#porta p{color:var(--warn);margin:12px 0 0;min-height:24px}';
  document.head.append(css);
  const api = async (rota, method = 'GET', corpo) => {
    const r = await fetch('/api/' + rota, { method, headers: corpo ? { 'Content-Type': 'application/json' } : {}, body: corpo && JSON.stringify(corpo) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.erro || 'Sem resposta do site.'), { status: r.status, code: r.status === 400 ? 'invalid_argument' : 'unavailable' });
    return j;
  };
  let espera;
  const entrar = msg => espera ||= new Promise(ok => {
    const d = document.createElement('div');
    d.id = 'porta';
    d.innerHTML = '<form><img src="logo.png" alt="Masitech Installation"><label for="senha">Senha de acesso</label><input id="senha" type="password" autocomplete="current-password" required style="margin-top:4px"><button class="p">Entrar</button><p role="alert"></p></form>';
    const p = d.querySelector('p'), b = d.querySelector('button');
    p.textContent = msg || '';
    d.querySelector('form').onsubmit = async e => {
      e.preventDefault(); b.disabled = true; p.textContent = '';
      try { await api('entrar', 'POST', { senha: d.querySelector('input').value }); d.remove(); espera = null; ok(); }
      catch (x) { p.textContent = x.message; }
      b.disabled = false;
    };
    document.body.append(d); d.querySelector('input').focus();
  });
  const comSenha = async f => {
    for (;;) try { return await f(); } catch (e) { if (e.status !== 401) throw e; await entrar(); }
  };
  const ouvintes = [];
  let dados = null, antes = '', vez = 0;
  const avisa = o => o.f({ docs: dados[o.c].map(x => ({ id: x.id, data: () => x.data })), metadata: { fromCache: false } });
  const busca = async () => {
    const v = ++vez, j = await comSenha(() => api('dados'));
    if (v !== vez) return;
    const t = JSON.stringify(j);
    if (t !== antes) { antes = t; dados = j; ouvintes.forEach(avisa); }
  };
  const muda = async (metodo, col, id, data) => {
    await comSenha(() => api('dados', metodo, { col, id, data }));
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
  const primeira = (async () => {
    for (;;) try { return await busca(); } catch (e) { if (e.status === 503) await entrar(e.message); else await new Promise(r => setTimeout(r, 4000)); }
  })();
  primeira.then(() => {
    setInterval(() => { if (!document.hidden && !espera) busca().catch(() => {}); }, 20000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !espera) busca().catch(() => {}); });
  });
  window.claude = { use: async n => (n === 'db' ? db : n === 'downloads' ? downloads : null) };
}
