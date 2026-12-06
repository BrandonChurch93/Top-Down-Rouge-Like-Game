// THE FIELD'S ZOOM IN THE SCENE (kit/addenda/031, rule 8; Brandon's words of Dec 5, 2026, 11:53 AM MT: "I'd
// like for the game to start more zoomed in and then slowly zoom out as you progress"; the lead's YES to both
// of the scene's picks, Dec 5, 2026, 1:01 PM MT). The rule itself is the rider's (src/sim/rider/field-zoom.ts):
// outside a ring the zoom is the field's value, which starts under 1.00, never falls, never passes 1.00 and
// moves no faster than `field_zoom_rate_per_s`. Two things of it are the drawing's:
//
//  (a) THE CUT. Under Reduce motion the scene draws a step of the rules' zoom as a cross-fade. A drift of the
//      field is no step: a cut is a change of the zoom LARGER than the drift's most in one tick
//      (`field_zoom_rate_per_s` times the step's seconds). THE REASON, two faults of the detector of before
//      under a drifting field: it asked only that the zoom stood the tick before, so (1) every start of a
//      drift laid a cross-fade over a change no eye can see, and (2) a ring's step that came WHILE the field
//      drifted got no cross-fade at all, since the zoom had not stood: a hard cut under Reduce motion.
//  (b) THE SHAKE. Its amounts are in L; under 1.00 they are multiplied by the zoom, so that the shake keeps
//      its share of the window; at 1.00 and over (a ring) by 1, so that a ring shakes as before, under the
//      plan's ceiling in L (game-plan/BALANCE-feel.md l.177).
//
// Both do nothing while the data holds no `field_zoom_rate_per_s` and the zoom is never under 1.00.
//
// NO NUMBER OF THE GAME IS TYPED: before the addendum's names stand in src/data the rule is tried on OTHER
// numbers, each read from a setting of another thing, as the rider's own tests do
// (tests/sim/rider/field-zoom-bed.ts on agent/rider-field-zoom): a zoom under 1.00 is one over the ring's
// widest, and the rate is the whole way from it to 1.00 in a hundredth of a level's length.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber, settings } from '../../../src/data/index';
import { ZOOM_NONE, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FIELD_ZOOM_RATE, fieldDriftPerTick, shakeNumbers } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { aspectOf } from './run';

/** A made-up run of a few hundred ticks in one test: the machine's time for it under a loaded whole run. No number of the game. */
const FIELD_ZOOM_TEST_MS = 60_000;

const PER_CENT = 100;
/** A zoom under 1.00 that the data already names: one over the ring's widest. */
const CLOSE = ZOOM_NONE / settingNumber('boss_camera_max_zoom_out');
/** The ring's widest: a step of the rules over 1.00. */
const RING = settingNumber('boss_camera_max_zoom_out');
/** A rate of other numbers: the whole way from CLOSE to 1.00 in a hundredth of a level's length. */
const RATE_PER_S = (ZOOM_NONE - CLOSE) / (settingNumber('level_length_s') / PER_CENT);
/** The drift's most in one tick under that rate. */
const DRIFT = RATE_PER_S * stepSeconds();
/** Whether the made data holds the rate's name yet. */
const MADE_HOLDS = FIELD_ZOOM_RATE in settings;

/** A state whose view the test moves as the rules would, and the models it is shown to. */
function bed(models: SceneModel[]): { state: State; tick: (zoom: number, events?: SimEvent[]) => void; rect: () => { x: number; y: number; w: number; h: number } } {
  const state = demoScene(aspectOf('wide')).state;
  const base = state.view.base;
  const stride = settingNumber('knight_ride_speed_L_s') / settingNumber('sim_step_hz');
  const tick = (zoom: number, events: SimEvent[] = []): void => {
    state.clock.tick++;
    state.view.x += stride;
    state.view.zoom = zoom;
    state.view.w = base.w * zoom;
    state.view.h = base.h * zoom;
    for (const m of models) m.tick(state, events);
  };
  return { state, tick, rect: () => ({ x: state.view.x, y: state.view.y, w: state.view.w, h: state.view.h }) };
}

describe('the field\'s zoom in the scene (kit/addenda/031, rule 8)', () => {
  it('the test\'s own numbers are a zoom under 1.00, a ring over it and a drift far under a ring\'s step', () => {
    expect(CLOSE).toBeLessThan(ZOOM_NONE);
    expect(RING).toBeGreaterThan(ZOOM_NONE);
    expect(DRIFT).toBeGreaterThan(0);
    expect(DRIFT).toBeLessThan(RING - ZOOM_NONE);
    expect(DRIFT).toBeLessThan(ZOOM_NONE - CLOSE);
  });

  it('reads the drift\'s most in one tick guarded: the rate times the step\'s seconds, nothing where the data holds no such name', () => {
    expect(fieldDriftPerTick({})).toBe(0);
    expect(fieldDriftPerTick({ [FIELD_ZOOM_RATE]: { kind: 'number', value: RATE_PER_S } })).toBe(RATE_PER_S * stepSeconds());
    expect(() => fieldDriftPerTick({ [FIELD_ZOOM_RATE]: { kind: 'word', value: 'slow' } })).toThrow(FIELD_ZOOM_RATE);
    // The made data: its own rate where it holds the name, nothing where it does not.
    const made = (settings as Record<string, { kind: string; value: unknown } | undefined>)[FIELD_ZOOM_RATE];
    expect(fieldDriftPerTick()).toBe(MADE_HOLDS ? (made!.value as number) * stepSeconds() : 0);
  }, FIELD_ZOOM_TEST_MS);

  it('a drift of the field is no cut under Reduce motion, however often it stops and starts', () => {
    const model = new SceneModel(DRIFT);
    model.setReduceMotion(true);
    const { state, tick } = bed([model]);
    const fades = ticksOf(proseNumber('reduce_motion_boss_camera_crossfade_s'));
    let zoom = CLOSE;
    tick(zoom);
    tick(zoom);
    // Three stretches of a drift at its most a tick, each after the zoom stood longer than a cross-fade lasts.
    for (let stretch = 0; stretch < 3; stretch++) {
      for (let i = 0; i <= fades; i++) tick(zoom);
      for (let i = 0; i <= fades; i++) {
        zoom = Math.min(ZOOM_NONE, zoom + DRIFT);
        tick(zoom);
        expect(model.cutTick, `stretch ${stretch}, tick ${i} of the drift`).toBe(-1);
        expect(model.cutFade(state, 0)).toBe(0);
      }
    }
    expect(zoom).toBeGreaterThan(CLOSE);
    expect(zoom).toBeLessThan(ZOOM_NONE);
  }, FIELD_ZOOM_TEST_MS);

  it('a ring\'s step that comes while the field drifts gets its cross-fade, from the rectangle of the tick before', () => {
    const model = new SceneModel(DRIFT);
    model.setReduceMotion(true);
    const { state, tick, rect } = bed([model]);
    let zoom = CLOSE;
    tick(zoom);
    tick(zoom);
    // The field drifts on every tick up to the step: the zoom never stands.
    for (let i = 0; i < ticksOf(proseNumber('reduce_motion_boss_camera_crossfade_s')); i++) {
      zoom += DRIFT;
      tick(zoom);
    }
    expect(model.cutTick).toBe(-1);
    const before = rect();
    // The ring's step under Reduce motion: the whole way at one tick.
    tick(RING);
    expect(model.cutTick).toBe(state.clock.tick);
    expect(model.cutFade(state, 0)).toBe(1);
    model.list(state, 0);
    expect({ ...model.camera }).toEqual(rect());
    model.list(state, 0, true);
    expect({ ...model.camera }).toEqual(before);
    // And the way back, to the field's value and not to 1.00, while the field has drifted on: a cut again.
    const out = model.cutTick;
    for (let i = 0; i <= ticksOf(proseNumber('reduce_motion_boss_camera_crossfade_s')); i++) tick(RING);
    tick(zoom + DRIFT);
    expect(model.cutTick).toBe(state.clock.tick);
    expect(model.cutTick).toBeGreaterThan(out);
  }, FIELD_ZOOM_TEST_MS);

  it('a change larger than the drift\'s most in one tick is a cut', () => {
    const model = new SceneModel(DRIFT);
    model.setReduceMotion(true);
    const { state, tick } = bed([model]);
    tick(CLOSE);
    tick(CLOSE);
    tick(CLOSE + DRIFT + DRIFT);
    expect(model.cutTick).toBe(state.clock.tick);
  }, FIELD_ZOOM_TEST_MS);

  it('with no drift named the detector is the one of before: a model of the made data and a model told no drift cut at the same ticks', () => {
    // The model as the app makes it, and one told the made data's own drift outright (nothing, where the data holds no such name).
    const made = new SceneModel();
    const told = new SceneModel(MADE_HOLDS ? fieldDriftPerTick() : 0);
    // The detector of before, for the control: told no drift.
    const none = new SceneModel(0);
    for (const m of [made, told, none]) m.setReduceMotion(true);
    const { state, tick } = bed([made, told, none]);
    const fades = ticksOf(proseNumber('reduce_motion_boss_camera_crossfade_s'));
    const same = (): void => {
      expect(made.cutTick).toBe(told.cutTick);
      expect(made.cutFade(state, 0)).toBe(told.cutFade(state, 0));
    };
    tick(ZOOM_NONE);
    tick(ZOOM_NONE);
    same();
    // A ring's step out and back at 1.00, as on every tick of today's game: one cut each, in all three.
    tick(RING);
    same();
    expect(none.cutTick).toBe(state.clock.tick);
    expect(made.cutTick).toBe(state.clock.tick);
    for (let i = 0; i <= fades; i++) { tick(RING); same(); }
    tick(ZOOM_NONE);
    same();
    expect(none.cutTick).toBe(state.clock.tick);
    expect(made.cutTick).toBe(state.clock.tick);
    for (let i = 0; i <= fades; i++) { tick(ZOOM_NONE); same(); }
    // THE CONTROL, the detector of before under a drift: a cut at the drift's first tick, and none for a ring's
    // step inside the drift (the two faults this file's first lines name).
    let zoom = CLOSE;
    tick(zoom);
    for (let i = 0; i <= fades; i++) tick(zoom);
    zoom += DRIFT;
    tick(zoom);
    const first = state.clock.tick;
    expect(none.cutTick).toBe(first);
    for (let i = 0; i <= fades; i++) { zoom += DRIFT; tick(zoom); }
    expect(none.cutTick).toBe(first);
    tick(RING);
    expect(none.cutTick).toBe(first);
  }, FIELD_ZOOM_TEST_MS);

  it('the shake keeps its share of the window under 1.00 and is the one of before at 1.00 and in a ring, to the bit', () => {
    const n = shakeNumbers();
    // Each zoom on a state and a model of its own, shown the same ticks: the shake's way is a noise of the tick.
    const shaken = (zoom: number): { l: number; x: number; y: number; roll: number; baseW: number } => {
      const model = new SceneModel(DRIFT);
      const { state, tick } = bed([model]);
      tick(zoom);
      tick(zoom, [{ type: 'riderHit', tick: state.clock.tick + 1, class: 'Hit', raw: 1, taken: 1, attack: 'a test hit', from: -1 }]);
      model.list(state, 1);
      const s = model.shake;
      expect(Math.abs(s.x)).toBeLessThanOrEqual(s.amplitudeL);
      expect(Math.abs(s.y)).toBeLessThanOrEqual(s.amplitudeL);
      return { l: s.amplitudeL, x: s.x, y: s.y, roll: s.roll, baseW: state.view.base.w };
    };
    const at1 = shaken(ZOOM_NONE);
    expect(at1.l).toBeCloseTo(n.riderHitL * n.share);
    expect(at1.l).toBeGreaterThan(0);
    // In a ring over 1.00: the same L as at 1.00, to the bit, under the plan's ceiling.
    const ring = shaken(RING);
    expect(ring.l).toBe(at1.l);
    expect(ring.l).toBeLessThanOrEqual(n.maxL * n.share);
    // Under 1.00: the L times the zoom, which is the same share of the window's width as at 1.00.
    const close = shaken(CLOSE);
    expect(close.l).toBe(at1.l * CLOSE);
    expect(close.l / (close.baseW * CLOSE)).toBeCloseTo(at1.l / at1.baseW, 12);
    expect(close.x).toBeCloseTo(at1.x * CLOSE, 12);
    expect(close.y).toBeCloseTo(at1.y * CLOSE, 12);
    expect(ring.x).toBe(at1.x);
    expect(ring.y).toBe(at1.y);
    // The roll is an angle and is no L: the same at every zoom.
    expect(close.roll).toBe(at1.roll);
    expect(ring.roll).toBe(at1.roll);
  }, FIELD_ZOOM_TEST_MS);
});
