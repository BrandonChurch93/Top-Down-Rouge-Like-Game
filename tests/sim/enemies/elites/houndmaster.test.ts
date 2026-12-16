// Houndmaster (game-plan/ENEMIES-elites.md l.64): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { half, prove } from './bed';
import { summonPrintsSpots } from './looks';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('Houndmaster (ENEMIES-elites.md l.64)', () => {
  it('Kennel Call: a neutral circle a child, then the births through the host', () => {
    prove({
      heading: 'Kennel Call, Houndmaster',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: (n) => n('batch'),
      after: (bed, seen, n) => {
        expect(bed.children.length).toBe(n('batch'));
        expect(bed.bag().adds.length).toBe(n('batch'));
        // Every child stands on a marked site, no nearer the rider than the card's clearance.
        for (const c of bed.children) expect(Math.hypot(c.pos.x - bed.state.rider.pos.x, c.pos.y - bed.state.rider.pos.y)).toBeGreaterThanOrEqual(n('clear_L'));
        expect(seen.laid.every((l) => l.form === 'mark')).toBe(true);
      },
    });
  });
  // "No red danger mark. One neutral broken spawn circle per clamped hound (1 to 3 circles, radius 0.35 L each),
  // rotating inward for 1.15 s" (l.75). The lead's ruling of Dec 5, 2026, 5:55 AM MT: "The summons' circles
  // carry the contract's 'spot'" (R71; ENEMIES-behaviours.md l.378, "neutral broken circles"; l.21).
  it('Kennel Call: every circle of its tell prints the contract\'s neutral mark `spot`, one a hound told, from the tell\'s first tick to its last (l.75, l.21; R71)', () => {
    summonPrintsSpots('Kennel Call, Houndmaster');
  });
  it('Chain-Collar Lash: a lane; the feet stay and the head sweeps it', () => {
    prove({
      heading: 'Chain-Collar Lash, Houndmaster',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }, { x: n('reach_L'), y: 0 }],
      misses: (n) => [{ x: half(n('reach_L')), y: n('reach_L') }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('lash');
        // The feet stay through the card; once it is over he backs off to his band (l.67), which bands.test.ts measures.
        expect(seen.stood).toEqual({ x: 0, y: 0 });
        void bed;
        void n;
      },
    });
  });
});
