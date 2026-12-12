// The hurt's outline, the painter against the scene itself (kit/addenda/012-sizes-and-lengths.md, rule 7; R63 of
// kit/REQUESTS.md): the rider's item is the one the scene's model lists after a hit of the rules' own event,
// not one made up here, and the painter lays it.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { FLAG } from '../../../src/world/index';
import { lineNumber } from '../../../src/world/bodies/plan';
import { SAFETY_RING, poseAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from '../../scenes/level/run';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests ride the scene's own model on a made state.
const LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: LIMIT_MS });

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
  return copy(model.list(state, 0)).find((it) => it.kind === 'rider' && it.form !== SAFETY_RING)! as unknown as WorldItem;
}
/** How many pictures of the outline the painter lays for the item at a time (its layers' white shapes, the flash's own five left out). */
function outline(item: WorldItem, now: number): number {
  let n = 0;
  // A whole key's white shape is made at the draw (`shapeOf`; no pack holds its `flash-` frame since the lead's
  // ruling of Dec 4, 2026, 11:03 PM MT): a shape counts as the stored frame it was.
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (f) => { if (f.split('/')[1]!.startsWith('flash-')) n++; }, shapeOf: () => { n++; } };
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

  it('holds one steady width for the whole safety and is thrown by reduce_motion_rider_hit_jolt_L only while the scene says Reduce Motion is on (the bit reduceMotion, R63), which the scene sets and FLAG names', () => {
    const bit = FLAG.reduceMotion;
    const { model, state } = begin();
    model.setReduceMotion(true);
    step(model, state);
    let item = step(model, state, true);
    // the guard that skipped this test where the scene set no bit is gone (Dec 11, 2026, the keeper's LOT PG):
    // a scene that sets none is red here, and not unrun
    expect((item.flags & bit) !== 0, 'the scene sets the bit reduceMotion on its rider').toBe(true);
    const at = state.clock.tick, end = item.endAt ?? at + safety;
    const widths = new Set<number>();
    for (let now = at; now < end; now++) {
      const pose = poseAt(item, now);
      widths.add(pose.hurt);
      expect(Math.hypot(pose.dx, pose.dy)).toBeLessThanOrEqual(proseNumber('reduce_motion_rider_hit_jolt_L'));
      item = step(model, state);
    }
    // no pulse and no step: one width from the hit to the safety's end
    const plan = riderPlan().hurt;
    expect([...widths]).toEqual([(plan.leastL + plan.peakL) / 2]);
    expect([...widths][0]!).toBeGreaterThanOrEqual(lineNumber('edge_dark_L'));
    expect(poseAt(item, end).hurt).toBe(0);
  });

  it('ends on the tick the scene names as the safety\'s end (endAt, R63 of kit/REQUESTS.md), which the scene\'s rider carries', () => {
    const { model, state } = begin();
    step(model, state);
    const item = step(model, state, true);
    // the guard that skipped this test where the scene's rider carried no endAt is gone (Dec 11, 2026, the
    // keeper's LOT PG): a rider without it is red here, and not unrun
    expect(item.endAt, 'the scene\'s rider carries the tick the safety ends (endAt)').toBeDefined();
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
