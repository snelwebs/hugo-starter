#!/usr/bin/env node
// Build isolated outputs to verify package selection and configuration boundaries. Each package case names its
// theme, so the checks do not depend on the theme hugo.toml selects.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const temp = await mkdtemp(path.join(tmpdir(), 'hugo-template-'));
const fixture = await mkdtemp(path.join(root, '.template-check-'));
async function build(name, config, succeeds = true, snapshot = 'snapshot', failure = /unknown colorStyle/) {
  const overlay = path.join(temp, `${name}.toml`);
  const destination = path.join(temp, name);
  await writeFile(overlay, config);
  const result = spawnSync('hugo', ['--config', `hugo.toml,${overlay}`, '--destination', destination], { cwd: root, encoding: 'utf8' });
  if (!succeeds) {
    assert.notEqual(result.status, 0, 'Invalid package options must fail the build');
    assert.match(result.stdout + result.stderr, failure);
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
  const soft = await build('soft', 'theme = "healthcare-wellness"\n[params.design]\ncolorStyle = "soft"\n');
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
  const sparse = await build('sparse', `theme = "healthcare-wellness"\n[params.cms]\nsnapshot = ${JSON.stringify(path.relative(root, sparseSnapshot))}\n`, true, sparseSnapshot);
  assert.match(sparse, /API-only heading marker/);
  assert.match(sparse, /hw-no-image/);
  assert.doesNotMatch(sparse, /hw-hero-media|hw-services|hw-timeline/);
  assert.match(sparse, /Fallback content marker/);
  const api = await build('api', 'theme = "healthcare-wellness"\n[params.design]\nuseApiColors = true\nuseApiFonts = true\ncolorStyle = "light"\n');
  // Only the starter's settings layer should declare the API primary and fonts.
  assert.equal((api.match(/--primary:/g) || []).length, 1);
  assert.equal((api.match(/--font-body:/g) || []).length, 1);
  assert.match(api, /--bg:\s*#ffffff/);
  const dark = await build('dark', 'theme = "healthcare-wellness"\n[params.design]\ncolorStyle = "dark"\n');
  assert.match(dark, /color-scheme:\s*dark/);
  const baseline = await build('baseline', 'theme = []\n');
  assert.doesNotMatch(baseline, /hw-hero|healthcare-wellness\.min\.[a-f0-9]+\.css/);
  await build('invalid', 'theme = "healthcare-wellness"\n[params.design]\ncolorStyle = "unknown"\n', false);

  // [params.design] is shared: the starter and every package resolve it the same way.
  const settings = JSON.parse(await readFile(path.join(root, 'snapshot', home.file.split('/')[0], 'settings.json'), 'utf8')).data;
  const shared = await build('starter-design', 'theme = []\n[params.design]\nthemePack = "calm"\ncolorScheme = "sage"\ncolorStyle = "soft"\n');
  assert.match(shared, /--primary:\s*#235749/, 'theme = [] must use [params.design] colorScheme');
  assert.match(shared, /--radius:\s*1\.5rem/, 'theme = [] must use [params.design] themePack');
  assert.match(shared, /--bg:\s*#fcfbf7/, 'theme = [] must use [params.design] colorStyle');
  const site = await build('site', 'theme = []\n[params.design]\nthemePack = "site"\ncolorStyle = "site"\ncolorScheme = "site"\n');
  assert.match(site, new RegExp(`--primary:\\s*${settings.colorScheme.primary}`, 'i'), '"site" must keep the website colours');
  assert.match(site, new RegExp(`data-background="${settings.colorScheme.baseBackground || 'light'}"`));
  const services = await build('home-services', 'theme = "home-services-cleaning"\n[params.design]\ncolorStyle = "dark"\ncolorScheme = "sage"\nprimary = "#2b51ab"\n');
  assert.match(services, /--primary:\s*#2b51ab/, 'a single colour overrides the scheme');
  assert.match(services, /--secondary:\s*#864d39/, 'the rest of the scheme is kept');
  assert.match(services, /data-background="dark"/);
  assert.doesNotMatch(services, /healthcare-wellness\.min/);
  const legacy = await build('home-services-legacy', 'theme = "home-services-plumbing"\n[params.homeServices.theme]\naccent = "#111111"\n');
  assert.match(legacy, /--accent:\s*#111111/, '[params.homeServices.theme] still overrides');
  await build('invalid-scheme', 'theme = "home-services-electrical"\n[params.design]\ncolorScheme = "nope"\n', false, 'snapshot', /unknown colorScheme "nope"/);
  await build('invalid-colour', 'theme = []\n[params.design]\nprimary = "blue"\n', false, 'snapshot', /primary in \[params.design\] must be a three- or six-digit hex/);
  // Yoga Studio: its section designs and the appearance control; sparse content keeps the starter's fallbacks.
  const yoga = await build('yoga-studio', 'theme = "yoga-studio"\n');
  assert.match(yoga, /yoga-studio\.min\.[a-f0-9]+\.css/);
  assert.match(yoga, /data-template="yoga-studio\/sections\/headers\.html"/);
  assert.match(yoga, /class="appearance-select" data-appearance-control/);
  sparseContent.data = [
    { id: 'yoga-hero', subsectionType: 'headers', title: 'Yoga heading marker' },
    { id: 'yoga-services', subsectionType: 'features_or_services', title: 'Yoga services marker' },
    { id: 'yoga-reviews', subsectionType: 'testimonials_or_reviews', title: 'Hidden reviews marker', subMenu: [] },
    { id: 'fallback', subsectionType: 'unrecognized_type', title: 'Fallback content marker' },
  ];
  await writeFile(sparseFile, JSON.stringify(sparseContent));
  const yogaSparse = await build('yoga-sparse', `theme = "yoga-studio"\n[params.cms]\nsnapshot = ${JSON.stringify(path.relative(root, sparseSnapshot))}\n`, true, sparseSnapshot);
  assert.match(yogaSparse, /Yoga heading marker/);
  assert.doesNotMatch(yogaSparse, /studio-hero-photo|studio-service-list/, 'no photo and no items draw nothing');
  assert.match(yogaSparse, /studio-service-orbit/);
  assert.match(yogaSparse, /data-hidden-section="yoga-reviews"/, 'testimonials without items are left out');
  assert.doesNotMatch(yogaSparse, /Hidden reviews marker/);
  assert.match(yogaSparse, /Fallback content marker/);
  console.log('Template checks passed: API section headings, nothing missing (check-content), sparse content and fallback, all routes/links, local scheme, API colors/fonts, light/dark, disabled package, invalid-option validation; shared [params.design] on the starter and Home Services (site values, scheme + single colour, legacy overrides, invalid scheme/colour); Yoga Studio with sparse content.');
} finally {
  await rm(temp, { recursive: true, force: true });
  await rm(fixture, { recursive: true, force: true });
}
