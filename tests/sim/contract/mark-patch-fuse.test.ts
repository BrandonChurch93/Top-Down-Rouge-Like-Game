// Two words more of a hazard's printed footprint, `patch` and `fuse` (the lead's rulings of Dec 5, 2026, 4:45
// and 5:11 AM MT; the scene's builder's sentences of 6:06 and 6:23 AM MT: "`patch`: a word the MAKER of a
// hazard writes (Hazard.mark.kind)"; "`fuse` (the Great Barrel's Landing ring, ENEMIES-bosses.md l.409)").
// The maker writes the word, so it is a word of the rules' list first: the bed holds every hazard of every
// ride to HAZARD_MARK_KINDS. No number is typed: each is read from the data or the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  DANGER_MARK_KINDS, HAZARD_EFFECTS, HAZARD_MARK_KINDS, NEUTRAL_MARK_KINDS, addHazard, hashState, isDangerMarkKind, isNeutralMarkKind,
  makeFixture, neutralMarkStrays,
} from '../../../src/sim/contract/index';
import type { Hazard, HazardEffect, HazardMarkKind, State } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** His body's radius: the size of a mark that is only a mark here. */
const BODY = settingNumber('rider_body_radius_L');
/** The two words as a maker writes them: a word of no list is not one (held below, and by tsc where it is one). */
const NEW: readonly string[] = ['patch', 'fuse'];
const DANGER: readonly string[] = DANGER_MARK_KINDS;
const NEUTRAL: readonly string[] = NEUTRAL_MARK_KINDS;
const WORDS: readonly string[] = HAZARD_MARK_KINDS;

/** A hazard in its tell at the rider's place, with a mark of the word given and the effect given (or none). Its attack is one name under every word: the word is the mark's alone. */
function lay(state: State, word: string, effect?: HazardEffect): Hazard {
  const f = makeFixture();
  const at = state.rider.pos;
  const tick = state.clock.tick;
  const shape = { kind: 'circle', x: at.x, y: at.y, r: BODY } as const;
  const h = addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'laid', class: 'Hit', phase: 'tell', shape, liveAt: tick + f.ctx.ticks(BODY), endAt: tick + f.ctx.ticks(BODY),
    once: true, own: {},
  });
  h.mark = { kind: word as HazardMarkKind, shape, from: tick };
  if (effect !== undefined) h.effect = effect;
  return h;
}

describe('`patch` and `fuse`: two words of a hazard\'s printed footprint that its maker writes', () => {
  it('each is a word of the rules\' list, once, among the danger families and not among the neutral ones', () => {
    for (const word of NEW) {
      expect([word, WORDS.filter((w) => w === word).length]).toEqual([word, 1]);
      expect([word, DANGER.includes(word), NEUTRAL.includes(word)]).toEqual([word, true, false]);
      expect([word, isDangerMarkKind(word as HazardMarkKind), isNeutralMarkKind(word as HazardMarkKind)]).toEqual([word, true, false]);
    }
  });

  it('the words that stood before stand where they stood: the two come after them in the danger list, side by side (a later word comes after the two)', () => {
    const at = DANGER.indexOf(NEW[0]!);
    expect(at).toBeGreaterThan(-1);
    expect(DANGER.slice(at, at + NEW.length)).toEqual(NEW);
    expect(DANGER.slice(0, at).filter((w) => NEW.includes(w))).toEqual([]);
    for (const before of ['cone', 'lane', 'ring', 'boltLine', 'fissure', 'clamp', 'stampede']) expect([before, DANGER.indexOf(before) < at]).toEqual([before, true]);
  });

  it('a patch that slows carries its word beside an effect and breaks no rule of the neutral marks; so does one that hurts', () => {
    for (const word of NEW) {
      for (const effect of [undefined, ...HAZARD_EFFECTS]) {
        const { state } = makeFixture();
        expect([word, effect, neutralMarkStrays(lay(state, word, effect))]).toEqual([word, effect, false]);
      }
    }
  });

  it('the word says the footprint, not how it lands: once or staying, with a group or alone, a patch is no stray', () => {
    for (const once of [true, false]) {
      for (const grouped of [true, false]) {
        const { state } = makeFixture();
        const h = lay(state, 'patch');
        h.once = once;
        if (!once) h.again = 'overlap';
        if (grouped) h.group = h.id;
        expect([once, grouped, isDangerMarkKind(h.mark!.kind), neutralMarkStrays(h)]).toEqual([once, grouped, true, false]);
      }
    }
  });

  it('the word is state: the hash moves with it, and one word is not the other', () => {
    const hashes = ['none', ...NEW].map((word) => {
      const { state } = makeFixture();
      lay(state, word);
      return hashState(state);
    });
    expect(new Set(hashes).size).toBe(hashes.length);
  });
});
