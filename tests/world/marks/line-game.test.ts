// The dev page's views of the GAME'S OWN pale line (src/world/marks/dev/line-game.ts), for the measure owed
// once the scene lists a danger mark's second item (R123; kit/addenda/029-the-pale-line-of-a-danger-mark.md,
// rule 10: the strip tick by tick). With the scene's listing the line is in the picture as built, so the
// strip's five stills are asked the other way about: the picture with NO line (`off`), the line as if nobody
// made the mark (`whole`), the maker's box as the view says it (`box`), the picture bare of the maker
// (`bare`). This lays such a list by hand through the register, as the scene does, and reads the parts.
// The colours, the places and the sizes here are the test's own and reach no picture of the game.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { hazard } from '../../../src/world/marks/paint';
import { BOX_COLOUR } from '../../../src/world/marks/dev/rim-over';
import { lineGame } from '../../../src/world/marks/dev/line-game';
import { item, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const POINT_L = 1 / 80;
const BODY = 0x0000b0;
const MAKER = 5;
const OTHER = 6;
const BOX: LaidBox = { x0: 0.4, y0: -0.6, x1: 1.3, y1: 0.5 };

const LANE = item('hazard', { id: 7, look: 'capsule.Hit', form: 'tell', x: 0, y: 0, x2: 1.5, y2: 0.4, size: 0.26, t: 0.5, mark: 'lane', maker: MAKER } as Partial<WorldItem>);
const LANE_LINE = { ...LANE, line: true } as WorldItem;
const FREE = item('hazard', { id: 8, look: 'ring.Hit', form: 'tell', x: 3, y: 1, size: 3, size2: 2, t: 0.5 });
const FREE_LINE = { ...FREE, line: true } as WorldItem;
const body = (id: number): WorldItem => item('enemy', { id, x: id, y: 0, size: 0.5, look: 'hound', form: 'regular' });

/** A sink that records the shapes and the pictures laid, and answers `laidBox` for the maker alone. */
function sinkOf(box: LaidBox | null = BOX): { sink: WorldSink; parts: Part[]; pictures: number[] } {
  const parts: Part[] = [];
  const pictures: number[] = [];
  const add: WorldSink['add'] = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
  const sink = {
    add,
    picture(_frame: unknown, x: number) { pictures.push(x); },
    laidBox: (id: number) => (id === MAKER ? box : null),
    now: 1, pointL: POINT_L,
  } as unknown as WorldSink;
  return { sink, parts, pictures };
}

/** A body's stand-in painter: one coded shape and one picture, at the body's place. */
const bodyPainter: WorldPainter = (it, sink) => {
  sink.add('disc', it.x, it.y, 1, 1, 0, BODY, 1);
  (sink.picture as unknown as (frame: unknown, x: number) => void)('frame', it.x);
};

/** Lay a list as the scene does: each thing by the painter the register names for it at that moment. */
function lay(list: readonly WorldItem[], sink: WorldSink): void {
  for (const it of list) lookFor(it.kind, it.look, it.form)!(it, sink);
}

/** The parts the game's own painter lays for these items on a sink of the same answers. */
function built(list: readonly WorldItem[], box: LaidBox | null = BOX): Part[] {
  const got = sinkOf(box);
  for (const it of list) hazard(it, got.sink);
  return got.parts;
}

const LIST = [LANE, FREE, body(MAKER), body(OTHER), LANE_LINE, FREE_LINE];
const makerOf = (mark: WorldItem): { id: number; look: string; form: string } | null => (mark.id === LANE.id ? { id: MAKER, look: 'hound', form: 'regular' } : null);

beforeAll(() => {
  register('hazard', ANY, ANY, hazard);
  register('enemy', ANY, ANY, bodyPainter);
});

afterAll(() => {
  lineGame(null);
  for (const kind of ['hazard', 'enemy'] as const) unregister(kind, ANY, ANY);
});

describe('the dev page\'s views of the game\'s own line (R123, the strip owed by addendum 029 rule 10)', () => {
  it('the test stands on something: the game\'s painter lays a line for each second item, and cuts the maker\'s', () => {
    expect(built([LANE_LINE]).length).toBeGreaterThan(0);
    expect(built([FREE_LINE]).length).toBeGreaterThan(0);
    expect(built([LANE_LINE])).not.toEqual(built([LANE_LINE], null));
  });

  it('asked nothing, the list is laid as built', () => {
    lineGame(null);
    const got = sinkOf();
    lay(LIST, got.sink);
    const marks = got.parts.filter((p) => p.colour !== BODY);
    expect(marks).toEqual(built([LANE, FREE, LANE_LINE, FREE_LINE]));
    expect(got.pictures).toEqual([MAKER, OTHER]);
  });

  it('`off`: every first item as built, no second item laid, the bodies as built', () => {
    lineGame('off', makerOf);
    const got = sinkOf();
    lay(LIST, got.sink);
    expect(got.parts.filter((p) => p.colour !== BODY)).toEqual(built([LANE, FREE]));
    expect(got.parts.filter((p) => p.colour === BODY).length).toBe(2);
    expect(got.pictures).toEqual([MAKER, OTHER]);
  });

  it('`whole`: the line is laid as if nobody made the mark', () => {
    lineGame('whole', makerOf);
    const got = sinkOf();
    lay(LIST, got.sink);
    const { maker: _maker, ...nobody } = LANE_LINE as WorldItem & { maker?: number };
    expect(got.parts.filter((p) => p.colour !== BODY)).toEqual(built([LANE, FREE, nobody as WorldItem, FREE_LINE]));
  });

  it('`box`: in the line\'s place the maker\'s box as the view says it, flat, once; no line; nothing for a mark nobody made', () => {
    lineGame('box', makerOf);
    const got = sinkOf();
    lay([...LIST, LANE_LINE], got.sink);
    const after = got.parts.filter((p) => p.colour !== BODY).slice(built([LANE, FREE]).length);
    expect(after).toEqual([{ shape: 'box', x: (BOX.x0 + BOX.x1) / 2, y: (BOX.y0 + BOX.y1) / 2, sx: BOX.x1 - BOX.x0, sy: BOX.y1 - BOX.y0, rot: 0, colour: BOX_COLOUR, alpha: 1, p0: 0, p1: 0 }]);
  });

  it('`box` where the view has no box for the maker: nothing is laid in the line\'s place', () => {
    lineGame('box', makerOf);
    const got = sinkOf(null);
    lay(LIST, got.sink);
    expect(got.parts.filter((p) => p.colour !== BODY)).toEqual(built([LANE, FREE], null));
  });

  it('`bare`: no line, and no picture of the maker; its coded shapes and every other body as built', () => {
    lineGame('bare', makerOf);
    const got = sinkOf();
    lay(LIST, got.sink);
    expect(got.parts.filter((p) => p.colour !== BODY)).toEqual(built([LANE, FREE]));
    expect(got.parts.filter((p) => p.colour === BODY).length).toBe(2);
    expect(got.pictures).toEqual([OTHER]);
  });

  it('a world that stands is drawn again with the same `now` (a still): each picture shows the box once, and is bare of the maker', () => {
    lineGame('box', makerOf);
    const got = sinkOf();
    lay(LIST, got.sink);
    lay(LIST, got.sink);
    expect(got.parts.filter((p) => p.colour === BOX_COLOUR).length).toBe(2);
    lineGame('bare', makerOf);
    const again = sinkOf();
    lay(LIST, again.sink);
    lay(LIST, again.sink);
    expect(again.pictures).toEqual([OTHER, OTHER]);
  });

  it('`bare`: a body that made a mark in the picture before, and none in this one, is laid whole', () => {
    lineGame('bare', makerOf);
    const got = sinkOf();
    lay(LIST, got.sink);
    lay([FREE, body(MAKER), body(OTHER), FREE_LINE], got.sink);
    expect(got.pictures).toEqual([OTHER, MAKER, OTHER]);
  });

  it('a throw of the page never stops the picture: a maker\'s word that throws is nobody\'s', () => {
    lineGame('bare', () => { throw new Error('the page cannot say'); });
    const got = sinkOf();
    expect(() => lay(LIST, got.sink)).not.toThrow();
    expect(got.pictures).toEqual([MAKER, OTHER]);
  });

  it('asked nothing again, the game\'s own painters stand as before', () => {
    lineGame(null);
    const got = sinkOf();
    lay(LIST, got.sink);
    expect(got.parts.filter((p) => p.colour !== BODY)).toEqual(built([LANE, FREE, LANE_LINE, FREE_LINE]));
    expect(got.pictures).toEqual([MAKER, OTHER]);
  });
});
