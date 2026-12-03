// Obsidian Scarab-Guard (game-plan/ENEMIES-elites.md l.230): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { half, prove } from './bed';

describe('Obsidian Scarab-Guard (ENEMIES-elites.md l.230)', () => {
  it('Obsidian Lance-Charge: a lane, then the body travels it', () => {
    prove({
      heading: 'Obsidian Lance-Charge, Obsidian Scarab-Guard',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: half(n('reach_L')), y: n('reach_L') }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('rush');
        // The body went the lane's length along the locked bearing.
        expect(bed.e.pos.x).toBeCloseTo(n('reach_L'));
        expect(bed.e.pos.y).toBeCloseTo(0);
        // The guard stays up through the charge's recovery (l.244).
        expect(bed.bag().guard).toBe('up');
      },
    });
  });
  it('Horn-Toss Fissure: a strip straight ahead; the feet stay', () => {
    prove({
      heading: 'Horn-Toss Fissure, Obsidian Scarab-Guard',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: half(n('reach_L')), y: n('reach_L') }, { x: -half(n('reach_L')), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('strip');
        expect(bed.e.pos).toEqual({ x: 0, y: 0 });
        void n;
      },
    });
  });
});
