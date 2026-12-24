/* PicToDraw Studio — pure helpers (no DOM), shared by the page and the tests. */
"use strict";

var STUDIO_STAGES = [
  { id: "blockin",  name: "Block-in",   weight: 0.15 },
  { id: "notan",    name: "Notan",      weight: 0.10 },
  { id: "shapemap", name: "Shape map",  weight: 0.20 },
  { id: "contour",  name: "Contour",    weight: 0.25 },
  { id: "values",   name: "Values",     weight: 0.15 },
  { id: "finish",   name: "Finish",     weight: 0.15 }
];

function lum(r, g, b) { return 0.299 * r + 0.587 * g + 0.114 * b; }

/* value 0..255 → band index 0..levels-1 (0 = lightest) */
function posterIndex(v, levels) {
  var i = Math.floor((255 - v) / 256 * levels);
  return Math.max(0, Math.min(levels - 1, i));
}

/* band index → display gray (0 = lightest band → 255) */
function levelGray(band, levels) {
  if (levels <= 1) return 255;
  return Math.round(255 - band * (255 / (levels - 1)));
}

/* median of a 256-bin histogram of counts */
function medianFromHist(hist, total) {
  var half = total / 2, acc = 0;
  for (var v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= half) return v;
  }
  return 255;
}

/* hatch layers for a value band: lightest band gets none, each darker
   band adds one direction — the classic hatching build-up */
function hatchCount(band, bands) {
  return Math.max(0, Math.min(3, band));
}

/* split a practice session across the stages by weight; the last stage
   absorbs rounding so the seconds always sum to the total */
function practiceSchedule(totalSeconds, stages) {
  stages = stages || STUDIO_STAGES;
  var out = [], used = 0;
  stages.forEach(function (s, i) {
    var secs = (i === stages.length - 1)
      ? totalSeconds - used
      : Math.round(totalSeconds * s.weight);
    used += secs;
    out.push({ id: s.id, name: s.name, seconds: secs });
  });
  return out;
}

/* grid line positions as fractions (n×n grid → n-1 inner lines each way) */
function gridFractions(n) {
  var out = [];
  for (var i = 1; i < n; i++) out.push(i / n);
  return out;
}

/* ---- Drawing styles (Day 1 rotation, 2026-12-24) ----
   Six classic hand-drawing techniques as presets. All are computed
   from the photo's tones/edges in the browser — classic technique
   simulations, not AI generation, and labelled that way in the UI. */
var STYLE_PRESETS = [
  { id: "crosshatch", name: "Cross-hatch", icon: "hatch",
    blurb: "Crossed pencil lines, darker where layers stack",
    how: "Shade with straight pencil lines in one direction, then cross them with a second direction in the shadows. The more layers, the darker — never press harder, just add a layer." },
  { id: "stipple", name: "Stipple", icon: "stipple",
    blurb: "Thousands of ink dots, packed tighter in shadow",
    how: "Build every tone from dots alone: sparse dots for light areas, dense dots for shadow. Dot size stays the same — only the spacing changes. Slow, patient, beautiful." },
  { id: "contourlines", name: "Contour lines", icon: "contourLines",
    blurb: "Map-like lines wrapping each tone level",
    how: "Draw a line wherever the tone changes, like contour lines on a map wrapping a hill. Following these lines teaches you the form — where they bunch up, the surface turns fast." },
  { id: "valuestudy", name: "Value study", icon: "values",
    blurb: "The photo flattened to a few flat tones",
    how: "Squint until the photo is just a few flat tones, then block each one in flat. Painters do this before every painting: if the values work, the picture works." },
  { id: "inkoutline", name: "Ink outline", icon: "ink",
    blurb: "Bold clean edges, comic-ink style",
    how: "Ink only the edges — the strongest lines where shapes meet. Vary the line: thick where forms turn away or sit in shadow, thin where light hits." },
  { id: "scribble", name: "Scribble sketch", icon: "scribble",
    blurb: "Loose looping lines, energy over accuracy",
    how: "Keep the pencil moving in loose loops and let the lines pile up where it is dark. Scribble shading is about energy — do not lift the pencil, do not erase." }
];

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

/* Map the two UI sliders (strength/detail, both 0..100) to concrete
   rendering parameters per style. Pure + unit-tested. */
function styleParams(styleId, strength, detail) {
  var s = clamp(Number(strength) || 0, 0, 100) / 100;
  var d = clamp(Number(detail) || 0, 0, 100) / 100;
  switch (styleId) {
    case "crosshatch":
      return { spacing: Math.round(11 - d * 6),          /* 11..5 px */
               levels: 4 + Math.round(s * 2),            /* 4..6 tone bands */
               ink: Math.round(70 - s * 55) };           /* 70..15 gray */
    case "stipple":
      return { spacing: Math.round(13 - d * 7),          /* 13..6 px grid */
               dotScale: 0.55 + s * 0.75,                /* radius multiplier */
               cutoff: 0.34 - s * 0.22 };                /* darkness needed for a dot */
    case "contourlines":
      return { levels: 4 + Math.round(d * 6),            /* 4..10 tone levels */
               ink: Math.round(90 - s * 75),             /* 90..15 */
               thick: s > 0.66 ? 2 : 1 };
    case "valuestudy":
      return { levels: 3 + Math.round(d * 3),            /* 3..6 tones */
               contrast: 0.75 + s * 0.6 };               /* tone stretch */
    case "inkoutline":
      return { threshold: Math.round(120 - d * 85),      /* Sobel threshold 120..35 */
               thick: s > 0.4, bold: s > 0.78 };
    case "scribble":
      return { spacing: Math.round(12 - d * 6),          /* 12..6 px rows */
               amp: 2 + s * 5,                           /* loop height */
               cutoff: 0.42 - s * 0.26 };
    default:
      return {};
  }
}

/* deterministic 0..1 hash so stipple jitter is stable between renders */
function hash2(x, y) {
  var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}

/* stipple dot radius for a darkness 0..1 (0 = paper, 1 = black) */
function stippleRadius(darkness, spacing, dotScale, cutoff) {
  if (darkness <= cutoff) return 0;
  var t = (darkness - cutoff) / (1 - cutoff);
  return Math.min(spacing * 0.72, spacing * 0.5 * dotScale * (0.25 + t));
}

/* a contour line sits where the tone band changes to the right or below */
function contourEdge(band, right, down) {
  return band !== right || band !== down;
}

/* scribble: wavy horizontal loops; a pixel is inked when it lies on the
   wave for its row AND the photo is dark enough there */
function scribbleOn(x, y, darkness, spacing, amp, cutoff) {
  if (darkness <= cutoff) return false;
  var wave = Math.sin(x / 9) * amp + Math.sin(x / 23 + 1.7) * amp * 0.6;
  var row = ((y + wave) % spacing + spacing) % spacing;
  var t = (darkness - cutoff) / (1 - cutoff);
  return row < 0.9 + t * 1.6;
}

/* cross-hatch line test: layer 0 = \, 1 = /, 2 = horizontal, 3 = vertical */
function hatchLineOn(x, y, spacing, layer) {
  var m;
  if (layer === 0) m = ((x + y) % spacing + spacing) % spacing;
  else if (layer === 1) m = ((x - y) % spacing + spacing) % spacing;
  else if (layer === 2) m = ((y % spacing) + spacing) % spacing;
  else m = ((x % spacing) + spacing) % spacing;
  return m < 1.5;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { STUDIO_STAGES: STUDIO_STAGES, lum: lum, posterIndex: posterIndex,
    levelGray: levelGray, medianFromHist: medianFromHist, hatchCount: hatchCount,
    practiceSchedule: practiceSchedule, gridFractions: gridFractions,
    STYLE_PRESETS: STYLE_PRESETS, styleParams: styleParams, clamp: clamp,
    hash2: hash2, stippleRadius: stippleRadius, contourEdge: contourEdge,
    scribbleOn: scribbleOn, hatchLineOn: hatchLineOn };
}
