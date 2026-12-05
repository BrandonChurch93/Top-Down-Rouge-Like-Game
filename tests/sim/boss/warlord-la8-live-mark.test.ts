// Break the Square, Never (game-plan/boss-cards/LA8-dawnreach-terrace.md l.173): "the open side is never
// inside a live mark when the square re-forms". Which hazard is a live mark there: the lead's ruling of
// Dec 5, 2026, 9:09 AM MT, by that line and the contract's own words (src/sim/contract/types.ts, the field
// `effect` of a hazard: 'none' is "a mark on the ground only", it "never hurts" and "is no danger mark"):
// a hazard whose effect is 'none' holds no side; a slow patch and ground that will stand as a solid go on
// holding it, as a hazard that hurts does. An elite's aura ring is such a harmless hazard, live for its
// Strike (ELITES 34), and it may lie over the square.
//
// A made scene, each case twice: at the side a call takes (the seam `called`) and at the side a chime turns
// to (the seam `tick`). The helpers are the ways of tests/sim/boss/warlord-la8.test.ts, kept here so that
// file stays its owner's. Every number is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { addHazard, buildData } from '../../../src/sim/contract/index';
import type { Hazard, HazardEffect, Shape } from '../../../src/sim/contract/index';
import { warlord } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { breakTheSquare, squareOwn } from '../../../src/sim/boss/warlord-la8';
import { NEAR, rideTo, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture, unnamed, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). Its ground: these tests ride a fixture, a second or two the file on a quiet machine,
// and a whole run on two cores has made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<WarlordKit>;
type P = { x: number; y: number };

const LAND = 8;
const real = buildData();
/** The stand-ins of warlord-la8.test.ts (a stage of the test) for the numbers a data set may not name. */
const DATA = withStandIns({
  'hierarch.align_s': real.number('hierarch.broken_open_s'),
  'hierarch.reform_s': real.number('hierarch.post_offset_L'),
  'hierarch.post_clear_L': real.number('hierarch.inside_L'),
});

/** The sides as the player sees them, the screen's y growing downward: north, east, south, west. */
const OUT: readonly P[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
const [N, E, SOUTH, W] = [0, 1, 2, 3] as const;

const sq = (f: F) => squareOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const half = (f: F) => n(f, 'hierarch.square_L') / 2;
const keep = (f: F) => (unnamed('warlord.keep_L') ? half(f) + half(f) : n(f, 'warlord.keep_L'));

/** The Hierarch: the Warlord's role with the Terrace's signature, stood in the ring's middle. */
function hierarch(): F {
  const f = landFixture((frame) => warlord(frame, [breakTheSquare()]), LAND, 'Warlord', false, DATA);
  f.body.pos = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  f.body.prev = { ...f.body.pos };
  return f;
}

/** The middle of a side of the square about the Hierarch's place, so far out of its line. */
function by(f: F, side: number, out: number): P {
  const o = OUT[side]!;
  const c = sq(f).place ?? f.body.pos;
  return { x: c.x + o.x * (half(f) + out), y: c.y + o.y * (half(f) + out) };
}

/** The knight well outside a side of the square, as far from the Hierarch as it keeps him: it stands where it is. */
function stand(f: F, side: number): void {
  const pos = by(f, side, Math.max(half(f), keep(f) - half(f)));
  rideTo(f, pos);
  rideTo(f, pos);
}

/** A live hazard of the test's own over a place, with the effect named, or one that hurts when none is. */
function liveHazard(f: F, at: P, effect?: HazardEffect): Hazard {
  const shape: Shape = { kind: 'circle', x: at.x, y: at.y, r: NEAR };
  return addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'a mark of the test', class: 'Graze', phase: 'live', shape,
    liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(n(f, 'level_length_s')), once: false, own: {},
    ...(effect === undefined ? {} : { effect }),
    ...(effect === 'slow' ? { share: 1 } : {}),
  });
}

/** The cases: what lies over the side's middle, and whether it holds the side. */
const CASES = [
  ['a harmless ring (effect none)', 'none', false],
  ['a hazard that hurts (no effect)', undefined, true],
  ['a slow patch (effect slow)', 'slow', true],
  ['ground that will stand as a solid (effect solid)', 'solid', true],
] as const;

describe('Break the Square, Never (LA8 l.173): which live hazard is a live mark', () => {
  it.each(CASES)('at a call, %s over the middle of the side most away from the knight', (_name, effect, holds) => {
    const f = hierarch();
    stand(f, W);
    liveHazard(f, by(f, E, 0), effect);
    until(f, () => sq(f).formed, 'the square forms');
    // The side most away from a knight in the west is the east one (l.170).
    if (holds) expect(sq(f).open).not.toBe(E);
    else expect(sq(f).open).toBe(E);
  });

  it.each(CASES)('at a chime, %s over the middle of the side the square would turn to', (_name, effect, holds) => {
    const f = hierarch();
    stand(f, W);
    until(f, () => sq(f).formed, 'the square forms');
    expect(sq(f).open).toBe(E);
    // The knight rides round to the north: at the chime the square would turn its open side south.
    stand(f, N);
    liveHazard(f, by(f, SOUTH, 0), effect);
    until(f, () => sq(f).align !== null, 'the rings begin to swing');
    until(f, () => sq(f).align === null, 'the rings stand in line');
    expect(sq(f).open).toBe(holds ? E : SOUTH);
    expect(sq(f).turns).toBe(holds ? 0 : 1);
  });
});
