// The Pharaoh of Dust's seven cards, one test a card and more, each from its warning to its strike and its
// recovery (game-plan/ENEMIES-lords.md l.295 to l.370). What a test expects is the plan's own line
// (plan-lords.ts) or a setting; the shapes are read the way step 10 reads them (inside, of the boss's tests).
import { describe, expect, it, vi } from 'vitest';
import { wholeOf } from '../../../../src/sim/contract/index';
import type { AnyShape, Enemy, Hazard, HazardShape, Shape, Solid, Vec } from '../../../../src/sim/contract/index';
import { lordOf } from '../../../../src/sim/boss/lords/index';
import { answerable, lordOwn, ridesOn, wayOut } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { NEAR, at, enter, events, hazards, hit, inside, kit, lordBody, lordFixture, own, radians, rideTo, tick, toPhase, until, view } from './helpers';
import type { LordFixture } from './helpers';
import { inRange, lasts, rawOf, toTell } from './lord-suite';
import { pharaohAnswer } from './pharaoh-answers';
import { take, takeWords } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const D1 = 'D1. Twin Pillar Sight, Pharaoh of Dust';
const D2 = 'D2. Sandstorm Wall, Pharaoh of Dust';
const D3 = 'D3. Beneath the Crown, Pharaoh of Dust';
const D4 = 'D4. Sarcophagus Mouth, Pharaoh of Dust';
const D5 = 'D5. Crossed Horizons, Pharaoh of Dust';
const D6 = 'D6. The Two Sand Glasses, Pharaoh of Dust';
const D7 = 'D7. Pillars of the Last Door, Pharaoh of Dust';
const LAND = 4;
const QUARTER = Math.PI / 2;
/** Lengths of the tests, to stand a rider well inside a thing or well away from it: no numbers of the game. */
const STEP = 2;
const FAR = 6;

const pharaoh = (rider = false): LordFixture => lordFixture({ land: LAND, rider });
const ringOf = (f: LordFixture) => f.state.boss!.ring!;
const parts = (f: LordFixture, name: string): Hazard[] => hazards(f).filter((h) => h.own['part'] === name);
const of = (f: LordFixture, code: string): Hazard[] => hazards(f).filter((h) => h.own['card'] === code);
const marked = (f: LordFixture, p: Vec): boolean => hazards(f).some((h) => inside(h.shape, p));
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const range = (from: number, to: number): number[] => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);
const circle = (s: HazardShape): Shape & { kind: 'circle' } => {
  // What the shape is, its hole filled (CONTRACT 3C, wholeOf): no lord lays a shape with a hole.
  const whole = wholeOf(s);
  if (whole.kind !== 'circle') throw new Error(`a ${whole.kind} is no circle`);
  return whole;
};
/** How far along an aim from a point the ring's wall is. */
function toWall(f: LordFixture, from: Vec, aim: number): number {
  const ring = ringOf(f);
  const ox = from.x - ring.x;
  const oy = from.y - ring.y;
  const b = ox * Math.cos(aim) + oy * Math.sin(aim);
  return -b + Math.sqrt(b * b - (ox * ox + oy * oy - ring.r * ring.r));
}

/**
 * The strike under way, to its end: for each mark (by the name `name` gives it) the strike's ticks, from 0, on
 * which it was live, and its ticks in all.
 */
function strikeLog(f: LordFixture, name: (h: Hazard) => string): { ticks: number; live: Record<string, number[]> } {
  const o = own(f);
  expect(o.step).toBe('strike');
  const card = o.card;
  const from = o.from;
  const live: Record<string, number[]> = {};
  while (own(f).step === 'strike' && own(f).card === card) {
    for (const h of hazards(f)) if (h.phase === 'live') (live[name(h)] ??= []).push(f.state.clock.tick - from);
    tick(f);
  }
  return { ticks: f.state.clock.tick - from, live };
}
const byPart = (h: Hazard): string => String(h.own['part']);

/**
 * The hits of one card on a rider with the real rider's rules, who stands where `stand` says through the
 * card's tell and strike and answers every other card of the Pharaoh.
 */
function hitsOf(card: string, phase: number, stand: (f: LordFixture, body: Enemy) => Vec, lock: (f: LordFixture) => void = inRange): string[] {
  const f = pharaoh(true);
  const body = enter(f);
  toPhase(f, phase);
  let seen = false;
  until(f, () => {
    const o = own(f);
    const busy = o.step === 'tell' || o.step === 'strike';
    if (busy && o.card === card && !o.fallback) {
      seen = true;
      // Once his marks are gone (spent by the hit, or by their own end) he stays where he is.
      if (of(f, card).length > 0) rideTo(f, stand(f, body));
    } else if (seen) return true;
    else if (busy) {
      const to = pharaohAnswer(f, o, body);
      if (to) rideTo(f, to);
    } else lock(f);
    return false;
  }, `${card}'s recovery`);
  return events(f, 'riderHit').map((e) => `${e.attack}, ${e.class}`);
}

describe('D1 Twin Pillar Sight', () => {
  const [wide, tellS, seam] = take(D1, 'Tell', '^Two NUM L Bolt lines, NUM s\\..* Keep NUM L unfilled between inner edges');
  const [strikeS, lightS, long] = take(D1, 'Strike', '^NUM s, Heavy\\. At NUM s, two fixed parallel floor beams light and stay live to cutoff, up to NUM L long, clipped at the rim');
  const [plainS, openS] = take(D1, 'Recovery', '^NUM s plain, NUM s open\\.');

  it('from its warning to its strike: two parallel lines toward the locked rider, the stated seam between their inner edges; they light at the named instant and stay live to the cutoff', () => {
    const f = pharaoh();
    const body = enter(f);
    toTell(f, 'D1', () => inRange(f));
    expect(own(f)).toMatchObject({ slot: 0, fallback: false });
    const aim = own(f).aim;
    const rider = f.state.rider.pos;
    expect(Math.cos(aim - Math.atan2(rider.y - body.pos.y, rider.x - body.pos.x))).toBeCloseTo(1);
    expect(hazards(f)).toHaveLength(2);
    for (const h of hazards(f)) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Twin Pillar Sight', owner: 'boss', ownerId: body.id, once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
      // A beam's line is its rectangle, the contract's box (the keeper's row O823): `w` is its half width.
      expect(h.shape).toMatchObject({ kind: 'box', w: wide! / 2 });
    }
    // Across the lines at a step along the aim: seam, line, floor, to each side.
    const on = at(body.pos, aim, STEP);
    expect(marked(f, on)).toBe(false);
    for (const side of [-1, 1]) {
      const across = aim + side * QUARTER;
      expect(marked(f, at(on, across, seam! / 2 - NEAR))).toBe(false);
      expect(marked(f, at(on, across, seam! / 2 + NEAR))).toBe(true);
      expect(marked(f, at(on, across, seam! / 2 + wide! - NEAR))).toBe(true);
      expect(marked(f, at(on, across, seam! / 2 + wide! + NEAR))).toBe(false);
      // "up to 7 L long": from abreast of him, no part of it behind him.
      const from = at(body.pos, across, seam! / 2 + wide! / 2);
      expect(toWall(f, from, aim)).toBeGreaterThan(long!);
      expect(marked(f, at(from, aim, long! - NEAR))).toBe(true);
      expect(marked(f, at(from, aim, long! + NEAR))).toBe(false);
      expect(marked(f, at(from, aim, NEAR))).toBe(true);
      expect(marked(f, at(from, aim, -NEAR))).toBe(false);
    }
    // The lines are fixed: the rider rides off and they stay.
    const shapes = hazards(f).map((h) => ({ ...h.shape }));
    rideTo(f, at(body.pos, aim + QUARTER, FAR));
    expect(lasts(f)).toBe(f.ctx.ticks(tellS! + kit(f).firstLoopExtraS));
    expect(hazards(f).map((h) => h.shape)).toEqual(shapes);
    const log = strikeLog(f, () => 'beam');
    expect(log.ticks).toBe(f.ctx.ticks(strikeS!));
    // Both beams, on every tick from the named instant to the cutoff.
    const lit = range(f.ctx.ticks(lightS!), log.ticks);
    expect(log.live['beam']).toEqual(lit.flatMap((t) => [t, t]));
    // "No burn after the beams fade"; the first slot of the loop recovers plain.
    expect(hazards(f)).toHaveLength(0);
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(plainS!));
    expect(openS).toBeGreaterThan(plainS!);
  });

  it('a line the rim cuts ends at the rim', () => {
    const f = pharaoh();
    const body = enter(f);
    const ring = ringOf(f);
    // The test's hand: he is put near the wall, the rider between him and it, before the lock of his second D1.
    until(f, () => { inRange(f); return own(f).card !== 'D1'; }, 'the first D1 is over');
    body.pos = at(ring, 0, ring.r - long! / 2);
    body.prev = { ...body.pos };
    toTell(f, 'D1', () => rideTo(f, at(body.pos, 0, STEP)));
    expect(own(f).fallback).toBe(false);
    const aim = own(f).aim;
    expect(hazards(f)).toHaveLength(2);
    for (const side of [-1, 1]) {
      const from = at(body.pos, aim + side * QUARTER, seam! / 2 + wide! / 2);
      const wall = toWall(f, from, aim);
      expect(wall).toBeLessThan(long!);
      expect(marked(f, at(from, aim, wall - NEAR))).toBe(true);
      expect(marked(f, at(from, aim, wall + NEAR))).toBe(false);
    }
  });

  it('in the last slot of Phase II it recovers open', () => {
    const f = pharaoh();
    enter(f);
    toPhase(f, 2);
    toTell(f, 'D1', () => inRange(f));
    expect(own(f).slot).toBe(3);
    until(f, () => own(f).step === 'recovery', 'D1 recovers');
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(openS!));
  });

  it('hurts a rider in a beam once, as a Heavy hit; one who holds the seam rides free', () => {
    expect(hitsOf('D1', 1, (f, body) => at(at(body.pos, own(f).aim, STEP), own(f).aim + QUARTER, seam! / 2 + wide! / 2))).toEqual(['Twin Pillar Sight, Heavy']);
    expect(hitsOf('D1', 1, (f, body) => at(body.pos, own(f).aim, STEP))).toEqual([]);
  });
});

describe('D2 Sandstorm Wall', () => {
  const [tellS, wide, beyond] = take(D2, 'Tell', '^One broad Stampede bank, NUM s\\. Its NUM L wide sweep runs from the chosen rim through center to NUM L beyond it');
  const [strikeS, thick] = take(D2, 'Strike', '^NUM s, Heavy\\. One NUM L thick moving front crosses the marked length at locked length divided by');
  const [plainS, openS] = take(D2, 'Recovery', '^NUM s plain, NUM s open\\.');

  it('from its warning to its strike: one bank from the rim farther from the rider through the middle and beyond; only its moving front hurts, at the marked length over the strike\'s time', () => {
    const f = pharaoh();
    const body = enter(f);
    const ring = ringOf(f);
    const gate = view(f).gate;
    // The rider on the back half: the bank starts at the gate.
    toTell(f, 'D2', () => rideTo(f, at(ring, gate + Math.PI, STEP)));
    expect(own(f)).toMatchObject({ slot: 2, fallback: false });
    expect(hazards(f)).toHaveLength(1);
    const h = hazards(f)[0]!;
    expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Sandstorm Wall', owner: 'boss', ownerId: body.id, once: true });
    expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    const start = at(ring, gate, ring.r);
    const down = gate + Math.PI;
    const length = ring.r + beyond!;
    expect(inside(h.shape, at(start, down, NEAR))).toBe(true);
    expect(inside(h.shape, at(start, down, length - NEAR))).toBe(true);
    expect(inside(h.shape, at(start, down, length + NEAR))).toBe(false);
    // "both flanks remain possible exits".
    for (const side of [-1, 1]) {
      expect(inside(h.shape, at({ x: ring.x, y: ring.y }, down + side * QUARTER, wide! / 2 - NEAR))).toBe(true);
      expect(inside(h.shape, at({ x: ring.x, y: ring.y }, down + side * QUARTER, wide! / 2 + NEAR))).toBe(false);
    }
    expect(lasts(f)).toBe(f.ctx.ticks(tellS! + kit(f).firstLoopExtraS));
    expect(own(f).step).toBe('strike');
    const ticks = f.ctx.ticks(strikeS!);
    const from = own(f).from;
    while (own(f).step === 'strike') {
      const t = f.state.clock.tick - from;
      const front = (length * (t + 1)) / ticks;
      expect(h.phase).toBe('live');
      expect(inside(h.shape, at(start, down, front - NEAR))).toBe(true);
      expect(inside(h.shape, at(start, down, front + NEAR))).toBe(false);
      if (front > thick!) {
        expect(inside(h.shape, at(start, down, front - thick! + NEAR))).toBe(true);
        expect(inside(h.shape, at(start, down, front - thick! - NEAR))).toBe(false);
      }
      // The front is the bank's whole width across.
      expect(inside(h.shape, at(at(start, down, front - Math.min(front, thick!) / 2), down + QUARTER, wide! / 2 - NEAR))).toBe(true);
      expect(inside(h.shape, at(at(start, down, front - Math.min(front, thick!) / 2), down + QUARTER, wide! / 2 + NEAR))).toBe(false);
      tick(f);
    }
    expect(f.state.clock.tick - from).toBe(ticks);
    // "the front spills flat at the stop line"; the last slot of Phase I recovers open.
    expect(hazards(f)).toHaveLength(0);
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(openS!));
    expect(openS).toBeGreaterThan(plainS!);
  });

  it('a rider on the gate\'s half is swept from the back rim', () => {
    const f = pharaoh();
    enter(f);
    const ring = ringOf(f);
    const gate = view(f).gate;
    toTell(f, 'D2', () => rideTo(f, at(ring, gate, STEP)));
    const h = hazards(f)[0]!;
    const back = at(ring, gate + Math.PI, ring.r);
    expect(inside(h.shape, at(back, gate, NEAR))).toBe(true);
    expect(inside(h.shape, at(back, gate, ring.r + beyond! - NEAR))).toBe(true);
    expect(inside(h.shape, at(back, gate, ring.r + beyond! + NEAR))).toBe(false);
  });

  it('hurts a rider in the bank\'s path once, as a Heavy hit; a short turn across its edge rides free', () => {
    const lock = (f: LordFixture): void => rideTo(f, at(ringOf(f), view(f).gate + Math.PI, STEP));
    expect(hitsOf('D2', 1, (f) => at(ringOf(f), view(f).gate + Math.PI, STEP), lock)).toEqual(['Sandstorm Wall, Heavy']);
    expect(hitsOf('D2', 1, (f, body) => pharaohAnswer(f, own(f), body)!, lock)).toEqual([]);
  });
});

describe('D3 Beneath the Crown', () => {
  const [ahead, most] = take(D3, 'When', 'Take a point NUM L ahead of the locked rider heading, or at the rider if still\\. Clamp the endpoint to the nearest legal point no more than NUM L from the Pharaoh');
  const [r, tellS] = take(D3, 'Tell', '^NUM L radius Landing ring, NUM s\\.');
  const [strikeS, eruptS] = take(D3, 'Strike', '^NUM s, Heavy\\. At NUM s the sand column erupts inside the final ring only');
  const [recS] = take(D3, 'Recovery', '^NUM s\\.');

  /** The fight at D3's lock (the first tell of Phase II), the rider put where `place` says before it. */
  function locked(place: (f: LordFixture, body: Enemy) => void): { f: LordFixture; body: Enemy; from: Vec } {
    const f = pharaoh();
    const body = enter(f);
    place(f, body);
    const from = { ...body.pos };
    toPhase(f, 2);
    return { f, body, from };
  }

  it('from its warning to its strike: a ring at the still rider; he travels the straight seam to it through the whole tell, hittable all the way, and the sand erupts in the ring alone', () => {
    const { f, body, from } = locked((g, b) => rideTo(g, at(b.pos, QUARTER / 2, STEP)));
    expect(own(f)).toMatchObject({ step: 'tell', card: 'D3', slot: 0, fallback: false });
    const end = { ...f.state.rider.pos };
    expect(far(end, from)).toBeLessThan(most!);
    expect(hazards(f)).toHaveLength(1);
    const h = hazards(f)[0]!;
    expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Beneath the Crown', owner: 'boss', ownerId: body.id, once: true });
    expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    expect(circle(h.shape)).toMatchObject({ r });
    expect(circle(h.shape).x).toBeCloseTo(end.x);
    expect(circle(h.shape).y).toBeCloseTo(end.y);
    // "Travel exactly that seam during wind-up at locked distance divided by tell time."
    const tell = own(f).until - own(f).from;
    expect(tell).toBe(f.ctx.ticks(tellS!));
    const began = own(f).from;
    rideTo(f, at(from, -QUARTER, FAR));
    while (own(f).step === 'tell') {
      const share = (f.state.clock.tick - began) / tell;
      expect(body.pos.x).toBeCloseTo(from.x + (end.x - from.x) * share);
      expect(body.pos.y).toBeCloseTo(from.y + (end.y - from.y) * share);
      // "the hittable body ... never vanishes off-screen or becomes invulnerable".
      const hp = body.hp;
      hit(f, 1);
      expect(body.hp).toBeLessThan(hp);
      expect(body.gone).toBeFalsy();
      expect(h.phase).toBe('tell');
      expect(circle(h.shape).x).toBeCloseTo(end.x);
      tick(f);
    }
    expect(f.state.clock.tick - began).toBe(tell);
    expect(body.pos.x).toBeCloseTo(end.x);
    expect(body.pos.y).toBeCloseTo(end.y);
    const log = strikeLog(f, () => 'mouth');
    expect(log.ticks).toBe(f.ctx.ticks(strikeS!));
    expect(log.live['mouth']).toEqual(range(f.ctx.ticks(eruptS!), log.ticks));
    expect(hazards(f)).toHaveLength(0);
    expect(body.pos.x).toBeCloseTo(end.x);
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recS!));
  });

  it('a riding rider is led by the stated length; the end is no farther from him than the stated reach', () => {
    const way = QUARTER / 3;
    const led = locked((g, b) => {
      rideTo(g, at(b.pos, QUARTER, STEP));
      g.state.rider.vel = { x: Math.cos(way), y: Math.sin(way) };
    });
    const to = at(led.f.state.rider.pos, way, ahead!);
    expect(circle(hazards(led.f)[0]!.shape).x).toBeCloseTo(to.x);
    expect(circle(hazards(led.f)[0]!.shape).y).toBeCloseTo(to.y);
    const off = locked((g, b) => rideTo(g, at(b.pos, QUARTER, FAR)));
    expect(FAR).toBeGreaterThan(most!);
    const clamped = at(off.from, QUARTER, most!);
    expect(circle(hazards(off.f)[0]!.shape).x).toBeCloseTo(clamped.x);
    expect(circle(hazards(off.f)[0]!.shape).y).toBeCloseTo(clamped.y);
  });

  it('by the wall the end is drawn in to where his body stands whole inside it', () => {
    const { f, body } = locked((g, b) => {
      const ring = ringOf(g);
      b.pos = at(ring, 0, ring.r - most!);
      b.prev = { ...b.pos };
      rideTo(g, at(ring, 0, ring.r - NEAR));
    });
    const ring = ringOf(f);
    const to = at(ring, 0, ring.r - body.radius);
    expect(circle(hazards(f)[0]!.shape).x).toBeCloseTo(to.x);
    expect(circle(hazards(f)[0]!.shape).y).toBeCloseTo(to.y);
  });

  it('"If no visible seam fits, use D4": a solid in the straight line gives the slot to the plain fallback', () => {
    const { f } = locked((g, b) => {
      rideTo(g, at(b.pos, QUARTER, STEP + STEP));
      const mid = at(b.pos, QUARTER, STEP);
      // The test's hand: one small solid between him and the rider.
      g.state.field.solids = [{ id: 1, class: 'small', shape: { kind: 'circle', x: mid.x, y: mid.y, r: NEAR } }];
    });
    expect(own(f)).toMatchObject({ step: 'tell', card: 'D4', fallback: true, slot: 0 });
    expect(hazards(f)[0]!.attack).toBe('Sarcophagus Mouth');
  });

  it('hurts a rider who stays on the mouth once, as a Heavy hit; one who steps off it rides free', () => {
    expect(hitsOf('D3', 2, (f) => { const s = circle(of(f, 'D3')[0]!.shape); return { x: s.x, y: s.y }; })).toEqual(['Beneath the Crown, Heavy']);
    expect(hitsOf('D3', 2, (f, body) => pharaohAnswer(f, own(f), body)!)).toEqual([]);
  });
});

describe('D4 Sarcophagus Mouth', () => {
  const [r] = take(D4, 'When', '^Any range, all phases\\. Lock a NUM L radius disk at the rider');
  const [tellS] = take(D4, 'Tell', '^Landing ring, NUM s\\.');
  const [strikeS, fromS, cutS] = take(D4, 'Strike', '^NUM s, Hit from NUM to NUM s\\.');
  const [recS] = take(D4, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: a disk at the rider\'s locked point, live from the snap to the cutoff, flat grit after it', () => {
    const f = pharaoh();
    const body = enter(f);
    toTell(f, 'D4', () => inRange(f));
    expect(own(f)).toMatchObject({ slot: 1, fallback: false });
    const locked = { ...f.state.rider.pos };
    expect(hazards(f)).toHaveLength(1);
    const h = hazards(f)[0]!;
    expect(h).toMatchObject({ phase: 'tell', class: 'Hit', attack: 'Sarcophagus Mouth', owner: 'boss', ownerId: body.id, once: true });
    expect(h.raw).toBeCloseTo(rawOf(f, 'Hit'));
    expect(circle(h.shape)).toMatchObject({ x: locked.x, y: locked.y, r });
    // "No steer, drift": the rider rides off and the disk stays.
    rideTo(f, at(locked, 0, FAR));
    expect(lasts(f)).toBe(f.ctx.ticks(tellS! + kit(f).firstLoopExtraS));
    expect(circle(h.shape)).toMatchObject({ x: locked.x, y: locked.y, r });
    const log = strikeLog(f, () => 'jaw');
    expect(log.ticks).toBe(f.ctx.ticks(strikeS!));
    expect(log.live['jaw']).toEqual(range(f.ctx.ticks(fromS!), f.ctx.ticks(cutS!)));
    expect(cutS).toBeLessThan(strikeS!);
    expect(hazards(f)).toHaveLength(0);
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recS!));
  });

  it('is his plain fallback', () => {
    expect(takeWords('Scorched Wastes: Pharaoh of Dust', 'Fight order', 'Plain fallback: (\\w+)\\.')).toEqual(['D4']);
    expect(lordOf(pharaoh().ctx, LAND).section.fallback).toBe('D4');
  });

  it('hurts a rider who stays in the disk once, as a Hit; one who crosses its edge rides free', () => {
    expect(hitsOf('D4', 1, (f) => { const s = circle(of(f, 'D4')[0]!.shape); return { x: s.x, y: s.y }; })).toEqual(['Sarcophagus Mouth, Hit']);
    expect(hitsOf('D4', 1, (f, body) => pharaohAnswer(f, own(f), body)!)).toEqual([]);
  });
});

describe('D5 Crossed Horizons', () => {
  const [ahead, wide, apart, countsFrom] = take(D5, 'When', 'Center the crossing NUM L ahead of the Pharaoh\\. Each NUM L band extends across the arena at a different diagonal, NUM degrees apart\\. A wedge counts as the way out only from NUM L from the crossing outward');
  const [tellS] = take(D5, 'Tell', '^Two Bolt lines with arrows facing out from their stone, NUM s\\.');
  const [strikeS, firstFromS, , , firstToS, , , secondFromS] = take(D5, 'Strike', '^NUM s, Crushing once\\. S1, NUM to NUM s:.* S2, NUM to NUM s:.* S3, NUM to NUM s:.* S4, NUM to NUM s:');
  const [recS] = take(D5, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: two bands across the arena that cross ahead of him, the stated angle apart; the first fires, neither is live, the second fires to the cutoff', () => {
    const f = pharaoh();
    const body = enter(f);
    toPhase(f, 3);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'D5', slot: 0, fallback: false });
    const aim = own(f).aim;
    const cross = at(body.pos, aim, ahead!);
    expect(hazards(f)).toHaveLength(2);
    for (const h of hazards(f)) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'Crossed Horizons', owner: 'boss', ownerId: body.id, once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Crushing'));
      expect(inside(h.shape, cross)).toBe(true);
    }
    const first = parts(f, 'first')[0]!;
    const second = parts(f, 'second')[0]!;
    const lines: [Hazard, number, Hazard][] = [[first, aim - radians(apart!) / 2, second], [second, aim + radians(apart!) / 2, first]];
    for (const [h, way, other] of lines) {
      for (const dir of [way, way + Math.PI]) {
        // "extends across the arena", "clipped at the rim": to the wall both ways and no farther.
        const wall = toWall(f, cross, dir);
        expect(inside(h.shape, at(cross, dir, wall - NEAR))).toBe(true);
        expect(inside(h.shape, at(cross, dir, wall + NEAR))).toBe(false);
        expect(inside(other.shape, at(cross, dir, STEP))).toBe(false);
        for (const side of [-1, 1]) {
          expect(inside(h.shape, at(at(cross, dir, STEP), dir + side * QUARTER, wide! / 2 - NEAR))).toBe(true);
          expect(inside(h.shape, at(at(cross, dir, STEP), dir + side * QUARTER, wide! / 2 + NEAR))).toBe(false);
        }
      }
    }
    // The first is the one to his left ("left stone aims along the first diagonal").
    expect(radians(apart!)).toBeCloseTo(QUARTER);
    // The four wedges are clear, and count as the way out only from the stated length.
    const card = lordOf(f.ctx, LAND).cards['D5']!;
    const c = { fight: f.state.boss!, own: own(f) } as CardCtx;
    for (const dir of [aim, aim + QUARTER, aim + Math.PI, aim - QUARTER]) {
      expect(marked(f, at(cross, dir, countsFrom!))).toBe(false);
      expect(card.refuge!(c, at(cross, dir, countsFrom! - NEAR))).toBe(false);
      expect(card.refuge!(c, at(cross, dir, countsFrom! + NEAR))).toBe(true);
    }
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    const log = strikeLog(f, byPart);
    expect(log.ticks).toBe(f.ctx.ticks(strikeS!));
    expect(log.live['first']).toEqual(range(f.ctx.ticks(firstFromS!), f.ctx.ticks(firstToS!)));
    expect(log.live['second']).toEqual(range(f.ctx.ticks(secondFromS!), log.ticks));
    expect(f.ctx.ticks(secondFromS!)).toBeGreaterThan(f.ctx.ticks(firstToS!));
    expect(hazards(f)).toHaveLength(0);
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recS!));
  });

  it('hurts a rider at the crossing once for both beams, as a Crushing hit; one in the second band alone at its beat; one in a clear wedge rides free', () => {
    const cross = (f: LordFixture, body: Enemy): Vec => at(body.pos, own(f).aim, ahead!);
    expect(hitsOf('D5', 3, cross)).toEqual(['Crossed Horizons, Crushing']);
    expect(hitsOf('D5', 3, (f, body) => at(cross(f, body), own(f).aim + radians(apart!) / 2, countsFrom!))).toEqual(['Crossed Horizons, Crushing']);
    expect(hitsOf('D5', 3, (f, body) => pharaohAnswer(f, own(f), body)!)).toEqual([]);
  });
});

describe('D6 The Two Sand Glasses', () => {
  const [r, away] = take(D6, 'When', '^Any range, II or III\\. Mark two NUM L radius disks on a line across the rider.s travel line, one each side, each centre NUM L from the locked point');
  const [tellS] = take(D6, 'Tell', '^Two Landing rings, NUM s\\.');
  const [strikeS, nearFromS, nearToS, farFromS, farToS] = take(D6, 'Strike', '^NUM s, Heavy once\\. Near disk active NUM to NUM s; far disk NUM to NUM s\\.');
  const [recS, lingerS] = take(D6, 'Recovery', '^NUM s\\..* If followed by D4 the far disk remains active until NUM s after strike end\\. Otherwise it drains at strike end');

  /** The fight at D6's tell in a phase, the rider at a step from him at `angle` off the gate's line. */
  function told(phase: number, angle: number): { f: LordFixture; body: Enemy; locked: Vec } {
    const f = pharaoh();
    const body = enter(f);
    toPhase(f, phase);
    toTell(f, 'D6', () => rideTo(f, at(body.pos, angle, STEP)));
    expect(own(f).fallback).toBe(false);
    return { f, body, locked: { ...f.state.rider.pos } };
  }

  it('from its warning to its strike, before D4: a disk to each side of the stopped rider, square to the gate\'s line; the nearer falls first, the farther after it and stays live into D4\'s tell', () => {
    const f = pharaoh();
    const body = enter(f);
    toPhase(f, 2);
    const gate = view(f).gate;
    // Off the gate's line through him, so that one disk is the nearer to him.
    toTell(f, 'D6', () => rideTo(f, at(body.pos, gate + Math.PI + QUARTER / 3, STEP)));
    expect(own(f)).toMatchObject({ slot: 1, fallback: false });
    const locked = { ...f.state.rider.pos };
    expect(hazards(f)).toHaveLength(2);
    for (const h of hazards(f)) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'The Two Sand Glasses', owner: 'boss', ownerId: body.id, once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    }
    const near = circle(parts(f, 'near')[0]!.shape);
    const off = circle(parts(f, 'far')[0]!.shape);
    for (const s of [near, off]) {
      expect(s.r).toBe(r);
      expect(far(s, locked)).toBeCloseTo(away!);
      // "If stopped use perpendicular to the gate": square to the gate's line.
      expect(Math.abs(Math.cos(Math.atan2(s.y - locked.y, s.x - locked.x) - gate))).toBeCloseTo(0);
    }
    expect(far(near, off)).toBeCloseTo(away! + away!);
    expect(far(near, body.pos)).toBeLessThan(far(off, body.pos));
    // "Take the dry middle".
    expect(marked(f, locked)).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    const log = strikeLog(f, byPart);
    expect(log.ticks).toBe(f.ctx.ticks(strikeS!));
    expect(log.live['near']).toEqual(range(f.ctx.ticks(nearFromS!), f.ctx.ticks(nearToS!)));
    expect(log.live['far']).toEqual(range(f.ctx.ticks(farFromS!), f.ctx.ticks(farToS!)));
    expect(farToS).toBe(strikeS);
    // The strike is over: the far disk alone stands, live, for the stated time, and D4's tell is laid by it.
    const ended = f.state.clock.tick;
    expect(own(f).step).toBe('recovery');
    expect(lasts(f)).toBe(f.ctx.ticks(recS!));
    let told = false;
    until(f, () => {
      const kept = of(f, 'D6');
      if (kept.length === 0) return true;
      expect(kept).toHaveLength(1);
      expect(kept[0]!).toMatchObject({ phase: 'live', shape: off });
      if (own(f).step === 'tell' && own(f).card === 'D4') told = true;
      return false;
    }, 'the far disk drains');
    expect(f.state.clock.tick - ended).toBe(f.ctx.ticks(lingerS!));
    expect(told).toBe(true);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'D4', fallback: false, slot: 2 });
  });

  it('before another card than D4 (Phase III) the far disk drains at the strike\'s end', () => {
    const { f } = told(3, QUARTER / 3);
    until(f, () => own(f).step === 'strike', 'D6 strikes');
    const log = strikeLog(f, byPart);
    expect(log.live['far']).toEqual(range(f.ctx.ticks(farFromS!), log.ticks));
    expect(own(f).step).toBe('recovery');
    expect(hazards(f)).toHaveLength(0);
    expect(own(f).held).toHaveLength(0);
  });

  it('the disks lie across a riding rider\'s travel line; of two as near to him the first is the one to his left', () => {
    const f = pharaoh();
    const body = enter(f);
    toPhase(f, 2);
    const way = QUARTER / 2;
    toTell(f, 'D6', () => {
      rideTo(f, at(body.pos, way, STEP));
      f.state.rider.vel = { x: Math.cos(way), y: Math.sin(way) };
    });
    const locked = { ...f.state.rider.pos };
    const near = circle(parts(f, 'near')[0]!.shape);
    const off = circle(parts(f, 'far')[0]!.shape);
    for (const s of [near, off]) expect(Math.abs(Math.cos(Math.atan2(s.y - locked.y, s.x - locked.x) - way))).toBeCloseTo(0);
    // He rides straight away from the Pharaoh: both are as near; his left is a quarter turn back from his aim.
    expect(far(near, body.pos)).toBeCloseTo(far(off, body.pos));
    expect(Math.sin(Math.atan2(near.y - body.pos.y, near.x - body.pos.x) - own(f).aim)).toBeLessThan(0);
  });

  it('"Keep only the nearer disk if a second legal disk ... cannot fit": by the wall the first is marked alone and the first beat alone is used', () => {
    const f = pharaoh();
    const body = enter(f);
    toPhase(f, 2);
    const ring = ringOf(f);
    const gate = view(f).gate;
    // The rider by the wall, on the line square to the gate's: the disk beyond him would cross the wall.
    toTell(f, 'D6', () => rideTo(f, at(ring, gate + QUARTER, ring.r - away!)));
    expect(parts(f, 'far')).toHaveLength(0);
    expect(hazards(f)).toHaveLength(1);
    const near = circle(parts(f, 'near')[0]!.shape);
    expect(far(near, body.pos)).toBeLessThan(far(f.state.rider.pos, body.pos));
    until(f, () => own(f).step === 'strike', 'D6 strikes');
    const log = strikeLog(f, byPart);
    expect(log.live).toEqual({ near: range(f.ctx.ticks(nearFromS!), f.ctx.ticks(nearToS!)) });
    expect(own(f).held).toHaveLength(0);
  });

  it('hurts a rider in the near disk once, as a Heavy hit, and the far disk goes with it; the dry middle is safe; the kept disk hurts a rider who rides into it after the strike, once', () => {
    // A disk that is gone (spent by its hit, a tick before its fellow goes with it): he stays where he is.
    const centre = (f: LordFixture, name: string): Vec => {
      const h = parts(f, name)[0];
      return h ? { x: circle(h.shape).x, y: circle(h.shape).y } : f.state.rider.pos;
    };
    expect(hitsOf('D6', 2, (f) => centre(f, 'near'))).toEqual(['The Two Sand Glasses, Heavy']);
    expect(hitsOf('D6', 2, (f) => f.state.rider.pos)).toEqual([]);
    // Into the kept disk in the recovery.
    const f = pharaoh(true);
    const body = enter(f);
    toPhase(f, 2);
    let spot: Vec | null = null;
    until(f, () => {
      const o = own(f);
      if (o.card === 'D6' && !o.fallback && o.step === 'tell') spot ??= centre(f, 'far');
      else if (spot) {
        if (o.step === 'recovery' && o.card === 'D6') rideTo(f, spot);
        return of(f, 'D6').length === 0 && o.step !== 'strike';
      } else if (o.step === 'tell' || o.step === 'strike') {
        const to = pharaohAnswer(f, o, body);
        if (to) rideTo(f, to);
      } else inRange(f);
      return false;
    }, 'the kept disk is gone');
    expect(events(f, 'riderHit').map((e) => `${e.attack}, ${e.class}`)).toEqual(['The Two Sand Glasses, Heavy']);
    // The frame reads the landing on the tick after it (noteLanded) and lets the kept mark go.
    tick(f);
    expect(own(f).held).toHaveLength(0);
    expect(lordBody(f)).toBe(body);
  });
});

describe('D7 Pillars of the Last Door', () => {
  const [wide, corridor, turn] = take(D7, 'When', 'lock two NUM L parallel Bolt lines from the two stones with a NUM L clear middle corridor\\. Lock a second identical corridor at NUM degrees about the same point');
  const [tellS] = take(D7, 'Tell', '^Four Bolt lines in two perpendicular pairs, NUM s\\.');
  const [strikeS, firstFromS, firstToS, , , secondFromS, cutS] = take(D7, 'Strike', '^NUM s, Crushing once\\. S1, NUM to NUM s:.* S3, NUM to NUM s:.* S4 at NUM s:.* beams cut out at NUM s\\.');
  const [plainS, openS] = take(D7, 'Recovery', '^NUM s plain, NUM s open\\.');

  function told(place: (f: LordFixture, body: Enemy) => void): { f: LordFixture; body: Enemy } {
    const f = pharaoh();
    const body = enter(f);
    toPhase(f, 3);
    toTell(f, 'D7', () => place(f, body));
    expect(own(f)).toMatchObject({ slot: 3, fallback: false });
    return { f, body };
  }

  /** The set about a point: each pair's two lines, the corridor between them clear, to the wall both ways. */
  function expectSet(f: LordFixture, point: Vec, dir: number): void {
    expect(hazards(f)).toHaveLength(4);
    const pairs: [string, number][] = [['first', dir], ['second', dir + radians(turn!)]];
    for (const [name, way] of pairs) {
      const pair = parts(f, name);
      expect(pair).toHaveLength(2);
      const inPair = (p: Vec): boolean => pair.some((h) => inside(h.shape, p));
      for (const side of [-1, 1]) {
        const across = way + side * QUARTER;
        expect(inPair(at(point, across, corridor! / 2 - NEAR))).toBe(false);
        expect(inPair(at(point, across, corridor! / 2 + NEAR))).toBe(true);
        expect(inPair(at(point, across, corridor! / 2 + wide! - NEAR))).toBe(true);
        expect(inPair(at(point, across, corridor! / 2 + wide! + NEAR))).toBe(false);
        // "Clip lines at the rim": each line runs to the wall both ways and no farther.
        const mid = at(point, across, corridor! / 2 + wide! / 2);
        for (const along of [way, way + Math.PI]) {
          const wall = toWall(f, mid, along);
          expect(inPair(at(mid, along, wall - NEAR))).toBe(true);
          expect(inPair(at(mid, along, wall + NEAR))).toBe(false);
        }
      }
    }
    // The shared intersection: the square of the two corridors about the point is clear of all four.
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) {
      expect(marked(f, at(at(point, dir, a * (corridor! / 2 - NEAR)), dir + radians(turn!), b * (corridor! / 2 - NEAR)))).toBe(false);
    }
  }

  it('from its warning to its strike: two corridors at the stated angle about the locked rider\'s point; the first pair fires, the pivot hurts nobody, the second pair fires to the cutoff; open in the loop\'s last slot', () => {
    const { f, body } = told((g) => inRange(g));
    const locked = { ...f.state.rider.pos };
    for (const h of hazards(f)) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'Pillars of the Last Door', owner: 'boss', ownerId: body.id, once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Crushing'));
      // A beam's line is its rectangle, the contract's box (the keeper's row O823): `w` is its half width.
      expect(h.shape).toMatchObject({ kind: 'box', w: wide! / 2 });
    }
    expectSet(f, locked, own(f).aim);
    expect(radians(turn!)).toBeCloseTo(QUARTER);
    // The corridor is the safe gap of the settings, "with no margin".
    expect(corridor).toBe(f.data.number('boss_safe_gap_L'));
    const shapes = hazards(f).map((h) => ({ ...h.shape }));
    rideTo(f, at(locked, own(f).aim, FAR));
    expect(lasts(f)).toBe(f.ctx.ticks(tellS!));
    expect(hazards(f).map((h) => h.shape)).toEqual(shapes);
    const log = strikeLog(f, byPart);
    expect(log.ticks).toBe(f.ctx.ticks(strikeS!));
    expect(cutS).toBe(strikeS);
    expect(log.live['first']).toEqual(range(f.ctx.ticks(firstFromS!), f.ctx.ticks(firstToS!)).flatMap((t) => [t, t]));
    expect(log.live['second']).toEqual(range(f.ctx.ticks(secondFromS!), log.ticks).flatMap((t) => [t, t]));
    expect(hazards(f)).toHaveLength(0);
    expect(own(f).step).toBe('recovery');
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(openS!));
    expect(openS).toBeGreaterThan(plainS!);
  });

  it('by the wall the point is drawn in until the clear disk of the way out fits at it', () => {
    // The rider at the wall on the gate's line beyond him: his aim runs straight at the wall.
    const { f, body } = told((g) => rideTo(g, at(ringOf(g), view(g).gate + Math.PI, ringOf(g).r - NEAR)));
    const ring = ringOf(f);
    const point = at(ring, view(f).gate + Math.PI, ring.r - kit(f).wayOutClearL / 2);
    const aim = own(f).aim;
    expect(Math.cos(aim - Math.atan2(f.state.rider.pos.y - body.pos.y, f.state.rider.pos.x - body.pos.x))).toBeCloseTo(1);
    // The first corridor, along his aim, stands whole. Of the second, across it, the line on the wall's side
    // has no stretch inside the wall ("Clip lines at the rim") and is not laid.
    expect(parts(f, 'first')).toHaveLength(2);
    expect(parts(f, 'second')).toHaveLength(1);
    expect(marked(f, point)).toBe(false);
    for (const side of [-1, 1]) {
      expect(parts(f, 'first').some((h) => inside(h.shape, at(point, aim + side * QUARTER, corridor! / 2 - NEAR)))).toBe(false);
      // By the wall a line's end is round (geometry.ts, lane): its middle is asked, not its edge.
      expect(parts(f, 'first').some((h) => inside(h.shape, at(point, aim + side * QUARTER, corridor! / 2 + wide! / 2)))).toBe(true);
    }
    // Toward the ring's middle from the point: the second pair's one line.
    const back = Math.atan2(ring.y - point.y, ring.x - point.x);
    expect(inside(parts(f, 'second')[0]!.shape, at(point, back, corridor! / 2 - NEAR))).toBe(false);
    expect(inside(parts(f, 'second')[0]!.shape, at(point, back, corridor! / 2 + NEAR))).toBe(true);
    expect(far(point, ring) + corridor! / 2 + wide! / 2).toBeGreaterThan(ring.r);
  });

  // "Through a legal interior point" and "choose only a layout with a reachable shared intersection": the
  // point is the place nearest the locked rider where the clear disk of the way out fits, and the check
  // counts that place alone.
  /** The card asked at a place by hand: the rider put there, the aim locked on him, its marks laid. */
  function asked(place: (c: CardCtx, f: LordFixture) => void): { f: LordFixture; c: CardCtx; card: LordCard; fits: boolean } {
    const f = pharaoh();
    const body = enter(f);
    toPhase(f, 3);
    const fight = f.state.boss!;
    const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord: lordOf(f.ctx, LAND) };
    const card = c.lord.cards['D7']!;
    for (const h of hazards(f)) h.phase = 'spent';
    f.state.hazards.length = 0;
    c.own.hazards = [];
    c.own.held = [];
    c.own.mem = {};
    place(c, f);
    const rider = f.state.rider.pos;
    c.own.aim = Math.atan2(rider.y - body.pos.y, rider.x - body.pos.x);
    const fits = card.fits!(c);
    if (fits) card.tell(c, f.state.clock.tick + f.ctx.ticks(card.tellS));
    return { f, c, card, fits };
  }
  const pointOf = (c: CardCtx): Vec => ({ x: c.own.mem['x'] as number, y: c.own.mem['y'] as number });
  const solid = (id: number, x: number, y: number, r: number): Solid => ({ id, class: 'small', shape: { kind: 'circle', x, y, r } });
  const riderR = (f: LordFixture): number => f.data.number('rider_body_radius_L');
  /** A tell with no time to ride in it: the read time alone. */
  const noRide = (c: CardCtx): number => c.kit.reachMarginS;

  it('in the open the point is the locked rider\'s own place and it is his way out with no time to ride, wherever he stands', () => {
    const SPOKES = 24;
    const RINGS = 12;
    let places = 0;
    for (let i = 0; i < SPOKES; i++) {
      for (let j = 1; j <= RINGS; j++) {
        const { c, card, fits, f } = asked((g, h) => {
          const ring = g.fight.ring!;
          rideTo(h, at(ring, (2 * Math.PI * i) / SPOKES + j, ((ring.r - g.kit.wayOutClearL / 2) * j) / RINGS));
        });
        const rider = f.state.rider.pos;
        // In the open: the clear disk fits where he stands (the lord's body is the one solid of this ring).
        if (far(rider, c.body.pos) < c.body.radius + c.kit.wayOutClearL / 2) continue;
        places += 1;
        expect(fits).toBe(true);
        expect(pointOf(c)).toEqual({ x: rider.x, y: rider.y });
        // The four lines stand boss_safe_gap_L / 2 from the point "with no margin": the place that touches
        // that distance counts, and it is the only place the card lets the check count.
        const shapes = hazards(f).map((h) => h.shape);
        expect(wayOut(c, shapes, noRide(c), (p) => card.refuge!(c, p), card.places!(c))).toBe(true);
        expect(answerable(c, card)).toBe(true);
        expect(card.refuge!(c, at(rider, c.own.aim, NEAR))).toBe(false);
      }
    }
    expect(places).toBeGreaterThan((SPOKES * RINGS * 3) / 4);
  });

  it('at the wall, at every heading, the point drawn in is a place the check counts', () => {
    const HEADINGS = 96;
    for (let k = 0; k < HEADINGS; k++) {
      const { c, card, fits } = asked((g, h) => {
        const ring = g.fight.ring!;
        // The lord in the ring's middle, the rider on the wall.
        g.body.pos = { x: ring.x, y: ring.y };
        rideTo(h, at(ring, (2 * Math.PI * k) / HEADINGS + k, ring.r - riderR(h)));
      });
      expect(fits).toBe(true);
      expect(far(pointOf(c), c.fight.ring!)).toBeCloseTo(c.fight.ring!.r - c.kit.wayOutClearL / 2, 8);
      expect(answerable(c, card)).toBe(true);
    }
  });

  it('by a solid the point is drawn straight off it until the clear disk fits, the set stands about that point, and the rider reaches it in the tell', () => {
    // The test's hand: one solid, the rider touching it on the side away from the lord.
    const { f } = told((g, b) => {
      const mid = at(b.pos, QUARTER, FAR);
      g.state.field.solids = [solid(1, mid.x, mid.y, STEP / 2)];
      rideTo(g, at(mid, QUARTER, STEP / 2 + riderR(g)));
    });
    const prop = f.state.field.solids![0]!.shape;
    const rider = f.state.rider.pos;
    const half = kit(f).wayOutClearL / 2;
    expect(half).toBeGreaterThan(riderR(f));
    const point = at(prop, Math.atan2(rider.y - prop.y, rider.x - prop.x), prop.r + half);
    expect(far(point, rider)).toBeCloseTo(half - riderR(f));
    expectSet(f, point, own(f).aim);
    // He stands off the point: his own place does not count, the card's does.
    const c: CardCtx = { state: f.state, ctx: f.ctx, fight: f.state.boss!, own: own(f), body: lordBody(f), kit: kit(f), lord: lordOf(f.ctx, LAND) };
    const card = c.lord.cards['D7']!;
    const shapes = hazards(f).map((h) => h.shape);
    expect(card.places!(c)).toHaveLength(1);
    expect(far(card.places!(c)[0]!, point)).toBeLessThan(NEAR / 1000);
    expect(wayOut(c, shapes, card.tellS, (p) => card.refuge!(c, p), card.places!(c))).toBe(true);
    expect(card.refuge!(c, f.state.rider.pos)).toBe(false);
    // Without the card's own place the check's grid does not find the one place that counts.
    expect(wayOut(c, shapes, card.tellS, (p) => card.refuge!(c, p))).toBe(false);
  });

  it('by his own body the point is drawn off it as off a solid', () => {
    const { f, body } = told((g, b) => rideTo(g, at(b.pos, QUARTER, b.radius + riderR(g))));
    const half = kit(f).wayOutClearL / 2;
    const point = at(body.pos, own(f).aim, body.radius + half);
    expect(far(point, f.state.rider.pos)).toBeCloseTo(half - riderR(f));
    expectSet(f, point, own(f).aim);
  });

  it('between a solid and the wall the point is the corner where the clear disk touches both', () => {
    const { c, f, fits, card } = asked((g, h) => {
      const ring = g.fight.ring!;
      const way = view(h).gate + Math.PI;
      // A solid that touches the wall, the rider in the corner between the two, touching both.
      const r = STEP / 2;
      const mid = at(ring, way, ring.r - r);
      h.state.field.solids = [solid(1, mid.x, mid.y, r)];
      const reach = r + riderR(h);
      const out = ring.r - riderR(h);
      // The place at `reach` from the solid's middle and `out` from the ring's (two circles' crossing).
      const d = ring.r - r;
      const along = (out * out - reach * reach + d * d) / (2 * d);
      const across = Math.sqrt(out * out - along * along);
      rideTo(h, at(at(ring, way, along), way + QUARTER, across));
    });
    expect(fits).toBe(true);
    const ring = c.fight.ring!;
    const half = c.kit.wayOutClearL / 2;
    const point = pointOf(c);
    const prop = f.state.field.solids![0]!.shape;
    expect(far(point, ring)).toBeCloseTo(ring.r - half, 8);
    expect(far(point, prop)).toBeCloseTo(prop.r + half, 8);
    expect(far(point, f.state.rider.pos)).toBeLessThan(c.kit.wayOutClearL);
    expect(marked(f, point)).toBe(false);
    expect(answerable(c, card)).toBe(true);
  });

  it('"choose only a layout with a reachable shared intersection": a rider shut in where no clear disk fits near him is given the plain fallback, with no line of the card laid', () => {
    const CAGE = 6;
    const cage = (g: LordFixture, mid: Vec): Solid[] => range(0, CAGE).map((i) => {
      // Solids round him, each touching him and overlapping the next: no way between them.
      const r = STEP;
      const p = at(mid, (2 * Math.PI * i) / CAGE, r + riderR(g));
      return solid(i + 1, p.x, p.y, r);
    });
    const { c, fits, f } = asked((g, h) => {
      rideTo(h, at(g.body.pos, QUARTER, FAR));
      h.state.field.solids = cage(h, h.state.rider.pos);
    });
    expect(fits).toBe(false);
    expect(hazards(f)).toHaveLength(0);
    expect(c.own.mem['x']).toBeUndefined();
    // In the fight: the slot goes to D4 at once, as a fallback.
    const g = pharaoh();
    const body = enter(g);
    toPhase(g, 3);
    until(g, () => {
      rideTo(g, at(body.pos, QUARTER, FAR));
      g.state.field.solids = cage(g, g.state.rider.pos);
      return own(g).slot === 3 && own(g).step !== 'approach' && own(g).step !== 'rest';
    }, 'the last slot of the loop');
    // Shut in, the fallback has no way out either: its harmless recovery (l.30).
    expect(own(g)).toMatchObject({ card: 'D4', fallback: true, step: 'recovery' });
    expect(hazards(g)).toHaveLength(0);
    expect(of(g, 'D7')).toHaveLength(0);
  });

  describe('"or a validated route during the harmless pivot" (l.363; l.369, "cross into the second corridor during the pause")', () => {
    /** The seconds of the pause: from the first pair's end to the second's start, as the plan's Strike has them. */
    const pauseS = (): number => secondFromS! - firstToS!;
    /** The set laid about the middle of the ring's free floor, then the rider put elsewhere by hand. */
    function laidThenAt(where: (c: CardCtx, point: Vec) => Vec, solids: (c: CardCtx, point: Vec) => Solid[] = () => []): { f: LordFixture; c: CardCtx; card: LordCard; point: Vec } {
      const { f, c, card, fits } = asked((g, h) => rideTo(h, at(g.fight.ring!, g.own.aim + QUARTER, g.body.radius + g.kit.wayOutClearL)));
      expect(fits).toBe(true);
      const point = pointOf(c);
      expect(point).toEqual({ x: f.state.rider.pos.x, y: f.state.rider.pos.y });
      f.state.field.solids = solids(c, point);
      const to = where(c, point);
      f.state.rider.pos.x = to.x;
      f.state.rider.pos.y = to.y;
      return { f, c, card, point };
    }
    /** How far he rides in the pause, and the half of the clear disk. */
    const pauseRide = (c: CardCtx): number => pauseS() * c.kit.rideLs;
    const half = (c: CardCtx): number => c.kit.wayOutClearL / 2;
    /** The card's first way out with a tell of no ride: the intersection, by the frame's check over all four lines. */
    const first = (f: LordFixture, c: CardCtx, card: LordCard): boolean => wayOut(c, hazards(f).map((h) => h.shape), noRide(c), (p) => card.refuge!(c, p), card.places!(c));

    it('the pause is the plan\'s, and a knight rides farther in it than the clear disk\'s half: the route is a ride and no standing still', () => {
      const { c } = laidThenAt((_c, point) => point);
      expect(pauseS()).toBeGreaterThan(0);
      expect(pauseRide(c)).toBeGreaterThan(half(c) * 2);
    });

    it('a rider in the first corridor, out of reach of the intersection in the tell, who reaches it in the pause: the layout stands', () => {
      const { f, c, card } = laidThenAt((g, point) => at(point, g.own.aim, pauseRide(g) - NEAR));
      expect(first(f, c, card)).toBe(false);
      expect(card.orElse!(c, noRide(c), [])).toBe(true);
      // The frame asks the second where the first is not there, and keeps the place it found: his own, on the
      // first corridor's middle line.
      const firstLoop = c.own.plainTells;
      c.own.plainTells = true;
      const tellS = card.tellS;
      (card as { tellS: number }).tellS = noRide(c);
      expect(answerable(c, card)).toBe(true);
      expect(c.own.way!.place).toEqual({ x: f.state.rider.pos.x, y: f.state.rider.pos.y });
      (card as { tellS: number }).tellS = tellS;
      c.own.plainTells = firstLoop;
    });

    it('the other way along the corridor too; and from under a line of the second pair, which is dark until the pause is over', () => {
      const back = laidThenAt((g, point) => at(point, g.own.aim + Math.PI, pauseRide(g) - NEAR));
      expect(back.card.orElse!(back.c, noRide(back.c), [])).toBe(true);
      const under = laidThenAt((g, point) => at(point, g.own.aim, corridor! / 2 + wide! / 2));
      expect(parts(under.f, 'second').some((h) => inside(h.shape, under.f.state.rider.pos))).toBe(true);
      expect(first(under.f, under.c, under.card)).toBe(false);
      expect(under.card.orElse!(under.c, noRide(under.c), [])).toBe(true);
    });

    it('too far along the corridor for the pause: no route, though the place is clear of the first pair', () => {
      const { f, c, card } = laidThenAt((g, point) => at(point, g.own.aim, pauseRide(g) + half(g) * 2));
      expect(parts(f, 'first').some((h) => inside(h.shape, f.state.rider.pos))).toBe(false);
      expect(far(f.state.rider.pos, c.fight.ring!)).toBeLessThan(c.fight.ring!.r - half(c));
      expect(card.orElse!(c, noRide(c), [])).toBe(false);
      // With the whole tell to ride in he reaches the intersection itself: the first way out.
      expect(answerable(c, card)).toBe(true);
    });

    it('a rider under a line of the first pair with no time to leave it: no route', () => {
      const { f, c, card } = laidThenAt((g, point) => at(point, g.own.aim + QUARTER, corridor! / 2 + wide! / 2));
      expect(parts(f, 'first').some((h) => inside(h.shape, f.state.rider.pos))).toBe(true);
      expect(card.orElse!(c, noRide(c), [])).toBe(false);
    });

    it('a solid across the corridor between him and the intersection, wall to wall of the two lines: no route in the pause; with it gone, the route', () => {
      const wall = (g: CardCtx, point: Vec): Solid[] => {
        // Disks side by side across the first corridor and both its lines, half way to the rider.
        const mid = at(point, g.own.aim, pauseRide(g) / 2);
        const r = g.ctx.data.number('rider_body_radius_L') / 4;
        const n = Math.ceil((corridor! / 2 + wide!) / r) + 1;
        return range(-n, n + 1).map((i) => solid(100 + i + n, at(mid, g.own.aim + QUARTER, i * r).x, at(mid, g.own.aim + QUARTER, i * r).y, r));
      };
      const shut = laidThenAt((g, point) => at(point, g.own.aim, pauseRide(g) - NEAR), wall);
      // The solid is far enough from both ends for a clear disk to fit at each: his own place counts for the
      // first ride and the intersection for the second. What fails is the ride between them.
      expect(wayOut(shut.c, parts(shut.f, 'first').map((h) => h.shape), noRide(shut.c))).toBe(true);
      expect(ridesOn(shut.c, shut.point, shut.point, parts(shut.f, 'second').map((h) => h.shape), 0)).toBe(true);
      expect(shut.card.orElse!(shut.c, noRide(shut.c), [])).toBe(false);
      shut.f.state.field.solids = [];
      expect(shut.card.orElse!(shut.c, noRide(shut.c), [])).toBe(true);
    });

    it('a mark a card before left live counts in both rides: one over the intersection shuts the route, and one over his own place', () => {
      const { f, c, card, point } = laidThenAt((g, pt) => at(pt, g.own.aim, pauseRide(g) - NEAR));
      const over = (p: Vec): AnyShape => ({ kind: 'circle', x: p.x, y: p.y, r: half(c) });
      expect(card.orElse!(c, noRide(c), [over(point)])).toBe(false);
      expect(card.orElse!(c, noRide(c), [over(f.state.rider.pos)])).toBe(false);
      expect(card.orElse!(c, noRide(c), [])).toBe(true);
    });

    it('a rider off the corridor\'s middle line, where no clear disk fits: the foot of his place on the line is tried, and the set\'s own bearing is kept whatever his aim does after', () => {
      const { f, c, card } = laidThenAt((g, pt) => at(at(pt, g.own.aim, pauseRide(g) - NEAR), g.own.aim + QUARTER, half(g) / 2));
      expect(parts(f, 'first').some((h) => inside(h.shape, f.state.rider.pos))).toBe(false);
      // His own place does not count: the corridor is as wide as the gap with no margin.
      expect(wayOut(c, parts(f, 'first').map((h) => h.shape), noRide(c))).toBe(false);
      expect(card.orElse!(c, noRide(c), [])).toBe(true);
      c.own.aim += 1;
      expect(card.orElse!(c, noRide(c), [])).toBe(true);
    });

    it('ridesOn: the distance between the two middles at his plain speed, no read time taken off; a place that does not count is none', () => {
      const { f, c, point } = laidThenAt((_g, pt) => pt);
      const second = parts(f, 'second').map((h) => h.shape);
      const from = (d: number): Vec => at(point, c.own.aim, d);
      expect(ridesOn(c, from(pauseRide(c)), point, second, pauseS())).toBe(true);
      expect(ridesOn(c, from(pauseRide(c) + NEAR), point, second, pauseS())).toBe(false);
      expect(ridesOn(c, from(NEAR), point, second, 0)).toBe(false);
      expect(ridesOn(c, point, point, second, 0)).toBe(true);
      // Under a line of the second pair: no place of a route, however near.
      const under = from(corridor! / 2 + wide! / 2);
      expect(ridesOn(c, point, under, second, pauseS())).toBe(false);
    });

    it('the first way is asked first and the second not at all where it holds; a card with no second way is asked for none', () => {
      const { c, card } = laidThenAt((_g, pt) => pt);
      let asks = 0;
      const orElse = card.orElse!;
      (card as { orElse?: LordCard['orElse'] }).orElse = (...args) => {
        asks += 1;
        return orElse.apply(card, args);
      };
      expect(answerable(c, card)).toBe(true);
      expect(asks).toBe(0);
      (card as { orElse?: LordCard['orElse'] }).orElse = orElse;
      expect(c.lord.cards['D4']!.orElse).toBeUndefined();
    });
  });

  it('hurts a rider in a line of the first pair once, as a Crushing hit; one in a line of the second pair alone at its beat; one who stays in the intersection rides free', () => {
    const out = corridor! / 2 + wide! / 2;
    expect(hitsOf('D7', 3, (f) => at(f.state.rider.pos, own(f).aim + QUARTER, of(f, 'D7').some((h) => inside(h.shape, f.state.rider.pos)) ? 0 : out))).toEqual(['Pillars of the Last Door, Crushing']);
    expect(hitsOf('D7', 3, (f) => at(f.state.rider.pos, own(f).aim, of(f, 'D7').some((h) => inside(h.shape, f.state.rider.pos)) ? 0 : out))).toEqual(['Pillars of the Last Door, Crushing']);
    expect(hitsOf('D7', 3, (f) => f.state.rider.pos)).toEqual([]);
  });
});
