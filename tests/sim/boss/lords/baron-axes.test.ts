// THE BARON'S FOUR CAUSEWAY DIRECTIONS ARE COUNTED FROM THE GATE (src/sim/boss/lords/baron.ts, causewayAxes),
// held after the sweep of the file (Dec 11, 2026, 9:59 AM MT; the lead's order ld9). With the gate left out of the
// four directions the whole of tests/sim/boss/lords stayed green: the gate of today's plan lies a quarter turn
// from the plan's first axis, so the four directions are the same four with it or without. The gate is
// therefore turned here by the test's own hair (geometry's gateAngle alone, the rest of the file its own),
// and the four are asked to turn with it. The hair and the ring are the test's own. No number of the game.
import { describe, expect, it, vi } from 'vitest';
import type { CardCtx } from '../../../../src/sim/boss/lords/frame';

/** The test's own turn of the gate: no quarter turn, no measure of the game. */
const HAIR = 0.3;

vi.mock('../../../../src/sim/boss/lords/geometry', async (orig) => {
  const real = await orig<typeof import('../../../../src/sim/boss/lords/geometry')>();
  return { ...real, gateAngle: (): number => real.gateAngle() + HAIR };
});

const { causewayAxes } = await import('../../../../src/sim/boss/lords/baron');
const { TURN, along, gateAngle, wrap } = await import('../../../../src/sim/boss/lords/geometry');

/** A bare ring of the test's own with the rider at a place: all that causewayAxes reads. */
const at = (x: number, y: number): CardCtx =>
  ({ fight: { ring: { x: 0, y: 0, r: 1 } }, state: { rider: { pos: { x, y } } } }) as unknown as CardCtx;
const near = (a: number, b: number): number => Math.abs(wrap(a - b));

describe('the Baron\'s causeway directions with the gate turned by a hair', () => {
  it('the rider on the ring\'s middle: the gate side is first, and the four stand a quarter turn apart from it', () => {
    const gate = gateAngle();
    const axes = causewayAxes(at(0, 0));
    expect(axes).toHaveLength(4);
    expect(near(axes[0]!, gate)).toBeLessThan(1e-9);
    const want = [0, 1, 2, 3].map((i) => wrap(gate + (i * TURN) / 4));
    for (const w of want) expect(axes.some((a) => near(a, w) < 1e-9), `a direction at ${w}`).toBe(true);
  });

  it('the rider out along the turned gate: the first direction is the turned gate, not the plan\'s first axis', () => {
    const gate = gateAngle();
    const p = along({ x: 0, y: 0 }, gate, 0.5);
    expect(near(causewayAxes(at(p.x, p.y))[0]!, gate)).toBeLessThan(1e-9);
  });
});
