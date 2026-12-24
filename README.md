# Controle de tintas

Site da Masitech para registrar a tinta gasta em cada item pintado, com consumo, estoque em latas e histórico.

## Colocar no ar pelo Vercel

1. Em vercel.com, clique em **Add New > Project** e importe este repositório. Não mude nenhuma configuração de build.
2. Em **Environment Variables**, crie `SENHA_ACESSO` com a senha que a equipe vai usar (8 caracteres ou mais). Clique em **Deploy**.
3. No projeto, abra **Storage**, crie um banco **Upstash for Redis** e conecte-o ao projeto.
4. Em **Deployments**, faça **Redeploy** para o site enxergar o banco.

Nunca escreva a senha nos arquivos deste repositório. Para trocar a senha, mude a variável e faça **Redeploy**: todos precisam entrar de novo.

## Arquivos

- `index.html`: telas do site
- `nuvem.js`: entrada com senha e ligação com o banco
- `api/`: funções que conferem a senha e guardam os registros
