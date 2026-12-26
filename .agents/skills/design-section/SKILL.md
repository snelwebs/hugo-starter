---
name: design-section
description: Build or change one section design (banner, services, testimonials, steps, statistics, FAQ and so on), page layout or collection layout in this Sketchfront starter, with its registration, contract and checks. Use when asked to create, redesign or fix a section, page layout, collection list or entry page.
license: MIT
---

# Design a section

`AGENTS.md` has this starter's file paths, helpers and commands. `docs/TEMPLATE_GUIDE.md` has the rules. Follow them
where this skill is shorter.

1. **Read the rules.** `AGENTS.md` ("Never", "Always", "Workflow") and the guide: sections 1–3 and 7, plus section 4
   for a page layout or section 5 for a collection layout.
2. **Read the content.** Find the section in `snapshot/<lang>/page/sections/<id>.json` and
   `snapshot/<lang>/page/section/<id>.json`. No `snapshot/` folder: run `npm run fetch`, which needs the settings in
   the README. If you cannot get one, say so; do not make up content.
3. **Look up the design.** `npm run contract -- <LayoutName>` shows Sketchfront's own design, where the snapshot uses
   it and what this starter uses now. Find the component that is really shown before you edit: a layout wins over a
   variant, a variant over the section type, and a selected package may replace all three.
4. **Choose the right place.** One layout, a family of layouts, or every section of the type? Change the narrowest one
   that does the job. A design for one kind of business belongs in a template package: use `create-template-package`.
5. **Place every field.** List the fields of the section and its items, and decide where each one goes. A field you do
   not show stays out of the contract, so that the extras show it.
6. **Design it.** Use the `sketchfront-design` skill for the look. Build with the starter's helpers, parts and CSS
   variables.
7. **Register it and write its contract.** The contract lists exactly what the component shows, and `requiresAny` for
   a list section.
8. **Try the hard cases.** 0, 1, 2, 3, 4, 6 and 9 items; short and very long texts; with and without photos, buttons
   and subtitles; a second language if there is one.
9. **Check it.** Use the `review-template` skill, then report as in "Done means" in `AGENTS.md`.
