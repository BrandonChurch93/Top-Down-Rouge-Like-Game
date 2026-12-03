// The hurt's outline, the painter against the scene itself (kit/addenda/012-sizes-and-lengths.md, rule 7; R63 of
// kit/REQUESTS.md): the rider's item is the one the scene's model lists after a hit of the rules' own event,
// not one made up here, and the painter lays it.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { FLAG } from '../../../src/world/index';
import { lineNumber } from '../../../src/world/bodies/plan';
import { poseAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from '../../scenes/level/run';

const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });

function begin(): { model: SceneModel; state: State } {
  return { model: new SceneModel(), state: demoScene(aspectOf(PHASE_1_WINDOWS[0])).state };
}
/** The rules' safety after a hit that is not the lord's, in ticks, as the rules count it. */
const safety = ticksOf(settingNumber('safety_after_hit_s'));
/**
 * One more tick of the rules with its events, and the rider's item as the scene lists it. A hit is the rules'
 * own event and the rules' own mark on the rider (src/sim/rider/index.ts, `rider.safetyUntil = tick + ...`),
 * which the scene reads for the safety's end.
 */
function step(model: SceneModel, state: State, hit = false): WorldItem {
  state.clock.tick++;
  if (hit) state.rider.safetyUntil = state.clock.tick + safety;
  const events: SimEvent[] = hit ? [{ type: 'riderHit', class: 'Hit', raw: 1, taken: 1, attack: 'contact', from: -1, tick: state.clock.tick }] : [];
  model.tick(state, events);
  return copy(model.list(state, 0)).find((it) => it.kind === 'rider')! as unknown as WorldItem;
}
/** How many pictures of the outline the painter lays for the item at a time (its layers' white shapes, the flash's own five left out). */
function outline(item: WorldItem, now: number): number {
  let n = 0;
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (f) => { if (f.split('/')[1]!.startsWith('flash-')) n++; } };
  riderPainter(every)({ ...item, flags: 0 }, sink);
  return n;
}

describe('the hurt\'s outline: the rider\'s painter on the scene\'s own item', () => {
  it('stands from the tick of the rules\' hit, never thinner than edge_dark_L, on every tick of the safety, and is gone on the tick the safety ends', () => {
    const { model, state } = begin();
    for (let i = 0; i < 5; i++) expect(outline(step(model, state), state.clock.tick)).toBe(0);
    let item = step(model, state, true);
    const at = state.clock.tick;
    expect(item.hitAt).toBe(at);
    const end = item.endAt ?? at + safety;
    expect(end).toBeGreaterThan(at);
    for (let now = at; now < end; now++) {
      expect(outline(item, now)).toBeGreaterThan(0);
      expect(poseAt(item, now).hurt).toBeGreaterThanOrEqual(lineNumber('edge_dark_L'));
      item = step(model, state);
    }
    expect(state.clock.tick).toBe(end);
    expect(outline(item, end)).toBe(0);
    expect(poseAt(item, end).hurt).toBe(0);
  });

  it('holds at most two steady widths, the wider first and the least last, and is not thrown while the scene says Reduce Motion is on (the bit reduceMotion, R63): skipped until the scene sets it and FLAG names it', (ctx) => {
    const bit = (FLAG as { reduceMotion?: number }).reduceMotion;
    const { model, state } = begin();
    model.setReduceMotion(true);
    step(model, state);
    let item = step(model, state, true);
    if (bit === undefined || (item.flags & bit) === 0) ctx.skip();
    const at = state.clock.tick, end = item.endAt ?? at + safety;
    const widths: number[] = [];
    for (let now = at; now < end; now++) {
      const pose = poseAt(item, now);
      if (widths[widths.length - 1] !== pose.hurt) widths.push(pose.hurt);
      expect(Math.hypot(pose.dx, pose.dy)).toBe(proseNumber('reduce_motion_rider_hit_jolt_L'));
      item = step(model, state);
    }
    // no pulse: one cut at most, from the tint's width to the least
    expect(widths.length).toBeGreaterThanOrEqual(1);
    expect(widths.length).toBeLessThanOrEqual(2);
    expect(widths[0]!).toBeGreaterThanOrEqual(widths[widths.length - 1]!);
    expect(widths[widths.length - 1]).toBe(riderPlan().hurt.leastL);
    expect(widths[widths.length - 1]!).toBeGreaterThanOrEqual(lineNumber('edge_dark_L'));
    expect(poseAt(item, end).hurt).toBe(0);
  });

  it('ends on the tick the scene names as the safety\'s end (endAt, R63 of kit/REQUESTS.md): skipped until the scene\'s rider carries it', (ctx) => {
    const { model, state } = begin();
    step(model, state);
    const item = step(model, state, true);
    if (item.endAt === undefined) ctx.skip();
    const end = item.endAt!;
    expect(end).toBeGreaterThan(state.clock.tick);
    expect(poseAt(item, end - 1).hurt).toBeGreaterThanOrEqual(lineNumber('edge_dark_L'));
    expect(poseAt(item, end).hurt).toBe(0);
    // the painter goes by the scene's tick and not by its own count from the hit
    const later = { ...item, endAt: end + 7 } as WorldItem;
    expect(poseAt(later, end + 6).hurt).toBeGreaterThanOrEqual(lineNumber('edge_dark_L'));
    expect(poseAt(later, end + 7).hurt).toBe(0);
  });
});
