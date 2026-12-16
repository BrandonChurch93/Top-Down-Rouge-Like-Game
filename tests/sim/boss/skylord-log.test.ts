// The land's own S2 whose block is longer than it is across (the Skylord's kit by the land's card:
// game-plan/ENEMIES-bosses.md l.716 "Hollowmoon Owl S2 block 2 L long";
// game-plan/boss-cards/LA2-blackwood-weald.md l.108 "`owl.drop.obstacle_length_L` = 2.0; kit life and width
// stay", "Landing ring FX6-6 and footprint preview; solid footprint after blast"). Every expected number is
// read from the data by its name (the land card's own setting, the kit card S2, `skylord.block_life_s`).
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossCards, kitCard, kitCardNumber } from '../../../src/data/index';
import type { Shape, Vec } from '../../../src/sim/contract/index';
import { blockDist, blockShape, skylord, skylordKit, skylordOwn } from '../../../src/sim/boss/skylord';
import type { Block, SkylordKit } from '../../../src/sim/boss/skylord';
import { cardLane, hazardById, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<SkylordKit>;
type Capsule = Extract<Shape, { kind: 'capsule' }>;

const ENDING = '.drop.obstacle_length_L';
const landsWith = (ending: string) => Object.keys(bossCards)
  .filter((code) => (bossCards[code] ?? []).some((c) => c.role === 'Skylord' && c.settings.some((s) => s.endsWith(ending))))
  .map((code) => Number(code.replace('LA', '')));
/** The lands whose Skylord's card names a block's length, the lands whose block rolls, and a land with neither. */
const LONG = landsWith(ENDING);
const ROLLING = landsWith('.roll_len_L');
const PLAIN = Object.keys(bossCards).map((code) => Number(code.replace('LA', ''))).filter((land) => !LONG.includes(land) && !ROLLING.includes(land));
const NAME = (bossCards[`LA${LONG[0]!}`] ?? []).find((c) => c.role === 'Skylord')?.settings.find((s) => s.endsWith(ENDING)) ?? ''; // no such land: an empty name, so the first case falls at its own ask and not the file at its load

const fixture = (land: number): F => {
  const f = roleFixture(skylord, 'Skylord', false, land);
  f.answer = () => true;
  return f;
};
const own = (f: F) => skylordOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const S2 = kitCard('S2').name;

/** The unit of the way from the body to a place. */
function toward(f: F, to: Vec): Vec {
  const d = far(f.body.pos, to);
  return { x: (to.x - f.body.pos.x) / d, y: (to.y - f.body.pos.y) / d };
}

/** The rider at a place, the Skylord's first Block Drop locked on him: its ring's hazard. */
function locked(f: F, rider: Vec) {
  rideTo(f, rider);
  tick(f);
  const o = own(f);
  expect(o.phase).toBe('tell');
  expect(o.attack).toBe('drop');
  return { o, ring: hazardById(f, o.hazard) };
}

describe('the Skylord\'s Block Drop in a land whose block is long (LA2-blackwood-weald.md l.108)', () => {
  it('the data names such a land, and the kit reads its name; a land without it has a round block; the kit\'s life and width stay', () => {
    expect(LONG.length).toBeGreaterThan(0);
    expect(PLAIN.length).toBeGreaterThan(0);
    const f = fixture(LONG[0]!);
    const plain = skylordKit(f.data, PLAIN[0]!);
    expect(f.kit.drop.logL).toBe(n(f, NAME));
    expect(plain.drop.logL).toBeNull();
    expect(f.kit.drop.blockR).toBe(plain.drop.blockR);
    expect(f.kit.drop.blockLifeS).toBe(plain.drop.blockLifeS);
  });

  it('the tell shows the Landing ring and, in the ring\'s own bag, the ground the block will cover: the land\'s length from round end to round end, the kit\'s width, its middle on the locked spot, across the way of the flight; it adds no mark that hurts and no way-out check', () => {
    const f = fixture(LONG[0]!);
    const middle = { x: f.fight.ring!.x, y: f.fight.ring!.y };
    const u = toward(f, middle);
    const { o, ring } = locked(f, middle);
    expect(f.state.hazards.filter((h) => h.attack === S2)).toHaveLength(1);
    expect(ring.shape).toEqual({ kind: 'circle', x: middle.x, y: middle.y, r: kitCardNumber('S2', 'Tell', 'radius_L') });
    const told = (ring.own as { footprint?: Capsule }).footprint!;
    expect(told.kind).toBe('capsule');
    expect(told.r).toBe(f.kit.drop.blockR);
    expect(far({ x: told.x0, y: told.y0 }, { x: told.x1, y: told.y1 }) + 2 * told.r).toBeCloseTo(n(f, NAME), 9);
    expect((told.x0 + told.x1) / 2).toBeCloseTo(middle.x, 9);
    expect((told.y0 + told.y1) / 2).toBeCloseTo(middle.y, 9);
    expect((told.x1 - told.x0) * u.x + (told.y1 - told.y0) * u.y).toBeCloseTo(0, 9);
    expect(JSON.parse(JSON.stringify(ring.own))).toEqual(ring.own);
    expect(JSON.parse(JSON.stringify(o.lay))).toEqual(o.lay);
    const check = f.calls.wayOut[f.calls.wayOut.length - 1]!;
    expect(check.marks).toEqual([ring.shape]);
  });

  it('the block lies as it was told, for the kit\'s life: the long block of the bag, whose ground is the footprint; a place is in it up to its round ends and its sides and not beyond', () => {
    const f = fixture(LONG[0]!);
    const middle = { x: f.fight.ring!.x, y: f.fight.ring!.y };
    const { o, ring } = locked(f, middle);
    const told = (ring.own as { footprint?: Capsule }).footprint!;
    until(f, () => o.phase === 'flight', 'the flight');
    expect(o.blocks).toHaveLength(1);
    const block = o.blocks[0]!;
    expect(block).toMatchObject({ x: middle.x, y: middle.y, r: f.kit.drop.blockR, until: f.state.clock.tick + f.ctx.ticks(n(f, 'skylord.block_life_s')) });
    expect(blockShape(block)).toEqual(told);
    expect(JSON.parse(JSON.stringify(block))).toEqual(block);
    const half = far({ x: 0, y: 0 }, { x: block.hx!, y: block.hy! });
    expect(2 * half + 2 * block.r).toBeCloseTo(n(f, NAME), 9);
    const a = { x: block.hx! / half, y: block.hy! / half };
    const at = (along: number, aside: number): Vec => ({ x: block.x + a.x * along - a.y * aside, y: block.y + a.y * along + a.x * aside });
    const NEARLY = 0.999;
    const OVER = 1.001;
    expect(blockDist(block, at((half + block.r) * NEARLY, 0))).toBeLessThanOrEqual(block.r);
    expect(blockDist(block, at((half + block.r) * OVER, 0))).toBeGreaterThan(block.r);
    expect(blockDist(block, at(-(half + block.r) * NEARLY, 0))).toBeLessThanOrEqual(block.r);
    expect(blockDist(block, at(half, block.r * NEARLY))).toBeLessThanOrEqual(block.r);
    expect(blockDist(block, at(half, block.r * OVER))).toBeGreaterThan(block.r);
    expect(blockDist(block, at(0, -block.r * OVER))).toBeGreaterThan(block.r);
  });

  // The scene builder's ask of Dec 5, 2026, 11:39 AM MT: the ring's bag says the ground of a ROUND block too,
  // so the scene reads one word, `footprint`, for both. Before it the bag of a round block's ring was empty
  // (this test asked `{}`): that one expectation is changed to the circle, by the ask.
  it('in a land whose card names no length the ring\'s bag tells the round block\'s ground: a circle of the kit\'s half width on the locked spot, the very ground of the block that then lies', () => {
    const f = fixture(PLAIN[0]!);
    const middle = { x: f.fight.ring!.x, y: f.fight.ring!.y };
    const { o, ring } = locked(f, middle);
    expect(ring.own).toEqual({ footprint: { kind: 'circle', x: middle.x, y: middle.y, r: f.kit.drop.blockR } });
    expect(JSON.parse(JSON.stringify(ring.own))).toEqual(ring.own);
    expect(o.lay).toBeNull();
    const told = (ring.own as { footprint?: Shape }).footprint!;
    until(f, () => o.phase === 'flight', 'the flight');
    const block = o.blocks[0]!;
    expect(blockShape(block)).toEqual(told);
    expect(block.hx).toBeUndefined();
    expect(block.hy).toBeUndefined();
    expect(blockShape(block)).toEqual({ kind: 'circle', x: middle.x, y: middle.y, r: f.kit.drop.blockR });
    expect(blockDist(block, { x: block.x + block.r, y: block.y })).toBeCloseTo(block.r, 12);
  });
});

describe('a rolling drum and a long block (LA4-scorched-wastes.md l.128 "the first solid pillar or wall")', () => {
  const LEN = (f: F) => f.kit.drop.roll!.lenL;
  /** The drum's lane told for a drop on the ring's middle, with one long block lying in the bag. */
  function laneWith(place: (f: F, u: Vec, middle: Vec) => Block) {
    const f = fixture(ROLLING[0]!);
    const ringOf = f.fight.ring!;
    const middle = { x: ringOf.x, y: ringOf.y };
    // Room for the whole roll from the ring's middle: the test's own ground.
    expect(ringOf.r - f.kit.drop.blockR).toBeGreaterThanOrEqual(LEN(f));
    const u = toward(f, middle);
    own(f).blocks.push(place(f, u, middle));
    const { o } = locked(f, middle);
    // The card's lane of the roll, end to end (the box in its mark; what is told is the STAND-IN inside it).
    const lane = cardLane(hazardById(f, o.roll!.hazard));
    return { f, length: far({ x: lane.x0, y: lane.y0 }, { x: lane.x1, y: lane.y1 }) };
  }
  const LASTS = 1e6;

  it('a long block across the drum\'s way stops it where its rim touches the block\'s side', () => {
    const { f, length } = laneWith((g, u, middle) => {
      const r = g.kit.drop.blockR;
      const d = LEN(g) / 2;
      return { id: 0, x: middle.x + u.x * d, y: middle.y + u.y * d, r, until: LASTS, hx: -u.y * r, hy: u.x * r };
    });
    expect(length).toBeCloseTo(LEN(f) / 2 - 2 * f.kit.drop.blockR, 9);
  });

  it('a long block along the drum\'s way stops it where its rim touches the block\'s near end', () => {
    const { f, length } = laneWith((g, u, middle) => {
      const r = g.kit.drop.blockR;
      const d = LEN(g) / 2 + r;
      return { id: 0, x: middle.x + u.x * d, y: middle.y + u.y * d, r, until: LASTS, hx: u.x * r, hy: u.y * r };
    });
    expect(length).toBeCloseTo(LEN(f) / 2 - 2 * f.kit.drop.blockR, 9);
  });

  it('a long block that lies beside the way, a rim and more off it, stops nothing', () => {
    const { f, length } = laneWith((g, u, middle) => {
      const r = g.kit.drop.blockR;
      const aside = 2 * r * 1.001;
      return { id: 0, x: middle.x + u.x * (LEN(g) / 2) - u.y * aside, y: middle.y + u.y * (LEN(g) / 2) + u.x * aside, r, until: LASTS, hx: u.x * r, hy: u.y * r };
    });
    expect(length).toBeCloseTo(LEN(f), 9);
  });
});
