// R130, the enemies' fill of Enemy.rallyRefreshedAt (src/sim/contract/types.ts: "the tick on which a rally's
// refresh last passed over this linked body ... Written by the body's owner alone (the enemies' rules, the
// Banner's hand), on the tick of the refresh, on each live body linked to that Banner; deleted where
// rallyUntil is deleted (the link's end, the Banner's death) ... Absent = no refresh has passed over this
// link"; its PICK: "the tick is written on EVERY live link of the Banner, used or not"; game-plan/
// ENEMIES-behaviours.md l.428, the elite War Banner's Marching Rally: "At 1.50 s after release, one harmless
// bone pulse restores the next-Graze boost on each live link that has used it; any unused boost remains
// one"). The real module on the enemies' bed; every expected tick is read from the card by its names.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { banner } from '../../../src/sim/enemies/banner';
import { handOf } from '../../../src/sim/enemies/hands';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { enemies, makeBed } from './driver';
import type { Bed } from './driver';

const RALLY = 'Rally, War Banner';
const MARCH = 'Marching Rally, elite War Banner';
const LAND = 'LA1';
const BANNER = 'Warhorn Herald';
const ALLY = 'Boar Raider';

/**
 * A Banner beside the rider with two regulars in its aura and one outside it, each held where it stands
 * (a body slowed to nothing walks nowhere, and the Banner's seeking finds its group where it is).
 */
function bedWith(form: 'regular' | 'elite'): { bed: Bed; b: Enemy; near: Enemy[]; far: Enemy } {
  const bed = makeBed();
  const heading = form === 'elite' ? MARCH : RALLY;
  const rider = bed.state.rider.pos;
  const at = num(RALLY, 'range_L') / 2;
  const hold = (e: Enemy): Enemy => { e.slowMult = 0; return e; };
  const ally = bodyId(bed.data, LAND, ALLY);
  const b = hold(bed.put(bodyId(bed.data, LAND, BANNER), form, { x: rider.x + at, y: rider.y }));
  expect(handOf(b)).toBe(banner);
  const near = [hold(bed.put(ally, 'regular', { x: b.pos.x, y: b.pos.y + at })), hold(bed.put(ally, 'regular', { x: b.pos.x, y: b.pos.y - at }))];
  const far = hold(bed.put(ally, 'regular', { x: b.pos.x + num(heading, 'range_L') + num(heading, 'range_L'), y: b.pos.y }));
  return { bed, b, near, far };
}

/** Ride until the first body is linked (the Banner's grace, tell and release): the tick of the link, the bodies held. */
function toLink(bed: Bed, heading: string, near: readonly Enemy[], each?: () => void): number {
  const most = bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(num(heading, 'tell_s') + num(heading, 'strike_s')) + 1;
  for (let i = 0; i < most && near[0]!.rallyUntil === undefined; i++) bed.step(1, each);
  expect(near[0]!.rallyUntil).toBeDefined();
  return bed.state.clock.tick;
}

describe('R130: the tick of a rally\'s refresh on the linked body (Enemy.rallyRefreshedAt)', () => {
  it('the Marching Rally\'s refresh writes its own tick on every live link, the used and the unused, and on no other body', () => {
    const { bed, b, near, far } = bedWith('elite');
    const all = [b, ...near, far];
    const none = (): void => { for (const e of all) expect(e.rallyRefreshedAt).toBeUndefined(); };
    const linkedAt = toLink(bed, MARCH, near, none);
    for (const o of near) expect(o.rallyUntil).toBe(linkedAt + bed.ctx.ticks(num(MARCH, 'linkDuration_s')));
    // One link's boost is used before the pulse (the module's bag: its next Graze was raised once), one is not.
    near[0]!.ai['rallyHit'] = 0;
    const pulse = linkedAt + bed.ctx.ticks(num(MARCH, 'refreshAfter_s'));
    bed.step(pulse - 1 - bed.state.clock.tick, none);
    bed.step();
    expect(bed.state.clock.tick).toBe(pulse);
    expect(near.map((o) => o.rallyRefreshedAt)).toEqual(near.map(() => pulse));
    // The rule itself: the used boost is one again, the unused remains one.
    expect(near.map((o) => o.ai['rallyHit'])).toEqual(near.map(() => 1));
    expect(b.rallyRefreshedAt).toBeUndefined();
    expect(far.rallyRefreshedAt).toBeUndefined();
    // No second pulse: the tick stands as it was written while the link lasts.
    bed.step(near[0]!.rallyUntil! - 1 - bed.state.clock.tick, () => expect(near.map((o) => o.rallyRefreshedAt)).toEqual(near.map(() => pulse)));
  });

  it('a link that is dead at the pulse is passed over: no tick is written on a body that is gone', () => {
    const { bed, near } = bedWith('elite');
    const linkedAt = toLink(bed, MARCH, near);
    enemies.remove(bed.state, bed.ctx, near[0]!.id, 'silent');
    bed.step(linkedAt + bed.ctx.ticks(num(MARCH, 'refreshAfter_s')) - bed.state.clock.tick);
    expect(near[0]!.rallyRefreshedAt).toBeUndefined();
    expect(near[1]!.rallyRefreshedAt).toBe(bed.state.clock.tick);
  });

  it('the regular Banner\'s Rally has no refresh: no tick is ever written while its link lasts', () => {
    const { bed, b, near, far } = bedWith('regular');
    const none = (): void => { for (const e of [b, ...near, far]) expect(e.rallyRefreshedAt).toBeUndefined(); };
    toLink(bed, RALLY, near, none);
    bed.step(near[0]!.rallyUntil! - bed.state.clock.tick, none);
  });

  it('is deleted where rallyUntil is deleted: the Banner\'s death takes both off each linked body', () => {
    const { bed, b, near } = bedWith('elite');
    const linkedAt = toLink(bed, MARCH, near);
    bed.step(linkedAt + bed.ctx.ticks(num(MARCH, 'refreshAfter_s')) - bed.state.clock.tick);
    expect(near.map((o) => o.rallyRefreshedAt)).toEqual(near.map(() => bed.state.clock.tick));
    enemies.kill(bed.state, bed.ctx, b.id, null);
    for (const o of near) {
      expect(o.rallyUntil).toBeUndefined();
      expect(o.rallyRefreshedAt).toBeUndefined();
    }
  });

  it('a link laid anew carries none: after a link ran out, the next cast\'s link shows no refresh until its own pulse', () => {
    const { bed, near } = bedWith('elite');
    const linkedAt = toLink(bed, MARCH, near);
    const first = near[0]!.rallyUntil!;
    const pulse = linkedAt + bed.ctx.ticks(num(MARCH, 'refreshAfter_s'));
    bed.step(first - bed.state.clock.tick);
    expect(near[0]!.rallyRefreshedAt).toBe(pulse);
    // The next cast: the cooldown runs from the recovery's end; the link is the same body's, laid anew.
    const most = bed.ctx.ticks(num(MARCH, 'cooldown_s') + num(MARCH, 'tell_s') + num(MARCH, 'strike_s') + num(MARCH, 'recovery_s')) + 1;
    for (let i = 0; i < most && near[0]!.rallyUntil === first; i++) bed.step();
    expect(near[0]!.rallyUntil).toBeGreaterThan(first);
    expect(near[0]!.rallyRefreshedAt).toBeUndefined();
    const again = bed.state.clock.tick + bed.ctx.ticks(num(MARCH, 'refreshAfter_s'));
    bed.step(again - bed.state.clock.tick);
    expect(near[0]!.rallyRefreshedAt).toBe(again);
  });
});
