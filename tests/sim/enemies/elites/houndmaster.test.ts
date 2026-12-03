// Houndmaster (game-plan/ENEMIES-elites.md l.64): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { half, prove } from './bed';

describe('Houndmaster (ENEMIES-elites.md l.64)', () => {
  it('Kennel Call: a neutral circle a child, then the births through the host', () => {
    prove({
      heading: 'Kennel Call, Houndmaster',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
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
  it('Chain-Collar Lash: a lane; the feet stay and the head sweeps it', () => {
    prove({
      heading: 'Chain-Collar Lash, Houndmaster',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }, { x: n('reach_L'), y: 0 }],
      misses: (n) => [{ x: half(n('reach_L')), y: n('reach_L') }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('lash');
        // The feet stay through the card; once it is over he backs off to his band (l.67), which bands.test.ts measures.
        expect(seen.stood).toEqual({ x: 0, y: 0 });
        void bed;
        void n;
      },
    });
  });
});
