// THE RING'S FADE AT EVERY END OF A RING (the lead's row of Dec 5, 2026, 5:23 PM MT; the floors builder's sheet
// 41 on main c2535c66: where a Runner gets away the ring's wall was gone at ONE step, no break, no fade, while
// the sound read ringFell; kit/addenda/012-sizes-and-lengths.md, rule 10, "The ring breaks into the gems").
// RULED: "the scene begins that fade at every end of a ring, read from the rules event ringFell".
// PLAINLY: the real loop with every real module is ridden into the first Runner's fight of the data by the
// bed's rider that keeps far from the boss (tests/sim/integration/bed.ts, AwayRider), over the bed's seeds
// until one of them lets the Runner get away. On the step of the escape and for the fade's length after it
// the scene's list is read. It is the scene's side that is held: that the boss leaves and what it leaves is
// tests/sim/boss/escape-gems-ride.test.ts and tests/sim/boss/runner-ring.test.ts.
// No number of the game is typed: the fade's length is the plan's (kinds.ts, arenaBandFadesS).
import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { FLAG, arenaBandFadesS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { fightOf } from '../../sim/boss/role-helpers';
import { AwayRider, BED_SEEDS, data, start } from '../../sim/integration/bed';
import { copy } from './run';

/** This file's own time limit for the rides of the real loop into a boss's fight. */
const RIDE_MS = 240_000;
/** How near two places or shares are one (a rounding of the sums, no number of the game). */
const NEAR = 1e-9;

const FADE = ticksOf(arenaBandFadesS());
const ringOf = (list: readonly DrawItem[], kind: 'arena' | 'arenaWall'): DrawItem[] => list.filter((o) => o.kind === kind);

describe("the ring at a Runner's escape", () => {
  it('ridden on real modules: from the step the Runner gets away the scene lists the ring and its wall in the form dead, where they stood, for the fade\'s length, and then no more', () => {
    expect(FADE, "the fade's length in ticks").toBeGreaterThan(0);
    const where = fightOf('Runner', false);
    const row = data.level(where.level);
    let escapes = 0;
    let killed = 0;
    for (const seed of BED_SEEDS) {
      const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
      const state: State = sim.state;
      state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
      state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
      const rider = new AwayRider(seed, 'far');
      const model = new SceneModel();
      const cap = 2 * ticksOf(row.lengthS);
      /** The ring and its wall as the scene listed them last while the fight stood locked (copies), and that tick. */
      let stood: { arena: DrawItem; wall: DrawItem; fight: number; tick: number } | null = null;
      let fought = false;
      let fellAt = -1;
      for (let steps = 0; steps < cap && state.run.end === null && fellAt < 0; steps += 1) {
        state.rider.hp = state.rider.maxHp;
        const events = sim.step(rider.inputs(state)).events;
        model.tick(state, events);
        const tick = state.clock.tick;
        const fight = state.boss;
        if (fight !== null) {
          fought = true;
          if (fight.ring !== null && fight.ring.locked && fight.stage === 'fight') {
            const list = copy(model.list(state, 0));
            const arena = ringOf(list, 'arena');
            const wall = ringOf(list, 'arenaWall');
            expect(arena.length, `tick ${tick}: one ring while it is locked`).toBe(1);
            expect(wall.length, `tick ${tick}: one wall while it is locked`).toBe(1);
            stood = { arena: arena[0]!, wall: wall[0]!, fight: fight.fight, tick };
          }
          continue;
        }
        if (!fought) continue;
        if (events.some((e) => e.type === 'bossKilled')) {
          killed += 1;
          break;
        }
        if (!events.some((e) => e.type === 'bossEscaped')) continue;
        // THE ESCAPE: the rules say the ring's end, and nothing of a kill.
        const what = `${where.level} seed ${seed}, the escape at tick ${tick}`;
        expect(events.filter((e) => e.type === 'ringFell').map((e) => e.type === 'ringFell' && e.fight), `${what}: ringFell, once, of this fight`).toEqual([stood?.fight]);
        expect(stood, `${what}: the ring stood locked before it`).not.toBeNull();
        expect(stood!.tick, `${what}: the ring stood the step before`).toBe(tick - 1);
        expect(stood!.arena.form, `${what}: the form before`).toBe('fight');
        fellAt = tick;
      }
      if (fellAt < 0) continue;
      escapes += 1;
      const was = stood!;
      const what = `${where.level} seed ${seed}, the escape at tick ${fellAt}`;
      // FROM THE END'S STEP FOR THE FADE'S LENGTH: the ring and its wall in the form dead, where they stood.
      for (let k = 0; k <= FADE; k += 1) {
        if (k > 0) {
          state.rider.hp = state.rider.maxHp;
          model.tick(state, sim.step(rider.inputs(state)).events);
        }
        expect(state.boss, `${what}, ${k} steps on: no other fight has begun`).toBeNull();
        const list = copy(model.list(state, 0));
        const arena = ringOf(list, 'arena');
        const wall = ringOf(list, 'arenaWall');
        if (k === FADE) {
          expect(arena.length + wall.length, `${what}, ${k} steps on: the fade is over`).toBe(0);
          break;
        }
        expect(arena.length, `${what}, ${k} steps on: the ring is listed`).toBe(1);
        expect(wall.length, `${what}, ${k} steps on: its wall is listed`).toBe(1);
        for (const [it, before] of [[arena[0]!, was.arena], [wall[0]!, was.wall]] as const) {
          const of = `${what}, ${k} steps on, ${it.kind}`;
          expect(it.form, `${of}: the form`).toBe('dead');
          expect(it.id, `${of}: the fight`).toBe(was.fight);
          expect(Math.abs(it.t - k / FADE), `${of}: the share of the fade`).toBeLessThan(NEAR);
          expect(Math.hypot(it.x - before.x, it.y - before.y), `${of}: where it stood`).toBeLessThan(NEAR);
          expect(it.size, `${of}: its radius`).toBe(before.size);
          expect(it.gates, `${of}: its gates`).toEqual(before.gates);
        }
        expect(was.wall.flags & FLAG.set, `${what}: the wall stood set before`).toBe(FLAG.set);
      }
      break;
    }
    console.log(`ring-fell: ${where.level}, fight ${where.fight}: ${escapes} escape read, ${killed} rides that killed the Runner before it`);
    expect(escapes, 'a ride of the bed in which the Runner gets away').toBe(1);
  }, RIDE_MS);
});
