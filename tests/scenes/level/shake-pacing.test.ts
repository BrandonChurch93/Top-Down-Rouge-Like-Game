import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { shakeNumbers } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

const TEST_MS = 60_000;
const decay = ticksOf(settingNumber('camera_shake_decay_s'));
const full = settingNumber('screen_shake_pct');
const n = shakeNumbers();

// Sample the real list, copying its reused output. Offsets are test phases, not game tuning.
function trace(offset: number, pct: number, reduced = false) {
  const { state } = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  state.hazards = [];
  state.clock.tick += offset;
  state.run.gateTick += offset;
  state.clock.wave += offset;
  const model = new SceneModel();
  model.setScreenShake(pct);
  model.setReduceMotion(reduced);
  const read = (alpha: number) => {
    model.list(state, alpha);
    return { ...model.shake };
  };
  model.tick(state, []);
  const rest = read(1);
  const frames = [rest];
  for (let i = 0; i <= 2 * decay; i++) {
    const tick = ++state.clock.tick;
    state.run.gateTick++;
    state.clock.wave++;
    model.tick(state, i ? [] : [{ type: 'riderHit', tick, class: 'Hit', raw: 1, taken: 1, attack: 'test', from: -1 }]);
    frames.push(read(0), read(0.5), read(1));
  }
  return frames;
}

// A reversal is a change in travel direction, not a crossing of the centre.
// Ignore roundoff; allow broad sways but not a new turn every other tick.
function turns(values: number[]): number {
  let last = 0, count = 0;
  for (let i = 1; i < values.length; i++) {
    const delta = values[i]! - values[i - 1]!;
    if (Math.abs(delta) < 1e-6) continue;
    if (delta * last < 0) count++;
    last = delta;
  }
  return count;
}

// Later stress phases are test samples, not encounter timings. demoScene starts
// one second in; the hit is one tick after the resting sample.
const firstHit = settingNumber('sim_step_hz') + 1;
const stress = [1574, 1760].map((phase) => phase - firstHit);
for (const offset of [0, 7, 23, 53, ...stress]) {
  it(`one hit at +${offset}: bounded vector, continuous joins and a moving recovery`, () => {
    const frames = trace(offset, full);
    const peak = n.riderHitL * n.share;
    const eps = peak * 1e-9;
    expect(peak).toBeGreaterThan(0);
    expect(frames[0]!.amplitudeL).toBe(0);
    expect(frames[3]!.amplitudeL).toBeCloseTo(peak, 9);
    let excess = 0, reach = 0, travel = 0, jump = 0;
    for (let i = 1; i < frames.length; i++) {
      const a = frames[i - 1]!, b = frames[i]!;
      const length = Math.hypot(b.x, b.y);
      excess = Math.max(excess, length - b.amplitudeL);
      reach = Math.max(reach, length);
      const step = Math.hypot(b.x - a.x, b.y - a.y);
      if (i % 3 === 1) {
        expect(step).toBeLessThanOrEqual(eps);
        expect(b.roll).toBeCloseTo(a.roll, 10);
      } else if (i > 3) { // exempt the kick itself, not its recovery
        jump = Math.max(jump, step);
        travel += step;
      }
    }
    expect.soft(excess, 'radial overshoot').toBeLessThanOrEqual(eps);
    expect.soft(reach).toBeGreaterThan(peak / 8);
    expect.soft(travel).toBeGreaterThan(peak / 8);
    expect.soft(jump, 'recovery half-step').toBeLessThan(peak / 2);
    const ticks = frames.filter((_, i) => i > 0 && i % 3 === 0);
    for (const axis of ['x', 'y', 'roll'] as const) {
      const scale = axis === 'roll' ? peak * n.maxRad / n.maxL : peak;
      const changes = turns(ticks.map((s) => s[axis] / scale));
      expect.soft(changes, axis + ' reversals').toBeLessThanOrEqual(Math.ceil((ticks.length - 1) / 4));
    }
  }, TEST_MS);
}

it('slider zero suppresses the kick and the entire recovery, including between ticks', () => {
  for (const s of trace(0, 0)) expect(Math.hypot(s.x, s.y, s.roll, s.amplitudeL)).toBe(0);
}, TEST_MS);

it('Reduce Motion suppresses the same hit even with the slider at full', () => {
  for (const s of trace(0, full, true)) expect(Math.hypot(s.x, s.y, s.roll, s.amplitudeL)).toBe(0);
}, TEST_MS);

// One ordinary ride step at unit zoom. Check the move, not the raw culling allowance.
const stride = settingNumber('knight_ride_speed_L_s') / settingNumber('sim_step_hz');
const onsetPhases = [0, 7, 23, 53, ...stress, 4516 - firstHit];
type Sample = SceneModel['shake'];
const distance = (a: Sample, b: Sample) => Math.hypot(a.x - b.x, a.y - b.y);
for (const offset of onsetPhases) {
  it(`Hit at +${offset}: launch and recovery stay within ride pace`, () => {
    const frames = trace(offset, full);
    const peak = n.riderHitL * n.share;
    expect(distance(frames[0]!, frames[3]!)).toBeGreaterThan(0);
    let half = 0;
    for (let i = 1; i < frames.length; i += 3) {
      const start = frames[i]!, mid = frames[i + 1]!, end = frames[i + 2]!;
      const last = frames[i - 1]!;
      expect(distance(start, last)).toBeLessThan(1e-10);
      expect(start.roll).toBeCloseTo(last.roll, 10);
      expect(start.amplitudeL).toBeCloseTo(last.amplitudeL, 10);
      expect(end.amplitudeL).toBeCloseTo(peak * (1 - 1 / decay) ** ((i - 1) / 3), 9);
      expect(mid.amplitudeL).toBeCloseTo((start.amplitudeL + end.amplitudeL) / 2, 9);
      for (const s of [start, mid, end]) {
        expect(Math.hypot(s.x, s.y)).toBeLessThanOrEqual(s.amplitudeL + 1e-10);
        expect(Math.abs(s.roll)).toBeLessThanOrEqual(s.amplitudeL * n.maxRad / n.maxL + 1e-10);
      }
      half = Math.max(half, distance(start, mid), distance(mid, end));
    }
    for (const i of [3, 6]) {
      expect.soft(distance(frames[i - 3]!, frames[i]!), 'launch endpoint ' + i / 3).toBeLessThanOrEqual(stride);
    }
    expect.soft(half, 'launch-inclusive half stride').toBeLessThanOrEqual(stride / 2);
  }, TEST_MS);
}

// A sparse reader still gets all the simulation ticks; it does not draw intervening frames.
function cadence(offset: number, sparse: boolean, light?: boolean, solitary = false, overlap = false) {
  const { state } = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  state.hazards = [];
  state.clock.tick += offset;
  state.clock.wave += offset;
  state.run.gateTick += offset;
  const model = new SceneModel();
  model.setScreenShake(full);
  const samples: Sample[] = [];
  model.tick(state, []);
  for (let i = 0; i <= 2 * decay; i++) {
    const held = overlap && i === 2;
    if (!held) { state.clock.tick++; state.clock.wave++; }
    state.run.gateTick++;
    const tick = state.clock.tick;
    const events: Parameters<SceneModel['tick']>[1][number][] = [];
    if (!i && !solitary) events.push({ type: 'riderHit', tick, class: 'Hit', raw: 1, taken: 1, attack: 'test', from: -1 });
    if (overlap && i === 1) events.push({ type: 'riderHit', tick, class: 'Crushing', raw: 1, taken: 1, attack: 'test', from: -1 });
    if (light !== undefined && i <= 1) {
      const body = state.enemies[0]!;
      events.push({ type: 'enemyHit', tick, id: body.id, weapon: state.meta.start.loadout.starter,
        amount: 1, crit: light, pos: { ...body.pos } });
    }
    model.tick(state, events);
    if (sparse && i % 2 === 0) continue;
    model.list(state, 1);
    const s = { ...model.shake };
    if (!sparse) {
      model.list(state, 1);
      expect(model.shake).toEqual(s);
    }
    samples.push(s);
  }
  return samples;
}

it('30 Hz reads match dense and repeated reads; half slider scales the whole trace', () => {
  for (const offset of onsetPhases) {
    const dense = cadence(offset, false);
    expect(cadence(offset, true)).toEqual(dense.filter((_, i) => i % 2 === 1));
    const half = trace(offset, full / 2);
    for (const [i, s] of trace(offset, full).entries()) {
      for (const key of ['x', 'y', 'roll', 'amplitudeL'] as const) expect(half[i]![key]).toBeCloseTo(s[key] / 2, 10);
    }
  }
}, TEST_MS);

it('light hits add no shake alone or alongside and immediately after a rider hit', () => {
  expect([n.lightMinL, n.lightMaxL]).toEqual([0, 0]);
  const hit = cadence(0, false);
  for (const crit of [false, true]) {
    expect(cadence(0, false, crit)).toEqual(hit);
    for (const s of cadence(0, false, crit, true)) expect(Math.hypot(s.x, s.y, s.roll, s.amplitudeL)).toBe(0);
  }
}, TEST_MS);

it('a stronger queued hit replaces the ceiling and a held world tick only fades', () => {
  const dense = cadence(0, false, undefined, false, true);
  expect(dense[1]!.amplitudeL).toBeCloseTo(n.slamMaxL * n.share, 9);
  expect(dense[1]!.amplitudeL).toBeGreaterThan(dense[0]!.amplitudeL);
  for (const key of ['x', 'y', 'roll', 'amplitudeL'] as const) {
    expect(dense[2]![key]).toBeCloseTo(dense[1]![key] * (1 - 1 / decay), 9);
  }
  expect(cadence(0, true, undefined, false, true)).toEqual(dense.filter((_, i) => i % 2 === 1));
}, TEST_MS);

const keepKick = 1 - 1 / decay;
const kickLength = (s: Sample) => Math.hypot(s.x, s.y);
function stoppedBed(offset = 0) {
  const { state } = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  state.hazards = [];
  state.clock.tick += offset;
  state.run.gateTick += offset;
  const model = new SceneModel();
  model.setScreenShake(full);
  model.setReduceMotion(false);
  model.tick(state, []);
  function read(a: number): Sample { model.list(state, a); return { ...model.shake }; }
  function step(hit?: 'Hit' | 'Crushing') {
    state.run.gateTick++;
    if (!state.run.frozen && !state.run.pause) state.clock.tick++;
    const tick = state.clock.tick;
    model.tick(state, hit ? [{ type: 'riderHit', tick, class: hit, raw: 1, taken: 1, attack: 'test', from: -1 }] : []);
    return read(1);
  }
  function hold(stop: 'pause' | 'freeze', count: number) {
    if (stop === 'pause') state.run.pause = { stage: 'menu' };
    else state.run.frozen = true;
    const tick = state.clock.tick;
    for (let i = 0; i < count; i++) {
      const end = step();
      expect(read(0)).toEqual(end);
    }
    expect(state.clock.tick).toBe(tick);
    const last = read(1);
    state.run.pause = null;
    state.run.frozen = false;
    return last;
  }
  return { step, read, hold, model };
}

for (const stop of ['pause', 'freeze'] as const) {
  it(`${stop}: interrupted launch decays through two breaks; no second attack on release`, () => {
    const bed = stoppedBed();
    const hit = bed.step('Hit');
    let elapsed = 0;
    for (let i = 1; i <= 4; i++) {
      if (i === 1 || i === 3) {
        const held = bed.hold(stop, 12);
        elapsed += 12;
        expect(held.amplitudeL).toBeCloseTo(hit.amplitudeL * keepKick ** elapsed, 9);
        const end = bed.step();
        expect(distance(bed.read(0), held)).toBeLessThan(1e-10);
        expect(bed.read(0).roll).toBeCloseTo(held.roll, 10);
        expect(kickLength(end)).toBeGreaterThan(0);
      } else bed.step();
      elapsed++;
      // Same world phase: compare to an actual first kick, not a particular wave.
      const fresh = stoppedBed(i).step('Hit');
      const end = bed.read(1);
      expect(end.amplitudeL).toBeCloseTo(hit.amplitudeL * keepKick ** elapsed, 9);
      expect.soft(kickLength(end)).toBeLessThanOrEqual(kickLength(fresh) * keepKick ** elapsed + 1e-10);
    }
  }, TEST_MS);
}

it('a smaller new hit can launch but cannot borrow the larger interrupted ceiling; reset forgets both', () => {
  const bed = stoppedBed();
  const slam = bed.step('Crushing');
  bed.hold('pause', 1);
  const next = bed.step('Hit');
  const fresh = stoppedBed(1).step('Hit');
  const carry = kickLength(fresh) * n.slamMaxL / n.riderHitL * keepKick ** 2;
  expect(next.amplitudeL).toBeCloseTo(slam.amplitudeL * keepKick ** 2, 9);
  expect(kickLength(next)).toBeGreaterThan(carry);
  expect(kickLength(next)).toBeLessThanOrEqual(carry + kickLength(fresh) + 1e-10);
  bed.model.reset();
  const rest = bed.step();
  expect(Math.hypot(rest.x, rest.y, rest.roll, rest.amplitudeL)).toBe(0);
  expect(bed.step('Hit')).toEqual(stoppedBed(3).step('Hit'));
}, TEST_MS);

import { settingNumbers } from '../../../src/data/index';
import { pickupSize } from '../../../src/scenes/level/kinds';
import { RATIO, SHAKE } from '../../../src/scenes/level/standin-style';

function expectScale(actual: Sample, reference: Sample, share: number) {
  for (const key of ['x', 'y', 'roll', 'amplitudeL'] as const) {
    expect(actual[key], key).toBeCloseTo(reference[key] * share, 10);
  }
}

// Keep Pause up across reads and option changes. Neither a redraw nor a change of
// output share is another rules step. Compare to a twin never told to be quiet.
function pauseTwin() {
  const { state } = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  state.hazards = [];
  const model = new SceneModel();
  model.setScreenShake(full);
  model.tick(state, []);
  function advance(paused: boolean, hit = false) {
    state.run.pause = paused ? { stage: 'menu' } : null;
    state.run.gateTick++;
    if (!paused) state.clock.tick++;
    const tick = state.clock.tick;
    model.tick(state, hit ? [{ type: 'riderHit', tick, class: 'Crushing', raw: 1, taken: 1, attack: 'test', from: -1 }] : []);
  }
  function read(a: number) { model.list(state, a); return { ...model.shake }; }
  return { model, advance, read };
}

for (const reduced of [false, true]) {
  it(`a hit muted by ${reduced ? 'Reduce Motion' : 'the slider'} keeps its phase through Pause`, () => {
    const loud = pauseTwin(), twin = pauseTwin();
    const advance = (paused: boolean, hit = false) => {
      loud.advance(paused, hit);
      twin.advance(paused, hit);
    };
    const compare = (share: number) => {
      for (const a of [0, 0.5, 1]) expectScale(twin.read(a), loud.read(a), share);
    };
    if (reduced) twin.model.setReduceMotion(true);
    else twin.model.setScreenShake(0);
    advance(false, true);
    expect(kickLength(loud.read(1))).toBeGreaterThan(0);
    compare(0);
    advance(true);
    compare(0);
    twin.model.setScreenShake(full / 2);
    twin.model.setReduceMotion(false);
    compare(0.5);
    twin.model.setReduceMotion(true);
    advance(true);
    compare(0);
    twin.model.setScreenShake(0);
    twin.model.setReduceMotion(false);
    compare(0);
    twin.model.setScreenShake(full);
    compare(1);
    const held = loud.read(1);
    expect(kickLength(held)).toBeGreaterThan(0);
    advance(false);
    expectScale(loud.read(0), held, 1);
    compare(1);
    twin.model.setScreenShake(full / 2);
    compare(0.5);
    twin.model.setReduceMotion(true);
    compare(0);
    twin.model.setReduceMotion(false);
    compare(0.5);
  }, TEST_MS);
}

it('a held tail crosses the authored cutoff once; the next hit has no previous move', () => {
  const bed = stoppedBed();
  const peak = bed.step('Crushing');
  const initial = Math.min(n.traumaMax, n.slamMaxL / n.maxL);
  const last = Math.floor(Math.log(SHAKE.endShare / initial) / Math.log(keepKick));
  const tail = bed.hold('pause', last);
  expect(tail.amplitudeL).toBeCloseTo(peak.amplitudeL * keepKick ** last, 10);
  expect(kickLength(tail)).toBeGreaterThan(0);
  const quiet = bed.hold('pause', 1);
  expect(Math.hypot(quiet.x, quiet.y, quiet.roll, quiet.amplitudeL)).toBe(0);
  // The gate advanced, the world did not. Both follow the very same world tick.
  const fresh = stoppedBed(1);
  bed.step('Hit');
  fresh.step('Hit');
  for (const a of [0, 0.5, 1]) expectScale(bed.read(a), fresh.read(a), 1);
  expectScale(bed.step(), fresh.step(), 1);
}, TEST_MS);

it('a weaker hit after Pause adds only its own rise to the surviving signed move', () => {
  const bed = stoppedBed();
  bed.step('Crushing');
  bed.hold('pause', 1);
  const next = bed.step('Hit');
  const fresh = stoppedBed(1).step('Hit');
  const rise = 1 / Math.sqrt(decay);
  // Previous move is one rise of the slam, faded once. The next attack
  // retains (1 - rise) of that move. Both read the same new world phase.
  const surviving = (1 - rise) * keepKick * n.slamMaxL / n.riderHitL;
  expect(n.slamMaxL * rise * keepKick).toBeLessThan(n.riderHitL);
  for (const key of ['x', 'y', 'roll'] as const) {
    expect(next[key], key).toBeCloseTo(fresh[key] * (1 + surviving), 10);
  }
}, TEST_MS);

it('the rising hit reserves its full translation and roll at the actual gem cull edge', () => {
  const unit = stoppedBed();
  unit.step('Hit');
  const zooms = settingNumbers('field_zoom_start_choices');
  expect(zooms).toContain(0.75);
  for (const zoom of zooms) {
    const { state } = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, zoom);
    state.hazards = [];
    const model = new SceneModel();
    model.setScreenShake(full);
    const { x, y, w, h } = state.view;
    const inside = state.field.gems[0]!, outside = state.field.gems[1]!;
    model.tick(state, []);
    state.run.gateTick++;
    const tick = ++state.clock.tick;
    model.tick(state, [{ type: 'riderHit', tick, class: 'Hit', raw: 1, taken: 1, attack: 'test', from: -1 }]);
    for (const a of [0.5, 1]) {
      const limit = n.riderHitL * n.share * a;
      const move = limit * Math.min(ZOOM_NONE, zoom);
      const reach = move + limit / n.maxL * n.maxRad * (w + h) / 2;
      const edge = x + w / 2 + pickupSize() * RATIO.cull + reach;
      inside.pos = { x: edge - reach * 1e-6, y };
      outside.pos = { x: edge + reach * 1e-6, y };
      const list = model.list(state, a);
      const ground = list.find((item) => item.kind === 'ground')!;
      expect(ground.x2).toBeCloseTo(w + 2 * reach, 10);
      expect(ground.y2).toBeCloseTo(h + 2 * reach, 10);
      expect(list.some((item) => item.kind === 'gem' && item.id === inside.id)).toBe(true);
      expect(list.some((item) => item.kind === 'gem' && item.id === outside.id)).toBe(false);
      const base = unit.read(a);
      expect(model.shake.amplitudeL).toBeCloseTo(move, 10);
      expect(kickLength(model.shake)).toBeLessThan(move);
      expect(model.shake.x).toBeCloseTo(base.x * Math.min(ZOOM_NONE, zoom), 10);
      expect(model.shake.y).toBeCloseTo(base.y * Math.min(ZOOM_NONE, zoom), 10);
      expect(model.shake.roll).toBeCloseTo(base.roll, 10);
    }
  }
}, TEST_MS);
