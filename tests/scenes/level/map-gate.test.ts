// A gate's stand-in is told from the wall it stands in (the lead's order of Dec 4, 2026, 6:17 AM and 6:31 AM
// MT; the manager's BUILD-49 35, 1: "The gate's stand-in told from its wall before the gates' trial's copy
// goes up"), so that the eye sees where a Plunderer leaves. The plan: game-plan/BALANCE-feel.md l.307
// ("permanent NPC-only barred perimeter gates (`escape_gate_width_L = 2.0 L` ...)") and l.541. The gate as
// the field lays it: ONE solid of the class gate in the wall's line, a capsule as deep as the wall whose flat
// inner face lies on the bound's line (src/sim/contract/types.ts, the gate's rev). Every expected number is
// read from the data, from the stand-in's own style or from the made state; none is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Bounds, Solid, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { MAP_GATE, MAP_WALL } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { COLOUR, GATE } from '../../../src/scenes/level/standin-style';
import { STAND_INS } from '../../../src/scenes/level/standins';
import { rowOf } from '../../../src/scenes/level/table';
import showcase from '../../../config/showcase.json';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder, windowPx } from './run';
import type { Part } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of its own). */
const TEST_MS = 60_000;

/** The opening of an escape gate along its wall (BALANCE-feel.md l.307, l.541). */
const WIDTH = settingNumber('escape_gate_width_L');
/** Half the depth of a wall and of a gate as the field lays them (src/sim/field/solids.ts, WALL_DEPTH). */
const R = settingNumber('camera_wall_overscan_L') / 2;
const COURT = settingNumber('courtyard_size_L') / 2;
const courtyard = (): Bounds => ({ x0: -COURT, y0: -COURT, x1: COURT, y1: COURT });
/** The judged windows of config/showcase.json, by their keys. */
const JUDGED = Object.entries(showcase.windows as Record<string, unknown>)
  .filter((e) => typeof e[1] === 'object' && e[1] !== null && 'width' in e[1])
  .map((e) => e[0]);

/** The four sides of the Courtyard: which bound, whether the wall runs along x, and the way out of the ground. */
const SIDES = [
  { name: 'x0', alongX: false, out: -1 }, { name: 'x1', alongX: false, out: 1 },
  { name: 'y0', alongX: true, out: -1 }, { name: 'y1', alongX: true, out: 1 },
] as const;

/**
 * A solid of the map's edge as the gate's rev lays it (src/sim/contract/types.ts, FieldGate: "a capsule whose
 * flat inner face lies exactly on the bound's line across the whole width"; "the gate's own spine covers the
 * face that" the wall "leaves bare", its own radius past the opening on each side), with its middle at `mid`
 * along the wall.
 */
function edge(cls: 'wall' | 'gate', id: number, side: (typeof SIDES)[number], mid: number, r: number = R, half: number = WIDTH / 2 + r): Solid {
  const face = side.out * COURT;
  const off = face + side.out * r;
  return { id, class: cls, shape: side.alongX ? { kind: 'capsule', x: mid, y: off, hx: half, hy: 0, r } : { kind: 'capsule', x: off, y: mid, hx: 0, hy: half, r } };
}

/** The item the scene lists for one solid alone, with the state's legal ground or without it. */
function itemOf(solid: Solid, bounds: Bounds | null, window: string = PHASE_1_WINDOWS[0]): { item: DrawItem; list: DrawItem[]; state: State } {
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  if (bounds) state.field.bounds = bounds;
  else delete state.field.bounds;
  const sh = solid.shape;
  state.view.x = sh.x;
  state.view.y = sh.y;
  state.field.solids = [solid];
  const model = new SceneModel();
  model.tick(state, dev.events);
  const list = copy(model.list(state, 0));
  const item = list.find((it) => it.kind === 'solid' && it.id === solid.id);
  expect(item, `the solid ${solid.id} of the class ${solid.class} is listed`).toBeDefined();
  return { item: item!, list, state };
}
function partsOf(item: DrawItem): Part[] {
  const rec = recorder();
  rowOf('solid').parts(item, rec.sink);
  expect(rec.pictures).toEqual([]);
  return rec.parts;
}

/** A box part's four corners, in L. */
function corners(p: Part): { x: number; y: number }[] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({
    x: p.x + (a! * p.sx / 2) * c - (b! * p.sy / 2) * s,
    y: p.y + (a! * p.sx / 2) * s + (b! * p.sy / 2) * c,
  }));
}
/** How far a box part reaches along a way (ux, uy) from a place: its least and its most. */
function span(p: Part, x: number, y: number, ux: number, uy: number): { from: number; to: number } {
  const at = corners(p).map((k) => (k.x - x) * ux + (k.y - y) * uy);
  return { from: Math.min(...at), to: Math.max(...at) };
}

describe('a gate\'s stand-in', () => {
  it('is told from the wall it stands in: the wall\'s own parts, then a dark opening on its middle, the plan\'s width along the wall and the solid\'s depth across, then pale bars across the opening', () => {
    expect(GATE.bars).toBeGreaterThan(1);
    for (const bounds of [null, courtyard()]) {
      for (const side of SIDES) {
        const mid = side.alongX ? R : -R;
        const gate = itemOf(edge('gate', SIDES.length, side, mid), bounds).item;
        // The wall of the same shape, listed where no legal ground makes the scene lay its own wall for it.
        const wall = itemOf(edge('wall', SIDES.length, side, mid), null).item;
        expect(gate.look).toBe(MAP_GATE);
        expect(wall.look).toBe(MAP_WALL);
        const asWall = partsOf(wall);
        const asGate = partsOf(gate);
        // The frame: the wall as it is drawn, part for part.
        expect(asGate.slice(0, asWall.length)).toEqual(asWall);
        const more = asGate.slice(asWall.length);
        expect(more.length).toBe(1 + GATE.bars);
        const ux = side.alongX ? 1 : 0;
        const uy = side.alongX ? 0 : 1;
        // The opening: a box in the wall's dark, on the solid's middle; along the wall the plan's width, across
        // it from the bound's line to the solid's far side.
        const opening = more[0]!;
        expect(opening.shape).toBe('box');
        expect(opening.colour).toBe(COLOUR.gateOpening);
        expect(opening.alpha).toBe(1);
        const along = span(opening, gate.x, gate.y, ux, uy);
        expect(along.from).toBeCloseTo(-WIDTH / 2, 12);
        expect(along.to).toBeCloseTo(WIDTH / 2, 12);
        const across = span(opening, gate.x, gate.y, -uy, ux);
        expect(across.from).toBeCloseTo(-R, 12);
        expect(across.to).toBeCloseTo(R, 12);
        // Its inner side on the bound's line, the whole of it off the legal ground.
        const face = side.out * COURT;
        const reach = corners(opening).map((k) => ((side.alongX ? k.y : k.x) - face) * side.out);
        expect(Math.min(...reach)).toBeCloseTo(0, 12);
        expect(Math.max(...reach)).toBeCloseTo(R + R, 12);
        // The bars: pale, each across the opening's whole depth, inside its width, evenly spaced, no two touching.
        const bars = more.slice(1);
        const pitch = WIDTH / GATE.bars;
        bars.forEach((bar, n) => {
          expect(bar.shape).toBe('box');
          expect(bar.colour).toBe(COLOUR.gateBar);
          expect(bar.alpha).toBe(1);
          const a = span(bar, gate.x, gate.y, ux, uy);
          expect(a.to - a.from).toBeCloseTo(pitch * GATE.barShare, 12);
          expect((a.from + a.to) / 2).toBeCloseTo(-WIDTH / 2 + pitch * (n + 1 / 2), 12);
          const c = span(bar, gate.x, gate.y, -uy, ux);
          expect(c.from).toBeCloseTo(-R, 12);
          expect(c.to).toBeCloseTo(R, 12);
        });
        expect(GATE.barShare).toBeGreaterThan(0);
        expect(GATE.barShare).toBeLessThan(1);
        // Apart from everything the wall is drawn with.
        for (const p of asWall) {
          expect(p.colour === COLOUR.gateOpening && p.alpha === 1 && p.sx * p.sy === opening.sx * opening.sy).toBe(false);
        }
        expect(COLOUR.gateOpening).not.toBe(COLOUR.solid);
        expect(COLOUR.gateOpening).not.toBe(COLOUR.solidTop);
        expect(COLOUR.gateBar).not.toBe(COLOUR.gateOpening);
      }
    }
  }, TEST_MS);

  it('a wall is drawn with no opening and no bar, as before', () => {
    for (const side of SIDES) {
      const parts = partsOf(itemOf(edge('wall', SIDES.length, side, 0), null).item);
      const gate = partsOf(itemOf(edge('gate', SIDES.length, side, 0), null).item);
      expect(gate.length - parts.length).toBe(1 + GATE.bars);
    }
  }, TEST_MS);

  it('the opening is never longer than the solid along its line: a gate shorter than the plan\'s width, and a round one', () => {
    const side = SIDES[SIDES.length - 1]!;
    // A capsule whose spine and round ends together are shorter than the plan's width.
    const r = WIDTH / (GATE.bars + GATE.bars);
    const short = itemOf(edge('gate', SIDES.length, side, 0, r, r), null).item;
    const whole = (Math.hypot(short.x2, short.y2) + short.size) * 2;
    expect(whole).toBeLessThan(WIDTH);
    const wall = partsOf(itemOf(edge('wall', SIDES.length, side, 0, r, r), null).item);
    const opening = partsOf(short)[wall.length]!;
    const along = span(opening, short.x, short.y, 1, 0);
    expect(along.to - along.from).toBeCloseTo(whole, 12);
    // A round one (no spine): the opening lies along x, as long as the disc is wide.
    const round: Solid = { id: SIDES.length, class: 'gate', shape: { kind: 'circle', x: 0, y: COURT + r, r } };
    const item = itemOf(round, null).item;
    const roundWall = partsOf(itemOf({ ...round, class: 'wall' }, null).item);
    const parts = partsOf(item);
    expect(parts.length).toBe(roundWall.length + 1 + GATE.bars);
    const disc = span(parts[roundWall.length]!, item.x, item.y, 1, 0);
    expect(disc.to - disc.from).toBeCloseTo(r + r, 12);
  }, TEST_MS);

  it('reads at 100 percent: in every judged window, at no zoom and at the most, each bar and each gap between two bars is a whole pixel wide or more, and the opening shows the wall\'s whole depth', () => {
    const zooms = [1, settingNumber('boss_camera_max_zoom_out')];
    let asked = 0;
    for (const key of JUDGED) {
      for (const zoom of zooms) {
        const side = SIDES[SIDES.length - 1]!;
        const { item, state } = itemOf(edge('gate', SIDES.length, side, 0), courtyard(), key);
        // The picture's pixels to an L: the window's width over the view's, at the zoom asked.
        const px = windowPx(key).width / (state.view.base.w * zoom);
        const bars = partsOf(item).slice(-GATE.bars);
        const spans = bars.map((bar) => span(bar, item.x, item.y, 1, 0));
        for (const s of spans) expect((s.to - s.from) * px, `${key} zoom ${zoom}: a bar`).toBeGreaterThanOrEqual(1);
        for (let n = 1; n < spans.length; n++) expect((spans[n]!.from - spans[n - 1]!.to) * px, `${key} zoom ${zoom}: a gap`).toBeGreaterThanOrEqual(1);
        // The camera shows the wall's depth past the face (camera_wall_overscan_L), which is the gate's own.
        expect(item.size + item.size).toBeLessThanOrEqual(settingNumber('camera_wall_overscan_L'));
        asked++;
      }
    }
    expect(asked).toBe(JUDGED.length * zooms.length);
  }, TEST_MS);

  it('on a walled map the gate is listed after the walls the scene lays, so its opening lies over the wall', () => {
    const side = SIDES[SIDES.length - 1]!;
    const { item, list } = itemOf(edge('gate', SIDES.length, side, 0), courtyard());
    const solids = list.filter((it) => it.kind === 'solid');
    const walls = solids.filter((it) => it.look === MAP_WALL);
    expect(walls.length).toBeGreaterThan(0);
    expect(solids.findIndex((it) => it.id === item.id)).toBeGreaterThan(Math.max(...walls.map((w) => solids.indexOf(w))));
  }, TEST_MS);

  it('is said by the list of stand-ins, under the Long solid\'s line', () => {
    expect(rowOf('solid').standIns).toContain('level.solid.long');
    const long = STAND_INS.find((s) => s.id === 'level.solid.long')!;
    expect(long.what).toContain('a gate');
    expect(long.what).toContain('bars');
    expect(long.what).toContain('escape_gate_width_L');
  }, TEST_MS);
});
