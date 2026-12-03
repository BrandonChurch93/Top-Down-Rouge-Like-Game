// Coven Mire-Witch (game-plan/ENEMIES-elites.md l.196): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { half, prove } from './bed';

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
