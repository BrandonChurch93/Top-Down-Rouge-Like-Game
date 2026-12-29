import type { WorldItem, WorldSink } from '../contracts/world';
import type { BossFight } from '../sim/contract/index';
import type { SinkholeOwn } from '../sim/boss/breaker-la3';

type Lip = Pick<SinkholeOwn, 'x' | 'y' | 'r' | 'lip' | 'half'> & { state: 'preview' | 'ready' | 'caught' };

export function bellside(fight: BossFight | null): Lip | undefined {
  const hole = fight?.own['breaker.la3'] as unknown as Readonly<SinkholeOwn> | undefined;
  // A blocked lip falls back to plain B2. Older solids can outlive this
  // offer; neither the disk's lifetime nor the sprite's facing selects it.
  if (!fight || !hole?.shown) return undefined;
  const { x, y, r, lip, half, reached } = hole;
  return { x, y, r, lip, half, state: reached ? 'caught' : fight.pose === 'recovery' ? 'ready' : 'preview' };
}

// Half of the arc at radius r that lies inside the other circle, facing its centre.
function inside(r: number, d: number, other: number): number {
  if (d + r <= other) return Math.PI;
  if (d === 0 || Math.abs(d - r) >= other) return 0;
  return Math.acos(Math.max(-1, Math.min(1, (d*d + r*r - other*other) / (2*d*r))));
}

// The spiral's soft edge can cover the arena wall. Join the two real
// collision arcs even after the brief bell-side opening has ended.
export function sinkholeEdge(item: WorldItem, sink: WorldSink, alpha: number): void {
  const wall = item.paintCut?.ring;
  if (!wall) return;
  const { x, y, size: r } = item;
  const d = Math.hypot(wall.x - x, wall.y - y);
  const a = Math.atan2(wall.y - y, wall.x - x);
  const rim = (cx: number, cy: number, radius: number, dir: number, half: number) => {
    if (half <= 0) return;
    sink.add('sector', cx, cy, radius, radius, dir, 0x1a292a, alpha, half, 1 - .09 / radius);
    sink.add('sector', cx, cy, radius, radius, dir, 0xc5cdc3, .85 * alpha, half, 1 - .04 / radius);
  };
  rim(x, y, r, a, inside(r, d, wall.r));
  rim(wall.x, wall.y, wall.r, a + Math.PI, inside(wall.r, d, r));
}

export function paintBellside(item: WorldItem, sink: WorldSink): void {
  const { x, y, size: r, angle: mid, arc: half, state } = item;
  const ink = 0x1a292a;
  // Keep the Heavy mark and solid footprint untouched. The preview dashes
  // run only around the remainder, leaving the chosen lip uninterrupted.
  if (state === 'preview') {
    const step = (Math.PI * 2 - 2 * half) / 24;
    const wall = item.paintCut?.ring;
    const dir = wall ? Math.atan2(wall.y - y, wall.x - x) : 0;
    const limit = wall ? inside(r + .11, Math.hypot(wall.x - x, wall.y - y), wall.r) : Math.PI;
    for (let i = 0; i < 24; i++) {
      const a = mid + half + (i + .5) * step;
      if (limit < Math.PI && Math.acos(Math.cos(a - dir)) + step * .28 > limit) continue;
      sink.add('sector', x, y, r + .11, r + .11, a, 0xc5cdc3, .85, step * .28, (r + .055) / (r + .11));
    }
  }
  const colour = state === 'ready' ? 0xffefae : state === 'caught' ? 0x83b8a9 : 0xe4dfca;
  const edge = r + (state === 'ready' ? .16 : .12);
  sink.add('sector', x, y, edge, edge, mid, ink, 1, half, r / edge);
  sink.add('sector', x, y, edge - .03, edge - .03, mid, colour, 1, half, (r + .03) / (edge - .03));
  // Two tips bracket the approach. Fold them together when the bell catches.
  for (const side of [-1, 1]) {
    const a = mid + side * (state === 'caught' ? .04 : half - .045);
    const px = x + Math.cos(a) * (edge + .07), py = y + Math.sin(a) * (edge + .07);
    sink.add('tri', px, py, .19, .17, a + Math.PI, ink, 1);
    sink.add('tri', px, py, .13, .105, a + Math.PI, colour, 1);
  }
}
