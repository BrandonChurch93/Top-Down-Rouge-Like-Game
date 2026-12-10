// What the tests of the signatures the kiter's rides draw share (level-3-kiter, level-6-kiter and
// level-7-kiter .test.ts; level-1-kiter.test.ts was written before this file and keeps its own): the fight
// of a role on a level's ride, its marks, the sets marks are laid in, the two tells a set may be told by.
// No number of the game is typed here.
import { expect } from 'vitest';
import { NO_TICK } from '../../../src/sim/index';
import { rideOf } from './level';
import { bodyOfFight } from './ride';
import type { LandRider, SeenBarrier, SeenGround, SeenHazard } from './ride';

export const NONE = 0;
export const ONE = 1;
export const TWICE = 2;
/** The room of a sum of lengths or of angles in the machine's numbers: no length of the game. */
export const EPS = 1e-6;
export const BOSS = 'boss';

export type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
export type Round = { kind: 'circle'; x: number; y: number; r: number };
export type Lane = SeenHazard & { shape: Capsule };
export type Ring = SeenHazard & { shape: Round };
export const isLane = (h: SeenHazard): h is Lane => (h.shape as { kind?: string }).kind === 'capsule';
export const isRing = (h: SeenHazard): h is Ring => (h.shape as { kind?: string }).kind === 'circle';
/** A capsule's spine from end to end. */
export const spine = (c: Capsule): number => Math.hypot(c.x1 - c.x0, c.y1 - c.y0);

/** The fight of a role on a level's ride (the plan's row names the role; a giant's row names none). */
export interface Fought {
  /** The fight's place in the level's list, its card and its body's id in the data. */
  at: number;
  card: string;
  body: string;
  /** The world's ticks it began and ended on (NO_TICK: it did not), by a kill or by the escape of a Runner. */
  begun: number;
  ended: number;
  /** Every mark a body of the fight's own made, the solids the boss raised in it, and its neutral grounds. */
  marks: SeenHazard[];
  solids: SeenBarrier[];
  grounds: SeenGround[];
  /** Every mark of the ride laid inside the fight, whoever made it (a helper's lane is the boss's mark and a helper's making). */
  inside: SeenHazard[];
}

export function fightOf(place: number, rider: LandRider, role: string): Fought {
  const { level, seen, run } = rideOf(place, rider);
  const at = level.fights.findIndex((f) => f.row.role === role);
  expect(at, `the level's row names a ${role}`).toBeGreaterThanOrEqual(NONE);
  const fight = level.fights[at]!;
  const body = bodyOfFight(fight);
  const boss = run.facts.boss;
  const begun = boss.startTicks[at] ?? NO_TICK;
  const kill = boss.killTicks[at] ?? NO_TICK;
  const away = boss.escapes.find((e) => e.fight === at)?.tick ?? NO_TICK;
  const ended = kill !== NO_TICK && kill >= NONE ? kill : away;
  expect(begun, `${fight.card}'s fight began on this ride`).not.toBe(NO_TICK);
  const within = (tick: number): boolean => tick >= begun && (ended === NO_TICK || tick <= ended);
  return {
    at, card: fight.card, body: String(body), begun, ended,
    marks: seen.hazards.filter((h) => h.makerBody === body),
    solids: seen.barriers.filter((b) => b.owner === BOSS && within(b.tick)),
    grounds: seen.grounds.filter((g) => g.fight === at),
    inside: seen.hazards.filter((h) => h.owner === BOSS && within(h.tick)),
  };
}

/** The marks in the order they were laid, in sets: a mark opens a new set when it is laid more than `apart` ticks after the one before it. */
export function sets<T extends { tick: number }>(marks: readonly T[], apart: number): T[][] {
  const out: T[][] = [];
  let last = NO_TICK;
  for (const m of [...marks].sort((a, b) => a.tick - b.tick)) {
    if (out.length === NONE || m.tick - last > apart) out.push([]);
    out[out.length - ONE]!.push(m);
    last = m.tick;
  }
  return out;
}

/**
 * The tells of things told in order (game-plan/ENEMIES-bosses.md l.146: the first loop "plays every tell 0.2 s
 * longer (`boss_first_loop_extra_tell_s`) ... Later loops get no extra time"): each is the plain time or the
 * plain time with the first loop's extra, and none has the extra after one without. Answers how many had it.
 */
export function tellsInOrder(what: string, told: readonly { tick: number; told: number }[], plain: number, long: number): number {
  let extra = NONE;
  let plainSeen = false;
  for (const t of [...told].sort((a, b) => a.tick - b.tick)) {
    expect([plain, long], `${what} laid on tick ${t.tick}: told ${t.told} ticks`).toContain(t.told);
    if (t.told === long && long !== plain) {
      expect(plainSeen, `${what} laid on tick ${t.tick}: told with the first loop's extra after one told without`).toBe(false);
      extra += ONE;
    } else plainSeen = true;
  }
  return extra;
}
