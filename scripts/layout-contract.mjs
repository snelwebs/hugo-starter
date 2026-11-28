#!/usr/bin/env node
/**
 * Before designing a template for one of the website's designs (a section's layoutName, e.g. FeaturesStyle20, or a
 * collection design, e.g. blogStyle3): what Sketchfront's own design needs and shows (snapshot/layout-contracts.json,
 * from the Websites API), which sections or collections of the snapshot use it and what content they really have, and
 * which template of this starter renders them now with its contract.
 *
 *   npm run contract -- FeaturesStyle20
 *   npm run contract -- --type testimonials_or_reviews      (every design of a section type, and the content)
 *   node scripts/layout-contract.mjs <name> [--snapshot snapshot]
 *
 * Same file in every starter.
 */
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = (name) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : undefined; };
const snapshot = path.resolve(ROOT, opt('snapshot') || process.env.SKETCHFRONT_SNAPSHOT || 'snapshot');
const type = opt('type');
const name = argv.find((a, i) => !a.startsWith('--') && !argv[i - 1]?.startsWith('--'));
if (!name && !type) {
  console.log('Usage: npm run contract -- <LayoutName | collection design>   or   npm run contract -- --type <section type>');
  process.exit(1);
}

const read = async (file) => (existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : null);
const contracts = (await read(path.join(snapshot, 'layout-contracts.json')))?.data;
if (!contracts) console.log('No snapshot/layout-contracts.json: run npm run fetch again (the Websites API has it since 2026-11-18).\n');

// ─── Sketchfront's own design ──────────────────────────────────────────────
const words = (list) => (list?.length ? list.join(', ') : '–');
const count = (c) => (c ? `${c.min}${c.max === null ? '+' : `–${c.max}`}` : 'none');
function describeSection(layout, c) {
  console.log(`${layout} (Sketchfront's design)`);
  console.log(`  section needs: ${words(c.section?.required)}; shows when present: ${words(c.section?.optional)}`);
  console.log(`  buttons: ${count(c.section?.links)}   facts (text lists): ${count(c.section?.facts)}`);
  if (c.items) {
    console.log(`  items: ${c.items.min}${c.items.max === null ? '+' : `–${c.items.max}`}${c.items.columns ? `, ${c.items.columns} per row` : ''}${c.items.goodCounts?.length ? `, fills rows at ${c.items.goodCounts.join(', ')}` : ''}`);
    console.log(`  each item needs: ${words(c.itemFields?.required)}; shows when present: ${words(c.itemFields?.optional)}`);
  } else console.log('  items: not shown');
  if (c.media) console.log(`  media list: ${c.media.kind}, ${c.media.min}${c.media.max === null ? '+' : `–${c.media.max}`}`);
  if (c.notes) console.log(`  notes: ${c.notes}`);
}
let found = false;
for (const [sectionType, layouts] of Object.entries(contracts?.sections ?? {})) {
  for (const [layout, c] of Object.entries(layouts)) {
    if (layout === name || sectionType === type) { describeSection(layout, c); found = true; }
  }
}
const design = contracts?.collections?.[name];
if (design) {
  found = true;
  console.log(`${name} (Sketchfront's collection design, family ${design.family})`);
  console.log(`  ${design.name ?? ''}: made for ${words(design.kinds)}; photo ${design.photo?.shape ?? '?'}${design.photo?.required ? ' (needed)' : ''}`);
  console.log(`  shows: ${words(design.shows)}; featured field roles: ${words(design.roles)}; reads best from ${design.minEntries ?? 1} entries`);
  console.log(`  entries open: ${words(design.entryOpens)}; categories: ${words(design.categoryPlacements)}${design.notes ? `\n  notes: ${design.notes}` : ''}`);
}
if (contracts && !found) console.log(`No design "${name ?? type}" in layout-contracts.json.`);

// ─── Where the snapshot uses it, and what the content has ─────────────────
const filled = (o) => ['title', 'subTitle', 'shortDesc', 'fullDesc', 'featureImage', 'icon', 'linkGroups', 'textGroups']
  .filter((k) => { const v = o?.[k]; return v && (typeof v !== 'object' || Object.keys(v).length) && !/\/placeholder\./.test(String(v)); });
const routes = (await read(path.join(snapshot, 'routes.json'))) ?? {};
console.log('\nIn this snapshot:');
let uses = 0;
for (const [lang, list] of Object.entries(routes)) {
  for (const [address, route] of Object.entries(list)) {
    if (route.kind === 'page' && route.sections) {
      for (const s of (await read(path.join(snapshot, route.sections)))?.data ?? []) {
        if (s.layoutName !== name && s.subsectionType !== type) continue;
        uses++;
        const items = (s.subMenu ?? []).filter((i) => !i.status || i.status === 'active');
        console.log(`  ${lang} ${address} section ${s.id} (${s.subsectionType}/${s.layoutName}): ${filled(s).join(', ') || 'no content'}; ${items.length} items${items[0] ? ` (first: ${filled(items[0]).join(', ')})` : ''}`);
      }
    }
    if ((route.kind === 'collection') && name) {
      const c = (await read(path.join(snapshot, route.file)))?.data;
      if (c?.templateLayoutName === name) { uses++; console.log(`  ${lang} ${address} collection ${c.id}`); }
    }
  }
}
if (!uses) console.log('  not used');

// ─── This starter's template and its contract ─────────────────────────────
console.log('\nThis starter:');
const own = [];
for (const dir of [path.join(ROOT, 'data/templates'), ...(existsSync(path.join(ROOT, 'themes')) ? (await readdir(path.join(ROOT, 'themes'))).map((t) => path.join(ROOT, 'themes', t, 'data/templates')) : [])]) {
  if (!existsSync(dir)) continue;
  for (const f of await readdir(dir)) if (f.endsWith('.json')) own.push(...Object.entries((await read(path.join(dir, f)))?.sections ?? {}));
}
// The JS starters' section contracts: Next.js components/, Astro src/components/, Nuxt app/components/, SvelteKit
// src/lib/components/, Angular src/app/components/ (sections/contracts.json).
const SECTION_DIRS = ['components/sections', 'src/components/sections', 'app/components/sections', 'src/lib/components/sections', 'src/app/components/sections'];
for (const dir of SECTION_DIRS) {
  const file = await read(path.join(ROOT, dir, 'contracts.json'));
  if (file) own.push(...Object.entries(file).filter(([k]) => k[0] !== '$'));
}
// The design variant the layout is mapped to (Hugo: data/templates/variants.json).
const variants = {};
for (const dir of [path.join(ROOT, 'data/templates'), ...SECTION_DIRS.map((d) => path.join(ROOT, d))]) {
  if (!existsSync(dir)) continue;
  for (const f of await readdir(dir)) if (f.endsWith('.json')) Object.assign(variants, (await read(path.join(dir, f)))?.variants ?? {});
}
const variant = name ? variants[name.toLowerCase()] : undefined;
if (variant) console.log(`  mapped to the design variant "${variant}"${variant === 'default' ? ' (the type\'s own template)' : ` (Hugo: sections/variants/${variant}.html; the JS starters: BY_VARIANT["${variant}"])`}`);
const mine = own.filter(([key]) => key === name || key.endsWith(`/${name}.html`) || (variant && (key === `sections/variants/${variant}.html` || key === variant))
  || (type && (key === type || key.endsWith(`/${type}.html`) || key.startsWith(`sections/variants/${type}/`))));
for (const [key, c] of mine) console.log(`  ${key}: shows ${words(c.section)}; items ${words(c.items)}; left out without ${words(c.requiresAny)}`);
if (!mine.length) {
  console.log(`  no template for ${name ?? type} of its own: the section type's template renders it (and the extras show what it leaves out).`);
  console.log('  To add one: docs/TEMPLATE_GUIDE.md, section 3.');
}
