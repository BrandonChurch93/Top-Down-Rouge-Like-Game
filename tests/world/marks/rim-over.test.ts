// The order of the cure's line on a dev page (src/world/marks/dev/rim-over.ts). The lead's ruling of Dec 4,
// 2026, 4:34 PM MT: "the mark's own pale edge ..., drawn once more above the bodies, their status marks and
// their ice, under the health marks, the take rings and the knight"; and owed with it: "a test of the order
// in rim-over.ts (the line above every body, under a health mark)".
// The scene lays its list in order through one sink and asks the register for each thing's painter as it
// comes; what is laid later lies above. This test lays such a list by hand through the register and reads
// the order of the parts. No picture is read. The colours of the stand-in painters are the test's own.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { RIDER_FORM } from '../../../src/scenes/level/kinds';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { hazard } from '../../../src/world/marks/paint';
import { rim } from '../../../src/world/marks/dev/rim';
import { rimOver, rimsLaid } from '../../../src/world/marks/dev/rim-over';
import { item, recorder } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, and one colour for each stand-in painter.
const POINT_L = 1 / 80;
const BODY = 0x0000b0;
const BAR = 0x00b000;
const KNIGHT = 0xb0b000;
const RING = 0xb000b0;
const STATUS = 0x00b0b0;

const dot = (colour: number): WorldPainter => (it, sink) => sink.add('disc', it.x, it.y, 1, 1, 0, colour, 1);
const knightOrRing: WorldPainter = (it, sink) => dot(it.form === RIDER_FORM.safetyRing ? RING : KNIGHT)(it, sink);

const LANE = item('hazard', { id: 7, look: 'capsule.Hit', form: 'live', x: 0, y: 0, x2: 1.5, y2: 0.4, size: 0.26, t: 1, mark: 'lane' });
const RINGMARK = item('hazard', { id: 8, look: 'ring.Hit', form: 'tell', x: 3, y: 1, size: 3, size2: 2, t: 0.5 });
const body = (id: number): WorldItem => item('enemy', { id, x: id, y: 0, size: 0.5 });
const status = (id: number, look: string): WorldItem => item('status', { id, x: id, y: 0, size: 0.5, look });
const bar = (id: number): WorldItem => item('health', { id, x: id, y: -1, size: 0.5 });
const SAFETY = item('rider', { id: 1, form: RIDER_FORM.safetyRing });
const RIDER = item('rider', { id: 1, form: RIDER_FORM.own });

/** Lay a list as the scene does: each thing by the painter the register names for it at that moment. */
function lay(list: readonly WorldItem[], sink: WorldSink): void {
  for (const it of list) lookFor(it.kind, it.look, it.form)!(it, sink);
}

/** The parts the pale line of these marks is, in the marks' order. */
function lineOf(marks: readonly WorldItem[]): unknown[] {
  const got = recorder(POINT_L);
  for (const m of marks) rim(m, got.sink, 'pale');
  return got.parts;
}

/** The parts a mark's own painter lays. */
function asBuilt(marks: readonly WorldItem[]): unknown[] {
  const got = recorder(POINT_L);
  for (const m of marks) hazard(m, got.sink);
  return got.parts;
}

beforeAll(() => {
  register('hazard', ANY, ANY, hazard);
  register('enemy', ANY, ANY, dot(BODY));
  register('health', ANY, ANY, dot(BAR));
  register('status', ANY, ANY, dot(STATUS));
  register('rider', ANY, ANY, knightOrRing);
});

afterAll(() => {
  rimOver(null);
  for (const kind of ['hazard', 'enemy', 'health', 'status', 'rider'] as const) unregister(kind, ANY, ANY);
});

describe('the cure\'s line on a dev page lies above every body and under a health mark', () => {
  it('with health marks: the marks as built, the safety ring, every body, THEN the line, then the bars and the knight', () => {
    rimOver('pale');
    const before = rimsLaid();
    const got = recorder(POINT_L, 1);
    lay([LANE, RINGMARK, SAFETY, body(2), body(3), body(4), bar(2), bar(3), RIDER], got.sink);
    const built = asBuilt([LANE, RINGMARK]);
    const line = lineOf([LANE, RINGMARK]);
    expect(line.length).toBeGreaterThan(0);
    const colours = got.parts.map((p) => p.colour);
    // What stands before the line and after it, part for part.
    expect(got.parts.slice(0, built.length)).toEqual(built);
    expect(colours.slice(built.length, built.length + 4)).toEqual([RING, BODY, BODY, BODY]);
    expect(got.parts.slice(built.length + 4, built.length + 4 + line.length)).toEqual(line);
    expect(colours.slice(built.length + 4 + line.length)).toEqual([BAR, BAR, KNIGHT]);
    // Once a mark and no more: not again before the second bar, nor before the knight.
    expect(got.parts).toHaveLength(built.length + 4 + line.length + 3);
    expect(rimsLaid() - before).toBe(2);
  });

  it('above every body\'s status marks and its ice (addendum 029 rule 5): each body with its own things, THEN the line, then the bars', () => {
    rimOver('pale');
    const got = recorder(POINT_L, 6);
    // As the scene lists them: a body, then its status marks (the ice of a held body is one of them).
    lay([LANE, SAFETY, body(2), status(2, 'ice'), body(3), status(3, 'stun'), status(3, 'ice'), body(4), bar(2), bar(3), bar(4), RIDER], got.sink);
    const built = asBuilt([LANE]);
    const line = lineOf([LANE]);
    const colours = got.parts.map((p) => p.colour);
    expect(got.parts.slice(0, built.length)).toEqual(built);
    expect(colours.slice(built.length, built.length + 7)).toEqual([RING, BODY, STATUS, BODY, STATUS, STATUS, BODY]);
    expect(got.parts.slice(built.length + 7, built.length + 7 + line.length)).toEqual(line);
    expect(colours.slice(built.length + 7 + line.length)).toEqual([BAR, BAR, BAR, KNIGHT]);
  });

  it('the page\'s pale line is the game\'s own painter: the mark\'s item a second time with `line`, part for part', () => {
    rimOver('pale');
    const got = recorder(POINT_L, 7);
    lay([LANE, RINGMARK, body(2), bar(2), RIDER], got.sink);
    const built = asBuilt([LANE, RINGMARK]);
    const games = recorder(POINT_L);
    for (const m of [LANE, RINGMARK]) hazard({ ...m, line: true } as WorldItem, games.sink);
    expect(games.parts.length).toBeGreaterThan(0);
    expect(got.parts.slice(built.length + 1, built.length + 1 + games.parts.length)).toEqual(games.parts);
    expect(got.parts).toHaveLength(built.length + 1 + games.parts.length + 2);
  });

  it('a scene that lists the second item itself (R123): the page lays no line of its own beside it', () => {
    rimOver('pale');
    const got = recorder(POINT_L, 8);
    const again = { ...LANE, line: true } as WorldItem;
    // The scene's own order: the mark, the bodies, the mark's second item, the bars, the knight.
    lay([LANE, body(2), body(3), again, bar(2), RIDER], got.sink);
    const built = asBuilt([LANE]);
    const line = lineOf([LANE]);
    // The scene's own item is painted as the line, and the page drops the first listing it had kept: once, not twice.
    expect(got.parts.slice(built.length + 2, built.length + 2 + line.length)).toEqual(line);
    expect(got.parts).toHaveLength(built.length + 2 + line.length + 2);
    rimOver(null);
    const bare = recorder(POINT_L, 9);
    lay([LANE, body(2), body(3), again, bar(2), RIDER], bare.sink);
    expect(bare.parts.slice(built.length + 2, built.length + 2 + line.length)).toEqual(line);
    expect(bare.parts).toHaveLength(built.length + 2 + line.length + 2);
  });

  it('with no health mark in the picture: the line is laid right before the knight, above every body', () => {
    rimOver('pale');
    const got = recorder(POINT_L, 2);
    lay([LANE, SAFETY, body(2), body(3), RIDER], got.sink);
    const built = asBuilt([LANE]);
    const line = lineOf([LANE]);
    expect(got.parts.slice(0, built.length)).toEqual(built);
    expect(got.parts.map((p) => p.colour).slice(built.length, built.length + 3)).toEqual([RING, BODY, BODY]);
    expect(got.parts.slice(built.length + 3, built.length + 3 + line.length)).toEqual(line);
    expect(got.parts.map((p) => p.colour).slice(built.length + 3 + line.length)).toEqual([KNIGHT]);
  });

  it('a picture that ended before its line was laid leaves nothing to the next one', () => {
    rimOver('pale');
    // A picture of a mark and bodies alone: no bar and no knight, so no line.
    const first = recorder(POINT_L, 3);
    lay([RINGMARK, body(2)], first.sink);
    expect(first.parts).toHaveLength(asBuilt([RINGMARK]).length + 1);
    // The next picture has its own mark alone: the line of the first one's mark is not laid into it.
    const next = recorder(POINT_L, 4);
    lay([LANE, body(2), bar(2), RIDER], next.sink);
    expect(next.parts).toHaveLength(asBuilt([LANE]).length + 1 + lineOf([LANE]).length + 2);
  });

  it('asked no line, the picture is the game\'s as built', () => {
    rimOver(null);
    const before = rimsLaid();
    const got = recorder(POINT_L, 5);
    lay([LANE, RINGMARK, SAFETY, body(2), bar(2), RIDER], got.sink);
    const built = asBuilt([LANE, RINGMARK]);
    expect(got.parts.slice(0, built.length)).toEqual(built);
    expect(got.parts.map((p) => p.colour).slice(built.length)).toEqual([RING, BODY, BAR, KNIGHT]);
    expect(rimsLaid()).toBe(before);
  });
});
