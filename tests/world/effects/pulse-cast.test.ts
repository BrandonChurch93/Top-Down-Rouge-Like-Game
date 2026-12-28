import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import pieces from '../../../assets-src/fx-pulse/pieces/index.json';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { mutationLines, pulseRadiusL } from '../../../src/world/effects/index';
import { MUTATION_STEEL } from '../../../src/world/effects/mutations';
import type { FrameBook } from '../../../src/world/effects/steel';

const book: FrameBook = name => pack.frames[name as keyof typeof pack.frames] ?? null;

it('Ironclad shows the full push immediately and leaves it at the impact while the rider turns away', () => {
  const paint = mutationLines(book).find(line => line.look === MUTATION_STEEL)!.painter;
  const size = pulseRadiusL() * 1.15;
  const laid = { kind: 'shape', shape: 'circle', look: MUTATION_STEEL, x: 4, y: -2,
    size, stateSince: 50, until: 50, t: 1 } as const;
  for (const now of [50, 51, 56, 57]) {
    const frames: string[] = [];
    const sink: WorldSink = {
      now, add: () => { throw new Error('expected approved crescents'); },
      picture(name, x, y, w, h, _rotation, _tint, alpha, ax, ay, add) {
        const f = book(name)!;
        expect([x, y, ax, ay, add]).toEqual([laid.x, laid.y, f.ax, f.ay, false]);
        expect(alpha).toBeGreaterThan(0);
        expect(w / f.wL * pieces.radiusL).toBeCloseTo(size, 10);
        expect(h / f.hL * pieces.radiusL).toBeCloseTo(size, 10);
        frames.push(name);
      },
    };
    // A circle's second point follows the rider, not the instant that triggered the push.
    paint({ ...laid, x2: now === 50 ? 3.95 : 4.1, y2: -2 + (now - 50) / 10,
      ...(now > 50 ? { endAt: 50, keptUntil: 56 } : {}) } as WorldItem, sink);
    expect(frames).toEqual(now > 56 ? [] : [1, 2, 3, 4].map(i => 'fx-pulse/crescent-' + i));
  }
}, 60_000);
