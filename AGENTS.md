# Instructions for AI agents: the Sketchfront Hugo starter

This project builds a Sketchfront website as a static Hugo site from its content (Sketchfront is the headless CMS).
You will most often be asked to **design templates**: a section design, a page or collection layout, or a template
package. Read `docs/TEMPLATE_GUIDE.md` before you start; it is the rulebook. `README.md` explains the project.

## Skills

Step-by-step skills for AI assistants are in `.agents/skills/` (`.claude/skills/` links to the same files). If your tool
does not load them by itself, open the `SKILL.md` that fits the task:

- `sketchfront-design`: the look; direction, spacing, colour, type, motion.
- `design-section`: one section, page layout or collection layout.
- `create-template-package`: a whole design for a type of business.
- `review-template`: the checks before a design is done.

The rules in this file and in `docs/TEMPLATE_GUIDE.md` win over any skill, including skills added later.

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

The rules above and [the template guide](docs/TEMPLATE_GUIDE.md) govern this starter; its
[complete business template review](docs/TEMPLATE_GUIDE.md#11-designing-and-reviewing-a-complete-business-template)
(section 11) is the checklist for a whole design. The [Sketchfront template guidelines](https://sketchfront.sketchfront.website/developers/template_guidelines)
are the public copy of the same rules; when that site is unavailable, the local guide is enough. The steps work
for any AI assistant.

1. **Find the source of truth.** Read the content you design for in `snapshot/` (Workflow, step 1) and Sketchfront's
   own design with `npm run contract -- <LayoutName>`. Before editing, trace each affected section through its
   selection, the partial it resolves to (`layouts/partials/sections/<type>/<LayoutName>.html`, then a variant in
   `sections/variants/<type>/` through `data/templates/variants.json`, then `<type>.html`), and its contract in
   `data/templates/*.json`; pages and collections through their contracts (guide, sections 4 and 5).
2. **Design the requested layouts.** A full template covers section designs, page layouts, collection lists with
   their categories, and entry pages. A palette or font change alone is a theme adjustment: `[params.design]` in
   `hugo.toml` overrides only the values it names; the rest come from the CMS. Use the parts and helpers in "Always"
   and the CSS variables (guide, section 7); show the owner's HTML only through `parts/rich.html`. Keep the
   content's order and the language prefix of links, leave empty fields out, and add no business text. Keep
   decorative SVGs out of the accessibility tree (`aria-hidden="true"`) and respect `prefers-reduced-motion`.
3. **Keep the CMS boundary.** Work in the starter or a package, never in `snapshot/` or with the content key. Use
   the website's existing layout names, variants and section types: a new layout name the CMS offers is
   Sketchfront's to add, not this starter's. A contract lists exactly what its component shows; check that
   `parts/extras.html` shows the rest. A page override keeps the page's links, order and contract markers.
   **Collection entry pages default to one full-width column within the site's content area**
   (`layouts/partials/routes/entry.html`). Stack the heading, media, fields, body and actions, keep the collection
   or category back link, and use a split layout or sidebar only when asked. Entries a collection shows in place
   (`opens: inline`: FAQ, testimonials) stay in their list. A whole design for a business type goes into a versioned
   Hugo theme in `themes/<name>/`, selected with `theme` in `hugo.toml` or `--theme` (docs/TEMPLATE_PACKAGES.md). It
   chooses its section partials through `design/section-template.html` and gives them contracts in
   `data/templates/<name>.json`. A component the package leaves out falls back to the starter's, and the starter's
   default must keep working when nothing is selected.
4. **Verify rendered content.** Run the build and checks in Workflow, step 4 (`HUGO_PARAMS_CMS_SNAPSHOT` and
   `--snapshot` for another website) and `npm run check:template`, on at least two websites: one with every field
   filled, one sparse, one with collections and categories, and one with two languages when you have it. For a
   package, build the default and the package from the same snapshot, each with its own port or output folder
   (`hugo server --theme <name> --port <port> --renderToMemory --noBuildLock`, or
   `hugo --theme <name> -d <own folder>` for a static build), and confirm the package is the one shown. Look at 360
   px and desktop in light and dark: keyboard focus, sideways scrolling, empty categories, entries with and without
   photos, forms, the menu and the mobile menu. For a shared spacing change, check every route and the transitions
   from banner to content, between sections, and into the footer. For theme or navigation work, follow real links
   and use the appearance control (a package's `design/nav-end.html`): Site default, Light and Dark, remembered by
   the browser and reset. Report as in "Done means", plus the package and its version, the routes and widths you
   checked, and any check you could not run, with browser observations kept apart from the automated checks.
