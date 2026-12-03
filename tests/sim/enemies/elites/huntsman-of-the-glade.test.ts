// Huntsman of the Glade (game-plan/ENEMIES-elites.md l.428): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { half, prove } from './bed';

describe('Huntsman of the Glade (ENEMIES-elites.md l.428)', () => {
  it('Glamour Spear-Vault: a lane, then the body travels it', () => {
    prove({
      heading: 'Glamour Spear-Vault, Huntsman of the Glade',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: half(n('reach_L')), y: n('reach_L') }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('rush');
        // The body went the lane's length along the locked bearing.
        expect(bed.e.pos.x).toBeCloseTo(n('reach_L'));
        expect(bed.e.pos.y).toBeCloseTo(0);
      },
    });
  });
  it('Chain-Snare Orbit: a ring round him, the inside safe', () => {
    prove({
      heading: 'Chain-Snare Orbit, Huntsman of the Glade',
      rider: (n) => ({ x: half(n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('inner_L') + n('reach_L')), y: 0 }, { x: -half(n('inner_L') + n('reach_L')), y: 0 }, { x: 0, y: half(n('inner_L') + n('reach_L')) }],
      misses: (n) => [{ x: half(n('inner_L')), y: 0 }, { x: 0, y: 0 }, { x: n('reach_L') + n('reach_L'), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('donut');
        void bed; void n;
      },
    });
  });
});
