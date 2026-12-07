# Template guide: designing sections, page layouts and collection layouts

For anyone (a person or an AI agent) who designs templates for a Sketchfront starter: the starter's own, a design of
one of the website's layouts, or a whole template package. The same guide is in every starter (Hugo, Next.js, Astro,
Nuxt, SvelteKit, Angular); where they differ, each is named.

| | Hugo starter | Next.js starter | Astro starter | Nuxt starter | SvelteKit starter | Angular starter |
|---|---|---|---|---|---|---|
| Section templates | `layouts/partials/sections/<type>.html` | `components/sections/<Name>.tsx`, registered in `components/sections/index.tsx` | `src/components/sections/<Name>.astro`, registered in `src/components/sections/index.ts` | `app/components/sections/<Name>.vue`, registered in `registry.ts` | `src/lib/components/sections/<Name>.svelte`, registered in `registry.ts` | `src/app/components/sections/<name>.ts`, registered in `registry.ts` |
| A design for one layout | `layouts/partials/sections/<type>/<LayoutName>.html` | `BY_LAYOUT` in `components/sections/index.tsx` | `BY_LAYOUT` in `src/components/sections/index.ts` | `BY_LAYOUT` in `app/components/sections/registry.ts` | `BY_LAYOUT` in `src/lib/components/sections/registry.ts` | `BY_LAYOUT` in `src/app/components/sections/registry.ts` |
| Section contracts | `data/templates/starter.json` `sections` (packages: `data/templates/<package>.json`) | `components/sections/contracts.json` | `src/components/sections/contracts.json` | `app/components/sections/contracts.json` | `src/lib/components/sections/contracts.json` | `src/app/components/sections/contracts.json` |
| Design variants | `layouts/partials/sections/variants/`, map `data/templates/variants.json` | `components/sections/variants/` (`BY_VARIANT`), map `components/sections/variants.json` | `src/components/sections/variants/` (`BY_VARIANT`), map `src/components/sections/variants.json` | `app/components/sections/variants/` (`BY_VARIANT`), map `variants.json` | `src/lib/components/sections/variants/` (`BY_VARIANT`), map `variants.json` | `src/app/components/sections/variants/` (`BY_VARIANT`), map `variants.json` |
| Page and collection contracts | `data/templates/starter.json` `pages`, `collections` | `components/routes/contracts.json` | `src/components/routes/contracts.json` | `app/components/routes/contracts.json` | `src/lib/components/routes/contracts.json` | `src/app/components/routes/contracts.json` |
| Sketchfront's own designs | `snapshot/layout-contracts.json` (`npm run fetch`), `npm run contract -- <LayoutName>` | the same | the same | the same | the same | the same |
| Extras | `layouts/partials/parts/extras.html` | `components/sections/Extras.tsx` | `src/components/sections/Extras.astro` | `app/components/sections/Extras.vue` | `src/lib/components/sections/Extras.svelte` | `src/app/components/sections/extras.ts` |
| Page / collection / entry | `layouts/partials/routes/` | `components/routes/` | `src/components/routes/` | `app/components/routes/` | `src/lib/components/routes/` | `src/app/components/routes/` |
| Collection designs | `layouts/partials/collections/` | `components/collections/index.tsx` | `src/components/collections/` (`index.ts`) | `app/components/collections/` | `src/lib/components/collections/` | `src/app/components/collections/` |
| Styles | `assets/css/main.css` | `app/globals.css` | `src/styles/global.css` | `app/assets/css/global.css` | `src/styles/global.css` | `src/styles.css` |

## 1. The rules

1. **Every text comes from the content.** No business words in a template: no slogans, no "Our services", no
   "Discover our care", no sample names or numbers. A template adds only layout, decoration that says nothing
   (shapes, lines, plain icons) and a few interface words (the 404 page, "Skip to content", form fallbacks).
2. **Nothing the owner wrote goes missing.** Every field with content is shown: by the template, or, when the template
   does not show it, by the extras below it. A template states what it shows in its **contract**.
3. **The owner's order is kept.** Sections, items, buttons and text lists appear in the order the content gives them.
4. **Empty is left out.** A field without content renders nothing (no empty heading, no empty box). A list section with
   nothing to list (testimonials without items) is left out as a whole: its contract says so (`requiresAny`).
5. **The website's look is the starting point.** Colours and fonts come from the website (CSS variables). Light and
   dark colour schemes must both work.
6. **No secrets in the site.** A template never sees the content key; forms need none.
7. **Checked, not hoped.** `npm run check:content` must pass before a template is done.

## 2. The field words

The same words as Sketchfront's own layout contracts.

| Word | Section (API field) | Item (in `subMenu`) |
|---|---|---|
| `title` | `title` | `title` (a person's name, a question, a step, a service) |
| `subtitle` | `subTitle` (the eyebrow above a heading) | `subTitle` (a role, a topic, a short label) |
| `description` | `shortDesc` (the lead under a heading; may hold simple HTML) | `shortDesc` (a card text, a quote) |
| `details` | `fullDesc` (formatted text, HTML) | `fullDesc` (an answer, a longer text) |
| `image` | `featureImage` (else `mediaUnsplash.regular`) | the same |
| `icon` | | `icon` (an icon name, e.g. `calendar-check`) |
| `links` | `linkGroups`: buttons, `linkTitle` + `linkUrl` | `linkGroups` |
| `facts` | `textGroups`: label + value rows (contact details, figures, highlights) | `textGroups` |
| `items` | `subMenu`: the section's items (only those with `status` active or none) | |
| `form` | `formGroup`: a published form | |

Not content: `placeholder.png` photos, the placeholder titles "Title", "Subtitle", "Section Title", "Link Title", and
"Lorem ipsum" texts. The starters' text and image helpers return nothing for them.

## 3. Section templates

### How a template is chosen

1. A design of its own for the section's `layoutName` (one of the website's designs, e.g. `FeaturesStyle20`).
2. Hugo only: a template package's choice (`partials/design/section-template.html` returns a partial path, or "").
3. The layout's **design variant** (below).
4. The template for the section's `subsectionType`.
5. The generic template.

### Design variants

Sketchfront has many designs per type (156 in all); a starter has a few **variants** per type and maps every design to
the closest one (all 156 mapped). The map, the same in every starter (Hugo
`data/templates/variants.json`, the JS starters `…/sections/variants.json` next to their section components): `"ctastyle4": "cta/card"`, lower-case
layout names; `default` = the type's own template. Hugo: `layouts/partials/sections/variants/<type>/<variant>.html`;
The JS starters: `…/sections/variants/` registered in `BY_VARIANT`. Each has its contract (the JS starters under the
key `<type>/<variant>`).

| Type | Variants (besides the type's own template) |
|---|---|
| `cta` | `card` (a centred card, photo below), `split` (text beside the photo) |
| `about_or_contacts` | `story` (text, facts as labelled pairs, items as a list, photo beside) |
| `teams` | `cards` (photo, name, role, bio, buttons) |
| `how_does_works` | `timeline` (one step per row, number badge), `split` (photo beside the steps) |
| `features_or_services` | `rows` (one per row, a coloured panel beside the text), `icons` (open columns, number badge) |
| `testimonials_or_reviews` | `featured` (the first quote large, the others beside it), `list` (one per row) |
| `headers` | `split` (text beside the photo), `centered` (a large centred heading, no photo), `cards` (the hero, then the items as cards) |
| `faq` | `columns` (questions with their answers in a grid), `split` (the heading beside the questions) |
| `logo_clouds_stats` | `band` (the figures in a coloured band, logos below) |
| `portfolio_or_projects` | `rows` (photo and text side by side, alternating) |
| `content` | `aside` (the heading beside the text), `note` (a tinted box, items as points) |
| `form` | `centered` (the form under the heading), `photo` (text, contact details and photo beside the form) |
| footers | `centered` (FooterStyle2: centred text, pages, social links), `bar` (FooterStyle3, 6: one bar, no footer text), `contact` (FooterStyle4: a dark band, the subtitle as headline, contact details); the columns are the default (FooterStyle1, 5) |

The map was made from the designs' contracts (items per row, item photos, a section photo) and checked against
Sketchfront's rendering. To change one design's look, change its line, or write a template for that one layout (1.).
The footer is not a section: its layout is the website's footer setting (`settings.footer.layoutName`). Hugo: `layouts/partials/footer.html` reads the map (`sections/variants/footers/<variant>.html`; your own: `partials/footers/<LayoutName>.html`); every footer design gets the same footer data (title, subtitle, text, pages, contact details, social links, legal pages).

`npm run contract -- <LayoutName>` shows the variant a design maps to.

The layout name stays a class (`layout-FeaturesStyle20`) for styling only.

### The contract

Every section template has one, under the same key (Hugo: its partial path; the JS starters: the type, the layout
name or `generic`):

```json
"sections/testimonials_or_reviews.html": {
  "section": ["title", "subtitle", "description", "items"],
  "items": ["title", "subtitle", "description|details"],
  "requiresAny": ["items"]
}
```

| Key | |
|---|---|
| `section` | The section fields the template shows itself. Everything else with content is shown by the extras below it (subtitle, description, details, facts, links, items; photos are not repeated) |
| `items` | The item fields it shows. `a|b`: shows `a`, or `b` when `a` is empty (a quote: the description, else the details) |
| `requiresAny` | Leave the whole section out when none of these has content (`["items"]` for a list; `["items", "facts"]` when the figures may come from either) |

The build stops (the JS starters) or warns (Hugo) for a template without a contract. A contract must be **true**: list only
what the template really shows. `check:content` finds a field that is listed but not shown.

### What each section type carries

The content of a type is the same whatever the website's design; its designs differ in what they show. Plan for all of
it.

| Type | The section | Its items | Left out when |
|---|---|---|---|
| `headers` | The page's main heading (`title` as `h1`), subtitle, description, photo, buttons, facts (short highlights) | rarely | never |
| `about_or_contacts` | Heading, details (the story), photo, facts (contact details), buttons | cards | never |
| `content` | Text first: details are the content | each with its own title and text | never |
| `cta` | Heading, details, buttons (the point of it), sometimes a photo | | never |
| `faq` | Heading | question (`title`), topic (`subtitle`), answer (`details`, else `description`) | no items |
| `features_or_services` | Heading, details, buttons | title, subtitle, description, photo, icon, buttons, facts | never |
| `how_does_works` | Heading, buttons | numbered steps: title, subtitle, description | no items |
| `logo_clouds_stats` | Heading; figures may be **facts** (value + label) | logos (photo, no title) or figures (title "500+", subtitle as label) | no items and no facts |
| `portfolio_or_projects` | Heading | photo, title, subtitle, description | no items |
| `tabs` | Heading | a tab per item: title, details (else description), photo | no items |
| `teams` | Heading | person: photo, name (`title`), role (`subtitle`), description | no items |
| `testimonials_or_reviews` | Heading | quote (`description`, else `details`), name (`title`), role/place (`subtitle`), photo | no items |
| `form` | Heading, details, facts (contact details) | | never (the form comes from `formGroup`) |
| anything else | the generic template: everything | cards | never |

### Sketchfront's own designs

Sketchfront's own website has many designs per type, each with a measured contract of what it needs and shows
(required and optional fields, how many items fill its rows, buttons, facts, text lengths, notes). They come with the
content: `npm run fetch` saves them as `snapshot/layout-contracts.json` (Websites API `layout-contracts`). Before you
design for one `layoutName`, look it up:

```bash
npm run contract -- FeaturesStyle20                 # the design's contract, where the snapshot uses it, this starter's template
npm run contract -- --type testimonials_or_reviews  # every design of a type
```

Match what that design is for (its required fields, the counts that fill its rows), and still handle every count: a
design made for 3 items must work with 1 and with 9.

## 4. Page layouts

A page is drawn by its route template (Hugo `routes/page.html`, the JS starters `PageRoute` / `page-route.ts`). Its **page-layout
contract** (by the page's `templateLayoutName`; `default` for one not listed) is data:

```json
"pageWithSubPagesOnLeftSide": { "entries": "list", "subPages": "cards" },
"showPageEntriesOnCards":     { "entries": "cards", "subPages": "none" },
"chapterTimeline":            { "entries": "list", "subPages": "none", "sectionNav": "chapters" }
```

| Key | |
|---|---|
| `entries` | How the page's own entries are shown when it has some: `cards` (after the sections) or `list` (their titles, before the sections). Never left out |
| `subPages` | `cards`: the page's sub-pages as cards; `none` |
| `sectionNav` | The layout also lists the page's sections: `left` or `right` (a list beside the sections, kept in view), `chapters` (numbered, on the left). It lists every shown section with a title, linking to it; on phones a row of links above the sections |

The page marks its contract (`<template data-page-contract …>`), so `check:content` checks that every entry and, with
`subPages: cards`, every sub-page is there and linked; with `sectionNav`, every listed section is linked. Every page layout keeps these parts:

| Part | Rule |
|---|---|
| Title | A title banner (title, subtitle, description, photo) unless the first section is a `headers` section; never on the home page |
| Text | The page's own `fullDesc`, when it has content |
| Sections | All of them, in order, each by its template (above) |
| The page's own entries | Pages with entries (`showPageEntriesOnCards`, `pageEntriesWithModal`: cards; the side, top, tab and dropdown layouts: a list of their titles) show **every** entry's title, linking to its page |
| Sub-pages | `pageWithSubPages…` layouts show every sub-page (title, photo, a line) |
| Language | Links in the content get the page's language prefix (`/nl/contact`) |

A new page layout states which of these parts it shows and where; it may change their look and place, not leave one
out.

A dedicated FAQ page uses expandable questions for its entries when the first content section after
headers or calls to action is a FAQ. Existing entry routes remain available to incoming links.

## 5. Collection layouts

A collection is shown by its design **family** (`templateLayoutName` without `StyleN`: `blogStyle3` → `blog`). The
family's contract is data: its list design (`template`) and whether entries open on their own page or are shown whole
in place (`opens`: `page` | `inline`), e.g. `"faq": { "template": "faq", "opens": "inline" }`. Sketchfront's own
collection designs (`npm run contract -- blogStyle3`) add the entry kinds they suit, the photo shape, the fields they
show, featured field roles and how many entries they read best with.

| Family | Designed for | The list shows |
|---|---|---|
| blog, services, products | cards | photo, eyebrow (subtitle), title, a line |
| events, jobs, locations, docs | a list | title, subtitle, a line (dates, places in subtitle or fields) |
| gallery | photos | photo, title |
| faq | questions | question and answer, opened in place |
| people | portraits | photo, name, role |
| testimonials | quotes | quote, name, role |

Every collection layout:

- shows the collection's title (banner), its `fullDesc`, its **categories** (when it has them) with the current one
  marked, and **every entry** of the page it shows, linking to the entry (except FAQ and testimonials, which show the
  whole entry in place);
- keeps the API's order;
- shows nothing extra for an empty category (no invented "Nothing here yet" text).

The **entry page** shows everything: the way back (category or collection), subtitle, title, photo, every custom field
with a value (`customFields`: `label` and `value`; a field with a role such as date, location, price or duration may be
featured), the text (`fullDesc`, else `shortDesc`), facts and buttons.

## 6. Texts

- Show titles and short texts as text; descriptions and details may hold HTML: show it as HTML, cleaned (the starters'
  `parts/rich.html` / `<Rich>`).
- Shortening is fine in a card or list (a line of the description); the full text must be on the entry or page itself.
- Entities (`&amp;`) are decoded once; never show raw HTML tags.
- Headings: one `h1` per page (the header section or the banner); sections use `h2`, items `h3`.

## 7. Look and theme

- Use the CSS variables: `--primary`, `--secondary`, `--accent`, `--neutral`, `--success`, `--error`, `--font-body`,
  `--font-heading`, `--size-scale`, and the starter's `--bg`, `--surface`, `--text`, `--muted`, `--border`. No fixed
  brand colours.
- Check light and dark colour schemes (`data-background="dark"`), and text on photos (an overlay keeps it readable).
- Phone first: every template at 360 px without sideways scrolling; grids fall back to one column.
- Photos: `alt=""` for decoration; the entry's title as `alt` on an entry page; `loading="lazy"` below the fold;
  stable aspect ratios.
- Interaction without JavaScript where possible (`<details>` for questions; tabs fall back to panels below each other).
- Visible focus, enough contrast (WCAG AA), real buttons and links, labels on form fields.

## 8. Template packages (Hugo)

See the [home services package guide](TEMPLATE_PACKAGES.md) for selections, local previews, CMS palette inheritance, partial overrides, and review steps.

A package is a Hugo theme in `themes/<name>/` selected with `theme = "<name>"`. It adds:

- `layouts/partials/design/section-template.html`: returns the package's partial for a section (or "" to leave it to
  the starter);
- `layouts/partials/design/head.html`: its stylesheet and refinements of the resolved look;
- optionally `data/design/<name>.json`: its default look (`defaults`) and extra names for the shared `[params.design]`
  settings (colour schemes, font packs, styles). The starter resolves `[params.design]` for every template
  (`parts/design.html`), so a package reads the result (CSS variables, the settings' `.design`) instead of its own
  colour options;
- `data/templates/<name>.json`: **the contracts of its templates**, in the same format;
- its own section partials, styles and options.

A package follows every rule in this guide: no business text, nothing missing, empty left out, both colour schemes.
Website settings that are content (name, contact details, menu, forms, languages) always come from the API.

## 9. Checks

```bash
npm run build                # Hugo: hugo --minify; Next.js: next build; Astro: astro build; Nuxt: nuxt generate;
                             # SvelteKit: vite build; Angular: ng build
npm run check                # every address built, no broken links (the JS starters: no secrets in out/, dist/)
npm run check:content        # nothing the owner wrote is missing; empty list sections left out
npm run contract -- <name>   # before designing: Sketchfront's design, where it is used, this starter's template
```

`check:content` compares every built page with the snapshot: each section's fields, each item's fields, each entry's
fields and custom fields, every entry in lists and every sub-page where the page layout shows them (by their links). Photos are reported as notes (a design may use a photo as a
background). Test with **several websites**: one with every field filled, one sparse (sections without photos, items
or buttons), one with collections and categories, one with two languages.

## 10. Checklist for a new template

- [ ] It shows only content (no business words), in the content's order.
- [ ] Its contract lists exactly what it shows; `requiresAny` for a list section.
- [ ] Empty fields render nothing; a sparse section still looks finished.
- [ ] Works with 1, 2, 3, 4, 6 and 9 items, long and short texts, with and without photos.
- [ ] Light and dark, phone and desktop, keyboard and screen reader.
- [ ] `npm run build`, `npm run check` and `npm run check:content` pass on several websites.

## 11. Designing and reviewing a complete business template

### Keep the starter reusable

Treat the starter as the foundation a customer can extend. Keep business-specific components, layouts,
styles, assets, and their contracts in a selectable template where the starter supports packages. Give each
package an independent source and version. Group variants by business type so a customer can compare two
designs on the same website, switch or return to the default, and copy a version’s source for deeper
customization. When package selection is introduced, use the framework’s native distribution mechanism.
The same design can have separate implementations for different frameworks.

Preview the default and each candidate from the same unmodified snapshot, with separate build outputs or
local preview URLs. Confirm the selected package is actually active in the preview. Document how dev and
static previews pick up selection changes, and test changes to both the selection and the selected package
source wherever watch mode is supported. A design switch preserves CMS schema, content, identifiers, routes,
localized links, and forms. A package that omits an override falls back to the starter renderer.

### Give the design its own appearance

Use the CMS theme as input. A complete template can choose its own background surfaces, typography scale,
section composition, SVG decoration, and motion. It should produce a different layout as well as a different
visual treatment. Apply local palette overrides as a partial layer over CMS settings when the starter supports
them. Omitted values inherit from the CMS. A visitor’s appearance choice can override light or dark mode and
should keep the resolved palette. Where a header control is provided, support the site default, Light, and
Dark, and verify that the browser remembers the choice and can reset it.

Make decorative SVGs inaccessible to assistive technology and keep essential information available without
animation. Respect reduced motion, keep keyboard focus visible, and check contrast on tinted surfaces,
photos, active links, and buttons in both modes.

### Check the whole site, including the transitions between sections

- Give each section deliberate top and bottom padding. Use a small set of responsive spacing values across
  routes. Check banner-to-content, adjacent sections, sidebar frames, calls to action, and footer transitions.
  Avoid stacking a wrapper’s outer gap on top of a section’s own padding. Check internal spacing separately,
  particularly between a service introduction, its items, and the next section.
- Keep CMS navigation in order with real links. Give top-entry links breathing room and adequate tap targets.
  Verify desktop links, dropdowns, and active states, plus the mobile menu and its appearance control.
  Check narrow desktop widths where links may wrap and 360 px where menus must remain usable without overflow.
- Default to one column across the content area for separately routed collection details. Stack heading,
  media, fields, body and actions, preserve the back link, and use a split layout only when requested.
  Apply the same approach to standalone page-entry details when the design calls for it. Keep inline
  FAQ answers and testimonials in their existing list when the snapshot supplies them as inline content.
- For a site-wide change, check all available routes for overflow and spacing outliers. Inspect representative
  home, inner, collection, empty category, entry, and form pages visually at desktop and 360 px in light
  and dark. Verify real link destinations and keyboard interaction as well as appearance.
- Run the starter’s build, route and content checks on the selected template and on the default when changing
  shared behavior. Record the site, package and version, routes or counts, widths, and any remaining notes.
  Separate browser observations from automated route and content checks in the handoff.
