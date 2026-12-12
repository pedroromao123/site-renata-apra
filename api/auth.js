// Início do login do painel: manda a pessoa para a tela de autorização do GitHub.
import crypto from 'node:crypto';

export default function handler(req, res) {
  const clientId = process.env.OAUTH_CLIENT_ID;
  if (!clientId) {
    res.status(500).send('Falta configurar OAUTH_CLIENT_ID na Vercel.');
    return;
  }
  const state = crypto.randomBytes(16).toString('hex');
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const callback = `https://${host}/api/callback`;
  const url = 'https://github.com/login/oauth/authorize'
    + `?client_id=${encodeURIComponent(clientId)}`
    + `&redirect_uri=${encodeURIComponent(callback)}`
    + '&scope=repo,user'
    + `&state=${state}`;
  res.setHeader('Set-Cookie', `decap_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  res.writeHead(302, { Location: url });
  res.end();
}
