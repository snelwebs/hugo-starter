# Healthcare and Wellness

A presentation package for the Sketchfront Hugo starter. All displayed business copy, media, navigation,
contact information, buttons, testimonials, and forms come from the API snapshot. The package does not
inject sample services, trust claims, contact details, images, or new sections. Section order is unchanged.
Numbers, decorative shapes, spacing, fonts, and palette values are presentation.

## Select locally

In the starter's `hugo.toml`:

```toml
theme = "healthcare-wellness"

[params.design]            # optional: every key falls back to this package's defaults
  # themePack = "calm"
  # colorStyle = "soft"    # site, light, dark, soft
  # colorScheme = "sage"
```

The look is set by the starter's **shared** `[params.design]` settings (the starter's README, "The `params.design`
settings"). The same keys work with every template. This package only sets its defaults in
`data/design/healthcare-wellness.json`: `themePack = "calm"`, `colorStyle = "soft"`, `colorScheme = "sage"`. The names come
from the starter's shared catalog (`data/design/starter.json`). Unknown names fail the build rather than silently
selecting a different appearance. API `themePack`, `colorStyle` and `layoutName` values do not choose package layouts.

Use `colorScheme = "site"` (or the older `useApiColors = true`) for the website's primary, secondary, accent and
neutral colours. Use `themePack = "site"` (or `useApiFonts = true`) for its fonts. Use `colorStyle = "site"` for its
light/dark setting, or add single colours such as `primary = "#2b51ab"`. API success/error colours remain in use.
Contact details, site identity, navigation, SEO, forms, routes, and language settings continue to use the API.

Run `hugo server` to preview or `npm run build` to rebuild. There is no runtime switcher.
Set `theme = []` to return to the starter's original templates and styling; design parameters can remain.

## Contents and fallback

- `data/design/healthcare-wellness.json`: the package's default look for `[params.design]`.
- `assets/css/healthcare-wellness.css`: package presentation, responsive behavior, and shared-component styling.
- `layouts/partials/design/head.html`: fingerprinted stylesheet and the package's refinements of the resolved style (its own dark and light surfaces).
- `layouts/partials/design/section-template.html`: selects package section templates by section type.
- `layouts/partials/healthcare-wellness/sections/`: header, services, visit steps, testimonials, and CTA layouts.

Missing photos are omitted. Missing buttons and facts are omitted by the existing starter helpers.
Other section types (including forms, FAQ, teams, content, and galleries) fall back to the starter and
receive the package's shared styles. Collections, entries, navigation, and footer keep the starter markup.
The package is designed for this starter, not as a standalone theme for arbitrary Hugo sites.

## Contracts

`data/templates/healthcare-wellness.json` states what each package template shows (the starter's
`docs/TEMPLATE_GUIDE.md`). Whatever a template does not show is rendered below it by the starter's extras, and a list
section without content (testimonials or visit steps without items) is left out. A new package template needs a
contract here; the build warns without one, and `npm run check:content` fails when content is missing.

## Move to another compatible starter

Copy this entire directory to `themes/healthcare-wellness/` in the target checkout, then select it in
`hugo.toml`. The target starter must include the two integration hooks in `layouts/_default/baseof.html` and
`layouts/partials/sections/render.html`, and template contracts (`data/templates/`). No snapshot files or business
content are bundled in the package. It can be moved into its own Git repository later.

## Verify

```sh
npm run build
npm run check
npm run check:template
```

The template check builds isolated temporary outputs to verify package selection, API section headings,
route/link integrity, API color/font inheritance, light/dark styles, disabling the package, and invalid options.
