// One body, one edge cue, for a going as for a coming (row O1662; the lead's YES of Dec 4, 2026, 12:30 AM MT, on
// the scene's ask (e): "the coming's rule mirrored for a going (the scene names goings in cuedBodies, the app lays
// no square while it does)"; src/contracts/level-scene.ts, LevelScene.cuedBodies: "an elite coming on; one soon
// going off where the scene lists its cue at the edge ... Its reader is the screens' app, which ... lays none on
// a body named here: one edge cue on a body at a time").
// THE FAULT (SEEN on the iPad at the first boss's lesson, level 6 of land 1, Dec 5, 2026): the elite that withdrew
// at the warning rode off with the scene's gold cue on him, and the app's own square (withdrawCues) stood on the
// border at the same time: two cues on one body. The app took the scene's names for a coming alone.
// The scene here is made up, as in tests/ui/cued-bodies.test.ts: the level's own needs a browser. Every
// expectation is read from the view and the composed marker; the ids are the places of a list.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { State } from '../../src/sim/contract/index';
import { bossMarkerForm, CHEVRON_SOURCE, leavingOf, warningStands, WITHDRAW_CUE, withdrawCues } from '../../src/ui/edge-marker';
import type { Leaving } from '../../src/ui/edge-marker';
import { hudRowShare } from '../../src/ui/hud-top';
import type { LayoutElement } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import type { WindowLayout } from '../../src/ui/window-rule';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';
import { warn } from './binders/boss_helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const FIRST = 0; // the first fight of the level
// Two elites by the places of a list: the ids they had.
const [A, B, NOBODY] = WINDOWS.map((_, i) => i) as [number, number, number];

/** The door as the cure widens it: the scene's names last. Read by a cast, so the file compiles on the tree before. */
type Cues = (form: LayoutElement, state: State, lay: WindowLayout, leaving: readonly Leaving[], stripShare?: number, cued?: readonly number[]) => LayoutElement[];
const cues = withdrawCues as Cues;

function ride(window: string) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const lay = core.layout();
  const form = bossMarkerForm(layoutFile(CHEVRON_SOURCE.id, CHEVRON_SOURCE.moment, lay.family))!;
  warn(state, FIRST);
  const v = state.view;
  // One that stood beyond the left edge, one beyond the right: each has its cue on its own side.
  const left = leavingOf(state, A, { x: v.x - v.w, y: v.y });
  const right = leavingOf(state, B, { x: v.x + v.w, y: v.y });
  return { state, lay, form, row: hudRowShare(lay, BASE), left, right };
}
const names = (els: LayoutElement[]): string[] => els.map((el) => el.name);

describe('ONE CUE ON A GOING: no square of the app on an elite whose going cue the scene draws', () => {
  for (const window of WINDOWS) {
    it(`${window}: two elites withdrew, the scene cues one: one square, the other's; both cued, none; and the square stands again when the scene names him no more`, () => {
      const { state, lay, form, row, left, right } = ride(window);
      expect(warningStands(state)).toBe(true);
      const both = cues(form, state, lay, [left, right], row);
      expect(names(both)).toEqual([`${WITHDRAW_CUE}, left`, `${WITHDRAW_CUE}, right`]);
      // Nobody cued is as it was before the scene named anybody.
      expect(cues(form, state, lay, [left, right], row, [])).toEqual(both);
      // The scene lists the gold cue of the one going off on the left: the app lays the other's square alone.
      expect(names(cues(form, state, lay, [left, right], row, [A]))).toEqual([`${WITHDRAW_CUE}, right`]);
      expect(names(cues(form, state, lay, [left, right], row, [B]))).toEqual([`${WITHDRAW_CUE}, left`]);
      expect(cues(form, state, lay, [left, right], row, [B, A])).toEqual([]);
      // He is off the field and the scene names him no more: his square stands again, where it stood.
      expect(cues(form, state, lay, [left, right], row, [])).toEqual(both);
      // A name that is none of theirs hides nothing.
      expect(cues(form, state, lay, [left, right], row, [NOBODY])).toEqual(both);
    });
  }
});
