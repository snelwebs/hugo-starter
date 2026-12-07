#!/usr/bin/env node
/**
 * Nothing the owner wrote goes missing: after a build, every page of the built site is compared with the snapshot.
 *
 *   node scripts/check-content.mjs [--snapshot snapshot] [--out dist|public|out] [--warn-only]
 *
 * Per web address (snapshot/routes.json):
 *   page        its own text (fullDesc); every section is in the page (id="section-<id>") or left out with a reason
 *               (an element with data-hidden-section="<id>" data-reason="…", e.g. a <template>; a contract's requiresAny); in each shown
 *               section, every field with content (and a list section, e.g. testimonials, not shown empty): title, subtitle, description, details, buttons (their titles),
 *               facts (their values), and each item's title, subtitle, description or details, buttons and facts;
 *               the page's own entries (their titles); its sub-pages where its page-layout contract shows them
 *               (data-page-contract marker); with a section navigation (data-section-nav), every shown section with a
 *               title linked (#section-<id>)
 *   collection  its title and every entry: its title, and a link to it unless the design shows entries whole in place
 *               (data-opens="inline": FAQ, testimonials); category: the same. Page entries and sub-pages: linked too
 *   entry       title, subtitle, text (fullDesc, else shortDesc), every custom field's value, facts, buttons
 * Photos are reported as notes (a design may show them as a background). Sample content the website never shows
 * (placeholder titles, Lorem ipsum, /placeholder.png) is not expected.
 *
 * Texts are compared by their first words, without tags, spaces or case, so a template may shorten them.
 * Exit 1 when something is missing (0 with --warn-only). Same file in every starter.
 */
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, arg, i, all) => (arg.startsWith('--') ? [...pairs, [arg.slice(2), all[i + 1]?.startsWith('--') ? true : all[i + 1] ?? true]] : pairs), []));
const snapshot = path.resolve(ROOT, typeof args.snapshot === 'string' ? args.snapshot : process.env.SKETCHFRONT_SNAPSHOT || 'snapshot');
const site = path.resolve(ROOT, typeof args.out === 'string' ? args.out : ['dist', 'out', 'public'].find((dir) => existsSync(path.join(ROOT, dir))) ?? 'dist');

/** Sections that are lists: shown only with these (Sketchfront's own website leaves them out without). */
const ITEM_SECTIONS = {
  faq: ['items'], how_does_works: ['items'], portfolio_or_projects: ['items'], tabs: ['items'], teams: ['items'],
  testimonials_or_reviews: ['items'], logo_clouds_stats: ['items', 'facts'],
};
const PLACEHOLDERS = new Set(['title', 'subtitle', 'sub title', 'sub item title', 'section title', 'link title', 'section sub title']);
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) => String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, c) => c[0] === '#'
  ? String.fromCodePoint(c[1].toLowerCase() === 'x' ? parseInt(c.slice(2), 16) : parseInt(c.slice(1), 10)) : ENTITIES[c.toLowerCase()] ?? m);
/** Comparable text: no tags, entities decoded, quotes and spaces unified, lower case. */
const norm = (s) => decode(String(s ?? '').replace(/<[^>]*>/g, ' ')).replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
/** The text a field must show, or "" for none / sample content. */
const textOf = (v) => {
  const t = norm(v);
  return !t || PLACEHOLDERS.has(t) || /lorem ipsum dolor sit amet/.test(t) ? '' : t;
};
const probe = (t) => t.slice(0, 40).replace(/\s+\S*$/, '') || t.slice(0, 40);
const imageOf = (item) => {
  const url = decode(String(item?.featureImage || item?.mediaUnsplash?.regular || item?.mediaUnsplash?.raw || ''));
  return /\/placeholder\.(png|jpe?g|webp)(\?|$)/i.test(url) ? '' : url;
};
const shown = (items) => (Array.isArray(items) ? items.filter((i) => i && (!i.status || i.status === 'active')) : []);
const rows = (groups) => Object.values(groups ?? {}).filter((r) => r && typeof r === 'object');

const read = async (file) => (file && existsSync(path.join(snapshot, file)) ? JSON.parse(await readFile(path.join(snapshot, file), 'utf8')) : null);
const dataOf = async (file, fallback) => (await read(file))?.data ?? fallback;
const pageFile = (address) => path.join(site, ...address.split('/').filter(Boolean).map(decodeURIComponent), 'index.html');

const problems = [];
const notes = [];
let pagesChecked = 0;
let sectionsChecked = 0;
let hidden = 0;

const routes = JSON.parse(await readFile(path.join(snapshot, 'routes.json'), 'utf8'));
for (const [lang, list] of Object.entries(routes)) {
  for (const [address, route] of Object.entries(list)) {
    const file = pageFile(address);
    if (!existsSync(file)) { problems.push(`${address}: no page built`); continue; }
    // Minified HTML (hugo --minify) drops attribute quotes: put them back inside tags, so one set of patterns reads both.
    const html = (await readFile(file, 'utf8')).replace(/<[^>]+>/g, (tag) => tag.replace(/(\s[\w:-]+)=([^\s"'=<>`]+)/g, '$1="$2"'));
    const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? html;
    const text = norm(main);
    pagesChecked++;
    /** A link to another address of the site in this page (with or without the trailing slash). */
    const linksTo = (target) => main.includes(`href="${target}"`) || main.includes(`href="${target.replace(/\/$/, '')}/"`);
    const byId = Object.fromEntries(Object.entries(list).map(([a, r]) => [`${r.kind}-${r.id}`, a]));
    const expectLink = (where, label, target, title) => {
      if (target && !linksTo(target)) problems.push(`${address} ${where}: ${label} not linked ("${textOf(title).slice(0, 60)}" → ${target})`);
    };
    const expect = (where, label, value, haystack = text) => {
      const t = textOf(value);
      if (t && !haystack.includes(probe(t))) problems.push(`${address} ${where}: ${label} missing ("${t.slice(0, 60)}")`);
    };

    if (route.kind === 'page') {
      const page = await dataOf(route.file, {});
      expect('page', 'text (fullDesc)', page.fullDesc);
      for (const section of shown(await dataOf(route.sections, []))) {
        sectionsChecked++;
        const id = String(section.id);
        const block = main.match(new RegExp(`id="section-${id}"[\\s\\S]*?(?=id="section-|<[a-z]+ [^>]*data-hidden-section|</main>)`))?.[0];
        if (!block) {
          const marker = main.match(new RegExp(`data-hidden-section="${id}"[^>]*data-reason="([^"]*)"`));
          if (marker) { hidden++; continue; }
          problems.push(`${address} section ${id} (${section.subsectionType}/${section.layoutName}): not in the page, and no reason given`);
          continue;
        }
        const where = `section ${id} (${section.subsectionType}/${section.layoutName})`;
        const b = norm(block);
        const needs = ITEM_SECTIONS[section.subsectionType];
        if (needs && !needs.some((field) => (field === 'items' ? shown(section.subMenu).length : rows(section.textGroups).some((r) => textOf(r.value))))) {
          problems.push(`${address} ${where}: shown without ${needs.join(' or ')} (an empty block; leave it out: requiresAny)`);
        }
        expect(where, 'title', section.title, b);
        expect(where, 'subtitle', section.subTitle, b);
        expect(where, 'description', section.shortDesc, b);
        expect(where, 'details', section.fullDesc, b);
        for (const link of rows(section.linkGroups)) if (link.linkUrl) expect(where, 'button', link.linkTitle, b);
        for (const fact of rows(section.textGroups)) expect(where, `fact "${textOf(fact.title)}"`, fact.value, b);
        const image = imageOf(section);
        if (image && !block.includes(image.split('/').pop().split('?')[0])) notes.push(`${address} ${where}: photo not shown`);
        for (const [n, item] of shown(section.subMenu).entries()) {
          const w = `${where} item ${n + 1}`;
          expect(w, 'title', item.title, b);
          expect(w, 'subtitle', item.subTitle, b);
          const desc = textOf(item.shortDesc);
          const details = textOf(item.fullDesc);
          if ((desc || details) && !(desc && b.includes(probe(desc))) && !(details && b.includes(probe(details)))) {
            problems.push(`${address} ${w}: description / details missing ("${(desc || details).slice(0, 60)}")`);
          }
          for (const link of rows(item.linkGroups)) if (link.linkUrl) expect(w, 'button', link.linkTitle, b);
          for (const fact of rows(item.textGroups)) expect(w, 'fact', fact.value, b);
          const itemImage = imageOf(item);
          if (itemImage && !block.includes(itemImage.split('/').pop().split('?')[0])) notes.push(`${address} ${w}: photo not shown`);
        }
      }
      if (route.entries) {
        for (const entry of (await dataOf(route.entries, {})).results ?? []) {
          expect('page entries', 'entry title', entry.title);
          if (main.includes('data-entries="inline"')) {
            const answer = [...main.matchAll(/<details\b[^>]*data-faq-entry="([^"]*)"[^>]*>([\s\S]*?)<\/details>/g)]
              .find(([, id]) => id === String(entry.id));
            if (!answer) problems.push(`${address} page entries: no inline answer for ${entry.id}`);
            else {
              const detail = await dataOf(list[byId[`page-entry-${entry.id}`]]?.file, {});
              expect('page entries', 'inline answer', [detail.fullDesc, entry.fullDesc, detail.shortDesc, entry.shortDesc].find(textOf), norm(answer[2]));
            }
          } else expectLink('page entries', 'entry', byId[`page-entry-${entry.id}`], entry.title);
        }
      }
      // The page layout's section navigation (data-section-nav): every shown section with a title, linked.
      const nav = main.match(/data-section-nav="([^"]*)"/)?.[1];
      if (nav && nav !== 'none') {
        const linked = shown(await dataOf(route.sections, [])).filter((sec) => textOf(sec.title) && main.includes(`id="section-${sec.id}"`));
        if (linked.length > 1) {
          for (const sec of linked) if (!main.includes(`href="#section-${sec.id}"`)) problems.push(`${address} section navigation (${nav}): section ${sec.id} not linked ("${textOf(sec.title).slice(0, 50)}")`);
        }
      }
      // The page layout's contract (data-page-contract marker): its sub-pages, when it shows them.
      const contract = main.match(/data-page-contract="([^"]*)"[^>]*data-sub-pages="([^"]*)"/);
      if (contract?.[2] === 'cards') {
        const base = `${address.replace(/\/$/, '')}/`;
        for (const [child, r] of Object.entries(list)) {
          if (r.kind === 'page' && child.startsWith(base) && !child.slice(base.length).includes('/')) {
            const title = (await dataOf(r.file, {})).title;
            expect(`sub-pages (${contract[1]})`, 'sub-page title', title);
            expectLink(`sub-pages (${contract[1]})`, 'sub-page', child, title);
          }
        }
      }
    } else if (route.kind === 'collection' || route.kind === 'category') {
      const collection = await dataOf(route.file, {});
      expect(route.kind, 'title', collection.title);
      // Families that show each entry whole in place (FAQ, testimonials) need no links (data-opens="inline").
      const inline = /data-opens="inline"/.test(main);
      for (const entry of (await dataOf(route.entries, {})).results ?? []) {
        expect(route.kind, 'entry title', entry.title);
        if (!inline) expectLink(route.kind, 'entry', byId[`entry-${entry.id}`], entry.title);
      }
    } else if (route.kind === 'entry' || route.kind === 'page-entry') {
      const entry = await dataOf(route.file, {});
      expect('entry', 'title', entry.title);
      expect('entry', 'subtitle', entry.subTitle);
      expect('entry', 'text', textOf(entry.fullDesc) ? entry.fullDesc : entry.shortDesc);
      for (const field of Array.isArray(entry.customFields) ? entry.customFields : []) {
        const value = Array.isArray(field?.value) ? field.value.join(', ') : field?.value;
        expect('entry', `field "${field?.label ?? field?.name}"`, value);
      }
      for (const fact of rows(entry.textGroups)) expect('entry', 'fact', fact.value);
      for (const link of rows(entry.linkGroups)) if (link.linkUrl) expect('entry', 'button', link.linkTitle);
      const image = imageOf(entry);
      if (image && !main.includes(image.split('/').pop().split('?')[0])) notes.push(`${address} entry: photo not shown`);
    }
  }
}

console.log(`${pagesChecked} pages, ${sectionsChecked} sections (${hidden} left out with a reason): ${problems.length} missing, ${notes.length} notes`);
for (const p of problems) console.log(`  missing: ${p}`);
for (const n of notes.slice(0, 30)) console.log(`  note: ${n}`);
if (notes.length > 30) console.log(`  … ${notes.length - 30} more notes`);
process.exit(problems.length && !args['warn-only'] ? 1 : 0);
