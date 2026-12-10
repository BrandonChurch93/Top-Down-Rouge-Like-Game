// THE LINE IS ON in the game as built (the lead's rulings of Dec 5, 2026, 3:13 and 3:25 AM MT: "THE FLIP of
// MARK_LINE_LISTED: YES ... as ONE sha OF ITS OWN (the switch, its red-first test and your stills)";
// kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 9, "One named switch"; kit/REQUESTS.md R123).
// What the listing is, switch on, is held by mark-line.test.ts, which turns the switch on by hand; this file
// holds that the tree's own word is ON: a model and a view made with no word of the test's list the line.
// No number of the game is typed: every length is a setting or a body's own size.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { MARK_LINE_LISTED, isLined } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { modelLessEdges } from './less-edges';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** This file's own time limit, in milliseconds: it builds the scene's view and reads no pack. */
const TEST_MS = 60_000;
/** A length of the plan to size the test's marks by: the knight's own radius. */
const R = settingNumber('rider_body_radius_L');
/** How large the marks are, in the knight's radii, and how long they stand, in ticks: the test's own. */
const AT = { reach: 4, span: 30 } as const;

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  await import('pixi.js');
  viewModule = await import('../../../src/scenes/level/view');
}, TEST_MS);

/** A state with no mark but two in their tell at the knight: one a body of the row enemy laid, one a boss's. */
function made(window: string): { state: State; body: Hazard; boss: Hazard } {
  const state = demoScene(aspectOf(window)).state;
  state.hazards = [];
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  const maker = state.enemies.find((e) => !e.gone)!;
  const mark = (owner: 'enemies' | 'boss', ownerId: number): Hazard => addHazard(state, {
    ownerId, owner, attack: 'a mark of the test', class: 'Hit', phase: 'tell',
    shape: { kind: 'circle', x, y, r: R * AT.reach }, liveAt: tick + AT.span, endAt: tick + AT.span * 2, once: false, own: {}, tellAt: tick - AT.span,
  });
  return { state, body: mark('enemies', maker.id), boss: mark('boss', -1) };
}

const marksOf = (list: readonly DrawItem[], id: number): DrawItem[] => list.filter((o) => o.kind === 'hazard' && o.id === id);

describe('the line\'s one switch is ON in the game as built (addendum 029, rule 9; the lead\'s ruling of Dec 5, 2026, 3:13 AM MT)', () => {
  it('the tree\'s word says so, and a model made with no word starts by it', () => {
    expect(MARK_LINE_LISTED).toBe(true);
    expect(new SceneModel().markLine).toBe(true);
  }, TEST_MS);

  it('a model made with no word lists a body\'s mark twice, the second as its line after the last body and before the first health mark, and a boss\'s once, in every window of Phase 1', () => {
    for (const window of PHASE_1_WINDOWS) {
      const m = made(window);
      expect(isLined(m.body), window).toBe(true);
      expect(isLined(m.boss), window).toBe(false);
      const model = modelLessEdges();
      model.tick(m.state, []);
      const list = copy(model.list(m.state, 0));
      const own = marksOf(list, m.body.id);
      expect(own.map((o) => o.line), window).toEqual([undefined, true]);
      expect({ ...own[1]!, line: undefined }, window).toEqual(own[0]);
      expect(marksOf(list, m.boss.id).map((o) => o.line), window).toEqual([undefined]);
      const line = list.indexOf(own[1]!);
      // The last body's own item: a winding body's striking part, listed over the knight, is no body's place.
      const lastBody = list.reduce((at, o, i) => (o.kind === 'enemy' && !o.windPart ? i : at), -1);
      const firstHealth = list.findIndex((o) => o.kind === 'health');
      const knight = list.findIndex((o) => o.kind === 'rider');
      expect(lastBody, window).toBeGreaterThanOrEqual(0);
      expect(line, window).toBeGreaterThan(lastBody);
      if (firstHealth >= 0) expect(line, window).toBeLessThan(firstHealth);
      expect(line, window).toBeLessThan(knight);
    }
  }, TEST_MS);

  it('a view made with no word starts by it too', () => {
    expect(new viewModule.LevelView().markLine).toBe(true);
  }, TEST_MS);
});
