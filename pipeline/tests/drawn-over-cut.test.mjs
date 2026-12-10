// What is drawn above its cut (pipeline/drawn-over-cut.mjs; the lead's row of Dec 6, 2026, 5:18 AM MT): the
// sums of the table on made-up packs, windows and settings. No pack, no setting and no line of the game is read
// here, so a move of a pack or of a painter's line turns nothing of `npm run data` red: the script itself stops
// by name when it is run on a tree whose lines read otherwise. No value of the game is typed here: every number
// below is a made-up one of this test.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AT_CUT, CutError, viewOf, smoothStep, shareAtStep, zoomAtOne, drawnOverCut, secondsCloser, crowdAt, frameBytes,
  sheetShares, cutFactor, pinLine, kindOfPart, worstFrame, holdsLevel, slotsOf, regularShown, standsIn, metIn, moreOf,
} from '../drawn-over-cut.mjs';

const near = (a, b, why) => assert.ok(Math.abs(a - b) < 1e-9, `${why}: ${a} is not ${b}`);

test('drawn over cut: a window shows the area of the rule, its aspect held between the two bounds', () => {
  const rule = { areaL2: 100, minAspect: 0.5, maxAspect: 2 };
  const square = viewOf(300, 300, rule);
  near(square.widthL, 10, 'a square window is ten wide'); near(square.pxPerL, 30, 'thirty px to one L');
  const wide = viewOf(400, 100, rule);
  near(wide.heightL, Math.sqrt(50), 'over the widest aspect the height is that of the widest'); near(wide.widthL, wide.heightL * 4, 'and the width follows the window');
  const tall = viewOf(100, 400, rule);
  near(tall.widthL, Math.sqrt(50), 'under the narrowest the width is that of the narrowest'); near(tall.heightL, tall.widthL * 4, 'and the height follows');
  assert.throws(() => viewOf(0, 100, rule), CutError);
});

test('drawn over cut: the smooth step and its way back are one another\'s', () => {
  near(smoothStep(0), 0, 'nothing at the start'); near(smoothStep(1), 1, 'whole at the end'); near(smoothStep(0.5), 0.5, 'half at the half');
  for (const share of [0, 0.01, 0.2, 0.5, 0.77, 0.999, 1]) near(shareAtStep(smoothStep(share)), share, `back from ${share}`);
  assert.throws(() => shareAtStep(1.5), CutError);
});

test('drawn over cut: drawn px over cut px, and the zoom at which a picture is drawn at its cut', () => {
  // a window of 100 px to one L at 1.00, a part cut at 80 px to one L, drawn at its own size
  near(drawnOverCut({ windowPxPerL: 100, zoom: 1, partPxPerL: 80, scale: 1 }), 1.25, 'at 1.00');
  near(drawnOverCut({ windowPxPerL: 100, zoom: 0.5, partPxPerL: 80, scale: 1 }), 2.5, 'closer by half');
  near(drawnOverCut({ windowPxPerL: 100, zoom: 0.5, partPxPerL: 80, scale: 0.4 }), 1, 'laid at four tenths of its size');
  near(zoomAtOne({ windowPxPerL: 100, partPxPerL: 80, scale: 0.4 }), 0.5, 'the zoom at which it is 1.00');
  assert.throws(() => drawnOverCut({ windowPxPerL: 100, zoom: 0, partPxPerL: 80, scale: 1 }), CutError);
});

test('drawn over cut: the seconds a level\'s clock keeps the view closer than a zoom', () => {
  const zoom = { start: 0.5, holdS: 10, fullS: 110, ringS: 90, lengthS: 200 };
  assert.deepEqual(secondsCloser(0.5, zoom), { seconds: 0, how: 'never' });
  assert.deepEqual(secondsCloser(0.4, zoom), { seconds: 0, how: 'never' });
  // the half of the way from 0.5 to 1.00 is 0.75, reached at the half of the way from the hold to the full
  const half = secondsCloser(0.75, zoom);
  near(half.seconds, 60, 'the half'); assert.equal(half.how, 'clock');
  // a zoom the floor reaches only after the first ring: the ring ends the close view first
  const late = secondsCloser(0.999, zoom);
  near(late.seconds, 90, 'the ring'); assert.equal(late.how, 'ring');
  // over 1.00 the picture is above its cut at the whole view too: the level's whole length
  assert.deepEqual(secondsCloser(1.2, zoom), { seconds: 200, how: 'always' });
  // a hair over 1.00 is the rounding of the cut: it counts as drawn at its cut at the whole view
  assert.deepEqual(secondsCloser(1 + AT_CUT / 2, zoom), { seconds: 90, how: 'ring' });
  assert.equal(secondsCloser(1 + AT_CUT * 2, zoom).how, 'always');
  // and a hair over the start value is a part cut FOR the start: never closer than its cut
  assert.deepEqual(secondsCloser(zoom.start * (1 + AT_CUT / 2), zoom), { seconds: 0, how: 'never' });
  assert.notEqual(secondsCloser(zoom.start * (1 + AT_CUT * 2), zoom).how, 'never');
  // with no ring fight in the level the floor's own end stands
  near(secondsCloser(0.999999, { ...zoom, ringS: undefined }).seconds, 110 - 100 * (1 - shareAtStep((0.999999 - 0.5) / 0.5)), 'no ring');
  // the crowd's smoothed count that gives the same zoom
  near(crowdAt(0.75, { start: 0.5, lo: 10, hi: 30 }), 20, 'the crowd at the half');
  assert.equal(crowdAt(0.4, { start: 0.5, lo: 10, hi: 30 }), 10);
});

test('drawn over cut: the bytes of frames, a sheet\'s bytes shared by the frames on it, and the factor of a cut', () => {
  const pack = {
    sheets: [{ width: 100, height: 100 }, { width: 50, height: 40 }],
    frames: { 'a/one': { sheet: 0, w: 10, h: 20 }, 'a/two': { sheet: 1, w: 5, h: 4 }, 'b/one': { sheet: 0, w: 30, h: 20 }, 'c/whole': { sheet: 1 } },
  };
  assert.equal(frameBytes(pack, ['a/one', 'a/two']), (200 + 20) * 4);
  // a frame with no box of its own is its whole sheet
  assert.equal(frameBytes(pack, ['c/whole']), 50 * 40 * 4);
  const shares = sheetShares(pack, (name) => name.split('/')[0]);
  near(shares.get('a'), 40000 * (200 / 800) + 8000 * (20 / 2020), 'a\'s share'); near(shares.get('b'), 40000 * (600 / 800), 'b\'s share');
  near([...shares.values()].reduce((s, v) => s + v, 0), 40000 + 8000, 'the shares are the sheets, whole');
  near(cutFactor([1.2, 0.9, 1.5]), 2.25, 'the worst window, squared'); assert.equal(cutFactor([0.4, 0.9]), 1);
});

test('drawn over cut: a line that no longer reads so stops the script by name', () => {
  const text = 'one\n  two = three;\nfour';
  assert.equal(pinLine('some/file.ts', text, 'two = three;'), 2);
  assert.throws(() => pinLine('some/file.ts', text, 'two = five;'), (e) => e instanceof CutError && /some\/file\.ts/.test(e.message) && /two = five;/.test(e.message));
  assert.throws(() => pinLine('some/file.ts', 'x\nx', 'x'), (e) => e instanceof CutError && /2 lines/.test(e.message));
});

test('drawn over cut: a part goes to the first row whose pattern names it, and a part no row names is said', () => {
  const rows = [{ kind: 'first', pack: 'p', parts: /^a-/ }, { kind: 'second', pack: 'p', parts: /^a-b$/ }, { kind: 'other', pack: 'q', parts: /./ }];
  assert.equal(kindOfPart(rows, 'p', 'a-b').kind, 'first');
  assert.equal(kindOfPart(rows, 'q', 'a-b').kind, 'other');
  assert.equal(kindOfPart(rows, 'p', 'z'), null);
});

test('drawn over cut: the worst picture of a kind is the frame drawn furthest over its own pixels', () => {
  const frames = { 'a/one': { w: 100, h: 50, wL: 1, hL: 0.5 }, 'a/two': { w: 10, h: 10, wL: 0.12, hL: 0.1 }, 'a/tiny': { w: 2, h: 2, wL: 0.05, hL: 0.05 } };
  // 100 px to one L drawn: one is at 1.00 both ways, two is 1.2 wide; tiny is under the least side and is left out
  const worst = worstFrame(frames, ['a/one', 'a/two', 'a/tiny'], 100, 8);
  assert.equal(worst.name, 'a/two'); near(worst.over, 1.2, 'its width');
  assert.equal(worstFrame(frames, ['a/tiny'], 100, 8), null);
});

// The lead's column of Dec 6, 2026, 5:41 AM MT: can a kind stand in the window while the close view holds.
test('drawn over cut: the bodies of a level\'s elite slots, each at its slot\'s time', () => {
  assert.equal(holdsLevel('2', 2), true); assert.equal(holdsLevel('3 to 5', 4), true); assert.equal(holdsLevel('3 to 5', 6), false); assert.equal(holdsLevel('all', 1), false);
  const letters = { header: ['Level', 'Slot 1', 'Slot 2', 'Slot 3'], rows: [['1', 'N1', 'P', 'Q'], ['2 to 4', 'Q', 'N1', 'P']] };
  const bodies = { header: ['Land', 'N1, named', 'P, Runner', 'Q, Thrower'], rows: [['ZZ1', 'The Warden', 'Mud Rat', 'Bog Imp'], ['ZZ2', 'x', 'y', 'z']] };
  assert.deepEqual(slotsOf({ letters, bodies, land: 'ZZ1', level: 3, timesS: [40, 70, 200] }), [
    { slot: 1, letter: 'Q', name: 'Bog Imp', atS: 40 },
    { slot: 2, letter: 'N1', name: 'The Warden', atS: 70 },
    { slot: 3, letter: 'P', name: 'Mud Rat', atS: 200 },
  ]);
  assert.throws(() => slotsOf({ letters, bodies, land: 'ZZ9', level: 3, timesS: [40, 70, 200] }), CutError);
  assert.throws(() => slotsOf({ letters, bodies, land: 'ZZ1', level: 3, timesS: [40, 70] }), CutError);
});

test('drawn over cut: which picture of a regular a level shows', () => {
  // a body first met on level 3; the tougher tier from level 5
  assert.equal(regularShown({ met: 3, level: 2, further: false, hasFurther: true, furtherFrom: 5 }), false, 'not yet met');
  assert.equal(regularShown({ met: 3, level: 4, further: false, hasFurther: true, furtherFrom: 5 }), true, 'its first picture before the tier');
  assert.equal(regularShown({ met: 3, level: 5, further: false, hasFurther: true, furtherFrom: 5 }), false, 'the further picture takes its place');
  assert.equal(regularShown({ met: 3, level: 5, further: true, hasFurther: true, furtherFrom: 5 }), true);
  assert.equal(regularShown({ met: 3, level: 4, further: true, hasFurther: true, furtherFrom: 5 }), false);
  assert.equal(regularShown({ met: 3, level: 7, further: false, hasFurther: false, furtherFrom: 5 }), true, 'a body with no further picture keeps its first');
});

test('drawn over cut: a thing stands in the close view when it comes before the view is at its cut, and outside a fight\'s clear time', () => {
  // the view is closer than the thing's cut for 100 s; the level's first ring fight is at 150 s, clear of elites 30 s before
  assert.equal(standsIn({ firstS: 0, closeS: 100, ringS: 150, clearS: 30 }), true);
  assert.equal(standsIn({ firstS: 99, closeS: 100, ringS: 150, clearS: 30 }), true);
  assert.equal(standsIn({ firstS: 100, closeS: 100, ringS: 150, clearS: 30 }), false, 'it comes as the view reaches its cut');
  assert.equal(standsIn({ firstS: null, closeS: 100, ringS: 150, clearS: 30 }), false, 'it never comes outside a ring');
  assert.equal(standsIn({ firstS: 0, closeS: 0, ringS: 150, clearS: 30 }), false, 'the view is never closer than its cut');
  // a slot that falls due inside the clear time waits for the fight to end: the ring has ended the close view by then
  assert.equal(standsIn({ firstS: 125, closeS: 150, ringS: 150, clearS: 30 }), false);
  assert.equal(standsIn({ firstS: 120, closeS: 150, ringS: 150, clearS: 30 }), true, 'on the edge of the clear time it still comes');
  assert.equal(standsIn({ firstS: 125, closeS: 150, ringS: undefined, clearS: 30 }), true, 'a level with no fight has no clear time');
});

test('drawn over cut: the bodies a level meets before a second: by its rows, its events and its gold runner, each at its first second', () => {
  const plan = {
    rows: [{ startS: 0, bodies: ['a'] }, { startS: 60, bodies: ['a', 'b'] }, { startS: 300, bodies: ['c'] }, { startS: 240, bodies: ['d'] }],
    events: [{ kind: 'stampede', firstS: 120, bodies: ['a', 'e'] }, { kind: 'ring', firstS: 300, bodies: ['f'] }],
    gold: { body: 'g', timesS: [135, 480] },
  };
  assert.deepEqual(metIn(plan, 300), [
    { body: 'a', atS: 0, by: 'wave' }, { body: 'b', atS: 60, by: 'wave' }, { body: 'e', atS: 120, by: 'stampede' },
    { body: 'g', atS: 135, by: 'gold' }, { body: 'd', atS: 240, by: 'wave' },
  ]);
  // a second is before the bound or it is not: the bound itself is outside
  assert.deepEqual(metIn({ rows: [{ startS: 60, bodies: ['b'] }], events: [], gold: { body: 'g', timesS: [60] } }, 60), []);
  assert.deepEqual(metIn({ rows: [], events: [], gold: null }, 300), []);
  assert.throws(() => metIn(plan, 0), /above 0/);
});

test('drawn over cut: the bytes more when only the named parts are cut, level by level', () => {
  // two parts in a level, one named: its bytes grow by its factor, the other's stay
  const parts = [{ part: 'x', bytes: 1000, factor: 1.75 }, { part: 'y', bytes: 4000, factor: 1.75 }];
  assert.equal(moreOf(parts, new Set(['x'])), 750);
  assert.equal(moreOf(parts, new Set(['x', 'y'])), 3750);
  assert.equal(moreOf(parts, new Set()), 0);
  assert.equal(moreOf([{ part: 'x', bytes: 1000, factor: 1 }], new Set(['x'])), 0);
});
