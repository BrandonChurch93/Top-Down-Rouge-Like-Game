// The snap of a fallen linker's links (SOUND.md E087, "A banner bearer falls and its links snap": "Every link
// from the bearer to its pack breaks, then the bearer falls"): the beat `linksSnap` of the contract, said by
// the module for a body that is killed while a body is still linked to it. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { Enemy, SimEvent } from '../../../src/sim/contract/index';
import { bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { makeBed } from './driver';
import type { Bed } from './driver';

/** Two bodies far from the rider, side by side: the one that links and the one it may link. */
function pair(bed: Bed): { by: Enemy; other: Enemy } {
  const far = bed.state.view.w * 4;
  const body = bodyId(bed.data, 'LA1', 'Boar Raider');
  const by = bed.put(body, 'regular', { x: bed.state.rider.pos.x + far, y: bed.state.rider.pos.y });
  const other = bed.put(body, 'regular', { x: bed.state.rider.pos.x + far, y: bed.state.rider.pos.y + far });
  return { by, other };
}
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const link = (bed: Bed, by: Enemy, other: Enemy): void => hostOf(bed.state, bed.ctx).link(by, [other], bed.state.clock.tick + graceTicks(bed), false);
const snaps = (events: readonly SimEvent[]): SimEvent[] => events.filter((x) => x.type === 'enemyBeat' && x.beat === 'linksSnap');
const kill = (bed: Bed, e: Enemy): SimEvent[] => {
  bed.ctx.takeEvents();
  enemies.kill(bed.state, bed.ctx, e.id, null);
  return bed.ctx.takeEvents();
};

describe('the links of a fallen linker snap (SOUND.md E087; the contract\'s beat linksSnap)', () => {
  it('a body killed while another is linked to it: one snap, the body\'s own, before its fall is said', () => {
    const bed = makeBed();
    const { by, other } = pair(bed);
    link(bed, by, other);
    expect(other.rallyUntil).toBe(bed.state.clock.tick + graceTicks(bed));
    const events = kill(bed, by);
    expect(snaps(events).length).toBe(1);
    expect(snaps(events)[0]).toMatchObject({ type: 'enemyBeat', id: by.id, body: by.body, beat: 'linksSnap' });
    const snapAt = events.findIndex((x) => x.type === 'enemyBeat' && x.beat === 'linksSnap');
    const fallAt = events.findIndex((x) => x.type === 'enemyKilled' && x.id === by.id);
    expect(fallAt).toBeGreaterThan(snapAt);
    // The link itself is gone with it.
    expect(other.rallyUntil).toBeUndefined();
  });

  it('the control: a body that links none is killed with no snap', () => {
    const bed = makeBed();
    const { by } = pair(bed);
    const events = kill(bed, by);
    expect(events.some((x) => x.type === 'enemyKilled' && x.id === by.id)).toBe(true);
    expect(snaps(events)).toEqual([]);
  });

  it('a link that ran out before the fall does not snap', () => {
    const bed = makeBed();
    const { by, other } = pair(bed);
    link(bed, by, other);
    bed.step(graceTicks(bed));
    expect(snaps(kill(bed, by))).toEqual([]);
  });

  it('the linked body killed, not the linker: no snap; the linker killed after it, with none left linked: no snap', () => {
    const bed = makeBed();
    const { by, other } = pair(bed);
    link(bed, by, other);
    expect(snaps(kill(bed, other))).toEqual([]);
    expect(snaps(kill(bed, by))).toEqual([]);
  });

  it('the link is another body\'s: the one that linked none falls with no snap, the linker with its own', () => {
    const bed = makeBed();
    const { by, other } = pair(bed);
    const third = bed.put(by.body, 'regular', { x: other.pos.x, y: other.pos.y + (other.pos.y - by.pos.y) });
    link(bed, third, other);
    expect(snaps(kill(bed, by))).toEqual([]);
    const events = snaps(kill(bed, third));
    expect(events.length).toBe(1);
    expect(events[0]).toMatchObject({ id: third.id });
  });

  it('a body linked to itself alone has no pack: no snap', () => {
    const bed = makeBed();
    const { by } = pair(bed);
    link(bed, by, by);
    expect(snaps(kill(bed, by))).toEqual([]);
  });

  it('a removal is no fall: the link goes, and nothing snaps', () => {
    const bed = makeBed();
    const { by, other } = pair(bed);
    link(bed, by, other);
    bed.ctx.takeEvents();
    enemies.remove(bed.state, bed.ctx, by.id, 'silent');
    expect(snaps(bed.ctx.takeEvents())).toEqual([]);
    expect(other.rallyUntil).toBeUndefined();
  });
});
