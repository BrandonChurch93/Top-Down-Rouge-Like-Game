// The Skylord's fallen block as a solid of the field (game-plan/ENEMIES-bosses.md l.444 "The block stays where
// it fell as a solid obstacle 1 L across for 6.0 s ... It is solid to the knight and to helpers on the ground;
// Fliers pass over it. The way-out check counts it as solid"): a barrier of CONTRACT 3 (field.raise,
// field.lower), read by everyone through solidsOf. Every expected number is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossCards } from '../../../src/data/index';
import { solidsOf } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { Block, SkylordKit } from '../../../src/sim/boss/skylord';
import { stoneOnStone } from '../../../src/sim/boss/skylord-la1';
import { hazardById, rideTo, roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<SkylordKit>;

const landsWith = (ending: string) => Object.keys(bossCards)
  .filter((code) => (bossCards[code] ?? []).some((c) => c.role === 'Skylord' && c.settings.some((s) => s.endsWith(ending))))
  .map((code) => Number(code.replace('LA', '')));
const LONG = landsWith('.drop.obstacle_length_L');

const own = (f: F) => skylordOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const barriers = (f: F) => f.state.field.barriers ?? [];
const plain = (land?: number): F => {
  const f = roleFixture(skylord, 'Skylord', false, land);
  f.answer = () => true;
  return f;
};
/** The Gargoyle: the Skylord's role with the Keep's signature, whose dive ends against a block. */
const gargoyle = (): F => roleFixture((frame) => skylord(frame, [stoneOnStone()]), 'Skylord', false);

/** The first Block Drop on the ring's middle, to the tick its block lies. */
function dropped(f: F): Block {
  rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
  untilPhase(f, 'flight');
  expect(own(f).blocks).toHaveLength(1);
  return own(f).blocks[0]!;
}

/** The place a body's length and a little more behind a block, seen from the Skylord. */
function behind(f: F, block: Block): Vec {
  const d = far(block, f.body.pos);
  const gap = block.r + n(f, 'rider_body_radius_L') + n(f, 'way_out_clear_L');
  return { x: block.x + ((block.x - f.body.pos.x) / d) * gap, y: block.y + ((block.y - f.body.pos.y) / d) * gap };
}

/** The rider behind the block through the flight, so that the Swoop's lane locks through it; `during` runs on each tick of the flight. */
function bait(f: F, block: Block, during: () => void = () => {}) {
  until(f, () => {
    if (own(f).phase !== 'flight') return true;
    rideTo(f, behind(f, block));
    during();
    return false;
  }, 'the flight ends');
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('swoop');
  return hazardById(f, own(f).hazard);
}

describe('the Skylord\'s fallen block is a solid of the field (l.444)', () => {
  it('from the tick it lies: one barrier of the boss, round, as wide as the kit\'s block, to the tick the block crumbles away; it stops no shot, and whoever it landed on passes it until he is clear of it', () => {
    const f = plain();
    expect(barriers(f)).toEqual([]);
    const block = dropped(f);
    expect(block.until).toBe(f.state.clock.tick + f.ctx.ticks(n(f, 'skylord.block_life_s')));
    expect(barriers(f)).toHaveLength(1);
    const laid = barriers(f)[0]!;
    expect(laid).toMatchObject({
      class: 'barrier', shape: { kind: 'circle', x: block.x, y: block.y, r: f.kit.drop.blockR }, until: block.until,
      owner: 'boss', ownerId: f.body.id, passUntilClear: true,
    });
    expect(laid.stopsShots).toBeUndefined();
    expect(block.solid).toBe(laid.id);
    expect(solidsOf(f.state)).toContain(laid);
    expect(JSON.parse(JSON.stringify(block))).toEqual(block);
  });

  it('when the block crumbles away its solid is off the field with it', () => {
    const f = plain();
    const block = dropped(f);
    const until_ = block.until;
    until(f, () => f.state.clock.tick >= until_, 'the block\'s life');
    tick(f);
    expect(own(f).blocks.some((b) => b.id === block.id)).toBe(false);
    expect(barriers(f).some((b) => b.id === block.solid)).toBe(false);
  });

  it('a land\'s long block is a long solid: its middle, the way to one round end, the kit\'s width', () => {
    expect(LONG.length).toBeGreaterThan(0);
    const f = plain(LONG[0]!);
    const block = dropped(f);
    expect(block.hx).toBeDefined();
    expect(barriers(f)).toHaveLength(1);
    expect(barriers(f)[0]!.shape).toEqual({ kind: 'capsule', x: block.x, y: block.y, hx: block.hx, hy: block.hy, r: f.kit.drop.blockR });
    expect(barriers(f)[0]!.until).toBe(block.until);
  });

  it('a block the land\'s signature shatters is off the field on the tick of the crash', () => {
    const f = gargoyle();
    const block = structuredClone(dropped(f));
    bait(f, block);
    expect(own(f).stop).toBe(block.id);
    expect(barriers(f).map((b) => b.id)).toEqual([block.solid]);
    until(f, () => own(f).phase === 'perch', 'the crash');
    expect(own(f).crashed).toBe(true);
    expect(own(f).blocks).toEqual([]);
    expect(barriers(f)).toEqual([]);
  });

  it('a block a lane ends at stays solid until that dive has ended, though its own time runs out before: its solid is laid again to the dive\'s end at the lock, and the block\'s own time stands', () => {
    const f = gargoyle();
    const live = dropped(f);
    const first = live.solid;
    // The block's time is over one tick after the flight: it lies at the lock and not at the dive's end.
    const short = own(f).until + 1;
    const h = bait(f, structuredClone(live), () => { live.until = short; });
    expect(own(f).stop).toBe(live.id);
    expect(h.endAt).toBeGreaterThan(short);
    expect(live.until).toBe(short);
    expect(barriers(f)).toHaveLength(1);
    expect(barriers(f)[0]!.id).not.toBe(first);
    expect(barriers(f)[0]!).toMatchObject({ until: h.endAt, shape: { kind: 'circle', x: live.x, y: live.y, r: live.r }, passUntilClear: true });
    expect(live.solid).toBe(barriers(f)[0]!.id);
    // Past its own time it lies, solid, while the dive is under way.
    until(f, () => f.state.clock.tick > short, 'the block\'s own time');
    expect(own(f).blocks.map((b) => b.id)).toEqual([live.id]);
    expect(barriers(f)).toHaveLength(1);
    until(f, () => own(f).phase === 'perch', 'the crash');
    expect(own(f).blocks).toEqual([]);
    expect(barriers(f)).toEqual([]);
  });
});
