// The bed's host held to the module's at Host.unlink with no targets ("End every link `by` holds",
// src/sim/enemies/frame.ts; the module's own in src/sim/enemies/index.ts, unlink: every body `by` linked loses
// its record). What a rally's "unlinked" reads of a body (src/sim/enemies/hand.ts, linked) is asked of the two
// bodies the caster linked, before it lets go of every link and after, on the module and on the bed: the same.
// No tick is stepped and no number of the game is typed: the link's length is the Captain's own rally's.
import { describe, expect, it } from 'vitest';
import type { Enemy, State } from '../../../../src/sim/contract/index';
import type { Host } from '../../../../src/sim/enemies/frame';
import { linked } from '../../../../src/sim/enemies/hand';
import { hostOf } from '../../../../src/sim/enemies/index';
import { makeBed } from '../driver';
import { atWindowItself, idByName, makeEliteBed, walkerOf } from './bed';

const ELITE = 'Ironclad Captain';

/** Linked or not, each of the two, after `by` linked both; then again after it let go with no targets. */
function reading(state: State, host: Host, by: Enemy, a: Enemy, b: Enemy, ticks: number): boolean[] {
  host.link(by, [a, b], state.clock.tick + ticks, false);
  const before = [linked(state, a), linked(state, b)];
  host.unlink(by);
  return [...before, linked(state, a), linked(state, b)];
}

describe("Host.unlink with no targets: the bed's host as the module's", () => {
  it('every body the caster linked reads as unlinked after it, on the module and on the bed alike', () => {
    const bed = makeEliteBed(ELITE);
    const ticks = bed.cards.find((c) => c.rally !== null)!.rally!.ticks;
    const r = bed.e.radius;
    const mine = reading(bed.state, bed.host, bed.e, bed.regular(r, 0), bed.regular(-r, 0), ticks);

    const real = atWindowItself(makeBed());
    const found = idByName(ELITE);
    const walker = idByName(walkerOf(found.land)).id;
    const at = real.state.rider.pos;
    const e = real.put(found.id, 'namedElite', { x: at.x, y: at.y });
    const a = real.put(walker, 'regular', { x: at.x + r, y: at.y });
    const b = real.put(walker, 'regular', { x: at.x - r, y: at.y });
    const theirs = reading(real.state, hostOf(real.state, real.ctx), e, a, b, ticks);

    expect(ticks, 'the rally links for a time').toBeGreaterThan(0);
    expect(theirs, 'the module: both linked, then both let go').toEqual([true, true, false, false]);
    expect(mine, 'the bed as the module').toEqual(theirs);
  });
});
