// Room to answer (game-plan/ENEMIES-lords.md l.30) as the lords' frame checks it: the clear disk, the reach,
// the ring's wall, and the lord's own body as a block (the lead's ruling of Dec 3, 2026, 12:13 AM MT, as the
// boss agent's frame has it). No number of the game is typed: every length is a setting or a share of one.
import { describe, expect, it } from 'vitest';
import type { Shape, Vec } from '../../../../src/sim/contract/index';
import { lordOf, lordOwn, wayOut } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx } from '../../../../src/sim/boss/lords/frame';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { enter, lordFixture, rideTo } from './helpers';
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

  it('a knight who stands inside the lord\'s body is not shut in by it', () => {
    const { f, c, mid } = bed();
    stand(c, { x: mid.x, y: mid.y });
    rideTo(f, { x: mid.x + c.body.radius / 2, y: mid.y });
    const mark: Shape = { kind: 'circle', x: mid.x, y: mid.y, r: c.body.radius };
    expect(wayOut(c, [mark], c.lord.cards[c.lord.section.fallback]!.tellS)).toBe(true);
  });
});
