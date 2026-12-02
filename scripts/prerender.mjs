/**
 * Última etapa do `npm run build`: transforma o site em HTML pronto para buscadores.
 *
 *  - dist/index.html            página inicial já com o conteúdo
 *  - dist/projetos/<id>.html    uma página por projeto de src/data/projects.ts
 *  - dist/admin.html            casca vazia do painel (noindex)
 *  - dist/sitemap.xml           todos os endereços e imagens
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const SITE = 'https://gvitor.com.br';
const DIST = path.resolve('dist');
const SSR_DIR = path.resolve('dist-ssr');

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const absolute = (url) => SITE + encodeURI(url);

/** Troca exatamente um trecho; se o index.html mudar e o trecho sumir, o build para em vez de publicar errado. */
const swap = (html, pattern, replacement) => {
  const found = html.match(new RegExp(pattern.source, 'g' + pattern.flags.replace('g', '')));
  if (found?.length !== 1) throw new Error(`prerender: esperava 1 ocorrência de ${pattern}, achei ${found?.length ?? 0}`);
  return html.replace(pattern, () => replacement);
};

const ROOT = /<div id="root"><\/div>/;

/** Coloca o conteúdo na página; os avisos de pré-carregamento do React vão para o <head>. */
const inject = (template, route, body) => {
  const preloads = [];
  const content = body.replace(/^(?:<link rel="preload"[^>]*>)+/, (links) => {
    preloads.push(links);
    return '';
  });
  const html = swap(template, ROOT, `<div id="root" data-path="${escapeHtml(route)}">${content}</div>`);
  return preloads.length ? swap(html, /<\/title>/, `</title>\n    ${preloads.join('')}`) : html;
};

await build({
  logLevel: 'warn',
  build: { ssr: 'src/entry-server.tsx', outDir: SSR_DIR, emptyOutDir: true, copyPublicDir: false },
});
const app = await import(pathToFileURL(path.join(SSR_DIR, 'entry-server.js')).href);

const template = await readFile(path.join(DIST, 'index.html'), 'utf8');

// ── Painel admin: sem conteúdo pronto e fora dos buscadores ──
let admin = swap(template, /\s*<link rel="canonical"[^>]*>/, '\n    <meta name="robots" content="noindex, nofollow" />');
admin = swap(admin, /<title>[^<]*<\/title>/, '<title>Admin | GVITOR Design</title>');
await writeFile(path.join(DIST, 'admin.html'), admin);

// ── Página inicial ──
await writeFile(path.join(DIST, 'index.html'), inject(template, '/', app.render('/')));

// ── Uma página por projeto ──
await mkdir(path.join(DIST, 'projetos'), { recursive: true });
const urls = [{ loc: `${SITE}/`, images: [] }];

for (const project of app.projectsData) {
  const route = app.projectPath(project);
  const loc = SITE + route;
  const title = app.projectTitle(project);
  const description = app.projectDescription(project);
  const ogFile = `/og/${project.id}.jpg`;
  const ogImage = absolute(existsSync(path.join(DIST, ogFile)) ? ogFile : '/og-image.jpg');
  const images = project.media
    .filter((m) => m.type === 'image')
    .map((m) => absolute(app.getOptimizedImageUrl(m.url, m.url === project.heroImage ? 900 : 1000)));

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${loc}#projeto`,
        url: loc,
        name: project.title,
        description: project.solution,
        genre: app.categoryLabel(project.category),
        image: images.length ? images : [ogImage],
        inLanguage: 'pt-BR',
        creator: { '@id': `${SITE}/#goncalo` },
        publisher: { '@id': `${SITE}/#negocio` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Trabalhos', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: project.title, item: loc },
        ],
      },
    ],
  };

  let html = template;
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = swap(html, /<meta\s+name="description"[^>]*>/, `<meta name="description" content="${escapeHtml(description)}" />`);
  html = swap(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${loc}" />`);
  html = swap(html, /<meta property="og:type"[^>]*>/, '<meta property="og:type" content="article" />');
  html = swap(html, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${loc}" />`);
  html = swap(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escapeHtml(title)}" />`);
  html = swap(html, /<meta\s+property="og:description"[^>]*>/, `<meta property="og:description" content="${escapeHtml(description)}" />`);
  html = swap(html, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${ogImage}" />`);
  html = swap(html, /<meta property="og:image:alt"[^>]*>/, `<meta property="og:image:alt" content="${escapeHtml(project.title)}" />`);
  html = swap(
    html,
    /<\/head>/,
    `  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>\n  </head>`,
  );

  const body = app.render(route);
  if (!body.includes('<h1')) throw new Error(`prerender: ${route} saiu sem título`);
  await writeFile(path.join(DIST, 'projetos', `${project.id}.html`), inject(html, route, body));
  urls.push({ loc, images });
}

// ── Sitemap ──
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    ({ loc, images }) =>
      `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n${images
        .map((img) => `    <image:image><image:loc>${escapeHtml(img)}</image:loc></image:image>\n`)
        .join('')}  </url>`,
  )
  .join('\n')}
</urlset>
`;
await writeFile(path.join(DIST, 'sitemap.xml'), sitemap);

await rm(SSR_DIR, { recursive: true, force: true });
console.log(`Páginas prontas: início + ${urls.length - 1} projetos, admin e sitemap.`);
// O Firebase ou o Vite podem deixar conexões abertas; o trabalho já terminou.
process.exit(0);
