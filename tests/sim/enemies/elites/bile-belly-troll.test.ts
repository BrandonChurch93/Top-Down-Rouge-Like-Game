// Bile-Belly Troll (game-plan/ENEMIES-elites.md l.164): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, prove, runOut, start } from './bed';

describe('Bile-Belly Troll (ENEMIES-elites.md l.164)', () => {
  it('Acid Stampede: a lane, then the body travels it', () => {
    prove({
      heading: 'Acid Stampede, Bile-Belly Troll',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: half(n('reach_L')), y: n('reach_L') }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('rush');
        // The body went the lane's length along the locked bearing.
        expect(bed.e.pos.x).toBeCloseTo(n('reach_L'));
        expect(bed.e.pos.y).toBeCloseTo(0);
      },
    });
  });
  it('Belly Belch: a disk round his feet', () => {
    prove({
      heading: 'Belly Belch, Bile-Belly Troll',
      rider: (n) => ({ x: half(n('near_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }, { x: -half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: n('reach_L') + n('reach_L'), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('disk');
        void bed; void n;
      },
    });
  });
  it('Belly Belch hurts on its impact step alone: who comes into the disk after it is not hurt (l.188)', () => {
    const heading = 'Belly Belch, Bile-Belly Troll';
    const n = (key: string): number => eliteNumber(heading, key);
    const bed = makeEliteBed('Bile-Belly Troll');
    bed.rider(half(n('near_L')), 0);
    const spot = { x: half(n('reach_L')), y: 0 };
    const lit: number[] = [];
    const seen = runOut(bed, start(bed, heading), () => { if (bed.touched(spot)) lit.push(bed.state.clock.tick); });
    expect(lit).toEqual([seen.laid[0]!.liveAt]);
    // The body stands out the whole strike all the same.
    expect(seen.stages['strike']).toBe(bed.ctx.ticks(n('strike_s')));
    expect(seen.stages['strike']).toBeGreaterThan(lit.length);
  });
});
