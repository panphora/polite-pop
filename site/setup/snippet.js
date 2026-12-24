import { RELEASE } from '../shared/release.js';

const CORE = 'polite-pop.min.js';

const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const escapeHtml = text => String(text).replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);

export const configScript = config => `window.politePopConfig = ${safeJson(config)};`;

export function scriptTags(config, { integrity = {}, latest = false, release = RELEASE } = {}) {
  if (!latest && !integrity[CORE]) throw new Error(`no integrity hash for ${CORE}`);
  const src = `${latest ? release.latest : release.pinned}${CORE}`;
  const check = latest ? '' : ` integrity="${integrity[CORE]}" crossorigin="anonymous"`;
  return `<script>${configScript(config)}</script>\n<script async src="${src}"${check}></script>`;
}

const paragraphs = text => String(text).split(/\n\s*\n/).map(part => part.trim()).filter(Boolean).map(part => `    <p>${escapeHtml(part)}</p>`).join('\n');

export function exampleHtml(copy, example = {}) {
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
  <script src="polite-pop-config.js"></script>
  <script>window.politePopConfig = Object.assign({}, window.politePopConfig, ${safeJson({ ...example, pages: { include: ['/**'], exclude: [] } })});</script>
  <script async src="${CORE}"></script>
  <script>document.getElementById('start-again').addEventListener('click', function () { if (window.PolitePop) window.PolitePop.reset(); });</script>
</body>
</html>
`;
}

export function readme(reopen, copy) {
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
    copy.readmeTry,
    '',
    copy.readmeChange,
    reopen,
    '',
    copy.readmeLicense,
    '',
  ].join('\n');
}

export function selfHostFiles({ config, character = null, bundle, license, reopen, copy, example }) {
  return [
    { name: `polite-pop/${CORE}`, bytes: bundle },
    ...(character ? [{ name: `polite-pop/characters/${character.id}.min.js`, bytes: character.script }] : []),
    ...(character?.art ? [{ name: `polite-pop/characters/${character.id}.avif`, bytes: character.art }] : []),
    ...(character?.video ? [{ name: `polite-pop/characters/${character.id}.avc`, bytes: character.video }] : []),
    { name: 'polite-pop/polite-pop-config.js', text: `${configScript(config)}\n` },
    { name: 'polite-pop/example.html', text: exampleHtml(copy, example) },
    { name: 'polite-pop/README.txt', text: readme(reopen, copy) },
    { name: 'polite-pop/LICENSE.txt', text: license },
  ];
}
