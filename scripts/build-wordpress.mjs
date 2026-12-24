import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as csstree from 'css-tree';
import { JSDOM } from 'jsdom';
import { WORKER_SOURCE, buildLibrary, characterIds } from './build.mjs';
import { zip } from '../site/setup/zip.js';

export const PLUGIN = 'wordpress/polite-pop';
export const SETUP_ID = 'polite-pop-setup';
export const SETUP_RESET = `#${SETUP_ID} :where(input, select, textarea, button, label, a, h1, h2, h3, p, ul, ol, li, table, fieldset, legend) { all: revert; }`;

const SHIPPED = /^polite-pop\.min\.js$|^polite-pop\.js$|^characters$/;
const PLACEHOLDER = /\{\{[a-z]+\.[\w.]+\}\}/g;
const SETUP_ENTRY = '/site/setup/setup.js';
const OMIT_MODULES = new Set(['/site/setup/zip.js']);
const SETUP_STYLES = ['site/shared/site.css', 'site/setup/setup.css'];
const FONTS_DIR = 'website-assets/fonts';

const isRootItem = item =>
  (item.type === 'PseudoClassSelector' && item.name.toLowerCase() === 'root')
  || (item.type === 'TypeSelector' && ['html', 'body'].includes(item.name.toLowerCase()));

function scopeSelector(selectorNode, id) {
  const plain = csstree.toPlainObject(selectorNode);
  const compounds = [[]];
  const combinators = [];
  for (const child of plain.children) {
    if (child.type === 'Combinator') {
      combinators.push(child);
      compounds.push([]);
    } else {
      compounds.at(-1).push(child);
    }
  }

  const rootFlags = compounds.map(compound => compound.some(isRootItem));
  for (let i = 0; i < compounds.length; i++) {
    if (!rootFlags[i]) continue;
    const rest = compounds[i].filter(item => !isRootItem(item) && !(item.type === 'IdSelector' && item.name === id));
    compounds[i] = [{ type: 'IdSelector', name: id }, ...rest];
  }

  while (compounds.length >= 2 && rootFlags[0] && rootFlags[1]) {
    const extra = compounds[1].filter(item => !(item.type === 'IdSelector' && item.name === id));
    compounds[0].push(...extra);
    compounds.splice(1, 1);
    combinators.splice(0, 1);
    rootFlags.splice(1, 1);
  }

  const startsScoped = compounds[0].some(item => item.type === 'IdSelector' && item.name === id);
  if (!startsScoped) {
    compounds.unshift([{ type: 'IdSelector', name: id }]);
    combinators.unshift({ type: 'Combinator', name: ' ' });
  }

  const children = [];
  for (let i = 0; i < compounds.length; i++) {
    children.push(...compounds[i]);
    if (i < combinators.length) children.push(combinators[i]);
  }
  return csstree.fromPlainObject({ type: 'Selector', children });
}

export function processSetupCss(cssText, { id = SETUP_ID, fontDir = './fonts/' } = {}) {
  const ast = csstree.parse(cssText);

  csstree.walk(ast, {
    visit: 'Atrule',
    enter(node) {
      if (node.name.toLowerCase() !== 'font-face' || !node.block) return;
      csstree.walk(node.block, {
        visit: 'Url',
        enter(urlNode) {
          if (urlNode.value.startsWith('/website-assets/fonts/')) {
            urlNode.value = `${fontDir}${basename(urlNode.value)}`;
          }
        },
      });
    },
  });

  csstree.walk(ast, {
    visit: 'Rule',
    enter(node) {
      if (this.atrule && this.atrule.name.toLowerCase().endsWith('keyframes')) return;
      if (!node.prelude || node.prelude.type !== 'SelectorList') return;
      node.prelude.children = new csstree.List().fromArray(
        node.prelude.children.toArray().map(child => (child.type === 'Selector' ? scopeSelector(child, id) : child))
      );
    },
  });

  const resetAst = csstree.parse(`#${id} :where(input, select, textarea, button, label, a, h1, h2, h3, p, ul, ol, li, table, fieldset, legend) { all: revert; }`);
  const lines = [...resetAst.children.toArray(), ...ast.children.toArray()].map(node => csstree.generate(node));
  return `${lines.join('\n')}\n`;
}

export function reachableModules(root = '.', entry = SETUP_ENTRY) {
  const seen = new Set();
  const queue = [entry];
  while (queue.length) {
    const current = queue.pop();
    if (seen.has(current) || OMIT_MODULES.has(current)) continue;
    seen.add(current);
    const source = readFileSync(join(root, current.slice(1)), 'utf8');
    for (const [, spec] of source.matchAll(/\b(?:from|import)\s*\(?\s*['"](\.\.?\/[^'"]+)['"]/g)) {
      const target = new URL(spec, `https://politepop.com${current}`).pathname;
      if (!OMIT_MODULES.has(target) && existsSync(join(root, target.slice(1)))) queue.push(target);
    }
  }
  return [...seen].sort();
}

export function extractSetupMarkup(html) {
  const dom = new JSDOM(html);
  const { document: doc } = dom.window;
  const setup = doc.getElementById('setup');
  const copy = doc.getElementById('setup-copy');
  const whereTpl = doc.getElementById('wp-step-where');
  if (!setup || !copy || !whereTpl) throw new Error('setup/index.html is missing #setup, #setup-copy, or #wp-step-where');
  for (const node of [...setup.querySelectorAll('[data-chrome], #step-get, [data-sheet], #cfg-preview')]) node.remove();
  for (const node of [...setup.querySelectorAll('[data-own-only]')]) node.setAttribute('hidden', '');

  const form = setup.querySelector('[data-form]');
  const stepWhere = whereTpl.content.firstElementChild.cloneNode(true);
  const placementGroup = setup.querySelector('[data-wp-placement]');
  const whereMore = stepWhere.querySelector('[data-where-more]');
  if (placementGroup && whereMore) {
    whereMore.append(...placementGroup.childNodes);
    placementGroup.remove();
  }
  if (form) {
    const existingSteps = [...form.querySelectorAll(':scope > .step')];
    const stepsFieldset = doc.createElement('fieldset');
    stepsFieldset.className = 'steps-controls';
    stepsFieldset.setAttribute('data-steps-fieldset', '');
    const legend = doc.createElement('legend');
    legend.className = 'sr-only';
    legend.textContent = 'Notice settings';
    stepsFieldset.append(legend, ...existingSteps);
    form.prepend(stepWhere, stepsFieldset);
  }

  const wrapper = doc.createElement('div');
  wrapper.className = setup.className;
  wrapper.innerHTML = setup.innerHTML.trim();
  const markup = `<?php\ndefined( 'ABSPATH' ) || exit;\n?>\n${wrapper.outerHTML}\n${copy.outerHTML}\n`;
  dom.window.close();
  return markup;
}

export function buildPreviewHtml(html) {
  const out = html.replace(/<script\s+src="\/site\/setup\/preview-frame\.js(?:\?[^"]*)?"><\/script>/, '<script src="./site/setup/preview-frame.js"></script>');
  if (!out.includes('./site/setup/preview-frame.js')) throw new Error('setup/preview.html is missing preview-frame.js script tag');
  return out;
}

export function copyScriptSource(outdir) {
  const entries = ['/src/auto.js', '/src/video/worker.js', ...characterIds().map(id => `/src/characters/${id}.js`)];
  const modules = new Set(entries.flatMap(entry => reachableModules('.', entry)));
  modules.delete(`/${WORKER_SOURCE}`);
  for (const mod of modules) {
    const dest = join(outdir, relative('/src', mod));
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(mod.slice(1), dest);
  }
}

export async function buildPluginScripts(outdir = join(PLUGIN, 'js')) {
  rmSync(outdir, { recursive: true, force: true });
  const core = await buildLibrary(outdir);
  for (const file of readdirSync(outdir)) if (!SHIPPED.test(file)) rmSync(join(outdir, file), { recursive: true });
  copyScriptSource(join(outdir, 'source'));
  return { core, characters: core.characters, files: walk(outdir).map(file => relative(outdir, file)).sort() };
}

export function buildPluginSetup(outdir = join(PLUGIN, 'setup'), { root = '.', hashes = {} } = {}) {
  rmSync(outdir, { recursive: true, force: true });
  mkdirSync(outdir, { recursive: true });

  for (const mod of [...reachableModules(root), '/site/setup/preview-frame.js']) {
    const rel = mod.slice(1);
    const dest = join(outdir, rel);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(root, rel), dest);
  }

  const fontsOut = join(outdir, 'fonts');
  mkdirSync(fontsOut, { recursive: true });
  for (const file of readdirSync(join(root, FONTS_DIR)).filter(name => !name.startsWith('.')).sort()) {
    copyFileSync(join(root, FONTS_DIR, file), join(fontsOut, file));
  }

  const combinedCss = SETUP_STYLES.map(path => readFileSync(join(root, path), 'utf8')).join('\n');
  writeFileSync(join(outdir, 'setup.css'), processSetupCss(combinedCss));
  writeFileSync(join(outdir, 'markup.php'), extractSetupMarkup(readFileSync(join(root, 'setup/index.html'), 'utf8')));
  writeFileSync(join(outdir, 'preview.html'), buildPreviewHtml(readFileSync(join(root, 'setup/preview.html'), 'utf8')));

  const jsHashes = Object.fromEntries(
    Object.entries(hashes)
      .filter(([key]) => key === 'polite-pop.min.js' || /^characters\/[\w-]+\.min\.js$/.test(key))
      .sort(([a], [b]) => a.localeCompare(b))
  );
  writeFileSync(join(outdir, 'hashes.js'), `export default ${JSON.stringify(jsHashes, null, 2)};\n`);

  return { files: walk(outdir).map(file => relative(outdir, file)).sort() };
}

export async function buildPlugin(dir = PLUGIN, { root = '.' } = {}) {
  copyFileSync(join(root, 'LICENSE.md'), join(dir, 'LICENSE.txt'));
  const scripts = await buildPluginScripts(join(dir, 'js'));
  const setup = buildPluginSetup(join(dir, 'setup'), { root, hashes: scripts.core.integrity });
  return { scripts, setup };
}

export function pluginVersions(dir = PLUGIN) {
  const main = readFileSync(join(dir, 'polite-pop.php'), 'utf8');
  const readme = readFileSync(join(dir, 'readme.txt'), 'utf8');
  return {
    header: /^ \* Version:\s*(\S+)/m.exec(main)?.[1],
    constant: /define\( 'POLITE_POP_VERSION', '([^']+)' \)/.exec(main)?.[1],
    stable: /^Stable tag:\s*(\S+)/m.exec(readme)?.[1],
  };
}

const walk = dir => readdirSync(dir, { withFileTypes: true }).filter(entry => !entry.name.startsWith('.')).flatMap(entry => (entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]));

export function leftPlaceholders(dir = PLUGIN) {
  return walk(dir)
    .filter(file => !file.startsWith(join(dir, 'js')) && !file.endsWith('.woff2'))
    .flatMap(file => (readFileSync(file, 'utf8').match(PLACEHOLDER) || []).map(found => `${relative(dir, file)}: ${found}`));
}

export async function pluginZip(dir = PLUGIN, outdir = 'dist', { version = JSON.parse(readFileSync('package.json', 'utf8')).version } = {}) {
  const versions = pluginVersions(dir);
  const problems = [];
  if (version.includes('-')) problems.push(`package.json is at ${version}, a pre-release`);
  if (new Set(Object.values(versions)).size !== 1 || !versions.header) problems.push(`plugin versions disagree: ${JSON.stringify(versions)}`);
  problems.push(...leftPlaceholders(dir).map(found => `copy placeholder left in ${found}`));
  if (problems.length) throw new Error(`not zipping the WordPress plugin:\n${problems.join('\n')}`);
  await buildPlugin(dir);
  const setupProblems = leftPlaceholders(dir).map(found => `copy placeholder left in ${found}`);
  if (setupProblems.length) throw new Error(`not zipping the WordPress plugin:\n${setupProblems.join('\n')}`);
  const files = walk(dir).sort().map(file => ({ name: `polite-pop/${relative(dir, file).split('\\').join('/')}`, bytes: readFileSync(file) }));
  mkdirSync(outdir, { recursive: true });
  const out = join(outdir, `polite-pop-wordpress-${versions.header}.zip`);
  writeFileSync(out, zip(files));
  return { out, files: files.map(f => f.name) };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--zip')) {
    try {
      const { out, files } = await pluginZip();
      console.log(`wrote ${out} (${files.length} files)`);
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  } else {
    const { scripts, setup } = await buildPlugin();
    console.log(`built ${join(PLUGIN, 'js')} (${scripts.files.length} files) and ${join(PLUGIN, 'setup')} (${setup.files.length} files)`);
  }
}
