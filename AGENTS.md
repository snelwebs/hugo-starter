# Instructions for AI agents: the Sketchfront Hugo starter

This project builds a Sketchfront website as a static Hugo site from its content (Sketchfront is the headless CMS).
You will most often be asked to **design templates**: a section design, a page or collection layout, or a template
package. Read `docs/TEMPLATE_GUIDE.md` before you start; it is the rulebook. `README.md` explains the project.

## Never

- Never write business text into a template: no slogans, headings, labels, names, numbers, claims or sample
  content ("Compassionate care", "Discover our services", "500+ happy clients"). Every visible word comes from the
  content; a template adds layout, neutral decoration and the few interface words that exist already.
- Never drop content. If your template does not show a field, leave it out of the template's contract: the extras
  (`parts/extras.html`) show it. Do not hide it with CSS.
- Never invent content for empty fields or empty lists. Empty renders nothing.
- Never change the order of sections, items, buttons or text lists.
- Never put the content key (`SKETCHFRONT_CONTENT_KEY`) or the website's address in committed files; they are
  environment variables.
- Never edit `snapshot/` by hand to make a template look right, and never commit it.

## Always

- Give every new section template a **contract** in `data/templates/*.json` (packages: `data/templates/<package>.json`)
  that lists exactly what it shows (`section`, `items`) and, for a list section, `requiresAny`.
- Use the field words of the guide (title, subtitle, description, details, image, icon, links, facts, items, form) and
  the starter's helpers: `parts/text.html` (texts, sample content left out), `parts/image.html`, `parts/rich.html`
  (HTML), `parts/buttons.html`, `parts/texts.html`, `parts/items.html` (active items), `parts/rows.html` (buttons and
  text lists in the owner's order), `parts/has.html`.
- Use the theme's CSS variables (`--primary`, `--font-heading`, `--bg`, `--text`…), not fixed colours; check light and
  dark (`data-background="dark"`), phone (360 px) and desktop.
- Handle every count: 0 items (left out by the contract), 1, 2, 3, 4, 6, 9; long and short texts; with and without
  photos.

## Workflow

1. Read `docs/TEMPLATE_GUIDE.md`, then the content you design for: `snapshot/<lang>/page/sections/<id>.json` and
   `snapshot/<lang>/page/section/<id>.json` (every field of a section and its items).
2. List the fields the section type carries (guide, section 3) and look up Sketchfront's own design you are designing
   for: `npm run contract -- <LayoutName>` (its contract, where the snapshot uses it, this starter's template).
   Then decide where each field goes.
3. Write the template (`layouts/partials/sections/<type>/<LayoutName>.html` for one design, a variant in
   `layouts/partials/sections/variants/<type>/<variant>.html` for a family of designs, mapped in
   `data/templates/variants.json`, or `<type>.html` for all) and its contract.
4. Build and check:

   ```bash
   hugo --quiet -d /tmp/site               # or npm run build
   node scripts/check-site.mjs --public /tmp/site
   node scripts/check-content.mjs --out /tmp/site
   ```

   Test with more than one website: `HUGO_PARAMS_CMS_SNAPSHOT=<folder inside the project> hugo …` and
   `check-content.mjs --snapshot <folder>`.
5. Look at it: `hugo server`, phone and desktop width, light and dark.

## Page and collection layouts

- A page layout's contract (`pages`: how its entries and sub-pages are shown) and a collection family's (`collections`:
  its list design, whether entries open or show in place) are data, next to the section contracts. A new page layout
  or family gets its entry there; never leave a page's entries, sub-pages or a collection's entries out.

## Done means

- `check-site` and `check-content` pass with no "missing" lines, on at least two websites.
- No business text was added (search your diff for quoted words that are not class names).
- The template's contract is true, and the guide's checklist (section 10) is met.
- Report what you changed, which websites you checked, and the notes `check-content` gave (photos not shown) with why.

## Pitfalls seen before

- **Figures in text lists:** `logo_clouds_stats` may carry its figures in `textGroups` (facts), not items. A template
  that renders only items loses them.
- **Item subtitles:** steps, questions and projects have subtitles (a short label); show them.
- **An empty list section:** testimonials without items must be left out (`requiresAny`), not shown as a heading with
  nothing under it.
- **Order:** Hugo sorts map keys; read buttons and text lists through `parts/rows.html`.
- **A design that fits one website:** texts and icons for one business ("care", "pets") in a starter template.

## Sketchfront template design workflow

See [complete business template review](docs/TEMPLATE_GUIDE.md#11-designing-and-reviewing-a-complete-business-template).

Use [the local template guide](docs/TEMPLATE_GUIDE.md) for this starter’s registry, contract paths,
and build commands. The steps below apply to any AI assistant and require no agent-specific integration.

1. **Find the source of truth.** Read this repo's instructions and use the
   [Sketchfront template guidelines](https://sketchfront.sketchfront.website/developers/template_guidelines)
   as the public reference. If the site is unavailable, continue with the local guide and repository checks.
   Inspect the supplied preview and representative content. Trace each affected route and layout through its
   existing selector, registry, and contract before editing.
2. **Design the requested layouts.** For a full template, plan section composition, page layout, collection
   and category listings, and entry details. A palette or typography change alone is a theme adjustment.
   Reuse existing renderers and helpers where they fit. Use the website's theme tokens, copy, and imagery.
   Preserve content order and translated links, leave empty elements out, and render rich text through
   the repo's established safe rendering path.
3. **Keep the CMS boundary.** A template redesign is renderer work. Keep the CMS schema, API payloads,
   content keys, snapshots, and owner content intact. Existing layout identifiers, fallback selection,
   contract fields, visibility rules, and entry links must continue to work. A new renderer contract should
   describe the fields its template really renders. Reuse the repo's fallback for fields outside that contract
   and verify that supplied content remains visible. If a distinct layout needs a new CMS-facing identifier
   or catalog registration, treat that as a separate platform change and follow the repo's registration process.
   **Collection entry pages default to one full-width column within the site’s content area.** Stack
   the heading, media, fields, body, and actions vertically. Use a split layout or sidebar only when
   explicitly requested. Preserve the collection or category back link. This default applies to
   separately routed entry pages. Follow the existing contract for collection listings and
   entries rendered inline.
   For a complete business design, keep the starter reusable and put the design in versioned, selectable
   source where supported. Preview before switching or copying source. Treat CMS colors as design inputs,
   check the template’s light and dark styling, and respect reduced motion for any animations.
4. **Verify rendered content.** Run the checks listed in this file. Cover populated and sparse content,
   photos present and absent, and empty lists and categories. Check navigation, category selection and
   entry/back links, form rendering where present, and language prefixes when a multilingual fixture is
   available. Preview at 360 px and desktop in light and dark, including keyboard focus and horizontal
   overflow. For shared spacing changes, audit every route and inspect the transitions from banner to
   content, between sections, and into the footer. For theme or navigation work, test actual links and
   the appearance switcher where present, including persistence and reset. Report the package/version,
   sites and routes tested, content-check notes, and any checks you could not run.
