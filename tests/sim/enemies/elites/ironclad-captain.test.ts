// Ironclad Captain (game-plan/ENEMIES-elites.md l.32): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { half, prove } from './bed';

describe('Ironclad Captain (ENEMIES-elites.md l.32)', () => {
  it('Shield-Wall Rally: a neutral ring, then the link on the regulars it reaches', () => {
    prove({
      heading: 'Shield-Wall Rally, Ironclad Captain',
      rider: (n) => ({ x: n('reach_L'), y: 0 }),
      setup: (bed, n) => void bed.regular(half(n('reach_L')), 0),
      marks: () => 1,
      after: (bed, seen) => {
        expect(bed.links.length).toBe(1);
        expect(bed.links[0]!.targets.length).toBe(1);
        expect(bed.links[0]!.speedOnly).toBe(false);
        // The link lasts the card's duration from the strike's first tick.
        expect(bed.links[0]!.until - seen.laid[0]!.liveAt).toBe(bed.cards.find((c) => c.heading === 'Shield-Wall Rally, Ironclad Captain')!.rally!.ticks);
      },
    });
  });
  it('Heavy Cleave: a cone at his feet', () => {
    prove({
      heading: 'Heavy Cleave, Ironclad Captain',
      rider: (n) => ({ x: half(n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: -half(n('reach_L')), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('cone');
        expect(seen.laid[0]!.cls).toBe('Heavy');
        // "Active Shield-Wall Rally links snap immediately" (l.57): once, on the tick the recovery begins.
        expect(bed.unlinks).toEqual([{ by: bed.e.id, tick: seen.laid[0]!.endAt }]);
        void n;
      },
    });
  });
});
