// THE KEGS OF THE POWDER RING LIE INSIDE A LOCKED RING (the lead's row of Dec 6, 2026, 4:52 PM MT, found on
// the judged ride la1-5, seed 20261202, at step 13518: the Powder-Badger stood 5.38 L from the middle of a
// locked ring of 6 L and two of its four kegs' middles lay 6.80 and 7.73 L from it, outside the wall).
//
// The plan: game-plan/ENEMIES-bosses.md l.397 (card Bo3: "four Landing rings of radius 1.5 L centred 2.5 L
// from the Bombardier straight ahead, behind, left and right of it (a plus shape, one ring on each side)",
// "The middle is the Bombardier's own"), l.127 ("No attack lands from outside the ring"), l.395 ("When:
// last of the loop"), l.135 (a rest: "The boss stands or walks at Walk and does not attack").
// The ruling (the boss builder's pick, RULED by the lead in that mail): "the plus stays whole and its middle
// is drawn in: with the ring locked, before the tell he walks toward the rings middle until he stands no
// farther from it than r less the cards away (6 less 2.5 = 3.5 L, both read from the data), then tells; the
// loops order stands (l.395)".
//
// What is held here, in the role alone (the fixture's ring is locked and lays the Bombardier by its wall):
//  1. THE RED OF THE ROW: every keg's middle of every Powder Ring lies no farther from the ring's middle than
//     the ring's radius, against riders who stand, who press it to the wall and who ride round it, on both
//     forms, and with the eight lands' signatures on.
//  2. The plus is whole: the card's count of rings, each the card's length from where it stands.
//  3. It walks in at Walk, never faster, and toward the middle; it stands still through the tell.
//  4. Where it stands near enough when its rest ends, it tells on that tick: no tick is added.
//  5. The loop's order stands.
//  6. A ring that is not locked draws nothing in.
//  7. A walk that never arrives ends in the plain attack and not in a boss that attacks no more.
//  8. The walk is the rest before the ring going on: the phase `rest`, the loop's place the one before the
//     ring's, no attack named; a Freeze holds it as it holds a rest (LR67).
//  9. The other roads to the ring: a stand that took the rest's place, a stand `before` at a place by the
//     wall, a stand that breaks into the walk. On each it walks in and then tells, the kegs inside, and the
//     ring's joint is asked no more often than a stand asks it.
// Every number of the game is read by its name from the data, the kit or the ring; the riders' places, the
// counts of loops and the hair of a comparison are the test's own.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: no test stands on vitest's own 5,000). Its ground: each test rides the
// role's fixture for a few loops, seconds alone, and a whole run on two cores has made a file many times
// slower. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });
import { buildData } from '../../../src/sim/index';
import type { Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierAttack, BombardierKit, BombardierSeams } from '../../../src/sim/boss/bombardier';
import { holdStill } from '../../../src/sim/boss/bombardier-la1';
import { backdraftBloom } from '../../../src/sim/boss/bombardier-la2';
import { falseMoorings } from '../../../src/sim/boss/bombardier-la3';
import { chainBlast } from '../../../src/sim/boss/bombardier-la4';
import { iceSpikeBoxIn } from '../../../src/sim/boss/bombardier-la5';
import { crossfire } from '../../../src/sim/boss/bombardier-la6';
import { trampleTheBuds } from '../../../src/sim/boss/bombardier-la7';
import { snagTheChain } from '../../../src/sim/boss/bombardier-la8';
import { at, fightOf, rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

const data = buildData();

type F = RoleFixture<BombardierKit>;

/** The test's own choices, no numbers of the game. */
const LOOPS = 4;
/** A hair, for the comparisons of lengths: no number of the game. */
const HAIR = 1 / 1_000_000;
const LANDS = [1, 2, 3, 4, 5, 6, 7, 8];

const RIDER_R = data.number('rider_body_radius_L');
const RIDE_LS = data.number('knight_ride_speed_L_s');
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const own = (f: F) => bombardierOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
/** How far from the ring's middle the ruling lets it stand when it tells: the ring's radius less the card's length. */
const reach = (f: F): number => f.fight.ring!.r - f.kit.ring.awayL;

/** The Bombardier of the kit alone, with the data's ride. */
const plain = (strong = false, land?: number): F => roleFixture((frame) => bombardier(frame, []), 'Bombardier', strong, land);
/** The Bombardier of the kit with the seams a test hands it, laid by the wall, with no ride of its own but the walk in. */
const seamed = (seams: BombardierSeams): F => {
  const f: F = roleFixture((frame) => bombardier(frame, [{ land: fightOf('Bombardier', false).land, role: 'Bombardier', name: 'a test', key: 'test', seams }]), 'Bombardier', false);
  Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null, stunS: null });
  return f;
};
/** The test's own seconds of a stand: a stand-in, no number of the game. */
const OPEN_S = 1;
/** The ring's place in the loop of the first form. */
const RING_STEP = (['lob', 'roll', 'ring'] as BombardierAttack[]).indexOf('ring');
/** True on a tick of the walk in: a rest past its own time, at the place before the ring's, too far out for the plus. */
const walking = (f: F): boolean => {
  const o = own(f);
  return o.phase === 'rest' && o.step === RING_STEP - 1 && f.state.clock.tick >= o.until && far(f.body.pos, middle(f)) > reach(f);
};
/** The Bombardier as the game makes it (roles.ts): every land's signature handed in, the fight's land picks its own. */
const signed = (strong: boolean, land: number): F => roleFixture(
  (frame) => bombardier(frame, [holdStill(), backdraftBloom(), falseMoorings(), chainBlast(), iceSpikeBoxIn(), crossfire(), trampleTheBuds(frame), snagTheChain()]),
  'Bombardier', strong, land,
);
/** The land whose card lays the Powder Ring's plus round a body that is not the role's own (the Citadel: the Hammer Warden). */
const ROUND_ANOTHER = crossfire().land;

type Way = 'stands still in the ring\'s middle' | 'stands at the ring\'s wall, across from where it starts' | 'stands at the ring\'s wall, a quarter round from where it starts'
  | 'presses it to the wall from the middle\'s side' | 'circles the ring\'s middle by the wall, at the ride speed';
const WAYS: Way[] = [
  'stands still in the ring\'s middle', 'stands at the ring\'s wall, across from where it starts', 'stands at the ring\'s wall, a quarter round from where it starts',
  'presses it to the wall from the middle\'s side', 'circles the ring\'s middle by the wall, at the ride speed',
];

/** Where a rider of the measure stands before each tick. */
function putOf(f: F, way: Way): (i: number) => Vec {
  const ring = f.fight.ring!;
  const mid = middle(f);
  const wall = ring.r - RIDER_R;
  const start = Math.atan2(f.body.pos.y - ring.y, f.body.pos.x - ring.x);
  switch (way) {
    case 'stands still in the ring\'s middle': return () => mid;
    case 'stands at the ring\'s wall, across from where it starts': return () => at(mid, start + Math.PI, wall);
    case 'stands at the ring\'s wall, a quarter round from where it starts': return () => at(mid, start + Math.PI / 2, wall);
    case 'presses it to the wall from the middle\'s side': return () => {
      // Between it and the middle, nearer than the near end of its band and no nearer than it flees within:
      // it backs off at Walk, to the wall. On a data set that names no band the rider stands by it.
      const near = f.kit.keepFromL === null ? RIDER_R + f.body.radius : (f.kit.keepFromL + (f.kit.fleeL ?? f.kit.keepFromL)) / 2;
      const out = far(f.body.pos, mid);
      if (out <= near) return mid;
      return { x: f.body.pos.x + ((mid.x - f.body.pos.x) / out) * near, y: f.body.pos.y + ((mid.y - f.body.pos.y) / out) * near };
    };
    case 'circles the ring\'s middle by the wall, at the ride speed': return (i) => at(mid, start + Math.PI + (i * RIDE_LS) / wall / data.stepHz, wall);
  }
}

/** A Powder Ring as it locked: its kegs' middles and where the Bombardier stood on that tick. */
interface Plus {
  loop: number;
  tick: number;
  stood: Vec;
  kegs: Vec[];
}

interface Ride {
  rings: Plus[];
  /** The attacks in the order their first mark locked, loop by loop. */
  order: BombardierAttack[][];
  /** The longest stride of a tick in which no Great Barrel ran, in L. */
  stride: number;
  /** The ticks it moved while a Powder Ring's tell or strike stood. */
  movedInRing: number;
}

/** Ride the role alone for so many loops; `put` gives the rider's place before each tick. */
function ride(f: F, put: (i: number) => Vec, loops = LOOPS, each?: (i: number) => void): Ride {
  const out: Ride = { rings: [], order: [], stride: 0, movedInRing: 0 };
  const seen = new Set<number>();
  // Long enough for the loops asked: a limit of the test, no number of the game.
  const cap = (loops + 1) * f.ctx.ticks(data.number('level_length_s'));
  for (let i = 0; i < cap && own(f).loop < loops; i += 1) {
    rideTo(f, put(i));
    f.body.hp = f.body.maxHp;
    each?.(i);
    const before = { x: f.body.pos.x, y: f.body.pos.y };
    const was = { phase: own(f).phase, attack: own(f).attack };
    tick(f);
    const o = own(f);
    const moved = far(before, f.body.pos);
    if (o.attack !== 'barrel' && was.attack !== 'barrel') out.stride = Math.max(out.stride, moved);
    if (was.attack === 'ring' && o.attack === 'ring' && (o.phase === 'tell' || o.phase === 'strike') && moved > 0) out.movedInRing += 1;
    const fresh = o.blasts.filter((b) => !seen.has(b.id));
    for (const b of fresh) seen.add(b.id);
    const loop = (out.order[o.loop] ??= []);
    for (const b of fresh) if (loop[loop.length - 1] !== b.attack) loop.push(b.attack);
    const kegs = fresh.filter((b) => b.attack === 'ring');
    if (kegs.length > 0) out.rings.push({ loop: o.loop, tick: f.state.clock.tick, stood: { x: f.body.pos.x, y: f.body.pos.y }, kegs: kegs.map((b) => ({ x: b.x, y: b.y })) });
    void was.phase;
  }
  return out;
}

/** The farthest keg's middle of a ride from the ring's middle, in L; nought where no Powder Ring locked. */
const farthest = (f: F, r: Ride): number => Math.max(0, ...r.rings.flatMap((p) => p.kegs.map((k) => far(k, middle(f)))));

describe('the kegs of the Powder Ring lie inside a locked ring (ENEMIES-bosses.md l.397, l.127; the lead\'s row of Dec 6, 2026, 4:52 PM MT)', () => {
  it('THE ROW: with the ring locked, every Powder Ring keg\'s middle lies inside the wall\'s inner face, whatever the rider does, on both forms', () => {
    for (const strong of [false, true]) {
      for (const way of WAYS) {
        const f = plain(strong);
        expect(f.fight.ring!.locked, 'the fixture\'s ring is locked').toBe(true);
        const r = ride(f, putOf(f, way));
        const what = `${strong ? 'the stronger form' : 'the first form'}, the rider who ${way}`;
        console.log(`POWDER RING, ${what}: ${r.rings.length} Powder Rings in ${LOOPS} loops; the farthest keg's middle ${farthest(f, r).toFixed(2)} L from the middle of a ring of ${f.fight.ring!.r} L; `
          + `it stood ${r.rings.map((p) => far(p.stood, middle(f)).toFixed(2)).join(', ')} L from the middle when it told`);
        expect(r.rings.length, what).toBeGreaterThanOrEqual(LOOPS - 1);
        for (const p of r.rings) for (const k of p.kegs) expect(far(k, middle(f)), `${what}, loop ${p.loop}, tick ${p.tick}`).toBeLessThanOrEqual(f.fight.ring!.r + HAIR);
      }
    }
  });

  it('the same with every land\'s signature on, as the game makes the role: in the eight lands it tells from no farther out than the ruling\'s length, whatever the rider does, and the kegs of the card\'s plus lie inside', () => {
    for (const land of LANDS) {
      for (const way of WAYS) {
        const f = signed(false, land);
        const r = ride(f, putOf(f, way));
        const what = `land ${land}, the rider who ${way}`;
        console.log(`POWDER RING, signed, ${what}: ${r.rings.length} Powder Rings, ${r.rings.reduce((n, p) => n + p.kegs.length, 0)} rings of the attack; the farthest ${farthest(f, r).toFixed(2)} L from the middle of a ring of ${f.fight.ring!.r} L; `
          + `it stood ${r.rings.map((p) => far(p.stood, middle(f)).toFixed(2)).join(', ')} L from the middle when it told`);
        expect(r.rings.length, what).toBeGreaterThan(0);
        // The walk is as ruled under every signature, the Crossfire among them: the body the role walks stood no farther out than the ring's radius less the card's length when its ring locked.
        for (const p of r.rings) expect(far(p.stood, middle(f)), `${what}, loop ${p.loop}, tick ${p.tick}: where it stood`).toBeLessThanOrEqual(reach(f) + HAIR);
        // Where the land's card lays the plus round another body (the Citadel's, round the Hammer Warden: LA6-ashen-citadel.md l.76), the kegs are held as in every land, against all five riders, since the signature draws that body in before its Slam (OWED O1851, src/sim/boss/bombardier-la6.ts, SIGNS B's cure 6597d102).
        for (const p of r.rings) for (const k of p.kegs) expect(far(k, middle(f)), `${what}, loop ${p.loop}, tick ${p.tick}`).toBeLessThanOrEqual(f.fight.ring!.r + HAIR);
      }
    }
  });

  // The Citadel's Slam, laid round the Hammer Warden (LA6-ashen-citadel.md l.76 "at 2.5 L around Hammer
  // Warden"), who walks at the knight: it stood here as a todo, not held, until the signature's own cure (OWED
  // O1851: the Hammer Warden is drawn in before the Slam). It is held in the test above, with no land and no
  // rider left out; that land's rides alone, by name:
  it('the Citadel\'s Slam, laid round the Hammer Warden: its kegs lie inside a locked ring against a knight who stands at the wall, who circles by it, who presses it to the wall and who stands in the middle (l.127)', () => {
    for (const way of WAYS) {
      const f = signed(false, ROUND_ANOTHER);
      const r = ride(f, putOf(f, way));
      const what = `land ${ROUND_ANOTHER}, the rider who ${way}`;
      expect(r.rings.length, what).toBeGreaterThan(0);
      for (const p of r.rings) {
        expect(p.kegs.length, `${what}, loop ${p.loop}, tick ${p.tick}`).toBeGreaterThan(0);
        for (const k of p.kegs) expect(far(k, middle(f)), `${what}, loop ${p.loop}, tick ${p.tick}`).toBeLessThanOrEqual(f.fight.ring!.r + HAIR);
      }
    }
  });

  it('the plus stays whole and its middle is the Bombardier\'s own: the card\'s count of rings, each the card\'s length from where it stands, and it stands no farther out than the ring\'s radius less that length', () => {
    for (const way of WAYS) {
      const f = plain();
      const r = ride(f, putOf(f, way));
      expect(r.rings.length, way).toBeGreaterThan(0);
      for (const p of r.rings) {
        expect(p.kegs.length, way).toBe(f.kit.ring.count);
        for (const k of p.kegs) expect(Math.abs(far(k, p.stood) - f.kit.ring.awayL), way).toBeLessThanOrEqual(HAIR);
        expect(far(p.stood, middle(f)), way).toBeLessThanOrEqual(reach(f) + HAIR);
      }
      // "it cowers there" (l.397): it stands still from the tell to the strike's end.
      expect(r.movedInRing, way).toBe(0);
    }
  });

  it('it walks in at Walk and no faster, straight toward the ring\'s middle, and stops within a stride of the length the ruling names', () => {
    const f = plain();
    // No ride of its own but the walk in: the band and the flight are off, so it stands by the wall where the
    // fixture laid it until the ring's turn comes.
    Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null });
    const mid = middle(f);
    const stride = f.kit.walkLs / data.stepHz;
    const from = { x: f.body.pos.x, y: f.body.pos.y };
    expect(far(from, mid), 'the fixture lays it farther out than the ruling lets it tell').toBeGreaterThan(reach(f));
    const r = ride(f, () => mid, 1);
    expect(r.rings.length).toBe(1);
    const stood = r.rings[0]!.stood;
    expect(r.stride).toBeLessThanOrEqual(stride + HAIR);
    // Near enough, and no more than a stride nearer than it had to come.
    expect(far(stood, mid)).toBeLessThanOrEqual(reach(f) + HAIR);
    expect(far(stood, mid)).toBeGreaterThan(reach(f) - stride - HAIR);
    // Straight toward the middle: it stands on the line from where it stood to the middle.
    expect(far(from, stood) + far(stood, mid)).toBeCloseTo(far(from, mid), 6);
  });

  it('where it stands near enough when its rest ends it tells on that tick: the rest before a Powder Ring is the kit\'s own and no longer', () => {
    const f = plain();
    Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null });
    const mid = middle(f);
    // Laid inside the length by the test's hand.
    const spot = at(mid, 0, reach(f) / 2);
    f.body.pos.x = spot.x;
    f.body.pos.y = spot.y;
    let rested = 0;
    let last = '';
    const r = ride(f, () => mid, 1, () => {
      const o = own(f);
      // The rest before the ring: the step of the attack before it, in its rest.
      if (o.phase === 'rest' && last === 'roll') rested += 1;
      if (o.attack !== '') last = o.attack;
    });
    expect(r.rings.length).toBe(1);
    expect(far(r.rings[0]!.stood, spot)).toBeLessThanOrEqual(HAIR);
    expect(rested).toBe(f.ctx.ticks(f.kit.restS));
  });

  it('the loop\'s order stands (l.395 "last of the loop"; l.406 on the stronger form): the walk in moves no attack', () => {
    for (const strong of [false, true]) {
      const f = plain(strong);
      const r = ride(f, putOf(f, 'presses it to the wall from the middle\'s side'));
      const want: BombardierAttack[] = strong ? ['lob', 'roll', 'ring', 'barrel'] : ['lob', 'roll', 'ring'];
      for (let loop = 0; loop < LOOPS; loop += 1) expect(r.order[loop], `${strong ? 'stronger' : 'first'} form, loop ${loop}`).toEqual(want);
    }
  });

  it('a ring that is not locked draws nothing in: it tells from where it stands, as before the ruling ("with the ring locked")', () => {
    const f = plain();
    Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null });
    f.fight.ring!.locked = false;
    const from = { x: f.body.pos.x, y: f.body.pos.y };
    const r = ride(f, () => middle(f), 1);
    expect(r.rings.length).toBe(1);
    expect(far(r.rings[0]!.stood, from)).toBeLessThanOrEqual(HAIR);
  });

  it('a walk that never arrives ends in the plain attack (l.144, l.145), and the loop goes on: a Bombardier that cannot move lays no Powder Ring outside and does not stand for ever', () => {
    const f = plain();
    Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null });
    const mid = middle(f);
    // Held to its place by the test's hand: the share of its speed is nought on every tick (Enemy.slowMult).
    const r = ride(f, () => mid, 2, () => { f.body.slowMult = 0; });
    expect(own(f).loop, 'the loops went on').toBe(2);
    expect(r.rings.length).toBe(0);
    // In the Powder Ring's place of each loop a Keg Lob was thrown.
    for (let loop = 0; loop < 2; loop += 1) expect(r.order[loop], `loop ${loop}`).toEqual(['lob', 'roll', 'lob']);
  });

  it('the walk is the rest before the ring going on: the phase rest, the place before the ring\'s, no attack named, and the joint of the ring asked after it', () => {
    const asked: { next: string; tick: number }[] = [];
    const f = seamed({ beat: (state, _c, _f, _b, at_) => { asked.push({ next: at_.next, tick: state.clock.tick }); return null; } });
    const mid = middle(f);
    // The strides of the walk: the ticks it moved in the rest before the ring (this kit rides nowhere else).
    let walked = 0;
    let lastWalk = -1;
    let was: { at: Vec; rest: boolean } | null = null;
    const r = ride(f, () => mid, 1, () => {
      if (was !== null && was.rest && far(was.at, f.body.pos) > 0) walked += 1;
      was = { at: { x: f.body.pos.x, y: f.body.pos.y }, rest: own(f).phase === 'rest' && own(f).step === RING_STEP - 1 };
      if (!walking(f)) return;
      lastWalk = f.state.clock.tick;
      expect(own(f)).toMatchObject({ phase: 'rest', attack: '', step: RING_STEP - 1 });
      expect(f.fight.open).toBe(false);
      expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.attack === f.kit.ring.name && h.phase !== 'spent')).toEqual([]);
    });
    expect(r.rings.length).toBe(1);
    expect(walked).toBeGreaterThan(0);
    // As many strides as the way in asks, and no tick more.
    const way = f.fight.ring!.r - f.body.radius - reach(f);
    expect(walked).toBe(Math.ceil((way - HAIR) / (f.kit.walkLs / data.stepHz)));
    const ring = asked.filter((a) => a.next === 'ring');
    expect(ring).toHaveLength(1);
    expect(ring[0]!.tick).toBeGreaterThan(lastWalk);
    expect(ring[0]!.tick).toBe(r.rings[0]!.tick);
  });

  it('a Freeze holds the walk as it holds a rest (LR67): it stands for the held ticks, walks on, and tells from inside', () => {
    const f = plain();
    Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null });
    const mid = middle(f);
    /** The held ticks: the test's own. */
    const HOLD = 9;
    let frozenAt = -1;
    let stoodAt: Vec | null = null;
    let heldTicks = 0;
    const r = ride(f, () => mid, 1, () => {
      if (frozenAt < 0 && walking(f)) {
        frozenAt = f.state.clock.tick;
        f.body.stunUntil = f.state.clock.tick + 1 + HOLD;
        stoodAt = { x: f.body.pos.x, y: f.body.pos.y };
        return;
      }
      if (frozenAt >= 0 && f.state.clock.tick > frozenAt && f.state.clock.tick <= frozenAt + HOLD) {
        heldTicks += 1;
        expect(far(f.body.pos, stoodAt!), `tick ${f.state.clock.tick}`).toBe(0);
        expect(own(f).phase).toBe('rest');
      }
    });
    expect(frozenAt).toBeGreaterThan(0);
    expect(heldTicks).toBe(HOLD);
    expect(r.rings.length).toBe(1);
    for (const k of r.rings[0]!.kegs) expect(far(k, mid)).toBeLessThanOrEqual(f.fight.ring!.r + HAIR);
  });

  it('a stand that took the rest\'s place before the ring (a stagger in that rest): it walks in after the stand, then tells, and the ring\'s joint is asked once', () => {
    const asked: string[] = [];
    let staggered = 0;
    const f = seamed({
      beat: (_s, _c, _f, _b, at_) => { asked.push(at_.next); return null; },
      staggers: (_s, _c, fight) => {
        const o = bombardierOwn(fight);
        if (staggered > 0 || o.phase !== 'rest' || o.step !== RING_STEP - 1) return null;
        staggered += 1;
        return { openS: OPEN_S };
      },
    });
    const mid = middle(f);
    let walked = 0;
    const r = ride(f, () => mid, 1, () => { if (walking(f)) walked += 1; });
    expect(staggered).toBe(1);
    expect(walked).toBeGreaterThan(0);
    expect(r.rings.length).toBe(1);
    for (const k of r.rings[0]!.kegs) expect(far(k, mid)).toBeLessThanOrEqual(f.fight.ring!.r + HAIR);
    expect(asked.filter((a) => a === 'ring')).toHaveLength(1);
    expect(r.order[0]).toEqual(['lob', 'roll', 'ring']);
  });

  it('a stand that breaks into that walk: when it is over the walk goes on, the ring is told from inside, and its joint is asked no second time', () => {
    const asked: string[] = [];
    let staggered = 0;
    let walkedBefore = 0;
    const f = seamed({
      beat: (_s, _c, _f, _b, at_) => { asked.push(at_.next); return null; },
      staggers: (state, _c, fight, body) => {
        const o = bombardierOwn(fight);
        if (o.phase !== 'rest' || o.step !== RING_STEP - 1) return null;
        // Once in the rest's own time, and once more on the third tick of the walk that follows the first stand.
        if (staggered === 0 && state.clock.tick < o.until) {
          staggered = 1;
          return { openS: OPEN_S };
        }
        if (staggered === 1 && state.clock.tick >= o.until && Math.hypot(body.pos.x - fight.ring!.x, body.pos.y - fight.ring!.y) > fight.ring!.r - f.kit.ring.awayL) {
          walkedBefore += 1;
          if (walkedBefore < 3) return null;
          staggered = 2;
          return { openS: OPEN_S };
        }
        return null;
      },
    });
    const mid = middle(f);
    const r = ride(f, () => mid, 1);
    expect(staggered).toBe(2);
    expect(r.rings.length).toBe(1);
    for (const k of r.rings[0]!.kegs) expect(far(k, mid)).toBeLessThanOrEqual(f.fight.ring!.r + HAIR);
    expect(asked.filter((a) => a === 'ring')).toHaveLength(1);
    expect(r.order[0]).toEqual(['lob', 'roll', 'ring']);
  });

  it('a stand `before` the ring at a place by the wall: it comes there, stands, walks in again and tells from inside; `before` is asked as a stand asks it, twice', () => {
    let before = 0;
    let stood = false;
    /** The place by the wall the stand is at: a quarter round from where the fixture lays it. */
    const byWall = (ring: { x: number; y: number; r: number }, bodyR: number): Vec => at(ring, Math.PI / 2, ring.r - bodyR);
    const f = seamed({
      before: (_s, _c, fight, body, attack) => {
        if (attack !== 'ring') return null;
        before += 1;
        if (stood) return null;
        stood = true;
        return { at: byWall(fight.ring!, body.radius), openS: OPEN_S };
      },
    });
    const mid = middle(f);
    let cameThere = false;
    const r = ride(f, () => mid, 1, () => { if (far(f.body.pos, byWall(f.fight.ring!, f.body.radius)) <= HAIR) cameThere = true; });
    expect(cameThere, 'it came to the place by the wall').toBe(true);
    expect(before).toBe(2);
    expect(r.rings.length).toBe(1);
    for (const k of r.rings[0]!.kegs) expect(far(k, mid)).toBeLessThanOrEqual(f.fight.ring!.r + HAIR);
    expect(far(r.rings[0]!.stood, mid)).toBeLessThanOrEqual(reach(f) + HAIR);
  });
});
