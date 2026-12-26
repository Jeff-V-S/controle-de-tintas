import { neon } from '@neondatabase/serverless';

const URL_BANCO = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sql = URL_BANCO ? neon(URL_BANCO) : null;
let tabela;

export const falta = () => (sql ? '' : 'O banco de dados ainda não foi ligado ao site.');

// Cria a tabela no primeiro uso.
const pronta = () => (tabela ||= sql.query('CREATE TABLE IF NOT EXISTS registros (col text NOT NULL, id text NOT NULL, data jsonb NOT NULL, PRIMARY KEY (col, id))').catch(e => { tabela = null; throw e; }));

export async function lista() {
  await pronta();
  return sql.query('SELECT col, id, data FROM registros ORDER BY col, id');
}
export async function grava(col, id, data) {
  await pronta();
  await sql.query('INSERT INTO registros (col, id, data) VALUES ($1, $2, $3::jsonb) ON CONFLICT (col, id) DO UPDATE SET data = EXCLUDED.data', [col, id, data]);
}
export async function apaga(col, id) {
  await pronta();
  await sql.query('DELETE FROM registros WHERE col = $1 AND id = $2', [col, id]);
}
