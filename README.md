# PicToDraw

**Turn any photo into a simple step-by-step drawing tutorial.**

Upload or photograph anything — a person, a pet, an object, a place — and PicToDraw turns it into a basic 3-step drawing tutorial in black outline on plain white, like a page from a tutorial book. It runs **entirely in the visitor's browser**: no uploads, no accounts, no tracking.

## Quick guide — the three steps

1. **Start with basic shapes** — the photo reduced to its biggest blocky shapes, drawn as an outline: copy the circles, ovals, triangles and rectangles first.
2. **Sketch the outline** — only the main lines of the picture (a higher edge threshold keeps it to the big contours), drawn lightly over the shapes.
3. **Finish the drawing** — the full outline with all the detail, ready to copy carefully and darken.

Each step is a black-on-white line drawing (Sobel edge detection) with a short, plain instruction and its own PNG download. A **tutorial sheet** stacks all three steps onto one titled white page with a single download button, for printing.

A programmatically drawn sample cat is loaded by default so the page works the moment it opens.

## Studio method

A mode toggle adds the **Studio method** — six stages, each computed differently, following the classical sequence taught in art schools and animation studios (atelier block-in → notan → construction → contour → values → rendering):

1. **Block-in** — the photo blurred and grouped into pale masses: proportions and big shapes only.
2. **Notan** — a strict two-value split (light family vs shadow family) at the photo's median brightness.
3. **Shape map** — the photo flattened into its biggest shape regions in construction-pencil tints, with region boundaries drawn — a simplification guide, honestly labelled as such.
4. **Contour** — Sobel edge detection: the clean outline drawn over the construction.
5. **Values** — the photo grouped into a 4-step value scale (paper, light, mid, dark) with the scale shown alongside.
6. **Finish** — hatching: one line direction for light tones, crossed layers as the shadows deepen.

Studio tools include a **transfer grid** overlay (2×2 to 10×10, classic lines / labelled squares A1–J10 / square diagonals / centre guides, four colours and a strength slider, remembered on-device), a **flip check** (mirror the stage to spot wonky proportions), an **onion-skin slider** (fade the photo over the stage), a **build-up player** that runs the stages in sequence like animation keys, **timed practice** sessions (10/20/30 min split across the stages by weight, with stage-change beeps), a **practice studio** of timed sketch drills from your own photo (blind contour, upside-down copy, negative space, one-line, big shapes, shadow shapes, squint values, mirror check — session presets, rounds/time choices, shuffle, on-device practice log) and a **before/after compare** for checking your own drawing against the reference (draggable split slider, overlay fade, swap sides, side-by-side PNG — your eyes judge, no scoring), per-stage PNG downloads and a printable 6-stage studio sheet.

## Grid worksheets

A **printable grid worksheet** builder in Studio mode: pick a reference (current stage, your photo, the 3 Quick steps, all 6 Studio stages, or the current drawing style), a paper (A4 portrait/landscape, Letter, square), and get a full-size PNG page with the gridded reference plus a blank gridded page underneath to draw on — same grid, same square size for a single reference, optional A1-style square labels and a custom title. Classic transfer-grid copying practice.

## Drawing styles

A third mode beside Quick and Studio: six classic drawing techniques as presets — **cross-hatch, stipple, contour lines, value study, ink outline, scribble sketch** — each computed from the photo's tones/edges in the browser, with Strength and Detail sliders, Light/Balanced/Bold presets, white/cream/grey paper choices, a short "how to draw this style" note per technique, PNG download, and last-used settings remembered on-device.

## Tech and limits

Static site (`site/index.html`, `site/studio-helpers.js`); no build step, no backend. The stages are classic technique simulations — big-shape simplification, light/shadow masses, edge finding, value grouping and hatching — honestly labelled, not AI generation. The result is a simplification of your picture, not an artist "seeing" it, and the shape map is a guide to break the subject down, not a tracing.

## Run locally

```bash
git clone https://github.com/iambangees/pic-to-draw.git
cd pic-to-draw
python3 -m http.server 8000 --directory site
```

Then open <http://localhost:8000>. The live site is published with GitHub Pages from the `gh-pages` branch (the `site/` folder).

Built by Bangees.
