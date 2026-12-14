// Coven Mire-Witch (game-plan/ENEMIES-elites.md l.196): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { half, prove } from './bed';
import { ringPrintsAura, summonPrintsSpots } from './looks';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('Coven Mire-Witch (ENEMIES-elites.md l.196)', () => {
  it('Drowned Toll: a neutral aura and a circle a child, then the births and the link', () => {
    prove({
      heading: 'Drowned Toll, Coven Mire-Witch',
      rider: (n) => ({ x: n('range_L'), y: 0 }),
      setup: (bed, n) => void bed.regular(half(n('reach_L')), 0),
      marks: (n) => n('batch') + 1,
      after: (bed, seen, n) => {
        expect(bed.children.length).toBe(n('batch'));
        expect(bed.links.length).toBe(1);
        expect(bed.links[0]!.speedOnly).toBe(false);
        expect(bed.links[0]!.until - seen.laid[0]!.liveAt).toBe(bed.ctx.ticks(n('duration_s')));
      },
    });
  });
  // "No red danger mark. Up to 3 neutral broken mud-ripple spawn circles (0.35 L radius) plus one broken
  // bone-green aura circle (3.00 L radius) for 1.20 s" (l.207). The lead's ruling of Dec 5, 2026, 5:55 AM MT:
  // "The summons' circles carry the contract's 'spot' ... with the two auras (LA3 Drowned Toll, LA8 Harmonic
  // Cadence)" (R71: 'spot', "a neutral broken circle where a body will stand"; 'aura', "a broken neutral aura
  // about a body").
  it('Drowned Toll: the circles of its tell print the contract\'s neutral mark `spot`, one a child told, and no other mark does (l.207, l.21; R71)', () => {
    summonPrintsSpots('Drowned Toll, Coven Mire-Witch');
  });
  it('Drowned Toll: the ring about her raft prints the contract\'s neutral mark `aura.toll`, the ring as it lies, from the tell\'s first tick to its last, stands locked through the Strike, and no circle of a child does (l.207; R71; the lead, 6:15 AM)', () => {
    const { t, ring } = ringPrintsAura('Drowned Toll, Coven Mire-Witch', 'aura.toll');
    for (const h of t.marks) if (h !== ring) expect(h.mark?.kind).not.toBe(ring.mark!.kind);
  });
  it('Mire Grasp: two remote disks ahead of the rider, one after the other', () => {
    prove({
      heading: 'Mire Grasp, Coven Mire-Witch',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: (_n, card) => card.acts[0]!.marks.length,
      hits: (n) => [{ x: half(n('rangeFrom_L') + n('range_L')) + n('ahead_L'), y: 0 }, { x: half(n('rangeFrom_L') + n('range_L')) + n('ahead2_L') + half(n('reach_L')), y: 0 }],
      misses: () => [{ x: 0, y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid.map((l) => l.form)).toEqual(['disk', 'disk']);
        // The rings pulse at their own tell times, each for the card's beat.
        expect(seen.laid.map((l) => l.liveAt - l.at)).toEqual([bed.ctx.ticks(n('tell_s')), bed.ctx.ticks(n('tell2_s'))]);
        expect(seen.laid.map((l) => l.endAt - l.liveAt)).toEqual([bed.ctx.ticks(n('strike_s')), bed.ctx.ticks(n('strike_s'))]);
      },
    });
  });
});
