// R93 (the lead's ruling of Dec 4, 2026, 8:47 AM MT, from the floors' sheet O343): "a standing solid is
// listed among the bodies by its ground anchor (kit/02-SUBJECT.md l.82) in place of under every body". The
// line of the kit: "everything that stands is sorted by its ground anchor, so a body lower on the screen is
// drawn over one higher up". The scene's list is the order of drawing, so a solid that stands lies in it
// after every living body higher up than its anchor and before every one lower down. Every expected number
// is read from the data or from the state, or is a length of the test's own (named below).
import { describe, expect, it } from 'vitest';
import { enemyAttackNumber, proseNumber, settingNumber } from '../../../src/data/index';
import { solidCapsule, solidCircle } from '../../../src/sim/contract/index';
import type { Enemy, Solid, State } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/index';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, MAP_GATE, MAP_WALL, SOLID_CLASSES, STANDING_SOLIDS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The time limit of each test of this file, in milliseconds: none rides the real loop or reads a pack. */
const TEST_MS = 60_000;
/** Shares of a tick a picture is asked at. */
const ALPHAS = [0, 0.5, 1] as const;
/** A hair's breadth of the test's own, in L: how far to the north or the south of an anchor a body is stood. No number of the game. */
const HAIR_L = 1 / 1024;
/** The kinds that lie on the ground under every body: a standing solid lies after each. */
const UNDER: readonly DrawItem['kind'][] = ['ground', 'prop', 'arena', 'warning', 'hazard', 'gem', 'coin', 'pickup', 'chest'];
/** The kinds that lie over every body: a standing solid lies before each. */
const OVER: readonly DrawItem['kind'][] = ['health', 'rider', 'shot'];
/** The Boar Raider's Hook: a regular's wind-up is its warning (src/data/enemy-cards.json, `Hook, Swarmer`). */
const HOOK = 'Hook, Swarmer';

/** A body of the list that lives and stands in the bodies' own order: not dead, not going off. */
const living = (it: DrawItem): boolean => it.kind === 'enemy' && it.deadAt === undefined && (it.flags & FLAG.leaving) === 0;

/** The demo state of a window with one solid of every class the scene lists among the bodies, each inside the view. */
function bed(window: string): { state: State; model: SceneModel; solids: Solid[] } {
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  const v = state.view;
  const small = settingNumber('prop_small_radius_L');
  const made: Record<(typeof SOLID_CLASSES)[number], Solid> = {
    small: { id: 1, class: 'small', shape: solidCircle(v.x - v.w / 4, v.y - v.h / 8, small) },
    medium: { id: 2, class: 'medium', shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, settingNumber('prop_medium_radius_L')) },
    long: { id: 3, class: 'long', shape: solidCapsule(v.x, v.y + v.h / 4, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), Math.PI / 4) },
    pillar: { id: 4, class: 'pillar', shape: solidCircle(v.x + v.w / 8, v.y - v.h / 4, small) },
  };
  const solids = STANDING_SOLIDS.map((cls) => made[cls as (typeof SOLID_CLASSES)[number]]);
  state.field.solids = [...solids];
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model, solids };
}

describe('R93: a standing solid among the bodies, by its ground anchor', () => {
  it('names every class of a solid prop as one that stands, and no class of a walled map\'s edge', () => {
    expect([...STANDING_SOLIDS].sort()).toEqual([...SOLID_CLASSES].sort());
    expect(STANDING_SOLIDS).not.toContain(MAP_WALL);
    expect(STANDING_SOLIDS).not.toContain(MAP_GATE);
  }, TEST_MS);

  it('lists each standing solid once, after every living body higher up than its anchor and before every one lower down, in each window of Phase 1', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      // A body a hair to the north and one a hair to the south of each solid's anchor, beside the demo's crowd.
      const near: { solid: Solid; north: Enemy; south: Enemy }[] = b.solids.map((solid) => ({
        solid,
        north: placeBody(b.state, PHASE_1_BODIES[0]!, solid.shape.x, solid.shape.y - HAIR_L),
        south: placeBody(b.state, PHASE_1_BODIES[0]!, solid.shape.x, solid.shape.y + HAIR_L),
      }));
      for (const alpha of ALPHAS) {
        const list = copy(b.model.list(b.state, alpha));
        const solids = list.filter((it) => it.kind === 'solid');
        // Once each, in the order of their anchors (the higher up first; two at one height in id order).
        const byAnchor = [...b.solids].sort((p, q) => p.shape.y - q.shape.y || p.id - q.id);
        expect(solids.map((it) => it.id)).toEqual(byAnchor.map((s) => s.id));
        const bodies = list.filter((it) => living(it) && it.wind === 0);
        expect(bodies.length).toBeGreaterThan(near.length * 2);
        let higher = 0;
        let lower = 0;
        for (const solid of solids) {
          const at = list.indexOf(solid);
          // The item is the solid as the rules hold it: its anchor is its place.
          const held = b.solids.find((s) => s.id === solid.id)!;
          expect(solid).toMatchObject({ x: held.shape.x, y: held.shape.y, size: held.shape.r, look: held.class });
          for (const body of bodies) {
            if (body.y < solid.y) { expect(list.indexOf(body)).toBeLessThan(at); higher += 1; }
            else { expect(list.indexOf(body)).toBeGreaterThan(at); lower += 1; }
          }
        }
        // The control: the demo's crowd stands on both sides of the anchors, so both arms were read.
        expect(higher).toBeGreaterThan(0);
        expect(lower).toBeGreaterThan(0);
        for (const n of near) {
          const at = list.findIndex((it) => it.kind === 'solid' && it.id === n.solid.id);
          expect(list.findIndex((it) => it.kind === 'enemy' && it.id === n.north.id)).toBeLessThan(at);
          expect(list.findIndex((it) => it.kind === 'enemy' && it.id === n.south.id)).toBeGreaterThan(at);
        }
      }
    }
  }, TEST_MS);

  it('lies over everything that lies on the ground under the bodies, and under the health marks, the knight and the shots', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      for (const alpha of ALPHAS) {
        const list = copy(b.model.list(b.state, alpha));
        const first = list.findIndex((it) => it.kind === 'solid');
        const last = list.length - 1 - [...list].reverse().findIndex((it) => it.kind === 'solid');
        expect(first).toBeGreaterThan(0);
        for (const kind of UNDER) {
          const of = list.map((it, i) => (it.kind === kind && it.line !== true ? i : -1)).filter((i) => i >= 0);
          expect(of.length, kind).toBeGreaterThan(0);
          expect(Math.max(...of), kind).toBeLessThan(first);
        }
        for (const kind of OVER) {
          const at = list.findIndex((it) => it.kind === kind);
          expect(at, kind).toBeGreaterThan(last);
        }
      }
    }
  }, TEST_MS);

  it('at one height with a body the solid lies under it, and a body that crosses the anchor inside a tick changes sides by its drawn place', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    const solid = b.solids[0]!;
    const level = placeBody(b.state, PHASE_1_BODIES[0]!, solid.shape.x, solid.shape.y);
    const crossing = placeBody(b.state, PHASE_1_BODIES[0]!, solid.shape.x, solid.shape.y + HAIR_L);
    crossing.prev = { x: solid.shape.x, y: solid.shape.y - HAIR_L };
    const order = (alpha: number): { solid: number; level: number; crossing: number } => {
      const list = copy(b.model.list(b.state, alpha));
      return {
        solid: list.findIndex((it) => it.kind === 'solid' && it.id === solid.id),
        level: list.findIndex((it) => it.kind === 'enemy' && it.id === level.id),
        crossing: list.findIndex((it) => it.kind === 'enemy' && it.id === crossing.id),
      };
    };
    const [first, , last] = ALPHAS;
    const before = order(first);
    expect(before.level).toBeGreaterThan(before.solid);
    expect(before.crossing).toBeLessThan(before.solid);
    const after = order(last);
    expect(after.level).toBeGreaterThan(after.solid);
    expect(after.crossing).toBeGreaterThan(after.solid);
  }, TEST_MS);

  it('lies under a regular that winds up, wherever it stands: its wind-up is its warning', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    for (const e of b.state.enemies) delete e.act;
    const tick = b.state.clock.tick;
    const tell = ticksOf(enemyAttackNumber(HOOK, 'tell_s'));
    const lowest = [...b.solids].sort((p, q) => q.shape.y - p.shape.y)[0]!;
    const highest = [...b.solids].sort((p, q) => p.shape.y - q.shape.y)[0]!;
    // Higher up than every solid, and in its tell.
    const winder = placeBody(b.state, PHASE_1_BODIES[0]!, highest.shape.x, highest.shape.y - HAIR_L, { act: { state: 'tell', since: tick - 1, until: tick - 1 + tell, card: HOOK, dir: { x: 1, y: 0 } } });
    const list = copy(b.model.list(b.state, 0));
    const body = list.findIndex((it) => it.kind === 'enemy' && it.id === winder.id);
    expect(list[body]!.wind).not.toBe(0);
    expect(body).toBeGreaterThan(list.findIndex((it) => it.kind === 'solid' && it.id === lowest.id));
    // Without the act it lies under them all, by its height.
    delete winder.act;
    const plain = copy(b.model.list(b.state, 0));
    expect(plain.findIndex((it) => it.kind === 'enemy' && it.id === winder.id)).toBeLessThan(plain.findIndex((it) => it.kind === 'solid' && it.id === highest.id));
  }, TEST_MS);

  it('leaves a solid a ring cleared where it lay: under every body and every mark of a danger', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    const cleared = b.solids[0]!;
    (cleared as Solid & { clearedAt?: number }).clearedAt = b.state.clock.tick;
    const list = copy(b.model.list(b.state, 0));
    const at = list.findIndex((it) => it.kind === 'solid' && it.id === cleared.id);
    expect(at).toBeGreaterThan(0);
    for (const kind of ['warning', 'hazard', 'enemy'] as const) expect(list.findIndex((it) => it.kind === kind), kind).toBeGreaterThan(at);
    // The others stand on, among the bodies.
    const standing = list.filter((it) => it.kind === 'solid' && it.id !== cleared.id);
    expect(standing.length).toBe(b.solids.length - 1);
    for (const it of standing) expect(list.indexOf(it)).toBeGreaterThan(list.findIndex((x) => x.kind === 'hazard'));
  }, TEST_MS);
});
