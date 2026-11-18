# Healthcare and Wellness

A presentation package for the Sketchfront Hugo starter. All displayed business copy, media, navigation,
contact information, buttons, testimonials, and forms come from the API snapshot. The package does not
inject sample services, trust claims, contact details, images, or new sections. Section order is unchanged.
Numbers, decorative shapes, spacing, fonts, and palette values are presentation.

## Select locally

In the starter's `hugo.toml`:

```toml
theme = "healthcare-wellness"

[params.design]
  themePack = "calm"
  colorStyle = "soft"
  colorScheme = "sage"
  useApiColors = false
  useApiFonts = false
```

This first package includes **one** pack (`calm`) and **one** scheme (`sage`). Color styles are
`soft`, `light`, and `dark`. Unknown pack, style, or scheme names fail the build rather than silently
selecting a different appearance. Theme selection and design options belong to the local project;
API `themePack`, `colorStyle`, and `layoutName` values do not choose package layouts.

Set `useApiColors = true` to inherit the API's primary, secondary, accent, and neutral colors.
Set `useApiFonts = true` to inherit its body and heading fonts. API success/error colors remain in use.
The local color style controls light/dark appearance even when the API specifies another background.
Contact details, site identity, navigation, SEO, forms, routes, and language settings continue to use the API.

Run `hugo server` to preview or `npm run build` to rebuild. There is no runtime switcher.
Set `theme = []` to return to the starter's original templates and styling; design parameters can remain.

## Contents and fallback

- `data/healthcare_wellness.json`: pack typography and scheme tokens.
- `assets/css/healthcare-wellness.css`: package presentation, responsive behavior, and shared-component styling.
- `layouts/partials/design/head.html`: validated local options and fingerprinted stylesheet.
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
