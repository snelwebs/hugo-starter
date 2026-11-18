#!/usr/bin/env node
/**
 * Fetch a website's public Websites API answers into snapshot/ (the same "sketchfront-api-snapshot" format as the
 * api/ folder of the website download, made by dgwebs-v2 ApiSnapshot): Hugo then builds the website from the files.
 *
 *   node scripts/fetch-snapshot.mjs [--site <website address>] [--api <Websites API URL>] [--out snapshot]
 *
 * Settings: --site / --api, else the environment variables HUGO_PARAMS_CMS_SITE / HUGO_PARAMS_CMS_API (what Hugo
 * reads too; set them on the host), else hugo.toml [params.cms] (site, api). The folder is replaced. Published content only, as visitors
 * see it. Files mirror the requests: "<endpoint>?id=<id>" in language <lang> → "<lang>/<endpoint>/<id>.json".
 *
 * Content key: a website that requires a key for its content API answers only with one. Set SKETCHFRONT_CONTENT_KEY
 * (the owner makes keys in the Sketchfront admin panel: Developer Access) as an environment
 * variable on your machine or host. Never put it in hugo.toml or the repository: it is sent as X-Content-Key only.
 */
import { mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PER_PAGE = 100;
const PARALLEL = 6;
const SECRET_KEYS = /api.?keys?|secret|token|password|security|email.?settings|recaptcha|payment|social.?login/i;

const args = parseArgs(process.argv.slice(2));
const config = await readConfig();
// The same environment variables Hugo reads (HUGO_PARAMS_CMS_SITE, HUGO_PARAMS_CMS_API), as set on a host.
const env = (name) => (process.env[name] || '').trim();
const site = (args.site || env('HUGO_PARAMS_CMS_SITE') || config.site || '').replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase();
const api = (args.api || env('HUGO_PARAMS_CMS_API') || config.api || 'https://websites.sketchfront.io/api/websites/v1').replace(/\/+$/, '');
const out = path.resolve(ROOT, args.out || 'snapshot');
const contentKey = (process.env.SKETCHFRONT_CONTENT_KEY || '').trim();
if (contentKey && !/^sfk_[0-9a-f]{48}$/.test(contentKey)) fail('SKETCHFRONT_CONTENT_KEY is not a content key (it starts with sfk_): copy it again from the admin panel.');
let refused = false;
if (!site) fail('No website: set the environment variable HUGO_PARAMS_CMS_SITE (on a host), or site under [params.cms] in hugo.toml, or pass --site <address>.');

const files = new Map();
const routes = {};
const counts = { pages: 0, sections: 0, collections: 0, entries: 0, forms: 0 };
let requests = 0;

console.log(`Fetching ${site} from ${api}`);
const settings = await one('settings', null);
if (!settings && refused) {
  fail(contentKey
    ? 'The website refused SKETCHFRONT_CONTENT_KEY (401): it was revoked or belongs to another website. Ask the owner for a new key (admin panel: Developer Access).'
    : "This website's content API needs a key (401). Set SKETCHFRONT_CONTENT_KEY to a content key the owner makes in the admin panel (Developer Access).");
}
if (!settings) fail(`The website's settings could not be read from ${api} for ${site}.`);
let languages = (settings.data?.languages ?? [])
  .filter((l) => /^[a-z]{2}$/.test(l?.code ?? ''))
  .map((l) => ({ code: l.code, name: l.name ?? null, nativeName: l.nativeName ?? null, isDefault: !!l.isDefault }));
const defaultLanguage = languages.find((l) => l.isDefault)?.code ?? languages[0]?.code ?? 'en';
if (!languages.length) languages = [{ code: defaultLanguage, name: null, nativeName: null, isDefault: true }];

for (const endpoint of ['page-layouts', 'layout-catalog', 'layout-contracts']) {
  const answer = await one(endpoint, null);
  if (answer) store(`${endpoint}.json`, answer);
}
for (const language of languages) await fetchLanguage(language.code, language.code === defaultLanguage);

const manifest = {
  format: 'sketchfront-api-snapshot',
  version: 1,
  exportedAt: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
  website: site,
  api: `Websites API v1 (public), ${api}`,
  languages,
  defaultLanguage,
  counts: { ...counts, files: files.size + 2, requests },
  files: ['manifest.json', 'routes.json', ...files.keys()],
};
files.set('routes.json', json(routes));
files.set('manifest.json', json(manifest));

await rm(out, { recursive: true, force: true });
for (const [file, text] of files) {
  const target = path.join(out, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, text);
}
console.log(`Done: ${path.relative(process.cwd(), out)} ${JSON.stringify(manifest.counts)}`);

// ─── One language ──────────────────────────────────────────────────────────

async function fetchLanguage(lang, isDefault) {
  const locale = isDefault ? null : lang;
  const prefix = isDefault ? '' : `/${lang}`;
  routes[lang] = {};

  const langSettings = await one('settings', locale);
  if (langSettings) store(`${lang}/settings.json`, withoutSecrets(langSettings));
  const navigation = await one('navigation', locale);
  if (!navigation) return console.warn(`  ${lang}: no navigation`);
  store(`${lang}/navigation.json`, navigation);
  for (const type of ['pages', 'collections']) {
    const answer = await one(`navigation?type=${type}`, locale);
    if (answer) store(`${lang}/navigation/${type}.json`, answer);
  }

  // Pages and collections from the menu tree, with their web addresses (as the frontend builds them).
  const pages = new Map();
  const collections = new Map();
  const walk = (items, parentPath, isRoot) => {
    for (const item of items ?? []) {
      if (!item || item.id === undefined) continue;
      const slug = String(item.titleSlug ?? '');
      const isHome = isRoot && item.parentId == null && (slug === 'home' || pages.size === 0);
      const own = isHome ? '' : `${parentPath}/${slug}`;
      const address = isHome ? prefix || '/' : prefix + own;
      if (['collection', 'collection-category'].includes(item.type)) collections.set(Number(item.id), { address, type: item.type });
      else if (['page', 'sub-page'].includes(item.type)) pages.set(Number(item.id), { address, type: item.type });
      walk(item.subMenu, isHome ? '' : own, false);
    }
  };
  walk(navigation.data, '', true);

  const formGroups = new Set();
  for (const [request, page] of await many([...pages.keys()].map((id) => `page?id=${id}`), locale)) {
    const id = Number(request.split('=')[1]);
    store(`${lang}/page/${id}.json`, page);
    counts.pages++;
    routes[lang][pages.get(id).address] = { kind: 'page', id, file: `${lang}/page/${id}.json`, sections: `${lang}/page/sections/${id}.json` };
  }
  const sectionIds = new Set();
  for (const [request, sections] of await many([...pages.keys()].map((id) => `page/sections?id=${id}`), locale)) {
    store(`${lang}/page/sections/${request.split('=')[1]}.json`, sections);
    for (const section of Array.isArray(sections.data) ? sections.data : []) {
      if (section?.id === undefined) continue;
      sectionIds.add(Number(section.id));
      if (typeof section.formGroup === 'string' && section.formGroup) formGroups.add(section.formGroup);
    }
  }
  for (const [request, section] of await many([...sectionIds].map((id) => `page/section?id=${id}`), locale)) {
    store(`${lang}/page/section/${request.split('=')[1]}.json`, section);
    counts.sections++;
  }

  for (const id of pages.keys()) {
    const entries = await allEntries('page/entries', id, locale);
    if (!entries?.data?.results?.length) continue;
    store(`${lang}/page/entries/${id}.json`, entries);
    routes[lang][pages.get(id).address].entries = `${lang}/page/entries/${id}.json`;
    const slugs = new Map(entries.data.results.map((e) => [Number(e.id), String(e.titleSlug ?? '')]));
    for (const [request, entry] of await many([...slugs.keys()].map((e) => `page/entry?id=${e}`), locale)) {
      const entryId = Number(request.split('=')[1]);
      store(`${lang}/page/entry/${entryId}.json`, entry);
      counts.entries++;
      routes[lang][`${pages.get(id).address.replace(/\/$/, '')}/${slugs.get(entryId)}`] =
        { kind: 'page-entry', id: entryId, page: id, file: `${lang}/page/entry/${entryId}.json` };
    }
  }

  for (const [request, collection] of await many([...collections.keys()].map((id) => `collections?id=${id}`), locale)) {
    const id = Number(request.split('=')[1]);
    const info = collections.get(id);
    store(`${lang}/collections/${id}.json`, collection);
    counts.collections++;
    const route = { kind: info.type === 'collection-category' ? 'category' : 'collection', id, file: `${lang}/collections/${id}.json` };
    const entries = await allEntries('collections/entries', id, locale);
    if (entries) {
      store(`${lang}/collections/entries/${id}.json`, entries);
      route.entries = `${lang}/collections/entries/${id}.json`;
    }
    routes[lang][info.address] = route;
    if (route.kind !== 'collection' || !entries) continue;
    const slugs = new Map((entries.data?.results ?? []).filter((e) => e?.id !== undefined).map((e) => [Number(e.id), String(e.titleSlug ?? '')]));
    for (const [entryRequest, entry] of await many([...slugs.keys()].map((e) => `collections/entry?id=${e}`), locale)) {
      const entryId = Number(entryRequest.split('=')[1]);
      store(`${lang}/collections/entry/${entryId}.json`, entry);
      counts.entries++;
      routes[lang][`${info.address.replace(/\/$/, '')}/${slugs.get(entryId)}`] =
        { kind: 'entry', id: entryId, collection: id, file: `${lang}/collections/entry/${entryId}.json` };
    }
  }

  for (const group of formGroups) {
    const form = await one(`settings/form?group=${encodeURIComponent(group)}`, locale);
    if (form) {
      store(`${lang}/settings/form/${group.replace(/[^A-Za-z0-9._-]+/g, '-') || 'form'}.json`, form);
      counts.forms++;
    }
  }
  routes[lang] = Object.fromEntries(Object.entries(routes[lang]).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  console.log(`  ${lang}: ${Object.keys(routes[lang]).length} addresses`);
}

async function allEntries(endpoint, id, locale) {
  let first = null;
  const results = [];
  for (let page = 1; page <= 200; page++) {
    const answer = await one(`${endpoint}?id=${id}&p=${page}&perPage=${PER_PAGE}`, locale);
    if (!answer) break;
    first ??= answer;
    const batch = answer.data?.results ?? [];
    results.push(...batch);
    if (page >= Number(answer.data?.totalPages ?? 1) || batch.length < PER_PAGE) break;
  }
  if (!first) return null;
  if (first.data && typeof first.data === 'object') {
    first.data.results = results.length ? results : first.data.results ?? null;
    if ('totalPages' in first.data) {
      first.data.totalPages = 1;
      first.data.currentPage = '1';
      first.data.currentPageTotalItems = results.length;
    }
  }
  delete first.params;
  return first;
}

// ─── Requests ──────────────────────────────────────────────────────────────

async function one(request, locale) {
  return (await many([request], locale)).get(request) ?? null;
}

/** GET API requests in one language, PARALLEL at a time; only answers with status 200 (request → answer). */
async function many(list, locale) {
  const result = new Map();
  const queue = [...new Set(list)];
  requests += queue.length;
  const headers = {
    Accept: 'application/json',
    'X-Auth-API-Website-Id': site,
    ...(locale ? { 'X-Content-Locale': locale } : {}),
    ...(contentKey ? { 'X-Content-Key': contentKey } : {}),
  };
  await Promise.all(Array.from({ length: Math.min(PARALLEL, queue.length) }, async () => {
    for (let request = queue.shift(); request !== undefined; request = queue.shift()) {
      try {
        const response = await fetch(`${api}/${request}`, { headers, redirect: 'manual', signal: AbortSignal.timeout(30000) });
        const body = response.ok ? await response.json().catch(() => null) : null;
        if (body && Number(body.status) === 200) result.set(request, body);
        else if (response.status === 401) refused = true;
        else if (response.status !== 404) console.warn(`  not copied: ${request}${locale ? ` (${locale})` : ''} → ${response.status}`);
      } catch (error) {
        console.warn(`  not copied: ${request} → ${error.message}`);
      }
    }
  }));
  // In the order asked (stable files and logs).
  return new Map([...new Set(list)].filter((r) => result.has(r)).map((r) => [r, result.get(r)]));
}

// ─── Helpers ───────────────────────────────────────────────────────────────

function store(file, answer) {
  files.set(file, json(withPositions(answer)));
}

/**
 * Text lists (textGroups) and buttons (linkGroups) are objects keyed "<group>.<row>", in the owner's order. Some
 * template languages (Hugo) sort object keys, so each row also gets its place: "position": 0, 1, 2…
 */
function withPositions(value) {
  if (Array.isArray(value)) return value.map(withPositions);
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [key, item] of Object.entries(value)) {
    if ((key === 'textGroups' || key === 'linkGroups') && item && typeof item === 'object' && !Array.isArray(item)) {
      out[key] = Object.fromEntries(Object.entries(item).map(([row, data], position) =>
        [row, data && typeof data === 'object' ? { ...withPositions(data), position } : data]));
    } else {
      out[key] = withPositions(item);
    }
  }
  return out;
}

function withoutSecrets(value) {
  if (Array.isArray(value)) return value.map(withoutSecrets);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).filter(([key]) => !SECRET_KEYS.test(key)).map(([key, item]) => [key, withoutSecrets(item)]));
}

function json(value) {
  return JSON.stringify(value, null, 4) + '\n';
}

async function readConfig() {
  try {
    const toml = await readFile(path.join(ROOT, 'hugo.toml'), 'utf8');
    const section = toml.split(/^\[params\.cms\]\s*$/m)[1]?.split(/^\[/m)[0] ?? '';
    const value = (key) => section.match(new RegExp(`^\\s*${key}\\s*=\\s*"([^"]*)"`, 'm'))?.[1];
    return { site: value('site'), api: value('api') };
  } catch {
    return {};
  }
}

function parseArgs(list) {
  const parsed = {};
  for (let i = 0; i < list.length; i++) if (list[i].startsWith('--')) parsed[list[i].slice(2)] = list[++i];
  return parsed;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
