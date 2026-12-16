// Brimstone Warlock (game-plan/ENEMIES-elites.md l.394): one test a card. It reads, it lays its tell, it hurts where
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

describe('Brimstone Warlock (ENEMIES-elites.md l.394)', () => {
  it('Tri-Orb Barrage: three shots, one after another, each its own Hit', () => {
    prove({
      heading: 'Tri-Orb Barrage, Brimstone Warlock',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: (_n, card) => card.acts[0]!.marks.length,
      hits: (n) => [{ x: half(n('travel_L')), y: 0 }],
      misses: (n) => [{ x: 0, y: half(n('travel_L')) }],
      after: (bed, seen, n) => {
        expect(seen.laid.map((l) => l.form)).toEqual(['shot', 'shot', 'shot']);
        expect(seen.laid.every((l) => l.group === 0 && l.cls === 'Hit')).toBe(true);
        expect(seen.laid.map((l) => l.liveAt - l.at)).toEqual([bed.ctx.ticks(n('tell_s')), bed.ctx.ticks(n('tell2_s')), bed.ctx.ticks(n('tell3_s'))]);
        // The next orb's tell starts the card's gap after the launch; the recovery counts from the third launch.
        expect(seen.laid[1]!.at - seen.laid[0]!.liveAt).toBe(bed.ctx.ticks(n('gap_s')));
        expect(seen.laid[2]!.at - seen.laid[1]!.liveAt).toBe(bed.ctx.ticks(n('gap_s')));
        expect(seen.end - seen.laid[2]!.liveAt).toBe(bed.ctx.ticks(n('recovery_s')));
      },
    });
  });
  it('Cinder Muster: a neutral circle a child, then the births through the host', () => {
    prove({
      heading: 'Cinder Muster, Brimstone Warlock',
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
  // "No red danger mark. One neutral broken ash-swirl spawn circle per clamped Ash Thrall (1 to 3 circles,
  // radius 0.35 L), rotating inward for 1.10 s" (l.416). The lead's ruling of Dec 5, 2026, 5:55 AM MT: "The
  // summons' circles carry the contract's 'spot'" (R71; ENEMIES-behaviours.md l.378; l.21).
  it('Cinder Muster: every circle of its tell prints the contract\'s neutral mark `spot`, one an Ash Thrall told, from the tell\'s first tick to its last (l.416, l.21; R71)', () => {
    summonPrintsSpots('Cinder Muster, Brimstone Warlock');
  });
});
