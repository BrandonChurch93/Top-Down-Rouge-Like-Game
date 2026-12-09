// LAND 3, A DIFFERENCE: THE GIANT MARSH LEECH LEAVES NO LINGERING BILE.
// The plan: game-plan/boss-cards/LA3-blighted-mire.md l.200 ("Lingering Bile (LR74): A completed Giant Cut-in
// can leave the regular's pool at its actual landing point. Use the unscaled rule in ENEMIES-behaviours.md,
// including its separate full Landing ring, timing and `LandRule.LingeringBileCap` ... No pool from Pounce
// Chain or an interrupted Cut-in"); game-plan/ENEMIES-bosses.md l.612 (LR74: "These giants carry it: ...
// Giant Marsh Leech"); the rule's own card, game-plan/ENEMIES-behaviours.md l.548 to l.557.
// The build on main 988badfc: the boss says the end of the giant's inherited cut through the contract's seam
// (EnemiesModule.landRuleEnded), and no rule of the enemies answers it with the land's pool
// (src/sim/enemies/landrule.ts, carries(): the forms regular and elite alone).
// This file plays THE REAL LOOP (createSim, every real module, the level of the data that holds the giant,
// from one tick before the fight's mark) at a view of 1 by name. The knight is handed no input and stands
// where the fight finds him, carries no weapon (the giant lives the whole ride) and his health is made whole
// before every step (the case asks what the cut leaves, not who lives). Every number of the game is read
// from the data; the span of the ride is a length of the test's own.
// The cure is the owner's of the rule's file (enemies_builder), with the giant's owner (boss_builder) told.
// THE DIFFERENCE IS CARRIED AS EXPECTED FAILS (the lead's rule R47 of 3:41 PM MT, Dec 9, 2026: "a land head
// rides a round only green. Each difference is an expected fail (it.fails) named EXPECTED FAIL Dn (plan
// lines; whose cure it is): what it holds"; "the owner of the cure takes mark and row out in the sha of the
// cure"). The two clauses below assert what the plan asks and fail today for that reason alone (the first
// test holds that the ride is the case); each has its row in tests/tools/skips.list.ts.
// TO FLIP ONE: write `it` for `it.fails`, take "EXPECTED FAIL D1 (...): " off its name and its row out of the
// list; once the cure makes a clause pass, vitest reds its expected fail until that is done.
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { Hazard } from '../../../src/sim/contract/index';
import { levels } from '../../../src/data/index';
import { BILE_RULE, bileMeasures } from '../../../src/sim/enemies/landrule';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). PICK (no line of the plan): the least
 * the rule names. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const data = buildData();
/** The land's code and the giant the plan names as the rule's carrier (ENEMIES-bosses.md l.612). */
const LAND = 'LA3';
const GIANT = 'Giant Marsh Leech';
/** The giant's inherited cut, by the name its beats carry (boss-cards/LA3-blighted-mire.md l.200). */
const CUT = 'Giant Cut-in';
const SEED = 20261209;
/** The length of the ride from the fight's first tick, in seconds: a length of the test's own, no number of the game. */
const SPAN_S = 60;

/** The level of the land whose fight is the giant, and the fight's place in the level's row. */
function fightOf(): { id: LevelId; fight: number } {
  const land = levels.find((l) => l.code === LAND);
  if (!land) throw new Error(`no land ${LAND} in the levels`);
  for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.cardName === GIANT);
    if (fight >= 0) return { id: `${LAND}.${lv.level}` as LevelId, fight };
  }
  throw new Error(`no fight of the ${GIANT}`);
}

interface Ride {
  /** True when the fight was reached and the giant stood. */
  reached: boolean;
  /** The giant's cuts that ran to their recovery after a strike (a completed Giant Cut-in). */
  cuts: number;
  /** The pools of the land's rule laid while the giant fought, each once, as they stood when first seen. */
  pools: { shape: Hazard['shape']; tell: number; live: number; cls: string; once: boolean }[];
  /** The bodies beside the giant that stood in the fight, most on one tick (a pool of theirs would not be the giant's). */
  others: number;
  /** The rule's tell and live time in ticks, by the run's own clock (bileMeasures, in seconds). */
  tellTicks: number;
  liveTicks: number;
}

function ride(): Ride {
  const level = fightOf();
  const row = data.level(level.id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false, fieldZoomStart: ZOOM_NONE }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const span = ctx.ticks(SPAN_S);
  const cap = 4 * ctx.ticks(data.number('boss_warning_s')) + span;
  const m = bileMeasures();
  const got: Ride = { reached: false, cuts: 0, pools: [], others: 0, tellTicks: ctx.ticks(m.tell), liveTicks: ctx.ticks(m.live) };
  const seen = new Set<number>();
  const struck = new Set<number>();
  let fought = 0;
  for (let i = 0; i < cap && fought < span; i++) {
    state.rider.hp = state.rider.maxHp;
    const out = sim.step([]);
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (fight === null || body === undefined) {
      if (got.reached) break;
      continue;
    }
    got.reached = true;
    fought += 1;
    got.others = Math.max(got.others, state.enemies.filter((e) => !e.gone && e.id !== body.id).length);
    for (const e of out.events) {
      if (e.type !== 'attackBeat' || e.attack !== CUT || e.id !== body.id) continue;
      if (e.beat === 'strike') struck.add(e.id);
      if (e.beat === 'recovery' && struck.delete(e.id)) got.cuts += 1;
    }
    for (const h of state.hazards) {
      if (seen.has(h.id)) continue;
      seen.add(h.id);
      // A pool of the rule: a deposit that hurts (a claim and a site's rest never go live and hold no size).
      if (h.own['rule'] !== BILE_RULE || h.own['rest'] === true || h.shape.kind !== 'circle' || !(h.shape.r > 0)) continue;
      got.pools.push({ shape: { ...h.shape }, tell: h.liveAt - state.clock.tick, live: h.endAt - h.liveAt, cls: h.class, once: h.once });
    }
  }
  return got;
}

describe(`Land 3: the ${GIANT} carries Lingering Bile (boss-cards/LA3-blighted-mire.md l.200; ENEMIES-bosses.md l.612)`, () => {
  const got = ride();

  it('the ride is the case: the giant fights alone and completes his inherited cut', () => {
    expect(got.reached, 'the fight was reached').toBe(true);
    expect(got.cuts, `completed ${CUT}s over the ride`).toBeGreaterThan(0);
    expect(got.others, 'bodies beside the giant in the ring').toBe(0);
  });

  it.fails(`EXPECTED FAIL D1 (game-plan/boss-cards/LA3-blighted-mire.md l.200, ENEMIES-bosses.md l.612; the cure is enemies_builder's): a completed ${CUT} leaves the regular's pool: one at least over the ride`, () => {
    expect(got.cuts).toBeGreaterThan(0);
    expect(got.pools.length, `pools of ${BILE_RULE} laid over ${got.cuts} completed ${CUT}s`).toBeGreaterThan(0);
  });

  it.fails("EXPECTED FAIL D1 (game-plan/boss-cards/LA3-blighted-mire.md l.200, ENEMIES-behaviours.md l.548 to l.557; the cure is enemies_builder's): the giant's pool is the unscaled rule's: its ring, its tell, its live time, one Graze", () => {
    const m = bileMeasures();
    expect(got.pools.length).toBeGreaterThan(0);
    for (const p of got.pools) {
      expect(p.shape.kind).toBe('circle');
      if (p.shape.kind === 'circle') expect(p.shape.r).toBeCloseTo(m.radius, 9);
      expect(p.tell).toBeGreaterThan(0);
      expect(p.tell).toBeLessThanOrEqual(got.tellTicks);
      expect(p.live).toBe(got.liveTicks);
      expect(p.cls).toBe('Graze');
      expect(p.once).toBe(true);
    }
  });
});
