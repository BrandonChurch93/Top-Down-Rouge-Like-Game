// WRONG FOOT'S "CAN DO", ON THE REAL LOOP. The signature of the Siege-Breaker Ogre, the Breaker of Borderland
// Keep, the first land (src/sim/boss/breaker-la1.ts; game-plan/boss-cards/LA1-borderland-keep.md l.36 to
// l.41). Its card's play (l.39): "after a Charge or a Smash, ride a tight pass close past its shoulder, or
// circle it within about 2 L, so it must spin to keep facing you. Passing at 1.5 L at riding speed sweeps
// about 106 degrees in 1.0 s, so a close pass works and a wide one does not. Then punish the kneel."; (l.38)
// "if the Ogre has to turn more than `ogre.wrongfoot_turn_deg` = 90 degrees within `ogre.wrongfoot_window_s`
// = 1.0 s while it is resting or in a recovery that is not open, its boots cross ... and it is open for
// `ogre.wrongfoot_open_s` = 1.8 s"; "It happens at most once per loop."; (l.40) "it never trips during a
// tell, a strike or an opening".
//
// tests/sim/boss/breaker.test.ts holds every sentence of the card on the boss's fixture, where the rider is
// a stub the test PLACES round the Ogre tick by tick. NOT HELD before this file: that a knight who rides as
// the card says, at the real rider's speed, round the real body, in the real ring, trips the Ogre on the
// real loop, where the Ogre chooses its own attacks, walks, and its rest is as long as the kit gives.
//
// THE RIDE: an Ogre's fight on every real module (buildModules), the clock set to the fight's second as
// loose-drum-can-do.test.ts sets it. The knight is steered by this file (the bed's rider answers the screens
// alone) and KEPT ALIVE (his health is written full on every step), and the Ogre's health is written full
// on every step, so that the fight lasts the loops asked: what is measured is whether the card's play can
// be done; every hit he took is counted and printed.
// HIS WAY, the cards' words and no more:
//  - while a mark of the Ogre's stands he rides out of it by the shortest of sixteen ways if he stands in
//    it, and waits clear of it until it is spent. He reads a mark as a player does: a lane is its card's
//    rectangle; a Quake is left by its gap alone (ENEMIES-bosses.md l.280 "the gap is the way out", l.284
//    "ride round the Ogre to the gap"); no place in the Ogre's body or beyond the ring's wall is a way out;
//  - with no mark standing ("after a Charge or a Smash") he rides to the Ogre and circles it at one distance
//    from its middle. THE CLOSE KNIGHT keeps at CLOSE_SHARE of the distance at which a circle ridden at
//    `knight_ride_speed_L_s` sweeps exactly the trip's turn in the trip's window (that distance is read from
//    the three settings; the share makes it the card's "1.5 L", inside its "within about 2 L"). THE WIDE
//    KNIGHT keeps at WIDE_SHARE of it ("a wide one does not"). Where he is stopped (the ring's wall) he
//    circles the other way.
// The two knights differ by that one distance, so that the close ride is the cause of the trip.
//
// HELD, on every Ogre's fight of the data and both seeds of the bed: the close knight trips the Ogre in
// more than half of the loops ridden, never twice in a loop, each time from a rest or a recovery that is
// not open, and the Ogre stands open in the trip's pose for `ogre.wrongfoot_open_s` a trip; the wide knight
// never trips it. PRINTED, read and not held (`READING ...`): the loops tripped and after which attack, the
// knight's distance at each trip, the steps the frame watched him and those within the limit's distance,
// and his hits. NOT RIDDEN: the card's straight "tight pass"; the circle is its other wording.
//
// No number of the game is typed: the speeds, the turn, the window and the opening are read by name.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { wrongFoot } from '../../../src/sim/boss/breaker-la1';
import { bossOwn } from '../../../src/sim/boss/index';
import { laneAway, laneOfMark } from '../../../src/sim/boss/lane';
import { STEER_GRID, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { inside } from './helpers';

/** The limit of a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). */
const RIDE_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_MS });

/** The signature's land and the contract's pose word of its opening, read off the signature itself. */
const SIGN = wrongFoot();
const LAND = SIGN.land;
const TRIP_POSE = SIGN.seams.poses!.earned!;
/** Where the two knights keep, as shares of the distance at which the ride's speed sweeps the trip's turn in its window: limits of the test. */
const CLOSE_SHARE = 0.6;
const WIDE_SHARE = 1.5;
/** How many loops of the Ogre a ride asks before it ends: a limit of the test. */
const LOOPS_ASKED = 6;
/** The ways round the knight a place is tried in: sixteen, evenly. A limit of the test. */
const WAYS = 16;
const ROUND: readonly Vec[] = Array.from({ length: WAYS }, (_, n) => ({ x: Math.cos((n * 2 * Math.PI) / WAYS), y: Math.sin((n * 2 * Math.PI) / WAYS) }));
/** He is stopped where a step moves him less than this share of a step at the ride's speed, for this many steps running: limits of the test. */
const STOPPED_SHARE = 0.1;
const STOPPED_STEPS = 6;
/** How far a way out of a mark is looked for, in lengths of the knight's body: a limit of the test. */
const REACH = 60;

interface Where { level: LevelId; fight: number; stronger: boolean }

/** The Ogre's fights, in the data's order. */
const OGRES: Where[] = levels.find((l) => l.number === LAND)!.levels.flatMap((lv) =>
  lv.fights.flatMap((x, fight) => (x.role === 'Breaker' ? [{ level: `LA${LAND}.${lv.level}` as LevelId, fight, stronger: x.strongerForm }] : [])));

/** The steering of a way, on the grid the riders steer on; a way of no length stands still. */
function steerTo(x: number, y: number): InputBody[] {
  const len = Math.hypot(x, y);
  if (!(len > 0)) return [{ type: 'steer', x: 0, y: 0 }];
  return [{ type: 'steer', x: Math.round((x / len) * STEER_GRID), y: Math.round((y / len) * STEER_GRID) }];
}
const STAND = steerTo(0, 0);

/** The distance from the Ogre's middle at which a circle ridden at the ride's speed sweeps exactly the trip's turn in the trip's window. */
function limitL(): number {
  return (data.number('knight_ride_speed_L_s') * data.number('ogre.wrongfoot_window_s')) / ((data.number('ogre.wrongfoot_turn_deg') * Math.PI) / 180);
}

interface Trip {
  /** The loop it fell in; the frame's phase and attack on the step before it, and whether the Ogre stood open on that step; the knight's distance from the Ogre's middle, in L. */
  loop: number;
  phase: string;
  after: string;
  open: boolean;
  away: number;
}

interface Reading {
  where: Where;
  seed: number;
  share: number;
  /** The distance he keeps, in L, and the Ogre's body. */
  keep: number;
  ogre: number;
  /** The steps of the fight ridden, and how the ride ended. */
  steps: number;
  ended: string;
  /** Every tell of the fight, by the kit card of its mark. */
  told: Map<string, number>;
  /** The trips, and the ticks the Ogre stood open in the trip's pose. */
  trips: Trip[];
  openTicks: number;
  /** The steps of the fight on which the frame rested or stood in a recovery that is not open, and those of them he was within the limit's distance. */
  watched: number;
  near: number;
  /** The steps he rode out of a mark he stood in; the times he turned his circle round. */
  dodged: number;
  turned: number;
  /** The hits the knight took in the fight, by the kit card of the mark that hit him ('no card': a body, a helper). */
  hits: Map<string, number>;
}

function ride(where: Where, seed: number, share: number): Reading {
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state: State = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const body = data.number('rider_body_radius_L');
  const stride = data.number('knight_ride_speed_L_s') / ticksOf(1);
  const limit = limitL();
  const out: Reading = { where, seed, share, keep: 0, ogre: 0, steps: 0, ended: 'the guard', told: new Map(), trips: [], openTicks: 0, watched: 0, near: 0, dodged: 0, turned: 0, hits: new Map() };
  /** The kit card of each attack of the boss's whose mark was seen, by the attack's name. */
  const cardOf = new Map<string, string>();
  let inPose = false;
  let before: { phase: string; attack: string; open: boolean } = { phase: '', attack: '', open: false };
  let steer: InputBody[] | null = null;
  /** The way he circles, 1 or -1; where he stood a step ago while he circled. */
  let sense = 1;
  let last: Vec | null = null;
  let stuck = 0;
  // The guard of the ride: half as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS) / 2;
  for (let steps = 0; state.run.end === null && out.steps < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const fightBefore = state.boss;
    const stood = fightBefore === null ? undefined : state.enemies.find((e) => e.id === fightBefore.enemyId && !e.gone);
    if (stood !== undefined) stood.hp = stood.maxHp;
    const tick = state.clock.tick;
    const his = rider.inputs(state);
    const events = sim.step(steer === null ? his : [...his.filter((i) => i.type !== 'steer'), ...steer]).events;
    steer = null;
    if (state.clock.tick === tick) continue;
    const fight = state.boss;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) {
      out.ended = 'the Ogre killed';
      break;
    }
    if (fight === null || fight.fight !== where.fight || fight.stage !== 'fight') continue;
    const ogre = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (!ogre) continue;
    out.steps += 1;
    const frame = bossOwn(fight);
    out.ogre = ogre.radius;
    const keep = Math.max(limit * share, ogre.radius + body + body);
    out.keep = keep;
    // What the step told.
    for (const h of state.hazards) if (h.owner === 'boss' && h.card !== undefined) cardOf.set(h.attack, h.card);
    for (const e of events) {
      if (e.type === 'riderHit') {
        const by = cardOf.get(e.attack) ?? 'no card';
        out.hits.set(by, (out.hits.get(by) ?? 0) + 1);
      }
      if (e.type !== 'attackBeat' || e.id !== fight.enemyId || e.beat !== 'tell') continue;
      const card = state.hazards.find((h) => h.id === e.hazard)?.card;
      if (card === undefined) continue;
      out.told.set(card, (out.told.get(card) ?? 0) + 1);
    }
    const p = state.rider.pos;
    const dx = p.x - ogre.pos.x;
    const dy = p.y - ogre.pos.y;
    const d = Math.hypot(dx, dy);
    const pose = fight.pose === TRIP_POSE;
    if (pose && !inPose) out.trips.push({ loop: frame.loop, phase: before.phase, after: before.attack, open: before.open, away: d });
    if (pose && fight.open) out.openTicks += 1;
    inPose = pose;
    const watched = (frame.phase === 'rest' || frame.phase === 'recovery') && !fight.open;
    if (watched) {
      out.watched += 1;
      if (d < limit) out.near += 1;
    }
    before = { phase: frame.phase, attack: frame.attack, open: fight.open };
    if (frame.loop >= LOOPS_ASKED && !pose) {
      out.ended = `${LOOPS_ASKED} loops`;
      break;
    }

    // HIS WAY for the next step.
    const marks = state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === fight.enemyId && h.phase !== 'spent');
    /**
     * True where the knight can stand and his body lies clear of every mark of the Ogre's that stands: not in
     * the Ogre's body, not beyond the ring's wall, and clear of each mark. A lane is its card's rectangle,
     * which its mark carries (lane.ts): the shape is a stand-in inside it. A Quake (the mark's word `ticks`)
     * is read as the card words it, "the gap is the way out" (ENEMIES-bosses.md l.280; "What the rider does:
     * ride round the Ogre to the gap", l.284): he is clear of it only in its gap, whatever the band's place.
     */
    const ring = fight.ring;
    const clear = (q: Vec): boolean => {
      const away = Math.hypot(q.x - ogre.pos.x, q.y - ogre.pos.y);
      if (away <= ogre.radius + body) return false;
      if (ring !== undefined && ring !== null && Math.hypot(q.x - ring.x, q.y - ring.y) > ring.r - body) return false;
      return !marks.some((h) => {
        const lane = laneOfMark(h);
        if (lane !== null) return laneAway(lane, q.x, q.y) < body;
        if (h.mark?.kind === 'ticks' && h.shape.kind === 'sector') {
          const s = h.shape;
          const from = Math.hypot(q.x - s.x, q.y - s.y);
          if (!(from > body)) return true;
          let off = (Math.atan2(q.y - s.y, q.x - s.x) - s.dir) % (2 * Math.PI);
          if (off > Math.PI) off -= 2 * Math.PI;
          if (off <= -Math.PI) off += 2 * Math.PI;
          return Math.abs(off) <= s.halfAngle + Math.asin(body / from);
        }
        return inside(h.shape, q) || ROUND.some((r) => inside(h.shape, { x: q.x + r.x * body, y: q.y + r.y * body }));
      });
    };
    if (marks.length > 0) {
      last = null;
      if (clear(p)) {
        steer = STAND;
        continue;
      }
      let best: Vec | null = null;
      for (let n = 1; n <= REACH && best === null; n++) {
        for (const r of ROUND) {
          const q = { x: p.x + r.x * body * n, y: p.y + r.y * body * n };
          if (clear(q)) {
            best = r;
            break;
          }
        }
      }
      out.dodged += 1;
      steer = best === null ? STAND : steerTo(best.x, best.y);
      continue;
    }
    // No mark stands: to the Ogre, and round it at his distance. Where he was stopped, the other way round.
    if (last !== null && Math.hypot(p.x - last.x, p.y - last.y) < stride * STOPPED_SHARE) stuck += 1;
    else stuck = 0;
    if (stuck >= STOPPED_STEPS) {
      sense = -sense;
      out.turned += 1;
      stuck = 0;
    }
    last = { x: p.x, y: p.y };
    if (!(d > 0)) {
      steer = steerTo(1, 0);
      continue;
    }
    const u = { x: dx / d, y: dy / d };
    const t = { x: -u.y * sense, y: u.x * sense };
    if (d > keep) {
      // The tangent from where he is to the circle he keeps.
      const s = keep / d;
      const c = Math.sqrt(1 - s * s);
      steer = steerTo(-u.x * c + t.x * s, -u.y * c + t.y * s);
    } else {
      const o = Math.min(1, (keep - d) / body);
      steer = steerTo(t.x + u.x * o, t.y + u.y * o);
    }
  }
  return out;
}

function say(r: Reading): string {
  const list = (m: Map<string, number>): string => [...m.entries()].sort().map(([k, n]) => `${k} ${n}`).join(', ') || 'none';
  const trips = r.trips.map((t) => `loop ${t.loop} in ${t.phase} after ${t.after || 'no attack'} at ${t.away.toFixed(2)} L`).join('; ') || 'none';
  return `READING Wrong Foot's "can do", ${r.where.level} fight ${r.where.fight}${r.where.stronger ? ' (stronger form)' : ''}, seed ${r.seed}, the knight at ${r.keep.toFixed(2)} L of the Ogre's middle (share ${r.share} of ${limitL().toFixed(2)} L; the Ogre's body ${r.ogre.toFixed(2)} L): ${r.steps} steps, ended by ${r.ended}; told ${list(r.told)}; trips ${r.trips.length}: ${trips}; open in the trip's pose ${r.openTicks} ticks; watched ${r.watched} steps, ${r.near} of them within the limit; rode out of a mark on ${r.dodged} steps; turned round ${r.turned} times; hits ${list(r.hits)}`;
}

describe('Wrong Foot\'s "can do" on the real loop (breaker-la1.ts; LA1-borderland-keep.md l.38 to l.40)', () => {
  const RIDES = OGRES.flatMap((where) => BED_SEEDS.map((seed) => ({ ...where, seed })));
  const openTicks = ticksOf(data.number('ogre.wrongfoot_open_s'));

  it('the data holds an Ogre\'s fight', () => {
    expect(OGRES.length).toBeGreaterThan(0);
  });

  it('the two knights keep either side of the distance at which the ride\'s speed sweeps the trip\'s turn in its window', () => {
    expect(CLOSE_SHARE).toBeLessThan(1);
    expect(WIDE_SHARE).toBeGreaterThan(1);
  });

  // l.39: "circle it within about 2 L, so it must spin to keep facing you ... a close pass works".
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who circles the Ogre close trips it in most of its loops, once a loop at most, in a rest or a recovery that is not open, and it stands open for the trip\'s time', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, CLOSE_SHARE);
    console.log(say(r));
    expect(r.ended).toBe(`${LOOPS_ASKED} loops`);
    // The play can be done: he trips it in more than half of the loops ridden.
    expect(2 * r.trips.length).toBeGreaterThan(LOOPS_ASKED);
    // l.38 "It happens at most once per loop."
    expect(new Set(r.trips.map((t) => t.loop)).size).toBe(r.trips.length);
    // l.38 "while it is resting or in a recovery that is not open"; l.40 "it never trips during a tell, a strike or an opening".
    for (const trip of r.trips) {
      expect(['rest', 'recovery']).toContain(trip.phase);
      expect(trip.open).toBe(false);
    }
    // l.38 "it is open for `ogre.wrongfoot_open_s`".
    expect(r.openTicks).toBe(r.trips.length * openTicks);
  });

  // l.39: "a close pass works and a wide one does not".
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who circles the Ogre wide never trips it', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, WIDE_SHARE);
    console.log(say(r));
    expect(r.ended).toBe(`${LOOPS_ASKED} loops`);
    expect(r.trips).toEqual([]);
    expect(r.openTicks).toBe(0);
  });
});
