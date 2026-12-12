// The Bombardier (game-plan/ENEMIES-bosses.md, section 2.3, l.356 to l.416): one test a kit card and more, Bo1
// Keg Lob, Bo2 Fuse Roll, Bo3 Powder Ring, Bo4 Great Barrel, and the loop, its helpers, its own side under
// its blasts, the Freeze, the Rise again and the seams of a land's signature that hold them. Every expected
// number is read from the data (the settings `bombardier.*`, the kit cards' named measures and words), never
// from the role's own kit. A signature here is the test's own (no land's card): its seconds and lengths are
// stand-ins of the test.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossHelperCap, kitCard, kitCardDurationS, kitCardNumber, kitNumber, levels } from '../../../src/data/index';
import type { KitCardCode } from '../../../src/data/index';
import { leftOf, rightOf, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { AnyShape, Bounds, Enemy, Hazard, Shape, Solid, Vec } from '../../../src/sim/contract/index';
import type { Ground } from '../../../src/sim/boss/beat';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierAttack, BombardierKit, BombardierSeams, Burst, Keg } from '../../../src/sim/boss/bombardier';
import { at, boxOfLane, cueTicksNamed, fightOf, hazardById, HEALTH, inside, momentNamed, momentsNamed, momentsSince, NEAR, phaseLog, rawOfClass, rideTo, roleFixture, sameLaneBox, standing, tick, tickSaid, ticks, timesSaid, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<BombardierKit>;
type Circle = Shape & { kind: 'circle' };

/** The test's own seconds and lengths: stand-ins, no number of the game. */
const T = { tell: 1 / 2, life: 1 / 4, open: 1, delay: 1 / 4 };

/** The lengths of its ride (l.362) and the seconds of its stun, as its kit holds them. */
type Hand = Pick<BombardierKit, 'keepFromL' | 'keepToL' | 'fleeL' | 'stunS'>;
/** No ride and no stun: the Bombardier stands where a test puts it, and a blast of its own takes its share alone. */
const STILL: Hand = { keepFromL: null, keepToL: null, fleeL: null, stunS: null };
/** The test's own lengths of a ride, for a tree whose data names none: stand-ins, no number of the game. */
const RIDE = { keepFromL: 5 / 2, keepToL: 7 / 2, fleeL: 3 / 2 };
/**
 * A test that asks what a card says sets its own conditions: the kit of its fixture holds the lengths of the
 * ride and the seconds of the stun the test hands it, and none where it hands none, whatever the data names
 * (so a test is the same test before the data names them and after). `'data'` leaves the kit as the data
 * made it. The kit is the fixture's own: bombardierKit keeps one a data, and every fixture builds its data.
 */
const fixture = (strong = false, seams?: BombardierSeams, hand: Partial<Hand> | 'data' = STILL): F => {
  const f = roleFixture((frame) => bombardier(frame, seams ? [{ land: fightOf('Bombardier', strong).land, role: 'Bombardier', name: 'a test', key: 'test', seams }] : []), 'Bombardier', strong);
  if (hand !== 'data') Object.assign(f.kit, STILL, hand);
  return f;
};
/** A Bombardier whose ride is on: by the data's lengths where it names them, by the test's own where it names none. */
const riding = (strong = false): { f: F; from: number; to: number; flee: number } => {
  const f = fixture(strong, undefined, 'data');
  const from = f.kit.keepFromL ?? RIDE.keepFromL;
  const to = f.kit.keepToL ?? RIDE.keepToL;
  const flee = f.kit.fleeL ?? RIDE.fleeL;
  Object.assign(f.kit, { keepFromL: from, keepToL: to, fleeL: flee, stunS: null });
  return { f, from, to, flee };
};
const own = (f: F) => bombardierOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
/** A setting the data may not name yet: its number, or null. */
const named = (f: F, name: string): number | null => {
  try {
    return f.data.number(name as Parameters<F['data']['number']>[0]);
  } catch {
    return null;
  }
};
/** The extra of a first loop's tell (l.146). */
const extra = (f: F) => n(f, 'boss_first_loop_extra_tell_s');
/** A number a card writes in its words, as this test reads them (the data names it not yet). */
const wordsOf = (code: KitCardCode, field: string, words: RegExp, where: 'raw' | 'note' = 'raw'): number => {
  const found = words.exec(kitCard(code).fields[field]![where] ?? '');
  expect(found).not.toBeNull();
  return Number(found![1]);
};
/** The words the plan counts with, as this test reads them: no number of the game. */
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** A count a card's Tell writes as a word before some words ("three Landing rings"). */
const countOf = (code: KitCardCode, words: RegExp): number => {
  const found = words.exec(kitCard(code).fields['Tell']!.raw);
  expect(found).not.toBeNull();
  const count = WORDS.indexOf(found![1]!.toLowerCase());
  expect(count).toBeGreaterThan(0);
  return count;
};
/** The cards' numbers, as the data holds them. */
const lobCount = () => countOf('Bo1', /^(\w+) Landing rings/);
const lobGapS = () => wordsOf('Bo1', 'Tell', /throws are ([\d.]+) s apart/);
const lobWindupS = () => wordsOf('Bo1', 'Wind-up', /^([\d.]+) s before the first throw/, 'note');
const ringCount = () => countOf('Bo3', /^(\w+) Landing rings/);
const ringAwayL = () => wordsOf('Bo3', 'Tell', /centred ([\d.]+) L from/);

const run = (f: F) => n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s');
const walk = (f: F) => n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s');
const restTicks = (f: F) => f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
/** A strike's ticks: a ring hurts for one tick at least (l.157). */
const strikeTicks = (f: F, seconds: number) => Math.max(1, f.ctx.ticks(seconds));
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
/** How far a body's middle goes along a way from a place before its edge meets the ring wall: the test's own reckoning. */
const lineToRing = (f: F, from: Vec, way: number): number => {
  const ring = f.fight.ring!;
  const r = ring.r - f.body.radius;
  const ox = from.x - ring.x;
  const oy = from.y - ring.y;
  const along = ox * Math.cos(way) + oy * Math.sin(way);
  return -along + Math.sqrt(Math.max(0, along * along - (ox * ox + oy * oy - r * r)));
};
/** How far a body's middle goes along a way from a place before its edge meets a round prop; endless when it passes it. */
const lineToProp = (from: Vec, way: number, prop: Solid, bodyR: number, propR: number): number => {
  if (prop.shape.kind !== 'circle') throw new Error('a round prop is asked');
  const r = propR + bodyR;
  const ox = from.x - prop.shape.x;
  const oy = from.y - prop.shape.y;
  const along = ox * Math.cos(way) + oy * Math.sin(way);
  const disc = along * along - (ox * ox + oy * oy - r * r);
  if (disc < 0 || -along - Math.sqrt(disc) < 0) return Infinity;
  return -along - Math.sqrt(disc);
};
const near = (got: Vec, want: Vec) => {
  expect(got.x).toBeCloseTo(want.x, 9);
  expect(got.y).toBeCloseTo(want.y, 9);
};
/** The rings of an attack that have locked and whose strike is not over, in their order, as their hazards stand. */
const ringsOf = (f: F, attack: BombardierAttack) => own(f).blasts.filter((b) => b.attack === attack).map((b) => ({ fuse: b, hazard: hazardById(f, b.id), shape: hazardById(f, b.id).shape as Circle }));
const helpersOf = (f: F): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);

/**
 * The rider stands in the ring's middle: the Bombardier, as the frame lays it, stands by the wall, so every
 * card of its loop leaves him a way out there and no blast reaches the Bombardier or a helper at the wall.
 */
function park(f: F): void {
  rideTo(f, middle(f));
}

/** Set the scene: the Bombardier stands at a place and the rider at another. */
function stage(f: F, body: Vec, rider: Vec): void {
  f.body.pos = { ...body };
  f.body.prev = { ...body };
  rideTo(f, rider);
}

/** The Powder Ring's place in the loop of either form (l.366, l.406): read off the loop's own order. */
const RING_AT = (['lob', 'roll', 'ring', 'barrel'] as BombardierAttack[]).indexOf('ring');
/**
 * THE WALK IN (the row O1807; the lead's ruling of Dec 6, 2026, 4:52 PM MT; bombardier.ts, `walksIn`): with
 * the ring locked, before a Powder Ring's tell it walks toward the ring's middle until it stands no farther
 * from it than the ring's radius less the card's length to its kegs. How far outside that place it stands,
 * in L: nought or less where it tells from where it stands. The whole of it is held in
 * bombardier-ring-wall.test.ts; here the tests that come to a Powder Ring count with it.
 */
const outOfReach = (f: F): number => (f.fight.ring!.locked ? far(f.body.pos, middle(f)) - (f.fight.ring!.r - f.kit.ring.awayL) : 0);
/** The ticks of that walk from where it stands, a whole stride of Walk a tick: the test's own reckoning. */
const walkInTicks = (f: F): number => Math.max(0, Math.ceil(outOfReach(f) / (walk(f) / f.data.stepHz)));
/** True before a tick in which it walks in: the rest before the Powder Ring, its own time over, too far out. */
const walksInNext = (f: F): boolean => {
  const o = own(f);
  return o.phase === 'rest' && o.step === RING_AT - 1 && f.state.clock.tick + 1 >= o.until && outOfReach(f) > 0;
};

/**
 * Play on, the rider in the middle, to the last tick before the loop's place `step` begins (its attack would
 * start on the next). Before the Powder Ring's place that is the last tick of the walk in, where it walks.
 */
function before(f: F, step: number, loop = 0): void {
  until(f, () => {
    const o = own(f);
    if (o.loop === loop) {
      if (step === 0 && o.phase === 'start') return true;
      if (o.phase === 'rest' && o.step === step - 1 && f.state.clock.tick + 1 >= o.until && !(step === RING_AT && walksInNext(f))) return true;
    }
    if (step === 0 && o.loop === loop - 1 && o.phase === 'opening' && f.state.clock.tick + 1 >= o.until) return true;
    park(f);
    return false;
  }, `the place ${step} of the loop ${loop}`);
}

/** Play on, the rider in the middle, to the last tick of a phase (what follows it begins on the next). */
function lastTickOf(f: F, phase: string, attack: string): void {
  until(f, () => {
    const o = own(f);
    if (o.phase === phase && o.attack === attack && f.state.clock.tick + 1 >= o.until) return true;
    park(f);
    return false;
  }, `the end of ${attack} ${phase}`);
}

/** Play on, the rider where he is, to the tick a hazard is live. */
function toBurst(f: F, h: Hazard): void {
  until(f, () => f.state.clock.tick >= h.liveAt, 'the burst');
}

describe('the Bombardier\'s kit', () => {
  it('reads every number by its name or off its card\'s words, and none of its own', () => {
    const f = fixture(true, undefined, 'data');
    const k = f.kit;
    expect(k.ringR).toBe(n(f, 'boss_arena_radius_L'));
    expect(k.restS).toBe(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]);
    expect(k.openingS).toBe(n(f, 'boss_opening_s'));
    expect(k.walkLs).toBe(walk(f));
    expect(k.runLs).toBe(run(f));
    expect(k.selfShare).toBe(n(f, 'bombardier.self_blast_share'));
    expect(k.helperCap).toBe(bossHelperCap('Bombardier'));
    // The lengths of its ride and the seconds of its stun: the data's when it names them, none until then.
    expect(k.keepFromL).toBe(named(f, 'bombardier.keep_from_L'));
    expect(k.keepToL).toBe(named(f, 'bombardier.keep_to_L'));
    expect(k.fleeL).toBe(named(f, 'bombardier.flee_within_L'));
    expect(k.stunS).toBe(named(f, 'bombardier.self_blast_stun_s'));
    expect(k.lob).toEqual({
      name: kitCard('Bo1').name, class: 'Heavy', count: lobCount(), radiusL: kitCardNumber('Bo1', 'Tell', 'radius_L'), gapS: lobGapS(), windupS: lobWindupS(),
      tellS: n(f, 'bombardier.lob.tell_s'), strikeS: kitCardNumber('Bo1', 'Strike', 'time_s'), recoveryS: kitCardDurationS('Bo1', 'Recovery'),
    });
    expect(k.roll).toEqual({
      name: kitCard('Bo2').name, class: 'Hit', endClass: 'Heavy', wideL: kitCardNumber('Bo2', 'Tell', 'wide_L'), longL: kitCardNumber('Bo2', 'Tell', 'long_L'),
      radiusL: kitCardNumber('Bo2', 'Tell', 'radius_L'), leadingL: n(f, 'boss_leading_edge_L'), tellS: n(f, 'bombardier.roll.tell_s'), recoveryS: kitCardDurationS('Bo2', 'Recovery'),
    });
    expect(k.ring).toEqual({
      name: kitCard('Bo3').name, class: 'Heavy', count: ringCount(), radiusL: kitCardNumber('Bo3', 'Tell', 'radius_L'), awayL: ringAwayL(),
      tellS: n(f, 'bombardier.ring.tell_s'), strikeS: kitCardDurationS('Bo3', 'Strike'), recoveryS: 0,
    });
    expect(k.barrel).toEqual({
      name: kitCard('Bo4').name, class: 'Heavy', radiusL: kitCardNumber('Bo4', 'Tell', 'radius_L'), tellS: n(f, 'bombardier.barrel.tell_s'),
      windupS: kitCardDurationS('Bo4', 'Wind-up'), strikeS: kitCardDurationS('Bo4', 'Strike'), recoveryS: 0,
      // The counted fuse marks of the tell (l.409 "three fuse marks on its rim burn down one after another, 0.8 s each"), off the card's words.
      marks: kitNumber('Bo4', 'Tell', 'count'), markS: kitCardNumber('Bo4', 'Tell', 'time_s'),
    });
  });
});

describe('the Bombardier\'s loop (l.366)', () => {
  it('plain: Keg Lob, rest, Fuse Roll, rest, Powder Ring, opening; the first loop\'s tells are longer by the extra, its wind-up is not', () => {
    const f = fixture();
    const t = (s: number) => f.ctx.ticks(s);
    // It stands by the wall, as the frame lays it, and this kit rides nowhere: before its first Powder Ring it
    // walks in (O1807), and the rest before the ring is longer by the walk.
    const walkIn = walkInTicks(f);
    expect(walkIn).toBeGreaterThan(0);
    const log = phaseLog(f, () => {
      park(f);
      return own(f).loop >= 1;
    });
    const travel = Math.max(1, t(kitCardNumber('Bo2', 'Tell', 'long_L') / run(f)));
    expect(log).toEqual([
      { phase: 'start', attack: '', loop: 0, ticks: 1 },
      { phase: 'windup', attack: 'lob', loop: 0, ticks: t(lobWindupS()) },
      { phase: 'tell', attack: 'lob', loop: 0, ticks: t(n(f, 'bombardier.lob.tell_s') + extra(f)) },
      // The strike lasts from the first ring's burst to the end of the last.
      { phase: 'strike', attack: 'lob', loop: 0, ticks: t((lobCount() - 1) * lobGapS()) + strikeTicks(f, kitCardNumber('Bo1', 'Strike', 'time_s')) },
      { phase: 'recovery', attack: 'lob', loop: 0, ticks: t(kitCardDurationS('Bo1', 'Recovery')) },
      { phase: 'rest', attack: '', loop: 0, ticks: restTicks(f) },
      { phase: 'tell', attack: 'roll', loop: 0, ticks: t(n(f, 'bombardier.roll.tell_s') + extra(f)) },
      // The keg rolls its lane at Run and bursts at the end, one tick.
      { phase: 'strike', attack: 'roll', loop: 0, ticks: travel + 1 },
      { phase: 'recovery', attack: 'roll', loop: 0, ticks: t(kitCardDurationS('Bo2', 'Recovery')) },
      // The land's rest, and the walk in going on in it (O1807).
      { phase: 'rest', attack: '', loop: 0, ticks: restTicks(f) + walkIn },
      { phase: 'tell', attack: 'ring', loop: 0, ticks: t(n(f, 'bombardier.ring.tell_s') + extra(f)) },
      { phase: 'strike', attack: 'ring', loop: 0, ticks: strikeTicks(f, kitCardDurationS('Bo3', 'Strike')) },
      // "Recovery: straight into the opening" (l.400).
      { phase: 'opening', attack: '', loop: 0, ticks: t(n(f, 'boss_opening_s')) },
    ]);
    expect(own(f).blasted).toBe(0);
    // It stands where it walked to: the second loop's rests are the land's own, each one.
    expect(walkInTicks(f)).toBe(0);
    // From the second loop its tells are plain.
    const second = phaseLog(f, () => {
      park(f);
      return own(f).loop >= 2;
    });
    expect(second.filter((l) => l.phase === 'windup' || l.phase === 'tell')).toEqual([
      { phase: 'windup', attack: 'lob', loop: 1, ticks: t(lobWindupS()) },
      { phase: 'tell', attack: 'lob', loop: 1, ticks: t(n(f, 'bombardier.lob.tell_s')) },
      { phase: 'tell', attack: 'roll', loop: 1, ticks: t(n(f, 'bombardier.roll.tell_s')) },
      { phase: 'tell', attack: 'ring', loop: 1, ticks: t(n(f, 'bombardier.ring.tell_s')) },
    ]);
    expect(second.filter((l) => l.phase === 'rest').map((l) => l.ticks)).toEqual([restTicks(f), restTicks(f)]);
  });

  it('the stronger form: the Great Barrel after the Powder Ring and a rest, before the opening (l.406)', () => {
    const f = fixture(true);
    const t = (s: number) => f.ctx.ticks(s);
    const log = phaseLog(f, () => {
      park(f);
      return own(f).loop >= 1;
    });
    expect(log.slice(-5)).toEqual([
      { phase: 'strike', attack: 'ring', loop: 0, ticks: strikeTicks(f, kitCardDurationS('Bo3', 'Strike')) },
      { phase: 'rest', attack: '', loop: 0, ticks: restTicks(f) },
      { phase: 'tell', attack: 'barrel', loop: 0, ticks: t(n(f, 'bombardier.barrel.tell_s') + extra(f)) },
      { phase: 'strike', attack: 'barrel', loop: 0, ticks: strikeTicks(f, kitCardDurationS('Bo4', 'Strike')) },
      // "Recovery: none for the barrel; the Bombardier goes straight into the opening" (l.412).
      { phase: 'opening', attack: '', loop: 0, ticks: t(n(f, 'boss_opening_s')) },
    ]);
    expect(log.filter((l) => l.phase === 'tell' || l.phase === 'windup').map((l) => l.attack)).toEqual(['lob', 'lob', 'roll', 'ring', 'barrel']);
    // It ran clear of its own barrel.
    expect(own(f).blasted).toBe(0);
    expect(f.body.hp).toBe(HEALTH);
  });

  it('is open in its opening and at no other time of a loop', () => {
    const f = fixture(true);
    until(f, () => {
      park(f);
      expect(f.fight.open).toBe(own(f).phase === 'opening');
      return own(f).loop >= 1;
    }, 'a loop');
  });

  it('calls its helpers at the start of each loop: the land\'s Swarmers, up to its cap, in through the ring wall (l.362)', () => {
    const f = fixture();
    const cap = bossHelperCap('Bombardier');
    expect(f.calls.helpers).toHaveLength(0);
    tick(f);
    expect(f.calls.helpers).toHaveLength(cap);
    expect(helpersOf(f)).toHaveLength(cap);
    const ring = f.fight.ring!;
    const back = bearing(f.state.rider.pos, f.body.pos);
    f.calls.helpers.forEach((call, k) => {
      expect(call.behaviour).toBe('Swarmer');
      // On the ring wall, evenly round it, none through the Bombardier's own back.
      expect(far(call.mark, ring)).toBeCloseTo(ring.r, 9);
      near(call.mark, at(ring, back + (2 * Math.PI * (k + 1 / 2)) / cap, ring.r));
      expect(far(call.mark, f.body.pos)).toBeGreaterThan(f.body.radius);
    });
    // While all it called live, the next loop calls none.
    before(f, 0, 1);
    tick(f);
    expect(own(f).loop).toBe(1);
    expect(f.calls.helpers).toHaveLength(cap);
    // One has died: the next loop calls one for each that died, and no more than the cap stand. (Since the
    // walk in, O1807, it stands nearer the ring's middle after its first Powder Ring, and the Fuse Roll of
    // this loop, bowled from there at a rider in the middle, bursts by the far wall, where a helper stands:
    // the dead are counted on the last tick before the loop, the one this test takes among them.)
    helpersOf(f)[0]!.gone = true;
    before(f, 0, 2);
    const dead = cap - helpersOf(f).length;
    expect(dead).toBeGreaterThanOrEqual(1);
    tick(f);
    expect(f.calls.helpers).toHaveLength(cap + dead);
    expect(helpersOf(f)).toHaveLength(cap);
  });
});

describe('Bo1 Keg Lob (l.372 to l.381)', () => {
  it('a wind-up with no mark, then the card\'s count of Landing rings, each where the rider is at its throw, the card\'s seconds apart, each with its own tell; each bursts Heavy for the card\'s time; then the recovery', () => {
    const f = fixture();
    const t = (s: number) => f.ctx.ticks(s);
    const tell = t(n(f, 'bombardier.lob.tell_s') + extra(f));
    const strike = strikeTicks(f, kitCardNumber('Bo1', 'Strike', 'time_s'));
    const radius = kitCardNumber('Bo1', 'Tell', 'radius_L');
    const count = lobCount();
    const places = Array.from({ length: count }, (_, k) => at(middle(f), 1 + 2 * k, 1 + k / 2));
    rideTo(f, places[0]!);
    tick(f);
    // The wind-up: no mark and no check.
    expect(own(f)).toMatchObject({ phase: 'windup', attack: 'lob', step: 0 });
    ticks(f, t(lobWindupS()) - 1);
    expect(own(f).phase).toBe('windup');
    expect(standing(f)).toHaveLength(0);
    expect(f.calls.wayOut).toHaveLength(0);
    // The throws.
    const thrown: number[] = [];
    for (let k = 0; k < count; k++) {
      rideTo(f, places[k]!);
      tick(f);
      thrown.push(f.state.clock.tick);
      const rings = ringsOf(f, 'lob');
      expect(rings).toHaveLength(k + 1);
      const ring = rings[k]!;
      expect(ring.shape).toEqual({ kind: 'circle', x: places[k]!.x, y: places[k]!.y, r: radius });
      expect(ring.hazard).toMatchObject({ attack: kitCard('Bo1').name, class: 'Heavy', phase: 'tell', once: true, owner: 'boss', ownerId: f.body.id, raw: rawOfClass(f, 'Heavy') });
      expect(ring.hazard.liveAt - f.state.clock.tick).toBe(tell);
      expect(ring.hazard.endAt - ring.hazard.liveAt).toBe(strike);
      expect(ring.fuse).toMatchObject({ attack: 'lob', nth: k });
      // Each ring's own way-out check (l.158), with the rings that wait.
      expect(f.calls.wayOut).toHaveLength(k + 1);
      expect(f.calls.wayOut[k]!.marks).toHaveLength(k + 1);
      expect(f.calls.wayOut[k]!.marks[0]).toEqual(ring.shape);
      expect(f.calls.wayOut[k]!.tellS).toBeCloseTo(n(f, 'bombardier.lob.tell_s') + extra(f), 12);
      // It faces its throw.
      expect(own(f).aim).toBeCloseTo(bearing(f.body.pos, places[k]!), 9);
      // The tick before the next throw no ring more shows.
      if (k + 1 < count) {
        ticks(f, t((k + 1) * lobGapS()) - t(k * lobGapS()) - 1);
        expect(ringsOf(f, 'lob')).toHaveLength(k + 1);
      }
    }
    expect(thrown.map((x) => x - thrown[0]!)).toEqual(Array.from({ length: count }, (_, k) => t(k * lobGapS())));
    expect(own(f).lob).toMatchObject({ thrown: count, cancelled: false });
    // Each bursts when its own tell ends and is spent when its strike ends.
    const hazards = ringsOf(f, 'lob').map((r) => r.hazard);
    rideTo(f, middle(f));
    for (const h of hazards) {
      until(f, () => f.state.clock.tick >= h.liveAt - 1, 'the tick before a burst');
      expect(h.phase).toBe('tell');
      tick(f);
      expect(h.phase).toBe('live');
      expect(own(f)).toMatchObject({ phase: 'strike', attack: 'lob' });
      ticks(f, strike - 1);
      expect(h.phase).toBe('live');
      tick(f);
      expect(h.phase).toBe('spent');
    }
    // No more than the card's count.
    expect(f.calls.wayOut).toHaveLength(count);
    expect(own(f)).toMatchObject({ phase: 'recovery', attack: 'lob' });
    expect(own(f).until - f.state.clock.tick).toBe(t(kitCardDurationS('Bo1', 'Recovery')));
    expect(own(f).blasts).toEqual([]);
    expect(standing(f)).toHaveLength(0);
  });

  it('a later ring with no way out is cancelled with the ones after it, and the recovery starts when the rings that locked have burst (l.158)', () => {
    const f = fixture();
    park(f);
    f.answer = () => (f.calls.wayOut.length >= 1 ? false : undefined);
    untilPhase(f, 'tell', 'lob');
    const first = ringsOf(f, 'lob')[0]!.hazard;
    ticks(f, f.ctx.ticks(lobGapS()));
    expect(f.calls.wayOut).toHaveLength(2);
    expect(f.calls.wayOut[1]!.answer).toBe(false);
    expect(ringsOf(f, 'lob')).toHaveLength(1);
    expect(own(f).lob).toMatchObject({ thrown: 1, cancelled: true });
    untilPhase(f, 'recovery', 'lob');
    // No third keg was asked for, and the first ring burst as it told.
    expect(f.calls.wayOut).toHaveLength(2);
    expect(f.state.clock.tick).toBe(first.endAt);
    expect(first.phase).toBe('spent');
  });

  it('a first ring with no way out: it takes its rest instead (l.145)', () => {
    const f = fixture();
    park(f);
    f.answer = () => false;
    untilPhase(f, 'windup', 'lob');
    until(f, () => own(f).phase !== 'windup', 'the wind-up\'s end');
    expect(f.calls.wayOut).toHaveLength(1);
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '', step: 0 });
    expect(own(f).until - f.state.clock.tick).toBe(restTicks(f));
    expect(standing(f)).toHaveLength(0);
    // What follows the Keg Lob follows the rest.
    f.answer = () => undefined;
    until(f, () => own(f).phase !== 'rest', 'the rest\'s end');
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll', step: 1 });
  });
});

describe('Bo2 Fuse Roll (l.383 to l.392)', () => {
  /** A scene off every axis: the lane has its whole length inside the ring. */
  function scene(f: F): { body: Vec; rider: Vec; aim: number; from: Vec; end: Vec } {
    const body = at(middle(f), 2 / 3, f.fight.ring!.r / 2);
    const rider = at(middle(f), 2 / 3 + Math.PI - 1 / 4, 1);
    const aim = bearing(body, rider);
    const from = at(body, aim, f.body.hurtRadius);
    const end = at(from, aim, kitCardNumber('Bo2', 'Tell', 'long_L'));
    expect(far(end, middle(f))).toBeLessThan(f.fight.ring!.r);
    return { body, rider, aim, from, end };
  }

  it('a Charge lane of the card\'s width and length from its front edge at the rider, ending in a Landing ring; lane and ring are one check; the keg rolls at Run and hurts in its leading band, Hit; it bursts in the end ring, Heavy; then the recovery', () => {
    const f = fixture();
    const t = (s: number) => f.ctx.ticks(s);
    const wide = kitCardNumber('Bo2', 'Tell', 'wide_L');
    const long = kitCardNumber('Bo2', 'Tell', 'long_L');
    const radius = kitCardNumber('Bo2', 'Tell', 'radius_L');
    const lead = n(f, 'boss_leading_edge_L');
    before(f, 1);
    const s = scene(f);
    stage(f, s.body, s.rider);
    const asked = f.calls.wayOut.length;
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll', step: 1 });
    const tell = t(n(f, 'bombardier.roll.tell_s') + extra(f));
    const travel = Math.max(1, t(long / run(f)));
    // The lane: from the front edge of its body (l.153), the card's length, the card's width.
    const lane = hazardById(f, own(f).roll.id);
    // What is told is the card's rectangle, the contract's box (role.ts, laneTold; the keeper's row O783).
    const mark = lane.shape;
    expect(mark.kind).toBe('box');
    expect(sameLaneBox(mark, { kind: 'capsule', x0: s.from.x, y0: s.from.y, x1: s.end.x, y1: s.end.y, r: wide / 2 })).toBe(true);
    // Its four corners are in it, each a hair inside: a lane hurts to its corners.
    for (const [from, along] of [[s.from, NEAR], [s.end, -NEAR]] as const) for (const side of [-1, 1]) {
      expect(inside(mark, at(at(from, s.aim, along), s.aim + (side * Math.PI) / 2, wide / 2 - NEAR))).toBe(true);
      expect(inside(mark, at(at(from, s.aim, along), s.aim + (side * Math.PI) / 2, wide / 2 + NEAR))).toBe(false);
    }
    expect(inside(mark, at(s.from, s.aim, NEAR))).toBe(true);
    expect(inside(mark, at(s.from, s.aim, -NEAR))).toBe(false);
    expect(inside(mark, at(s.end, s.aim, -NEAR))).toBe(true);
    expect(inside(mark, at(s.end, s.aim, NEAR))).toBe(false);
    // The card's rectangle rides in the hazard's mark as a box of its own for the paint (BUILD-36 1 (e)):
    // from the lane's start to its end, the card's width; what is told above is the same rectangle.
    expect(lane.mark).toEqual({ kind: 'lane', shape: boxOfLane({ kind: 'capsule', x0: s.from.x, y0: s.from.y, x1: s.end.x, y1: s.end.y, r: wide / 2 }), from: f.state.clock.tick });
    expect(lane).toMatchObject({ attack: kitCard('Bo2').name, class: 'Hit', phase: 'tell', once: false, raw: rawOfClass(f, 'Hit') });
    expect(lane.liveAt - f.state.clock.tick).toBe(tell);
    expect(lane.endAt - lane.liveAt).toBe(travel);
    near({ x: own(f).roll.x0, y: own(f).roll.y0 }, s.from);
    near({ x: own(f).roll.x1, y: own(f).roll.y1 }, s.end);
    expect(own(f).aim).toBeCloseTo(s.aim, 9);
    // The end ring: its middle the lane's end, the card's radius; it bursts when the keg comes there, one tick.
    const rings = ringsOf(f, 'roll');
    expect(rings).toHaveLength(1);
    const end = rings[0]!;
    near(end.shape, s.end);
    expect(end.shape.r).toBe(radius);
    expect(end.hazard).toMatchObject({ attack: kitCard('Bo2').name, class: 'Heavy', phase: 'tell', once: true, raw: rawOfClass(f, 'Heavy') });
    expect(end.hazard.liveAt).toBe(lane.endAt);
    expect(end.hazard.endAt - end.hazard.liveAt).toBe(1);
    // One check on the lane and the ring together (LR29).
    expect(f.calls.wayOut).toHaveLength(asked + 1);
    const check = f.calls.wayOut[asked]!;
    expect(check.marks).toEqual([mark, end.shape]);
    expect(check.tellS).toBeCloseTo(n(f, 'bombardier.roll.tell_s') + extra(f), 12);
    // Through the tell nothing hurts.
    ticks(f, tell - 1);
    expect(lane.phase).toBe('tell');
    expect(end.hazard.phase).toBe('tell');
    // The keg rolls: on each tick only its leading band hurts, where the keg is (l.155).
    for (let k = 0; k < travel; k++) {
      tick(f);
      expect(own(f)).toMatchObject({ phase: 'strike', attack: 'roll' });
      expect(lane.phase).toBe('live');
      expect(end.hazard.phase).toBe('tell');
      const front = (long * (k + 1)) / travel;
      const band = lane.shape;
      expect(inside(band, at(s.from, s.aim, front - NEAR))).toBe(true);
      expect(inside(band, at(s.from, s.aim, front + NEAR))).toBe(false);
      // On the roll's first ticks, while the front has gone less than the band's depth, the band is cut at
      // the lane's start: nothing of it hurts behind the card's near end (the lead's ruling of BUILD-36, 1).
      const back = Math.max(0, front - lead);
      expect(inside(band, at(s.from, s.aim, back + NEAR))).toBe(true);
      expect(inside(band, at(s.from, s.aim, back - NEAR))).toBe(false);
      expect(inside(band, at(s.from, s.aim, -NEAR))).toBe(false);
      expect(inside(band, at(at(s.from, s.aim, (front + back) / 2), s.aim + Math.PI / 2, wide / 2 - NEAR))).toBe(true);
      expect(inside(band, at(at(s.from, s.aim, (front + back) / 2), s.aim + Math.PI / 2, wide / 2 + NEAR))).toBe(false);
    }
    // At the lane's end the keg is spent and the end ring bursts, one tick.
    tick(f);
    expect(lane.phase).toBe('spent');
    expect(own(f).roll.id).toBe(-1);
    expect(end.hazard.phase).toBe('live');
    expect(own(f)).toMatchObject({ phase: 'strike', attack: 'roll' });
    tick(f);
    expect(end.hazard.phase).toBe('spent');
    expect(own(f)).toMatchObject({ phase: 'recovery', attack: 'roll' });
    expect(own(f).until - f.state.clock.tick).toBe(t(kitCardDurationS('Bo2', 'Recovery')));
    expect(standing(f)).toHaveLength(0);
    expect(own(f).blasted).toBe(0);
  });

  it('the lane ends at the ring wall, and the keg\'s travel is the clipped length at Run (l.154)', () => {
    const f = fixture();
    const ring = f.fight.ring!;
    before(f, 1);
    const way = 4 / 3;
    const body = at(middle(f), way, 1);
    stage(f, body, at(middle(f), way, 3));
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll' });
    const length = ring.r - 1 - f.body.hurtRadius;
    expect(length).toBeLessThan(kitCardNumber('Bo2', 'Tell', 'long_L'));
    expect(own(f).roll.length).toBeCloseTo(length, 9);
    near({ x: own(f).roll.x1, y: own(f).roll.y1 }, at(middle(f), way, ring.r));
    const lane = hazardById(f, own(f).roll.id);
    expect(lane.endAt - lane.liveAt).toBe(Math.max(1, f.ctx.ticks(own(f).roll.length / run(f))));
    const end = ringsOf(f, 'roll')[0]!;
    near(end.shape, at(middle(f), way, ring.r));
    expect(end.hazard.liveAt).toBe(lane.endAt);
  });

  it('with no way out it throws its Keg Lob in the Fuse Roll\'s place (l.144, l.145)', () => {
    const f = fixture();
    before(f, 1);
    f.answer = (marks) => (marks.some((m) => m.kind === 'box') ? false : undefined);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'windup', attack: 'lob', step: 1 });
    expect(standing(f)).toHaveLength(0);
    expect(own(f).roll.id).toBe(-1);
    // The loop goes on from the Fuse Roll's place.
    lastTickOf(f, 'recovery', 'lob');
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'rest', step: 1 });
    until(f, () => own(f).phase !== 'rest', 'the rest\'s end');
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'ring', step: 2 });
  });
});

describe('Bo3 Powder Ring (l.394 to l.402)', () => {
  it('the card\'s count of Landing rings the card\'s length ahead of it, behind it, left and right, locked and checked as one; they burst together, Heavy; the middle is its own; then straight into the opening', () => {
    const f = fixture();
    const t = (s: number) => f.ctx.ticks(s);
    const radius = kitCardNumber('Bo3', 'Tell', 'radius_L');
    const away = ringAwayL();
    before(f, 2);
    const body = at(middle(f), 5 / 3, 1 / 2);
    const rider = at(middle(f), 1 / 3, 4);
    stage(f, body, rider);
    const asked = f.calls.wayOut.length;
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'ring', step: 2 });
    const aim = bearing(body, rider);
    expect(own(f).aim).toBeCloseTo(aim, 9);
    const rings = ringsOf(f, 'ring');
    expect(rings).toHaveLength(ringCount());
    const ways = [aim, aim + Math.PI, leftOf(aim), rightOf(aim)];
    const tell = t(n(f, 'bombardier.ring.tell_s') + extra(f));
    const strike = strikeTicks(f, kitCardDurationS('Bo3', 'Strike'));
    rings.forEach((ring, k) => {
      near(ring.shape, at(body, ways[k]!, away));
      expect(ring.shape.r).toBe(radius);
      expect(ring.hazard).toMatchObject({ attack: kitCard('Bo3').name, class: 'Heavy', phase: 'tell', once: true, raw: rawOfClass(f, 'Heavy') });
      expect(ring.hazard.liveAt - f.state.clock.tick).toBe(tell);
      expect(ring.hazard.endAt - ring.hazard.liveAt).toBe(strike);
      expect(ring.fuse).toMatchObject({ attack: 'ring', nth: k });
      // "The middle is the Bombardier's own: it cowers there clear of its four blasts" (l.397).
      expect(far(ring.shape, body) - ring.shape.r).toBeGreaterThan(f.body.hurtRadius);
    });
    // Locked together and checked as one mark (l.158).
    expect(f.calls.wayOut).toHaveLength(asked + 1);
    expect(f.calls.wayOut[asked]!.marks).toEqual(rings.map((r) => r.shape));
    // It stands through the tell, and all burst together.
    ticks(f, tell - 1);
    expect(f.body.pos).toEqual(body);
    for (const r of rings) expect(r.hazard.phase).toBe('tell');
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'strike', attack: 'ring' });
    for (const r of rings) expect(r.hazard.phase).toBe('live');
    ticks(f, strike - 1);
    for (const r of rings) expect(r.hazard.phase).toBe('live');
    tick(f);
    for (const r of rings) expect(r.hazard.phase).toBe('spent');
    // "Recovery: straight into the opening" (l.400).
    expect(own(f)).toMatchObject({ phase: 'opening', attack: '' });
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(t(n(f, 'boss_opening_s')));
    expect(own(f).blasted).toBe(0);
    expect(f.body.hp).toBe(HEALTH);
  });

  it('with no way out it throws its Keg Lob in the Powder Ring\'s place', () => {
    const f = fixture();
    before(f, 2);
    f.answer = (marks) => (marks.length >= ringCount() ? false : undefined);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'windup', attack: 'lob', step: 2 });
    expect(standing(f)).toHaveLength(0);
    // The Keg Lob is the loop's last attack then: the opening follows its recovery.
    lastTickOf(f, 'recovery', 'lob');
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'opening', attack: '' });
  });
});

describe('Bo4 Great Barrel (the stronger form; l.406 to l.415)', () => {
  it('one Landing ring of the card\'s radius around the spot where it is set; after the wind-up it runs away at Run; the barrel bursts Heavy for the card\'s time; then straight into the opening where it has run to', () => {
    const f = fixture(true);
    const t = (s: number) => f.ctx.ticks(s);
    const radius = kitCardNumber('Bo4', 'Tell', 'radius_L');
    before(f, 3);
    const spot = at(middle(f), 7 / 3, 1);
    const rider = at(spot, 1 / 2, radius + 1);
    stage(f, spot, rider);
    const asked = f.calls.wayOut.length;
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'barrel', step: 3 });
    const tell = t(n(f, 'bombardier.barrel.tell_s') + extra(f));
    const strike = strikeTicks(f, kitCardDurationS('Bo4', 'Strike'));
    const windup = t(kitCardDurationS('Bo4', 'Wind-up'));
    const rings = ringsOf(f, 'barrel');
    expect(rings).toHaveLength(1);
    const barrel = rings[0]!;
    expect(barrel.shape).toEqual({ kind: 'circle', x: spot.x, y: spot.y, r: radius });
    expect(barrel.hazard).toMatchObject({ attack: kitCard('Bo4').name, class: 'Heavy', phase: 'tell', once: true, raw: rawOfClass(f, 'Heavy') });
    expect(barrel.hazard.liveAt - f.state.clock.tick).toBe(tell);
    expect(barrel.hazard.endAt - barrel.hazard.liveAt).toBe(strike);
    expect(own(f).spot).toEqual(spot);
    expect(f.calls.wayOut).toHaveLength(asked + 1);
    expect(f.calls.wayOut[asked]!.marks).toEqual([barrel.shape]);
    // The wind-up: it sets the barrel down, where it stands.
    ticks(f, windup - 1);
    expect(f.body.pos).toEqual(spot);
    // Then it runs, at Run, straight from the spot by the way that stays open longest (BUILD-28, 3a): from
    // a spot off the ring's middle that is the way across the middle, wherever the rider stood and wherever
    // he rides since. Here he rides into its way: the role turns for nothing and its strides are the same
    // (what its body and his do where they meet is the frame's and the rider's, addendum 008).
    const stride = run(f) / f.data.stepHz;
    const across = bearing(spot, middle(f));
    rideTo(f, at(spot, across, 2));
    for (let k = 1; k <= 5; k++) {
      tick(f);
      near(f.body.pos, at(spot, across, stride * k));
    }
    expect(own(f).way).toBeCloseTo(across, 9);
    expect(own(f).phase).toBe('tell');
    until(f, () => own(f).phase !== 'tell', 'the tell\'s end');
    expect(f.state.clock.tick).toBe(barrel.hazard.liveAt);
    expect(barrel.hazard.phase).toBe('live');
    // It is clear of its barrel: no blast of its own.
    expect(far(f.body.pos, spot)).toBeGreaterThan(radius + f.body.hurtRadius);
    expect(own(f).blasted).toBe(0);
    // It stays inside the ring wall.
    expect(far(f.body.pos, middle(f))).toBeLessThanOrEqual(f.fight.ring!.r - f.body.radius + NEAR);
    const stood = { ...f.body.pos };
    ticks(f, strike);
    expect(barrel.hazard.phase).toBe('spent');
    // "Recovery: none for the barrel; ... straight into the opening wherever it has run to" (l.412).
    expect(own(f)).toMatchObject({ phase: 'opening', attack: '' });
    expect(f.fight.open).toBe(true);
    expect(f.body.pos).toEqual(stood);
  });

  it('its Landing ring carries the printed word fuse from the tick of the tell (l.409 "three fuse marks on its rim burn down one after another"; contract types.ts, DANGER_MARK_KINDS): the ring\'s own circle, the tick its tell began, and it keeps the word live and spent', () => {
    const f = fixture(true);
    before(f, 3);
    const spot = at(middle(f), 7 / 3, 1);
    stage(f, spot, at(spot, 1 / 2, kitCardNumber('Bo4', 'Tell', 'radius_L') + 1));
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'barrel' });
    const told = f.state.clock.tick;
    const rings = ringsOf(f, 'barrel');
    expect(rings).toHaveLength(1);
    const barrel = rings[0]!;
    // The word, the ring's own circle (a copy: not the shape that hurts itself), and the tick it shows from.
    expect(barrel.hazard.mark).toEqual({ kind: 'fuse', shape: { ...barrel.shape }, from: told });
    expect(barrel.hazard.mark!.shape).not.toBe(barrel.hazard.shape);
    // The tick its tell began (H6): the share of the tell that is spent is counted from it.
    expect(barrel.hazard.tellAt).toBe(told);
    // It is the one hazard of the fight that carries the word.
    expect(f.state.hazards.filter((h) => h.mark?.kind === 'fuse').map((h) => h.id)).toEqual([barrel.hazard.id]);
    const mark = JSON.stringify(barrel.hazard.mark);
    until(f, () => barrel.hazard.phase === 'live', 'the barrel bursts');
    expect(JSON.stringify(barrel.hazard.mark)).toBe(mark);
    until(f, () => barrel.hazard.phase === 'spent', 'the burst is over');
    expect(JSON.stringify(barrel.hazard.mark)).toBe(mark);
  });

  it('no ring of a Keg Lob, a Fuse Roll or a Powder Ring carries the word fuse: a whole loop of the stronger form before its Great Barrel', () => {
    const f = fixture(true);
    const seen = new Set<string>();
    until(f, () => {
      for (const h of f.state.hazards) {
        if (h.owner !== 'boss') continue;
        seen.add(h.attack);
        if (h.attack !== kitCard('Bo4').name) expect(h.mark?.kind, h.attack).not.toBe('fuse');
      }
      park(f);
      return own(f).attack === 'barrel';
    }, 'the Great Barrel begins');
    expect([...seen].sort()).toEqual([kitCard('Bo1').name, kitCard('Bo2').name, kitCard('Bo3').name, kitCard('Bo4').name].sort());
  });

  it('where a land\'s signature lays other rings for the Great Barrel, each of them carries the word', () => {
    const twice: BombardierSeams = {
      rings: (_state, _ctx, _fight, _body, attack, _nth, kitRings) => (attack === 'barrel' ? { rings: [...kitRings, ...kitRings.map((r) => ({ ...r }))] } : null),
    };
    const f = fixture(true, twice);
    before(f, 3);
    const spot = at(middle(f), 7 / 3, 1);
    stage(f, spot, at(spot, 1 / 2, kitCardNumber('Bo4', 'Tell', 'radius_L') + 1));
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'barrel' });
    const rings = ringsOf(f, 'barrel');
    expect(rings).toHaveLength(2);
    for (const r of rings) expect(r.hazard.mark).toEqual({ kind: 'fuse', shape: { ...r.shape }, from: f.state.clock.tick });
  });

  /** Play a Great Barrel set at a spot with the rider at a place, to its burst: where the body stood on every tick of its run. */
  const barrelRun = (f: F, spot: Vec, rider: Vec, laid?: () => void) => {
    before(f, 3);
    stage(f, spot, rider);
    laid?.();
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'barrel' });
    const barrel = ringsOf(f, 'barrel')[0]!;
    ticks(f, f.ctx.ticks(kitCardDurationS('Bo4', 'Wind-up')) - 1);
    expect(f.body.pos).toEqual(spot);
    const stood: Vec[] = [];
    while (f.state.clock.tick < barrel.hazard.liveAt) {
      tick(f);
      stood.push({ ...f.body.pos });
    }
    const way = own(f).way!;
    // It is straight: every place of its run lies on the one line from the spot, no nearer the spot than the last.
    let gone = 0;
    for (const p of stood) {
      const along = far(p, spot);
      near(p, at(spot, way, along));
      expect(along).toBeGreaterThanOrEqual(gone - NEAR);
      // No stride is longer than Run.
      expect(along - gone).toBeLessThanOrEqual(run(f) / f.data.stepHz + NEAR);
      gone = along;
    }
    return { barrel, stood, way, ranL: gone, ticks: stood.length, clear: barrel.shape.r + f.body.hurtRadius };
  };

  it('from the ring\'s middle every way is as long: it runs away from where the rider stood when the barrel was set, straight to the ring wall, and stands there clear of its barrel (BUILD-28, 3a)', () => {
    const f = fixture(true);
    const radius = kitCardNumber('Bo4', 'Tell', 'radius_L');
    const spot = middle(f);
    const rider = at(spot, 1 / 2, radius + 1);
    const { way, ranL, ticks: ran, clear } = barrelRun(f, spot, rider);
    expect(way).toBeCloseTo(bearing(rider, spot), 9);
    // What the test asks about: the run's time at Run is longer than the way to the wall, so it comes to the wall.
    const reach = f.fight.ring!.r - f.body.radius;
    expect((run(f) / f.data.stepHz) * ran).toBeGreaterThan(reach);
    expect(ranL).toBeCloseTo(reach, 9);
    expect(ranL).toBeGreaterThan(clear);
    expect(own(f).blasted).toBe(0);
  });

  it('from a spot by the ring wall: across the ring\'s middle and on, not along the wall, whichever side the rider stood on; it is clear of its barrel (BUILD-28, 3a)', () => {
    for (const side of [0, 1 / 2, 1, 3 / 2]) {
      const f = fixture(true);
      const ring = f.fight.ring!;
      const out = 7 / 3;
      const spot = at(middle(f), out, ring.r - f.body.radius);
      // The rider beside it, before it, behind it (toward the middle).
      const rider = at(spot, out + side * Math.PI, 1);
      const { way, ranL, ticks: ran, clear } = barrelRun(f, spot, rider);
      expect(Math.cos(way - bearing(spot, middle(f)))).toBeCloseTo(1, 9);
      // Nothing stops it: a stride of Run on every tick of its run (on the tick of the burst it stands).
      expect(ranL).toBeCloseTo((run(f) / f.data.stepHz) * (ran - 1), 9);
      expect(ranL).toBeGreaterThan(clear);
      expect(own(f).blasted).toBe(0);
    }
  });

  it('a solid prop on the way across the ring: it takes a way that is open longer, straight, over the prop on no tick, and rounds nothing (BUILD-28, 3a; GAME-PLAN-systems.md l.449)', () => {
    const f = fixture(true);
    const ring = f.fight.ring!;
    const propR = n(f, 'prop_medium_radius_L');
    const spot = at(middle(f), 7 / 3, ring.r / 2);
    const rider = at(spot, 7 / 3 + Math.PI / 2, kitCardNumber('Bo4', 'Tell', 'radius_L') + 1);
    // The prop stands on the ring's middle: on the way across, the body's edge a stride from it.
    const prop: Solid = { id: 1, class: 'medium', shape: solidCircle(ring.x, ring.y, propR) };
    const { way, ranL, stood, clear } = barrelRun(f, spot, rider, () => {
      f.state.field.solids = [prop];
    });
    const cut = far(spot, middle(f)) - propR - f.body.radius;
    // Not the way across, which the prop cuts short of its barrel's reach (the condition this test asks about).
    expect(cut).toBeLessThan(clear);
    expect(Math.cos(way - bearing(spot, middle(f)))).toBeLessThan(1 - NEAR);
    expect(ranL).toBeGreaterThan(cut);
    // No shorter than the way away from where the rider stood, which is tried first.
    const away = bearing(rider, spot);
    const awayOpen = Math.min(lineToRing(f, spot, away), lineToProp(spot, away, prop, f.body.radius, propR));
    expect(ranL).toBeGreaterThanOrEqual(Math.min(awayOpen, (run(f) / f.data.stepHz) * stood.length) - NEAR);
    for (const p of stood) expect(solidGap(prop.shape, p.x, p.y, f.body.radius)).toBeGreaterThanOrEqual(-NEAR);
    expect(ranL).toBeGreaterThan(clear);
    expect(own(f).blasted).toBe(0);
  });

  it('a prop that stands where its straight way ends: it stops at the prop and stands there; it rounds nothing (BUILD-28, 3a "straight")', () => {
    const f = fixture(true);
    const propR = n(f, 'prop_medium_radius_L');
    const spot = middle(f);
    const rider = at(spot, 1 / 2, kitCardNumber('Bo4', 'Tell', 'radius_L') + 1);
    const away = bearing(rider, spot);
    // Laid after the way is chosen, on its line, two strides of Run past the spot's edge: the test's own hand.
    const stride = run(f) / f.data.stepHz;
    const prop: Solid = { id: 1, class: 'medium', shape: solidCircle(spot.x + Math.cos(away) * (f.body.radius + propR + 2 * stride), spot.y + Math.sin(away) * (f.body.radius + propR + 2 * stride), propR) };
    before(f, 3);
    stage(f, spot, rider);
    tick(f);
    const barrel = ringsOf(f, 'barrel')[0]!;
    ticks(f, f.ctx.ticks(kitCardDurationS('Bo4', 'Wind-up')));
    expect(own(f).way).toBeCloseTo(away, 9);
    near(f.body.pos, at(spot, away, stride));
    f.state.field.solids = [prop];
    toBurst(f, barrel.hazard);
    near(f.body.pos, at(spot, away, 2 * stride));
    expect(solidGap(prop.shape, f.body.pos.x, f.body.pos.y, f.body.radius)).toBeCloseTo(0, 6);
    // It stood inside its ring at the burst: its own blast.
    expect(own(f).blasted).toBe(1);
  });

  it('on a walled map: the way across the ring that a wall cuts short is not taken; it runs straight, inside the walls on every tick, and is clear of its barrel (BUILD-28, 3a; contract 3, S3)', () => {
    const f = fixture(true);
    const ring = f.fight.ring!;
    const half = ring.r / 3;
    // The test's own walls, by the ring's measures: a way two thirds of the ring's radius wide through its middle.
    const b: Bounds = { x0: null, x1: null, y0: ring.y - half, y1: ring.y + half };
    const spot = { x: ring.x, y: ring.y + half - f.body.radius };
    const rider = { x: spot.x + kitCardNumber('Bo4', 'Tell', 'radius_L') + 1, y: spot.y };
    const { way, ranL, stood, clear } = barrelRun(f, spot, rider, () => {
      f.state.field.bounds = b;
    });
    // The way across the ring's middle runs into the far wall short of its barrel's reach.
    const cut = b.y1! - b.y0! - 2 * f.body.radius;
    expect(cut).toBeLessThan(clear);
    expect(Math.cos(way - bearing(spot, middle(f)))).toBeLessThan(1 - NEAR);
    for (const p of stood) {
      expect(p.y - f.body.radius).toBeGreaterThanOrEqual(b.y0! - NEAR);
      expect(p.y + f.body.radius).toBeLessThanOrEqual(b.y1! + NEAR);
      expect(far(p, middle(f))).toBeLessThanOrEqual(ring.r - f.body.radius + NEAR);
    }
    expect(ranL).toBeGreaterThan(cut);
    expect(ranL).toBeGreaterThan(clear);
    expect(own(f).blasted).toBe(0);
  });

  it('"If it is still inside the ring when it bursts, it takes its own blast" (l.412): the share of its health', () => {
    const f = fixture(true);
    before(f, 3);
    const spot = at(middle(f), 7 / 3, 1);
    stage(f, spot, at(spot, 1 / 2, kitCardNumber('Bo4', 'Tell', 'radius_L') + 1));
    tick(f);
    // A slow on it (the rider's doing): it does not get out in time.
    f.body.slowMult = 1 / 4;
    const barrel = ringsOf(f, 'barrel')[0]!;
    toBurst(f, barrel.hazard);
    expect(far(f.body.pos, spot)).toBeLessThan(barrel.shape.r + f.body.hurtRadius);
    expect(far(f.body.pos, spot)).toBeGreaterThan(0);
    expect(own(f).blasted).toBe(1);
    expect(f.body.hp).toBeCloseTo(HEALTH * (1 - n(f, 'bombardier.self_blast_share')), 9);
  });

  it.each<[string, (share: number) => number]>([
    ['under 0', (share) => -share],
    ['no number (NaN)', () => Number.NaN],
  ])('bombardier.self_blast_share of %s (the lead\'s order of Dec 4, 2026, 2:02 PM MT): a blast of its own adds no health, and its health stays a number', (_name, of) => {
    const f = fixture(true);
    const real = f.ctx.data;
    const share = of(n(f, 'bombardier.self_blast_share'));
    (f.ctx as { data: typeof real }).data = { ...real, number: (asked) => (asked === 'bombardier.self_blast_share' ? share : real.number(asked)) };
    before(f, 3);
    const spot = at(middle(f), 7 / 3, 1);
    stage(f, spot, at(spot, 1 / 2, kitCardNumber('Bo4', 'Tell', 'radius_L') + 1));
    tick(f);
    f.body.slowMult = 1 / 4;
    const barrel = ringsOf(f, 'barrel')[0]!;
    toBurst(f, barrel.hazard);
    expect(own(f).blasted).toBe(1);
    expect(f.body.hp).toBe(HEALTH);
    expect(f.body.hp).toBeLessThanOrEqual(f.body.maxHp);
  });

  it('"Any of its other kegs ... inside the ring go off with it" (l.411): a keg that waits inside bursts on the barrel\'s tick, one outside on its own', () => {
    const seams: BombardierSeams = {};
    const f = fixture(true, seams);
    before(f, 3);
    const spot = at(middle(f), 7 / 3, 1);
    const radius = kitCardNumber('Bo4', 'Tell', 'radius_L');
    const rider = at(spot, 1 / 2, radius + 1);
    const inner: Keg = { ...at(spot, 4, radius - NEAR), r: 1 / 4 };
    const outer: Keg = { ...at(spot, 4, radius + NEAR), r: 1 / 4 };
    seams.rings = (_s, _c, _f, _b, attack, _nth, rings) => (attack === 'barrel' ? { rings: [...rings, inner, outer], delayS: [0, T.delay, T.delay] } : null);
    stage(f, spot, rider);
    tick(f);
    const [barrel, a, b] = ringsOf(f, 'barrel');
    expect(a!.hazard.liveAt).toBe(barrel!.hazard.liveAt + f.ctx.ticks(T.delay));
    expect(b!.hazard.liveAt).toBe(barrel!.hazard.liveAt + f.ctx.ticks(T.delay));
    const span = a!.hazard.endAt - a!.hazard.liveAt;
    toBurst(f, barrel!.hazard);
    expect(barrel!.hazard.phase).toBe('live');
    expect(a!.hazard.phase).toBe('live');
    expect(a!.hazard.liveAt).toBe(f.state.clock.tick);
    expect(a!.hazard.endAt).toBe(f.state.clock.tick + span);
    expect(b!.hazard.phase).toBe('tell');
    toBurst(f, b!.hazard);
    expect(b!.hazard.phase).toBe('live');
    expect(f.state.clock.tick).toBe(barrel!.hazard.liveAt + f.ctx.ticks(T.delay));
  });
});

describe('"Its blasts hurt its own side" (l.362)', () => {
  it('a helper caught in a blast dies, by the ring\'s reach of its hurt circle on the tick it bursts; one the ring does not reach lives; `burst` is told who fell; `catches` may take the helper for the signature\'s own', () => {
    const bursts: Burst[] = [];
    const asked: { helper: number; attack: string; nth: number }[] = [];
    let takes = false;
    const seams: BombardierSeams = {
      burst: (_s, _c, _f, _b, blast) => {
        bursts.push(structuredClone(blast));
        return null;
      },
      catches: (_s, _c, _f, _b, helper, blast) => {
        asked.push({ helper: helper.id, attack: blast.attack, nth: blast.nth });
        return takes;
      },
    };
    for (const taken of [false, true]) {
      takes = taken;
      bursts.length = 0;
      asked.length = 0;
      const f = fixture(false, seams);
      park(f);
      untilPhase(f, 'tell', 'lob');
      const ring = ringsOf(f, 'lob')[0]!;
      const [a, b] = helpersOf(f);
      // The size of a helper here is the test's own (the stub's helpers have none).
      a!.hurtRadius = 1 / 4;
      b!.hurtRadius = 1 / 4;
      a!.pos = at(ring.shape, 1, ring.shape.r + 1 / 4 - NEAR);
      b!.pos = at(ring.shape, 2, ring.shape.r + 1 / 4 + NEAR);
      // Away from the kegs to come.
      rideTo(f, at(middle(f), 1 + Math.PI, 3));
      until(f, () => f.state.clock.tick >= ring.hazard.liveAt - 1, 'the tick before the burst');
      expect(a!.gone).toBe(false);
      tick(f);
      expect(asked).toEqual([{ helper: a!.id, attack: 'lob', nth: 0 }]);
      expect(a!.gone).toBe(!taken);
      expect(b!.gone).toBe(false);
      ticks(f, ring.hazard.endAt - f.state.clock.tick);
      expect(bursts).toEqual([{ attack: 'lob', nth: 0, x: ring.shape.x, y: ring.shape.y, r: ring.shape.r, hit: false, self: false, fell: taken ? [] : [a!.id] }]);
      // It has not caught the Bombardier.
      expect(own(f).blasted).toBe(0);
    }
  });

  it('a blast that catches the Bombardier takes the share of its whole health, by the ring\'s reach of its hurt circle; it never takes its last health', () => {
    const share = (f: F) => n(f, 'bombardier.self_blast_share');
    const radius = kitCardNumber('Bo1', 'Tell', 'radius_L');
    for (const [off, caught] of [[-NEAR, true], [NEAR, false]] as const) {
      const f = fixture();
      // The rider rides past it: the first keg lands by the Bombardier.
      rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), radius + f.body.hurtRadius + off));
      untilPhase(f, 'tell', 'lob');
      const first = ringsOf(f, 'lob')[0]!;
      park(f);
      until(f, () => f.state.clock.tick >= first.hazard.liveAt - 1, 'the tick before the burst');
      expect(f.body.hp).toBe(HEALTH);
      tick(f);
      expect(first.fuse.self).toBe(caught);
      expect(own(f).blasted).toBe(caught ? 1 : 0);
      expect(f.body.hp).toBeCloseTo(caught ? HEALTH * (1 - share(f)) : HEALTH, 9);
    }
    // The share is of its whole health, whatever it has left.
    const g = fixture();
    g.body.hp = HEALTH / 2;
    rideTo(g, at(g.body.pos, bearing(g.body.pos, middle(g)), radius));
    untilPhase(g, 'tell', 'lob');
    park(g);
    toBurst(g, ringsOf(g, 'lob')[0]!.hazard);
    expect(g.body.hp).toBeCloseTo(HEALTH / 2 - HEALTH * share(g), 9);
    // Where the share is all it has left, the blast takes none: its death is the rider's.
    const h = fixture();
    h.body.hp = HEALTH * share(h);
    rideTo(h, at(h.body.pos, bearing(h.body.pos, middle(h)), radius));
    untilPhase(h, 'tell', 'lob');
    park(h);
    toBurst(h, ringsOf(h, 'lob')[0]!.hazard);
    expect(own(h).blasted).toBe(1);
    expect(h.body.hp).toBe(HEALTH * share(h));
    expect(h.body.gone).toBe(false);
  });

  it('a blast that stuns it clears no ring that bursts on the same tick: the Powder Ring\'s rings burst together, the one that caught it and the others (l.394 to l.402 "burst together"; l.160 "its marks not yet live are cleared; marks already striking finish"; SIGNS B\'s finding of Dec 4, 2026, 5:16 AM MT)', () => {
    const bursts: Burst[] = [];
    const seams: BombardierSeams = {
      // The first of the four stands on the Bombardier itself: the others where the card has them.
      rings: (_s, _c, _f, body, attack, _nth, rings) => (attack === 'ring' ? { rings: [{ x: body.pos.x, y: body.pos.y, r: rings[0]!.r }, ...rings.slice(1)] } : null),
      blasted: () => ({ openS: T.open }),
      burst: (_s, _c, _f, _b, blast) => {
        if (blast.attack === 'ring') bursts.push(blast);
        return null;
      },
    };
    const f = fixture(false, seams);
    park(f);
    untilPhase(f, 'tell', 'ring');
    const four = ringsOf(f, 'ring').map((r) => r.hazard);
    expect(four).toHaveLength(ringCount());
    const liveAt = four[0]!.liveAt;
    for (const h of four) expect(h.liveAt).toBe(liveAt);
    until(f, () => f.state.clock.tick >= liveAt, 'the tick the four burst');
    expect(own(f).blasted).toBe(1);
    expect(own(f).inter).toMatchObject({ part: 'stand', next: 'blasted', instead: true });
    expect(f.fight.open).toBe(true);
    for (const h of four) expect(h.phase).toBe('live');
    until(f, () => own(f).blasts.length === 0, 'the strikes\' end');
    expect(bursts.map((b) => b.nth).sort()).toEqual(four.map((_, k) => k));
    expect(bursts.filter((b) => b.self).map((b) => b.nth)).toEqual([0]);
    // One blast caught it: one share.
    expect(own(f).blasted).toBe(1);
  });

  it('blasted: stunned, open, for the seconds the signature gives; rings not yet burst are cleared and the ring that struck finishes; the stun stands in the place of what is left of the attack and of the rest after it', () => {
    const told: string[] = [];
    const seams: BombardierSeams = {
      blasted: (_s, _c, _f, _b, blast) => {
        told.push(`${blast.attack} ${blast.nth}`);
        return { openS: T.open };
      },
    };
    const f = fixture(false, seams);
    rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), kitCardNumber('Bo1', 'Tell', 'radius_L')));
    untilPhase(f, 'tell', 'lob');
    const first = ringsOf(f, 'lob')[0]!.hazard;
    park(f);
    until(f, () => f.state.clock.tick >= first.liveAt - 1, 'the tick before the burst');
    const later = ringsOf(f, 'lob').slice(1).map((r) => r.hazard);
    expect(later.length).toBeGreaterThan(0);
    tick(f);
    expect(told).toEqual(['lob 0']);
    expect(own(f).blasted).toBe(1);
    expect(own(f)).toMatchObject({ phase: 'beat', attack: '' });
    expect(own(f).inter).toMatchObject({ part: 'stand', next: 'blasted', instead: true });
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(T.open));
    // "its marks not yet live are cleared; marks already striking finish" (l.160).
    for (const h of later) expect(h.phase).toBe('spent');
    expect(first.phase).toBe('live');
    const stood = { ...f.body.pos };
    ticks(f, first.endAt - f.state.clock.tick);
    expect(first.phase).toBe('spent');
    expect(own(f).blasts).toEqual([]);
    // No keg more of the Keg Lob broken off is thrown.
    until(f, () => own(f).phase !== 'beat', 'the stun\'s end');
    expect(standing(f).filter((h) => h.attack === kitCard('Bo1').name)).toHaveLength(0);
    expect(f.body.pos).toEqual(stood);
    // The loop's next attack follows the stun, with no rest between.
    expect(f.fight.open).toBe(false);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll', step: 1 });
    expect(told).toEqual(['lob 0']);
  });

  it('staggersInStand (SIGNS A, Chain Blast): asked on every tick it stands open in a stand, and at no other time; an answer with `blast` takes the share and the stand is open to the later of its own end and the answer\'s seconds from that tick, never shorter; an answer without `blast` does nothing there; what followed the stand follows it', () => {
    const share = (f: F) => n(f, 'bombardier.self_blast_share');
    let answer: { openS: number; blast?: boolean } | null = null;
    const asked: { on: number; phase: string; part: string; open: boolean }[] = [];
    const seams: BombardierSeams = {
      blasted: () => ({ openS: T.open }),
    };
    const f = fixture(false, seams);
    seams.staggersInStand = (state, _c, fight, body) => {
      expect(body.id).toBe(f.body.id);
      asked.push({ on: state.clock.tick, phase: bombardierOwn(fight).phase, part: bombardierOwn(fight).inter?.part ?? '', open: fight.open });
      const now = answer;
      answer = null;
      return now;
    };
    rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), kitCardNumber('Bo1', 'Tell', 'radius_L')));
    untilPhase(f, 'tell', 'lob');
    const first = ringsOf(f, 'lob')[0]!.hazard;
    park(f);
    until(f, () => f.state.clock.tick >= first.liveAt - 1, 'the tick before the burst');
    expect(asked).toEqual([]);
    tick(f);
    // The kit's stand, by `blasted`: open for the signature's seconds.
    const began = f.state.clock.tick;
    const end = began + f.ctx.ticks(T.open);
    expect(own(f).inter).toMatchObject({ part: 'stand', next: 'blasted' });
    expect(f.fight.openUntil).toBe(end);
    expect(f.body.hp).toBeCloseTo(HEALTH * (1 - share(f)), 9);
    // No answer: asked, and nothing moves.
    tick(f);
    expect(asked.at(-1)).toEqual({ on: began + 1, phase: 'beat', part: 'stand', open: true });
    expect(f.fight.openUntil).toBe(end);
    expect(own(f).blasted).toBe(1);
    // An answer without `blast`: nothing.
    answer = { openS: T.open * 4 };
    tick(f);
    expect(f.fight.openUntil).toBe(end);
    expect(own(f).until).toBe(end);
    expect(own(f).blasted).toBe(1);
    expect(f.body.hp).toBeCloseTo(HEALTH * (1 - share(f)), 9);
    // With `blast`, shorter than what is left of the stand: the share, and the stand keeps its end.
    answer = { openS: T.open / 4, blast: true };
    tick(f);
    expect(own(f).blasted).toBe(2);
    expect(f.body.hp).toBeCloseTo(HEALTH * (1 - 2 * share(f)), 9);
    expect(f.fight.openUntil).toBe(end);
    expect(own(f).until).toBe(end);
    // With `blast`, longer: the share, and it stands open the answer's seconds from this tick.
    answer = { openS: T.open * 2, blast: true };
    tick(f);
    const longer = f.state.clock.tick + f.ctx.ticks(T.open * 2);
    expect(longer).toBeGreaterThan(end);
    expect(own(f).blasted).toBe(3);
    expect(f.body.hp).toBeCloseTo(HEALTH * (1 - 3 * share(f)), 9);
    expect(f.fight).toMatchObject({ open: true, openUntil: longer });
    expect(own(f)).toMatchObject({ phase: 'beat', until: longer });
    expect(own(f).inter).toMatchObject({ part: 'stand', next: 'blasted' });
    // It stands open to that end, asked on every tick of it; then what followed the stand follows.
    until(f, () => own(f).phase !== 'beat', 'the stand\'s end');
    expect(f.state.clock.tick).toBe(longer);
    expect(f.fight.open).toBe(false);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll', step: 1 });
    // From the tick the stand began (the blast that began it is judged before the question) to its last.
    expect(asked.map((a) => a.on)).toEqual(Array.from({ length: longer - began + 1 }, (_, k) => began + k));
    expect(asked.every((a) => a.phase === 'beat' && a.part === 'stand' && a.open)).toBe(true);
    const count = asked.length;
    ticks(f, 4);
    expect(asked).toHaveLength(count);
  });

  it('with no signature it is stunned, open, for the kit\'s seconds (l.362 "stunned for 1.5 s, open"), in the place of what is left of the attack and of the rest after it', () => {
    // The seconds: the data's where it names them (bombardier.self_blast_stun_s), the test's own where it names none.
    const probe = fixture(false, undefined, 'data');
    const stunS = probe.kit.stunS ?? T.open;
    expect(probe.kit.stunS).toBe(named(probe, 'bombardier.self_blast_stun_s'));
    const f = fixture(false, undefined, { stunS });
    rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), kitCardNumber('Bo1', 'Tell', 'radius_L')));
    untilPhase(f, 'tell', 'lob');
    const first = ringsOf(f, 'lob')[0]!.hazard;
    park(f);
    until(f, () => f.state.clock.tick >= first.liveAt - 1, 'the tick before the burst');
    expect(f.fight.open).toBe(false);
    tick(f);
    expect(own(f).blasted).toBe(1);
    expect(f.body.hp).toBeCloseTo(HEALTH * (1 - n(f, 'bombardier.self_blast_share')), 9);
    expect(own(f)).toMatchObject({ phase: 'beat', attack: '' });
    expect(own(f).inter).toMatchObject({ part: 'stand', next: 'blasted', instead: true });
    expect(f.fight.open).toBe(true);
    const ends = f.state.clock.tick + f.ctx.ticks(stunS);
    expect(f.fight.openUntil).toBe(ends);
    // It stands where the blast caught it, open, to the stun's last tick.
    const stood = { ...f.body.pos };
    until(f, () => {
      if (f.state.clock.tick < ends) {
        expect(f.fight.open).toBe(true);
        expect(own(f).phase).toBe('beat');
      }
      return f.state.clock.tick >= ends;
    }, 'the stun\'s end');
    expect(f.body.pos).toEqual(stood);
    // The loop's next attack follows the stun, with no rest between; it is open no more.
    expect(f.fight.open).toBe(false);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll', step: 1 });
    // A second blast of its own while it stands open takes its share and stuns no more (the role's note on l.362).
    expect(own(f).blasted).toBe(1);
  });

  it('with no seconds of a stun in its kit a blast of its own takes its share and its loop goes on', () => {
    const f = fixture();
    rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), kitCardNumber('Bo1', 'Tell', 'radius_L')));
    untilPhase(f, 'tell', 'lob');
    const first = ringsOf(f, 'lob')[0]!.hazard;
    park(f);
    toBurst(f, first);
    expect(own(f).blasted).toBe(1);
    expect(own(f).phase).not.toBe('beat');
    expect(f.fight.open).toBe(false);
  });
});

describe('the word of the stun of its own blast, for its body\'s painter (the keeper\'s row O1558; role.ts, LoopOwn.pose)', () => {
  // The giants' painter's line (src/world/bodies/big/badger.ts, his head): "A `beat` of his is the singed paw of
  // Hold Still OR the stun of a blast of his own ... The self-blast's four keys are in the part and play under
  // a word of their own (`blasted`, the word the role's stand already carries, bombardier.ts selfBlast), which
  // no item says today." The door stands (the contract builder's line of Dec 11, 2026, 7:30 AM MT:
  // BossFight.pose with LoopOwn.pose, "the word is yours to write"): the role says the word in its bag while
  // that stand stands and takes the key away when it ends; the phase's word, its ticks and the open flag stay
  // as they were, and no rule reads a pose. The word is the stand's own, a word and no number of the game.
  const BLASTED = 'blasted';
  /** The pose the role's bag says now, or null where it says none (the phase is the pose then). */
  const pose = (f: F): string | null => ('pose' in own(f) ? (own(f) as { pose?: string }).pose ?? null : null);
  /** True while the stand of its own blast stands. */
  const stunned = (f: F): boolean => own(f).phase === 'beat' && own(f).inter !== null && own(f).inter!.next === BLASTED;
  /** The rider rides where its first Keg Lob bursts on it: played to the tick the blast catches it. */
  const caught = (f: F): void => {
    rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), kitCardNumber('Bo1', 'Tell', 'radius_L')));
    untilPhase(f, 'tell', 'lob');
    const first = ringsOf(f, 'lob')[0]!.hazard;
    park(f);
    until(f, () => {
      expect(pose(f)).toBeNull();
      return f.state.clock.tick >= first.liveAt - 1;
    }, 'the tick before the burst');
    tick(f);
    expect(own(f).blasted).toBe(1);
  };

  it.each<[string, BombardierSeams | undefined, (f: F) => number]>([
    ['the kit\'s seconds, no signature', undefined, (f) => f.kit.stunS!],
    ['the seconds a signature gives (the seam `blasted`)', { blasted: () => ({ openS: T.open }) }, () => T.open],
  ])('says `blasted` from the tick the stun begins to its last and no word after it: %s', (_name, seams, seconds) => {
    // The seconds of the kit: the data's where it names them, the test's own where it names none.
    const stunS = fixture(false, undefined, 'data').kit.stunS ?? T.open;
    const f = fixture(false, seams, { stunS });
    caught(f);
    const ends = f.state.clock.tick + f.ctx.ticks(seconds(f));
    expect(f.fight.openUntil).toBe(ends);
    let said = 0;
    until(f, () => {
      if (f.state.clock.tick < ends) {
        expect(stunned(f)).toBe(true);
        expect(pose(f)).toBe(BLASTED);
        // Nothing else of the stand is moved by the word: its phase, its part and the open flag.
        expect(own(f)).toMatchObject({ phase: 'beat', attack: '' });
        expect(own(f).inter).toMatchObject({ part: 'stand', next: BLASTED, instead: true });
        expect(f.fight.open).toBe(true);
        // The bag stays plain data (the state is hashed and stored).
        expect(JSON.parse(JSON.stringify(own(f)))).toEqual(own(f));
        said += 1;
      }
      return f.state.clock.tick >= ends;
    }, 'the stun\'s end');
    expect(said).toBe(f.ctx.ticks(seconds(f)));
    // The loop's next attack follows: the word left with the stand, key and all.
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll', step: 1 });
    expect(pose(f)).toBeNull();
    expect('pose' in own(f)).toBe(false);
    lastTickOf(f, 'tell', 'roll');
    expect('pose' in own(f)).toBe(false);
  });

  it('a blast of its own that stuns it not says no word: with no seconds of a stun in its kit its loop goes on wordless', () => {
    const f = fixture();
    caught(f);
    expect(own(f).phase).not.toBe('beat');
    for (let i = 0; i < f.ctx.ticks(T.open); i += 1) {
      expect(pose(f)).toBeNull();
      tick(f);
    }
  });

  it('on every tick of a loop and its opening, a rider who rides at it before every attack: the word is said where the stand of its own blast stands and on no other tick', () => {
    const stunS = fixture(false, undefined, 'data').kit.stunS ?? T.open;
    const f = fixture(false, undefined, { stunS });
    const seen = { said: 0, stands: 0, open: 0 };
    let was = false;
    until(f, () => {
      // The rider rides at it, a Keg Lob's radius off, before every attack (its start, a rest, a wind-up), and
      // to the ring's middle else.
      if (own(f).phase === 'rest' || own(f).phase === 'start' || own(f).phase === 'windup') rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), kitCardNumber('Bo1', 'Tell', 'radius_L')));
      else park(f);
      const now = stunned(f);
      expect(pose(f)).toBe(now ? BLASTED : null);
      if (!now) expect('pose' in own(f)).toBe(false);
      if (now) seen.said += 1;
      if (now && !was) seen.stands += 1;
      if (own(f).phase === 'opening') seen.open += 1;
      was = now;
      return own(f).loop >= 1 && own(f).phase !== 'opening' && own(f).phase !== 'start';
    }, 'the second loop\'s first attack');
    // The ride met what it asks of: a stun of its own blast, and the loop's own opening, which says none.
    expect(seen.stands).toBeGreaterThan(0);
    expect(seen.said).toBe(seen.stands * f.ctx.ticks(stunS));
    expect(seen.open).toBeGreaterThan(0);
  });

  it('a stand that is not the stun of its own blast says no word: the stagger of a land\'s signature (the seam `staggers`), with a blast\'s share and without', () => {
    for (const blast of [false, true]) {
      let asked = 0;
      const f = fixture(false, { staggers: () => ((asked += 1) === 1 ? { openS: T.open, blast } : null) });
      park(f);
      until(f, () => own(f).phase === 'beat', 'the stagger\'s stand');
      expect(own(f).inter).toMatchObject({ part: 'stand' });
      expect(own(f).inter!.next).not.toBe(BLASTED);
      expect(own(f).blasted).toBe(blast ? 1 : 0);
      until(f, () => {
        expect(pose(f)).toBeNull();
        return own(f).phase !== 'beat';
      }, 'the stand\'s end');
      expect('pose' in own(f)).toBe(false);
    }
  });

  it('a Rise again inside the stun ends the word with the stand (l.196)', () => {
    const f = fixture(false, undefined, { stunS: T.open });
    caught(f);
    tick(f);
    expect(pose(f)).toBe(BLASTED);
    f.role.rest(f.state, f.ctx, f.fight, f.body, T.life);
    expect(own(f).phase).toBe('rest');
    expect(pose(f)).toBeNull();
    expect('pose' in own(f)).toBe(false);
    until(f, () => {
      expect(pose(f)).toBeNull();
      park(f);
      return own(f).phase !== 'rest';
    }, 'the rest\'s end');
  });
});

describe('how it moves (l.362)', () => {
  it('stands through its rests where its kit holds none of the lengths of its ride, and inside the ring wall always', () => {
    const f = fixture();
    // By the wall, as the frame lays it, it stands through every rest but the walk in before its Powder Ring
    // (O1807; bombardier-ring-wall.test.ts): on a tick of that walk it comes a stride nearer the ring's
    // middle, and on every other tick of the loop it stands where it stood.
    let stood = { ...f.body.pos };
    let walkedIn = 0;
    until(f, () => {
      // The rider rides at it, nearer each rest.
      if (own(f).phase === 'rest') rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), 1));
      else park(f);
      if (far(f.body.pos, stood) > 0) {
        expect(own(f)).toMatchObject({ phase: 'rest', step: RING_AT - 1 });
        expect(f.state.clock.tick).toBeGreaterThanOrEqual(own(f).until);
        expect(far(f.body.pos, stood)).toBeCloseTo(walk(f) / f.data.stepHz, 9);
        near(f.body.pos, at(stood, bearing(stood, middle(f)), far(f.body.pos, stood)));
        walkedIn += 1;
        stood = { ...f.body.pos };
      }
      expect(f.body.pos).toEqual(stood);
      expect(far(f.body.pos, middle(f))).toBeLessThanOrEqual(f.fight.ring!.r - f.body.radius + NEAR / 1000);
      return own(f).loop >= 1;
    }, 'a loop');
    expect(walkedIn).toBeGreaterThan(0);
    // Where it stands near enough it walks nowhere: a loop more, and it has not moved.
    until(f, () => {
      if (own(f).phase === 'rest') rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), 1));
      else park(f);
      expect(f.body.pos).toEqual(stood);
      return own(f).loop >= 2;
    }, 'a loop more');
  });

  it('"keeps 3 to 4 L away at Walk": farther than the band\'s far end it walks in at the rider in its rests, no nearer than that end; there it stands; it walks in no other phase', () => {
    const { f, from, to } = riding();
    expect(from).toBeLessThan(to);
    const stride = walk(f) / f.data.stepHz;
    // The case: the rider in the ring's middle, the Bombardier by the wall, farther from him than the far end.
    expect(far(f.body.pos, middle(f))).toBeGreaterThan(to);
    let walked = 0;
    // The strides of the walk in before a Powder Ring (O1807; bombardier-ring-wall.test.ts): not the band's.
    let drawnIn = 0;
    const play = (stop: () => boolean, what: string): void => {
      until(f, () => {
        if (stop()) return true;
        park(f);
        const was = { ...f.body.pos };
        const before = far(was, middle(f));
        const drawn = walksInNext(f);
        tick(f);
        const moved = far(f.body.pos, was);
        if (drawn) {
          // The walk in: a whole stride of Walk at the ring's middle, where the rider stands.
          expect(own(f).phase).toBe('rest');
          expect(moved).toBeCloseTo(stride, 9);
          near(f.body.pos, at(was, bearing(was, middle(f)), moved));
          drawnIn += 1;
        } else if (own(f).phase === 'rest') {
          // One stride of Walk at the rider, or what is left to the far end.
          expect(moved).toBeCloseTo(Math.max(0, Math.min(stride, before - to)), 9);
          if (moved > 0) {
            walked += 1;
            near(f.body.pos, at(was, bearing(was, middle(f)), moved));
          }
        } else expect(moved).toBe(0);
        return false;
      }, what);
    };
    play(() => far(f.body.pos, middle(f)) <= to + NEAR / 1000, 'the far end of the band');
    expect(walked).toBeGreaterThan(0);
    expect(far(f.body.pos, middle(f))).toBeCloseTo(to, 9);
    expect(drawnIn).toBe(0);
    // Inside the band it stands, but for the walk in before its Powder Ring where the band's far end lies
    // farther out than the plus may be told from: to the end of this loop it moves by that walk alone.
    const loop = own(f).loop;
    const strides = walked;
    const wantIn = walkInTicks(f);
    const whence = far(f.body.pos, middle(f));
    play(() => own(f).loop > loop, 'the loop\'s end');
    expect(walked).toBe(strides);
    // (`play` looks at every second tick, so it sees a part of the walk's strides; the whole walk is told by
    // where it stands: so many whole strides nearer, and less than a stride nearer than it had to come.)
    expect(drawnIn).toBeGreaterThan(0);
    expect(drawnIn).toBeLessThanOrEqual(wantIn);
    expect(far(f.body.pos, middle(f))).toBeCloseTo(whence - wantIn * stride, 9);
    expect(outOfReach(f)).toBeLessThanOrEqual(0);
    expect(outOfReach(f)).toBeGreaterThan(-stride);
    // A whole loop more, and it has not moved: it stands in the band and near enough for the plus.
    const stood = { ...f.body.pos };
    const drew = drawnIn;
    expect(far(stood, middle(f))).toBeGreaterThanOrEqual(from);
    play(() => own(f).loop > loop + 1, 'a loop more');
    near(f.body.pos, stood);
    expect(drawnIn).toBe(drew);
  });

  it('nearer than the band\'s near end and outside the nearer length it backs off at Walk, straight from the rider, no farther than that end', () => {
    const { f, from, flee } = riding();
    expect(flee).toBeLessThan(from);
    const stride = walk(f) / f.data.stepHz;
    lastTickOf(f, 'recovery', 'lob');
    // The case: the Bombardier by the ring's middle with the ring before it, the rider between the two lengths from it.
    const spot = at(middle(f), 7 / 3, 1 / 2);
    const rider = at(spot, 7 / 3 + Math.PI, (flee + from) / 2);
    stage(f, spot, rider);
    let backed = 0;
    for (;;) {
      const was = { ...f.body.pos };
      const before = far(was, rider);
      rideTo(f, rider);
      tick(f);
      if (own(f).phase !== 'rest') break;
      const moved = far(f.body.pos, was);
      expect(moved).toBeCloseTo(Math.max(0, Math.min(stride, from - before)), 9);
      if (moved > 0) {
        backed += 1;
        near(f.body.pos, at(was, bearing(rider, was), moved));
      }
      expect(far(f.body.pos, rider)).toBeLessThanOrEqual(from + NEAR / 1000);
    }
    expect(backed).toBeGreaterThan(0);
    expect(own(f).blasted).toBe(0);
  });

  it('"when the rider comes within 2 L it waddles away at Run": inside the nearer length it flees him at Run, and past that length backs off at Walk', () => {
    const { f, from, flee } = riding();
    const runStride = run(f) / f.data.stepHz;
    const walkStride = walk(f) / f.data.stepHz;
    expect(runStride).toBeGreaterThan(walkStride);
    lastTickOf(f, 'recovery', 'lob');
    const spot = at(middle(f), 7 / 3, 1 / 2);
    const rider = at(spot, 7 / 3 + Math.PI, flee / 2);
    stage(f, spot, rider);
    let ran = 0;
    for (;;) {
      const was = { ...f.body.pos };
      const before = far(was, rider);
      rideTo(f, rider);
      tick(f);
      if (own(f).phase !== 'rest') break;
      const moved = far(f.body.pos, was);
      if (before < flee) {
        ran += 1;
        expect(moved).toBeCloseTo(runStride, 9);
      } else {
        expect(moved).toBeCloseTo(Math.max(0, Math.min(walkStride, from - before)), 9);
      }
      if (moved > 0) near(f.body.pos, at(was, bearing(rider, was), moved));
      // Inside the ring wall always.
      expect(far(f.body.pos, middle(f))).toBeLessThanOrEqual(f.fight.ring!.r - f.body.radius + NEAR);
    }
    expect(ran).toBeGreaterThan(0);
    // In no phase but a rest does the rider's nearness move it: it stands through the tell that follows.
    const stood = { ...f.body.pos };
    rideTo(f, at(f.body.pos, 7 / 3 + Math.PI, flee / 2));
    tick(f);
    expect(own(f).phase).not.toBe('rest');
    expect(f.body.pos).toEqual(stood);
  });

  it('a rider who keeps at its heels drives it to the ring wall and along it: it flees at Run each tick of a rest and never leaves the ring', () => {
    const { f, flee } = riding();
    const runStride = run(f) / f.data.stepHz;
    lastTickOf(f, 'recovery', 'lob');
    let ran = 0;
    for (;;) {
      // The rider rides at it from the ring's middle side, inside the nearer length.
      const rider = at(f.body.pos, bearing(f.body.pos, middle(f)), flee / 2);
      const was = { ...f.body.pos };
      rideTo(f, rider);
      tick(f);
      if (own(f).phase !== 'rest') break;
      ran += 1;
      expect(far(f.body.pos, was)).toBeLessThanOrEqual(runStride + NEAR / 1000);
      expect(far(f.body.pos, was)).toBeGreaterThan(0);
      expect(far(f.body.pos, middle(f))).toBeLessThanOrEqual(f.fight.ring!.r - f.body.radius + NEAR);
    }
    expect(ran).toBeGreaterThan(0);
  });
});

describe('a Freeze and a Rise again', () => {
  it('a Freeze holds its recovery, its rest and its opening, each longer by the hold, and holds no wind-up, no tell and no strike (LR67)', () => {
    const f = fixture();
    const hold = 9;
    // A wind-up and a tell are not held.
    tick(f);
    expect(own(f).phase).toBe('windup');
    const began = f.state.clock.tick;
    f.body.stunUntil = f.state.clock.tick + 5;
    untilPhase(f, 'tell', 'lob');
    expect(f.state.clock.tick).toBe(began + f.ctx.ticks(lobWindupS()));
    const live = ringsOf(f, 'lob')[0]!.hazard.liveAt;
    f.body.stunUntil = f.state.clock.tick + 5;
    untilPhase(f, 'strike', 'lob');
    expect(f.state.clock.tick).toBe(live);
    untilPhase(f, 'recovery', 'lob');
    // The ticks after this one and before the freeze's end are held.
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    let log = phaseLog(f, () => own(f).phase !== 'recovery');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(kitCardDurationS('Bo1', 'Recovery')) + hold);
    // Its rest is held.
    expect(own(f).phase).toBe('rest');
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    const until_ = own(f).until;
    ticks(f, hold);
    expect(own(f).until).toBe(until_ + hold);
    // Its opening is longer by the hold.
    lastTickOf(f, 'strike', 'ring');
    tick(f);
    expect(own(f).phase).toBe('opening');
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    log = phaseLog(f, () => own(f).phase !== 'opening');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(n(f, 'boss_opening_s')) + hold);
    expect(f.fight.open).toBe(false);
  });

  it('at a Rise again its rings are spent, an opening closes, it rests the seconds given and starts the loop again from the first attack, its helpers called, with plain tells (LR34)', () => {
    const f = fixture();
    const cap = bossHelperCap('Bombardier');
    park(f);
    untilPhase(f, 'tell', 'lob');
    ticks(f, f.ctx.ticks(lobGapS()));
    expect(standing(f).length).toBeGreaterThan(1);
    const seconds = n(f, 'revive_boss_rest_s');
    f.role.rest(f.state, f.ctx, f.fight, f.body, seconds);
    expect(standing(f)).toHaveLength(0);
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '', blasts: [], rose: true });
    helpersOf(f)[0]!.gone = true;
    const log = phaseLog(f, () => own(f).phase !== 'rest');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(seconds));
    // No keg of the Keg Lob that was broken off was thrown in the rest.
    expect(standing(f)).toHaveLength(0);
    expect(own(f)).toMatchObject({ phase: 'windup', attack: 'lob', step: 0 });
    expect(f.calls.helpers).toHaveLength(cap + 1);
    // Plain tells: the first loop's extra is gone.
    untilPhase(f, 'tell', 'lob');
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(n(f, 'bombardier.lob.tell_s')));
    expect(ringsOf(f, 'lob')).toHaveLength(1);

    const g = fixture();
    lastTickOf(g, 'strike', 'ring');
    tick(g);
    expect(g.fight.open).toBe(true);
    g.role.rest(g.state, g.ctx, g.fight, g.body, seconds);
    expect(g.fight.open).toBe(false);
    expect(own(g).phase).toBe('rest');
  });

  it('its bag is plain data: it survives a save as it stands, in every phase of a loop', () => {
    const f = fixture(true);
    let last = '';
    until(f, () => {
      const o = own(f);
      const now = `${o.step}/${o.attack}/${o.phase}/${o.blasts.length}`;
      if (now !== last) expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
      last = now;
      park(f);
      return o.loop >= 1;
    }, 'a loop');
  });
});

describe('the seams of a land\'s signature (BombardierSeams)', () => {
  it('before: asked when an attack of the loop would begin; with a place it walks there, stands open for the seconds, and the attack begins with its full tell; with `skip` the attack is left out', () => {
    const asked: string[] = [];
    let mode: 'stand' | 'skip' = 'stand';
    let answered = 0;
    const seams: BombardierSeams = {};
    const f = fixture(false, seams);
    const place = () => at(middle(f), 2, f.fight.ring!.r / 2);
    seams.before = (_s, _c, _f, _b, attack) => {
      asked.push(attack);
      if (attack !== 'roll' || answered > 0) return null;
      answered += 1;
      return mode === 'stand' ? { at: place(), openS: T.open } : { skip: true };
    };
    until(f, () => {
      park(f);
      return own(f).phase === 'beat';
    }, 'the stand before the Fuse Roll');
    expect(asked).toEqual(['lob', 'roll']);
    expect(own(f).inter).toMatchObject({ part: 'come', next: 'roll', instead: false });
    expect(standing(f)).toHaveLength(0);
    // It comes there at Walk.
    const from = { ...f.body.pos };
    tick(f);
    expect(far(from, f.body.pos)).toBeCloseTo(Math.min(walk(f) / f.data.stepHz, far(from, place())), 9);
    until(f, () => own(f).inter?.part === 'stand', 'the stand');
    expect(f.body.pos).toEqual(place());
    expect(f.fight.open).toBe(true);
    ticks(f, f.ctx.ticks(T.open));
    expect(f.fight.open).toBe(false);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll', step: 1 });
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(n(f, 'bombardier.roll.tell_s') + extra(f)));
    // Asked again after the stand it answered, and that once.
    expect(asked).toEqual(['lob', 'roll', 'roll']);

    mode = 'skip';
    answered = 0;
    asked.length = 0;
    const g = fixture(false, seams);
    const log = phaseLog(g, () => {
      park(g);
      return own(g).loop >= 1;
    });
    // The Fuse Roll is left out: what follows it follows, the rest.
    expect(log.filter((l) => l.phase === 'tell').map((l) => l.attack)).toEqual(['lob', 'ring']);
    expect(log.filter((l) => l.phase === 'rest')).toHaveLength(2);
    // The last is the next loop's first.
    expect(asked).toEqual(['lob', 'roll', 'ring', 'lob']);
  });

  it('before with `plain`: the plain attack takes the attack\'s place (ENEMIES-bosses.md l.144, l.145: the Keg Lob); it begins at once with its whole wind-up, the attack is not asked for again, and what follows the attack follows', () => {
    const asked: string[] = [];
    let plain = false;
    const seams: BombardierSeams = {};
    seams.before = (_s, _c, _f, _b, attack) => {
      asked.push(attack);
      return plain && attack === 'roll' ? { plain: true } : null;
    };
    // The loop as the plain kit has it, for what follows.
    const kit = fixture(false, seams);
    const plainLoop = phaseLog(kit, () => {
      park(kit);
      return own(kit).loop >= 1;
    });
    expect(plainLoop.filter((l) => l.phase === 'tell').map((l) => l.attack)).toEqual(['lob', 'roll', 'ring']);

    plain = true;
    asked.length = 0;
    const f = fixture(false, seams);
    until(f, () => own(f).attack === 'lob', 'the loop\'s own Keg Lob');
    expect(own(f)).toMatchObject({ phase: 'windup', attack: 'lob', step: 0 });
    const windup = own(f).until - own(f).from;
    until(f, () => {
      park(f);
      return asked.includes('roll');
    }, 'the Fuse Roll\'s turn');
    // On that very tick the Keg Lob has begun in the Fuse Roll's place of the loop, with its whole wind-up.
    expect(own(f)).toMatchObject({ phase: 'windup', attack: 'lob', step: 1 });
    expect(own(f).until - own(f).from).toBe(windup);
    expect(windup).toBeGreaterThan(0);
    expect(own(f).inter ?? null).toBeNull();
    const log = phaseLog(f, () => {
      park(f);
      return own(f).loop >= 1;
    });
    // The Keg Lob twice, the second in the Fuse Roll's place; the Powder Ring after it; as many rests as the plain loop.
    expect(log.filter((l) => l.phase === 'tell').map((l) => l.attack)).toEqual(['lob', 'ring']);
    expect(log.filter((l) => l.attack === 'roll')).toHaveLength(0);
    expect(log.filter((l) => l.phase === 'rest').length + 1).toBe(plainLoop.filter((l) => l.phase === 'rest').length);
    // Asked once for the Fuse Roll and never for the Keg Lob that took its place; the last is the next loop's first.
    expect(asked).toEqual(['lob', 'roll', 'ring', 'lob']);
  });

  it('before with `waitS`: it comes to the place, stands there shut for the wait, then open for the seconds, and the attack begins with its full tell; a wait with no opening is never open', () => {
    for (const openS of [T.open, 0]) {
      let answered = 0;
      const seams: BombardierSeams = {};
      const f = fixture(false, seams);
      const place = () => at(middle(f), 2, f.fight.ring!.r / 2);
      seams.before = (_s, _c, _f, _b, attack) => {
        if (attack !== 'roll' || answered > 0) return null;
        answered += 1;
        return { at: place(), openS, waitS: T.tell };
      };
      until(f, () => {
        park(f);
        return own(f).inter?.part === 'stand';
      }, 'the stand before the attack');
      // Its own condition: it has come to the place and nothing of the attack has begun.
      expect(f.body.pos).toEqual(place());
      expect(standing(f)).toHaveLength(0);
      // The wait: every tick of it shut.
      const wait = f.ctx.ticks(T.tell);
      for (let k = 0; k < wait; k += 1) {
        expect(f.fight.open, `tick ${k} of the wait`).toBe(false);
        expect(own(f).phase).toBe('beat');
        tick(f);
      }
      // Then the opening, if it has one, its whole time.
      const open = f.ctx.ticks(openS);
      for (let k = 0; k < open; k += 1) {
        expect(f.fight.open, `tick ${k} of the opening`).toBe(true);
        expect(own(f).phase).toBe('beat');
        tick(f);
      }
      expect(f.fight.open).toBe(false);
      expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll', step: 1 });
      expect(own(f).until - own(f).from).toBe(f.ctx.ticks(n(f, 'bombardier.roll.tell_s') + extra(f)));
      expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
    }
  });

  it('rings and locked: the answer\'s rings stand in the place of the kit\'s and are checked with its other marks; a neutral mark is no hazard; each ring bursts its delay after the tell\'s end; `locked` is told what locked', () => {
    const seams: BombardierSeams = {};
    const f = fixture(false, seams);
    const seen: { attack: string; nth: number; rings: Keg[] }[] = [];
    const told: { attack: string; nth: number; rings: Keg[] }[] = [];
    const pool: Shape = { kind: 'circle', x: middle(f).x, y: middle(f).y + 3, r: 1 / 2 };
    const sign_: Shape = { kind: 'circle', x: middle(f).x + 1, y: middle(f).y, r: 1 / 4 };
    seams.rings = (_s, _c, _f, _b, attack, nth, rings) => {
      seen.push({ attack, nth, rings: structuredClone(rings) });
      if (attack !== 'ring') return null;
      // The first two rings only, each half as wide, the second later than the first.
      return { rings: rings.slice(0, 2).map((r) => ({ ...r, r: r.r / 2 })), also: [{ shape: pool, class: 'Graze' }, { shape: sign_, class: null }], delayS: [0, T.delay] };
    };
    seams.locked = (_s, _c, _f, _b, attack, nth, rings) => {
      told.push({ attack, nth, rings: structuredClone(rings) });
    };
    // Each ring of a Keg Lob is asked with its number; the end ring of a Fuse Roll alone.
    before(f, 2);
    const count = lobCount();
    expect(seen.map((s) => `${s.attack} ${s.nth} ${s.rings.length}`)).toEqual([...Array.from({ length: count }, (_, k) => `lob ${k} 1`), 'roll 0 1']);
    expect(told).toEqual(seen);
    seen.length = 0;
    told.length = 0;
    const asked = f.calls.wayOut.length;
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'ring' });
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ attack: 'ring', nth: 0 });
    expect(seen[0]!.rings).toHaveLength(ringCount());
    const rings = ringsOf(f, 'ring');
    expect(rings).toHaveLength(2);
    rings.forEach(({ shape }, k) => {
      const kit = seen[0]!.rings[k]!;
      expect(shape).toEqual({ kind: 'circle', x: kit.x, y: kit.y, r: kit.r / 2 });
    });
    // The check ran on the answer's rings and its mark of a class, not on the neutral one.
    expect(f.calls.wayOut).toHaveLength(asked + 1);
    expect(f.calls.wayOut[asked]!.marks).toEqual([rings[0]!.shape, rings[1]!.shape, pool]);
    // The mark of a class is a hazard that tells and strikes with the rings; the neutral one is kept for the picture.
    const tell = f.ctx.ticks(n(f, 'bombardier.ring.tell_s') + extra(f));
    const strike = strikeTicks(f, kitCardDurationS('Bo3', 'Strike'));
    expect(own(f).also).toHaveLength(1);
    const also = hazardById(f, own(f).also[0]!.id);
    expect(also).toMatchObject({ class: 'Graze', phase: 'tell', once: false, shape: pool, raw: rawOfClass(f, 'Graze'), attack: kitCard('Bo3').name });
    expect(also.liveAt - f.state.clock.tick).toBe(tell);
    expect(also.endAt - also.liveAt).toBe(strike);
    expect(own(f).neutral).toEqual([sign_]);
    expect(standing(f)).toHaveLength(3);
    // The delays.
    expect(rings[0]!.hazard.liveAt - f.state.clock.tick).toBe(tell);
    expect(rings[1]!.hazard.liveAt - f.state.clock.tick).toBe(tell + f.ctx.ticks(T.delay));
    expect(told).toEqual([{ attack: 'ring', nth: 0, rings: rings.map((r) => ({ x: r.shape.x, y: r.shape.y, r: r.shape.r })) }]);
    // The strike lasts until the last ring has burst; the neutral mark goes when the attack is over.
    untilPhase(f, 'strike', 'ring');
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(T.delay) + strike);
    expect(also.phase).toBe('live');
    until(f, () => own(f).phase !== 'strike', 'the strike\'s end');
    expect(own(f).phase).toBe('opening');
    expect(also.phase).toBe('spent');
    expect(own(f).neutral).toEqual([]);
    expect(standing(f)).toHaveLength(0);
    // A ring whose check fails is not told.
    f.answer = () => (own(f).attack === 'lob' && own(f).lob.thrown >= 1 ? false : undefined);
    seen.length = 0;
    told.length = 0;
    untilPhase(f, 'recovery', 'lob');
    expect(seen.map((s) => `${s.attack} ${s.nth}`)).toEqual(['lob 0', 'lob 1']);
    expect(told.map((s) => `${s.attack} ${s.nth}`)).toEqual(['lob 0']);
  });

  it('lays: asked once on every tick it is moved, after its clocks (what `burst` told on that tick is known); each ground it answers is laid beside the loop with its own check, a tell and then live; with no way out none is laid', () => {
    const seams: BombardierSeams = {};
    const f = fixture(false, seams);
    const asked: number[] = [];
    const told: number[] = [];
    let give = 0;
    const place = () => at(middle(f), 2, 1);
    const pool = (name: string, k: number): Ground => ({ name, class: 'Graze', tellS: T.tell, lifeS: T.life, once: false, marks: [{ kind: 'circle', x: place().x + k, y: place().y, r: 1 / 2 }] });
    seams.burst = () => {
      told.push(f.state.clock.tick);
      return null;
    };
    seams.lays = () => {
      const now = f.state.clock.tick;
      asked.push(now);
      // The first strike told of on this tick is known here: the clocks ran first.
      if (give === 0 && told.includes(now)) {
        give = 1;
        return [pool('a pool', 0), pool('a pool', 1)];
      }
      if (give === 2) {
        give = 3;
        return [pool('no pool', 0)];
      }
      return null;
    };
    const first = f.state.clock.tick;
    until(f, () => {
      park(f);
      return give === 1;
    }, 'the end of a ring that struck');
    const laidOn = asked[asked.length - 1]!;
    // Its own condition: a strike was told of on the tick the ground was given.
    expect(told).toContain(laidOn);
    // Asked once a tick, every tick.
    expect(asked).toEqual(Array.from({ length: laidOn - asked[0]! + 1 }, (_, k) => asked[0]! + k));
    expect(asked[0]! - first).toBeLessThanOrEqual(1);
    // Both grounds laid on that tick, each with its own tell (longer by the first loop's extra) and its life.
    const pools = f.state.hazards.filter((h) => h.attack === 'a pool');
    expect(pools).toHaveLength(2);
    for (const p of pools) {
      expect(p).toMatchObject({ class: 'Graze', once: false, raw: rawOfClass(f, 'Graze') });
      expect(p.liveAt - laidOn).toBe(f.ctx.ticks(T.tell + extra(f)));
      expect(p.endAt - p.liveAt).toBe(f.ctx.ticks(T.life));
    }
    expect(own(f).ground.map((g) => g.id)).toEqual(expect.arrayContaining(pools.map((p) => p.id)));
    // Each was checked as its own mark.
    for (const p of pools) expect(f.calls.wayOut.some((c) => c.marks.length === 1 && c.marks[0]!.kind === 'circle' && c.marks[0]!.x === (p.shape as { x: number }).x)).toBe(true);
    until(f, () => {
      park(f);
      return f.state.clock.tick >= pools[0]!.liveAt;
    }, 'the strike of the pools');
    expect(pools.map((p) => p.phase)).toEqual(['live', 'live']);
    // No way out: none is laid.
    f.answer = (marks) => (marks.some((m) => m.kind === 'circle' && m.x === place().x && m.r === 1 / 2) ? false : undefined);
    give = 2;
    tick(f);
    expect(give).toBe(3);
    expect(f.state.hazards.filter((h) => h.attack === 'no pool')).toEqual([]);
    expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
  });

  it('ground that was `told`: laid live on the tick it is answered, with no tell of its own and no second check, only where it is the place told: the same shape at the same place, a mark that locked with the attack, was counted in the way-out check of that lock (`lands`) and stood there for the whole tell the card gives it (BUILD-24: no strike with nothing drawn before it); elsewhere, of another size, untold, shown but not counted, or before the tell is over, none is laid', () => {
    for (const mode of ['told', 'elsewhere', 'wider', 'untold', 'uncounted', 'early'] as const) {
      const seams: BombardierSeams = {};
      const f = fixture(false, seams);
      const place = () => at(middle(f), 2, 1);
      const disk = (): AnyShape => ({ kind: 'circle', x: place().x, y: place().y, r: 1 / 2 });
      const mark = (): AnyShape => {
        if (mode === 'elsewhere') return { kind: 'circle', x: place().x + 1, y: place().y, r: 1 / 2 };
        if (mode === 'wider') return { kind: 'circle', x: place().x, y: place().y, r: 1 };
        return disk();
      };
      const cloud = (): Ground => ({ name: 'a cloud', class: 'Graze', tellS: 0, lifeS: T.life, once: false, told: true, marks: [mark()] });
      let lockedOn = -1;
      let laidOn = -1;
      // The signature tells the place with the attack: a neutral mark that locks with its rings.
      seams.rings = (_s, _c, _f, _b, attack, nth, kit) => {
        if (attack !== 'lob' || nth !== 0 || lockedOn >= 0) return null;
        lockedOn = f.state.clock.tick;
        return mode === 'untold' ? null : { rings: kit, also: [{ shape: disk(), class: null, ...(mode === 'uncounted' ? {} : { lands: true }) }] };
      };
      seams.burst = () => {
        if (laidOn >= 0 || mode === 'early') return null;
        laidOn = f.state.clock.tick;
        return cloud();
      };
      // Before the tell is over: handed on the tick after the lock.
      seams.lays = () => {
        if (mode !== 'early' || laidOn >= 0 || lockedOn < 0 || f.state.clock.tick <= lockedOn) return null;
        laidOn = f.state.clock.tick;
        return [cloud()];
      };
      const ofCloud = (marks: AnyShape[]) => marks.length === 1 && JSON.stringify(marks[0]) === JSON.stringify(mark());
      // A check of the cloud alone would find no way out.
      f.answer = (marks) => (ofCloud(marks) ? false : undefined);
      const shown = () => own(f).neutral.some((m) => JSON.stringify(m) === JSON.stringify(disk()));
      let stood = 0;
      until(f, () => {
        park(f);
        if (laidOn >= 0) return true;
        // The mark told stands on every tick from its lock on.
        if (lockedOn >= 0 && shown()) stood += 1;
        return false;
      }, 'the end of a ring that struck');
      // Its own conditions: a first loop, whose tells are longer by the extra; the lock was asked.
      expect(own(f).loop).toBe(0);
      expect(lockedOn).toBeGreaterThanOrEqual(0);
      const tell = f.ctx.ticks(n(f, 'bombardier.lob.tell_s') + extra(f));
      expect(tell).toBeGreaterThan(1);
      const clouds = f.state.hazards.filter((h) => h.attack === 'a cloud');
      expect(f.calls.wayOut.filter((c) => ofCloud(c.marks)), `${mode}: no second check`).toEqual([]);
      // The place told to come was counted with the attack's own marks in the lock's one check, where `lands` says so.
      const counted = f.calls.wayOut.filter((c) => c.marks.length > 1 && c.marks.some((m) => JSON.stringify(m) === JSON.stringify(disk())));
      expect(counted.length > 0, `${mode}: counted at the lock`).toBe(mode !== 'untold' && mode !== 'uncounted');
      if (mode !== 'told') {
        expect(clouds, `${mode}: none is laid`).toEqual([]);
        if (mode === 'early') expect(laidOn - lockedOn).toBeLessThan(tell);
        continue;
      }
      // The place told: the mark stood there on every tick from the lock to the tick the ground is laid,
      // no less than the whole tell the card gives the attack.
      expect(stood).toBe(laidOn - lockedOn);
      expect(laidOn - lockedOn).toBeGreaterThanOrEqual(tell);
      // The ground laid is the place told: the same shape at the same place, live on that tick.
      expect(clouds).toHaveLength(1);
      const laid = clouds[0]!;
      expect(laid.shape).toEqual(disk());
      expect(laid.phase).toBe('live');
      expect(laid.liveAt).toBe(laidOn);
      expect(laid.endAt - laid.liveAt).toBe(f.ctx.ticks(T.life));
      expect(own(f).ground.map((g) => g.id)).toContain(laid.id);
      expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
      ticks(f, laid.endAt - laidOn);
      expect(laid.phase).toBe('spent');
    }
  });

  it('ground that is not `told` and has no tell of its own: in a first loop it waits the extra of a first loop and is checked', () => {
    const seams: BombardierSeams = {};
    const f = fixture(false, seams);
    const place = () => at(middle(f), 2, 1);
    let laidOn = -1;
    seams.burst = () => {
      if (laidOn >= 0) return null;
      laidOn = f.state.clock.tick;
      const ground: Ground = { name: 'a cloud', class: 'Graze', tellS: 0, lifeS: T.life, once: false, marks: [{ kind: 'circle', x: place().x, y: place().y, r: 1 / 2 }] };
      return ground;
    };
    until(f, () => {
      park(f);
      return laidOn >= 0;
    }, 'the end of a ring that struck');
    expect(own(f).loop).toBe(0);
    expect(f.ctx.ticks(extra(f))).toBeGreaterThan(0);
    const clouds = f.state.hazards.filter((h) => h.attack === 'a cloud');
    expect(clouds).toHaveLength(1);
    expect(clouds[0]!.phase).toBe('tell');
    expect(clouds[0]!.liveAt - laidOn).toBe(f.ctx.ticks(extra(f)));
    expect(f.calls.wayOut.filter((c) => c.marks.length === 1 && c.marks[0]!.kind === 'circle' && c.marks[0]!.x === place().x && c.marks[0]!.y === place().y)).toHaveLength(1);
  });

  it('burst: told when each ring\'s strike is over, with whether it hit; ground it answers is laid beside the loop, a tell and then live', () => {
    const seams: BombardierSeams = {};
    const f = fixture(false, seams);
    const bursts: Burst[] = [];
    seams.burst = (_s, _c, _f, _b, blast) => {
      bursts.push(structuredClone(blast));
      if (blast.attack !== 'lob' || blast.nth !== 0) return null;
      const ground: Ground = { name: 'a pool', class: 'Graze', tellS: T.tell, lifeS: T.life, once: false, marks: [{ kind: 'circle', x: blast.x, y: blast.y, r: 1 / 2 }] };
      return ground;
    };
    park(f);
    untilPhase(f, 'strike', 'lob');
    expect(bursts).toEqual([]);
    const rings = ringsOf(f, 'lob');
    // The second keg lands on the knight: the rider's hand spends it.
    toBurst(f, rings[1]!.hazard);
    rings[1]!.hazard.phase = 'spent';
    untilPhase(f, 'recovery', 'lob');
    expect(bursts.map((b) => `${b.attack} ${b.nth}`)).toEqual(rings.map((_, k) => `lob ${k}`));
    expect(bursts.map((b) => b.hit)).toEqual(rings.map((_, k) => k === 1));
    bursts.forEach((b, k) => expect(b).toMatchObject({ x: rings[k]!.shape.x, y: rings[k]!.shape.y, r: rings[k]!.shape.r, self: false, fell: [] }));
    // The ground: one mark, its own tell (longer by the first loop's extra) and its life.
    const pools = f.state.hazards.filter((h) => h.attack === 'a pool');
    expect(pools).toHaveLength(1);
    const pool = pools[0]!;
    expect(pool).toMatchObject({ class: 'Graze', once: false, raw: rawOfClass(f, 'Graze') });
    expect(pool.liveAt - rings[0]!.hazard.endAt).toBe(f.ctx.ticks(T.tell + extra(f)));
    expect(pool.endAt - pool.liveAt).toBe(f.ctx.ticks(T.life));
    until(f, () => {
      park(f);
      return f.state.clock.tick >= pool.liveAt;
    }, 'the pool\'s strike');
    expect(pool.phase).toBe('live');
    ticks(f, pool.endAt - pool.liveAt);
    expect(pool.phase).toBe('spent');
  });

  it('staggers: rings not yet burst are cleared and a ring that strikes finishes; it stands open for the seconds and what follows the attack follows; with `blast` it takes the share of a blast of its own; it is not asked in an opening or a stand', () => {
    let armed = false;
    let asked = 0;
    const seams: BombardierSeams = {};
    const f = fixture(false, seams);
    seams.staggers = () => {
      asked += 1;
      if (!armed) return null;
      armed = false;
      return { openS: T.open, blast: true };
    };
    park(f);
    // In the Keg Lob, when its first ring strikes and its later rings still tell.
    untilPhase(f, 'strike', 'lob');
    const first = ringsOf(f, 'lob')[0]!.hazard;
    expect(first.phase).toBe('live');
    const unlit = ringsOf(f, 'lob').slice(1).map((r) => r.hazard);
    expect(unlit.length).toBeGreaterThan(0);
    armed = true;
    tick(f);
    // "its marks not yet live are cleared; marks already striking finish" (l.160).
    for (const h of unlit) expect(h.phase).toBe('spent');
    expect(first.phase).toBe('live');
    expect(own(f)).toMatchObject({ phase: 'beat', attack: '' });
    expect(own(f).inter).toMatchObject({ part: 'stand', next: 'lob', instead: true });
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(T.open));
    // The share of a blast of its own.
    expect(own(f).blasted).toBe(1);
    expect(f.body.hp).toBeCloseTo(HEALTH * (1 - n(f, 'bombardier.self_blast_share')), 9);
    // The ring that strikes finishes on its own clock; no later keg is thrown.
    ticks(f, first.endAt - f.state.clock.tick);
    expect(first.phase).toBe('spent');
    expect(own(f).blasts).toEqual([]);
    expect(standing(f)).toHaveLength(0);
    // It is not asked while it stands.
    const inStand = asked;
    until(f, () => own(f).phase !== 'beat', 'the stand\'s end');
    expect(asked).toBe(inStand);
    expect(f.fight.open).toBe(false);
    // What follows the attack follows the stand: the rest.
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '', step: 0 });
    expect(f.state.hazards.filter((h) => h.attack === kitCard('Bo1').name)).toHaveLength(1 + unlit.length);
    // A keg that waits to roll is cleared with its end ring.
    untilPhase(f, 'tell', 'roll');
    const lane = hazardById(f, own(f).roll.id);
    const end = ringsOf(f, 'roll')[0]!.hazard;
    armed = true;
    tick(f);
    expect(lane.phase).toBe('spent');
    expect(end.phase).toBe('spent');
    expect(own(f).roll.id).toBe(-1);
    expect(own(f).inter).toMatchObject({ part: 'stand', next: 'roll', instead: true });
    // Not asked in the opening.
    lastTickOf(f, 'strike', 'ring');
    tick(f);
    expect(own(f).phase).toBe('opening');
    const inOpening = asked;
    ticks(f, 3);
    expect(asked).toBe(inOpening);
  });

  it('recovers: asked when an attack\'s recovery would begin; it stands open for the seconds in the recovery\'s place, and what follows the attack follows', () => {
    const asked: string[] = [];
    const seams: BombardierSeams = {};
    const f = fixture(false, seams);
    seams.recovers = (_s, _c, _f, _b, attack) => {
      asked.push(attack);
      return attack === 'lob' && asked.length === 1 ? { openS: T.open } : null;
    };
    park(f);
    untilPhase(f, 'strike', 'lob');
    until(f, () => own(f).phase !== 'strike', 'the strike\'s end');
    expect(asked).toEqual(['lob']);
    expect(own(f)).toMatchObject({ phase: 'beat', attack: '' });
    expect(own(f).inter).toMatchObject({ part: 'stand', next: 'lob', instead: true });
    expect(f.fight.open).toBe(true);
    ticks(f, f.ctx.ticks(T.open) - 1);
    expect(f.fight.open).toBe(true);
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '', step: 0 });
    // The next attack's recovery is asked for by its own word, and is the card's.
    untilPhase(f, 'recovery', 'roll');
    expect(asked).toEqual(['lob', 'roll']);
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardDurationS('Bo2', 'Recovery')));
    // The Powder Ring's, whose recovery is none, is asked too.
    until(f, () => own(f).phase === 'opening', 'the opening');
    expect(asked).toEqual(['lob', 'roll', 'ring']);
  });

  it('keeps (DOOR B4): asked on every tick of a rest; the band it answers stands in the place of the kit\'s: beyond its far end the Bombardier walks in at the rider at Walk to that end, nearer than its near end it backs off at Walk to that end; with no answer the kit\'s band stands (here none: it stands still)', () => {
    for (const mode of ['far', 'near', 'none'] as const) {
      const seams: BombardierSeams = {};
      const f = fixture(false, seams);
      // One keep (a band of no width), the test's own length.
      const band = { fromL: RIDE.keepFromL, toL: RIDE.keepFromL };
      let asks = 0;
      seams.keeps = (_s, _c, fight, body) => {
        expect(body.id).toBe(f.body.id);
        expect(bombardierOwn(fight).phase).toBe('rest');
        asks += 1;
        return mode === 'none' ? null : { ...band };
      };
      const stride = walk(f) / f.data.stepHz;
      lastTickOf(f, 'recovery', 'lob');
      expect(asks).toBe(0);
      const spot = at(middle(f), 7 / 3, 1 / 2);
      const off = (stride * 7) / 2;
      const rider = at(spot, 7 / 3 + Math.PI, mode === 'near' ? band.fromL - off : band.toL + off);
      stage(f, spot, rider);
      let moved = 0;
      let rests = 0;
      for (;;) {
        const was = { ...f.body.pos };
        const before = far(was, rider);
        rideTo(f, rider);
        tick(f);
        if (own(f).phase !== 'rest') break;
        rests += 1;
        const step = far(f.body.pos, was);
        const want = mode === 'far' ? Math.min(stride, before - band.toL) : mode === 'near' ? Math.min(stride, band.fromL - before) : 0;
        expect(step).toBeCloseTo(Math.max(0, want), 9);
        if (step > 0) {
          moved += 1;
          near(f.body.pos, at(was, mode === 'far' ? bearing(was, rider) : bearing(rider, was), step));
        }
      }
      expect(rests).toBeGreaterThan(4);
      expect(asks).toBe(rests);
      if (mode === 'none') {
        expect(moved).toBe(0);
        near(f.body.pos, spot);
      } else {
        expect(moved).toBe(4);
        expect(far(f.body.pos, rider)).toBeCloseTo(band.fromL, 9);
      }
    }
  });

  it('from (DOOR B2): asked when a Fuse Roll would begin; the lane starts at the place it answers and is aimed from there at the rider, its end ring at the lane\'s end, and the keg rolls that lane; the Bombardier stands and faces the rider; with no answer the lane starts at its own front edge', () => {
    for (const mode of ['place', 'none'] as const) {
      const seams: BombardierSeams = {};
      const f = fixture(false, seams);
      const wide = kitCardNumber('Bo2', 'Tell', 'wide_L');
      const long = kitCardNumber('Bo2', 'Tell', 'long_L');
      const asked: string[] = [];
      const body = at(middle(f), 2 / 3, f.fight.ring!.r / 2);
      const rider = at(middle(f), 2 / 3 + Math.PI - 1 / 4, 1);
      // Another thrower's place: beside the Bombardier, off its own line to the rider.
      const place = at(body, bearing(body, rider) + Math.PI / 2, 2);
      seams.from = (_s, _c, _f, b, attack) => {
        expect(b.id).toBe(f.body.id);
        asked.push(attack);
        return mode === 'place' ? { ...place } : null;
      };
      before(f, 1);
      expect(asked).toEqual([]);
      stage(f, body, rider);
      tick(f);
      expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll', step: 1 });
      expect(asked).toEqual(['roll']);
      const start = mode === 'place' ? place : at(body, bearing(body, rider), f.body.hurtRadius);
      const aim = bearing(start, rider);
      const end = at(start, aim, long);
      expect(far(end, middle(f))).toBeLessThan(f.fight.ring!.r);
      const lane = hazardById(f, own(f).roll.id);
      expect(sameLaneBox(lane.shape, { kind: 'capsule', x0: start.x, y0: start.y, x1: end.x, y1: end.y, r: wide / 2 })).toBe(true);
      near({ x: own(f).roll.x0, y: own(f).roll.y0 }, start);
      near({ x: own(f).roll.x1, y: own(f).roll.y1 }, end);
      const rings = ringsOf(f, 'roll');
      expect(rings).toHaveLength(1);
      near(rings[0]!.shape, end);
      // It stands where it stood, facing the rider.
      near(f.body.pos, body);
      expect(own(f).aim).toBeCloseTo(bearing(body, rider), 9);
      // The keg rolls the lane it was given: at its last tick the leading band is at the lane's end.
      ticks(f, lane.endAt - f.state.clock.tick - 1);
      expect(lane.phase).toBe('live');
      expect(inside(lane.shape, at(end, aim, -NEAR))).toBe(true);
      expect(inside(lane.shape, at(end, aim, NEAR))).toBe(false);
    }
  });

  it('ended (DOOR A7): the signature is told of a Rise again and of the fight\'s end, each once and apart, with the role\'s own body, after the role has cleared what is its own; nothing is told while the fight goes on', () => {
    const seams: BombardierSeams = {};
    const f = fixture(false, seams);
    const heard: { why: string; on: number; body: number; phase: string; live: number }[] = [];
    seams.ended = (state, _c, fight, body, why) => {
      heard.push({ why, on: state.clock.tick, body: body.id, phase: own(f).phase, live: state.hazards.filter((h) => h.ownerId === fight.enemyId && h.phase !== 'spent').length });
    };
    untilPhase(f, 'tell', 'lob');
    ticks(f, 2);
    expect(heard).toEqual([]);
    expect(f.state.hazards.filter((h) => h.ownerId === f.body.id && h.phase !== 'spent').length).toBeGreaterThan(0);
    // A Rise again: told once, on that tick, the role's marks spent and its rest begun.
    f.role.rest(f.state, f.ctx, f.fight, f.body, T.life);
    expect(heard).toEqual([{ why: 'rose', on: f.state.clock.tick, body: f.body.id, phase: 'rest', live: 0 }]);
    ticks(f, 2);
    expect(heard).toHaveLength(1);
    // The fight's end: told once, apart.
    f.role.died!(f.state, f.ctx, f.fight, f.body);
    expect(heard.map((h) => h.why)).toEqual(['rose', 'died']);
    expect(heard[1]).toMatchObject({ on: f.state.clock.tick, body: f.body.id });
    // With no such seam a death is nothing to the role.
    const plain = fixture(false, {});
    untilPhase(plain, 'tell', 'lob');
    const before = JSON.stringify(plain.fight.own);
    plain.role.died?.(plain.state, plain.ctx, plain.fight, plain.body);
    expect(JSON.stringify(plain.fight.own)).toBe(before);
  });

  it('a beat that calls helpers gets none past its cap: the Bombardier\'s cap is the data\'s', () => {
    const seams: BombardierSeams = {};
    const f = fixture(false, seams);
    let played = false;
    seams.beat = (_s, _c, _f, body, joint) => {
      if (played || joint.next !== 'rest') return null;
      played = true;
      return {
        name: 'a call', marks: [], clearOf: null, tellS: T.tell, strikeS: T.life, recoveryS: T.life, openS: 0, instead: true, by: body.id, face: null,
        helpers: { behaviour: 'Swarmer', count: 2 },
      };
    };
    const cap = bossHelperCap('Bombardier');
    tick(f);
    expect(helpersOf(f)).toHaveLength(cap);
    // Two have died: the beat's call fills the cap and no more.
    helpersOf(f)[0]!.gone = true;
    until(f, () => {
      park(f);
      return played && own(f).phase !== 'beat';
    }, 'the beat\'s end');
    expect(played).toBe(true);
    expect(f.calls.helpers).toHaveLength(cap + 1);
    expect(helpersOf(f)).toHaveLength(cap);
  });
});

// ---------------------------------------------------------------------------------------------------
// The Bombardier's moments (the contract's `bossBeat`; the lead's order of Dec 4, 2026, 8:58 PM MT: a sender
// for every line of the data's sound triggers that stands at a tick of this role). Each moment is named by
// the plan's own words of its cue (game-plan/sound/cues.tsv); no cue's id is typed here.
describe('the Bombardier\'s moments (game-plan/sound/cues.tsv; l.370, l.375)', () => {
  /** The plan's words of the moments: a thing that falls (the family's whistle, a body's own), and the kegs' way back. */
  const FALLS = /between the throw or drop and the landing/;
  const RESUPPLY = /the kegs come back onto the frame/;
  /** The lands whose levels hold a fight of the plain Bombardier. */
  const lands = levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === 'Bombardier' && x.strongerForm === false))).map((l) => l.number);
  /** The kit alone, no signature, in a land: the body is the land's own. */
  const inLand = (land: number, strong = false): F => {
    const f = roleFixture((frame) => bombardier(frame, []), 'Bombardier', strong, land);
    Object.assign(f.kit, STILL);
    return f;
  };
  /** The loop is played, the rider in the middle, until a thing holds: every tick's moments, with the phase it was said in and the tick. */
  function play(f: F, stop: () => boolean): { tick: number; phase: string; moment: string }[] {
    const out: { tick: number; phase: string; moment: string }[] = [];
    // Long enough for many loops: a limit of the test, no number of the game.
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit; i++) {
      if (stop()) return out;
      park(f);
      for (const moment of tickSaid(f)) out.push({ tick: f.state.clock.tick, phase: own(f).phase, moment });
    }
    throw new Error('never reached: the end of the play');
  }

  it('the data keys a falling thing\'s cue to the Bombardier of two lands at least, and the first land\'s is the family\'s whistle', () => {
    const with_ = lands.filter((land) => momentsNamed(inLand(land).body.body, FALLS).length > 0);
    expect(with_.length).toBeGreaterThan(1);
    expect(with_[0]).toBe(lands[0]);
    expect(momentNamed(fixture().body.body, /falls toward its mark/)).toBe(momentNamed(fixture().body.body, FALLS));
  });

  it.each(lands)('land %i, "the whistle of each falling keg" (l.375): each keg of a Keg Lob says the body\'s cue of a falling thing once, on the tick the cue has its own length left before the keg lands (it ends as the keg lands), and no other attack of the loop says it', (land) => {
    const f = inLand(land);
    const words = momentsNamed(f.body.body, FALLS);
    const length = words.length > 0 ? cueTicksNamed(f, f.body.body, FALLS) : 0;
    // Every ring of the Keg Lob, by its hazard: the tick it was thrown and the tick it lands.
    const kegs = new Map<number, { thrown: number; lands: number }>();
    const said: number[] = [];
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit && own(f).loop < 1; i++) {
      park(f);
      const heard = tickSaid(f);
      for (const b of own(f).blasts) if (b.attack === 'lob' && !kegs.has(b.id)) kegs.set(b.id, { thrown: f.state.clock.tick, lands: b.liveAt });
      for (const w of words) for (let k = 0; k < timesSaid(heard, w); k++) said.push(f.state.clock.tick);
    }
    expect(own(f).loop, 'the first loop was played').toBe(1);
    expect(kegs.size).toBe(lobCount());
    const want = [...kegs.values()].map((k) => Math.max(k.thrown, k.lands - length)).sort((a, b) => a - b);
    expect(said).toEqual(words.length > 0 ? want : []);
    // The fall is longer than the cue in the plan's numbers: it begins after the throw, in the keg's flight.
    if (words.length > 0) for (const k of kegs.values()) expect(k.lands - length).toBeGreaterThan(k.thrown);
  });

  it('a keg whose ring a Rise again took says nothing more (LR34)', () => {
    const f = fixture();
    const word = momentNamed(f.body.body, FALLS);
    park(f);
    untilPhase(f, 'tell', 'lob');
    expect(ringsOf(f, 'lob')).toHaveLength(1);
    const lands_ = ringsOf(f, 'lob')[0]!.hazard.liveAt;
    expect(lands_ - cueTicksNamed(f, f.body.body, FALLS)).toBeGreaterThan(f.state.clock.tick);
    const from = f.ctx.events.length;
    f.role.rest(f.state, f.ctx, f.fight, f.body, T.open);
    until(f, () => f.state.clock.tick >= lands_, 'the tick the keg would have landed');
    expect(timesSaid(momentsSince(f, from), word)).toBe(0);
  });

  it('the re-supply (LR106, l.370): the kegs a Keg Lob threw come back in the rest that follows, and the frame\'s whole after a Powder Ring in the opening, one at a time, each with its clink, spread evenly over the rest or the opening; a Fuse Roll leaves the frame full; none in a wind-up, a tell, a strike or a recovery', () => {
    const f = fixture();
    const word = momentNamed(f.body.body, RESUPPLY);
    // The phases of the loop as they begin: where a rest or an opening starts and ends, and what went before.
    const phases: { phase: string; attack: string; from: number; until: number }[] = [];
    let last = '';
    const said = play(f, () => {
      const o = own(f);
      const key = `${o.phase}/${o.attack}/${o.step}`;
      if (key !== last) {
        phases.push({ phase: o.phase, attack: o.attack, from: o.from, until: o.until });
        last = key;
      }
      return o.loop >= 1;
    }).filter((m) => m.moment === word);
    const count = lobCount();
    // Evenly: the k-th of n at the k-th of n + 1 equal parts of the phase.
    const spread = (p: { from: number; until: number }, kegs: number) => Array.from({ length: kegs }, (_, k) => p.from + Math.floor(((k + 1) * (p.until - p.from)) / (kegs + 1)));
    const rests = phases.filter((p) => p.phase === 'rest');
    const opening = phases.filter((p) => p.phase === 'opening');
    expect(rests).toHaveLength(2);
    expect(opening).toHaveLength(1);
    // The rest after the Keg Lob: its kegs. The rest after the Fuse Roll: none. The opening after the Powder Ring: the frame's whole.
    expect(said.map((m) => m.tick)).toEqual([...spread(rests[0]!, count), ...spread(opening[0]!, count)]);
    for (const m of said) expect(['rest', 'opening']).toContain(m.phase);
    // Each on a tick of its own, the frame full again before the next tell.
    expect(new Set(said.map((m) => m.tick)).size).toBe(said.length);
    expect(own(f).kegs).toEqual({ out: 0, of: 0 });
    expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
  });

  it('a Keg Lob broken off after its first keg (l.158) brings one keg back, at the middle of its rest', () => {
    const f = fixture();
    const word = momentNamed(f.body.body, RESUPPLY);
    // No way out of two rings together: the second keg cancels itself and those after it.
    f.answer = (marks) => (marks.length > 1 ? false : undefined);
    const before_ = play(f, () => own(f).phase === 'rest').filter((m) => m.moment === word);
    expect(own(f).lob.thrown).toBe(1);
    const rest = { from: own(f).from, until: own(f).until };
    const said = play(f, () => own(f).phase !== 'rest').filter((m) => m.moment === word);
    // The first tick of the rest was played with the last of the recovery: nothing was said on it.
    expect([...before_, ...said].map((m) => m.tick)).toEqual([rest.from + Math.floor((rest.until - rest.from) / [f, f].length)]);
  });

  it('a Freeze holds the kegs\' way back with the rest (LR67): none rises on a held tick, and each rises once', () => {
    const f = fixture();
    const word = momentNamed(f.body.body, RESUPPLY);
    const hold = 9;
    park(f);
    untilPhase(f, 'rest');
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    const from = f.ctx.events.length;
    ticks(f, hold);
    expect(timesSaid(momentsSince(f, from), word)).toBe(0);
    const said = play(f, () => own(f).phase !== 'rest').filter((m) => m.moment === word);
    expect(said).toHaveLength(lobCount());
  });

  it('the stronger form carries no small kegs in view (l.370): nothing comes back, and nothing is said', () => {
    const f = fixture(true);
    const word = momentNamed(f.body.body, RESUPPLY);
    const said = play(f, () => own(f).loop >= 1).filter((m) => m.moment === word);
    expect(said).toEqual([]);
    expect(own(f).kegs).toEqual({ out: 0, of: 0 });
  });
});
