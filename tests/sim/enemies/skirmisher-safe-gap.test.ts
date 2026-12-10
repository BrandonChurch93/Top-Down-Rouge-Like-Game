// "At most one Skirmisher in early lessons, two normally through LA5, and three from LA6 when the safe gap
// remains" (ENEMIES-behaviours.md l.242): the third Skirmisher of a later land begins its Single Bolt only
// while the rider keeps a way out with its bolt added (Keep a way out, l.39: "This rule applies even when a
// difficulty cap would allow another attack"). The gap is asked of the rider's way out, never measured here
// (the lead's rule SAFE; its order of Dec 6, 2026, 5:44 PM MT): the way out is a double the test answers
// for, as in wayout.test.ts. Played in the real module, where a start takes its place and asks.
// Every number is the card's own measure by its name or a setting of the data. Not a test of the view: a
// view of 1 by name.
import { afterEach, describe, expect, it } from 'vitest';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId, wayHeld } from '../../../src/sim/enemies/index';
import type { Laid } from '../../../src/sim/enemies/frame';
import { num } from '../../../src/sim/enemies/reads';
import { skirmisherCap } from '../../../src/sim/enemies/skirmisher';
import { hazardsOf, makeBed, toItsSide, VIEW_OF_ONE } from './driver';
import type { Bed } from './driver';

const BOLT = 'Single Bolt, Skirmisher';
const LAND = 'LA1';
const BODY = 'Brigand Crossbowman';

/** The riders' modules a test wrote a double on: taken off again after each test (the stubs are shared). */
const doubled: object[] = [];
afterEach(() => {
  for (const rider of doubled.splice(0)) {
    delete (rider as { wayOut?: unknown }).wayOut;
    delete (rider as { tellWayOut?: unknown }).tellWayOut;
  }
});

interface Scene { bed: Bed; all: Enemy[]; busy: () => number; asked: { tick: number; busy: number; laid: number }[]; told: string[] }

/**
 * A land of the later cap, and one Skirmisher more than that cap, each in its FireBand with a free line to
 * the rider, standing. `open`: what the rider's way out answers an asking, given how many attack then.
 */
function scene(open: (busy: number) => boolean): Scene {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land: num(BOLT, 'capLaterFromLand') };
  const all: Enemy[] = [];
  const busy = (): number => all.filter((o) => !o.gone && o.act !== undefined).length;
  const asked: Scene['asked'] = [];
  const told: string[] = [];
  doubled.push(bed.ctx.modules.rider);
  Object.assign(bed.ctx.modules.rider, {
    wayOut(state: State, _ctx: unknown, laid: readonly Laid[]) {
      asked.push({ tick: state.clock.tick, busy: busy(), laid: laid.length });
      return open(busy()) ? { place: { ...state.rider.pos }, at: state.clock.tick, still: true } : null;
    },
    tellWayOut: (_state: State, outcome: string) => void told.push(outcome),
  });
  const rider = bed.state.rider.pos;
  const mid = (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2;
  const count = num(BOLT, 'capLater') + 1;
  for (let i = 0; i < count; i++) {
    // Side by side across the line to the rider, two shots' widths apart, about his height on the field.
    const e = toItsSide(bed, bed.put(bodyId(bed.data, LAND, BODY), 'regular', { x: rider.x + mid, y: rider.y + (2 * i - (count - 1)) * num(BOLT, 'shotDiameter_L') }));
    // It stands where it was set down, in its band.
    e.slowMult = 0;
    all.push(e);
  }
  return { bed, all, busy, asked, told };
}

/** The ticks of one whole volley of the scene: the grace, then every body's turn at its card. */
function volley(bed: Bed, bodies: number): number {
  const card = num(BOLT, 'tell_s') + num(BOLT, 'strike_s') + num(BOLT, 'recovery_s');
  return bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bodies * bed.ctx.ticks(card);
}

describe('three Skirmishers from the later land, when the safe gap remains (l.242)', () => {
  it('the card names the later cap over the usual one, from a land, and the scene stands on it', () => {
    const { bed } = scene(() => true);
    expect(num(BOLT, 'capLater')).toBeGreaterThan(num(BOLT, 'cap'));
    expect(skirmisherCap(bed.state)).toBe(num(BOLT, 'capLater'));
  });

  it('with a way out at every asking, the later cap attack at once, and never one more', () => {
    const { bed, all, busy, asked, told } = scene(() => true);
    let most = 0;
    bed.step(volley(bed, all.length), () => (most = Math.max(most, busy())));
    expect(most).toBe(num(BOLT, 'capLater'));
    // Every start asked, of a shape of its own, and each was told as begun.
    expect(asked.length).toBeGreaterThanOrEqual(num(BOLT, 'capLater'));
    for (const a of asked) expect(a.laid).toBeGreaterThan(0);
    expect(told.every((t) => t === 'begun')).toBe(true);
    expect(wayHeld(bed.state)).toBe(0);
  });

  it('with no way out for one more than the usual cap, the usual cap attack at once: the next is held, shows nothing, and is asked again', () => {
    const usual = num(BOLT, 'cap');
    const { bed, all, busy, asked, told } = scene((n) => n < usual);
    let most = 0;
    let held = 0;
    bed.step(volley(bed, all.length), () => {
      most = Math.max(most, busy());
      held = Math.max(held, wayHeld(bed.state));
      // A held start shows nothing: no act, no stage of a card, no hazard (l.39: "before showing any mark or wind-up").
      for (const o of all) {
        if (o.ai['way'] === undefined) continue;
        expect([o.act, keysOf(o).st, hazardsOf(bed, o).length]).toEqual([undefined, 'move', 0]);
      }
    });
    expect(most).toBe(usual);
    expect(held).toBeGreaterThan(0);
    expect(told).toContain('delayed');
    // The refused asking came while the usual cap attacked, under the later cap: the cap alone would have let it begin.
    const refused = asked.filter((a) => a.busy >= usual);
    expect(refused.length).toBeGreaterThan(1);
    for (const a of refused) expect(a.busy).toBeLessThan(skirmisherCap(bed.state));
  });

  it('the gap come again, the held one begins beside the usual cap', () => {
    const usual = num(BOLT, 'cap');
    let gap = false;
    const { bed, all, busy, told } = scene((n) => gap || n < usual);
    // To the first tick a start is held while the usual cap attack.
    let left = volley(bed, all.length);
    while (left-- > 0 && !(wayHeld(bed.state) > 0 && busy() === usual)) bed.step();
    expect([wayHeld(bed.state) > 0, busy()]).toEqual([true, usual]);
    const before = told.filter((t) => t === 'begun').length;
    gap = true;
    // Within one tell of the card a held start asks again (a step of the probe is shorter) and begins.
    let most = busy();
    let more = bed.ctx.ticks(num(BOLT, 'tell_s'));
    while (more-- > 0 && most <= usual) {
      bed.step();
      most = Math.max(most, busy());
    }
    expect(most).toBe(usual + 1);
    expect(most).toBeLessThanOrEqual(num(BOLT, 'capLater'));
    expect(told.filter((t) => t === 'begun').length).toBeGreaterThan(before);
  });
});
