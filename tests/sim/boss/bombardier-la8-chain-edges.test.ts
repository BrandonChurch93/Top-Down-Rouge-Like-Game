// Snag the Chain (game-plan/boss-cards/LA8-dawnreach-terrace.md l.111 to l.115): the edges of its rule that
// tests/sim/boss/bombardier-la8.test.ts did not hold. A sweep of single changed lines (the lead's sb33 of
// Dec 10, 2026) left changes of src/sim/boss/bombardier-la8.ts with no test red:
//   - the fixture's chain lies along the floor's first axis, and every crossing ridden went straight over
//     it: the chain's reader on a chain askew, and a stride askew over the chain's line by its end, asked
//     nothing ("the way between the two looks meets the chain between his hand and the censer", `crossed`);
//   - a knight who stood on the chain and leaves it behind his hand; one who stood on its far end;
//   - what the state holds at the fight's start and on the tick a haul-back is asked for;
//   - a Censer Bowl whose lane is shorter than one length;
//   - which mark the haul-back's own is, among other marks of his;
//   - a crossing on the very tick the role's ground is found cleared.
// The helpers are the ways of tests/sim/boss/bombardier-la8.test.ts. Every number of the game is read from
// the data or the kit's cards by its name; the shares of the lane a test rides by are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { kitCard, kitCardNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { chainOf, snagOwn, snagTheChain } from '../../../src/sim/boss/bombardier-la8';
import { NEAR, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). Its ground: these tests ride a fixture, a second or two the file on a quiet machine,
// and a whole run on two cores has made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<BombardierKit>;

const LAND = 8;
const TELL = 'chainbearer.haul_tell_s';
const NAME = snagTheChain().name;
/** The Censer Bowl, by its card's name (ENEMIES-bosses.md, card Bo2), and its lane's width. */
const ROLL = kitCard('Bo2').name;
const WIDE = kitCardNumber('Bo2', 'Tell', 'wide_L');
const END = kitCardNumber('Bo2', 'Tell', 'radius_L');
/** Shares of the lane's length the tests ride by (the test's own): a half, a tenth, and nothing. */
const HALF = 1 / 2;
const TENTH = 1 / 10;
const NONE = 0;
const ONE = 1;
/** A way off the lane's middle that is clear of the lane: its half width and as much again. */
const CLEAR = WIDE;

const bearer = (): F => roleFixture((frame) => bombardier(frame, [snagTheChain()]), 'Bombardier', false, LAND);
const own = (f: F) => bombardierOwn(f.fight);
const sign = (f: F) => snagOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const now = (f: F) => f.state.clock.tick;
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const hauls = (f: F): Hazard[] => f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack === NAME);
// A roll's lane is told as the contract's box (the keeper's row O783, the boss roles builder's 9e1e3621): the word was `capsule` before it.
const bowls = (f: F): Hazard[] => f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack === ROLL && h.shape.kind === 'box');
const lane = (f: F) => own(f).roll;
/** A place by the lane: a share of its length from his end, and a way off its middle (to its left, or with a minus to its right). */
function by(f: F, share: number, off: number): Vec {
  const l = lane(f);
  const ux = (l.x1 - l.x0) / l.length;
  const uy = (l.y1 - l.y0) / l.length;
  return { x: l.x0 + ux * l.length * share - uy * off, y: l.y0 + uy * l.length * share + ux * off };
}
const bowling = (f: F) => own(f).attack === 'roll' && (own(f).phase === 'tell' || own(f).phase === 'strike');

/**
 * To the tick the next Censer Bowl has burst at its lane's end: the knight at `wait` (the ring's middle
 * where none is named) until the lane locks on him, then beside the lane's middle, clear of it on its left.
 * `each` is called on every tick. Gives the tick of the burst.
 */
function bowl(f: F, wait: Vec = middle(f), each: () => void = () => {}): number {
  const from = bowls(f).length;
  until(f, () => {
    if (bowls(f).length > from && own(f).attack === 'roll' && own(f).phase === 'recovery') return true;
    each();
    rideTo(f, bowling(f) && lane(f).length > NONE ? by(f, HALF, CLEAR) : wait);
    return false;
  }, 'the burst of a Censer Bowl');
  return now(f);
}
/** The haul-back the last Censer Bowl left. */
function haul(f: F): Hazard {
  const all = hauls(f);
  expect(all.length).toBeGreaterThan(NONE);
  return all[all.length - ONE]!;
}
/** One stride: the knight is at a place on the next tick. */
function stride(f: F, to: Vec): void {
  rideTo(f, to);
  tick(f);
}

describe('Snag the Chain: a stride askew over the chain\'s line (LA8 l.113; `crossed`)', () => {
  it.each([
    ['outward', ONE - TENTH, ONE + TENTH + TENTH + TENTH],
    ['homeward', ONE + TENTH + TENTH + TENTH, ONE - TENTH],
  ] as const)('%s past the censer\'s end, from a hair on one side of the line to a hair on the other: the way between the two looks meets the line beyond the censer, and nothing is snagged', (_way, from, to) => {
    const f = bearer();
    bowl(f);
    stride(f, by(f, from, NEAR));
    expect(sign(f).snags).toBe(NONE);
    stride(f, by(f, to, -NEAR));
    // The way meets the line a tenth of the lane beyond the censer.
    expect(sign(f).snags).toBe(NONE);
    expect(haul(f).phase).toBe('tell');
  });

  it.each([
    ['outward', ONE - TENTH - TENTH - TENTH, ONE + TENTH],
    ['homeward', ONE + TENTH, ONE - TENTH - TENTH - TENTH],
  ] as const)('%s by the censer\'s end, the way between the two looks meeting the chain a tenth of the lane short of the censer: a snag', (_way, from, to) => {
    const f = bearer();
    bowl(f);
    stride(f, by(f, from, NEAR));
    expect(sign(f).snags).toBe(NONE);
    stride(f, by(f, to, -NEAR));
    expect(sign(f).snags).toBe(ONE);
    expect(sign(f).snagged).toBe(now(f));
  });

  it('a knight who stood on the chain at his hand and leaves it to its other side behind his hand has crossed it where he stood: a snag', () => {
    const f = bearer();
    bowl(f);
    const on = { x: lane(f).x0, y: lane(f).y0 };
    stride(f, on);
    stride(f, on);
    expect(sign(f).snags).toBe(NONE);
    stride(f, by(f, -TENTH, -NEAR));
    expect(sign(f).snags).toBe(ONE);
  });
});

describe('Snag the Chain: a chain askew of the floor\'s axes (LA8 l.112, l.113)', () => {
  /** A Censer Bowl locked on a knight who waits off both axes from him: its chain lies askew. */
  function askew(): F {
    const f = bearer();
    const m = middle(f);
    const her = f.body.pos;
    // A place three and four parts of the helpers' clearance off him, toward the ring's middle on each axis.
    const c = n(f, 'boss_helper_clearance_L');
    const [THREE, FOUR] = [3, 4] as const;
    const wait = { x: her.x + Math.sign(m.x - her.x || ONE) * THREE * c * HALF, y: her.y + Math.sign(m.y - her.y || ONE) * FOUR * c * HALF };
    bowl(f, wait);
    const l = lane(f);
    expect(Math.abs(l.x1 - l.x0)).toBeGreaterThan(l.length * TENTH);
    expect(Math.abs(l.y1 - l.y0)).toBeGreaterThan(l.length * TENTH);
    return f;
  }

  it('straight over it by the censer snags it; so does straight over it by his hand', () => {
    for (const share of [ONE - TENTH, TENTH]) {
      const f = askew();
      stride(f, by(f, share, CLEAR));
      expect(sign(f).snags, String(share)).toBe(NONE);
      stride(f, by(f, share, -CLEAR));
      expect(sign(f).snags, String(share)).toBe(ONE);
      expect(haul(f).phase, String(share)).toBe('spent');
    }
  });

  it('over its line past the censer or behind his hand snags nothing; nor does a ride along one side of it', () => {
    for (const share of [ONE + TENTH, -TENTH]) {
      const f = askew();
      stride(f, by(f, share, CLEAR));
      stride(f, by(f, share, -CLEAR));
      expect(sign(f).snags, String(share)).toBe(NONE);
      expect(haul(f).phase, String(share)).toBe('tell');
    }
    const f = askew();
    stride(f, by(f, TENTH, CLEAR));
    stride(f, by(f, ONE - TENTH, CLEAR));
    stride(f, by(f, TENTH, CLEAR));
    expect(sign(f).snags).toBe(NONE);
    expect(haul(f).phase).toBe('tell');
  });

  it('the chain for the picture lies on the askew lane\'s middle, from his hand to the censer', () => {
    const f = askew();
    const l = lane(f);
    expect(chainOf(f.fight)).toEqual({ x0: l.x0, y0: l.y0, x1: l.x1, y1: l.y1 });
  });
});

describe('Snag the Chain: what its state holds', () => {
  it('at the fight\'s start: no haul, nothing owed, nothing counted, no tick of a snag, no file', () => {
    const f = bearer();
    const { snagged, ...rest } = sign(f);
    expect(rest).toEqual({ haul: null, owed: false, hauls: NONE, snags: NONE, files: [] });
    // No tick of the clock: before the first snag.
    expect(snagged).toBeLessThan(NONE);
  });

  it('on the tick a haul-back is asked for: the lane\'s two ends and its length, no hazard and no clock yet, the knight\'s place and his side of the chain', () => {
    const f = bearer();
    bowl(f);
    const l = lane(f);
    const blast = { attack: 'roll' as const, nth: NONE, x: l.x1, y: l.y1, r: END, hit: false, self: false, fell: [] };
    const at = by(f, HALF, CLEAR);
    rideTo(f, at);
    expect(snagTheChain().seams.burst!(f.state, f.ctx, f.fight, f.body, blast)).not.toBeNull();
    const { id, side, ...rest } = sign(f).haul!;
    expect(rest).toEqual({ x0: l.x0, y0: l.y0, x1: l.x1, y1: l.y1, length: l.length, liveAt: NONE, endAt: NONE, px: at.x, py: at.y });
    expect(id).toBeLessThan(NONE);
    expect(Math.abs(side)).toBe(ONE);
    // The other side of the chain: the other sign.
    rideTo(f, by(f, HALF, -CLEAR));
    snagTheChain().seams.burst!(f.state, f.ctx, f.fight, f.body, blast);
    expect(sign(f).haul!.side).toBe(-side);
  });

  it('a Censer Bowl whose lane is shorter than one length (a stage of the test) still leaves its haul-back', () => {
    const f = bearer();
    bowl(f);
    const l = lane(f);
    const short = ONE * HALF;
    const blast = { attack: 'roll' as const, nth: NONE, x: l.x1, y: l.y1, r: END, hit: false, self: false, fell: [] };
    const ux = (l.x1 - l.x0) / l.length;
    const uy = (l.y1 - l.y0) / l.length;
    l.x1 = l.x0 + ux * short;
    l.y1 = l.y0 + uy * short;
    l.length = short;
    const got = snagTheChain().seams.burst!(f.state, f.ctx, f.fight, f.body, blast);
    expect(got).not.toBeNull();
    expect(sign(f).haul!.length).toBe(short);
  });
});

describe('Snag the Chain: the haul-back\'s own look (LA8 l.113)', () => {
  it('the haul-back\'s mark is the one the role laid as ground: other marks of his by its name, spent or no ground of the role\'s, are passed over', () => {
    const f = bearer();
    let laid = false;
    const made = (phase: Hazard['phase']): Hazard => addHazard(f.state, {
      ownerId: f.body.id, owner: 'boss', attack: NAME, class: 'Hit', phase, shape: { kind: 'circle', x: middle(f).x, y: middle(f).y, r: NEAR },
      liveAt: now(f) + f.ctx.ticks(n(f, 'level_length_s')), endAt: now(f) + f.ctx.ticks(n(f, 'level_length_s')), once: true, raw: NONE, own: {},
    });
    // Before the bowl bursts (a stage of the test): a spent mark of his by the haul-back's name, as an
    // earlier haul-back would leave one, and one in its tell that is no ground of the role's.
    const stray: Hazard[] = [];
    bowl(f, middle(f), () => {
      if (laid) return;
      laid = true;
      stray.push(made('spent'), made('tell'));
    });
    const real = hauls(f).filter((h) => !stray.includes(h));
    expect(real).toHaveLength(ONE);
    for (const s of stray) expect(s.id).toBeLessThan(real[0]!.id);
    stride(f, f.state.rider.pos);
    expect(stray.every((s) => f.state.hazards.includes(s))).toBe(true);
    expect(sign(f).haul).toMatchObject({ id: real[0]!.id, liveAt: real[0]!.liveAt });
  });

  it('a crossing on the very tick the role\'s ground is found cleared (a Rise again) snags nothing', () => {
    const f = bearer();
    bowl(f);
    const h = haul(f);
    stride(f, f.state.rider.pos);
    expect(sign(f).haul).toMatchObject({ id: h.id });
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, TELL));
    expect(h.phase).toBe('spent');
    // One stride over the chain's middle, on the tick the haul's look finds its ground gone.
    stride(f, by(f, HALF, -CLEAR));
    expect(sign(f)).toMatchObject({ haul: null, snags: NONE, owed: false });
    expect(f.fight.open).toBe(false);
  });
});
