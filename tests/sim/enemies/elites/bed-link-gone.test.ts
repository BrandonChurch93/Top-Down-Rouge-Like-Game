// The bed's host held to the module's at Host.link on a body that is gone or is not the enemies' own (the
// module's own in src/sim/enemies/index.ts, link: such a body is passed over and bears no record). What a
// rally's "unlinked" reads of a body (src/sim/enemies/hand.ts, linked) is asked of three bodies the caster
// names in one link: one that stands, one that is gone, one that is the boss's. On the module and on the bed:
// the same. No tick is stepped and no number of the game is typed: the link's length is the Captain's own
// rally's.
import { describe, expect, it } from 'vitest';
import type { Enemy, State } from '../../../../src/sim/contract/index';
import type { Host } from '../../../../src/sim/enemies/frame';
import { linked } from '../../../../src/sim/enemies/hand';
import { hostOf } from '../../../../src/sim/enemies/index';
import { makeBed } from '../driver';
import { atWindowItself, idByName, makeEliteBed, walkerOf } from './bed';

const ELITE = 'Ironclad Captain';

/** Linked or not after one link of `by` that names the three: the one that stands, the one gone, the boss's. */
function reading(state: State, host: Host, by: Enemy, stands: Enemy, gone: Enemy, boss: Enemy, ticks: number): boolean[] {
  gone.gone = true;
  boss.owner = 'boss';
  host.link(by, [stands, gone, boss], state.clock.tick + ticks, false);
  return [linked(state, stands), linked(state, gone), linked(state, boss)];
}

describe("Host.link on a body gone or not the enemies' own: the bed's host as the module's", () => {
  it('of three bodies named in one link the one that stands is linked, the one gone and the boss\'s are not; on the module and on the bed alike', () => {
    const bed = makeEliteBed(ELITE);
    const ticks = bed.cards.find((c) => c.rally !== null)!.rally!.ticks;
    const r = bed.e.radius;
    const mine = reading(bed.state, bed.host, bed.e, bed.regular(r, 0), bed.regular(-r, 0), bed.regular(0, r), ticks);

    const real = atWindowItself(makeBed());
    const found = idByName(ELITE);
    const walker = idByName(walkerOf(found.land)).id;
    const at = real.state.rider.pos;
    const e = real.put(found.id, 'namedElite', { x: at.x, y: at.y });
    const stands = real.put(walker, 'regular', { x: at.x + r, y: at.y });
    const gone = real.put(walker, 'regular', { x: at.x - r, y: at.y });
    const boss = real.put(walker, 'regular', { x: at.x, y: at.y + r });
    const theirs = reading(real.state, hostOf(real.state, real.ctx), e, stands, gone, boss, ticks);

    expect(ticks, 'the rally links for a time').toBeGreaterThan(0);
    expect(theirs, 'the module: linked, not linked, not linked').toEqual([true, false, false]);
    expect(mine, 'the bed as the module').toEqual(theirs);
  });
});
