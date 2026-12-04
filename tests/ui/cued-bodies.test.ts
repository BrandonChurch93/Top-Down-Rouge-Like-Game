// One cue for an elite that comes on (the manager's BUILD-37, point 3 (c), as the lead mailed it on Dec 3, 2026;
// the scene agent's mail of 11:11 PM MT: `cuedBodies()` names the elites whose coming cue the scene's last tick
// lists, "copy what you keep", reached through an optional member). The app lays no edge arrow of its own on a
// body named there (src/ui/edge-marker.ts, guideMarkers; src/app/world.ts, cuedOf): one cue where both would say it.
// The scene here is made up: the level's own needs a browser.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { cuedOf } from '../../src/app/world';
import type { Enemy, State } from '../../src/sim/contract/index';
import { bossMarkerForm, CHEST_MARKER, CHEST_SOURCE, chestMarkerForm, CHEVRON_SOURCE, ELITE_MARKER, elitesToFind, guideMarkers } from '../../src/ui/edge-marker';
import { hudRowShare } from '../../src/ui/hud-top';
import { textScales } from '../../src/ui/window-rule';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const NONE = 0; // no gold: the arrows do not read it
type Spot = (v: State['view']) => { x: number; y: number };
const LEFT: Spot = (v) => ({ x: v.x - v.w, y: v.y });
const RIGHT: Spot = (v) => ({ x: v.x + v.w, y: v.y });
const BELOW: Spot = (v) => ({ x: v.x, y: v.y + v.h });

function ride(window: string) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const lay = core.layout();
  const forms = {
    chest: chestMarkerForm(layoutFile(CHEST_SOURCE.id, CHEST_SOURCE.moment, lay.family))!,
    elite: bossMarkerForm(layoutFile(CHEVRON_SOURCE.id, CHEVRON_SOURCE.moment, lay.family))!,
  };
  return { state, lay, forms, row: hudRowShare(lay, BASE) };
}
const addElite = (state: State, at: Spot): number => {
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length + 1;
  state.enemies.push({ ...(state.enemies[0] ?? {}), id, form: 'elite', pos: at(state.view), gone: false } as unknown as Enemy);
  return id;
};
const named = (els: { name: string }[], name: string): string[] => els.filter((el) => el.name.startsWith(name)).map((el) => el.name);

describe('CUED BODIES: no arrow of the app on an elite whose coming cue the scene draws', () => {
  for (const window of WINDOWS) {
    it(`${window}: two elites out of view, the scene cues one: one arrow, the other's; both cued, none; a chest's arrow stays`, () => {
      const { state, lay, forms, row } = ride(window);
      const a = addElite(state, LEFT);
      const b = addElite(state, RIGHT);
      state.field.chests.push({ id: state.field.chests.length, pos: BELOW(state.view), source: 'elite', baseGold: NONE, opened: false, touched: false });
      expect(elitesToFind(state).map((e) => e.id)).toEqual([a, b]);
      const both = guideMarkers(forms, state, lay, row);
      expect(named(both, ELITE_MARKER)).toEqual([`${ELITE_MARKER}, left`, `${ELITE_MARKER}, right`]);
      // Nobody cued is as it was before the scene named anybody.
      expect(guideMarkers(forms, state, lay, row, [])).toEqual(both);
      const one = guideMarkers(forms, state, lay, row, [a]);
      expect(named(one, ELITE_MARKER)).toEqual([`${ELITE_MARKER}, right`]);
      expect(named(guideMarkers(forms, state, lay, row, [b]), ELITE_MARKER)).toEqual([`${ELITE_MARKER}, left`]);
      const none = guideMarkers(forms, state, lay, row, [b, a]);
      expect(named(none, ELITE_MARKER)).toEqual([]);
      // The chest's arrow is no cue of the scene's: it stands whatever is cued.
      for (const got of [both, one, none]) expect(named(got, CHEST_MARKER).length).toBe(1);
      // An id the state does not hold hides nothing.
      expect(guideMarkers(forms, state, lay, row, [a + b])).toEqual(both);
    });
  }

  it('the scene\'s list is copied (it is used again by the next tick); a scene with no such part cues nobody', () => {
    const own: number[] = [];
    const scene = { cuedBodies: (): readonly number[] => own };
    const [first, second] = WINDOWS.map((_, i) => i) as [number, number];
    own.push(first);
    const kept = cuedOf(scene);
    expect(kept).toEqual([first]);
    own.length = 0;
    own.push(second);
    expect(kept).toEqual([first]);
    expect(cuedOf(scene)).toEqual([second]);
    expect(cuedOf({})).toEqual([]);
  });
});
