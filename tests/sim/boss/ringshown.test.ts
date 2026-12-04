// J RINGSPOT (addendum 007, rule 6; the lead's order of Dec 3, 2026, 1:09 AM MT): through the warning the
// rules' ring stands where it would lock on that tick, and the one spot the scene's ring and the camera's aim
// read, own.ringShown, glides to it by the rules' ticks and never steps, at a prop or at the lock.
//
// Every number is read from the data by its name. A place of a prop or of the knight is a place of the test.
import { describe, expect, it, vi } from 'vitest';
import { NEAR, bossFixture, events, own, rideTo, tick, warn } from './helpers';
import { RING_SLIDES_OFF_PROPS, ringSpot } from '../../../src/sim/boss/index';
import { solidCircle } from '../../../src/sim/contract/index';
import type { BossFixture } from './helpers';
import type { Solid, Vec } from '../../../src/sim/contract/index';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const less = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y });

function medium(f: BossFixture, c: Vec, id = 1): Solid {
  return { id, class: 'medium', shape: solidCircle(c.x, c.y, f.data.number('prop_medium_radius_L')) };
}

function widths(f: BossFixture): { r: number; clear: number; keep: number } {
  return { r: f.data.number('boss_arena_radius_L'), clear: f.data.number('way_out_clear_L'), keep: f.data.number('boss_arena_slide_keep_inside_L') };
}

/**
 * The length the shown spot moves in a tick at most (the lead's pick of Dec 3, 2026, 1:30 AM MT): the knight's
 * riding speed times (the ring's radius less the keep-inside) over the keep-inside, a tick's share of it.
 */
function glide(f: BossFixture): number {
  const { r, keep } = widths(f);
  return (f.data.number('knight_ride_speed_L_s') * (r - keep)) / keep / f.data.stepHz;
}

/** One tick with the knight ridden a stride along a heading. */
function ride(f: BossFixture, heading: number): void {
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const p = f.state.rider.pos;
  rideTo(f, { x: p.x + Math.cos(heading) * stride, y: p.y + Math.sin(heading) * stride });
  tick(f);
}

const slides = it.runIf(RING_SLIDES_OFF_PROPS);
const stays = it.runIf(!RING_SLIDES_OFF_PROPS);

describe('the ring of the warning: where it would lock, and the spot that is shown (addendum 007, rule 6)', () => {
  it('with no prop the ring and the shown spot are the knight\'s place on every tick of the warning, and the lock moves neither', () => {
    for (const fight of [0, 1]) {
      const f = bossFixture();
      warn(f, fight);
      expect(own(f).ringShown).toEqual(f.state.rider.pos);
      expect(own(f).ringShownOff).toEqual({ x: 0, y: 0 });
      const last = f.ctx.ticks(f.data.number('boss_warning_s'));
      for (let i = 1; i <= last; i++) {
        ride(f, i / 7);
        const ring = f.state.boss!.ring!;
        expect({ x: ring.x, y: ring.y }).toEqual(f.state.rider.pos);
        expect(own(f).ringShown).toEqual(f.state.rider.pos);
        expect(ring.locked).toBe(i === last);
      }
      expect(f.state.boss!.stage).toBe('fight');
      expect(own(f).ringShownOff).toEqual({ x: 0, y: 0 });
      // After the lock the shown spot stays on the locked centre while the knight rides on.
      const locked = { x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y };
      for (let i = 0; i < last; i++) {
        ride(f, 1);
        expect(own(f).ringShown).toEqual(locked);
        expect({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y }).toEqual(locked);
      }
    }
  });

  slides('with a prop at the wall the ring stands, from the warning\'s first tick to the lock, where it would lock on that tick: ringSpot of the knight\'s place; the lock takes that spot', () => {
    const f = bossFixture();
    const { r, clear, keep } = widths(f);
    const start = { ...f.state.rider.pos };
    const solids = [medium(f, { x: start.x + r, y: start.y })];
    f.state.field.solids = solids;
    warn(f, 0);
    const first = f.state.boss!.ring!;
    expect({ x: first.x, y: first.y }).toEqual(ringSpot(solids, start, r, clear, keep));
    expect(away(first, start)).toBeGreaterThan(0);
    // It first shows where the ring would lock: there is nothing to glide from.
    expect(own(f).ringShown).toEqual({ x: first.x, y: first.y });
    const last = f.ctx.ticks(f.data.number('boss_warning_s'));
    let slid = 0;
    for (let i = 1; i <= last; i++) {
      ride(f, Math.PI / 2);
      const ring = f.state.boss!.ring!;
      const spot = ringSpot(solids, f.state.rider.pos, r, clear, keep);
      expect({ x: ring.x, y: ring.y }).toEqual(spot);
      if (away(spot, f.state.rider.pos) > 0) slid += 1;
    }
    expect(slid).toBeGreaterThan(0);
    expect(f.state.boss!.ring!.locked).toBe(true);
    expect(events(f, 'ringLocked').length).toBe(1);
  });

  slides('the shown spot never steps and is the camera\'s own sum: on each tick it is the knight\'s place (the locked centre after the lock) plus the offset the tick before left, and that offset then moves by the glide\'s length at most, toward the would-be spot\'s offset and after the lock toward nothing, where it rests; a prop passed or a lock mid-glide', () => {
    for (const late of [false, true]) {
      const f = bossFixture();
      const { r, keep } = widths(f);
      const step = glide(f);
      const last = f.ctx.ticks(f.data.number('boss_warning_s'));
      warn(f, 0);
      // The prop comes to stand at the wall partway through the warning, or on its last tick but one (so that
      // the lock comes mid-glide): the would-be spot jumps on that tick.
      const jumpAt = late ? last - 1 : Math.floor(last / 3);
      let jumped = 0;
      let glidingAtLock = 0;
      let lockedFor = 0;
      for (let i = 1; i <= last * 2; i++) {
        if (i === jumpAt) {
          const p = f.state.rider.pos;
          f.state.field.solids = [medium(f, { x: p.x + r, y: p.y })];
        }
        const knightBefore = { ...f.state.rider.pos };
        const shownBefore = { ...own(f).ringShown };
        const offBefore = { ...own(f).ringShownOff };
        const ringBefore = { x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y };
        const lockedBefore = f.state.boss!.ring!.locked;
        ride(f, Math.PI / 2);
        const knight = f.state.rider.pos;
        const ring = f.state.boss!.ring!;
        const shown = own(f).ringShown;
        const off = own(f).ringShownOff;
        if (!lockedBefore) {
          // What a camera that ran before this module made of the tick: the knight's place plus the offset it read.
          expect(shown).toEqual({ x: knight.x + offBefore.x, y: knight.y + offBefore.y });
          // No step: against the knight it moved by the glide's length at most.
          expect(away(less(shown, knight), less(shownBefore, knightBefore))).toBeLessThanOrEqual(step + NEAR);
          const to = less(ring, knight);
          if (away(to, less(ringBefore, knightBefore)) > step) jumped += 1;
          if (!ring.locked) {
            expect(away(off, offBefore)).toBeLessThanOrEqual(step + NEAR);
            expect(away(off, to)).toBeLessThanOrEqual(Math.max(0, away(offBefore, to) - step) + NEAR);
          } else {
            // The lock's tick: the offset is counted from the locked centre from here on, and the spot of the
            // next tick is a glide's length from this tick's at most.
            const next = { x: ring.x + off.x, y: ring.y + off.y };
            expect(away(next, shown)).toBeLessThanOrEqual(step + NEAR);
            expect(away(next, ring)).toBeLessThanOrEqual(Math.max(0, away(shown, ring) - step) + NEAR);
            glidingAtLock = away(next, ring);
          }
        } else {
          lockedFor += 1;
          expect({ x: ring.x, y: ring.y }).toEqual(ringBefore);
          expect(shown).toEqual({ x: ring.x + offBefore.x, y: ring.y + offBefore.y });
          expect(away(shown, shownBefore)).toBeLessThanOrEqual(step + NEAR);
          expect(away(off, { x: 0, y: 0 })).toBeLessThanOrEqual(Math.max(0, away(offBefore, { x: 0, y: 0 }) - step) + NEAR);
          // One whole slide behind at the most, it rests on the locked centre no later than a knight who stood
          // the keep-inside deep rides to the wall.
          if (lockedFor > Math.ceil(keep / (f.data.number('knight_ride_speed_L_s') / f.data.stepHz))) {
            expect(off).toEqual({ x: 0, y: 0 });
            expect(shown).toEqual({ x: ring.x, y: ring.y });
          }
        }
      }
      expect(jumped).toBeGreaterThan(0);
      if (late) expect(glidingAtLock).toBeGreaterThan(NEAR);
    }
  });

  slides('near a prop the shown spot of the contract and that of the fight\'s own bag are the same numbers on every tick of the warning (the lead\'s order of Dec 3, 2026, 4:38 AM MT)', () => {
    for (const late of [false, true]) {
      const f = bossFixture();
      const { r } = widths(f);
      const last = f.ctx.ticks(f.data.number('boss_warning_s'));
      // A prop at the wall from the warning's first tick, and a second that comes to stand partway through
      // it or on its last tick but one: the spot is off the knight from the start and glides twice.
      const p = f.state.rider.pos;
      f.state.field.solids = [medium(f, { x: p.x + r, y: p.y })];
      warn(f, 0);
      const same = (): void => {
        const fight = f.state.boss!;
        expect(fight.ringShown).toEqual(own(f).ringShown);
        expect(fight.ringShownOff).toEqual(own(f).ringShownOff);
        // Each its own plain pair: a reader that keeps one is not moved by the other's next tick.
        expect(fight.ringShown).not.toBe(own(f).ringShown);
        expect(fight.ringShownOff).not.toBe(own(f).ringShownOff);
      };
      // The tick the fight is made, before any step.
      same();
      const jumpAt = late ? last - 1 : Math.floor(last / 3);
      let warned = 0;
      let off = 0;
      let moved = 0;
      let before = { ...f.state.boss!.ringShownOff! };
      while (f.state.boss!.stage === 'warning') {
        warned += 1;
        if (warned === jumpAt) {
          const k = f.state.rider.pos;
          f.state.field.solids = [...f.state.field.solids, medium(f, { x: k.x, y: k.y + r }, 2)];
        }
        ride(f, Math.PI / 2);
        same();
        const now = f.state.boss!.ringShownOff!;
        if (away(now, { x: 0, y: 0 }) > NEAR) off += 1;
        if (away(now, before) > NEAR) moved += 1;
        before = { ...now };
      }
      // The warning ran its whole length, the prop did move the spot off the knight, and the spot glided.
      expect(warned).toBe(last);
      expect(off).toBeGreaterThan(0);
      expect(moved).toBeGreaterThan(0);
      // And on through the glide that the lock leaves, until the spot rests on the locked centre.
      for (let i = 0; i < last; i++) {
        ride(f, Math.PI / 2);
        same();
      }
      expect(f.state.boss!.ringShownOff).toEqual({ x: 0, y: 0 });
    }
  });

  it('the shown spot is plain data and stands from the tick the ring first stands', () => {
    const f = bossFixture();
    warn(f, 1);
    expect(JSON.parse(JSON.stringify(f.state.boss!.own))).toEqual(f.state.boss!.own);
    expect(typeof own(f).ringShown.x).toBe('number');
    expect(typeof own(f).ringShown.y).toBe('number');
  });

  stays('with the switch off the ring of the warning and the shown spot are the knight\'s place, a prop at the wall or not', () => {
    const f = bossFixture();
    const { r } = widths(f);
    const p = f.state.rider.pos;
    f.state.field.solids = [medium(f, { x: p.x + r, y: p.y })];
    warn(f, 0);
    const last = f.ctx.ticks(f.data.number('boss_warning_s'));
    for (let i = 1; i <= last; i++) {
      ride(f, Math.PI / 2);
      expect({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y }).toEqual(f.state.rider.pos);
      expect(own(f).ringShown).toEqual(f.state.rider.pos);
    }
  });
});
