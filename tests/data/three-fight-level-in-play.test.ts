// THE FIRST LEVEL OF THREE FIGHTS, MEASURED IN PLAY against the data's own views and settings.
//
// tests/data/first-level-end-in-play.test.ts rides the game's first level whole: two fights, both killed by
// a knight who stands. This test rides the first level of the same land that holds more fights than the
// first (found by the view of `boss_times_s`, not typed), whole, once, and asks the same of it, and what the
// first level cannot show: a fight that ends with no kill. On Dec 7, 2026 its second fight is a Runner, and
// a knight who stands does not catch it (game-plan/BALANCE.md l.407, "Runner that escapes (LR32)": "after
// 30 s of live fight (`runner.escape_s`) it leaves ... no chest and no gold pile"):
//   the fights (`data.level(id).fights`): each one's warning is sent with the wave clock on its time and
//     names its card, in the list's order; each ends once, by a kill or by an escape; the last is killed and
//     alone says it is the last; the run ends as a clear;
//   the chests of the fights (game-plan/ENEMIES-behaviours.md l.697: "Middle boss kills each pay a chest; a
//     Runner that escapes is not a kill. The clear pays its bonus, not a closing chest"): one chest is
//     dropped on the tick of each kill but the last, none on the tick of an escape;
//   the chests of a clear (game-plan/BALANCE.md l.55, "Chests per clear": "The spine's count: 5 elites plus
//     middle bosses"; game-plan/BALANCE-build.md l.128: "Each eligible killed elite and middle boss, not the
//     last boss"): no more chests are dropped than the level has elites and fights before its last;
//   the elites (`eliteTimesS`) and the quarter marks (`quarterBonusMarksS`): each with the wave clock on its
//     time, and no other;
//   the events (`ev_<kind>_first_s`, `ev_min_gap_s`, `ev_boss_clear_s`, game-plan/BALANCE.md l.323 to
//     l.330): none before its kind's first time, none nearer the one before it than the gap, none inside the
//     clear time before the warning still to come;
//   the gold (game-plan/BALANCE.md l.391 to l.403): banked is the sum of the lines and what the end says;
//     `quarter_bonus` times the marks, `clear_bonus`, `first_clear_bonus` (the start says the level was not
//     cleared before), and `boss_gold_pile` times the fights KILLED (an escape pays no pile), each times
//     what gold is multiplied by (`land_gold_step` and the rider's Gold gain, read at every step);
//   the gems (game-plan/BALANCE.md l.947, "Experience per kill"; game-plan/BALANCE-build.md l.126; watched
//     and asked by tests/data/gems-asked.ts, which says at its head what is asked of each kind of step): at
//     every step of live play the experience on the ground, with what was told collected, moves by the
//     setting of each body he killed and by nothing else; and what the first level cannot show, the step a
//     Runner escapes (game-plan/BALANCE.md l.407: "the ring breaks into gems worth 0.75 of a level
//     (`runner.escape_payout_levels`"): it lays that setting times the cost of the level he stands at, the
//     cost as the plan's model printed it (game-plan/model/balance_model_output.txt l.5);
//   the health a body comes with (game-plan/BALANCE.md l.236 to l.240, l.939, l.940, l.959; kept and asked
//     by tests/data/health-asked.ts, which says at its head what is asked of each kind of body): its class's
//     setting times the clock's, the level's and the land's factor, and what the first level cannot show: a
//     level's factor that is no 1, a body of every regular class, and an elite that withdraws at a warning
//     and returns (game-plan/ENEMIES-bosses.md l.70: "each keeping its own health") with the full health
//     and the health it withdrew with, not grown anew;
//   the hits on him (game-plan/BALANCE.md l.87 to l.93, l.242, l.936; asked by tests/data/hits-asked.ts,
//     which says at its head what is asked and on which lands): every hit, whoever struck, carries its
//     class's setting (`graze`, `hit`, `heavy`, `crushing`) times the level's and the land's step of damage
//     (`level_dmg_step`, `land_dmg_step`), which on this level is no 1.
//
// THE BED: the game's own first start laid on that level, kept alive (CONTRACT 3, RunStart.keptAlive), the
// real modules, a knight who gives no steer, an overlay answered as the test bed's rider does
// (tests/sim/integration/bed.ts, EveryTickRider). One seed, the test's own: some fifty thousand ticks.
//
// NOT held here, MEASURED on Dec 7, 2026 and printed by the test: how long each fight takes a knight who
// stands (53.2 s, an escape 36.5 s after its warning, 123.3 s), the gold banked (916), the chests dropped
// (4; the level has 5 elites and 2 fights before its last, and the plan's 7 is the expected rider's, the
// riders' table's to judge). A knight who steers. What a screen shows. Of the gems: 64 kills of a called
// body that paid nothing, 99 steps in which a body gone by no kill of his laid 342 in all, 8 steps not asked
// (a body that came and was killed inside one step), the escape's 160.50 (0.75 of level 13's 214).
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { bossTimesS, eliteTimesS, quarterBonusMarksS, settingNumber, settings, views } from '../../src/data/index';
import { buildData, firstRideStart, levelId } from '../../src/sim/contract/index';
import type { EndRoute, Gold, RunEnd, RunStart, SimEvent } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { buildModules, createSim } from '../../src/sim/index';
import { EveryTickRider } from '../sim/integration/bed';
import { GemWatch, askGems, gemsTold } from './gems-asked';
import type { GemStep } from './gems-asked';
import { HealthWatch, askHealth, healthTold } from './health-asked';
import type { Born } from './health-asked';
import { askHits, hitsTold } from './hits-asked';
import { KnightWatch, askKnight, knightTold } from './knight-asked';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This runs the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
/** The seed ridden: the test's own, no number of the game. */
const SEED = 1;
/** The contract's word for a level won (src/sim/contract/types.ts, EndRoute): tsc holds it to that list. */
const WON: EndRoute = 'clear';

type Of<T extends SimEvent['type']> = Extract<SimEvent, { type: T }>;
/** An event with the wave clock as it stood when the event was sent. */
interface Stamped<E extends SimEvent = SimEvent> { e: E; wave: number }
const of = <T extends SimEvent['type']>(events: readonly Stamped[], type: T): Stamped<Of<T>>[] =>
  events.filter((s): s is Stamped<Of<T>> => s.e.type === type);

const S = settings as unknown as Record<string, { value: unknown } | undefined>;

describe('the first level of three fights comes to its end where the data says, in play', () => {
  const data = buildData();
  const first = data.level(firstRideStart(data).level);
  // The level ridden: the lowest number the view of boss_times_s gives more fights than the first level's.
  const more = views.bossTimes.rows.filter((r) => r.times_s.length > bossTimesS(first.level).length).flatMap((r) => r.levels);
  const start = { ...firstRideStart(data), level: levelId({ land: first.land, level: Math.min(...more) }), keptAlive: true } as RunStart;
  const level = data.level(start.level);
  const fights = level.fights;
  const seconds = (ticks: number): string => (ticks / ticksOf(1)).toFixed(1);

  /** The one ride, kept: every event, each with the wave clock of its step; the end; the gold; the least and the most the gold was multiplied by. */
  interface Ride { events: Stamped[]; end: RunEnd | null; gold: Gold; least: number; most: number; gems: GemStep[]; born: Born[]; knight: KnightWatch }
  let kept: Ride | null = null;
  function ride(): Ride {
    if (kept) return kept;
    const sim = createSim(start, SEED, 'computer', buildModules());
    const state = sim.state;
    const answers = new EveryTickRider(SEED);
    const events: Stamped[] = [];
    // The cap: the fights and the overlays move no wave clock, so the steps outrun the level's length, and
    // never threefold.
    const cap = ticksOf(level.lengthS) * 3;
    // What a gold amount is multiplied by at earning (src/sim/field/index.ts, credit): the land's factor
    // and the rider's Gold gain, read at every step.
    const land = 1 + settingNumber('land_gold_step') * (state.meta.level.land - 1);
    let least = land * state.build.derived.goldMult;
    let most = least;
    // The experience on the ground, watched step by step (tests/data/gems-asked.ts).
    const watch = new GemWatch(state);
    // The health each body comes with, kept as it comes (tests/data/health-asked.ts).
    const health = new HealthWatch(state);
    // The knight's own health, watched step by step (tests/data/knight-asked.ts).
    const knight = new KnightWatch(state);
    for (let steps = 0; state.run.end === null && steps < cap; steps += 1) {
      watch.before();
      knight.before();
      const report = sim.step(state.run.overlay !== null ? answers.inputs(state) : [{ type: 'steer', x: 0, y: 0 }]);
      watch.after(report.events);
      health.after(report.events);
      knight.after(report.events);
      for (const e of report.events) events.push({ e, wave: state.clock.wave });
      const by = land * state.build.derived.goldMult;
      if (by < least) least = by;
      if (by > most) most = by;
    }
    kept = { events, end: state.run.end, gold: state.gold, least, most, gems: watch.steps, born: health.born, knight };
    return kept;
  }

  it('ends as a clear, and banks the sum of its gold lines', () => {
    const { events, end, gold } = ride();
    expect(end).not.toBeNull();
    expect(end!.route).toBe(WON);
    const ended = of(events, 'runEnded');
    expect(ended.length).toBe(1);
    expect(ended[0]!.e.route).toBe(end!.route);
    const sum = Object.values(gold.lines).reduce((a, b) => a + b, 0);
    console.log(`level ${level.level} whole, seed ${SEED}: a clear at ${seconds(end!.tick)} s of the world's clock, ${gold.banked} gold banked (${Object.entries(gold.lines).map(([k, v]) => `${k} ${v}`).join(', ')}); ${of(events, 'handOpened').length} cards, ${of(events, 'chestOpened').length} chests opened of ${of(events, 'chestDropped').length} dropped`);
    expect(gold.banked).toBeGreaterThan(0);
    expect(gold.banked).toBe(sum);
    expect(end!.bankedGold).toBe(gold.banked);
    expect(ended[0]!.e.bankedGold).toBe(gold.banked);
  }, RUNS_THE_LOOP_MS);

  it('pays the quarter marks, the clear, the first clear and the fights by their settings', () => {
    const { gold, least, most } = ride();
    console.log(`level ${level.level} whole, seed ${SEED}: gold was multiplied by ${least} at the least and ${most} at the most`);
    /** The line is the raw gold times what gold was multiplied by: exact where that never moved. */
    const pays = (line: string, raw: number): void => {
      expect(raw, line).toBeGreaterThan(0);
      expect(gold.lines[line], line).toBeGreaterThanOrEqual(raw * least);
      expect(gold.lines[line], line).toBeLessThanOrEqual(raw * most);
    };
    const marks = quarterBonusMarksS(level.lengthS);
    expect(gold.quarters).toBe(marks.length);
    pays('quarter_bonus', marks.length * settingNumber('quarter_bonus'));
    pays('clear_bonus', settingNumber('clear_bonus'));
    pays('first_clear_bonus', settingNumber('first_clear_bonus'));
    expect(start.clearedBefore).toBe(false);
    pays('boss_gold_pile', of(ride().events, 'bossKilled').length * settingNumber('boss_gold_pile'));
  }, RUNS_THE_LOOP_MS);

  it('drops no more chests than the level has elites and fights before its last', () => {
    const { events } = ride();
    const dropped = of(events, 'chestDropped').length;
    const most = eliteTimesS(level.level).length + fights.filter((f) => !f.last).length;
    console.log(`level ${level.level} whole, seed ${SEED}: ${dropped} chests dropped, ${of(events, 'chestOpened').length} opened; the level has ${eliteTimesS(level.level).length} elites and ${fights.length} fights`);
    expect(dropped).toBeGreaterThan(0);
    expect(dropped).toBeLessThanOrEqual(most);
  }, RUNS_THE_LOOP_MS);

  it('warns of each fight with the wave clock on its time, ends each once by a kill or an escape, and drops a boss\'s chest at every kill but the last and at no escape', () => {
    const { events } = ride();
    const warnings = of(events, 'bossWarning');
    const kills = of(events, 'bossKilled');
    const escapes = of(events, 'bossEscaped');
    expect(fights.length).toBeGreaterThan(first.fights.length);
    expect(warnings.map((w) => ({ fight: w.e.fight, card: w.e.card, wave: w.wave }))).toEqual(fights.map((f, i) => ({ fight: i, card: f.card, wave: ticksOf(f.atS) })));
    const chestTicks = of(events, 'chestDropped').map((c) => c.e.tick);
    const told: string[] = [];
    for (const [i, f] of fights.entries()) {
      const killed = kills.filter((k) => k.e.fight === i);
      const escaped = escapes.filter((x) => x.e.fight === i);
      expect(killed.length + escaped.length, f.card).toBe(1);
      const end = killed[0] ?? escaped[0]!;
      expect(end.e.card, f.card).toBe(f.card);
      // The wave clock stood still from the warning to the fight's end.
      expect(end.wave, f.card).toBe(ticksOf(f.atS));
      told.push(`${f.card} warned at ${seconds(warnings[i]!.e.tick)} s and ${killed.length ? 'killed' : 'escaped'} at ${seconds(end.e.tick)} s of the world's clock (${seconds(end.e.tick - warnings[i]!.e.tick)} s)`);
      if (killed[0]) expect(killed[0].e.last, f.card).toBe(f.last);
      if (f.last) expect(killed.length, f.card).toBe(1);
      const chests = chestTicks.filter((t) => t === end.e.tick).length;
      expect(chests, f.card).toBe(killed.length === 1 && !f.last ? 1 : 0);
    }
    console.log(`level ${level.level} whole, seed ${SEED}: ${told.join('; ')}`);
  }, RUNS_THE_LOOP_MS);

  it('brings each elite and each quarter mark with the wave clock on its time, and no other', () => {
    const { events } = ride();
    expect(of(events, 'eliteArrived').map((e) => e.wave)).toEqual(eliteTimesS(level.level).map((s) => ticksOf(s)));
    expect(of(events, 'quarterReached').map((q) => q.wave)).toEqual(quarterBonusMarksS(level.lengthS).map((s) => ticksOf(s)));
  }, RUNS_THE_LOOP_MS);

  it('starts no event before its kind\'s first time, nearer the one before it than ev_min_gap_s, or inside ev_boss_clear_s before the warning to come', () => {
    const { events } = ride();
    const started = of(events, 'eventStarted');
    const warnings = of(events, 'bossWarning');
    expect(started.length).toBeGreaterThan(0);
    console.log(`level ${level.level} whole, seed ${SEED}: events (wave clock): ${started.map((s) => `${s.e.kind} ${seconds(s.wave)}`).join(', ')}`);
    const firstOf = new Map<string, number>();
    for (const s of started) if (!firstOf.has(s.e.kind)) firstOf.set(s.e.kind, s.wave);
    let asked = 0;
    for (const [kind, wave] of firstOf) {
      // The kind's own first time, by the setting named after it; a kind the plan gives no such time is not asked.
      const first = S[`ev_${kind}_first_s`]?.value;
      if (typeof first !== 'number') continue;
      asked += 1;
      expect(wave, kind).toBeGreaterThanOrEqual(ticksOf(first));
    }
    expect(asked).toBeGreaterThan(1);
    const gap = ticksOf(settingNumber('ev_min_gap_s'));
    for (let i = 1; i < started.length; i += 1) {
      expect(started[i]!.e.tick - started[i - 1]!.e.tick, `${started[i - 1]!.e.kind} then ${started[i]!.e.kind}`).toBeGreaterThanOrEqual(gap);
    }
    const clear = ticksOf(settingNumber('ev_boss_clear_s'));
    for (const s of started) {
      // The warning still to come when the event starts: the first one sent after it.
      const next = warnings.find((w) => w.e.tick > s.e.tick);
      if (next) expect(next.wave - s.wave, `${s.e.kind} at ${seconds(s.wave)} s`).toBeGreaterThanOrEqual(clear);
    }
  }, RUNS_THE_LOOP_MS);

  it('lays for each body he kills a gem of its own setting, and for each escape runner.escape_payout_levels of a level', () => {
    const { events, gems } = ride();
    // Every step is asked by tests/data/gems-asked.ts (askGems), which says at its head what is asked of each kind of step.
    const tally = askGems(gems);
    expect(tally.exact).toBeGreaterThan(0);
    expect(tally.settlingSteps).toBeGreaterThan(0);
    expect(tally.settled).toBeCloseTo(0, 6);
    // Every escape the ride told is asked: none fell past the end of the model's list of levels.
    expect(tally.escapes.length).toBe(of(events, 'bossEscaped').length);
    // Every death of a boss that is not the level's last is asked its shower of gems (row O2979).
    expect(tally.showers.length).toBe(of(events, 'bossKilled').filter((k) => !k.e.last).length);
    console.log(`three-fight level whole, seed ${SEED}: the gems: ${gemsTold(tally)}`);
  }, RUNS_THE_LOOP_MS);

  it('lets every hit on him carry its class\'s setting times the level\'s and the land\'s step of damage, whoever struck', () => {
    const { events } = ride();
    // Every hit is asked by tests/data/hits-asked.ts (askHits), which says at its head what is asked and on which lands.
    const tally = askHits(of(events, 'riderHit').map((h) => ({ wave: h.wave, class: h.e.class, raw: h.e.raw, attack: h.e.attack })), level);
    console.log(`three-fight level whole, seed ${SEED}: the hits: ${hitsTold(tally)}`);
    // A knight who stands is hit: every hit the ride told is asked.
    expect(of(events, 'riderHit').length).toBeGreaterThan(0);
    expect([...tally.names.values()].reduce((a, b) => a + b, 0)).toBe(of(events, 'riderHit').length);
    // Of use on this level: it is no first level of its land, so the level's step makes more than 1.
    expect(tally.factor).toBeGreaterThan(1);
  }, RUNS_THE_LOOP_MS);

  it('moves his health by nothing but the hits and the heals it tells, each hit taking what the plan\'s formula gives and each kind of heal within its cap', () => {
    const { events, knight } = ride();
    // The account is asked by tests/data/knight-asked.ts (askKnight), which says at its head what is asked.
    const tally = askKnight(knight, start.keptAlive === true);
    console.log(`three-fight level whole, seed ${SEED}: the knight: ${knightTold(tally)}; ${knight.steps.length} steps touched his health, ${knight.quiet} did not`);
    expect(tally.hits).toBe(of(events, 'riderHit').length);
    expect([...tally.heals.values()].reduce((a, h) => a + h.count, 0)).toBe(of(events, 'riderHealed').length);
    expect(tally.hits).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  it('brings each body with its class\'s health times the clock\'s, the level\'s and the land\'s factor, an elite with its share of hp_elite, and a returned elite with what it withdrew with', () => {
    const { events, born } = ride();
    // Every body is asked by tests/data/health-asked.ts (askHealth), which says at its head what is asked of each kind.
    const tally = askHealth(born, level);
    console.log(`three-fight level whole, seed ${SEED}: the health: ${healthTold(tally)}`);
    expect([...tally.names.values()].reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
    // Every elite the ride told arrived is asked, and every one it told returned.
    const shared = [...tally.shared.values()].reduce((a, b) => a + b, 0);
    expect(shared + tally.unshared).toBe(of(events, 'eliteArrived').length);
    expect(tally.returns).toBe(of(events, 'eliteReturned').length);
    // Of use on this level: it is no first level of its land, so the level's factor is no 1, and the clock's grew.
    expect(level.level).toBeGreaterThan(first.level);
    expect(tally.most).toBeGreaterThan(tally.least);
  }, RUNS_THE_LOOP_MS);
});
