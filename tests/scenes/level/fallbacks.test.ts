// The stand-ins that are FALLBACKS (the lead's row of Dec 6, 2026, 1:04 AM MT, on the mapper's read of the
// trial head: "standins.ts l.14 still lists level.ground, and its words end at the painted floor of LA1,
// which stands in the pack (floor-la1) and is answered by src/world/floors. So land 1 counts one stand-in
// that no player sees ... is that line still drawn on any page a player can reach, or only on a page with
// no pack? If only with no pack: word or mark the list so the count's tool (the mapper's) can tell a
// fallback from a stand-in").
// MEASURED here: with the floors' painter named for the grounds its pack names (src/world/floors,
// registerFloors: the same lands `paintFloors` names with the pack), the ground of every window of a level
// of the first land is the painter's, the stand-in lays no part of it and `level.ground` has left the
// scene's live list; with no painter named (a pack that did not load, a page with no pack) the stand-in
// lays it. So the line is drawn only where the pack does not stand: a fallback, and marked so by name.
import { afterEach, describe, expect, it } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { FIRST_LAND } from '../../../src/scenes/level/lands';
import { SceneModel } from '../../../src/scenes/level/model';
import { groundStandIn } from '../../../src/scenes/level/parts';
import { FALLBACKS, FALLBACK_WORD, STAND_INS, standInsMarkdown } from '../../../src/scenes/level/standins';
import { layItem, standInIdsLeft } from '../../../src/scenes/level/table';
import { registerFloors, unregisterFloors } from '../../../src/world/floors/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The stand-in of the first land's floor, by the scene's own word. */
const GROUND = groundStandIn(FIRST_LAND);

/** The ground's item of the demo state, a level of the first land, in a window. */
function groundOf(window: string): { state: State; ground: DrawItem } {
  // The bed tests no view: its body is laid at no view, by name.
  const state = demoScene(aspectOf(window), undefined, ZOOM_NONE).state;
  const model = new SceneModel();
  model.tick(state, []);
  const ground = copy(model.list(state, 0)).find((it) => it.kind === 'ground')!;
  return { state, ground };
}

let named = false;
afterEach(() => {
  if (named) unregisterFloors();
  named = false;
});

describe('the stand-ins that are fallbacks', () => {
  it('names each fallback once among the stand-ins, the first land\'s ground among them, and its words say the word', () => {
    const ids = STAND_INS.map((s) => s.id);
    expect(new Set(FALLBACKS).size).toBe(FALLBACKS.length);
    for (const id of FALLBACKS) expect(ids, id).toContain(id);
    expect(FALLBACKS).toContain(GROUND);
    for (const s of STAND_INS) expect(s.endsWhen.includes(FALLBACK_WORD), s.id).toBe(FALLBACKS.includes(s.id));
    // The list for the register says them too, each by its id.
    for (const id of FALLBACKS) expect(standInsMarkdown()).toContain(`- \`${id}\``);
  }, TEST_MS);

  it('the first land\'s ground: the stand-in lays it where no painter is named, and lays nothing of it where the floors\' painter is; then it has left the live list, and the ids that left are the fallbacks named', () => {
    for (const window of PHASE_1_WINDOWS) {
      const { ground } = groundOf(window);
      expect(ground.look, window).toBe(FIRST_LAND);
      // RED CONTROL: no painter (a pack that did not load): the stand-in's parts, and the id on the live list.
      const bare = recorder();
      expect(layItem(ground, bare.sink), window).toBe(false);
      expect(bare.parts.length, window).toBeGreaterThan(0);
      const before = standInIdsLeft(FIRST_LAND);
      expect(before.has(GROUND), window).toBe(true);
      // The floors' painter named as its pack names it: the painter lays the ground, the stand-in no part.
      registerFloors();
      named = true;
      // What is laid while the painter is at work is the painter's (table.ts, layItem, `painting`); what is
      // laid outside it would be a stand-in's.
      const painted = recorder();
      let painting = false;
      let ownAtStart = -1;
      let ownAtEnd = -1;
      const count = (): number => painted.parts.length + painted.pictures.length;
      expect(layItem(ground, painted.sink, (on) => { painting = on; if (on) ownAtStart = count(); else ownAtEnd = count(); }), window).toBe(true);
      expect(painting, window).toBe(false);
      expect([ownAtStart, ownAtEnd], `${window}: nothing before the painter and nothing after it`).toEqual([0, count()]);
      expect(painted.pictures.length, window).toBeGreaterThan(0);
      expect(bare.pictures, window).toEqual([]);
      const after = standInIdsLeft(FIRST_LAND);
      expect([...before].filter((id) => !after.has(id)).sort(), window).toEqual([...FALLBACKS].sort());
      unregisterFloors();
      named = false;
    }
  }, TEST_MS);
});
