// LAND 5, the test owed for THE SECOND LANE OF TWIN AVALANCHE (the keeper's row O2496).
//
// The plan: game-plan/ENEMIES-bosses.md, card B4, Twin Charge (the stronger Breaker; on the land's card,
// game-plan/boss-cards/LA5-frostpeak-pass.md l.25, Twin Avalanche of the Dread Avalanche Ettin):
//   l.292 Tell     "Charge lane as B1, 1.1 s (never shorter than B1). When the first run ends, a second lane
//                   appears at once from where the Ogre stopped, aimed at the rider then, and fills for 1.1 s.
//                   `breaker.twin.tell_s` = 1.1 for each."
//   l.294 Strike   "two runs at B1's pace (8 L/s, at most 1.0 s each), leading edge only. Heavy."
//   l.296 Recovery "if the first run reaches the wall, the Ogre takes Wall Stun (1.8 s, open) and the second
//                   run is cancelled before its lane shows ... If the second run reaches the wall, Wall Stun
//                   replaces the skid. Otherwise a 0.9 s skid after the second run. The second lane also
//                   follows the way-out rule: if it would leave no way out, it is cancelled the same way,
//                   with the 0.9 s skid."
//
// WHY A STEERED RIDE. In every ride of the test rider's own (boss-cards-ride-*.test.ts) each first run of a
// Twin Avalanche reached the wall, and its second lane was "cancelled before its lane shows" (l.296): the
// second lane is what the card does only where the rider stands just so. Here the level of the Dread Ettin's
// soonest fight is ridden on the real loop with every real module by the same kept-alive test rider, and in
// that one fight a steer takes the reins (./ride.ts: a `steer` input as a player gives one; no body is
// placed, no clock is set, no health is written).
//
// THE STEER, as the card's own "What the rider does" has it turned about (l.297 keeps the second lane short;
// this rider wants it shown): out of a Twin lane he stays on the far side of the ring's middle from the Ettin,
// so that the lane told at him is the ring's long way and the run of the card's length ends short of the
// wall. Where a pillar stands in that way he keeps to the nearest bearing beside it from which the whole run
// is clear, as a player who sees the pillar does (game-plan/BALANCE-feel.md l.326: "pillars and solid props
// stay in place when a boss ring forms ... A Breaker boss whose charge hits a pillar is stunned just as on
// the ring wall"). While a lane is told or run he steps out of it to a side. Beside a first lane he then rides back
// along it to behind the run's end, so that the second lane is the ring's long way again and ends in the
// skid; after every other second lane he has seen he stands instead, ahead of the run's end, so that the
// second lane is the short way and ends in the wall.
// THE WALL OF l.296, AS THIS FILE MEASURES IT: a run reached the wall where its lane is shorter than the
// card's whole run, the ring's wall or a pillar in the ring having cut it (BALANCE-feel.md l.326, above); a
// lane of the whole length is a run that stopped short. (Before the round that moved the data set no pillar
// stood in this fight's ring and "short of the ring's wall" said the same.)
//
// Held on that fight: the clauses below, one a test, and then every clause of the card (boss-cards.ts), which
// a fight ridden another way must hold as well.
// A LANE IS READ ALONG ITS AIM (boss-cards.ts, laneRun; tests/lands/la5/lane-run.test.ts): a lane a pillar cut
// shorter than it is wide and no shorter than the front that hurts is told and run (the lead's ruling of Dec 6,
// 2026, 9:35 PM MT, tests/sim/boss/charge-short-lane.test.ts), and its two ends are its box's along its half
// vector. (This file read a lane as the capsule that lies in its box until Dec 11, 2026, which lies across a box
// so short: the enemies' builder's finding on his head 60c9dc4c, where the steered ride met such a second lane.)
// NOT HELD HERE: the look and the sound of anything; a hit taken by the rider; the way-out check of the
// second lane (the frame's own tests, tests/sim/boss/); a second lane a solid cuts under the front, which is
// not told at all (tests/sim/boss/charge-short-lane.test.ts, the bosses' builder's).
// No number of the game is typed: the times are the card's cells and the kit's, the pace and the run's length
// the kit's, the radii the settings'. The numbers of this file are its own: places of a list, a share of the
// ring's radius the rider keeps to, and the arithmetic's width.
import { expect, vi } from 'vitest';
import { firstHit, solidsOf } from '../../../src/sim/contract/index';
import type { State, Vec } from '../../../src/sim/contract/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { ticksOf } from '../../../src/sim/index';
import type { Fight, Mark } from './boss-watch';
import {
  ETTIN, FIRST_LOOP, LAND, T, bossCardsSteered, cardPlace, castsOf, deg, dist, lengthOf, laneRun, num, rowsOf, tockAt,
  turn, whole,
} from './boss-cards';
import type { Cast, Clause, Line, Row } from './boss-cards';
import { RIDE_LIMIT_MS, STAND, landData } from './ride';
import type { Steer } from './ride';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The row of the stronger form's added attack on the Ettin's card. */
const twinRow = (): Row => {
  const row = rowsOf(cardPlace(ETTIN)).find((r) => r.stronger);
  if (!row) throw new Error('The card of the Avalanche Ettin names no attack of the stronger form');
  return row;
};
const kit = () => kitOf(landData, LAND);

/** The share of the ring's radius, from its middle, at which the rider waits on the far side from the Ettin. */
const KEEPS = 3 / 4;
/** The bearings he tries for his waiting place, in degrees off the far side: the far side first, then to either hand by this step. */
const TURN_STEP = 15;
const TURNS = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5].map((k) => k * TURN_STEP);

/**
 * The place he waits at out of a Twin lane: on the far side of the ring's middle from the Ettin, at the first
 * bearing of TURNS from which a run of the card's whole length at him, by the Ettin's own width, meets no
 * pillar and ends short of the ring's wall; the far side itself where there is none.
 */
function waits(state: State, ring: { x: number; y: number; r: number }, e: { pos: Vec; radius: number }): Vec | null {
  const out: Vec = { x: e.pos.x - ring.x, y: e.pos.y - ring.y };
  const far = Math.hypot(out.x, out.y);
  if (!(far > 0)) return null;
  const long = kit().breaker.charge.lengthL;
  const solids = solidsOf(state);
  let first: Vec | null = null;
  for (const by of TURNS) {
    const [c, s] = [Math.cos((by * Math.PI) / 180), Math.sin((by * Math.PI) / 180)];
    const to: Vec = { x: ring.x - ((out.x * c - out.y * s) / far) * ring.r * KEEPS, y: ring.y - ((out.x * s + out.y * c) / far) * ring.r * KEEPS };
    first ??= to;
    const reach = dist(to, e.pos);
    if (!(reach > 0)) continue;
    const end: Vec = { x: e.pos.x + ((to.x - e.pos.x) / reach) * long, y: e.pos.y + ((to.y - e.pos.y) / reach) * long };
    // The run's front at its end, a body's width inside the ring's wall (the Ettin walks on before he tells).
    if (dist(end, ring) + 2 * e.radius >= ring.r) continue;
    if (firstHit(solids, e.pos.x, e.pos.y, end.x, end.y, e.radius) !== null) continue;
    return to;
  }
  return first;
}

/** The steer of the head's words. */
function steer(place: number): Steer {
  const code = twinRow().code;
  const mine = num('rider_body_radius_L') + num('rider_hurt_radius_L');
  /** The lane he last stepped out of, as it was told (a lane that is run may be the run's front alone), and the side he took. */
  let lane: { id: number; x0: number; y0: number; ux: number; uy: number; r: number; side: number; loop: number; second: boolean } | null = null;
  /** The second lanes he has seen laid. */
  let seen = 0;
  return (state) => {
    const f = state.boss;
    if (!f || f.fight !== place || f.stage !== 'fight' || !f.ring) return null;
    const e = state.enemies.find((b) => b.id === f.enemyId && !b.gone);
    if (!e) return null;
    const me = state.rider.pos;
    const h = state.hazards.find((x) => x.ownerId === e.id && x.card === code && x.phase !== 'spent');
    if (h) {
      if (lane?.id !== h.id) {
        // The lane along its aim, however short a pillar cut it (boss-cards.ts, laneRun).
        const s = laneRun(h.shape);
        if (!s) return STAND;
        const [ux, uy] = [s.u.x, s.u.y];
        const off = (me.x - s.from.x) * -uy + (me.y - s.from.y) * ux;
        const loop = Number((f.own as { loop?: unknown }).loop);
        const second = lane !== null && lane.loop === loop;
        if (second) seen += 1;
        lane = { id: h.id, x0: s.from.x, y0: s.from.y, ux, uy, r: s.wide / 2, side: off >= 0 ? 1 : -1, loop, second };
      }
      const off = (me.x - lane.x0) * -lane.uy + (me.y - lane.y0) * lane.ux;
      // In the lane, or nearer its edge than his own width: out of it, to the side he is on.
      if (Math.abs(off) < lane.r + mine) return { x: -lane.uy * lane.side, y: lane.ux * lane.side };
      // Out of it. Beside a second lane he stands. Beside a first lane he stands as well, ahead of the run's
      // end, after every other second lane he has seen (the second lane is then the short way to the wall),
      // and else rides back along the lane to behind the run's end (the second lane is then the long way).
      return lane.second || seen % 2 === 1 ? STAND : { x: -lane.ux, y: -lane.uy };
    }
    // No Twin lane: the far side of the ring's middle from the Ettin, beside a pillar that stands in the run's way.
    const to = waits(state, f.ring, e);
    if (!to) return STAND;
    return dist(to, me) < mine ? STAND : { x: to.x - me.x, y: to.y - me.y };
  };
}

/** The lanes of a cast, in the order they were told. */
const lanesOf = (c: Cast): Mark[] => c.marks.filter((m) => m.kind === 'lane').sort((a, b) => a.at - b.at);

/**
 * A lane of the card along its aim, however short a pillar cut it (boss-cards.ts, laneRun: a lane shorter than
 * it is wide is a lane all the same, tests/sim/boss/charge-short-lane.test.ts).
 */
function laneOf(m: Mark): Line {
  const l = laneRun(m.shape);
  if (!l) throw new Error(`${m.attack}: a ${m.shape.kind} with no way, no lane`);
  return l;
}
/** A lane's far end: where the body's front stands at the run's end. */
const farOf = (l: Line): Vec => ({ x: l.from.x + l.u.x * l.long, y: l.from.y + l.u.y * l.long });
/**
 * Where the body's middle stands at a run's end: the lane is as wide as the body (l.260) and begins at the
 * body's front (l.153), so the middle is half the lane's width short of the lane's far end.
 */
const restOf = (l: Line): Vec => ({ x: l.from.x + l.u.x * (l.long - l.wide / 2), y: l.from.y + l.u.y * (l.long - l.wide / 2) });

/** How far short of the ring's wall a lane's run ends: the body's front at the run's end, from the wall. */
function shortOf(f: Fight, m: Mark): number {
  return f.ring!.r - dist(farOf(laneOf(m)), f.ring!);
}

/** The arithmetic's width for a place the sim reached by sixty strides: wider than one stride's. */
const NEAR = 1e-3;

/**
 * True where a lane's run stopped short: the lane is the card's whole run long (from the body's front to the
 * body's front at the run's end). A shorter lane was cut by the ring's wall or by a pillar in the ring, and
 * its run reached the wall (BALANCE-feel.md l.326).
 */
function stopsShort(m: Mark): boolean {
  return laneOf(m).long > kit().breaker.charge.lengthL - NEAR;
}

/** The casts of the fight that were played out with no Freeze on their clocks, each with its lanes. */
function twins(f: Fight): { c: Cast; lanes: Mark[] }[] {
  return castsOf(f, twinRow()).filter((c) => whole(c) && ![...c.tells, ...c.strikes].some((a) => a.moved)).map((c) => ({ c, lanes: lanesOf(c) }));
}
const twoLaned = (f: Fight) => twins(f).filter((t) => t.lanes.length === 2);

/** The two recoveries the row's cell names: the skid, and the open Wall Stun. */
const skid = (): number => twinRow().recovery.find((r) => !r.open)!.ticks;
const wallStun = (): number => twinRow().recovery.find((r) => r.open)!.ticks;
/** The act after a cast is the heads' quarrel, which may stand in a recovery's place (ENEMIES-bosses.md l.161). */
const quarrels = (f: Fight, c: Cast): boolean => tockAt(f, c.after!.at)?.pose === 'quarrel';

const more: Clause[] = [
  {
    name: 'O2496, l.292, l.296: the steered ride shows Twin Avalanches whose first run stops short of the wall, and a second lane is laid after such a run and after no other',
    hold: (f) => {
      expect(twoLaned(f).length, 'the casts of the ride that show two lanes').toBeGreaterThan(0);
      for (const { c, lanes } of twins(f)) {
        expect(lanes.length, `the lanes of the cast of tick ${c.first.at}`).toBeGreaterThanOrEqual(1);
        const short = stopsShort(lanes[0]!);
        // A run of the whole length ends inside the ring.
        if (short) expect(shortOf(f, lanes[0]!), `the cast of tick ${c.first.at}: its first run of the whole length, short of the ring's wall`).toBeGreaterThan(-NEAR);
        if (!short) {
          // l.296: the first run reaches the wall: Wall Stun, and no second lane.
          expect(lanes.length, `the cast of tick ${c.first.at}: its first run ends at the wall, its lanes`).toBe(1);
          expect([lengthOf(c.after!), c.after!.open], `the cast of tick ${c.first.at}: the act after a first run into the wall`).toEqual([wallStun(), true]);
        } else if (lanes.length === 1) {
          // l.296: a second lane with no way out "is cancelled the same way, with the 0.9 s skid".
          if (!quarrels(f, c)) expect([lengthOf(c.after!), c.after!.open], `the cast of tick ${c.first.at}: a second lane not laid after a short first run ends in the skid`).toEqual([skid(), false]);
        }
      }
    },
  },
  {
    name: 'O2496, l.292: the second lane appears on the tick the first run ends, from where the Ettin stopped, aimed at the rider then',
    hold: (f) => {
      for (const { c, lanes } of twoLaned(f)) {
        const [a, b] = lanes as [Mark, Mark];
        expect(c.strikes.length, `the cast of tick ${c.first.at}: its runs`).toBe(2);
        expect(b.at, 'the tick the second lane first stands: the end of the first run').toBe(c.strikes[0]!.until);
        expect(c.tells[1]?.since, 'the second tell begins on that tick').toBe(b.at);
        // Where the Ettin stopped: the end of the first lane's run, where its middle stands on that tick.
        expect(dist(b.boss, restOf(laneOf(a))), 'the Ettin\'s place on that tick, from the first lane\'s end').toBeLessThanOrEqual(NEAR);
        // From its body's front (l.153), as wide as the body (l.260): the lane begins half its own width from the
        // Ettin's middle, along its aim, however short a pillar cut it.
        const s = laneOf(b);
        expect(dist(b.boss, s.from), 'the second lane\'s near end from the Ettin\'s middle').toBeCloseTo(s.wide / 2, 6);
        expect(s.wide, 'the second lane is as wide as the first').toBeCloseTo(laneOf(a).wide, 6);
        // Aimed at the rider then: along the line from the Ettin's middle to the rider's on that tick.
        const aimed = deg(Math.atan2(b.rider.y - b.boss.y, b.rider.x - b.boss.x));
        expect(Math.abs(turn(aimed, s.bearing)), 'the second lane\'s bearing off the rider\'s on that tick, in degrees').toBeLessThanOrEqual(NEAR);
      }
    },
  },
  {
    name: 'O2496, l.292: the second lane fills for breaker.twin.tell_s as the first does, the first loop\'s the longer (l.146), and never shorter than B1\'s',
    hold: (f) => {
      for (const { c, lanes } of twoLaned(f)) {
        const tell = T(twinRow().tellS + (c.loop === 0 ? FIRST_LOOP() : 0));
        for (const m of lanes) expect(m.liveAt - m.at, `the cast of tick ${c.first.at}: a lane's tell`).toBe(tell);
        expect(c.tells.map(lengthOf), `the cast of tick ${c.first.at}: its two tells`).toEqual([tell, tell]);
        expect(tell, 'against the tell of B1').toBeGreaterThanOrEqual(T(kit().breaker.charge.tellS));
      }
    },
  },
  {
    name: 'O2496, l.294: the second run is at B1\'s pace along its lane, for no longer than B1\'s run, and ends where the lane ends',
    hold: (f) => {
      const c1 = kit().breaker.charge;
      const stride = c1.paceLs / landData.stepHz;
      for (const { c, lanes } of twoLaned(f)) {
        const run = c.strikes[1]!;
        // The run's first tick takes its first stride: it starts from where the Ettin stood on the tick before.
        const [from, to] = [tockAt(f, run.since - 1), tockAt(f, run.until)];
        expect([from, to].every((t) => t !== undefined), `the cast of tick ${c.first.at}: the watch holds the second run's two ends`).toBe(true);
        if (!from || !to) continue;
        expect(dist(from.boss, lanes[1]!.boss), 'the Ettin stands through the second tell').toBeLessThanOrEqual(NEAR);
        expect(lengthOf(run), `the cast of tick ${c.first.at}: the second run's ticks`).toBeLessThanOrEqual(ticksOf(c1.lengthL / c1.paceLs));
        // The way run is the run's ticks at the pace, to a stride (the last stride ends at the lane's end).
        const way = dist(from.boss, to.boss);
        expect(way, 'the way of the second run').toBeLessThanOrEqual(lengthOf(run) * stride + NEAR);
        expect(way, 'the way of the second run').toBeGreaterThan((lengthOf(run) - 1) * stride - NEAR);
        expect(dist(to.boss, restOf(laneOf(lanes[1]!))), 'the Ettin\'s place at the second run\'s end, from the lane\'s far end').toBeLessThanOrEqual(NEAR);
      }
    },
  },
  {
    name: 'O2496, l.296: a second run that reaches the wall ends in the open Wall Stun in the skid\'s place, any other in the skid; the steered ride shows a second run, and each end where it shows it',
    hold: (f) => {
      const seen = { wall: 0, skid: 0 };
      for (const { c, lanes } of twoLaned(f)) {
        if (quarrels(f, c)) continue;
        const short = stopsShort(lanes[1]!);
        expect(
          [lengthOf(c.after!), c.after!.open],
          `the cast of tick ${c.first.at}: the act after a second run that ends ${short ? `${shortOf(f, lanes[1]!)} L short of the ring's wall, its lane whole` : `at the wall or a pillar, ${shortOf(f, lanes[1]!)} L from the ring's wall`}`,
        ).toEqual(short ? [skid(), false] : [wallStun(), true]);
        seen[short ? 'skid' : 'wall'] += 1;
      }
      // What the ride shows is the ride's, not the card's: with the view turned (`field_zoom_start` 0.83) over
      // the enemies builder's line f6d80445 the steer met no wall on a second run, and the rule above stood on
      // every run it did show (floor reader 5's count of Dec 11, 2026, 9:45 AM MT, STATED to this file). So the
      // ride is asked for a second run at all, and each end is held where the ride shows it. Each end by
      // itself, whatever a ride shows, is tests/sim/boss/twin.test.ts: "a second run that stops short of the
      // wall ends in the skid" and "a second run that reaches the wall ends in the Wall Stun in the skid's place".
      expect(seen.wall + seen.skid, 'the second runs of the ride, at the wall or short of it').toBeGreaterThan(0);
      console.log(`${f.level}, ${f.body}, Twin Avalanche: ${twins(f).length} casts played out, ${twoLaned(f).length} with a second lane; second runs into the wall ${seen.wall}, into the skid ${seen.skid}`);
    },
  },
];

bossCardsSteered({ what: 'the second lane of Twin Avalanche (O2496)', card: ETTIN, stronger: true, steer, more });
