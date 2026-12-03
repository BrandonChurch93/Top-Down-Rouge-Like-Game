// Sun-Priestess (game-plan/ENEMIES-elites.md l.262): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { half, prove } from './bed';

describe('Sun-Priestess (ENEMIES-elites.md l.262)', () => {
  it('Solar Standard: a neutral ring, then the link on the regulars it reaches', () => {
    prove({
      heading: 'Solar Standard, Sun-Priestess',
      rider: (n) => ({ x: n('reach_L'), y: 0 }),
      setup: (bed, n) => void bed.regular(half(n('reach_L')), 0),
      marks: () => 1,
      after: (bed, seen, n) => {
        expect(bed.links.length).toBe(1);
        expect(bed.links[0]!.targets.length).toBe(1);
        expect(bed.links[0]!.speedOnly).toBe(false);
        // The link lasts the card's duration from the strike's first tick.
        const at = bed.cards.findIndex((c) => c.heading === 'Solar Standard, Sun-Priestess');
        expect(bed.links[0]!.until - seen.laid[0]!.liveAt).toBe(bed.cards[at]!.rally!.ticks);
        // "`Cooldown` 7.50 s after zone expires" (l.272): the cooldown counts from the link's end, not the recovery's.
        expect(seen.end).toBeLessThan(bed.links[0]!.until);
        expect(bed.bag().cds[at]).toBe(bed.links[0]!.until + bed.ctx.ticks(n('cooldown_s')));
      },
    });
  });
  it('Sunburst Split-Orb: one shot, then a pair that splits sideways where it stops', () => {
    prove({
      heading: 'Sunburst Split-Orb, Sun-Priestess',
      rider: (n) => ({ x: n('range_L'), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('travel_L')), y: 0 }, { x: n('travel_L'), y: half(n('split_L')) }, { x: n('travel_L'), y: -half(n('split_L')) }],
      misses: (n) => [{ x: -half(n('travel_L')), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid.map((l) => l.form)).toEqual(['shot', 'shot', 'shot']);
        expect(seen.laid.map((l) => l.cls)).toEqual(['Hit', 'Graze', 'Graze']);
        // The pair is laid as the orb stops, warns for the pause, then flies for its own time.
        expect(seen.laid[1]!.at).toBe(seen.laid[0]!.endAt);
        expect(seen.laid[1]!.liveAt - seen.laid[1]!.at).toBe(bed.ctx.ticks(n('pause_s')));
        expect(seen.laid[1]!.endAt - seen.laid[1]!.liveAt).toBe(bed.ctx.ticks(n('split_s')));
      },
    });
  });
});
