// The bed's sum of a ring's frame (kit/addenda/018-the-knights-room-above-a-ring.md, rules 1 and 2;
// kit/addenda/019-a-standard-ring-held-at-the-cap.md, rules 1 and 4): the zoom the frame needs with no cap,
// which says of a window whether the lock stands still on a whole ring (the frame fits at or under the cap:
// "Where the frame fits at or under the cap, nothing here applies") or the ring is held at the cap (rule 1:
// "does not fit the HUD-clear rectangle by its height at the cap"). The bed's two wide runs say by it that
// no ring is held in their windows (the lead's yes of Dec 4, 2026, 4:46 AM MT); this file is their control,
// on windows made from the settings alone. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import { data } from './bed';
import { RING_BAND_L, frameZoom, knightRoom, lockZoom, ringNeed } from './ring';
import type { LockWindow } from './ring';
import { rideLimit } from './limits';

rideLimit();

const CAP = data.number('boss_camera_max_zoom_out');
const R = data.number('boss_arena_radius_L');
const OUTER = (R + RING_BAND_L) + (R + RING_BAND_L);
const ROOM = knightRoom(data);
/** The frame: the outer ring and the knight's room above it. */
const FRAME = OUTER + ROOM;

/** A window as wide as the outer ring, whose HUD-clear height is the frame's over `zoom`, under a strip of `hudTop`. */
const windowAt = (zoom: number, hudTop = 0): LockWindow => ({ w: OUTER, h: FRAME / zoom + hudTop, hudTop });

describe('the bed\'s sum of a ring\'s frame: whether a window holds the ring at the cap', () => {
  it('the cap is over no zoom, so a made window can stand on either side of it', () => {
    expect(CAP).toBeGreaterThan(ZOOM_NONE);
  });

  it('a window whose clear height is the frame\'s at no zoom: the frame needs no zoom, fits, and the lock\'s zoom is the frame\'s', () => {
    const win = windowAt(ZOOM_NONE);
    expect(frameZoom(data, win, R)).toBeCloseTo(ZOOM_NONE);
    expect(frameZoom(data, win, R)).toBeLessThanOrEqual(CAP);
    expect(lockZoom(data, win, R)).toBe(frameZoom(data, win, R));
  });

  it('the frame\'s zoom is never under what the ring alone needs, and is the ring\'s need where the data makes no room', () => {
    for (const zoom of [ZOOM_NONE, CAP, CAP + CAP]) {
      const win = windowAt(zoom);
      expect(frameZoom(data, win, R)).toBeGreaterThanOrEqual(ringNeed(win, R));
      if (ROOM === 0) expect(frameZoom(data, win, R)).toBe(ringNeed(win, R));
    }
  });

  // The red control of the two wide runs' expect: the same sum, in a window too low for the frame at the cap.
  it('a window whose clear height is the frame\'s at twice the cap: the frame needs more than the cap, so the ring is held, and the lock\'s zoom stands at the cap', () => {
    const win = windowAt(CAP + CAP);
    expect(frameZoom(data, win, R)).toBeCloseTo(CAP + CAP);
    expect(frameZoom(data, win, R)).toBeGreaterThan(CAP);
    expect(lockZoom(data, win, R)).toBe(CAP);
  });

  it('the strip is no part of the clear height: the same window under a strip as deep as its clear height needs the same', () => {
    const plain = windowAt(CAP);
    const under = windowAt(CAP, FRAME / CAP);
    expect(frameZoom(data, under, R)).toBeCloseTo(frameZoom(data, plain, R));
  });

  it('a window too narrow for the outer ring at the cap misses by its width, whatever its height', () => {
    const win: LockWindow = { w: OUTER / (CAP + CAP), h: FRAME };
    expect(frameZoom(data, win, R)).toBeGreaterThan(CAP);
    expect(frameZoom(data, win, R)).toBe(ringNeed(win, R));
  });
});
