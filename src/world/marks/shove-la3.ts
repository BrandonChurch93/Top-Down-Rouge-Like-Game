import type { WorldSink } from '../../contracts/world';

// Giant Mire Troll, shove-strike-1..3: five uneven boards bound in three
// places. The wrist squares up behind the log, then slackens with the chop.
const boards = [
  [-.30, .32, 0x704728],
  [-.38, .36, 0x9a6941],
  [-.43, .42, 0x805336],
  [-.39, .39, 0xa37b50],
  [-.34, .32, 0x735133],
] as const;

export function shoveLA3(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const a = angle - .16 + .22 * t;
  const c = span * Math.cos(a), s = span * Math.sin(a);
  const ink = 0x100d09;
  function cut(dx: number, dy: number, w: number, h: number, tilt: number, colour: number): void {
    sink.add('box', x + dx * c - dy * s, y + dx * s + dy * c, w * span, h * span, a + tilt, colour, 1);
  }
  for (let i = 0; i < boards.length; i++) {
    const [top, bottom, wood] = boards[i]!;
    const dx = (i - 2) * .101, dy = (top + bottom) / 2, h = bottom - top;
    cut(dx, dy, .113, h, 0, ink);
    cut(dx, dy, .084, h - .046, 0, wood);
    cut(dx + .024, dy - .025, .014, h - .13, .018, 0xc29d71);
  }
  for (const yoke of [-.225, 0, .225]) {
    const tilt = -.16 + yoke * .24;
    cut(0, yoke, .555, .077, tilt, ink);
    cut(0, yoke, .524, .049, tilt, 0x956033);
    cut(0, yoke - .011, .516, .018, tilt, 0xe4b971);
  }
}
