import { expect, it } from 'vitest';
import type { WorldItem } from '../../src/contracts/world';
import { droppedBlock, fallingBlock } from '../../src/scenes/level/skylord-blocks';
import { blockShape } from '../../src/sim/boss/skylord';
import type { State } from '../../src/sim/contract/index';
import { owlDrop } from '../../src/world/owl-drop';
import { item, recorder } from './marks/raster';

const log = { id: 1, x: 7, y: 5, hx: -0.3, hy: 0.4, r: 0.5, until: 440 };
function drop(phase: 'tell' | 'strike') {
  return {
    boss: { own: { skylord: { attack: 'drop', phase, hazard: 8 } } },
    hazards: [{ id: 8, phase, liveAt: 71, endAt: 80, own: { footprint: blockShape(log) } }],
  } as unknown as State;
}
const b = droppedBlock(drop('tell'))!.block;
const solid = item('solid', { look: 'barrier', x: b.x, y: b.y, x2: b.hx, y2: b.hy, size: b.r, what: 'block', until: log.until });
const air = { state: 'falling', what: undefined, until: b.lands };
function paint(change: Partial<WorldItem>, now: number) {
  const { sink, parts } = recorder(0.01, now);
  const handled = owlDrop({ ...solid, ...change }, sink);
  return { handled, parts };
}

it('grows the locked shadow from the tell, reaching the standing foot without a jump', () => {
  expect(fallingBlock(drop('tell'))).toBeNull();
  expect(fallingBlock(drop('strike'))).toEqual(b);
  const foot = { ...air, form: 'foot' };
  const early = paint({ ...foot, t: 0 }, 11).parts;
  const late = paint({ ...foot, t: 1 }, 79).parts;
  expect(early).toHaveLength(1);
  expect(early[0]!.sx).toBeLessThan(late[0]!.sx);
  expect(late).toEqual(paint({ form: 'foot' }, 80).parts);
  expect(late[0]!.sx).toBeCloseTo(1);
  expect(late[0]!.sy).toBeCloseTo(0.5);
  expect(late[0]!.rot).toBeCloseTo(Math.atan2(log.hy, log.hx));
});

it('lands on both sim end caps and retires the airborne copy at impact', () => {
  const fall = { ...air, form: 'falling' };
  const start = paint({ ...fall, t: 0 }, 71).parts;
  const end = paint({ ...fall, t: 1 }, 79).parts;
  expect(start[0]!.y).toBeLessThan(log.y);
  expect(start[0]!.rot - end[0]!.rot).toBeCloseTo(Math.PI);
  expect(end).toEqual(paint({}, 80).parts);
  for (const side of [-1, 1]) {
    expect(end.some(p => p.shape === 'disc' && p.sx === log.r && p.sy === log.r &&
      Math.hypot(p.x - log.x - side * log.hx, p.y - log.y - side * log.hy) < 1e-7)).toBe(true);
  }
  expect(end.some(p => p.shape === 'tri')).toBe(false);
  expect(paint(fall, 80)).toEqual({ handled: true, parts: [] });
});

it('leaves unrelated barriers alone and does not keep an expired trunk', () => {
  for (const other of [{ x2: 0, y2: 0 }, { what: undefined }, { what: 'bramble' }]) {
    expect(paint(other, 100)).toEqual({ handled: false, parts: [] });
  }
  expect(paint({ state: 'passing' }, 100).parts.every(p => p.alpha < 0.5)).toBe(true);
  expect(paint({}, log.until).parts).toEqual([]);
  const scraps = paint({ until: undefined, brokenAt: log.until, t: 0.4 }, 445).parts;
  expect(scraps.length).toBeGreaterThan(0);
  expect(scraps.every(p => p.sx < log.r && p.sy < log.r)).toBe(true);
});
