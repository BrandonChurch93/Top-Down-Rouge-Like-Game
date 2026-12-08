// THE HOLE OF A HAZARD'S SHAPE, RIDDEN ON THE REAL RULES (the mapper's row O1848: "a reader that fills a
// hazard's hole (wholeOf) after the flip of Hazard.shape to HazardShape ... none of them turns a reader before
// the boss builder's Quake lays the first hole"; the first hole is laid, J 80: the Quake of Land 7 is ONE mark,
// the band with the strip as its hole, src/sim/boss/index.ts, quakeMark; card LA7-gloaming-glade.md l.53 "left
// unfilled behind it, in a strip ... on the line from the Boggart through the stone", l.56 "whenever the strip
// is shown it is drawn from the first frame of the Quake's tell").
// The scene's readers of a holed shape are held each on hand-laid shapes (holed.test.ts). Here the WHOLE is
// ridden: the real loop on the level of Land 7's Breaker, the scene's model stepped on every step, its list
// read on every tick a boss's hazard has a hole.
// WHAT IS HELD, on every such tick, in the tell and in the strike:
//  - THE ITEMS: the hazard has its fill, ONE, and each item of it is the WHOLE band's: its point, its two
//    radii, its way and its half angle are the whole shape's (wholeOf), the hole filled;
//  - THE HOLE IS SAID on each of them (kinds.ts, DrawItem.hole), and it is the rules' box: the four corners
//    of the rectangle the item's words say are the four corners of Hazard.shape.hole;
//  - THE SAME STRIP from the first tick of the tell to the last of the strike: the hole said never moves;
//  - no cut of the walls is said (the Quake says no clip), and a holed shape is no lane (footprint.ts, laneOf).
// THE RIDER is the test's own: the bed's kiter until the Boggart's stone stands, then he rides to the middle
// of the strip's line behind the stone and stands there, since the rules show the strip only where the knight
// can reach it (breaker-la7.ts, shelter). His two lengths are read from the data by their names.
// No pack is read and no picture made. Every number is read from the state the rules made or from the data
// by its name; the hair is the test's own.
import { describe, expect, it } from 'vitest';
import { STEER_GRID, isHoled, ticksOf, wholeOf } from '../../../src/sim/contract/index';
import type { BoxShape, Hazard, InputBody, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { laneOf } from '../../../src/scenes/level/footprint';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, clearSteer, data, start } from '../../sim/integration/bed';
import { copy } from './run';

/** This file's own time limit for the ride of the real loop to a boss's fight and into it. */
const RIDE_MS = 240_000;
/** The land whose Breaker lays the first hole, and the form ridden: the test's condition. */
const LAND = 7;
const STRONGER = false;
/** How near two lengths are one, in L: a rounding of the sums, no number of the game. */
const NEAR = 1e-9;

/** The bed's kiter until a round barrier stands in a fight; then to the strip's middle line behind it, and still. */
class Shelterer {
  private readonly bed: EveryTickRider;
  constructor(seed: number) {
    this.bed = new EveryTickRider(seed);
  }

  inputs(state: State): InputBody[] {
    // The bed's rider draws on every step, so his stream runs alike whoever steers.
    const usual = this.bed.inputs(state);
    const fight = state.boss;
    const stone = (state.field.barriers ?? []).find((b) => b.shape.kind === 'circle');
    const boss = fight ? state.enemies.find((e) => e.id === fight.enemyId) : undefined;
    if (state.run.overlay !== null || !fight || !stone || !boss || stone.shape.kind !== 'circle') return usual;
    const s = stone.shape;
    const away = Math.hypot(s.x - boss.pos.x, s.y - boss.pos.y);
    if (away <= 0) return usual;
    const beyond = s.r + data.number('boggart.lee_width_L') / 2;
    const dx = s.x + ((s.x - boss.pos.x) / away) * beyond - state.rider.pos.x;
    const dy = s.y + ((s.y - boss.pos.y) / away) * beyond - state.rider.pos.y;
    const d = Math.hypot(dx, dy);
    if (d < data.number('rider_hurt_radius_L')) return [{ type: 'steer', x: 0, y: 0 }];
    let x = dx / d;
    let y = dy / d;
    const clear = clearSteer(state, x, y);
    if (clear !== null) [x, y] = clear;
    return [{ type: 'steer', x: Math.round(x * STEER_GRID) + 0, y: Math.round(y * STEER_GRID) + 0 }];
  }
}

/** A hazard's items of the ground in a picture. */
const itemsOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => list.filter((o) => o.id === h.id && (o.kind === 'hazard' || o.kind === 'warning'));

type Corner = [number, number];
const sorted = (cs: Corner[]): Corner[] => cs.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);

/** The four corners of the rules' box: its middle, its half length along (hx, hy), its half width across. */
function cornersOfBox(b: BoxShape): Corner[] {
  const half = Math.hypot(b.hx, b.hy);
  const nx = half > 0 ? -b.hy / half : 0;
  const ny = half > 0 ? b.hx / half : 0;
  return sorted([-1, 1].flatMap((e) => [-1, 1].map((side): Corner => [b.x + e * b.hx + side * nx * b.w, b.y + e * b.hy + side * ny * b.w])));
}

/** The four corners of the rectangle a hole's words say (kinds.ts, DrawItem.hole: a box as footprint.ts says one). */
function cornersOfHole(h: NonNullable<DrawItem['hole']>): Corner[] {
  const mx = (h.x + h.x2) / 2;
  const my = (h.y + h.y2) / 2;
  const ux = Math.cos(h.angle);
  const uy = Math.sin(h.angle);
  return sorted([-1, 1].flatMap((e) => [-1, 1].map((side): Corner => [mx + e * ux * h.size2 - side * uy * h.size, my + e * uy * h.size2 + side * ux * h.size])));
}

describe(`the hole of a hazard's shape ridden on the real rules, Land ${LAND}'s Breaker (O1848; LA7-gloaming-glade.md l.53)`, () => {
  it('on every tick of a Quake with its strip, in the tell and in the strike, each item of the band is the whole band\'s and says the hole, the rules\' box, the same from the first tick to the last', () => {
    const where = fightOf('Breaker', STRONGER, LAND);
    const row = data.level(where.level);
    const seed = BED_SEEDS[0];
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
    const state: State = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
    state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
    const rider = new Shelterer(seed);
    const model = new SceneModel();
    const cap = 2 * ticksOf(row.lengthS);
    const seen = { tell: 0, live: 0, items: 0, hazards: new Set<number>(), attacks: new Set<string>(), bossHazards: new Set<number>() };
    /** The hole each holed hazard said first, by its id. */
    const first = new Map<number, NonNullable<DrawItem['hole']>>();
    let steps = 0;
    let last = -1;
    let fought = false;
    let was = false;
    while (state.run.end === null && steps < cap) {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(rider.inputs(state)).events;
      steps += 1;
      model.tick(state, events);
      if (state.boss === null) {
        if (fought) break;
        continue;
      }
      fought = true;
      if (state.clock.tick === last) continue;
      last = state.clock.tick;
      for (const h of state.hazards) if (h.owner === 'boss') seen.bossHazards.add(h.id);
      const holed = state.hazards.filter((h) => h.owner === 'boss' && (h.phase === 'tell' || h.phase === 'live') && isHoled(h.shape));
      if (holed.length === 0) {
        // The first Quake with a strip is over: the ride has shown what it rides for.
        if (was) break;
        continue;
      }
      was = true;
      const list = copy(model.list(state, 0));
      for (const h of holed) {
        const what = `${where.level}, tick ${state.clock.tick}, hazard ${h.id} (${h.attack}, ${h.phase})`;
        if (!isHoled(h.shape)) throw new Error(`${what}: no hole`);
        seen.hazards.add(h.id);
        if (h.attack !== undefined) seen.attacks.add(h.attack);
        if (h.phase === 'tell') seen.tell += 1;
        else seen.live += 1;
        const whole = wholeOf(h.shape);
        if (whole.kind !== 'sector') throw new Error(`${what}: the test reads a band, and the whole is a ${whole.kind}`);
        // A holed shape is no lane, as its whole is none.
        expect(laneOf(h.shape), what).toBeNull();
        const items = itemsOf(list, h);
        expect(items.filter((o) => o.line !== true).length, `${what}: one fill`).toBe(1);
        const want = cornersOfBox(h.shape.hole);
        for (const o of items) {
          // THE WHOLE BAND'S: the hole filled.
          expect([o.x, o.y, o.size, o.size2, o.angle, o.arc], `${what}: the item is the whole band's`).toEqual([whole.x, whole.y, whole.rOuter, whole.rInner, whole.dir, whole.halfAngle]);
          expect(o.form, what).toBe(h.phase);
          expect(o.cut, `${what}: no cut of the walls`).toBeUndefined();
          // THE HOLE IS SAID, and it is the rules' box.
          expect(o.hole, `${what}: the item says the hole`).toBeDefined();
          const got = cornersOfHole(o.hole!);
          for (let k = 0; k < want.length; k++) {
            expect(Math.abs(got[k]![0] - want[k]![0]), `${what}: corner ${k} of the hole, along x`).toBeLessThanOrEqual(NEAR);
            expect(Math.abs(got[k]![1] - want[k]![1]), `${what}: corner ${k} of the hole, along y`).toBeLessThanOrEqual(NEAR);
          }
          // THE SAME STRIP from the first tick to the last.
          const before = first.get(h.id);
          if (before === undefined) first.set(h.id, { ...o.hole! });
          else expect(o.hole, `${what}: the hole said has moved`).toEqual(before);
          seen.items += 1;
        }
      }
    }
    console.log(`quake-hole: ${where.level}, seed ${seed}: ${steps} steps; hazards of the boss seen ${seen.bossHazards.size}, of them with a hole ${seen.hazards.size} (${[...seen.attacks].join(', ')}); its ticks in the tell ${seen.tell}, in the strike ${seen.live}; items read ${seen.items}`);
    expect(seen.hazards.size, 'the ride saw a hazard with a hole').toBeGreaterThan(0);
    expect(seen.tell, 'the ride saw it in its tell').toBeGreaterThan(0);
    expect(seen.live, 'the ride saw it strike').toBeGreaterThan(0);
  }, RIDE_MS);
});
