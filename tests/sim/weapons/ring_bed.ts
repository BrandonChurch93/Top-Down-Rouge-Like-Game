// The bed of the tests of a snare at the wall of a boss's locked ring (tests/sim/weapons/*_ring.test.ts).
//
// THE PICK (the weapons' helper's, mailed to the lead Dec 6, 2026, 4:52 PM MT; the plan silent:
// game-plan/BALANCE-weapons.md l.134 gives the snares their places round the knight and no word of a ring),
// by the lead's ruling of 9:58 AM MT for a map's wall (wall_bed.ts): a snare whose trigger circle would pass
// the wall of a LOCKED ring is laid at the wall's inner face, the circle's rim on it, on its own line to the
// ring's middle. FOUND by a probe of that hour (work/reports/weapons_helper.md): the knight at a ring's wall,
// 43 of 100 jaws of the Maw lay wholly past it and none sprang. A ring that is not locked, a fight that is
// dead and a field with no fight change nothing (the wall as frame.ts reads it for a push, ringLeaves).
//
// TWO BEDS, as wall_bed.ts: the weapons' own bed (step 7 alone) with a fight laid by the test's hand, its
// ring of the data's radius about the level's start; and THE REAL LOOP: the first fight of the first level,
// the boss module's own ring. Both on the view of 1 BY NAME (helper.ts, BED_VIEW; made_loop.ts): no test here
// is about the view. Every loop has a bound. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { BossStage, DataId, Vec } from '../../../src/sim/contract/index';
import { start } from '../integration/bed';
import { runWhile, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { levelTicks, made, step } from './made_loop';
import { BODY, TRIGGER, WAYS, half, hitsOn, jawsOf, spanOf, stand, steer, stillAt, turnsHisBack, watch } from './wall_bed';

/** A ring as a test lays it: its middle and the radius of its wall's inner face. */
export interface Ring { x: number; y: number; r: number }

/** The radius of a boss's ring (the data's own). */
export const ARENA = settingNumber('boss_arena_radius_L');

/** How far a place lies from a ring's middle. */
export const from = (ring: Ring, p: Vec): number => Math.hypot(p.x - ring.x, p.y - ring.y);

/** The place `off` L inside a ring's wall on the way `way` from its middle. */
export function inRing(ring: Ring, way: Vec, off: number): Vec {
  const len = Math.hypot(way.x, way.y);
  return { x: ring.x + (way.x / len) * (ring.r - off), y: ring.y + (way.y / len) * (ring.r - off) };
}

/**
 * The place a snare is laid at in a locked ring for the place the plan gives it (the pick of iron_snares.ts,
 * `laid`): no farther from the ring's middle than the wall less the trigger's radius, on its own line to the middle.
 */
export function heldInRing(ring: Ring, p: Vec): Vec {
  const most = ring.r - TRIGGER;
  const d = from(ring, p);
  return d <= most ? p : { x: ring.x + ((p.x - ring.x) / d) * most, y: ring.y + ((p.y - ring.y) / d) * most };
}

/** The weapons' bed on the first level, and the ring of the data's radius about its start. */
export function ringFixture(id: DataId, r: CheckRow): { fx: WeaponFixture; ring: Ring } {
  const fx = weaponFixture(id, r.rank, r.form);
  return { fx, ring: { x: fx.state.rider.pos.x, y: fx.state.rider.pos.y, r: ARENA } };
}

/** A fight laid by the test's hand (part_aim.test.ts lays one so), its ring as asked; its boss is no body of the bed. */
export function fight(fx: WeaponFixture, ring: Ring, locked: boolean, stage: BossStage = 'fight'): void {
  const now = fx.state.clock.tick;
  fx.state.boss = {
    fight: fx.state.fightsDone.length, last: false, card: 'test-card', enemyId: -1, stage, warningUntil: now,
    ring: { ...ring, locked }, open: false, openUntil: now, own: {},
  };
}

/** What stands about the knight in a case: a locked ring, or one of the things that are no wall. */
export type About = 'locked' | 'unlocked' | 'dead' | 'none';

/** The first drop of a knight stood at a place facing a way, with `about` laid: the fixture, the ring and the places of its snares. */
export function firstDropIn(id: DataId, r: CheckRow, about: About, at: (ring: Ring) => Vec, way: Vec): { fx: WeaponFixture; ring: Ring; jaws: Vec[] } {
  const { fx, ring } = ringFixture(id, r);
  if (about === 'locked') fight(fx, ring, true);
  if (about === 'unlocked') fight(fx, ring, false);
  if (about === 'dead') fight(fx, ring, true, 'dead');
  stand(fx, at(ring), way);
  runWhile(fx, () => jawsOf(fx.slot.own).length === 0);
  return { fx, ring, jaws: jawsOf(fx.slot.own).map((s) => ({ x: s.x, y: s.y })) };
}

/** The fight asked of the real loop: the first of the level's list (State.due.bossWarning is an index of it; rune_stones_box.test.ts). */
const FIRST_FIGHT = 0;

/**
 * THE REAL LOOP: the first fight of the first level, the boss module's own ring. The knight waits for the
 * lock, rides straight to the ring's wall and against it, turns his back to it and stands; the weapon drops
 * for the span. The boss's health is whole before every step. What every snare the weapon kept on any step
 * stood at, as its distance from the ring's middle, and the ring.
 */
export function dropsInRing(weapon: { id: DataId; rank: number; form: CheckRow['form'] }, way: Vec): { ring: Ring; off: number; jaws: number[]; drops: number } {
  const m = made(start.level, weapon);
  const { state } = m.sim;
  state.due.bossWarning = FIRST_FIGHT;
  const most = levelTicks(start.level);
  let turns = 0;
  const turn = (): void => {
    if (turns >= most) throw new Error(`a wait of the ride outlasted the ${most} ticks of the level ${start.level}`);
    turns += 1;
  };
  const locked = (): Ring | null => (state.boss !== null && state.boss.stage === 'fight' && state.boss.ring !== null && state.boss.ring.locked ? state.boss.ring : null);
  while (locked() === null) {
    turn();
    step(m);
  }
  const boss = state.enemies.find((e) => e.id === state.boss!.enemyId);
  if (boss === undefined) throw new Error('the fight has no body');
  m.put.push(boss);
  const stands = (): void => {
    for (let stood = 0; stood < 1;) {
      turn();
      const was = { ...state.rider.pos };
      step(m);
      stood = state.rider.pos.x === was.x && state.rider.pos.y === was.y ? stood + 1 : 0;
    }
  };
  step(m, steer(way.x, way.y));
  stands();
  // He turns his back to the wall and lets the reins go (wall_bed.ts, turnsHisBack: a tap from a standstill).
  turnsHisBack(m, way, turn);
  stands();
  const ring = locked();
  if (ring === null) throw new Error('the ring did not stand locked through the ride');
  const off = ring.r - from(ring, state.rider.pos);
  const seen = new Map<number, number>();
  const span = spanOf((s) => m.sim.ctx.ticks(s));
  for (let i = 0; i < span; i++) {
    step(m);
    const now = locked();
    if (now === null || now.x !== ring.x || now.y !== ring.y || now.r !== ring.r) throw new Error('the ring did not stand as it was through the ride');
    for (const s of jawsOf(m.slot!.own)) if (!seen.has(s.n)) seen.set(s.n, from(ring, s));
  }
  return { ring: { x: ring.x, y: ring.y, r: ring.r }, off, jaws: [...seen.values()], drops: seen.size };
}

/**
 * THE CASES OF A WEAPON THAT DROPS SNARES at the wall of a locked ring: the Iron Snares' rows and the
 * Stormward Snares' (each from its own test file). RED FIRST on the src that laid every snare at the plan's
 * place: all but the keeps.
 */
export function snareRingCases(id: DataId, rows: CheckRow[]): void {
  describe(`${id}: a snare past the wall of a locked ring is laid at the wall's inner face`, () => {
    for (const r of rows) {
      it(`${r.label}: against the ring's wall on each of the eight ways, facing each of the eight ways: every snare lies at the plan's place held in by the trigger's radius on its line to the ring's middle; snares were held in at every place`, () => {
        for (const out of WAYS) {
          let moved = 0;
          for (const way of WAYS) {
            const at = (ring: Ring): Vec => inRing(ring, out, BODY);
            const { ring, jaws } = firstDropIn(id, r, 'locked', at, way);
            const plan = firstDropIn(id, r, 'none', at, way).jaws;
            expect(jaws.length).toBeGreaterThan(0);
            expect(jaws.length).toBe(plan.length);
            jaws.forEach((jaw, i) => {
              const want = heldInRing(ring, plan[i]!);
              expect(jaw.x).toBeCloseTo(want.x);
              expect(jaw.y).toBeCloseTo(want.y);
              // The whole waiting snare lies inside the wall: its trigger circle's rim on the wall or inside it.
              expect(from(ring, jaw) + TRIGGER).toBeLessThan(ring.r + half(TRIGGER));
              expect(from(ring, jaw) + TRIGGER - ring.r).toBeCloseTo(Math.min(0, from(ring, plan[i]!) + TRIGGER - ring.r));
            });
            moved += jaws.filter((jaw, i) => jaw.x !== plan[i]!.x || jaw.y !== plan[i]!.y).length;
          }
          // The case is the one named: at this place the plan lays snares past the wall, or nearer it than the trigger's radius.
          expect(moved, `on the way ${out.x}, ${out.y}`).toBeGreaterThan(0);
        }
      });

      it(`${r.label}: against the ring's wall on each of the eight ways, his back to it: a foe between the first snare held in and the wall springs it and is hit`, () => {
        for (const out of WAYS) {
          const at = (ring: Ring): Vec => inRing(ring, out, BODY);
          const back = { x: -out.x, y: -out.y };
          const { fx, ring, jaws } = firstDropIn(id, r, 'locked', at, back);
          const plan = firstDropIn(id, r, 'none', at, back).jaws;
          const k = jaws.findIndex((jaw, i) => jaw.x !== plan[i]!.x || jaw.y !== plan[i]!.y);
          expect(k).toBeGreaterThanOrEqual(0);
          const jaw = jaws[k]!;
          // Half the trigger's radius inside the wall, on the snare's line from the ring's middle: where a body's middle stands.
          const foe = stillAt(fx, inRing(ring, { x: jaw.x - ring.x, y: jaw.y - ring.y }, half(TRIGGER)));
          // On the plan's place past the wall the snare lies out of the foe's reach: the case is the one named.
          expect(Math.hypot(plan[k]!.x - foe.pos.x, plan[k]!.y - foe.pos.y)).toBeGreaterThan(TRIGGER);
          watch(fx, spanOf((s) => fx.ctx.ticks(s)));
          expect(hitsOn(fx, foe)).toBeGreaterThan(0);
        }
      });

      it(`${r.label}: THE KEEP: at the ring's middle, facing each of the eight ways: every snare lies at the plan's place`, () => {
        for (const way of WAYS) {
          const { ring, jaws } = firstDropIn(id, r, 'locked', (g) => ({ x: g.x, y: g.y }), way);
          expect(jaws.length).toBeGreaterThan(0);
          expect(jaws).toEqual(firstDropIn(id, r, 'none', (g) => ({ x: g.x, y: g.y }), way).jaws);
          for (const jaw of jaws) expect(from(ring, jaw) + TRIGGER).toBeLessThan(ring.r);
        }
      });

      it.each(['unlocked', 'dead'] as About[])(`${r.label}: THE KEEP: a ring that is %s is no wall: where the locked ring holds snares in, every snare lies at the plan's place`, (about) => {
        for (const out of WAYS) {
          const at = (ring: Ring): Vec => inRing(ring, out, BODY);
          const back = { x: -out.x, y: -out.y };
          const { ring, jaws } = firstDropIn(id, r, about, at, back);
          const plan = firstDropIn(id, r, 'none', at, back).jaws;
          expect(jaws).toEqual(plan);
          // The case is the one named: a snare of the plan's lies with its trigger circle past where the wall would stand.
          expect(plan.filter((p) => from(ring, p) + TRIGGER > ring.r).length).toBeGreaterThan(0);
        }
      });
    }

    it(`${rows.at(-1)!.label}, THE REAL LOOP, the first fight of the first level: he rides to the ring's wall, turns his back to it and stands: of the snares he drops some lie the trigger's radius inside the wall, and none nearer it`, () => {
      const r = rows.at(-1)!;
      const ride = dropsInRing({ id, rank: r.rank, form: r.form }, WAYS[0]!);
      // He stood against the wall: no farther off it than his own body and a snare's trigger.
      expect(ride.off).toBeLessThan(BODY + TRIGGER);
      expect(ride.drops).toBeGreaterThan(1);
      let held = 0;
      for (const d of ride.jaws) {
        expect(d + TRIGGER - ride.ring.r).toBeLessThan(half(TRIGGER));
        if (Math.abs(d + TRIGGER - ride.ring.r) < half(TRIGGER)) {
          expect(d + TRIGGER).toBeCloseTo(ride.ring.r);
          held += 1;
        }
      }
      expect(held).toBeGreaterThan(0);
    });
  });
}
