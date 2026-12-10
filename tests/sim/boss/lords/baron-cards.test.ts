// The Drowned Baron's six cards, one test a card and more, each from its warning to its strike and its
// recovery (game-plan/ENEMIES-lords.md l.217 to l.281). What a test expects is the plan's own line
// (plan-lords.ts) or a setting; the shapes are read the way step 10 reads them (inside, of the boss's tests).
import { describe, expect, it, vi } from 'vitest';
import { wholeOf } from '../../../../src/sim/contract/index';
import type { Enemy, Hazard, HazardShape, Shape, Vec } from '../../../../src/sim/contract/index';
import { lordOf } from '../../../../src/sim/boss/lords/index';
import type { CardCtx } from '../../../../src/sim/boss/lords/frame';
import { baronAnswer } from './baron-answers';
import { NEAR, at, enter, events, hazards, inside, kit, lordFixture, own, radians, rideRound, rideTo, tick, toPhase, until, view } from './helpers';
import type { LordFixture } from './helpers';
import { inRange, lasts, rawOf, toTell } from './lord-suite';
import { take } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const B1 = 'B1. Anchor Fall, The Drowned Baron';
const B2 = 'B2. Bog Gates, The Drowned Baron';
const B3 = 'B3. Mire Breath, The Drowned Baron';
const B4 = 'B4. Undertow Mooring, The Drowned Baron';
const B5 = 'B5. The Toll Returns, The Drowned Baron';
const B6 = 'B6. Empty Basin, The Drowned Baron';
const LAND = 3;
const QUARTER = Math.PI / 2;

const baron = (rider = false): LordFixture => lordFixture({ land: LAND, rider });
const ringOf = (f: LordFixture) => f.state.boss!.ring!;
const part = (f: LordFixture, name: string): Hazard | undefined => hazards(f).find((h) => h.own['part'] === name);
const marked = (f: LordFixture, p: Vec): boolean => hazards(f).some((h) => inside(h.shape, p));
const live = (f: LordFixture): Hazard[] => hazards(f).filter((h) => h.phase === 'live');
/** The tick of the strike under way, from 0, and its whole length. */
const strikeTick = (f: LordFixture): number => f.state.clock.tick - own(f).from;
const strikeTicks = (f: LordFixture): number => own(f).until - own(f).from;
const sector = (s: HazardShape): Shape & { kind: 'sector' } => {
  // What the shape is, its hole filled (CONTRACT 3C, wholeOf): no lord lays a shape with a hole.
  const whole = wholeOf(s);
  if (whole.kind !== 'sector') throw new Error(`a ${whole.kind} is no sector`);
  return whole;
};

/**
 * The hits of one card on a rider with the real rider's rules, who stands where `stand` says through the
 * card's tell and strike and answers every other card of the Baron.
 */
function hitsOf(card: string, phase: number, stand: (f: LordFixture, body: Enemy) => Vec): string[] {
  const f = baron(true);
  const body = enter(f);
  toPhase(f, phase);
  let seen = false;
  until(f, () => {
    const o = own(f);
    const busy = o.step === 'tell' || o.step === 'strike';
    if (busy && o.card === card && !o.fallback) {
      seen = true;
      // Once his marks are gone (spent by the hit, or by their own end) he stays where he is.
      if (hazards(f).length > 0) rideTo(f, stand(f, body));
    } else if (seen) return true;
    else if (busy) {
      const to = baronAnswer(f, o, body);
      if (to) rideTo(f, to);
    } else inRange(f);
    return false;
  }, `${card}'s recovery`);
  return events(f, 'riderHit').map((e) => `${e.attack}, ${e.class}`);
}

describe('B1 Anchor Fall', () => {
  const [within, ahead] = take(B1, 'When', '^Rider within NUM L, once per slot\\. Locks impact NUM L ahead of his planted boot');
  const [r, tellS] = take(B1, 'Tell', '^NUM L radius Landing ring, NUM s\\.');
  const [strikeS, stampS] = take(B1, 'Strike', '^NUM s, Heavy at NUM s\\.');
  const [plainS, openS] = take(B1, 'Recovery', '^NUM s plain, NUM s open\\.');

  it('from its warning to its strike: a ring ahead of his boot on the locked bearing, that hurts at one instant and at no other', () => {
    const f = baron();
    const body = enter(f);
    toTell(f, 'B1', () => inRange(f));
    expect(own(f)).toMatchObject({ slot: 0, fallback: false });
    const aim = own(f).aim;
    const centre = at(at(body.pos, aim, body.hurtRadius), aim, ahead!);
    expect(hazards(f)).toHaveLength(1);
    const h = hazards(f)[0]!;
    expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Anchor Fall', owner: 'boss', ownerId: body.id, once: true });
    expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    expect(h.shape).toMatchObject({ kind: 'circle', r });
    expect(inside(h.shape, at(centre, aim, r! - NEAR))).toBe(true);
    expect(inside(h.shape, at(centre, aim + Math.PI, r! - NEAR))).toBe(true);
    expect(inside(h.shape, at(centre, aim + QUARTER, r! + NEAR))).toBe(false);
    // "The crown faces the landing but does not track": the rider rides round him and the ring stays.
    const stood = { ...body.pos };
    rideRound(f, body.hurtRadius + 1, aim + QUARTER);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS! + kit(f).firstLoopExtraS));
    expect(body.pos).toEqual(stood);
    expect(own(f).step).toBe('strike');
    // The flukes strike at the named instant: before it the ring is a warning, on it live, after it gone.
    const stamp = f.ctx.ticks(stampS!);
    while (strikeTick(f) < stamp - 1) {
      expect(h.phase).toBe('tell');
      tick(f);
    }
    expect(h.phase).toBe('tell');
    tick(f);
    expect(strikeTick(f)).toBe(stamp);
    expect(h.phase).toBe('live');
    expect(inside(h.shape, centre)).toBe(true);
    tick(f);
    expect(hazards(f)).toHaveLength(0);
    expect(lasts(f)).toBe(f.ctx.ticks(strikeS!));
    // The first slot of the loop: the plain recovery, no opening.
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(plainS!));
    expect(openS).toBeGreaterThan(plainS!);
  });

  it('a rider beyond its range is walked up to, and when the walk fails the plain fallback takes the slot', () => {
    const f = baron();
    const body = enter(f);
    const away = within! + 2;
    expect(own(f)).toMatchObject({ step: 'approach', card: 'B1', slot: 0 });
    const from = own(f).from;
    until(f, () => { rideRound(f, away, QUARTER); return own(f).step !== 'approach'; }, 'the walk ends');
    expect(own(f)).toMatchObject({ step: 'tell', card: 'B3', fallback: true, slot: 0 });
    expect(f.state.clock.tick - from).toBe(f.ctx.ticks(kit(f).approachS));
    expect(Math.hypot(f.state.rider.pos.x - body.pos.x, f.state.rider.pos.y - body.pos.y)).toBeGreaterThan(within!);
  });

  it('hurts a rider in the ring at the strike, Heavy once; a rider behind him goes unhurt', () => {
    expect(hitsOf('B1', 1, (f) => { const s = hazards(f)[0]!.shape; return s.kind === 'circle' ? { x: s.x, y: s.y } : f.state.rider.pos; })).toEqual(['Anchor Fall, Heavy']);
    expect(hitsOf('B1', 1, (f, body) => baronAnswer(f, own(f), body)!)).toEqual([]);
  });
});

describe('B2 Bog Gates', () => {
  const [tellS, outer, inner, gap] = take(B2, 'Tell', '^Inward-moving Shockwave ring, NUM s\\. Show the complete path between radii NUM L and NUM L\\..* the NUM-degree missing wedge');
  const [strikeS, wide, from, to] = take(B2, 'Strike', '^NUM s, Heavy\\. A NUM L wide traveling annulus of muck advances from outer radius NUM L to NUM L');
  const [, openS] = take(B2, 'Recovery', '^NUM s plain, NUM s open\\.');

  it('from its warning to its strike: the whole path round the arena\'s middle with one wedge clear, then a wall of muck that closes along it', () => {
    const f = baron();
    const body = enter(f);
    toPhase(f, 2);
    toTell(f, 'B2', () => inRange(f));
    const ring = ringOf(f);
    const gate = view(f).gate;
    expect([from, to]).toEqual([outer, inner]);
    expect(hazards(f)).toHaveLength(1);
    const h = hazards(f)[0]!;
    expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Bog Gates', ownerId: body.id, once: true });
    expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    // The rider stands between him and the middle, on the gate line: the gap is the gate's.
    const half = radians(gap!) / 2;
    const mid = (outer! + inner!) / 2;
    for (const away of [inner! + NEAR, mid, outer! - NEAR]) {
      expect(inside(h.shape, at(ring, gate + Math.PI, away))).toBe(true);
      expect(inside(h.shape, at(ring, gate + QUARTER, away))).toBe(true);
      expect(inside(h.shape, at(ring, gate + half + NEAR, away))).toBe(true);
      expect(inside(h.shape, at(ring, gate - half - NEAR, away))).toBe(true);
      // "the 70-degree missing wedge stays clear along its whole length".
      expect(inside(h.shape, at(ring, gate, away))).toBe(false);
      expect(inside(h.shape, at(ring, gate + half - NEAR, away))).toBe(false);
      expect(inside(h.shape, at(ring, gate - half + NEAR, away))).toBe(false);
    }
    expect(inside(h.shape, at(ring, gate + Math.PI, inner! - NEAR))).toBe(false);
    expect(inside(h.shape, at(ring, gate + Math.PI, outer! + NEAR))).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    // The wall: its inner edge travels the whole path in the strike's time, the wall behind it.
    const of = strikeTicks(f);
    expect(of).toBe(f.ctx.ticks(strikeS!));
    for (;;) {
      const t = strikeTick(f);
      const front = outer! - ((outer! - inner!) * (t + 1)) / of;
      const s = sector(h.shape);
      expect(h.phase).toBe('live');
      expect(s.rInner).toBeCloseTo(front);
      expect(s.rOuter).toBeCloseTo(Math.min(outer!, front + wide!));
      expect(inside(s, at(ring, gate, (s.rInner + s.rOuter) / 2))).toBe(false);
      expect(inside(s, at(ring, gate + Math.PI, (s.rInner + s.rOuter) / 2))).toBe(true);
      if (t === of - 1) break;
      tick(f);
    }
    // "wall collapses before entering the inner circle".
    expect(sector(h.shape).rInner).toBeCloseTo(inner!);
    tick(f);
    expect(hazards(f)).toHaveLength(0);
    // The last slot of the loop: the open recovery.
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(openS!));
  });

  it('the gap is the nearest of the four causeway directions to the rider; a tie goes to the gate side', () => {
    const gapOf = (place: (f: LordFixture) => Vec): number => {
      const f = baron();
      enter(f);
      toPhase(f, 2);
      until(f, () => { inRange(f); return own(f).step === 'rest' && own(f).slot === 1; }, 'the rest before B2');
      toTell(f, 'B2', () => rideTo(f, place(f)));
      expect(own(f).fallback).toBe(false);
      const s = sector(hazards(f)[0]!.shape);
      // The quarter turns from the gate's direction to the gap's.
      return Math.round(Math.atan2(Math.sin(s.dir + Math.PI - view(f).gate), Math.cos(s.dir + Math.PI - view(f).gate)) / QUARTER) + 0;
    };
    const eighth = QUARTER / 2;
    expect(gapOf((f) => at(ringOf(f), view(f).gate + QUARTER / 3, 3))).toBe(0);
    expect(gapOf((f) => at(ringOf(f), view(f).gate + QUARTER, 3))).toBe(1);
    expect(gapOf((f) => at(ringOf(f), view(f).gate - QUARTER - QUARTER / 3, 3))).toBe(-1);
    expect(Math.abs(gapOf((f) => at(ringOf(f), view(f).gate + Math.PI, 3)))).toBe(2);
    // On the line half way between the gate and a side, and at the very middle: the gate.
    expect(gapOf((f) => at(ringOf(f), view(f).gate + eighth, 3))).toBe(0);
    expect(gapOf((f) => ({ x: ringOf(f).x, y: ringOf(f).y }))).toBe(0);
  });

  it('hurts a rider the wall crosses, Heavy once; the wedge, the floor outside the start and the floor inside the finish are safe', () => {
    const gapDir = (f: LordFixture): number => sector(hazards(f)[0]!.shape).dir + Math.PI;
    const mid = (outer! + inner!) / 2;
    expect(hitsOf('B2', 2, (f) => at(ringOf(f), gapDir(f) + Math.PI, mid))).toEqual(['Bog Gates, Heavy']);
    expect(hitsOf('B2', 2, (f) => at(ringOf(f), gapDir(f), mid))).toEqual([]);
    expect(hitsOf('B2', 2, (f) => at(ringOf(f), gapDir(f) + Math.PI, outer! + 1))).toEqual([]);
    expect(hitsOf('B2', 2, (f) => ({ x: ringOf(f).x, y: ringOf(f).y }))).toEqual([]);
  });
});

describe('B3 Mire Breath', () => {
  const [farL] = take(B3, 'When', 'one NUM L farther along');
  const [r, tellS] = take(B3, 'Tell', '^NUM L radius Landing rings, NUM s\\.');
  const [strikeS, , nearEndS, , farAtS, , , , cutoffS] = take(B3, 'Strike', '^NUM s, Hit once\\. S1, NUM to NUM s: .* S2, NUM to NUM s: .* S3, NUM to NUM s: .* S4, NUM to NUM s');
  const [recoveryS] = take(B3, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: a geyser at the locked rider and one farther on, both shown from the start; the near one hurts first, the far one after it', () => {
    const f = baron();
    const body = enter(f);
    toTell(f, 'B3', () => inRange(f));
    expect(own(f)).toMatchObject({ slot: 1, fallback: false });
    const aim = own(f).aim;
    const locked = { ...f.state.rider.pos };
    // The rider stands still: "use the line away from the lord".
    const farAt = at(locked, aim, farL!);
    expect(hazards(f).map((h) => h.own['part'])).toEqual(['near', 'far']);
    for (const h of hazards(f)) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Hit', attack: 'Mire Breath', ownerId: body.id, once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Hit'));
    }
    expect(part(f, 'near')!.shape).toMatchObject({ kind: 'circle', r });
    expect(part(f, 'near')!.shape).toMatchObject({ x: expect.closeTo(locked.x), y: expect.closeTo(locked.y) });
    expect(part(f, 'far')!.shape).toMatchObject({ kind: 'circle', r, x: expect.closeTo(farAt.x), y: expect.closeTo(farAt.y) });
    // The marks do not follow the rider.
    rideRound(f, body.hurtRadius + 1, aim + Math.PI);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS! + kit(f).firstLoopExtraS));
    expect(cutoffS).toBe(strikeS);
    const of = strikeTicks(f);
    expect(of).toBe(f.ctx.ticks(strikeS!));
    const nearEnd = f.ctx.ticks(nearEndS!);
    const farFrom = f.ctx.ticks(farAtS!);
    for (;;) {
      const t = strikeTick(f);
      // "S1 ... near mud jets and hits; S2 ... near mud falls harmlessly".
      expect(part(f, 'near')?.phase).toBe(t < nearEnd ? 'live' : undefined);
      // "S3 ... the far ring as it jets and hits; S4 ... the far geyser stays active to cutoff".
      expect(part(f, 'far')!.phase).toBe(t < farFrom ? 'tell' : 'live');
      if (t === of - 1) break;
      tick(f);
    }
    tick(f);
    expect(hazards(f)).toHaveLength(0);
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('the far geyser lies along the rider\'s travel line when he rides', () => {
    const f = baron();
    enter(f);
    until(f, () => { inRange(f); return own(f).step === 'rest' && own(f).slot === 0; }, 'the rest before B3');
    const way = QUARTER / 3;
    toTell(f, 'B3', () => {
      inRange(f);
      f.state.rider.vel = { x: Math.cos(way), y: Math.sin(way) };
    });
    const near = part(f, 'near')!.shape;
    const far = part(f, 'far')!.shape;
    if (near.kind !== 'circle' || far.kind !== 'circle') throw new Error('the geysers are circles');
    expect(Math.hypot(far.x - near.x, far.y - near.y)).toBeCloseTo(farL!);
    expect(Math.atan2(far.y - near.y, far.x - near.x)).toBeCloseTo(way);
  });

  it('the far geyser is dropped when it would not lie whole inside the wall', () => {
    const f = baron();
    enter(f);
    until(f, () => { inRange(f); return own(f).step === 'rest' && own(f).slot === 0; }, 'the rest before B3');
    const ring = ringOf(f);
    // The rider at the wall, the lord between him and the middle: the line away from the lord leaves the ring.
    toTell(f, 'B3', () => rideTo(f, at(ring, view(f).gate, ring.r - 1)));
    expect(own(f).fallback).toBe(false);
    expect(hazards(f).map((h) => h.own['part'])).toEqual(['near']);
    // "If there is no far ring, the gesture has no second effect or hit": the strike keeps its time.
    lasts(f);
    expect(strikeTicks(f)).toBe(f.ctx.ticks(strikeS!));
  });

  it('hurts a rider on the near ring, or on the far one, Hit once', () => {
    const centre = (f: LordFixture, name: string): Vec => {
      const s = (part(f, name) ?? hazards(f)[0])?.shape;
      return s?.kind === 'circle' ? { x: s.x, y: s.y } : f.state.rider.pos;
    };
    expect(hitsOf('B3', 1, (f) => centre(f, 'near'))).toEqual(['Mire Breath, Hit']);
    expect(hitsOf('B3', 1, (f) => centre(f, 'far'))).toEqual(['Mire Breath, Hit']);
    // A rider struck on the near ring who rides on to the far one is not struck again.
    let struck = false;
    expect(hitsOf('B3', 1, (f) => {
      struck ||= events(f, 'riderHit').length > 0;
      return centre(f, struck ? 'far' : 'near');
    })).toEqual(['Mire Breath, Hit']);
  });
});

describe('B4 Undertow Mooring', () => {
  const [wide, leftDeg, over, rightDeg, pocket, pocketFrom] = take(B4, 'When', 'Lock two NUM L constant-curvature wake lanes .* the left arc changes heading by NUM degrees over NUM L and the right by NUM degrees\\..* at least NUM L wide \\(from NUM L past the flukes');
  const [tellS] = take(B4, 'Tell', '^Two curved Undertow Stampede lanes, NUM s\\.');
  const [strikeS, launchS, depth, paceL, paceS] = take(B4, 'Strike', '^Up to NUM s, Heavy once\\. At NUM s both NUM L deep fronts break from the flukes at NUM L per NUM s');
  const [recoveryS] = take(B4, 'Recovery', '^NUM s\\.');
  /** A point of a wake of constant curvature, `s` along it from the flukes, `off` across it (to the side it turns). */
  const onWake = (foot: Vec, aim: number, side: number, deg: number, s: number, off = 0): Vec => {
    const R = over! / radians(deg);
    const a = s / R;
    const mid = at(at(foot, aim, R * Math.sin(a)), aim + QUARTER, side * R * (1 - Math.cos(a)));
    return at(mid, aim + side * a + QUARTER, side * off);
  };
  const SIDES = [[-1, leftDeg!], [1, rightDeg!]] as const;
  const ofSide = (f: LordFixture, side: number): Hazard[] => hazards(f).filter((h) => h.own['side'] === side);
  /** The slack of a curve laid in straight pieces: far less than a rider's body, no measure of the game. */
  const SLACK = 1 / 20;

  it('from its warning to its strike: two curved wakes from his flukes that turn away from each other, a dry pocket between them; only each moving front hurts', () => {
    const f = baron();
    const body = enter(f);
    toPhase(f, 2);
    // The first tell of Phase II, the rider at the ring's middle, below him.
    expect(own(f)).toMatchObject({ step: 'tell', card: 'B4', slot: 0, fallback: false });
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(QUARTER);
    const foot = at(body.pos, aim, body.hurtRadius);
    expect(launchS).toBe(0);
    for (const h of hazards(f)) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Undertow Mooring', ownerId: body.id, once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    }
    for (const [side, deg] of SIDES) {
      const wake = ofSide(f, side);
      expect(wake.length).toBeGreaterThan(1);
      const inWake = (p: Vec): boolean => wake.some((h) => inside(h.shape, p));
      for (const s of [NEAR, over! / 4, over! / 2, (3 * over!) / 4, over! - NEAR]) {
        expect(inWake(onWake(foot, aim, side, deg, s))).toBe(true);
      }
      for (const s of [over! / 4, over! / 2, (3 * over!) / 4]) {
        expect(inWake(onWake(foot, aim, side, deg, s, wide! / 2 - SLACK))).toBe(true);
        expect(inWake(onWake(foot, aim, side, deg, s, -(wide! / 2 - SLACK)))).toBe(true);
        expect(inWake(onWake(foot, aim, side, deg, s, wide! / 2 + SLACK))).toBe(false);
        expect(inWake(onWake(foot, aim, side, deg, s, -(wide! / 2 + SLACK)))).toBe(false);
      }
      // It ends at its stated length.
      expect(inWake(onWake(foot, aim, side, deg, over! + SLACK))).toBe(false);
    }
    // His left is the screen's right as he faces down it: the left wake, the one that turns more, ends there.
    expect(onWake(foot, aim, -1, leftDeg!, over!).x).toBeGreaterThan(foot.x);
    expect(onWake(foot, aim, 1, rightDeg!, over!).x).toBeLessThan(foot.x);
    // "the dry pocket between the arcs that is at least 2.1 L wide (from 4.8 L past the flukes)".
    const a = onWake(foot, aim, -1, leftDeg!, pocketFrom!, -wide! / 2);
    const b = onWake(foot, aim, 1, rightDeg!, pocketFrom!, -wide! / 2);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(pocket!);
    for (const share of [1 / 8, 1 / 2, 7 / 8]) expect(marked(f, { x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share })).toBe(false);

    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    const of = strikeTicks(f);
    expect(of).toBe(f.ctx.ticks(strikeS!));
    expect(paceS).toBe(strikeS);
    expect(paceL).toBe(over);
    for (;;) {
      const t = strikeTick(f);
      const front = (paceL! / paceS! / f.data.stepHz) * (t + 1);
      for (const [side, deg] of SIDES) {
        const fronts = ofSide(f, side).filter((h) => h.phase === 'live');
        // One front a wake, where the pace has brought it, as deep as the card says and no deeper. The
        // front is as deep as a piece is long or deeper: each piece it lies on carries its own stretch of
        // it, a rectangle inside the piece's own (the keeper's row O823), and the stretches together are
        // the front.
        expect(fronts.length).toBeGreaterThanOrEqual(1);
        expect(fronts.length).toBeLessThanOrEqual(Math.ceil(depth! / (over! / Math.ceil(over! / depth!))) + 1);
        for (const h of fronts) expect(h.shape.kind).toBe('box');
        const inFront = (p: Vec): boolean => fronts.some((h) => inside(h.shape, p));
        const deep = Math.min(depth!, front);
        for (const back of [SLACK, deep / 2, deep - SLACK].filter((b) => b > 0 && b < deep)) {
          expect(inFront(onWake(foot, aim, side, deg, front - back))).toBe(true);
          expect(inFront(onWake(foot, aim, side, deg, front - back, wide! / 2 - SLACK))).toBe(true);
          expect(inFront(onWake(foot, aim, side, deg, front - back, -(wide! / 2 - SLACK)))).toBe(true);
          expect(inFront(onWake(foot, aim, side, deg, front - back, wide! / 2 + SLACK))).toBe(false);
          expect(inFront(onWake(foot, aim, side, deg, front - back, -(wide! / 2 + SLACK)))).toBe(false);
        }
        expect(inFront(onWake(foot, aim, side, deg, front + SLACK))).toBe(false);
        expect(inFront(onWake(foot, aim, side, deg, front - deep - SLACK))).toBe(false);
        // What lies ahead of the front is still a warning; nothing stands behind it.
        expect(ofSide(f, side).some((h) => h.phase === 'tell' && inside(h.shape, onWake(foot, aim, side, deg, front - deep - 2 * wide!)))).toBe(false);
      }
      if (t === of - 1) break;
      tick(f);
    }
    tick(f);
    expect(hazards(f)).toHaveLength(0);
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
    // "This is a sink and rise, not a teleport or untargetable body": he stood where he was, and could be hit.
    expect(body.targetable).toBe(true);
  });

  it('a wake the wall cuts ends there, and the strike is as long as the longer wake', () => {
    const f = baron();
    const body = enter(f);
    toPhase(f, 2);
    until(f, () => { inRange(f); return own(f).step === 'rest' && own(f).slot === 2; }, 'the last rest of the loop');
    // The rider between him and the gate: the wakes run at the wall behind the rider.
    toTell(f, 'B4', () => rideRound(f, body.hurtRadius + 1, view(f).gate));
    expect(own(f).fallback).toBe(false);
    const ring = ringOf(f);
    const aim = own(f).aim;
    const foot = at(body.pos, aim, body.hurtRadius);
    const out = (p: Vec): number => Math.hypot(p.x - ring.x, p.y - ring.y);
    const reach = SIDES.map(([side, deg]) => {
      let s = 0;
      while (s < over! && out(onWake(foot, aim, side, deg, s)) <= ring.r) s += NEAR;
      return Math.min(s, over!);
    });
    expect(Math.max(...reach)).toBeLessThan(over!);
    SIDES.forEach(([side, deg], k) => {
      const inWake = (p: Vec): boolean => ofSide(f, side).some((h) => inside(h.shape, p));
      expect(inWake(onWake(foot, aim, side, deg, reach[k]! - SLACK))).toBe(true);
      expect(inWake(onWake(foot, aim, side, deg, reach[k]! + SLACK))).toBe(false);
    });
    lasts(f);
    const of = strikeTicks(f);
    expect(of).toBeLessThan(f.ctx.ticks(strikeS!));
    expect(Math.abs(of - (Math.max(...reach) * paceS! * f.data.stepHz) / paceL!)).toBeLessThanOrEqual(1);
  });

  it('is laid in straight pieces, none longer than its front is deep, their ends on the plan\'s curve (the pick of the pieces)', () => {
    const f = baron();
    const body = enter(f);
    toPhase(f, 2);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'B4' });
    const aim = own(f).aim;
    const foot = at(body.pos, aim, body.hurtRadius);
    for (const [side, deg] of SIDES) {
      const wake = ofSide(f, side).sort((x, y) => (x.own['piece'] as number) - (y.own['piece'] as number));
      // The count is the plan's two measures, the wake's length over its front's depth, rounded up.
      expect(wake.length).toBe(Math.ceil(over! / depth!));
      expect(wake.map((h) => h.own['piece'])).toEqual(wake.map((_, i) => i));
      const travel = wake[0]!.own['travel'] as number;
      // Where two pieces meet each reaches past the meeting point by as much as brings their outer corners
      // together: the half width times the tangent of half the turn between them (baron.ts, pieceOf).
      const more = (wide! / 2) * Math.tan(radians(deg) / wake.length / 2);
      wake.forEach((h, i) => {
        // Each piece is a rectangle of the wake's width (the contract's box: the keeper's row O823), and
        // its mark is that rectangle.
        const b = h.shape;
        if (b.kind !== 'box') throw new Error(`a piece of a wake is a ${b.kind}`);
        expect(b.w).toBeCloseTo(wide! / 2);
        expect(h.mark?.shape).toEqual(b);
        // Its two ends stand on the curve of constant curvature: the wake's length shared out evenly, the
        // first piece from the flukes and the last to the wake's end, each a meeting's reach longer where it
        // meets another.
        const from = onWake(foot, aim, side, deg, (travel * i) / wake.length);
        const to = onWake(foot, aim, side, deg, (travel * (i + 1)) / wake.length);
        expect(Math.hypot(to.x - from.x, to.y - from.y)).toBeLessThanOrEqual(depth!);
        const half = Math.hypot(b.hx, b.hy);
        const back = i > 0 ? more : 0;
        const fore = i < wake.length - 1 ? more : 0;
        const ends = [{ x: b.x - b.hx, y: b.y - b.hy }, { x: b.x + b.hx, y: b.y + b.hy }];
        const ux = b.hx / half;
        const uy = b.hy / half;
        expect(Math.hypot(ends[0]!.x + ux * back - from.x, ends[0]!.y + uy * back - from.y)).toBeLessThan(NEAR);
        expect(Math.hypot(ends[1]!.x - ux * fore - to.x, ends[1]!.y - uy * fore - to.y)).toBeLessThan(NEAR);
      });
    }
  });

  it('hurts a rider a front crosses, Heavy once; a rider in the pocket where it has opened goes unhurt', () => {
    const onPiece = (f: LordFixture, side: number, piece: number): Vec => {
      const s = hazards(f).find((h) => h.own['side'] === side && h.own['piece'] === piece)?.shape;
      return s?.kind === 'box' ? { x: s.x, y: s.y } : f.state.rider.pos;
    };
    let stood: Vec | null = null;
    expect(hitsOf('B4', 2, (f) => (stood ??= onPiece(f, -1, 4)))).toEqual(['Undertow Mooring, Heavy']);
    stood = null;
    expect(hitsOf('B4', 2, (f) => (stood ??= onPiece(f, 1, 6)))).toEqual(['Undertow Mooring, Heavy']);
    stood = null;
    expect(hitsOf('B4', 2, (f, body) => {
      if (stood) return stood;
      const aim = own(f).aim;
      const foot = at(body.pos, aim, body.hurtRadius);
      const a = onWake(foot, aim, -1, leftDeg!, pocketFrom!, -wide! / 2);
      const b = onWake(foot, aim, 1, rightDeg!, pocketFrom!, -wide! / 2);
      return (stood = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    })).toEqual([]);
  });
});

describe('B5 The Toll Returns', () => {
  const [reach, notch, countsFrom] = take(B5, 'When', 'between the seal and radius NUM L\\. Keep a NUM-degree notch dry .* only from NUM L from the seal outward');
  const [tellS] = take(B5, 'Tell', 'fixed dry notch, NUM s\\.');
  const [strikeS, , depth, outTo, outEndS, , dropEndS, backAtS, backFrom, cutoffS] = take(B5, 'Strike', '^NUM s, Crushing once\\. S1 at NUM s: fluke bites and a NUM L deep wake runs outward through the marked zone, ending at radius NUM L at NUM s\\. S2, NUM to NUM s: .* S3 at NUM s: .* starts inward at radius NUM L\\. S4 at NUM s');
  const [, openS] = take(B5, 'Recovery', '^NUM s plain, NUM s open\\.');

  it('from its warning to its strike: the zone round the drain seal with one notch dry; a wake out, a harmless drop, a crest back in', () => {
    const f = baron();
    const body = enter(f);
    toPhase(f, 3);
    toTell(f, 'B5', () => inRange(f));
    expect(own(f)).toMatchObject({ slot: 2, fallback: false });
    const ring = ringOf(f);
    const gate = view(f).gate;
    expect([outTo, backFrom]).toEqual([reach, reach]);
    expect([dropEndS, cutoffS]).toEqual([backAtS, strikeS]);
    expect(hazards(f)).toHaveLength(1);
    const h = hazards(f)[0]!;
    expect(h).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'The Toll Returns', ownerId: body.id, once: true });
    expect(h.raw).toBeCloseTo(rawOf(f, 'Crushing'));
    // The seal is the arena's middle; the rider stands toward the gate from it: the notch is the gate's.
    const half = radians(notch!) / 2;
    for (const away of [NEAR, reach! / 2, reach! - NEAR]) {
      expect(inside(h.shape, at(ring, gate + Math.PI, away))).toBe(true);
      expect(inside(h.shape, at(ring, gate + half + NEAR, away))).toBe(true);
      expect(inside(h.shape, at(ring, gate, away))).toBe(false);
      expect(inside(h.shape, at(ring, gate - half + NEAR, away))).toBe(false);
    }
    expect(inside(h.shape, at(ring, gate + Math.PI, reach! + NEAR))).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    const of = strikeTicks(f);
    expect(of).toBe(f.ctx.ticks(strikeS!));
    const outEnd = f.ctx.ticks(outEndS!);
    const backAt = f.ctx.ticks(backAtS!);
    for (;;) {
      const t = strikeTick(f);
      const s = sector(h.shape);
      if (t < outEnd) {
        // "a 0.60 L deep wake runs outward through the marked zone, ending at radius 3.0 L at 0.35 s".
        const front = (reach! * (t + 1)) / outEnd;
        expect(h.phase).toBe('live');
        expect(s.rOuter).toBeCloseTo(front);
        expect(s.rInner).toBeCloseTo(Math.max(0, front - depth!));
      } else if (t < backAt) {
        // "the surface drops harmlessly".
        expect(h.phase).toBe('tell');
        expect([s.rInner, s.rOuter]).toEqual([0, reach]);
      } else {
        // "an equally deep crest starts inward at radius 3.0 L ... the crest breaks into the seal".
        const front = reach! - (reach! * (t - backAt + 1)) / (of - backAt);
        expect(h.phase).toBe('live');
        expect(s.rInner).toBeCloseTo(Math.max(0, front));
        expect(s.rOuter).toBeCloseTo(Math.min(reach!, front + depth!));
      }
      // "The notch stays dry both times."
      expect(inside(s, at(ring, gate, (s.rInner + s.rOuter) / 2))).toBe(false);
      if (t === of - 1) break;
      tick(f);
    }
    expect(sector(h.shape).rInner).toBeCloseTo(0);
    tick(f);
    expect(hazards(f)).toHaveLength(0);
    // The signature in the last slot: one opening.
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(openS!));
  });

  it('the notch lies on the causeway direction nearest the rider, and near the seal it is no way out', () => {
    const f = baron();
    enter(f);
    toPhase(f, 3);
    until(f, () => { inRange(f); return own(f).step === 'rest' && own(f).slot === 1; }, 'the rest before B5');
    const ring = ringOf(f);
    const gate = view(f).gate;
    toTell(f, 'B5', () => rideTo(f, at(ring, gate + QUARTER + QUARTER / 3, reach! / 2)));
    expect(own(f).fallback).toBe(false);
    const s = sector(hazards(f)[0]!.shape);
    expect(Math.cos(s.dir + Math.PI - (gate + QUARTER))).toBeCloseTo(1);
    // "the notch counts as the way out only from 1.75 L from the seal outward".
    const card = lordOf(f.ctx, LAND).cards['B5']!;
    const c = { fight: f.state.boss! } as CardCtx;
    expect(card.refuge!(c, at(ring, gate + QUARTER, countsFrom! - NEAR))).toBe(false);
    expect(card.refuge!(c, at(ring, gate + QUARTER, countsFrom! + NEAR))).toBe(true);
  });

  it('hurts a rider in the zone, Crushing once for both beats; the notch and the floor outside the rim are safe; the crest back in hurts a rider who came in after the wake', () => {
    const notchDir = (f: LordFixture): number => sector(hazards(f)[0]!.shape).dir + Math.PI;
    expect(hitsOf('B5', 3, (f) => at(ringOf(f), notchDir(f) + Math.PI, reach! / 2))).toEqual(['The Toll Returns, Crushing']);
    expect(hitsOf('B5', 3, (f) => at(ringOf(f), notchDir(f), (countsFrom! + reach!) / 2))).toEqual([]);
    expect(hitsOf('B5', 3, (f) => at(ringOf(f), notchDir(f) + Math.PI, reach! + 1))).toEqual([]);
    expect(hitsOf('B5', 3, (f) => {
      const dropped = own(f).step === 'strike' && strikeTick(f) >= f.ctx.ticks(outEndS!);
      return at(ringOf(f), notchDir(f) + Math.PI, dropped ? reach! / 2 : reach! + 1);
    })).toEqual(['The Toll Returns, Crushing']);
  });
});

describe('B6 Empty Basin', () => {
  const [stemWide, stemLong, barWide, span] = take(B6, 'When', 'One NUM L wide stem extends up to NUM L along the nearest legal floor axis; a NUM L crossbar, centred on the stem.s far end, spans up to NUM L on either side');
  const [tellS] = take(B6, 'Tell', 'forming a T, NUM s\\.');
  const [strikeS, fromS, toS] = take(B6, 'Strike', '^NUM s, Heavy once\\. At NUM s the whole marked T upwells and remains live to NUM s\\.');
  const [recoveryS] = take(B6, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: three joined segments, a stem from the drain seal and the two arms of a crossbar at its far end, the whole T live at once to the strike\'s end', () => {
    const f = baron();
    const body = enter(f);
    toPhase(f, 3);
    // The first tell of Phase III, the rider at the arena's middle: a tie of all four, which the gate takes.
    expect(own(f)).toMatchObject({ step: 'tell', card: 'B6', slot: 0, fallback: false });
    const ring = ringOf(f);
    const axis = view(f).gate;
    // "Three joined Bolt segments forming a T".
    expect(hazards(f).map((h) => h.own['part'])).toEqual(['stem', 'back', 'forth']);
    for (const h of hazards(f)) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Empty Basin', ownerId: body.id, once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    }
    const stem = part(f, 'stem')!.shape;
    const end = at(ring, axis, stemLong!);
    const arms = [part(f, 'back')!.shape, part(f, 'forth')!.shape];
    /** The crossbar: its two arms together. */
    const bar = { has: (p: Vec): boolean => arms.some((a) => inside(a, p)) };
    // The arms are joined where the stem meets the bar, an arm to each side of it, and are one bar's width.
    for (const [k, a] of arms.entries()) {
      // An arm is a rectangle of the bar's width (the contract's box: the keeper's row O823), from the
      // stem's far end out to its side, and its mark is that rectangle.
      if (a.kind !== 'box') throw new Error(`an arm of the crossbar is a ${a.kind}`);
      expect(a.w).toBeCloseTo(barWide! / 2);
      expect(part(f, k === 0 ? 'back' : 'forth')!.mark?.shape).toEqual(a);
      const joint = k === 0 ? { x: a.x + a.hx, y: a.y + a.hy } : { x: a.x - a.hx, y: a.y - a.hy };
      expect(Math.hypot(joint.x - end.x, joint.y - end.y)).toBeLessThan(NEAR);
    }
    expect(inside(stem, at(ring, axis, NEAR))).toBe(true);
    expect(inside(stem, at(ring, axis, stemLong! - NEAR))).toBe(true);
    expect(inside(stem, at(at(ring, axis, stemLong! / 2), axis + QUARTER, stemWide! / 2 - NEAR))).toBe(true);
    expect(inside(stem, at(at(ring, axis, stemLong! / 2), axis + QUARTER, stemWide! / 2 + NEAR))).toBe(false);
    // "behind the seal as the verified escape".
    expect(marked(f, at(ring, axis + Math.PI, NEAR))).toBe(false);
    for (const side of [-1, 1]) {
      expect(bar.has(at(end, axis + side * QUARTER, span! - NEAR))).toBe(true);
      expect(bar.has(at(end, axis + side * QUARTER, span! + NEAR))).toBe(false);
      // The bar's end is square: its two corners are the bar's (l.274 "a 1.0 L crossbar ... spans up to 3 L
      // on either side"; the gap round its end is measured from "the crossbar's end corner",
      // research/round7/reports/gap_recheck_lords/REPORT.md l.48).
      for (const edge of [-1, 1]) expect(bar.has(at(at(end, axis + side * QUARTER, span! - NEAR), axis, edge * (barWide! / 2 - NEAR)))).toBe(true);
      expect(bar.has(at(at(end, axis + side * QUARTER, span! / 2), axis, barWide! / 2 - NEAR))).toBe(true);
      expect(bar.has(at(at(end, axis + side * QUARTER, span! / 2), axis, barWide! / 2 + NEAR))).toBe(false);
      expect(bar.has(at(at(end, axis + side * QUARTER, span! / 2), axis, -(barWide! / 2 + NEAR)))).toBe(false);
      // Each arm is its own side's: the far half of an arm is no part of the other.
      expect(inside(arms[side < 0 ? 0 : 1]!, at(end, axis + side * QUARTER, span! - NEAR))).toBe(true);
      expect(inside(arms[side < 0 ? 1 : 0]!, at(end, axis + side * QUARTER, span! - NEAR))).toBe(false);
    }
    // The join is whole: the bar's full width where the two arms meet.
    expect(bar.has(at(end, axis, barWide! / 2 - NEAR))).toBe(true);
    expect(bar.has(at(end, axis, -(barWide! / 2 - NEAR)))).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    expect([fromS, toS]).toEqual([0, strikeS]);
    const of = strikeTicks(f);
    expect(of).toBe(f.ctx.ticks(strikeS!));
    for (;;) {
      expect(live(f).map((h) => h.own['part'])).toEqual(['stem', 'back', 'forth']);
      expect(part(f, 'stem')!.shape).toEqual(stem);
      expect([part(f, 'back')!.shape, part(f, 'forth')!.shape]).toEqual(arms);
      if (strikeTick(f) === of - 1) break;
      tick(f);
    }
    tick(f);
    expect(hazards(f)).toHaveLength(0);
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('the stem lies on the causeway direction nearest the rider', () => {
    const f = baron();
    enter(f);
    toPhase(f, 3);
    until(f, () => { inRange(f); return own(f).step === 'rest' && own(f).slot === 2; }, 'the last rest of the loop');
    const ring = ringOf(f);
    const gate = view(f).gate;
    toTell(f, 'B6', () => rideTo(f, at(ring, gate - QUARTER + QUARTER / 3, 2)));
    expect(own(f).fallback).toBe(false);
    const stem = part(f, 'stem')!.shape;
    expect(inside(stem, at(ring, gate - QUARTER, stemLong! - NEAR))).toBe(true);
    expect(inside(stem, at(ring, gate, stemLong! / 2))).toBe(false);
  });

  it('hurts a rider on the stem, or on an arm of the crossbar, Heavy once; behind the seal he goes unhurt', () => {
    const mid = (f: LordFixture, name: string, share: number): Vec => {
      const s = part(f, name)?.shape;
      return s?.kind === 'capsule' ? { x: s.x0 + (s.x1 - s.x0) * share, y: s.y0 + (s.y1 - s.y0) * share } : f.state.rider.pos;
    };
    expect(hitsOf('B6', 3, (f) => mid(f, 'stem', 1 / 2))).toEqual(['Empty Basin, Heavy']);
    expect(hitsOf('B6', 3, (f) => mid(f, 'back', 0))).toEqual(['Empty Basin, Heavy']);
    expect(hitsOf('B6', 3, (f) => mid(f, 'forth', 1))).toEqual(['Empty Basin, Heavy']);
    // On the join, where the stem and both arms lie: one damage event, as a card deals (l.34).
    expect(hitsOf('B6', 3, (f) => mid(f, 'forth', 0))).toEqual(['Empty Basin, Heavy']);
    expect(hitsOf('B6', 3, (f, body) => baronAnswer(f, own(f), body)!)).toEqual([]);
  });
});
