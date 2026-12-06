// What is drawn above its cut (pipeline/drawn-over-cut.mjs; the lead's row of Dec 6, 2026, 5:18 AM MT): the
// sums of the table on made-up packs, windows and settings. No pack, no setting and no line of the game is read
// here, so a move of a pack or of a painter's line turns nothing of `npm run data` red: the script itself stops
// by name when it is run on a tree whose lines read otherwise. No value of the game is typed here: every number
// below is a made-up one of this test.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AT_CUT, CutError, viewOf, smoothStep, shareAtStep, zoomAtOne, drawnOverCut, secondsCloser, crowdAt, frameBytes,
  sheetShares, cutFactor, pinLine, kindOfPart, worstFrame,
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
