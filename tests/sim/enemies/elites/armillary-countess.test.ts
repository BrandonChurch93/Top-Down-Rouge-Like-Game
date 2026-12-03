// Armillary Countess (game-plan/ENEMIES-elites.md l.461): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { half, polar, prove } from './bed';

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
        expect(seen.laid.find((l) => l.harm)!.cls).toBe('Graze');
        expect(bed.children.length).toBe(n('batch'));
        // Every child rises inside the ring.
        for (const c of bed.children) expect(Math.hypot(c.pos.x - n('ahead_L'), c.pos.y)).toBeLessThanOrEqual(n('reach_L'));
      },
    });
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
