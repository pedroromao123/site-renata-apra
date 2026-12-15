// Monta o site da Renata Aprá a partir de static/ e content/posts/.
// Roda na Vercel a cada publicação (npm run build) e gera a pasta public/.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

const RAIZ = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(RAIZ, 'public');
const SITE = 'https://renataapra.com.br';
const NOME = 'Renata Aprá';
const CRP = 'CRP SP 06/204494';
const EMAIL = 'renataaprapsi@gmail.com';
const IG = 'psi.renataapra';
const WA_NUM = '5512991930776';

const wa = (msg) => `https://wa.me/${WA_NUM}?text=${encodeURIComponent(msg)}`;
const WA_GERAL = wa('Olá, Renata. Vi seu site e gostaria de conversar sobre atendimento.');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SERVICOS = [
  ['avaliacao', 'Avaliação neuropsicológica',
    'Para crianças a partir de 7 anos, adolescentes, adultos e idosos. A avaliação investiga memória, atenção, linguagem e outras funções cognitivas. Ela ajuda a entender queixas como esquecimentos frequentes, dificuldade de concentração, de leitura, de cálculo ou nos estudos, dificuldade nas relações sociais e sensibilidade a texturas, sons e cheiros. Ela termina com uma conversa de devolutiva e a entrega do laudo.',
    null],
  ['reabilitacao', 'Reabilitação cognitiva',
    'Exercícios e estratégias para manter ou recuperar a memória, a atenção e outras funções, adaptados à rotina de cada pessoa. Indicada principalmente para idosos e para quem teve alguma perda cognitiva.',
    'Na casa do paciente, em Cuiabá.'],
  ['psicoterapia', 'Psicoterapia',
    'Para adolescentes e adultos que estão lidando com ansiedade, luto, conflitos na família, falta de sentido ou dificuldade de recomeçar.',
    'Online, por videochamada.'],
  ['social', 'Atendimento social',
    'Tenho vagas para quem precisa de acompanhamento e não consegue pagar os valores usuais de uma psicoterapia. Os honorários são combinados numa conversa individual, de acordo com a realidade de cada pessoa.',
    null],
];

const ESCOLHAS = {
  memoria: {
    rotulo: 'Tenho notado esquecimentos ou dificuldade de concentração',
    titulo: 'Avaliação neuropsicológica',
    texto: 'A avaliação ajuda a entender o que está por trás dos esquecimentos ou da falta de concentração, e se é preciso algum acompanhamento. Atendo crianças a partir de 7 anos, adolescentes, adultos e idosos.',
    msg: 'Olá, Renata. Vi seu site e gostaria de saber mais sobre a avaliação neuropsicológica.',
  },
  aprendizagem: {
    rotulo: 'Tenho dificuldade para ler, fazer contas ou estudar',
    titulo: 'Avaliação neuropsicológica',
    texto: 'Dificuldade de leitura, de cálculo ou para acompanhar os estudos pode ter várias causas. A avaliação investiga o que está acontecendo, inclusive se há um transtorno de aprendizagem, como a dislexia. Vale para crianças a partir de 7 anos, adolescentes e adultos.',
    msg: 'Olá, Renata. Vi seu site e gostaria de saber sobre a avaliação neuropsicológica para dificuldades de leitura, cálculo ou estudo.',
  },
  social: {
    rotulo: 'Tenho dificuldade nas relações ou sou muito sensível a texturas, sons e cheiros',
    titulo: 'Avaliação neuropsicológica',
    texto: 'Dificuldade para lidar com outras pessoas, ou um incômodo forte com a textura de alimentos, barulhos e cheiros, também podem ser investigados. A avaliação ajuda a entender como você funciona e se há alguma condição por trás disso.',
    msg: 'Olá, Renata. Vi seu site e gostaria de saber sobre a avaliação neuropsicológica para dificuldades nas relações ou sensibilidade sensorial.',
  },
  idoso: {
    rotulo: 'Quero ajuda para um familiar idoso',
    titulo: 'Atendimento a domicílio',
    texto: 'Em Cuiabá, atendo idosos na casa deles. O acompanhamento pode incluir avaliação neuropsicológica e reabilitação cognitiva, sem que a pessoa precise se deslocar.',
    msg: 'Olá, Renata. Vi seu site e gostaria de saber sobre o atendimento a domicílio para um familiar idoso.',
  },
  conversar: {
    rotulo: 'Preciso conversar com alguém',
    titulo: 'Psicoterapia online',
    texto: 'Sessões por videochamada para adolescentes e adultos, para cuidar do que está pesando agora: ansiedade, luto, conflitos na família, falta de sentido.',
    msg: 'Olá, Renata. Vi seu site e gostaria de saber sobre a psicoterapia online.',
  },
  custo: {
    rotulo: 'Preciso de terapia, mas não consigo pagar',
    titulo: 'Atendimento social',
    texto: 'Tenho vagas para quem precisa de acompanhamento e não consegue pagar os valores usuais. Os honorários são combinados numa conversa individual, de acordo com a sua realidade.',
    msg: 'Olá, Renata. Vi seu site e gostaria de saber sobre as vagas de atendimento social.',
  },
};

// ---------- textos do blog ----------
function slugDe(arquivo) { return path.basename(arquivo, '.md'); }
function isoDe(valor) {
  if (valor instanceof Date) return valor.toISOString().slice(0, 10);
  return String(valor || '').slice(0, 10);
}
function dataPorExtenso(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  if (!a) return '';
  return new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(a, m - 1, d)));
}
function lerPosts() {
  const pasta = path.join(RAIZ, 'content', 'posts');
  if (!fs.existsSync(pasta)) return [];
  return fs.readdirSync(pasta).filter((f) => f.endsWith('.md')).map((f) => {
    const { data, content } = matter(fs.readFileSync(path.join(pasta, f), 'utf8'));
    const iso = isoDe(data.data);
    return {
      slug: slugDe(f),
      titulo: data.titulo || 'Sem título',
      resumo: data.resumo || '',
      capa: data.capa || '',
      iso,
      data: dataPorExtenso(iso),
      corpo: marked.parse(content),
    };
  }).sort((a, b) => (a.iso < b.iso ? 1 : a.iso > b.iso ? -1 : a.titulo.localeCompare(b.titulo)));
}

// ---------- partes comuns ----------
function head(titulo, desc, rel, canonical, imagem = '/assets/og-renata.jpg') {
  const img = /^https?:/.test(imagem) ? imagem : SITE + imagem;
  const ogPadrao = imagem === '/assets/og-renata.jpg';
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${canonical}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${NOME}">
<meta property="og:url" content="${SITE}${canonical}">
<meta property="og:image" content="${img}">${ogPadrao ? `
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">` : ''}
<meta property="og:image:alt" content="${esc(NOME)}, psicóloga">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1F3B47">
<link rel="icon" href="${rel}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${rel}assets/literata.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel}assets/style.css">
<script>document.documentElement.classList.add('js')</script>
</head>`;
}

function header(rel, atual = '') {
  const a = (href, txt, key) => `<a href="${href}"${key === atual ? ' aria-current="page"' : ''}>${txt}</a>`;
  return `<header class="topo">
  <div class="wrap topo__in">
    <a class="marca" href="${rel}index.html">${NOME}</a>
    <nav aria-label="Principal">
      ${a(rel + 'index.html#atendimentos', 'Atendimentos', 'at')}
      ${a(rel + 'index.html#sobre', 'Sobre', 'sobre')}
      ${a(rel + 'blog/index.html', 'Blog', 'blog')}
      ${a(rel + 'index.html#contato', 'Contato', 'contato')}
    </nav>
  </div>
</header>`;
}

function footer() {
  return `<footer class="rodape" id="contato">
  <div class="wrap rodape__grid">
    <div>
      <h2>Onde atendo</h2>
      <p>Online, por videochamada, para pacientes de qualquer cidade.</p>
      <p>A domicílio em Cuiabá-MT, para idosos e reabilitação cognitiva.</p>
    </div>
    <div>
      <h2>Contato</h2>
      <ul class="contatos">
        <li><a href="${WA_GERAL}">WhatsApp (12) 99193-0776</a></li>
        <li><a href="mailto:${EMAIL}">${EMAIL}</a></li>
        <li><a href="https://instagram.com/${IG}">Instagram @${IG}</a></li>
      </ul>
    </div>
    <div class="rodape__id">
      <p class="rodape__nome">${NOME}</p>
      <p>Psicóloga<br>${CRP}</p>
    </div>
  </div>
  <div class="wrap rodape__nota">
    <p>Este site não é um serviço de emergência. Se você está em crise, ligue 188 (CVV, gratuito e 24 horas) ou 192 (SAMU).</p>
  </div>
</footer>`;
}

const foto = (rel, arquivo, alt, classe) =>
  `<div class="foto ${classe}"><span class="foto__mono" aria-hidden="true">RA</span><img src="${rel}assets/${arquivo}" alt="${esc(alt)}" onerror="this.remove()"></div>`;

const itemPost = (p, href, comData) => `<li>
  <a class="post-link" href="${href}">
    ${comData ? `<time class="post-link__data" datetime="${p.iso}">${p.data}</time>` : ''}
    <span class="post-link__titulo">${esc(p.titulo)}</span>
    <span class="post-link__resumo">${esc(p.resumo)}</span>
  </a>
</li>`;

// ---------- páginas ----------
function paginaInicial(posts) {
  const rel = '';
  const botoes = Object.entries(ESCOLHAS)
    .map(([k, v]) => `<button type="button" class="opcao" aria-pressed="false" data-k="${k}">${v.rotulo}</button>`).join('\n');
  const dados = Object.fromEntries(Object.entries(ESCOLHAS).map(([k, v]) => [k, { titulo: v.titulo, texto: v.texto, link: wa(v.msg) }]));
  const servicos = SERVICOS.map(([id, t, txt, onde], i) => `<li class="servico" id="${id}" style="--i:${i}">
  <h3>${t}</h3>
  <div>
    <p>${txt}</p>
    ${onde ? `<p class="servico__onde">${onde}</p>` : ''}
  </div>
</li>`).join('\n');
  const ultimos = posts.slice(0, 3).map((p) => itemPost(p, `blog/${p.slug}/index.html`, false)).join('\n');
  const jsonld = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Psychologist', name: NOME, url: SITE, email: EMAIL,
    telephone: '+55-12-99193-0776', areaServed: ['Cuiabá, MT', 'Brasil (online)'],
  });
  return `${head(NOME + ' | Psicóloga', 'Renata Aprá, psicóloga com especialização em Neuropsicologia. Avaliação neuropsicológica, reabilitação cognitiva a domicílio em Cuiabá e psicoterapia online.', rel, '/')}
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
${header(rel)}
<main id="conteudo">
  <section class="capa">
    <div class="wrap capa__grid">
      <div class="capa__texto">
        <h1>${NOME}</h1>
        <p class="capa__sub">Psicóloga com especialização em Neuropsicologia. Atendo online e, em Cuiabá, faço atendimento domiciliar para idosos e reabilitação cognitiva.</p>
        <div class="capa__acoes">
          <a class="botao" href="${WA_GERAL}">Conversar pelo WhatsApp</a>
          <p class="capa__alt">Se preferir, escreva para <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
        </div>
      </div>
      ${foto(rel, 'renata-capa.jpg', 'Renata Aprá, psicóloga', 'foto--capa')}
    </div>
  </section>

  <section class="comecar" aria-labelledby="comecar-t">
    <div class="wrap">
      <h2 id="comecar-t">Por onde começar</h2>
      <p class="comecar__lead">Escolha a situação mais parecida com a sua. Eu mostro o atendimento indicado e você já pode me chamar.</p>
      <div class="opcoes" role="group" aria-label="Situações">
${botoes}
      </div>
      <div class="resposta" id="resposta" aria-live="polite" hidden>
        <h3 class="resposta__titulo"></h3>
        <p class="resposta__texto"></p>
        <a class="botao resposta__link" href="${WA_GERAL}">Chamar no WhatsApp</a>
      </div>
    </div>
  </section>

  <section class="atendimentos" id="atendimentos" aria-labelledby="at-t">
    <div class="wrap">
      <h2 id="at-t">Atendimentos</h2>
      <ul class="servicos">
${servicos}
      </ul>
    </div>
  </section>

  <section class="sobre" id="sobre" aria-labelledby="sobre-t">
    <div class="wrap sobre__grid">
      ${foto(rel, 'renata-rosto.jpg', 'Retrato de Renata Aprá', 'foto--rosto')}
      <div class="sobre__texto">
        <h2 id="sobre-t">Sobre mim</h2>
        <p>Sou psicóloga formada pela Universidade de Cuiabá, com especializações em Neuropsicologia, Reabilitação Neurocognitiva e Psicologia Organizacional, todas pelo IPOG. Desde 2020 faço avaliações neuropsicológicas e acompanho pacientes em psicoterapia. Também participo de grupos de acolhimento e rodas de conversa sobre saúde mental, algumas vezes como voluntária.</p>
        <p>Na psicoterapia, me apoio na antropologia tomista, que entende a pessoa como uma unidade de corpo, emoções, inteligência e vontade. Na prática, olho para o que você sente junto com o que você pensa, o que deseja e a vida que você leva hoje.</p>
        <p class="sobre__crp">${CRP}</p>
      </div>
    </div>
  </section>
${posts.length ? `
  <section class="blog-home" aria-labelledby="blog-t">
    <div class="wrap">
      <div class="blog-home__topo">
        <h2 id="blog-t">Textos do blog</h2>
        <a href="blog/index.html">Ver todos os textos</a>
      </div>
      <ul class="lista-posts">
${ultimos}
      </ul>
    </div>
  </section>` : ''}
</main>
${footer()}
<script type="application/ld+json">${jsonld}</script>
<script>window.ESCOLHAS = ${JSON.stringify(dados)};</script>
<script src="assets/site.js" defer></script>
</body>
</html>`;
}

function paginaBlog(posts) {
  const rel = '../';
  const itens = posts.map((p) => itemPost(p, `${p.slug}/index.html`, true)).join('\n');
  return `${head('Blog | ' + NOME, 'Textos da psicóloga Renata Aprá sobre saúde mental, memória, sono e relações.', rel, '/blog/')}
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
${header(rel, 'blog')}
<main id="conteudo" class="wrap blog-indice">
  <h1>Blog</h1>
  <p class="blog-indice__lead">Textos sobre saúde mental, memória, sono e relações, escritos para quem não é da área.</p>
  <img class="blog-indice__foto" src="../assets/renata-estudo.jpg" alt="Renata Aprá lendo na mesa de trabalho, com livros de neuropsicologia" width="1600" height="800">
  <ul class="lista-posts lista-posts--indice">
${itens || '<li><p>Os primeiros textos aparecem aqui em breve.</p></li>'}
  </ul>
</main>
${footer()}
<script src="../assets/site.js" defer></script>
</body>
</html>`;
}

function paginaPost(p) {
  const rel = '../../';
  const capa = p.capa ? `<img class="artigo__capa" src="${esc(p.capa)}" alt="">` : '';
  return `${head(p.titulo + ' | ' + NOME, p.resumo, rel, `/blog/${p.slug}/`, p.capa || undefined)}
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
${header(rel, 'blog')}
<main id="conteudo" class="wrap">
  <article class="artigo">
    <p class="artigo__voltar"><a href="../index.html">Blog</a></p>
    <h1>${esc(p.titulo)}</h1>
    <p class="artigo__meta">${NOME}, psicóloga | <time datetime="${p.iso}">${p.data}</time></p>
    ${capa}
    <div class="artigo__corpo">
${p.corpo}
    </div>
    <div class="artigo__fim">
      <p>Se quiser conversar sobre isso no atendimento, me chame.</p>
      <a class="botao" href="${WA_GERAL}">Conversar pelo WhatsApp</a>
    </div>
  </article>
</main>
${footer()}
<script src="../../assets/site.js" defer></script>
</body>
</html>`;
}

function sitemap(posts) {
  const urls = ['/', '/blog/', ...posts.map((p) => `/blog/${p.slug}/`)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`;
}

// ---------- montagem ----------
function escrever(rel, conteudo) {
  const destino = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, conteudo);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(RAIZ, 'static'), OUT, { recursive: true });
const posts = lerPosts();
escrever('index.html', paginaInicial(posts));
escrever('blog/index.html', paginaBlog(posts));
for (const p of posts) escrever(`blog/${p.slug}/index.html`, paginaPost(p));
escrever('sitemap.xml', sitemap(posts));
escrever('robots.txt', `User-agent: *\nDisallow: /admin/\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Site montado: ${posts.length} textos no blog.`);
