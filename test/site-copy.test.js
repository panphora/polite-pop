import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCopy, inline, blocks, createCopy, standInFor, STAND_IN, PENDING } from '../site/pages/copy.js';

test('the copy file gives one value per "## key" line, trimmed, and skips notes above the first key and after a "## notes" line', () => {
  const copy = parseCopy('# Notes\nignored\n\n## docs.a.title\nHello\n\n## docs.a.text\nOne.\n\nTwo.\n\n## notes\nSources: https://example.com/help\n');
  assert.deepEqual(copy, { 'docs.a.title': 'Hello', 'docs.a.text': 'One.\n\nTwo.' });
});

test('a key written twice in the copy file stops the build', () => {
  assert.throws(() => parseCopy('## docs.a\nOne\n## docs.a\nTwo\n'), /appears twice/);
});

test('copy text is escaped, and only code, bold and safe links become markup', () => {
  assert.equal(inline('<b>&</b>'), '&lt;b&gt;&amp;&lt;/b&gt;');
  assert.equal(inline('Use `<script>` and **this** [guide](/docs/)'), 'Use <code>&lt;script&gt;</code> and <strong>this</strong> <a href="/docs/">guide</a>');
  assert.equal(inline('`**not bold**`'), '<code>**not bold**</code>');
  assert.throws(() => inline('[x](javascript:alert(1))'), /copy links must start/);
  assert.throws(() => inline('[x](//evil.example/)'), /copy links must start/);
});

test('blank lines split copy into paragraphs, and dash or number lines become lists', () => {
  assert.equal(blocks('- a\n- b\n\n1. x\n2. y\n\nOne\nline'), '<ul><li>a</li><li>b</li></ul>\n<ol><li>x</li><li>y</li></ol>\n<p>One line</p>');
});

test('a missing key is recorded and shows its placeholder, so the build can refuse it', () => {
  const copy = createCopy({ 'docs.a': 'Here' });
  assert.equal(copy.text('docs.a'), 'Here');
  assert.equal(copy.text('docs.b'), '{{docs.b}}');
  assert.deepEqual([...copy.missing], ['docs.b']);
  assert.deepEqual([...copy.used], ['docs.a', 'docs.b']);
});

test('stand-in copy is marked, titles stay short and distinct, descriptions fit the 120 to 155 rule', () => {
  const copy = createCopy({}, { standIn: true });
  assert.ok(copy.text('docs.x.text').startsWith(STAND_IN));
  assert.equal(copy.missing.size, 0);
  const titles = ['docs.connect.kit.title', 'docs.connect.substack.title', 'docs.install.wordpress.title'].map(standInFor);
  assert.equal(new Set(titles).size, 3);
  for (const title of titles) assert.ok(title.length <= 47, title);
  const description = standInFor('docs.connect.kit.description');
  assert.ok(description.length >= 120 && description.length <= 155, String(description.length));
});

test('a key marked COPY PENDING shows its own name and is listed as pending, so the build runs while the copy is written', () => {
  const copy = createCopy({ 'docs.a': PENDING, 'docs.b': 'Ready' });
  assert.equal(copy.text('docs.a'), 'COPY PENDING docs.a');
  assert.equal(copy.text('docs.b'), 'Ready');
  assert.deepEqual([...copy.pending], ['docs.a']);
  assert.equal(copy.missing.size, 0);
});
