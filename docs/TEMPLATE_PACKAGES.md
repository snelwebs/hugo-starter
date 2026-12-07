# Home services templates for the Hugo starter

Each design is a versioned Hugo theme. The variants inherit the shared `home-services`
component through [Hugo theme composition](https://gohugo.io/hugo-modules/theme-components/).

| Theme | Design | Preview port |
| --- | --- | --- |
| `home-services-cleaning` | Arched photo, service cards, and a two-column collection index | [1314](http://localhost:1314/) |
| `home-services-plumbing` | Blueprint-inspired media, split service layout, and compact collection rows | [1315](http://localhost:1315/) |
| `home-services-electrical` | Centered hero with panoramic media, stacked services, and tinted collection links | [1316](http://localhost:1316/) |

## Preview and select

Run the desired command from the Hugo starter. These previews read the same local CMS snapshot.
Run them in separate terminals to compare the designs alongside an existing server on port 1313.

```sh
hugo server --theme home-services-cleaning --port 1314 --renderToMemory --noBuildLock
hugo server --theme home-services-plumbing --port 1315 --renderToMemory --noBuildLock
hugo server --theme home-services-electrical --port 1316 --renderToMemory --noBuildLock
```

To select a design for future builds, set Hugo's top-level `theme` in `hugo.toml`:

```toml
theme = "home-services-cleaning"
```

For a temporary static build, pass `--theme` and a separate output directory. Set `theme = []`
to use the original starter renderers.

## CMS palette and local overrides

The home services themes inherit the snapshot's `settings.colorScheme`, fonts, and default
appearance. The primary color drives main buttons, the secondary frames hero media, and the
accent marks the current navigation item. The appearance control can switch to light or dark and
restore Site default. The visitor's choice persists in the browser.

Use the starter's shared `[params.design]` settings in `hugo.toml` (the README, "The `params.design`
settings"). They work the same with every template. Omitted values inherit from the CMS: these
packages default to `site` for the pack, style and scheme.

```toml
[params.design]
colorStyle = "dark"      # site, light, dark, soft
colorScheme = "sage"     # optional named scheme
primary = "#2b51ab"      # single colours on top
```

The older `[params.homeServices.theme]` block still works and is applied after `[params.design]`.
Its keys are `primary`, `secondary`, `accent`, `neutralGray`, `success`, `warning` and `error` as
three- or six-digit hex values, and `baseBackground` (`light` or `dark`).
Fetch a new snapshot when CMS content or settings change, then rebuild the static output.

## Layout contracts and review

The shared theme's `data/templates/home-services.json` declares each section override and
the fields it renders. The project keeps its native route, metadata, form and navigation
logic. Collection and category indexes retain their links and order. Separate entry
pages use one full-width column with a back link. FAQ pages and collections expand
answers inline and retain their existing entry addresses.

Test each package with the same snapshot used for the baseline, and repeat with a snapshot
that has collections and categories. Inspect the emitted palette and the browser's computed
button color with no overrides and with a partial override. Verify appearance persistence,
keyboard access, and overflow at 360 px and desktop widths.

```sh
hugo --theme home-services-cleaning --noBuildLock --destination /tmp/hugo-cleaning
npm run check -- --public /tmp/hugo-cleaning
npm run check:content -- --out /tmp/hugo-cleaning
```

To customize a design, copy its theme directory to a new name and select that name in
`hugo.toml`. Keep the shared `themes/home-services` component available. If you change
which fields a section renders, update its contract and rerun the content audit.
