// Armillary Countess (game-plan/ENEMIES-elites.md l.461): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { isNeutralMarkKind } from '../../../../src/sim/contract/index';
import { half, polar, prove } from './bed';
import { summonPrintsSpots } from './looks';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('Armillary Countess (ENEMIES-elites.md l.461)', () => {
  it('Fairy Ring Snare: a disk ahead of her and a circle a child inside it', () => {
    prove({
      heading: 'Fairy Ring Snare, Armillary Countess',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: (n) => n('batch') + 1,
      hits: (n) => [{ x: n('ahead_L'), y: 0 }, { x: n('ahead_L'), y: half(n('reach_L')) }],
      misses: (n) => [{ x: n('ahead_L') + n('reach_L') + n('reach_L'), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid.filter((l) => l.harm).map((l) => l.form)).toEqual(['disk']);
        const snap = seen.laid.find((l) => l.harm)!;
        expect(snap.cls).toBe('Graze');
        expect(snap.endAt - snap.liveAt, 'safe to ride back in after the S1 snap').toBe(1);
        expect(bed.children.length).toBe(n('batch'));
        // Every child rises inside the ring.
        for (const c of bed.children) expect(Math.hypot(c.pos.x - n('ahead_L'), c.pos.y)).toBeLessThanOrEqual(n('reach_L'));
      },
    });
  });
  // "Landing ring FX6-7, 1.20 s (constant per LR50), fixed 1.40 L radius with advancing inward crimson fill,
  // plus one neutral broken spawn circle per clamped Redcap (1 to 3 circles, 0.35 L radius each)" (l.473). The
  // lead's ruling of Dec 5, 2026, 5:55 AM MT: "The summons' circles carry the contract's 'spot'" (R71;
  // ENEMIES-behaviours.md l.378; l.21). The ring that hurts is a danger mark and carries no neutral word.
  it('Fairy Ring Snare: the circles inside her ring print the contract\'s neutral mark `spot`, one a Redcap told, and the ring that hurts prints no neutral word (l.473, l.21; R71)', () => {
    const t = summonPrintsSpots('Fairy Ring Snare, Armillary Countess');
    const harm = t.marks.filter((h) => h.effect === undefined);
    expect(harm).toHaveLength(1);
    expect(harm[0]!.mark === undefined || !isNeutralMarkKind(harm[0]!.mark.kind)).toBe(true);
  });
  it('Armillary Ring-Volley: four shots in two pairs round an open arch on the rider', () => {
    prove({
      heading: 'Armillary Ring-Volley, Armillary Countess',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: (_n, card) => card.acts[0]!.marks.length,
      hits: (n) => [polar(half(n('travel_L')), n('inner_deg')), polar(half(n('travel_L')), -n('outer_deg'))],
      misses: (n) => [{ x: half(n('travel_L')), y: 0 }, { x: half(n('rangeFrom_L') + n('range_L')), y: 0 }, { x: -half(n('travel_L')), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid.every((l) => l.form === 'shot' && l.group === 1 && l.cls === 'Hit')).toBe(true);
        void bed; void n;
      },
    });
  });
});
