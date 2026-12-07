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

if (typeof module !== "undefined" && module.exports) {
  module.exports = { STUDIO_STAGES: STUDIO_STAGES, lum: lum, posterIndex: posterIndex,
    levelGray: levelGray, medianFromHist: medianFromHist, hatchCount: hatchCount,
    practiceSchedule: practiceSchedule, gridFractions: gridFractions };
}
