// Chime Caller (game-plan/ENEMIES-elites.md l.529): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { half, prove } from './bed';

describe('Chime Caller (ENEMIES-elites.md l.529)', () => {
  it('Resonant Chime-Staff: an arc round the planted staff, open on the rider', () => {
    prove({
      heading: 'Resonant Chime-Staff, Chime Caller',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: n('plant_L') - half(n('reach_L')), y: 0 }, { x: n('plant_L'), y: half(n('reach_L')) }, { x: n('plant_L'), y: -half(n('reach_L')) }],
      misses: (n) => [{ x: n('plant_L') + half(n('reach_L')), y: 0 }, { x: n('plant_L') - n('reach_L') - n('reach_L'), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('arc');
        expect(seen.laid[0]!.cls).toBe('Hit');
        void bed; void n;
      },
    });
  });
  it('Harmonic Cadence: a neutral ring, then the link on the regulars it reaches', () => {
    prove({
      heading: 'Harmonic Cadence, Chime Caller',
      rider: (n) => ({ x: n('reach_L'), y: 0 }),
      setup: (bed, n) => void bed.regular(half(n('reach_L')), 0),
      marks: () => 1,
      after: (bed, seen) => {
        expect(bed.links.length).toBe(1);
        expect(bed.links[0]!.targets.length).toBe(1);
        expect(bed.links[0]!.speedOnly).toBe(false);
        // The link lasts the card's duration from the strike's first tick.
        expect(bed.links[0]!.until - seen.laid[0]!.liveAt).toBe(bed.cards.find((c) => c.heading === 'Harmonic Cadence, Chime Caller')!.rally!.ticks);
      },
    });
  });
});
