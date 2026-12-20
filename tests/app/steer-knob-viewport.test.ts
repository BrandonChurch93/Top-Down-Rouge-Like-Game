import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { stickCircles, stickDrawn } from '../../src/app/stick-look';
import type { StickCircle, StickNow } from '../../src/app/stick-look';

type Point = { x: number; y: number };
// The original one-argument painter can be tested too: it ignores the window.
const paint: (now: StickNow, viewport: { width: number; height: number }) => StickCircle[] = stickDrawn;
const phone = { width: 393, height: 852 };

function pose(middle: Point, finger: Point | null, mode = 'floating', scale = 1) {
  const px = (p: Point) => ({ x: p.x * scale, y: p.y * scale });
  return {
    riding: true, touch: true, mode, middle: px(middle), finger: finger && px(finger),
    rest: px({ x: 95, y: 681 }), reachPx: 72.4 * scale, pxPerPt: scale,
  };
}

function check(now: ReturnType<typeof pose>, x: number, y: number) {
  const before = structuredClone(now);
  const scale = now.pxPerPt;
  const usual = stickCircles(now.middle, now.finger, now.reachPx, scale);
  const drawn = paint(now, { width: phone.width * scale, height: phone.height * scale });
  expect(now).toEqual(before);
  expect(stickDrawn(now)).toEqual(usual);
  // Only the two centres may move. Compare ring, widths, sizes and strengths exactly.
  const shape = (c: StickCircle) => c.part === 'disc' || c.part === 'rim' ? { ...c, x: 0, y: 0 } : c;
  expect(drawn.map(shape)).toEqual(usual.map(shape));
  for (const c of drawn) {
    if (c.part !== 'disc' && c.part !== 'rim') continue;
    expect((c.r + (c.line?.width ?? 0) / 2) / scale).toBeCloseTo(28.96, 8);
    expect(c.x / scale).toBeCloseTo(x, 8);
    expect(c.y / scale).toBeCloseTo(y, 8);
  }
}

describe('steering knob at the viewport edge', () => {
  it('keeps the left rim whole on a 393×852 phone in either active mode', () => {
    for (const mode of ['floating', 'fixed']) {
      for (const scale of [1, 1.25, 3]) {
        check(pose({ x: 95, y: 681 }, { x: 22, y: 681 }, mode, scale), 28.96, 681);
      }
    }
  });

  it('shortens a reach-limited drag without turning its 4:3 bearing', () => {
    check(pose({ x: 73, y: 680 }, { x: 1, y: 734 }), 28.96, 713.03);
  });

  it('finds the last fit even when the segment enters at the left and leaves at the top', () => {
    check(pose({ x: 10, y: 60 }, { x: 70, y: 0 }), 41.04, 28.96);
  });

  it('keeps the old pose for an interior drag, no finger or no fit, even after an edge drag', () => {
    paint(pose({ x: 95, y: 681 }, { x: 22, y: 681 }), phone);
    for (const now of [
      pose({ x: 195, y: 681 }, { x: 100, y: 681 }),
      pose({ x: 10, y: 681 }, null),
      pose({ x: 10, y: 681 }, { x: 1, y: 681 }),
      pose({ x: 10, y: 40 }, { x: 50, y: 0 }),
    ]) expect(paint(now, phone)).toEqual(stickCircles(now.middle, now.finger, now.reachPx, now.pxPerPt));
  });

  it('leaves the fixed rest at its usual strength and hidden sticks hidden', () => {
    const active = pose({ x: 95, y: 681 }, { x: 22, y: 681 }, 'fixed');
    const rest = { ...active, middle: null, finger: null };
    expect(paint(rest, phone)).toEqual(stickDrawn(rest));
    expect(paint({ ...rest, touch: false }, phone)).toEqual([]);
    expect(paint({ ...rest, mode: 'floating' }, phone)).toEqual([]);
    expect(paint({ ...active, riding: false }, phone)).toEqual([]);
  });
});
