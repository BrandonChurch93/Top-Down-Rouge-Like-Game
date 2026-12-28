import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import { settingNumber } from '../../../src/data/settings';
import { inCapsule, wallStop, type Fire } from '../../../src/sim/weapons/frame';
import { ARROW_PART_SETTING, arrowFlight } from '../../../src/world/effects/starters';
import { item } from '../marks/raster';

const arrow = pack.frames['fx-longbow/arrow'];
const r = settingNumber(ARROW_PART_SETTING);
const paint = arrowFlight(() => arrow, r);
const bounds = { x0: -5, y0: -5, x1: 5, y1: 5 };

// The weapon adapter has already put the swept capsule's end first.
function flight(form: string, x: number, y: number, x2: number, y2: number, size: number) {
  const pics: { x: number; y: number; tipX: number; tipY: number; ax: number }[] = [];
  paint(item('shape', { look: 'longbow', shape: 'capsule', form, bounds, x, y, x2, y2, size }), {
    add() { throw new Error('no stand-in'); },
    picture(_name, px, py, sx, _sy, turn, _tint, _alpha, ax = 0.5) {
      const head = (1 - ax) * sx;
      pics.push({ x: px, y: py, tipX: px + Math.cos(turn) * head, tipY: py + Math.sin(turn) * head, ax });
    },
  });
  expect(pics).toHaveLength(1);
  return pics[0]!;
}

for (const form of ['base', 'evolved']) {
  it(`${form}: reaches each wall face and the corner without pushing the steel through it`, () => {
    const fire = { state: { field: { bounds } } } as Fire;
    for (const [dx, dy] of [[1, 0], [-1, 0.5], [0.5, -1], [0, 1], [1, 1]] as const) {
      const fromX = dx * 4.96, fromY = dy * 4.96;
      const stop = wallStop(fire, fromX, fromY, dx * 5.2, dy * 5.2)!;
      const pic = flight(form, stop.x, stop.y, fromX, fromY, r * 1.15);
      expect(pic.tipX).toBeCloseTo(stop.x, 9);
      expect(pic.tipY).toBeCloseTo(stop.y, 9);
    }
    const flush = wallStop(fire, 5, 0, 5.2, 0)!;
    expect(flight(form, flush.x, flush.y, 5, 0, r).tipX).toBe(5);
  });

  it(`${form}: the tip stops at the face only while the scaled head overlaps it`, () => {
    expect(flight(form, 4.94, 2, 4.72, 2, r * 1.15).tipX).toBeCloseTo(5);
    const free = flight(form, 4.94, 2, 4.94, 1.75, r);
    expect(free.ax).toBe(arrow.ax);
    expect([free.x, free.y]).toEqual([4.94, 2]);
    const target = { pos: { x: free.tipX, y: free.tipY }, hurtRadius: 0 };
    expect(inCapsule(target, 4.94, 1.75, free.x, free.y, r)).toBe(true);
  });
}
