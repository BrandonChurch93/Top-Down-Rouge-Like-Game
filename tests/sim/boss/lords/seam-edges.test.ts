// THE EDGES OF THE LORDS' SEAM (src/sim/boss/lords/seam.ts), held after a sweep of the file
// (Dec 11, 2026, 5:18 AM MT; the lead's order ld9: "in a scratch copy change one rule line at a time, see
// whether a test goes red, and write tests for the changes that stood"). Fifty-four lines were changed one
// at a time; under seven of them the whole of tests/sim/boss/lords stayed green. Each of the seven is held
// here by a clause that goes red under it.
// The fight is a lord's in his ring, made by the folder's own fixture; a fight of another hand is the same
// fight with a bag that is not a lord's. The shares are the test's own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { BossFight } from '../../../../src/sim/contract/index';
import { gateHealth } from '../../../../src/sim/boss/lords/numbers';
import { lordView, owedSince, shows } from '../../../../src/sim/boss/lords/seam';
import { enter, hit, kit, lordBody, lordFixture, own, untilStep, view } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A lord in his ring. */
function bed(): ReturnType<typeof lordFixture> {
  const f = lordFixture();
  enter(f);
  return f;
}

/** The same fight as another hand's would stand: its bag is not a lord's. */
function ofAnother(fight: BossFight): BossFight {
  return { ...structuredClone(fight), own: { kind: 'of another hand' } };
}

describe('seam.ts, what the fight shows', () => {
  it('a lord who waits for an old mark to drain shows the pose of a rest', () => {
    const f = bed();
    const fight = f.state.boss!;
    own(f).step = 'rest';
    shows(f.data, fight);
    const rest = fight.pose;
    own(f).step = 'wait';
    shows(f.data, fight);
    expect(fight.pose).toBe(rest);
  });

  it('a fight of another hand is left as it stands', () => {
    const f = bed();
    const other = ofAnother(f.state.boss!);
    const before = structuredClone(other);
    shows(f.data, other);
    expect(other).toEqual(before);
  });
});

describe('seam.ts, what a reader is handed', () => {
  it('a fight of another hand owes no event and has no view', () => {
    const f = bed();
    const other = ofAnother(f.state.boss!);
    expect(owedSince(other, 0)).toEqual([]);
    expect(lordView(f.data, other, lordBody(f))).toBeNull();
  });

  it('the notches stand on the health he came with, not on what is left of it', () => {
    const f = bed();
    untilStep(f, 'tell');
    const body = lordBody(f);
    const k = kit(f);
    const whole = view(f).notches;
    const above = body.hp - gateHealth(body.maxHp, own(f).phase, k.phases);
    expect(above).toBeGreaterThan(0);
    expect(hit(f, above / 2).dealt).toBeGreaterThan(0);
    expect(body.hp).toBeLessThan(body.maxHp);
    const notches = view(f).notches;
    expect(notches.length).toBe(k.phases - 1);
    expect(notches).toEqual(whole);
    notches.forEach((n, i) => expect(n).toBe(gateHealth(body.maxHp, i + 1, k.phases)));
  });

  it('the view names the card under way and the land of the fight', () => {
    const f = bed();
    untilStep(f, 'tell');
    expect(own(f).card.length).toBeGreaterThan(0);
    expect(view(f).card).toBe(own(f).card);
    expect(f.land).toBeGreaterThan(0);
    expect(view(f).land).toBe(f.land);
  });
});
