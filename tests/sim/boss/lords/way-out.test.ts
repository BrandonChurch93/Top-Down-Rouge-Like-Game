// Room to answer (game-plan/ENEMIES-lords.md l.30) as the lords' frame checks it: the clear disk, the reach,
// the ring's wall, and the lord's own body as a block (the lead's ruling of Dec 3, 2026, 12:13 AM MT, as the
// boss agent's frame has it). No number of the game is typed: every length is a setting or a share of one.
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import type { RiderModule, Shape, ShoveWay, Vec } from '../../../../src/sim/contract/index';
import { lordOf, lordOwn, wayOut } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx } from '../../../../src/sim/boss/lords/frame';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { enter, hazards, lordFixture, own, rideTo, tick, untilStep } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

function bed(): { f: LordFixture; c: CardCtx; mid: Vec } {
  const f = lordFixture();
  const body = enter(f);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: lordKit(f.data, f.land), lord: lordOf(f.ctx, f.land) };
  return { f, c, mid: { x: fight.ring!.x, y: fight.ring!.y } };
}

/** A mark over the whole ring but for a round hole. */
function allBut(c: CardCtx, hole: Vec, r: number): Shape {
  return { kind: 'ring', x: hole.x, y: hole.y, rInner: r, rOuter: 4 * c.fight.ring!.r };
}

/** Stand the lord's body at a place, still. */
function stand(c: CardCtx, at: Vec): void {
  c.body.pos = { ...at };
  c.body.prev = { ...at };
}

describe('the way out of a lord\'s card', () => {
  it('a rider no mark reaches has his way out where he stands', () => {
    const { f, c, mid } = bed();
    stand(c, { x: mid.x, y: mid.y - c.fight.ring!.r / 2 });
    rideTo(f, { x: mid.x, y: mid.y + c.fight.ring!.r / 2 });
    const mark: Shape = { kind: 'circle', x: c.body.pos.x, y: c.body.pos.y, r: c.kit.safeGapL };
    expect(wayOut(c, [mark], c.lord.cards[c.lord.section.fallback]!.tellS)).toBe(true);
  });

  it('a mark over all the ground he can reach leaves none', () => {
    const { f, c, mid } = bed();
    stand(c, { x: mid.x, y: mid.y - c.fight.ring!.r / 2 });
    rideTo(f, { x: mid.x, y: mid.y + c.fight.ring!.r / 2 });
    const mark: Shape = { kind: 'circle', x: mid.x, y: mid.y, r: 4 * c.fight.ring!.r };
    expect(wayOut(c, [mark], c.lord.cards[c.lord.section.fallback]!.tellS)).toBe(false);
  });

  it('a clear place farther than the tell less the read time lets him ride does not count', () => {
    const { f, c, mid } = bed();
    const r = c.fight.ring!.r;
    stand(c, { x: mid.x, y: mid.y - r / 2 });
    rideTo(f, { x: mid.x - r / 2, y: mid.y + r / 4 });
    const hole = { x: mid.x + r / 2, y: mid.y + r / 4 };
    const mark = allBut(c, hole, c.kit.safeGapL);
    // The nearest centre that counts is the hole's near edge less the damage gap; the reach is the ride plus half the disk.
    const need = (r - c.kit.safeGapL + c.kit.safeGapL / 2 - c.kit.wayOutClearL / 2) / c.kit.rideLs + c.kit.reachMarginS;
    expect(wayOut(c, [mark], need * 1.1)).toBe(true);
    expect(wayOut(c, [mark], need * 0.9)).toBe(false);
  });

  it('the lord\'s own body shuts the clear ground beside it: no place counts nearer its edge than half the clear disk', () => {
    const { f, c, mid } = bed();
    const r = c.fight.ring!.r;
    const at = { x: mid.x, y: mid.y + r / 4 };
    rideTo(f, at);
    // The one hole of the mark is round the rider and just wide enough for the disk's centre.
    const slack = c.kit.wayOutClearL / 8;
    const mark = allBut(c, at, c.kit.safeGapL / 2 + slack);
    // The lord far off: the rider's own place counts.
    stand(c, { x: mid.x, y: mid.y - r / 2 });
    expect(wayOut(c, [mark], c.lord.cards[c.lord.section.fallback]!.tellS)).toBe(true);
    // The lord beside him, his edge a quarter of the clear disk from the rider's place: every place of the
    // hole is nearer the body than half the disk.
    stand(c, { x: at.x + c.body.radius + c.kit.wayOutClearL / 4, y: at.y });
    expect(c.kit.wayOutClearL / 4 + slack).toBeLessThan(c.kit.wayOutClearL / 2);
    expect(wayOut(c, [mark], c.lord.cards[c.lord.section.fallback]!.tellS)).toBe(false);
  });

  it('no path runs through the lord\'s body: clear ground straight behind him is farther than the line to it', () => {
    const { f, c, mid } = bed();
    const r = c.fight.ring!.r;
    const from = { x: mid.x - r / 2, y: mid.y };
    const hole = { x: mid.x + r / 2, y: mid.y };
    rideTo(f, from);
    const mark = allBut(c, hole, c.kit.safeGapL);
    // The time the straight line asks, and a fiftieth more.
    const straight = (r - c.kit.safeGapL + c.kit.safeGapL / 2 - c.kit.wayOutClearL / 2) / c.kit.rideLs + c.kit.reachMarginS;
    const tellS = straight * 1.02;
    // The lord aside: the line is clear and the tell is long enough.
    stand(c, { x: mid.x, y: mid.y - r / 2 });
    expect(wayOut(c, [mark], tellS)).toBe(true);
    // The lord on the line: the ride round him is longer than the tell gives.
    stand(c, { x: mid.x, y: mid.y });
    expect(wayOut(c, [mark], tellS)).toBe(false);
    // With time to ride round him the ground counts again.
    expect(wayOut(c, [mark], straight * 2)).toBe(true);
  });

  // The lord's body stands whole in the check, as the boss's does on main d3960359 (addendum 007, rule 1; the
  // lead's word of Dec 3, 2026, 2:28 AM MT). Addendum 008's rule 3 (the time to come clear of a body he lies
  // over, read from the shove's own way) is OWED until B SHOVE is on main: the two tests below hold what the
  // check does until then.
  it('with a rider\'s module that has no shoveWay (the stub): in the open, a knight whose circle lies over the lord\'s body is carried out of it by the ride and has his way out, no time counted for it', () => {
    const { f, c, mid } = bed();
    stand(c, { x: mid.x, y: mid.y });
    rideTo(f, { x: mid.x + c.body.radius / 2, y: mid.y });
    const mark: Shape = { kind: 'circle', x: mid.x, y: mid.y, r: c.body.radius };
    expect(wayOut(c, [mark], c.lord.cards[c.lord.section.fallback]!.tellS)).toBe(true);
  });

  it('with a rider\'s module that has no shoveWay (the stub): a knight pinned on the ring\'s wall under the lord\'s body has no way out, at eight places of the wall; a rider\'s width along the wall, clear of the body, he has', () => {
    for (let k = 0; k < 8; k++) {
      const { f, c, mid } = bed();
      const r = c.fight.ring!.r;
      const riderR = f.data.number('rider_body_radius_L');
      const a = (k * Math.PI) / 4;
      const on = (turn: number, inside: number): Vec => ({ x: mid.x + Math.cos(a + turn) * (r - inside), y: mid.y + Math.sin(a + turn) * (r - inside) });
      stand(c, on(0, c.body.radius));
      rideTo(f, on(0, riderR));
      expect(Math.hypot(c.body.pos.x - f.state.rider.pos.x, c.body.pos.y - f.state.rider.pos.y)).toBeLessThan(c.body.radius + riderR);
      const tellS = c.lord.cards[c.lord.section.fallback]!.tellS;
      // No mark at all: the body and the wall alone shut him in.
      expect(wayOut(c, [], tellS)).toBe(false);
      expect(wayOut(c, [], tellS * 4)).toBe(false);
      // Along the wall to where his circle is clear of the body and a rider's width more: the same ground counts.
      const clearTurn = 2 * Math.asin((c.body.radius + 2 * riderR) / (2 * (r - riderR)));
      rideTo(f, on(clearTurn, riderR));
      expect(Math.hypot(c.body.pos.x - f.state.rider.pos.x, c.body.pos.y - f.state.rider.pos.y)).toBeGreaterThan(c.body.radius + riderR);
      expect(wayOut(c, [], tellS)).toBe(true);
    }
  });

  // Two cards leave a gap of exactly boss_safe_gap_L "with no margin" (D7, l.363; D1's seam, l.298): the one
  // place a clear disk fits in it stands at exactly the distance it must keep.
  it('a place that touches the distance it must keep from a mark counts, at every heading; one a hair nearer does not', () => {
    const HEADINGS = 96;
    const HAIR = 1e-6;
    for (let k = 0; k < HEADINGS; k++) {
      const { f, c, mid } = bed();
      const r = c.fight.ring!.r;
      stand(c, { x: mid.x, y: mid.y - r / 2 });
      const here = { x: mid.x + k / HEADINGS, y: mid.y + r / 4 + k / (3 * HEADINGS) };
      rideTo(f, here);
      const a = (2 * Math.PI * k) / HEADINGS;
      const size = c.kit.safeGapL;
      const markAt = (away: number): Shape => ({ kind: 'circle', x: here.x + Math.cos(a) * away, y: here.y + Math.sin(a) * away, r: size });
      const onlyHere = (p: Vec): boolean => p.x === here.x && p.y === here.y;
      expect(wayOut(c, [markAt(size + c.kit.safeGapL / 2)], c.kit.reachMarginS, onlyHere)).toBe(true);
      expect(wayOut(c, [markAt(size + c.kit.safeGapL / 2 - HAIR)], c.kit.reachMarginS, onlyHere)).toBe(false);
    }
  });

  it('a place the card names is tried as his own place is: counted by the same measure, within his reach, with a way to it', () => {
    const { f, c, mid } = bed();
    const r = c.fight.ring!.r;
    stand(c, { x: mid.x, y: mid.y - r / 2 });
    rideTo(f, { x: mid.x - r / 4, y: mid.y + r / 4 });
    // A mark over all the ring but a hole where the clear disk fits at one place only, off the check's grid.
    const hole = { x: mid.x + r / 4 + c.kit.wayOutClearL / 7, y: mid.y + r / 4 + c.kit.wayOutClearL / 11 };
    const mark = allBut(c, hole, c.kit.safeGapL / 2);
    const need = (Math.hypot(hole.x - f.state.rider.pos.x, hole.y - f.state.rider.pos.y) - c.kit.wayOutClearL / 2) / c.kit.rideLs + c.kit.reachMarginS;
    expect(wayOut(c, [mark], need * 2)).toBe(false);
    expect(wayOut(c, [mark], need * 2, undefined, [hole])).toBe(true);
    // Farther than the tell lets him ride: no.
    expect(wayOut(c, [mark], need * 0.9, undefined, [hole])).toBe(false);
    // A place a mark covers: no.
    expect(wayOut(c, [mark], need * 2, undefined, [{ x: hole.x + c.kit.wayOutClearL / 2, y: hole.y }])).toBe(false);
    // The lord's body on it: no.
    stand(c, hole);
    expect(wayOut(c, [mark], need * 2, undefined, [hole])).toBe(false);
  });

  it('with a rider\'s module that has no shoveWay (the stub): in a fight, a knight held on the wall under the lord is told no attack for as long as he stays (the harmless recovery of l.30), and is told one again when he is clear', () => {
    const f = lordFixture();
    const body = enter(f);
    untilStep(f, 'recovery');
    const ring = f.state.boss!.ring!;
    const riderR = f.data.number('rider_body_radius_L');
    const on = (turn: number, inside: number): Vec => ({ x: ring.x + Math.cos(turn) * (ring.r - inside), y: ring.y + Math.sin(turn) * (ring.r - inside) });
    const hold = (lordAt: Vec, knightAt: Vec): void => {
      body.pos = { ...lordAt };
      body.prev = { ...lordAt };
      rideTo(f, knightAt);
      tick(f);
    };
    // The length of the test: ten of the fallback's own tell, strike and recovery, read from his card.
    const plain = lordOf(f.ctx, f.land).cards[lordOf(f.ctx, f.land).section.fallback]!;
    const long = f.ctx.ticks((plain.tellS + plain.recoveryS) * 10);
    let recoveries = 0;
    let was = own(f).step;
    for (let i = 0; i < long; i++) {
      hold(on(0, body.radius), on(0, riderR));
      expect(['tell', 'strike']).not.toContain(own(f).step);
      expect(hazards(f).length).toBe(0);
      if (own(f).step === 'recovery' && own(f).fallback && was !== 'recovery') recoveries += 1;
      was = own(f).step;
    }
    expect(recoveries).toBeGreaterThanOrEqual(2);
    // Clear of the body, a quarter of the wall on: the lord, still held at his place, tells an attack again.
    let told = false;
    for (let i = 0; i < long && !told; i++) {
      hold(on(0, body.radius), on(Math.PI / 2, ring.r / 2));
      told = own(f).step === 'tell';
    }
    expect(told).toBe(true);
  });
});

// THE KNIGHT OVER THE LORD'S BODY (kit/addenda/008-a-boss-over-the-knight.md, rules 3 and 4). The way out of
// the body is one function of the rider's module, shoveWay, which the check reads and this folder does not
// build. The bed's rider is the stub, which has none, so each test hands the check a way of its own making (or
// none): what is proved here is what the lords' check does with a way. The proof on the game's own movement
// (rule 6 on the real shove, B SHOVE on main since t22) is in over-ride.test.ts.
type Way = ShoveWay;

/** What each rider's module had for a shoveWay before a test of this file laid its own: given back at the test's end. */
const hadWay = new Map<RiderModule, RiderModule['shoveWay']>();

/**
 * The contract's own method (contract 3, R12: RiderModule.shoveWay, optional), set or taken off the bed's rider.
 * A module may be handed to more than one bed, so the test that lays a way takes it off again when it ends
 * (the keeper's row O3282): the module is left as the test found it.
 */
function shoveWayIs(f: LordFixture, way: RiderModule['shoveWay']): void {
  const rider = f.ctx.modules.rider;
  if (!hadWay.has(rider)) {
    hadWay.set(rider, rider.shoveWay);
    onTestFinished(() => {
      const had = hadWay.get(rider);
      hadWay.delete(rider);
      if (had === undefined) delete rider.shoveWay;
      else rider.shoveWay = had;
    });
  }
  if (way === undefined) delete rider.shoveWay;
  else rider.shoveWay = way;
}

describe('the way out with the knight over the lord\'s body (addendum 008, rules 3 and 4)', () => {
  /** The lord at the ring's middle, the knight half a body to his right, and the straight way out to the right. */
  function over(): { f: LordFixture; c: CardCtx; mid: Vec; riderR: number; stride: number; way: Way; tellS: number } {
    const { f, c, mid } = bed();
    stand(c, { x: mid.x, y: mid.y });
    const at = { x: mid.x + c.body.radius / 2, y: mid.y };
    rideTo(f, at);
    const riderR = f.data.number('rider_body_radius_L');
    const clearAt = { x: mid.x + c.body.radius + riderR, y: mid.y };
    const way: Way = { x: 1, y: 0, at: clearAt, far: clearAt.x - at.x };
    return { f, c, mid, riderR, stride: c.kit.rideLs / f.data.stepHz, way, tellS: c.lord.cards[c.lord.section.fallback]!.tellS };
  }

  it('the check asks the rider\'s module for the way, with the lord\'s body and the knight\'s place, only when his circle lies over the body', () => {
    const { f, c, mid, riderR, way } = over();
    const asked: { body: number; from: Vec | undefined }[] = [];
    shoveWayIs(f, (_s, _c, body, from) => { asked.push({ body: body.id, from: from && { ...from } }); return way; });
    expect(wayOut(c, [], c.kit.reachMarginS * 4)).toBe(true);
    expect(asked).toEqual([{ body: c.body.id, from: { x: mid.x + c.body.radius / 2, y: mid.y } }]);
    // His circle touching the body from outside is not over it: the module is not asked, and no way out of a body is written.
    rideTo(f, { x: mid.x + c.body.radius + riderR, y: mid.y });
    expect(wayOut(c, [], c.kit.reachMarginS * 4)).toBe(true);
    expect(asked.length).toBe(1);
    expect(c.own.way!.clear).toBeNull();
    // Where he stands is nearer the body's edge than half the clear disk, so the place that counts is a ride off.
    expect(Math.hypot(c.own.way!.place.x - mid.x, c.own.way!.place.y - mid.y)).toBeGreaterThanOrEqual(c.body.radius + c.kit.wayOutClearL / 2 - 1e-9);
  });

  it('it starts where his circle is first clear, counts the ride there in whole ticks, and the place it counts is clear of the whole body', () => {
    const { f, c, mid, stride, way, tellS } = over();
    shoveWayIs(f, () => way);
    // A mark over the body and a rider's width round it: where he stands, and where he comes clear, is no place.
    const mark: Shape = { kind: 'circle', x: mid.x, y: mid.y, r: c.body.radius };
    expect(wayOut(c, [mark], tellS)).toBe(true);
    const found = c.own.way!;
    expect(found.clear).toEqual({ at: way.at, ticks: Math.ceil(way.far / stride) });
    // No place inside the body, and none nearer its edge than half the clear disk (addendum 007, rule 1).
    expect(Math.hypot(found.place.x - mid.x, found.place.y - mid.y)).toBeGreaterThanOrEqual(c.body.radius + c.kit.wayOutClearL / 2 - 1e-9);
    // In reach from the place he comes clear at, in the ride that is left.
    const left = (tellS - c.kit.reachMarginS) * c.kit.rideLs - found.clear!.ticks * stride;
    expect(Math.hypot(found.place.x - way.at.x, found.place.y - way.at.y)).toBeLessThanOrEqual(left + c.kit.wayOutClearL / 2 + 1e-9);
    // Without the method (a rider's module of before the shove) the stand-in answers, and writes no way out of the body.
    shoveWayIs(f, undefined);
    expect(wayOut(c, [mark], tellS)).toBe(true);
    expect(c.own.way!.clear).toBeNull();
  });

  it('the time to come clear is taken from the reach: a hole he could ride to from the body\'s edge in the whole tell is out of reach after a long way out', () => {
    const { f, c, mid, stride, way } = over();
    const r = c.fight.ring!.r;
    const hole = { x: mid.x + r / 2, y: mid.y };
    const mark = allBut(c, hole, c.kit.safeGapL);
    // The nearest centre that counts is the hole's near edge less the damage gap; from the place he comes clear at.
    const ride = hole.x - c.kit.safeGapL / 2 - c.kit.wayOutClearL / 2 - way.at.x;
    const need = ride / c.kit.rideLs + c.kit.reachMarginS;
    const out = Math.ceil(way.far / stride) / f.data.stepHz;
    shoveWayIs(f, () => way);
    expect(wayOut(c, [mark], need * 1.05 + out)).toBe(true);
    expect(wayOut(c, [mark], need * 1.05)).toBe(false);
    // The same place, the way out ten times as long (a ride round a body by a wall): the tell that was enough is not.
    shoveWayIs(f, () => ({ ...way, far: way.far * 10 }));
    expect(wayOut(c, [mark], need * 1.05 + out)).toBe(false);
  });

  it('no way out of the body (both sides shut), or a way that leaves no ride: the check fails (rule 4)', () => {
    const { f, c, way, stride, tellS } = over();
    shoveWayIs(f, () => null);
    expect(wayOut(c, [], tellS)).toBe(false);
    expect(c.own.way).toBeNull();
    // A way as long as the whole ride of the tell leaves none.
    const whole = f.ctx.ticks(tellS - c.kit.reachMarginS) * stride;
    shoveWayIs(f, () => ({ ...way, far: whole }));
    expect(wayOut(c, [], tellS)).toBe(false);
    shoveWayIs(f, () => ({ ...way, far: whole - 2 * stride }));
    expect(wayOut(c, [], tellS)).toBe(true);
  });

  it('no path runs across the body from where he comes clear: a hole straight behind the lord is farther than the line to it', () => {
    const { f, c, mid, way, stride } = over();
    const hole = { x: mid.x - c.body.radius - c.kit.safeGapL, y: mid.y };
    const mark = allBut(c, hole, c.kit.safeGapL);
    const out = Math.ceil(way.far / stride) / f.data.stepHz;
    const line = (way.at.x - (hole.x + c.kit.safeGapL / 2) - c.kit.wayOutClearL / 2) / c.kit.rideLs + c.kit.reachMarginS + out;
    shoveWayIs(f, () => way);
    expect(wayOut(c, [mark], line * 1.02)).toBe(false);
    expect(wayOut(c, [mark], line * 2)).toBe(true);
  });
});
