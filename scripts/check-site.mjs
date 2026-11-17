#!/usr/bin/env node
/**
 * After `hugo`: every web address in snapshot/routes.json has its page in public/, and no internal link of the built
 * site points at a page or file that is not there.
 *
 *   node scripts/check-site.mjs [--snapshot snapshot] [--public public]
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, arg, i, all) => (arg.startsWith('--') ? [...pairs, [arg.slice(2), all[i + 1]]] : pairs), []));
const snapshot = path.resolve(ROOT, args.snapshot || 'snapshot');
const site = path.resolve(ROOT, args.public || 'public');

const routes = JSON.parse(await readFile(path.join(snapshot, 'routes.json'), 'utf8'));
const pageFile = (address) => path.join(site, ...address.split('/').filter(Boolean).map(decodeURIComponent), 'index.html');

const missing = [];
let count = 0;
for (const list of Object.values(routes)) {
  for (const address of Object.keys(list)) {
    count++;
    if (!existsSync(pageFile(address))) missing.push(address);
  }
}

const broken = new Map();
for (const file of await htmlFiles(site)) {
  const html = await readFile(file, 'utf8');
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    if (href.startsWith('//')) continue;
    const target = path.join(site, ...href.split('/').filter(Boolean).map(decodeURIComponent));
    if (!existsSync(target) && !existsSync(path.join(target, 'index.html'))) {
      broken.set(href, [...(broken.get(href) ?? []), path.relative(site, file)].slice(0, 3));
    }
  }
}

console.log(`${count} addresses, ${missing.length} without a page, ${broken.size} broken internal links`);
for (const address of missing) console.log(`  no page: ${address}`);
for (const [href, from] of broken) console.log(`  broken link: ${href} (in ${from.join(', ')})`);
process.exit(missing.length || broken.size ? 1 : 0);

async function htmlFiles(dir) {
  const out = [];
  for (const name of await readdir(dir)) {
    const full = path.join(dir, name);
    if ((await stat(full)).isDirectory()) out.push(...(await htmlFiles(full)));
    else if (name.endsWith('.html')) out.push(full);
  }
  return out;
}
