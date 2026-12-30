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

/* ---- Grid & trace worksheets (Day 2 rotation, 2026-12-27) ----
   The classic transfer grid, deepened: more sizes, labelled squares
   (A1, B2 …), per-square diagonals for checking angles, centre guides,
   colour/opacity choices, and a printable worksheet (gridded reference
   plus a blank gridded page to draw on). Still classic technique —
   a copying aid, not AI generation. */
var GRID_SIZES = [0, 2, 3, 4, 5, 6, 8, 10];
var GRID_STYLES = [
  { id: "classic",   name: "Classic lines" },
  { id: "labelled",  name: "Labelled squares" },
  { id: "diagonals", name: "Square diagonals" },
  { id: "centre",    name: "Centre guides" }
];
var GRID_COLOURS = [
  { id: "blue",  name: "Blue",  rgb: [37, 99, 235] },
  { id: "red",   name: "Red",   rgb: [220, 38, 38] },
  { id: "grey",  name: "Grey",  rgb: [110, 110, 110] },
  { id: "black", name: "Black", rgb: [20, 20, 20] }
];

function normalizeGridPrefs(raw) {
  raw = raw || {};
  var size = GRID_SIZES.indexOf(Number(raw.size)) >= 0 ? Number(raw.size) : 0;
  var style = GRID_STYLES.some(function (s) { return s.id === raw.style; }) ? raw.style : "classic";
  var colour = GRID_COLOURS.some(function (c) { return c.id === raw.colour; }) ? raw.colour : "blue";
  var opacity = raw.opacity == null || isNaN(Number(raw.opacity)) ? 70 : clamp(Number(raw.opacity), 20, 100);
  return { size: size, style: style, colour: colour, opacity: opacity };
}

/* A worksheet always needs a grid, even when the stage grid is off. */
function worksheetGridSize(size) { return size > 0 ? size : 4; }

/* spreadsheet-style square name: column letter + row number (A1 top-left) */
function cellLabel(col, row) { return String.fromCharCode(65 + col) + (row + 1); }

function gridLabels(n) {
  var out = [];
  for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
    out.push({ col: c, row: r, label: cellLabel(c, r), x: c / n, y: r / n });
  }
  return out;
}

var WORKSHEET_PAPERS = [
  { id: "a4-portrait",    name: "A4 portrait",    w: 1240, h: 1754 },
  { id: "a4-landscape",   name: "A4 landscape",   w: 1754, h: 1240 },
  { id: "letter-portrait", name: "Letter portrait", w: 1275, h: 1650 },
  { id: "square",         name: "Square page",    w: 1400, h: 1400 }
];
function worksheetPaper(id) {
  for (var i = 0; i < WORKSHEET_PAPERS.length; i++) if (WORKSHEET_PAPERS[i].id === id) return WORKSHEET_PAPERS[i];
  return WORKSHEET_PAPERS[0];
}

/* largest box of the given aspect (w/h) that fits availW × availH */
function fitBox(availW, availH, aspect) {
  var w = availW, h = w / aspect;
  if (h > availH) { h = availH; w = h * aspect; }
  return { w: Math.round(w), h: Math.round(h) };
}

/* Pure page geometry for the printable worksheet, in paper pixels.
   Returns reference boxes (1, 3 or 6) and an optional blank drawing box,
   all inside the page and non-overlapping. */
function worksheetLayout(paperId, count, includeBlank, aspect) {
  var paper = worksheetPaper(paperId);
  aspect = aspect > 0 ? aspect : 4 / 3;
  count = [1, 3, 6].indexOf(count) >= 0 ? count : 1;
  var margin = Math.round(Math.min(paper.w, paper.h) * 0.055);
  var headerH = Math.round(paper.h * 0.085);
  var footerH = Math.round(paper.h * 0.04);
  var captionH = 44, gap = 26;
  var top = margin + headerH;
  var availW = paper.w - margin * 2;
  var availH = paper.h - top - margin - footerH;
  var refShare = includeBlank ? (count === 1 ? 0.52 : 0.62) : 1;
  var refAreaH = Math.round(availH * refShare);
  var cols = count === 1 ? 1 : (paper.w > paper.h ? 3 : 2);
  if (count === 3 && paper.w <= paper.h) cols = 1;
  var rows = Math.ceil(count / cols);
  var cellW = (availW - gap * (cols - 1)) / cols;
  var cellH = (refAreaH - captionH - gap * (rows - 1)) / rows;
  var boxes = [];
  for (var i = 0; i < count; i++) {
    var fit = fitBox(cellW, cellH, aspect);
    var cx = margin + (i % cols) * (cellW + gap);
    var cy = top + captionH + Math.floor(i / cols) * (cellH + gap);
    boxes.push({ x: Math.round(cx + (cellW - fit.w) / 2), y: Math.round(cy + (cellH - fit.h) / 2), w: fit.w, h: fit.h });
  }
  var blank = null;
  if (includeBlank) {
    var blankTop = top + refAreaH + captionH;
    var blankAvailH = paper.h - margin - footerH - blankTop;
    var bfit = fitBox(availW, blankAvailH, aspect);
    blank = { x: Math.round(margin + (availW - bfit.w) / 2), y: blankTop, w: bfit.w, h: bfit.h };
    /* single reference: make reference and blank the SAME size, so a
       square on the reference is the same size as a square to draw in */
    if (count === 1) {
      var same = fitBox(availW, Math.min(refAreaH - captionH, blankAvailH), aspect);
      boxes[0] = { x: Math.round(margin + (availW - same.w) / 2),
                   y: Math.round(top + captionH + (refAreaH - captionH - same.h) / 2), w: same.w, h: same.h };
      blank = { x: boxes[0].x, y: blankTop, w: same.w, h: same.h };
    }
  }
  return { paper: paper, margin: margin, headerH: headerH, footerH: footerH,
           captionH: captionH, top: top, refBoxes: boxes, blankBox: blank, cols: cols, rows: rows };
}

/* ---- Practice studio (Day 3 rotation, 2026-12-30) ----
   Timed sketch drills from your own photo, in the tradition of art-
   school warm-ups (blind contour, upside-down copying, negative
   space…), plus a before/after compare for checking your drawing
   against the reference. Classic practice methods, computed from
   the photo's tones/edges — no AI generation, no scoring or judging
   of the user's drawing, and labelled that way in the UI. */
var PRACTICE_DRILLS = [
  { id: "blind-contour", name: "Blind contour", icon: "eyeOff", reference: "contour",
    focus: "Eye–hand connection",
    how: "Eyes on the reference, not on your paper. Move your pencil as slowly as your eye travels along the edge, and do not lift it. It will look wonky — that is the point: you are training looking, not producing a keeper." },
  { id: "upside-down", name: "Upside-down copy", icon: "rotate", reference: "photo", transform: "upside",
    focus: "Seeing shapes, not symbols",
    how: "The reference is flipped upside down on purpose. Copy only lines and shapes — when your brain cannot name the parts, it stops drawing symbols and starts drawing what is actually there. Turn both over at the end." },
  { id: "negative-space", name: "Negative space", icon: "shapes", reference: "notan",
    focus: "The shapes around the subject",
    how: "Do not draw the subject at all. Shade only the background shapes around and between it — the gaps, corners and holes. When the spaces are right, the subject appears by itself." },
  { id: "one-line", name: "One-line drawing", icon: "scribble", reference: "contour",
    focus: "Flow and commitment",
    how: "One continuous line, pencil never leaves the paper. Double back along lines you have already drawn to reach the next part. Fast and loose beats careful here." },
  { id: "big-shapes", name: "Big shapes only", icon: "blockin", reference: "blockin",
    focus: "Proportions first",
    how: "Only the biggest masses, straight lines, no detail and no curves yet. If it does not read at arm's length, the proportions are off — fix them now while it costs nothing." },
  { id: "shadow-shapes", name: "Shadow shapes", icon: "notan", reference: "notan",
    focus: "Light versus shadow",
    how: "Shade the whole shadow family as one connected shape, flat and even, leaving the light side as bare paper. No outlines — if the picture reads in two tones, its structure is strong." },
  { id: "squint-values", name: "Squint values", icon: "values", reference: "values",
    focus: "Four tones, no more",
    how: "Squint at the reference until it melts into four tones: paper, light, mid, dark. Block every area into one of the four and resist adding a fifth. Values carry a drawing further than detail." },
  { id: "mirror-check", name: "Mirror check", icon: "flip", reference: "contour", transform: "mirror",
    focus: "Fresh eyes on proportion",
    how: "The reference is mirrored, the way artists flip a canvas. Draw it as shown — the unfamiliar view exposes lopsided proportions your eye had started forgiving. Compare with your last attempt after." }
];
function practiceDrill(id) {
  for (var i = 0; i < PRACTICE_DRILLS.length; i++) if (PRACTICE_DRILLS[i].id === id) return PRACTICE_DRILLS[i];
  return PRACTICE_DRILLS[0];
}

var PRACTICE_PRESETS = [
  { id: "warmup",  name: "Warm-up",    rounds: 4, seconds: 60 },
  { id: "steady",  name: "Steady",     rounds: 3, seconds: 180 },
  { id: "deep",    name: "Deep focus", rounds: 2, seconds: 300 },
  { id: "marathon", name: "Marathon",  rounds: 6, seconds: 300 }
];
var PRACTICE_ROUNDS = [1, 2, 3, 4, 6, 8];
var PRACTICE_SECONDS = [60, 120, 180, 300, 600];

function normalizePracticePrefs(raw) {
  raw = raw || {};
  return {
    drill: PRACTICE_DRILLS.some(function (d) { return d.id === raw.drill; }) ? raw.drill : "blind-contour",
    rounds: PRACTICE_ROUNDS.indexOf(Number(raw.rounds)) >= 0 ? Number(raw.rounds) : 3,
    seconds: PRACTICE_SECONDS.indexOf(Number(raw.seconds)) >= 0 ? Number(raw.seconds) : 180,
    shuffle: raw.shuffle === true
  };
}

/* deterministic PRNG so a shuffled session is reproducible in tests */
function seededRandom(seed) {
  var a = (Number(seed) || 1) >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* The drill order for a session: starts at the chosen focus drill and
   cycles through the library, or a seeded shuffle of the library with
   the focus drill first. Never repeats a drill back-to-back. */
function drillSequence(focusId, rounds, shuffle, seed) {
  var ids = PRACTICE_DRILLS.map(function (d) { return d.id; });
  var start = Math.max(0, ids.indexOf(focusId));
  var order;
  if (shuffle) {
    var rest = ids.filter(function (id) { return id !== ids[start]; });
    var rnd = seededRandom(seed);
    for (var i = rest.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = rest[i]; rest[i] = rest[j]; rest[j] = tmp;
    }
    order = [ids[start]].concat(rest);
  } else {
    order = ids.slice(start).concat(ids.slice(0, start));
  }
  var out = [];
  rounds = Math.max(1, Math.min(24, Math.round(Number(rounds) || 1)));
  for (var k = 0; k < rounds; k++) out.push(order[k % order.length]);
  return out;
}

/* practice log: this-browser-only record of finished work */
function addPracticeEntry(log, entry, cap) {
  var out = Array.isArray(log) ? log.slice() : [];
  entry = entry || {};
  var rounds = Math.max(0, Math.round(Number(entry.rounds) || 0));
  var minutes = Math.max(0, Number(entry.minutes) || 0);
  if (rounds === 0 && minutes === 0) return out;
  out.push({
    date: typeof entry.date === "string" ? entry.date : "",
    kind: entry.kind === "class" ? "class" : "drills",
    rounds: rounds,
    minutes: Math.round(minutes * 10) / 10
  });
  cap = cap || 50;
  return out.slice(-cap);
}
function summarizePracticeLog(log) {
  var entries = Array.isArray(log) ? log : [];
  var rounds = 0, minutes = 0;
  entries.forEach(function (e) {
    rounds += Math.max(0, Number(e && e.rounds) || 0);
    minutes += Math.max(0, Number(e && e.minutes) || 0);
  });
  return { sessions: entries.length, rounds: rounds,
           minutes: Math.round(minutes * 10) / 10,
           lastDate: entries.length && entries[entries.length - 1] ? String(entries[entries.length - 1].date || "") : "" };
}

/* ---- before/after compare ---- */
var COMPARE_REFERENCES = ["photo", "stage", "contour", "finish", "style"];
function normalizeComparePrefs(raw) {
  raw = raw || {};
  return {
    reference: COMPARE_REFERENCES.indexOf(raw.reference) >= 0 ? raw.reference : "photo",
    mode: raw.mode === "overlay" ? "overlay" : "split",
    split: raw.split == null || isNaN(Number(raw.split)) ? 50 : clamp(Number(raw.split), 2, 98),
    opacity: raw.opacity == null || isNaN(Number(raw.opacity)) ? 55 : clamp(Number(raw.opacity), 5, 95),
    fit: raw.fit === "contain" ? "contain" : "cover",
    swap: raw.swap === true
  };
}
/* pointer x inside the compare frame → split percentage, kept off the
   very edges so both sides always stay visible */
function compareSplitFromPointer(clientX, rectLeft, rectWidth) {
  if (!(rectWidth > 0)) return 50;
  return clamp(Math.round((clientX - rectLeft) / rectWidth * 100), 2, 98);
}
/* mm:ss for a countdown; partial seconds round up so 59.2 shows 01:00
   until it truly passes, and never shows a negative or 00:60 */
function formatClock(seconds) {
  var s = Math.max(0, Math.ceil(Number(seconds) || 0));
  var m = Math.floor(s / 60), r = s % 60;
  return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { STUDIO_STAGES: STUDIO_STAGES, lum: lum, posterIndex: posterIndex,
    levelGray: levelGray, medianFromHist: medianFromHist, hatchCount: hatchCount,
    practiceSchedule: practiceSchedule, gridFractions: gridFractions,
    STYLE_PRESETS: STYLE_PRESETS, styleParams: styleParams, clamp: clamp,
    hash2: hash2, stippleRadius: stippleRadius, contourEdge: contourEdge,
    scribbleOn: scribbleOn, hatchLineOn: hatchLineOn,
    GRID_SIZES: GRID_SIZES, GRID_STYLES: GRID_STYLES, GRID_COLOURS: GRID_COLOURS,
    normalizeGridPrefs: normalizeGridPrefs, worksheetGridSize: worksheetGridSize,
    cellLabel: cellLabel, gridLabels: gridLabels,
    WORKSHEET_PAPERS: WORKSHEET_PAPERS, worksheetPaper: worksheetPaper,
    fitBox: fitBox, worksheetLayout: worksheetLayout,
    PRACTICE_DRILLS: PRACTICE_DRILLS, practiceDrill: practiceDrill,
    PRACTICE_PRESETS: PRACTICE_PRESETS, PRACTICE_ROUNDS: PRACTICE_ROUNDS,
    PRACTICE_SECONDS: PRACTICE_SECONDS, normalizePracticePrefs: normalizePracticePrefs,
    seededRandom: seededRandom, drillSequence: drillSequence,
    addPracticeEntry: addPracticeEntry, summarizePracticeLog: summarizePracticeLog,
    COMPARE_REFERENCES: COMPARE_REFERENCES, normalizeComparePrefs: normalizeComparePrefs,
    compareSplitFromPointer: compareSplitFromPointer, formatClock: formatClock };
}
