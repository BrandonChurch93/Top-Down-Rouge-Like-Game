// EVERY SIDE OF A MARKER'S BOX LIES INSIDE THE HUD-SAFE RECTANGLE (the lead's order of Dec 5, 2026, 8:01 AM MT;
// found by the lords' builder on the upright phone's whole ride of a lord, 7:55 AM MT: the boss's marker of the
// top side hung over the rectangle's right side by up to 10.57 px). game-plan/BALANCE-feel.md l.405: "an inner
// rectangle inset ... from left, right, and bottom edges and ... below the bottom of the top HUD strip. Any
// tracked boss, Runner, Runner exit gate, off-screen cued attack lane, chest, or elite whose centre lies outside
// this HUD-safe rectangle pins its marker cleanly along that border."
// The one door every marker is laid by (src/ui/edge-marker.ts `place`) centred the box on the pinned point along
// the border and held the POINT inside the rectangle, not the BOX: a marker pinned within half its width of a
// corner hung over the next side. Held here for a point pinned at the corner, at a quarter and at half the
// marker's width from each of the four corners, on each side, in the four windows, for each kind of marker
// that goes through the door: the boss's marker, the guide arrow to an elite, the chest's plate, the
// attack-entry chevron and the withdrawal cue; and through the boss's own door on a made scene.
// The forms are the composed ones; the places are read from the view; no number of the game is typed.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { planTable } from '../../src/data/index';
import type { Enemy, State } from '../../src/sim/contract/index';
import { drawnHeightL } from '../../src/scenes/level/bodies';
import { bossMarker, bossMarkerForm, bossSafe, CHEST_SOURCE, chestMarkerForm, CHEVRON_SOURCE, hudSafe, isChevronPart, OPPOSITE, place } from '../../src/ui/edge-marker';
import type { SafeRect, Side } from '../../src/ui/edge-marker';
import type { LayoutElement } from '../../src/ui/layouts';
import { pinnedRect } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2;
const QUARTER = 4;
const NEAR = 6; // the digits a place in the window is held to: the arithmetic's, not the game's
const SLACK = 1 / 10 ** NEAR;
const SIDES: readonly Side[] = ['left', 'right', 'top', 'bottom'];
const ENDS = ['low', 'high'] as const; // the two corners a side runs between: its left or upper end, its right or lower
type End = (typeof ENDS)[number];
/** How far from the corner the point is pinned, as a share of the marker's size along the border: at the corner, a quarter, a half. */
const FROM_CORNER: readonly number[] = [0, 1 / QUARTER, 1 / HALF];
const along = (side: Side): 'x' | 'y' => (side === 'top' || side === 'bottom' ? 'x' : 'y');

function ride(window: string) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()! as State;
  const lay = core.layout();
  const marker = bossMarkerForm(layoutFile(CHEVRON_SOURCE.id, CHEVRON_SOURCE.moment, lay.family))!;
  const chest = chestMarkerForm(layoutFile(CHEST_SOURCE.id, CHEST_SOURCE.moment, lay.family))!;
  return { core, state, lay, marker, chest };
}

/** A box in the window, in pixels, by its four sides. */
const rectOf = (el: LayoutElement, lay: WindowLayout): SafeRect => {
  const [x, y, width, height] = el.box as [number, number, number, number];
  const at = pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
  return { left: at.x, right: at.x + at.width, top: at.y, bottom: at.y + at.height };
};
const toX = (v: State['view'], lay: WindowLayout, x: number): number => ((x - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
const toY = (v: State['view'], lay: WindowLayout, y: number): number => ((y - (v.y - v.h / HALF)) / v.h) * lay.heightPx;
/** The HUD-safe rectangle in the window, in pixels. */
const safePx = (v: State['view'], lay: WindowLayout, safe: SafeRect): SafeRect => ({ left: toX(v, lay, safe.left), right: toX(v, lay, safe.right), top: toY(v, lay, safe.top), bottom: toY(v, lay, safe.bottom) });
/** The sides of a box that hang over the rectangle, each with how far, in pixels; none when the box lies inside. */
const hangs = (box: SafeRect, safe: SafeRect): string[] => [
  ...(box.left < safe.left - SLACK ? [`left by ${(safe.left - box.left).toFixed(HALF)}`] : []),
  ...(box.right > safe.right + SLACK ? [`right by ${(box.right - safe.right).toFixed(HALF)}`] : []),
  ...(box.top < safe.top - SLACK ? [`top by ${(safe.top - box.top).toFixed(HALF)}`] : []),
  ...(box.bottom > safe.bottom + SLACK ? [`bottom by ${(box.bottom - safe.bottom).toFixed(HALF)}`] : []),
];
/** The middle of a side of the rectangle. */
const middle = (safe: SafeRect, side: Side): { x: number; y: number; side: Side } => ({
  x: side === 'left' ? safe.left : side === 'right' ? safe.right : (safe.left + safe.right) / HALF,
  y: side === 'top' ? safe.top : side === 'bottom' ? safe.bottom : (safe.top + safe.bottom) / HALF,
  side,
});
/** A point of a side, `d` L from one of its two corners. */
const fromCorner = (safe: SafeRect, side: Side, end: End, d: number): { x: number; y: number; side: Side } => {
  const mid = middle(safe, side);
  if (along(side) === 'x') return { ...mid, x: end === 'low' ? safe.left + d : safe.right - d };
  return { ...mid, y: end === 'low' ? safe.top + d : safe.bottom - d };
};
/** A marker's size along the border it stands on, in L of the ground: read from the marker as laid, never typed. */
const sizeAlong = (laid: LayoutElement, side: Side, v: State['view'], lay: WindowLayout): number => {
  const box = rectOf(laid, lay);
  return along(side) === 'x' ? ((box.right - box.left) / lay.widthPx) * v.w : ((box.bottom - box.top) / lay.heightPx) * v.h;
};

/** The kinds of marker that are laid by the one door, each with its composed form, the way its arrow points on a side and the parts it keeps. */
type Kind = { name: string; form: (r: ReturnType<typeof ride>) => LayoutElement; pointing: (side: Side) => Side; keep: (child: LayoutElement) => boolean };
const all = (): boolean => true;
const KINDS: readonly Kind[] = [
  { name: 'the boss\'s marker', form: (r) => r.marker, pointing: (side) => side, keep: all },
  { name: 'the guide arrow to an elite', form: (r) => r.marker, pointing: (side) => side, keep: isChevronPart },
  { name: 'the chest\'s plate', form: (r) => r.chest, pointing: (side) => side, keep: all },
  { name: 'the attack-entry chevron', form: (r) => r.marker, pointing: (side) => OPPOSITE[side], keep: isChevronPart },
  { name: 'the withdrawal cue', form: (r) => r.marker, pointing: (side) => side, keep: isChevronPart },
];

describe('a marker pinned near a corner of the HUD-safe rectangle lies inside it, every side of its box', () => {
  for (const kind of KINDS) {
    it(`${kind.name}: pinned at the corner, at a quarter and at half its width from each of the four corners, on each side, in the four windows`, () => {
      const over: string[] = [];
      let cases = 0;
      for (const window of WINDOWS) {
        const r = ride(window);
        const { state, lay } = r;
        const view = state.view;
        const safe = hudSafe(view);
        const inWindow = safePx(view, lay, safe);
        const form = kind.form(r);
        for (const side of SIDES) {
          const size = sizeAlong(place(form, kind.name, middle(safe, side), kind.pointing(side), view, lay, kind.keep, safe), side, view, lay);
          expect(size, `${window}, ${side}`).toBeGreaterThan(0);
          for (const end of ENDS) for (const share of FROM_CORNER) {
            cases += 1;
            const pin = fromCorner(safe, side, end, size * share);
            const laid = place(form, kind.name, pin, kind.pointing(side), view, lay, kind.keep, safe);
            const out = hangs(rectOf(laid, lay), inWindow);
            if (out.length > 0) over.push(`${window}, ${side} side, ${share} of its width from its ${end} corner: over the ${out.join(', ')} px`);
            // Its outer side stays on the border it is pinned to.
            const box = rectOf(laid, lay);
            expect(box[side], `${window}, ${side}, ${end}, ${share}`).toBeCloseTo(inWindow[side], NEAR);
          }
        }
      }
      expect(over, `${over.length} of ${cases} places hang over the rectangle`).toEqual([]);
    });
  }

  it('away from the corners nothing moves: a marker pinned at least half its width from both corners stands centred on its point', () => {
    for (const window of WINDOWS) {
      const r = ride(window);
      const { state, lay } = r;
      const view = state.view;
      const safe = hudSafe(view);
      for (const kind of KINDS) for (const side of SIDES) {
        const form = kind.form(r);
        const pin = middle(safe, side);
        const box = rectOf(place(form, kind.name, pin, kind.pointing(side), view, lay, kind.keep, safe), lay);
        const centre = along(side) === 'x' ? (box.left + box.right) / HALF : (box.top + box.bottom) / HALF;
        const point = along(side) === 'x' ? toX(view, lay, pin.x) : toY(view, lay, pin.y);
        expect(centre, `${window}, ${kind.name}, ${side}`).toBeCloseTo(point, NEAR);
      }
    }
  });
});

/** The Giant's body radius, the plan's own row (game-plan/BALANCE-feel.md l.233 on). */
function giantRadius(): number {
  const table = planTable('BALANCE-feel').tables.find((t) => t.header[0] === 'Enemy class' && t.header.includes('Body radius (L)'))!;
  const row = table.rows.find((r) => r[0] === 'Giant')!;
  return Number(row[table.header.indexOf('Body radius (L)')]);
}

describe('the boss\'s own door: a boss out of view beyond a corner', () => {
  it('a giant whose feet stand beyond a side, at the corner, a quarter and half a marker from it: the marker lies inside the rectangle, in the four windows', () => {
    const over: string[] = [];
    let cases = 0;
    for (const window of WINDOWS) for (const side of SIDES) for (const end of ENDS) for (const share of FROM_CORNER) {
      const r = ride(window);
      const { state, lay } = r;
      const view = state.view;
      const radius = giantRadius();
      const h = drawnHeightL(radius);
      const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
      state.boss = { fight: 0, last: false, card: '', enemyId: id, stage: 'fight', warningUntil: state.run.gateTick, ring: null, open: false, openUntil: state.run.gateTick, own: {} };
      const safe = bossSafe(view);
      const size = sizeAlong(place(r.marker, '', middle(safe, side), side, view, lay, all, safe), side, view, lay);
      const pin = fromCorner(safe, side, end, size * share);
      // His feet beyond the side by his whole drawn height and more: no part of his picture lies in the rectangle.
      const pos = { x: pin.x + (side === 'left' ? -h : side === 'right' ? h : 0), y: pin.y + (side === 'top' ? -h : side === 'bottom' ? h + h : 0) };
      state.enemies.push({ ...(state.enemies[0] ?? {}), id, radius, pos, gone: false } as unknown as Enemy);
      const laid = bossMarker(r.marker, state, lay);
      cases += 1;
      expect(laid, `${window}, ${side}, ${end}, ${share}`).not.toBeNull();
      expect(laid!.name.endsWith(side), `${window}, ${side}, ${end}, ${share}: ${laid!.name}`).toBe(true);
      const out = hangs(rectOf(laid!, lay), safePx(view, lay, safe));
      if (out.length > 0) over.push(`${window}, ${side} side, ${share} of its width from its ${end} corner: over the ${out.join(', ')} px`);
    }
    expect(over, `${over.length} of ${cases} places hang over the rectangle`).toEqual([]);
  });
});
