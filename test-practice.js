/* PicToDraw practice studio + compare unit tests (pure helpers, no DOM). */
const assert = require('assert');
const H = require('./site/studio-helpers.js');
const I = require('./site/icons.js');
let n = 0;
const ok = (cond, msg) => { assert(cond, msg); n++; };

// drill catalogue: 8 classic drills, unique, each with icon/focus/how/reference
ok(H.PRACTICE_DRILLS.length === 8, 'eight drills');
ok(new Set(H.PRACTICE_DRILLS.map(d => d.id)).size === 8, 'drill ids unique');
for (const d of H.PRACTICE_DRILLS) {
  ok(I.ICONS[d.icon], 'drill icon ' + d.id);
  ok(d.focus.length > 3 && d.how.length > 60, 'drill copy ' + d.id);
  ok(['photo', 'contour', 'notan', 'blockin', 'values', 'finish'].includes(d.reference), 'drill reference ' + d.id);
  ok(!/\bAI\b|\bscore|\bgrade/i.test(d.how.replace(/not AI generation/i, '')), 'no scoring claims ' + d.id);
}
ok(H.practiceDrill('upside-down').transform === 'upside', 'upside-down flips reference');
ok(H.practiceDrill('mirror-check').transform === 'mirror', 'mirror check mirrors reference');
ok(H.practiceDrill('nope').id === 'blind-contour', 'unknown drill falls back');
for (const name of ['target', 'eyeOff', 'rotate', 'compare', 'shuffle', 'skip']) ok(I.ICONS[name], 'icon ' + name);

// presets + prefs
ok(H.PRACTICE_PRESETS.length === 4, 'four session presets');
for (const pr of H.PRACTICE_PRESETS) {
  ok(H.PRACTICE_ROUNDS.includes(pr.rounds), 'preset rounds valid ' + pr.id);
  ok(H.PRACTICE_SECONDS.includes(pr.seconds), 'preset seconds valid ' + pr.id);
}
ok(JSON.stringify(H.normalizePracticePrefs({ drill: 'one-line', rounds: 6, seconds: 300, shuffle: true })) ===
   JSON.stringify({ drill: 'one-line', rounds: 6, seconds: 300, shuffle: true }), 'valid practice prefs kept');
ok(JSON.stringify(H.normalizePracticePrefs({ drill: 'telepathy', rounds: 5, seconds: 42, shuffle: 'yes' })) ===
   JSON.stringify({ drill: 'blind-contour', rounds: 3, seconds: 180, shuffle: false }), 'junk practice prefs fall back');
ok(H.normalizePracticePrefs(null).rounds === 3 && H.normalizePracticePrefs(undefined).seconds === 180, 'null practice prefs default');
ok(H.normalizePracticePrefs({ rounds: '4', seconds: '60' }).rounds === 4, 'string prefs from selects accepted');

// sequences: focus first, cycles in order, wraps without back-to-back repeats
ok(JSON.stringify(H.drillSequence('blind-contour', 3, false)) ===
   JSON.stringify(['blind-contour', 'upside-down', 'negative-space']), 'sequence starts at focus, in order');
ok(H.drillSequence('mirror-check', 3, false)[1] === 'blind-contour', 'sequence wraps around the library');
const long = H.drillSequence('one-line', 8, false);
ok(new Set(long).size === 8, 'full cycle covers every drill once');
const wrapped = H.drillSequence('blind-contour', 12, false);
ok(wrapped.length === 12 && wrapped.every((id, i) => i === 0 || id !== wrapped[i - 1]), 'no back-to-back repeats when wrapping');
ok(H.drillSequence('blind-contour', 0, false).length === 1, 'rounds floor at 1');
ok(H.drillSequence('blind-contour', 999, false).length === 24, 'rounds capped');

// shuffle: focus first, deterministic per seed, still a full permutation
const sh1 = H.drillSequence('squint-values', 8, true, 42);
const sh2 = H.drillSequence('squint-values', 8, true, 42);
ok(JSON.stringify(sh1) === JSON.stringify(sh2), 'shuffle deterministic for a seed');
ok(sh1[0] === 'squint-values', 'shuffle keeps focus first');
ok(new Set(sh1).size === 8, 'shuffle is a permutation of the library');
ok(JSON.stringify(H.drillSequence('squint-values', 8, true, 7)) !== JSON.stringify(sh1), 'different seed, different order');
const rnd = H.seededRandom(123);
const draws = [rnd(), rnd(), rnd()];
ok(draws.every(v => v >= 0 && v < 1), 'seeded random in range');
ok(new Set(draws).size === 3, 'seeded random varies');

// practice log
let log = [];
log = H.addPracticeEntry(log, { date: '2026-12-30', kind: 'drills', rounds: 3, minutes: 9 });
log = H.addPracticeEntry(log, { date: '2026-12-30', kind: 'class', rounds: 6, minutes: 20 });
let sum = H.summarizePracticeLog(log);
ok(sum.sessions === 2 && sum.rounds === 9 && sum.minutes === 29 && sum.lastDate === '2026-12-30', 'log summary adds up');
ok(H.addPracticeEntry(log, { rounds: 0, minutes: 0 }).length === 2, 'empty session not logged');
ok(H.addPracticeEntry([], { kind: 'hacked', rounds: -3, minutes: -5 }).length === 0, 'negative session not logged');
ok(H.addPracticeEntry([], { date: 5, kind: 'hacked', rounds: 2, minutes: 1.26 })[0].kind === 'drills', 'unknown kind normalised');
ok(H.addPracticeEntry([], { rounds: 1, minutes: 1.26 })[0].minutes === 1.3, 'minutes rounded to a tenth');
let capped = [];
for (let i = 0; i < 60; i++) capped = H.addPracticeEntry(capped, { date: 'd' + i, rounds: 1, minutes: 1 });
ok(capped.length === 50 && capped[49].date === 'd59' && capped[0].date === 'd10', 'log capped at last 50');
ok(JSON.stringify(H.summarizePracticeLog(null)) === JSON.stringify({ sessions: 0, rounds: 0, minutes: 0, lastDate: '' }), 'empty log summary');
ok(H.summarizePracticeLog([{ rounds: 'x', minutes: null }, null]).rounds === 0, 'junk log entries ignored safely');

// compare prefs + pointer maths
ok(JSON.stringify(H.normalizeComparePrefs({ reference: 'contour', mode: 'overlay', split: 30, opacity: 70, fit: 'contain', swap: true })) ===
   JSON.stringify({ reference: 'contour', mode: 'overlay', split: 30, opacity: 70, fit: 'contain', swap: true }), 'valid compare prefs kept');
ok(JSON.stringify(H.normalizeComparePrefs({ reference: 'moon', mode: 'spin', split: 500, opacity: 0, fit: 'stretch', swap: 'yes' })) ===
   JSON.stringify({ reference: 'photo', mode: 'split', split: 98, opacity: 5, fit: 'cover', swap: false }), 'junk compare prefs fall back + clamp');
ok(H.normalizeComparePrefs(null).split === 50 && H.normalizeComparePrefs(null).opacity === 55, 'compare defaults');
ok(H.compareSplitFromPointer(150, 100, 200) === 25, 'pointer quarter across');
ok(H.compareSplitFromPointer(100, 100, 200) === 2, 'pointer at left edge clamps to 2');
ok(H.compareSplitFromPointer(400, 100, 200) === 98, 'pointer past right edge clamps to 98');
ok(H.compareSplitFromPointer(0, 0, 0) === 50, 'zero-width frame safe');

// clock formatting
ok(H.formatClock(0) === '00:00' && H.formatClock(59) === '00:59' && H.formatClock(60) === '01:00', 'clock basics');
ok(H.formatClock(59.2) === '01:00', 'partial seconds round up, never 00:60');
ok(H.formatClock(600) === '10:00' && H.formatClock(1800) === '30:00', 'clock long sessions');
ok(H.formatClock(-5) === '00:00' && H.formatClock(NaN) === '00:00', 'clock never negative');

console.log(`PicToDraw practice tests passed (${n} assertions)`);
