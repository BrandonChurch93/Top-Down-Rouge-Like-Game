// Judicator of the Gate (game-plan/ENEMIES-elites.md l.496): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { half, prove } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('Judicator of the Gate (ENEMIES-elites.md l.496)', () => {
  it('Cardinal Bastion March: a lane, then the body travels it', () => {
    prove({
      heading: 'Cardinal Bastion March, Judicator of the Gate',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: half(n('axis_L')) }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: half(n('reach_L')), y: n('reach_L') }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('rush');
        // The body went the lane's length along the locked bearing.
        expect(bed.e.pos.x).toBeCloseTo(n('reach_L'));
        expect(bed.e.pos.y).toBeCloseTo(0);
        // The march runs down the cardinal axis, not at the rider, who stood off it.
        expect(bed.keys().dx).toBe(1);
        expect(bed.keys().dy).toBe(0);
      },
    });
  });
  it('Judgement Halberd-Cross: four arms on the cardinal ways, one Heavy between them', () => {
    prove({
      heading: 'Judgement Halberd-Cross, Judicator of the Gate',
      rider: (n) => ({ x: half(n('range_L')), y: half(n('range_L')) }),
      marks: (_n, card) => card.acts[0]!.marks.length,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }, { x: 0, y: half(n('reach_L')) }, { x: -half(n('reach_L')), y: 0 }, { x: 0, y: -half(n('reach_L')) }],
      misses: (n) => [{ x: half(n('reach_L')), y: half(n('reach_L')) }, { x: -half(n('reach_L')), y: half(n('reach_L')) }],
      after: (bed, seen, n) => {
        expect(seen.laid.every((l) => l.form === 'strip' && l.group === 1 && l.cls === 'Heavy')).toBe(true);
        // The guard is down in this card's recovery (l.522) and up again after it.
        expect(bed.bag().guard).toBe('up');
        void n;
      },
    });
  });
});
