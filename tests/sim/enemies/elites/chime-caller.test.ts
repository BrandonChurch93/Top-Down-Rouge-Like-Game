// Chime Caller (game-plan/ENEMIES-elites.md l.529): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, prove, runOut, start } from './bed';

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
  it('Harmonic Cadence refreshes its links once, on the bodies it linked that live, to the same end; a Caller that left refreshes none (l.554)', () => {
    const heading = 'Harmonic Cadence, Chime Caller';
    const n = (key: string): number => eliteNumber(heading, key);
    const lay = (): { bed: ReturnType<typeof makeEliteBed>; s1: number; kept: number; lost: number } => {
      const bed = makeEliteBed('Chime Caller');
      bed.rider(n('reach_L'), 0);
      const kept = bed.regular(half(n('reach_L')), 0);
      const lost = bed.regular(-half(n('reach_L')), 0);
      const at = start(bed, heading);
      const seen = runOut(bed, at);
      expect(bed.links.length).toBe(1);
      expect(bed.links[0]!.targets.length).toBe(2);
      // One of the two falls before the pulse.
      lost.gone = true;
      return { bed, s1: seen.laid[0]!.liveAt, kept: kept.id, lost: lost.id };
    };
    const { bed, s1, kept } = lay();
    const pulse = s1 + bed.ctx.ticks(n('refresh_s'));
    expect(pulse).toBeGreaterThan(bed.state.clock.tick);
    bed.step(pulse - bed.state.clock.tick - 1);
    expect(bed.links.length).toBe(1);
    bed.step();
    expect(bed.state.clock.tick).toBe(pulse);
    expect(bed.links.length).toBe(2);
    expect(bed.links[1]!.targets).toEqual([kept]);
    expect(bed.links[1]!.until).toBe(bed.links[0]!.until);
    expect(bed.links[1]!.speedOnly).toBe(false);
    // One pulse only: none follows for as long again.
    bed.step(bed.ctx.ticks(n('refresh_s')));
    expect(bed.links.length).toBe(2);
    // A Caller that leaves before its pulse sends none.
    const gone = lay();
    elites.leave(gone.bed.state, gone.bed.ctx, gone.bed.e);
    gone.bed.step(gone.bed.ctx.ticks(n('refresh_s')));
    expect(gone.bed.links.length).toBe(1);
    // A Caller held for a while sends its pulse that much later (l.20: a freeze pauses all its clocks).
    const held = lay();
    const wait = held.bed.ctx.ticks(n('strike_s'));
    held.bed.e.stunUntil = held.bed.state.clock.tick + 1 + wait;
    held.bed.step(held.s1 + held.bed.ctx.ticks(n('refresh_s')) + wait - held.bed.state.clock.tick - 1);
    expect(held.bed.links.length).toBe(1);
    held.bed.step();
    expect(held.bed.links.length).toBe(2);
  });
});
