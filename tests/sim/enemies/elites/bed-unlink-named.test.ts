// The bed's host held to the module's at Host.unlink WITH targets ("with `targets`, its links to those bodies
// alone", src/sim/enemies/frame.ts; the module's own in src/sim/enemies/index.ts, unlink: of the bodies named,
// those `by` linked lose their record and no other). What a rally's "unlinked" reads of a body
// (src/sim/enemies/hand.ts, linked) is asked of the one body the caster linked: after the link; after ANOTHER
// body, that linked nothing, named it to let go; and after the caster itself named it. On the module and on
// the bed: the same. No tick is stepped and no number of the game is typed: the link's length is the Captain's
// own rally's.
import { describe, expect, it } from 'vitest';
import type { Enemy, State } from '../../../../src/sim/contract/index';
import type { Host } from '../../../../src/sim/enemies/frame';
import { linked } from '../../../../src/sim/enemies/hand';
import { hostOf } from '../../../../src/sim/enemies/index';
import { makeBed } from '../driver';
import { atWindowItself, idByName, makeEliteBed, walkerOf } from './bed';

const ELITE = 'Ironclad Captain';

/** Linked or not, the one body: after `by` linked it; after `other` named it to let go; after `by` named it. */
function reading(state: State, host: Host, by: Enemy, other: Enemy, a: Enemy, ticks: number): boolean[] {
  host.link(by, [a], state.clock.tick + ticks, false);
  const first = linked(state, a);
  host.unlink(other, [a]);
  const second = linked(state, a);
  host.unlink(by, [a]);
  return [first, second, linked(state, a)];
}

describe("Host.unlink with targets: the bed's host as the module's", () => {
  it('a body named by one that did not link it stays linked; named by the one that did, it is let go; on the module and on the bed alike', () => {
    const bed = makeEliteBed(ELITE);
    const ticks = bed.cards.find((c) => c.rally !== null)!.rally!.ticks;
    const r = bed.e.radius;
    const mine = reading(bed.state, bed.host, bed.e, bed.regular(-r, 0), bed.regular(r, 0), ticks);

    const real = atWindowItself(makeBed());
    const found = idByName(ELITE);
    const walker = idByName(walkerOf(found.land)).id;
    const at = real.state.rider.pos;
    const e = real.put(found.id, 'namedElite', { x: at.x, y: at.y });
    const other = real.put(walker, 'regular', { x: at.x - r, y: at.y });
    const a = real.put(walker, 'regular', { x: at.x + r, y: at.y });
    const theirs = reading(real.state, hostOf(real.state, real.ctx), e, other, a, ticks);

    expect(ticks, 'the rally links for a time').toBeGreaterThan(0);
    expect(theirs, 'the module: linked, still linked, let go').toEqual([true, true, false]);
    expect(mine, 'the bed as the module').toEqual(theirs);
  });
});
