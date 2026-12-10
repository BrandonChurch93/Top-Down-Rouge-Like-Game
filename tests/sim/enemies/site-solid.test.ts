// The lead's ruling of Dec 3, 2026, 11:34 AM MT: "a hazard with effect `solid`, in its tell or live, bars a
// new rule's site whether or not it carries own.rule". Contract 3B's 'solid' is ground that will stand, or
// stands, as a solid (src/sim/contract/types.ts, Hazard.effect); game-plan/ENEMIES-behaviours.md l.519: a
// rule's effect is laid "clear of current marks and solids". The lengths here are the test's own geometry,
// parts of the view; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { HAZARD_EFFECTS, addHazard } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardEffect, State } from '../../../src/sim/contract/index';
import { siteFree } from '../../../src/sim/enemies/landrule';
import { NEUTRAL_CLASS } from '../../../src/sim/enemies/reads';
import { makeBed } from './driver';

const A_MARK = 'a mark of the test';
const A_RULE = 'a rule of the test';

/** A capsule across the view's middle with the effect, the owner and the own bag given, in its tell. */
function lay(state: State, effect: HazardEffect, owner: Hazard['owner'], own: Hazard['own'] = {}): Hazard {
  const v = state.view;
  const never = Number.MAX_SAFE_INTEGER;
  return addHazard(state, {
    ownerId: -1, owner, attack: A_MARK, class: NEUTRAL_CLASS, phase: 'tell',
    shape: { kind: 'capsule', x0: v.x - v.h / 8, y0: v.y, x1: v.x + v.h / 8, y1: v.y, r: v.h / 40 },
    liveAt: never, endAt: never, once: false, raw: 0, effect, own,
  });
}

/** A site on the capsule and one well off it. */
const sites = (state: State): { on: AnyShape; off: AnyShape } => {
  const v = state.view;
  return { on: { kind: 'circle', x: v.x, y: v.y, r: v.h / 40 }, off: { kind: 'circle', x: v.x, y: v.y + v.h / 4, r: v.h / 40 } };
};

const OWNERS: Hazard['owner'][] = ['enemies', 'boss'];

describe('a rule\'s site and a hazard that is, or will be, a solid', () => {
  it.each(OWNERS)('a solid of no rule laid by the %s bars the site in its tell and live, and not when it is spent', (owner) => {
    const bed = makeBed();
    const { on, off } = sites(bed.state);
    expect(siteFree(bed.state, on)).toBe(true);
    const h = lay(bed.state, 'solid', owner);
    expect(h.own['rule']).toBeUndefined();
    expect(siteFree(bed.state, on)).toBe(false);
    expect(siteFree(bed.state, off)).toBe(true);
    h.phase = 'live';
    expect(siteFree(bed.state, on)).toBe(false);
    expect(siteFree(bed.state, off)).toBe(true);
    h.phase = 'spent';
    expect(siteFree(bed.state, on)).toBe(true);
  });

  it('a solid that carries a rule\'s name bars it as every footprint of a rule does', () => {
    const bed = makeBed();
    const { on } = sites(bed.state);
    const h = lay(bed.state, 'solid', 'enemies', { rule: A_RULE });
    expect(siteFree(bed.state, on)).toBe(false);
    h.phase = 'live';
    expect(siteFree(bed.state, on)).toBe(false);
  });

  it('the control: it is the solid that bars; the same hazard of no rule with any other effect leaves the site free, but for the enemies\' own slowing patch, which is a mark on the ground', () => {
    const others = HAZARD_EFFECTS.filter((e) => e !== 'solid');
    expect(others.length).toBe(HAZARD_EFFECTS.length - 1);
    expect(others.length).toBeGreaterThan(0);
    for (const effect of others) {
      for (const owner of OWNERS) {
        // Land 2's D3 (ENEMIES-behaviours.md l.519, "or obscure another mark"; ENEMIES-elites.md l.143; held
        // in ./giants-lands.test.ts): a slowing patch of the enemies' own that waits or stands bars the site.
        const free = !(effect === 'slow' && owner === 'enemies');
        const bed = makeBed();
        const { on } = sites(bed.state);
        const h = lay(bed.state, effect, owner);
        expect(siteFree(bed.state, on), `${effect} of the ${owner}, tell`).toBe(free);
        h.phase = 'live';
        expect(siteFree(bed.state, on), `${effect} of the ${owner}, live`).toBe(free);
        h.phase = 'spent';
        expect(siteFree(bed.state, on), `${effect} of the ${owner}, spent`).toBe(true);
      }
    }
  });
});
