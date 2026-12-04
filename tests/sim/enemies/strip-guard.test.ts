// The crowd's guard under the top HUD strip (the manager's BUILD-44, 3, by the lead's mail of Dec 4, 2026,
// 3:35 AM MT: "the crowd's guard first"). game-plan/ENEMIES-behaviours.md l.37: "Attack attempts blocked by
// walls, obscured by UI, or denied room do not enter wind-up." And l.38 of the body that is refused:
// "Waiting bodies continue to reposition".
// The strip is the window's own (work/CAMERA.md: `state.view.base.hudTop`, its height at 1.00x, times the zoom
// on the ground, under the view's top line; up is the lesser y). Every number of the game is the data's by
// its name; the places are the test's own geometry, made of the card's range and the body's radius.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { setViewBase } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { bodiesOf, cardOf, first, hazardsOf, isLane, makeBed, nearOf } from './driver';
import type { Bed } from './driver';

const HOOK = cardOf('Hook');

/** The Hook's regular body straight above the rider (the lesser y), in range of its card, held where it stands (a root is a slow of nought). */
function above(bed: Bed): Enemy {
  const b = bodiesOf(bed).find((x) => x.form === 'regular' && !isLane(HOOK))!;
  const rider = bed.state.rider.pos;
  const e = bed.put(b.body, 'regular', { x: rider.x, y: rider.y - nearOf(HOOK) });
  e.slowMult = 0;
  return e;
}

/** The strip laid so that its lower line stands `over` L below the top of the body's box (less than nought: clear above it). */
function strip(bed: Bed, e: Enemy, over: number): number {
  const v = bed.state.view;
  const line = e.pos.y - e.radius + over;
  const hudTop = (line - (v.y - v.h / 2)) / v.zoom;
  expect(hudTop, 'the strip has a height').toBeGreaterThan(0);
  expect(hudTop, 'the strip ends above the rider').toBeLessThan(v.base.h / 2);
  setViewBase(bed.state, v.base.w, v.base.h, hudTop);
  return hudTop;
}

/** The grace and the card's tell: long enough for a body in range to begin and to show its tell. */
const watchOf = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(first(HOOK, 'Tell', 's'));

/** The first tick, counted from now, on which the body is in a tell; -1 for none inside the watch. */
function begins(bed: Bed, e: Enemy, watch: number): number {
  for (let i = 0; i < watch; i++) {
    bed.step();
    if (e.act?.state === 'tell') return i;
  }
  return -1;
}

describe('the crowd\'s guard: an attack under the top HUD strip does not enter wind-up (l.37)', () => {
  it('a body in range of its card, its grace over, with a part of its box under the strip: no tell and no mark for as long as it stands there; the strip gone, it begins on the next tick', () => {
    const bed = makeBed();
    const e = above(bed);
    // The strip's lower line through the body's middle: half of its box is under the strip.
    strip(bed, e, e.radius);
    const watch = watchOf(bed);
    expect(begins(bed, e, watch + watch)).toBe(-1);
    expect(hazardsOf(bed, e)).toEqual([]);
    expect(e.gone).toBe(false);
    expect(e.onScreenTick, 'it is on the screen: the grace has run').toBeGreaterThanOrEqual(0);
    // The window with no strip: nothing lies over the body.
    const v = bed.state.view;
    setViewBase(bed.state, v.base.w, v.base.h, 0);
    expect(begins(bed, e, watch)).toBe(0);
  });

  it('the controls: with no strip, and with a strip whose line stands a body\'s radius above its box, the same body begins on the tick its grace ends', () => {
    const plain = makeBed();
    const a = above(plain);
    expect(plain.state.view.base.hudTop).toBe(0);
    const at = begins(plain, a, watchOf(plain));
    expect(at).toBeGreaterThanOrEqual(0);

    const clear = makeBed();
    const b = above(clear);
    strip(clear, b, -b.radius);
    expect(begins(clear, b, watchOf(clear))).toBe(at);
  });
});
