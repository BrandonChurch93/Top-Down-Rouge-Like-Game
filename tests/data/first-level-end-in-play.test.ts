// THE FIRST LEVEL TO ITS END, MEASURED IN PLAY against the data's own views and settings.
//
// tests/data/first-level-beats-in-play.test.ts rides the game's first level to the warning of its first
// fight. This test rides it whole, once, and asks of everything the plan lays by a time or a count whether
// the whole game brings it where the data says. The wave clock stands still through a fight
// (game-plan/ENEMIES-behaviours.md l.697: "Pause the wave clock, spawn queue and elite attack clocks"), so
// after the first fight a time of the plan is a time of the wave clock and no longer of the world's:
//   the fights (`boss_times_s`, by the level's own list of the data, `data.level(id).fights`): each one's
//     warning is sent with the wave clock on its time and names its card, in the list's order; each is
//     killed, and the kill of the last alone says it is the last;
//   the chests of the fights (the same line: "Middle boss kills each pay a chest", "The clear pays its
//     bonus, not a closing chest"): a boss's chest is dropped on the tick of every kill but the last;
//   the elites (`elite_times_s`; the view `eliteTimesS`): each arrives with the wave clock on its time, in
//     order, and no other does;
//   the quarter marks (`quarter_bonus_marks`; the view `quarterBonusMarksS`): each is reached with the wave
//     clock on its time, and the run counts as many;
//   the events (`ev_<kind>_first_s`, `ev_min_gap_s`, `ev_boss_clear_s`, game-plan/BALANCE.md l.323 to
//     l.330): none starts before its kind's first time on the wave clock, none nearer the one before it than
//     the gap on the world's clock, none inside the clear time before the warning still to come;
//   the end and its gold (game-plan/BALANCE.md l.391 to l.403, "Where gold comes from, land 1"): the run
//     ends as a clear; the gold banked is the sum of the run's gold lines and is what the end says; the line
//     `quarter_bonus` is the setting times the marks, `clear_bonus` and `first_clear_bonus` are their
//     settings (a new player's first clear), `boss_gold_pile` is the setting times the fights; each times
//     the land's gold factor (`land_gold_step`, l.412: "Every amount is multiplied by the land's gold factor
//     ... Gold gain multiplies everything collected in the run") and the rider's Gold gain, which the ride
//     reads at every step and which stood at one from end to end on Dec 7, 2026;
//   the chests left closed (game-plan/GAME-PLAN-exact-rules.md l.63, D9: "At final clear a chest that never
//     opened pays its stored base chest gold"): the line of it is what the run's gold says was so paid, and
//     no less than the least gold of a chest (`chest_gold`) for each chest dropped and never opened;
//   the experience (game-plan/BALANCE.md l.354: "Experience curve (`experience_curve`) | XP for the next
//     level from level n"; the numbers of it as the plan's model printed them, game-plan/model/
//     balance_model_output.txt l.5, "XP needed for each level-up (level 1 to 30)"): after every step that
//     gives experience, all the experience the run has told (the event `xpGained`) is what the levels he
//     has left cost by that list and what he holds toward the next, and he never holds a level's whole cost;
//     and that list is, level by level, the curve of l.354 on `xp_first`, `xp_step` and `xp_curve` (no ride);
//   the health a body comes with (game-plan/BALANCE.md l.236 to l.240, l.939, l.940, l.959;
//     game-plan/ENEMIES-bosses.md l.70; kept and asked by tests/data/health-asked.ts, which says at its head
//     what is asked of each kind of body): its class's setting times the clock's, the level's and the land's
//     factor, an elite `hp_elite` times the share of its body's class, a returned elite what it withdrew with;
//   the hits on him (game-plan/BALANCE.md l.87 to l.93, l.242, l.936; asked by tests/data/hits-asked.ts):
//     every hit, whoever struck, carries its class's setting times the level's and the land's step of damage;
//   the gems (game-plan/BALANCE.md l.947: "`xp_fodder`, `xp_light`, `xp_medium`, `xp_heavy`, `xp_elite` |
//     1, 2, 4, 8, 30 | Experience per kill"; game-plan/BALANCE-build.md l.126: "One per eligible ordinary,
//     Plunderer or elite death; boss or lord pays the one ring-break reward ... no helper or no-loot child
//     drops"; watched and asked by tests/data/gems-asked.ts): at every step of live play the experience that lies on the ground, with what the step told
//     collected, moves by the setting of each body he killed in that step and by nothing else, whatever the
//     merge (`gem_merge_over`) joins. Two kinds of step are asked otherwise. The step a warning clears the
//     field (game-plan/GAME-PLAN-exact-rules.md l.81, F2: "leave their gems and carried coins where they
//     fell ... Remove off-screen ordinary enemies without loot"; the event `fieldCleared`): it lays no more
//     than the settings of the bodies that left in it. The settling after the last kill, where a gem is told
//     collected before it leaves the ground: over all of it together nothing is made and nothing is lost;
//   the safety after a reward (game-plan/BALANCE.md l.1059: "`overlay_safety_s` | 0.4 | After a hand or a
//     chest closes and play starts again, the knight cannot be hurt this long"): after each step that closes
//     a hand or a chest and lets play go on, the first hit that lands on him (the event `riderHit`) lands
//     no fewer ticks of the world later than the setting; and the tick before which the game lets no hit
//     land (the contract's `safetyUntil`, src/sim/contract/types.ts: "No hit of any kind lands before this
//     tick") stands, after each such close, the setting past the close and no further, or where a safety
//     that ran already ends later, where it stood: so a safety made longer is seen as one made shorter is,
//     on every close and not by the luck of a hit that lands on the first tick it can (on Dec 7, 2026 three
//     of fourteen did; that count is printed, not asked).
//
// THE BED: the game's own first start (`firstRideStart`), kept alive (CONTRACT 3, RunStart.keptAlive: a test
// rider's start: this knight would have fallen many times over, and the beats are what is asked, not his
// life), the real modules. He stands and his weapons cut what comes to him; an overlay is answered as the
// test bed's rider does (tests/sim/integration/bed.ts, EveryTickRider). One seed, the test's own: a whole
// level is some forty thousand ticks.
//
// HIS ONE STEER (tests/data/step-to-chest.ts; row O969, ruled yes: a chase ends at touch, so a felled
// elite's chest lies a body's radius off a knight who stands, and he rides over none): while an elite's
// chest lies closed on the ground he rides straight at it. PICK: a fight's chest he leaves where it fell.
// Why: the clauses of a chest opened in play then have the elites' chests to ask, and the clause of a
// chest left closed at the clear (exact rules D9) has the fight's; a knight who rode at every chest would
// leave that clause nothing. To undo: the `wanted` of the ride. The later run's ride goes to its first
// chest opened, whoever dropped it.
//
// NOT held here, MEASURED on Dec 7, 2026 and printed by the test: how long each fight takes a knight who
// stands (the giant about 25 s; the last boss 92 s on this seed), the gold banked (1,056 on this seed), the
// cards and the chests he opens (with the steer at a chest, Dec 10, 2026: five chests of six opened, 1,060
// gold before the ruling of row O969 and 1,065 after it). A knight who steers otherwise. What a screen
// shows. SEEN, not judged: the event that
// was due on the first fight's own time starts on the tick the boss dies, inside the breath after a boss
// (`post_boss_dip_s`, which the plan lays on the minimum and the flow, not on events).
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { eliteTimesS, quarterBonusMarksS, settingNumber, settingNumbers, settings } from '../../src/data/index';
import { buildData, firstRideStart } from '../../src/sim/contract/index';
import type { ChestSource, EndRoute, Gold, RunEnd, RunStart, SimEvent } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { GOLD_EVENT } from '../../src/sim/director/index';
import { goldRunner } from '../../src/sim/director/plan-of-level';
import { buildModules, createSim } from '../../src/sim/index';
import { EveryTickRider } from '../sim/integration/bed';
import { CURVE_FORMULA, GemWatch, LIVE, askGems, curveCost, gemsTold, levelCosts } from './gems-asked';
import type { GemStep } from './gems-asked';
import { HealthWatch, askHealth, healthTold } from './health-asked';
import type { Born } from './health-asked';
import { askHits, hitsTold } from './hits-asked';
import { KnightWatch, askKnight, knightTold } from './knight-asked';
import { standOrStepToChest } from './step-to-chest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This runs the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
/** The seed ridden: the test's own, no number of the game. */
const SEED = 1;
/** The contract's word for a level won (src/sim/contract/types.ts, EndRoute): tsc holds it to that list. */
const WON: EndRoute = 'clear';
/** The contract's words for whose chest it is (src/sim/contract/types.ts, ChestSource): tsc holds them to that list. */
const OF_ELITE: ChestSource = 'elite';
const OF_FIGHT: ChestSource = 'boss';

type Of<T extends SimEvent['type']> = Extract<SimEvent, { type: T }>;
/** An event with the wave clock as it stood when the event was sent. */
interface Stamped<E extends SimEvent = SimEvent> { e: E; wave: number }
const of = <T extends SimEvent['type']>(events: readonly Stamped[], type: T): Stamped<Of<T>>[] =>
  events.filter((s): s is Stamped<Of<T>> => s.e.type === type);

const S = settings as unknown as Record<string, { value: unknown } | undefined>;

describe('the first level comes to its end where the data says, in play', () => {
  const data = buildData();
  const start = { ...firstRideStart(data), keptAlive: true } as RunStart;
  const level = data.level(start.level);
  const fights = level.fights;
  const seconds = (ticks: number): string => (ticks / ticksOf(1)).toFixed(1);

  /** The one ride, kept: every event, each with the wave clock of its step; the end; the gold; the least and the most the gold was multiplied by. */
  interface Ride {
    events: Stamped[]; end: RunEnd | null; gold: Gold; least: number; most: number; stored: Map<number, number>;
    /** The rank of each carried item, by hand: as the build stood on the step the hand opened, and on the step it was picked from. */
    carried: Map<number, Map<string, number>>;
    picked: Map<number, Map<string, number>>;
    /** After each step that gave experience: all the experience told so far, the run level, what he holds toward the next. */
    xp: { tick: number; told: number; level: number; current: number }[];
    /** The run level and what he held before the first step. */
    xpFirst: { level: number; current: number };
    gems: GemStep[];
    /** Every body on the step it first stood on the field (tests/data/health-asked.ts). */
    born: Born[];
    /** Every step that touched the knight's own health (tests/data/knight-asked.ts). */
    knight: KnightWatch;
    /** For each close of a hand or a chest that let play go on and was followed by a hit: the world's ticks from the close to the first hit after it. */
    hitAfterClose: number[];
    /** Each such close: its tick, and the tick before which no hit lands as it stood before the closing step and after it. */
    closes: { tick: number; safeBefore: number; safeAfter: number }[];
  }
  let kept: Ride | null = null;
  function ride(): Ride {
    if (kept) return kept;
    const sim = createSim(start, SEED, 'computer', buildModules());
    const state = sim.state;
    const answers = new EveryTickRider(SEED);
    const events: Stamped[] = [];
    // The gold each chest stores, read on the step it is dropped (exact rules D1: rolled and kept at the drop).
    const stored = new Map<number, number>();
    const carried = new Map<number, Map<string, number>>();
    const picked = new Map<number, Map<string, number>>();
    const ranks = (): Map<string, number> => new Map([...state.build.weapons, ...state.build.relics].map((slot) => [slot.item, slot.rank]));
    // The cap: the fights and the overlays move no wave clock, so the steps outrun the level's length, and
    // never threefold.
    const cap = ticksOf(level.lengthS) * 3;
    // What a gold amount is multiplied by at earning (src/sim/field/index.ts, credit): the land's factor
    // and the rider's Gold gain, read at every step.
    const land = 1 + settingNumber('land_gold_step') * (state.meta.level.land - 1);
    let least = land * state.build.derived.goldMult;
    let most = least;
    const xp: Ride['xp'] = [];
    const xpFirst = { level: state.xp.level, current: state.xp.current };
    let told = 0;
    // The experience on the ground, watched step by step (tests/data/gems-asked.ts).
    const watch = new GemWatch(state);
    // The health each body comes with, kept as it comes (tests/data/health-asked.ts).
    const health = new HealthWatch(state);
    // The knight's own health, watched step by step (tests/data/knight-asked.ts).
    const knight = new KnightWatch(state);
    const hitAfterClose: number[] = [];
    const closes: Ride['closes'] = [];
    let closedAt = -1;
    for (let steps = 0; state.run.end === null && steps < cap; steps += 1) {
      watch.before();
      knight.before();
      const open = state.run.overlay !== null;
      const tickBefore = state.clock.tick;
      const safeBefore = state.rider.safetyUntil;
      const report = sim.step(state.run.overlay !== null ? answers.inputs(state) : [standOrStepToChest(state, (chest) => chest.source === OF_ELITE)]);
      let gave = false;
      for (const e of report.events) {
        events.push({ e, wave: state.clock.wave });
        if (e.type === 'xpGained') { told += e.amount; gave = true; }
        if (e.type === 'chestDropped') {
          const chest = state.field.chests.find((c) => c.id === e.id);
          if (chest) stored.set(e.id, chest.baseGold);
        }
        if (e.type === 'handOpened') carried.set(e.handNo, ranks());
        if (e.type === 'handPicked') picked.set(e.handNo, ranks());
      }
      if (closedAt >= 0 && report.events.some((e) => e.type === 'riderHit')) {
        hitAfterClose.push(state.clock.tick - closedAt);
        closedAt = -1;
      }
      // An overlay stood before the step and none after it, and play goes on: the step closed a reward. It
      // closed on the tick that stood before the step (no tick of the world runs under an overlay), and the
      // same step may move the world one tick on: the safety is counted from the tick of the close.
      if (open && state.run.overlay === null && state.run.phase === LIVE) { closedAt = tickBefore; closes.push({ tick: tickBefore, safeBefore, safeAfter: state.rider.safetyUntil }); }
      if (gave) xp.push({ tick: state.clock.tick, told, level: state.xp.level, current: state.xp.current });
      watch.after(report.events);
      health.after(report.events);
      knight.after(report.events);
      const by = land * state.build.derived.goldMult;
      if (by < least) least = by;
      if (by > most) most = by;
    }
    kept = { events, end: state.run.end, gold: state.gold, least, most, stored, carried, picked, xp, xpFirst, gems: watch.steps, born: health.born, knight, hitAfterClose, closes };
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
    console.log(`first level whole, seed ${SEED}: a clear at ${seconds(end!.tick)} s of the world's clock, ${gold.banked} gold banked (${Object.entries(gold.lines).map(([k, v]) => `${k} ${v}`).join(', ')}); ${of(events, 'handOpened').length} cards, ${of(events, 'chestOpened').length} chests opened of ${of(events, 'chestDropped').length} dropped`);
    expect(gold.banked).toBeGreaterThan(0);
    expect(gold.banked).toBe(sum);
    expect(end!.bankedGold).toBe(gold.banked);
    expect(ended[0]!.e.bankedGold).toBe(gold.banked);
  }, RUNS_THE_LOOP_MS);

  it('pays the quarter marks, the clear, the first clear and the fights by their settings', () => {
    const { gold, least, most } = ride();
    console.log(`first level whole, seed ${SEED}: gold was multiplied by ${least} at the least and ${most} at the most`);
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
    pays('boss_gold_pile', fights.length * settingNumber('boss_gold_pile'));
  }, RUNS_THE_LOOP_MS);

  it('pays each chest left closed at the clear, once, apart from the coins', () => {
    const { events, gold, least } = ride();
    const closed = of(events, 'chestDropped').length - of(events, 'chestOpened').length;
    const line = gold.lines['chest_gold_at_end'] ?? 0;
    expect(gold.chestGoldAtEnd).toBe(line);
    expect(closed).toBeGreaterThanOrEqual(0);
    console.log(`first level whole, seed ${SEED}: ${closed} chests left closed paid ${line} gold at the clear`);
    expect(line).toBeGreaterThanOrEqual(closed * Math.min(...settingNumbers('chest_gold')) * least);
    if (closed === 0) expect(line).toBe(0);
  }, RUNS_THE_LOOP_MS);

  it('stores in each chest the gold of its count, and pays that for one opened and for one left closed', () => {
    const { events, gold, least, most, stored } = ride();
    // BALANCE.md l.400 and l.1007: `chest_gold` is the gold of a chest of 1, 3, 5, the counts of `chest_odds`.
    const golds = settingNumbers('chest_gold');
    const counts = Object.keys(S['chest_odds']!.value as Record<string, number>).map(Number).sort((a, b) => a - b);
    expect(counts.length).toBe(golds.length);
    const dropped = of(events, 'chestDropped');
    const opened = of(events, 'chestOpened');
    expect(dropped.length).toBeGreaterThan(0);
    expect(opened.length).toBeGreaterThan(0);
    // No Runner is fought on this level, so no chest is a war chest: each stores one of the three.
    for (const d of dropped) expect(golds, `chest ${d.e.id} stores ${stored.get(d.e.id)}`).toContain(stored.get(d.e.id));
    // Exact rules D2 (l.49): the first chest opened in the first run holds `first_chest_rank_count`, counted
    // at the opening; every other holds the count its stored gold is the gold of.
    opened.forEach((o, i) => {
      if (i === 0 && start.firstRun) expect(o.e.count).toBe(settingNumber('first_chest_rank_count'));
      else expect(golds[counts.indexOf(o.e.count)], `chest ${o.e.id} of ${o.e.count}`).toBe(stored.get(o.e.id));
    });
    const ids = new Set(opened.map((o) => o.e.id));
    const sumOf = (which: (id: number) => boolean): number =>
      dropped.filter((d) => which(d.e.id)).reduce((sum, d) => sum + stored.get(d.e.id)!, 0);
    const inHand = sumOf((id) => ids.has(id));
    const onGround = sumOf((id) => !ids.has(id));
    console.log(`first level whole, seed ${SEED}: chests stored ${dropped.map((d) => stored.get(d.e.id)).join(', ')} gold; opened ${opened.map((o) => `${o.e.count} for ${stored.get(o.e.id)}`).join(', ')}`);
    // Each collected chest pays what it stored (BALANCE.md l.400), with any overflow gold over it; each left
    // closed pays what it stored, once, at the clear (exact rules D9, l.63).
    for (const c of of(events, 'chestCollected')) expect(c.e.gold).toBeGreaterThanOrEqual(stored.get(c.e.id)!);
    expect(of(events, 'chestCollected').length).toBe(opened.length);
    expect(gold.lines['chest_gold'] ?? 0).toBeGreaterThanOrEqual(inHand * least);
    expect(gold.lines['chest_gold'] ?? 0).toBeLessThanOrEqual(inHand * most);
    expect(gold.lines['chest_gold_at_end'] ?? 0).toBeGreaterThanOrEqual(onGround * least);
    expect(gold.lines['chest_gold_at_end'] ?? 0).toBeLessThanOrEqual(onGround * most);
  }, RUNS_THE_LOOP_MS);

  it('gives the first chest of a later run the count of its roll, not the first run\'s', () => {
    // Exact rules D2 (l.49) is the first run's alone (BALANCE.md l.1055: "later runs and later chests roll as
    // usual"): the same start with the first run behind it, ridden to its first chest opened.
    expect(start.firstRun).toBe(true);
    const later = { ...start, firstRun: false } as RunStart;
    const sim = createSim(later, SEED, 'computer', buildModules());
    const state = sim.state;
    const answers = new EveryTickRider(SEED);
    const golds = settingNumbers('chest_gold');
    const counts = Object.keys(S['chest_odds']!.value as Record<string, number>).map(Number).sort((a, b) => a - b);
    const stored = new Map<number, number>();
    let opened: Of<'chestOpened'> | null = null;
    const cap = ticksOf(level.lengthS) * 3;
    for (let steps = 0; state.run.end === null && opened === null && steps < cap; steps += 1) {
      const report = sim.step(state.run.overlay !== null ? answers.inputs(state) : [standOrStepToChest(state)]);
      for (const e of report.events) {
        if (e.type === 'chestDropped') {
          const chest = state.field.chests.find((c) => c.id === e.id);
          if (chest) stored.set(e.id, chest.baseGold);
        }
        if (e.type === 'chestOpened' && opened === null) opened = e;
      }
    }
    expect(opened, 'a chest is opened before the level ends').not.toBeNull();
    console.log(`first level, seed ${SEED}, a later run: the first chest opened at ${seconds(state.clock.tick)} s holds ${opened!.count} and stored ${stored.get(opened!.id)} gold`);
    expect(golds[counts.indexOf(opened!.count)]).toBe(stored.get(opened!.id));
  }, RUNS_THE_LOOP_MS);

  it('drops no more chests than the level has elites and fights before its last', () => {
    // game-plan/BALANCE.md l.55, "Chests per clear": "The spine's count: 5 elites plus middle bosses";
    // game-plan/BALANCE-build.md l.128: "Each eligible killed elite and middle boss, not the last boss".
    const { events } = ride();
    const dropped = of(events, 'chestDropped').length;
    expect(dropped).toBeGreaterThan(0);
    expect(dropped).toBeLessThanOrEqual(eliteTimesS(level.level).length + fights.filter((f) => !f.last).length);
  }, RUNS_THE_LOOP_MS);

  it('opens a hand for each level earned before the Clear, in order, of hand_size places with no item twice, a new weapon in the early ones, and a pick gives the rank its card showed', () => {
    // Exact rules B1 (l.21): "queue each earned hand in order"; B2 (l.23): "Fill the new-weapon guarantee in
    // `early_new_weapon_hands` when a legal new weapon exists", "Never use the same identity twice in one
    // hand"; B3 (l.25): "Fill any remaining places up to `hand_size`", "append Heal, then Gold, each at most once";
    // F4 (l.85), at the Clear: "Do not queue or open any hand here."
    const { events, carried, picked } = ride();
    const hands = of(events, 'handOpened');
    const picks = of(events, 'handPicked');
    const size = settingNumber('hand_size');
    const early = settingNumber('early_new_weapon_hands');
    expect(hands.length).toBeGreaterThan(early);
    expect(hands.map((h) => h.e.handNo)).toEqual(hands.map((_, i) => i + 1));
    // A level earned in live play opens its hand on its own tick (a hand stops the world's clock); the levels
    // of the Clear open none (exact rules F4, l.85). But one earned in the fall of a middle boss opens its hand
    // on the tick the fall ends (the keeper's row O3029; the lead's ruling of Dec 11, 2026, 1:06 AM MT: "No hand
    // opens during the ... steps of his death; a level earned in them ... opens its hand on the step the fall
    // ends"). The fall: from the tick of a `bossKilled` that is not `last`, for the ticks of
    // boss_death_hitstop_s and boss_death_fall_s together (game-plan/ENEMIES-bosses.md l.223). The kill's own
    // tick is inside it; the tick it ends is outside, and a level earned on that tick opens its hand there as
    // any other.
    const clear = of(events, 'bossKilled').find((k) => k.e.last)!.e.tick;
    const earned = of(events, 'levelEarned');
    const live = earned.filter((l) => l.e.tick < clear);
    const fall = ticksOf(settingNumber('boss_death_hitstop_s') + settingNumber('boss_death_fall_s'));
    const falls = of(events, 'bossKilled').filter((k) => !k.e.last).map((k) => k.e.tick);
    const opensOn = (tick: number): number => {
      const killed = falls.find((k) => tick >= k && tick < k + fall);
      return killed === undefined ? tick : killed + fall;
    };
    expect(hands.map((h) => h.e.tick)).toEqual(live.map((l) => opensOn(l.e.tick)));
    // Neither arm is empty on this ride: a level of it is earned in a fall, and one outside every fall.
    expect(live.filter((l) => opensOn(l.e.tick) !== l.e.tick).length).toBeGreaterThan(0);
    expect(live.filter((l) => opensOn(l.e.tick) === l.e.tick).length).toBeGreaterThan(0);
    // Each hand is closed once, by a pick or a skip, before the next one opens.
    const order = events.filter((s) => s.e.type === 'handOpened' || s.e.type === 'handPicked' || s.e.type === 'handSkipped').map((s) => s.e.type === 'handOpened');
    expect(order.every((opened, i) => opened === (i % 2 === 0))).toBe(true);
    let fallbacks = 0;
    for (const h of hands) {
      const no = h.e.handNo;
      const items = h.e.cards.filter((c) => c.item !== null);
      const other = h.e.cards.filter((c) => c.item === null).map((c) => c.kind);
      fallbacks += other.length;
      expect(new Set(items.map((c) => c.item)).size, `hand ${no}`).toBe(items.length);
      expect(new Set(other).size, `hand ${no}`).toBe(other.length);
      expect(h.e.cards.length, `hand ${no}`).toBeLessThanOrEqual(size);
      if (items.length > 0) expect(h.e.cards.length, `hand ${no}`).toBe(size);
      const had = carried.get(no)!;
      for (const c of items) {
        expect(c.isNew, `hand ${no}, ${c.item}`).toBe(!had.has(c.item!));
        expect(c.rank, `hand ${no}, ${c.item}`).toBe((had.get(c.item!) ?? 0) + 1);
      }
      if (no <= early) expect(items.some((c) => c.kind === 'weapon' && c.isNew), `hand ${no}`).toBe(true);
    }
    let taken = 0;
    for (const p of picks) {
      expect(p.e.card).toEqual(hands[p.e.handNo - 1]!.e.cards[p.e.position]);
      if (p.e.card.item === null) continue;
      taken += 1;
      expect(picked.get(p.e.handNo)!.get(p.e.card.item), `hand ${p.e.handNo}, ${p.e.card.item}`).toBe(p.e.card.rank);
    }
    expect(taken).toBeGreaterThan(early);
    console.log(`first level whole, seed ${SEED}: ${hands.length} hands opened, one for each of the ${live.length} levels earned before the Clear and none for the ${earned.length - live.length} of its tick, ${picks.length} picked (${taken} an item's), ${of(events, 'handSkipped').length} skipped, ${fallbacks} fallback places shown; the first ${early} each held a new weapon`);
  }, RUNS_THE_LOOP_MS);

  it('drops an elite\'s one chest on the tick he dies, a fight\'s at each kill before the last, and no chest of another kind', () => {
    // Exact rules D1 (l.47): "Each killed elite and middle boss drops its one chest, not the last boss."
    const { events } = ride();
    const arrived = of(events, 'eliteArrived');
    const chests = of(events, 'chestDropped');
    expect(arrived.length).toBeGreaterThan(0);
    let died = 0;
    for (const a of arrived) {
      const deaths = of(events, 'enemyKilled').filter((k) => k.e.id === a.e.id);
      expect(deaths.length, `elite ${a.e.body}`).toBeLessThanOrEqual(1);
      if (deaths.length === 0) continue;
      died += 1;
      const his = chests.filter((c) => c.e.tick === deaths[0]!.e.tick && c.e.source === OF_ELITE);
      expect(his.length, `elite ${a.e.body}`).toBe(1);
    }
    expect(died).toBeGreaterThan(0);
    const middle = of(events, 'bossKilled').filter((k) => !k.e.last).length;
    expect(chests.filter((c) => c.e.source === OF_ELITE).length).toBe(died);
    expect(chests.filter((c) => c.e.source === OF_FIGHT).length).toBe(middle);
    expect(chests.length).toBe(died + middle);
    console.log(`first level whole, seed ${SEED}: ${arrived.length} elites came, ${died} died, each with his one chest on that tick; ${middle} of a fight's; ${chests.length} chests in all`);
  }, RUNS_THE_LOOP_MS);

  it('warns of each fight with the wave clock on its time, kills each, and drops a boss\'s chest at every kill but the last', () => {
    const { events } = ride();
    const warnings = of(events, 'bossWarning');
    const kills = of(events, 'bossKilled');
    expect(fights.length).toBeGreaterThan(1);
    expect(warnings.map((w) => ({ fight: w.e.fight, card: w.e.card, wave: w.wave }))).toEqual(fights.map((f, i) => ({ fight: i, card: f.card, wave: ticksOf(f.atS) })));
    expect(kills.map((k) => ({ fight: k.e.fight, card: k.e.card, last: k.e.last }))).toEqual(fights.map((f, i) => ({ fight: i, card: f.card, last: f.last })));
    console.log(`first level whole, seed ${SEED}: ${fights.map((f, i) => `${f.card} warned at ${seconds(warnings[i]!.e.tick)} s and killed at ${seconds(kills[i]!.e.tick)} s of the world's clock (${seconds(kills[i]!.e.tick - warnings[i]!.e.tick)} s)`).join('; ')}`);
    // The source of a chest is the contract's word for a fight's (ChestSource): the kill's own tick tells it.
    const chestTicks = of(events, 'chestDropped').map((c) => c.e.tick);
    for (const [i, k] of kills.entries()) {
      const atKill = chestTicks.filter((t) => t === k.e.tick).length;
      expect(atKill, `${k.e.card}`).toBe(fights[i]!.last ? 0 : 1);
    }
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
    // kit/addenda/004-the-model-corrected.md, rule 4: no gold runner runs before the level that first meets him.
    expect(goldRunner(data, level)).toBeNull();
    expect(started.filter((s) => s.e.kind === GOLD_EVENT).length).toBe(0);
    console.log(`first level whole, seed ${SEED}: events (wave clock): ${started.map((s) => `${s.e.kind} ${seconds(s.wave)}`).join(', ')}`);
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

  it('charges each level what the plan\'s experience curve asks, at every step that gives experience', () => {
    const { events, xp, xpFirst } = ride();
    // The levels' costs as the plan's model printed them (tests/data/gems-asked.ts, levelCosts: it stops by name where the line no longer reads so).
    const { from, to, needs } = levelCosts();
    expect(needs.length).toBeGreaterThan(0);
    // He starts at the list's first level with nothing held.
    expect(xpFirst.level).toBe(from);
    expect(xpFirst.current).toBe(0);
    /** What the levels before `level` cost, by the list. */
    const paid = (level: number): number => needs.slice(0, level - from).reduce((sum, n) => sum + n, 0);
    let asked = 0;
    for (const row of xp) {
      // A level past the list's end has no cost in it: such a step is not asked.
      if (row.level > to + 1) continue;
      const at = `tick ${row.tick}, level ${row.level}`;
      expect(row.told, at).toBeCloseTo(paid(row.level) + row.current, 6);
      expect(row.current, at).toBeGreaterThanOrEqual(0);
      if (row.level <= to) expect(row.current, at).toBeLessThan(needs[row.level - from]!);
      asked += 1;
    }
    expect(asked).toBeGreaterThan(0);
    // Every level he earned is one more than the one before, from the first.
    expect(of(events, 'levelEarned').map((l) => l.e.level)).toEqual(of(events, 'levelEarned').map((_, i) => from + 1 + i));
    const last = xp[xp.length - 1]!;
    const by = new Map<string, number>();
    for (const g of of(events, 'xpGained')) by.set(g.e.source, (by.get(g.e.source) ?? 0) + g.e.amount);
    console.log(`first level whole, seed ${SEED}: ${last.told.toFixed(1)} experience told in ${xp.length} steps (${[...by].map(([source, sum]) => `${source} ${sum.toFixed(1)}`).join(', ')}); he ends at level ${last.level} holding ${last.current.toFixed(1)}; ${asked} steps asked against the list of levels ${from} to ${to}`);
  }, RUNS_THE_LOOP_MS);

  it('reads the same cost of every level from the model\'s list as the plan\'s curve gives on xp_first, xp_step and xp_curve', () => {
    // No ride: the list the experience in play is asked against (the test above) is the curve of
    // game-plan/BALANCE.md l.354 on its three settings, level by level (tests/data/gems-asked.ts, curveCost:
    // it stops by name where the plan no longer writes the curve so).
    const { from, to, needs } = levelCosts();
    const cost = curveCost();
    expect(needs.length).toBeGreaterThan(1);
    for (let n = from; n <= to; n += 1) expect(needs[n - from], `level ${n} by ${CURVE_FORMULA}`).toBe(cost(n));
    // Of use: the list is no flat one and no straight one (the curve's last part bends it).
    const steps = needs.slice(1).map((need, i) => need - needs[i]!);
    expect(new Set(steps).size).toBeGreaterThan(1);
  }, RUNS_THE_LOOP_MS);

  it('lays for each body he kills a gem of its own setting, and makes or loses no experience on the ground', () => {
    const { gems, events } = ride();
    // Every step is asked by tests/data/gems-asked.ts (askGems), which says at its head what is asked of each kind of step.
    const tally = askGems(gems);
    expect(tally.exact).toBeGreaterThan(0);
    expect(tally.settlingSteps).toBeGreaterThan(0);
    expect(tally.settled).toBeCloseTo(0, 6);
    // Every death of a boss that is not the level's last is asked its shower of gems (row O2979), and there is one.
    expect(tally.showers.length).toBe(of(events, 'bossKilled').filter((k) => !k.e.last).length);
    expect(tally.showers.length).toBeGreaterThan(0);
    console.log(`first level whole, seed ${SEED}: the gems: ${gemsTold(tally)}`);
  }, RUNS_THE_LOOP_MS);

  it('lets every hit on him carry its class\'s setting times the level\'s and the land\'s step of damage, whoever struck', () => {
    const { events } = ride();
    // Every hit is asked by tests/data/hits-asked.ts (askHits), which says at its head what is asked and on which lands.
    const tally = askHits(of(events, 'riderHit').map((h) => ({ wave: h.wave, class: h.e.class, raw: h.e.raw, attack: h.e.attack })), level);
    console.log(`first level whole, seed ${SEED}: the hits: ${hitsTold(tally)}`);
    // A knight who stands is hit: every hit the ride told is asked.
    expect(of(events, 'riderHit').length).toBeGreaterThan(0);
    expect([...tally.names.values()].reduce((a, b) => a + b, 0)).toBe(of(events, 'riderHit').length);
  }, RUNS_THE_LOOP_MS);

  it('brings each body with its class\'s health times the clock\'s factor, an elite with its share of hp_elite, and a returned elite with what it withdrew with', () => {
    const { events, born } = ride();
    // Every body is asked by tests/data/health-asked.ts (askHealth), which says at its head what is asked of each kind.
    const tally = askHealth(born, level);
    console.log(`first level whole, seed ${SEED}: the health: ${healthTold(tally)}`);
    expect([...tally.names.values()].reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
    // Every elite the ride told arrived is asked, and every one it told returned.
    const shared = [...tally.shared.values()].reduce((a, b) => a + b, 0);
    expect(shared + tally.unshared).toBe(of(events, 'eliteArrived').length);
    expect(tally.returns).toBe(of(events, 'eliteReturned').length);
    // Of use: the clock's factor grew over the level.
    expect(tally.most).toBeGreaterThan(tally.least);
  }, RUNS_THE_LOOP_MS);

  it('moves his health by nothing but the hits and the heals it tells, each hit taking what the plan\'s formula gives and each kind of heal within its cap', () => {
    const { events, knight } = ride();
    // The account is asked by tests/data/knight-asked.ts (askKnight), which says at its head what is asked.
    const tally = askKnight(knight, start.keptAlive === true);
    console.log(`first level whole, seed ${SEED}: the knight: ${knightTold(tally)}; ${knight.steps.length} steps touched his health, ${knight.quiet} did not`);
    // Every hit and every heal the ride told is in the account.
    expect(tally.hits).toBe(of(events, 'riderHit').length);
    expect([...tally.heals.values()].reduce((a, h) => a + h.count, 0)).toBe(of(events, 'riderHealed').length);
    // Of use on this ride: a knight who stands is hit to the floor of a ride kept alive, and held there.
    expect(tally.hits).toBeGreaterThan(0);
    expect(tally.held).toBeGreaterThan(0);
    expect(tally.least).toBe(tally.floor);
  }, RUNS_THE_LOOP_MS);

  it('lets no hit land on him sooner after a hand or a chest closes than overlay_safety_s, and holds him safe no longer than it', () => {
    const { hitAfterClose, closes } = ride();
    const safety = ticksOf(settingNumber('overlay_safety_s'));
    expect(closes.length).toBeGreaterThan(0);
    // In play: the first hit after a close.
    expect(hitAfterClose.length).toBeGreaterThan(0);
    for (const [i, ticks] of hitAfterClose.entries()) expect(ticks, `the ${i + 1}. close that a hit followed`).toBeGreaterThanOrEqual(safety);
    // By the game's own word: the setting past the close, or where a safety that ran already ends later.
    let own = 0;
    for (const c of closes) {
      expect(c.safeAfter, `the close on tick ${c.tick}`).toBe(Math.max(c.safeBefore, c.tick + safety));
      if (c.safeBefore < c.tick + safety) own += 1;
    }
    // Of use: at one close at the least the reward's own safety is the one that holds him.
    expect(own).toBeGreaterThan(0);
    const nearest = Math.min(...hitAfterClose);
    console.log(`first level whole, seed ${SEED}: overlay_safety_s ${settingNumber('overlay_safety_s')} (${safety} ticks): ${closes.length} closes of a hand or a chest, at ${own} of them the reward's own safety holds him; ${hitAfterClose.length} followed by a hit before the next; the nearest hit ${nearest} ticks after its close, ${hitAfterClose.filter((t) => t === safety).length} on the first tick it could`);
  }, RUNS_THE_LOOP_MS);
});
