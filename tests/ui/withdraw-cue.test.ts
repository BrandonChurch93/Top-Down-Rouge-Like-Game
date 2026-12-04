// The edge cue of an elite that withdraws at a boss's warning (src/ui/edge-marker.ts, withdrawCues): the elite's
// own marker on the HUD-safe border, on the side with the least ground left to it, while the warning stands.
// Every expectation is read from the view, the composed marker and the elite's standing arrow.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Enemy, State } from '../../src/sim/contract/index';
import { bossMarker, bossMarkerForm, CHEVRON_SOURCE, ELITE_MARKER, guideMarkers, hudSafe, inDrawOrder, leavingOf, warningStands, WITHDRAW_CUE, withdrawCues } from '../../src/ui/edge-marker';
import type { Leaving, Side } from '../../src/ui/edge-marker';
import { hudRowShare } from '../../src/ui/hud-top';
import type { LayoutElement } from '../../src/ui/layouts';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';
import { stand, warn } from './binders/boss_helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2;
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const NEAR = 6; // the digits a place in the window is held to: the arithmetic's, not the game's
const FIRST = 0; // the first fight of the level; the first of a list
const SIDES: Side[] = ['left', 'right', 'top', 'bottom'];

type Offset = (v: State['view']) => { rx: number; ry: number };
/** A step in from an edge, smaller than half of either side of the view. */
const step = (v: State['view']): number => Math.min(v.w, v.h) / (HALF * HALF * HALF);
/** In view, a step in from the middle of each edge: that edge has the least ground left. */
const INSIDE: Record<Side, Offset> = {
  left: (v) => ({ rx: -v.w / HALF + step(v), ry: step(v) }),
  right: (v) => ({ rx: v.w / HALF - step(v), ry: -step(v) }),
  top: (v) => ({ rx: step(v), ry: -v.h / HALF + step(v) }),
  bottom: (v) => ({ rx: -step(v), ry: v.h / HALF - step(v) }),
};
/** Out of view, beyond each edge. */
const BEYOND: Record<Side, Offset> = {
  left: (v) => ({ rx: -v.w, ry: step(v) }),
  right: (v) => ({ rx: v.w, ry: -step(v) }),
  top: (v) => ({ rx: step(v), ry: -v.h }),
  bottom: (v) => ({ rx: -step(v), ry: v.h }),
};

function ride(window: string) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const lay = core.layout();
  const form = bossMarkerForm(layoutFile(CHEVRON_SOURCE.id, CHEVRON_SOURCE.moment, lay.family))!;
  return { state, lay, form, row: hudRowShare(lay, BASE) };
}
/** The elite that stood at an offset from the view's middle, as it is kept on the tick it withdraws. */
const leavingAt = (state: State, at: Offset): Leaving => {
  const { rx, ry } = at(state.view);
  return leavingOf(state, FIRST, { x: state.view.x + rx, y: state.view.y + ry });
};
const rectOf = (el: LayoutElement, lay: WindowLayout) => {
  const [x, y, width, height] = el.box as [number, number, number, number];
  return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
};
const toX = (v: State['view'], lay: WindowLayout, x: number): number => ((x - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
const toY = (v: State['view'], lay: WindowLayout, y: number): number => ((y - (v.y - v.h / HALF)) / v.h) * lay.heightPx;

describe('the edge cue of an elite that withdraws at a warning', () => {
  for (const window of WINDOWS) {
    it(`${window}: an elite that stood nearest each edge, in view or beyond it, has its cue on that side of the border, at the place it stood along it`, () => {
      for (const places of [INSIDE, BEYOND]) {
        for (const side of SIDES) {
          const { state, lay, form, row } = ride(window);
          warn(state, FIRST);
          expect(warningStands(state)).toBe(true);
          const left = leavingAt(state, places[side]);
          const v = state.view;
          const off = places[side](v);
          const safe = hudSafe(v, row * v.base.h);
          const got = withdrawCues(form, state, lay, [left], row);
          expect(got.map((m) => m.name)).toEqual([`${WITHDRAW_CUE}, ${side}`]);
          const cue = got[FIRST]!;
          // The elite's marker: the composed size, the backing and the arrow without the boss's mark, at the arrows' dim.
          expect(cue.off).toBe(true);
          expect(cue.box!.slice(HALF)).toEqual((form.box as number[]).slice(HALF));
          const names = (cue.children ?? []).map((c) => c.name);
          expect(names.length).toBeGreaterThan(1);
          expect(names.some((n) => /mark$/.test(n))).toBe(false);
          // In the window: inside the rectangle with its outer side on the border, its middle where the elite stood along the edge.
          const box = rectOf(cue, lay);
          const along = { x: Math.min(safe.right, Math.max(safe.left, v.x + off.rx)), y: Math.min(safe.bottom, Math.max(safe.top, v.y + off.ry)) };
          if (side === 'left') expect(box.x).toBeCloseTo(toX(v, lay, safe.left), NEAR);
          if (side === 'right') expect(box.x + box.width).toBeCloseTo(toX(v, lay, safe.right), NEAR);
          if (side === 'top') expect(box.y).toBeCloseTo(toY(v, lay, safe.top), NEAR);
          if (side === 'bottom') expect(box.y + box.height).toBeCloseTo(toY(v, lay, safe.bottom), NEAR);
          if (side === 'left' || side === 'right') expect(box.y + box.height / HALF).toBeCloseTo(toY(v, lay, along.y), NEAR);
          else expect(box.x + box.width / HALF).toBeCloseTo(toX(v, lay, along.x), NEAR);
        }
      }
    });

    it(`${window}: the cue of an elite that stood out of view is the arrow that pointed to it: no new form`, () => {
      for (const side of SIDES) {
        const { state, lay, form, row } = ride(window);
        const left = leavingAt(state, BEYOND[side]);
        const v = state.view;
        const off = BEYOND[side](v);
        // The elite as it stood, with its arrow.
        state.enemies.push({ id: left.id, form: 'elite', pos: { x: v.x + off.rx, y: v.y + off.ry }, gone: false } as unknown as Enemy);
        const arrows = guideMarkers({ chest: null, elite: form }, state, lay, row);
        expect(arrows.map((m) => m.name)).toEqual([`${ELITE_MARKER}, ${side}`]);
        // It withdraws: the body is gone, the warning stands.
        state.enemies.pop();
        warn(state, FIRST);
        const cues = withdrawCues(form, state, lay, [left], row);
        expect(cues.map((m) => ({ ...m, name: '' }))).toEqual(arrows.map((m) => ({ ...m, name: '' })));
      }
    });

    it(`${window}: the cue stands where the elite went out as the screen showed it on that tick: the rider rides on and the zoom moves the view, and it keeps its side and its place along the border`, () => {
      for (const side of SIDES) {
        const { state, lay, form, row } = ride(window);
        warn(state, FIRST);
        const left = leavingAt(state, INSIDE[side]);
        const middle = (): number => {
          const cues = withdrawCues(form, state, lay, [left], row);
          expect(cues.map((m) => m.name)).toEqual([`${WITHDRAW_CUE}, ${side}`]);
          const box = rectOf(cues[FIRST]!, lay);
          return side === 'left' || side === 'right' ? box.y + box.height / HALF : box.x + box.width / HALF;
        };
        const was = middle();
        // The rider rides on: the view goes with him, a view's width and height away.
        state.view.x += state.view.w;
        state.view.y -= state.view.h;
        state.rider.facing = state.rider.facing > 0 ? -1 : 1;
        expect(middle()).toBeCloseTo(was, NEAR);
        // The ring's zoom shows more ground, then less than at first: the place it stood on the ground is not read again.
        for (const zoom of [HALF, 1 / (HALF * HALF)]) {
          state.view.w *= zoom;
          state.view.h *= zoom;
          state.view.zoom *= zoom;
          expect(middle()).toBeCloseTo(was, NEAR);
        }
      }
    });

    it(`${window}: where a gold arrow or a cue and a danger mark meet on the border, the danger mark is drawn after it, on top`, () => {
      const { state, lay, form, row } = ride(window);
      const v = state.view;
      const spot = { x: v.x + v.w, y: v.y };
      // A boss out of view to the right, an elite beside it: its marker and the arrow stand on one place of the border.
      const body = stand(state, FIRST, 1, 1);
      body.pos = { ...spot };
      state.enemies.push({ id: body.id + 1, form: 'elite', pos: { ...spot }, gone: false } as unknown as Enemy);
      const danger = [bossMarker(form, state, lay, row)!];
      const gold = guideMarkers({ chest: null, elite: form }, state, lay, row);
      expect(gold.length).toBe(danger.length);
      expect(rectOf(gold[FIRST]!, lay)).toEqual(rectOf(danger[FIRST]!, lay));
      const drawn = inDrawOrder(danger, gold);
      expect(drawn.indexOf(danger[FIRST]!)).toBeGreaterThan(drawn.indexOf(gold[FIRST]!));
      expect(drawn.length).toBe(danger.length + gold.length);
    });

    it(`${window}: from the view's middle the side is the director's (the rider's facing where the view is no wider than high, else the top); two cues in the order they left; no warning, no cue`, () => {
      const { state, lay, form, row } = ride(window);
      warn(state, FIRST);
      const v = state.view;
      const middle = { x: v.x, y: v.y };
      const facing = (): Side => (state.rider.facing > 0 ? 'right' : 'left');
      if (v.w <= v.h) {
        expect(leavingOf(state, FIRST, middle).side).toBe(facing());
        state.rider.facing = state.rider.facing > 0 ? -1 : 1;
        expect(leavingOf(state, FIRST, middle).side).toBe(facing());
      } else expect(leavingOf(state, FIRST, middle).side).toBe('top');
      // Two that left have a cue each, in the order they left.
      const two = [leavingAt(state, INSIDE.left), { ...leavingAt(state, INSIDE.right), id: SIDES.length }];
      expect(withdrawCues(form, state, lay, two, row).map((m) => m.name)).toEqual([`${WITHDRAW_CUE}, left`, `${WITHDRAW_CUE}, right`]);
      // The fight begins: the cue is gone. No boss: none.
      stand(state, FIRST, 1, 1);
      expect(warningStands(state)).toBe(false);
      expect(withdrawCues(form, state, lay, two, row)).toEqual([]);
      state.boss = null;
      expect(withdrawCues(form, state, lay, two, row)).toEqual([]);
    });
  }
});
