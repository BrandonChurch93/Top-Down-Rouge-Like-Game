// Castellan Vane's six cards, one test a card, each from its warning to its strike and its recovery
// (game-plan/ENEMIES-lords.md l.61 to l.125). What a test expects is the plan's own line (plan-lords.ts) or a
// setting; the shapes are read the way step 10 reads them (inside, of the boss's tests).
import { describe, expect, it, vi } from 'vitest';
import type { Shape, Vec } from '../../../../src/sim/contract/index';
import { NEAR, at, enter, events, hazards, inside, kit, lordBody, lordFixture, own, radians, rideRound, rideTo, tick, toPhase, until, untilStep, view } from './helpers';
import type { LordFixture } from './helpers';
import { take } from './plan-lords';
import { planLordHitMult } from './plan-balance';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const V1 = 'V1. Gate Sweep, Castellan Vane';
const V2 = 'V2. Gate Thrust, Castellan Vane';
const V3 = 'V3. Pike Wall, Castellan Vane';
const V4 = 'V4. Last Gate, Castellan Vane';
const V5 = 'V5. Banner Reversal, Castellan Vane';
const V6 = 'V6. To the Gate, Castellan Vane';
const SECTION = 'Borderland Keep: Castellan Vane';

/** The ticks a step lasts: run until the step or the card changes. */
function lasts(f: LordFixture): number {
  const o = own(f);
  const step = o.step;
  const card = o.card;
  const from = o.from;
  until(f, () => own(f).step !== step || own(f).card !== card, `${card} ${step} ends`);
  return f.state.clock.tick - from;
}

/** The damage of a class of a lord's strike on this level, by the settings. */
function rawOf(f: LordFixture, cls: 'Hit' | 'Heavy' | 'Crushing'): number {
  const n = f.data.number;
  const level = f.state.meta.level;
  // The land's factor off the plan's own lines (BALANCE.md l.254, l.263), not off the data.
  return n(cls.toLowerCase() as 'hit') * (1 + n('level_dmg_step') * (level.level - 1)) * (1 + n('land_dmg_step') * (level.land - 1)) * planLordHitMult(level.land);
}

/** Where a strike that starts at a point and runs along an aim meets a circle it starts in. */
function toCircle(c: { x: number; y: number; r: number }, from: Vec, aim: number): number {
  const ux = Math.cos(aim);
  const uy = Math.sin(aim);
  const b = (from.x - c.x) * ux + (from.y - c.y) * uy;
  const q = (from.x - c.x) ** 2 + (from.y - c.y) ** 2 - c.r ** 2;
  return -b + Math.sqrt(b * b - q);
}

describe('V1 Gate Sweep', () => {
  const [within] = take(V1, 'When', '^Rider within NUM L');
  const [tellS] = take(V1, 'Tell', '^Cone, NUM s');
  const [strikeS, angle, reach] = take(V1, 'Strike', '^NUM s, Heavy\\. The blade crosses a NUM-degree fan out to NUM L');
  const [recoveryS] = take(V1, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: a fan from his front foot, locked on the rider, its leading edge crossing the arc', () => {
    const f = lordFixture();
    const body = enter(f);
    rideRound(f, within! - NEAR, Math.PI / 2);
    untilStep(f, 'tell', 'V1');
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(Math.PI / 2);
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    const mark = marks[0]!;
    expect(mark).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Gate Sweep', owner: 'boss', ownerId: body.id, once: true });
    expect(mark.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    const foot = at(body.pos, aim, body.hurtRadius);
    expect(mark.shape).toMatchObject({ kind: 'sector', rInner: 0 });
    const fan = mark.shape as Shape & { kind: 'sector' };
    expect(fan.x).toBeCloseTo(foot.x);
    expect(fan.y).toBeCloseTo(foot.y);
    expect(fan.rOuter).toBe(reach);
    expect(fan.halfAngle).toBeCloseTo(radians(angle!) / 2);
    expect(fan.dir).toBeCloseTo(aim);
    // The mark does not follow the rider after the lock, and he stays planted.
    const stood = { ...body.pos };
    rideRound(f, within! - NEAR, 0);
    // The first pass through the loop of Phase I holds every tell longer.
    expect(lasts(f)).toBe(f.ctx.ticks(tellS! + kit(f).firstLoopExtraS));
    expect(body.pos).toEqual(stood);
    expect(own(f).aim).toBe(aim);

    // The strike: live from its first tick; the leading edge has not reached the far side yet.
    expect(own(f).step).toBe('strike');
    const half = radians(angle!) / 2;
    const entering = at(foot, aim - half + NEAR, reach! / 2);
    const leaving = at(foot, aim + half - NEAR, reach! / 2);
    const live = hazards(f)[0]!;
    expect(live.phase).toBe('live');
    expect(inside(live.shape, entering)).toBe(true);
    expect(inside(live.shape, leaving)).toBe(false);
    const strike = f.ctx.ticks(strikeS!);
    for (let i = 1; i < strike; i++) tick(f);
    // Its last tick: the blade has crossed the whole fan, and nothing beyond it or behind him.
    const last = hazards(f)[0]!;
    expect(inside(last.shape, leaving)).toBe(true);
    expect(inside(last.shape, entering)).toBe(true);
    expect(inside(last.shape, at(foot, aim, reach! + NEAR))).toBe(false);
    expect(inside(last.shape, at(foot, aim + Math.PI, NEAR * 2))).toBe(false);
    tick(f);
    expect(own(f).step).toBe('recovery');
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
    expect(own(f).step).toBe('rest');
    expect(lasts(f)).toBe(f.ctx.ticks(kit(f).restS));
  });

  it('walks up when the rider is out of its range, and takes the plain fallback when the walk fails', () => {
    const f = lordFixture();
    const body = enter(f);
    expect(own(f)).toMatchObject({ step: 'approach', card: 'V1' });
    // The rider keeps his distance: Vane walks at him at Walk and no faster.
    const walk = f.data.number('speed_walk') * f.data.number('knight_ride_speed_L_s');
    const before = { ...body.pos };
    tick(f);
    expect(Math.hypot(body.pos.x - before.x, body.pos.y - before.y)).toBeCloseTo(walk / f.data.stepHz);
    const approach = f.ctx.ticks(kit(f).approachS);
    let ran = 1;
    while (own(f).step === 'approach') {
      rideRound(f, within! + 1, Math.PI / 2);
      tick(f);
      ran += 1;
    }
    expect(ran).toBe(approach);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'V2', fallback: true, slot: 0 });
  });

  it('hurts the rider once, as a Heavy hit of a lord', () => {
    const f = lordFixture({ rider: true });
    enter(f);
    rideRound(f, 1, Math.PI / 2);
    untilStep(f, 'recovery', 'V1');
    const hits = events(f, 'riderHit');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', attack: 'Gate Sweep', from: lordBody(f).id });
  });
});

describe('V2 Gate Thrust', () => {
  const [tellS] = take(V2, 'Tell', '^Charge lane, NUM s');
  const [strikeS, wide, long] = take(V2, 'Strike', '^NUM s, Hit\\. A NUM L wide, NUM L long lane');
  const [plain, open] = take(V2, 'Recovery', '^NUM s plain, NUM s open');

  it('from its warning to its strike: a lane through the rider, only the moving head hurting; open in the last slot of the loop', () => {
    const f = lordFixture();
    const body = enter(f);
    // The third slot of Phase I is V2, at any range.
    rideRound(f, 2, Math.PI / 2);
    untilStep(f, 'tell', 'V2');
    expect(own(f)).toMatchObject({ slot: 2, fallback: false });
    rideRound(f, 6, 0);
    untilStep(f, 'rest', 'V2');
    // The next loop's V2 at range: the rider stands far off, so the two V1 slots fall back to V2 as well.
    untilStep(f, 'tell', 'V2');
    const aim = own(f).aim;
    const foot = at(body.pos, aim, body.hurtRadius);
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Hit', attack: 'Gate Thrust' });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Hit'));
    // The mark is the whole lane: its two ends and its two sides.
    const lane = marks[0]!.shape;
    const side = aim + Math.PI / 2;
    expect(inside(lane, at(foot, aim, NEAR))).toBe(true);
    expect(inside(lane, at(foot, aim, long! - NEAR))).toBe(true);
    expect(inside(lane, at(foot, aim, long! + NEAR))).toBe(false);
    expect(inside(lane, at(at(foot, aim, long! / 2), side, wide! / 2 - NEAR))).toBe(true);
    expect(inside(lane, at(at(foot, aim, long! / 2), side, wide! / 2 + NEAR))).toBe(false);
    // Not the first loop of the fight: the tell is the card's own.
    expect(own(f).loop).toBeGreaterThan(0);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    const strike = f.ctx.ticks(strikeS!);
    const depth = f.data.number('lord_moving_head_depth_L');
    for (let t = 0; t < strike; t++) {
      const head = hazards(f)[0]!;
      expect(head.phase).toBe('live');
      const front = (long! * (t + 1)) / strike;
      // The head's front edge is where the steel has got to; behind its depth the lane is safe again.
      expect(inside(head.shape, at(foot, aim, front - NEAR))).toBe(true);
      expect(inside(head.shape, at(foot, aim, front + NEAR))).toBe(false);
      if (front - depth > NEAR) expect(inside(head.shape, at(foot, aim, front - depth - NEAR))).toBe(false);
      // The head comes out of the lane's start: until it is out whole, no part of it lies behind his front foot.
      const deep = Math.min(depth, front);
      expect(inside(head.shape, at(foot, aim, -NEAR))).toBe(false);
      expect(inside(head.shape, at(at(foot, aim, front - deep / 2), side, wide! / 2 - NEAR))).toBe(true);
      expect(inside(head.shape, at(at(foot, aim, front - deep / 2), side, wide! / 2 + NEAR))).toBe(false);
      tick(f);
    }
    expect(own(f).step).toBe('recovery');
    expect(hazards(f)).toHaveLength(0);
  });

  it('recovers plain in a slot that is not the last and open in the last, with the opening called', () => {
    const f = lordFixture();
    enter(f);
    // The rider far off: slot 0 (V1) falls back to V2, plain.
    rideTo(f, { x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y + 6 });
    untilStep(f, 'recovery', 'V2');
    expect(own(f)).toMatchObject({ slot: 0, fallback: true });
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(plain!));
    // The last slot of the loop is V2's own: open.
    until(f, () => own(f).slot === 2 && own(f).step === 'recovery', 'the recovery of the last slot');
    expect(own(f)).toMatchObject({ card: 'V2', fallback: false });
    expect(f.state.boss!.open).toBe(true);
    expect(events(f, 'bossOpen').map((e) => e.open)).toEqual([true]);
    expect(lasts(f)).toBe(f.ctx.ticks(open!));
    expect(f.state.boss!.open).toBe(false);
    expect(events(f, 'bossOpen').map((e) => e.open)).toEqual([true, false]);
  });
});

describe('V3 Pike Wall', () => {
  const [gap] = take(V3, 'When', 'leaving a NUM L gap at the center');
  const [tellS] = take(V3, 'Tell', 'in two segments, NUM s');
  const [strikeS, stampS, wide] = take(V3, 'Strike', '^NUM s, Heavy once at NUM s when the pike tips breach inside the two NUM L wide segments');
  const [recoveryS] = take(V3, 'Recovery', '^NUM s\\.');

  it('the beat `strike` of each row is said on the tick the pikes breach, the named instant after the strike begins, and never on the strike\'s first tick (SOUND.md D018, "Heavy once at 0.18 s")', () => {
    const f = lordFixture();
    enter(f);
    toPhase(f, 2);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'V3' });
    const rows = hazards(f).map((m) => m.id).sort();
    expect(rows).toHaveLength(2);
    const said = () => events(f, 'attackBeat').filter((e) => e.attack === 'Pike Wall' && e.beat === 'strike');
    untilStep(f, 'strike', 'V3');
    const began = f.state.clock.tick;
    // The strike has begun and nothing is live: no `strike` is said yet.
    expect(hazards(f).some((m) => m.phase === 'live')).toBe(false);
    expect(said()).toHaveLength(0);
    until(f, () => said().length > 0, 'a row says its strike');
    expect(f.state.clock.tick - began).toBe(f.ctx.ticks(stampS!));
    expect(hazards(f).filter((m) => m.phase === 'live').map((m) => m.id).sort()).toEqual(rows);
    expect(said().map((e) => e.hazard).sort()).toEqual(rows);
    // Once a row: nothing more to the end of the card.
    untilStep(f, 'recovery', 'V3');
    expect(said()).toHaveLength(2);
  });

  it('from its warning to its strike: two rows on a broken diameter, hurting once at the named instant, then standing as pikes', () => {
    const f = lordFixture();
    enter(f);
    toPhase(f, 2);
    expect(own(f)).toMatchObject({ phase: 2, step: 'tell', card: 'V3', slot: 0 });
    const ring = f.state.boss!.ring!;
    const marks = hazards(f);
    expect(marks).toHaveLength(2);
    for (const m of marks) expect(m).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Pike Wall' });
    const mid = { x: ring.x, y: ring.y };
    const inAny = (p: Vec) => marks.some((m) => inside(m.shape, p));
    // The gap at the middle is clear, on the gate line; the rows run from half the gap out to the rim.
    expect(inAny(mid)).toBe(false);
    for (const side of [0, Math.PI]) {
      expect(inAny(at(mid, side, gap! / 2 - NEAR))).toBe(false);
      expect(inAny(at(mid, side, gap! / 2 + NEAR))).toBe(true);
      expect(inAny(at(mid, side, ring.r - NEAR))).toBe(true);
      const across = at(mid, side, (gap! / 2 + ring.r) / 2);
      expect(inAny({ x: across.x, y: across.y - wide! / 2 + NEAR })).toBe(true);
      expect(inAny({ x: across.x, y: across.y - wide! / 2 - NEAR })).toBe(false);
      expect(inAny({ x: across.x, y: across.y + wide! / 2 + NEAR })).toBe(false);
    }
    // The gate line itself is clear from the gate to the back.
    expect(inAny({ x: ring.x, y: ring.y - ring.r / 2 })).toBe(false);
    expect(inAny({ x: ring.x, y: ring.y + ring.r / 2 })).toBe(false);
    // After a gate: the tell is the card's own, with no first-pass hold.
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    // The strike: the warning stays, unhurting, to the named contact; the rows hurt on that one tick.
    const stamp = f.ctx.ticks(stampS!);
    const from = f.state.clock.tick;
    const liveTicks: number[] = [];
    const strike = f.ctx.ticks(strikeS!);
    for (let t = 0; t < strike; t++) {
      if (hazards(f).some((h) => h.phase === 'live')) liveTicks.push(f.state.clock.tick - from);
      if (t < stamp) expect(hazards(f).map((h) => h.phase)).toEqual(['tell', 'tell']);
      tick(f);
    }
    expect(liveTicks).toEqual([stamp]);
    expect(own(f).step).toBe('recovery');
    expect(hazards(f)).toHaveLength(0);
    // The pikes stand through the recovery and hurt nobody; they are gone before the next tell.
    expect(view(f).props.map((p) => p.kind)).toEqual(['pikes', 'pikes']);
    expect(view(f).props.every((p) => p.solid)).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
    expect(view(f).props).toHaveLength(0);
  });

  it('hurts a rider who stands in a row at the contact, once, and not one who stands in the gap', () => {
    const struck = lordFixture({ rider: true });
    enter(struck);
    toPhase(struck, 2);
    const ring = struck.state.boss!.ring!;
    rideTo(struck, { x: ring.x + gap! / 2 + 1, y: ring.y });
    untilStep(struck, 'recovery', 'V3');
    expect(events(struck, 'riderHit')).toMatchObject([{ class: 'Heavy', attack: 'Pike Wall' }]);

    const safe = lordFixture({ rider: true });
    enter(safe);
    toPhase(safe, 2);
    rideTo(safe, { x: safe.state.boss!.ring!.x, y: safe.state.boss!.ring!.y });
    untilStep(safe, 'recovery', 'V3');
    expect(events(safe, 'riderHit')).toHaveLength(0);
  });
});

describe('V4 Last Gate', () => {
  const [far] = take(V4, 'When', 'Set endpoint to NUM L or the first rim stop');
  const [tellS] = take(V4, 'Tell', '^Charge lane, NUM s');
  const [, wide, paceL, paceS] = take(V4, 'Strike', '^Up to NUM s, Crushing\\. He bursts down the NUM L wide lane at a fixed attack pace of NUM L per NUM s');
  const [, open] = take(V4, 'Recovery', '^NUM s plain, NUM s open');

  function toV4(f: LordFixture, rider: (f: LordFixture) => void): void {
    enter(f);
    toPhase(f, 3);
    until(f, () => { rider(f); return own(f).step === 'tell' && own(f).card === 'V4'; }, 'the tell of V4');
  }

  it('from its warning to its strike: his own run down the lane at the fixed pace, only the moving front hurting, the signature open after it', () => {
    const f = lordFixture();
    // The rider waits at the back of the ring: the whole reach of the card is inside the wall.
    toV4(f, (x) => rideTo(x, { x: x.state.boss!.ring!.x, y: x.state.boss!.ring!.y + x.state.boss!.ring!.r - 1 }));
    const body = lordBody(f);
    const start = { ...body.pos };
    const aim = own(f).aim;
    const foot = at(start, aim, body.hurtRadius);
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'Last Gate' });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Crushing'));
    const side = aim + Math.PI / 2;
    expect(inside(marks[0]!.shape, at(foot, aim, far! - NEAR))).toBe(true);
    expect(inside(marks[0]!.shape, at(foot, aim, far! + NEAR))).toBe(false);
    expect(inside(marks[0]!.shape, at(at(foot, aim, far! / 2), side, wide! / 2 - NEAR))).toBe(true);
    expect(inside(marks[0]!.shape, at(at(foot, aim, far! / 2), side, wide! / 2 + NEAR))).toBe(false);
    // "The first use in III and repeats use the same warning": no first-pass hold.
    const tell = f.ctx.ticks(tellS!);
    for (let i = 1; i < tell; i++) tick(f);
    // He keeps his feet through the whole tell.
    expect(own(f).step).toBe('tell');
    expect(body.pos).toEqual(start);
    tick(f);
    expect(own(f).step).toBe('strike');

    const strike = f.ctx.ticks(far! / (paceL! / paceS!));
    for (let t = 0; t < strike; t++) {
      const gone = (far! * (t + 1)) / strike;
      const head = hazards(f)[0]!;
      expect(head.phase).toBe('live');
      // His body is where the pace puts it, and the hurting front is at his own front.
      expect(Math.hypot(body.pos.x - start.x, body.pos.y - start.y)).toBeCloseTo(gone);
      const front = at(body.pos, aim, body.hurtRadius);
      expect(inside(head.shape, at(front, aim, -NEAR))).toBe(true);
      expect(inside(head.shape, at(front, aim, NEAR))).toBe(false);
      expect(inside(head.shape, at(front, aim, -f.data.number('lord_moving_head_depth_L') - NEAR))).toBe(false);
      tick(f);
    }
    expect(own(f).step).toBe('recovery');
    expect(hazards(f)).toHaveLength(0);
    expect(Math.hypot(body.pos.x - start.x, body.pos.y - start.y)).toBeCloseTo(far!);
    // The signature in the loop's last slot: one opening.
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(open!));
    expect(f.state.boss!.open).toBe(false);
  });

  it('a lane the rim shortens ends at that stop and takes proportionally less time', () => {
    const f = lordFixture();
    // The rider waits at the gate: Vane, who resets toward the gate, runs at the near wall.
    toV4(f, (x) => rideTo(x, { x: x.state.boss!.ring!.x, y: x.state.boss!.ring!.y - x.state.boss!.ring!.r + 1 }));
    const body = lordBody(f);
    const ring = f.state.boss!.ring!;
    const start = { ...body.pos };
    const aim = own(f).aim;
    const travel = toCircle({ x: ring.x, y: ring.y, r: ring.r - body.radius }, start, aim);
    expect(travel).toBeLessThan(far!);
    const foot = at(start, aim, body.hurtRadius);
    expect(inside(hazards(f)[0]!.shape, at(foot, aim, Math.max(travel, wide!) + NEAR))).toBe(false);
    untilStep(f, 'strike', 'V4');
    expect(lasts(f)).toBe(Math.max(1, f.ctx.ticks(travel / (paceL! / paceS!))));
    expect(Math.hypot(body.pos.x - start.x, body.pos.y - start.y)).toBeCloseTo(travel);
    expect(Math.hypot(body.pos.x - ring.x, body.pos.y - ring.y)).toBeLessThanOrEqual(ring.r - body.radius + NEAR);
  });
});

describe('V5 Banner Reversal', () => {
  const [within] = take(V5, 'When', '^Rider within NUM L');
  const [tellS] = take(V5, 'Tell', '^Cone, NUM s');
  const [strikeS, angle, reach] = take(V5, 'Strike', '^NUM s, Heavy\\. The hook sweeps back across a NUM-degree fan out to NUM L');
  const [recoveryS] = take(V5, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: a wider fan than the Gate Sweep, crossed the other way', () => {
    const f = lordFixture();
    const body = enter(f);
    toPhase(f, 3);
    until(f, () => { rideRound(f, within! - NEAR, Math.PI / 2); return own(f).step === 'tell'; }, 'the tell of V5');
    expect(own(f)).toMatchObject({ phase: 3, card: 'V5', slot: 0, fallback: false });
    const aim = own(f).aim;
    const foot = at(body.pos, aim, body.hurtRadius);
    const mark = hazards(f)[0]!;
    expect(hazards(f)).toHaveLength(1);
    expect(mark).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Banner Reversal' });
    const fan = mark.shape as Shape & { kind: 'sector' };
    expect(fan.kind).toBe('sector');
    expect(fan.rOuter).toBe(reach);
    expect(fan.halfAngle).toBeCloseTo(radians(angle!) / 2);
    expect(fan.dir).toBeCloseTo(aim);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    // The first tick of the strike: the side V1 enters at is the side this one leaves at.
    const half = radians(angle!) / 2;
    const v1Enters = at(foot, aim - half + NEAR, reach! / 2);
    const v1Leaves = at(foot, aim + half - NEAR, reach! / 2);
    const live = hazards(f)[0]!;
    expect(live.phase).toBe('live');
    expect(inside(live.shape, v1Leaves)).toBe(true);
    expect(inside(live.shape, v1Enters)).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(strikeS!));
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });
});

describe('V6 To the Gate', () => {
  const [across] = take(V6, 'When', 'the two arena points NUM L left and right');
  const [radius, tellS] = take(V6, 'Tell', '^Two neutral spawn marks of radius NUM L \\(.*\\), NUM s\\.');
  const [strikeS] = take(V6, 'Strike', '^NUM s\\. The rammers step out');
  const [recoveryS] = take(V6, 'Recovery', '^NUM s\\.');
  const [postCall] = take(SECTION, 'Helpers', 'Post-call rest: NUM s');

  function toV6(f: LordFixture): void {
    enter(f);
    toPhase(f, 2);
    untilStep(f, 'tell', 'V6');
  }

  it('from its warning to its strike: two neutral entry marks left and right of the gate, no danger, two Battering Rammers stepping out', () => {
    const f = lordFixture();
    toV6(f);
    const ring = f.state.boss!.ring!;
    // No danger mark: an entry circle hurts nobody.
    expect(hazards(f)).toHaveLength(0);
    const marks = view(f).marks;
    expect(marks.map((m) => m.kind)).toEqual(['entry', 'entry']);
    for (const m of marks) {
      expect(m.r).toBe(radius);
      // Inside the wall, on the gate's side, clear of the rider.
      expect(Math.hypot(m.x - ring.x, m.y - ring.y)).toBeLessThanOrEqual(ring.r - m.r + NEAR);
      expect(m.y).toBeLessThan(ring.y);
      expect(Math.hypot(m.x - f.state.rider.pos.x, m.y - f.state.rider.pos.y)).toBeGreaterThanOrEqual(f.data.number('lord_helper_clearance_L'));
    }
    // The screen's left first, then the right, each the card's distance across from the gate line.
    expect(marks[0]!.x).toBeCloseTo(ring.x - across!);
    expect(marks[1]!.x).toBeCloseTo(ring.x + across!);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));

    // The strike: the rammers stand at their marks at once; they can be hit and cannot hit.
    expect(f.calls.spawned).toHaveLength(2);
    const rammer = Object.entries(f.data.tables.catalogue['Bestiary / LA1: Borderland Keep']!.items).find(([, item]) => item['Shown name']?.raw === 'Battering Rammer')![0];
    f.calls.spawned.forEach((s, i) => {
      expect(s).toMatchObject({ body: rammer, form: 'helper', hp: null, slot: -1 });
      expect(s.pos.x).toBeCloseTo(marks[i]!.x);
      expect(s.pos.y).toBeCloseTo(marks[i]!.y);
    });
    const helpers = f.state.enemies.filter((e) => e.form === 'helper');
    expect(helpers).toHaveLength(2);
    for (const h of helpers) {
      expect(h.contact).toBe(false);
      expect(h.targetable).toBe(true);
      // Held back from a tell, and not stopped: it paces (l.41; helpers-pace.test.ts).
      expect(h.holdAttackUntil).toBeGreaterThan(f.state.clock.tick);
      expect(h.stunUntil).toBeLessThanOrEqual(f.state.clock.tick);
    }
    expect(lasts(f)).toBe(f.ctx.ticks(strikeS!));
    expect(view(f).marks).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
    // A group is alive after the call's recovery: the post-call rest stands in for the rest, and only then
    // may one helper start an attack.
    expect(own(f).step).toBe('rest');
    tick(f);
    expect(helpers.filter((h) => h.holdAttackUntil! <= f.state.clock.tick)).toHaveLength(1);
    expect(lasts(f) + 0).toBe(f.ctx.ticks(postCall!));
    // No reservation crosses the next lord tell.
    expect(own(f).step).toBe('tell');
    expect(helpers.filter((h) => h.holdAttackUntil! <= f.state.clock.tick)).toHaveLength(0);
  });

  it('moves a mark that would stand too near the rider, clockwise from its place', () => {
    const f = lordFixture();
    enter(f);
    toPhase(f, 2);
    const ring = f.state.boss!.ring!;
    const clear = f.data.number('lord_helper_clearance_L');
    const inner = ring.r - radius!;
    const left = { x: ring.x - across!, y: ring.y - Math.sqrt(inner * inner - across! * across!) };
    until(f, () => { rideTo(f, { x: left.x + NEAR, y: left.y + NEAR * 2 }); return own(f).step === 'tell' && own(f).card === 'V6'; }, 'the tell of V6');
    const marks = view(f).marks;
    expect(marks).toHaveLength(2);
    for (const m of marks) {
      expect(Math.hypot(m.x - f.state.rider.pos.x, m.y - f.state.rider.pos.y)).toBeGreaterThanOrEqual(clear + m.r);
      expect(Math.hypot(m.x - ring.x, m.y - ring.y)).toBeCloseTo(inner);
    }
    // Clockwise on the screen from the left point at the top is toward the gate line.
    expect(marks[0]!.x).toBeGreaterThan(left.x);
    expect(Math.hypot(marks[0]!.x - marks[1]!.x, marks[0]!.y - marks[1]!.y)).toBeGreaterThanOrEqual(radius! * 2);
  });

  it('calls none at the cap, removes a helper at the end of its life, and counts no kill for it', () => {
    const f = lordFixture();
    toV6(f);
    untilStep(f, 'strike', 'V6');
    const born = f.state.clock.tick;
    const helpers = f.state.enemies.filter((e) => e.form === 'helper');
    expect(helpers).toHaveLength(2);
    // A Rise again sends the loop back to its first slot, so the next call comes while both still live: at
    // the cap it shows its pose and calls nobody.
    untilStep(f, 'rest', 'V6');
    untilStep(f, 'tell', 'V2');
    f.modules.boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    untilStep(f, 'tell', 'V6');
    expect(f.state.clock.tick - born).toBeLessThan(f.ctx.ticks(f.data.number('lord_helper_lifetime_s')));
    expect(f.state.enemies.filter((e) => e.form === 'helper' && !e.gone)).toHaveLength(2);
    expect(view(f).marks).toHaveLength(0);
    // The end of a helper's life.
    until(f, () => f.calls.removed.length > 0, 'a helper is removed');
    expect(f.state.clock.tick - born).toBe(f.ctx.ticks(f.data.number('lord_helper_lifetime_s')));
    expect(f.calls.removed).toEqual(helpers.map((h) => ({ id: h.id, how: 'faded' })));
    // The failed call still ran its pose and its recovery, and called nobody.
    untilStep(f, 'recovery', 'V6');
    expect(f.calls.spawned).toHaveLength(2);
    expect(f.calls.killed).toHaveLength(0);
    expect(f.state.stats.kills).toBe(0);
  });
});
