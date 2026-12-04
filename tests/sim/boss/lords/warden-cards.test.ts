// The Horned Warden's six cards, one test a card, each from its warning to its strike and its recovery
// (game-plan/ENEMIES-lords.md l.139 to l.203). What a test expects is the plan's own line (plan-lords.ts) or a
// setting; the shapes are read the way step 10 reads them (inside, of the boss's tests).
import { describe, expect, it, vi } from 'vitest';
import type { Shape, Vec } from '../../../../src/sim/contract/index';
import { NEAR, at, enter, events, hazards, inside, kit, lordBody, lordFixture, own, radians, rideRound, rideTo, tick, toPhase, until, untilStep, view } from './helpers';
import type { LordFixture } from './helpers';
import { behind, inRange, lasts, rawOf, toTell } from './lord-suite';
import { take } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const W1 = 'W1. Antler Rush, The Horned Warden';
const W2 = 'W2. Crooked Axe, The Horned Warden';
const W3 = 'W3. Root Snare, The Horned Warden';
const W4 = 'W4. Call the Hunt, The Horned Warden';
const W5 = 'W5. Cut Down the Trail, The Horned Warden';
const W6 = 'W6. Crown in the Oak, The Horned Warden';
const LAND = 2;
const SOUTH = Math.PI / 2;

const warden = (rider = false): LordFixture => lordFixture({ land: LAND, rider });
/** True when a point is in any standing mark of his. */
const marked = (f: LordFixture, p: Vec): boolean => hazards(f).some((h) => inside(h.shape, p));
const part = (f: LordFixture, name: string) => hazards(f).find((h) => h.own['part'] === name);

describe('W1 Antler Rush', () => {
  const [far] = take(W1, 'When', 'Set the end to NUM L');
  const [tellS, wide, forkL, across, tip, notch] = take(W1, 'Tell', '^Charge lane, NUM s\\. Paired fork-shaped chevrons run inside a NUM L strip\\. In the last NUM L the strip flares into a fork NUM L across: two NUM L tips with a NUM L notch');
  const [strikeS, depth, paceL, paceS, finalL] = take(W1, 'Strike', '^Up to NUM s, Heavy once\\. The moving antler front \\(NUM L deep, `lord_moving_head_depth_L`\\) travels at NUM L per NUM s\\. For the final NUM L');
  const [recoveryS] = take(W1, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: a strip toward the locked rider that ends in two fork tips, the notch between them unfilled; he runs it, and in the last stretch only the tips hurt', () => {
    const f = warden();
    const body = enter(f);
    // The first slot of Phase I, at any range: the rider stands at the ring's middle, below him.
    expect(own(f)).toMatchObject({ step: 'tell', card: 'W1', slot: 0 });
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(SOUTH);
    const start = { ...body.pos };
    const foot = at(start, aim, body.hurtRadius);
    const side = aim + Math.PI / 2;
    const strip = far! - forkL!;
    // The fork is as wide as its two tips and its notch, and its length is the strike's last stretch.
    expect(notch! + 2 * tip!).toBeCloseTo(across!);
    expect(finalL).toBe(forkL);
    expect(hazards(f).map((h) => h.own['part'])).toEqual(['strip', 'left', 'right']);
    for (const h of hazards(f)) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Antler Rush', owner: 'boss', ownerId: body.id, once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    }
    const lane = part(f, 'strip')!.shape;
    expect(inside(lane, at(foot, aim, NEAR))).toBe(true);
    expect(inside(lane, at(foot, aim, strip - NEAR))).toBe(true);
    expect(inside(lane, at(at(foot, aim, strip / 2), side, wide! / 2 - NEAR))).toBe(true);
    expect(inside(lane, at(at(foot, aim, strip / 2), side, wide! / 2 + NEAR))).toBe(false);
    // The notch: the middle line of the last stretch is in no mark, across its whole width.
    for (const along of [strip + NEAR, strip + forkL! / 2, far! - NEAR]) {
      expect(marked(f, at(foot, aim, along))).toBe(false);
      expect(marked(f, at(at(foot, aim, along), side, notch! / 2 - NEAR))).toBe(false);
      expect(marked(f, at(at(foot, aim, along), side, -(notch! / 2 - NEAR)))).toBe(false);
    }
    // The tips: each from the notch's edge out to the fork's, to the lane's end and no farther.
    for (const [name, sign] of [['left', -1], ['right', 1]] as const) {
      const shape = part(f, name)!.shape;
      const mid = at(foot, aim, strip + forkL! / 2);
      expect(inside(shape, at(mid, side, sign * (notch! / 2 + NEAR)))).toBe(true);
      expect(inside(shape, at(mid, side, sign * (across! / 2 - NEAR)))).toBe(true);
      expect(inside(shape, at(mid, side, sign * (across! / 2 + NEAR)))).toBe(false);
      expect(inside(shape, at(at(foot, aim, far! + NEAR), side, sign * (notch! / 2 + tip! / 2)))).toBe(false);
    }
    // He stays planted through the tell, which the first pass of Phase I holds longer.
    rideRound(f, 3, 0);
    const tell = f.ctx.ticks(tellS! + kit(f).firstLoopExtraS);
    for (let i = 1; i < tell; i++) tick(f);
    expect(own(f).step).toBe('tell');
    expect(body.pos).toEqual(start);
    expect(own(f).aim).toBe(aim);
    tick(f);
    expect(own(f).step).toBe('strike');

    // The strike: he runs the lane at the card's pace; the front is the antlers'.
    expect(strikeS).toBe(paceS);
    expect(far).toBe(paceL);
    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      const front = (far! * (t + 1)) / of;
      expect(Math.hypot(body.pos.x - start.x, body.pos.y - start.y)).toBeCloseTo(front);
      if (front <= strip) {
        const head = part(f, 'strip')!;
        expect(head.phase).toBe('live');
        expect(inside(head.shape, at(foot, aim, front - NEAR))).toBe(true);
        expect(inside(head.shape, at(foot, aim, front + NEAR))).toBe(false);
        if (front - depth! > NEAR) expect(inside(head.shape, at(foot, aim, front - depth! - NEAR))).toBe(false);
        // The tips wait: marked, not yet live.
        expect(part(f, 'left')!.phase).toBe('tell');
        expect(part(f, 'right')!.phase).toBe('tell');
      } else {
        // The head has lifted: the strip is gone, the two tips alone hurt, and the notch is ridden through.
        expect(part(f, 'strip')).toBeUndefined();
        for (const [name, sign] of [['left', -1], ['right', 1]] as const) {
          const head = part(f, name)!;
          const line = at(foot, side, sign * (notch! / 2 + tip! / 2));
          expect(head.phase).toBe('live');
          expect(inside(head.shape, at(line, aim, front - NEAR))).toBe(true);
          expect(inside(head.shape, at(line, aim, front + NEAR))).toBe(false);
          expect(inside(head.shape, at(line, aim, strip - NEAR))).toBe(false);
        }
        expect(marked(f, at(foot, aim, front - NEAR))).toBe(false);
      }
      tick(f);
    }
    expect(own(f).step).toBe('recovery');
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('a lane the rim cuts ends on arrival, takes less time in proportion, and keeps its fork at its actual end', () => {
    const f = warden();
    const body = enter(f);
    // The rider waits at the wall below him: each rush brings him nearer it, until the wall cuts one.
    const ring = f.state.boss!.ring!;
    const room = (): number => ring.y + ring.r - body.radius - body.pos.y;
    until(f, () => {
      rideTo(f, { x: body.pos.x, y: ring.y + ring.r - 1 });
      const o = own(f);
      return o.step === 'tell' && o.card === 'W1' && o.from === f.state.clock.tick && room() < far! && room() > forkL!;
    }, 'a rush the wall cuts');
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(SOUTH);
    const foot = at(body.pos, aim, body.hurtRadius);
    const travel = room();
    expect(marked(f, at(foot, aim, travel - forkL! - NEAR))).toBe(true);
    expect(marked(f, at(foot, aim, travel - forkL! + NEAR))).toBe(false);
    expect(inside(part(f, 'left')!.shape, at(at(foot, aim, travel - NEAR * 2), aim + Math.PI / 2, -(notch! / 2 + tip! / 2)))).toBe(true);
    untilStep(f, 'strike', 'W1');
    expect(lasts(f)).toBe(Math.max(1, f.ctx.ticks((travel * paceS!) / paceL!)));
    expect(ring.y + ring.r - body.pos.y).toBeCloseTo(body.radius);
  });

  it('hurts the rider once, as a Heavy hit of a lord', () => {
    const f = warden(true);
    enter(f);
    untilStep(f, 'recovery', 'W1');
    const hits = events(f, 'riderHit');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', attack: 'Antler Rush', from: lordBody(f).id });
  });
});

describe('W2 Crooked Axe', () => {
  const [within] = take(W2, 'When', '^Within NUM L');
  const [tellS, inner, reach, angle] = take(W2, 'Tell', '^Hooked Cone edge, NUM s\\. Warn the outer NUM L to NUM L of a NUM-degree sweep');
  const [strikeS] = take(W2, 'Strike', '^NUM s, Hit\\.');
  const [plain, open] = take(W2, 'Recovery', '^NUM s plain, NUM s open');
  const close = (f: LordFixture) => rideRound(f, within! - NEAR, SOUTH);

  it('from its warning to its strike: the outer arc of a fan from his front foot, the pocket under the haft harmless, the hook crossing from his left to his right; open in the last slot of the loop', () => {
    const f = warden();
    const body = enter(f);
    toTell(f, 'W2', () => close(f));
    expect(own(f)).toMatchObject({ slot: 2, fallback: false });
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(SOUTH);
    const foot = at(body.pos, aim, body.hurtRadius);
    const half = radians(angle!) / 2;
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Hit', attack: 'Crooked Axe', once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Hit'));
    expect(marks[0]!.shape).toMatchObject({ kind: 'sector', rInner: inner, rOuter: reach });
    const fan = marks[0]!.shape as Shape & { kind: 'sector' };
    expect(fan.x).toBeCloseTo(foot.x);
    expect(fan.y).toBeCloseTo(foot.y);
    expect(fan.halfAngle).toBeCloseTo(half);
    expect(fan.dir).toBeCloseTo(aim);
    const stood = { ...body.pos };
    expect(lasts(f)).toBe(f.ctx.ticks(tellS! + kit(f).firstLoopExtraS));
    expect(body.pos).toEqual(stood);

    // The strike. Facing down the screen his left is the screen's right: the lesser angle.
    const midR = (inner! + reach!) / 2;
    const entering = at(foot, aim - half + NEAR, midR);
    const leaving = at(foot, aim + half - NEAR, midR);
    const pocket = at(foot, aim, inner! - NEAR);
    const strike = f.ctx.ticks(strikeS!);
    for (let t = 0; t < strike; t++) {
      const live = hazards(f)[0]!;
      expect(live.phase).toBe('live');
      expect(inside(live.shape, entering)).toBe(true);
      expect(inside(live.shape, leaving)).toBe(t === strike - 1);
      expect(inside(live.shape, pocket)).toBe(false);
      expect(inside(live.shape, at(foot, aim, reach! + NEAR))).toBe(false);
      tick(f);
    }
    expect(own(f).step).toBe('recovery');
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(open!));
    expect(f.state.boss!.open).toBe(false);
  });

  it('recovers plain in the middle of the loop of Phase II, with its plain tell', () => {
    const f = warden();
    enter(f);
    toPhase(f, 2);
    toTell(f, 'W2', () => close(f));
    expect(own(f).slot).toBe(1);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    untilStep(f, 'recovery', 'W2');
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(plain!));
  });

  it('walks up when the rider is out of its range, and takes the plain fallback when the walk fails', () => {
    const f = warden();
    enter(f);
    until(f, () => { rideRound(f, within! + 2, SOUTH); return own(f).card === 'W2' || (own(f).slot === 2 && own(f).step === 'tell'); }, 'the third slot');
    expect(own(f)).toMatchObject({ step: 'approach', card: 'W2' });
    until(f, () => { rideRound(f, within! + 2, SOUTH); return own(f).step !== 'approach'; }, 'the walk ends');
    expect(own(f)).toMatchObject({ step: 'tell', card: 'W1', fallback: true, slot: 2 });
  });

  it('hurts a rider in the arc once, as a Hit, and never one in the pocket', () => {
    for (const pocket of [false, true]) {
      const f = warden(true);
      const body = enter(f);
      // In its range, which is taken from his middle: in the arc, or half way into the pocket from his front foot.
      const away = pocket ? body.hurtRadius + inner! / 2 : within! - NEAR;
      // He answers W1 and W3 from behind, then stands in front of the axe.
      until(f, () => {
        const o = own(f);
        if (o.card === 'W2' && o.step !== 'approach') return o.step === 'recovery';
        if (o.step === 'tell' || o.step === 'strike') rideTo(f, behind(f, o, body));
        else rideRound(f, away, o.face);
        return false;
      }, "W2's recovery");
      expect(own(f).fallback).toBe(false);
      expect(events(f, 'riderHit').map((e) => `${e.attack}, ${e.class}`)).toEqual(pocket ? [] : ['Crooked Axe, Hit']);
    }
  });
});

describe('W3 Root Snare', () => {
  const [r, tellS] = take(W3, 'Tell', '^NUM L radius Landing ring, NUM s');
  const [strikeS, stampS] = take(W3, 'Strike', '^NUM s, Hit at NUM s');
  const [recoveryS] = take(W3, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: one ring at the rider\'s locked point, which hurts at the instant the roots breach and at no other', () => {
    const f = warden();
    const body = enter(f);
    toTell(f, 'W3', () => rideRound(f, 4, 0));
    expect(own(f)).toMatchObject({ slot: 1, fallback: false });
    const locked = { ...f.state.rider.pos };
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Hit', attack: 'Root Snare', once: true, shape: { kind: 'circle', x: locked.x, y: locked.y, r } });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Hit'));
    // The mark does not follow the rider after the lock.
    rideRound(f, 4, Math.PI);
    const stood = { ...body.pos };
    expect(lasts(f)).toBe(f.ctx.ticks(tellS! + kit(f).firstLoopExtraS));
    expect(hazards(f)[0]!.shape).toMatchObject({ x: locked.x, y: locked.y });
    expect(body.pos).toEqual(stood);
    // The strike: the warning stands until the roots breach, hurts on that tick, and is gone after it.
    const stamp = f.ctx.ticks(stampS!);
    const strike = f.ctx.ticks(strikeS!);
    for (let t = 0; t < strike; t++) {
      if (t < stamp) expect(hazards(f).map((h) => h.phase)).toEqual(['tell']);
      else if (t === stamp) expect(hazards(f).map((h) => h.phase)).toEqual(['live']);
      else expect(hazards(f)).toHaveLength(0);
      tick(f);
    }
    expect(own(f).step).toBe('recovery');
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('hurts a rider who stays in the ring once, at the breach; the flattened roots after it hurt nobody', () => {
    for (const stays of [true, false]) {
      const f = warden(true);
      const body = enter(f);
      let locked: Vec | null = null;
      let strikeAt = -1;
      until(f, () => {
        const o = own(f);
        if (o.card === 'W3') {
          locked ??= { ...f.state.rider.pos };
          if (o.step === 'strike' && strikeAt < 0) strikeAt = o.from;
          // The one who leaves comes back when the roots lie flat.
          const flat = o.step === 'strike' && f.state.clock.tick - o.from >= f.ctx.ticks(stampS!);
          rideTo(f, stays || flat ? locked : at(locked, 0, r! + 1));
          return o.step === 'recovery';
        }
        if (o.step === 'tell' || o.step === 'strike') rideTo(f, behind(f, o, body));
        return false;
      }, "W3's recovery");
      const hits = events(f, 'riderHit');
      if (!stays) expect(hits).toHaveLength(0);
      else {
        expect(hits).toHaveLength(1);
        expect(hits[0]).toMatchObject({ class: 'Hit', attack: 'Root Snare', tick: strikeAt + f.ctx.ticks(stampS!) });
      }
    }
  });
});

describe('W4 Call the Hunt', () => {
  const [out] = take(W4, 'When', 'entry points at radius NUM L');
  const [r, tellS] = take(W4, 'Tell', '^Two neutral spawn marks of radius NUM L .*?, NUM s');
  const [strikeS] = take(W4, 'Strike', '^NUM s, no damage');
  const [recoveryS] = take(W4, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: two neutral marks opposite each other, clear of the rider; the wolves step out at them, and nothing of it hurts', () => {
    const f = warden(true);
    const body = enter(f);
    toPhase(f, 2);
    inRange(f);
    untilStep(f, 'tell', 'W4');
    expect(own(f).slot).toBe(0);
    const ring = f.state.boss!.ring!;
    const marks = view(f).marks;
    expect(marks).toHaveLength(2);
    expect(hazards(f)).toHaveLength(0);
    for (const m of marks) {
      expect(m).toMatchObject({ kind: 'entry', card: 'W4', r });
      expect(Math.hypot(m.x - ring.x, m.y - ring.y)).toBeCloseTo(out!);
      expect(Math.hypot(m.x - f.state.rider.pos.x, m.y - f.state.rider.pos.y)).toBeGreaterThanOrEqual(kit(f).helperClearL + r!);
    }
    // Opposite across the ring's middle, and square to the line from him to the rider: his left first.
    expect(marks[0]!.x + marks[1]!.x).toBeCloseTo(2 * ring.x);
    expect(marks[0]!.y + marks[1]!.y).toBeCloseTo(2 * ring.y);
    const toRider = Math.atan2(f.state.rider.pos.y - body.pos.y, f.state.rider.pos.x - body.pos.x);
    expect(Math.atan2(marks[0]!.y - ring.y, marks[0]!.x - ring.x)).toBeCloseTo(toRider - Math.PI / 2);
    const tell = f.ctx.ticks(tellS!);
    for (let i = 1; i < tell; i++) tick(f);
    expect(own(f).step).toBe('tell');
    expect(f.calls.spawned).toHaveLength(0);
    tick(f);
    expect(own(f).step).toBe('strike');
    // The wolves stand at the marks' centres from the strike's first tick, hittable and harmless.
    expect(f.calls.spawned.map((s) => s.pos)).toEqual(marks.map((m) => ({ x: m.x, y: m.y })));
    expect(f.calls.spawned.every((s) => s.form === 'helper')).toBe(true);
    for (const h of own(f).helpers) {
      const wolf = f.state.enemies.find((e) => e.id === h.id)!;
      expect(wolf).toMatchObject({ contact: false, targetable: true, gone: false });
    }
    expect(lasts(f)).toBe(f.ctx.ticks(strikeS!));
    expect(view(f).marks).toHaveLength(0);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
    expect(events(f, 'riderHit')).toHaveLength(0);
  });

  it('a mark too near the rider is turned clockwise to the nearest place clear of him', () => {
    const f = warden();
    const body = enter(f);
    toPhase(f, 2);
    const ring = f.state.boss!.ring!;
    // From his stand no reference is near any rider, so the test's hand moves him: in the last rest of the
    // loop he is put to the right of the ring's middle and the rider below him, near where his left mark
    // (the screen's right as he faces down it) would be.
    until(f, () => { inRange(f); return own(f).step === 'rest' && own(f).slot === 2; }, 'the last rest of the loop');
    const stood = at(ring, 0, out! - kit(f).helperClearL);
    const place = () => {
      body.pos = { ...stood };
      body.prev = { ...stood };
      rideTo(f, at(stood, SOUTH, kit(f).helperClearL / 2));
    };
    toTell(f, 'W4', place);
    const ref = at(ring, 0, out!);
    const need = kit(f).helperClearL + r!;
    expect(Math.hypot(ref.x - f.state.rider.pos.x, ref.y - f.state.rider.pos.y)).toBeLessThan(need);
    const marks = view(f).marks;
    expect(marks).toHaveLength(2);
    for (const m of marks) {
      expect(Math.hypot(m.x - ring.x, m.y - ring.y)).toBeCloseTo(out!);
      expect(Math.hypot(m.x - f.state.rider.pos.x, m.y - f.state.rider.pos.y)).toBeGreaterThanOrEqual(need);
    }
    // Clockwise on the screen is the state's growing angle: the first mark has left its reference that way,
    // by less than a quarter turn; the second stands at its own.
    const turned = Math.atan2(marks[0]!.y - ring.y, marks[0]!.x - ring.x);
    expect(turned).toBeGreaterThan(0);
    expect(turned).toBeLessThan(Math.PI / 2);
    expect(marks[1]!.x).toBeCloseTo(ring.x - out!);
    expect(marks[1]!.y).toBeCloseTo(ring.y);
  });
});

describe('W5 Cut Down the Trail', () => {
  const [wide, long, tellS] = take(W5, 'Tell', '^NUM L wide, up to NUM L Bolt line, NUM s');
  const [strikeS, paceL, paceS] = take(W5, 'Strike', '^Up to NUM s, Heavy\\. A split in the loam runs at a fixed pace of NUM L per NUM s');
  const [plain, open] = take(W5, 'Recovery', '^NUM s plain, NUM s open');

  it('from its warning to its strike: a line from him across the locked rider, only its moving front hurting; he stays planted; open in the last slot of Phase II', () => {
    const f = warden();
    const body = enter(f);
    toPhase(f, 2);
    toTell(f, 'W5', () => inRange(f));
    expect(own(f)).toMatchObject({ slot: 2, fallback: false });
    const aim = own(f).aim;
    const foot = at(body.pos, aim, body.hurtRadius);
    const side = aim + Math.PI / 2;
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Cut Down the Trail', once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    expect(inside(marks[0]!.shape, at(foot, aim, NEAR))).toBe(true);
    expect(inside(marks[0]!.shape, at(foot, aim, long! - NEAR))).toBe(true);
    expect(inside(marks[0]!.shape, at(foot, aim, long! + NEAR))).toBe(false);
    expect(inside(marks[0]!.shape, at(at(foot, aim, long! / 2), side, wide! / 2 - NEAR))).toBe(true);
    expect(inside(marks[0]!.shape, at(at(foot, aim, long! / 2), side, wide! / 2 + NEAR))).toBe(false);
    const stood = { ...body.pos };
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    expect(strikeS).toBe(paceS);
    expect(long).toBe(paceL);
    const depth = f.data.number('lord_moving_head_depth_L');
    const strike = f.ctx.ticks(strikeS!);
    for (let t = 0; t < strike; t++) {
      const head = hazards(f)[0]!;
      const front = (long! * (t + 1)) / strike;
      expect(head.phase).toBe('live');
      expect(inside(head.shape, at(foot, aim, front - NEAR))).toBe(true);
      expect(inside(head.shape, at(foot, aim, front + NEAR))).toBe(false);
      expect(inside(head.shape, at(foot, aim, -NEAR))).toBe(false);
      if (front - depth > NEAR) expect(inside(head.shape, at(foot, aim, front - depth - NEAR))).toBe(false);
      tick(f);
    }
    expect(body.pos).toEqual(stood);
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(open!));
    // No post-call rest after it: the land's base rest.
    expect(own(f).step).toBe('rest');
    expect(lasts(f)).toBe(f.ctx.ticks(kit(f).restS));
  });

  it('paces his living wolves to opposite flanks of the trail, harmless, adds none; plain in the middle of Phase III; a line the rim cuts is shorter in time', () => {
    const f = warden();
    const body = enter(f);
    toPhase(f, 2);
    toTell(f, 'W5', () => inRange(f));
    const wolves = own(f).helpers.map((h) => f.state.enemies.find((e) => e.id === h.id)!);
    expect(wolves).toHaveLength(2);
    const aim = own(f).aim;
    const across = (p: Vec): number => -(p.x - body.pos.x) * Math.sin(aim) + (p.y - body.pos.y) * Math.cos(aim);
    const walk = f.data.number('speed_walk') * f.data.number('knight_ride_speed_L_s');
    // Both wolves put on one side of the trail: one must cross to the other flank.
    wolves[0]!.pos = at(at(body.pos, aim, 3), aim + Math.PI / 2, 3);
    wolves[1]!.pos = at(at(body.pos, aim, 4), aim + Math.PI / 2, 3);
    const places = [1, -1].map((s) => at(at(body.pos, aim, Math.hypot(f.state.rider.pos.x - body.pos.x, f.state.rider.pos.y - body.pos.y)), aim + Math.PI / 2, s * kit(f).helperClearL));
    const before = wolves.map((w, i) => Math.hypot(w.pos.x - places[i]!.x, w.pos.y - places[i]!.y));
    until(f, () => {
      const was = wolves.map((w) => ({ ...w.pos }));
      tick(f);
      wolves.forEach((w, i) => expect(Math.hypot(w.pos.x - was[i]!.x, w.pos.y - was[i]!.y)).toBeLessThanOrEqual(walk / f.data.stepHz + NEAR));
      return own(f).step === 'recovery';
    }, "W5's recovery");
    wolves.forEach((w, i) => expect(Math.hypot(w.pos.x - places[i]!.x, w.pos.y - places[i]!.y)).toBeLessThan(before[i]!));
    expect(Math.sign(across(wolves[0]!.pos))).toBe(1);
    expect(across(wolves[1]!.pos)).toBeLessThan(3);
    expect(f.calls.spawned).toHaveLength(2);
    expect(wolves.every((w) => w.contact === false)).toBe(true);

    // Phase III: its second slot, plain; the rider at the wall behind him cuts the line.
    toPhase(f, 3);
    const ring = f.state.boss!.ring!;
    toTell(f, 'W5', () => inRange(f));
    expect(own(f).slot).toBe(1);
    untilStep(f, 'recovery', 'W5');
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(plain!));
    until(f, () => own(f).loop === 1 && own(f).step === 'rest' && own(f).slot === 0, "the next loop's first rest");
    const outward = Math.atan2(body.pos.y - ring.y, body.pos.x - ring.x);
    toTell(f, 'W5', () => rideTo(f, at(ring, outward, ring.r - 1)));
    const foot = at(body.pos, own(f).aim, body.hurtRadius);
    const travel = ring.r - Math.hypot(foot.x - ring.x, foot.y - ring.y);
    expect(travel).toBeLessThan(long!);
    untilStep(f, 'strike', 'W5');
    expect(lasts(f)).toBe(Math.max(1, f.ctx.ticks((travel * paceS!) / paceL!)));
  });

  it('hurts a rider on the trail once, as a Heavy hit of a lord', () => {
    const f = warden(true);
    const body = enter(f);
    toPhase(f, 2);
    until(f, () => {
      const o = own(f);
      if (o.card === 'W5') return o.step === 'recovery';
      if (o.step === 'tell' || o.step === 'strike') rideTo(f, behind(f, o, body));
      else rideRound(f, body.hurtRadius + 2, o.face);
      return false;
    }, "W5's recovery");
    expect(events(f, 'riderHit').map((e) => `${e.attack}, ${e.class}`)).toEqual(['Cut Down the Trail, Heavy']);
  });
});

describe('W6 Crown in the Oak', () => {
  const [wide, apart, long, knot, from, clear] = take(W6, 'When', 'angle two NUM L ground branches NUM degrees apart, each up to NUM L\\. Their shared root knot \\(radius NUM L\\) pulses only on launch\\. From NUM L outward the notch between the branches provides at least NUM L of clear width');
  const [tellS] = take(W6, 'Tell', '^Two forked Fissure strips with a joined root knot, NUM s');
  const [strikeS, launchS, depth, paceL, paceS] = take(W6, 'Strike', '^Up to NUM s, Crushing once\\. At NUM s he gouges the root knot and both NUM L deep branch fronts launch at NUM L per NUM s');
  const [plain, open] = take(W6, 'Recovery', '^NUM s plain, NUM s open');

  it('from its warning to its strike: a root knot at his front foot and two branches that open on the locked rider, the notch between them clear; the knot hurts on the launch alone, each front as it runs; open as the signature', () => {
    const f = warden();
    const body = enter(f);
    toPhase(f, 3);
    toTell(f, 'W6', () => inRange(f));
    expect(own(f)).toMatchObject({ slot: 2, fallback: false });
    const aim = own(f).aim;
    const foot = at(body.pos, aim, body.hurtRadius);
    const half = radians(apart!) / 2;
    expect(hazards(f).map((h) => h.own['part'])).toEqual(['knot', 'left', 'right']);
    for (const h of hazards(f)) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'Crown in the Oak', once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Crushing'));
    }
    expect(part(f, 'knot')!.shape).toMatchObject({ kind: 'circle', r: knot });
    expect((part(f, 'knot')!.shape as Shape & { kind: 'circle' }).x).toBeCloseTo(foot.x);
    expect((part(f, 'knot')!.shape as Shape & { kind: 'circle' }).y).toBeCloseTo(foot.y);
    for (const [name, sign] of [['left', -1], ['right', 1]] as const) {
      const shape = part(f, name)!.shape;
      const dir = aim + sign * half;
      expect(inside(shape, at(foot, dir, long! - NEAR))).toBe(true);
      expect(inside(shape, at(foot, dir, long! + NEAR))).toBe(false);
      expect(inside(shape, at(at(foot, dir, long! / 2), dir + Math.PI / 2, wide! / 2 - NEAR))).toBe(true);
      expect(inside(shape, at(at(foot, dir, long! / 2), dir + Math.PI / 2, wide! / 2 + NEAR))).toBe(false);
    }
    // The notch: from the stated distance outward, the stated clear width between the branches.
    for (const along of [from!, (from! + long!) / 2]) {
      for (const off of [-(clear! / 2 - NEAR), 0, clear! / 2 - NEAR]) expect(marked(f, at(at(foot, aim, along), aim + Math.PI / 2, off))).toBe(false);
    }
    const stood = { ...body.pos };
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    expect(launchS).toBe(0);
    expect(long).toBe(paceL);
    expect(strikeS).toBe(paceS);
    const strike = f.ctx.ticks(strikeS!);
    for (let t = 0; t < strike; t++) {
      // The knot: live on the launch's tick, gone after it.
      if (t === 0) expect(part(f, 'knot')!.phase).toBe('live');
      else expect(part(f, 'knot')).toBeUndefined();
      const front = (long! * (t + 1)) / strike;
      for (const [name, sign] of [['left', -1], ['right', 1]] as const) {
        const head = part(f, name)!;
        const dir = aim + sign * half;
        expect(head.phase).toBe('live');
        expect(inside(head.shape, at(foot, dir, front - NEAR))).toBe(true);
        expect(inside(head.shape, at(foot, dir, front + NEAR))).toBe(false);
        if (front - depth! > NEAR) expect(inside(head.shape, at(foot, dir, front - depth! - NEAR))).toBe(false);
      }
      tick(f);
    }
    // "He does not charge or move the rider."
    expect(body.pos).toEqual(stood);
    expect(own(f).step).toBe('recovery');
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(open!));
    expect(plain).toBeLessThan(open!);
  });

  it('a branch the rim cuts ends on arrival while the other runs on', () => {
    const f = warden();
    const body = enter(f);
    toPhase(f, 3);
    const ring = f.state.boss!.ring!;
    // The test's hand puts him near the wall in the rest before the card, the rider at his side and toward
    // the wall: both branches meet the wall, one sooner than the other.
    until(f, () => { inRange(f); return own(f).step === 'rest' && own(f).slot === 1; }, 'the rest before W6');
    const stood = at(ring, SOUTH, ring.r - body.radius - 2);
    toTell(f, 'W6', () => {
      body.pos = { ...stood };
      body.prev = { ...stood };
      rideRound(f, 2, SOUTH - Math.PI / 8);
    });
    expect(own(f)).toMatchObject({ loop: 0, fallback: false });
    const aim = own(f).aim;
    const foot = at(body.pos, aim, body.hurtRadius);
    const half = radians(apart!) / 2;
    const reach = (dir: number): number => {
      const ox = foot.x - ring.x;
      const oy = foot.y - ring.y;
      const b = ox * Math.cos(dir) + oy * Math.sin(dir);
      return Math.min(long!, -b + Math.sqrt(b * b - (ox * ox + oy * oy - ring.r * ring.r)));
    };
    const ends = { left: reach(aim - half), right: reach(aim + half) };
    const [short, other] = ends.left < ends.right ? (['left', 'right'] as const) : (['right', 'left'] as const);
    expect(ends[short]).toBeLessThan(ends[other]);
    expect(ends[other]).toBeLessThan(long!);
    const dir = aim + (short === 'left' ? -half : half);
    expect(inside(part(f, short)!.shape, at(foot, dir, ends[short] - NEAR))).toBe(true);
    expect(inside(part(f, short)!.shape, at(foot, dir, ends[short] + NEAR))).toBe(false);
    untilStep(f, 'strike', 'W6');
    // The strike lasts as long as the longer branch.
    expect(own(f).until - own(f).from).toBe(Math.max(1, f.ctx.ticks((ends[other] * paceS!) / paceL!)));
    const arrives = Math.ceil((ends[short] * paceS! * f.data.stepHz) / paceL!);
    expect(arrives).toBeLessThan(own(f).until - own(f).from);
    for (let t = 0; t < arrives; t++) tick(f);
    expect(part(f, short)).toBeUndefined();
    expect(part(f, other)!.phase).toBe('live');
  });

  it("hurts a rider at the fork's base once, as a Crushing hit; one in the notch rides free", () => {
    for (const [away, wanted] of [[knot! / 2, ['Crown in the Oak, Crushing']], [from! + 1, []]] as const) {
      const f = warden(true);
      const body = enter(f);
      toPhase(f, 3);
      until(f, () => {
        const o = own(f);
        if (o.card === 'W6') {
          if (o.step === 'tell' && f.state.clock.tick === o.from) return false;
          rideTo(f, at(at(body.pos, o.aim, body.hurtRadius), o.aim, away));
          return o.step === 'recovery';
        }
        if (o.step === 'tell' || o.step === 'strike') rideTo(f, behind(f, o, body));
        else rideRound(f, body.hurtRadius + 2, o.face);
        return false;
      }, "W6's recovery");
      expect(own(f).fallback).toBe(false);
      expect(events(f, 'riderHit').map((e) => `${e.attack}, ${e.class}`)).toEqual(wanted);
    }
  });
});
