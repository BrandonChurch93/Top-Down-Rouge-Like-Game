// NO FIRST LISTING OF A LORD'S MARK STANDS AFTER HIS BODY (the keeper's row O1693; the lead's order of Dec 8,
// 2026, 11:33 AM MT: "THE GUARD ... on a real ride of a lords fight no first listing of his mark stands after
// his body. It passes today, so show that it bites by one edit put back"; his ruling of 2:06 PM MT: "THE
// GUARD stands as ordered ... and holds ONE case more: a sweep aimed straight up, set by hand in the test").
// The fault it guards (the knight's painter, Dec 5, 2026, 5:53 PM MT, STATED): "at the sweep's tell 2 the
// game's pale warning mark is laid OVER the lord's legs".
//
// A FIRST LISTING is an item of the kind `hazard` that does not say `line` (kinds.ts, DrawItem.line:
// "Undefined on the first listing"): the one a painter lays whole, wash and fill and front. Every later
// listing of the same mark says `line` (the line of R123, and the edges over the weapons' shapes, which say
// `edges` too) and a painter lays of it lines alone, less its maker's laid box. So a mark's fill is under its
// maker's picture where its first listing stands BEFORE his item of the kind `enemy` in the list, and
// nowhere else.
//
// THE RIDE: a lord's level on the real loop with every real module, by the recipe of held.test.ts (which is
// tests/sim/boss/lords/ride-suite.ts's: the wave's clock one tick before the lord's mark and the fights before
// his marked done; levels given through the real cards.gainXp; the knight's health filled before each tick;
// the bed's rider who keeps far, and that suite's circle round the lord), to the lord's killing hit.
// WHAT IS HELD OF IT:
//  (1) at every tick of his fight and at each alpha, every first listing of a mark he made stands before his
//      body in the list; and the ride gave such listings, and later listings of them after his body (so the
//      ride is no empty one, and the order asked is one the list really has both sides of);
//  (2) THE SWEEP AIMED STRAIGHT UP, set by hand: at the first tell of a mark of his that is a sector, the
//      state is copied and the same mark is laid once more by his id, turned to point straight up the screen
//      (over his own painted body, which stands up the screen from his feet). Its first listing stands before
//      his body; its later listing stands after it and names him its maker, so that a painter cuts his box.
// No number of the game is typed: the level, the lord, his marks and every length are read from the ride.
import { describe, expect, it } from 'vitest';
import { STEER_GRID, addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, InputBody, State } from '../../../src/sim/contract/index';
import { isLordFight, lordOwn } from '../../../src/sim/boss/lords/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { lordLevel } from '../../sim/boss/lords/helpers';
import { AwayRider, BED_SEEDS, data, start } from '../../sim/integration/bed';

/** This file's own time limit, in milliseconds: the ride of the real loop. */
const RIDE_MS = 240_000;
/** The test's own choices, no numbers of the game (as held.test.ts): the land, the levels given, how near the rider circles. */
const LAND = 1;
const LEVELS = 30;
const ORBIT_L = 1;
const ORBIT_STEP = 0.5;
/** The alphas a picture is asked at: a tick's start and its middle. */
const ALPHAS = [0, 0.5];
/** Straight up the screen, as a sector's `dir` (the y of the ground grows down the screen). */
const UP = -Math.PI / 2;

/** ride-suite.ts, circle: round the lord, ORBIT_L from his body's edge, so the short weapons reach. */
function circle(state: State): InputBody[] | null {
  const fight = state.boss;
  const body = fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
  if (state.run.overlay !== null || fight === null || body === undefined || fight.stage !== 'fight') return null;
  const a = Math.atan2(state.rider.pos.y - body.pos.y, state.rider.pos.x - body.pos.x) + ORBIT_STEP;
  const dx = body.pos.x + Math.cos(a) * (ORBIT_L + body.radius) - state.rider.pos.x;
  const dy = body.pos.y + Math.sin(a) * (ORBIT_L + body.radius) - state.rider.pos.y;
  const d = Math.hypot(dx, dy);
  if (!(d > 0)) return null;
  return [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
}

/** What a list says of the marks a body made: his place in it, his marks' first listings after him, and the counts. */
interface Read { body: number; first: number; firstAfter: DrawItem[]; later: number; laterAfter: number }
function read(list: readonly DrawItem[], maker: number, only?: number): Read {
  const out: Read = { body: list.findIndex((it) => it.kind === 'enemy' && it.id === maker), first: 0, firstAfter: [], later: 0, laterAfter: 0 };
  for (let i = 0; i < list.length; i++) {
    const it = list[i]!;
    if (it.kind !== 'hazard' || it.maker !== maker || (only !== undefined && it.id !== only)) continue;
    if (it.line === undefined) {
      out.first += 1;
      if (out.body < 0 || i > out.body) out.firstAfter.push(it);
    } else {
      out.later += 1;
      if (out.body >= 0 && i > out.body) out.laterAfter += 1;
    }
  }
  return out;
}

describe('a lord\'s mark and his body in the list (row O1693; the lead\'s order of Dec 8, 2026, 11:33 AM MT)', () => {
  it('a lord\'s fight ridden on real modules: no first listing of a mark he made stands after his body; and a sweep of his set by hand straight up is listed the same', () => {
    const id = lordLevel({ data }, LAND);
    const level = data.level(id);
    const lordAt = level.fights.findIndex((x) => x.row.lord === true);
    expect(lordAt, `${id} has a lord's fight`).toBeGreaterThanOrEqual(0);
    const seed = BED_SEEDS[0];
    const sim = createSim({ ...start, level: id, firstRun: false }, seed, 'computer', buildModules());
    const state: State = sim.state;
    state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < lordAt);
    state.clock.wave = ticksOf(level.fights[lordAt]!.atS) - 1;
    for (let i = 0; i < LEVELS; i += 1) sim.modules.cards.gainXp(state, sim.ctx, sim.modules.cards.xpForNextLevel(state, sim.ctx), 'test');
    const kiter = new AwayRider(seed, 'far');
    const model = new SceneModel();

    const cap = 2 * ticksOf(level.lengthS);
    let steps = 0;
    let lord = -1;
    let hitAt = -1;
    let pictures = 0;
    let first = 0;
    let later = 0;
    let laterAfter = 0;
    const marks = new Set<number>();
    const after: string[] = [];
    let hand: { tick: number; from: number; first: number; firstAfter: number; later: number; laterAfter: number; makers: boolean } | null = null;
    while (steps < cap && hitAt < 0 && state.run.end === null) {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(circle(state) ?? kiter.inputs(state)).events;
      steps += 1;
      model.tick(state, events);
      const now = state.clock.tick;
      const fight = state.boss;
      if (fight === null || !isLordFight(fight)) continue;
      if (lord < 0) lord = fight.enemyId;
      if (lordOwn(fight).step === 'dying') hitAt = now;
      // (1) every first listing of a mark of his stands before his body.
      for (const alpha of ALPHAS) {
        const got = read(model.list(state, alpha), lord);
        if (got.first + got.later === 0) continue;
        pictures += 1;
        first += got.first;
        later += got.later;
        laterAfter += got.laterAfter;
        for (const it of got.firstAfter) {
          marks.add(it.id);
          after.push(`tick ${now}, alpha ${alpha}: the mark ${it.id} ("${it.look}", ${it.form})${got.body < 0 ? ', his body not listed' : ''}`);
        }
      }
      // (2) the sweep aimed straight up, set by hand, once: at the first tell of a sector of his.
      const sweep: Hazard | undefined = hand !== null ? undefined : state.hazards.find((h) => h.ownerId === lord && h.phase === 'tell' && h.shape.kind === 'sector');
      if (sweep !== undefined && sweep.shape.kind === 'sector') {
        const copy: State = structuredClone(state);
        const taken: Hazard = structuredClone(sweep);
        const from: number = taken.id;
        const { id: _id, ...rest } = taken;
        const up = addHazard(copy, { ...rest, shape: { ...sweep.shape, dir: UP } });
        const other = new SceneModel();
        other.tick(copy, []);
        hand = { tick: now, from, first: 0, firstAfter: 0, later: 0, laterAfter: 0, makers: true };
        for (const alpha of ALPHAS) {
          const list = other.list(copy, alpha);
          const got = read(list, lord, up.id);
          hand.first += got.first;
          hand.firstAfter += got.firstAfter.length;
          hand.later += got.later;
          hand.laterAfter += got.laterAfter;
          for (const it of list) if (it.kind === 'hazard' && it.id === up.id && it.maker !== lord) hand.makers = false;
        }
      }
    }
    console.log(`lord's mark under his body: ${id}, ${steps} steps, the lord ${lord}, the killing hit at tick ${hitAt}; ${pictures} pictures with a mark of his: ${first} first listings, ${after.length} of them after his body (${marks.size} marks); ${later} later listings, ${laterAfter} after his body; the sweep set straight up at tick ${hand?.tick ?? -1} from the mark ${hand?.from ?? -1}: ${hand?.first ?? 0} first listings, ${hand?.firstAfter ?? 0} after his body, ${hand?.later ?? 0} later listings, ${hand?.laterAfter ?? 0} after his body`);
    expect(lord, 'the ride reached the lord').toBeGreaterThanOrEqual(0);
    expect(hitAt, 'the ride reached the killing hit').toBeGreaterThanOrEqual(0);
    // (1) THE GUARD, asked first so that a break of it is the failure named.
    expect(after.length, `first listings of a mark of the lord's after his body, of ${first}; the first of them: ${after[0] ?? 'none'}`).toBe(0);
    // The ride is no empty one: marks of his were listed, first and later, and the later ones stand after him.
    expect(first, 'first listings of his marks in the ride').toBeGreaterThan(0);
    expect(later, 'later listings of his marks in the ride').toBeGreaterThan(0);
    expect(laterAfter, 'every later listing of his marks stands after his body').toBe(later);
    // (2)
    expect(hand, 'the ride gave a tell of a sector of his to turn straight up').not.toBeNull();
    expect(hand!.first, 'the sweep set straight up: listed first at each alpha').toBe(ALPHAS.length);
    expect(hand!.firstAfter, 'the sweep set straight up: first listings after his body').toBe(0);
    expect(hand!.later, 'the sweep set straight up: listed once more').toBeGreaterThan(0);
    expect(hand!.laterAfter, 'the sweep set straight up: its later listings stand after his body').toBe(hand!.later);
    expect(hand!.makers, 'the sweep set straight up: every listing names him its maker').toBe(true);
  }, RIDE_MS);
});
