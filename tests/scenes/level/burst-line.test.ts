// The word of a mutation line on the burst of a death (the manager's BUILD-47, point 4, ruled (b): "the strike
// at a death is the dying body's own look, drawn with the body and outside the capped ground layer"; agreed
// with the effects' painter by mail, Dec 4, 2026, 6:22 AM MT): the burst item of a death about which the
// rules laid a mutation line's circle on the tick of the death, at the fallen body's place, says that line's
// id in `state`; every other burst says none. Today the one such shape is the Blight line's spread
// (src/sim/weapons/mutation.ts, the stage 3 of `blight`: "the spread's circle about the fallen body, on its
// one tick"). Every expected number is read from the data or from the made run itself; none is typed.
import { describe, expect, it } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, WeaponShape } from '../../../src/sim/contract/index';
import { deathBurstTicks, riderRadius, shapeCases } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { copy, madeRun } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of its own). */
const TEST_MS = 60_000;
/** The steps of the made run a test rides: the run's own count (it kills a body every sixth step), no number of the game. */
const STEPS = 60;

/** The Blight line's id as the rules name its shapes (src/sim/weapons/frame.ts, mutationId), and another line's. */
const BLIGHT = 'mutation_blight';
const lines = shapeCases().map(([look]) => look).filter((look) => look.startsWith('mutation_'));
const OTHER_LINE = lines.find((look) => look !== BLIGHT)!;
/** A weapon of the data that is no line. */
const NO_LINE = shapeCases().map(([look]) => look).find((look) => !look.startsWith('mutation_'))!;

type Kill = Extract<SimEvent, { type: 'enemyKilled' }>;
/** A shape of the rules' list as a line lays it on one tick (src/sim/contract/types.ts, WeaponShape: slot -1, `weapon` the line's id). */
function lineShape(id: number, weapon: string, tick: number, shape: WeaponShape['shape']): WeaponShape {
  return { id, slot: -1, weapon, form: 'base', from: tick, until: tick, phase: 'live', shape };
}
const circle = (x: number, y: number, r: number): WeaponShape['shape'] => ({ kind: 'circle', x, y, r });

/**
 * The made run ridden, with `lay` giving the shapes the rules' list holds on the tick of each kill (the n-th
 * kill of the run, from 0). Gives each kill with the `state` its burst said at every picture of its life.
 */
function ride(lay: (kill: Kill, n: number) => WeaponShape[]): { kill: Kill; n: number; said: (string | undefined)[] }[] {
  const run = madeRun();
  const model = new SceneModel();
  const state = run.dev.state;
  const kills: { kill: Kill; n: number; said: (string | undefined)[] }[] = [];
  for (let n = 0; n < STEPS; n++) {
    const events = run.step();
    // The rules write the list whole on every tick: a shape of one tick is gone on the next.
    state.shapes = [];
    for (const e of events) {
      if (e.type !== 'enemyKilled') continue;
      state.shapes.push(...lay(e, kills.length));
      kills.push({ kill: e, n: kills.length, said: [] });
    }
    model.tick(state, events);
    const bursts: DrawItem[] = copy(model.list(state, 0.5)).filter((it) => it.kind === 'burst');
    for (const b of bursts) {
      const of = kills.find((k) => k.kill.pos.x === b.x && k.kill.pos.y === b.y);
      expect(of, 'a burst lies at the place of a death').toBeDefined();
      of!.said.push(b.state);
    }
  }
  expect(kills.length).toBeGreaterThan(SORTS);
  for (const k of kills.slice(0, -1)) expect(k.said.length, 'the burst of a death was listed').toBeGreaterThan(0);
  return kills;
}
/** The sorts of shape the second test lays, one a kill in turn. */
const SORTS = 6;

describe('the word of a mutation line on a death\'s burst', () => {
  it('names real ids of the data: the Blight line, another line, and a weapon that is no line', () => {
    expect(lines).toContain(BLIGHT);
    expect(OTHER_LINE).toBeDefined();
    expect(NO_LINE).toBeDefined();
  }, TEST_MS);

  it('a death about which the rules laid the Blight line\'s circle on its tick, at its place: the burst says the line in `state`, at every picture of its life; a death with no such shape says none', () => {
    const r = riderRadius();
    const kills = ride((kill, n) => (n % 2 === 0 ? [lineShape(n, BLIGHT, kill.tick, circle(kill.pos.x, kill.pos.y, r))] : []));
    for (const k of kills) for (const said of k.said) expect(said, `the kill ${k.n}`).toBe(k.n % 2 === 0 ? BLIGHT : undefined);
    expect(kills.some((k) => k.n % 2 === 0 && k.said.length > 1)).toBe(true);
    expect(kills.some((k) => k.n % 2 === 1 && k.said.length > 1)).toBe(true);
  }, TEST_MS);

  it('says the line that lay there, and none for a shape that is no line\'s, lies at another place, began on another tick or is no circle', () => {
    const kills = ride((kill, n) => {
      const { x, y } = kill.pos;
      const r = riderRadius();
      const sort = n % SORTS;
      if (sort === 0) return [lineShape(n, OTHER_LINE, kill.tick, circle(x, y, r))];
      if (sort === 1) return [lineShape(n, NO_LINE, kill.tick, circle(x, y, r))];
      if (sort === 2) return [lineShape(n, BLIGHT, kill.tick, circle(x + r, y, r))];
      if (sort === 3) return [lineShape(n, BLIGHT, kill.tick - 1, circle(x, y, r))];
      if (sort === 4) return [lineShape(n, BLIGHT, kill.tick, { kind: 'ring', x, y, rInner: r, rOuter: r + r })];
      // Among others: the shape of another place first, the line's own after it.
      return [lineShape(n, BLIGHT, kill.tick, circle(x, y + r, r)), lineShape(n + STEPS, BLIGHT, kill.tick, circle(x, y, r))];
    });
    const want = [OTHER_LINE, undefined, undefined, undefined, undefined, BLIGHT];
    expect(want.length).toBe(SORTS);
    const seen = new Set<number>();
    for (const k of kills) {
      for (const said of k.said) expect(said, `the kill ${k.n}, sort ${k.n % SORTS}`).toBe(want[k.n % SORTS]);
      if (k.said.length > 0) seen.add(k.n % SORTS);
    }
    expect(seen.size).toBe(SORTS);
  }, TEST_MS);

  // TURNED (the lead's ruling of Dec 7, 2026, 12:31 AM MT; before it: "the burst lives no longer than the
  // shortest death of the plan's clip table"): the burst lives the plan's Steel fade, which is longer than
  // every death of the clip table, so the spray outlives the fall; the stand-in's own figure stays no longer
  // than the shortest death (the chest ring's sum reads it).
  it('the burst at a death lives the plan\'s Steel fade, longer than every death of the plan\'s clip table; the stand-in\'s own figure stays no longer than the shortest', () => {
    const table = planTable('ENEMIES-behaviours').tables.find((t) => t.header[0] === 'Clip')!;
    const row = table.rows.find((cells) => cells[0] === 'Death')!;
    const lengths = row.slice(1).map((cell) => Number(/over ([0-9.]+) s/.exec(cell)![1]));
    expect(lengths.length).toBe(table.header.length - 1);
    expect(deathBurstTicks()).toBe(ticksOf(settingNumber('steel_blood_fade_s')));
    for (const s of lengths) {
      expect(deathBurstTicks()).toBeGreaterThan(ticksOf(s));
      expect(ticksOf(LIFE_S.burst)).toBeLessThanOrEqual(ticksOf(s));
    }
  }, TEST_MS);
});
