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
| `theme` | The template package to use, e.g. `"healthcare-wellness"` or `"home-services-cleaning"`. `theme = []` uses the starter's own templates. See [Templates](#templates) |
| `[params.design]` | The local look (colours, fonts, light or dark) for **every** template: the starter and every package. See [The `params.design` settings](#the-paramsdesign-settings) |
| `[params.homeServices.theme]` | Older colour overrides for the **Home Services** packages; still work, applied after `[params.design]`. Prefer `[params.design]` |

Settings can also come from the environment, e.g. `HUGO_PARAMS_CMS_SITE=mysite.sketchfront.website hugo` or
`HUGO_PARAMS_DESIGN_COLORSTYLE=dark hugo server`.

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

## Templates

A template only decides **how** content looks. **What** is shown always comes from the snapshot. The full rulebook
is **[docs/TEMPLATE_GUIDE.md](docs/TEMPLATE_GUIDE.md)**, and instructions for AI agents are in [AGENTS.md](AGENTS.md).
This section summarises how templates work, how to make one, the rules, the checks and the `params.design` settings.

### How a template is chosen

Each section in the snapshot has a type (`subsectionType`, e.g. `headers`) and a Sketchfront design name (`layoutName`,
e.g. `HeaderStyle4`). `layouts/partials/sections/choose.html` picks the first template that exists, in this order:

| # | Template | Where | Used for |
|---|---|---|---|
| 1 | A design of its own | `layouts/partials/sections/<type>/<LayoutName>.html` | One Sketchfront design |
| 2 | The package's choice | the selected theme's `partials/design/section-template.html` returns a partial path, or `""` | A whole template package |
| 3 | A design variant | `layouts/partials/sections/variants/<type>/<variant>.html`, mapped in `data/templates/variants.json` | A family of similar designs |
| 4 | The type's template | `layouts/partials/sections/<type>.html` | Every section of that type |
| 5 | The generic template | `layouts/partials/sections/generic.html` | Anything else |

Then `sections/render.html` draws the section:

```
section ──▶ choose.html ──▶ template + contract (data/templates/*.json)
                                 │
              contract.requiresAny has no content? ──yes──▶ section left out (<template data-hidden-section>)
                                 │ no
                                 ▼
      <section class="section section-<type> layout-<LayoutName>" data-template="<partial>">
        the template                 (the fields its contract lists)
        parts/extras.html            (every other field with content, so nothing goes missing)
      </section>
```

A template package is a Hugo theme in `themes/<name>/`. It plugs into the starter through optional hook partials.
The starter calls each hook only if it exists:

| Hook (in the theme's `layouts/partials/design/`) | Called from | Does |
|---|---|---|
| `section-template.html` | `sections/choose.html` | Returns the package partial for a section, or `""` to let the starter decide |
| `head.html` | `_default/baseof.html`, after `main.css` and the shared design styles | Adds the package's stylesheet and refines the resolved look (it receives the settings with `.design`) |
| `theme-settings.html` | `_default/baseof.html`, after `[params.design]` is applied | Changes the resolved settings (e.g. the older Home Services colour overrides) |
| `nav-end.html` | `partials/nav.html` | Adds controls at the end of the menu (e.g. an appearance switch) |
| `collection-template.html` | `routes/collection.html` | Returns the package partial for a collection family's list, or `""` |

Pages, entries, navigation, footer, forms, routes and languages stay with the starter unless a hook replaces them.

### Included template packages

| `theme =` | Package | Default look (`themePack`, `colorStyle`, `colorScheme`) | Guide |
|---|---|---|---|
| `[]` | The starter's own templates | the website's (`site`) | [docs/TEMPLATE_GUIDE.md](docs/TEMPLATE_GUIDE.md) |
| `"healthcare-wellness"` | Healthcare and Wellness: its own header, services, steps, testimonials and call to action | `calm`, `soft`, `sage` | [themes/healthcare-wellness/README.md](themes/healthcare-wellness/README.md) |
| `"home-services-cleaning"`, `"home-services-plumbing"`, `"home-services-electrical"` | Home Services: hero, services and collection lists, built on the shared `home-services` theme | the website's (`site`) | [docs/TEMPLATE_PACKAGES.md](docs/TEMPLATE_PACKAGES.md) |
| `"yoga-studio"` | Yoga Studio: arched-photo hero, alternating service rows, ruled practice steps, featured quote, figures, portrait cards, editorial blog and services index, Light/Dark control | the website's (`site`) | [themes/yoga-studio/README.md](themes/yoga-studio/README.md) |

Every package takes the same `[params.design]` settings (below); the column shows the look each uses when they are left out.

To compare packages without changing `hugo.toml`, run
`hugo server --theme home-services-plumbing --port 1315 --renderToMemory --noBuildLock`.

### The `params.design` settings

`[params.design]` in `hugo.toml` sets the **look** of the site: brand colours, fonts, corner radius, and a light or
dark page. It works the same with **every** template: the starter's own (`theme = []`) and every package. So you can
switch `theme` and keep your look. Content, contact details, menu, SEO, forms and routes always come from the API.
The API's own `themePack` and `colorStyle` settings do not choose the look here; this local block does.

**How it works.** Before any template is drawn, `layouts/partials/parts/design.html` takes the website's settings
from the snapshot and applies `[params.design]` on top. Every template, and the starter's CSS variables
(`head/theme.html`), then use the result. One place decides colours and fonts, so `--primary` is written once.

```
website settings (API)  ──▶ parts/design.html ──▶ package theme-settings hook ──▶ head/theme.html (--primary, --font-body…)
                              ▲                                                   head/design.html (--bg, --surface, --radius)
   [params.design] in hugo.toml, else the package's defaults, else "site"         package design/head.html (refinements)
   names from data/design/*.json
```

**The keys.** Every key is optional.

| Key | Allowed values | Default | What it sets |
|---|---|---|---|
| `themePack` | `site`, `calm` | the package's, else `site` | Body and heading fonts (`--font-body`, `--font-heading`), size scale 1, `--radius`. `site` = the website's fonts |
| `colorStyle` | `site`, `light`, `dark`, `soft` | the package's, else `site` | Light or dark page (`data-background`, `--bg`, `--surface`, `--text`, `--border`). **It replaces the website's own light/dark setting.** `site` = the website's |
| `colorScheme` | `site`, `sage` | the package's, else `site` | `--primary`, `--secondary`, `--accent`, `--neutral`. `site` = the website's colours |
| `primary`, `secondary`, `accent`, `neutralGray`, `success`, `warning`, `error` | a hex colour: `#2b51ab` or `#25a` | none | One colour, on top of the scheme. The other colours stay |
| `bodyFont`, `headingFont` | a CSS font list: `"'Inter', sans-serif"` | none | One font, on top of the pack. Load web fonts yourself, e.g. in a package's `head.html` |
| `useApiColors`, `useApiFonts` | `true` / `false` | `false` | Older names: `true` is the same as `colorScheme = "site"` / `themePack = "site"` |

Order for each of `themePack`, `colorStyle`, `colorScheme`: the value in `hugo.toml` → the selected package's
default (`data/design/<package>.json`, `defaults`) → `site`. Single colours and fonts apply last. The website's
success, warning and error colours are kept unless you set them.

**The values behind the names** (`data/design/starter.json`):

| Name | Values |
|---|---|
| `colorStyle = "light"` | A light page (the starter's white background) |
| `colorStyle = "dark"` | A dark page (`data-background="dark"`; the starter's dark colours) |
| `colorStyle = "soft"` | A light page with a warm background: `--bg: #fcfbf7`, surface and border tinted with the primary colour |
| `colorScheme = "sage"` | `primary #235749`, `secondary #864d39`, `accent #e7bc9e`, `neutralGray #708478` |
| `themePack = "calm"` | body `system-ui, -apple-system, …, sans-serif`, headings `Georgia, 'Times New Roman', serif`, radius `1.5rem` |

A package may refine a style. Healthcare and Wellness, for example, uses its own deep green for `dark` and pure
white for `light`.

**Checks.** An unknown name or a colour that is not hex stops the build, and the message lists what is allowed:

```
ERROR Design: unknown colorStyle "blue" in [params.design] (available: site, dark, light, soft)
ERROR Design: primary in [params.design] must be a three- or six-digit hex colour, not "blue"
```

There is no switch for visitors: the look is fixed when the site is built. The Home Services packages also have a
visitor control for light and dark, which starts from the resolved `colorStyle`.

**Sample setups:**

```toml
# 1. Leave everything out: each package's own look (Healthcare: calm/soft/sage; others: the website's)
[params.design]

# 2. The same look whatever the package (theme = [], "healthcare-wellness", "home-services-cleaning"…)
[params.design]
  themePack = "calm"
  colorStyle = "soft"
  colorScheme = "sage"

# 3. The website's colours and fonts, but always a dark page
[params.design]
  themePack = "site"
  colorScheme = "site"
  colorStyle = "dark"

# 4. A scheme with one brand colour changed and your own heading font
[params.design]
  colorScheme = "sage"
  primary = "#2b51ab"
  headingFont = "Georgia, serif"
```

For a one-off preview, use the environment: `HUGO_PARAMS_DESIGN_COLORSTYLE=dark hugo server`, or
`HUGO_PARAMS_DESIGN_COLORSCHEME=site hugo server --theme healthcare-wellness`.

**Adding a name.** Add it to `data/design/starter.json` to make it available to every template:

```json
"schemes": { "ocean": { "primary": "#0b5c8a", "secondary": "#e07a3f", "accent": "#7fd1d8", "neutralGray": "#6b7c86" } },
"packs":   { "modern": { "bodyFont": "system-ui, sans-serif", "headingFont": "system-ui, sans-serif", "radius": "0.5rem" } },
"styles":  { "paper": { "background": "light", "tokens": { "bg": "#faf7f0", "surface": "#f2ede2" } } }
```

Packs may also give `fontWebUrl` / `headingFontWebUrl` (a Google Fonts CSS address) and `sizeScale`. A style's
`tokens` become CSS variables (`bg` → `--bg`) on light pages. A package can add names of its own, and set its
defaults, in `themes/<name>/data/design/<name>.json`:

```json
{ "defaults": { "themePack": "calm", "colorStyle": "soft", "colorScheme": "sage" } }
```

Run `npm run check:template` afterwards.

### How to create a template

**A. One Sketchfront design** (e.g. a new look for `FeaturesStyle20`):

1. Look it up: `npm run contract -- FeaturesStyle20` shows what the design needs and shows, where the snapshot uses it, and which template draws it now.
2. Read the content: `snapshot/<lang>/page/sections/<id>.json` (every field of the section and its items).
3. Add `layouts/partials/sections/features_or_services/FeaturesStyle20.html`. Its context is `.section` and `.site`.
   Use the helpers: `parts/heading.html`, `parts/text.html`, `parts/rich.html`, `parts/image.html`,
   `parts/items.html`, `parts/buttons.html`, `parts/texts.html`, `parts/rows.html`, `parts/has.html`.
4. Add its contract to `data/templates/starter.json`, under `sections`, keyed by its partial path:

   ```json
   "sections/features_or_services/FeaturesStyle20.html": {
     "section": ["title", "subtitle", "description", "items", "links"],
     "items": ["title", "description|details", "image"],
     "requiresAny": []
   }
   ```

**B. A variant for a family of designs.** Add `layouts/partials/sections/variants/<type>/<variant>.html` and its
contract (key `sections/variants/<type>/<variant>.html`). Then point designs to it in `data/templates/variants.json`
(lower-case layout name → `"<type>/<variant>"`).

**C. A template package** (a whole look for a business type):

```
themes/<name>/
  theme.toml                                    name, description, version, min_version
  data/templates/<name>.json                    the contracts of the package's templates
  layouts/partials/design/section-template.html returns "<name>/sections/<type>.html" or ""
  data/design/<name>.json                       optional: default look and extra names for [params.design]
  layouts/partials/design/head.html             stylesheet; refinements of the resolved look (.design, .colorScheme)
  layouts/partials/<name>/sections/<type>.html  the section templates
  assets/css/<name>.css                         the styles (using the CSS variables)
```

Select it with `theme = "<name>"`. Any section type the package does not handle falls back to the starter.
Do not read colours or fonts from your own settings block: the
starter has already resolved `[params.design]`, and the package uses the CSS variables (`--primary`, `--bg`…), the
settings' `.design` (style, scheme, pack) and `.colorScheme.baseBackground`. Options that are not about the look may
use their own `site.Params.<name>` block; fail the build with `errorf` on unknown values and document them. To start from an existing package, copy its folder under a new name and select that name.

### Rules

1. **Every word comes from the content.** No business text in templates: no slogans, labels, names or numbers.
   A template adds only layout, neutral decoration and a few interface words.
2. **Nothing goes missing.** The contract lists exactly what the template shows. `parts/extras.html` shows everything
   else. Never hide a field with CSS.
3. **Keep the order** of sections, items, buttons and text lists. Read buttons and text lists through `parts/rows.html`.
4. **Empty is left out.** Empty fields render nothing. A list section without items is left out (`requiresAny`).
5. **Use the CSS variables** (`--primary`, `--bg`, `--text`, `--font-heading`…), never fixed brand colours. Make sure
   light and dark both work.
6. **Structure:** one `h1` per page (the header section or banner), `h2` for sections, `h3` for items.
7. **Accessibility:** works at 360 px without sideways scrolling, visible focus, WCAG AA contrast, `alt=""` on
   decorative photos and `aria-hidden` on decorative shapes, and respect for reduced motion.
8. **Handle every count:** 1, 2, 3, 4, 6 and 9 items, long and short texts, with and without photos.
9. **Keep the CMS boundary:** never edit `snapshot/`, API settings or routes to make a template look right. Keep the
   content key out of committed files.

### Checks

```bash
npm run build            # hugo --minify → public/  (warns: "No contract for …" when a template has none)
npm run check            # every address built, no broken internal links
npm run check:content    # every field the owner wrote is in the built pages; empty list sections left out
npm run check:template   # packages and [params.design]: Healthcare selected, API headings, sparse content and
                         # fallback, soft/light/dark, "site" values, the same settings on theme = [] and Home
                         # Services, single colours, older overrides, invalid names and colours
npm run contract -- <LayoutName>   # before designing: Sketchfront's own design and where it is used
```

To check another package or another website without changing `hugo.toml`:

```bash
hugo --theme home-services-cleaning --noBuildLock -d /tmp/hs
npm run check -- --public /tmp/hs
npm run check:content -- --out /tmp/hs
HUGO_PARAMS_CMS_SNAPSHOT=snapshot-other hugo -d /tmp/other && npm run check:content -- --snapshot snapshot-other --out /tmp/other
```

`check:content` prints `note:` lines for photos a design does not show; they are not failures, but give each one a reason.
Before calling a template done, also look at it with `hugo server` at 360 px and desktop width, in light and dark, and with the keyboard.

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

## AI skills

The starter includes skills for AI coding assistants in `.agents/skills/`: `sketchfront-design`, `design-section`,
`create-template-package` and `review-template`. Codex, Mistral Vibe and Cursor read that folder; Claude Code reads the
links in `.claude/skills/`. Mistral Vibe loads them once you trust the project folder. Ask for what you need ("design a
new testimonials section"), or name a skill. With another assistant, ask it to read `AGENTS.md` first.

On Windows, turn on Developer Mode and run `git config --global core.symlinks true` before you clone, or copy
`.agents/skills` to `.claude/skills`. `sketchfront-design` is adapted from other authors' work; its `NOTICE.md` has the
sources and licences.

## Licence

MIT: you may use, change and share your copy, also for client websites. See [LICENSE](LICENSE).
