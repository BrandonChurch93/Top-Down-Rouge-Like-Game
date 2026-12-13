// Blizzard Caller (game-plan/ENEMIES-elites.md l.328): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { half, polar, prove } from './bed';
import { summonPrintsSpots } from './looks';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('Blizzard Caller (ENEMIES-elites.md l.328)', () => {
  it('Crystal Hail Fan: a fan of shots over the half turn ahead, one Hit between them', () => {
    prove({
      heading: 'Crystal Hail Fan, Blizzard Caller',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: (n) => n('span_deg') / n('step_deg') + 1,
      hits: (n) => [{ x: half(n('travel_L')), y: 0 }, { x: 0, y: half(n('travel_L')) }, { x: 0, y: -half(n('travel_L')) }, polar(half(n('travel_L')), n('step_deg'))],
      misses: (n) => [{ x: -half(n('travel_L')), y: 0 }, polar(half(n('travel_L')), half(n('step_deg')))],
      after: (bed, seen, n) => {
        expect(seen.laid.length).toBe(n('span_deg') / n('step_deg') + 1);
        expect(seen.laid.every((l) => l.form === 'shot' && l.group === 1 && l.cls === 'Hit')).toBe(true);
        void bed;
      },
    });
  });
  it('Drift Summon: a neutral circle a child, then the births through the host', () => {
    prove({
      heading: 'Drift Summon, Blizzard Caller',
      rider: (n) => ({ x: n('range_L'), y: 0 }),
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
  // "No red danger mark. One neutral broken snow-swirl spawn circle per clamped Draugr (1 to 3 circles, radius
  // 0.35 L), turning inward for 1.15 s" (l.350). The lead's ruling of Dec 5, 2026, 5:55 AM MT: "The summons'
  // circles carry the contract's 'spot'" (R71; ENEMIES-behaviours.md l.378; l.21).
  it('Drift Summon: every circle of its tell prints the contract\'s neutral mark `spot`, one a Draugr told, from the tell\'s first tick to its last (l.350, l.21; R71)', () => {
    summonPrintsSpots('Drift Summon, Blizzard Caller');
  });
});
