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
//     lesser of its most health times the first share of `keg_large_hit_by_class` and that pair's cap, and
//     more only up to the cap. ROW O3914 (the lead's ruling pr349 of Dec 14, 2026, 10:29 AM MT), by what
//     the body shows of Rot (the contract's Enemy.shown, E14) before the step and after it: one that shows
//     none at both takes that amount itself; one that shows it at both takes at the least that amount
//     with its share raised by `status_rot_damage_taken`, and the cap at the most; and one hit at the least
//     is the pair's own, or the pair's raised by that norm on a body that showed Rot at both. ROW O3945 (the
//     lead's cap112 (2)): an elite a Keg hits that the watch does not count (it lay on the view's edge or
//     outside it, or could not be aimed at) and that shows no Rot at both takes that amount itself too; and
//     of the rides ridden one hit at the least was asked that amount on an elite with no Rot at both, counted
//     or not, and one at the least was the pair's raised on a counted body that showed Rot at both;
//   the Phial: every regular body well inside the view after the step it is taken neither moves nor attacks
//     (the contract's Enemy.stunUntil) for `phial_freeze_s` of the world's clock at the least; the field's
//     one event of the freeze's end comes `phial_freeze_s` after a touch, once for each touch that no later
//     touch overtook;
//   the Horn: every gem that lay well inside the view before the step it is taken is off the ground within
//     the test's own bound of the world's clock;
//   the caps: never more Kegs, Phials or Horns lying than `keg_field_cap`, `phial_field_cap`,
//     `horn_field_cap`.
// "Well inside" and "well outside" are the view of the step before, drawn in or out by the test's own
// margin: the view moves with the knight inside the step, so a body on its edge is asked nothing, but for
// an elite a Keg did hit (ROW O3945 above): how much it took, never that it was hit.
//
// THE BED: the plan's rider with no upgrade and the one with every upgrade, by the riders' own start and
// mind, read and not changed (bots/riders.ts riderStart, bots/policy.ts makeMind and decide), kept alive
// (CONTRACT 3, RunStart.keptAlive: a test rider's start), the real modules. The words of the three items
// are the field's own list (PICKUP of src/sim/field/index.ts).
//
// THE SEEDS: every ask rides the first seed of the test's own list. Whether a Keg is taken while an elite
// stands on the screen is the ride's luck and no rule of the game: on the landed main c1274b26 (Dec 7, 2026)
// seeds 2 and 3 brought one and seeds 1 and 4 none (MEASURED), where the tree before brought one on seed 1.
// So the Keg's ask rides on through the list, a ride at a time behind the first seed, until a Keg met an
// elite, one hit was asked the pair's own on an elite with no Rot at both and one was a raised exact hit
// (ROW O3945), and is red where the list brought not all three. The Phial's and the Horn's ask ride on a
// seed at a time while no Phial met a regular body and no Horn a gem; on that main the first seed brings
// each its own.
//
// ROT ON A KEG'S HIT, ROW O3914. The plan: game-plan/BALANCE-build.md l.124, the Powder Keg ("Rot can
// amplify up to the same listed HP cap"), and l.90, Rot ("`status_rot_damage_taken` ... extra damage taken
// ... All non-scripted damage gains the strongest unexpired bonus ... The evolved Flail's larger weapon row
// replaces the normal bonus"). So a raised hit is the plan's own, and that a ride must bring a plain one is
// more than the plan says: at the tip of the tenth round (Dec 14, 2026) every Keg's hit on a counted body
// was a raised one (MEASURED by the data builder: three hits, each the pair's share raised by the norm). The
// last count of use takes a raised hit beside a plain one, and is paid by two asks that ask more than before:
// EXACTLY the pair's on a body with no Rot (a band before), and the raise at the least on one with Rot (the
// plain amount was let by before). The larger row of the evolved Flail is why the raise is a least and no
// exact amount. A body that left the list within the step has no reading after it, and one whose two
// readings differ took or lost its Rot within the step: both are held to the band as before, and are no
// RAISED hit of use; a hit on one that is exactly the pair's own counts as a plain one, as it did before.
// ROW O3945: the two last asks of use want each, a hit asked the pair's own on an elite with no Rot at both
// AND a raised exact hit. That is the luck of the ride and no rule of the game; it is asked by the lead's
// cap112 (2), "give that ask a body in its proof and a made fault, or strike it": in the proof of the cure
// a2a9318a every counted elite showed Rot, so the ask of the pair's own bit nothing. MEASURED Dec 16, 2026
// on the tree of this piece, by six rides of the list's three seeds: ONE ride alone, the rider with no
// upgrade on the first seed, brought a hit on an elite with no Rot at both, on a body the watch did not
// count; the counted elites, three, all showed Rot. Where the sim, the data or the riders move, that body
// may not be met, and the case is then red at that last ask behind every ride of the list with no fault of
// the game.
// THE PLAIN CASE AS A TEST OF ITS OWN, on made bodies, is tests/sim/field/keg-rot.test.ts (a body that
// shows no status, or every status but Rot, takes the plain hit; the raise on each of the four classes;
// the cap).
//
// NOT held here: the giant's, the boss's and the lord's pair of the Keg (none met one), how large the Rot
// on a body is (the weapons' own bag), that the two readings stand for the instant of the hit, of an elite
// outside the watch's count that a Keg hits it at all and that it takes one hit alone,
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
import type { EnemyForm, RunStart, ShownStatus, Vec } from '../../src/sim/contract/index';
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
/** The status a Keg's hit is raised by, a word of the contract's list (src/sim/contract/types.ts, SHOWN_STATUSES): tsc holds it to that list. */
const ROT: ShownStatus = 'rot';
/** The whole of a share, to which Rot's norm is added: the test's own arithmetic, no number of the game. */
const WHOLE = 1;

/** A body as it stood before a step; `rot`: whether it showed Rot then (Enemy.shown, E14). */
interface Stood { id: number; form: EnemyForm; maxHp: number; targetable: boolean; inside: boolean; near: boolean; rot: boolean }
/** `rotAfter`: the bodies still in the list after the step that show Rot then. */
interface Keg { wave: number; stood: Stood[]; goneAfter: Set<number>; rotAfter: Set<number>; killedByNone: number[]; hits: { id: number; amount: number }[] }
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
        rot: (e.shown ?? []).includes(ROT),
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
            rotAfter: new Set(state.enemies.filter((x) => !x.gone && (x.shown ?? []).includes(ROT)).map((x) => x.id)),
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
    // l.90: the norm of the extra damage a body with Rot takes, read by its name.
    const norm = settingNumber('status_rot_damage_taken');
    let taken = 0;
    let killed = 0;
    let elites = 0;
    // The hits of use on counted bodies: the pair's own, and the pair's raised by the norm on a body that showed Rot before and after.
    let plainExact = 0;
    let raisedExact = 0;
    // ROW O3945: the hits that were asked the pair's own, each on an elite that showed no Rot before and after, counted by the watch or not.
    let plainAsked = 0;
    for (const [n, [who, seed]] of RIDES.entries()) {
      if (n >= RIDERS.length && killed > 0 && plainExact + raisedExact > 0 && plainAsked > 0 && raisedExact > 0) break;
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
          // ROW O3914, the two asks that pay the count below. What the body showed of Rot before the step and after it:
          const plain = Math.min(s.maxHp * share, most);
          const raised = Math.min(s.maxHp * share * (WHOLE + norm), most);
          const rotAtBoth = s.rot && k.rotAfter.has(s.id);
          const noneAtBoth = !s.rot && !k.goneAfter.has(s.id) && !k.rotAfter.has(s.id);
          // l.90, the bonus is Rot's alone: with no Rot shown at both, the pair's own and nothing over it.
          if (noneAtBoth) expect(Math.abs(hits[0]!.amount - plain), `${at}, body ${s.id} shows no Rot before and after: the pair's own, ${plain}, and it took ${hits[0]!.amount}`).toBeLessThanOrEqual(1e-9);
          // l.124 and l.90, Rot amplifies up to the cap: with Rot shown at both, the raise by the norm at the least (the cap is asked above).
          if (rotAtBoth) expect(hits[0]!.amount, `${at}, body ${s.id} shows Rot before and after: the pair's raised by status_rot_damage_taken at the least`).toBeGreaterThanOrEqual(raised - 1e-9);
          elites += 1;
          if (noneAtBoth) plainAsked += 1;
          if (Math.abs(hits[0]!.amount - plain) <= 1e-9) plainExact += 1;
          else if (rotAtBoth && Math.abs(hits[0]!.amount - raised) <= 1e-9) raisedExact += 1;
        }
        // ROW O3945 (the lead's cap112 (2)). l.90 holds of every elite a Keg hits, counted above or not: one the watch
        // does not count (it stood at the view's edge, or could not be aimed at) and that showed no Rot before the step
        // and after it takes the pair's own and nothing over it. How many hits a body takes is asked of the counted alone.
        for (const h of k.hits) {
          const s = k.stood.find((b) => b.id === h.id);
          if (s === undefined || !ELITES.includes(s.form) || (s.inside && s.targetable)) continue;
          if (s.rot || k.goneAfter.has(s.id) || k.rotAfter.has(s.id)) continue;
          const plain = Math.min(s.maxHp * share, most);
          expect(Math.abs(h.amount - plain), `${at}, body ${s.id}, outside the watch's count, shows no Rot before and after: the pair's own, ${plain}, and it took ${h.amount}`).toBeLessThanOrEqual(1e-9);
          plainAsked += 1;
        }
      }
      console.log(`first level, rider ${who}, seed ${seed}: ${kegs.length} Kegs taken at ${kegs.map((k) => seconds(k.wave)).join(', ')} s; ordinary bodies well inside the view and killed ${kegs.map((k) => k.stood.filter((s) => s.inside && s.targetable && !LARGE.includes(s.form)).length).join(', ')}; the Keg's hits ${kegs.flatMap((k) => k.hits.map((h) => `${h.amount.toFixed(3)} of ${k.stood.find((s) => s.id === h.id)?.maxHp.toFixed(3)} (Rot shown before: ${k.stood.find((s) => s.id === h.id)?.rot === true ? 'yes' : 'no'}, after: ${k.goneAfter.has(h.id) ? 'gone' : k.rotAfter.has(h.id) ? 'yes' : 'no'})`)).join(', ') || 'none'}`);
    }
    // The proof's two counts (pr349 (3)(c)).
    console.log(`first level, the Keg's hits on counted bodies (an elite well inside the view) over the rides ridden: ${elites} counted; ${plainExact} plain exact hits (the pair's own); ${raisedExact} raised exact hits (the pair's raised by status_rot_damage_taken = ${norm} on a body that showed Rot before and after the step); ${plainAsked} hits asked the pair's own on an elite that showed no Rot before and after, counted or not`);
    // The rides are of use only if a Keg was taken with bodies on the screen, and one of some seed met an elite.
    expect(taken).toBeGreaterThan(0);
    expect(killed).toBeGreaterThan(0);
    expect(elites).toBeGreaterThan(0);
    // More than the pair's hit is Rot's alone (l.124, l.90): one hit at the least is the pair's own, or the
    // pair's raised by the norm on a body that showed Rot before and after (ROW O3914: the one count that
    // gives ground, paid by the two asks above; the plain case on made bodies is tests/sim/field/keg-rot.test.ts).
    expect(plainExact + raisedExact).toBeGreaterThan(0);
    // ROW O3945: each of the two asks above met a body. The ask of the pair's own bit nothing in the proof of the cure
    // a2a9318a (every counted elite showed Rot); it is given the elites a Keg hits outside the watch's count, and the
    // rides go on, a ride at a time, until one such hit and one raised exact hit are met.
    expect(plainAsked).toBeGreaterThan(0);
    expect(raisedExact).toBeGreaterThan(0);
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
