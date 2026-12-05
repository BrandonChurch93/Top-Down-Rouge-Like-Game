// The cure's line and the mark's own maker, on a dev page (src/world/marks/dev/rim.ts, rim-over.ts). The
// lead's ruling of Dec 4, 2026, 4:34 PM MT: "THE PALE LINE ALONE ... NEVER ACROSS THE MARK'S OWN MAKER";
// "no line at all is laid on a mark's tick where the mark lies whole inside its maker's box (your first
// tick of the strike), so the hoop never shows"; and of 4:45 PM MT: "You paint that item as the pale edge
// alone and lay nothing where the mark lies whole inside its maker's box."
// The maker's box is the box about the pictures the maker's own painter laid in this picture. The game has
// no word for it yet (R123; my question of 4:54 PM MT): the dev page hands it from its own recording.
// No picture is read: the line's parts are asked place by place (raster.ts). The lengths and the colours
// of the stand-in painters are the test's own.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { RIDER_FORM } from '../../../src/scenes/level/kinds';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { STRIP, paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, hazard, widths } from '../../../src/world/marks/paint';
import { rim, type Box } from '../../../src/world/marks/dev/rim';
import { BOX_COLOUR, rimOver, rimsLaid } from '../../../src/world/marks/dev/rim-over';
import { grid, item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L; how far inside or outside a box's side a place is asked (L);
// the lattice's step and how far a place lies from the line's sides to be judged, in shares of the line's
// width; and how far about a mark the lattice reaches (L).
const POINT_L = 1 / 80;
const BESIDE = 1e-6;
const STEP_SHARE = 1 / 5;
const DEEP_SHARE = 0.3;
const REACH = 0.5;

const N = paintNumbers();
const W = widths(N, POINT_L, true);
/** How far the round rim of a cut piece may lie off its circle: the rule of the holed mark (paint.ts). */
const TOL = W.pale * STRIP.rimOff;

const CIRCLE = item('hazard', { id: 5, look: 'circle.Hit', form: 'live', x: 0, y: 0, size: 1.2, t: 1 });
const ROUND_LANE = item('hazard', { id: 6, look: 'capsule.Hit', form: 'live', x: -1, y: 0.2, x2: 1.4, y2: -0.3, size: 0.3, t: 1, mark: 'boltLine' });
const SQUARE_LANE = item('hazard', { id: 7, look: 'capsule.Hit', form: 'live', x: 0, y: 0, x2: 1.5, y2: 0.4, size: 0.26, t: 1, mark: 'lane' });

function lineOf(mark: WorldItem, box: Box | null): Part[] {
  const got = recorder(POINT_L);
  rim(mark, got.sink, 'pale', box);
  return got.parts;
}

const inBox = (b: Box, x: number, y: number, by: number): boolean => x > b.x0 + by && x < b.x1 - by && y > b.y0 + by && y < b.y1 - by;

/** Hold a cut line against the whole one, place by place: nothing in the box, the same line outside it. */
function held(mark: WorldItem, box: Box): { inside: number; deep: number; clear: number } {
  const whole = reader(lineOf(mark, null));
  const cut = reader(lineOf(mark, box));
  const d = W.pale * DEEP_SHARE;
  const about: readonly (readonly [number, number])[] = [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [d, -d], [-d, d], [-d, -d]];
  let inside = 0;
  let deep = 0;
  let clear = 0;
  for (const [x, y] of grid(cardOf(mark), REACH, W.pale * STEP_SHARE)) {
    if (inBox(box, x, y, BESIDE)) {
      inside++;
      expect(cut(x, y), `a place inside the box, (${x}, ${y})`).toBe(0);
      continue;
    }
    if (inBox(box, x, y, -(TOL + d))) continue;
    const here = whole(x, y) > 0;
    const near = about.map(([dx, dy]) => whole(x + dx, y + dy) > 0);
    if (here && near.every(Boolean)) {
      deep++;
      expect(cut(x, y), `a place of the line outside the box, (${x}, ${y})`).toBeGreaterThan(0);
    } else if (!here && !near.some(Boolean)) {
      clear++;
      expect(cut(x, y), `a place off the line outside the box, (${x}, ${y})`).toBe(0);
    }
  }
  return { inside, deep, clear };
}

describe('the cure\'s pale line is cut by its maker\'s box', () => {
  it('the test\'s lattice can see the line: the step is finer than the line and the line wider than the rim\'s slack', () => {
    expect(W.pale).toBeGreaterThan(0);
    expect(TOL).toBeLessThan(W.pale * DEEP_SHARE);
  });

  it('a box clear of the mark cuts nothing: the line is laid part for part as with no box', () => {
    for (const mark of [CIRCLE, ROUND_LANE, SQUARE_LANE]) {
      const whole = lineOf(mark, null);
      expect(whole.length).toBeGreaterThan(0);
      expect(lineOf(mark, { x0: 5, y0: 5, x1: 6, y1: 7 })).toEqual(whole);
      // A box that is no box (no width, no height, a number that is none) cuts nothing either.
      expect(lineOf(mark, { x0: 0, y0: -3, x1: 0, y1: 3 })).toEqual(whole);
      expect(lineOf(mark, { x0: -3, y0: 1, x1: 3, y1: 0 })).toEqual(whole);
      expect(lineOf(mark, { x0: Number.NaN, y0: -3, x1: 3, y1: 3 })).toEqual(whole);
    }
  });

  it('a mark that lies whole inside the box gets no line at all: the hoop never shows', () => {
    for (const mark of [CIRCLE, ROUND_LANE, SQUARE_LANE]) expect(lineOf(mark, { x0: -4, y0: -4, x1: 4, y1: 4 })).toEqual([]);
  });

  it('a box across a circle\'s line: nothing of the line inside it, the same line outside it', () => {
    const got = held(CIRCLE, { x0: 0.6, y0: -0.5, x1: 1.9, y1: 0.7 });
    expect(got.inside).toBeGreaterThan(0);
    expect(got.deep).toBeGreaterThan(0);
    expect(got.clear).toBeGreaterThan(0);
  });

  it('a box over the far end of a round lane and one over the middle of a square lane', () => {
    for (const [mark, box] of [[ROUND_LANE, { x0: 0.9, y0: -1, x1: 2.2, y1: 0.4 }], [SQUARE_LANE, { x0: 0.5, y0: -0.6, x1: 1.0, y1: 0.9 }]] as const) {
      const got = held(mark, box);
      expect(got.inside).toBeGreaterThan(0);
      expect(got.deep).toBeGreaterThan(0);
      expect(got.clear).toBeGreaterThan(0);
    }
  });

  it('it never throws, and lays nothing where the mark has no shape', () => {
    const got = recorder(POINT_L);
    expect(() => rim(item('hazard', { id: 9, look: 'no such look', form: 'live', size: Number.NaN }), got.sink, 'pale', { x0: 0, y0: 0, x1: 1, y1: 1 })).not.toThrow();
  });
});

// The page's part: which body made a mark (the rules' Hazard.ownerId, read by the page from its state), and
// the box about that body's pictures as its own painter lays them in the same picture.
const BODY = 0x0000b0;
const BAR = 0x00b000;
const KNIGHT = 0xb0b000;
const TALL = { w: 1, h: 1.6, ax: 0.5, ay: 0.9 };
/** The radius of a mark small enough to lie, grown, inside the stand-in body's picture. */
const SMALL = 0.02;
const HOUND = 'enemy_test_hound';
const BOAR = 'enemy_test_boar';

/** A recorder that keeps the shapes and notes the pictures: a body lays a picture, a mark lays none. */
function both(now: number): { sink: WorldSink; parts: Part[]; pictures: { frame: string; x: number; y: number }[] } {
  const got = recorder(POINT_L, now);
  const pictures: { frame: string; x: number; y: number }[] = [];
  (got.sink as { picture: WorldSink['picture'] }).picture = (frame, x, y) => { pictures.push({ frame, x, y }); };
  return { ...got, pictures };
}

/** A stand-in body: a round shadow, then one picture that stands on its place. */
const sinksSeen: { id: number; sink: WorldSink }[] = [];
const bodyPainter: WorldPainter = Object.assign(((it: WorldItem, sink: WorldSink) => {
  sinksSeen.push({ id: it.id, sink });
  sink.add('disc', it.x, it.y, 3, 3, 0, BODY, 1);
  sink.picture(`body ${it.id}`, it.x, it.y, it.facing * TALL.w, TALL.h, 0, 0xffffff, 1, TALL.ax, TALL.ay);
}) as WorldPainter, { dimInMark: true as const });
const dot = (colour: number): WorldPainter => (it, sink) => sink.add('disc', it.x, it.y, 1, 1, 0, colour, 1);

/** The box of the stand-in body's picture, by the seam's own words (the anchor's shares of the size). */
const boxOf = (b: WorldItem): Box => ({ x0: b.x - TALL.w * TALL.ax, x1: b.x + TALL.w * (1 - TALL.ax), y0: b.y - TALL.h * TALL.ay, y1: b.y + TALL.h * (1 - TALL.ay) });

const body = (id: number, x: number, y: number, look = HOUND, facing: 1 | -1 = 1): WorldItem => item('enemy', { id, x, y, size: 0.5, look, form: 'regular', facing });
const bar = (id: number): WorldItem => item('health', { id, x: id, y: -1, size: 0.5 });
const RIDER = item('rider', { id: 1, form: RIDER_FORM.own });

function lay(list: readonly WorldItem[], sink: WorldSink): void {
  for (const it of list) lookFor(it.kind, it.look, it.form)!(it, sink);
}

function asBuilt(marks: readonly WorldItem[]): Part[] {
  const got = recorder(POINT_L);
  for (const m of marks) hazard(m, got.sink);
  return got.parts;
}

describe('the dev page\'s line stops at the box of its maker\'s pictures', () => {
  beforeAll(() => {
    register('hazard', ANY, ANY, hazard);
    register('enemy', HOUND, 'regular', bodyPainter);
    register('enemy', BOAR, ANY, bodyPainter);
    register('health', ANY, ANY, dot(BAR));
    register('rider', ANY, ANY, dot(KNIGHT));
  });

  afterAll(() => {
    rimOver(null);
    for (const kind of ['hazard', 'health', 'rider'] as const) unregister(kind, ANY, ANY);
    unregister('enemy', HOUND, 'regular');
    unregister('enemy', BOAR, ANY);
    unregister('enemy', BOAR, 'regular');
  });

  it('the maker\'s box cuts the line; a body that is not the maker cuts nothing, though it stands on the line', () => {
    // Body 3 made the circle and stands on its rim to the right; body 2 stands on its rim to the left.
    const maker = body(3, 1.2, 0.3, HOUND, -1);
    const other = body(2, -1.2, 0.3);
    rimOver('pale', (mark) => (mark.id === CIRCLE.id ? { id: 3, look: HOUND, form: 'regular' } : null));
    const before = rimsLaid();
    const got = both(1);
    sinksSeen.length = 0;
    lay([CIRCLE, other, maker, bar(3), RIDER], got.sink);
    const built = asBuilt([CIRCLE]);
    const line = lineOf(CIRCLE, boxOf(maker));
    expect(line).not.toEqual(lineOf(CIRCLE, null));
    expect(line).not.toEqual(lineOf(CIRCLE, boxOf(other)));
    expect(got.parts.slice(0, built.length)).toEqual(built);
    expect(got.parts.slice(built.length, built.length + 2).map((p) => p.colour)).toEqual([BODY, BODY]);
    expect(got.parts.slice(built.length + 2, built.length + 2 + line.length)).toEqual(line);
    expect(got.parts.slice(built.length + 2 + line.length).map((p) => p.colour)).toEqual([BAR, KNIGHT]);
    expect(rimsLaid() - before).toBe(1);
    // Both bodies' pictures reached the scene's sink, each once, in the scene's order.
    expect(got.pictures).toEqual([{ frame: 'body 2', x: other.x, y: other.y }, { frame: 'body 3', x: maker.x, y: maker.y }]);
    // A body that made no mark of this picture is painted with the scene's own sink.
    expect(sinksSeen.find((s) => s.id === 2)!.sink).toBe(got.sink);
  });

  it('the painter put about the maker\'s keeps that painter\'s own word of the seam (dimInMark)', () => {
    expect(lookFor('enemy', HOUND, 'regular')).not.toBe(bodyPainter);
    expect(lookFor('enemy', HOUND, 'regular')!.dimInMark).toBe(true);
  });

  it('a maker painted by a less exact line of the register (its look, any form) is found too', () => {
    const maker = body(4, 1.2, 0.3, BOAR);
    rimOver('pale', () => ({ id: 4, look: BOAR, form: 'regular' }));
    const got = both(2);
    lay([CIRCLE, maker, RIDER], got.sink);
    const built = asBuilt([CIRCLE]);
    const line = lineOf(CIRCLE, boxOf(maker));
    expect(line).not.toEqual(lineOf(CIRCLE, null));
    expect(got.parts.slice(built.length + 1, built.length + 1 + line.length)).toEqual(line);
    expect(got.parts).toHaveLength(built.length + 1 + line.length + 1);
  });

  it('a mark that lies whole inside its maker\'s box gets no line, and no rim is counted', () => {
    // A small circle under the maker's picture, as on the first tick of a strike: grown by the paint's
    // outset it still lies inside the picture's box on every side.
    const small = item('hazard', { id: 11, look: 'circle.Hit', form: 'live', x: 0, y: -TALL.h / 2, size: SMALL, t: 1 });
    const maker = body(5, 0, 0);
    expect(SMALL + N.outsetL).toBeLessThan(TALL.w / 2);
    expect(SMALL + N.outsetL).toBeLessThan(TALL.h / 2 - TALL.h * (1 - TALL.ay));
    rimOver('pale', () => ({ id: 5, look: HOUND, form: 'regular' }));
    const before = rimsLaid();
    const got = both(3);
    lay([small, maker, RIDER], got.sink);
    expect(lineOf(small, null).length).toBeGreaterThan(0);
    expect(got.parts).toHaveLength(asBuilt([small]).length + 1 + 1);
    expect(rimsLaid()).toBe(before);
  });

  it('a maker that is not painted in this picture leaves the line whole; so does a mark nobody made', () => {
    rimOver('pale', (mark) => (mark.id === CIRCLE.id ? { id: 77, look: HOUND, form: 'regular' } : null));
    const got = both(4);
    const stands = body(2, 1.2, 0.3);
    lay([CIRCLE, ROUND_LANE, stands, RIDER], got.sink);
    const built = asBuilt([CIRCLE, ROUND_LANE]);
    const line = [...lineOf(CIRCLE, null), ...lineOf(ROUND_LANE, null)];
    expect(lineOf(CIRCLE, boxOf(stands))).not.toEqual(lineOf(CIRCLE, null));
    expect(got.parts.slice(built.length + 1, built.length + 1 + line.length)).toEqual(line);
    expect(got.parts).toHaveLength(built.length + 1 + line.length + 1);
  });

  it('asked to show the box, the page lays the maker\'s box flat in the line\'s place and no line: a still can be read for it', () => {
    const maker = body(3, 1.2, 0.3, HOUND, -1);
    const other = body(2, -1.2, 0.3);
    rimOver('pale', (mark) => (mark.id === CIRCLE.id ? { id: 3, look: HOUND, form: 'regular' } : null), 'box');
    const got = both(7);
    lay([CIRCLE, other, maker, bar(3), RIDER], got.sink);
    const built = asBuilt([CIRCLE]);
    const box = boxOf(maker);
    expect(got.parts.slice(built.length + 2)).toEqual([
      { shape: 'box', x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2, sx: box.x1 - box.x0, sy: box.y1 - box.y0, rot: 0, colour: BOX_COLOUR, alpha: 1, p0: 0, p1: 0 },
      expect.objectContaining({ colour: BAR }),
      expect.objectContaining({ colour: KNIGHT }),
    ]);
    expect(got.pictures.map((p) => p.frame)).toEqual(['body 2', 'body 3']);
  });

  it('asked to show the picture bare of the maker, the maker\'s pictures are not laid (its coded shadow is), nor any line', () => {
    const maker = body(3, 1.2, 0.3, HOUND, -1);
    const other = body(2, -1.2, 0.3);
    rimOver('pale', (mark) => (mark.id === CIRCLE.id ? { id: 3, look: HOUND, form: 'regular' } : null), 'bare');
    const got = both(8);
    lay([CIRCLE, other, maker, bar(3), RIDER], got.sink);
    const built = asBuilt([CIRCLE]);
    expect(got.parts.slice(built.length).map((p) => p.colour)).toEqual([BODY, BODY, BAR, KNIGHT]);
    expect(got.pictures.map((p) => p.frame)).toEqual(['body 2']);
    // And the line is back when the page asks for it again.
    rimOver('pale', (mark) => (mark.id === CIRCLE.id ? { id: 3, look: HOUND, form: 'regular' } : null));
    const again = both(9);
    lay([CIRCLE, other, maker, bar(3), RIDER], again.sink);
    expect(again.parts).toHaveLength(built.length + 2 + lineOf(CIRCLE, boxOf(maker)).length + 2);
    expect(again.pictures.map((p) => p.frame)).toEqual(['body 2', 'body 3']);
  });

  it('the box of one picture is not kept for the next: a maker that moved cuts where it stands now', () => {
    rimOver('pale', () => ({ id: 3, look: HOUND, form: 'regular' }));
    const first = both(5);
    lay([CIRCLE, body(3, 1.2, 0.3), RIDER], first.sink);
    const moved = body(3, 0, -1.2);
    const next = both(6);
    lay([CIRCLE, moved, RIDER], next.sink);
    const built = asBuilt([CIRCLE]);
    const line = lineOf(CIRCLE, boxOf(moved));
    expect(line).not.toEqual(lineOf(CIRCLE, null));
    expect(line).not.toEqual(lineOf(CIRCLE, boxOf(body(3, 1.2, 0.3))));
    expect(next.parts.slice(built.length + 1, built.length + 1 + line.length)).toEqual(line);
    expect(next.parts).toHaveLength(built.length + 1 + line.length + 1);
  });
});
