// Ironclad Captain (game-plan/ENEMIES-elites.md l.32): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { isNeutralMarkKind, neutralMarkStrays } from '../../../../src/sim/contract/index';
import type { NeutralMarkKind } from '../../../../src/sim/contract/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, prove, start } from './bed';
import { ringPrintsAura } from './looks';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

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
  // The lead's order of Dec 5, 2026, 4:20 AM MT: "the Rally's footprint names its mark 'aura' through the
  // contract's own field". The plan: "No red danger mark. Broken warm bone-gold circle, radius 3.00 L, expands
  // ... under all danger marks for 0.90 s" (l.43); "broken bone-gold aura ring locks at 3.00 L" (l.44);
  // "Bone-gold aura 3.00 L, 0.90 s, buff" (l.568); the base's "None; broken neutral aura"
  // (ENEMIES-behaviours.md l.784, l.785). The contract (R71, src/sim/contract/types.ts, NEUTRAL_MARK_KINDS):
  // "'aura': a broken neutral aura about a body (... ENEMIES-elites.md l.568, the Captain's rally aura)"; "a
  // neutral kind stands only on a hazard that has an effect"; "the maker of a hazard with an effect writes
  // `mark` with one of these words and the shape that is drawn".
  it('Shield-Wall Rally: the ring of its tell prints the contract\'s neutral mark `aura`, the ring as it lies, from the tell\'s first tick to its last, on a hazard that hurts nobody (l.43, l.44, l.568; R71)', () => {
    const heading = 'Shield-Wall Rally, Ironclad Captain';
    const n = (key: string): number => eliteNumber(heading, key);
    const AURA: NeutralMarkKind = 'aura';
    const bed = makeEliteBed('Ironclad Captain');
    bed.rider(n('reach_L'), 0);
    bed.regular(half(n('reach_L')), 0);
    start(bed, heading);
    const tellAt = bed.state.clock.tick;
    const rings = bed.hazards();
    expect(rings).toHaveLength(1);
    const ring = rings[0]!;
    // The hazard that never hurts, as it was: the card's ring about his feet, in its tell.
    expect(ring).toMatchObject({ phase: 'tell', effect: 'none', raw: 0, tellAt });
    expect(ring.shape).toEqual({ kind: 'circle', x: bed.e.pos.x, y: bed.e.pos.y, r: n('reach_L') });
    expect(ring.liveAt - tellAt).toBe(bed.ctx.ticks(n('tell_s')));
    // Its printed footprint: the word, the shape that is drawn (a copy of its own, not the same object), the
    // tick it shows from.
    expect(ring.mark).toEqual({ kind: AURA, shape: ring.shape, from: tellAt });
    expect(ring.mark!.shape).not.toBe(ring.shape);
    expect(isNeutralMarkKind(ring.mark!.kind)).toBe(true);
    expect(neutralMarkStrays(ring)).toBe(false);
    // To the tell's last tick the word and the shape stand as written.
    bed.step(ring.liveAt - tellAt - 1);
    expect(bed.state.clock.tick).toBe(ring.liveAt - 1);
    const last = bed.hazards().find((h) => h.id === ring.id);
    expect(last?.phase).toBe('tell');
    expect(last?.mark).toEqual({ kind: AURA, shape: last?.shape, from: tellAt });
  });
  // The lead's ruling of Dec 5, 2026, 6:15 AM MT: "for a cast of the kind aura the rules hand the mark a live
  // length of the cards Strike (the Rally 0.20 s, 12 steps; each other aura by its own card), so the locked ring
  // stands through the strike; today with live 0 it stands one step". The plan: "W3 lifts visor chin and
  // strikes shield boss once as broken bone-gold aura ring locks at 3.00 L" (l.44); "**Strike**: 0.20 s, zero
  // direct damage" (l.45).
  it('Shield-Wall Rally: the locked ring stands through the Strike, live for the card\'s own Strike time and no longer, and hurts nobody inside it (l.44, l.45; R71)', () => {
    ringPrintsAura('Shield-Wall Rally, Ironclad Captain', 'aura');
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
