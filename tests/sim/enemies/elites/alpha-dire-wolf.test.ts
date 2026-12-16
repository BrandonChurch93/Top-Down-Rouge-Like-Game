// Alpha Dire Wolf (game-plan/ENEMIES-elites.md l.98): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { half, prove } from './bed';
import { ringPrintsAura } from './looks';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('Alpha Dire Wolf (ENEMIES-elites.md l.98)', () => {
  it('Triple Briar Lunge: a lane, then the body travels it', () => {
    prove({
      heading: 'Triple Briar Lunge, Alpha Dire Wolf',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: half(n('reach_L')), y: n('reach_L') }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('rush');
        // Three lunges, each with its own lane and its own tell, the rider still in range before each.
        // And at the last one's stop its Briar Snag (l.111; ./patches.test.ts).
        expect(seen.laid.map((l) => l.form)).toEqual(['rush', 'rush', 'rush', 'patch']);
        expect(seen.laid.filter((l) => l.form === 'rush').map((l) => l.liveAt - l.at)).toEqual([bed.ctx.ticks(n('tell_s')), bed.ctx.ticks(n('tell2_s')), bed.ctx.ticks(n('tell3_s'))]);
        // A pivot between two lunges, the full recovery after the last.
        expect(seen.laid[1]!.at - seen.laid[0]!.endAt).toBe(bed.ctx.ticks(n('pivot_s')));
        expect(seen.end - seen.laid[2]!.endAt).toBe(bed.ctx.ticks(n('recovery_s')));
      },
    });
  });
  it('Pack Snarl: a neutral ring, then the link on the regulars it reaches', () => {
    prove({
      heading: 'Pack Snarl, Alpha Dire Wolf',
      rider: (n) => ({ x: n('reach_L'), y: 0 }),
      setup: (bed, n) => void bed.regular(half(n('reach_L')), 0),
      marks: () => 1,
      after: (bed, seen) => {
        expect(bed.links.length).toBe(1);
        expect(bed.links[0]!.targets.length).toBe(1);
        expect(bed.links[0]!.speedOnly).toBe(true);
        // The link lasts the card's duration from the strike's first tick.
        expect(bed.links[0]!.until - seen.laid[0]!.liveAt).toBe(bed.cards.find((c) => c.heading === 'Pack Snarl, Alpha Dire Wolf')!.rally!.ticks);
      },
    });
  });
  // "Lasts `SnarlDuration` ... or until Alpha Dire Wolf dies" (l.122). The case above reads the link's time from
  // the card itself, so a card built with the time of another key passed it; here the time is the data's, by its key.
  it('Pack Snarl: the link lasts the data\'s `duration_s` from the Strike\'s first tick (l.122)', () => {
    prove({
      heading: 'Pack Snarl, Alpha Dire Wolf',
      rider: (n) => ({ x: n('reach_L'), y: 0 }),
      setup: (bed, n) => void bed.regular(half(n('reach_L')), 0),
      marks: () => 1,
      after: (bed, seen, n) => {
        expect(bed.links[0]!.until - seen.laid[0]!.liveAt).toBe(bed.ctx.ticks(n('duration_s')));
      },
    });
  });
  // "No red danger mark. Broken warm-ivory howl ring, radius 3.20 L, pulses outward with jagged fang-notches
  // for 0.80 s" (l.120); "plus howling ring and ally speed-streak overlay" (l.124). The lead's ruling of Dec 5,
  // 2026, 5:56 AM MT: "YES, your pick, both 'aura' ... each a broken ring that never hurts" (R71: 'aura', "a
  // broken neutral aura about a body"; ENEMIES-behaviours.md l.784, l.785, a rally's "broken neutral aura").
  // The fang notches are the painter's, by the card.
  it('Pack Snarl: the howl ring of its tell prints the contract\'s neutral mark `aura.howl`, the ring as it lies, from the tell\'s first tick to its last, and stands locked through the Strike (l.120, l.124; R71; the lead, 6:15 AM)', () => {
    ringPrintsAura('Pack Snarl, Alpha Dire Wolf', 'aura.howl');
  });
});
