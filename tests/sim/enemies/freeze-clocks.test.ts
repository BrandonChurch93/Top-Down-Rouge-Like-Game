// The clocks of a body stand while THAT body is frozen (BALANCE-build.md l.94, LR80: "When a regular or an
// elite freezes, its body and all its clocks stop ... At the thaw the body, clocks and marks resume from the
// same point"; LEAD-RULINGS.md l.106; the lead's ruling of Dec 5, 2026, 4:49 AM MT: "every clock of a body
// stands while THAT body is held"). One clause a case: the Plunderer's escape clock, a Split child's rise
// and grace, the far removal's delay. Every number is the data's or a card's own measure by its name.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { plunderer } from '../../../src/sim/enemies/plunderer';
import { num } from '../../../src/sim/enemies/reads';
import { splitter } from '../../../src/sim/enemies/splitter';
import { RIDE_LIMIT_MS, bodiesOf, makeBed } from './driver';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const KICK = 'Back Kick, Plunderer';
const SPLIT = 'Split, Splitter on death';
const SNAP = 'Shell Snap, Splitter';

describe('the clocks of a frozen body stand with it (BALANCE-build.md l.94, LR80)', () => {
  it('a Plunderer frozen while its escape clock runs escapes the freeze\'s length later (ENEMIES-behaviours.md l.488)', { timeout: RIDE_LIMIT_MS }, () => {
    const far = num(KICK, 'range_L') + num(KICK, 'reach_L');
    /** The tick a Looter escapes; `freezeAt` (a tick of its flight) is where a freeze of status_freeze_s lands, -1 for none. */
    const ride = (freezeAt: number): { escaped: number; held: number } => {
      const bed: HandBed = makeHandBed([plunderer]);
      const { state, ctx, data } = bed;
      bed.rider({ x: 0 - far, y: 0 });
      const e = bed.put('LA1', 'Camp Looter', 'regular', { x: 0, y: 0 });
      const held = ctx.ticks(data.number('status_freeze_s'));
      const clock = ctx.ticks(data.number('gold_runner_escape_s'));
      let escaped = -1;
      // The rider follows a little below its line, as in the hand's own test of the escape.
      for (let i = 0; i < clock + clock && escaped < 0; i++) {
        if (state.clock.tick === freezeAt) e.stunUntil = state.clock.tick + held + 1;
        bed.step(1, () => bed.rider({ x: e.pos.x - far, y: e.radius }));
        if (bed.escaped.length > 0) escaped = state.clock.tick;
      }
      return { escaped, held };
    };
    const twin = ride(-1);
    expect(twin.escaped).toBeGreaterThan(0);
    // Frozen half way through its clock.
    const frozen = ride(Math.floor(twin.escaped / 2));
    expect(frozen.held).toBeGreaterThan(0);
    expect(frozen.escaped).toBe(twin.escaped + frozen.held);
  });

  it('a Split child frozen in its rise stands its rise and keeps its grace the freeze\'s length longer (ENEMIES-behaviours.md l.343)', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeHandBed([splitter]);
    const { state, ctx, data } = bed;
    bed.rider({ x: num(SNAP, 'range_L') + num(SPLIT, 'childOffset_L') + num(SPLIT, 'childOffset_L'), y: 0 });
    const e = bed.put('LA4', 'Sand Wraith', 'regular', { x: 0, y: 0 });
    bed.kill(e);
    bed.step(ctx.ticks(num(SPLIT, 'tell_s')));
    const child: Enemy = bed.children.filter((c) => !c.gone)[0]!;
    const bornAt = state.clock.tick;
    const rise = ctx.ticks(num(SPLIT, 'rise_s'));
    const grace = ctx.ticks(num(SPLIT, 'childGrace_s'));
    const held = ctx.ticks(data.number('status_freeze_s'));
    // The freeze lands half way through the rise.
    const from = bornAt + Math.floor(rise / 2);
    expect(from).toBeGreaterThan(bornAt);
    bed.rider({ x: child.pos.x, y: child.pos.y });
    for (let t = bornAt; t < bornAt + grace + rise + held; t++) {
      state.clock.tick = t;
      if (t >= from && t < from + held) {
        splitter.hold(state, ctx, child);
        continue;
      }
      child.contact = true;
      const said = splitter.think(state, ctx, child, bed.host);
      expect(said, `tick ${t - bornAt}`).toBe(t < bornAt + rise + held ? 'busy' : 'free');
      expect(child.contact, `tick ${t - bornAt}`).toBe(t >= bornAt + grace + held);
    }
  });

  it('a body left far behind and frozen there is taken by the far removal the freeze\'s length later (BALANCE-feel.md l.400)', { timeout: RIDE_LIMIT_MS }, () => {
    /** The tick a regular put far past the edge is removed; `freeze` true freezes it half way through the delay. */
    const ride = (freeze: boolean): { gone: number; held: number } => {
      const bed = makeBed();
      const { state, ctx } = bed;
      const b = bodiesOf(bed).find((x) => x.form === 'regular')!;
      const rider = state.rider.pos;
      const delay = ctx.ticks(settingNumber('despawn_far_delay_s'));
      const held = ctx.ticks(settingNumber('status_freeze_s'));
      // The view's whole width past the far margin: it walks at the rider and is not inside the margin within the delay.
      const e = bed.put(b.body, 'regular', { x: rider.x + state.view.w / 2 + settingNumber('despawn_far_margin_L') + state.view.w, y: rider.y });
      const from = state.clock.tick + Math.floor(delay / 2);
      let gone = -1;
      for (let i = 0; i < delay + delay + held && gone < 0; i++) {
        if (freeze && state.clock.tick === from) e.stunUntil = state.clock.tick + held + 1;
        bed.step();
        if (e.gone || !state.enemies.includes(e)) gone = state.clock.tick;
      }
      return { gone, held };
    };
    const twin = ride(false);
    expect(twin.gone).toBeGreaterThan(0);
    const frozen = ride(true);
    expect(frozen.held).toBeGreaterThan(0);
    expect(frozen.gone).toBe(twin.gone + frozen.held);
  });
});
