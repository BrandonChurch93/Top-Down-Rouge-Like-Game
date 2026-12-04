// A shape with a hole (CONTRACT 3C: HazardShape, shapes.ts) as the lords' readers take it, for the flip of
// Hazard.shape (the contract's mail of Dec 4, 2026, 1:55 AM MT): the lords' own reading of a mark (inShape),
// the way-out check over it, and the place a beat names. No lord lays such a shape; the readers are held for
// the day another owner's hazard stands in a lord's ring. Every length is a setting or a share of one.
import { describe, expect, it, vi } from 'vitest';
import { shapeBox, shapeHoled } from '../../../../src/sim/contract/index';
import type { BoxShape, Hazard, HazardShape, Shape, Vec } from '../../../../src/sim/contract/index';
import { placeOf, sayMarks } from '../../../../src/sim/boss/lords/beats';
import { lay, lordOf, lordOwn, wayOut } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx } from '../../../../src/sim/boss/lords/frame';
import { inShape } from '../../../../src/sim/boss/lords/geometry';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { enter, events, lordFixture, rideTo } from './helpers';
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

/** A square hole round a place, `half` to each side. */
function square(at: Vec, half: number): BoxShape {
  return shapeBox(at.x - half, at.y, at.x + half, at.y, half);
}

describe('a shape with a hole, as the lords read it (CONTRACT 3C, the flip of Hazard.shape)', () => {
  it('the square of the test is the box the contract makes: its middle, its half length, its half width', () => {
    expect(square({ x: 3, y: -2 }, 2)).toEqual({ kind: 'box', x: 3, y: -2, hx: 2, hy: 0, w: 2 });
  });

  it('inShape: a place on the whole outside the hole is in; a place whose whole round lies in the hole is out; a round across the hole\'s edge is in; a place off the whole is out', () => {
    const { c, mid } = bed();
    const r = c.fight.ring!.r;
    const whole: Shape = { kind: 'circle', x: mid.x, y: mid.y, r: r / 2 };
    const half = r / 8;
    const holed = shapeHoled(whole, square(mid, half));
    const grow = half / 4;
    const beside = { x: mid.x + half + (r / 2 - half) / 2, y: mid.y };
    expect(inShape(whole, mid, grow)).toBe(true);
    expect(inShape(holed, beside)).toBe(true);
    expect(inShape(holed, beside, grow)).toBe(true);
    expect(inShape(holed, mid)).toBe(false);
    expect(inShape(holed, mid, grow)).toBe(false);
    // A round wider than the hole lies across its edge wherever it stands in it.
    expect(inShape(holed, mid, half + grow)).toBe(true);
    // A place in the hole, nearer its edge than its round is wide.
    expect(inShape(holed, { x: mid.x + half - grow / 2, y: mid.y }, grow)).toBe(true);
    expect(inShape(holed, { x: mid.x + r, y: mid.y }, grow)).toBe(false);
  });

  it('the way out: a mark over the whole ring with a hole round the rider wide enough for the gap of safety is a way out where he stands; with a hole too narrow, or beyond his ride, it is none', () => {
    const { f, c, mid } = bed();
    const r = c.fight.ring!.r;
    c.body.pos = { x: mid.x, y: mid.y - r / 2 };
    c.body.prev = { ...c.body.pos };
    const rider = { x: mid.x, y: mid.y + r / 2 };
    rideTo(f, rider);
    const tellS = c.lord.cards[c.lord.section.fallback]!.tellS;
    const whole: Shape = { kind: 'circle', x: mid.x, y: mid.y, r: 4 * r };
    const over = (hole: BoxShape): HazardShape[] => [shapeHoled(whole, hole)];
    expect(wayOut(c, [whole], tellS)).toBe(false);
    // The check asks the half gap of safety round a place (frame.ts, rideOf): a hole of the whole gap holds it.
    expect(wayOut(c, over(square(rider, c.kit.safeGapL)), tellS)).toBe(true);
    expect(wayOut(c, over(square(rider, c.kit.safeGapL / 4)), tellS)).toBe(false);
    expect(wayOut(c, over(square({ x: mid.x, y: mid.y - 3 * r }, c.kit.safeGapL)), tellS)).toBe(false);
  });

  it('a beat names the place of the whole shape: a mark whose shape holds a hole says its tell at the whole\'s middle', () => {
    const { f, c, mid } = bed();
    const r = c.fight.ring!.r;
    const card = c.lord.cards[c.lord.section.fallback]!;
    const whole: Shape = { kind: 'capsule', x0: mid.x, y0: mid.y, x1: mid.x + r / 2, y1: mid.y + r / 4, r: r / 16 };
    const h: Hazard = lay(c, card, whole, f.state.clock.tick + 1, 1);
    // Written past the type until the flip lands (Hazard.shape: HazardShape); after it the cast says nothing.
    (h as { shape: HazardShape }).shape = shapeHoled(whole, square(mid, r / 32));
    const before = events(f, 'attackBeat').length;
    sayMarks(f.state, f.ctx, c.body, [], [{ id: h.id, attack: h.attack, phase: 'tell', preview: false }], false);
    const said = events(f, 'attackBeat').slice(before);
    expect(said).toHaveLength(1);
    expect(said[0]).toMatchObject({ hazard: h.id, beat: 'tell', pos: placeOf(whole) });
    expect(said[0]!.pos).toEqual({ x: mid.x + r / 4, y: mid.y + r / 8 });
  });
});
