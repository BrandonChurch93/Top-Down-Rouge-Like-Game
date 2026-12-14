// THE COMING CUE READS THE STRIP THAT STANDS ON THE SCREEN (row O592; the lead's ruling of Dec 5, 2026, 3:53
// AM MT; src/sim/contract/types.ts, ViewSize.hudRow: "the scene reads it for the far end of a coming cue,
// which it holds clear of the strip that stands in the field"; src/sim/contract/state.ts, hudRowFoot:
// "a reader that draws under a fight's bar reads base.hudTop").
// Before this file the scene read the boss's block (State.view.base.hudTop) in the field too, where no
// block hangs under the row: an elite who stood under the row and over the block's foot was cued as one
// not yet in the field, and a cue down from the top was held the block's depth under the window's top.
// THE ROW IS LAID BY THE TEST'S HAND: the app's view hands the rules no row today (src/ui/hud-top.ts,
// windowView and viewInputOf name no hudRow), so the row is the app's own measure of it (hudRowShare, the
// share of the window's height the app lays its own markers by) laid by the contract's setViewBase, as the
// rules lay it from an input `view` that says one (tests/sim/loop/view-row.test.ts).
// WHAT THIS FILE HOLDS, on the scene's demo state with each window's own view as the app hands it to the
// rules (src/ui/hud-top.ts, windowView) and that row, an elite put by hand, by TWIN STATES and no figure
// of its own:
//  1. the bed: a window of Phase 1 says a row of its own, above the block's foot;
//  2. in the field (no boss held, the run live) the cue is the cue of a window whose strip IS the row;
//  3. where a boss is held the cue is the cue of a window that says no row: the block's foot, as before;
//  4. where the run is no more live the same: the block's foot.
// No number of the game is typed: every place is a share of the view, of the two feet or of his radius.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildData, hudRowFoot, setViewBase } from '../../../src/sim/contract/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, RING_COMING } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { hudRowShare, windowView } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { PHASE_1_WINDOWS, aspectOf, copy, windowPx } from './run';

/** The limit of a test of this file, in milliseconds: it rides no loop of the rules. */
const TEST_MS = 120_000;
const DATA = buildData();
const PER_CENT = 100;
const TEXT_PCT = textScales()[0]! * PER_CENT;
/** Zooms to try: 1.00x, one closer and one farther, shares of the test's own. */
const ZOOMS = [1, 0.75, 1.5] as const;
/** Where across the view's width he is put, as shares of it. */
const ACROSS = [0.5, 0.9] as const;
/** The words of the contract for a run that is no more live (src/sim/contract/types.ts, RunPhase). */
const NOT_LIVE: readonly State['run']['phase'][] = ['settling', 'victory'];

/** The window at 1.00x as the app hands it to the rules, with the row as the app measures it, at a zoom that stands. */
function stateOf(name: string, zoom: number): State {
  const state = demoScene(aspectOf(name)).state;
  const win = referenceWindow(name, windowPx(name));
  const lay = layoutWindow(win);
  const size = windowView(win, lay, DATA, TEXT_PCT);
  state.view.zoom = zoom;
  setViewBase(state, size.w, size.h, size.hudTop ?? 0, size.hudOver, size.hudTray, hudRowShare(lay, TEXT_PCT) * size.h);
  return state;
}
/** The demo scene holds a boss in his fight; the field holds none. */
function inField(state: State): State {
  state.boss = null;
  return state;
}
/** The twin of a state: the same window with one strip alone, `strip` deep at 1.00x, and no row said. */
function twin(state: State, strip: number): State {
  state.view.base.hudTop = strip;
  delete state.view.base.hudRow;
  return state;
}
function put(e: Enemy, x: number, y: number): void {
  e.pos = { x, y };
  e.prev = { x, y };
  e.vel = { x: 0, y: 0 };
  e.onScreenTick = -1;
}
/** How far outside an edge the rules bring one on (src/sim/director/index.ts: the spawn margin and his radius). */
const outBy = (e: Enemy): number => settingNumber('spawn_ring_margin_L') + e.radius;
const eliteOf = (state: State, form: string): Enemy => state.enemies.find((o) => o.form === form)!;
/** The coming cues of one picture, on a model of its own. */
function cues(state: State): DrawItem[] {
  const model = new SceneModel();
  model.tick(state, []);
  return copy(model.list(state, 0).filter((o) => o.kind === 'ring' && o.look === RING_COMING));
}
/** The windows of Phase 1 that say a row of their own. */
const ROWED = PHASE_1_WINDOWS.filter((name) => stateOf(name, 1).view.base.hudRow !== undefined);

/**
 * Every case: a window with a row, a zoom, an elite form, a place across the width, and a height: outside
 * over the window's top, between the two feet, and on the block's foot. `make` hands a fresh state with
 * him put; `row` and `block` are the two strips at 1.00x.
 */
function each(run: (said: string, make: (prepare: (state: State) => State) => State, row: number, block: number) => void): number {
  let asked = 0;
  for (const name of ROWED) {
    for (const zoom of ZOOMS) {
      for (const form of ELITE_FORMS) {
        for (const across of ACROSS) {
          const first = stateOf(name, zoom);
          const row = hudRowFoot(first);
          const block = first.view.base.hudTop;
          const top = first.view.y - first.view.h / 2;
          const rowFoot = top + row * zoom;
          const blockFoot = top + block * zoom;
          const heights = [top - outBy(eliteOf(first, form)), (rowFoot + blockFoot) / 2, blockFoot];
          heights.forEach((y, at) => {
            const make = (prepare: (state: State) => State): State => {
              const state = prepare(stateOf(name, zoom));
              const e = eliteOf(state, form);
              put(e, state.view.x - state.view.w / 2 + state.view.w * across, y);
              return state;
            };
            run(`${name} x${zoom}, ${form}, ${across} across, height ${at}`, make, row, block);
            asked++;
          });
        }
      }
    }
  }
  return asked;
}

describe('the coming cue reads the strip that stands on the screen (row O592)', () => {
  it('the bed: a window of Phase 1 says a row of its own, above the foot of the boss\'s block', () => {
    expect(ROWED.length).toBeGreaterThan(0);
    for (const name of ROWED) {
      const base = stateOf(name, 1).view.base;
      expect(base.hudRow, name).toBeGreaterThan(0);
      expect(base.hudRow, name).toBeLessThan(base.hudTop);
    }
  }, TEST_MS);

  it('in the field the cue is the cue of a window whose strip is the row, and not that of the block', () => {
    let unlike = 0;
    const asked = each((said, make, row, block) => {
      const got = cues(make(inField));
      expect(got, said).toEqual(cues(make((state) => twin(inField(state), row))));
      // RED CONTROL of the bed: the two strips do not say one cue everywhere.
      if (JSON.stringify(got) !== JSON.stringify(cues(make((state) => twin(inField(state), block))))) unlike++;
    });
    expect(asked).toBeGreaterThan(0);
    expect(unlike).toBeGreaterThan(0);
  }, TEST_MS);

  it('where a boss is held the cue is the cue of a window that says no row: the block\'s foot', () => {
    const asked = each((said, make, _row, block) => {
      const state = make((s) => s);
      expect(state.boss, said).not.toBeNull();
      expect(cues(state), said).toEqual(cues(make((s) => twin(s, block))));
    });
    expect(asked).toBeGreaterThan(0);
  }, TEST_MS);

  it('where the run is no more live the cue is held by the block\'s foot too', () => {
    const asked = each((said, make, _row, block) => {
      for (const phase of NOT_LIVE) {
        const ended = (s: State): State => { inField(s).run.phase = phase; return s; };
        expect(cues(make(ended)), `${said}, ${phase}`).toEqual(cues(make((s) => twin(ended(s), block))));
      }
    });
    expect(asked).toBeGreaterThan(0);
  }, TEST_MS);
});
