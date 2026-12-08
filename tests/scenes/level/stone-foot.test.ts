// THE FOOT LINE OF THE STANDING STONES (the lead's order of Dec 7, 2026, 3:47 PM MT, as kit/REQUESTS.md will
// word it: "each standing solid of the classes small, medium, long that the picture reaches is listed once
// more with the form foot, after the ground and before the danger marks, where a painter of its own answers
// for (solid, class, foot); its cleared share handed as on the standing item").
// The habit is R116's (the foot of a map's wall, the foot of a raised barrier; src/scenes/level/wall-foot.ts):
// a stone stands among the bodies, over the danger marks, and what its picture lays on the ground about its
// foot covers a mark a body can stand on; the second item lies flat under the marks, for a painter of its own.
// Every expected number is read from the data or from the made state; none of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { addHazard, solidCapsule, solidCircle } from '../../../src/sim/contract/index';
import type { Solid, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SOLID_CLASSES } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { CLEARED_SHOW_TICKS } from '../../../src/scenes/level/standin-style';
import { standsWhole } from '../../../src/scenes/level/stood-cut';
import { layItem } from '../../../src/scenes/level/table';
import { STONE_FOOT_CLASSES, STONE_FOOT_FORM, WALL_FOOT_FORM, isStoneFoot } from '../../../src/scenes/level/wall-foot';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The time limit of each test of this file, in milliseconds: none rides the real loop or reads a pack. */
const TEST_MS = 60_000;
/** Shares of a tick a picture is asked at. */
const ALPHAS = [0, 0.5, 1] as const;
/** The test's own id of a mark's owner: no body of the state. */
const NOBODY = -1;
/** How many views away a solid lies that the picture does not reach: a length of the test's own. */
const FAR_VIEWS = 4;
/** The kinds a foot lies under: the danger marks, the bodies and the knight. */
const OVER_IT: readonly DrawItem['kind'][] = ['warning', 'hazard', 'enemy', 'rider'];

type Class = (typeof SOLID_CLASSES)[number];
interface Bed { state: State; model: SceneModel; solids: Record<Class, Solid> }

/**
 * The demo state of a window with one solid of every class that stands, each inside the view, and a round
 * danger mark in its tell on each solid's place: at its foot.
 */
function bed(window: string): Bed {
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  const v = state.view;
  const small = settingNumber('prop_small_radius_L');
  const solids: Record<Class, Solid> = {
    small: { id: 1, class: 'small', shape: solidCircle(v.x - v.w / 4, v.y - v.h / 8, small) },
    medium: { id: 2, class: 'medium', shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, settingNumber('prop_medium_radius_L')) },
    long: { id: 3, class: 'long', shape: solidCapsule(v.x, v.y + v.h / 4, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), Math.PI / 4) },
    pillar: { id: 4, class: 'pillar', shape: solidCircle(v.x + v.w / 8, v.y - v.h / 4, small) },
  };
  state.field.solids = SOLID_CLASSES.map((cls) => solids[cls]);
  const tick = state.clock.tick;
  for (const so of state.field.solids) {
    addHazard(state, { ownerId: NOBODY, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: so.shape.x, y: so.shape.y, r: so.shape.r }, liveAt: tick + CLEARED_SHOW_TICKS, endAt: tick + 2 * CLEARED_SHOW_TICKS, once: true, own: {} });
  }
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model, solids };
}

const painted: [string, string][] = [];
function paint(look: string, form: string, painter: WorldPainter = () => {}): void {
  register('solid', look, form, painter);
  painted.push([look, form]);
}
afterEach(() => {
  for (const [look, form] of painted.splice(0)) unregister('solid', look, form);
});

const solidsOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'solid');
const feetOf = (list: readonly DrawItem[]): DrawItem[] => list.filter(isStoneFoot);
/** What a foot says with the item that stands: all of a solid's item but its form (and what a standing one says of its giving way). */
const same = (it: DrawItem): unknown[] => [it.kind, it.id, it.look, it.x, it.y, it.x2, it.y2, it.size, it.angle, it.clearedAt, it.t];

describe('the foot line of the standing stones: a small, a medium and a long solid listed once more, flat under the danger marks, for a painter of the foot', () => {
  it('the words: the form is the one word of a foot; the classes are the three of the order, each a class that stands, the pillar none', () => {
    expect(STONE_FOOT_FORM).toBe(WALL_FOOT_FORM);
    expect([...STONE_FOOT_CLASSES]).toEqual(['small', 'medium', 'long']);
    for (const cls of STONE_FOOT_CLASSES) expect(SOLID_CLASSES).toContain(cls);
    const it0 = { kind: 'solid', look: STONE_FOOT_CLASSES[0], form: STONE_FOOT_FORM } as const;
    expect(isStoneFoot(it0)).toBe(true);
    expect(isStoneFoot({ ...it0, form: '' })).toBe(false);
    expect(isStoneFoot({ ...it0, look: 'pillar' })).toBe(false);
    expect(isStoneFoot({ ...it0, kind: 'prop' })).toBe(false);
  }, TEST_MS);

  it('with no painter named for the foot the list holds no foot: each solid is one item, as before (a painter of every form is no painter of the foot)', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    const before = copy(b.model.list(b.state, 0));
    expect(solidsOf(before).map((it) => it.form)).toEqual(SOLID_CLASSES.map(() => ''));
    for (const cls of SOLID_CLASSES) paint(cls, ANY);
    expect(copy(b.model.list(b.state, 0))).toEqual(before);
  }, TEST_MS);

  it('with one: each of the three once more with the form foot, after the ground and before every danger mark, body and the knight, saying what the standing item says; the pillar has none', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      // A painter of every form too, and the foot's own for each class and for the pillar: the pillar is not of the order.
      for (const cls of SOLID_CLASSES) { paint(cls, ANY); paint(cls, STONE_FOOT_FORM); }
      for (const alpha of ALPHAS) {
        const list = copy(b.model.list(b.state, alpha));
        const feet = feetOf(list);
        expect(feet.map((it) => it.look), `${window} ${alpha}`).toEqual([...STONE_FOOT_CLASSES]);
        expect(solidsOf(list).filter((it) => it.form === STONE_FOOT_FORM).length).toBe(feet.length);
        const ground = list.findIndex((it) => it.kind === 'ground');
        expect(ground).toBeGreaterThan(-1);
        for (const foot of feet) {
          const at = list.indexOf(foot);
          expect(at).toBeGreaterThan(ground);
          for (const kind of OVER_IT) {
            const first = list.findIndex((it) => it.kind === kind);
            if (kind !== 'warning') expect(first, `${window}: the bed holds a ${kind}`).toBeGreaterThan(-1);
            if (first > -1) expect(at, `${window}: the foot of the ${foot.look} under the first ${kind}`).toBeLessThan(first);
          }
          const stands = list.filter((it) => it.kind === 'solid' && it.id === foot.id && it !== foot);
          expect(stands.length).toBe(1);
          expect(list.indexOf(stands[0]!)).toBeGreaterThan(at);
          expect(same(foot)).toEqual(same(stands[0]!));
          expect(stands[0]!.form).toBe('');
          expect([foot.gives, foot.givePart]).toEqual([undefined, undefined]);
          // It lies flat: no standing thing for the cut of a mark's line; the one above it is.
          expect(standsWhole(foot)).toBe(false);
          expect(standsWhole(stands[0]!)).toBe(true);
        }
      }
    }
  }, TEST_MS);

  it('class by class: a painter of the foot of one class lists the foot of that class alone', () => {
    for (const cls of STONE_FOOT_CLASSES) {
      const b = bed(PHASE_1_WINDOWS[0]);
      paint(cls, STONE_FOOT_FORM);
      expect(feetOf(copy(b.model.list(b.state, 0))).map((it) => [it.look, it.id])).toEqual([[cls, b.solids[cls].id]]);
      for (const [look, form] of painted.splice(0)) unregister('solid', look, form);
    }
  }, TEST_MS);

  it('a solid the picture does not reach has no foot', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    for (const cls of STONE_FOOT_CLASSES) paint(cls, STONE_FOOT_FORM);
    const far = b.solids.small.shape;
    far.x += FAR_VIEWS * b.state.view.w;
    b.state.field.solids = [...(b.state.field.solids ?? [])];
    const list = copy(b.model.list(b.state, 0));
    expect(solidsOf(list).some((it) => it.id === b.solids.small.id)).toBe(false);
    expect(feetOf(list).map((it) => it.look)).toEqual(STONE_FOOT_CLASSES.filter((cls) => cls !== 'small'));
  }, TEST_MS);

  it('a stone a lord\'s ring cleared: its foot is listed through the show with the cleared tick and the share spent that its own item says, and no more after it', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    for (const cls of STONE_FOOT_CLASSES) paint(cls, STONE_FOOT_FORM);
    const cleared = b.solids.medium;
    const at = b.state.clock.tick;
    (cleared as Solid & { clearedAt?: number }).clearedAt = at;
    b.state.clock.tick += Math.floor(CLEARED_SHOW_TICKS / 2);
    b.model.tick(b.state, []);
    for (const alpha of ALPHAS) {
      const list = copy(b.model.list(b.state, alpha));
      const foot = feetOf(list).find((it) => it.id === cleared.id);
      const own = list.find((it) => it.kind === 'solid' && it.id === cleared.id && !isStoneFoot(it));
      expect(foot, `alpha ${alpha}`).toBeDefined();
      expect(own).toBeDefined();
      expect(own!.clearedAt).toBe(at);
      expect(own!.t).toBeGreaterThan(0);
      expect([foot!.clearedAt, foot!.t]).toEqual([own!.clearedAt, own!.t]);
      expect(list.indexOf(foot!)).toBeLessThan(list.indexOf(own!));
      // The others stand on, each with its foot, nothing cleared said.
      for (const other of feetOf(list)) if (other.id !== cleared.id) expect(other.clearedAt).toBeUndefined();
    }
    b.state.clock.tick = at + CLEARED_SHOW_TICKS;
    b.model.tick(b.state, []);
    const after = copy(b.model.list(b.state, 0));
    expect(solidsOf(after).some((it) => it.id === cleared.id)).toBe(false);
  }, TEST_MS);

  it('is laid by the painter named for the foot alone: never by the stone\'s painter of every form, and by no stand-in', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    const cls = STONE_FOOT_CLASSES[0];
    paint(cls, STONE_FOOT_FORM);
    const foot = feetOf(copy(b.model.list(b.state, 0)))[0]!;
    expect(foot.look).toBe(cls);
    for (const [look, form] of painted.splice(0)) unregister('solid', look, form);
    // No painter at all: the stand-in is laid once, by the stone's own item; the foot lays nothing.
    expect(lookFor('solid', cls, '')).toBeFalsy();
    const bare = recorder();
    expect(layItem(foot, bare.sink)).toBe(false);
    expect(bare.parts.length + bare.pictures.length).toBe(0);
    // A painter of every form and none of the foot: the foot is not handed to it.
    const seen: string[] = [];
    paint(cls, ANY, (item) => { seen.push(`stone ${item.form}`); });
    expect(layItem(foot, recorder().sink)).toBe(false);
    expect(seen).toEqual([]);
    // The foot's own: handed the foot.
    paint(cls, STONE_FOOT_FORM, (item) => { seen.push(`foot ${item.form}`); });
    expect(layItem(foot, recorder().sink)).toBe(true);
    expect(seen).toEqual([`foot ${STONE_FOOT_FORM}`]);
  }, TEST_MS);
});
