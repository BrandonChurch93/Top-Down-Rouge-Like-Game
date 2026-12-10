// A PATCH SAYS ITS CAST (the lead's order of Dec 5, 2026, 4:22 AM MT: "the word `patch` + the cast's discs,
// red first"; the marks' painter's ask of 4:30 AM MT; kinds.ts, DrawItem.cast and MARK_PATCH).
// WHAT IS HELD: a live hazard whose printed footprint is a circle of the kind `patch` hands the word on in
// `mark` and, where a second live patch of its cast (Hazard.group) stands, the discs of the whole cast in
// `cast`: every such patch's printed circle, itself among them, in the order of their ids, the SAME array on
// every item of the cast. A patch alone, a patch in its tell, a patch with no cast, a mark of another word
// and every other item carry none; the item of a picture after the cast is gone carries none (the pool).
// Every number is read from the data or from the made state; the lengths are the test's own, in the
// knight's radii, and are no number of the game.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { DANGER_MARK_KINDS, addHazard, markFamilyOf } from '../../../src/sim/contract/index';
import type { Hazard, HazardMark, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { MARK_PATCH } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
const R = settingNumber('rider_body_radius_L');
/** The made patches, in the knight's radii and in ticks: the test's own. */
const AT = { r: 2, step: 3, span: 30 } as const;
/** The places of the made discs along the row, in steps: not in the order they are made in. */
const PLACES = [2, 0, 1] as const;

interface Made { state: State; model: SceneModel; patches: Hazard[] }

/** The printed word as the rules' type will hold it (kinds.ts, MARK_PATCH: no word of HAZARD_MARK_KINDS on this base). */
const WORD = MARK_PATCH as HazardMark['kind'];

/** A state whose only hazards are the made ones: `count` patches of one cast, each live or in its tell. */
function made(count: number, opts: { live?: (i: number) => boolean; group?: (i: number) => number | undefined; word?: HazardMark['kind'] } = {}): Made {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  state.hazards = [];
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  const patches: Hazard[] = [];
  let cast: number | undefined;
  for (let i = 0; i < count; i++) {
    const live = opts.live ? opts.live(i) : true;
    const shape = { kind: 'circle' as const, x: x + PLACES[i % PLACES.length]! * AT.step * R, y, r: R * AT.r };
    const h = addHazard(state, {
      ownerId: -1, owner: 'enemies', attack: 'a patch of the test', class: 'Hit', phase: live ? 'live' : 'tell',
      shape, liveAt: live ? tick : tick + AT.span, endAt: tick + AT.span * 2, once: false, own: {}, tellAt: tick - AT.span,
      mark: { kind: opts.word ?? WORD, shape: { ...shape }, from: tick - AT.span },
    });
    // The cast's number is its maker's, "a hazard id of the cast serves" (types.ts, Hazard.group): the first one's.
    if (cast === undefined) cast = h.id;
    const group = opts.group ? opts.group(i) : cast;
    if (group !== undefined) h.group = group;
    patches.push(h);
  }
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, patches };
}

function itemsOf(list: readonly DrawItem[], h: Hazard): DrawItem[] {
  return list.filter((o) => (o.kind === 'hazard' || o.kind === 'warning') && o.id === h.id);
}

describe('a patch says its cast (DrawItem.cast; the word `patch`)', () => {
  it('every live patch of a cast carries the word and the discs of the whole cast, in the order of their ids, the same array on each', () => {
    const m = made(PLACES.length);
    const list = m.model.list(m.state, 0);
    const byId = [...m.patches].sort((p, q) => p.id - q.id);
    const want = byId.map((h) => { const s = h.mark!.shape as { x: number; y: number; r: number }; return { x: s.x, y: s.y, r: s.r }; });
    let first: DrawItem['cast'];
    for (const h of m.patches) {
      const items = itemsOf(list, h);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        expect(item.mark).toBe(MARK_PATCH);
        expect(item.cast).toEqual(want);
        if (first === undefined) first = item.cast;
        expect(item.cast, 'one array for the whole cast').toBe(first);
        // Its own disc is its own item's place and radius.
        expect(item.cast).toContainEqual({ x: item.x, y: item.y, r: item.size });
      }
    }
    // And no other item of the picture carries one.
    for (const o of list) if (!m.patches.some((h) => h.id === o.id && (o.kind === 'hazard' || o.kind === 'warning'))) expect(o.cast).toBeUndefined();
  }, TEST_MS);

  it('the pale line of a patch, where the scene lists one, carries the same array', () => {
    const m = made(PLACES.length);
    m.model.markLine = true;
    const list = m.model.list(m.state, 0);
    for (const h of m.patches) {
      const items = itemsOf(list, h);
      const cast = items[0]!.cast;
      expect(cast).toBeDefined();
      for (const item of items) expect(item.cast).toBe(cast);
    }
  }, TEST_MS);

  it('a patch alone, a patch with no cast and a patch in its tell carry none; the live ones of a cast with one in its tell hold the live ones alone', () => {
    // Alone.
    const alone = made(1);
    for (const item of itemsOf(alone.model.list(alone.state, 0), alone.patches[0]!)) {
      expect(item.mark).toBe(MARK_PATCH);
      expect(item.cast).toBeUndefined();
    }
    // No cast: each is its own group.
    const loose = made(PLACES.length, { group: () => undefined });
    for (const h of loose.patches) for (const item of itemsOf(loose.model.list(loose.state, 0), h)) expect(item.cast).toBeUndefined();
    // Two casts of one disc each.
    const apart = made(PLACES.length - 1, { group: (i) => i });
    for (const h of apart.patches) for (const item of itemsOf(apart.model.list(apart.state, 0), h)) expect(item.cast).toBeUndefined();
    // One in its tell among live ones.
    const mixed = made(PLACES.length, { live: (i) => i > 0 });
    const list = mixed.model.list(mixed.state, 0);
    const told = mixed.patches[0]!;
    for (const item of itemsOf(list, told)) expect(item.cast).toBeUndefined();
    for (const h of mixed.patches.slice(1)) {
      const items = itemsOf(list, h);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        expect(item.cast?.length).toBe(mixed.patches.length - 1);
        const s = told.mark!.shape as { x: number; y: number; r: number };
        expect(item.cast).not.toContainEqual({ x: s.x, y: s.y, r: s.r });
      }
    }
  }, TEST_MS);

  it('a word of the family `patch` is a patch (T52, the glyph\'s ruling: markFamilyOf): a cast of its live discs carries the whole word and the discs, as the plain word does', () => {
    // The pointed words of the family, read from the contract's own list: none typed here.
    const pointed = DANGER_MARK_KINDS.filter((k) => k !== MARK_PATCH && markFamilyOf(k) === MARK_PATCH);
    expect(pointed.length, 'the contract names a pointed word of the family').toBeGreaterThan(0);
    for (const word of pointed) {
      const m = made(PLACES.length, { word });
      const list = m.model.list(m.state, 0);
      const byId = [...m.patches].sort((p, q) => p.id - q.id);
      const want = byId.map((h) => { const c = h.mark!.shape as { x: number; y: number; r: number }; return { x: c.x, y: c.y, r: c.r }; });
      for (const h of m.patches) {
        const items = itemsOf(list, h);
        expect(items.length, word).toBeGreaterThan(0);
        for (const item of items) {
          // The whole word is handed on, not its family's.
          expect(item.mark, word).toBe(word);
          expect(item.cast, word).toEqual(want);
        }
      }
    }
  }, TEST_MS);

  it('the red control: a cast of marks of another word carries none', () => {
    const m = made(PLACES.length, { word: 'ring' });
    const list = m.model.list(m.state, 0);
    for (const h of m.patches) {
      const items = itemsOf(list, h);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) expect(item.cast).toBeUndefined();
    }
  }, TEST_MS);

  it('the picture after the cast is gone carries none on any item (the pool keeps nothing)', () => {
    const m = made(PLACES.length);
    const before = copy(m.model.list(m.state, 0));
    expect(before.some((o) => o.cast !== undefined)).toBe(true);
    m.state.hazards = [];
    for (const o of m.model.list(m.state, 0)) expect(o.cast).toBeUndefined();
  }, TEST_MS);
});
