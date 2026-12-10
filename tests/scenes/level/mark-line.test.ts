// THE LINE of a danger mark (kit/REQUESTS.md R123; kit/addenda/029-the-pale-line-of-a-danger-mark.md, the
// lead's, Dec 4, 2026, 8:38 PM MT; src/contracts/world.ts, WorldItem.line, WorldItem.maker, WorldSink.laidBox):
//  - the list (rules 5, 6, 7): every mark of the kind hazard that the enemies' module owns, a body's or the
//    field's, holed or whole, twice: the second after the last body's things and before the first health
//    mark, with `line` and every other field as the first; a boss's mark, an event's warning and a shot once;
//    `maker` on both listings, the rules' owner where a body of the row enemy made it;
//  - the switch (rule 9): off, no mark is listed a second time and the list is as it was;
//  - the readers of a picture's marks (inMark, markOver) count a mark once;
//  - the stand-in lays of the second the pale edge alone (rules 3, 4): "Where the one who lays the pictures
//    cannot give that box, no line is drawn above the bodies for a mark that has a maker";
//  - a painter of the kind hazard is handed both items, the second with `line` (src/contracts/world.ts,
//    WorldItem.line: "A painter of the kind hazard reads the word from the rev that lists a second item");
//  - the view's sink says `laidBox`: the box about every picture laid so far for a body, and the view keeps
//    it for the one who asks after the draw.
// No number of the game is typed: every length is a setting, a body's own size or a count of the test's own.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, makerOf, shapeBox, shapeHoled } from '../../../src/sim/contract/index';
import type { Hazard, HazardShape, State } from '../../../src/sim/contract/index';
import type { LaidBox, WorldItem, WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { hazardsOf, inMark, markOver } from '../../../src/scenes/level/in-mark';
import { MARK_LINE_LISTED, isLined } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { LaidBoxes } from '../../../src/scenes/level/laid-box';
import { measuresTop } from '../../../src/scenes/level/measure';
import { SceneModel } from '../../../src/scenes/level/model';
import { ALPHA, COLOUR } from '../../../src/scenes/level/standin-style';
import { layItem, rowOf } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder, windowPx } from './run';

/** This file's own time limit, in milliseconds: it builds the scene's view (the lead's rule of Dec 4, 1:22 AM MT). */
const TEST_MS = 60_000;

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  viewModule = await import('../../../src/scenes/level/view');
}, TEST_MS);

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  unregister(kind, ANY, ANY);
  register(kind, ANY, ANY, painter);
  if (!lines.some((l) => l[0] === kind)) lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
  viewModule.setFrameSource(null);
  viewModule.setInMarkDim(true);
});

/** A length of the plan to size the test's marks by: a boss's ring. */
const R = settingNumber('boss_arena_radius_L');
/** The id of a body that is not in the state: the test's own, far over every id the bed gives. */
const GONE = Number.MAX_SAFE_INTEGER;
/** The kinds the model lists for the bodies and among them, before the first health mark (model.ts, list). */
const BODY_THINGS: readonly ItemKind[] = ['enemy', 'status', 'swing', 'solid'];

function bare(): State {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  state.hazards.length = 0;
  return state;
}

function mark(state: State, shape: HazardShape, phase: Hazard['phase'], more: Partial<Hazard> = {}): Hazard {
  const tick = state.clock.tick;
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase,
    shape: shape as unknown as Hazard['shape'],
    liveAt: phase === 'tell' ? tick + 1 : tick, endAt: tick + 2, once: false, raw: R, own: {}, ...more,
  });
}

interface Laid {
  state: State;
  /** The marks of rule 6, listed twice, each with the maker its items are to say. */
  lined: { h: Hazard; maker: number | undefined }[];
  /** The one of them that has a hole (rule 7). */
  holed: Hazard;
  /** Listed once: an event's warning, a boss's mark, a shot in flight. */
  warning: Hazard;
  boss: Hazard;
  shot: Hazard;
}

/** The demo's crowd with one mark of every sort about the knight. */
function laid(): Laid {
  const state = bare();
  const at = state.rider.pos;
  const bodies = state.enemies.filter((e) => !e.gone);
  const one = bodies[0]!;
  const two = bodies[1]!;
  // A mark with a hole, a body's (rule 7).
  const holed = mark(state, shapeHoled({ kind: 'circle', x: at.x - R, y: at.y, r: R / 3 }, shapeBox(at.x - R, at.y, at.x - R + R / 2, at.y, R / 12)), 'tell', { ownerId: one.id });
  const lined: Laid['lined'] = [
    // A body's: a round mark in its tell, a lane with square ends that is live.
    { h: mark(state, { kind: 'circle', x: at.x, y: at.y, r: R / 3 }, 'tell', { ownerId: one.id }), maker: one.id },
    { h: mark(state, shapeBox(at.x - R / 2, at.y - R / 4, at.x + R / 2, at.y - R / 4, R / 8), 'live', { ownerId: two.id }), maker: two.id },
    // A body's that is gone from the state: the id is given all the same.
    { h: mark(state, { kind: 'capsule', x0: at.x - R / 2, y0: at.y + R / 4, x1: at.x + R / 2, y1: at.y + R / 4, r: R / 8 }, 'tell', { ownerId: GONE }), maker: GONE },
    // The field's own, which no body made: a ring that is live, a sector in its tell.
    { h: mark(state, { kind: 'ring', x: at.x, y: at.y, rInner: R / 3, rOuter: R / 2 }, 'live'), maker: undefined },
    { h: mark(state, { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: R / 2, dir: 0, halfAngle: Math.PI / 5 }, 'tell'), maker: undefined },
    { h: holed, maker: one.id },
  ];
  // A boss's (a giant's, a lord's: the boss module's), though it names a body.
  const boss = mark(state, { kind: 'circle', x: at.x, y: at.y + R, r: R / 4 }, 'live', { owner: 'boss', ownerId: one.id });
  // A notice (it deals nothing): the row `warning`.
  const warning = mark(state, { kind: 'circle', x: at.x + R, y: at.y, r: R / 4 }, 'tell', { raw: 0, ownerId: one.id });
  // A missile in flight.
  const shot = mark(state, { kind: 'capsule', x0: at.x, y0: at.y - R / 2, x1: at.x + R / 6, y1: at.y - R / 2, r: R / 24 }, 'live', { once: true, ownerId: one.id, own: { vx: R / 6, vy: 0 } });
  return { state, lined, holed, warning, boss, shot };
}

/** The list of a state with the line's switch as named: ON where none is, whatever the tree's own word (kinds.ts, MARK_LINE_LISTED). */
function listOf(state: State, markLine = true): DrawItem[] {
  const model = new SceneModel();
  model.markLine = markLine;
  // The line alone is asked here: the edges over the weapons' shapes, a third listing, are held by tests of
  // their own (mark-edges.test.ts, mark-edges-view.test.ts) and are laid off here by name.
  model.markEdges = false;
  model.tick(state, []);
  return copy(model.list(state, 0));
}

/** The places in the list of the items of an id among the kinds a hazard can be listed as. */
function placesOf(list: readonly DrawItem[], id: number): number[] {
  const out: number[] = [];
  list.forEach((it, i) => { if (it.id === id && (it.kind === 'hazard' || it.kind === 'warning' || it.kind === 'shot')) out.push(i); });
  return out;
}

describe('R123, the list: a danger mark is listed a second time as its line', () => {
  it('lists every mark of a body of the enemies\' module and of the field twice, holed or whole: the second after the last body\'s things and before the first health mark, with `line` and every other field as the first', () => {
    const { state, lined } = laid();
    const list = listOf(state);
    for (const { h } of lined) expect(isLined(h), h.shape.kind).toBe(true);
    const firstBody = list.findIndex((it) => it.kind === 'enemy');
    const firstHealth = list.findIndex((it) => it.kind === 'health');
    const rider = list.findIndex((it) => it.kind === 'rider');
    // The bed bites: bodies, a health mark and the knight are in the picture, in that order.
    expect(firstBody).toBeGreaterThanOrEqual(0);
    expect(firstHealth).toBeGreaterThan(firstBody);
    expect(rider).toBeGreaterThan(firstHealth);
    let lastBodyThing = -1;
    for (let i = 0; i < firstHealth; i++) if (BODY_THINGS.includes(list[i]!.kind)) lastBodyThing = i;
    expect(lastBodyThing).toBeGreaterThan(firstBody);
    for (const { h } of lined) {
      const at = placesOf(list, h.id);
      expect(at.length, h.shape.kind).toBe(2);
      const first = list[at[0]!]!;
      const second = list[at[1]!]!;
      expect(first.kind).toBe('hazard');
      expect(second.kind).toBe('hazard');
      expect(first.line, h.shape.kind).toBeUndefined();
      expect(second.line, h.shape.kind).toBe(true);
      // Every field of the mark stands on the second as on the first.
      expect({ ...second, line: undefined }, h.shape.kind).toEqual(first);
      // The first where it always was, under every body; the second over the last body's things and under the first health mark.
      expect(at[0]!).toBeLessThan(firstBody);
      expect(at[1]!).toBeGreaterThan(lastBodyThing);
      expect(at[1]!).toBeLessThan(firstHealth);
    }
    // The lines stand together, in the order their marks were laid in.
    const twice = new Set(lined.map(({ h }) => h.id));
    const firsts = list.filter((it) => it.kind === 'hazard' && it.line !== true && twice.has(it.id)).map((it) => it.id);
    const seconds = list.filter((it) => it.line === true).map((it) => it.id);
    expect(seconds).toEqual(firsts);
    expect(seconds.length).toBe(lined.length);
    const from = list.findIndex((it) => it.line === true);
    for (let i = from; i < from + seconds.length; i++) expect(list[i]!.line).toBe(true);
    // No other kind says the word.
    for (const it of list) if (it.kind !== 'hazard') expect(it.line, it.kind).toBeUndefined();
  }, TEST_MS);

  it('lists once, as before, the notice of the row warning, a boss\'s mark and a missile', () => {
    const { state, warning, boss, shot } = laid();
    const list = listOf(state);
    const once = (h: Hazard, kind: ItemKind): DrawItem => {
      const at = placesOf(list, h.id);
      expect(at.length, kind).toBe(1);
      const it = list[at[0]!]!;
      expect(it.kind).toBe(kind);
      expect(it.line, kind).toBeUndefined();
      return it;
    };
    once(warning, 'warning');
    once(shot, 'shot');
    // A boss's mark is a danger mark all the same: listed as one, once (rule 6).
    expect(isLined(boss)).toBe(false);
    // And it says its maker, the boss's body, as the rules' makerOf reads it (src/contracts/world.ts,
    // WorldItem.maker, turned for the edges: "on an enemy's mark and on a boss's and a lord's mark alike").
    expect(makerOf(boss)).not.toBeNull();
    expect(once(boss, 'hazard').maker).toBe(makerOf(boss) ?? undefined);
  }, TEST_MS);

  it('the switch off: no mark is listed a second time, and the list is the list with the lines taken out', () => {
    const { state, lined } = laid();
    const on = listOf(state, true);
    const off = listOf(state, false);
    expect(on.filter((it) => it.line === true).length).toBe(lined.length);
    expect(off.some((it) => it.line === true)).toBe(false);
    expect(off).toEqual(on.filter((it) => it.line !== true));
    // A model starts by the tree's one switch (kinds.ts, MARK_LINE_LISTED), and a view by its model.
    const model = new SceneModel();
    expect(model.markLine).toBe(MARK_LINE_LISTED);
    model.markEdges = false;
    model.tick(state, []);
    expect(copy(model.list(state, 0))).toEqual(MARK_LINE_LISTED ? on : off);
  }, TEST_MS);

  it('says the maker on both listings: the body\'s id where a body laid the mark, an enemy\'s or a boss\'s, though the body is gone; none on the field\'s mark and on every other kind', () => {
    const { state, lined, warning, boss, shot } = laid();
    const list = listOf(state);
    for (const { h, maker } of lined) {
      expect(placesOf(list, h.id).length, h.shape.kind).toBe(2);
      for (const i of placesOf(list, h.id)) {
        if (maker === undefined) expect(list[i]!.maker, h.shape.kind).toBeUndefined();
        else expect(list[i]!.maker, h.shape.kind).toBe(maker);
      }
    }
    // A boss's mark says the boss's body (the rules' makerOf; the contract's word turned for the edges, Dec 6,
    // 2026); the notice and the missile name a body in the rules and say no maker.
    expect(list[placesOf(list, boss.id)[0]!]!.maker).toBe(makerOf(boss) ?? undefined);
    expect(list[placesOf(list, warning.id)[0]!]!.maker).toBeUndefined();
    expect(list[placesOf(list, shot.id)[0]!]!.maker).toBeUndefined();
    for (const it of list) if (it.kind !== 'hazard') expect(it.maker, it.kind).toBeUndefined();
  }, TEST_MS);

  it('counts a mark once where a picture\'s marks are read: inMark, markOver and the marks gathered for it', () => {
    const { state, lined, boss } = laid();
    const list = listOf(state);
    const firsts = list.filter((it) => it.line !== true);
    expect(firsts.length).toBe(list.length - lined.length);
    const out: DrawItem[] = [];
    // Each mark of the kind hazard once: the lined and the boss's.
    expect(hazardsOf(list, out).length).toBe(lined.length + 1);
    expect(out.map((it) => it.id)).toContain(boss.id);
    for (const it of out) expect(it.line).toBeUndefined();
    // The lines alone are no mark: a list of them says no everywhere a mark lies.
    const lone = list.filter((it) => it.line === true);
    const at = state.rider.pos;
    const steps = lined.length + lined.length;
    let yes = 0;
    for (let i = 0; i <= steps; i++) {
      for (let j = 0; j <= steps; j++) {
        const x = at.x - R + ((R + R) * i) / steps;
        const y = at.y - R + ((R + R) * j) / steps;
        const h = R / steps / 2;
        expect(inMark(list, x, y)).toBe(inMark(firsts, x, y));
        expect(markOver(list, x - h, y - h, x + h, y + h)).toBe(markOver(firsts, x - h, y - h, x + h, y + h));
        expect(inMark(lone, x, y)).toBe(false);
        expect(markOver(lone, x - h, y - h, x + h, y + h)).toBe(false);
        if (inMark(list, x, y)) yes++;
      }
    }
    expect(yes).toBeGreaterThan(0);
  }, TEST_MS);
});

/** A recorder whose sink counts the wash and answers `laidBox` as the test says: absent, null, or a box. */
function lineSink(box: 'absent' | 'none' | 'box'): { sink: PictureSink; rec: ReturnType<typeof recorder>; washed: { n: number }; asked: number[] } {
  const rec = recorder();
  const washed = { n: 0 };
  const asked: number[] = [];
  const answer: LaidBox = { x0: 0, y0: 0, x1: R, y1: R };
  const sink: PictureSink = {
    ...rec.sink,
    wash: () => { washed.n++; },
    ...(box === 'absent' ? {} : { laidBox: (id: number) => { asked.push(id); return box === 'none' ? null : answer; } }),
  };
  return { sink, rec, washed, asked };
}

describe('R123, the stand-in: of the second item the pale edge alone', () => {
  it('lays of a ring its rim as one pale line and nothing else of the mark (no fill, no wash, never the danger\'s colour), and of a sector nothing', () => {
    const { state, lined } = laid();
    const list = listOf(state);
    for (const { h } of lined) {
      if (h.shape.kind !== 'ring' && !(h.shape.kind === 'sector')) continue;
      const [a, b] = placesOf(list, h.id);
      const first = lineSink('absent');
      rowOf('hazard').parts(list[a!]!, first.sink);
      const second = lineSink('absent');
      rowOf('hazard').parts(list[b!]!, second.sink);
      // RED CONTROL: the first listing lays the mark, in the danger's colour.
      expect(first.washed.n > 0 || first.rec.parts.some((p) => p.colour !== COLOUR.warning)).toBe(true);
      expect(second.washed.n).toBe(0);
      if (h.shape.kind === 'ring') {
        const it = list[b!]!;
        expect(second.rec.parts).toEqual([{ shape: 'edgeThin', x: it.x, y: it.y, sx: it.size, sy: it.size, rot: 0, colour: COLOUR.warning, alpha: ALPHA.warningEdge, p0: 0, p1: 0 }]);
      } else {
        // A sector: the stand-in has no part for its edge and lays no line (a PICK of table.ts, hazardLine).
        expect(second.rec.parts).toEqual([]);
      }
    }
  }, TEST_MS);

  it('lays no line where the item has a maker and the sink lacks the word, none where the maker\'s pictures were laid, and the line where they were not', () => {
    const { state, lined } = laid();
    const list = listOf(state);
    const round = lined.find(({ h, maker }) => h.shape.kind === 'circle' && maker !== undefined)!;
    const lane = lined.find(({ h, maker }) => h.shape.kind === 'box' && maker !== undefined)!;
    for (const { h, maker } of [round, lane]) {
      const it = list[placesOf(list, h.id)[1]!]!;
      expect(it.line).toBe(true);
      const absent = lineSink('absent');
      rowOf('hazard').parts(it, absent.sink);
      expect(absent.rec.parts).toEqual([]);
      const boxed = lineSink('box');
      rowOf('hazard').parts(it, boxed.sink);
      expect(boxed.rec.parts).toEqual([]);
      expect(boxed.asked).toEqual([maker]);
      const none = lineSink('none');
      rowOf('hazard').parts(it, none.sink);
      expect(none.asked).toEqual([maker]);
      expect(none.washed.n).toBe(0);
      expect(none.rec.parts.length).toBeGreaterThan(0);
      for (const p of none.rec.parts) {
        expect(p.colour).toBe(COLOUR.warning);
        expect(p.alpha).toBe(ALPHA.warningEdge);
      }
      // A round mark: its rim, one part. A lane with square ends: its rectangle's four sides.
      const sides = 4;
      expect(none.rec.parts.length).toBe(h.shape.kind === 'circle' ? 1 : sides);
      // RED CONTROL: the same item with no maker lays the same line on a sink that lacks the word.
      const free = lineSink('absent');
      rowOf('hazard').parts({ ...it, maker: undefined }, free.sink);
      expect(free.rec.parts).toEqual(none.rec.parts);
    }
  }, TEST_MS);

  it('a mark with a hole wears the line on its outer edge and on the hole\'s edge alike (rule 7), and neither where its maker\'s box stands or cannot be asked', () => {
    const { state, holed } = laid();
    const list = listOf(state);
    const [a, b] = placesOf(list, holed.id);
    const first = list[a!]!;
    const second = list[b!]!;
    expect(second.line).toBe(true);
    expect(second.hole).toEqual(first.hole);
    const none = lineSink('none');
    rowOf('hazard').parts(second, none.sink);
    expect(none.washed.n).toBe(0);
    // The round mark's rim, one part, and the four sides of the hole's rectangle: all pale.
    const sides = 4;
    expect(none.rec.parts.length).toBe(1 + sides);
    for (const p of none.rec.parts) expect(p.colour).toBe(COLOUR.warning);
    for (const word of ['absent', 'box'] as const) {
      const got = lineSink(word);
      rowOf('hazard').parts(second, got.sink);
      expect(got.rec.parts, word).toEqual([]);
    }
  }, TEST_MS);
});

describe('R123, a painter of the kind hazard is handed both items', () => {
  it('hands the first item with no `line` and the second with it, the maker on both, and lays nothing of its own in the painter\'s place', () => {
    const { state, lined } = laid();
    const list = listOf(state);
    const [a, b] = placesOf(list, lined[0]!.h.id);
    const seen: WorldItem[] = [];
    paint('hazard', (item) => { seen.push({ ...item }); });
    const rec = recorder();
    expect(layItem(list[a!]!, rec.sink)).toBe(true);
    expect(layItem(list[b!]!, rec.sink)).toBe(true);
    expect(rec.parts.length + rec.pictures.length).toBe(0);
    expect(seen.length).toBe(1 + 1);
    expect(seen[0]!.line).toBeUndefined();
    expect(seen[1]!.line).toBe(true);
    expect(seen[0]!.maker).toBe(lined[0]!.maker);
    expect(seen[1]!.maker).toBe(lined[0]!.maker);
  }, TEST_MS);
});

describe('R123, laidBox: the box about every picture laid so far for a body', () => {
  it('keeps a row a body: a picture and a mirrored one grow one box, a turned one is held by its four corners, another body has its own, and none is null', () => {
    const boxes = new LaidBoxes();
    expect(boxes.of(1)).toBeNull();
    const w = R / 2;
    const h = R / 3;
    // Feet at (x, y), the picture over them: from -w/2 to w/2 across and from -h to 0 down.
    const x = R;
    const y = R + R;
    boxes.note(1, 0, x, y, -w / 2, -h, w / 2, 0, 0);
    expect({ ...boxes.of(1)! }).toEqual({ x0: x - w / 2, y0: y - h, x1: x + w / 2, y1: y });
    // A mirrored picture runs the other way: its two corners said the other way round, laid off to the right.
    boxes.note(1, 0, x + w, y, w / 2, -h / 2, -w / 2, 0, 0);
    expect({ ...boxes.of(1)! }).toEqual({ x0: x - w / 2, y0: y - h, x1: x + w + w / 2, y1: y });
    expect(boxes.rows).toBe(1);
    // Another body: a quarter turn about its place lays what ran across down and what ran up across.
    const quarter = Math.PI / 2;
    boxes.note(2, 1, x, y, 0, -h, w, 0, quarter);
    const turned = boxes.of(2)!;
    expect(turned.x0).toBeCloseTo(x, 9);
    expect(turned.x1).toBeCloseTo(x + h, 9);
    expect(turned.y0).toBeCloseTo(y, 9);
    expect(turned.y1).toBeCloseTo(y + w, 9);
    expect(boxes.rows).toBe(2);
    // The first body's box stands as it was, and a body that laid nothing has none.
    expect({ ...boxes.of(1)! }).toEqual({ x0: x - w / 2, y0: y - h, x1: x + w + w / 2, y1: y });
    expect(boxes.of(3)).toBeNull();
    // A body laid by a second item later in the list: one box about both.
    boxes.note(1, 2, x, y + h, -w / 2, -h, w / 2, 0, 0);
    expect({ ...boxes.of(1)! }).toEqual({ x0: x - w / 2, y0: y - h, x1: x + w + w / 2, y1: y + h });
    // The answer is the store's own object, written again at the next asking.
    expect(boxes.of(1)).toBe(boxes.of(2));
    boxes.reset();
    expect(boxes.rows).toBe(0);
    expect(boxes.of(1)).toBeNull();
  }, TEST_MS);

  it('answers a mark\'s painter on the view\'s sink in every window of Phase 1: null before the bodies are laid, the box about the maker\'s pictures at its line, null for a maker that is gone; and the view keeps it after the draw', () => {
    /** The test's own sheet and the frame in it, in pixels, a trimmed frame: no number of the game. */
    const SHEET = { w: 256, h: 256 };
    const WHOLE = { w: 120, h: 160 };
    const TRIM = { x: 12, y: 24, w: 90, h: 130 };
    const FRAME = 'test/body';
    /** The test's own picture: this many of the body's radius wide and high over its feet. */
    const WIDE = 6;
    const HIGH = 8;
    const WHITE = 0xffffff;
    for (const name of PHASE_1_WINDOWS) {
      const px = windowPx(name);
      const dev = demoScene(aspectOf(name));
      const state = dev.state;
      state.hazards.length = 0;
      const source = new pixi.TextureSource({ width: SHEET.w, height: SHEET.h });
      const texture = new pixi.Texture({
        source,
        frame: new pixi.Rectangle(0, 0, TRIM.w, TRIM.h),
        orig: new pixi.Rectangle(0, 0, WHOLE.w, WHOLE.h),
        trim: new pixi.Rectangle(TRIM.x, TRIM.y, TRIM.w, TRIM.h),
      });
      viewModule.setFrameSource((frame) => (frame === FRAME ? texture : null));
      // What the body's painter laid, by the body's id: the box the test reckons from the frame's own trim.
      const want = new Map<number, LaidBox>();
      const wholeWide = new Map<number, number>();
      paint('enemy', (item, sink) => {
        // The askings of the draw alone: a body's top is measured with a sink of its own, the body laid at nought (measure.ts, measuresTop).
        const measure = measuresTop(sink);
        if (!measure) wholeWide.set(item.id, WIDE * item.size);
        // The body over its feet, and the same frame once more, mirrored, half the size, off to its side.
        const lays: [number, number, number, number][] = [
          [item.x, item.y, WIDE * item.size, HIGH * item.size],
          [item.x + item.size, item.y, (-WIDE * item.size) / 2, (HIGH * item.size) / 2],
        ];
        for (const [x, y, sx, sy] of lays) {
          sink.picture(FRAME, x, y, sx, sy, 0, WHITE, 1, 1 / 2, 1);
          if (measure) continue;
          const xa = x + ((TRIM.x - WHOLE.w / 2) * sx) / WHOLE.w;
          const xb = x + ((TRIM.x + TRIM.w - WHOLE.w / 2) * sx) / WHOLE.w;
          const ya = y + ((TRIM.y - WHOLE.h) * sy) / WHOLE.h;
          const yb = y + ((TRIM.y + TRIM.h - WHOLE.h) * sy) / WHOLE.h;
          const box = { x0: Math.min(xa, xb), y0: Math.min(ya, yb), x1: Math.max(xa, xb), y1: Math.max(ya, yb) };
          const had = want.get(item.id);
          want.set(item.id, had ? { x0: Math.min(had.x0, box.x0), y0: Math.min(had.y0, box.y0), x1: Math.max(had.x1, box.x1), y1: Math.max(had.y1, box.y1) } : box);
        }
      });
      // What the mark's painter was answered: at its first item and at its line.
      const answers: { id: number; line: boolean; maker: number | undefined; box: LaidBox | null }[] = [];
      paint('hazard', (item, sink) => {
        const box = item.maker === undefined ? null : sink.laidBox!(item.maker);
        answers.push({ id: item.id, line: item.line === true, maker: item.maker, box: box ? { ...box } : null });
      });
      const scene = new viewModule.LevelView();
      expect(scene.markLine, name).toBe(MARK_LINE_LISTED);
      scene.markLine = true;
      // The line alone: the edges are laid off by name (mark-edges-view.test.ts holds them on this sink).
      scene.markEdges = false;
      // And the list's own askings alone: with the dim on, a mark's painter is asked once more for the dim's bit
      // where the picture holds a thing that thins (dim-view.test.ts holds that), and since row O2162 was
      // widened the demo's weapons' stand-ins are such things. The dim is laid off by name; afterEach turns it on.
      viewModule.setInMarkDim(false);
      scene.resize(px.width, px.height);
      scene.tick(state, dev.events);
      const body = state.enemies.find((e) => !e.gone)!;
      const at = state.rider.pos;
      const made = mark(state, { kind: 'circle', x: at.x, y: at.y, r: R / 3 }, 'tell', { ownerId: body.id });
      const orphan = mark(state, { kind: 'circle', x: at.x, y: at.y, r: R / 4 }, 'tell', { ownerId: GONE });
      scene.draw(state, 1);
      const box = want.get(body.id);
      expect(box, name).toBeDefined();
      const close = (got: LaidBox | null, to: LaidBox): void => {
        expect(got, name).not.toBeNull();
        expect(got!.x0).toBeCloseTo(to.x0, 9);
        expect(got!.y0).toBeCloseTo(to.y0, 9);
        expect(got!.x1).toBeCloseTo(to.x1, 9);
        expect(got!.y1).toBeCloseTo(to.y1, 9);
      };
      const of = (id: number, line: boolean) => answers.filter((a) => a.id === id && a.line === line);
      // The first item, under the bodies: nothing was laid for its maker yet.
      expect(of(made.id, false).length).toBe(1);
      expect(of(made.id, false)[0]!.box).toBeNull();
      // The line, after the last body's things: the box about both pictures of its maker.
      expect(of(made.id, true).length).toBe(1);
      expect(of(made.id, true)[0]!.maker).toBe(body.id);
      close(of(made.id, true)[0]!.box, box!);
      // The box holds what the frame holds of the picture: narrower than the whole frame laid at that size.
      expect(box!.x1 - box!.x0).toBeLessThan(wholeWide.get(body.id)!);
      // A maker that is gone: null at both.
      expect(of(orphan.id, true).length).toBe(1);
      expect(of(orphan.id, true)[0]!.box).toBeNull();
      // After the draw the view says of every body what its painter laid, and null of one that laid nothing.
      expect(want.size).toBeGreaterThan(1);
      for (const [id, to] of want) close(scene.laidBox(id), to);
      expect(scene.laidBox(GONE)).toBeNull();
      // The next picture starts anew: with no painter of the bodies, no body has a box.
      unregister('enemy', ANY, ANY);
      scene.draw(state, 1);
      expect(scene.laidBox(body.id)).toBeNull();
      scene.destroy();
    }
  }, TEST_MS);
});
