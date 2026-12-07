// A HELPER ITS BOSS SENDS, AND ONE IT STANDS STILL, WHERE THE BODY GOES BY A WALK OF ITS HAND'S OWN (the rest
// of OWED O297; the lead's order of Dec 6, 2026, 11:17 PM MT: "the hands own walks ask goTo and pausedUntil
// through ONE line of the module before the hand is asked, red first per hand; the two Fliers (Roc-Chick,
// Plague Mosquito) among them"). The words are the contract's `Enemy.goTo` and `Enemy.pausedUntil`
// (src/sim/contract/types.ts), read through `sentTo` and `pausedAt` of src/sim/contract/sent.ts. The plan's
// two lines: game-plan/boss-cards/LA3-blighted-mire.md l.141, "Already risen guards walk to the indicated
// bank"; game-plan/boss-cards/LA4-scorched-wastes.md l.158, "pauses that opposite flank's guards for 1.0 s".
// The module's own walk (a body of the module's cards, and a hand's body the hand leaves to it) is held by
// ./sent-walk.test.ts. Here: the Skirmisher's strafe, the Summoner's walk round its band, the War Banner's
// way out of the rider's circle, the Flier's orbit and the Plunderer's flight, each on the real module.
// The words are written as the boss writes them: on the body, beside `Enemy.holdAttackUntil` where the test
// says so. Not a test of the view of the field: every bed is laid at a view of 1 by name. No number of the
// game is typed here: a length is a length of the plan or of the body's card, a count of ticks is of a time
// of the plan.
import { describe, expect, it } from 'vitest';
import { pausedAt, sentTo } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, gaitSpeed } from '../../../src/sim/enemies/bodies';
import { handOf } from '../../../src/sim/enemies/hands';
import { has, num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

const dist = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/** The length of the plan the tests walk: how far a bank's stand sits inside the ring (LA3-blighted-mire.md l.140). */
const far = (bed: Bed): number => bed.data.number('bellcaptain.bank.inset_L');

/** The middle of a card's band (its `rangeFrom_L` to its `range_L`): where a Skirmisher strafes and a Summoner walks round. */
const band = (_bed: Bed, heading: string): number => (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2;

interface Row {
  /** The behaviour of the roster whose hand walks the body. */
  role: string;
  /** The land whose body of that behaviour is taken. */
  land: string;
  /** The walk of the hand's own the body is set into, in the plan's words. */
  walk: string;
  /** How far from the rider the body is set so that its hand takes that walk, by the card's and the plan's own lengths. */
  off: (bed: Bed, heading: string) => number;
}

const HANDS: Row[] = [
  // "strafe with assigned side" in its band (ENEMIES-behaviours.md l.238).
  { role: 'Skirmisher', land: 'LA4', walk: 'the strafe in its band', off: band },
  // "Walk along the inner screen edge ... preferring `RitualBand`" (l.362).
  { role: 'Summoner', land: 'LA4', walk: 'the walk round its band', off: band },
  // "inside that circle move directly away in a free direction" (l.410).
  { role: 'War Banner', land: 'LA3', walk: 'the way out of the rider\'s circle', off: (_bed, heading) => num(heading, 'riderCircle_L') / 2 },
  // "Run around the rider at a ground-shadow distance of `flier_orbit_L`" (l.436): the lead's two Fliers.
  { role: 'Flier', land: 'LA4', walk: 'the orbit', off: (bed) => bed.data.number('flier_orbit_L') },
  { role: 'Flier', land: 'LA3', walk: 'the orbit', off: (bed) => bed.data.number('flier_orbit_L') },
  // "Run away from the rider" (l.488), seen from its first tick.
  { role: 'Plunderer', land: 'LA3', walk: 'the flight from the rider', off: (bed) => far(bed) + far(bed) },
];

/** The land's body of a behaviour, by the roster's word: no elite of the roster. */
function nameOf(bed: Bed, row: Row): string {
  const land = bed.data.tables.rosters.find((l) => l.code === row.land);
  const body = land?.bodies.find((b) => b.fields['Behaviour']?.raw === row.role && b.fields['Stats']?.classes?.['health']?.class !== 'Elite');
  if (!body) throw new Error(`The roster holds no ${row.land} body of the behaviour ${row.role}`);
  return body.name;
}

/** The heading of the card a row's body plays, asked of its hand on a bed of its own. */
function headingOf(row: Row): string {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const e = bed.put(bodyId(bed.data, row.land, nameOf(bed, row)), 'helper', { x: 0, y: 0 });
  const heading = handOf(e)?.card?.(bed.ctx, e);
  if (heading === undefined) throw new Error(`No hand names a card for the ${row.land} ${row.role}`);
  return heading;
}

/** The row's body as a boss's helper, west of the rider, where its hand takes the walk of its own. */
function helper(bed: Bed, row: Row): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, row.land, nameOf(bed, row)), 'helper', { x: rider.x - row.off(bed, headingOf(row)), y: rider.y });
}

/** A tick's stride of the body at its own gait: the pace of a body its boss sends (types.ts, "at its own pace"). */
function stride(bed: Bed, e: Enemy): number {
  return gaitSpeed(bed.data, bodyDef(bed.data, e.body, e.form).gait) / bed.data.stepHz;
}

/** The ticks of the arrival grace. */
const grace = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));

/** The ticks of the arrival grace and one whole card of the body with its cooldown: long enough for a card to begin and end. */
function whole(bed: Bed, heading: string): number {
  let s = bed.data.number('arrival_grace_s');
  for (const name of ['tell_s', 'strike_s', 'recovery_s', 'cooldown_s']) if (has(heading, name)) s += num(heading, name);
  return bed.ctx.ticks(s) + 1;
}

/** As its boss does beside a sending or a pause: no new tell before the tick. */
const holdBack = (e: Enemy, until: number): void => void (e.holdAttackUntil = until);

for (const row of HANDS) {
  describe(`a ${row.land} ${row.role} in ${row.walk}, its hand's own walk, hears its boss's words (Enemy.pausedUntil, Enemy.goTo)`, () => {
    it('set there with no word it goes by its hand\'s walk from its first tick (the ground the other tests stand on)', () => {
      const bed = makeBed(undefined, VIEW_OF_ONE);
      const e = helper(bed, row);
      const from = { ...e.pos };
      expect(handOf(e)).toBeDefined();
      holdBack(e, bed.state.clock.tick + grace(bed) + grace(bed));
      bed.step();
      expect(dist(from, e.pos)).toBeGreaterThan(0);
    }, RIDE_LIMIT_MS);

    it('paused, it stands where it is on every tick before the one the word names, its speed nought, and goes on by its walk on that tick', () => {
      const bed = makeBed(undefined, VIEW_OF_ONE);
      const e = helper(bed, row);
      const from = { ...e.pos };
      const ticks = grace(bed);
      const until = bed.state.clock.tick + ticks + 1;
      holdBack(e, until + ticks);
      e.pausedUntil = until;
      for (let i = 0; i < ticks; i++) {
        bed.step();
        expect(pausedAt(e, bed.state.clock.tick)).toBe(true);
        expect(e.pos).toEqual(from);
        expect(e.vel).toEqual({ x: 0, y: 0 });
      }
      bed.step();
      expect(bed.state.clock.tick).toBe(until);
      expect(dist(from, e.pos)).toBeGreaterThan(0);
      // The word is left to pass: the walk does not take it off.
      expect(e.pausedUntil).toBe(until);
    }, RIDE_LIMIT_MS);

    it('sent, it walks straight to the place at its own gait, a stride a tick, the last step onto the very place, facing the way it walks', () => {
      const bed = makeBed(undefined, VIEW_OF_ONE);
      const e = helper(bed, row);
      const from = { ...e.pos };
      // A place north of it: the rider lies east, so no step at the rider, away from it or round it is a step at the place.
      const place: Vec = { x: from.x, y: from.y - far(bed) };
      const step = stride(bed, e);
      const ticks = Math.ceil(dist(from, place) / step);
      holdBack(e, bed.state.clock.tick + ticks + ticks);
      e.goTo = place;
      expect(sentTo(e)).toBe(place);
      let left = dist(e.pos, place);
      for (let i = 0; i < ticks; i++) {
        bed.step();
        const now = dist(e.pos, place);
        expect(left - now).toBeCloseTo(Math.min(step, left));
        expect(e.pos.x).toBe(from.x);
        if (now > 0) expect(e.facing).toEqual({ x: 0, y: -1 });
        left = now;
      }
      expect(e.pos).toEqual({ x: place.x, y: place.y });
      // The word is its boss's: the walk reads it and never writes it or takes it off.
      expect(e.goTo).toBe(place);
      expect(place).toEqual({ x: from.x, y: from.y - far(bed) });
    }, RIDE_LIMIT_MS);

    it('sent, it stands on the place for as long as the word stands, its speed nought, however the rider moves', () => {
      const bed = makeBed(undefined, VIEW_OF_ONE);
      const e = helper(bed, row);
      const place: Vec = { x: e.pos.x, y: e.pos.y - stride(bed, e) };
      const ticks = whole(bed, headingOf(row));
      holdBack(e, bed.state.clock.tick + ticks + ticks);
      e.goTo = place;
      // A stride off: the tick's step, and one more where the stride as the walk reckons it falls a last bit short.
      for (let i = 0; i < grace(bed) && (e.pos.x !== place.x || e.pos.y !== place.y); i++) bed.step();
      expect(e.pos).toEqual({ x: place.x, y: place.y });
      bed.step(ticks, () => {
        // The rider rides on east: a strafe, an orbit, a flight and a walk round a band all follow the rider.
        bed.state.rider.pos = { x: bed.state.rider.pos.x + stride(bed, e), y: bed.state.rider.pos.y };
        expect(e.pos).toEqual({ x: place.x, y: place.y });
        expect(e.vel).toEqual({ x: 0, y: 0 });
      });
    }, RIDE_LIMIT_MS);

    it('with a pause that has passed and sent nowhere it goes tick for tick as its twin that says no word', () => {
      const beds = [makeBed(undefined, VIEW_OF_ONE), makeBed(undefined, VIEW_OF_ONE)];
      const [a, b] = beds.map((bed) => helper(bed, row)) as [Enemy, Enemy];
      const from = { ...b.pos };
      a.pausedUntil = beds[0]!.state.clock.tick;
      const ticks = whole(beds[0]!, headingOf(row));
      let moved = 0;
      for (let i = 0; i < ticks; i++) {
        for (const bed of beds) bed.step();
        expect(a.pos).toEqual(b.pos);
        expect(a.vel).toEqual(b.vel);
        expect(a.facing).toEqual(b.facing);
        expect(a.act).toEqual(b.act);
        expect(a.contact).toBe(b.contact);
        if (dist(from, b.pos) > 0) moved += 1;
      }
      // The ride was no idle one: the twin went from its place.
      expect(moved).toBeGreaterThan(0);
    }, RIDE_LIMIT_MS);
  });
}

describe('a Flier the module walks for its boss stays aloft (ENEMIES-behaviours.md l.436, "Elevated flight ... throws no touch hit")', () => {
  for (const row of HANDS.filter((r) => r.role === 'Flier')) {
    it(`the ${row.land} Flier's touch is off on every tick it is paused, on every tick of its way to a place and on the place`, () => {
      const bed = makeBed(undefined, VIEW_OF_ONE);
      const e = helper(bed, row);
      const ticks = grace(bed);
      const place: Vec = { x: e.pos.x, y: e.pos.y - stride(bed, e) * ticks };
      holdBack(e, bed.state.clock.tick + ticks * (1 + 1 + 1 + 1));
      e.pausedUntil = bed.state.clock.tick + ticks + 1;
      bed.step(ticks, () => expect(e.contact).toBe(false));
      e.goTo = place;
      bed.step(ticks + ticks + 1, () => expect(e.contact).toBe(false));
      expect(e.pos).toEqual({ x: place.x, y: place.y });
    }, RIDE_LIMIT_MS);
  }
});

describe('the words are of the feet alone: a card is not the walk (types.ts, pausedUntil: "the feet alone, by its own walk"; goTo: "holds back no attack")', () => {
  it('a Flier paused in its dive flies the dive out as its twin does, tick for tick, to its recovery\'s end', () => {
    const row = HANDS.find((r) => r.role === 'Flier')!;
    const beds = [makeBed(undefined, VIEW_OF_ONE), makeBed(undefined, VIEW_OF_ONE)];
    const [a, b] = beds.map((bed) => helper(bed, row)) as [Enemy, Enemy];
    const ticks = whole(beds[0]!, headingOf(row));
    let i = 0;
    for (; i < ticks && b.act?.state !== 'tell'; i++) for (const bed of beds) bed.step();
    expect(b.act?.state).toBe('tell');
    expect(a.act).toEqual(b.act);
    a.pausedUntil = beds[0]!.state.clock.tick + ticks + ticks;
    const seen = new Set<string>();
    let flown = 0;
    let stood = { ...a.pos };
    for (i = 0; i < ticks; i++) {
      stood = { ...a.pos };
      const was = { ...b.pos };
      for (const bed of beds) bed.step();
      if (b.act === undefined || b.act.state === 'move') break;
      expect(a.pos).toEqual(b.pos);
      expect(a.act).toEqual(b.act);
      seen.add(b.act.state);
      flown += dist(was, b.pos);
    }
    expect(i).toBeLessThan(ticks);
    // The card was whole, and its travel was a way of some length.
    for (const stage of ['tell', 'strike', 'recover']) expect(seen.has(stage)).toBe(true);
    expect(flown).toBeGreaterThan(0);
    // On the tick the card ends the paused one stands where the dive left it and the twin flies its orbit on.
    expect(a.act).toEqual(b.act);
    expect(a.pos).toEqual(stood);
    expect(dist(stood, b.pos)).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);

  it('a paused Skirmisher its boss does not hold back begins its shot\'s tell on the tick its twin does, from where it stands', () => {
    const row = HANDS.find((r) => r.role === 'Skirmisher')!;
    const beds = [makeBed(undefined, VIEW_OF_ONE), makeBed(undefined, VIEW_OF_ONE)];
    const [a, b] = beds.map((bed) => helper(bed, row)) as [Enemy, Enemy];
    const from = { ...a.pos };
    const ticks = whole(beds[0]!, headingOf(row));
    a.pausedUntil = beds[0]!.state.clock.tick + ticks + ticks;
    let i = 0;
    for (; i < ticks && b.act?.state !== 'tell'; i++) {
      for (const bed of beds) bed.step();
      expect(a.act?.state).toBe(b.act?.state);
      expect(a.pos).toEqual(from);
    }
    expect(b.act?.state).toBe('tell');
    expect(a.act?.state).toBe('tell');
    // The twin strafed to its tell: the two stand apart.
    expect(dist(a.pos, b.pos)).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);
});
