// The guide arrows to chests and elites out of view (src/ui/edge-marker.ts, guideMarkers and clearOfHud;
// game-plan/BALANCE-feel.md l.128, l.405; game-plan/GAME-PLAN-settings.md l.39). The chest and the elite are laid
// on the state by hand at places read from the view; the forms are the composed ones; nothing is typed.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createStore } from '../../src/app/store';
import { proseNumber, settingWord } from '../../src/data/index';
import type { Enemy, State } from '../../src/sim/contract/index';
import { bound } from '../../src/ui/bound';
import { DIMMED_STATE } from '../../src/ui/compose';
import { bossMarkerForm, CHEST_MARKER, CHEST_SOURCE, chestMarkerForm, chestsToFind, CHEVRON_SOURCE, clearOfHud, ELITE_MARKER, elitesToFind, guideMarkers, hudSafe, inSight, pinOnBorder } from '../../src/ui/edge-marker';
import type { Side } from '../../src/ui/edge-marker';
import { hudRowShare, TOP_PINS } from '../../src/ui/hud-top';
import type { LayoutElement } from '../../src/ui/layouts';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2;
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const NEAR = 6; // the digits a place in the window is held to: the arithmetic's, not the game's
const NONE = 0; // no gold: the arrows do not read it
type Spot = (v: State['view']) => { x: number; y: number };
const BEYOND: Record<Side, Spot> = {
  left: (v) => ({ x: v.x - v.w, y: v.y }),
  right: (v) => ({ x: v.x + v.w, y: v.y }),
  top: (v) => ({ x: v.x, y: v.y - v.h }),
  bottom: (v) => ({ x: v.x, y: v.y + v.h }),
};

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
  return { core, state, lay, forms, row: hudRowShare(lay, BASE) };
}
const addChest = (state: State, at: Spot): void => {
  state.field.chests.push({ id: state.field.chests.length, pos: at(state.view), source: 'elite', baseGold: NONE, opened: false, touched: false });
};
const addElite = (state: State, at: Spot): void => {
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
  state.enemies.push({ ...(state.enemies[0] ?? {}), id, form: 'elite', pos: at(state.view), gone: false } as unknown as Enemy);
};
/** The marker's box in the window, in pixels. */
const rectOf = (el: LayoutElement, lay: WindowLayout) => {
  const [x, y, width, height] = el.box as [number, number, number, number];
  return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
};
const toX = (v: State['view'], lay: WindowLayout, x: number): number => ((x - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
const toY = (v: State['view'], lay: WindowLayout, y: number): number => ((y - (v.y - v.h / HALF)) / v.h) * lay.heightPx;

describe('the guide arrows to chests and elites', () => {
  it('the setting offscreen_arrows gives the store its word, and the app can be told another', () => {
    const store = createStore();
    expect(store.guideArrows()).toBe(settingWord('offscreen_arrows') === 'on');
    store.setGuideArrows(!store.guideArrows());
    expect(store.guideArrows()).toBe(settingWord('offscreen_arrows') !== 'on');
  });

  for (const window of WINDOWS) {
    it(`${window}: nothing in view, no arrow; a chest and an elite beyond each side pin one arrow each on that side, dim, in the composed forms`, () => {
      const inside = ride(window);
      addChest(inside.state, (v) => ({ x: v.x, y: v.y + v.h / (HALF * HALF) }));
      addElite(inside.state, (v) => ({ x: v.x, y: v.y + v.h / (HALF * HALF) }));
      expect(chestsToFind(inside.state).length).toBe(1);
      expect(elitesToFind(inside.state).length).toBe(1);
      expect(guideMarkers(inside.forms, inside.state, inside.lay, inside.row)).toEqual([]);

      for (const side of Object.keys(BEYOND) as Side[]) {
        const { state, lay, forms, row } = ride(window);
        addChest(state, BEYOND[side]);
        addElite(state, BEYOND[side]);
        const v = state.view;
        const safe = hudSafe(v, row * v.base.h);
        const got = guideMarkers(forms, state, lay, row);
        expect(got.map((m) => m.name).sort()).toEqual([`${CHEST_MARKER}, ${side}`, `${ELITE_MARKER}, ${side}`].sort());
        const lying = side === 'top' || side === 'bottom';
        for (const marker of got) {
          const chest = marker.name.startsWith(CHEST_MARKER);
          // Dimmer than the danger marks: the elite's by the composer's own dim, the chest's by the styles' dimmed
          // state on its plate (tests/ui/chest-marker.test.ts).
          if (chest) { expect(marker.off).toBeUndefined(); expect((marker.children ?? []).map((child) => child.state)).toContain(DIMMED_STATE); } else expect(marker.off).toBe(true);
          const form = chest ? forms.chest : forms.elite;
          const [, , fw, fh] = form.box as [number, number, number, number];
          // The composed size; a marker that is not square lies along the way it points.
          expect(marker.box!.slice(HALF)).toEqual(lying ? [fh, fw] : [fw, fh]);
          // The chest's keeps its plate and its chest; the elite's is the backing and the arrow, without the boss's mark.
          const names = (marker.children ?? []).map((c) => c.name);
          if (chest) expect(names).toEqual((form.children ?? []).map((c) => c.name));
          else { expect(names.length).toBeGreaterThan(1); expect(names.some((n) => /mark$/.test(n))).toBe(false); }
          // The mark stays upright: only the arrow, or a plate cut to point, is turned.
          for (const child of marker.children ?? []) if (child.picture !== undefined) expect(child.rotate).toBeUndefined();
          // In the window: inside the rectangle, its outer side on the border of the row's strip.
          const box = rectOf(marker, lay);
          if (side === 'left') expect(box.x).toBeCloseTo(toX(v, lay, safe.left), NEAR);
          if (side === 'right') expect(box.x + box.width).toBeCloseTo(toX(v, lay, safe.right), NEAR);
          if (side === 'top') expect(box.y).toBeCloseTo(toY(v, lay, safe.top), NEAR);
          if (side === 'bottom') expect(box.y + box.height).toBeCloseTo(toY(v, lay, safe.bottom), NEAR);
        }
      }
    });

    it(`${window}: an elite or a chest seen in the band at an edge carries no arrow; one step past the screen's edge it does; under the top strip counts as off`, () => {
      // The lead's ruling of Dec 3, 2026, 12:14 PM MT (the PICK of src/ui/edge-marker.ts). The step is half the
      // band: the plan's own inset, halved to stand in the band's middle and as far past the edge.
      const inset = proseNumber('edge_marker_inset_sides_bottom_L');
      const below = proseNumber('edge_marker_inset_below_top_hud_L');
      type Case = { side: Side; inBand: Spot; past: Spot };
      const cases = (stripL: number): Case[] => [
        { side: 'left', inBand: (v) => ({ x: v.x - v.w / HALF + inset / HALF, y: v.y }), past: (v) => ({ x: v.x - v.w / HALF - inset / HALF, y: v.y }) },
        { side: 'right', inBand: (v) => ({ x: v.x + v.w / HALF - inset / HALF, y: v.y }), past: (v) => ({ x: v.x + v.w / HALF + inset / HALF, y: v.y }) },
        { side: 'bottom', inBand: (v) => ({ x: v.x, y: v.y + v.h / HALF - inset / HALF }), past: (v) => ({ x: v.x, y: v.y + v.h / HALF + inset / HALF }) },
        // The top: in the band under the strip it is seen; under the strip itself it is not.
        { side: 'top', inBand: (v) => ({ x: v.x, y: v.y - v.h / HALF + stripL * v.zoom + below / HALF }), past: (v) => ({ x: v.x, y: v.y - v.h / HALF + (stripL * v.zoom) / HALF }) },
      ];
      const probe = ride(window);
      for (const [i, one] of cases(probe.row * probe.state.view.base.h).entries()) {
        const seen = ride(window);
        addChest(seen.state, one.inBand);
        addElite(seen.state, one.inBand);
        const v = seen.state.view;
        const stripL = seen.row * v.base.h;
        const at = one.inBand(v);
        // The case tells the two rules apart: the band's place is outside l.405's rectangle (the border's rule
        // alone pins an arrow there) and on the screen.
        expect(pinOnBorder(hudSafe(v, stripL), at)?.side, `case ${i}`).toBe(one.side);
        expect(pinOnBorder(inSight(v, stripL), at)).toBeNull();
        expect(guideMarkers(seen.forms, seen.state, seen.lay, seen.row)).toEqual([]);

        const gone = ride(window);
        addChest(gone.state, one.past);
        addElite(gone.state, one.past);
        expect(pinOnBorder(inSight(gone.state.view, stripL), one.past(gone.state.view))?.side).toBe(one.side);
        const got = guideMarkers(gone.forms, gone.state, gone.lay, gone.row);
        expect(got.map((m) => m.name).sort()).toEqual([`${CHEST_MARKER}, ${one.side}`, `${ELITE_MARKER}, ${one.side}`].sort());
        // Pinned on l.405's border as before: where the border's rule puts a thing one whole view away on that side.
        const far = ride(window);
        addChest(far.state, BEYOND[one.side]);
        addElite(far.state, BEYOND[one.side]);
        const farGot = guideMarkers(far.forms, far.state, far.lay, far.row);
        expect(got.map((m) => m.box)).toEqual(farGot.map((m) => m.box));
      }
    });

    it(`${window}: an opened chest and a fallen elite have no arrow; a regular enemy never has one`, () => {
      const { state, lay, forms, row } = ride(window);
      addChest(state, BEYOND.right);
      addElite(state, BEYOND.left);
      expect(guideMarkers(forms, state, lay, row).length).toBe(HALF);
      state.field.chests.at(-1)!.opened = true;
      state.enemies.at(-1)!.gone = true;
      expect(guideMarkers(forms, state, lay, row)).toEqual([]);
      state.enemies.at(-1)!.gone = false;
      state.enemies.at(-1)!.form = 'regular';
      expect(guideMarkers(forms, state, lay, row)).toEqual([]);
    });

    it(`${window}: a marker stands on no part of the HUD: over the build's slots or the boss's block it goes under the part`, () => {
      const { core, state, lay, forms, row } = ride(window);
      const hud = bound('boss_bar', layoutFile('boss_bar', 'bar_giant', lay.family), state, core.ui(), true).elements;
      const parts = hud.filter((el) => el.hidden !== true && el.box !== undefined && el.pin !== undefined && TOP_PINS.includes(el.pin as Pin)).map((el) => rectOf(el, lay));
      expect(parts.length).toBeGreaterThan(0);
      const over = (r: { x: number; y: number; width: number; height: number }): boolean =>
        parts.some((p) => r.x < p.x + p.width && p.x < r.x + r.width && r.y < p.y + p.height && p.y < r.y + r.height);
      // Straight above the window's middle (under the boss's block), and above each top corner (the slots, Pause).
      const spots: Spot[] = [BEYOND.top, (v) => ({ x: v.x - v.w, y: v.y - v.h }), (v) => ({ x: v.x + v.w, y: v.y - v.h }), (v) => ({ x: v.x - v.w / HALF + v.w / PCT, y: v.y - v.h })];
      for (const spot of spots) { addChest(state, spot); addElite(state, spot); }
      const raw = guideMarkers(forms, state, lay, row);
      expect(raw.length).toBe(spots.length * HALF);
      // With the boss's bar on the screen the row's border runs through the block: a marker lies over it.
      expect(raw.some((m) => over(rectOf(m, lay)))).toBe(true);
      const clear = clearOfHud(raw, hud, lay, state.view);
      expect(clear.length).toBe(raw.length);
      for (const [i, marker] of clear.entries()) {
        const was = rectOf(raw[i]!, lay);
        const now = rectOf(marker, lay);
        expect(over(now)).toBe(false);
        // It only ever goes down, and one that lay clear is left where it was.
        expect(now.x).toBeCloseTo(was.x, NEAR);
        expect(now.y).toBeGreaterThanOrEqual(was.y);
        if (!over(was)) expect(marker).toBe(raw[i]);
        // It stays in the window.
        expect(now.y + now.height).toBeLessThan(lay.heightPx);
      }
    });
  }
});
