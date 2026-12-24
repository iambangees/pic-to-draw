# PicToDraw

**Turn any photo into a simple step-by-step drawing tutorial.**

Upload or photograph anything — a person, a pet, an object, a place — and PicToDraw turns it into a basic 3-step drawing tutorial in black outline on plain white, like a page from a tutorial book. It runs **entirely in the visitor's browser**: no uploads, no accounts, no tracking.

## The three steps

1. **Start with basic shapes** — the photo reduced to its biggest blocky shapes, drawn as an outline: copy the circles, ovals, triangles and rectangles first.
2. **Sketch the outline** — only the main lines of the picture (a higher edge threshold keeps it to the big contours), drawn lightly over the shapes.
3. **Finish the drawing** — the full outline with all the detail, ready to copy carefully and darken.

Each step is a black-on-white line drawing (Sobel edge detection) with a short, plain instruction and its own PNG download. A **tutorial sheet** stacks all three steps onto one titled white page with a single download button, for printing.

A programmatically drawn sample cat is loaded by default so the page works the moment it opens.

## v2 — the Studio method (added 2026-12-07)

At the owner's request, PicToDraw now also teaches the way art schools, tutorial platforms and animation studios actually work. The Quick guide stays exactly as it was; a mode toggle adds the **Studio method** — six stages, each computed differently, following the classical sequence (atelier block-in → notan → construction → contour → values → rendering):

1. **Block-in** — the photo blurred and grouped into pale masses: proportions and big shapes only.
2. **Notan** — a strict two-value split (light family vs shadow family) at the photo's median brightness.
3. **Shape map** — the photo flattened into its biggest shape regions in construction-pencil tints, with region boundaries drawn — a simplification guide, honestly labelled as such.
4. **Contour** — Sobel edge detection: the clean outline drawn over the construction.
5. **Values** — the photo grouped into a 4-step value scale (paper, light, mid, dark) with the scale shown alongside.
6. **Finish** — hatching: one line direction for light tones, crossed layers as the shadows deepen.

Studio tools, borrowed from artists' and animators' practice: a **transfer grid** overlay (3×3 / 4×4 / 6×6), a **flip check** (mirror the stage to spot wonky proportions), an **onion-skin slider** (fade the photo over the stage), a **build-up player** that runs the stages in sequence like animation keys, **timed practice** sessions (10/20/30 min split across the stages by weight, Line of Action-style, with stage-change beeps), per-stage PNG downloads and a printable 6-stage studio sheet. Pure stage math lives in `site/studio-helpers.js` and is unit-tested.

## Design note

An earlier version had five stages (grid method, value/shading study, sliders, beginner/artist modes). Abubakar — the product's owner — asked for it simpler: *"just basic stuff"*, like the cat tutorial. So the grid, the shading stage, the sliders and the modes were removed, and the three-step outline progression became the Quick guide. v2 brings the depth back as a separate, optional Studio mode rather than complicating the simple path.

## Live

Published with GitHub Pages from this repo's `gh-pages` branch (the `site/` folder).

## Drawing styles (added 2026-12-24)

A third mode beside Quick and Studio: six classic drawing techniques as presets — **cross-hatch, stipple, contour lines, value study, ink outline, scribble sketch** — each computed from the photo's tones/edges in the browser (classic technique simulations, honestly labelled, not AI generation), with Strength and Detail sliders, Light/Balanced/Bold presets, white/cream/grey paper choices, a short "how to draw this style" note per technique, PNG download, and last-used settings remembered on-device. Pure style math lives in `site/studio-helpers.js` (`STYLE_PRESETS`, `styleParams`, `stippleRadius`, `contourEdge`, `scribbleOn`, `hatchLineOn`) and is unit-tested in `test-styles.js`.
