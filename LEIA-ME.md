# Site da Renata Aprá

## Como o site funciona

- `content/posts/`: os textos do blog, um arquivo por texto. O painel escreve aqui.
- `static/`: visual, fontes, fotos, favicon e o painel (`static/admin`).
- `build.js`: monta o site. A Vercel roda ele sozinha a cada mudança no GitHub.
- `api/`: as duas funções do login do painel.

Para trocar uma foto, substitua o arquivo em `static/assets/` mantendo o mesmo nome.

## Configuração do painel (fazer uma vez)

1. **Criar o app de login no GitHub**
   Em github.com, vá em Settings > Developer settings > OAuth Apps > New OAuth App e preencha:
   - Application name: `Painel Renata Aprá`
   - Homepage URL: `https://renataapra.com.br`
   - Authorization callback URL: `https://renataapra.com.br/api/callback`

   Clique em Register. Copie o **Client ID**, clique em **Generate a new client secret** e copie o segredo.

2. **Colocar as duas chaves na Vercel**
   No projeto, vá em Settings > Environment Variables e crie:
   - `OAUTH_CLIENT_ID` = o Client ID
   - `OAUTH_CLIENT_SECRET` = o segredo

   Depois, em Deployments, clique nos três pontinhos do último deploy e em **Redeploy**.

3. **Dar acesso à Renata**
   Ela cria uma conta grátis em github.com. No repositório, vá em Settings > Collaborators > Add people e adicione o usuário dela. Ela aceita o convite que chega por e-mail.

4. **Usar**
   Ela entra em `https://renataapra.com.br/admin`, clica em **Entrar com GitHub** e já pode escrever. Ao publicar, o texto aparece no site em cerca de 1 minuto.

O painel só funciona depois que o domínio renataapra.com.br estiver apontando para a Vercel.
