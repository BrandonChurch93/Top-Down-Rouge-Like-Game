// THE ROLLING KEG OF THE FUSE ROLL ON THE SCENE'S LIST (card Bo2, game-plan/ENEMIES-bosses.md l.386 to l.388:
// "the keg rolls along the lane at Run; it hurts what it touches (Hit) and bursts at the end of the lane"; the
// effects' sheet 40 and the lead's ruling of Dec 5, 2026, 8:21 AM MT: the kegs "are built on kept pieces once
// the scene hands the items"; the effects' painter's words of the item, src/world/effects/kegs.ts on his
// branch, kegPainter: "`keg_roll`: x, y the front point of the rules' leading band, angle the lane's heading,
// `flown` the L it has rolled"). Before this the scene listed no rolling keg.
// PLAINLY: the ride is the real loop with every real module through the first fight of the plain Bombardier,
// with the integration bed's rider; THE TEST'S HAND fills the knight's health before each tick. THE TEST reads
// the Bombardier's own bag (src/sim/boss/bombardier.ts, BombardierOwn.roll: the lane, its heading, and `fx`,
// `fy`, the front the rules moved the keg to on this tick) as the truth the scene's item is held against. THE
// SCENE READS NONE OF IT: it reads the hazard (kegs.ts, rollOf).
// No number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { kitCard } from '../../../src/data/index';
import { BOMBARDIER_KEY } from '../../../src/sim/boss/bombardier';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { POSE_ALOFT } from '../../../src/scenes/level/bodies';
import { KEG_KIND, KEG_ROLL } from '../../../src/scenes/level/kegs';
import { FLAG } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { copy } from './run';

/** This file's own time limit for the ride of the real loop through a boss's fight. */
const RIDE_MS = 240_000;
/** How near two lengths or angles are one (a rounding of the sums, no number of the game). */
const NEAR = 1e-9;
const TURN = Math.PI * 2;

/** The rolling keg as the Bombardier's bag holds it (bombardier.ts, BombardierOwn.roll). */
interface RollBag { id: number; x0: number; y0: number; x1: number; y1: number; length: number; liveAt: number; endAt: number; heading: number; fx: number; fy: number }
/** Null before the role has laid its bag (the fight's warning). */
const rollOfBag = (fight: BossFight): RollBag | null => (fight.own[BOMBARDIER_KEY] === undefined ? null : (fight.own[BOMBARDIER_KEY] as unknown as { roll: RollBag }).roll);

let named = false;
function namePainter(): void {
  register(KEG_KIND, KEG_ROLL, ANY, () => {});
  named = true;
}
afterEach(() => {
  if (named) unregister(KEG_KIND, KEG_ROLL, ANY);
  named = false;
});

const rolls = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === KEG_KIND && o.look === KEG_ROLL);
/** A body of the list that is laid in the bodies' order by its place (not the struck part of one that winds up). */
const standsInOrder = (o: DrawItem): boolean => o.kind === 'enemy' && o.windPart !== true && o.wind === 0;
/** The least turn between two angles. */
const turned = (p: number, q: number): number => Math.abs(((p - q) % TURN + TURN + Math.PI) % TURN - Math.PI);

const ROLL = kitCard('Bo2').name;

/** Rides the plain Bombardier's first fight; `painted`: with a painter of the look named. */
function ride(painted: boolean): { kegs: number; ticks: number; listed: number; above: number; below: number } {
  if (painted) namePainter();
  const where = fightOf('Bombardier', false);
  const row = data.level(where.level);
  const seed = BED_SEEDS[0];
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state: State = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const model = new SceneModel();
  const cap = 2 * ticksOf(row.lengthS);
  const kegs = new Set<number>();
  /** The rules' front of the keg at the tick before: how far it had rolled; none before its first tick. */
  const rolledBefore = new Map<number, number>();
  const seen = { ticks: 0, listed: 0, above: 0, below: 0 };
  let steps = 0;
  let last = -1;
  let fought = false;
  while (state.run.end === null && steps < cap) {
    state.rider.hp = state.rider.maxHp;
    const events = sim.step(rider.inputs(state)).events;
    steps += 1;
    model.tick(state, events);
    const fight = state.boss;
    if (fight === null) {
      if (fought) break;
      continue;
    }
    fought = true;
    if (state.clock.tick === last) continue;
    last = state.clock.tick;
    const tick = state.clock.tick;
    const what = `${where.level} Bombardier, tick ${tick}`;
    const bag = rollOfBag(fight);
    const hazard = bag !== null && bag.id >= 0 ? state.hazards.find((h) => h.id === bag.id) : undefined;
    const rolling = bag !== null && hazard !== undefined && hazard.phase === 'live' && tick >= bag.liveAt && bag.length > 0;
    if (!rolling) {
      // Told and not yet rolling, or no Fuse Roll: no rolling keg.
      const none = rolls(copy(model.list(state, 0)));
      seen.listed += none.length;
      expect(none.length, `${what}: no keg rolls`).toBe(0);
      continue;
    }
    expect(hazard.attack, `${what}: the rolling keg's mark bears the card's name`).toBe(ROLL);
    seen.ticks += 1;
    kegs.add(bag.id);
    const rolled = Math.hypot(bag.fx - bag.x0, bag.fy - bag.y0);
    const before = rolledBefore.get(bag.id) ?? 0;
    rolledBefore.set(bag.id, rolled);
    const acting = new Set(state.enemies.filter((e) => e.pose === POSE_ALOFT || (e.act !== undefined && (e.act.state === 'tell' || e.act.state === 'strike'))).map((e) => e.id));
    for (const alpha of [0, 1]) {
      const list = copy(model.list(state, alpha));
      const got = rolls(list);
      seen.listed += got.length;
      if (!painted) {
        expect(got.length, `${what}: no painter, no keg`).toBe(0);
        continue;
      }
      expect(got.length, `${what}, alpha ${alpha}: one rolling keg`).toBe(1);
      const g = got[0]!;
      expect(g.id, what).toBe(bag.id);
      // The lane's heading, and how far it has rolled: at the tick's end the rules' own front, at its start
      // the front of the tick before (the lane's start before its first tick). Never ahead of the rules' front.
      expect(turned(g.angle, bag.heading), `${what}: the lane's heading`).toBeLessThan(NEAR);
      const want = alpha === 1 ? rolled : before;
      expect(Math.abs((g.flown ?? -1) - want), `${what}, alpha ${alpha}: the L it has rolled`).toBeLessThan(NEAR);
      expect(g.flown!, what).toBeLessThanOrEqual(rolled + NEAR);
      // Its place: the front point, on the lane's line, so far from the lane's start.
      const ux = (bag.x1 - bag.x0) / bag.length;
      const uy = (bag.y1 - bag.y0) / bag.length;
      expect(Math.hypot(g.x - (bag.x0 + ux * want), g.y - (bag.y0 + uy * want)), `${what}, alpha ${alpha}: the front point`).toBeLessThan(NEAR);
      if (alpha === 1) expect(Math.hypot(g.x - bag.fx, g.y - bag.fy), `${what}: the rules' own front`).toBeLessThan(NEAR);
      expect([g.stateSince, g.until], `${what}: its roll's two ticks`).toEqual([bag.liveAt, bag.endAt]);
      expect(g.flags & FLAG.reduceMotion, what).toBe(0);
      // On the ground among the bodies, by its place: a body higher up lies under it, a lower one over it; the knight over it.
      const at = list.indexOf(g);
      list.forEach((o, m) => {
        if (!standsInOrder(o) || acting.has(o.id)) return;
        if (m < at) { expect(o.y, `${what}: the body ${o.id} is laid under the keg`).toBeLessThanOrEqual(g.y); seen.above++; }
        else { expect(o.y, `${what}: the body ${o.id} is laid over the keg`).toBeGreaterThanOrEqual(g.y); seen.below++; }
      });
      expect(list.findIndex((o) => o.kind === 'rider'), what).toBeGreaterThan(at);
    }
    if (painted && seen.ticks === 1) {
      // The player's word on motion, on this burst as on every burst (reduce-motion.test.ts).
      model.setReduceMotion(true);
      expect(rolls(copy(model.list(state, 1))).map((o) => o.flags & FLAG.reduceMotion), `${what}: Reduce Motion`).toEqual([FLAG.reduceMotion]);
      model.setReduceMotion(false);
    }
  }
  console.log(`keg-roll: ${where.level}, seed ${seed}, painter ${painted ? 'named' : 'not named'}: ${steps} steps; rolling kegs ${kegs.size}, their ticks ${seen.ticks}, items listed ${seen.listed}; bodies laid under a keg ${seen.above}, over one ${seen.below}`);
  expect(fought, 'the fight was met').toBe(true);
  expect(kegs.size, 'the ride saw kegs roll').toBeGreaterThan(0);
  return { kegs: kegs.size, ticks: seen.ticks, listed: seen.listed, above: seen.above, below: seen.below };
}

describe('the rolling keg of the Fuse Roll', () => {
  it('ridden on real modules with its painter named: on every tick a keg rolls, one item at the rules\' own front, with the lane\'s heading and the L it has rolled, among the bodies by its place', () => {
    const got = ride(true);
    expect(got.listed, 'two pictures a tick').toBe(got.ticks + got.ticks);
    expect(got.above + got.below, 'bodies stood in the picture with a rolling keg').toBeGreaterThan(0);
  }, RIDE_MS);

  it('with no painter of the look no rolling keg is listed', () => {
    const got = ride(false);
    expect(got.listed).toBe(0);
    expect(got.ticks, 'ticks a keg rolled').toBeGreaterThan(0);
  }, RIDE_MS);
});
