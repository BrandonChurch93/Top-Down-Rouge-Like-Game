// Between the Stilts in a ridden game (OWED O263; the card, game-plan/boss-cards/LA7-gloaming-glade.md l.166:
// "While the stilts are planted wide the Herald's body gives no shove ... and the stilts are thin posts that
// do not block the knight"; l.167 "ride straight under it between the stilts").
//
// The real loop (src/sim/loop/) with every real module of the registry, the rider's and the boss's too: no
// role and no signature is handed in by the test, and the knight is moved by his inputs alone. The level is
// the data's first whose fight is the Warlord's in land 7, in each form (role-helpers.ts, fightOf). The hand
// of the measure, as tests/sim/boss/warlord-ride.ts has it: the knight starts as a first ride starts, the
// wave's clock is put one tick before the Herald's fight and the fights before it are marked done, and his
// health is filled before every tick (he rides in among the guards: whether he lives there is not asked).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { BETWEEN_THE_STILTS_KEY, stiltsOwn } from '../../../src/sim/boss/warlord-la7';
import { ticksOf } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import { phasing } from '../../../src/sim/rider/index';
import type { InputBody } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { fightOf } from './role-helpers';

/** The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every real module (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test); no number of the game. */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const LAND = 7;
/**
 * The longest a ride of this file may take on a loaded machine, in ms: a limit of the test, a number of its
 * own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop).
 */
const LONG = 240_000;
const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/** A length under which two places are one to this file's reading: a slack of the test, no number of the game. */
const HAIR = 1e-6;

/**
 * A rider who does what the card's "Can do" says: he rides at the Herald, and while its stilts are planted
 * wide he rides straight on over the line between its feet, to the side he did not come from.
 */
class UnderTheHerald implements BedRider {
  /** The side of the feet's line he rides for while they are planted; 0 while they are not. */
  private toSide = 0;

  /** `under` false is the other rider, the control: he rides at the Herald as well, and away from it for as long as its stilts are planted. */
  constructor(private readonly bed: BedRider, private readonly under = true) {}

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    if (state.run.overlay !== null || fight === null || fight.stage !== 'fight' || fight.own[BETWEEN_THE_STILTS_KEY] === undefined) return this.bed.inputs(state);
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) return this.bed.inputs(state);
    const own = stiltsOwn(fight);
    const at = state.rider.pos;
    let to = body.pos;
    if (own.wide && !this.under) {
      // The other rider: away from it for as long as they are planted.
      to = { x: at.x + (at.x - body.pos.x), y: at.y + (at.y - body.pos.y) };
    } else if (own.wide) {
      // Across the line of the feet, through its middle.
      const along = { x: own.x1 - own.x0, y: own.y1 - own.y0 };
      const gap = far(along, { x: 0, y: 0 });
      const across = { x: -along.y / gap, y: along.x / gap };
      const mid = { x: (own.x0 + own.x1) / 2, y: (own.y0 + own.y1) / 2 };
      const side = (at.x - mid.x) * across.x + (at.y - mid.y) * across.y;
      if (this.toSide === 0) this.toSide = side > 0 ? -1 : 1;
      to = { x: mid.x + across.x * this.toSide * gap, y: mid.y + across.y * this.toSide * gap };
    } else {
      this.toSide = 0;
    }
    const d = far(to, at);
    if (d <= 0) return [];
    // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
    return [{ type: 'steer', x: Math.round(((to.x - at.x) / d) * STEER_GRID) + 0, y: Math.round(((to.y - at.y) / d) * STEER_GRID) + 0 }];
  }
}

interface Ride {
  level: string;
  /** The times the stilts were planted wide in the ride. */
  planted: number;
  /** The topples earned: how far his middle was from the Herald's on that tick, in L; whether the Herald stood open; whether his grace ran. */
  topples: { away: number; open: boolean; grace: boolean }[];
  /**
   * His steps deeper into the Herald's body circle (his circle over its, and nearer its middle than the tick
   * before), by what stood then: the stilts planted wide and no grace of a hit running; a grace running
   * (BALANCE-feel.md l.251 frees him of every body); neither.
   */
  into: { wide: number; grace: number; neither: number };
  /** The ticks he stood on its rim (his circle touching its), stilts not planted and no grace running. */
  onRim: number;
  /** The Herald's body circle, in L. */
  bodyR: number;
}

/** The topples a ride is ridden to: a count of the test, no number of the game. */
const TOPPLES = 3;

/** A ridden fight of the Herald, to `plantings` plantings of its stilts or, where none is given, to TOPPLES topples; a level's length of fight at the most. */
function ride(strong: boolean, seed: number, under: boolean, plantings?: number): Ride {
  const where = fightOf('Warlord', strong, LAND);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new UnderTheHerald(new EveryTickRider(seed), under);
  const out: Ride = { level: where.level, planted: 0, topples: [], into: { wide: 0, grace: 0, neither: 0 }, onRim: 0, bodyR: 0 };
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS);
  const riderR = data.number('rider_body_radius_L');
  let fought = 0;
  let wasWide = false;
  let wasDown = false;
  let before = Infinity;
  // The steps of the gate (a reward's pause is a step and no tick): twice the ride's ticks at the most, as the bed.
  for (let steps = 0; state.run.end === null && fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    const events = sim.step(rider.inputs(state)).events;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) break;
    const fight = state.boss;
    if (fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[BETWEEN_THE_STILTS_KEY] === undefined) continue;
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) continue;
    if (state.clock.tick !== tick) fought += 1;
    const own = stiltsOwn(fight);
    const away = far(state.rider.pos, body.pos);
    const rim = body.radius + riderR;
    const grace = phasing(state);
    out.bodyR = body.radius;
    if (own.wide && !wasWide) out.planted += 1;
    if (away < rim - HAIR && away < before - HAIR) {
      // The stilts are drawn in on the tick of the topple: the step that earned it was taken while they stood.
      if (own.wide || wasWide) { if (!grace) out.into.wide += 1; }
      else if (grace) out.into.grace += 1;
      else out.into.neither += 1;
    }
    if (!own.wide && !grace && Math.abs(away - rim) <= HAIR) out.onRim += 1;
    if (own.down && !wasDown) out.topples.push({ away, open: fight.open, grace });
    before = away;
    wasWide = own.wide;
    wasDown = own.down;
    if (plantings === undefined ? out.topples.length >= TOPPLES : out.planted > plantings) break;
  }
  return out;
}

const RIDES = [false, true].flatMap((strong) => BED_SEEDS.map((seed) => ({ strong, seed, name: `${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}` })));

describe('Between the Stilts in a ridden game of land 7 (l.166, l.167; OWED O263)', () => {
  for (const r of RIDES) {
    it(`${r.name}: the knight rides at the Herald, under it while its stilts are planted wide, and it topples, open; no hit's grace carried him in`, () => {
      const got = ride(r.strong, r.seed, true);
      expect(got.planted).toBeGreaterThan(0);
      // Earned, and again in the loops after: the ride ends at its last.
      expect(got.topples).toHaveLength(TOPPLES);
      expect(got.topples.length).toBeLessThanOrEqual(got.planted);
      for (const t of got.topples) {
        // He was under it: his middle inside its body circle, where a solid body lets no step of his end.
        expect(t.away).toBeLessThan(got.bodyR);
        expect(t.open).toBe(true);
      }
      // "the Herald's body gives no shove ... and the stilts ... do not block the knight": steps deeper into
      // its body with no grace running, and a topple earned so.
      expect(got.into.wide).toBeGreaterThan(0);
      expect(got.topples.some((t) => !t.grace)).toBe(true);
    }, LONG);

    it(`${r.name}: while the stilts are not planted wide its body stands solid against him: with no grace running he rides onto its rim and no step of his goes deeper`, () => {
      const under = ride(r.strong, r.seed, true);
      expect(under.into.neither).toBe(0);
      expect(under.onRim).toBeGreaterThan(0);
      // The other rider, who rides at it all the same and away while the stilts are planted, through as many plantings.
      const other = ride(r.strong, r.seed, false, under.planted);
      expect(other.planted).toBeGreaterThan(under.planted);
      expect(other.into.neither).toBe(0);
      expect(other.onRim).toBeGreaterThan(0);
    }, LONG);
  }
});
