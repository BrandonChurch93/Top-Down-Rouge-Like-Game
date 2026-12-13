// Dread Champion (game-plan/ENEMIES-elites.md l.362): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { half, polar, prove } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('Dread Champion (ENEMIES-elites.md l.362)', () => {
  it('Twin-Blade Rush: a lane, then the body travels it', () => {
    prove({
      heading: 'Twin-Blade Rush, Dread Champion',
      rider: (n) => ({ x: n('range_L'), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: half(n('reach_L')), y: n('reach_L') }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('rush');
        // The rider is within the link's reach at the stop: the rush pivots into X-Cleave Finish, and both cards cool from its end.
        expect(seen.laid.map((l) => l.form)).toEqual(['rush', 'cone', 'cone']);
        expect(seen.laid[1]!.at - seen.laid[0]!.endAt).toBe(bed.ctx.ticks(n('pivot_s')));
        expect(bed.bag().cds[1]).toBe(seen.end + bed.cards[1]!.cooldown);
      },
    });
  });
  it('X-Cleave Finish: two cones, one to each side of his front, one Heavy between them', () => {
    prove({
      heading: 'X-Cleave Finish, Dread Champion',
      rider: (n) => ({ x: n('range_L'), y: 0 }),
      marks: (_n, card) => card.acts[0]!.marks.length,
      hits: (n) => [polar(half(n('reach_L')), half(n('near_deg') + n('far_deg'))), polar(half(n('reach_L')), -half(n('near_deg') + n('far_deg')))],
      misses: (n) => [{ x: -half(n('reach_L')), y: 0 }, { x: -half(n('reach_L')), y: half(n('reach_L')) }],
      after: (bed, seen, n) => {
        expect(seen.laid.every((l) => l.form === 'cone' && l.group === 1 && l.cls === 'Heavy')).toBe(true);
        void bed; void n;
      },
    });
  });
});
