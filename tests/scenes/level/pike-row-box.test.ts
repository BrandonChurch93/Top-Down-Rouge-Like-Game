// THE BOX OF A PIKE ROW IS THE BOX OF ALL ITS STANDING PICTURES (the lead's word of Dec 5, 2026, 7:45 PM MT:
// "the pike rows box as the box of ALL its standing pictures is a T50 row of yours, red first"). Seen at
// 7:28 PM in the lords' own scene of Castellan Vane's V3: the floors' painter lays a standing row as one
// picture a clump (src/world/floors/raised.ts, pikes: fifteen for his row), and the scene took the LAST
// picture a painter lays as the solid (measure.ts, turnedBoxOf: a PICK written for a painted shadow under one
// picture), so the row's box was its last pike's, 0.516 L of a row 6.95 L long, and the row gave way there
// alone: the knight behind its middle stood behind whole pikes (BUILD-57, point 9, (c): "THE KNIGHT IS NEVER
// HIDDEN BY A PROP").
// The floors' real painter of the raised solid and land 1's pack; every length is a setting or the row's own.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { Barrier, SolidShape, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { BARRIER, riderRadius, solidGivesS, solidOverKnightShare, solidSeenThroughShare } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { registerRaised, unregisterRaised } from '../../../src/world/floors/raised';
import type { PackJson } from '../../../src/world/sheets/pack';
import { drop, hold } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads a pack. */
const TEST_MS = 60_000;
/** The test's row: its spine this many of its radius long from its middle to each end. No number of the game. */
const HALF_OF_RADIUS = 8;
/** Ticks far enough off that the test's row and mark do not end in it. No number of the game. */
const FAR_TICKS = 100_000;
/** The test's turned row: its spine stands this far off the level, in radians. No number of the game. */
const TURN = Math.PI / 6;

let pack: PackJson;
beforeAll(() => {
  pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  hold(pack);
  registerRaised();
}, TEST_MS);
afterAll(() => {
  unregisterRaised();
  drop(pack);
});

interface Bed { state: State; model: SceneModel; row: Barrier; shape: SolidShape & { kind: 'capsule' } }

/** The demo state of a window, emptied, with one level row raised south of the knight, as the field lays one. */
function bed(window: string, turn = 0): Bed {
  const state = demoScene(aspectOf(window)).state;
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  state.field.solids = [];
  const r = settingNumber('prop_small_radius_L');
  const shape: SolidShape & { kind: 'capsule' } = { kind: 'capsule', x: v.x, y: v.y + v.h / 4, hx: HALF_OF_RADIUS * r * Math.cos(turn), hy: HALF_OF_RADIUS * r * Math.sin(turn), r };
  const row: Barrier = { id: -1, class: 'barrier', shape, until: state.clock.tick + FAR_TICKS, owner: 'boss' };
  state.field.barriers = [row];
  // The knight before the row, clear of it.
  state.rider.pos = { x: shape.x, y: shape.y + r + riderRadius() * 2 };
  state.rider.prev = { ...state.rider.pos };
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, row, shape };
}
function settle(b: Bed): void {
  for (let i = 0; i <= ticksOf(solidGivesS()); i++) { b.state.clock.tick++; b.model.tick(b.state, []); }
}
/** The row's items that stand among the bodies: those of the painter's whole picture (no form), in the order of the list. */
const standing = (b: Bed): DrawItem[] => copy(b.model.list(b.state, 1)).filter((it) => it.kind === 'solid' && it.id === b.row.id && it.look === BARRIER && it.form === '');

/** What a recording sink heard: the whole pictures and the pieces, each with its strength and the piece's two sides. */
interface Heard { pictures: number; pieces: { alpha: number; x0: number; x1: number }[] }
function recorder(now: number): { sink: PictureSink; heard: Heard } {
  const heard: Heard = { pictures: 0, pieces: [] };
  const sink = {
    now,
    add: () => {},
    picture: () => { heard.pictures++; },
    part: (...n: unknown[]) => { heard.pieces.push({ alpha: n[7] as number, x0: n[11] as number, x1: n[13] as number }); },
  } as unknown as PictureSink;
  return { sink, heard };
}

describe('a pike row gives way along its whole length', () => {
  it('the floors\' painter lays a standing row as many pictures, and all of them stand', () => {
    const b = bed(PHASE_1_WINDOWS[0]!);
    const whole = standing(b);
    expect(whole.length).toBe(1);
    expect(whole[0]!.gives).toBeUndefined();
    const { sink, heard } = recorder(b.state.clock.tick);
    expect(layItem(whole[0]!, sink)).toBe(true);
    expect(heard.pictures).toBeGreaterThan(1);
    expect(heard.pieces).toEqual([]);
  }, TEST_MS);

  it('the knight behind the row\'s middle: the row\'s box reaches past both ends of its spine, the part over him is laid after him at his columns alone, and every pike is cut', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      const s = b.shape;
      const plain = recorder(b.state.clock.tick);
      layItem(standing(b)[0]!, plain.sink);
      const pikes = plain.heard.pictures;
      b.state.rider.pos = { x: s.x, y: s.y - s.r - riderRadius() };
      b.state.rider.prev = { ...b.state.rider.pos };
      settle(b);
      const two = standing(b);
      expect(two.map((it) => it.givePart), window).toEqual(['under', 'over']);
      const g = two[1]!.gives!;
      // The box: from end to end of the row.
      expect(g.x0, window).toBeLessThan(s.x - s.hx);
      expect(g.x1, window).toBeGreaterThan(s.x + s.hx);
      expect(g.n, window).toBe(Math.ceil((g.x1 - g.x0) / s.r));
      const mid = Math.floor((s.x - g.left) / g.width);
      expect(g.over[mid], window).toBe(solidOverKnightShare());
      expect(g.under[mid], window).toBe(0);
      for (const end of [0, g.n - 1]) {
        expect(g.over[end], window).toBe(0);
        expect(g.under[end], window).toBe(1);
      }
      expect(g.over.filter((k) => k === 0).length, window).toBeGreaterThan(g.n / 2);
      // Laid: no pike reaches the sink whole; in its own place every pike is laid in pieces, after the knight
      // only what stands over him, and nothing at full strength past his columns' ramp.
      const under = recorder(b.state.clock.tick);
      expect(layItem(two[0]!, under.sink), window).toBe(true);
      expect(under.heard.pictures, window).toBe(0);
      expect(under.heard.pieces.length, window).toBeGreaterThanOrEqual(pikes);
      const over = recorder(b.state.clock.tick);
      expect(layItem(two[1]!, over.sink), window).toBe(true);
      expect(over.heard.pictures, window).toBe(0);
      expect(over.heard.pieces.length, window).toBeGreaterThan(0);
      for (const p of over.heard.pieces) expect(p.alpha, window).toBeLessThanOrEqual(solidOverKnightShare());
    }
  }, TEST_MS);

  it('a row that is not level: its box holds every pike from end to end, as high as a pike over the highest of its foot, and the knight behind its middle is under the part laid after him', () => {
    const b = bed(PHASE_1_WINDOWS[0]!, TURN);
    const s = b.shape;
    b.state.rider.pos = { x: s.x, y: s.y - s.r - riderRadius() };
    b.state.rider.prev = { ...b.state.rider.pos };
    settle(b);
    const two = standing(b);
    expect(two.map((it) => it.givePart)).toEqual(['under', 'over']);
    const g = two[1]!.gives!;
    expect(g.rot).toBe(0);
    expect(g.x0).toBeLessThan(s.x - s.hx);
    expect(g.x1).toBeGreaterThan(s.x + s.hx);
    // From over the row's higher end down to its lower end's foot.
    expect(g.y0).toBeLessThan(s.y - s.hy - s.r);
    expect(g.y1).toBeGreaterThan(s.y + s.hy - s.r);
    expect(g.high).toBeGreaterThan(0);
    expect(g.high).toBeLessThan(g.y1 - g.y0 - 2 * s.hy + 2 * s.r);
    const mid = Math.floor((s.x - g.left) / g.width);
    expect(g.over[mid]).toBe(solidOverKnightShare());
    for (const end of [0, g.n - 1]) expect(g.over[end]).toBe(0);
  }, TEST_MS);

  it('a danger mark under the row\'s west end thins that end alone', () => {
    const b = bed(PHASE_1_WINDOWS[0]!);
    const s = b.shape;
    const t = b.state.clock.tick;
    addHazard(b.state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: s.x - s.hx, y: s.y - s.r * 2, r: s.r }, liveAt: t + FAR_TICKS, endAt: t + 2 * FAR_TICKS, once: true, own: {} });
    settle(b);
    const one = standing(b);
    expect(one.length).toBe(1);
    const g = one[0]!.gives!;
    expect(g).toBeDefined();
    const at = Math.floor((s.x - s.hx - g.left) / g.width);
    expect(g.under[at]).toBe(solidSeenThroughShare());
    expect(g.under[g.n - 1]).toBe(1);
    expect(g.under.filter((k) => k === 1).length).toBeGreaterThan(g.n / 2);
  }, TEST_MS);
});
