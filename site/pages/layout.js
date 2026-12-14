import { escape } from './copy.js';

export const ORIGIN = 'https://politepop.com';
export const NAME = 'Polite Pop';
export const SUFFIX = ` | ${NAME}`;
export const ANALYTICS = '/site/shared/analytics.js';

function grab(html, pattern, what) {
  const match = pattern.exec(html);
  if (!match) throw new Error(`index.html has no ${what}: the docs pages take it from the homepage`);
  return match[0];
}

export function partials(home) {
  return {
    header: grab(home, /<header class="site-header">[\s\S]*?<\/header>/, 'site header'),
    footer: grab(home, /<footer class="site-footer">[\s\S]*?<\/footer>/, 'site footer'),
    skip: grab(home, /<a class="skip-link"[^>]*>[^<]*<\/a>/, 'skip link'),
    instrument: grab(home, /<aside class="instrument[\s\S]*?<\/aside>/, 'meter'),
    templates: ['demo-copy', 'stand-in'].map(id => grab(home, new RegExp(`<template id="${id}">[\\s\\S]*?<\\/template>`), `template #${id}`)).join('\n'),
  };
}

export const slugFor = path => (path === '/' ? 'home' : path.replace(/^\/|\/$/g, '').replace(/\//g, '-'));
export const imageFor = path => `/website-assets/social/${slugFor(path)}.png`;
export const fullTitle = title => `${title}${SUFFIX}`;

function structuredData(page) {
  const url = `${ORIGIN}${page.path}`;
  const crumbs = [{ name: NAME, path: '/' }, ...page.crumbs, { name: page.h1Text, path: page.path }];
  const breadcrumbs = {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, name: crumb.name, item: `${ORIGIN}${crumb.path}` })),
  };
  const publisher = { '@type': 'Organization', name: NAME, url: `${ORIGIN}/` };
  const main = page.kind === 'guide'
    ? { '@type': 'TechArticle', headline: page.h1Text, description: page.description, url, image: `${ORIGIN}${imageFor(page.path)}`, publisher }
    : { '@type': 'WebPage', name: fullTitle(page.title), description: page.description, url, publisher };
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [breadcrumbs, main] }, null, 2).replace(/</g, '\\u003c');
}

function main(page) {
  if (page.stage) {
    return `<section class="hero">
        <h1>${page.h1}</h1>
        ${page.lede ? `<p class="lede">${page.lede}</p>` : ''}
      </section>
      <div class="stage">
        <article class="ways" id="rules" data-polite-content>
${page.body}
        </article>
        ${page.stage.instrument}
      </div>`;
  }
  return `<article class="doc">
        <h1>${page.h1}</h1>
        ${page.lede ? `<p class="lede">${page.lede}</p>` : ''}
${page.body}
${page.nav || ''}
      </article>`;
}

export function layout(page, parts) {
  const url = `${ORIGIN}${page.path}`;
  const listed = !page.file;
  const title = escape(fullTitle(page.title));
  const description = escape(page.description ?? '');
  const head = [
    `<title>${title}</title>`,
    listed ? `<meta name="description" content="${description}">` : '',
    listed ? `<link rel="canonical" href="${url}">` : '',
    page.noindex ? '<meta name="robots" content="noindex">' : '',
    '<meta name="theme-color" content="#3755BD">',
    '<link rel="icon" type="image/png" sizes="32x32" href="/website-assets/favicon-32x32.png">',
    '<link rel="icon" type="image/png" sizes="16x16" href="/website-assets/favicon-16x16.png">',
    '<link rel="apple-touch-icon" sizes="180x180" href="/website-assets/apple-touch-icon.png">',
    ...(listed ? [
      `<meta property="og:type" content="${page.kind === 'guide' ? 'article' : 'website'}">`,
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:title" content="${title}">`,
      `<meta property="og:description" content="${description}">`,
      `<meta property="og:image" content="${ORIGIN}${imageFor(page.path)}">`,
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      '<meta name="twitter:card" content="summary_large_image">',
      '<meta name="twitter:creator" content="@panphora">',
    ] : []),
    '<link rel="preload" href="/website-assets/fonts/dm-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>',
    '<link rel="stylesheet" href="/site/shared/site.css">',
    ...(page.stage ? ['<link rel="stylesheet" href="/website-assets/css/home.css">'] : []),
    '<link rel="stylesheet" href="/site/docs/docs.css">',
    listed ? `<script type="application/ld+json">\n${structuredData(page)}\n  </script>` : '',
    ...(page.scripts || []).map(src => `<script type="module" src="${src}"></script>`),
    `<script type="module" src="${ANALYTICS}"></script>`,
  ].filter(Boolean);
  const skip = page.stage ? parts.skip.replace(/href="[^"]*"/, 'href="#rules"') : parts.skip.replace(/href="[^"]*"/, 'href="#content"');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${head.join('\n  ')}
</head>
<body>
  ${skip}
  <div class="page">
    ${parts.header}
    <main id="content">
      ${main(page)}
    </main>
    ${parts.footer}
  </div>
${page.stage ? page.stage.templates : ''}
</body>
</html>
`;
}
