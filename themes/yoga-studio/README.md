# Yoga Studio

An editorial yoga and wellness package for the Sketchfront Hugo starter, the Hugo version of the Yoga Studio package
in the Next.js, Astro, Angular, Nuxt and SvelteKit starters. Every text, photo, link and setting comes from the
website's snapshot; the package adds layout, neutral decoration and styles only. Section order is unchanged.

| Part | Design |
| --- | --- |
| `headers` | The main heading beside an arched photo, the facts in a ruled row below |
| `features_or_services` | An introduction beside the section photo (or a decorative orbit), then one wide row per service, photos alternating sides |
| `how_does_works` | The introduction and photo beside numbered steps in ruled rows |
| `testimonials_or_reviews` | A wide section photo, the first quote large, the others beside it |
| `logo_clouds_stats` | The section photo, then figures (facts and items) and logos |
| `teams` | Portrait cards |
| `blog`, `services` collections (and a collection without a design family) | An editorial index: the first entry wide, each card with photo, category, subtitle, title and a line |

Other section types, the menu, footer, page and entry routes, inline FAQ and testimonial collections stay with the
starter and get this package's styles. The header gets an appearance control (Site default, Light, Dark): the choice is
remembered in the browser (`localStorage`, key `sketchfront-appearance`), applied before the page paints, and Site
default clears it. The menu shows as one row only when the whole menu fits beside the brand; otherwise it uses the menu button (the phone menu), measured in the browser so every menu length, translated label and logo counts. Before the script runs (or without scripts) the button is used up to 1100px.

## Select locally

In the starter's `hugo.toml`:

```toml
theme = "yoga-studio"
```

Or preview without changing it: `hugo server --theme yoga-studio --port 1317 --renderToMemory --noBuildLock`.

The look follows the starter's shared `[params.design]` settings (the starter's README); this package has no defaults
of its own, so every key left out uses the website's (`site`).

## Files

| File | Purpose |
| --- | --- |
| `layouts/partials/design/section-template.html` | Chooses `yoga-studio/sections/<type>.html` for the six types above |
| `layouts/partials/design/collection-template.html` | The editorial index for `blog`, `services` and a collection without a family |
| `layouts/partials/design/head.html`, `nav-end.html` | The stylesheet, the appearance control and its script |
| `data/templates/yoga-studio.json` | **The contracts** of the section templates; what a template does not show is drawn below it by `parts/extras.html` |
| `assets/css/yoga-studio.css`, `assets/js/yoga-studio.js` | Styles (light and dark, reduced motion), the appearance control and the menu's row-or-button choice (`<header data-nav-layout>`) |

Check with `npm run check:template` (it builds Yoga Studio with the starter's snapshot and with sparse content).
