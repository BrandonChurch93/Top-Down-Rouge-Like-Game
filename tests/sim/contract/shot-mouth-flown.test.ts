// The words of a shot in flight (the lead's yes of Dec 5, 2026, 11:11 AM MT, on the scene's reading list of
// 8:30 AM MT and the effects' painter's ask by the mapper's row O1398; the names told to the makers at
// 11:13 AM MT): the place it left its maker (Hazard.mouth, written once at the release) and the length of
// the way behind it (Hazard.flown, in L, written by its maker each tick it moves). Both optional: a shot
// that says neither is read as before. The form alone is held here; each maker's writing is its own. No
// number of the game is typed: the sizes and the time are settings of the plan.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, hashState, makeFixture, shapeBox, shotStrays } from '../../../src/sim/contract/index';
import type { Fixture, Hazard } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const BODY = settingNumber('rider_body_radius_L');
const GAP = settingNumber('prop_min_gap_L');
const A_WHILE_S = settingNumber('victory_settle_s');

/** A shot one step out of its maker's hand: a capsule from the place it was to the place it is. */
function shot(f: Fixture): Hazard {
  const at = f.state.rider.pos;
  return addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'shot', class: 'Hit', phase: 'live',
    shape: shapeBox(at.x + GAP, at.y, at.x + GAP + BODY, at.y, BODY), liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S),
    once: true, own: {}, prev: { x: at.x + GAP, y: at.y },
  });
}

describe('Hazard.mouth and Hazard.flown: where a shot left its maker and how far it has come', () => {
  it('a shot that says neither carries no key and does not stray: it is what it was', () => {
    const f = makeFixture({});
    const h = shot(f);
    expect('mouth' in h).toBe(false);
    expect('flown' in h).toBe(false);
    expect(shotStrays(h)).toBe(false);
  });

  it('the maker writes the mouth once and the way flown each tick; a way of no length is no stray', () => {
    const f = makeFixture({});
    const h = shot(f);
    h.mouth = { ...h.prev! };
    h.flown = 0;
    expect(shotStrays(h)).toBe(false);
    h.flown = BODY;
    expect(shotStrays(h)).toBe(false);
    expect(h.mouth).toEqual(h.prev);
  });

  it('a way flown under nought, or one that is no number, strays', () => {
    const f = makeFixture({});
    const h = shot(f);
    h.flown = -BODY;
    expect(shotStrays(h)).toBe(true);
    h.flown = Number.NaN;
    expect(shotStrays(h)).toBe(true);
    h.flown = BODY / 0;
    expect(shotStrays(h)).toBe(true);
  });

  it('both are state: the hash moves with each, and a shot without them hashes as before', () => {
    const plain = makeFixture({});
    shot(plain);
    const again = makeFixture({});
    shot(again);
    expect(hashState(again.state)).toBe(hashState(plain.state));
    const said = makeFixture({});
    const h = shot(said);
    h.mouth = { ...h.prev! };
    const first = hashState(said.state);
    expect(first).not.toBe(hashState(plain.state));
    h.flown = BODY;
    const second = hashState(said.state);
    expect(second).not.toBe(first);
    h.mouth = { x: h.mouth.x + BODY, y: h.mouth.y };
    expect(hashState(said.state)).not.toBe(second);
  });
});
