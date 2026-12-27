/* PicToDraw grid & worksheet unit tests (pure helpers, no DOM). */
const assert = require('assert');
const H = require('./site/studio-helpers.js');
const I = require('./site/icons.js');
let n = 0;
const ok = (cond, msg) => { assert(cond, msg); n++; };

// grid catalogue
ok(JSON.stringify(H.GRID_SIZES) === JSON.stringify([0, 2, 3, 4, 5, 6, 8, 10]), 'grid sizes incl off');
ok(H.GRID_STYLES.length === 4 && new Set(H.GRID_STYLES.map(s => s.id)).size === 4, 'four grid styles');
ok(H.GRID_COLOURS.length === 4 && H.GRID_COLOURS.every(c => c.rgb.length === 3 && c.rgb.every(v => v >= 0 && v <= 255)), 'four grid colours');
for (const name of ['printer', 'ruler', 'diagonals', 'tag']) ok(I.ICONS[name], 'icon ' + name);

// prefs normalisation: valid kept, junk falls back, opacity clamped
ok(JSON.stringify(H.normalizeGridPrefs({ size: 8, style: 'labelled', colour: 'red', opacity: 45 })) ===
   JSON.stringify({ size: 8, style: 'labelled', colour: 'red', opacity: 45 }), 'valid prefs kept');
ok(JSON.stringify(H.normalizeGridPrefs({ size: 7, style: 'spiral', colour: 'pink', opacity: 999 })) ===
   JSON.stringify({ size: 0, style: 'classic', colour: 'blue', opacity: 100 }), 'junk prefs fall back + clamp');
ok(H.normalizeGridPrefs({ opacity: 1 }).opacity === 20, 'opacity floor');
ok(H.normalizeGridPrefs(null).size === 0 && H.normalizeGridPrefs(undefined).opacity === 70, 'null prefs default');
ok(H.normalizeGridPrefs({ size: '6' }).size === 6, 'string size from select accepted');

// worksheet grid never off
ok(H.worksheetGridSize(0) === 4, 'worksheet defaults 4x4 when stage grid off');
ok(H.worksheetGridSize(10) === 10 && H.worksheetGridSize(2) === 2, 'worksheet follows chosen size');

// square labels
ok(H.cellLabel(0, 0) === 'A1' && H.cellLabel(1, 1) === 'B2' && H.cellLabel(9, 9) === 'J10', 'cell labels A1..J10');
const labels4 = H.gridLabels(4);
ok(labels4.length === 16, '4x4 has 16 labels');
ok(new Set(labels4.map(l => l.label)).size === 16, 'labels unique');
ok(labels4[0].x === 0 && labels4[0].y === 0 && labels4[15].x === 0.75 && labels4[15].y === 0.75, 'label positions are cell origins');
ok(H.gridLabels(10).length === 100, '10x10 labels');

// papers
ok(H.WORKSHEET_PAPERS.length === 4, 'four papers');
ok(H.worksheetPaper('a4-landscape').w > H.worksheetPaper('a4-landscape').h, 'landscape is wide');
ok(H.worksheetPaper('nope').id === 'a4-portrait', 'unknown paper falls back to A4 portrait');

// fitBox preserves aspect and fits
const f1 = H.fitBox(1000, 500, 2); ok(f1.w === 1000 && f1.h === 500, 'fit exact');
const f2 = H.fitBox(1000, 400, 1); ok(f2.w === 400 && f2.h === 400, 'fit height-bound');
const f3 = H.fitBox(300, 900, 0.5); ok(f3.w === 300 && f3.h === 600, 'fit width-bound portrait');

// worksheet layout: every paper × count × blank, boxes inside page, no overlap
function overlaps(a, b) { return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; }
for (const paper of H.WORKSHEET_PAPERS) {
  for (const count of [1, 3, 6]) {
    for (const blank of [true, false]) {
      for (const aspect of [1, 4 / 3, 16 / 9, 3 / 4]) {
        const L = H.worksheetLayout(paper.id, count, blank, aspect);
        ok(L.refBoxes.length === count, `${paper.id} count ${count}`);
        ok(blank ? !!L.blankBox : L.blankBox === null, `${paper.id} blank ${blank}`);
        const all = blank ? [...L.refBoxes, L.blankBox] : L.refBoxes;
        for (const b of all) {
          ok(b.x >= L.margin - 1 && b.y >= L.top && b.x + b.w <= paper.w - L.margin + 1 && b.y + b.h <= paper.h - L.margin - L.footerH + 1,
             `${paper.id} c${count} blank${blank} a${aspect.toFixed(2)} box inside page ${JSON.stringify(b)}`);
          ok(Math.abs(b.w / b.h - aspect) < 0.02, 'box keeps image aspect');
        }
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
          ok(!overlaps(all[i], all[j]), `${paper.id} c${count} boxes ${i}/${j} do not overlap`);
        }
      }
    }
  }
}
// blank page is at least as wide as a single reference (room to draw)
const single = H.worksheetLayout('a4-portrait', 1, true, 1);
ok(single.blankBox.w === single.refBoxes[0].w && single.blankBox.h === single.refBoxes[0].h, 'blank matches reference size square-for-square');
for (const paper of H.WORKSHEET_PAPERS) for (const aspect of [1, 16 / 9, 3 / 4]) {
  const L = H.worksheetLayout(paper.id, 1, true, aspect);
  ok(L.blankBox.w === L.refBoxes[0].w && L.blankBox.x === L.refBoxes[0].x, `${paper.id} a${aspect} ref/blank aligned equal`);
}
ok(H.worksheetLayout('a4-portrait', 99, true, 1).refBoxes.length === 1, 'bad count falls back to 1');
ok(H.worksheetLayout('a4-portrait', 1, true, 0).refBoxes[0].w > 0, 'bad aspect falls back');

console.log('PicToDraw grid tests passed (' + n + ' assertions)');
