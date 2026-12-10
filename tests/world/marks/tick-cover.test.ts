// A tick as the measure of the stored rides reads it (src/world/marks/dev/tick-cover.ts; the lead's order
// of Dec 4, 2026, 1:19 PM MT): the scene's own list, the bodies' own painters named from the pack's json
// with no picture loaded, the mark as the marks' painter lays it. Held here on the one state whose drawn
// stills the measure is set against: the densest pack's dev page (dev/pack-state.ts; BUILD-57, 7 (a)).
// It reads the committed packs (public/assets); no size here is a number of the game.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import type { State } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import type { PackJson } from '../../../src/world/sheets/pack';
import type { Mask } from '../../../src/world/marks/dev/cover';
import { packState, placeBoar } from '../../../src/world/marks/dev/pack-state';
import type { Asked } from '../../../src/world/marks/dev/pack-state';
import { standBodies, tickCover } from '../../../src/world/marks/dev/tick-cover';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const pack = (name: string): PackJson => JSON.parse(readFileSync(fileURLToPath(new URL(`../../../public/assets/${name}/pack.json`, import.meta.url)), 'utf8')) as PackJson;
// The test's own: the lattice's step, the wide window's shape, the length of a point.
const STEP = 0.05;
const WIDE = 16 / 9;
const POINT_L = 1 / 80;
const CLEAR: Mask = { w: 1, h: 1, bits: Uint8Array.from([0]) };

/** The picture of the page's still: its state after the page's own two ticks, read between two ticks. */
function read(asked: Asked, masks: (frame: string) => Mask | null, more?: (state: State) => void, lists: (model: SceneModel) => SceneModel = (m) => m) {
  const { state, tick } = packState(asked, WIDE);
  more?.(state);
  const model = new SceneModel();
  model.reset();
  state.clock.tick = 0;
  model.tick(state, []);
  state.clock.tick = tick;
  state.clock.wave = tick;
  state.run.gateTick = tick;
  model.tick(state, []);
  return tickCover(lists(model), state, masks, STEP, POINT_L, 0.5);
}

describe('a tick as the rides\' measure reads it', () => {
  const named = standBodies([pack('common'), pack('la1')]);
  it('the bodies\' painters are named with no picture loaded', () => {
    expect(named).toBeGreaterThan(0);
  });
  for (const marks of ['tell', 'live'] as const) {
    it(`the densest pack over the smallest mark, ${marks}: every body has its painter, and their boxes leave no place of the mark`, () => {
      const got = read({ land: 'LA1', pack: 'free', marks, lay: 'dense', cap: 'cap_computer' }, () => null);
      expect(got.bodies).toBe(settingNumber('cap_computer'));
      expect(got.standIns).toBe(0);
      expect(got.marks).toHaveLength(1);
      const m = got.marks[0]!;
      expect(m.phase).toBe(marks);
      expect(m.whole).toBeGreaterThan(0);
      // The pack stands in the view: the whole mark is seen.
      expect(m.seen.places).toBe(m.whole);
      expect(m.seen.boxed).toBe(m.seen.places);
      // With no mask a box hides whole.
      expect(m.seen.covered).toBe(m.seen.places);
    });
  }
  it('frames whose pixels are all clear hide nothing, and the boxes are counted all the same', () => {
    const got = read({ land: 'LA1', pack: 'free', marks: 'tell', lay: 'dense', cap: 'cap_computer' }, () => CLEAR);
    const m = got.marks[0]!;
    expect(m.seen.covered).toBe(0);
    expect(m.seen.boxed).toBe(m.seen.places);
  });
  it('with no body nothing of the mark is covered', () => {
    const got = read({ land: 'LA1', pack: 'none', marks: 'tell', lay: 'dense', cap: 'cap_computer' }, () => null);
    expect(got.bodies).toBe(0);
    expect(got.marks).toHaveLength(1);
    expect(got.marks[0]!.seen.covered).toBe(0);
    expect(got.marks[0]!.seen.boxed).toBe(0);
  });
  it('with no mark there is nothing to read', () => {
    const got = read({ land: 'LA1', pack: 'free', marks: 'none', lay: 'dense', cap: 'cap_computer' }, () => null);
    expect(got.marks).toHaveLength(0);
    expect(got.bodies).toBe(settingNumber('cap_computer'));
  });
});

// THE SECOND LISTING OF A MARK (addendum 029; the scene's R123, its builder's mail of Dec 4, 2026, 10:33 PM
// MT: "A mark of the kind hazard whose Hazard.owner is 'enemies' is listed a SECOND time, the same item with
// `line: true` ..., after every body"): it is the mark's pale line above the bodies and no mark more. The
// measure counts a mark once, and its paint under the bodies is the first listing's alone.
describe('a mark the scene lists a second time for its pale line is one mark', () => {
  /** The scene's own list with every hazard listed once more after it, `line: true`, unless the scene has done so itself. */
  const twice = (model: SceneModel): SceneModel => {
    const two = Object.create(model) as SceneModel;
    two.list = (state: State, alpha: number) => {
      const rows = model.list(state, alpha);
      // The listing once more as the mark's EDGES over the weapons' shapes says `line` too (the scene's flip of
      // MARK_EDGES_LISTED, src/scenes/level/kinds.ts, DrawItem.edges): it is not the pale line above the bodies.
      if (rows.some((r) => (r as unknown as WorldItem).line === true && r.edges !== true)) return rows;
      return [...rows, ...rows.filter((r) => r.kind === 'hazard').map((r) => ({ ...r, line: true }))] as typeof rows;
    };
    return two;
  };
  for (const marks of ['tell', 'live'] as const) {
    it(`the densest pack over the smallest mark, ${marks}: one mark, and the same cover as with the one listing`, () => {
      const asked: Asked = { land: 'LA1', pack: 'free', marks, lay: 'dense', cap: 'cap_computer' };
      const once = read(asked, () => null);
      const got = read(asked, () => null, undefined, twice);
      expect(got.marks).toHaveLength(1);
      expect(got).toEqual(once);
    });
  }
  it('RED CONTROL: the list the test hands does hold the mark twice, the second with `line`', () => {
    const { state, tick } = packState({ land: 'LA1', pack: 'free', marks: 'tell', lay: 'dense', cap: 'cap_computer' }, WIDE);
    const model = new SceneModel();
    model.reset();
    state.clock.tick = tick;
    model.tick(state, []);
    // Less the edges' listing (above): the mark and its pale line.
    const rows = twice(model).list(state, 0.5).filter((r) => r.kind === 'hazard' && r.edges !== true) as unknown as WorldItem[];
    expect(rows).toHaveLength(2);
    expect(rows.map((r) => r.line === true)).toEqual([false, true]);
  });
});

// Whose body lies on a mark (the question of Dec 4, 2026, 3:52 PM MT: how much of a lane's cover is its own
// runner): a mark's cover with its owner's own pictures left out, beside the cover of all.
describe('a mark\'s cover with its own body left out', () => {
  const BARE: Asked = { land: 'LA1', pack: 'none', marks: 'tell', lay: 'dense', cap: 'cap_computer' };
  /** One Boar Raider in the middle of the cone's reach; `owns`: the mark is its own. */
  const one = (owns: boolean) => (state: State): void => {
    const h = state.hazards[0]!;
    if (h.shape.kind !== 'sector') throw new Error('the dense page lays a sector');
    const half = h.shape.rOuter / 2;
    const boar = placeBoar(state, h.shape.x + Math.cos(h.shape.dir) * half, h.shape.y + Math.sin(h.shape.dir) * half);
    if (owns) h.ownerId = boar.id;
  };
  it('a body that is not the mark\'s owner covers it for both counts', () => {
    const m = read(BARE, () => null, one(false)).marks[0]!;
    expect(m.seen.covered).toBeGreaterThan(0);
    expect(m.owner).toBe(false);
    expect(m.others).toEqual(m.seen);
    // The maker's own pictures, for a sheet that says where the maker is drawn: none where it is no body listed.
    expect(m.own).toEqual([]);
  });
  it('the mark\'s own body covers it for all and not for the others', () => {
    const m = read(BARE, () => null, one(true)).marks[0]!;
    expect(m.seen.covered).toBeGreaterThan(0);
    expect(m.owner).toBe(true);
    expect(m.others.places).toBe(m.seen.places);
    expect(m.others.covered).toBe(0);
    expect(m.others.boxed).toBe(0);
    // The maker's pictures as its painter laid them: each a frame of the pack at a place on the ground.
    expect(m.own.length).toBeGreaterThan(0);
    for (const p of m.own) { expect(typeof p.frame).toBe('string'); expect(p.sx).not.toBe(0); expect(p.sy).not.toBe(0); }
  });
  it('in the densest pack, with one body of it the mark\'s owner, the others cover no more than all do', () => {
    const got = read({ ...BARE, pack: 'free' }, () => null, (state) => { state.hazards[0]!.ownerId = state.enemies[0]!.id; });
    const m = got.marks[0]!;
    expect(m.owner).toBe(true);
    expect(m.others.places).toBe(m.seen.places);
    expect(m.others.covered).toBeLessThanOrEqual(m.seen.covered);
    expect(m.others.covered).toBeGreaterThan(0);
  });
});
