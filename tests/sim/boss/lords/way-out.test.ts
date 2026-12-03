// Room to answer (game-plan/ENEMIES-lords.md l.30) as the lords' frame checks it: the clear disk, the reach,
// the ring's wall, and the lord's own body as a block (the lead's ruling of Dec 3, 2026, 12:13 AM MT, as the
// boss agent's frame has it). No number of the game is typed: every length is a setting or a share of one.
import { describe, expect, it } from 'vitest';
import type { Shape, Vec } from '../../../../src/sim/contract/index';
import { lordOf, lordOwn, wayOut } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx } from '../../../../src/sim/boss/lords/frame';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { enter, hazards, lordFixture, own, rideTo, tick, untilStep } from './helpers';
import type { LordFixture } from './helpers';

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
  it('in the open, a knight whose circle lies over the lord\'s body is carried out of it by the ride and has his way out (no time is counted for it yet: OWED)', () => {
    const { f, c, mid } = bed();
    stand(c, { x: mid.x, y: mid.y });
    rideTo(f, { x: mid.x + c.body.radius / 2, y: mid.y });
    const mark: Shape = { kind: 'circle', x: mid.x, y: mid.y, r: c.body.radius };
    expect(wayOut(c, [mark], c.lord.cards[c.lord.section.fallback]!.tellS)).toBe(true);
  });

  it('a knight pinned on the ring\'s wall under the lord\'s body has no way out, at eight places of the wall; a rider\'s width along the wall, clear of the body, he has', () => {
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

  // Two cards leave a gap of exactly boss_safe_gap_L "with no margin" (l.297, l.363): the one place a clear
  // disk fits in it stands at exactly the distance it must keep.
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

  it('in a fight, a knight held on the wall under the lord is told no attack for as long as he stays (the harmless recovery of l.30), and is told one again when he is clear', () => {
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
