// Who made a mark, as a dev page says it (src/world/marks/dev/maker.ts), and the maker of the densest
// pack's mark (dev/pack-state.ts). The lead's ruling of Dec 4, 2026, 4:34 PM MT: the cure's pale line is
// laid "NEVER ACROSS THE MARK'S OWN MAKER"; until the game's item says the maker (R123), a dev page reads
// the rules' own word, Hazard.ownerId. No picture is read; every size is the data's by name.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { bodyLook } from '../../../src/scenes/level/kinds';
import { makerIn } from '../../../src/world/marks/dev/maker';
import { packState } from '../../../src/world/marks/dev/pack-state';
import { item } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the wide window's shape and the upright phone's.
const WIDE = 16 / 9;
const UPRIGHT = 9 / 19.5;

describe('who made a mark, on a dev page', () => {
  it('the densest pack\'s cone is made by the body nearest its point, and the page names that body as the scene lists it', () => {
    for (const [aspect, cap] of [[WIDE, 'cap_computer'], [UPRIGHT, 'cap_phone']] as const) {
      const { state } = packState({ land: 'LA1', pack: 'free', marks: 'live', lay: 'dense', cap }, aspect);
      expect(state.enemies).toHaveLength(settingNumber(cap));
      expect(state.hazards).toHaveLength(1);
      const cone = state.hazards[0]!;
      if (cone.shape.kind !== 'sector') throw new Error('the densest pack\'s mark is a cone');
      const { x, y } = cone.shape;
      const way = (e: { pos: { x: number; y: number } }): number => Math.hypot(e.pos.x - x, e.pos.y - y);
      const owner = state.enemies.find((e) => e.id === cone.ownerId);
      expect(owner, 'the cone has a maker among the bodies').toBeDefined();
      for (const e of state.enemies) expect(way(owner!)).toBeLessThanOrEqual(way(e));
      // Its middle lies within its own body of the point: the one that cuts stands there.
      expect(way(owner!)).toBeLessThanOrEqual(owner!.radius);
      expect(makerIn(state, item('hazard', { id: cone.id }))).toEqual({ id: owner!.id, look: bodyLook(owner!.body).id, form: owner!.form });
    }
  });

  it('with no bodies the cone has no maker; nor have the marks of the other packs, laid by nobody', () => {
    const bare = packState({ land: 'LA1', pack: 'none', marks: 'live', lay: 'dense', cap: 'cap_computer' }, WIDE).state;
    expect(bare.hazards).toHaveLength(1);
    expect(makerIn(bare, item('hazard', { id: bare.hazards[0]!.id }))).toBeNull();
    for (const lay of ['pair', 'thin', 'bar'] as const) {
      const { state } = packState({ land: 'LA1', pack: 'free', marks: 'live', lay }, WIDE);
      expect(state.hazards.length).toBeGreaterThan(0);
      for (const h of state.hazards) expect(makerIn(state, item('hazard', { id: h.id })), `${lay} ${h.attack}`).toBeNull();
    }
  });

  it('nobody is named for a mark the state does not hold, a boss\'s mark, a body the state no longer holds, or no state', () => {
    const { state } = packState({ land: 'LA1', pack: 'free', marks: 'live', lay: 'dense', cap: 'cap_computer' }, WIDE);
    const cone = state.hazards[0]!;
    const mark = item('hazard', { id: cone.id });
    expect(makerIn(state, mark)).not.toBeNull();
    expect(makerIn(state, item('hazard', { id: cone.id + 1 }))).toBeNull();
    expect(makerIn(null, mark)).toBeNull();
    expect(makerIn(undefined, mark)).toBeNull();
    cone.owner = 'boss';
    expect(makerIn(state, mark)).toBeNull();
    cone.owner = 'enemies';
    expect(makerIn(state, mark)).not.toBeNull();
    state.enemies.splice(state.enemies.findIndex((e) => e.id === cone.ownerId), 1);
    expect(makerIn(state, mark)).toBeNull();
  });
});
