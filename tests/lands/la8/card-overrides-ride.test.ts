// Two cells "Overrides" of the land's boss cards in a ride of Land 8: the Gold-Seam Titan's Quake of four gaps
// and the Smoke-Chain Bearer's Lattice on the compass points
// (game-plan/boss-cards/LA8-dawnreach-terrace.md l.52, the Quake Stomp's Mark: "Shockwave ring FX6-8 with four
// gaps of 40 degrees, one on each compass point from its feet ..., lined up with the floor's stars", and its
// Overrides: "`breaker.quake.gaps` = four, 40 degrees each, on the compass points (replaces the one turning
// gap)"; l.108, the Lattice's Mark: "Four Landing rings in the kit's plus shape, turned to the compass points",
// and its Overrides: "`bombardier.powder_ring.orientation` = compass (north, east, south, west, not his
// facing)"; l.11: "the four compass points and the four between them", "north being the top of the screen").
//
// MEASURED Dec 9, 2026, in a ride of LA8.8 by the test rider (tests/lands/la8/ride.ts, the riders' first seed):
// each of the Titan's six Quakes was told as ONE mark, a sector of half angle 145 degrees whose middle lay on
// no compass point (the kit's band with its one gap of 70 degrees, ENEMIES-bosses.md l.280); each of the
// Bearer's Lattices laid its four rings 2.5 L from him on his line to the rider and across it (turned 6, 23
// and 17 degrees off the compass points in the first three). No file of src/sim/ reads either name of the data
// (`cardOverride`, src/data/views.ts); the data holds both.
//
// Who cures: the Lattice is the land's own (src/sim/boss/bombardier-la8.ts, by the frame's seam `rings`,
// src/sim/boss/bombardier.ts); the Quake needs a seam the Breaker's frame does not hold (src/sim/boss/breaker.ts,
// BreakerSeams: `shelter` leaves one strip unfilled and no more), which is its owner's.
// THE FORM (the lead's ruling R60 of Dec 9, 2026, 5:23 PM MT: "the test is written anew so that it drives its
// own case and leans on no one ride"): each of the two fights itself is ridden on the real loop, on both bed
// seeds, by the test's hand of ./hand.ts (the fights before written down as done, the wave clock set one tick
// before the fight's mark, the knight's levels and health; all said there). The test rode a whole level
// before, and stood on what one ride of the minutes before the fights happened to bring.
// No number of the game is typed here: the level is the land's first that holds a fight of both cards, by the
// data; a compass point is a quarter of a turn from the next, and the points between lie half a quarter on.
import { describe, expect, it, vi } from 'vitest';
import { cardOverride, levels } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { HazardShape, LevelData } from '../../../src/sim/contract/index';
import { BED_SEEDS, HAND_MS, rideFight } from './hand';

vi.setConfig({ testTimeout: HAND_MS });

/** The land of this folder, by its code in the plan's tables. */
const LAND = 'LA8';
/** The two bosses: the card's name (its headings, l.36 and l.92), the data id, the kit card and the kit's name of the attack (ENEMIES-bosses.md l.277 "Card B3: Quake Stomp", l.394 "Card Bo3: Powder Ring"). */
const TITAN = { card: 'Gold-Seam Titan', id: 'enemy_la8_gold_seam_titan', kit: 'B3', attack: 'Quake Stomp', name: 'breaker.quake.gaps' };
const BEARER = { card: 'Smoke-Chain Bearer', id: 'enemy_la8_smoke_chain_bearer', kit: 'Bo3', attack: 'Powder Ring', name: 'bombardier.powder_ring.orientation' };

/** A quarter of a turn: from one compass point to the next. Geometry, no number of the game. */
const QUARTER = Math.PI / 2;
/** The four compass points as bearings (the contract's angle, atan2(y, x)), and the four between them. */
const POINTS = [0, 1, 2, 3].map((n) => n * QUARTER);
const BETWEEN = POINTS.map((a) => a + QUARTER / 2);
/** An angle brought into the half turn each side of nought. */
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

const { data } = makeFixture();
const mine: LevelData[] = levels
  .flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))))
  .filter((l) => l.landCode === LAND);
/** The land's first level with a fight of each of the two. */
const level = mine
  .filter((l) => [TITAN, BEARER].every((b) => l.fights.some((f) => f.card === b.card)))
  .reduce((a, b) => (b.level < a.level ? b : a));

/** A tell as it was said: its step, where the boss stood, and the shapes of the marks its beats named. */
interface Told { tick: number; x: number; y: number; shapes: HazardShape[] }

/** True where a mark of a band round a middle fills the bearing; a kind this test cannot read is named, not passed. */
function fills(shape: HazardShape, bearing: number): boolean {
  if (shape.kind === 'ring') return true;
  if (shape.kind === 'sector') return Math.abs(wrap(bearing - shape.dir)) <= shape.halfAngle;
  throw new Error('the Quake is told by a mark of the kind ' + shape.kind + ', which this test does not read');
}

/** Each fight of a boss's card in the level, on each seed of the bed. */
const casesOf = (who: typeof TITAN | typeof BEARER) => level.fights.map((f, i) => ({ card: f.card, fight: i })).filter((f) => f.card === who.card)
  .flatMap((f) => BED_SEEDS.map((seed) => ({ ...f, level: level.id, seed, attack: who.attack })));
const cases = [...casesOf(TITAN), ...casesOf(BEARER)];

interface Ridden { began: number; over: boolean; told: Told[] }
const kept = new Map<string, Ridden>();
/** One fight ridden, once: every tell of the card's attack, with the shapes of the marks its beats named, copied at the step. */
function ridden(c: (typeof cases)[number]): Ridden {
  const key = `${c.fight} ${c.seed}`;
  const was = kept.get(key);
  if (was) return was;
  const told: Told[] = [];
  const ride = rideFight(c.level, c.fight, c.seed, (events, state) => {
    const fight = state.boss;
    if (!fight) return;
    const boss = state.enemies.find((b) => b.id === fight.enemyId);
    if (!boss) return;
    const shapes: HazardShape[] = [];
    for (const e of events) {
      if (e.type !== 'attackBeat' || e.id !== fight.enemyId || e.attack !== c.attack || e.beat !== 'tell') continue;
      // THE CAST IS READ BY ITS GROUP: one tell beat is said for a cast and names its first mark; a cast of
      // more marks than one lays the others under that mark's id as their Hazard.group (the contract; the boss
      // builder's word of 5:55 PM and 6:50 PM MT, Dec 9, 2026, of the Quake's fans between its gaps).
      for (const mark of state.hazards) {
        if (mark.id === e.hazard || mark.group === e.hazard) shapes.push(JSON.parse(JSON.stringify(mark.shape)) as HazardShape);
      }
    }
    if (shapes.length > 0) told.push({ tick: state.clock.tick, x: boss.pos.x, y: boss.pos.y, shapes });
  });
  const out: Ridden = { began: ride.began, over: ride.over, told };
  kept.set(key, out);
  return out;
}
/** Every tell of a boss's attack in its fights, on both seeds, each named by its seed. */
const toldOf = (who: typeof TITAN | typeof BEARER): (Told & { seed: number })[] => casesOf(who).flatMap((c) => ridden(c).told.map((t) => ({ ...t, seed: c.seed })));

describe('Land 8: the Overrides of the Titan\'s Quake and the Bearer\'s Lattice in their fights of the land\'s first level with both, ridden by the test\'s hand on both bed seeds', () => {
  it('the data holds both cells', () => {
    expect(cardOverride(TITAN.id, TITAN.kit, TITAN.name)).not.toBeNull();
    expect(cardOverride(BEARER.id, BEARER.kit, BEARER.name)).not.toBeNull();
  });

  it.each(cases)('$card, seed $seed: the fight is fought to its end and tells its $attack in it', (c) => {
    const ride = ridden(c);
    expect(ride.began).toBeGreaterThanOrEqual(0);
    expect(ride.over).toBe(true);
    expect(ride.told.length).toBeGreaterThan(0);
  });

  it.fails('EXPECTED FAIL D4 (game-plan/boss-cards/LA8-dawnreach-terrace.md l.52; the cure is the land\'s team\'s, in src/sim/boss/breaker-la8.ts, on a seam of boss_builder\'s that is not built yet): every Quake of the Titan leaves each of the four compass points from its feet unfilled (l.52, "four gaps ..., one on each compass point")', () => {
    const quakes = toldOf(TITAN);
    expect(quakes.length).toBeGreaterThan(0);
    const filled = quakes.flatMap((q) => POINTS.filter((p) => q.shapes.some((s) => fills(s, p))).map((p) => `seed ${q.seed}, tick ${q.tick}: the point at ${p / QUARTER} quarters is filled`));
    expect(filled).toEqual([]);
  });

  it.fails('EXPECTED FAIL D4 (game-plan/boss-cards/LA8-dawnreach-terrace.md l.52; the cure is the land\'s team\'s, in src/sim/boss/breaker-la8.ts, on a seam of boss_builder\'s that is not built yet): every Quake of the Titan fills each of the four bearings between two compass points (l.52, "four gaps of 40 degrees": the band stands between them)', () => {
    const quakes = toldOf(TITAN);
    expect(quakes.length).toBeGreaterThan(0);
    const open = quakes.flatMap((q) => BETWEEN.filter((p) => !q.shapes.some((s) => fills(s, p))).map((p) => `seed ${q.seed}, tick ${q.tick}: the bearing at ${p / QUARTER} quarters is open`));
    expect(open).toEqual([]);
  });

  it('every ring of the Bearer\'s Lattice lies on a compass point from him (l.108, "turned to the compass points", "not his facing")', () => {
    const lattices = toldOf(BEARER);
    expect(lattices.length).toBeGreaterThan(0);
    const off: string[] = [];
    for (const l of lattices) {
      const rings = l.shapes.flatMap((s) => (s.kind === 'circle' ? [s] : []));
      if (rings.length !== l.shapes.length) off.push(`seed ${l.seed}, tick ${l.tick}: a mark that is no ring`);
      // The middle of the plus is the middle of its rings (the frame may draw the plus in from the wall).
      const mx = rings.reduce((sum, s) => sum + s.x, 0) / rings.length;
      const my = rings.reduce((sum, s) => sum + s.y, 0) / rings.length;
      for (const s of rings) {
        const far = Math.hypot(s.x - mx, s.y - my);
        const bearing = Math.atan2(s.y - my, s.x - mx);
        const point = Math.round(bearing / QUARTER) * QUARTER;
        // The ring's middle beside the place of the same length on the nearest compass point.
        const dx = s.x - (mx + far * Math.cos(point));
        const dy = s.y - (my + far * Math.sin(point));
        try {
          expect(dx).toBeCloseTo(0);
          expect(dy).toBeCloseTo(0);
        } catch {
          off.push(`seed ${l.seed}, tick ${l.tick}: a ring ${far.toFixed(2)} L from the middle, ${((bearing - point) * 180 / Math.PI).toFixed(1)} degrees off the nearest compass point`);
        }
      }
    }
    expect(off).toEqual([]);
  });
});
