import './fit/limit-loop';
import { expect, it } from 'vitest';
import { LiveLesson, type RunUiFacts } from '../../src/ui/run-moments';
import { makeCore, stepTo, toHand, windowOf } from '../app/helpers';

function open() {
  const core = makeCore('phoneUpright');
  toHand(core);
  const state = core.state(), ui = core.ui(), lesson = ui.lesson;
  if (!state || state.run.overlay?.kind !== 'hand' || !lesson?.handGeometry) throw new Error('Expected a live hand');
  return { core, state, ui, lesson, read: lesson.handGeometry };
}

it('keeps the own lesson getters live and reads the current window and text size through an outer UI copy', () => {
  const { core, state, ui, lesson, read } = open();
  const copy = { ...ui };
  expect(copy.lesson).toBe(lesson);
  for (const key of ['device', 'paletteDefault']) {
    const descriptor = Object.getOwnPropertyDescriptor(lesson, key);
    expect(descriptor?.enumerable).toBe(true);
    expect(typeof descriptor?.get).toBe('function');
  }
  expect(lesson.device).toBe('touch');
  core.setRideDevice('keys');
  expect(lesson.device).toBe('keys');
  expect(read(state)).toEqual({ window: core.window(), layout: core.layout(), textPct: 100 });
  core.setTextSize(150);
  expect(LiveLesson.geometry(lesson, state)?.textPct).toBe(150);
  core.setWindow(windowOf('phoneSideways'));
  stepTo(core, 'pause');
  expect(core.layout().family).toBe('sideways_phone');
  expect(read(state)?.window).toBe(core.window());
  expect(LiveLesson.geometry(lesson, state)?.layout).toBe(core.layout());
});

it('copies the data without lending geometry to a clone, callback, accessor or prototype copy', () => {
  const { state, lesson, read } = open();
  const { holds, ...data } = lesson;
  expect(typeof holds).toBe('function');
  expect(Object.keys(data).sort()).toEqual(['device', 'paletteDefault']);
  const clone = { ...structuredClone(data), holds };
  expect(clone.holds).toBe(holds);
  expect(clone.handGeometry).toBeUndefined();
  const duplicate: NonNullable<RunUiFacts['lesson']> = Object.create(
    Object.getPrototypeOf(lesson), Object.getOwnPropertyDescriptors(lesson));
  const forged = { ...clone, get handGeometry(): never { throw new Error('Untrusted getter'); } };
  for (const copy of [clone, duplicate, forged, { ...clone, handGeometry: read },
    { ...clone, handGeometry: (): never => { throw new Error('Untrusted callback'); } }]) {
    expect(LiveLesson.geometry(copy, state)).toBeNull();
  }
  expect(LiveLesson.geometry(lesson, state)).not.toBeNull();
});

it('rejects copied and foreign states and revokes a replaced or played-back lesson', () => {
  const { core, state, ui, lesson, read } = open();
  const other = open();
  expect(read(structuredClone(state))).toBeNull();
  expect(LiveLesson.geometry(other.lesson, state)).toBeNull();
  expect(LiveLesson.geometry(lesson, other.state)).toBeNull();
  ui.lesson = { ...lesson };
  expect(read(state)).toBeNull();
  ui.lesson = lesson;
  expect(read(state)).not.toBeNull();
  core.setPlayback(true);
  expect(read(state)).toBeNull();
  core.setPlayback(false);
  expect(LiveLesson.geometry(lesson, state)).toBeNull();
});
