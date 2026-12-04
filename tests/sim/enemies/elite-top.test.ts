// An elite that fell behind never re-enters at the window's top edge while another edge is clear (the
// manager's BUILD-41B, 6 (a); the lead's order of Dec 4, 2026, 1:26 AM MT): "for an ELITE's entry the
// window's top edge counts as blocked at all three: its first arrival, its return after a boss's fight and
// its re-entry after it fell behind; it passes to the next clear edge clockwise, with no draw more from the
// stream; where no other edge is clear the top is taken as today (no elite is held back for this rule)".
// The manager's reason: the elite's arrival is a shown thing (the gold arrow, the arrival clip, the grace)
// and under the plates none of it is seen. ENEMIES-elites.md l.18: "it re-enters at the nearest clear camera
// edge alive, with preserved health, preserved attack cooldown remainder, a fresh gold edge arrow and fresh
// arrival_grace_s". (The first arrival and the return are the director's: tests/sim/director/elite-top.test.ts.)
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { pastEdge } from '../../../src/sim/enemies/index';
import { RIDE_LIMIT_MS, bodiesOf, makeBed } from './driver';
import type { Bed } from './driver';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const probe = makeBed();
const bodies = bodiesOf(probe);
const forms = [bodies.find((b) => b.form === 'elite')!, bodies.find((b) => b.form === 'namedElite')!];
const margin = settingNumber('despawn_far_margin_L');
const ring = settingNumber('spawn_ring_margin_L');
const delayS = settingNumber('despawn_far_delay_s');

type Side = 'top' | 'right' | 'bottom' | 'left';
/** A place past one side of the view, the whole body twice the far margin past it; `along` from the view's middle. */
function far(bed: Bed, side: Side, radius: number, along = 0): Vec {
  const v = bed.state.view;
  const past = radius + margin + margin;
  if (side === 'top') return { x: v.x + along, y: v.y - v.h / 2 - past };
  if (side === 'bottom') return { x: v.x + along, y: v.y + v.h / 2 + past };
  return { x: v.x + (side === 'right' ? 1 : -1) * (v.w / 2 + past), y: v.y + along };
}
/** An elite put far past a side, held where it stands (a root is a slow of nought), and the bed run to its re-entry. */
function behind(bed: Bed, body: Enemy['body'], form: Enemy['form'], side: Side, along = 0): Enemy {
  const radius = bed.put(body, form, far(bed, 'right', 0)).radius;
  const e = bed.put(body, form, far(bed, side, radius, along));
  e.slowMult = 0;
  e.hp = e.maxHp / 2;
  return e;
}
const run = (bed: Bed): void => bed.step(bed.ctx.ticks(delayS) + 1);
const topOf = (bed: Bed): number => bed.state.view.y - bed.state.view.h / 2;
/** The field's word that a place is blocked (contract 2, freePlace: a place moved is not free), said by the test. */
function block(bed: Bed, blocked: (place: Vec) => boolean): void {
  bed.ctx.modules.field.freePlace = (_s, _c, place) => (blocked(place) ? { x: place.x, y: place.y + 1 } : place);
}
const rightOf = (bed: Bed, p: Vec): boolean => p.x > bed.state.view.x + bed.state.view.w / 2;
const leftOf = (bed: Bed, p: Vec): boolean => p.x < bed.state.view.x - bed.state.view.w / 2;
const below = (bed: Bed, p: Vec): boolean => p.y > bed.state.view.y + bed.state.view.h / 2;

describe.each(forms)('an elite ($form) that fell behind: the top edge counts as blocked', ({ body, form }) => {
  it('behind above the view: it re-enters at the right edge, beside the view at its top line, never above the view\'s top; its health kept, its grace fresh', () => {
    const bed = makeBed();
    const v = bed.state.view;
    const e = behind(bed, body, form, 'top', v.w / 8);
    e.onScreenTick = 0;
    run(bed);
    expect(e.gone).toBe(false);
    expect(e.hp).toBe(e.maxHp / 2);
    expect(e.pos.y).toBeGreaterThanOrEqual(topOf(bed));
    expect(e.pos).toEqual({ x: v.x + v.w / 2 + ring + e.radius, y: topOf(bed) });
    expect(pastEdge(bed.state, e.pos, e.radius)).toBeCloseTo(ring);
    expect(e.prev).toEqual(e.pos);
    expect(e.onScreenTick).toBeLessThan(0);
    expect(e.contact).toBe(false);
  });

  it('behind above a corner of the view: the same, whichever corner', () => {
    for (const side of [-1, 1]) {
      const bed = makeBed();
      const v = bed.state.view;
      const e = behind(bed, body, form, 'top', side * (v.w / 2 + margin + margin));
      run(bed);
      expect(e.pos, `corner ${side}`).toEqual({ x: v.x + v.w / 2 + ring + e.radius, y: topOf(bed) });
    }
  });

  it.each((['right', 'bottom', 'left'] as const).map((side) => ({ side })))('behind past the $side edge: the nearest place of the ring, as before this rule', ({ side }) => {
    const bed = makeBed();
    const v = bed.state.view;
    const e = behind(bed, body, form, side, v.h / 8);
    const stood = { x: e.pos.x, y: e.pos.y };
    run(bed);
    expect(pastEdge(bed.state, e.pos, e.radius)).toBeCloseTo(ring);
    if (side === 'bottom') expect(e.pos).toEqual({ x: stood.x, y: v.y + v.h / 2 + ring + e.radius });
    else expect(e.pos).toEqual({ x: v.x + (side === 'right' ? 1 : -1) * (v.w / 2 + ring + e.radius), y: stood.y });
  });

  it('the right edge blocked: the bottom, below where it stood; the bottom too: the left; edge by edge as the clock\'s hand goes', () => {
    const a = makeBed();
    const asked: Vec[] = [];
    const e = behind(a, body, form, 'top', a.state.view.w / 8);
    const stood = { x: e.pos.x, y: e.pos.y };
    // The field's word is asked from here on: the bed's own laying of a body asks it too.
    block(a, (p) => { asked.push(p); return rightOf(a, p); });
    run(a);
    expect(e.pos).toEqual({ x: stood.x, y: a.state.view.y + a.state.view.h / 2 + ring + e.radius });
    // It asked the right edge, then the bottom, and no farther.
    expect(asked.map((p) => (rightOf(a, p) ? 'right' : below(a, p) ? 'bottom' : 'left'))).toEqual(['right', 'bottom']);
    const b = makeBed();
    const f = behind(b, body, form, 'top', b.state.view.w / 8);
    block(b, (p) => rightOf(b, p) || below(b, p));
    run(b);
    expect(f.pos).toEqual({ x: b.state.view.x - b.state.view.w / 2 - ring - f.radius, y: topOf(b) });
  });

  it('a place past the level\'s walls is blocked as a solid is: the right edge past a wall, and it takes the bottom', () => {
    const bed = makeBed();
    const v = bed.state.view;
    const e = behind(bed, body, form, 'top', 0);
    const stood = { x: e.pos.x, y: e.pos.y };
    // Walls that hold the body where it stands and the ring's bottom, and not the ring's right side.
    bed.state.field.bounds = { x0: v.x - v.w, y0: stood.y - v.h, x1: v.x + v.w / 2, y1: v.y + v.h };
    run(bed);
    expect(e.pos).toEqual({ x: stood.x, y: v.y + v.h / 2 + ring + e.radius });
  });

  it('no other edge clear: the top is taken as before this rule, and the elite is not held back', () => {
    const bed = makeBed();
    const v = bed.state.view;
    const e = behind(bed, body, form, 'top', v.w / 8);
    block(bed, (p) => rightOf(bed, p) || leftOf(bed, p) || below(bed, p));
    const stood = { x: e.pos.x, y: e.pos.y };
    run(bed);
    expect(e.gone).toBe(false);
    expect(e.pos).toEqual({ x: stood.x, y: topOf(bed) - ring - e.radius });
    expect(e.onScreenTick).toBeLessThan(0);
  });
});
