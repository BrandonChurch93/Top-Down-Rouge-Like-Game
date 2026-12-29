import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { aimDrawn, stickCircles } from '../../src/app/stick-look';
import type { AimNow, StickCircle } from '../../src/app/stick-look';

type Point = { x: number; y: number };
type Viewport = { width: number; height: number };
// The old painter accepts the same first argument and ignores the extra one.
const paint: (now: AimNow, viewport: Viewport) => StickCircle[] = aimDrawn;
const phone = { width: 393, height: 852 };

function pose(middle: Point, finger: Point | null, scale = 1) {
  const px = (p: Point) => ({ x: p.x * scale, y: p.y * scale });
  return { riding: true, middle: px(middle), finger: finger && px(finger), reachPx: 72.4 * scale, pxPerPt: scale };
}

function check(now: ReturnType<typeof pose>, x: number, y: number) {
  const scale = now.pxPerPt;
  const drawn = paint(now, { width: phone.width * scale, height: phone.height * scale });
  const original = stickCircles(now.middle, now.finger, now.reachPx, scale);
  // Full-reach aim lets a lane show through, even when the viewport
  // pulls the knob back. Neither the rim nor the ring should fade.
  const face = original.find(c => c.part === 'disc')!.fill!;
  const alpha = drawn.find(c => c.part === 'disc')!.fill!.alpha;
  expect(alpha).toBeLessThan(face.alpha);
  expect(alpha).toBeGreaterThanOrEqual(face.alpha / 2);
  face.alpha = alpha;
  expect(aimDrawn(now)).toEqual(original);
  // Compare every other field, including the entire ring and the rim's stroke.
  const shape = (c: StickCircle) => c.part === 'disc' || c.part === 'rim' ? { ...c, x: 0, y: 0 } : c;
  expect(drawn.map(shape)).toEqual(original.map(shape));
  for (const c of drawn) {
    if (c.part !== 'disc' && c.part !== 'rim') continue;
    expect(c.x / scale).toBeCloseTo(x, 8);
    expect(c.y / scale).toBeCloseTo(y, 8);
    expect((c.r + (c.line?.width ?? 0) / 2) / scale).toBeCloseTo(28.96, 8);
  }
}

describe('aim knob at the viewport edge', () => {
  it('keeps charge arrows visible through the aim disc without fading the rim', () => {
    const middle = { x: 300, y: 562 };
    for (const [x, alpha] of [[300, 0.75], [336.2, 0.5625], [380, 0.375]] as const) {
      const drawn = paint(pose(middle, { x, y: middle.y }), phone);
      expect(drawn.find(c => c.part === 'disc')!.fill!.alpha).toBeCloseTo(alpha);
      expect(drawn.find(c => c.part === 'rim')!.line!.alpha).toBe(0.75);
    }
  });

  it('keeps the full aim knob inside the 393×852 right rim at x=364.04', () => {
    for (const scale of [1, 1.25, 2, 3]) {
      check(pose({ x: 298, y: 681 }, { x: 372, y: 681 }, scale), 364.04, 681);
    }
  });

  it('shortens a diagonal along its original ray, not per-axis', () => {
    // The 4:3 bearing must survive both the reach limit and the right edge.
    check(pose({ x: 320, y: 680 }, { x: 392, y: 734 }), 364.04, 713.03);
  });

  it('takes the last segment point fitting both inset edges', () => {
    check(pose({ x: 48, y: 600 }, { x: 1, y: 600 }), 28.96, 600);
    check(pose({ x: 300, y: 45 }, { x: 300, y: 0 }), 300, 28.96);
    // Both edges would clip; the bottom is met first.
    check(pose({ x: 330, y: 793 }, { x: 380, y: 843 }), 360.04, 823.04);
  });

  it('retains the exact unconstrained pose and rest dot', () => {
    const middle = { x: 298, y: 681 };
    for (const finger of [null, middle, { x: 305, y: 683 }, { x: 150, y: 640 }]) {
      const now = pose(middle, finger);
      expect(paint(now, phone)).toEqual(aimDrawn(now));
    }
    const now = pose(middle, middle);
    expect(paint({ ...now, riding: false }, phone)).toEqual([]);
    expect(paint({ ...now, middle: null }, phone)).toEqual([]);
  });

  it('keeps the existing endpoint when no point can fit', () => {
    for (const now of [
      pose({ x: 380, y: 681 }, { x: 392, y: 681 }),
      pose({ x: 380, y: 681 }, { x: 380, y: 600 }),
      pose({ x: 10, y: 40 }, { x: 50, y: 0 }),
    ]) expect(paint(now, phone)).toEqual(aimDrawn(now));
    const tiny = pose({ x: 20, y: 40 }, { x: 45, y: 40 });
    expect(paint(tiny, { width: 50, height: 80 })).toEqual(aimDrawn(tiny));
  });

  it('respects a segment entering from outside the inset', () => {
    // Both endpoints are outside, but the segment enters at the left and exits at the top.
    check(pose({ x: 10, y: 60 }, { x: 70, y: 0 }), 41.04, 28.96);
  });
});
