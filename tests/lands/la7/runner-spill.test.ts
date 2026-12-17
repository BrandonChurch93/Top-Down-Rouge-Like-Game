// The Hob Horse-Thief's spilled gold and its escape bar, on the real loop
// (game-plan/boss-cards/LA7-gloaming-glade.md l.198, lead rulings LR63 and LR91: "the Horse-Thief is always
// hittable. It never dives into water or leaves the ground, so `horsethief.unreachable_max_s` = 0 and the
// escape bar never stops for it. Each kit health spill (every fifth of its health,
// `runner.spill_every_share`) drops one pouch and five coins (`horsethief.spill.pouches` = 1,
// `horsethief.spill.coins` = 5, 15 gold before the land factor; pickups as `BALANCE.md` names them: coin 1,
// pouch 10, purse 50). The stronger form's coffer thump at the end of Coffer Swing drops five coins
// (`horsethief.coffer_thump.coins` = 5). All of them count toward `runner.trail_gold_cap`"; l.199: "the
// escape bar runs only while the fight is live. At `runner.escape_s` the Horse-Thief finishes the attack
// under way, starts no other"; l.190, Coffer Swing's recovery: "the coffer thumps back against the horse's
// flank; coins spill"; the kit, ENEMIES-bosses.md l.542 and l.545).
//
// WHY THIS FILE: every other ride of the land's Runner (./runner-loop.test.ts, ./runner-copies.test.ts)
// fills the Horse-Thief's health before each tick (./elite-ride.ts, `hands`), so it never loses a fifth and
// no spill is ever ridden; the kit's own test holds the health spill for the first land's Runner and the
// thump land by land on a made fight (tests/sim/boss/runner.test.ts). Here the real loop is ridden with every
// real module and the Horse-Thief's health is LEFT as the knight's weapons leave it.
//
// THE RIDE is ./elite-ride.ts's `begin` (the wave's clock put one tick before the fight, the knight's levels
// given through the real cards), the knight's health filled before each tick, the knight kept at the
// Horse-Thief's tail from the fight's first tick to its end. Each of the bed's seeds, the plain form and the
// stronger. No number of the game is typed: every count, gold and time is read of the data by the plan's own
// name; the ticks are the loop's own (state.clock.tick), the coins are the field's own (state.field.coins).
//
// WHAT IS READ, each tick of the fight:
//   - THE BAR: `state.boss.escapeLeft`, the ticks the escape bar holds. The fight first says it full,
//     `runner.escape_s`. From its first fall it falls by one on every tick the loop steps until it is empty,
//     so it is empty `runner.escape_s` after its first fall and no tick sooner or later.
//   - HITTABLE: the body's `targetable`, on every tick from the fight's first to its end; the longest run of
//     ticks it is not is `horsethief.unreachable_max_s`.
//   - THE FIFTHS: the whole shares of `runner.spill_every_share` of its full health lost so far. On the tick
//     that count rises, and on no other, the field holds new things: `horsethief.spill.pouches` of the gold
//     `pouch` on the line `pouch` and `horsethief.spill.coins` of the gold `coin` on the line `coin`, for
//     each fifth.
//   - THE THUMP: the stronger form's Coffer Swing says its recovery (the loop's own `attackBeat`); on that
//     tick the field holds `horsethief.coffer_thump.coins` new coins and no pouch. The plain form has no
//     Coffer Swing and lays no coin but its fifths'.
//   - THE CAP: the fight's own count of gold spilled (src/sim/boss/runner.ts, `runnerOwn(fight).spilt`, the
//     count `runner.trail_gold_cap` bounds) is the gold of the fifths and of the thumps read above, both, and
//     is not over the cap.
// PICK (l.198 names no tick of "the end of Coffer Swing"; l.190 gives the thump as the recovery's key pose):
// the tick the attack says its recovery. To undo: read the coins on the tick its recovery ends.
// PICK (l.198 says no word of a fifth lost on the tick it dies): the fifths are read while it lives. No ride
// here kills it (MEASURED, LAND-7 45: it rides out through the gate in all four), so the last fifth is not
// ridden and not held.
// PICK (a body of the wave or a helper that dies on a tick may lay its own coin on the same lines, the
// field's rule and not the card's): a tick on which another body died is told and its coins are not read.
// To undo: read them too, less what the field lays for the dead.
// WHAT THIS DOES NOT HOLD: "the escape bar runs only while the fight is live" (l.199) on a step the loop
// stands (a hand of cards, a chest): no ride here holds such a step (MEASURED, LAND-7 45: `still` is 0 in
// all four, the knight's levels being given before the ride), so nothing is asked of one. "A coin event past the cap spills nothing" (ENEMIES-bosses.md l.545): the gold of
// five fifths and of the thumps of one escape time is under `runner.trail_gold_cap`, so no ride meets the
// cap; it is held on a made fight by tests/sim/boss/runner.test.ts. Nor the land's gold factor (the field's,
// at the pickup).
//
// LA7_SAY=1 prints each ride.

import { describe, expect, it, vi } from 'vitest';
import { runnerKit, runnerOwn } from '../../../src/sim/boss/runner';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, State } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choice, no number of the game: how near a place is near enough. */
const SLACK_L = HURT / 4;
/** PICK (./runner-loop.test.ts's tail): where the test's knight keeps from the Horse-Thief, in L. */
const TAIL_L = data.number('horsethief.shadow_length_L');

const K = runnerKit(data, land.number);
/** The escape time (l.199, ENEMIES-bosses.md l.542). */
const ESCAPE = ticksOf(data.number('runner.escape_s'));
/** The longest it is out of reach in one go (l.198, LR63). */
const UNREACHABLE = ticksOf(data.number('horsethief.unreachable_max_s'));
/** The fifths of its health (l.198, ENEMIES-bosses.md l.545): the whole parts the share makes of it. */
const PARTS = Math.round(1 / data.number('runner.spill_every_share'));
/** The two pickups of a spill, by the names BALANCE.md gives them (l.198): the gold line and its gold. */
const POUCH = { line: 'pouch', gold: data.number('pouch') } as const;
const COIN = { line: 'coin', gold: data.number('coin') } as const;
const SPILL = { pouches: data.number('horsethief.spill.pouches'), coins: data.number('horsethief.spill.coins') };
const THUMP = { pouches: 0, coins: data.number('horsethief.coffer_thump.coins') };
const CAP = data.number('runner.trail_gold_cap');
const FIELD_CAP = data.number('gold_pickup_field_cap');
const goldOf = (of: { pouches: number; coins: number }): number => of.pouches * POUCH.gold + of.coins * COIN.gold;

const FORMS = [false, true].map((strong) => ({ strong, form: strong ? 'the stronger form' : 'the plain form' }));

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
}
/** The land's first level whose list of fights holds the Runner in the form, and that fight's place in it; undefined: the land has none. */
function whereOf(strong: boolean): Where | undefined {
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const fights = data.level(level).fights;
    const fight = fights.findIndex((f) => {
      const r = f.row as { role?: string; strongerForm?: boolean; giantOf?: readonly string[]; lord?: boolean };
      return r.giantOf === undefined && r.lord !== true && r.role === 'Runner' && (r.strongerForm === true) === strong;
    });
    if (fight >= 0) return { level, fight, atS: fights[fight]!.atS };
  }
  return undefined;
}

/** A tick on which a thing was due or was laid: what the card owes on it and what the field took. */
interface Laid {
  tick: number;
  /** The fifths its health crossed on this tick. */
  fifths: number;
  /** The Coffer Swings that said their recovery on this tick. */
  thumps: number;
  /** The gold of each new thing on the line `pouch`, and on the line `coin`. */
  pouches: number[];
  coins: number[];
  /** Another body died on this tick (the PICK of the head). */
  others: boolean;
  /** The field's coins before the tick: under the field's cap each new thing lies as a thing of its own. */
  fieldHeld: number;
}

interface Ride {
  steps: number;
  /** The tick the fight came to its stage `fight`; under 0: never. */
  fought: number;
  /** How it ended: the loop's own word, '' if the ride's guard came first. */
  over: string;
  fullHp: number;
  /** The bar as the fight first says it, the tick of its first fall and of its emptying (under 0: never). */
  barFirst: number;
  fell: number;
  empty: number;
  /** Ticks the loop stepped on which the bar, begun and not empty, did not fall by one. */
  stood: number[];
  /** Steps on which the loop stood, the fight on: told, nothing is asked of them (the head). */
  still: number;
  /** The longest run of ticks it could not be hit, from the fight's first tick to its end, and the ticks read. */
  unreachable: number;
  hittable: number;
  /** The fifths lost by the fight's end. */
  fifths: number;
  laid: Laid[];
  /** The fight's own count of gold spilled, at its last tick. */
  spilt: number;
}

/** The Runner's fight in the form from one tick before it, to its end. */
function ride(seed: number, strong: boolean): Ride {
  const where = whereOf(strong)!;
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = {
    steps: 0, fought: -1, over: '', fullHp: 0, barFirst: -1, fell: -1, empty: -1, stood: [], still: 0,
    unreachable: 0, hittable: 0, fifths: 0, laid: [], spilt: 0,
  };
  let id = -1;
  let bar: number | undefined;
  let run = 0;
  const seen = new Set<number>();
  const fifthsOf = (hp: number, full: number): number => {
    let k = 0;
    while (k < PARTS && (full - hp) * PARTS >= (k + 1) * full) k += 1;
    return k;
  };
  while (state.run.end === null && out.steps < cap && out.over === '') {
    hands(state, -1);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs = bed.inputs(state);
    if (body !== undefined && state.boss !== null && state.run.overlay === null) {
      const k = state.rider.pos;
      const d = Math.hypot(k.x - body.pos.x, k.y - body.pos.y);
      const u = d > 0 ? { x: (k.x - body.pos.x) / d, y: (k.y - body.pos.y) / d } : { x: 1, y: 0 };
      inputs = rideTo(state, { x: body.pos.x + u.x * TAIL_L, y: body.pos.y + u.y * TAIL_L }, SLACK_L);
    }
    for (const c of state.field.coins) seen.add(c.id);
    const fieldHeld = state.field.coins.length;
    const before = state.clock.tick;
    const events = sim.step(inputs).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === where.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
      out.fullHp = state.enemies.find((e) => e.id === id)!.maxHp;
      continue;
    }
    if (id < 0) continue;
    for (const e of events) if (e.type === 'bossKilled' || e.type === 'bossEscaped') out.over = e.type;
    const now = state.enemies.find((e) => e.id === id);
    // The bar.
    if (fight !== null && fight.escapeLeft !== undefined) {
      const left = fight.escapeLeft;
      if (bar === undefined) {
        out.barFirst = left;
      } else if (tick === before) {
        out.still += 1;
      } else if (bar > 0) {
        if (out.fell < 0 && left < bar) out.fell = tick;
        if (out.fell >= 0 && bar - left !== tick - before) out.stood.push(tick);
        if (left === 0) out.empty = tick;
      }
      bar = left;
    }
    // Hittable.
    if (tick > before && now !== undefined && !now.gone && now.hp > 0 && out.over === '') {
      out.hittable += 1;
      run = now.targetable ? 0 : run + 1;
      out.unreachable = Math.max(out.unreachable, run);
    }
    // The fifths, the thumps and what the field took.
    const fresh = state.field.coins.filter((c) => !seen.has(c.id));
    const fifths = now !== undefined && now.hp > 0 ? Math.max(out.fifths, fifthsOf(now.hp, now.maxHp)) : out.fifths;
    const thumps = events.filter((e) => e.type === 'attackBeat' && e.id === id && e.attack === K.cart.name && e.beat === 'recovery').length;
    const pouches = fresh.filter((c) => c.line === POUCH.line).map((c) => c.gold);
    const coins = fresh.filter((c) => c.line === COIN.line).map((c) => c.gold);
    if (fifths > out.fifths || thumps > 0 || pouches.length > 0 || coins.length > 0) {
      out.laid.push({
        tick, fifths: fifths - out.fifths, thumps, pouches, coins, fieldHeld,
        others: events.some((e) => e.type === 'enemyKilled' && e.id !== id),
      });
    }
    out.fifths = fifths;
    if (fight !== null) out.spilt = runnerOwn(fight).spilt;
  }
  if (SAY) console.log(JSON.stringify({ seed, strong, level: where.level, ...out }));
  return out;
}

const RIDES = FORMS.flatMap((f) => SEEDS.map((s) => ({ ...f, ...s })));
const kept = new Map<string, Ride>();
const rideOf = (seed: number, strong: boolean): Ride => {
  const key = `${seed} ${strong}`;
  let r = kept.get(key);
  if (r === undefined) {
    r = ride(seed, strong);
    kept.set(key, r);
  }
  return r;
};
/** The ticks of a ride whose coins are read: no other body died on them (the PICK of the head). */
const read = (r: Ride): Laid[] => r.laid.filter((l) => !l.others);

describe('the Hob Horse-Thief\'s fight on the real loop, its health left as the knight\'s weapons leave it (LA7-gloaming-glade.md l.198, l.199)', () => {
  it('the land holds the Runner in both forms, and the data names every count of the card', () => {
    for (const f of FORMS) expect(whereOf(f.strong), f.form).toBeDefined();
    expect(Number.isFinite(PARTS) && PARTS > 0, 'the share makes a whole count of parts').toBe(true);
    expect(SPILL.pouches + SPILL.coins, 'a fifth lays a thing').toBeGreaterThan(0);
    expect(THUMP.coins, 'a thump lays a coin').toBeGreaterThan(0);
    expect(ESCAPE, 'the escape time holds a tick').toBeGreaterThan(0);
  });

  describe.each(RIDES)('$form, $name', ({ seed, strong, form }) => {
    it('the fight is ridden from its first tick to its end, and it loses a fifth of its health', () => {
      const r = rideOf(seed, strong);
      expect(r.fought, 'the fight came').toBeGreaterThanOrEqual(0);
      expect(r.over, 'the fight ended by the loop\'s own word').not.toBe('');
      expect(r.fifths, `${form}: fifths of its health lost`).toBeGreaterThan(0);
    });

    it('the escape bar never stops for it: from its first fall it falls by one each tick, and is empty runner.escape_s after (l.198, l.199)', () => {
      const r = rideOf(seed, strong);
      expect(r.barFirst, 'the bar as the fight first says it, in ticks').toBe(ESCAPE);
      expect(r.fell, 'the bar fell').toBeGreaterThanOrEqual(0);
      expect(r.stood, 'ticks the bar stood or leapt').toEqual([]);
      expect(r.empty, 'the bar came empty').toBeGreaterThanOrEqual(0);
      expect(r.empty - r.fell + 1, 'ticks from its first fall to its emptying').toBe(ESCAPE);
    });

    it('it is always hittable: no longer out of reach than horsethief.unreachable_max_s (l.198, LR63)', () => {
      const r = rideOf(seed, strong);
      expect(r.hittable, 'ticks read').toBeGreaterThanOrEqual(ESCAPE);
      expect(r.unreachable, 'the longest run of ticks it could not be hit').toBeLessThanOrEqual(UNREACHABLE);
    });

    it('each fifth of its health lost lays horsethief.spill.pouches pouches and horsethief.spill.coins coins; a thump lays horsethief.coffer_thump.coins coins; nothing else lays one (l.198, l.190)', () => {
      const r = rideOf(seed, strong);
      const rows = read(r);
      expect(rows.filter((l) => l.fifths > 0).length, 'ticks of a fifth read').toBeGreaterThan(0);
      if (!strong) expect(r.laid.filter((l) => l.thumps > 0), 'the plain form has no Coffer Swing').toEqual([]);
      for (const l of rows) {
        const what = `tick ${l.tick - r.fought} of the fight, ${l.fifths} fifths, ${l.thumps} thumps`;
        const due = { pouches: l.fifths * SPILL.pouches + l.thumps * THUMP.pouches, coins: l.fifths * SPILL.coins + l.thumps * THUMP.coins };
        expect(l.fieldHeld + due.pouches + due.coins, `${what}: the field holds each new thing as its own`).toBeLessThanOrEqual(FIELD_CAP);
        expect(l.pouches, `${what}: the gold of each new pouch`).toEqual(Array.from({ length: due.pouches }, () => POUCH.gold));
        expect(l.coins, `${what}: the gold of each new coin`).toEqual(Array.from({ length: due.coins }, () => COIN.gold));
      }
      // Every fifth lost fell on a tick that is read, so the loop above held each of them: the fifths of the ticks READ are the fifths lost.
      expect(rows.reduce((n, l) => n + l.fifths, 0), 'the fifths of the ticks read (a fifth lost on a tick another body died is not read)').toBe(r.fifths);
    });

    it('the fifths and the thumps all count toward runner.trail_gold_cap: the fight\'s own count is their gold (l.198)', () => {
      const r = rideOf(seed, strong);
      const due = r.laid.reduce((n, l) => n + l.fifths * goldOf(SPILL) + l.thumps * goldOf(THUMP), 0);
      expect(due, 'gold was due').toBeGreaterThan(0);
      expect(r.spilt, 'the gold the fight counts as spilled').toBe(due);
      expect(r.spilt, 'under the cap').toBeLessThanOrEqual(CAP);
    });
  });

  it('a Coffer Swing\'s thump is ridden in the stronger form', () => {
    const thumps = RIDES.filter((x) => x.strong).map((x) => read(rideOf(x.seed, x.strong)).filter((l) => l.thumps > 0).length);
    for (const n of thumps) expect(n, `thumps read, ride by ride: ${thumps.join(', ')}`).toBeGreaterThan(0);
  });
});
