// THE ELITE'S EDGE MARKER IS THE KIT'S GOLD ARROW ALONE (the lead's order sa22 (1) of Dec 9, 2026, 3:17 PM MT, the
// look sample's line hud.160: "the elites marker is that gold arrow alone, no box, dimmer than a threat chevron
// ... The boss marker stays as built"). The plan stands over the compose rule the marker was built after
// (research/round7/compose/look/hud/RULES.md l.160, "a dark rounded square by code with the tool's
// icon.guide_arrow"): game-plan/LEAD-RULINGS.md LR70 ("The elite's edge arrow is the same gold"),
// game-plan/ENEMIES-elites.md l.18 ("a gold edge arrow ... never danger crimson") and l.19 ("a gold departure
// cue"), LR175 (the gold with the dark line outside), game-plan/GAME-PLAN-settings.md l.188 (a backing for the two
// danger families only). The kit holds the picture since KIT 46 (`icon.guide_arrow.elite`, tests/world/kit/
// ui_kit.elite_arrow.test.ts: "the binder lays it whole, in its own colours, turned to the side it points to, in
// a square box as high as the chest's marker, with no backing and never in the disabled look").
//
// An elite is laid out of view beyond each side in each of the four windows; his marker is made by the app's own
// maker and composed with the kit's register as the page composes it. Nothing is typed: the piece's name is the
// module's, the height is the composed chest's marker's, the turn is read against the way off each side.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../src/core/math';
import showcase from '../../config/showcase.json';
import type { Enemy, State } from '../../src/sim/contract/index';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import * as edge from '../../src/ui/edge-marker';
import { bossMarkerForm, CHEST_SOURCE, chestMarkerForm, CHEVRON_SOURCE, ELITE_MARKER, hudSafe, leavingOf, WITHDRAW_CUE } from '../../src/ui/edge-marker';
import type { Leaving, Side } from '../../src/ui/edge-marker';
import { hudRowShare } from '../../src/ui/hud-top';
import { lay as layPiece, readRegister, REGISTER_FILE } from '../../src/ui/kit-register';
import type { Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';
import { warn } from './binders/boss_helpers';

// The names the change gives its module, read so that this file is the same before the change and after it:
// before it they are not there, and each case below is red by what the page then lays.
const ELITE_PIECE = (edge as { ELITE_PIECE?: string }).ELITE_PIECE ?? '';
type Forms = Parameters<typeof edge.guideMarkers>[0];
type Cut = (part: string) => boolean;
const guideMarkers = edge.guideMarkers as (forms: Forms, state: State, lay: WindowLayout, stripShare: number, cued?: readonly number[], cut?: Cut) => LayoutElement[];
const withdrawCues = edge.withdrawCues as (form: LayoutElement, state: State, lay: WindowLayout, leaving: readonly Leaving[], stripShare: number, cued?: readonly number[], chest?: LayoutElement | null, cut?: Cut) => LayoutElement[];

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SIDES: Side[] = ['left', 'right', 'top', 'bottom'];
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const FIRST = 0; // the first of a list; the first fight of the level
const HALF = 2; // the middle of a box: half its side
const HALF_TURN = 180; // degrees of a half turn: a unit of the turn
const NEAR = 6; // the digits a place in the window is held to: the arithmetic's, not the game's
/** The way off each side, on the screen (y runs down). */
const OFF: Record<Side, { x: number; y: number }> = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, top: { x: 0, y: -1 }, bottom: { x: 0, y: 1 } };
/** The way the kit's piece points as it is cut: up, as `icon.guide_arrow` does (the register's row, "One quarter turn so it points up"). */
const CUT_POINTING = OFF.top;
type Spot = (v: State['view']) => { x: number; y: number };
const BEYOND: Record<Side, Spot> = {
  left: (v) => ({ x: v.x - v.w, y: v.y }),
  right: (v) => ({ x: v.x + v.w, y: v.y }),
  top: (v) => ({ x: v.x, y: v.y - v.h }),
  bottom: (v) => ({ x: v.x, y: v.y + v.h }),
};

const { register } = readRegister(JSON.parse(readFileSync(REGISTER_FILE, 'utf8')));
const has: Cut = (part) => register.parts[part] !== undefined;
/** The kit as it would be with no picture of the elite's arrow. */
const without: Cut = (part) => part !== ELITE_PIECE && has(part);
type Laid = Extract<Item, { radius: number }>;
const pieceOf = (item: Item): Piece | undefined => (item as { piece?: Piece }).piece;
const arrowsOf = (items: readonly Item[]): Laid[] => items.filter((item): item is Laid => item.kind === 'rect' && 'radius' in item && pieceOf(item)?.part === ELITE_PIECE);

function ride(window: string) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const lay = core.layout();
  const file = layoutFile(CHEST_SOURCE.id, CHEST_SOURCE.moment, lay.family);
  const forms = { chest: chestMarkerForm(file)!, elite: bossMarkerForm(layoutFile(CHEVRON_SOURCE.id, CHEVRON_SOURCE.moment, lay.family))! };
  const made = (elements: LayoutElement[], cut: Cut): Item[] =>
    compose({ ...file, elements } as LayoutFile, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, cut }).items;
  return { state, lay, forms, made, row: hudRowShare(lay, BASE) };
}
const addElite = (state: State, at: { x: number; y: number }): number => {
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
  state.enemies.push({ ...(state.enemies[0] ?? {}), id, form: 'elite', pos: at, gone: false } as unknown as Enemy);
  return id;
};
const rectOf = (el: LayoutElement, lay: WindowLayout) => {
  const [x, y, width, height] = el.box as [number, number, number, number];
  return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
};
const toX = (v: State['view'], lay: WindowLayout, x: number): number => ((x - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
const toY = (v: State['view'], lay: WindowLayout, y: number): number => ((y - (v.y - v.h / HALF)) / v.h) * lay.heightPx;

/** What a marker of the gold arrow alone is held to: `marker` as the app made it, `items` as the page composes it. */
function isTheGoldArrowAlone(marker: LayoutElement, items: readonly Item[], side: Side, lay: WindowLayout, forms: { chest: LayoutElement; elite: LayoutElement }, whole: number): void {
  // Never off, never in a dimmed or dead look: "laid WHOLE, never off" (the lead's ruling of Dec 5, 2026, 4:08 PM MT).
  expect(marker.off).toBeUndefined();
  expect(marker.state).toBeUndefined();
  for (const child of marker.children ?? []) expect(child.state).toBeUndefined();
  // The arrow alone: one thing is drawn, the kit's piece; no backing, no box, no plate, no second arrow.
  const arrows = arrowsOf(items);
  expect(arrows.length).toBe(1);
  expect(items.length).toBe(1);
  const arrow = arrows[FIRST]!;
  expect(arrow.alpha).toBe(whole);
  // It points off the side it stands on: the piece is cut pointing up and is told its turn, clockwise on the screen.
  const turn = ((arrow as { turn?: number }).turn ?? 0) * (Math.PI / HALF_TURN);
  const points = { x: CUT_POINTING.x * cos(turn) - CUT_POINTING.y * sin(turn), y: CUT_POINTING.x * sin(turn) + CUT_POINTING.y * cos(turn) };
  expect(points.x).toBeCloseTo(OFF[side].x);
  expect(points.y).toBeCloseTo(OFF[side].y);
  // A square as high as the chest's marker is composed (its short side, across the border), filled by the arrow,
  // laid whole at its own shape; in no window larger than a threat's chevron stands.
  const box = rectOf(marker, lay);
  const [, , , chestHigh] = forms.chest.box as [number, number, number, number];
  const [, , chevronWide, chevronHigh] = forms.elite.box as [number, number, number, number];
  expect(box.width).toBeCloseTo(chestHigh * lay.pxPerUnit, NEAR);
  expect(box.height).toBeCloseTo(chestHigh * lay.pxPerUnit, NEAR);
  expect(chestHigh).toBeLessThanOrEqual(Math.min(chevronWide, chevronHigh));
  expect(arrow.rect.x).toBeCloseTo(box.x, NEAR);
  expect(arrow.rect.y).toBeCloseTo(box.y, NEAR);
  expect(arrow.rect.width).toBeCloseTo(box.width, NEAR);
  expect(arrow.rect.height).toBeCloseTo(box.height, NEAR);
  expect(layPiece(register, arrow.piece, arrow.rect).kind).toBe('whole');
}

describe('the elite\'s edge marker is the kit\'s gold arrow alone', () => {
  it('the module names the kit\'s piece and the kit holds it', () => {
    expect(ELITE_PIECE).not.toBe('');
    expect(has(ELITE_PIECE)).toBe(true);
  });

  for (const window of WINDOWS) for (const side of SIDES) {
    it(`${window}, an elite beyond the ${side} side: the gold arrow alone, whole, pointing off that side, in a square as high as the chest's marker, its outer side on the border; no box and nothing off`, () => {
      const { state, lay, forms, made, row } = ride(window);
      addElite(state, BEYOND[side](state.view));
      // No chest lies on the ground: the height is the composed chest's marker's all the same.
      expect(state.field.chests.length).toBe(0);
      const markers = guideMarkers(forms, state, lay, row, [], has);
      expect(markers.map((m) => m.name)).toEqual([`${ELITE_MARKER}, ${side}`]);
      const marker = markers[FIRST]!;
      // The strength the composed pictures are laid at: the chest's composed sample, as its file holds it.
      const whole = made([forms.chest], has)[FIRST]!.alpha;
      isTheGoldArrowAlone(marker, made(markers, has), side, lay, forms, whole);
      // In the window: inside the HUD-safe rectangle, its outer side on the border of the row's strip.
      const v = state.view;
      const safe = hudSafe(v, row * v.base.h);
      const box = rectOf(marker, lay);
      if (side === 'left') expect(box.x).toBeCloseTo(toX(v, lay, safe.left), NEAR);
      if (side === 'right') expect(box.x + box.width).toBeCloseTo(toX(v, lay, safe.right), NEAR);
      if (side === 'top') expect(box.y).toBeCloseTo(toY(v, lay, safe.top), NEAR);
      if (side === 'bottom') expect(box.y + box.height).toBeCloseTo(toY(v, lay, safe.bottom), NEAR);
    });
  }

  for (const window of WINDOWS) {
    it(`${window}: the going cue of an elite at a boss's warning is the same gold arrow alone, the arrow that pointed to him`, () => {
      for (const side of SIDES) {
        const { state, lay, forms, made, row } = ride(window);
        const at = BEYOND[side](state.view);
        const id = addElite(state, at);
        const left = leavingOf(state, id, at);
        const arrows = guideMarkers(forms, state, lay, row, [], has);
        expect(arrows.map((m) => m.name)).toEqual([`${ELITE_MARKER}, ${side}`]);
        // He withdraws: the body is gone, the warning stands.
        state.enemies.pop();
        warn(state, FIRST);
        const cues = withdrawCues(forms.elite, state, lay, [left], row, [], forms.chest, has);
        expect(cues.map((m) => m.name)).toEqual([`${WITHDRAW_CUE}, ${side}`]);
        expect(cues.map((m) => ({ ...m, name: '' }))).toEqual(arrows.map((m) => ({ ...m, name: '' })));
        isTheGoldArrowAlone(cues[FIRST]!, made(cues, has), side, lay, forms, made([forms.chest], has)[FIRST]!.alpha);
      }
    });

    it(`${window}: where the kit holds no picture of the arrow, or the chest's marker is not given, the marker and the cue are as they were: the stand-in`, () => {
      for (const side of SIDES) {
        const { state, lay, forms, row } = ride(window);
        const at = BEYOND[side](state.view);
        const id = addElite(state, at);
        const was = guideMarkers(forms, state, lay, row);
        expect(was.map((m) => m.off)).toEqual([true]);
        expect(guideMarkers(forms, state, lay, row, [], without)).toEqual(was);
        expect(guideMarkers({ chest: null, elite: forms.elite }, state, lay, row, [], has)).toEqual(was);
        const left = leavingOf(state, id, at);
        state.enemies.pop();
        warn(state, FIRST);
        const cue = withdrawCues(forms.elite, state, lay, [left], row);
        expect(cue.map((m) => m.off)).toEqual([true]);
        expect(withdrawCues(forms.elite, state, lay, [left], row, [], forms.chest, without)).toEqual(cue);
        expect(withdrawCues(forms.elite, state, lay, [left], row, [], null, has)).toEqual(cue);
      }
    });
  }
});
