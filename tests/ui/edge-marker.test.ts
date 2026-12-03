// The edge marker of a boss out of view (src/ui/edge-marker.ts; game-plan/BALANCE-feel.md l.405): on the
// HUD-safe border, from the composed marker's form. The boss is laid on the state by hand at a place read from
// the view; the insets are the data's views; nothing is typed.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { proseNumber } from '../../src/data/index';
import type { Enemy, State } from '../../src/sim/contract/index';
import { compose } from '../../src/ui/compose';
import { bossMarker, bossMarkerForm, hudSafe, markerSource, pinOnBorder } from '../../src/ui/edge-marker';
import type { Side } from '../../src/ui/edge-marker';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2;
const NEAR = 6; // the digits a place in the window is held to: the arithmetic's, not the game's

/** A ride with a boss standing at a place: the fight laid on the state as the boss module lays it. */
function withBoss(window: string, place: (view: State['view']) => { x: number; y: number }) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
  const body = { ...(state.enemies[0] ?? {}), id, pos: place(state.view), gone: false } as unknown as Enemy;
  state.enemies.push(body);
  state.boss = { fight: 0, last: false, card: '', enemyId: id, stage: 'fight', warningUntil: state.run.gateTick, ring: null, open: false, openUntil: state.run.gateTick, own: {} };
  return { core, state, body };
}

describe('the edge marker of a boss out of view', () => {
  it('the HUD-safe rectangle is the view less the plan\'s insets and the strip', () => {
    const { state } = withBoss('phoneUpright', (v) => ({ x: v.x, y: v.y }));
    const v = state.view;
    const safe = hudSafe(v);
    expect(v.base.hudTop).toBeGreaterThan(0);
    expect(safe.left - (v.x - v.w / HALF)).toBeCloseTo(proseNumber('edge_marker_inset_sides_bottom_L'), NEAR);
    expect(v.x + v.w / HALF - safe.right).toBeCloseTo(proseNumber('edge_marker_inset_sides_bottom_L'), NEAR);
    expect(v.y + v.h / HALF - safe.bottom).toBeCloseTo(proseNumber('edge_marker_inset_sides_bottom_L'), NEAR);
    expect(safe.top - (v.y - v.h / HALF)).toBeCloseTo(v.base.hudTop * v.zoom + proseNumber('edge_marker_inset_below_top_hud_L'), NEAR);
    expect(pinOnBorder(safe, { x: v.x, y: v.y })).toBeNull();
  });

  for (const window of WINDOWS) {
    it(`${window}: no marker for a boss inside the rectangle; one on the border, inside it, for a boss beyond each side`, () => {
      const inside = withBoss(window, (v) => ({ x: v.x, y: v.y }));
      const lay = inside.core.layout();
      const source = markerSource(inside.state)!;
      const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
      expect(form).not.toBeNull();
      expect(bossMarker(form, inside.state, lay)).toBeNull();
      const beyond: Record<Side, (v: State['view']) => { x: number; y: number }> = {
        left: (v) => ({ x: v.x - v.w, y: v.y }),
        right: (v) => ({ x: v.x + v.w, y: v.y }),
        top: (v) => ({ x: v.x, y: v.y - v.h }),
        bottom: (v) => ({ x: v.x, y: v.y + v.h }),
      };
      for (const side of Object.keys(beyond) as Side[]) {
        const { core, state, body } = withBoss(window, beyond[side]);
        const marker = bossMarker(form, state, lay)!;
        expect(marker.name).toBe(`boss edge marker, ${side}`);
        // The form is the composed one: the same parts, the same size.
        expect((marker.children ?? []).map((c) => c.name)).toEqual((form.children ?? []).map((c) => c.name));
        expect(marker.box!.slice(HALF)).toEqual(form.box!.slice(HALF));
        // Composed with the HUD, its backing stands in the window inside the HUD-safe rectangle, its outer side on the border.
        const file = layoutFile('boss_bar', 'bar_giant', lay.family);
        const done = compose({ ...file, elements: [marker] }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
        const rects = done.items.flatMap((item) => ('rect' in item ? [item.rect] : []));
        expect(rects.length).toBeGreaterThan(0);
        const box = rects[0]!;
        const v = state.view;
        const safe = hudSafe(v);
        const toX = (x: number): number => ((x - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
        const toY = (y: number): number => ((y - (v.y - v.h / HALF)) / v.h) * lay.heightPx;
        const pin = pinOnBorder(safe, body.pos)!;
        expect(pin.side).toBe(side);
        if (side === 'left') expect(box.x).toBeCloseTo(toX(safe.left), NEAR);
        if (side === 'right') expect(box.x + box.width).toBeCloseTo(toX(safe.right), NEAR);
        if (side === 'top') expect(box.y).toBeCloseTo(toY(safe.top), NEAR);
        if (side === 'bottom') expect(box.y + box.height).toBeCloseTo(toY(safe.bottom), NEAR);
        if (side === 'left' || side === 'right') expect(box.y + box.height / HALF).toBeCloseTo(toY(pin.y), NEAR);
        else expect(box.x + box.width / HALF).toBeCloseTo(toX(pin.x), NEAR);
      }
    });
  }
});
