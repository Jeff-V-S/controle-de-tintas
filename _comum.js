import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const URL_BANCO = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const SENHA = process.env.SENHA_ACESSO || '';
const DIAS = 30;

export const falta = () =>
  !URL_BANCO || !TOKEN ? 'O banco de dados ainda não foi ligado ao projeto no Vercel.'
  : SENHA.length < 8 ? 'Defina a variável SENHA_ACESSO no Vercel, com 8 caracteres ou mais.' : '';

export async function redis(...cmd) {
  const r = await fetch(URL_BANCO, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || 'erro no banco');
  return j.result;
}

const sha = s => createHash('sha256').update(String(s)).digest();
export const igual = (a, b) => timingSafeEqual(sha(a), sha(b));
export const senhaCerta = s => igual(s, SENHA);
const assina = v => createHmac('sha256', SENHA).update(v).digest('hex');

export function cookieNovo() {
  const v = String(Date.now() + DIAS * 864e5);
  return `tintas=${v}.${assina(v)}; Path=/; Max-Age=${DIAS * 86400}; HttpOnly; Secure; SameSite=Strict`;
}
export function autorizado(req) {
  const c = /(?:^|;\s*)tintas=(\d+)\.([0-9a-f]{64})/.exec(req.headers.cookie || '');
  return !!c && Number(c[1]) > Date.now() && igual(c[2], assina(c[1]));
}
