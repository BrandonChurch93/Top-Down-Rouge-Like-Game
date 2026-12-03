// Broken Hunt Count, the signature of the Wolfmother Thane (game-plan/boss-cards/LA2-blackwood-weald.md l.139
// to l.144): one describe a line of its card, Sees, Happens, Can do, Never, and the stronger form's line.
// Every expected number is read from the data by its name, never from the signature's file.
//
// The role does not ask at the beat seams yet (asked of its owner Dec 3, 2026): these tests ask the
// signature's seams as the role will, on the role's own fixture and its own called guards.
import { describe, expect, it } from 'vitest';
import { TAU } from '../../../src/core/math';
import { enemyCardNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import type { Beat, BeatNow, Joint } from '../../../src/sim/boss/skylord-la2';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { BROKEN_HUNT_COUNT, BROKEN_HUNT_COUNT_KEY, brokenHuntCount, huntOwn } from '../../../src/sim/boss/warlord-la2';
import { at, phaseLog, rideTo, roleFixture, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<WarlordKit>;
type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
const CUT_IN = 'Cut-in, Pack Flanker';
const WOLF = 'Pack Flanker';
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);

/**
 * The Thane at the end of her Rallying Roar, her guards called, as many of them wolves as asked: the
 * role's own guards, the wolves told by the behaviour the bag holds for each.
 */
function thane(wolves: number, strong = false) {
  const sign = brokenHuntCount();
  const f: F = roleFixture((frame) => warlord(frame, [sign]), 'Warlord', strong);
  sign.seams.begin!(f.state, f.ctx, f.fight, f.body);
  untilPhase(f, 'recovery', 'roar');
  const bag = warlordOwn(f.fight);
  expect(bag.guards.length).toBeGreaterThanOrEqual(wolves);
  // The wolves first in her order, then the rest as guards of another behaviour.
  const other = bag.guards.find((g) => g.kind !== WOLF)?.kind ?? '';
  bag.guards.forEach((g, k) => (g.kind = k < wolves ? WOLF : other));
  const body = (id: number): Enemy => f.state.enemies.find((e) => e.id === id)!;
  const pack = bag.guards.filter((g) => g.kind === WOLF).map((g) => body(g.id));
  // Each wolf well inside the ring, apart from the others; the rider at the ring's middle.
  const ring = f.fight.ring!;
  pack.forEach((w, k) => {
    const p = at(ring, (TAU * k) / Math.max(1, pack.length), ring.r / 2);
    w.pos.x = p.x;
    w.pos.y = p.y;
  });
  rideTo(f, { x: ring.x, y: ring.y });
  const seams = sign.seams;
  const afterRoar = (next = 'reave'): Joint => ({ next, last: 'roar', nth: 1, step: 1, loop: bag.loop });
  const afterWolf = (next = 'reave'): Joint => ({ next, last: BROKEN_HUNT_COUNT, nth: 1, step: 1, loop: bag.loop });
  return {
    f,
    sign,
    pack,
    afterRoar,
    afterWolf,
    beat: (joint: Joint) => seams.beat!(f.state, f.ctx, f.fight, f.body, joint),
    hit: (now: BeatNow | null) => seams.hit!(f.state, f.ctx, f.fight, f.body, f.body.maxHp, now),
  };
}
type Thane = ReturnType<typeof thane>;
const now = (t: Thane, phase: BeatNow['phase'], name = BROKEN_HUNT_COUNT): BeatNow => {
  const tick = t.f.state.clock.tick;
  return { name, phase, from: tick, until: tick + 1, began: tick };
};
const lane = (beat: Beat): Capsule => beat.marks[0]!.shape as Capsule;
const far = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);

describe('Broken Hunt Count, Sees (LA2 l.140)', () => {
  it('after W2 the first wolf of her order shows its whole Cut-in lane, for wolfmother.hunt.tell_s (the role adds the first loop\'s extension)', () => {
    const t = thane(2);
    const beat = t.beat(t.afterRoar())!;
    expect(beat).not.toBeNull();
    expect(beat.name).toBe('Broken Hunt Count');
    expect(beat.by).toBe(t.pack[0]!.id);
    expect(beat.tellS).toBe(n(t.f, 'wolfmother.hunt.tell_s'));
    expect(beat.marks).toHaveLength(1);
    // Beside her own attacks, not in the place of one; she is not open for it, and it calls nobody.
    expect(beat.instead).toBe(false);
    expect(beat.openS).toBe(0);
    expect(beat.helpers).toBeNull();
    expect(t.sign.land).toBe(2);
    expect(t.sign.role).toBe('Warlord');
    expect(t.sign.key).toBe(BROKEN_HUNT_COUNT_KEY);
  });

  it('only after W2: no other joint of her loop starts the count', () => {
    const t = thane(2);
    for (const last of ['call', 'reave', 'muster', 'rest', '']) expect(t.beat({ ...t.afterRoar(), last }), last).toBeNull();
    // And a joint after a wolf's beat with no count started gives nothing.
    expect(t.beat(t.afterWolf())).toBeNull();
    expect(huntOwn(t.f.fight).counted).toEqual([]);
  });

  it('"in their attack order ... The successive cue starts only after the previous lane is clear of damage": the second wolf\'s lane comes at the joint after the first wolf\'s whole beat, and is the next wolf of her order', () => {
    const t = thane(2);
    const first = t.beat(t.afterRoar())!;
    const second = t.beat(t.afterWolf())!;
    expect(second).not.toBeNull();
    expect(first.by).toBe(t.pack[0]!.id);
    expect(second.by).toBe(t.pack[1]!.id);
    expect(huntOwn(t.f.fight).counted).toEqual([t.pack[0]!.id, t.pack[1]!.id]);
    // The order is her bag's, the order she called them in.
    const order = warlordOwn(t.f.fight).guards.filter((g) => g.kind === WOLF).map((g) => g.id);
    expect([first.by, second.by]).toEqual(order);
  });
});

describe('Broken Hunt Count, Happens (LA2 l.141)', () => {
  it('the plain Cut-in on the shown bearing: the regular lane\'s length and width from the wolf toward the rider, the Cut-in\'s travel, a Hit', () => {
    const t = thane(1);
    const wolf = t.pack[0]!;
    const rider = at(wolf.pos, TAU / 8, t.f.fight.ring!.r / 4);
    rideTo(t.f, rider);
    const beat = t.beat(t.afterRoar())!;
    const l = lane(beat);
    const long = enemyCardNumber(CUT_IN, 'Strike', 'long_L');
    expect(l.kind).toBe('capsule');
    expect(far(l.x0, l.y0, wolf.pos.x, wolf.pos.y)).toBeCloseTo(0, 9);
    expect(far(l.x0, l.y0, l.x1, l.y1)).toBeCloseTo(long, 9);
    expect(l.r * 2).toBe(enemyCardNumber(CUT_IN, 'Strike', 'wide_L'));
    // Toward the rider: the lane's far end is nearer him by the lane's whole length.
    const before = far(wolf.pos.x, wolf.pos.y, rider.x, rider.y);
    expect(far(l.x1, l.y1, rider.x, rider.y)).toBeCloseTo(Math.abs(before - long), 9);
    expect(beat.marks[0]!.class).toBe('Hit');
    expect(beat.strikeS).toBe(enemyCardNumber(CUT_IN, 'Strike', 'time_s'));
  });

  it('"hold the second wolf through the first wolf\'s whole ordinary recovery": each beat\'s recovery is the Cut-in\'s own', () => {
    const t = thane(2);
    expect(t.beat(t.afterRoar())!.recoveryS).toBe(enemyCardNumber(CUT_IN, 'Recovery', 'time_s'));
    expect(t.beat(t.afterWolf())!.recoveryS).toBe(enemyCardNumber(CUT_IN, 'Recovery', 'time_s'));
  });

  it('up to wolfmother.hunt.max_wolves wolves: with one more living wolf than that, the count ends at it', () => {
    const max = thane(0).f.data.number('wolfmother.hunt.max_wolves');
    const t = thane(max + 1);
    expect(t.pack).toHaveLength(max + 1);
    expect(t.beat(t.afterRoar())).not.toBeNull();
    for (let k = 1; k < max; k++) expect(t.beat(t.afterWolf()), `wolf ${k}`).not.toBeNull();
    expect(t.beat(t.afterWolf())).toBeNull();
    expect(huntOwn(t.f.fight).counted).toHaveLength(max);
  });

  it('already living wolves only: a guard of another behaviour is never counted, and the count calls nobody', () => {
    const t = thane(1);
    const enemies = t.f.state.enemies.length;
    expect(warlordOwn(t.f.fight).guards.length).toBeGreaterThan(t.pack.length);
    expect(t.beat(t.afterRoar())!.by).toBe(t.pack[0]!.id);
    expect(t.beat(t.afterWolf())).toBeNull();
    expect(t.f.state.enemies).toHaveLength(enemies);
  });

  it('a new count each Rallying Roar: the next loop\'s count starts again from the first wolf', () => {
    const t = thane(2);
    t.beat(t.afterRoar());
    t.beat(t.afterWolf());
    warlordOwn(t.f.fight).loop += 1;
    // A joint after a wolf's beat of the loop before gives nothing; the next roar's does.
    expect(t.beat(t.afterWolf())).toBeNull();
    expect(t.beat(t.afterRoar())!.by).toBe(t.pack[0]!.id);
  });
});

describe('Broken Hunt Count, Can do (LA2 l.142)', () => {
  it('struck in the first wolf\'s recovery she blanks the remaining count and is open for wolfmother.hunt.open_s', () => {
    const t = thane(2);
    t.beat(t.afterRoar());
    const end = t.hit(now(t, 'recovery'));
    expect(end).toEqual({ openS: n(t.f, 'wolfmother.hunt.open_s'), coins: 0, skip: 0, slowTo: null });
    expect(huntOwn(t.f.fight).blank).toBe(true);
    expect(t.beat(t.afterWolf())).toBeNull();
  });

  it('"The rider may also just dodge and let the count end": with no hit the second wolf lunges and the count ends by itself', () => {
    const t = thane(2);
    t.beat(t.afterRoar());
    expect(t.beat(t.afterWolf())).not.toBeNull();
    expect(huntOwn(t.f.fight).blank).toBe(false);
    expect(t.beat(t.afterWolf())).toBeNull();
  });

  it('its state is plain data under its own key, and survives a save', () => {
    const t = thane(2);
    t.beat(t.afterRoar());
    t.hit(now(t, 'recovery'));
    const kept = t.f.fight.own[BROKEN_HUNT_COUNT_KEY];
    expect(JSON.parse(JSON.stringify(kept))).toEqual(kept);
    expect(Object.keys(kept as object).sort()).toEqual(['blank', 'counted', 'loop']);
  });
});

describe('Broken Hunt Count, Never (LA2 l.143)', () => {
  it('no chain when no eligible wolf is alive: none called, all fallen, or gone', () => {
    expect(thane(0).beat(thane(0).afterRoar())).toBeNull();
    const dead = thane(2);
    for (const w of dead.pack) w.hp = 0;
    expect(dead.beat(dead.afterRoar())).toBeNull();
    const gone = thane(2);
    for (const w of gone.pack) w.gone = true;
    expect(gone.beat(gone.afterRoar())).toBeNull();
    // The first wolf fallen, the second leads the count.
    const one = thane(2);
    one.pack[0]!.hp = 0;
    expect(one.beat(one.afterRoar())!.by).toBe(one.pack[1]!.id);
  });

  it('no clipped warning: a wolf whose whole lane does not lie in the ring is not counted', () => {
    const t = thane(2);
    const ring = t.f.fight.ring!;
    const long = enemyCardNumber(CUT_IN, 'Strike', 'long_L');
    // The first wolf less than its lane's length inside the wall, the rider beyond it outward.
    const out = at(ring, 0, ring.r - long / 2);
    t.pack[0]!.pos.x = out.x;
    t.pack[0]!.pos.y = out.y;
    rideTo(t.f, at(ring, 0, ring.r));
    const beat = t.beat(t.afterRoar());
    expect(beat?.by ?? null).not.toBe(t.pack[0]!.id);
    if (beat) {
      const l = lane(beat);
      expect(far(l.x1, l.y1, ring.x, ring.y) + l.r).toBeLessThanOrEqual(ring.r);
    }
    expect(huntOwn(t.f.fight).counted).not.toContain(t.pack[0]!.id);
  });

  it('"A mark already shown runs normally rather than snapping to the rider": a shown lane stays where it was shown, and the next is aimed where he is then', () => {
    const t = thane(2);
    const first = t.beat(t.afterRoar())!;
    const shown = JSON.parse(JSON.stringify(first.marks));
    const ring = t.f.fight.ring!;
    rideTo(t.f, at(ring, TAU / 3, ring.r / 3));
    const second = t.beat(t.afterWolf())!;
    expect(first.marks).toEqual(shown);
    const l = lane(second);
    const rider = t.f.state.rider.pos;
    const w = t.pack[1]!.pos;
    const cross = (l.x1 - l.x0) * (rider.y - w.y) - (l.y1 - l.y0) * (rider.x - w.x);
    expect(cross).toBeCloseTo(0, 9);
  });

  it('a hit opens her only in the first wolf\'s recovery: not in a tell, not in a lunge, not in the second wolf\'s recovery, not twice, and not outside the count', () => {
    const t = thane(2);
    expect(t.hit(null)).toBeNull();
    t.beat(t.afterRoar());
    expect(t.hit(now(t, 'tell'))).toBeNull();
    expect(t.hit(now(t, 'strike'))).toBeNull();
    expect(t.hit(now(t, 'recovery', 'Rallying Roar'))).toBeNull();
    expect(t.hit(null)).toBeNull();
    const again = thane(2);
    again.beat(again.afterRoar());
    again.beat(again.afterWolf());
    expect(again.hit(now(again, 'recovery'))).toBeNull();
    expect(t.hit(now(t, 'recovery'))).not.toBeNull();
    expect(t.hit(now(t, 'recovery'))).toBeNull();
  });

  it('no bite of its own: the seams lay no hazard and move no wolf; what hurts is the lane the beat names', () => {
    const t = thane(2);
    const hazards = t.f.state.hazards.length;
    const places = t.pack.map((w) => ({ ...w.pos }));
    t.beat(t.afterRoar());
    t.hit(now(t, 'recovery'));
    expect(t.f.state.hazards).toHaveLength(hazards);
    expect(t.pack.map((w) => ({ ...w.pos }))).toEqual(places);
  });
});

describe('Broken Hunt Count, the stronger form (LA2 l.144)', () => {
  it('"W4 above follows W2 and any legal signature continuation": before W4 the count runs the same, wolf after wolf', () => {
    const t = thane(2, true);
    expect(warlordOwn(t.f.fight).strong).toBe(true);
    expect(t.beat(t.afterRoar('muster'))!.by).toBe(t.pack[0]!.id);
    expect(t.beat(t.afterWolf('muster'))!.by).toBe(t.pack[1]!.id);
    expect(t.beat(t.afterWolf('muster'))).toBeNull();
  });
});

describe('the role with no signature handed in is unchanged', () => {
  it('until the role asks at the beat seams, the Warlord with the count handed in plays its plain kit, phase for phase', () => {
    const sign = brokenHuntCount();
    const withIt: F = roleFixture((frame) => warlord(frame, [sign]), 'Warlord');
    const plain: F = roleFixture(warlord, 'Warlord');
    const a = phaseLog(withIt, () => warlordOwn(withIt.fight).loop >= 1);
    const b = phaseLog(plain, () => warlordOwn(plain.fight).loop >= 1);
    expect(a.length).toBeGreaterThan(0);
    expect(a).toEqual(b);
  });
});
