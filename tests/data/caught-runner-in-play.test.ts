// A boss that leaves, caught in play: its war chest and its pile against the plan's rows.
//
// THE PLAN: game-plan/BALANCE.md l.406 ("Caught Runner boss's war chest | the middle boss's chest as usual,
// plus 300 gold (`war_chest_gold`); it holds 3 items 85% of the time and 5 items 15% (`war_chest_odds`)"),
// l.400 ("Chest | 60 (1 item), 150 (3), 250 (5) | `chest_gold`"), l.399 ("Boss's pile at death | 40 |
// `boss_gold_pile`"); game-plan/ENEMIES-bosses.md l.544 ("If it is caught: it drops its war chest (3 or 5
// ...) and its gold"); game-plan/GAME-PLAN-exact-rules.md D1, l.47 ("A caught Runner instead uses
// `war_chest_odds` for three or five positions, never one. ... add `war_chest_gold` to the base gold of any
// war chest"), G3, l.97 (the land's factor and the Gold gain at earning).
//
// WHAT IS HELD, in the whole game and not in one module: on the home land's first level of more fights than
// its first, the fight whose boss carries an escape clock (the contract's BossFight.escapeLeft: "a boss that
// leaves") ends with the boss killed and never escaped; on that step one chest is dropped and its source is
// the war chest's; the gold it stores is `chest_gold` of a count of `war_chest_odds` plus `war_chest_gold`;
// opened, it holds the count its gold is the gold of (or, where it is the first chest opened of a first run,
// the count of exact rules D2, its gold the stored one still); collected, the line `chest_gold` rises by what it
// stored times the gold's multiplier of that step; and the boss's pile is paid for each fight won so far.
// The same five in the land after the first ride's, where a gold amount is credited times the land's factor
// (BALANCE.md l.412, `land_gold_step`), and on the home land's level whose fight of that role is in its stronger form (the data's
// levels): there the count is `runner.dread_chest` alone (BALANCE.md l.1072: "Items in the stronger Runner's
// chest, always 5 (LR66)"; exact rules D1: "The stronger Runner always uses `runner.dread_chest`").
//
// THE BED: the plan's rider with every upgrade, by the riders' own start and mind, read and not changed
// (bots/riders.ts riderStart, bots/policy.ts makeMind and decide), kept alive (CONTRACT 3,
// RunStart.keptAlive: a test rider's start), the real modules. While the boss that leaves can be fought he
// steers straight at its body, the test's own steer, as tests/sim/boss/runner-chase.measure.test.ts does.
//
// THE SEEDS: each level is ridden on the first seed of the test's own list. Whether he catches it before it
// gets away, and rides over its chest in the seconds after, is the ride's luck and no rule of the game: so a
// level whose ride lost the boss, or left its war chest unopened or uncollected, is ridden again on the seed
// after, and the asks are of the first ride that caught it (of the last one, where none did: red). A ride
// whose boss died with no war chest dropped is ridden no further: that is the rule asked. On the landed
// main c1274b26 (Dec 7, 2026) the first seed catches it on all three levels (MEASURED).
// Whether a chest is opened before the war chest is the ride's luck too, and is asked of no ride (exact rules
// D2, l.49: "This does not promise a chest at a time"): on the enemies' builder's b00cf515 (Dec 11, 2026,
// MEASURED) the war chest of the land after, seed 1, is the first one opened. Each case is asked by its rule.
//
// NOT held here, MEASURED and printed by the test: how long the catch takes (on the landed main c1274b26,
// seed 1: 14.8 s of steps from the warning on the plain level, 20.3 s on the stronger one, 18.9 s in the
// land after; it moves with every move of the riders), which count the chest holds (3 on the plain levels),
// the odds themselves (one chest says nothing of them). A knight who
// stands does not catch it: tests/data/three-fight-level-in-play.test.ts rides that. What a screen shows.
// No number, name or word of the game is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { levelFactsOf, weaponIdsByName } from '../../bots/command';
import { BUILD_FILE, MODEL_FILE, SYSTEMS_FILE, readCardScore, readRecipes } from '../../bots/plan';
import { decide, makeMind } from '../../bots/policy';
import { riderStart } from '../../bots/riders';
import { bossTimesS, levels, settingNumber, settingNumbers, settings, views, warChestOdds } from '../../src/data/index';
import { STEER_GRID, buildData, firstRideStart, levelId } from '../../src/sim/contract/index';
import type { ChestSource, InputBody, LevelId, RunStart, SimEvent } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { buildModules, createSim } from '../../src/sim/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This runs the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
// A ride on after the first seed is as long again: a level may be ridden on every seed of the list.
const RIDES_ON_MS = 600_000;
/** The seeds ridden, in their order: the test's own, no number of the game. */
const SEEDS = [1, 2, 3];
/** The seconds ridden on after the fight ends, for the chest to be opened and the pile to come in: the test's own. */
const AFTER_S = 20;
/** The contract's word for a caught Runner's chest (src/sim/contract/types.ts, ChestSource): tsc holds it to that list. */
const WAR: ChestSource = 'war';

type Of<T extends SimEvent['type']> = Extract<SimEvent, { type: T }>;
/** An event with the step it came on and what a gold amount was multiplied by on that step. */
interface Stamped<E extends SimEvent = SimEvent> { e: E; step: number; by: number }
const of = <T extends SimEvent['type']>(events: readonly Stamped[], type: T): Stamped<Of<T>>[] =>
  events.filter((s): s is Stamped<Of<T>> => s.e.type === type);

const S = settings as unknown as Record<string, { value: unknown } | undefined>;
/** The rides, kept by level: the stronger form's tests read the plain form's ride for the role, and ride it once. */
const RIDES = new Map<string, unknown>();

describe.each([
  ['in its plain form', false, 0],
  ['in its stronger form', true, 0],
  ['in its plain form in the land after', false, 1],
] as const)('a boss that leaves, caught %s, pays its war chest and its pile as the data says, in play', (_form, strong, landsOn) => {
  const data = buildData();
  // The land ridden: the first ride's, or the one after it, where the land's gold factor is over 1.
  const first = { ...data.level(firstRideStart(data).level) };
  first.land += landsOn;
  // The plain form's level: the lowest number the view of boss_times_s gives more fights than the first level's.
  const more = views.bossTimes.rows.filter((r) => r.times_s.length > bossTimesS(first.level).length).flatMap((r) => r.levels);
  const plain = levelId({ land: first.land, level: Math.min(...more) });
  const home = levels.find((l) => l.number === first.land)!;
  /**
   * The level ridden. The stronger form's: the home land's level whose fight of the leaver's role is in its
   * stronger form, by the data's levels; the role is read from the data at the fight the plain ride met.
   */
  function levelRidden(): LevelId {
    if (!strong) return plain;
    const met = ride(plain).leavers;
    expect(met.length).toBe(1);
    const role = home.levels.find((l) => l.level === data.level(plain).level)!.fights[met[0]!]!.role;
    const rows = home.levels.filter((l) => l.fights.some((f) => f.role === role && f.strongerForm));
    expect(rows.length).toBe(1);
    return levelId({ land: first.land, level: rows[0]!.level });
  }
  /** The counts a caught one's chest may hold on the level ridden. */
  const mayHold = (): number[] => (strong ? [settingNumber('runner.dread_chest')] : warChestOdds().map((o) => o.items));
  const text = (file: string): string => readFileSync(join(__dirname, '..', '..', file), 'utf8');
  const seconds = (ticks: number): string => (ticks / ticksOf(1)).toFixed(1);

  /** The one ride, kept. */
  interface Ride {
    /** The seed of this ride. */
    seed: number;
    /** Whether the ride's start is a save's first run (the contract's RunStart.firstRun; exact rules D2). */
    firstRun: boolean;
    events: Stamped[];
    /** The fights whose boss carried an escape clock. */
    leavers: number[];
    /** The gold each chest stored on the step it dropped. */
    stored: Map<number, number>;
    /** The gold lines as they stood before each step that sent an event, by step. */
    before: Map<number, Record<string, number>>;
    lines: Record<string, number>;
    least: number;
    most: number;
    ended: boolean;
  }
  /** Whether a ride lost the boss that leaves, or left its war chest on the ground: the ride's luck. */
  function lostIt(r: Ride): boolean {
    if (r.leavers.length !== 1) return false;
    if (!of(r.events, 'bossKilled').some((k) => k.e.fight === r.leavers[0])) return true;
    const war = of(r.events, 'chestDropped').find((d) => d.e.source === WAR);
    if (!war) return false;
    return !of(r.events, 'chestOpened').some((o) => o.e.id === war.e.id) || !of(r.events, 'chestCollected').some((c) => c.e.id === war.e.id);
  }
  function ride(id: LevelId = levelRidden()): Ride {
    const had = RIDES.get(id);
    if (had) return had as Ride;
    let made = rideOnce(id, SEEDS[0]!);
    for (const seed of SEEDS.slice(1)) {
      if (!lostIt(made)) break;
      console.log(`${id}, seed ${made.seed}: the boss that leaves was lost, or its war chest left on the ground; ridden again on seed ${seed}`);
      made = rideOnce(id, seed);
    }
    RIDES.set(id, made);
    return made;
  }
  function rideOnce(id: LevelId, seed: number): Ride {
    const level = data.level(id);
    const start: RunStart = { ...riderStart('all', { level: id, view: firstRideStart(data).view, modelWay: false, data }), keptAlive: true };
    const sim = createSim(structuredClone(start), seed, 'computer', buildModules());
    const state = sim.state;
    const mind = makeMind({
      data, seed, score: readCardScore(text(MODEL_FILE)).value,
      recipes: readRecipes(text(SYSTEMS_FILE), text(BUILD_FILE), weaponIdsByName(data)).value,
      modelWay: false, lord: levelFactsOf(id, data).lord,
    });
    const events: Stamped[] = [];
    const leavers: number[] = [];
    const stored = new Map<number, number>();
    const before = new Map<number, Record<string, number>>();
    const land = 1 + settingNumber('land_gold_step') * (state.meta.level.land - 1);
    let least = land * state.build.derived.goldMult;
    let most = least;
    // The cap: the fights and the overlays move no wave clock, so the steps outrun the level's length, and
    // never twofold before the fight asked for.
    const cap = ticksOf(level.lengthS) * 2;
    let over = -1;
    for (let step = 0; state.run.end === null && step < cap && (over < 0 || step < over + ticksOf(AFTER_S)); step += 1) {
      const fight = state.boss;
      let input: InputBody[] | null = null;
      if (fight !== null && fight.escapeLeft !== undefined) {
        if (!leavers.includes(fight.fight)) leavers.push(fight.fight);
        const body = fight.stage === 'fight' && state.run.overlay === null ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
        if (body) {
          const x = body.pos.x - state.rider.pos.x;
          const y = body.pos.y - state.rider.pos.y;
          const d = Math.hypot(x, y);
          if (d > 0) input = [{ type: 'steer', x: Math.round((x / d) * STEER_GRID), y: Math.round((y / d) * STEER_GRID) }];
        }
      }
      const was = { ...state.gold.lines };
      const report = sim.step(input ?? decide(state, mind));
      const by = land * state.build.derived.goldMult;
      if (by < least) least = by;
      if (by > most) most = by;
      if (report.events.length > 0) before.set(step, was);
      for (const e of report.events) {
        events.push({ e, step, by });
        if (e.type === 'chestDropped') {
          const chest = state.field.chests.find((c) => c.id === e.id);
          if (chest) stored.set(e.id, chest.baseGold);
        }
        if (over < 0 && (e.type === 'bossKilled' || e.type === 'bossEscaped') && leavers.includes(e.fight)) over = step;
      }
    }
    return { seed, firstRun: start.firstRun, events, leavers, stored, before, lines: { ...state.gold.lines }, least, most, ended: state.run.end !== null };
  }

  it('meets one boss that leaves, not the last, and kills it before it gets away', () => {
    const level = data.level(levelRidden());
    const { events, leavers, ended, seed } = ride();
    expect(ended).toBe(false);
    expect(leavers.length).toBe(1);
    const at = leavers[0]!;
    expect(level.fights[at]!.last).toBe(false);
    expect(home.levels.find((l) => l.level === level.level)!.fights[at]!.strongerForm).toBe(strong);
    const warned = of(events, 'bossWarning').filter((w) => w.e.fight === at);
    const killed = of(events, 'bossKilled').filter((k) => k.e.fight === at);
    expect(warned.length).toBe(1);
    expect(killed.length).toBe(1);
    expect(killed[0]!.e.last).toBe(false);
    expect(of(events, 'bossEscaped').length).toBe(0);
    console.log(`land ${level.land}, level ${level.level}, seed ${seed}: ${killed[0]!.e.card} caught ${seconds(killed[0]!.step - warned[0]!.step)} s of steps after its warning`);
  }, RIDES_ON_MS);

  it('drops one war chest on the step it dies, and no other chest of that kind in the ride', () => {
    const { events, leavers } = ride();
    const killed = of(events, 'bossKilled').find((k) => k.e.fight === leavers[0]);
    expect(killed).toBeDefined();
    const war = of(events, 'chestDropped').filter((d) => d.e.source === WAR);
    expect(war.length).toBe(1);
    expect(war[0]!.step).toBe(killed!.step);
    expect(of(events, 'chestDropped').filter((d) => d.step === killed!.step).length).toBe(1);
  }, RUNS_THE_LOOP_MS);

  it('stores in it chest_gold of a count the plan gives a caught one there, and war_chest_gold over that', () => {
    const { events, stored, seed, firstRun } = ride();
    const golds = settingNumbers('chest_gold');
    const counts = Object.keys(S['chest_odds']!.value as Record<string, number>).map(Number).sort((a, b) => a - b);
    expect(counts.length).toBe(golds.length);
    const level = data.level(levelRidden());
    const hold = mayHold();
    expect(hold.length).toBeGreaterThan(0);
    const may = hold.map((n) => golds[counts.indexOf(n)]! + settingNumber('war_chest_gold'));
    const war = of(events, 'chestDropped').find((d) => d.e.source === WAR)!;
    expect(may).toContain(stored.get(war.e.id));
    // No other chest of the ride stores the war chest's extra.
    for (const d of of(events, 'chestDropped').filter((x) => x.e.source !== WAR)) expect(golds, `chest ${d.e.id}`).toContain(stored.get(d.e.id));
    const opened = of(events, 'chestOpened');
    const mine = opened.find((o) => o.e.id === war.e.id);
    expect(mine, 'the war chest is opened in the seconds ridden after the fight').toBeDefined();
    // Exact rules D2 (l.49): "On first opening of the first run, the first chest uses `first_chest_rank_count`
    // instead of its baseline roll. Count that privilege at opening, not drop or Collect". Whether the war chest
    // is that chest is the ride's luck (D2: "This does not promise a chest at a time"), so neither is asked of
    // the ride and each is asked by its rule: the first chest opened of a first run holds D2's count, and its
    // gold is the one stored at the drop (asked above: D1, "At drop, roll and keep the chest's baseline reward
    // count and gold basis"); any other holds the count its gold is the gold of.
    const teaching = firstRun && opened.indexOf(mine!) === 0;
    if (teaching) {
      expect(mine!.e.count).toBe(settingNumber('first_chest_rank_count'));
    } else {
      expect(hold).toContain(mine!.e.count);
      expect(golds[counts.indexOf(mine!.e.count)]! + settingNumber('war_chest_gold')).toBe(stored.get(war.e.id));
    }
    console.log(`land ${level.land}, level ${level.level}, seed ${seed}: the war chest stores ${stored.get(war.e.id)} gold and holds ${mine!.e.count}${teaching ? ' (the first chest opened of a first run: the count of D2)' : ''}; the plan's counts ${hold.join(', ')}, their gold with the extra ${may.join(', ')}`);
  }, RUNS_THE_LOOP_MS);

  it('credits it at Collect as what it stored times the gold\'s multiplier, on the line of a chest', () => {
    const level = data.level(levelRidden());
    const { events, stored, before, lines, seed } = ride();
    const war = of(events, 'chestDropped').find((d) => d.e.source === WAR)!;
    const got = of(events, 'chestCollected').find((c) => c.e.id === war.e.id);
    expect(got, 'the war chest is collected in the seconds ridden after the fight').toBeDefined();
    const base = stored.get(war.e.id)!;
    expect(got!.e.gold).toBeGreaterThanOrEqual(base);
    const was = before.get(got!.step)!['chest_gold'] ?? 0;
    // The line after the step: the next step's "before" where one sent an event, the ride's last lines where none did.
    const later = [...before.keys()].filter((s) => s > got!.step).sort((a, b) => a - b)[0];
    const now = (later === undefined ? lines : before.get(later)!)['chest_gold'] ?? 0;
    expect(now - was).toBeCloseTo(base * got!.by, 9);
    console.log(`land ${level.land}, level ${level.level}, seed ${seed}: the line chest_gold rose by ${(now - was).toFixed(1)} at its Collect (${base} stored, gold x ${got!.by})`);
  }, RUNS_THE_LOOP_MS);

  it('pays the boss\'s pile for each fight won, the caught one among them', () => {
    const level = data.level(levelRidden());
    const { events, leavers, lines, least, most, seed } = ride();
    const won = of(events, 'bossKilled').length;
    // Every fight to the caught one and the caught one: none got away, none stands.
    expect(won).toBe(leavers[0]! + 1);
    const raw = won * settingNumber('boss_gold_pile');
    expect(lines['boss_gold_pile'] ?? 0).toBeGreaterThanOrEqual(raw * least - 1e-9);
    expect(lines['boss_gold_pile'] ?? 0).toBeLessThanOrEqual(raw * most + 1e-9);
    console.log(`land ${level.land}, level ${level.level}, seed ${seed}: boss_gold_pile ${(lines['boss_gold_pile'] ?? 0).toFixed(1)} for ${won} fights won (gold x ${least} to ${most})`);
  }, RUNS_THE_LOOP_MS);
});
