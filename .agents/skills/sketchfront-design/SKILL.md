---
name: sketchfront-design
description: Visual design direction and craft for Sketchfront websites. Use when choosing or improving how a section, page or template looks (layout, spacing, type, colour, icons, motion), or when a design looks generic, templated or AI-made. For the steps of building a section or a template package, use design-section or create-template-package together with this skill.
license: MIT; parts adapted from Apache-2.0 and CC-BY-4.0 works, see NOTICE.md
---

# Sketchfront design

Give each website a look that belongs to its business, and leave the owner's content as it is.

`AGENTS.md` and `docs/TEMPLATE_GUIDE.md` win over everything here. In particular:

- Every visible word, number and photo comes from the content. Do not write, shorten or improve copy, and do not add
  sample data, badges or claims. If the copy is weak, say so in your report.
- Keep every section, item and field, in the owner's order. Removing decoration never means removing content.
- Colours and fonts start from the website's theme (CSS variables). Change the palette or load another font only when
  asked.
- Add no UI framework, icon package or generated image unless asked.

## 1. Look first

1. Read the content in `snapshot/`: what the business does, for whom, how long the texts are, which photos exist.
2. Look at the page as it is, at 360 px and desktop, in light and dark, if you can run it.
3. Decide how much to change. Asked for a small fix, or the design is already good: fix only that, and suggest the rest.

## 2. Set a direction

Write this down in a few lines before you code:

- **Business.** What it does and for whom, in one sentence.
- **Character.** Two or three concrete words. "Clean", "modern" and "premium" describe every template.
- **World.** The places, materials and tools of this trade. Shapes, surfaces and decoration come from here.
- **Layout.** The composition of the main sections, with a small ASCII sketch, and how it changes on a phone.
- **One memorable element.** Where the boldness goes. Everything around it stays quiet.

Then test it: would the same plan suit a different business? If so, change the parts that are generic. For a whole new
template, show the direction to the person and wait for an answer, unless they told you to go ahead.

## 3. Avoid the defaults

These appear in generated designs whatever the subject. Use one only when the brief or the theme asks for it:

- purple-to-blue gradients, gradient text, glows, coloured shadows, blurred blobs behind content;
- a cream background with a high-contrast serif and a terracotta accent; near-black with one acid accent;
- everything cut into identical rounded cards with the same soft shadow;
- a small capitals label above every heading, one word of a heading in another colour or in italics;
- 01 / 02 / 03 markers on things that are not a sequence;
- arrows after every link, emoji as icons, everything stacked and centred;
- every section fading and sliding in, every card growing on hover.

## 4. Build it in this order

Finish one step across the whole design before the next. The values are starting points; keep the starter's or the
package's own scale where it has one.

1. **Spacing.** Steps from one scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px. Less space inside a group than between
   groups. Same kind of thing, same padding and gap. Edges line up.
2. **Colour.** Three text roles (primary, secondary, muted) and one accent for the main action, the selection or one
   key figure. Build surfaces and borders from the theme's variables. Text contrast meets WCAG AA in light and dark.
3. **Type.** A few sizes from a clear scale; hierarchy from size and space before weight. Lines under about 80
   characters. Tight letter spacing only on large headings. Show labels in the case the owner wrote. Use
   `tabular-nums` for figures in columns. Long words and translated texts must fit.
4. **Layout.** The banner sets the tone; give it the most characteristic thing the content offers. Vary the rhythm
   between sections. The design must still look finished with one item, nine items, no photo or a very long title.
5. **Details.** Inner radius = outer radius minus the padding between them. Icons in one style, size and stroke.
   Hairline borders. Visible hover and keyboard focus states. Tap targets of about 44 px.
6. **Motion.** Only where it explains a change or marks one moment. Animate `opacity` and `transform`, 120–180 ms for
   feedback and up to 500 ms for an entrance. Nothing loops without a reason. Respect `prefers-reduced-motion`; the
   page is complete without animation or scripts.

Use logical CSS properties (`margin-inline`, `text-align: start`) so right-to-left languages work. Keep selectors
simple, so that section and element rules do not cancel each other's spacing.

## 5. Judge the result

- Look at the rendered page again, at 360 px and desktop, in light and dark.
- Remove one decoration that does no work.
- Swap the business name in your mind: if the design would suit any other business, push the direction further through
  layout, surfaces and decoration, never through new copy.
- Then run the checks: use the `review-template` skill.
