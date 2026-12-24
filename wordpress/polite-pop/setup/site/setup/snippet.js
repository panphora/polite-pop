import { RELEASE } from '../shared/release.js';
import { readOpen, exportConfig, EMBED_BOX, YES_EVENT } from './state.js';

const CORE = 'polite-pop.min.js';

const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const escapeHtml = text => String(text).replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);

export const configScript = config => `window.politePopConfig = ${safeJson(exportConfig(config))};`;

export function embedBox(embed) {
  return `<div id="${EMBED_BOX.slice(1)}" hidden>\n${String(embed).trim()}\n</div>`;
}

export function yesListener(name, call) {
  const line = String(call ?? '').trim().replace(/;+$/, '').replace(/<\/(script)/gi, '<\\/$1');
  return `<script>
  document.addEventListener(${safeJson(name || YES_EVENT)}, function () {
    ${line ? `${line};` : '// Open your signup form here.'}
  });
  // After a signup, call PolitePop.record('signedUp') so it stops asking.
</script>`;
}

export function ownCode(config, own = {}) {
  const open = readOpen(config.open);
  if (open.opens !== 'signup') return { before: '', after: '' };
  if (open.form === 'embed' && own.embed) return { before: embedBox(own.embed), after: '' };
  if (open.form === 'code') return { before: '', after: yesListener(open.event, own.call) };
  return { before: '', after: '' };
}

export function scriptTags(config, { integrity = {}, latest = false, release = RELEASE, own = {} } = {}) {
  if (!latest && !integrity[CORE]) throw new Error(`no integrity hash for ${CORE}`);
  const src = `${latest ? release.latest : release.pinned}${CORE}`;
  const check = latest ? '' : ` integrity="${integrity[CORE]}" crossorigin="anonymous"`;
  const { before, after } = ownCode(config, own);
  return [before, `<script>${configScript(config)}</script>`, `<script async src="${src}"${check}></script>`, after].filter(Boolean).join('\n');
}

const paragraphs = text => String(text).split(/\n\s*\n/).map(part => part.trim()).filter(Boolean).map(part => `    <p>${escapeHtml(part)}</p>`).join('\n');

export function exampleHtml(copy, example = {}, before = '') {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(copy.exampleTitle)}</title>
  <style>
    body { max-width: 40rem; margin: 0 auto; padding: 32px 16px 60vh; font: 18px/1.6 system-ui, sans-serif; color: #272C38; background: #F6F7F9; }
    button { min-height: 44px; padding: 0 16px; font: inherit; }
  </style>
</head>
<body>
  <article>
    <h1>${escapeHtml(copy.exampleHeading)}</h1>
${paragraphs(copy.exampleBody)}
    <p><button type="button" id="start-again">${escapeHtml(copy.exampleAgain)}</button></p>
  </article>
${before ? `  ${before}\n` : ''}  <script src="polite-pop-config.js"></script>
  <script>window.politePopConfig = Object.assign({}, window.politePopConfig, ${safeJson({ ...example, pages: { include: ['/**'], exclude: [] } })});</script>
  <script async src="${CORE}"></script>
  <script>document.getElementById('start-again').addEventListener('click', function () { if (window.PolitePop) window.PolitePop.reset(); });</script>
</body>
</html>
`;
}

export function readme(reopen, copy, extra = '') {
  return [
    copy.readmeTitle,
    '',
    copy.readmeIntro,
    '',
    `1. ${copy.readmeUpload}`,
    `2. ${copy.readmePaste}`,
    '',
    '<script src="/polite-pop/polite-pop-config.js"></script>',
    `<script async src="/polite-pop/${CORE}"></script>`,
    '',
    ...(extra ? [copy.readmeOwn, '', extra, ''] : []),
    copy.readmeTry,
    '',
    copy.readmeChange,
    reopen,
    '',
    copy.readmeLicense,
    '',
  ].join('\n');
}

export function selfHostFiles({ config, character = null, bundle, license, reopen, copy, example, own = {} }) {
  const { before, after } = ownCode(config, own);
  return [
    { name: `polite-pop/${CORE}`, bytes: bundle },
    ...(character ? [{ name: `polite-pop/characters/${character.id}.min.js`, bytes: character.script }] : []),
    ...(character?.art ? [{ name: `polite-pop/characters/${character.id}.avif`, bytes: character.art }] : []),
    ...(character?.video ? [{ name: `polite-pop/characters/${character.id}.avc`, bytes: character.video }] : []),
    { name: 'polite-pop/polite-pop-config.js', text: `${configScript(config)}\n` },
    { name: 'polite-pop/example.html', text: exampleHtml(copy, example, before) },
    { name: 'polite-pop/README.txt', text: readme(reopen, copy, [before, after].filter(Boolean).join('\n')) },
    { name: 'polite-pop/LICENSE.txt', text: license },
  ];
}
