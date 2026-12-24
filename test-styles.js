/* PicToDraw drawing-styles unit tests (pure helpers, no DOM). */
const assert = require('assert');
const H = require('./site/studio-helpers.js');
const I = require('./site/icons.js');
let n = 0;
const ok = (cond, msg) => { assert(cond, msg); n++; };

// six presets, each with a real icon, blurb and how-to
ok(H.STYLE_PRESETS.length === 6, 'six style presets');
const ids = H.STYLE_PRESETS.map(s => s.id);
ok(new Set(ids).size === 6, 'unique style ids');
for (const s of H.STYLE_PRESETS) {
  ok(I.ICONS[s.icon], 'icon exists for ' + s.id);
  ok(s.name.length > 2 && s.blurb.length > 10 && s.how.length > 40, 'copy for ' + s.id);
}
ok(!/AI generat/i.test(H.STYLE_PRESETS.map(s => s.blurb + s.how).join(' ')), 'no AI-generation claim in style copy');

// styleParams: monotonic, bounded mapping for every style
for (const id of ids) {
  const lo = H.styleParams(id, 0, 0), hi = H.styleParams(id, 100, 100), mid = H.styleParams(id, 55, 55);
  ok(Object.keys(lo).length >= 2 && Object.keys(hi).length >= 2, id + ' params');
  ok(JSON.stringify(lo) !== JSON.stringify(hi), id + ' sliders change params');
  ok(Object.values(mid).every(v => typeof v !== 'number' || isFinite(v)), id + ' finite params');
  // out-of-range slider values are clamped, never crash
  ok(JSON.stringify(H.styleParams(id, -50, 999)) === JSON.stringify(H.styleParams(id, 0, 100)), id + ' clamps');
}
ok(H.styleParams('crosshatch', 55, 100).spacing < H.styleParams('crosshatch', 55, 0).spacing, 'detail tightens hatch');
ok(H.styleParams('crosshatch', 100, 55).ink < H.styleParams('crosshatch', 0, 55).ink, 'strength darkens hatch ink');
ok(H.styleParams('stipple', 55, 100).spacing < H.styleParams('stipple', 55, 0).spacing, 'detail tightens stipple grid');
ok(H.styleParams('contourlines', 55, 100).levels > H.styleParams('contourlines', 55, 0).levels, 'detail adds contour levels');
ok(H.styleParams('valuestudy', 55, 100).levels > H.styleParams('valuestudy', 55, 0).levels, 'detail adds value tones');
ok(H.styleParams('inkoutline', 55, 100).threshold < H.styleParams('inkoutline', 55, 0).threshold, 'detail lowers ink threshold');
ok(H.styleParams('inkoutline', 90, 55).bold === true && H.styleParams('inkoutline', 10, 55).thick === false, 'ink thickness by strength');
ok(H.styleParams('nope', 50, 50) && Object.keys(H.styleParams('nope', 50, 50)).length === 0, 'unknown style -> empty params');

// stipple radius: none on paper, grows with darkness, capped
ok(H.stippleRadius(0.05, 9, 1, 0.2) === 0, 'no dot on light paper');
ok(H.stippleRadius(0.5, 9, 1, 0.2) > 0, 'dot in midtone');
ok(H.stippleRadius(0.9, 9, 1, 0.2) > H.stippleRadius(0.5, 9, 1, 0.2), 'darker = bigger dot');
ok(H.stippleRadius(1, 9, 2, 0) <= 9 * 0.72 + 1e-9, 'dot radius capped');
ok(H.stippleRadius(0.9, 9, 1.3, 0.2) > H.stippleRadius(0.9, 9, 0.6, 0.2), 'dotScale grows dots');

// deterministic jitter hash
ok(H.hash2(3, 4) === H.hash2(3, 4), 'hash stable');
ok(H.hash2(3, 4) >= 0 && H.hash2(3, 4) < 1, 'hash in 0..1');
ok(H.hash2(3, 4) !== H.hash2(4, 3), 'hash varies by position');

// contour edge logic
ok(H.contourEdge(2, 2, 2) === false, 'flat band = no line');
ok(H.contourEdge(2, 3, 2) === true, 'band change right = line');
ok(H.contourEdge(2, 2, 1) === true, 'band change below = line');

// scribble: nothing on paper, some ink in shadow, denser when darker
let lightInk = 0, midInk = 0, darkInk = 0;
for (let y = 0; y < 120; y++) for (let x = 0; x < 240; x++) {
  if (H.scribbleOn(x, y, 0.05, 9, 4, 0.3)) lightInk++;
  if (H.scribbleOn(x, y, 0.55, 9, 4, 0.3)) midInk++;
  if (H.scribbleOn(x, y, 0.95, 9, 4, 0.3)) darkInk++;
}
ok(lightInk === 0, 'scribble leaves paper clean');
ok(midInk > 0 && darkInk > midInk, 'scribble denser in shadow');

// hatch lines: periodic, each layer inks a minority of pixels
for (let layer = 0; layer < 4; layer++) {
  let ink = 0;
  for (let y = 0; y < 80; y++) for (let x = 0; x < 80; x++) if (H.hatchLineOn(x, y, 8, layer)) ink++;
  ok(ink > 200 && ink < 3200, 'hatch layer ' + layer + ' inks lines not fill (' + ink + ')');
}
ok(H.hatchLineOn(0, 0, 8, 0) === true && H.hatchLineOn(4, 0, 8, 0) === false, 'hatch diagonal spacing');

console.log('PicToDraw style tests passed (' + n + ' assertions)');
