// LAND 2, THE RELIC STAG CHASED (the keeper's row O2397, what the rides of the two riders do not draw: on 17
// runners of 9 rides, MEASURED Dec 9, 2026, no rider came within the burst's range of one, so the clause of
// the burst asked nothing there). Here a knight rides at the Stag for the whole of its escape clock, and the
// same watcher and the same clause as the rides (ride.ts, waves.ts burstFaults) read what it does.
//
// The plan: game-plan/ENEMIES-behaviours.md l.488 ("Once within 1.20 L of the rider, can Sprint for
// `plunderer_burst_s` 0.70 s, then Run for at least `plunderer_burst_rest_s` 2.80 s before bursting again"),
// l.492 to l.497 (the Back Kick, "once per life"), l.500 ("Tougher tier stays Light and shortens
// `plunderer_burst_rest_s` to 2.40 s"); game-plan/ENEMIES-rosters.md l.226 (the Relic Stag, Land 2's Plunderer).
// The hand's own tests hold the burst and the kick on a bed of the hand, on Land 1's body
// (tests/sim/enemies/plunderer.test.ts, the enemies builder's); this holds them for Land 2's body in both
// tiers on the real loop.
//
// The bed is the real loop with the real modules but the director, the weapons and the cards (their stubs: no
// wave, no shot and no hand of cards, so the Stag is alone with the knight and is not killed), on the first
// level of Land 2, from the one that first meets the runner on, whose field is the Open Field. The test is not
// about the view: its bed lies at a view of one by name (ZOOM_NONE). No number of the game is typed: every
// measure is the data's by its name.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildModules, createSim, levelId, stubModules } from '../../../src/sim/index';
import type { Enemy, InputBody, LevelData, State } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/loop/index';
import { goldLessonLevel, goldRunner } from '../../../src/sim/director/plan-of-level';
import { keysOf } from '../../../src/sim/enemies/hand';
import { OPEN_FIELD, mapShape } from '../../../src/sim/field/maps';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';
import type { BedRider } from '../../sim/integration/bed';
import { RUNNER_ROLE, Watcher, land, levelAt } from './ride';
import type { Seen } from './ride';
import { num } from '../../../src/sim/enemies/reads';
import { RUNNER_CARD, burstFaults } from './waves';

/** The time limit of a test of this file, in the machine's milliseconds: it rides the real loop; no number of the game. */
const LIMIT_MS = 240_000;
/** Counts and words of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
const FIRST = 0;
/** How far from the knight the Stag is put, in parts of the view's width: inside the view. */
const VIEW_PART = 4;
/** The two tiers of the body: plain, and tougher as the director asks for it (the contract's SpawnRequest.tougher). */
const TIERS = [['plain', false], ['tougher', true]] as const;

/**
 * A knight who rides at the land's gold runner at full tilt while it is farther off than the reach of its
 * kick (the card's own range), and lets the stick go inside it and when there is none: he trails it and does
 * not ride into it. (A knight who rides into it meets the ordinary touch of a regular's body, ENEMIES-behaviours.md
 * l.27 and l.756, each `contact_damage_interval_s`, and MEASURED on the first form of this rider the run was
 * lost before the clock's end; that is the plan's "a straight chase is the one angle it can ward off", l.498,
 * and no difference.)
 */
class Chaser implements BedRider {
  inputs(state: State): InputBody[] {
    const e = state.enemies.find((o) => o.role === RUNNER_ROLE && !o.gone);
    if (e === undefined) return [{ type: 'steer', x: NONE, y: NONE }];
    const dx = e.pos.x - state.rider.pos.x;
    const dy = e.pos.y - state.rider.pos.y;
    const d = Math.hypot(dx, dy);
    if (d <= num(RUNNER_CARD, 'range_L')) return [{ type: 'steer', x: NONE, y: NONE }];
    return [{ type: 'steer', x: dx / d, y: dy / d }];
  }
}

/** `kicks`: the warnings of a kick that began; `near`: the ticks the knight stood within the kick's range of the Stag. */
interface Chased { level: LevelData; seen: Seen; e: Enemy; kicks: number; near: number; riderHp: number; phase: State['run']['phase'] }

/** The real loop on the land's first Open Field level that has a gold runner; no wave, no shot, no hand of cards. */
function simOf(): Sim {
  const stubs = stubModules();
  const lesson = goldLessonLevel(data, levelAt(FIRST).landCode);
  if (lesson === null) throw new Error('the land has no gold runner');
  for (const row of land.levels) {
    if (row.level < lesson) continue;
    const sim = createSim({ ...start, fieldZoomStart: ZOOM_NONE, level: levelId({ land: land.number, level: row.level }) }, BED_SEEDS[FIRST], 'computer', { ...buildModules(), director: stubs.director, weapons: stubs.weapons, cards: stubs.cards });
    if (mapShape(sim.state) === OPEN_FIELD) return sim;
  }
  throw new Error('the land has no Open Field level with a gold runner');
}

/** One Stag of a tier put into the view and chased for the whole of its escape clock, watched as a ride is. */
function chase(tougher: boolean): Chased {
  const sim = simOf();
  const { state, ctx } = sim;
  const clock = ctx.ticks(ctx.data.number('gold_runner_escape_s'));
  for (let i = NONE; i < clock && state.run.phase !== 'live'; i += ONE) sim.step([]);
  expect(state.run.phase).toBe('live');
  const level = sim.data.level(state.meta.start.level);
  const runner = goldRunner(sim.data, level);
  if (runner === null) throw new Error('the level has no gold runner');
  const e = ctx.modules.enemies.spawn(state, ctx, {
    body: runner.id, form: 'regular', pos: { x: state.rider.pos.x + state.view.w / VIEW_PART, y: state.rider.pos.y }, hpMult: ONE, hp: null, slot: -ONE,
    ...(tougher ? { tougher: true as const } : {}),
  });
  const watcher = new Watcher(new Chaser());
  // A kick is counted where its warning begins: a regular's Back Kick lays no mark (l.493), and its strike
  // is spent in the step that lands it, so the list of hazards after a step may never hold it.
  let kicks = NONE;
  let near = NONE;
  let was = keysOf(e).st;
  for (let i = NONE; i < clock && !e.gone; i += ONE) {
    sim.step(watcher.inputs(state));
    const st = keysOf(e).st;
    if (st === 'tell' && was !== 'tell') kicks += ONE;
    was = st;
    if (Math.hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y) <= num(RUNNER_CARD, 'range_L')) near += ONE;
  }
  return { level, seen: watcher.seen, e, kicks, near, riderHp: state.rider.hp / state.rider.maxHp, phase: state.run.phase };
}

describe('Land 2: the Relic Stag chased for its whole escape clock (ENEMIES-behaviours.md l.488, l.492 to l.500; the keeper\'s row O2397)', () => {
  it.each(TIERS)('a %s Stag: it is the land\'s Plunderer of that tier, it bursts more than once, each burst is no longer than the data\'s and each rest no shorter than its tier\'s, and it kicks once', { timeout: LIMIT_MS }, (_tier, tougher) => {
    const c = chase(tougher);
    const runners = c.seen.runners;
    expect(runners.length).toBe(ONE);
    const r = runners[FIRST]!;
    expect([c.e.role, r.tougher, c.e.gone]).toEqual([RUNNER_ROLE, tougher, false]);
    console.log(`  ${c.level.id}, a ${tougher ? 'tougher' : 'plain'} Stag chased: ${r.bursts.length} bursts (first seen with ${r.bursts.map((b) => b.until - b.tick).join(', ')} ticks of Sprint left, rests of ${r.bursts.map((b) => b.restUntil - b.until).join(', ')} ticks), ${c.kicks} warnings of a kick, kicked ${r.kicked}, the knight within the kick's range on ${c.near} ticks; the knight's health ${c.riderHp.toFixed(2)} of one`);
    expect(r.bursts.length).toBeGreaterThan(ONE);
    expect(burstFaults({ level: c.level, seen: c.seen })).toEqual([]);
    // Once per life (l.492): the knight trails it inside the kick's range on tick after tick, and one warning begins.
    expect(c.near).toBeGreaterThan(ONE);
    expect([c.kicks, r.kicked]).toEqual([ONE, true]);
    // The chase was a whole one: the knight lived to the clock's end and the run stayed live.
    expect([c.riderHp > NONE, c.phase]).toEqual([true, 'live']);
  });
});
