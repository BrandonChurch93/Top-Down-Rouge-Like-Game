// THE RING'S WALL IS A KIND OF ITS OWN, AND THE RING SAYS ITS GATES (the floors' painter's asks of Dec 5,
// 2026, 4:39 AM and 5:00 AM MT; the lead's ruling of 6:15 AM MT, which lends the one line of WorldKind for
// the member `arenaWall`; kinds.ts, ITEM_KINDS and DrawItem.gates; src/sim/contract/types.ts, BossRing.gates).
// WHAT IS HELD:
//  - `arenaWall` is listed after the `arena` item and before every body, only while the ring is locked or
//    the fight is dead, never in the warning, carrying what `arena` carries then: its id, place, radius,
//    form, flags and `t`. Right after `arena` in the dead form alone; where the standing wall of a locked
//    ring is listed is held by ring-wall-over.test.ts (kit/REQUESTS.md R193).
//  - Both carry `gates`: the ring's gates as the state holds them at this tick, in the warning too (on
//    `arena`); after the boss's death the gates as they stood at the last tick the ring was seen locked;
//    undefined where the rules tell none.
//  - The kind has a row of the draw table whose stand-in lays nothing, and its cases are the stages with a
//    wall.
// Every number is read from the data or from the made state; the gates' angles are the test's own (a
// quarter turn up and down the screen), no number of the game.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, ITEM_KINDS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { casesOf, rowOf } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
const WALL = 'arenaWall';
/** The fields the wall carries of the ring's own item. */
const CARRIED = ['id', 'x', 'y', 'size', 'form', 'flags', 't'] as const;
const ticksOf = (seconds: number): number => Math.round(seconds * settingNumber('sim_step_hz'));
/** Two gates of the test's own, up and down the screen, one open (BossRing.gates: "the Runner's two"). */
const gatesOf = (): { dir: number; open: boolean }[] => [{ dir: -Math.PI / 2, open: false }, { dir: Math.PI / 2, open: true }];

function made(): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  if (!dev.state.boss || !dev.state.boss.ring) throw new Error('the demo state holds no fight with a ring');
  return { state: dev.state, model: new SceneModel() };
}

function ringOf(list: readonly DrawItem[]): { arena: DrawItem | undefined; wall: DrawItem | undefined; at: number; wallAt: number } {
  const at = list.findIndex((o) => o.kind === 'arena');
  const wallAt = list.findIndex((o) => (o.kind as string) === WALL);
  expect(list.filter((o) => o.kind === 'arena').length).toBeLessThanOrEqual(1);
  expect(list.filter((o) => (o.kind as string) === WALL).length).toBeLessThanOrEqual(1);
  return { arena: list[at], wall: list[wallAt], at, wallAt };
}

function carries(wall: DrawItem, arena: DrawItem): void {
  for (const key of CARRIED) expect(wall[key], key).toBe(arena[key]);
  expect(wall.gates).toBe(arena.gates);
}

describe('the ring\'s wall as a kind of its own, and the ring\'s gates (arenaWall; DrawItem.gates)', () => {
  it('the kind stands in the scene\'s list of kinds right after `arena`, with a row whose stand-in lays nothing and the cases of the stages with a wall', () => {
    const kinds = ITEM_KINDS as readonly string[];
    expect(kinds).toContain(WALL);
    expect(kinds.indexOf(WALL)).toBe(kinds.indexOf('arena') + 1);
    const kind = WALL as DrawItem['kind'];
    const cases = casesOf(kind);
    const stages = casesOf('arena').map(([, form]) => form);
    expect(cases.map(([, form]) => form)).toEqual(stages.filter((form) => form !== 'warning'));
    expect(cases.length).toBe(stages.length - 1);
    const m = made();
    m.state.boss!.stage = 'fight';
    m.state.boss!.ring!.locked = true;
    m.model.tick(m.state, []);
    const { wall } = ringOf(copy(m.model.list(m.state, 0)));
    expect(wall).toBeDefined();
    const rec = recorder();
    rowOf(kind).parts(wall!, rec.sink);
    expect(rec.parts).toEqual([]);
    expect(rec.pictures).toEqual([]);
  }, TEST_MS);

  it('is listed after the ring, before every body, while the ring is locked and while the dead fight\'s band fades, never in the warning, and carries what the ring carries', () => {
    const m = made();
    const fight = m.state.boss!;
    const ring = fight.ring!;
    const rises = ticksOf(proseNumber('boss_arena_wall_rises_s'));
    const fades = ticksOf(proseNumber('boss_arena_band_fades_s'));
    expect(rises).toBeGreaterThan(1);
    expect(fades).toBeGreaterThan(1);
    const read = (): ReturnType<typeof ringOf> & { list: DrawItem[] } => { const list = copy(m.model.list(m.state, 0)); return { ...ringOf(list), list }; };
    // The warning: the ring, and no wall.
    fight.stage = 'warning';
    ring.locked = false;
    fight.warningUntil = m.state.clock.tick + 1;
    m.model.tick(m.state, []);
    let r = read();
    expect(r.arena).toMatchObject({ form: 'warning', flags: 0 });
    expect(r.wall).toBeUndefined();
    // Locked: the wall, after the ring, through the rise and after it.
    m.state.clock.tick = fight.warningUntil;
    fight.stage = 'fight';
    ring.locked = true;
    for (const step of [0, rises / 2, rises]) {
      m.state.clock.tick += step;
      m.model.tick(m.state, []);
      r = read();
      expect(r.arena).toBeDefined();
      expect(r.wall).toBeDefined();
      expect(r.wallAt).toBeGreaterThan(r.at);
      carries(r.wall!, r.arena!);
      expect(r.wall!.form).toBe('fight');
      expect(r.wall!.flags & FLAG.set).toBe(FLAG.set);
      const body = r.list.findIndex((o) => o.kind === 'enemy' || o.kind === 'rider');
      expect(body).toBeGreaterThan(r.wallAt);
    }
    // A lord's break and his dying are the fight to the ring: the wall stands through both.
    for (const stage of ['break', 'dying'] as const) {
      fight.stage = stage;
      m.model.tick(m.state, []);
      r = read();
      expect(r.wallAt).toBeGreaterThan(r.at);
      carries(r.wall!, r.arena!);
    }
    fight.stage = 'fight';
    m.model.tick(m.state, []);
    // The boss dies and the rules let the fight go: the wall is listed with the band, in the form `dead`, until the band is gone.
    m.state.clock.tick++;
    m.state.boss = null;
    m.model.tick(m.state, [{ type: 'bossKilled', tick: m.state.clock.tick, fight: fight.fight, card: fight.card, last: false }]);
    r = read();
    expect(r.arena).toMatchObject({ form: 'dead', t: 0 });
    expect(r.wallAt).toBe(r.at + 1);
    carries(r.wall!, r.arena!);
    m.state.clock.tick += fades / 2;
    m.model.tick(m.state, []);
    r = read();
    expect(r.wallAt).toBe(r.at + 1);
    carries(r.wall!, r.arena!);
    m.state.clock.tick += fades;
    m.model.tick(m.state, []);
    r = read();
    expect(r.arena).toBeUndefined();
    expect(r.wall).toBeUndefined();
  }, TEST_MS);

  it('the ring and its wall say the gates as the state holds them, in the warning on the ring too; after the death, as they stood when the ring was last seen locked', () => {
    const m = made();
    const fight = m.state.boss!;
    const ring = fight.ring!;
    const read = (): ReturnType<typeof ringOf> => ringOf(m.model.list(m.state, 0));
    // None told: none said.
    delete ring.gates;
    fight.stage = 'fight';
    ring.locked = true;
    m.model.tick(m.state, []);
    let r = read();
    expect(r.arena!.gates).toBeUndefined();
    expect(r.wall!.gates).toBeUndefined();
    // The warning: the ring says them, and there is no wall.
    ring.gates = gatesOf();
    fight.stage = 'warning';
    ring.locked = false;
    m.model.tick(m.state, []);
    r = read();
    expect(r.arena!.gates).toEqual(gatesOf());
    expect(r.wall).toBeUndefined();
    // Locked: both, as the state holds them now; a gate the rules unbar is said at that tick.
    fight.stage = 'fight';
    ring.locked = true;
    m.model.tick(m.state, []);
    r = read();
    expect(r.arena!.gates).toEqual(gatesOf());
    expect(r.wall!.gates).toEqual(gatesOf());
    ring.gates[0]!.open = true;
    m.state.clock.tick++;
    m.model.tick(m.state, []);
    r = read();
    const unbarred = gatesOf().map((g) => ({ ...g, open: true }));
    expect(r.arena!.gates).toEqual(unbarred);
    expect(r.wall!.gates).toEqual(unbarred);
    // Dead: the gates of the last locked tick, the scene's own copy (the rules' array is written after it and does not show).
    m.state.clock.tick++;
    m.state.boss = null;
    ring.gates[1]!.open = false;
    m.model.tick(m.state, [{ type: 'bossKilled', tick: m.state.clock.tick, fight: fight.fight, card: fight.card, last: false }]);
    r = read();
    expect(r.arena).toMatchObject({ form: 'dead' });
    expect(r.arena!.gates).toEqual(unbarred);
    expect(r.wall!.gates).toEqual(unbarred);
    // No other item of the picture says gates.
    for (const o of m.model.list(m.state, 0)) if (o.kind !== 'arena' && (o.kind as string) !== WALL) expect(o.gates).toBeUndefined();
  }, TEST_MS);
});
