// Volta do GitHub: troca o código pelo token e entrega ao painel (Decap CMS).
export default async function handler(req, res) {
  const { code, state } = req.query || {};
  const cookie = (req.headers.cookie || '').split(';').map((s) => s.trim())
    .find((s) => s.startsWith('decap_state='));
  const salvo = cookie ? cookie.slice('decap_state='.length) : '';

  if (!code || !state || state !== salvo) {
    return responder(res, 'error', { message: 'O login expirou ou é inválido. Feche esta janela e tente de novo.' });
  }
  try {
    const r = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: process.env.OAUTH_CLIENT_ID,
        client_secret: process.env.OAUTH_CLIENT_SECRET,
        code,
      }),
    });
    const dados = await r.json();
    if (!dados.access_token) {
      return responder(res, 'error', { message: dados.error_description || 'Não foi possível entrar.' });
    }
    return responder(res, 'success', { token: dados.access_token, provider: 'github' });
  } catch {
    return responder(res, 'error', { message: 'Não foi possível falar com o GitHub. Tente de novo.' });
  }
}

function responder(res, status, conteudo) {
  const mensagem = JSON.stringify(`authorization:github:${status}:${JSON.stringify(conteudo)}`)
    .replace(/</g, '\\u003c');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Set-Cookie', 'decap_state=; Path=/api; Max-Age=0');
  res.status(200).send(`<!doctype html><html lang="pt-BR"><body><p>Entrando...</p><script>
(function () {
  function receber(e) {
    if (e.origin !== window.location.origin) return;
    window.opener.postMessage(${mensagem}, e.origin);
    window.removeEventListener('message', receber);
  }
  window.addEventListener('message', receber, false);
  window.opener.postMessage('authorizing:github', window.location.origin);
})();
</script></body></html>`);
}
