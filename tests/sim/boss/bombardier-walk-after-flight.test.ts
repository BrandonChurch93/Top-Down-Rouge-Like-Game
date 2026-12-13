// THE BOMBARDIER'S WALK TOWARD THE RIDER AFTER A FLIGHT THAT THE RING'S WALL TURNED ABOUT AT A PROP
// (bombardier.ts, `act`: the flight by role.ts fleeStep, the walk in by role.ts rideToward, both on the one
// round the role keeps in its bag; the keeper's row O3357: "the Marksman and the Bombardier ride with
// own.round after a flight and may meet a turned round kept from it").
//
// THE PLAN:
//   game-plan/ENEMIES-bosses.md l.362: "keeps 3 to 4 L away at Walk; when the rider comes within 2 L it
//     waddles away at Run".
//   game-plan/ENEMIES-bosses.md l.144: a way out is at least "`way_out_clear_L` ... between two solids": a
//     prop may stand that far from a ring's wall, which is less than a Bombardier is wide.
//
// WHY THIS FILE: the cure of row O3339 (fleeStep: a body that fled along the wall and met a prop the wall
// leaves it no room to pass keeps the turn the wall gave it and rides round the prop's inner end) leaves
// that turned round in the bag when the flight ends. The Runner begins its round anew where it rides for
// its gate (runner.ts, toGate). The Bombardier walks in on the round it kept. By the rule alone, from a
// rider who stood still far off and was then laid elsewhere at once, a probe of the roles' builder found
// such a walk held between the prop's outer end and the wall (24 of 17,504; STATED, no test holds it: the
// Bombardier's own move flees only from a rider nearer than its band, so those states are not its own).
//
// WHAT IS HELD, on the Bombardier's own move (the role's fixture, tick by tick), for the Bombardier of
// every land and form of the data, the prop on either hand of the body. The body stands on the wall beside
// the prop; a rider stands still close behind it, inside the wall, so that it flees along the wall into
// the prop. When it keeps a round the wall has turned about, and at each of some waits after that, the
// rider leaves: he is laid at once at each place of a lattice in the ring, or rides there at his own
// speed, and stands.
//   (A) not idle: the grounds are made, the way between the prop and the wall is narrower than the body is
//       wide, and some ground of the lattice brings a round the wall has turned; some of the rides begin
//       their walk in on such a round, farther from the rider than the band's far end.
//   (B) the measure bites: a body that cannot stride is called held by it.
//   (C) in every ride the Bombardier comes to the far end of its band from the rider ("keeps 3 to 4 L
//       away") within the rests it would take to walk the wall's whole round twice, and lies over the prop
//       and outside the wall on no tick.
//
// PICK (ENEMIES-bosses.md l.362 names no time for the walk in): the rests of two whole rounds of the wall
// at Walk. A body that is held never comes; one that walks comes in less than one.
//
// THE LATTICE is thin in `npm test` (4 grounds, 2 waits, 12 places a hand of a form) and wide with
// BOMBARDIER_WALK_WIDE=1 (80 grounds, less those whose rider would stand outside the wall; 4 waits, 24
// places), as tests/sim/boss/bombardier-run.test.ts has its own word. No test is skipped either way.
//
// The ground is made from the plan's own names; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { solidCapsule, solidGap } from '../../../src/sim/contract/index';
import type { Solid, Vec } from '../../../src/sim/contract/index';
import { levels } from '../../../src/data/index';
import { longSize } from '../../../src/sim/field/solids';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import { at, rideTo, roleFixture, tick } from './role-helpers';

/** The wide lattice is asked by the machine's word; the thin one rides in `npm test`. */
const WIDE = process.env['BOMBARDIER_WALK_WIDE'] === '1';

/** The time limit of every test of this file, in the machine's milliseconds: a named number of its own. No number of the game. */
const FILE_MS = WIDE ? 600_000 : 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** No measure of the game: the rounding two bodies that touch may differ by. */
const TOUCH = 1e-9;
const NONE = 0;
const ONE = 1;
/** Where the body stands on the wall beside the prop, in its own widths from where it would touch the prop: no measure of the game. */
const STARTS = WIDE ? [0, 1, 2, 3] : [0, 1];
/** How far the still rider leans toward the ring's middle from straight behind the body, in half turns: no measure of the game. */
const LEANS = WIDE ? [0, 1 / 8, 1 / 4, 3 / 8, 1 / 2] : [1 / 4];
/** How far behind the body the still rider stands, in the length the body flees within: no measure of the game. */
const DISTS = WIDE ? [1 / 2, 1, 5 / 4, 3 / 2] : [1 / 2, 5 / 4];
/** The angles of the lattice the rider leaves for, and how far out from the ring's middle (in the ring's radius): no measure of the game. */
const ANGLES = WIDE ? 12 : 6;
const OUTS = [1 / 3, 2 / 3];
/** The waits after the wall turned the round, in the strides the body takes to come its own width at Run: no measure of the game. */
const WAITS = WIDE ? [0, 1, 2, 4] : [0, 2];
/** The rounds of the wall whose rests the walk in is given (the PICK of the head note). */
const ROUNDS = 2;
/** The share of a level's length a ground is given to bring a round the wall has turned: no measure of the game. */
const SHARE = 6;
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Every land and form in which the data has a Bombardier. */
const BOMBARDIERS: { land: number; strong: boolean; name: string }[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    for (const f of lv.fights) {
      if (f.role !== 'Bombardier' || f.lord === true || f.giantOf !== undefined) continue;
      const strong = f.strongerForm === true;
      if (BOMBARDIERS.some((r) => r.land === land.number && r.strong === strong)) continue;
      BOMBARDIERS.push({ land: land.number, strong, name: `${f.cardName ?? 'the Bombardier'} of land ${land.number}${strong ? ', stronger form' : ''}` });
    }
  }
}

/** The hand of the body the prop stands on: the angle from the prop's line to the body grows, or falls. */
const HANDS: [name: string, hand: number][] = [
  ['the angle growing', ONE],
  ['the angle falling', -ONE],
];
/** How the rider leaves. */
const LEAVES: [name: string, rides: boolean][] = [
  ['laid there at once', false],
  ['riding there at his own speed', true],
];

/** A ground of the lattice: where the body stands (STARTS) and where the still rider stands behind it (LEANS, DISTS). */
interface Ground {
  start: number;
  lean: number;
  dist: number;
}
const GROUNDS: Ground[] = STARTS.flatMap((start) => LEANS.flatMap((lean) => DISTS.map((dist) => ({ start, lean, dist }))));

/**
 * The ground: the land's Bombardier in its ring (the role's fixture), one long prop on the line from the
 * ring's middle outward at the angle nought, its outer end's edge `way_out_clear_L` inside the wall; the
 * body on the wall, `g.start` of its own widths along the wall from where it would touch the prop; the
 * rider still, `g.dist` of the length the body flees within from it, behind it along the wall and leaning
 * toward the ring's middle by `g.lean` of a half turn.
 */
function made(land: number, strong: boolean, hand: number, g: Ground) {
  const f = roleFixture(bombardier, 'Bombardier', strong, land);
  const ring = f.fight.ring!;
  const mid: Vec = { x: ring.x, y: ring.y };
  const r = f.body.radius;
  const wide = r + r;
  const clear = f.data.number('way_out_clear_L');
  const long = longSize();
  const outerEnd = ring.r - clear;
  const prop: Solid = { id: ONE, class: 'long', shape: solidCapsule(mid.x + outerEnd - long.length / 2, mid.y, long.length, long.depth, NONE) };
  f.state.field.solids = [prop];
  const most = ring.r - r;
  const off = ((long.depth / 2 + r + g.start * wide) / most) * hand;
  const start = at(mid, off, most);
  f.body.pos = { x: start.x, y: start.y };
  f.body.prev = { x: start.x, y: start.y };
  const kit = f.kit;
  const walk = kit.walkLs / f.data.stepHz;
  const run = kit.runLs / f.data.stepHz;
  const ride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  // Behind the body along the wall: from the wall's point on the prop's line to the body's place.
  const onLine = at(mid, NONE, most);
  const back = { x: start.x - onLine.x, y: start.y - onLine.y };
  const len = Math.hypot(back.x, back.y);
  const c = Math.cos(g.lean * Math.PI);
  const s = Math.sin(g.lean * Math.PI);
  const away = (kit.fleeL ?? NONE) * g.dist;
  // Of the two leans, the one nearer the ring's middle.
  const leant = [ONE, -ONE].map((side) => ({ x: start.x + ((back.x * c - back.y * s * side) / len) * away, y: start.y + ((back.x * s * side + back.y * c) / len) * away }));
  const still: Vec = far(leant[NONE]!, mid) <= far(leant[ONE]!, mid) ? leant[NONE]! : leant[ONE]!;
  // A rider whose middle would lie outside the wall stands nowhere: such a ground is no ground.
  const stands = far(still, mid) <= ring.r;
  return { f, ring, mid, r, wide, clear, prop, start, most, kit, walk, run, ride, still, stands, hand };
}

/** One tick of the role's own move, the rider at `rider`. */
function step(m: ReturnType<typeof made>, rider: Vec): void {
  rideTo(m.f, rider);
  m.f.body.prev = { x: m.f.body.pos.x, y: m.f.body.pos.y };
  tick(m.f);
}

/** The ticks until the Bombardier of a ground keeps a round the wall has turned about, the rider standing still; null where it keeps none in the ground's time, and where the rider would stand outside the wall. */
function turnedAt(land: number, strong: boolean, hand: number, g: Ground): number | null {
  const m = made(land, strong, hand, g);
  if (!m.stands) return null;
  const own = bombardierOwn(m.f.fight);
  const cap = m.f.ctx.ticks(m.f.data.number('level_length_s')) / SHARE;
  for (let i = NONE; i < cap; i += ONE) {
    if (own.round.turn !== NONE && own.round.turned) return i;
    step(m, m.still);
  }
  return null;
}

/** The grounds of a hand of a form that bring a turned round, each with its ticks: found once. */
const found = new Map<string, { g: Ground; upTo: number }[]>();
function turnedGrounds(land: number, strong: boolean, hand: number): { g: Ground; upTo: number }[] {
  const key = `${land}/${strong}/${hand}`;
  let got = found.get(key);
  if (got === undefined) {
    got = [];
    for (const g of GROUNDS) {
      const upTo = turnedAt(land, strong, hand, g);
      if (upTo !== null) got.push({ g, upTo });
    }
    found.set(key, got);
  }
  return got;
}

/** What a ride showed after the rider left. */
interface Walk {
  /** It came to the band's far end from the rider. */
  came: boolean;
  /** It began a walk in (a rest, farther than the band's far end), and that walk began on a round the wall had turned. */
  walked: boolean;
  onTurned: boolean;
  /** The least room to the prop and the most way out from the ring's middle, over the whole ride. */
  leastGap: number;
  mostOut: number;
}

/**
 * A ride: the rider still for `upTo` ticks and `wait` more, then he leaves for `place` (laid at once, or
 * riding at his own speed) and stands; the role's own move until the Bombardier is no farther from him
 * than the band's far end, or until it has had the rests of `ROUNDS` whole rounds of the wall at Walk.
 * `lame`: the body is given no stride after the leave (the measure's own proof).
 */
function walkedIn(land: number, strong: boolean, hand: number, g: Ground, upTo: number, wait: number, place: Vec, rides: boolean, lame = false): Walk {
  const m = made(land, strong, hand, g);
  const own = bombardierOwn(m.f.fight);
  const got: Walk = { came: false, walked: false, onTurned: false, leastGap: Infinity, mostOut: NONE };
  const read = (): void => {
    got.leastGap = Math.min(got.leastGap, solidGap(m.prop.shape, m.f.body.pos.x, m.f.body.pos.y, m.r));
    got.mostOut = Math.max(got.mostOut, far(m.f.body.pos, m.mid));
  };
  for (let i = NONE; i < upTo + wait; i += ONE) {
    step(m, m.still);
    read();
  }
  if (lame) m.f.body.slowMult = NONE;
  const keepTo = m.kit.keepToL!;
  const rests = ROUNDS * Math.ceil((2 * Math.PI * m.ring.r) / m.walk);
  const cap = m.f.ctx.ticks(m.f.data.number('level_length_s'));
  let rider: Vec = { x: m.still.x, y: m.still.y };
  let rested = NONE;
  for (let i = NONE; i < cap && rested < rests; i += ONE) {
    if (rides) {
      const left = far(rider, place);
      const go = Math.min(m.ride, left);
      if (left > TOUCH) rider = { x: rider.x + ((place.x - rider.x) / left) * go, y: rider.y + ((place.y - rider.y) / left) * go };
    } else rider = place;
    const there = far(rider, place) <= TOUCH;
    const away = far(m.f.body.pos, rider);
    if (there && away <= keepTo + TOUCH) {
      got.came = true;
      break;
    }
    if (own.phase === 'rest') {
      rested += ONE;
      if (away > keepTo && !got.walked) {
        got.walked = true;
        got.onTurned = own.round.turn !== NONE && own.round.turned;
      }
    }
    step(m, rider);
    read();
  }
  return got;
}

/** The places the rider leaves for. */
function places(mid: Vec, ringR: number): { name: string; at: Vec }[] {
  const out: { name: string; at: Vec }[] = [];
  for (let k = NONE; k < ANGLES; k += ONE) {
    for (const share of OUTS) out.push({ name: `angle ${k} of ${ANGLES}, ${share.toFixed(2)} of the ring's radius out`, at: at(mid, (k * 2 * Math.PI) / ANGLES, ringR * share) });
  }
  return out;
}

describe('ENEMIES-bosses.md l.362: the Bombardier "keeps 3 to 4 L away at Walk" after a flight the ring\'s wall turned about at a prop (bombardier.ts, act; the keeper\'s row O3357)', () => {
  it('(A) not idle: the data has Bombardiers that flee, the grounds are made, and the way between the prop and the wall is narrower than the body is wide', () => {
    expect(BOMBARDIERS.length).toBeGreaterThan(ONE);
    for (const who of BOMBARDIERS) {
      let stand = NONE;
      for (const g of GROUNDS) {
        const m = made(who.land, who.strong, ONE, g);
        if (m.stands) stand += ONE;
        expect(m.kit.fleeL, who.name).not.toBeNull();
        expect(m.kit.keepToL, who.name).not.toBeNull();
        expect(m.f.state.field.solids).toHaveLength(ONE);
        expect(m.ring.r - (m.prop.shape.x + longSize().length / 2)).toBeCloseTo(m.clear, 9);
        expect(solidGap(m.prop.shape, m.start.x, m.start.y, m.r)).toBeGreaterThanOrEqual(-TOUCH);
        expect(m.clear, who.name).toBeLessThan(m.wide);
      }
      // In the rest of the grounds the rider would stand outside the wall; they are ridden by no test.
      expect(stand, `${who.name}: the grounds whose rider stands inside the wall`).toBeGreaterThan(NONE);
    }
  });

  describe.each(BOMBARDIERS)('$name', (who) => {
    describe.each(HANDS)('the prop on its hand of %s', (_hand, hand) => {
      it(`(A) not idle: of the ${GROUNDS.length} grounds some bring a round the wall has turned about at the prop`, () => {
        expect(turnedGrounds(who.land, who.strong, hand).length).toBeGreaterThan(NONE);
      });

      it('(B) the measure bites: a body that cannot stride after the rider left is called held', () => {
        const first = turnedGrounds(who.land, who.strong, hand)[NONE]!;
        const m = made(who.land, who.strong, hand, first.g);
        // The place across the ring from the prop's line: farther than the band's far end from a body at the prop.
        const got = walkedIn(who.land, who.strong, hand, first.g, first.upTo, NONE, at(m.mid, Math.PI, m.ring.r * OUTS[ONE]!), false, true);
        expect(got.walked).toBe(true);
        expect(got.came).toBe(false);
      });

      it.each(LEAVES)(`(C) the rider leaves at ${WAITS.length} waits for ${ANGLES * OUTS.length} places, %s: the Bombardier comes to its band from him every time, and lies over the prop and outside the wall on no tick`, (_name, rides) => {
        const grounds = turnedGrounds(who.land, who.strong, hand);
        const m = made(who.land, who.strong, hand, GROUNDS[NONE]!);
        const strides = Math.ceil(m.wide / m.run);
        const held: string[] = [];
        let ridden = NONE;
        let walked = NONE;
        let onTurned = NONE;
        let leastGap = Infinity;
        let mostOut = NONE;
        for (const { g, upTo } of grounds) {
          for (const wait of WAITS) {
            for (const place of places(m.mid, m.ring.r)) {
              const got = walkedIn(who.land, who.strong, hand, g, upTo, wait * strides, place.at, rides);
              ridden += ONE;
              if (!got.came) held.push(`the body ${g.start} widths from the prop, the rider ${g.dist} of its fleeing length behind and leaning ${g.lean} of a half turn, the wait ${wait}, ${place.name}`);
              if (got.walked) walked += ONE;
              if (got.onTurned) onTurned += ONE;
              leastGap = Math.min(leastGap, got.leastGap);
              mostOut = Math.max(mostOut, got.mostOut);
            }
          }
        }
        const said = `${grounds.length} grounds of ${GROUNDS.length} with a turned round, ${ridden} rides, ${walked} with a walk in, ${onTurned} of them begun on a round the wall had turned`;
        if (WIDE) console.log(`${who.name}, ${hand}, ${rides ? 'riding' : 'laid'}: ${said}, ${held.length} held`);
        // Not idle: some rides walk in, and some of those on a turned round.
        expect(walked, said).toBeGreaterThan(NONE);
        expect(onTurned, said).toBeGreaterThan(NONE);
        expect(held, `${said}; not come to its band:\n${held.join('\n')}`).toEqual([]);
        expect(leastGap, 'the least room between the body and the prop').toBeGreaterThanOrEqual(-TOUCH);
        expect(mostOut, 'the farthest it stood from the ring\'s middle').toBeLessThanOrEqual(m.ring.r - m.r + TOUCH);
      });
    });
  });
});
