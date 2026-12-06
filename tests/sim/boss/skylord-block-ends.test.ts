// Two facts of the Skylord's fallen block for its picture (the floors' ask of Dec 5, 2026, 5:20 AM MT, by the
// lead's ruling 4 of 5:15 AM MT on WALLS 10): (1) the first step a lane ends at it (`Block.lanedAt`), and
// (2) the step and the kind of its end, kept in the role's bag where the scene reads it (`gone`): crashed
// into (game-plan/boss-cards/LA1-borderland-keep.md l.122 "It crashes into it, the block shatters") or its
// life ran out (game-plan/ENEMIES-bosses.md l.444 "stays where it fell as a solid obstacle ... for 6.0 s").
// Every expected number is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1: none stands on vitest's own 5,000). Its ground: each test rides a fixture, well under a second
// alone, and a whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossCards } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import type { Signature } from '../../../src/sim/boss/role';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { Block, SkylordKit, SkylordSeams } from '../../../src/sim/boss/skylord';
import { stoneOnStone } from '../../../src/sim/boss/skylord-la1';
import { rideTo, roleFixture, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<SkylordKit>;

const landsWith = (ending: string) => Object.keys(bossCards)
  .filter((code) => (bossCards[code] ?? []).some((c) => c.role === 'Skylord' && c.settings.some((s) => s.endsWith(ending))))
  .map((code) => Number(code.replace('LA', '')));
const LONG = landsWith('.drop.obstacle_length_L');

const own = (f: F) => skylordOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const plain = (land?: number): F => {
  const f = roleFixture(skylord, 'Skylord', false, land);
  f.answer = () => true;
  return f;
};
/** The Gargoyle: the Skylord's role with the Keep's signature, whose dive ends against a block. */
const gargoyle = (): F => roleFixture((frame) => skylord(frame, [stoneOnStone()]), 'Skylord', false);
/** A signature of a test's own: the seams given, on the first land's Skylord. */
const signed = (seams: SkylordSeams): F => {
  const sign: Signature<SkylordSeams> = { land: 1, role: 'Skylord', name: 'a test\'s own', key: 'testOwn', seams };
  const f = roleFixture((frame) => skylord(frame, [sign]), 'Skylord', false);
  f.answer = () => true;
  return f;
};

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

/** The rider behind the block through the flight, so that the Swoop's lane locks through it; gives the tick of the lock. */
function bait(f: F, block: Block): number {
  until(f, () => {
    if (own(f).phase !== 'flight') return true;
    rideTo(f, behind(f, block));
    return false;
  }, 'the flight ends');
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('swoop');
  return f.state.clock.tick;
}

describe('the first step a lane ends at a fallen block (`Block.lanedAt`; LA1 l.121 "a Swoop lane drawn through a fallen block ends at the block")', () => {
  it('a block that lies has none: absent from the tick it fell through the whole flight', () => {
    const f = gargoyle();
    const block = dropped(f);
    expect('lanedAt' in block).toBe(false);
    const last = own(f).until - 1;
    until(f, () => {
      expect('lanedAt' in own(f).blocks[0]!).toBe(false);
      rideTo(f, behind(f, own(f).blocks[0]!));
      return f.state.clock.tick >= last;
    }, 'the last tick of the flight');
    expect(own(f).phase).toBe('flight');
  });

  it('it is the tick the lane locked that ends at it, and stands so through the wind-up and the dive', () => {
    const f = gargoyle();
    const block = dropped(f);
    const locked = bait(f, structuredClone(block));
    expect(own(f).stop).toBe(block.id);
    expect(own(f).blocks[0]!.lanedAt).toBe(locked);
    until(f, () => {
      if (own(f).blocks.length > 0) expect(own(f).blocks[0]!.lanedAt).toBe(locked);
      return own(f).phase === 'perch';
    }, 'the crash');
  });

  it('a lane that ends at no block marks none: the role with no signature flies through the block', () => {
    const f = plain();
    const block = dropped(f);
    bait(f, structuredClone(block));
    expect(own(f).stop).toBe(-1);
    until(f, () => {
      for (const b of own(f).blocks) expect('lanedAt' in b).toBe(false);
      return own(f).phase === 'perch';
    }, 'the perch');
  });
});

describe('the step and the kind of a fallen block\'s end (`gone`, in the role\'s bag)', () => {
  it('while no block has gone the bag holds no `gone`', () => {
    const f = plain();
    expect('gone' in own(f)).toBe(false);
    dropped(f);
    expect('gone' in own(f)).toBe(false);
  });

  it('its life ran out (l.444): `spent`, on the tick it is off the floor, with where it lay and how wide', () => {
    const f = plain();
    const block = structuredClone(dropped(f));
    until(f, () => own(f).blocks.every((b) => b.id !== block.id), 'the block is off the floor');
    expect(f.state.clock.tick).toBe(block.until);
    expect(own(f).gone).toEqual([{ id: block.id, x: block.x, y: block.y, r: block.r, at: block.until, ended: 'spent' }]);
  });

  it('crashed into (LA1 l.122): `shattered`, on the tick the dive ends against it, with the tick its lane locked', () => {
    const f = gargoyle();
    const block = structuredClone(dropped(f));
    const locked = bait(f, block);
    until(f, () => own(f).phase === 'perch', 'the crash');
    expect(own(f).crashed).toBe(true);
    expect(own(f).blocks).toEqual([]);
    expect(own(f).gone).toEqual([{ id: block.id, x: block.x, y: block.y, r: block.r, lanedAt: locked, at: f.state.clock.tick, ended: 'shattered' }]);
  });

  it('a land\'s long block carries the way to its round end (`hx`, `hy`) into `gone`', () => {
    expect(LONG.length).toBeGreaterThan(0);
    const f = plain(LONG[0]!);
    const block = structuredClone(dropped(f));
    expect(block.hx).toBeDefined();
    until(f, () => own(f).blocks.every((b) => b.id !== block.id), 'the block is off the floor');
    expect(own(f).gone).toEqual([{ id: block.id, x: block.x, y: block.y, r: block.r, hx: block.hx, hy: block.hy, at: f.state.clock.tick, ended: 'spent' }]);
  });

  it('a block its signature takes off the floor before an attack (SkylordSeams.before, `take`): `taken`, on that tick', () => {
    let took = -1;
    const f = signed({
      before(state, _ctx, fight) {
        const lying = skylordOwn(fight).blocks[0];
        if (!lying || took >= 0) return null;
        took = state.clock.tick;
        return { take: lying.id };
      },
    });
    const block = structuredClone(dropped(f));
    until(f, () => took >= 0, 'the signature takes the block');
    expect(own(f).blocks).toEqual([]);
    expect(own(f).gone).toEqual([{ id: block.id, x: block.x, y: block.y, r: block.r, at: took, ended: 'taken' }]);
  });

  it('a block a weapon breaks (SkylordSeams.struck, `breaks`): `shattered`, on the tick of that hit', () => {
    const f = signed({
      landed: (_state, _ctx, _fight, _body, block) => ({ target: { radiusL: block.r } }),
      struck: () => ({ breaks: true, openS: null }),
    });
    const block = structuredClone(dropped(f));
    expect(block.part).toBeDefined();
    const part = f.state.enemies.find((e) => e.id === block.part)!;
    f.role.hit!(f.state, f.ctx, f.fight, part, 1, undefined);
    expect(own(f).blocks).toEqual([]);
    expect(own(f).gone).toEqual([{ id: block.id, x: block.x, y: block.y, r: block.r, at: f.state.clock.tick, ended: 'shattered' }]);
  });

  it('the blocks that went stand in the order they went, each once, and a Rise again keeps them', () => {
    const f = plain();
    const first = structuredClone(dropped(f));
    until(f, () => (own(f).gone ?? []).length === 1, 'the first block is gone');
    until(f, () => own(f).blocks.length === 1, 'the second block lies');
    const second = structuredClone(own(f).blocks[0]!);
    expect(second.id).not.toBe(first.id);
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.kit.restS);
    expect(own(f).gone!.map((g) => g.id)).toEqual([first.id]);
    until(f, () => (own(f).gone ?? []).length === 2, 'the second block is gone');
    expect(own(f).gone!.map((g) => [g.id, g.ended])).toEqual([[first.id, 'spent'], [second.id, 'spent']]);
    expect(own(f).gone![1]!.at).toBe(second.until);
  });
});
