// THE EDGES OF THE HORNED WARDEN'S CARDS (src/sim/boss/lords/warden.ts), held after a sweep of the file
// (Dec 11, 2026, 7:54 AM MT; the lead's order ld9: "in a scratch copy change one rule line at a time, see
// whether a test goes red, and write tests for the changes that stood"). Sixty-seven lines were changed one
// at a time; under ten of them the whole of tests/sim/boss/lords stayed green. Eight change what the file
// says, and each is held here by a clause that goes red under it. Two change nothing that can be read (the
// fork tips' depth with its limit taken off, and their length made the whole run's: the head of a lane,
// geometry.ts, holds its depth to its front, and the tips' front is never past their own length), so no
// clause is made of them.
// The cards are the Warden's own, taken from his lord, and their tells and strikes are called by hand on
// him in his ring. The places, the ticks and the hairs are the test's own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { laid, lordOf, lordOwn, spend } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { keyed } from '../../../../src/sim/boss/lords/numbers';
import { WARDEN_LAND } from '../../../../src/sim/boss/lords/warden';
import { enter, lordFixture } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const part = (c: CardCtx, name: string): Hazard | undefined => laid(c).find((h) => h.own['part'] === name);
const parts = (c: CardCtx): unknown[] => laid(c).map((h) => h.own['part']);

/**
 * The Warden in his ring with no mark standing (the marks of the tell he came in on are spent, the frame's
 * own way), a card of his by its code, and a tick a tell of his fallback's length would strike on.
 */
function bed(code: string): { c: CardCtx; card: LordCard; heading: string; strikeAt: number } {
  const f = lordFixture({ land: WARDEN_LAND });
  const body = enter(f);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: lordKit(f.data, f.land), lord: lordOf(f.ctx, f.land) };
  for (const h of laid(c)) spend(c, h);
  const tellS = c.lord.cards[c.lord.section.fallback]!.tellS;
  return { c, card: c.lord.cards[code]!, heading: c.lord.section.cardHeading[code]!, strikeAt: f.state.clock.tick + Math.round(tellS * f.ctx.data.stepHz) };
}

/** Stand him at the ring's middle, aimed along the first axis. */
function middle(c: CardCtx): void {
  const ring = c.fight.ring!;
  c.own.aim = 0;
  c.body.pos = { x: ring.x, y: ring.y };
}

/** Stand him on the wall's own line, aimed out of the ring: no way before him. */
function onWall(c: CardCtx): void {
  const ring = c.fight.ring!;
  c.own.aim = 0;
  c.body.pos = { x: ring.x + ring.r, y: ring.y };
}

describe('warden.ts, W1 Antler Rush with no way to run', () => {
  it('still strikes for a tick', () => {
    const { c, card, strikeAt } = bed('W1');
    onWall(c);
    expect(card.tell(c, strikeAt)).toBe(1);
  });

  it('lays no mark: a fork of no length is no fork', () => {
    const { c, card, strikeAt } = bed('W1');
    onWall(c);
    card.tell(c, strikeAt);
    expect(c.own.mem['travel']).toBe(0);
    expect(parts(c)).toEqual([]);
  });
});

describe('warden.ts, W1 Antler Rush under way', () => {
  it('keeps him inside the ring\'s wall where he was moved nearer to it after the tell', () => {
    const { c, card, strikeAt } = bed('W1');
    const ring = c.fight.ring!;
    const most = ring.r - c.body.radius;
    middle(c);
    const of = card.tell(c, strikeAt);
    const travel = c.own.mem['travel'] as number;
    expect(travel).toBeGreaterThan(0);
    // Moved on by three parts in four of the rush: the rush as told would now end past the wall.
    c.body.pos = { x: ring.x + most - travel / 4, y: ring.y };
    for (let t = 0; t < of; t++) {
      card.strike(c, t, of);
      expect(far(c.body.pos, ring), `tick ${t} of the rush`).toBeLessThanOrEqual(most);
    }
  });

  /** A rush told from the middle, its strip's end set on the front of a tick of the test's own, to the bit. */
  function onTheEnd(): { c: CardCtx; card: LordCard; of: number; k: number } {
    const { c, card, strikeAt } = bed('W1');
    middle(c);
    const of = card.tell(c, strikeAt);
    expect(parts(c)).toEqual(['strip', 'left', 'right']);
    const k = Math.floor(of / 2);
    c.own.mem['strip'] = ((c.own.mem['travel'] as number) * (k + 1)) / of;
    return { c, card, of, k };
  }

  it('the strip still hurts on the tick its front stands on the strip\'s end', () => {
    const { c, card, of, k } = onTheEnd();
    card.strike(c, k, of);
    expect(part(c, 'strip')?.phase).toBe('live');
  });

  it('the fork tips do not hurt before the front is past the strip\'s end', () => {
    const { c, card, of, k } = onTheEnd();
    card.strike(c, k, of);
    expect(part(c, 'left')?.phase).toBe('tell');
    expect(part(c, 'right')?.phase).toBe('tell');
  });
});

describe('warden.ts, W5 Cut Down the Trail', () => {
  it('its front is as deep as the lords\' moving head, the card naming no depth of its own', () => {
    const { c, card, strikeAt } = bed('W5');
    middle(c);
    const of = card.tell(c, strikeAt);
    expect(c.own.mem['travel'] as number).toBeGreaterThan(c.kit.headDepthL);
    card.strike(c, of - 1, of);
    const box = laid(c)[0]!.shape as { hx: number; hy: number };
    expect(2 * Math.hypot(box.hx, box.hy)).toBeCloseTo(c.kit.headDepthL);
  });
});

describe('warden.ts, W6 Crown in the Oak', () => {
  it('with his front foot past the wall still strikes for a tick', () => {
    const { c, card, strikeAt } = bed('W6');
    onWall(c);
    expect(card.tell(c, strikeAt)).toBe(1);
  });

  it('a branch is spent on the tick its front set out from its end, and the other goes on', () => {
    const { c, card, heading, strikeAt } = bed('W6');
    middle(c);
    const of = card.tell(c, strikeAt);
    expect(parts(c)).toEqual(['knot', 'left', 'right']);
    // The left branch's length set on where the front of the second tick sets out from, to the bit.
    const stride = keyed(heading, 'pace_L') / keyed(heading, 'pace_s') / c.ctx.data.stepHz;
    const k = 1;
    expect(of).toBeGreaterThan(k + 1);
    part(c, 'left')!.own['travel'] = stride * (k + 1) - stride;
    card.strike(c, k, of);
    expect(parts(c)).toEqual(['right']);
    expect(part(c, 'right')?.phase).toBe('live');
  });
});
