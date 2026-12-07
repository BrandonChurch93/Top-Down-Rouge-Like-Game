// The Powder Keg, the Stillwater Phial and the Rallying Horn in play, against the plan's rows.
//
// THE PLAN: game-plan/BALANCE-build.md l.118 ("Use one camera-viewport snapshot on contact for a screen
// effect ... A visible target or floor item is one whose gameplay collision shape intersects that
// rectangle"), l.123 ("Rallying Horn | Pull every visible floor XP gem to the rider, including merged gems.
// Pick them up as ordinary XP on arrival. ... | `horn_field_cap` = 2 reserved+loose."), l.124 ("Powder Keg |
// Kills visible ordinary enemies including helpers ... Against elite, giant, boss and lord respectively,
// `keg_large_hit_by_class` ..., pairs of max-HP share and HP cap. Send one pickup hit of `min(current_max_HP
// x share, HP cap)` ... | `keg_field_cap` = 2 reserved+loose."), l.125 ("Stillwater Phial | `phial_freeze_s`
// = 2.0 s nominal Freeze through ordinary Freeze immunity ... | `phial_field_cap` = 2 reserved+loose.").
//
// WHAT IS HELD, in the whole game and not in one module, on the first level ridden to its end by two of the
// plan's riders:
//   the Keg: every body that is no elite, giant, boss or part, that can be aimed at and whose circle lay
//     well inside the view before the step it is taken, is gone after that step; no body killed by no weapon
//     on that step lay well outside the view; an elite well inside takes one hit named the keg's, of the
//     lesser of its most health times the first share of `keg_large_hit_by_class` and that pair's cap (more
//     only up to the cap, and one such hit at the least is that amount itself);
//   the Phial: every regular body well inside the view after the step it is taken neither moves nor attacks
//     (the contract's Enemy.stunUntil) for `phial_freeze_s` of the world's clock at the least; the field's
//     one event of the freeze's end comes `phial_freeze_s` after a touch, once for each touch that no later
//     touch overtook;
//   the Horn: every gem that lay well inside the view before the step it is taken is off the ground within
//     the test's own bound of the world's clock;
//   the caps: never more Kegs, Phials or Horns lying than `keg_field_cap`, `phial_field_cap`,
//     `horn_field_cap`.
// "Well inside" and "well outside" are the view of the step before, drawn in or out by the test's own
// margin: the view moves with the knight inside the step, so a body on its edge is asked nothing.
//
// THE BED: the plan's rider with no upgrade and the one with every upgrade, by the riders' own start and
// mind, read and not changed (bots/riders.ts riderStart, bots/policy.ts makeMind and decide), kept alive
// (CONTRACT 3, RunStart.keptAlive: a test rider's start), the real modules. The words of the three items
// are the field's own list (PICKUP of src/sim/field/index.ts).
//
// THE SEEDS: every ask rides the first seed of the test's own list. Whether a Keg is taken while an elite
// stands on the screen is the ride's luck and no rule of the game: on the landed main c1274b26 (Dec 7, 2026)
// seeds 2 and 3 brought one and seeds 1 and 4 none (MEASURED), where the tree before brought one on seed 1.
// So the Keg's ask rides on through the list, a seed at a time, until a Keg met an elite, and is red only
// when no seed of the list brought one. The Phial's and the Horn's ask ride on the same way while no Phial
// met a regular body and no Horn a gem; on that main the first seed brings each its own.
//
// NOT held here: the giant's, the boss's and the lord's pair of the Keg (none met one), Rot on a Keg's hit,
// the Phial on an elite (the plan's half) and on a hard body, that a gem outside the screen is not pulled,
// the XP of a pulled gem, the reserved places of the caps, `drop_chances`. What a screen shows. No number,
// name or word of the game is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { levelFactsOf, weaponIdsByName } from '../../bots/command';
import { BUILD_FILE, MODEL_FILE, SYSTEMS_FILE, readCardScore, readRecipes } from '../../bots/plan';
import type { RiderName } from '../../bots/plan';
import { decide, makeMind } from '../../bots/policy';
import { riderStart } from '../../bots/riders';
import { settingNumber, settingNumbers } from '../../src/data/index';
import { buildData, firstRideStart } from '../../src/sim/contract/index';
import type { EnemyForm, RunStart, Vec } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { PICKUP } from '../../src/sim/field/index';
import { buildModules, createSim } from '../../src/sim/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This runs the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
// A ride on after the first seed is as long again: an ask may ride every later seed by both riders.
const RIDES_ON_MS = 600_000;
/** The seeds ridden, in their order: the test's own, no number of the game. The first is ridden for every ask. */
const SEEDS = [3, 2, 1];
const SEED = SEEDS[0]!;
/** How far, in L, the view of the step before is drawn in or out for "well inside" and "well outside": the test's own. */
const MARGIN_L = 1;
/** The world's seconds within which a Horn's gems are to be off the ground: the test's own bound, no number of the game. */
const HORN_WITHIN_S = 3;
/** The riders ridden: the plan's rider of no upgrade and of every upgrade (bots/plan.ts, RiderName). */
const RIDERS: RiderName[] = ['none', 'all'];
/** The contract's forms a Keg does not kill (src/sim/contract/types.ts, EnemyForm): tsc holds them to that list. */
const LARGE: EnemyForm[] = ['elite', 'namedElite', 'giant', 'boss', 'part'];
const ELITES: EnemyForm[] = ['elite', 'namedElite'];
const REGULAR: EnemyForm = 'regular';

/** A body as it stood before a step. */
interface Stood { id: number; form: EnemyForm; maxHp: number; targetable: boolean; inside: boolean; near: boolean }
interface Keg { wave: number; stood: Stood[]; goneAfter: Set<number>; killedByNone: number[]; hits: { id: number; amount: number }[] }
interface Phial { wave: number; tick: number; regulars: number; least: number }
interface Horn { wave: number; tick: number; gems: number[]; goneAt: number | null }

describe('the Keg, the Phial and the Horn do what the data says, in play', () => {
  const data = buildData();
  const id = firstRideStart(data).level;
  const level = data.level(id);
  const text = (file: string): string => readFileSync(join(__dirname, '..', '..', file), 'utf8');
  const seconds = (ticks: number): string => (ticks / ticksOf(1)).toFixed(1);

  interface Ride { kegs: Keg[]; phials: Phial[]; horns: Horn[]; ends: number[]; most: Record<string, number>; lastTick: number; ended: boolean }
  const kept = new Map<string, Ride>();
  function ride(who: RiderName, seed: number = SEED): Ride {
    const had = kept.get(`${who}|${seed}`);
    if (had) return had;
    const start: RunStart = { ...riderStart(who, { level: id, view: firstRideStart(data).view, modelWay: false, data }), keptAlive: true };
    const sim = createSim(structuredClone(start), seed, 'computer', buildModules());
    const state = sim.state;
    const mind = makeMind({
      data, seed, score: readCardScore(text(MODEL_FILE)).value,
      recipes: readRecipes(text(SYSTEMS_FILE), text(BUILD_FILE), weaponIdsByName(data)).value,
      modelWay: false, lord: levelFactsOf(id, data).lord,
    });
    const kegs: Keg[] = [];
    const phials: Phial[] = [];
    const horns: Horn[] = [];
    const ends: number[] = [];
    const most: Record<string, number> = { [PICKUP.keg]: 0, [PICKUP.phial]: 0, [PICKUP.horn]: 0 };
    /** Whether a circle reaches the view as it stands, drawn out (or, under 0, in) by a margin. */
    const inView = (p: Vec, radius: number, margin: number): boolean =>
      Math.abs(p.x - state.view.x) <= state.view.w / 2 + radius + margin && Math.abs(p.y - state.view.y) <= state.view.h / 2 + radius + margin;
    // The cap: the fights and the overlays move no wave clock, so the steps outrun the level's length, and
    // never threefold.
    const cap = ticksOf(level.lengthS) * 3;
    for (let step = 0; state.run.end === null && step < cap; step += 1) {
      const stood: Stood[] = state.enemies.filter((e) => !e.gone).map((e) => ({
        id: e.id, form: e.form, maxHp: e.maxHp, targetable: e.targetable,
        inside: inView(e.pos, e.radius, -MARGIN_L), near: inView(e.pos, e.radius, MARGIN_L),
      }));
      const gems = state.field.gems.filter((g) => inView(g.pos, 0, -MARGIN_L)).map((g) => g.id);
      const report = sim.step(decide(state, mind));
      const tick = state.clock.tick;
      for (const e of report.events) {
        if (e.type === 'freezeEnded') ends.push(tick);
        if (e.type !== 'pickupCollected') continue;
        if (e.kind === PICKUP.keg) {
          kegs.push({
            wave: state.clock.wave, stood,
            goneAfter: new Set(stood.filter((s) => !state.enemies.some((x) => x.id === s.id && !x.gone)).map((s) => s.id)),
            killedByNone: report.events.flatMap((x) => (x.type === 'enemyKilled' && x.weapon === null ? [x.id] : [])),
            hits: report.events.flatMap((x) => (x.type === 'enemyHit' && x.weapon === PICKUP.keg ? [{ id: x.id, amount: x.amount }] : [])),
          });
        }
        if (e.kind === PICKUP.phial) {
          const left = state.enemies.filter((x) => !x.gone && x.form === REGULAR && inView(x.pos, x.radius, -MARGIN_L)).map((x) => x.stunUntil - tick);
          phials.push({ wave: state.clock.wave, tick, regulars: left.length, least: Math.min(...left) });
        }
        if (e.kind === PICKUP.horn) horns.push({ wave: state.clock.wave, tick, gems, goneAt: null });
      }
      for (const h of horns) {
        if (h.goneAt === null && !h.gems.some((g) => state.field.gems.some((x) => x.id === g))) h.goneAt = tick;
      }
      for (const kind of Object.keys(most)) {
        const lying = state.field.pickups.filter((p) => p.kind === kind).length;
        if (lying > most[kind]!) most[kind] = lying;
      }
    }
    const made: Ride = { kegs, phials, horns, ends, most, lastTick: state.clock.tick, ended: state.run.end !== null };
    kept.set(`${who}|${seed}`, made);
    return made;
  }

  /** The rides in their order: the first seed by both riders, then the seeds after it. An ask rides on past the first seed, a ride at a time, only while it has met nothing to ask. */
  const RIDES: [RiderName, number][] = SEEDS.flatMap((seed) => RIDERS.map((who): [RiderName, number] => [who, seed]));

  it.each(RIDERS)('rides the first level to its end by the rider %s', (who) => {
    expect(ride(who).ended).toBe(true);
  }, RUNS_THE_LOOP_MS);

  it('a Keg kills every ordinary body well inside the view and none well outside, and hits an elite by the first pair of keg_large_hit_by_class', () => {
    const pairs = settingNumbers('keg_large_hit_by_class');
    const [share, most] = [pairs[0]!, pairs[1]!];
    let taken = 0;
    let killed = 0;
    let elites = 0;
    let exact = 0;
    for (const [n, [who, seed]] of RIDES.entries()) {
      if (n >= RIDERS.length && killed > 0 && exact > 0) break;
      const { kegs } = ride(who, seed);
      for (const k of kegs) {
        const at = `rider ${who}, seed ${seed}, the Keg of ${seconds(k.wave)} s`;
        taken += 1;
        const owed = k.stood.filter((s) => s.inside && s.targetable && !LARGE.includes(s.form));
        expect(owed.filter((s) => !k.goneAfter.has(s.id)).map((s) => s.id), at).toEqual([]);
        killed += owed.length;
        const far = new Set(k.stood.filter((s) => !s.near).map((s) => s.id));
        expect(k.killedByNone.filter((dead) => far.has(dead)), at).toEqual([]);
        for (const s of k.stood.filter((b) => b.inside && b.targetable && ELITES.includes(b.form))) {
          const hits = k.hits.filter((h) => h.id === s.id);
          expect(hits.length, at).toBe(1);
          expect(hits[0]!.amount, at).toBeGreaterThanOrEqual(Math.min(s.maxHp * share, most) - 1e-9);
          expect(hits[0]!.amount, at).toBeLessThanOrEqual(most + 1e-9);
          elites += 1;
          if (Math.abs(hits[0]!.amount - Math.min(s.maxHp * share, most)) <= 1e-9) exact += 1;
        }
      }
      console.log(`first level, rider ${who}, seed ${seed}: ${kegs.length} Kegs taken at ${kegs.map((k) => seconds(k.wave)).join(', ')} s; ordinary bodies well inside the view and killed ${kegs.map((k) => k.stood.filter((s) => s.inside && s.targetable && !LARGE.includes(s.form)).length).join(', ')}; the Keg's hits ${kegs.flatMap((k) => k.hits.map((h) => `${h.amount.toFixed(3)} of ${k.stood.find((s) => s.id === h.id)?.maxHp.toFixed(3)}`)).join(', ') || 'none'}`);
    }
    // The rides are of use only if a Keg was taken with bodies on the screen, and one of some seed met an elite.
    expect(taken).toBeGreaterThan(0);
    expect(killed).toBeGreaterThan(0);
    expect(elites).toBeGreaterThan(0);
    // More than the pair's hit is Rot's alone (l.124): one hit at the least is the pair's own.
    expect(exact).toBeGreaterThan(0);
  }, RIDES_ON_MS);

  it('a Phial stops every regular body well inside the view for phial_freeze_s, and the freeze\'s end is told that long after the touch', () => {
    const freeze = ticksOf(settingNumber('phial_freeze_s'));
    let taken = 0;
    let stopped = 0;
    for (const [n, [who, seed]] of RIDES.entries()) {
      if (n >= RIDERS.length && stopped > 0) break;
      const { phials, ends, lastTick } = ride(who, seed);
      for (const [i, p] of phials.entries()) {
        const at = `rider ${who}, seed ${seed}, the Phial of ${seconds(p.wave)} s`;
        taken += 1;
        if (p.regulars > 0) expect(p.least, at).toBeGreaterThanOrEqual(freeze);
        stopped += p.regulars;
        // The field's pick, read in src/sim/field/index.ts: a later touch inside the freeze lays it again, and it ends once.
        const next = phials[i + 1];
        const overtaken = next !== undefined && next.tick < p.tick + freeze;
        if (!overtaken && p.tick + freeze <= lastTick) expect(ends, at).toContain(p.tick + freeze);
      }
      for (const end of ends) expect(phials.map((p) => p.tick + freeze), `rider ${who}, seed ${seed}`).toContain(end);
      console.log(`first level, rider ${who}, seed ${seed}: ${phials.length} Phials taken at ${phials.map((p) => seconds(p.wave)).join(', ')} s; regular bodies well inside the view ${phials.map((p) => p.regulars).join(', ')}, the least of them stopped for ${phials.map((p) => (p.regulars > 0 ? seconds(p.least) : 'none')).join(', ')} s; ${ends.length} ends told, each ${seconds(freeze)} s of the world's clock after a touch`);
    }
    expect(taken).toBeGreaterThan(0);
    expect(stopped).toBeGreaterThan(0);
  }, RIDES_ON_MS);

  it('a Horn takes every gem well inside the view off the ground', () => {
    let taken = 0;
    let pulled = 0;
    for (const [n, [who, seed]] of RIDES.entries()) {
      if (n >= RIDERS.length && pulled > 0) break;
      const { horns, lastTick } = ride(who, seed);
      for (const h of horns) {
        const at = `rider ${who}, seed ${seed}, the Horn of ${seconds(h.wave)} s`;
        taken += 1;
        pulled += h.gems.length;
        if (h.goneAt === null) expect(lastTick - h.tick, at).toBeLessThan(ticksOf(HORN_WITHIN_S));
        else expect(h.goneAt - h.tick, at).toBeLessThanOrEqual(ticksOf(HORN_WITHIN_S));
      }
      console.log(`first level, rider ${who}, seed ${seed}: ${horns.length} Horns taken at ${horns.map((h) => seconds(h.wave)).join(', ')} s; gems well inside the view ${horns.map((h) => h.gems.length).join(', ')}, all off the ground after ${horns.map((h) => (h.goneAt === null ? 'the end' : seconds(h.goneAt - h.tick))).join(', ')} s of the world's clock`);
    }
    expect(taken).toBeGreaterThan(0);
    expect(pulled).toBeGreaterThan(0);
  }, RIDES_ON_MS);

  it('holds no more Kegs, Phials or Horns lying than their caps', () => {
    for (const who of RIDERS) {
      const { most } = ride(who);
      expect(most[PICKUP.keg], who).toBeLessThanOrEqual(settingNumber('keg_field_cap'));
      expect(most[PICKUP.phial], who).toBeLessThanOrEqual(settingNumber('phial_field_cap'));
      expect(most[PICKUP.horn], who).toBeLessThanOrEqual(settingNumber('horn_field_cap'));
      console.log(`first level, rider ${who}, seed ${SEED}: at most ${most[PICKUP.keg]} Kegs, ${most[PICKUP.phial]} Phials, ${most[PICKUP.horn]} Horns lying at once (caps ${settingNumber('keg_field_cap')}, ${settingNumber('phial_field_cap')}, ${settingNumber('horn_field_cap')})`);
    }
  }, RUNS_THE_LOOP_MS);
});
