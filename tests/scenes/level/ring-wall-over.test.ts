// THE STANDING WALL OF A RING IS LISTED OVER WHAT LIES ON THE GROUND, ITS WRECK UNDER THE MARKS
// (kit/REQUESTS.md R193, the lead's ruling of Dec 6, 2026, 4:14 AM MT: "The ring wall's STANDING pieces
// (stakes, posts, banners) are listed OVER the danger marks as the map's wall is (R99), its lying wreck under
// them"; the lead's yes of Dec 9, 2026, 7:35 PM MT, sc56, on the scene's ask of 7:03 PM MT).
// THE FAULT (the effects' painter's, his mail of Dec 9, 2026, 6:55 PM MT: "a pool whose circle crosses the
// arena's edge was drawn OVER the palisade"): the wall is listed right after the ring's own item, before the
// danger marks, the knight's weapons' ground looks and a revive's floor paint, and the view lays in the
// list's order, so all that reaches the band lies over the stakes.
// WHAT IS ASKED:
//  - while the ring is locked the wall's item is listed after the ring's own, after the first listing of
//    every danger mark, after every ground look of the knight's weapons and after the map's walls, and before
//    every loose thing of the ground and every body;
//  - in the dead form (the wall breaks and lies: the wreck) it stays right after the ring's own item, under
//    the marks.
// What the wall carries is held by arena-wall.test.ts. Every length is the rider's radius or the made
// state's own; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, MAP_WALL, isGroundShape, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, groundPhase } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
const WALL = 'arenaWall';
const R = riderRadius();
/** The kinds of the loose things of the ground and of the bodies: the wall lies under each. */
const OVER_THE_WALL: readonly string[] = ['gem', 'coin', 'pickup', 'chest', 'enemy'];
/** The form of a standing wall of the map (model.ts, mapWalls: the foot's listing has a form of its own). */
const STANDS = '';

/** One ground look of the knight's weapons, as the rules would say it. */
function laid(state: State, id: number, weapon: string, shape: AnyShape): WeaponShape {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: groundPhase(weapon), shape };
  state.shapes.push(sh);
  return sh;
}

/**
 * The demo scene with its ring locked, a map's walls about the view, and a ground look of each kind laid on
 * the ring's face at its lowest point, so that each crosses into the band.
 */
function made(): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  const fight = state.boss;
  if (!fight || !fight.ring) throw new Error('the demo state holds no fight with a ring');
  fight.stage = 'fight';
  fight.ring.locked = true;
  fight.warningUntil = state.clock.tick;
  const v = state.view;
  state.field.bounds = { x0: v.x - v.w / 2 + R, y0: v.y - v.h / 2 + R, x1: v.x + v.w / 2 - R, y1: v.y + v.h / 2 - R };
  state.shapes = [];
  let id = 0;
  for (const look of GROUND_SHAPE_LOOKS) laid(state, ++id, look, { kind: 'circle', x: fight.ring.x, y: fight.ring.y + fight.ring.r, r: R * 2 });
  return { state, model: new SceneModel() };
}

interface Read { list: DrawItem[]; at: number; wallAt: number }
function read(m: { state: State; model: SceneModel }): Read {
  const list = copy(m.model.list(m.state, 0));
  expect(list.filter((o) => (o.kind as string) === WALL).length).toBe(1);
  expect(list.filter((o) => o.kind === 'arena').length).toBe(1);
  return { list, at: list.findIndex((o) => o.kind === 'arena'), wallAt: list.findIndex((o) => (o.kind as string) === WALL) };
}

/** Where each danger mark is listed first (a mark is listed again as its line and as its edges, later). */
function firstOfEachMark(list: readonly DrawItem[]): number[] {
  const first = new Map<number, number>();
  list.forEach((o, i) => { if (o.kind === 'hazard' && !first.has(o.id)) first.set(o.id, i); });
  return [...first.values()];
}

describe('the standing wall of a ring is listed over what lies on the ground, its wreck under the marks (R193)', () => {
  it('locked: after the ring, every danger mark, every ground look and the map\'s walls; before every loose thing and every body', () => {
    const m = made();
    const rises = ticksOf(proseNumber('boss_arena_wall_rises_s'));
    expect(rises).toBeGreaterThan(1);
    for (const step of [0, rises / 2, rises]) {
      m.state.clock.tick += step;
      m.model.tick(m.state, []);
      const r = read(m);
      expect(r.wallAt).toBeGreaterThan(r.at);
      const marks = firstOfEachMark(r.list);
      expect(marks.length).toBeGreaterThan(0);
      for (const i of marks) expect(i, `mark ${r.list[i]!.id}`).toBeLessThan(r.wallAt);
      const looks = r.list.map((o, i) => (o.kind === 'shape' && isGroundShape(o.look, undefined, o.what, o.state) ? i : -1)).filter((i) => i >= 0);
      expect(looks.length).toBe(GROUND_SHAPE_LOOKS.length);
      for (const i of looks) expect(i, `ground look ${r.list[i]!.look}`).toBeLessThan(r.wallAt);
      const walls = r.list.map((o, i) => (o.kind === 'solid' && o.look === MAP_WALL && o.form === STANDS ? i : -1)).filter((i) => i >= 0);
      expect(walls.length).toBeGreaterThan(0);
      for (const i of walls) expect(i, 'a wall of the map').toBeLessThan(r.wallAt);
      const over = r.list.map((o, i) => (OVER_THE_WALL.includes(o.kind) ? i : -1)).filter((i) => i >= 0);
      expect(over.some((i) => r.list[i]!.kind === 'enemy')).toBe(true);
      for (const i of over) expect(i, r.list[i]!.kind).toBeGreaterThan(r.wallAt);
      // The knight himself: his last item (his ring of safety, where it shows, lies with the floor paint).
      const rider = r.list.map((o) => o.kind).lastIndexOf('rider');
      expect(rider).toBeGreaterThan(r.wallAt);
    }
  }, TEST_MS);

  it('dead: the wreck stays right after the ring\'s own item, under every danger mark', () => {
    const m = made();
    const fight = m.state.boss!;
    m.model.tick(m.state, []);
    expect(read(m).wallAt).toBeGreaterThan(read(m).at + 1);
    m.state.clock.tick++;
    m.state.boss = null;
    m.model.tick(m.state, [{ type: 'bossKilled', tick: m.state.clock.tick, fight: fight.fight, card: fight.card, last: false }]);
    const r = read(m);
    expect(r.list[r.at]!.form).toBe('dead');
    expect(r.list[r.wallAt]!.form).toBe('dead');
    expect(r.wallAt).toBe(r.at + 1);
    const marks = firstOfEachMark(r.list);
    expect(marks.length).toBeGreaterThan(0);
    for (const i of marks) expect(i).toBeGreaterThan(r.wallAt);
  }, TEST_MS);
});
