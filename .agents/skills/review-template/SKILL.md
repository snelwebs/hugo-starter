---
name: review-template
description: Review and test a Sketchfront section, layout or template package before it is called done. Covers missing content, contracts, build checks, phone and desktop, light and dark, accessibility and speed. Use after any design change in this starter, or when asked to review, test or check a template.
license: MIT
---

# Review a template

Asked only for a review: report, and change nothing. After your own change: fix what you find, then check again.

## 1. Automated checks

Run the commands in `AGENTS.md`, "Workflow", in this starter's form, and `npm run check:template` where `package.json`
has it. Run them on at least two websites (one full, one sparse) and, for a package, with the package selected and with
the default. A "missing" line is a failure: fix the component or its contract, never the check or the snapshot.

## 2. Read the change

- No business words, sample data or fixed brand colours in the code.
- Each contract lists what its component really shows. Nothing is hidden with CSS to pass a check.
- Empty fields render nothing. The owner's order is kept. The owner's HTML goes only through the starter's safe part.
- No content key, no website address, and nothing from `snapshot/` in the files to commit.

## 3. Look at the pages

Open the home page, an inner page, a collection, a category, an entry and a page with a form, as far as the website has
them. Look at each at 360 px and desktop, in light and dark.

- No sideways scrolling, overlap, cut-off text or empty boxes.
- Even spacing from banner to content, between sections and into the footer.
- The menu, its dropdowns and the mobile menu work, and so does the appearance control where there is one.
- The browser console is free of errors.

## 4. Accessibility and speed

- Everything works with the keyboard, in a sensible order, with visible focus.
- One `h1`, headings in order, real links and buttons, labels on form fields.
- Text contrast meets WCAG AA, also on photos and tinted surfaces.
- Decorative pictures are hidden from screen readers; content photos keep their `alt` text.
- `prefers-reduced-motion` is respected, and the page is complete without scripts.
- Photos have a stable size and load lazily below the first screen, but not the banner photo.

## 5. Report

Say what changed or what you found, most serious first, with the page and width. Then list the websites, routes and
widths you checked, the result of each command, the notes `check:content` gave, and what you could not check. Keep what
you saw in a browser apart from what the commands reported. Never report a check you did not run.
