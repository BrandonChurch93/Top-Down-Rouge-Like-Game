// Wall-Shatter Ricochet, the signature of the Frostbow Draugr (game-plan/boss-cards/LA5-frostpeak-pass.md
// l.53 to l.59): one describe a line of its card, Sees, Happens, Can do, Never and the stronger form. Every
// expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Draugr's loop
// run through the role's maker itself (`marksman(frame, [wallShatterRicochet()])`: alone, not the list of
// roles.ts), to prove his arrows leave the shards and a shard that reaches him staggers him.
import { describe, expect, it, vi } from 'vitest';
import { addHazard } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, Shape, Vec } from '../../../src/sim/contract/index';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { Bolt, MarksmanKit, MarksmanVolley } from '../../../src/sim/boss/marksman';
import type { Ground, Travel } from '../../../src/sim/boss/beat';
import { WALL_SHATTER_RICOCHET, WALL_SHATTER_RICOCHET_KEY, ricochetOwn, wallShatterRicochet } from '../../../src/sim/boss/marksman-la5';
import { boltTold, flownPart, tellSeconds } from '../../../src/sim/boss/role';
import { NEAR, at, phaseLog, rawOfClass, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { hit, momentOf, moments, radians } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT, by J2's mail of 4:35 AM MT: no test
 * file stands on vitest's own 5,000). These tests ride the role's fixture, not the real loop, and read no
 * carried file; a loaded whole run has made such files many times slower. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<MarksmanKit>;
type Capsule = Shape & { kind: 'capsule' };
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
/** The Pass. */
const LAND = wallShatterRicochet().land;

/** The Draugr: the Marksman's role with the Pass's signature; `plain` is the role with none, on the same ground. */
function draugr(strong = false) {
  const sign = wallShatterRicochet();
  const f: F = roleFixture((frame) => marksman(frame, [sign]), 'Marksman', strong, LAND);
  const seams = sign.seams;
  return {
    f,
    sign,
    flown: (attack: MarksmanVolley, nth: number, line: Bolt, hit = false) => seams.flown!(f.state, f.ctx, f.fight, f.body, { ...line, attack, nth, hit }),
    groundLaid: (ground: Ground, laid: { ids: number[]; liveAt: number; endAt: number } | null) => seams.groundLaid!(f.state, f.ctx, f.fight, f.body, ground, laid),
    tick: () => seams.tick!(f.state, f.ctx, f.fight, f.body),
    staggers: () => seams.staggers!(f.state, f.ctx, f.fight, f.body),
  };
}
type Draugr = ReturnType<typeof draugr>;
const plain = (strong = false): F => roleFixture((frame) => marksman(frame, []), 'Marksman', strong, LAND);

const own = (f: F) => marksmanOwn(f.fight);
const mine = (f: F) => ricochetOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const long = (f: F) => n(f, 'frostbow.shard_length_L');
const wide = (f: F) => n(f, 'frostbow.shard_width_L');
const off = (f: F) => radians(n(f, 'frostbow.shard_angle_deg'));
const tellTicks = (f: F) => f.ctx.ticks(tellSeconds(f.data, own(f), n(f, 'frostbow.shard_tell_s')));
const flight = (f: F) => f.ctx.ticks(n(f, 'frostbow.shard_travel_s'));
/** The shards' lines that stand, as the role laid them. */
const shards = (f: F): Hazard[] => f.state.hazards.filter((h) => h.attack === WALL_SHATTER_RICOCHET && h.phase !== 'spent');
/** The moments the data keys to the Draugr whose cues the plan words so (game-plan/sound/cues.tsv), and the ticks each was said on. */
const CHIME = /release or travel of Wall-Shatter Ricochet/;
const SNAP = /the moment a reflected shard hits the Draugr itself/;
const said = (f: F, words: RegExp) => moments(f as unknown as BossFixture, momentOf(f as unknown as BossFixture, words)).map((e) => e.tick);

/** The rider keeps the Marksman's own length from it, on its side of the ring's middle: beyond the Fall Back's range. */
function park(f: F): void {
  rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), n(f, 'marksman.keep_L')));
}
/** Set the scene: the Draugr stands at a place and the rider at another. */
function stage(f: F, body: Vec, rider: Vec): void {
  f.body.pos = { ...body };
  f.body.prev = { ...body };
  rideTo(f, rider);
}

/** An arrow's line from a place inside the ring along an aim to the ring's wall. */
function arrow(f: F, from: Vec, aim: number): Bolt {
  const ring = f.fight.ring!;
  const ox = from.x - ring.x;
  const oy = from.y - ring.y;
  const b = ox * Math.cos(aim) + oy * Math.sin(aim);
  const reach = -b + Math.sqrt(b * b - (ox * ox + oy * oy - ring.r * ring.r));
  const end = at(from, aim, reach);
  return { x0: from.x, y0: from.y, x1: end.x, y1: end.y };
}
/** The way an arrow came back from its far end. */
const back = (line: Bolt) => Math.atan2(line.y0 - line.y1, line.x0 - line.x1);
/** A shard's whole line from a wall impact along an aim, as long as the data has it. */
function lineFrom(f: F, impact: Vec, aim: number, length = long(f)) {
  const end = at(impact, aim, length);
  return { x0: impact.x, y0: impact.y, x1: end.x, y1: end.y, length };
}
/**
 * Two shapes are one capsule, to the float's hair. What is read off a hazard is whatever a hazard's shape may
 * be (Hazard['shape'], the contract's HazardShape once it takes the hole): a shard's mark with a hole in it is
 * no capsule, and fails here by its kind.
 */
function expectCapsule(got: Hazard['shape'], want: AnyShape): void {
  expect(got.kind).toBe('capsule');
  const a = got as Capsule;
  const b = want as Capsule;
  for (const k of ['x0', 'y0', 'x1', 'y1', 'r'] as const) expect(a[k]).toBeCloseTo(b[k], 9);
}
/** How far a place lies from the part of a line between two lengths along it (the test's own sum). */
function awayFromPart(line: { x0: number; y0: number; x1: number; y1: number; length: number }, from: number, to: number, p: Vec): number {
  const ux = (line.x1 - line.x0) / line.length;
  const uy = (line.y1 - line.y0) / line.length;
  const along = Math.min(Math.max((p.x - line.x0) * ux + (p.y - line.y0) * uy, from), to);
  return Math.hypot(p.x - (line.x0 + ux * along), p.y - (line.y0 + uy * along));
}

/** By hand: an arrow flown and missed, its pair laid as the role lays ground, and the role's word on it told to the signature (`groundLaid`). */
function shatter(d: Draugr, line: Bolt, attack: MarksmanVolley = 'fan', nth = 0): Hazard[] {
  const f = d.f;
  const ground = d.flown(attack, nth, line)!;
  const now = f.state.clock.tick;
  const liveAt = now + tellTicks(f);
  const endAt = liveAt + flight(f);
  const laid = ground.marks.map((shape) => addHazard(f.state, { ownerId: f.body.id, owner: 'boss', attack: ground.name, class: ground.class, phase: 'tell', shape, liveAt, endAt, once: ground.once, raw: rawOfClass(f, ground.class), own: {} }));
  d.groundLaid(ground, { ids: laid.map((h) => h.id), liveAt, endAt });
  d.tick();
  return laid;
}
/** A scene by hand: an arrow from the ring's middle straight to the wall; he stands out of every shard's way. */
function square(d: Draugr, aim = 1): Bolt {
  const f = d.f;
  stage(f, at(middle(f), aim + Math.PI, f.fight.ring!.r / 2), middle(f));
  return arrow(f, middle(f), aim);
}

describe('Wall-Shatter Ricochet: the signature of the Frostbow Draugr (LA5-frostpeak-pass.md l.53)', () => {
  it('is the Marksman\'s signature of the Pass, under its own key and the card\'s name', () => {
    const sign = wallShatterRicochet();
    expect(sign.role).toBe('Marksman');
    expect(sign.name).toBe('Wall-Shatter Ricochet');
    expect(sign.key).toBe(WALL_SHATTER_RICOCHET_KEY);
    expect(WALL_SHATTER_RICOCHET).toBe(sign.name);
    const d = draugr();
    expect(d.f.state.meta.level.land).toBe(LAND);
    expect(mine(d.f)).toEqual({ shards: [], pairs: 0, snapBy: 0 });
  });
});

describe('Sees (l.54): an arrow of the fan or the burst that strikes the wall lights two reflected lines from the impact', () => {
  it('told of such an arrow flown and missed: two lines from its far end, frostbow.shard_angle_deg to each side of the way it came, frostbow.shard_length_L long and frostbow.shard_width_L wide, Graze, once, for a tell of frostbow.shard_tell_s and a flight of frostbow.shard_travel_s', () => {
    const attacks: MarksmanVolley[] = ['fan', 'burst'];
    for (const attack of attacks) {
      const d = draugr();
      const f = d.f;
      const line = square(d);
      const impact = { x: line.x1, y: line.y1 };
      const ground = d.flown(attack, 0, line)!;
      expect({ ...ground, marks: [], travels: [] }).toEqual({ name: WALL_SHATTER_RICOCHET, class: 'Graze', tellS: n(f, 'frostbow.shard_tell_s'), lifeS: n(f, 'frostbow.shard_travel_s'), once: true, shared: true, marks: [], travels: [] });
      expect(ground.marks).toHaveLength(2);
      [-1, 1].forEach((side, k) => expectCapsule(ground.marks[k]!, boltTold(lineFrom(f, impact, back(line) + side * off(f)), wide(f))));
      // Each line is a shot's way of its own, in the order of the marks (beat.ts, Ground.travels as a list):
      // from the impact to the line's end, as wide as the line.
      const ways = ground.travels as readonly Travel[];
      expect(ways).toHaveLength(2);
      [-1, 1].forEach((side, k) => {
        const lane = lineFrom(f, impact, back(line) + side * off(f));
        const way = ways[k]!;
        expect({ ...way, from: 0, to: 0 }).toEqual({ from: 0, to: 0, wideL: wide(f), as: 'shot' });
        expect(far(way.from, { x: lane.x0, y: lane.y0 })).toBeLessThan(NEAR);
        expect(far(way.to, { x: lane.x1, y: lane.y1 })).toBeLessThan(NEAR);
      });
      // No box: a Bolt line is told and hurts as the role's own lines do.
      expect(ground.marks.map((m) => m.kind)).toEqual(['capsule', 'capsule']);
      // Both lead back into the ring.
      for (const m of ground.marks) expect(far({ x: (m as Capsule).x1, y: (m as Capsule).y1 }, middle(f))).toBeLessThan(f.fight.ring!.r);
      expect(mine(f).pairs).toBe(1);
      expect(mine(f).shards.map((s) => [s.pair, s.hazard, s.struck, s.asked])).toEqual([[0, -1, false, f.state.clock.tick], [0, -1, false, f.state.clock.tick]]);
    }
  });

  it('a line that would pass the wall is drawn only up to it: of an arrow that meets the wall aslant the shard toward the wall is cut there, the other whole', () => {
    const d = draugr();
    const f = d.f;
    const ring = f.fight.ring!;
    // From a place by the wall, along the wall: the arrow meets it far aslant.
    const from = at(ring, 0, ring.r - 1);
    stage(f, at(ring, Math.PI, ring.r / 2), middle(f));
    const line = arrow(f, from, Math.PI / 2 - 1 / 4);
    const ground = d.flown('fan', 0, line)!;
    expect(ground.marks).toHaveLength(2);
    const [a, b] = mine(f).shards;
    const lengths = [a!.length, b!.length].sort((x, y) => x - y);
    expect(lengths[1]).toBe(long(f));
    expect(lengths[0]).toBeLessThan(long(f));
    const cut = a!.length < b!.length ? a! : b!;
    expect(far({ x: cut.x1, y: cut.y1 }, ring)).toBeCloseTo(ring.r, 6);
    // Each is told as its own line.
    [a!, b!].forEach((s, k) => expectCapsule(ground.marks[k]!, boltTold(s, wide(f))));
  });

  it('a shard that would lead straight out of the ring is no line: of an arrow that grazes along the wall one shard alone is told; an arrow of no length (his bow\'s mouth at the wall) strikes nothing', () => {
    const d = draugr();
    const f = d.f;
    const ring = f.fight.ring!;
    stage(f, at(ring, Math.PI, ring.r / 2), middle(f));
    // From a place a hair inside the wall, along the wall.
    const line = arrow(f, at(ring, 0, ring.r - NEAR), Math.PI / 2);
    const ground = d.flown('fan', 0, line)!;
    expect(ground.marks).toHaveLength(1);
    expect(mine(f).shards).toHaveLength(1);
    expect(mine(f).shards[0]!.length).toBe(long(f));
    const e = draugr();
    const mouth = at(ring, 0, ring.r);
    expect(e.flown('burst', 1, { x0: mouth.x, y0: mouth.y, x1: mouth.x, y1: mouth.y })).toBeNull();
    expect(mine(e.f)).toEqual({ shards: [], pairs: 0, snapBy: 0 });
  });

  it('through the role: each arrow of the fan leaves its pair on the tick its strike is over, none before, for the role\'s tell; each pair is one cast, under its first line\'s number', () => {
    const d = draugr();
    const f = d.f;
    const ring = f.fight.ring!;
    stage(f, at(ring, 2 / 3, ring.r / 2), at(ring, 5 / 2, ring.r / 3));
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fan' });
    const shots = own(f).shots.filter((s) => s.attack === 'fan').map((s) => ({ ...s }));
    expect(shots).toHaveLength(f.kit.fan.count);
    const end = shots[0]!.endAt;
    // He rides out of the fan: every arrow misses.
    until(f, () => {
      if (f.state.clock.tick >= end - 1) return true;
      rideTo(f, at(ring, 5 / 2 + Math.PI / 2, ring.r / 3));
      return false;
    }, 'the tick before the arrows land');
    expect(shards(f)).toEqual([]);
    const tell = tellTicks(f);
    tick(f);
    const laid = shards(f);
    expect(laid).toHaveLength(2 * shots.length);
    for (const h of laid) {
      expect(h).toMatchObject({ class: 'Graze', once: true, raw: rawOfClass(f, 'Graze'), owner: 'boss', ownerId: f.body.id, phase: 'tell' });
      expect(h.liveAt - f.state.clock.tick).toBe(tell);
      expect(h.endAt - h.liveAt).toBe(flight(f));
    }
    // The first loop's tell is the longer (the role's own sum): never under the card's.
    expect(tell).toBeGreaterThan(f.ctx.ticks(n(f, 'frostbow.shard_tell_s')));
    shots.forEach((s, k) => {
      const impact = { x: s.x1, y: s.y1 };
      [-1, 1].forEach((side, j) => expectCapsule(laid[2 * k + j]!.shape, boltTold(lineFrom(f, impact, back(s) + side * off(f)), wide(f))));
    });
    // "Graze once for the pair" (l.55): each pair is one cast from the tick the role lays it (Ground.shared),
    // and the role's word on it has given each shard its hazard and its clock on that tick.
    expect(laid.map((h) => h.group)).toEqual(shots.flatMap((_, k) => [laid[2 * k]!.id, laid[2 * k]!.id]));
    expect(mine(f).shards.map((s) => [s.hazard, s.liveAt, s.endAt])).toEqual(laid.map((h) => [h.id, h.liveAt, h.endAt]));
    tick(f);
    expect(mine(f).shards.map((s) => [s.hazard, s.liveAt, s.endAt])).toEqual(laid.map((h) => [h.id, h.liveAt, h.endAt]));
  });
});

describe('Sees (l.54), an arrow whose far end stands a rounding inside the wall: the shard that leads out of the ring is no line', () => {
  // SEEN on the real loop (tests/lands/la5/frostbow-rebound.test.ts, the steered ride of LA5.7, Dec 9, 2026):
  // an arrow that met the wall far aslant ended a rounding of the float inside it, the length of the shard
  // that leads out came back as that rounding and not as none, and a line of no length was laid: told its
  // whole tell and flown, a mark across the wall impact as wide as nothing.
  it.each([1, 2, 3, 5, 8])('the far end %i roundings of the float inside the wall, the arrow far aslant: one shard alone is told, whole, and nothing is laid for the other', (hairs) => {
    const d = draugr();
    const f = d.f;
    const ring = f.fight.ring!;
    stage(f, at(ring, Math.PI, ring.r / 2), middle(f));
    // The wall impact: on the wall at a bearing, drawn in by the roundings.
    const impact = at(ring, 1, ring.r * (1 - hairs * Number.EPSILON));
    expect(far(impact, ring)).toBeLessThanOrEqual(ring.r);
    // The arrow came from inside the ring, aslant: the way back lies off the wall's inward way by more than
    // a quarter turn less the card's angle, so one shard leads into the ring and the other out of it.
    const aslant = Math.PI / 2 - off(f) / 2;
    const from = at(impact, 1 + Math.PI + aslant, 1);
    expect(far(from, ring)).toBeLessThan(ring.r);
    const line: Bolt = { x0: from.x, y0: from.y, x1: impact.x, y1: impact.y };
    const ground = d.flown('fan', 0, line)!;
    expect(ground.marks).toHaveLength(1);
    expect(ground.travels).toHaveLength(1);
    expect(mine(f).shards).toHaveLength(1);
    // The one that is told leads into the ring, the card's whole length or to the wall.
    const s = mine(f).shards[0]!;
    expect(s.length).toBeGreaterThan(wide(f));
    expect(far({ x: s.x1, y: s.y1 }, ring)).toBeLessThanOrEqual(ring.r + NEAR);
    expectCapsule(ground.marks[0]!, boltTold(s, wide(f)));
  });
});

describe('Sees, two arrows on one place of the wall: each pair is its own', () => {
  it('two beads of a burst that strike one place a while apart: four lines, each shard its own hazard and clock, each pair its own cast', () => {
    const d = draugr();
    const f = d.f;
    const line = square(d);
    const first = shatter(d, line, 'burst', 0);
    f.state.clock.tick += 1;
    const second = shatter(d, line, 'burst', 2);
    expect(mine(f).shards.map((s) => [s.pair, s.hazard, s.liveAt])).toEqual([
      [0, first[0]!.id, first[0]!.liveAt], [0, first[1]!.id, first[1]!.liveAt], [1, second[0]!.id, second[0]!.liveAt], [1, second[1]!.id, second[1]!.liveAt],
    ]);
    expect(second[0]!.liveAt).toBe(first[0]!.liveAt + 1);
    // Each pair's release is said on its own tick.
    for (let t = first[0]!.liveAt; t <= second[0]!.liveAt; t++) {
      f.state.clock.tick = t;
      d.tick();
    }
    expect(said(f, CHIME)).toEqual([first[0]!.liveAt, second[0]!.liveAt]);
  });
});

describe('Happens (l.55): after the tell the two shards streak back along their lines; one that reaches him snaps his string', () => {
  it('the pair\'s release is said once, on the first tick of its flight, frostbow.shard_travel_s long; the signature writes nothing on a line (where a shard hurts on a tick is the role\'s, by the ground\'s ways)', () => {
    const d = draugr();
    const f = d.f;
    const line = square(d);
    const laid = shatter(d, line);
    const told = laid.map((h) => ({ ...h }));
    const { liveAt, endAt } = laid[0]!;
    f.state.clock.tick = liveAt - 1;
    d.tick();
    expect(laid).toEqual(told);
    expect(said(f, CHIME)).toEqual([]);
    expect(endAt - liveAt).toBe(flight(f));
    for (let t = liveAt; t < endAt; t++) {
      f.state.clock.tick = t;
      d.tick();
      // By hand no role flies them: the lines are as they were laid, to the last word.
      expect(laid).toEqual(told);
    }
    expect(said(f, CHIME)).toEqual([liveAt]);
    // Its flight over, it is forgotten.
    f.state.clock.tick = endAt;
    d.tick();
    expect(mine(f).shards).toEqual([]);
    expect(said(f, CHIME)).toEqual([liveAt]);
    expect(d.staggers()).toBeNull();
    expect(said(f, SNAP)).toEqual([]);
  });

  it('through the role, a loop: a shard\'s line is told whole to the tick it flies; from that tick it hurts where it is, the part it flies through on the tick (role.ts, flownPart), to its line\'s end in frostbow.shard_travel_s; the two of a pair are one hit', () => {
    const d = draugr();
    const f = d.f;
    const seen: { id: number; tick: number; phase: string; shape: Hazard['shape']; group: number | undefined; lane: ReturnType<typeof lineFrom>; pair: number; liveAt: number; endAt: number }[] = [];
    until(f, () => {
      for (const s of mine(f).shards) {
        const h = f.state.hazards.find((x) => x.id === s.hazard);
        if (h) seen.push({ id: h.id, tick: f.state.clock.tick, phase: h.phase, shape: { ...h.shape }, group: h.group, lane: { x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, length: s.length }, pair: s.pair, liveAt: s.liveAt, endAt: s.endAt });
      }
      if (own(f).loop >= 1) return true;
      park(f);
      return false;
    }, 'a loop');
    const last = f.state.clock.tick;
    const told = seen.filter((x) => x.tick < x.liveAt);
    const flying = seen.filter((x) => x.tick >= x.liveAt);
    expect(told.length).toBeGreaterThan(0);
    expect(flying.length).toBeGreaterThan(0);
    for (const x of told) {
      expect(x.phase).toBe('tell');
      expectCapsule(x.shape, boltTold(x.lane, wide(f)));
    }
    for (const x of flying) {
      expect(x.phase).toBe('live');
      const span = x.endAt - x.liveAt;
      expect(span).toBe(flight(f));
      expectCapsule(x.shape, flownPart(x.lane, wide(f), (x.lane.length * (x.tick - x.liveAt)) / span, (x.lane.length * (x.tick - x.liveAt + 1)) / span));
    }
    // A shard whose flight was over in the loop flew on every tick of it, and its pair is one group: the first line's.
    const whole = [...new Set(flying.filter((x) => x.endAt <= last).map((x) => x.id))];
    expect(whole.length).toBeGreaterThan(0);
    for (const id of whole) expect(flying.filter((x) => x.id === id)).toHaveLength(flight(f));
    for (const x of seen) expect(x.group).toBe(Math.min(...seen.filter((y) => y.pair === x.pair).map((y) => y.id)));
    expect(new Set(seen.map((x) => `${x.pair}/${x.id}`)).size).toBeGreaterThan(new Set(seen.map((x) => x.pair)).size);
  });

  it('a shard whose part on a tick reaches his hurt circle, its own half width counted, staggers him: frostbow.rebound_stun_s, open, the snap said once; not on a tick before; a hair beyond its reach, never', () => {
    for (const [hair, struck] of [[-NEAR, true], [NEAR, false]] as const) {
      const d = draugr();
      const f = d.f;
      const line = square(d);
      const impact = { x: line.x1, y: line.y1 };
      const aim = back(line) - off(f);
      const lane = lineFrom(f, impact, aim);
      // He stands beside the first shard's line, half way along it, a hair in or out of its reach.
      const reach = wide(f) / 2 + f.body.hurtRadius;
      // On the side away from the pair's other line.
      const beside = at(at(impact, aim, long(f) / 2), aim - Math.PI / 2, reach + hair);
      stage(f, beside, middle(f));
      const laid = shatter(d, line);
      const { liveAt, endAt } = laid[0]!;
      const span = endAt - liveAt;
      // The first tick its part reaches him, by the test's own sum.
      let first = -1;
      for (let t = liveAt; t < endAt && first < 0; t++) {
        if (awayFromPart(lane, (long(f) * (t - liveAt)) / span, (long(f) * (t - liveAt + 1)) / span, beside) <= reach) first = t;
      }
      expect(first >= 0).toBe(struck);
      for (let t = liveAt - 1; t < endAt; t++) {
        f.state.clock.tick = t;
        d.tick();
        if (!struck || t < first) expect(d.staggers()).toBeNull();
        else if (t === first) {
          expect(mine(f).snapBy).toBe(endAt);
          expect(d.staggers()).toEqual({ openS: n(f, 'frostbow.rebound_stun_s') });
          expect(said(f, SNAP)).toEqual([first]);
        } else expect(d.staggers()).toBeNull();
      }
      expect(said(f, SNAP)).toEqual(struck ? [first] : []);
      if (struck) expect(first).toBeGreaterThan(liveAt);
      expect(mine(f).shards.map((s) => s.struck)).toEqual([struck, false]);
    }
  });

  it('a line in its tell reaches nobody: he stands on the wall impact itself through the whole tell and is not staggered; on the first tick of the flight he is', () => {
    const d = draugr();
    const f = d.f;
    const line = square(d);
    stage(f, { x: line.x1, y: line.y1 }, middle(f));
    const laid = shatter(d, line);
    const { liveAt } = laid[0]!;
    for (let t = f.state.clock.tick; t < liveAt; t++) {
      f.state.clock.tick = t;
      d.tick();
      expect(mine(f).snapBy).toBe(0);
      expect(d.staggers()).toBeNull();
    }
    f.state.clock.tick = liveAt;
    d.tick();
    expect(d.staggers()).toEqual({ openS: n(f, 'frostbow.rebound_stun_s') });
    expect(said(f, SNAP)).toEqual([liveAt]);
  });

  it('the stagger is the role\'s to ask for while that shard flies: not asked by its flight\'s end, it is lost', () => {
    const d = draugr();
    const f = d.f;
    const line = square(d);
    const impact = { x: line.x1, y: line.y1 };
    stage(f, at(impact, back(line) - off(f), long(f) / 2), middle(f));
    const laid = shatter(d, line);
    const { liveAt, endAt } = laid[0]!;
    for (let t = liveAt; t < endAt; t++) {
      f.state.clock.tick = t;
      d.tick();
    }
    expect(mine(f).snapBy).toBe(endAt);
    f.state.clock.tick = endAt;
    d.tick();
    expect(d.staggers()).toBeNull();
    expect(said(f, SNAP)).toEqual([]);
  });

  it('a shard that reaches him in a stagger already begun: the role asks for none on a tick of an opening (marksman-la5.ts, WAITS), and a shard whose flight is over by the stagger\'s end staggers him no second time; the snap is said once', () => {
    const d = draugr();
    const f = d.f;
    const line = square(d);
    // He stands on the wall impact itself: a pair reaches him on the first tick of its flight.
    stage(f, { x: line.x1, y: line.y1 }, middle(f));
    const first = shatter(d, line, 'burst', 0);
    f.state.clock.tick += 1;
    const second = shatter(d, line, 'burst', 2);
    const began = first[0]!.liveAt;
    f.state.clock.tick = began;
    d.tick();
    expect(d.staggers()).toEqual({ openS: n(f, 'frostbow.rebound_stun_s') });
    const over = began + f.ctx.ticks(n(f, 'frostbow.rebound_stun_s'));
    // The later pair flies its whole flight inside the stagger.
    expect(second[0]!.liveAt).toBeGreaterThan(began);
    expect(second[0]!.endAt).toBeLessThan(over);
    // Through the stagger the role asks nothing; the later pair reaches him on its own first tick.
    for (let t = began + 1; t < over; t++) {
      f.state.clock.tick = t;
      d.tick();
      if (t === second[0]!.liveAt) expect(mine(f).snapBy).toBe(second[0]!.endAt);
    }
    f.state.clock.tick = over;
    d.tick();
    expect(d.staggers()).toBeNull();
    expect(said(f, SNAP)).toEqual([began]);
  });

  it('a shard reaches him where it is on the tick, not where it has been: he steps onto its line behind it and is not reached; nor is he reached dead', () => {
    const d = draugr();
    const f = d.f;
    const line = square(d);
    const impact = { x: line.x1, y: line.y1 };
    const aim = back(line) - off(f);
    const laid = shatter(d, line);
    const { liveAt, endAt } = laid[0]!;
    const half = liveAt + Math.floor((endAt - liveAt) / 2);
    for (let t = liveAt; t < endAt; t++) {
      // Once the shard is past half its line he stands on the line's first quarter, off the pair's other line.
      if (t === half) stage(f, at(at(impact, aim, long(f) / 4), aim - Math.PI / 2, f.body.hurtRadius), middle(f));
      f.state.clock.tick = t;
      d.tick();
    }
    expect(mine(f).snapBy).toBe(0);
    const e = draugr();
    const again = square(e);
    stage(e.f, at({ x: again.x1, y: again.y1 }, back(again) - off(e.f), long(e.f) / 2), middle(e.f));
    e.f.body.gone = true;
    const dead = shatter(e, again);
    for (let t = dead[0]!.liveAt; t < dead[0]!.endAt; t++) {
      e.f.state.clock.tick = t;
      e.tick();
    }
    expect(mine(e.f).snapBy).toBe(0);
  });

  it('a shard that is spent (it grazed the knight, with its pair; a Rise again spent his marks) flies no more and reaches nobody', () => {
    const d = draugr();
    const f = d.f;
    const line = square(d);
    const impact = { x: line.x1, y: line.y1 };
    stage(f, at(impact, back(line) - off(f), long(f) / 2), middle(f));
    const laid = shatter(d, line);
    const { liveAt, endAt } = laid[0]!;
    f.state.clock.tick = liveAt;
    d.tick();
    for (const h of laid) h.phase = 'spent';
    const shapes = laid.map((h) => ({ ...h.shape }));
    for (let t = liveAt + 1; t < endAt; t++) {
      f.state.clock.tick = t;
      d.tick();
    }
    expect(mine(f)).toMatchObject({ shards: [], snapBy: 0 });
    expect(laid.map((h) => h.shape)).toEqual(shapes);
    expect(d.staggers()).toBeNull();
  });
});

describe('Can do (l.56): herd him by the wall, sidestep his shot so it strikes the wall beside him, and his own shard staggers him', () => {
  /** The scene of l.56, through the role: the bead that struck the wall beside him and the tick he stood open, -1 where he never did. */
  const herd = (f: F) => {
    const ring = f.fight.ring!;
    // His bow's mouth is on his hurt circle (marksman.ts, mouth), and a shard from an impact reaches him
    // when the impact lies nearer than its reach over the sine of its angle: he stands between the two.
    const most = (wide(f) / 2 + f.body.hurtRadius) / Math.sin(off(f));
    expect(most).toBeGreaterThan(f.body.hurtRadius);
    const gap = (f.body.hurtRadius + most) / 2;
    const by = at(ring, 1, ring.r - gap);
    stage(f, by, at(by, 1 + Math.PI, n(f, 'marksman.keep_L')));
    // To the burst, the knight far off; he is held by the wall (the role's ride is the role's own test's).
    until(f, () => {
      if (own(f).phase === 'tell' && own(f).attack === 'burst') return true;
      stage(f, by, at(by, 1 + Math.PI, n(f, 'marksman.keep_L')));
      return false;
    }, 'the burst');
    // The knight rides between him and the wall: the next bead locks through him onto the wall beside the Draugr.
    const before = own(f).shots.length;
    until(f, () => {
      if (own(f).shots.filter((s) => s.attack === 'burst' && far({ x: s.x1, y: s.y1 }, by) < ring.r).length > 0) return true;
      stage(f, by, at(by, 1, (f.body.hurtRadius + gap) / 2));
      return false;
    }, 'a bead locked onto the wall beside him');
    expect(own(f).shots.length).toBeGreaterThanOrEqual(before);
    const bead = own(f).shots.find((s) => s.attack === 'burst' && far({ x: s.x1, y: s.y1 }, by) < ring.r)!;
    // He sidesteps: off to the ring's middle, the Draugr held where it is.
    let opened = -1;
    until(f, () => {
      if (f.fight.open && opened < 0) opened = f.state.clock.tick;
      if (opened >= 0 || f.state.clock.tick > bead.endAt + tellTicks(f) + flight(f)) return true;
      stage(f, by, middle(f));
      return false;
    }, 'the shards\' flight');
    return { bead: { ...bead }, opened };
  };
  it('through the role: he stands by the wall and the knight between him and it when a Rime Bead locks; the knight rides off, the arrow strikes the wall beside him, and on a tick of its shard\'s flight he stands open frostbow.rebound_stun_s, the snap said on that tick; the plain role on the same ground fights on', () => {
    const d = draugr();
    const with_ = herd(d.f);
    const f = d.f;
    const live = with_.bead.endAt + tellTicks(f);
    expect(with_.opened).toBeGreaterThanOrEqual(live);
    expect(with_.opened).toBeLessThan(live + flight(f));
    expect(f.fight.openUntil - with_.opened).toBe(f.ctx.ticks(n(f, 'frostbow.rebound_stun_s')));
    expect(said(f, SNAP)).toEqual([with_.opened]);
    expect(said(f, CHIME)).toContain(live);
    const p = plain();
    expect(herd(p).opened).toBe(-1);
    expect(shards(p)).toEqual([]);
  });

  it('the string-mend stagger is open by `open_bonus_boss` (l.55): a blow on him in it deals its amount and that share more; on the tick the stagger is over, its amount alone', () => {
    const d = draugr();
    const f = d.f;
    expect(herd(f).opened).toBeGreaterThanOrEqual(0);
    expect(f.fight.open).toBe(true);
    // A blow's amount: a small share of his health, the test's own, so that no blow fells him.
    const amount = f.body.maxHp / 64;
    const bonus = n(f, 'open_bonus_boss');
    expect(bonus).toBeGreaterThan(0);
    expect(hit(f as unknown as BossFixture, amount).dealt).toBeCloseTo(amount * (1 + bonus), 9);
    until(f, () => !f.fight.open, 'the stagger\'s end');
    expect(f.state.clock.tick).toBe(f.fight.openUntil);
    expect(hit(f as unknown as BossFixture, amount).dealt).toBeCloseTo(amount, 9);
  });

  it('with every arrow\'s shards away from him the loop is the kit\'s own, phase for phase, through a whole loop', () => {
    const d = draugr();
    const p = plain();
    const seen = (f: F) => phaseLog(f, () => {
      park(f);
      return own(f).phase === 'opening';
    });
    expect(seen(d.f)).toEqual(seen(p));
    expect(mine(d.f).pairs).toBeGreaterThan(0);
    expect(said(d.f, SNAP)).toEqual([]);
  });
});

describe('Never (l.57): no shard under its full tell, none of the Vault\'s patches, none of a shard, none of an arrow that hit', () => {
  it('an arrow that hit the knight strikes no wall: no shards; nor has the Glacier Volley\'s arrow any', () => {
    const d = draugr();
    const line = square(d);
    expect(d.flown('fan', 0, line, true)).toBeNull();
    expect(d.flown('burst', 1, line, true)).toBeNull();
    expect(d.flown('wall', 0, line, false)).toBeNull();
    expect(mine(d.f)).toEqual({ shards: [], pairs: 0, snapBy: 0 });
  });

  it('a pair the role does not lay (the knight would have no way out of its lines; the role\'s word on it is null) is forgotten: nothing flies, nothing is said, no mark of another\'s on its line is taken for it, and the pair before it flies on', () => {
    const d = draugr();
    const f = d.f;
    const line = square(d);
    const stands = shatter(d, line, 'burst', 0);
    const ground = d.flown('fan', 0, line)!;
    // Another's mark on its line, and a line of its own name there: neither is its own.
    const first = ground.marks[0] as Capsule;
    const decoy = (attack: string, shape: Capsule) => addHazard(f.state, { ownerId: f.body.id, owner: 'boss', attack, class: 'Graze', phase: 'tell', shape, liveAt: f.state.clock.tick + tellTicks(f), endAt: f.state.clock.tick + tellTicks(f) + flight(f), once: true, raw: rawOfClass(f, 'Graze'), own: {} });
    const decoys = [decoy('another', { ...first }), decoy(ground.name, { ...first })];
    const were = decoys.map((h) => structuredClone(h));
    d.groundLaid(ground, null);
    // Forgotten on the role's word itself, before any tick of its own.
    expect(mine(f).shards.map((s) => [s.pair, s.hazard])).toEqual(stands.map((h) => [0, h.id]));
    d.tick();
    expect(mine(f).pairs).toBe(2);
    expect(mine(f).shards.map((s) => [s.pair, s.hazard])).toEqual(stands.map((h) => [0, h.id]));
    f.state.clock.tick += tellTicks(f);
    d.tick();
    // The pair that stands is released; the decoys are as they were, to the last number.
    expect(said(f, CHIME)).toEqual([f.state.clock.tick]);
    expect(decoys).toEqual(were);
    f.state.clock.tick += 1;
    d.tick();
    expect(decoys).toEqual(were);
  });

  it('through the role, two loops: no shard\'s line is live under the card\'s tell after its arrow struck; every line is one of a pair from an arrow\'s far end; the Vault leaves none; no line follows from a shard', () => {
    const d = draugr();
    const f = d.f;
    const least = f.ctx.ticks(n(f, 'frostbow.shard_tell_s'));
    const ends: { x: number; y: number; tick: number }[] = [];
    const seen = new Map<number, { tick: number; liveAt: number; x: number; y: number }>();
    until(f, () => {
      for (const h of shards(f)) {
        if (seen.has(h.id) || h.phase !== 'tell') continue;
        // In its tell a line is whole: its near end is half its width in from the impact, along it.
        const c = h.shape as Capsule;
        const u = Math.atan2(c.y1 - c.y0, c.x1 - c.x0);
        seen.set(h.id, { tick: f.state.clock.tick, liveAt: h.liveAt, ...at({ x: c.x0, y: c.y0 }, u + Math.PI, wide(f) / 2) });
      }
      if (own(f).loop >= 2) return true;
      for (const s of own(f).shots) if (!ends.some((e) => e.x === s.x1 && e.y === s.y1 && e.tick === s.endAt)) ends.push({ x: s.x1, y: s.y1, tick: s.endAt });
      park(f);
      return false;
    }, 'two loops');
    expect(seen.size).toBeGreaterThan(0);
    for (const s of seen.values()) {
      expect(s.liveAt - s.tick).toBeGreaterThanOrEqual(least);
      // Laid on the tick an arrow's strike was over, from that arrow's far end.
      const from = ends.filter((e) => e.tick === s.tick && far(e, s) < NEAR);
      expect(from).toHaveLength(1);
    }
    // Two lines an arrow, and no more: none of a patch, none of a shard.
    expect(seen.size).toBeLessThanOrEqual(2 * ends.length);
    expect(seen.size % 2).toBe(0);
  });
});

describe('The stronger form (l.58): the Glacier Volley is added; its arrows leave no shards', () => {
  it('through the role: when the volley\'s arrows have flown no line is laid for them', () => {
    const d = draugr(true);
    const f = d.f;
    park(f);
    until(f, () => {
      if (own(f).phase === 'strike' && own(f).attack === 'wall') return true;
      park(f);
      return false;
    }, 'the volley');
    const volley = own(f).shots.filter((s) => s.attack === 'wall');
    expect(volley.length).toBeGreaterThan(0);
    const end = Math.max(...volley.map((s) => s.endAt));
    const had = new Set(f.state.hazards.filter((h) => h.attack === WALL_SHATTER_RICOCHET).map((h) => h.id));
    until(f, () => f.state.clock.tick > end, 'the volley has flown');
    expect(f.state.hazards.filter((h) => h.attack === WALL_SHATTER_RICOCHET && !had.has(h.id))).toEqual([]);
  });
});
