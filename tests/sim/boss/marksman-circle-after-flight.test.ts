// THE MARKSMAN'S CIRCLING AFTER A FLIGHT THAT THE RING'S WALL TURNED ABOUT AT A PROP
// (marksman.ts, `act`: the flight by role.ts fleeStep, the circling by role.ts roundSolids, both on the one
// round the role keeps in its bag; the keeper's row O3357: "the Marksman and the Bombardier ride with
// own.round after a flight and may meet a turned round kept from it"). The mate of
// tests/sim/boss/bombardier-walk-after-flight.test.ts, which holds the Bombardier's half of the row.
//
// THE PLAN:
//   game-plan/ENEMIES-bosses.md l.304: "keeps 4 to 5 L from the rider (`marksman.keep_L` = 4.5), backing
//     off at Run and circling sideways at Walk."
//   game-plan/ENEMIES-bosses.md l.144: a way out is at least "`way_out_clear_L` ... between two solids": a
//     prop may stand that far from a ring's wall, which is less than a Marksman is wide.
//
// WHY THIS FILE: the cure of row O3339 (fleeStep: a body that fled along the wall and met a prop the wall
// leaves it no room to pass keeps the turn the wall gave it and rides round the prop's inner end) leaves
// that turned round in the bag when the flight ends. The Marksman circles on the round it kept, and a round
// the wall has turned once is not turned by the wall a second time (role.ts, roundSolids). By the rule
// alone a probe of the roles' builder found no such stride that stood (0 of 31,248; STATED, no test held
// it). This file holds it on the Marksman's own move.
//
// WHAT IS HELD, on the Marksman's own move (the role's fixture, tick by tick), for the Marksman of every
// land and form of the data, the prop on either hand of the body. The body stands on the wall beside the
// prop; a rider stands still close behind it, inside the wall, so that it backs off along the wall into the
// prop. When it keeps a round the wall has turned about, and at each of some waits after that, the rider
// leaves: he is laid at once at each place of a lattice in the ring, or rides there at his own speed, and
// stands.
//   (A) not idle: the grounds are made, the way between the prop and the wall is narrower than the body is
//       wide, and some ground of the lattice brings a round the wall has turned; some of the rides begin
//       their circling on such a round.
//   (B) the measure bites: a body that cannot stride is called held by it.
//   (C) in every ride the Marksman, while it circles (it rests and the rider is no nearer than the kept
//       length), never stands for longer than the strides of its own width at Walk, and lies over the prop
//       and outside the wall on no tick.
//
// PICK (ENEMIES-bosses.md l.304 names no time a circling body may stand where the wall or a prop stops its
// stride and it turns about): the strides of its own width at Walk, in a row. A stride counts as stood
// where the body moves less than half a Walk stride (the role's own word for a stopped stride, marksman.ts,
// `act`). A body that turns about stands a stride or two; one that is held stands for ever. To undo: set
// HOLD_WIDTHS to another count of its widths.
// PICK (the same line names no length of the circling to be watched): each ride is watched for the circling
// strides it would take to walk once round the prop at Walk, and for no more ticks than OVER times that.
// The round kept is the prop's; a body that has gone round it has left that round behind.
//
// THE LATTICE is thin in `npm test` (4 grounds, 2 waits, 8 places a hand of a form) and wide with
// MARKSMAN_CIRCLE_WIDE=1 (80 grounds, less those whose rider would stand outside the wall; 4 waits, 24
// places), as the Bombardier's file has its own word. No test is skipped either way.
//
// The ground is made from the plan's own names; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { solidCapsule, solidGap } from '../../../src/sim/contract/index';
import type { Solid, Vec } from '../../../src/sim/contract/index';
import { levels } from '../../../src/data/index';
import { longSize } from '../../../src/sim/field/solids';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import { at, rideTo, roleFixture, tick } from './role-helpers';

/** The wide lattice is asked by the machine's word; the thin one rides in `npm test`. */
const WIDE = process.env['MARKSMAN_CIRCLE_WIDE'] === '1';
/** The counts of each test of (C) are written out by the machine's word, and with the wide lattice. */
const SAY = WIDE || process.env['MARKSMAN_CIRCLE_SAY'] === '1';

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
/** How far behind the body the still rider stands, in the length the body keeps from him: no measure of the game. */
const DISTS = WIDE ? [1 / 4, 1 / 2, 3 / 4, 7 / 8] : [1 / 4, 3 / 4];
/** The angles of the lattice the rider leaves for, and how far out from the ring's middle (in the ring's radius): no measure of the game. */
const ANGLES = WIDE ? 12 : 4;
const OUTS = [1 / 3, 2 / 3];
/** The waits after the wall turned the round, in the strides the body takes to come its own width at Run: no measure of the game. */
const WAITS = WIDE ? [0, 1, 2, 4] : [0, 2];
/** The body's own widths it may stand, in Walk strides in a row, while it circles (the first PICK of the head note). */
const HOLD_WIDTHS = 1;
/** The times round the prop whose circling strides a ride is watched for, and the ticks it is given for them in those strides (the second PICK of the head note). */
const ROUNDS = 1;
const OVER = 3;
/** The share of a level's length a ground is given to bring a round the wall has turned: no measure of the game. */
const SHARE = 6;
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Every land and form in which the data has a Marksman. */
const MARKSMEN: { land: number; strong: boolean; name: string }[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    for (const f of lv.fights) {
      if (f.role !== 'Marksman' || f.lord === true || f.giantOf !== undefined) continue;
      const strong = f.strongerForm === true;
      if (MARKSMEN.some((r) => r.land === land.number && r.strong === strong)) continue;
      MARKSMEN.push({ land: land.number, strong, name: `${f.cardName ?? 'the Marksman'} of land ${land.number}${strong ? ', stronger form' : ''}` });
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
 * The ground: the land's Marksman in its ring (the role's fixture), one long prop on the line from the
 * ring's middle outward at the angle nought, its outer end's edge `way_out_clear_L` inside the wall; the
 * body on the wall, `g.start` of its own widths along the wall from where it would touch the prop; the
 * rider still, `g.dist` of the length the body keeps from him, behind it along the wall and leaning toward
 * the ring's middle by `g.lean` of a half turn.
 */
function made(land: number, strong: boolean, hand: number, g: Ground) {
  const f = roleFixture(marksman, 'Marksman', strong, land);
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
  const away = kit.keepL * g.dist;
  // Of the two leans, the one nearer the ring's middle.
  const leant = [ONE, -ONE].map((side) => ({ x: start.x + ((back.x * c - back.y * s * side) / len) * away, y: start.y + ((back.x * s * side + back.y * c) / len) * away }));
  const still: Vec = far(leant[NONE]!, mid) <= far(leant[ONE]!, mid) ? leant[NONE]! : leant[ONE]!;
  // A rider whose middle would lie outside the wall stands nowhere: such a ground is no ground.
  const stands = far(still, mid) <= ring.r;
  // The way round the prop a body of this width walks: its two long sides and the two half rounds of its ends.
  const roundL = long.length + long.length + Math.PI * (long.depth + wide);
  return { f, ring, mid, r, wide, clear, prop, start, most, kit, walk, run, ride, still, stands, hand, roundL };
}

/** One tick of the role's own move, the rider at `rider`. */
function step(m: ReturnType<typeof made>, rider: Vec): void {
  rideTo(m.f, rider);
  m.f.body.prev = { x: m.f.body.pos.x, y: m.f.body.pos.y };
  tick(m.f);
}

/** The ticks until the Marksman of a ground keeps a round the wall has turned about, the rider standing still; null where it keeps none in the ground's time, and where the rider would stand outside the wall. */
function turnedAt(land: number, strong: boolean, hand: number, g: Ground): number | null {
  const m = made(land, strong, hand, g);
  if (!m.stands) return null;
  const own = marksmanOwn(m.f.fight);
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
interface Circling {
  /** The circling strides it was watched for (it rested, the rider no nearer than the kept length), and those begun while it kept a turn round the prop. */
  strides: number;
  byRound: number;
  /** The last circling stride, counted from the first, that began while it kept a turn round the prop. */
  lastKept: number;
  /** Its first circling stride began on a round the wall had turned. */
  onTurned: boolean;
  /** The most circling strides in a row on which it stood. */
  stoodMost: number;
  /** The least room to the prop and the most way out from the ring's middle, over the whole ride. */
  leastGap: number;
  mostOut: number;
}

/**
 * A ride: the rider still for `upTo` ticks and `wait` more, then he leaves for `place` (laid at once, or
 * riding at his own speed) and stands; the role's own move until the Marksman has had the circling strides
 * of `ROUNDS` times round the prop at Walk, or `OVER` times as many ticks.
 * `lame`: the body is given no stride after the leave (the measure's own proof).
 */
function circledOn(land: number, strong: boolean, hand: number, g: Ground, upTo: number, wait: number, place: Vec, rides: boolean, lame = false): Circling {
  const m = made(land, strong, hand, g);
  const own = marksmanOwn(m.f.fight);
  const got: Circling = { strides: NONE, byRound: NONE, lastKept: NONE, onTurned: false, stoodMost: NONE, leastGap: Infinity, mostOut: NONE };
  const read = (): void => {
    got.leastGap = Math.min(got.leastGap, solidGap(m.prop.shape, m.f.body.pos.x, m.f.body.pos.y, m.r));
    got.mostOut = Math.max(got.mostOut, far(m.f.body.pos, m.mid));
  };
  for (let i = NONE; i < upTo + wait; i += ONE) {
    step(m, m.still);
    read();
  }
  if (lame) m.f.body.slowMult = NONE;
  const watched = ROUNDS * Math.ceil(m.roundL / m.walk);
  const cap = watched * OVER;
  let rider: Vec = { x: m.still.x, y: m.still.y };
  let stood = NONE;
  for (let i = NONE; i < cap && got.strides < watched; i += ONE) {
    if (rides) {
      const left = far(rider, place);
      const go = Math.min(m.ride, left);
      if (left > TOUCH) rider = { x: rider.x + ((place.x - rider.x) / left) * go, y: rider.y + ((place.y - rider.y) / left) * go };
    } else rider = place;
    // It circles on this tick where it rests before and after its move and the rider is no nearer than the kept length (marksman.ts, act).
    const rests = own.phase === 'rest';
    const away = far(m.f.body.pos, rider);
    const kept = own.round.turn !== NONE;
    const turned = kept && own.round.turned;
    const from: Vec = { x: m.f.body.pos.x, y: m.f.body.pos.y };
    step(m, rider);
    read();
    if (!rests || own.phase !== 'rest' || away < m.kit.keepL) continue;
    if (got.strides === NONE) got.onTurned = turned;
    got.strides += ONE;
    if (kept) {
      got.byRound += ONE;
      got.lastKept = got.strides;
    }
    if (far(m.f.body.pos, from) < m.walk / 2) {
      stood += ONE;
      got.stoodMost = Math.max(got.stoodMost, stood);
    } else stood = NONE;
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

describe('ENEMIES-bosses.md l.304: the Marksman keeps "circling sideways at Walk" after a flight the ring\'s wall turned about at a prop (marksman.ts, act; the keeper\'s row O3357)', () => {
  it('(A) not idle: the data has Marksmen, the grounds are made, and the way between the prop and the wall is narrower than the body is wide', () => {
    expect(MARKSMEN.length).toBeGreaterThan(ONE);
    for (const who of MARKSMEN) {
      let stand = NONE;
      for (const g of GROUNDS) {
        const m = made(who.land, who.strong, ONE, g);
        if (m.stands) stand += ONE;
        expect(m.kit.keepL, who.name).toBeGreaterThan(NONE);
        expect(m.f.state.field.solids).toHaveLength(ONE);
        expect(m.ring.r - (m.prop.shape.x + longSize().length / 2)).toBeCloseTo(m.clear, 9);
        expect(solidGap(m.prop.shape, m.start.x, m.start.y, m.r)).toBeGreaterThanOrEqual(-TOUCH);
        expect(m.clear, who.name).toBeLessThan(m.wide);
      }
      // In the rest of the grounds the rider would stand outside the wall; they are ridden by no test.
      expect(stand, `${who.name}: the grounds whose rider stands inside the wall`).toBeGreaterThan(NONE);
    }
  });

  describe.each(MARKSMEN)('$name', (who) => {
    describe.each(HANDS)('the prop on its hand of %s', (_hand, hand) => {
      it(`(A) not idle: of the ${GROUNDS.length} grounds some bring a round the wall has turned about at the prop`, () => {
        expect(turnedGrounds(who.land, who.strong, hand).length).toBeGreaterThan(NONE);
      });

      it('(B) the measure bites: a body that cannot stride after the rider left is called held', () => {
        const first = turnedGrounds(who.land, who.strong, hand)[NONE]!;
        const m = made(who.land, who.strong, hand, first.g);
        // The place across the ring from the prop's line: farther than the kept length from a body at the prop.
        const got = circledOn(who.land, who.strong, hand, first.g, first.upTo, NONE, at(m.mid, Math.PI, m.ring.r * OUTS[ONE]!), false, true);
        expect(got.strides).toBeGreaterThan(NONE);
        expect(got.stoodMost).toBeGreaterThan(HOLD_WIDTHS * Math.ceil(m.wide / m.walk));
      });

      it.each(LEAVES)(`(C) the rider leaves at ${WAITS.length} waits for ${ANGLES * OUTS.length} places, %s: the Marksman never stands longer than the strides of its own width while it circles, and lies over the prop and outside the wall on no tick`, (_name, rides) => {
        const grounds = turnedGrounds(who.land, who.strong, hand);
        const m = made(who.land, who.strong, hand, GROUNDS[NONE]!);
        const strides = Math.ceil(m.wide / m.run);
        const hold = HOLD_WIDTHS * Math.ceil(m.wide / m.walk);
        const held: string[] = [];
        let ridden = NONE;
        let circled = NONE;
        let onTurned = NONE;
        let byRound = NONE;
        let lastKept = NONE;
        let stoodMost = NONE;
        let leastGap = Infinity;
        let mostOut = NONE;
        for (const { g, upTo } of grounds) {
          for (const wait of WAITS) {
            for (const place of places(m.mid, m.ring.r)) {
              const got = circledOn(who.land, who.strong, hand, g, upTo, wait * strides, place.at, rides);
              ridden += ONE;
              if (got.stoodMost > hold) held.push(`the body ${g.start} widths from the prop, the rider ${g.dist} of its kept length behind and leaning ${g.lean} of a half turn, the wait ${wait}, ${place.name}: it stood ${got.stoodMost} strides in a row`);
              if (got.strides > NONE) circled += ONE;
              if (got.onTurned) onTurned += ONE;
              byRound += got.byRound;
              lastKept = Math.max(lastKept, got.lastKept);
              stoodMost = Math.max(stoodMost, got.stoodMost);
              leastGap = Math.min(leastGap, got.leastGap);
              mostOut = Math.max(mostOut, got.mostOut);
            }
          }
        }
        const said = `${grounds.length} grounds of ${GROUNDS.length} with a turned round, ${ridden} rides, ${circled} with a circling stride, ${onTurned} of them begun on a round the wall had turned, ${byRound} circling strides on a kept turn, the last of a ride its ${lastKept}th of ${ROUNDS * Math.ceil(m.roundL / m.walk)} watched; it stood ${stoodMost} strides in a row at the most, against ${hold}`;
        if (SAY) console.log(`${who.name}, ${hand}, ${rides ? 'riding' : 'laid'}: ${said}, ${held.length} held`);
        // Not idle: some rides circle, and some of those begin on a turned round.
        expect(circled, said).toBeGreaterThan(NONE);
        expect(onTurned, said).toBeGreaterThan(NONE);
        expect(held, `${said}; held:\n${held.join('\n')}`).toEqual([]);
        expect(leastGap, 'the least room between the body and the prop').toBeGreaterThanOrEqual(-TOUCH);
        expect(mostOut, 'the farthest it stood from the ring\'s middle').toBeLessThanOrEqual(m.ring.r - m.r + TOUCH);
      });
    });
  });
});
