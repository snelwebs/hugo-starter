# Sketchfront Hugo starter

Build a Sketchfront website as a static Hugo site: every page, collection and entry of the website, in every
language, with its sections, menu, footer, colours, fonts and forms. The output (`public/`) goes on any web host.

The content comes from a **snapshot**: the website's public API answers as JSON files (format
`sketchfront-api-snapshot`, version 1). There are two ways to get one:

| Source | How |
|---|---|
| The website download | Admin panel → Profile → Download your websites → download the content ZIP, and copy its `api/` folder here as `snapshot/` |
| The live website | Set `site` in `hugo.toml` (`[params.cms]`), then `npm run fetch` (Node.js 20+): it writes `snapshot/` from the Websites API |

Both give the same files. The snapshot holds published content only, what visitors see.

### Content key

A website can require a key to read its content API (admin panel → **Developer Access**, under Account in the side bar and the profile menu:
"Require a key to read the content API"). Ask the owner for a **content key** there (one per developer or build;
it can only read, and the owner can revoke it), and set it as the environment variable
**`SKETCHFRONT_CONTENT_KEY`** wherever `npm run fetch` runs: your shell, or the host's environment variables. Never
put it in `hugo.toml` or commit it. `npm run fetch` sends it as `X-Content-Key`; without it, a website that requires
one answers 401 and the fetch stops with an explanation. The key is not needed by the built site (forms post without
it) and is not written into `snapshot/` or `public/`.

## Quick start

```bash
# 1. Get the content (one of the two)
cp -R ~/Downloads/mysite-export/api snapshot
# or: set site = "mysite.sketchfront.website" in hugo.toml, then
SKETCHFRONT_CONTENT_KEY=sfk_… npm run fetch   # the key only if the website requires one

# 2. Look at it
hugo server            # http://localhost:1313

# 3. Build it
npm run build          # → public/
npm run check          # every address built, no broken internal links
npm run check:content  # nothing the owner wrote is missing from the built pages
```

Requirements: Hugo **0.126 or later** (content adapters; extended not needed), and Node.js 20+ for `fetch` and
`check` only.

## Settings (`hugo.toml`)

| Setting | |
|---|---|
| `baseURL` | Where the site will be published (canonical links, sitemap) |
| `[params.cms] site` | The website's Sketchfront address or custom domain, e.g. `mysite.sketchfront.website`. Used by `npm run fetch` and by the forms |
| `[params.cms] api` | The Websites API, default `https://websites.sketchfront.io/api/websites/v1` |
| `[params.cms] snapshot` | The snapshot folder, default `snapshot`. It must be **inside** the project: Hugo reads no files outside it |

Settings can also come from the environment, e.g. `HUGO_PARAMS_CMS_SITE=mysite.sketchfront.website hugo`.

## How it works

```
snapshot/routes.json ──▶ content/_content.gotmpl ──▶ one Hugo page per web address (/about, /blog/my-post, /nl/…)
                                                       │ params: route {kind, id, file, sections?, entries?}, lang
                                                       ▼
                        layouts/partials/routes/render.html  (by kind)
                          page        → routes/page.html        sections in order (+ entries / sub-pages by page layout)
                          collection  → routes/collection.html  banner, categories, entries in the collection's design
                          category    → routes/collection.html
                          entry       → routes/entry.html       photo, facts (custom fields), text, buttons
                          page-entry  → routes/entry.html
```

- **Addresses** are those of the website (its `routes.json`), so links in the content work unchanged. An address with
  addresses under it becomes a Hugo section, so `/about` and `/about/team` do not collide. Other languages live under
  `/<code>`, and the menu's language links lead to the same page in each language.
- **Data**: `partial "parts/read.html" "<file>"` reads any snapshot file (the API answer: `.data` is the content);
  `partialCached "parts/site.html" $lang $lang` gives the language's settings, menu, routes and the address of each
  page, collection and entry by id (`.byId "page-12"`).
- **Sample content** the website never shows is left out here too: placeholder titles ("Subtitle", "Section Title"…),
  "Lorem ipsum" texts and the old `/placeholder.png` picture (`parts/text.html`, `parts/image.html`).
- **Theme**: the website's colour scheme and fonts become CSS variables (`partials/head/theme.html`), used by
  `assets/css/main.css`. A colour scheme with a dark background gets the dark styles.
- **Forms** render from their published definition (`<lang>/settings/form/<group>.json`) and post to the Websites API
  (`assets/js/site.js`, `forms/submit`, with `site` as `X-Auth-API-Website-Id`). Messages arrive in the website's
  admin panel as before. Set `site` before publishing, otherwise the snapshot's website address is used.

## Sections, page layouts, collections

**Sections** (`layouts/partials/sections/`): one template per section type (`subsectionType`). Each section is wrapped
in `<section class="section section-<type> layout-<LayoutName>">`.

| Type | Template |
|---|---|
| `headers` | Hero: photo behind, main heading, buttons, facts |
| `about_or_contacts` | Text and photo side by side, contact details, items as cards |
| `cta` | A coloured band with heading and buttons |
| `content` | The full text; items each with their own text, side by side |
| `faq` | Questions that open to their answer |
| `features_or_services` | A grid of cards |
| `how_does_works` | Numbered steps |
| `logo_clouds_stats` | Logos (photo only) or figures (title and label) |
| `portfolio_or_projects` | Photo grid with captions |
| `tabs` | Tabs (panels one below the other without JavaScript) |
| `teams` | People: portrait, name, role |
| `testimonials_or_reviews` | Quotes |
| `form` | Text, contact details and the form |
| anything else | `generic.html`: heading, text, items as cards, buttons |

The Next.js website has several designs per type (`layoutName`, e.g. `FeaturesStyle20`). Here every type but tabs
has **design variants** (call to action: card, split; about: story; team: cards; steps: timeline, split; features:
rows, icons; testimonials: featured, list; header: split, centred, cards; FAQ: columns, split; logos & stats: band;
projects: rows; content: aside, note; form: centred, photo; footer: centred, bar, contact), and every design is mapped to its closest variant in `data/templates/variants.json` (see the template
guide). To
give a design its own template, add `layouts/partials/sections/<type>/<LayoutName>.html` (context: `.section`,
`.site`); it is used instead of the type's template. Give it a contract in `data/templates/starter.json` (or your
own `data/templates/<name>.json`) under its partial path: the fields it shows (see [the template guide](docs/TEMPLATE_GUIDE.md)).

**Page layouts** (`templateLayoutName` of a page): their contracts in `data/templates/starter.json` (`pages`) say how a
page's own entries are shown (cards after the sections, or a list of their titles before them) and whether its
sub-pages are shown as cards. A layout not listed uses `default`. `npm run contract -- <LayoutName>` shows Sketchfront's
own design of a section or collection before you design yours.

**Collection designs** (`templateLayoutName` of a collection, e.g. `productsStyle2` → family `products`):

| Family | Template (`layouts/partials/collections/`) |
|---|---|
| blog, services, products, (default) | `cards.html` |
| events, jobs, locations, docs | `list.html` |
| gallery | `gallery.html` |
| faq | `faq.html` |
| people | `people.html` |
| testimonials | `testimonials.html` |

## The snapshot format

```
snapshot/manifest.json, routes.json, page-layouts.json, layout-catalog.json
snapshot/<lang>/settings.json, navigation.json, navigation/{pages,collections}.json
snapshot/<lang>/page/<id>.json, page/sections/<id>.json, page/section/<id>.json, page/entries/<id>.json, page/entry/<id>.json
snapshot/<lang>/collections/<id>.json, collections/entries/<id>.json, collections/entry/<id>.json
snapshot/<lang>/settings/form/<group>.json
```

Each file is the Websites API's answer as it is (`{status, status_message, data}`). A request `<endpoint>?id=<id>`
in language `<lang>` is the file `<lang>/<endpoint>/<id>.json`. `routes.json` maps every web address to its files.
Full reference: `docs/EXPORT_FORMAT.md` in the Sketchfront backend ("API copy").

## Publishing with automatic builds

Host the starter where it builds itself, and let Sketchfront start a build whenever the website changes (like the
Next.js website, which refreshes when the owner saves):

| Host | Set up |
|---|---|
| **Netlify** | Add new site → import this repository. `netlify.toml` sets the build (`npm run fetch && hugo --minify`, `public/`, Hugo 0.145). Add the environment variables `HUGO_PARAMS_CMS_SITE` = the website's address and, if the website requires one, `SKETCHFRONT_CONTENT_KEY` (mark it secret). Then Site configuration → Build & deploy → **Build hooks** → Add build hook |
| **Cloudflare Pages** | Workers & Pages → Create → Pages → Connect to Git. Build command `npm run fetch && hugo --minify`, output `public`, environment variables `HUGO_VERSION=0.145.0`, `NODE_VERSION=20`, `HUGO_PARAMS_CMS_SITE` (and `SKETCHFRONT_CONTENT_KEY` as a secret, if needed). Then Settings → Builds → **Deploy hooks** → Add |
| **statichost.eu** (Stockholm; European infrastructure throughout) | New site → connect this repository. `statichost.yml` sets the build (image `hugomods/hugo:node`: Hugo with Node.js; `npm run fetch && hugo --minify`; `public/`). Do not choose the dashboard's Hugo preset: its image has no Node.js for the fetch, and its "Build flags" are arguments to `hugo`. If the dashboard asks, choose Docker with that image and command. Set `HUGO_PARAMS_CMS_SITE` (and `SKETCHFRONT_CONTENT_KEY`, if needed) in the dashboard's environment variables. The build hook is `https://builder.statichost.eu/<your site name>` (no secret in it by default; with statichost.eu's "Enforce authentication" on, add an API token from statichost.eu → My account in the hook's form) |
| **Vercel** | Add New → Project → import this repository. Framework preset **Other** (the Hugo preset's own Hugo install can fail), build command `curl -fsSL https://github.com/gohugoio/hugo/releases/download/v0.145.0/hugo_0.145.0_linux-amd64.tar.gz | tar -xz hugo && npm run fetch && ./hugo --minify`, output `public`, environment variables `HUGO_PARAMS_CMS_SITE`, `HUGO_BASEURL` (the project's address) and `SKETCHFRONT_CONTENT_KEY` if needed. Then Settings → Git → **Deploy Hooks** → Create |

Copy the hook URL, then in the Sketchfront admin panel: **Developer Access → Automatic builds** → **+ Add build hook**
→ a name and the URL → **Save and build**. From then on every save starts a build (on a website with Publish: every
publish), at most one round a minute; changes within the minute are built when it is over. Each row shows its last
build and whether the host accepted it, with **Build now**, **Edit** and **Remove**.

A website can have up to **10 build hooks**: the starter on several hosts (statichost.eu and Netlify, say), or other
starters built from the same content. Every one is built after a change; one host failing does not stop the others.

Only Netlify, Cloudflare Pages, Vercel and statichost.eu build hooks are accepted. Treat a Netlify, Cloudflare or
Vercel hook URL as a password: anyone with it can start builds (Sketchfront stores it encrypted and never shows it in
full). A statichost.eu hook is only the site's name: anyone who knows it can start builds unless "Enforce
authentication" is on there, with its API token saved with the hook (stored encrypted, sent only to statichost.eu).

## Templates: contracts and checks

Every section template has a **contract** (`data/templates/starter.json`): the fields it shows. What a template does
not show is rendered below it (`parts/extras.html`), so nothing the owner wrote goes missing; a list section without
items (testimonials, FAQ, team…) is left out. `npm run check:content` compares every built page with the snapshot and
fails when content is missing. Design rules, the contract format, page and collection layouts, packages and a
checklist: **[docs/TEMPLATE_GUIDE.md](docs/TEMPLATE_GUIDE.md)**. Instructions for AI agents: [AGENTS.md](AGENTS.md).

## Where it runs

Tested end to end with automatic builds: statichost.eu, Vercel (framework preset Other), Netlify and Cloudflare Pages
(Continue to Pages, framework preset None).

## Limits

- A few designs per section type (24 variants, footers included, every Sketchfront design mapped to one) and one per collection family;
  the Sketchfront-hosted website has 156.
- Icons named in the content (e.g. `calendar-check`) are not drawn.
- Photos stay at their addresses (the website's CDN, Pexels, Unsplash).
- Google Fonts are loaded from Google. Self-host them if your privacy policy requires it.
- The site is as fresh as its last build: with automatic builds a minute or two after a save; otherwise fetch or
  download again after changes. Forms depend on the Sketchfront website.

## Local template packages

The included **Healthcare and Wellness** package is selected with `theme = "healthcare-wellness"`
in `hugo.toml`. Its `calm` theme pack, `sage` scheme, and `soft` / `light` / `dark` color styles are
configured under `[params.design]`. API content and operational settings remain the source of truth;
package selection is local. Set `theme = []` to use the original starter presentation.

See [the package guide](themes/healthcare-wellness/README.md) for options, content behavior,
installation, fallback rules, and validation. Run `npm run check:template` to check the package integration.
