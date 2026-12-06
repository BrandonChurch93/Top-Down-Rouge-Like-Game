// Fae Glamour, a carrier that is held (a Freeze or a stun, as the weapons write one: Enemy.stunUntil) before
// its copy stands whole.
// game-plan/BALANCE-build.md l.94 (LR80): "When a regular or an elite freezes, its body and all its clocks
// stop. Its danger marks stay as they are and stop filling. At the thaw the body, clocks and marks resume
// from the same point." The lead's order of Dec 5, 2026, 4:49 AM MT, as the enemies' builder mailed it to me
// at 6:29 AM: "every clock of a body stands while THAT body is held".
// game-plan/ENEMIES-behaviours.md l.594: a carrier "can show a copy after arrival grace and before its first
// authored attack"; l.595: "A thin teal-white outline threads in over `GlamourAppear` 0.25 s, then matches the
// carrier's approach gait"; l.597 names the step alone under a Freeze ("Freeze pauses a regular or elite's
// step at its current pose and progress") and says nothing of the outline.
// PICK (no line of the plan names the outline under a Freeze; LR80 and the lead's order): the showing is an
// act of the body and the threading in is a clock of the body, so a held regular or elite is shown no copy,
// and the outline of one that is held does not thread in while it is held. To undo: the two lines of
// glamour.ts's `tick` that ask `held`. A giant is the boss's to hold (LR80 names "a regular or an elite"),
// and is not asked here.
// Played in the real enemies' module. Every number of the game is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { GLAMOUR_CARRIERS, copyOf, formed, glamourMeasures } from '../../../src/sim/enemies/glamour';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 60,000 for one that reads a pack"). PICK (no line of the plan): the least the rule
 * names for a bed that reads the data. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 'LA7';
const CAP = 'LandRule.FaeGlamourCap';
const BOLT = 'Single Bolt, Skirmisher';
const SNAP = 'Shell Snap, Splitter';
const [, WISP, CHANGELING] = GLAMOUR_CARRIERS as [string, string, string];
const landNumber = (code: string): number => Number(code.replace(/\D/g, ''));
const idOf = (bed: Bed, name: string) => bodyId(bed.data, LAND, name);
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const appearTicks = (bed: Bed): number => bed.ctx.ticks(glamourMeasures().appear);

/**
 * A bed on the rule's land at the first level where the rule's own cap holds (l.523: levels 4 to 10).
 * THE VIEW IS LAID AT THE WINDOW ITSELF, BY NAME (the rider and field builder's lines, in this file lent to
 * him by the lead's order of Dec 5, 2026, 10:01 PM MT; the lead's rule of 7:56 PM MT: a test that is not about
 * the field's start value "lays its bed at a view of 1 BY NAME"): this file is about a hold, and `put` below
 * lays its body by the view's width, a card's reach and a sixth of the width from the rider. At a closer start
 * of the data (field_zoom_start under 1.00) that place is past the view's edge, the body never comes on
 * screen and its grace never begins. The bed's rider is a stub, so no step writes the view after this.
 */
function bedAt(): Bed {
  const bed = makeBed();
  const view = bed.state.view;
  view.zoom = ZOOM_NONE;
  view.w = view.base.w * ZOOM_NONE;
  view.h = view.base.h * ZOOM_NONE;
  bed.state.meta.level = { ...bed.state.meta.level, land: landNumber(LAND), level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/** How far a carrier's own card reaches from its feet (as glamour.test.ts reads it: the card of the hand that plays the body). */
function reach(bed: Bed, e: Enemy): number {
  const name = bodyDef(bed.data, e.body, e.form).name;
  if (name === WISP) return num(BOLT, 'range_L');
  if (name === CHANGELING) return num(SNAP, 'range_L');
  return bodyDef(bed.data, e.body, e.form).cards[0]!.rangeL;
}

/** A body of the land far enough from the rider that its card is out of range, at a zero speed: it stands and is not held. */
function put(bed: Bed, name: string, form: 'regular' | 'elite'): Enemy {
  const rider = bed.state.rider.pos;
  const probe = bed.put(idOf(bed, name), form, { x: rider.x, y: rider.y });
  const far = reach(bed, probe) + bed.state.view.w / 6;
  enemies.remove(bed.state, bed.ctx, probe.id, 'silent');
  const e = bed.put(idOf(bed, name), form, { x: rider.x + far, y: rider.y });
  e.slowMult = 0;
  return e;
}

/** One tick of the bed with the body at its zero speed. */
function step(bed: Bed, e: Enemy): void {
  e.slowMult = 0;
  bed.step(1);
}

/** Step until the body has a copy, whole or not; the tick it was first seen on. Throws past the grace and one tick. */
function begun(bed: Bed, e: Enemy): number {
  for (let i = 0; i <= graceTicks(bed) + 1; i++) {
    if (copyOf(bed.state, e)) return bed.state.clock.tick;
    step(bed, e);
  }
  throw new Error('no copy begun');
}

/** The ticks from the copy's first sight to the first tick it stands whole, the body held for `hold` ticks from the tick after that sight. */
function threading(name: string, form: 'regular' | 'elite', hold: number): number {
  const bed = bedAt();
  const e = put(bed, name, form);
  const from = begun(bed, e);
  e.stunUntil = bed.state.clock.tick + 1 + hold;
  for (let i = 0; i <= appearTicks(bed) + hold + 1; i++) {
    const h: Hazard | undefined = copyOf(bed.state, e);
    if (!h) throw new Error('the copy went');
    if (formed(bed.state, h)) return bed.state.clock.tick - from;
    step(bed, e);
  }
  throw new Error('the copy never stood whole');
}

describe('Fae Glamour, a held carrier and its outline (BALANCE-build.md l.94, LR80)', () => {
  const kinds: readonly (readonly [string, 'regular' | 'elite'])[] = GLAMOUR_CARRIERS.flatMap((name) => [[name, 'regular'], [name, 'elite']] as const);

  it.each(kinds)('control: the outline of a %s (%s) that is never held threads in over the plan\'s time (l.595)', (name, form) => {
    const bed = bedAt();
    expect(threading(name, form, 0)).toBe(appearTicks(bed));
  });

  it.each(kinds)('the outline of a %s (%s) held while it threads in stands whole that many ticks later (LR80)', (name, form) => {
    const bed = bedAt();
    const hold = appearTicks(bed);
    expect(hold).toBeGreaterThan(0);
    expect(threading(name, form, hold)).toBe(appearTicks(bed) + hold);
  });

  it.each(kinds)('a %s (%s) held from the end of its grace is shown no copy while it is held, and one once it is free (LR80; l.594)', (name, form) => {
    const bed = bedAt();
    const e = put(bed, name, form);
    // Through the grace at its zero speed (a hold inside the grace would keep the grace from ending: the
    // enemies' index.ts, `graceOver`), then held from the first tick after it.
    // THE LOOP IS BOUNDED (the lead's order of Dec 5, 2026, 10:05 PM MT): a body laid in the view is on
    // screen at the end of its first tick, so the grace and one tick are steps enough, as `begun` counts
    // them. A body laid past the view's edge stands there at its zero speed for ever: this loop then waited
    // without end and no limit of the clock could stop it, for it never gave the hand back (MEASURED Dec 5,
    // 2026, with the data's field_zoom_start at a closer row and no view laid by name: the file did not
    // end and was stopped by hand). Now it throws.
    for (let i = 0; e.onScreenTick < 0 || bed.state.clock.tick + 1 < e.onScreenTick + graceTicks(bed); i++) {
      if (i > graceTicks(bed) + 1) throw new Error(`the body's grace did not end in the grace and one tick: on screen at tick ${e.onScreenTick}, now tick ${bed.state.clock.tick}`);
      step(bed, e);
    }
    expect(copyOf(bed.state, e)).toBeUndefined();
    const hold = graceTicks(bed) + appearTicks(bed) + 1;
    e.stunUntil = bed.state.clock.tick + 1 + hold;
    for (let i = 0; i < hold; i++) {
      step(bed, e);
      expect(copyOf(bed.state, e), `tick ${i + 1} of the hold`).toBeUndefined();
    }
    expect(bed.state.clock.tick).toBeLessThan(e.stunUntil);
    step(bed, e);
    expect(bed.state.clock.tick).toBe(e.stunUntil);
    const h = copyOf(bed.state, e);
    expect(h, 'the first tick free').toBeDefined();
    expect(formed(bed.state, h!)).toBe(false);
  });
});
