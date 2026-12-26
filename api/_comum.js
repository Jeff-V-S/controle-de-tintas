const URL_BANCO = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const falta = () => (!URL_BANCO || !TOKEN ? 'O banco de dados ainda não foi ligado ao site.' : '');

export async function redis(...cmd) {
  const r = await fetch(URL_BANCO, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || 'erro no banco');
  return j.result;
}
