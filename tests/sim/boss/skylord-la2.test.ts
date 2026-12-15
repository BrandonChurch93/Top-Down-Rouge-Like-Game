// Bare-Wing Volley, the signature of the Hollowmoon Owl (game-plan/boss-cards/LA2-blackwood-weald.md l.112 to
// l.117): one describe a line of its card, Sees, Happens, Can do, Never, and the stronger form's line. Every
// expected number is read from the data by its name, never from the role's kit or the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, on the role's own fixture of the Weald, to
// prove each answer; and the Owl's whole loop run through the role (the last describes), to prove the
// answers are played.
import { describe, expect, it, vi } from 'vitest';
import { TAU } from '../../../src/core/math';
import { kitCardNumber } from '../../../src/data/index';
import type { EnemyHit } from '../../../src/sim/contract/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { BARE_WING_VOLLEY, BARE_WING_VOLLEY_KEY, bareWingVolley, volleyOwn } from '../../../src/sim/boss/skylord-la2';
import type { Beat, BeatNow, Joint } from '../../../src/sim/boss/role';
import { at, inside, phaseLog, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { TEST_WEAPON, momentOf, moments, radians } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT, by J2's mail of 4:35 AM MT: no test
 * file stands on vitest's own 5,000). These tests ride the role's fixture, not the real loop, and read no
 * carried file; a loaded whole run has made such files many times slower. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<SkylordKit>;
type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
type P = { x: number; y: number };

const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const QUARTER = TAU / 4;
/** The Weald. */
const LAND = bareWingVolley().land;

/** The Owl: the Skylord's role with the Weald's signature, its state laid as the role's begin will lay it. */
function owl(strong = false) {
  const sign = bareWingVolley();
  const f: F = roleFixture((frame) => skylord(frame, [sign]), 'Skylord', strong, LAND);
  f.answer = () => true;
  const seams = sign.seams;
  return {
    f,
    sign,
    beat: (joint: Joint) => seams.beat!(f.state, f.ctx, f.fight, f.body, joint),
    tick: (now: BeatNow) => seams.beatTick!(f.state, f.ctx, f.fight, f.body, now),
    // `blow`: the hit itself, the last word of the seam (beat.ts, BeatSeams.hit); absent where the frame hands none.
    hit: (now: BeatNow | null, blow?: EnemyHit) => seams.hit!(f.state, f.ctx, f.fight, f.body, f.body.maxHp / f.body.maxHp, now, blow),
  };
}
type Owl = ReturnType<typeof owl>;

/** The joint at the perch of the nth Swoop of a loop, and the joint at the perch of a Cross Swoop. */
const perchOf = (nth: number): Joint => ({ next: 'perch', last: 'swoop', nth, step: nth, loop: 0 });
const crossPerch = (nth: number): Joint => ({ next: 'perch', last: 'cross', nth, step: nth, loop: 0 });
/** The beat under way, in one of its phases. */
const now = (o: Owl, phase: BeatNow['phase'], name = BARE_WING_VOLLEY): BeatNow => {
  const t = o.f.state.clock.tick;
  return { name, phase, from: t, until: t + 1, began: t };
};

/** The Owl stands at a perch: the kit's length inside the ring wall, round the ring by an angle. */
function perchAt(o: Owl, angle: number): void {
  const ring = o.f.fight.ring!;
  const p = at(ring, angle, ring.r - o.f.kit.insideL);
  o.f.body.pos.x = p.x;
  o.f.body.pos.y = p.y;
}
/** The volley at the second Swoop's perch. */
function volley(o: Owl, angle = 0): Beat {
  perchAt(o, angle);
  const beat = o.beat(perchOf(2));
  expect(beat).not.toBeNull();
  return beat!;
}
const lines = (beat: Beat): Capsule[] => beat.marks.map((m) => m.shape as Capsule);
/** The angle of a line from the way the Owl faces, to its left as a positive angle, in (-half a turn, half a turn]. */
function fromFacing(line: Capsule, face: number): number {
  const a = Math.atan2(line.y1 - line.y0, line.x1 - line.x0);
  let d = face - a;
  while (d > TAU / 2) d -= TAU;
  while (d <= -TAU / 2) d += TAU;
  return d;
}
/** A place seen from the Owl: an angle to its left of the way it faces, and how far. */
const seen = (o: Owl, leftBy: number, away: number): P => at(o.f.body.pos, volleyOwn(o.f.fight).face - leftBy, away);
/** A weapon's hit on the Owl as the frame hands it: with no place and no kind, as a hit made before contract 2. */
const bare = (o: Owl): EnemyHit => ({ enemyId: o.f.body.id, amount: o.f.body.maxHp / o.f.body.maxHp, weapon: TEST_WEAPON, crit: false });
/** A direct hit that comes from a place on the ground (EnemyHit.from, contract 2: a body of a weapon that flies or turns on its own). */
const blowFrom = (o: Owl, from: P): EnemyHit => ({ ...bare(o), kind: 'direct', from });
/** The perches the tests stand it on: round the ring by these shares of a turn. */
const PERCHES = [0, TAU / 8, TAU / 3, (TAU * 3) / 4];

describe('Bare-Wing Volley, Sees (LA2 l.113)', () => {
  it('only at the second Swoop\'s perch: no other joint of the loop gives the volley', () => {
    const o = owl();
    perchAt(o, 0);
    expect(o.beat(perchOf(1))).toBeNull();
    for (const next of ['drop', 'swoop', 'call', 'cross', 'flight', 'recovery', 'rest', 'opening']) {
      expect(o.beat({ next, last: 'swoop', nth: 2, step: 0, loop: 0 }), next).toBeNull();
    }
    const beat = o.beat(perchOf(2))!;
    expect(beat.name).toBe('Bare-Wing Volley');
    // In the perch's place, and the marks are the Owl's own.
    expect(beat.instead).toBe(true);
    expect(beat.by).toBe(o.f.body.id);
    expect(o.sign.land).toBe(2);
    expect(o.sign.role).toBe('Skylord');
    expect(o.sign.key).toBe(BARE_WING_VOLLEY_KEY);
  });

  it.each(PERCHES)('perched %f round the ring it looks straight out at the ring\'s centre', (angle) => {
    const o = owl();
    const beat = volley(o, angle);
    const ring = o.f.fight.ring!;
    const face = volleyOwn(o.f.fight).face;
    expect(beat.face).toBe(face);
    expect(far(at(o.f.body.pos, face, far(o.f.body.pos, ring)), ring)).toBeCloseTo(0, 9);
  });

  it.each(PERCHES)('perched %f round the ring: owl.feather.count lines, half from each wing, the middle one square to its facing and the others owl.feather.bank_step_deg before and behind it', (angle) => {
    const o = owl();
    const beat = volley(o, angle);
    const step = radians(n(o.f, 'owl.feather.bank_step_deg'));
    const count = n(o.f, 'owl.feather.count');
    expect(beat.marks).toHaveLength(count);
    const angles = lines(beat).map((l) => fromFacing(l, volleyOwn(o.f.fight).face)).sort((a, b) => a - b);
    const aSide = count / 2;
    const one = Array.from({ length: aSide }, (_, k) => QUARTER + (k - (aSide - 1) / 2) * step);
    const want = [...one.map((a) => -a), ...one].sort((a, b) => a - b);
    expect(angles).toHaveLength(want.length);
    angles.forEach((a, k) => expect(a).toBeCloseTo(want[k]!, 9));
    // As many to its left as to its right.
    expect(angles.filter((a) => a > 0)).toHaveLength(aSide);
    expect(angles.filter((a) => a < 0)).toHaveLength(aSide);
  });

  it('each line is owl.feather.width_L wide and runs from the edge of its body to the ring wall', () => {
    const o = owl();
    for (const angle of PERCHES) {
      const beat = volley(o, angle);
      const ring = o.f.fight.ring!;
      for (const l of lines(beat)) {
        expect(l.kind).toBe('capsule');
        expect(l.r * 2).toBe(n(o.f, 'owl.feather.width_L'));
        expect(far({ x: l.x0, y: l.y0 }, o.f.body.pos)).toBeCloseTo(o.f.body.radius, 9);
        expect(far({ x: l.x1, y: l.y1 }, ring)).toBeCloseTo(ring.r, 9);
      }
    }
  });

  it('the front is clear: a wedge of twice a quarter turn less the step, toward the ring\'s centre, holds no line', () => {
    const o = owl();
    for (const angle of PERCHES) {
      const beat = volley(o, angle);
      const ring = o.f.fight.ring!;
      const step = radians(n(o.f, 'owl.feather.bank_step_deg'));
      // The nearest line to the front flies at a quarter turn less the step; a rider's body clear of its
      // half width, inside that, is in no line. Tried across the wedge and along it.
      const clear = n(o.f, 'owl.feather.width_L') / 2 + n(o.f, 'rider_body_radius_L');
      const wedge = QUARTER - step;
      for (const share of [-1, -1 / 2, 0, 1 / 2, 1]) {
        for (const away of [o.f.body.radius + clear * 2, ring.r / 2, ring.r]) {
          const edge = Math.asin(Math.min(1, clear / away));
          const p = seen(o, share * Math.max(0, wedge - edge), away);
          if (far(p, ring) > ring.r) continue;
          for (const l of lines(beat)) expect(inside(l, p), `a line holds a place ${share} of the wedge, ${away} L out`).toBe(false);
        }
      }
      // And a place square to its facing, on either side, is in a line.
      for (const side of [1, -1]) {
        const p = seen(o, side * QUARTER, o.f.body.radius + clear * 2);
        expect(lines(beat).filter((l) => inside(l, p))).toHaveLength(1);
      }
    }
  });

  it('the feather rattle lasts owl.feather.tell_s (the role adds the first loop\'s extension)', () => {
    const o = owl();
    expect(volley(o).tellS).toBe(n(o.f, 'owl.feather.tell_s'));
  });
});

describe('Bare-Wing Volley, Happens (LA2 l.114)', () => {
  it('one hit beat: every line is a Hit, live for owl.feather.travel_s, under one name (the shared grace of one attack)', () => {
    const o = owl();
    const beat = volley(o);
    for (const m of beat.marks) expect(m.class).toBe('Hit');
    expect(beat.strikeS).toBe(n(o.f, 'owl.feather.travel_s'));
    expect(beat.clearOf).toBeNull();
    expect(beat.helpers).toBeNull();
  });
});

describe('Bare-Wing Volley, Can do (LA2 l.115)', () => {
  it('the wing stays stripped for owl.feather.counter_s after the quills finish', () => {
    const o = owl();
    expect(volley(o).recoveryS).toBe(n(o.f, 'owl.feather.counter_s'));
  });

  it('it is open for the kit\'s perch and no longer: what of the volley comes after the perch is not open', () => {
    const o = owl();
    const beat = volley(o);
    expect(beat.openS).toBe(kitCardNumber('S1', 'Recovery', 'time_s'));
    expect(beat.openS).toBe(o.f.kit.perchS);
  });

  it.each([[1, 'left'], [-1, 'right']] as const)('the stripped wing is the one on the rider\'s side of its facing line when the quills fly: %i, its %s', (side, _wing) => {
    const o = owl();
    volley(o);
    const ring = o.f.fight.ring!;
    // Through the tell no wing is stripped, wherever he rides.
    o.f.state.rider.pos = seen(o, -side * QUARTER, ring.r / 4);
    expect(o.tick(now(o, 'tell'))).toBeNull();
    expect(volleyOwn(o.f.fight).stripped).toBe(0);
    o.f.state.rider.pos = seen(o, side * (QUARTER / 2), ring.r / 4);
    expect(o.tick(now(o, 'strike'))).toBeNull();
    expect(volleyOwn(o.f.fight).stripped).toBe(side);
    // Settled when the quills fly: where he rides after does not move it.
    o.f.state.rider.pos = seen(o, -side * (QUARTER / 2), ring.r / 4);
    o.tick(now(o, 'strike'));
    o.tick(now(o, 'recovery'));
    expect(volleyOwn(o.f.fight).stripped).toBe(side);
  });

  it('a rider on its facing line when the quills fly strips the left wing', () => {
    const o = owl();
    volley(o);
    o.f.state.rider.pos = seen(o, 0, o.f.fight.ring!.r / 4);
    o.tick(now(o, 'strike'));
    expect(volleyOwn(o.f.fight).stripped).toBe(1);
  });

  it.each([1, -1])('a hit from the stripped side (%i) in the window drops it open for owl.feather.open_s from that hit', (side) => {
    const o = owl();
    volley(o);
    const away = o.f.fight.ring!.r / 4;
    o.f.state.rider.pos = seen(o, side * (QUARTER / 2), away);
    o.tick(now(o, 'strike'));
    o.tick(now(o, 'recovery'));
    const end = o.hit(now(o, 'recovery'));
    expect(end).toEqual({ openS: n(o.f, 'owl.feather.open_s'), coins: 0, skip: 0, slowTo: null });
  });

  // "A hit on that side" (l.115) is the side the BLOW falls on. The seam is told the hit with the place it comes
  // from (beat.ts, BeatSeams.hit; the keeper's row O2432), and the contract reads that place (hits.ts, hitOrigin).
  it.each([1, -1])('the side is the blow\'s, not the rider\'s: a hit that comes from the stripped side (%i) drops it open while he rides on the other side', (side) => {
    const o = owl();
    volley(o);
    const away = o.f.fight.ring!.r / 4;
    o.f.state.rider.pos = seen(o, side * (QUARTER / 2), away);
    o.tick(now(o, 'strike'));
    o.tick(now(o, 'recovery'));
    // He has crossed its facing line; what he threw comes in on the stripped side.
    o.f.state.rider.pos = seen(o, -side * (QUARTER / 2), away);
    const end = o.hit(now(o, 'recovery'), blowFrom(o, seen(o, side * (QUARTER / 2), away)));
    expect(end).toEqual({ openS: n(o.f, 'owl.feather.open_s'), coins: 0, skip: 0, slowTo: null });
  });

  it.each([1, -1])('a hit that comes from the other side earns nothing while he rides on the stripped side (%i), and does not spend the window', (side) => {
    const o = owl();
    volley(o);
    const away = o.f.fight.ring!.r / 4;
    o.f.state.rider.pos = seen(o, side * (QUARTER / 2), away);
    o.tick(now(o, 'strike'));
    o.tick(now(o, 'recovery'));
    expect(o.hit(now(o, 'recovery'), blowFrom(o, seen(o, -side * (QUARTER / 2), away)))).toBeNull();
    expect(volleyOwn(o.f.fight).stripped).toBe(side);
    expect(o.hit(now(o, 'recovery'), blowFrom(o, seen(o, side * (QUARTER / 2), away)))).not.toBeNull();
  });

  it('a strike that says its kind and has no place on the ground has no side: it earns nothing and does not spend the window', () => {
    const o = owl();
    volley(o);
    const away = o.f.fight.ring!.r / 4;
    o.f.state.rider.pos = seen(o, QUARTER / 2, away);
    o.tick(now(o, 'strike'));
    o.tick(now(o, 'recovery'));
    const stripped = volleyOwn(o.f.fight).stripped;
    expect(o.hit(now(o, 'recovery'), { ...bare(o), kind: 'direct' })).toBeNull();
    expect(volleyOwn(o.f.fight).stripped).toBe(stripped);
  });

  it('a hit that says neither a place nor a kind is read from where the rider is, as it was', () => {
    const o = owl();
    volley(o);
    const away = o.f.fight.ring!.r / 4;
    o.f.state.rider.pos = seen(o, QUARTER / 2, away);
    o.tick(now(o, 'strike'));
    o.tick(now(o, 'recovery'));
    expect(o.hit(now(o, 'recovery'), bare(o))).toEqual({ openS: n(o.f, 'owl.feather.open_s'), coins: 0, skip: 0, slowTo: null });
  });

  it('its state is plain data under its own key, and survives a save', () => {
    const o = owl();
    volley(o, TAU / 3);
    o.f.state.rider.pos = seen(o, QUARTER / 2, o.f.fight.ring!.r / 4);
    o.tick(now(o, 'strike'));
    const kept = o.f.fight.own[BARE_WING_VOLLEY_KEY];
    expect(JSON.parse(JSON.stringify(kept))).toEqual(kept);
    expect(Object.keys(kept as object).sort()).toEqual(['face', 'stripped']);
    for (const v of Object.values(kept as object)) expect(Object.is(v, -0)).toBe(false);
  });
});

describe('Bare-Wing Volley, Never (LA2 l.116)', () => {
  it('no dart during lane travel: a joint that is not a perch gives no volley, and the Swoop\'s own strike is no beat of this signature', () => {
    const o = owl();
    perchAt(o, 0);
    expect(o.beat({ next: 'strike', last: 'swoop', nth: 2, step: 0, loop: 0 })).toBeNull();
    // A hit while another beat, or none, is under way opens nothing.
    expect(o.hit(null)).toBeNull();
    expect(o.hit(now(o, 'recovery', 'Swoop'))).toBeNull();
    expect(o.tick(now(o, 'strike', 'Swoop'))).toBeNull();
    expect(volleyOwn(o.f.fight).stripped).toBe(0);
  });

  it('no hit from unmarked quills: what hurts is the marks the beat locks, and the seams lay no hazard themselves', () => {
    const o = owl();
    const before = o.f.state.hazards.length;
    const beat = volley(o);
    o.tick(now(o, 'tell'));
    o.tick(now(o, 'strike'));
    o.tick(now(o, 'recovery'));
    o.hit(now(o, 'recovery'));
    expect(o.f.state.hazards).toHaveLength(before);
    expect(beat.marks.every((m) => m.class !== null)).toBe(true);
  });

  it('a hit earns the opening only in the window on the stripped side: not in the tell, not while the quills fly, not from the other side, and not twice', () => {
    const o = owl();
    volley(o);
    const away = o.f.fight.ring!.r / 4;
    o.f.state.rider.pos = seen(o, QUARTER / 2, away);
    expect(o.hit(now(o, 'tell'))).toBeNull();
    o.tick(now(o, 'strike'));
    expect(o.hit(now(o, 'strike'))).toBeNull();
    // From the other side of the facing line.
    o.f.state.rider.pos = seen(o, -QUARTER / 2, away);
    expect(o.hit(now(o, 'recovery'))).toBeNull();
    o.f.state.rider.pos = seen(o, QUARTER / 2, away);
    expect(o.hit(now(o, 'recovery'))).not.toBeNull();
    expect(o.hit(now(o, 'recovery'))).toBeNull();
  });

  it('no volley of fewer quills: where a quill has no way to fly, standing on the ring wall itself, the perch is plain', () => {
    const o = owl();
    const ring = o.f.fight.ring!;
    const p = at(ring, 0, ring.r);
    o.f.body.pos.x = p.x;
    o.f.body.pos.y = p.y;
    expect(o.beat(perchOf(2))).toBeNull();
    perchAt(o, 0);
    expect(o.beat(perchOf(2))).not.toBeNull();
  });

  it('S4 has no darts: the perch after a Cross Swoop gives no volley', () => {
    const o = owl(true);
    perchAt(o, 0);
    expect(o.beat(crossPerch(1))).toBeNull();
    expect(o.beat(crossPerch(2))).toBeNull();
  });
});

describe('Bare-Wing Volley, the stronger form (LA2 l.117)', () => {
  it('"S4 above follows the second S1 perch": the stronger form\'s second Swoop perch gives the same volley, a new one each loop', () => {
    const o = owl(true);
    expect(skylordOwn(o.f.fight).strong).toBe(true);
    const first = volley(o, TAU / 8);
    o.f.state.rider.pos = seen(o, QUARTER / 2, o.f.fight.ring!.r / 4);
    o.tick(now(o, 'strike'));
    expect(volleyOwn(o.f.fight).stripped).toBe(1);
    // The next loop's volley starts with no wing stripped.
    const second = o.beat({ ...perchOf(2), loop: 1 })!;
    expect(volleyOwn(o.f.fight).stripped).toBe(0);
    expect(second.marks).toHaveLength(first.marks.length);
  });
});

describe('Bare-Wing Volley, through the role', () => {
  const bag = (o: Owl) => skylordOwn(o.f.fight);
  const inBeat = (o: Owl) => bag(o).phase === 'beat' && bag(o).attack === BARE_WING_VOLLEY;
  const quills = (o: Owl) => standing(o.f).filter((h) => h.attack === BARE_WING_VOLLEY);
  /** The Owl's loop run to the volley's first tick. */
  function atVolley(strong = false): Owl {
    const o = owl(strong);
    until(o.f, () => inBeat(o), 'the volley');
    return o;
  }

  it('the second Swoop\'s perch is the volley: the first Swoop perches plain, the second shows owl.feather.count Hit lines of the Owl\'s own for the rattle and the first loop\'s extension, then they fly for owl.feather.travel_s', () => {
    const o = owl();
    const log = phaseLog(o.f, () => inBeat(o));
    const swoops = log.filter((l) => l.attack === 'swoop' && l.phase === 'strike');
    expect(swoops).toHaveLength(2);
    expect(log.filter((l) => l.phase === 'perch')).toHaveLength(1);
    const lines = quills(o);
    expect(lines).toHaveLength(n(o.f, 'owl.feather.count'));
    for (const h of lines) {
      expect(h.class).toBe('Hit');
      expect(h.ownerId).toBe(o.f.body.id);
      expect(h.phase).toBe('tell');
    }
    const began = o.f.state.clock.tick;
    const tellS = n(o.f, 'owl.feather.tell_s') + n(o.f, 'boss_first_loop_extra_tell_s');
    until(o.f, () => quills(o).some((h) => h.phase === 'live'), 'the quills fly');
    expect(o.f.state.clock.tick - began).toBe(o.f.ctx.ticks(tellS));
    const flew = o.f.state.clock.tick;
    until(o.f, () => quills(o).length === 0, 'the quills finish');
    expect(o.f.state.clock.tick - flew).toBe(o.f.ctx.ticks(n(o.f, 'owl.feather.travel_s')));
    // The wing stays stripped for owl.feather.counter_s after them, and then the loop goes on.
    const done = o.f.state.clock.tick;
    until(o.f, () => !inBeat(o), 'the volley ends');
    expect(o.f.state.clock.tick - done).toBe(o.f.ctx.ticks(n(o.f, 'owl.feather.counter_s')));
  });

  it('it stands at its perch through the volley, facing the ring\'s centre', () => {
    const o = atVolley();
    const ring = o.f.fight.ring!;
    const stood = { ...o.f.body.pos };
    expect(far(stood, ring)).toBeCloseTo(ring.r - o.f.kit.insideL, 9);
    const face = volleyOwn(o.f.fight).face;
    expect(far(at(stood, face, far(stood, ring)), ring)).toBeCloseTo(0, 9);
    until(o.f, () => {
      if (inBeat(o)) expect(o.f.body.pos).toEqual(stood);
      return !inBeat(o);
    }, 'the volley ends');
  });

  it('a hit on the stripped side in the window drops it open for owl.feather.open_s from that hit; the same hit from the other side does not', () => {
    for (const [side, opens] of [[1, true], [-1, false]] as const) {
      const o = atVolley();
      const away = o.f.fight.ring!.r / 4;
      rideTo(o.f, seen(o, QUARTER / 2, away));
      until(o.f, () => quills(o).some((h) => h.phase === 'live'), 'the quills fly');
      until(o.f, () => quills(o).length === 0, 'the quills finish');
      expect(volleyOwn(o.f.fight).stripped).toBe(1);
      // Past the perch's own opening, still in the window.
      until(o.f, () => !o.f.fight.open, 'the perch\'s opening is over');
      expect(inBeat(o)).toBe(true);
      rideTo(o.f, seen(o, side * (QUARTER / 2), away));
      o.f.role.hit!(o.f.state, o.f.ctx, o.f.fight, o.f.body, o.f.body.maxHp / o.f.body.maxHp);
      tick(o.f);
      expect(o.f.fight.open, `a hit from side ${side}`).toBe(opens);
      if (!opens) continue;
      const from = o.f.state.clock.tick;
      until(o.f, () => !o.f.fight.open, 'the opening ends');
      expect(o.f.state.clock.tick - from + 1).toBe(o.f.ctx.ticks(n(o.f, 'owl.feather.open_s')));
    }
  });

  it('the stronger form plays it too, before its Cross Swoop', () => {
    const o = owl(true);
    const log = phaseLog(o.f, () => bag(o).attack === 'cross');
    const names = log.map((l) => l.attack);
    expect(names).toContain(BARE_WING_VOLLEY);
    expect(names.indexOf(BARE_WING_VOLLEY)).toBe(names.length - 1);
  });

  it('in another land the same Skylord plays its plain perch', () => {
    const sign = bareWingVolley();
    const f: F = roleFixture((frame) => skylord(frame, [sign]), 'Skylord');
    expect(f.state.meta.level.land).not.toBe(LAND);
    const log = phaseLog(f, () => skylordOwn(f.fight).loop >= 1);
    expect(log.some((l) => l.attack === BARE_WING_VOLLEY)).toBe(false);
  });
});

describe('the role with no signature handed in is unchanged', () => {
  it('the Weald\'s Skylord with no signature plays its plain kit: no volley, two plain perches', () => {
    const plain: F = roleFixture(skylord, 'Skylord', false, LAND);
    plain.answer = () => true;
    const log = phaseLog(plain, () => skylordOwn(plain.fight).loop >= 1);
    expect(log.some((l) => l.attack === BARE_WING_VOLLEY)).toBe(false);
    expect(log.filter((l) => l.phase === 'perch')).toHaveLength(2);
    // And with the volley handed in, the loop is the same but for the second perch.
    const o = owl();
    const withIt = phaseLog(o.f, () => skylordOwn(o.f.fight).loop >= 1);
    const key = (l: { attack: string; phase: string }) => `${l.attack}:${l.phase}`;
    const second = log.map(key).lastIndexOf(':perch');
    expect(withIt.map(key).filter((_, k) => k !== second)).toEqual(log.map(key).filter((_, k) => k !== second));
    expect(key(withIt[second]!)).toBe(`${BARE_WING_VOLLEY}:beat`);
  });
});

describe('Bare-Wing Volley, its moment said (src/sim/boss/beats.ts, rule 3 of the seam)', () => {
  const bag = (o: Owl) => skylordOwn(o.f.fight);
  const inBeat = (o: Owl) => bag(o).phase === 'beat' && bag(o).attack === BARE_WING_VOLLEY;
  const quills = (o: Owl) => standing(o.f).filter((h) => h.attack === BARE_WING_VOLLEY);
  /** The moment the data keys to the Owl whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
  const cue = (o: Owl, words: RegExp) => momentOf(o.f as unknown as BossFixture, words);
  const saidAt = (o: Owl, moment: string) => moments(o.f as unknown as BossFixture, moment).map((m) => m.tick);

  it('the quills fly: said once a volley, on the tick the lines go live, not in the rattle and not again while they fly or the wing is stripped', () => {
    const o = owl();
    const fly = cue(o, /quills streak down their lines/);
    until(o.f, () => inBeat(o), 'the volley');
    until(o.f, () => {
      if (quills(o).some((h) => h.phase === 'live')) return true;
      expect(saidAt(o, fly)).toEqual([]);
      return false;
    }, 'the quills fly');
    const flew = o.f.state.clock.tick;
    expect(saidAt(o, fly)).toEqual([flew]);
    until(o.f, () => !inBeat(o), 'the volley ends');
    expect(saidAt(o, fly)).toEqual([flew]);
    // The next loop's volley says it again, once.
    until(o.f, () => inBeat(o), 'the next volley');
    until(o.f, () => quills(o).some((h) => h.phase === 'live'), 'its quills fly');
    expect(saidAt(o, fly)).toEqual([flew, o.f.state.clock.tick]);
  });

  it('a beat of another name says nothing', () => {
    const o = owl();
    const fly = cue(o, /quills streak down their lines/);
    volley(o);
    o.tick(now(o, 'strike', BARE_WING_VOLLEY + BARE_WING_VOLLEY));
    expect(saidAt(o, fly)).toEqual([]);
  });
});
