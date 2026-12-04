// R71 (the scene's form of Dec 3, 2026, 11:38 AM MT; the lead's order of 12:03 PM MT): the words of a
// hazard's printed footprint in three named lists, and the one rule of the neutral ones (types.ts,
// NEUTRAL_MARK_KINDS; marks.ts). No number is typed: each is read from the data or the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  DANGER_MARK_KINDS, HAZARD_EFFECTS, HAZARD_MARK_KINDS, NEUTRAL_MARK_KINDS, addHazard, isDangerMarkKind, isNeutralMarkKind, makeFixture,
  neutralMarkStrays,
} from '../../../src/sim/contract/index';
import type { Hazard, HazardEffect, HazardMark, HazardMarkKind } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** His body's radius: the size of a mark that is only a mark here. */
const BODY = settingNumber('rider_body_radius_L');

/** A hazard in its tell at the rider's place, with a mark of the word given (or no mark) and the effect given (or none). */
function hazard(kind?: HazardMarkKind, effect?: HazardEffect): Hazard {
  const f = makeFixture();
  const at = f.state.rider.pos;
  const tick = f.state.clock.tick;
  const shape = { kind: 'circle', x: at.x, y: at.y, r: BODY } as const;
  const h = addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'r71', class: 'Hit', phase: 'tell', shape, liveAt: tick + f.ctx.ticks(BODY), endAt: tick + f.ctx.ticks(BODY),
    once: true, own: {},
  });
  if (kind !== undefined) h.mark = { kind, shape, from: tick };
  if (effect !== undefined) h.effect = effect;
  return h;
}

describe('R71: the words of a hazard\'s printed footprint', () => {
  it('every word stands once: none, then the danger families, then the neutral ones, and no word in two lists', () => {
    expect(new Set(HAZARD_MARK_KINDS).size).toBe(HAZARD_MARK_KINDS.length);
    expect(HAZARD_MARK_KINDS).toEqual(['none', ...DANGER_MARK_KINDS, ...NEUTRAL_MARK_KINDS]);
    expect(HAZARD_MARK_KINDS.filter((kind) => kind !== 'none')).toEqual([...DANGER_MARK_KINDS, ...NEUTRAL_MARK_KINDS]);
  });

  it('the scene\'s four neutral words stand, and the type of HazardMark.kind takes each', () => {
    for (const kind of ['spark', 'aura', 'spot', 'bracket'] as const) {
      const mark: HazardMark = hazard(kind, HAZARD_EFFECTS[0]).mark!;
      expect(NEUTRAL_MARK_KINDS).toContain(mark.kind);
    }
    expect(NEUTRAL_MARK_KINDS.length).toBe(['spark', 'aura', 'spot', 'bracket'].length);
  });

  it('a word is a danger family, a neutral family or none, and never two of them', () => {
    for (const kind of HAZARD_MARK_KINDS) {
      const said = [kind === 'none', isDangerMarkKind(kind), isNeutralMarkKind(kind)];
      expect([kind, said.filter((yes) => yes).length]).toEqual([kind, 1]);
    }
    for (const kind of DANGER_MARK_KINDS) expect([kind, isDangerMarkKind(kind)]).toEqual([kind, true]);
    for (const kind of NEUTRAL_MARK_KINDS) expect([kind, isNeutralMarkKind(kind)]).toEqual([kind, true]);
  });
});

describe('R71: a neutral kind stands only on a hazard that has an effect', () => {
  it('a neutral word on a hazard with any effect of the list keeps the rule', () => {
    for (const kind of NEUTRAL_MARK_KINDS) for (const effect of HAZARD_EFFECTS) expect([kind, effect, neutralMarkStrays(hazard(kind, effect))]).toEqual([kind, effect, false]);
  });

  it('a neutral word on a hazard with no effect breaks it: that hazard could hurt under a mark that says it cannot', () => {
    for (const kind of NEUTRAL_MARK_KINDS) expect([kind, neutralMarkStrays(hazard(kind))]).toEqual([kind, true]);
  });

  it('no mark, the word none and every danger family keep it, with an effect or without one', () => {
    expect(neutralMarkStrays(hazard())).toBe(false);
    for (const effect of HAZARD_EFFECTS) expect([effect, neutralMarkStrays(hazard(undefined, effect))]).toEqual([effect, false]);
    for (const kind of ['none', ...DANGER_MARK_KINDS] as const) {
      expect([kind, neutralMarkStrays(hazard(kind))]).toEqual([kind, false]);
      for (const effect of HAZARD_EFFECTS) expect([kind, effect, neutralMarkStrays(hazard(kind, effect))]).toEqual([kind, effect, false]);
    }
  });

  it('the rule follows the hazard as it stands: an effect written later mends it, an effect taken off breaks it', () => {
    const h = hazard(NEUTRAL_MARK_KINDS[0]);
    expect(neutralMarkStrays(h)).toBe(true);
    h.effect = HAZARD_EFFECTS[0];
    expect(neutralMarkStrays(h)).toBe(false);
    delete h.effect;
    expect(neutralMarkStrays(h)).toBe(true);
  });
});
