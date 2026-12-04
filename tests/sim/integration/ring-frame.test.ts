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
import { RING_BAND_L, frameZoom, knightRoom, lockZoom, newRingFacts, newRingWatch, ringNeed, ringStand } from './ring';
import type { LockWindow, StandView } from './ring';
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

// The red control of the bed's run in a held window (run-held.test.ts; addendum 019, rules 1 and 3): the
// stand of the HUD-clear rectangle on a ring, on views made from the settings alone. The ring is drawn at
// the origin; the window is the held one above, at the cap.
describe('the bed\'s measure of the rectangle\'s stand on a ring, and its control', () => {
  const base = windowAt(CAP + CAP, RING_BAND_L);
  const w = base.w * CAP;
  const h = base.h * CAP;
  const strip = base.hudTop! * CAP;
  /** A view of the window at the cap whose HUD-clear rectangle's lower edge lies `past` beyond the ring's lowest point, `off` to the side. */
  const viewAt = (past: number, off = 0): StandView => ({ x: off, y: OUTER / 2 + past - h / 2, w, h, zoom: CAP, base: { hudTop: base.hudTop! } });
  /** The same, by its upper edge: `past` beyond the knight's room above the ring's highest point. */
  const viewUnder = (past: number): StandView => ({ x: 0, y: -OUTER / 2 - ROOM - past - strip + h / 2, w, h, zoom: CAP, base: { hudTop: base.hudTop! } });

  it('the ring\'s lower edge on the rectangle\'s lower edge (rule 2, his lowest place): nothing lies past the ring\'s lowest point', () => {
    const stand = ringStand(viewAt(0), 0, 0, R);
    expect(Math.abs(stand.below)).toBeLessThanOrEqual(stand.rounding);
    expect(stand.side).toBe(0);
  });

  it('the control: a view a band lower shows that band past the ring\'s lowest point', () => {
    const stand = ringStand(viewAt(RING_BAND_L), 0, 0, R);
    expect(stand.below).toBeCloseTo(RING_BAND_L);
    expect(stand.below).toBeGreaterThan(stand.rounding);
  });

  it('the frame\'s upper edge on the rectangle\'s upper edge (rule 2, his highest place): the ground above the ring\'s highest point is the knight\'s room and no more', () => {
    const stand = ringStand(viewUnder(0), 0, 0, R);
    expect(Math.abs(stand.above - ROOM)).toBeLessThanOrEqual(stand.rounding);
  });

  it('the control: a view a band higher shows that band past the knight\'s room', () => {
    const stand = ringStand(viewUnder(RING_BAND_L), 0, 0, R);
    expect(stand.above - ROOM).toBeCloseTo(RING_BAND_L);
    expect(stand.above - ROOM).toBeGreaterThan(stand.rounding);
  });

  it('the control: a view a band to the side stands that band off the ring\'s centre', () => {
    expect(ringStand(viewAt(0, RING_BAND_L), 0, 0, R).side).toBe(RING_BAND_L);
  });

  it('a watch is given the knight\'s room it holds the upper edge against, none where it is given none; fresh facts count no tick past an edge', () => {
    expect(newRingWatch(ROOM).room).toBe(ROOM);
    expect(newRingWatch().room).toBe(0);
    const facts = newRingFacts();
    expect([facts.lowerPastTicks, facts.upperPastTicks, facts.sideOffTicks]).toEqual([0, 0, 0]);
  });
});
