#!/usr/bin/env node
// Build isolated outputs to verify package selection and configuration boundaries.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const temp = await mkdtemp(path.join(tmpdir(), 'hugo-template-'));
const fixture = await mkdtemp(path.join(root, '.template-check-'));
async function build(name, config, succeeds = true, snapshot = 'snapshot') {
  const overlay = path.join(temp, `${name}.toml`);
  const destination = path.join(temp, name);
  await writeFile(overlay, config);
  const result = spawnSync('hugo', ['--config', `hugo.toml,${overlay}`, '--destination', destination], { cwd: root, encoding: 'utf8' });
  if (!succeeds) {
    assert.notEqual(result.status, 0, 'Invalid package options must fail the build');
    assert.match(result.stdout + result.stderr, /unknown colorStyle/);
    return;
  }
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const check = spawnSync(process.execPath, ['scripts/check-site.mjs', '--public', destination], { cwd: root, encoding: 'utf8' });
  assert.equal(check.status, 0, check.stdout + check.stderr);
  // Nothing the owner wrote is missing, and list sections without content are left out (template contracts).
  const content = spawnSync(process.execPath, ['scripts/check-content.mjs', '--snapshot', snapshot, '--out', destination], { cwd: root, encoding: 'utf8' });
  assert.equal(content.status, 0, content.stdout + content.stderr);
  return await readFile(path.join(destination, 'index.html'), 'utf8');
}
try {
  const soft = await build('soft', '[params.design]\ncolorStyle = "soft"\n');
  assert.match(soft, /class="hw-hero"/);
  assert.match(soft, /healthcare-wellness\.min\.[a-f0-9]+\.css/);
  assert.match(soft, /--primary:\s*#235749/);
  const routes = JSON.parse(await readFile(path.join(root, 'snapshot/routes.json'), 'utf8'));
  const home = Object.values(routes).map(routes => routes['/']).find(Boolean);
  const sections = JSON.parse(await readFile(path.join(root, 'snapshot', home.sections), 'utf8')).data;
  const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&#34;').replaceAll("'", '&#39;');
  for (const section of sections) {
    if (typeof section.title === 'string' && section.title) assert.ok(soft.includes(escape(section.title)), `Missing API section heading: ${section.title}`);
  }
  const sparseSnapshot = path.join(fixture, 'snapshot');
  await cp(path.join(root, 'snapshot'), sparseSnapshot, { recursive: true });
  const sparseFile = path.join(sparseSnapshot, home.sections);
  const sparseContent = JSON.parse(await readFile(sparseFile, 'utf8'));
  sparseContent.data = [
    { id: 'sparse-hero', subsectionType: 'headers', title: 'API-only heading marker' },
    { id: 'fallback', subsectionType: 'unrecognized_type', title: 'Fallback content marker' },
  ];
  await writeFile(sparseFile, JSON.stringify(sparseContent));
  const sparse = await build('sparse', `[params.cms]\nsnapshot = ${JSON.stringify(path.relative(root, sparseSnapshot))}\n`, true, sparseSnapshot);
  assert.match(sparse, /API-only heading marker/);
  assert.match(sparse, /hw-no-image/);
  assert.doesNotMatch(sparse, /hw-hero-media|hw-services|hw-timeline/);
  assert.match(sparse, /Fallback content marker/);
  const api = await build('api', '[params.design]\nuseApiColors = true\nuseApiFonts = true\ncolorStyle = "light"\n');
  // Only the starter's settings layer should declare the API primary and fonts.
  assert.equal((api.match(/--primary:/g) || []).length, 1);
  assert.equal((api.match(/--font-body:/g) || []).length, 1);
  assert.match(api, /--bg:\s*#ffffff/);
  const dark = await build('dark', '[params.design]\ncolorStyle = "dark"\n');
  assert.match(dark, /color-scheme:\s*dark/);
  const baseline = await build('baseline', 'theme = []\n');
  assert.doesNotMatch(baseline, /hw-hero|healthcare-wellness\.min\.[a-f0-9]+\.css/);
  await build('invalid', '[params.design]\ncolorStyle = "unknown"\n', false);
  console.log('Template checks passed: API section headings, nothing missing (check-content), sparse content and fallback, all routes/links, local scheme, API colors/fonts, light/dark, disabled package, invalid-option validation.');
} finally {
  await rm(temp, { recursive: true, force: true });
  await rm(fixture, { recursive: true, force: true });
}
