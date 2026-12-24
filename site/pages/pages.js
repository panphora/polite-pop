import { escape, inline } from './copy.js';
import { PROVIDER_PAGES, GENERIC_PAGES, passedIds, shipsProviderPage } from './data/providers.js';
import { BUILDERS } from './data/builders.js';
import { OPTION_GROUPS, EVENTS, METHODS } from './data/options.js';
import { ownPopupExamples } from './data/own-popup.js';

const FRAGMENT_TAGS = new Set(['p', 'h2', 'h3', 'ul', 'ol', 'li', 'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'code', 'pre', 'strong', 'em', 'blockquote', 'cite', 'br', 'time']);

export const code = (text, lang = 'text') => `<pre><code class="language-${lang}">${escape(text)}</code></pre>`;
const fill = (html, vars) => Object.entries(vars).reduce((out, [name, value]) => out.replaceAll(`{${name}}`, escape(value)), html);
const section = (id, heading, body, cls = '') => `<section id="${id}"${cls ? ` class="${cls}"` : ''}>\n<h2>${heading}</h2>\n${body}\n</section>`;
const part = (id, heading, body) => ({ id, heading, body });
const sections = parts => parts.map(({ id, heading, body }) => section(id, heading, body)).join('\n');
const group = (id, heading, parts) => `<section id="${id}">\n<h2>${heading}</h2>\n${parts.map(({ heading: sub, body }, i) => (i ? `<h3>${sub}</h3>\n${body}` : body)).join('\n')}\n</section>`;
const json = value => (value === undefined ? '' : `<code>${escape(JSON.stringify(value))}</code>`);

function table(headers, rows) {
  const head = headers.map(h => `<th scope="col">${h}</th>`).join('');
  const body = rows.map(cells => `<tr>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('\n');
  return `<div class="table-wrap"><table>\n<thead><tr>${head}</tr></thead>\n<tbody>\n${body}\n</tbody>\n</table></div>`;
}

export function snippet(release, config) {
  return `<script>\nwindow.politePopConfig = ${JSON.stringify(config, null, 2)};\n</script>\n<script async src="${release.latest}polite-pop.min.js"></script>`;
}

export function parseFragment(text, name) {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(String(text).replace(/\r\n/g, '\n'));
  if (!match) throw new Error(`${name} must start with a --- block holding title, description, h1 and checked`);
  const meta = Object.fromEntries(match[1].split('\n').filter(Boolean).map(line => {
    const at = line.indexOf(':');
    return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
  }));
  for (const key of ['title', 'description', 'h1', 'checked']) if (!meta[key]) throw new Error(`${name} has no ${key}`);
  const body = match[2].trim();
  for (const [, tag] of body.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b/g)) {
    if (!FRAGMENT_TAGS.has(tag.toLowerCase())) throw new Error(`${name} uses <${tag}>, which docs fragments do not allow`);
  }
  if (/\son\w+\s*=|\sstyle\s*=|javascript:/i.test(body)) throw new Error(`${name} has a script, style or javascript: link`);
  return { meta, body: body.replace(/<table\b[\s\S]*?<\/table>/g, table => `<div class="table-wrap">${table}</div>`) };
}

export function renderChangelog(markdown) {
  const text = markdown.replace(/&mdash;/g, '—');
  const lines = text.slice(text.indexOf('\n## v1')).split('\n');
  const tags = { 2: 'h3', 3: 'h4', 4: 'h4' };
  let html = '';
  let depth = 0;
  const closeTo = level => {
    while (depth > level) {
      html += '</li></ul>';
      depth--;
    }
  };
  for (const line of lines) {
    const head = /^(#{2,4}) (.*)$/.exec(line);
    const item = /^( *)- (.*)$/.exec(line);
    if (head) {
      closeTo(0);
      html += `\n<${tags[head[1].length]}>${inline(head[2])}</${tags[head[1].length]}>`;
    } else if (item) {
      const level = item[1].length / 2 + 1;
      if (level > depth) {
        html += '<ul><li>';
        depth++;
      } else {
        closeTo(level);
        html += '</li><li>';
      }
      html += inline(item[2]);
    }
  }
  closeTo(0);
  return html.trim();
}

const SLOT_CONTRACT = `interface CharacterModule {
  id: string, name: string, api: 1,
  seat: 'on-top' | 'beside' | 'corner' | 'walk',
  still(pose: 'idle' | 'rest', { colors, height }: { colors?: Colors, height?: number }): string,
  mount(host: HTMLElement, ctx: { height: number, width: number, side: 'left' | 'right', phone: boolean, reducedMotion: boolean, colors: Colors, stage?: Stage }): Character,
}
interface Character {
  play(moment: 'enter' | 'greet' | 'rest' | 'wake' | 'yes' | 'success' | 'error' | 'exit'): Promise<void>,
  destroy(): void,
}
type Colors = { text, page, card, border, button, buttonText, scheme: 'light' | 'dark' };
type Stage = { layer: SVGGElement, edge: string, floor: number, width: number, enter: number, screen: number };`;

const HOW_IT_WORKS = ['clock', 'tick', 'writing', 'slices', 'pause', 'short', 'once', 'cost', 'why'];
const EXIT_INTENT = ['what', 'phones', 'instead', 'use'];
const POPUPS_SEO = ['rule', 'notice', 'speed', 'checklist'];
const PLATFORMS = ['writers', 'preview', 'embed', 'self-host'];
const CHARACTER_DOCS = ['use', 'make', 'rules', 'contract'];
const PRIVACY = ['library', 'site', 'setup', 'wordpress', 'contact'];

export function buildPages({ copy, facts = {}, providers, release, prompt, characters = [], changelog, license, compare = {}, today, parts }) {
  const t = key => copy.text(key);
  const p = key => copy.inline(key);
  const b = key => copy.blocks(key);
  const base = (path, key, extra = {}) => ({
    path,
    title: t(`${key}.title`),
    description: t(`${key}.description`),
    h1: 'h1' in extra ? extra.h1 : p(`${key}.h1`),
    h1Text: 'h1Text' in extra ? extra.h1Text : t(`${key}.h1`),
    lede: 'lede' in extra ? extra.lede : p(`${key}.lede`),
    kind: 'guide',
    crumbs: [{ name: 'Docs', path: '/docs/' }],
    character: 'wave',
    ...extra,
  });
  const nav = `<nav class="doc-nav" aria-label="${escape(t('docs.nav.label'))}"><a href="/docs/">${p('docs.nav.all')}</a></nav>`;
  const keyed = (key, ids, cls) => ids.map(id => section(id, p(`${key}.${id}.heading`), b(`${key}.${id}.text`), cls)).join('\n');
  const providerName = id => providers.find(provider => provider.id === id)?.name || id;
  const example = PROVIDER_PAGES[0].example;
  const pages = [];

  pages.push({
    ...base('/how-it-works/', 'docs.how-it-works', { crumbs: [] }),
    body: `<div class="way intro">${b('docs.how-it-works.intro')}</div>\n${keyed('docs.how-it-works', HOW_IT_WORKS, 'way')}`,
    stage: { instrument: parts.instrument, templates: parts.templates },
    scripts: ['/site/home/main.js'],
  });

  const optionTables = OPTION_GROUPS.map(group => `<section id="${group.id}">\n<h2><code>${escape(group.heading)}</code></h2>\n${table(
    [p('docs.table.option'), p('docs.table.default'), p('docs.table.type'), p('docs.table.meaning')],
    group.rows.map(row => [`<code>${escape(row.name)}</code>`, json(row.default), escape(row.type), inline(row.text)]),
  )}\n</section>`).join('\n');
  pages.push({
    ...base('/docs/options/', 'docs.options'),
    body: [
      optionTables,
      section('events', p('docs.options.events.heading'), table([p('docs.table.event'), p('docs.table.detail'), p('docs.table.meaning')], EVENTS.map(e => [`<code>${e.name}</code>`, `<code>${escape(e.detail)}</code>`, inline(e.text)]))),
      section('methods', p('docs.options.methods.heading'), table([p('docs.table.method'), p('docs.table.meaning')], METHODS.map(m => [`<code>${escape(m.name)}</code>`, inline(m.text)]))),
    ].join('\n'),
  });

  const platformCode = {
    writers: `PolitePop({\n  signup: writer.signupAddress,\n  storageKey: 'politepop-' + writer.id,\n});`,
    preview: `PolitePop({ ...writer.config, waitDays: false });\nPolitePop.show();`,
    embed: `<iframe id='polite-pop-settings' title='Polite Pop settings'></iframe>\n<script>\nconst frame = document.getElementById('polite-pop-settings');\nconst bytes = new TextEncoder().encode(JSON.stringify(writer.politePopConfig || {}));\nconst hash = btoa(String.fromCharCode(...bytes)).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');\nframe.src = 'https://politepop.com/setup/embed/?embed=1&origin=' + encodeURIComponent(location.origin) + '#c=' + hash;\nwindow.addEventListener('message', event => {\n  if (event.origin !== 'https://politepop.com' || event.source !== frame.contentWindow) return;\n  if (event.data?.type !== 'politepop:changed') return;\n  saveWriterConfig(event.data.config);\n});\n</script>`,
  };
  pages.push({
    ...base('/docs/platforms/', 'docs.platforms'),
    body: PLATFORMS.map(id => section(id, p(`docs.platforms.${id}.heading`), `${b(`docs.platforms.${id}.text`)}${platformCode[id] ? `\n${code(platformCode[id], id === 'embed' ? 'html' : 'js')}` : ''}`)).join('\n'),
  });
  pages.push({
    ...base('/docs/platforms/demo/', 'docs.platforms-demo', { kind: 'page', noindex: true, crumbs: [{ name: 'Docs', path: '/docs/' }, { name: 'Platforms', path: '/docs/platforms/' }] }),
    body: `<iframe class="embed-demo" src="/setup/embed/?embed=1" title="${escape(t('docs.platforms-demo.frame'))}" data-embed></iframe>\n<h2>${p('docs.platforms-demo.received')}</h2>\n<pre><code data-received></code></pre>`,
    scripts: ['/site/docs/platform-demo.js'],
  });

  const sample = characters.includes('cat') ? 'cat' : characters[0] || 'wave';
  pages.push({
    ...base('/docs/characters/', 'docs.characters'),
    body: [
      section('use', p('docs.characters.use.heading'), `${b('docs.characters.use.text')}\n${code(snippet(release, { character: sample }), 'html')}`),
      section('make', p('docs.characters.make.heading'), `${b('docs.characters.make.text')}\n${code(prompt.trim())}`),
      section('rules', p('docs.characters.rules.heading'), b('docs.characters.rules.text')),
      section('contract', p('docs.characters.contract.heading'), `${b('docs.characters.contract.text')}\n${code(SLOT_CONTRACT, 'ts')}`),
    ].join('\n'),
  });

  const MERGED = BUILDERS.filter(builder => builder.alsoProvider).map(builder => builder.slug);
  const sees = transport => p(transport === 'frame' ? 'docs.connect.sees.frame' : 'docs.connect.sees.form');
  const after = fact => {
    if (fact.transport === 'frame') return p('docs.connect.after.frame');
    if (fact.proof === 'docs') return p('docs.connect.after.docs');
    if (fact.message) return escape(fact.message);
    return p(`docs.connect.after.${fact.confirmed === 'unknown' ? 'unknown' : fact.confirmed === 'done' ? 'done' : 'pending'}`);
  };
  const connectParts = page => {
    const id = passedIds(page, facts)[0];
    const fact = facts[id];
    const vars = { name: providerName(id) };
    const key = `docs.connect.${page.slug}`;
    const rows = [
      [p('docs.connect.label.sees'), sees(fact.transport)],
      [p('docs.connect.label.after'), after(fact)],
      [p('docs.connect.label.readable'), p(fact.readableInBrowser ? 'docs.connect.yes' : 'docs.connect.no')],
      [fill(p(fact.proof === 'docs' ? 'docs.connect.label.checked-docs' : 'docs.connect.label.checked'), vars), `<time datetime="${escape(fact.date)}">${escape(fact.date)}</time>`],
    ];
    return [
      part('steps', p('docs.connect.steps.heading'), `${b(`${key}.find`)}\n<ol class="steps"><li>${p('docs.connect.step.paste')}</li><li>${p('docs.connect.step.install')}</li></ol>\n${code(snippet(release, { signup: page.example }), 'html')}`),
      part('facts', fill(p('docs.connect.facts.heading'), vars), table([p('docs.table.what'), p('docs.table.answer')], rows)),
      part('unknown', p('docs.connect.unknown.heading'), fill(b(`docs.connect.unknown.${fact.transport}`), vars)),
      part('differs', fill(p('docs.connect.differs.heading'), vars), b(`${key}.differs`)),
      ...(page.fromSubstack ? [part('from-substack', p('docs.connect.from-substack.heading'), b(`${key}.from-substack`))] : []),
    ];
  };
  const installParts = (builder, signup = example) => {
    const key = `docs.install.${builder.slug}`;
    return [
      ...(builder.plugin ? [part('plugin', p('docs.install.wordpress.plugin.heading'), b('docs.install.wordpress.plugin.text').replaceAll('{plugin}', escape(builder.plugin)))] : []),
      part('steps', p('docs.install.steps.heading'), b(`${key}.steps`)),
      ...(builder.takesScripts !== false ? [
        part('tag', p('docs.install.tag.heading'), `${b('docs.install.tag.text')}\n${code(snippet(release, { signup }), 'html')}`),
        part('check', p('docs.install.check.heading'), b('docs.install.check.text')),
      ] : []),
    ];
  };

  const connectPages = [];
  const shipped = PROVIDER_PAGES.filter(page => shipsProviderPage(page, facts));
  for (const page of shipped.filter(page => !MERGED.includes(page.slug))) {
    const name = providerName(passedIds(page, facts)[0]);
    const key = `docs.connect.${page.slug}`;
    connectPages.push({
      ...base(`/docs/connect/${page.slug}/`, key, {
        h1: fill(p('docs.connect.h1-provider'), { name }),
        h1Text: t('docs.connect.h1-provider').replaceAll('{name}', name),
        lede: p(`${key}.intro`),
      }),
      body: sections(connectParts(page)),
    });
  }
  const formExample = GENERIC_PAGES[0].example;
  connectPages.push({
    ...base('/docs/connect/any-form/', 'docs.connect.any-form'),
    body: [
      section('steps', p('docs.connect.any-form.steps.heading'), `${b('docs.connect.any-form.steps.text')}\n${code(snippet(release, { signup: formExample }), 'html')}`),
      section('limits', p('docs.connect.any-form.limits.heading'), `${b('docs.connect.any-form.limits.text')}\n${code(snippet(release, { open: { move: '#subscribe' } }), 'html')}`),
    ].join('\n'),
  });
  const webhookFields = [['email', 'docs.connect.webhook.field.email'], ['name', 'docs.connect.webhook.field.name'], ['consent', 'docs.connect.webhook.field.consent'], ['page', 'docs.connect.webhook.field.page']];
  connectPages.push({
    ...base('/docs/connect/webhook/', 'docs.connect.webhook'),
    body: [
      section('webhook', p('docs.connect.webhook.hook.heading'), `${b('docs.connect.webhook.hook.text')}\n${code(snippet(release, { signup: GENERIC_PAGES[1].example }), 'html')}`),
      section('fields', p('docs.connect.webhook.fields.heading'), table([p('docs.table.field'), p('docs.table.meaning')], webhookFields.map(([field, key]) => [`<code>${field}</code>`, p(key)]))),
      section('endpoint', p('docs.connect.webhook.endpoint.heading'), `${b('docs.connect.webhook.endpoint.text')}\n${code(snippet(release, { signup: { provider: 'endpoint', action: 'https://example.com/api/subscribe' } }), 'html')}`),
    ].join('\n'),
  });
  pages.push(...connectPages);

  const installPages = BUILDERS.filter(builder => !MERGED.includes(builder.slug)).map(builder => {
    const key = `docs.install.${builder.slug}`;
    return {
      ...base(`/docs/install/${builder.slug}/`, key, {
        h1: fill(p('docs.install.h1-builder'), { name: builder.name }),
        h1Text: t('docs.install.h1-builder').replaceAll('{name}', builder.name),
        lede: p(`${key}.intro`),
      }),
      body: sections(installParts(builder)),
    };
  });
  pages.push(...installPages);

  const onThisPage = html => html.replaceAll('href="/docs/#platforms"', 'href="#install"');
  const mergedPages = BUILDERS.filter(builder => MERGED.includes(builder.slug)).map(builder => {
    const key = `docs.${builder.slug}`;
    const provider = shipped.find(page => page.slug === builder.slug);
    return {
      ...base(`/docs/${builder.slug}/`, key),
      body: [
        group('install', p(`${key}.install.heading`), installParts(builder, provider?.example)),
        ...(provider ? [onThisPage(group('connect', p(`${key}.connect.heading`), connectParts(provider)))] : []),
      ].join('\n'),
    };
  });
  pages.push(...mergedPages);

  const ownExamples = ownPopupExamples(`${release.latest}polite-pop.min.js`);
  const optionLinks = [['/docs/options/#when', 'when'], ['/docs/options/#waitDays', 'waitDays'], ['/docs/options/#events', 'PolitePop.on()'], ['/docs/options/#methods', 'PolitePop.record()']];
  pages.push({
    ...base('/docs/your-own-popup/', 'docs.own'),
    body: [
      section('element', p('docs.own.element.heading'), `${b('docs.own.element.text')}\n${code(ownExamples.element, 'html')}`),
      section('event', p('docs.own.event.heading'), `${b('docs.own.event.text')}\n${code(ownExamples.event, 'html')}`),
      section('rules', p('docs.own.rules.heading'), `${b('docs.own.rules.text')}\n${code(ownExamples.rules, 'html')}\n<ul class="link-list">${optionLinks.map(([path, name]) => `<li><a href="${path}"><code>${escape(name)}</code></a></li>`).join('')}</ul>`),
    ].join('\n'),
  });

  pages.push({
    ...base('/docs/exit-intent/', 'docs.exit-intent'),
    body: keyed('docs.exit-intent', EXIT_INTENT.slice(0, 3)) + '\n' + section('use', p('docs.exit-intent.use.heading'), `${b('docs.exit-intent.use.text')}\n${code(snippet(release, { signup: example, when: [{ reading: {} }, { leaving: {} }] }), 'html')}`),
  });
  pages.push({ ...base('/docs/popups-and-seo/', 'docs.popups-and-seo'), body: keyed('docs.popups-and-seo', POPUPS_SEO) });

  const comparePages = Object.entries(compare).map(([slug, text]) => {
    const name = `site/pages/compare/${slug}.html`;
    const { meta, body } = text ? parseFragment(text, name) : {
      meta: { title: t(`docs.compare.${slug}.title`), description: t(`docs.compare.${slug}.description`), h1: t(`docs.compare.${slug}.h1`), checked: today },
      body: b(`docs.compare.${slug}.body`),
    };
    return {
      path: `/compare/${slug}/`,
      title: meta.title,
      description: meta.description,
      h1: escape(meta.h1),
      h1Text: meta.h1,
      lede: fill(p('docs.compare.checked'), { date: meta.checked }),
      kind: 'page',
      crumbs: [{ name: 'Compare', path: '/compare/' }],
      character: 'wave',
      nav: `<nav class="doc-nav" aria-label="${escape(t('docs.nav.label'))}"><a href="/compare/">${p('docs.compare.h1')}</a></nav>`,
      body,
    };
  });
  pages.push(...comparePages);

  pages.push({
    ...base('/changelog/', 'docs.changelog', { kind: 'page', crumbs: [] }),
    body: [
      section('v2', `<code>${escape(release.version)}</code>`, b('docs.changelog.v2')),
      section('v1', p('docs.changelog.v1.heading'), renderChangelog(changelog)),
    ].join('\n'),
  });
  pages.push({
    ...base('/license/', 'docs.license', { kind: 'page', crumbs: [] }),
    body: [
      section('mit', p('docs.license.mit.heading'), code(license.trim())),
      section('bought', p('docs.license.bought.heading'), b('docs.license.bought.text')),
    ].join('\n'),
  });
  pages.push({
    ...base('/privacy/', 'docs.privacy', { kind: 'page', crumbs: [] }),
    body: keyed('docs.privacy', PRIVACY),
  });
  pages.push({
    path: '/404.html',
    file: '404.html',
    title: t('docs.not-found.title'),
    h1: p('docs.not-found.h1'),
    h1Text: t('docs.not-found.h1'),
    lede: p('docs.not-found.lede'),
    kind: 'page',
    crumbs: [],
    noindex: true,
    character: 'wave',
    body: b('docs.not-found.links'),
  });

  const list = items => `<ul class="doc-list">\n${items.map(page => `<li><a href="${page.path}">${page.h1}</a> <span>${escape(page.description)}</span></li>`).join('\n')}\n</ul>`;
  const find = path => pages.find(page => page.path === path);
  const compareIndex = { ...base('/compare/', 'docs.compare', { kind: 'page', crumbs: [] }), body: `${b('docs.compare.fair')}${list(comparePages)}` };
  pages.push(compareIndex);

  const START = [['setup', '/setup/'], ['install', '#platforms'], ['connect', '#providers'], ['own', '/docs/your-own-popup/']];
  const start = `<section id="start">\n<h2>${p('docs.start.heading')}</h2>\n<ol class="start">\n${START.map(([id, path], i) => `<li><a href="${path}"><strong>${i + 1}. ${escape(t(`docs.start.${id}.title`))}</strong><span>${escape(t(`docs.start.${id}.text`))}</span></a></li>`).join('\n')}\n</ol>\n</section>`;
  const tile = ({ path, name, logo }) => `<li><a href="${path}"><img src="/site/docs/logos/${logo}.svg" alt="" width="28" height="28">${escape(name)}</a></li>`;
  const grid = (id, key, items) => `<section id="${id}">\n<h2>${p(`${key}.heading`)}</h2>\n<p class="group-note">${p(`${key}.text`)}</p>\n<ul class="logo-grid">\n${items.map(tile).join('\n')}\n</ul>\n</section>`;
  const platformTiles = BUILDERS.map(builder => ({ name: builder.name, logo: builder.slug, path: MERGED.includes(builder.slug) ? `/docs/${builder.slug}/` : `/docs/install/${builder.slug}/` }));
  const providerTiles = [
    ...shipped.map(page => ({ name: providerName(passedIds(page, facts)[0]), logo: page.slug, path: MERGED.includes(page.slug) ? `/docs/${page.slug}/#connect` : `/docs/connect/${page.slug}/` })),
    { name: 'Any HTML form', logo: 'any-form', path: '/docs/connect/any-form/' },
    { name: 'Webhook', logo: 'webhook', path: '/docs/connect/webhook/' },
  ];
  const links = (id, paths) => `<section id="${id}">\n<h2>${p(`docs.${id}.heading`)}</h2>\n<ul class="link-list">\n${paths.map(path => `<li><a href="${path}">${find(path).h1}</a></li>`).join('\n')}\n</ul>\n</section>`;
  pages.push({
    ...base('/docs/', 'docs.index', { kind: 'page', crumbs: [] }),
    body: [
      start,
      grid('platforms', 'docs.platforms.grid', platformTiles),
      grid('providers', 'docs.providers.grid', providerTiles),
      links('reference', ['/docs/options/', '/docs/characters/', '/docs/platforms/']),
      links('learn', ['/how-it-works/', '/docs/exit-intent/', '/docs/popups-and-seo/', '/compare/']),
    ].join('\n'),
  });

  for (const page of pages) if (page.kind === 'guide' && !page.nav) page.nav = nav;
  return pages;
}

export const COMPARE_SLUGS = ['optinmonster', 'sumo', 'popup-maker'];
