// Elder Briar Witch (game-plan/ENEMIES-elites.md l.130): one test a card. It reads, it lays its tell, it hurts where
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

describe('Elder Briar Witch (ENEMIES-elites.md l.130)', () => {
  it('Crossed Hex-Wands: two shots that cross on the rider, one Hit between them', () => {
    prove({
      heading: 'Crossed Hex-Wands, Elder Briar Witch',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: (_n, card) => card.acts[0]!.marks.length,
      hits: (n) => [{ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }],
      misses: (n) => [{ x: -n('range_L'), y: 0 }, { x: 0, y: 0 }],
      after: (bed, seen, n) => {
        // Two bolts and, where they cross, her Hex-Cross Root Glyph (l.143; ./patches.test.ts).
        expect(seen.laid.map((l) => l.form)).toEqual(['shot', 'shot', 'patch']);
        expect(seen.laid.filter((l) => l.form === 'shot').every((l) => l.group === 1 && l.cls === 'Hit')).toBe(true);
        // Each flies for the card's travel time from the release.
        expect(seen.laid[0]!.endAt - seen.laid[0]!.liveAt).toBe(bed.ctx.ticks(n('travel_s')));
      },
    });
  });
  it('Briar Ring Call: a neutral circle a child, then the births through the host', () => {
    prove({
      heading: 'Briar Ring Call, Elder Briar Witch',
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
  // "No red danger mark. One neutral broken spawn circle per clamped thrall (1 to 3 circles, radius 0.35 L),
  // twisting inward with dry root lines for 1.15 s" (l.152). The lead's ruling of Dec 5, 2026, 5:55 AM MT:
  // "The summons' circles carry the contract's 'spot'" (R71; ENEMIES-behaviours.md l.378; l.21).
  it('Briar Ring Call: every circle of its tell prints the contract\'s neutral mark `spot`, one a thrall told, from the tell\'s first tick to its last (l.152, l.21; R71)', () => {
    summonPrintsSpots('Briar Ring Call, Elder Briar Witch');
  });
});
