// THE CHEST'S EDGE MARKER SHOWS A CHEST ON THE COMPOSED PLATE (the lead's order of Dec 5, 2026, 11:50 AM MT, a
// fault of the first ten minutes found by a second eye on the upright phone's stills of main 1fe21cdc: "the
// chest's edge marker is an empty translucent gold plate"). The composed picture (research/round7/compose/
// gallery/hud/hud_chest_arrow_upright_phone.webp) shows an opaque dark plate in a gold frame with a painted
// chest in it; game-plan/BALANCE-feel.md l.128: "low-priority gold/white edge arrows for dropped chests and
// off-screen Elites only (dimmer than threat chevrons so threats always win visual hierarchy)".
//
// A chest is laid out of view beyond each side in each of the four windows; its marker is made by the app's own
// maker and composed with the kit's register as the page composes it. Nothing is typed: the piece's name is the
// module's, the look is the styles' own state.
//
// THE PLATE POINTS OFF THE SIDE IT STANDS ON (the lead's mail of 11:56 AM MT, the second eye's stills of the
// iPad's first road; MEASURED on that ride at 12:01 PM MT: the plate at the left border pointed INTO the window,
// at a chest in view by chance, and the one on the bottom border lay unturned in its upright box, because the
// composer turned an icon alone and never a part). The composed plate points right and stands on the right
// (hud/hud_chest_arrow, "chest edge marker, right"); on each other side it is that picture turned.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../src/core/math';
import showcase from '../../config/showcase.json';
import type { State } from '../../src/sim/contract/index';
import * as composer from '../../src/ui/compose';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import * as edge from '../../src/ui/edge-marker';
import { bossMarkerForm, CHEST_MARKER, CHEST_SOURCE, chestMarkerForm, CHEVRON_SOURCE } from '../../src/ui/edge-marker';
import type { Side } from '../../src/ui/edge-marker';
import { hudRowShare } from '../../src/ui/hud-top';
import { lay as layPiece, readRegister, REGISTER_FILE } from '../../src/ui/kit-register';
import type { Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { stateLook } from '../../src/ui/state-look';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

// The names the cure gives its modules, read so that this file is the same before the cure and after it: before
// it they are not there, and each case below is red by what the page then lays.
const CHEST_PIECE = (edge as { CHEST_PIECE?: string }).CHEST_PIECE ?? '';
const DIMMED_STATE = (composer as { DIMMED_STATE?: string }).DIMMED_STATE ?? '';
type Forms = Parameters<typeof edge.guideMarkers>[0];
const guideMarkers = edge.guideMarkers as (forms: Forms, state: State, lay: WindowLayout, stripShare: number, cued: readonly number[], cut: (part: string) => boolean) => LayoutElement[];
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const NONE = 0; // no gold: the arrows do not read it
/** A hair a laid picture may stand over its box by the arithmetic of a division, in pixels. */
const HAIR = 1e-6;
/** The plate of the chest's marker, as the composed file names its part. */
const PLATE = 'marker.chest';
/** Degrees of a half turn, and the same in radians: units of the turn. */
const HALF_TURN = 180;
const HALF = 2; // the middle of a box: half its side
/** The way off each side, on the screen (y runs down). */
const OFF: Record<Side, { x: number; y: number }> = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, top: { x: 0, y: -1 }, bottom: { x: 0, y: 1 } };
type Spot = (v: State['view']) => { x: number; y: number };
const BEYOND: Record<Side, Spot> = {
  left: (v) => ({ x: v.x - v.w, y: v.y }),
  right: (v) => ({ x: v.x + v.w, y: v.y }),
  top: (v) => ({ x: v.x, y: v.y - v.h }),
  bottom: (v) => ({ x: v.x, y: v.y + v.h }),
};

const { register } = readRegister(JSON.parse(readFileSync(REGISTER_FILE, 'utf8')));
const has = (part: string): boolean => register.parts[part] !== undefined;
const pieceOf = (item: Item): Piece | undefined => (item as { piece?: Piece }).piece;
type Box = Extract<Item, { radius: number }>;
const boxes = (items: readonly Item[], part: string): Box[] => items.filter((item): item is Box => item.kind === 'rect' && 'radius' in item && pieceOf(item)?.part === part);
/** How much of a white's light a state's look leaves: the first three rows of its matrix over white, the light's shares the web's own (src/ui/state-look.ts). */
const lightLeft = (state: string | undefined): number => {
  const matrix = state === undefined ? null : stateLook(state)?.matrix ?? null;
  if (matrix === null) return 1;
  const COLS = 5;
  const [r, g, b] = [0, 1, 2].map((row) => matrix[row * COLS]! + matrix[row * COLS + 1]! + matrix[row * COLS + 2]! + matrix[row * COLS + 4]!) as [number, number, number];
  return (r + g + b) / [r, g, b].length;
};

function ride(window: string) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const lay = core.layout();
  const file = layoutFile(CHEST_SOURCE.id, CHEST_SOURCE.moment, lay.family);
  const forms = { chest: chestMarkerForm(file)!, elite: null };
  const made = (elements: LayoutElement[], cut: ((part: string) => boolean) | undefined): Item[] =>
    compose({ ...file, elements } as LayoutFile, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, ...(cut === undefined ? {} : { cut }) }).items;
  return { core, state, lay, file, forms, made, row: hudRowShare(lay, BASE) };
}

describe('the chest\'s edge marker shows a chest on the composed plate, dimmer than a threat\'s chevron', () => {
  it('the kit holds the piece of a chest the marker shows', () => {
    expect(has(CHEST_PIECE)).toBe(true);
    expect(has(PLATE)).toBe(true);
  });

  for (const window of WINDOWS) for (const side of Object.keys(BEYOND) as Side[]) {
    it(`${window}, a chest beyond the ${side} side: the plate whole at the composed strength and pointing off that side, the chest's piece whole inside it in its own colours, the plate in the styles' dimmed look, and nothing drawn as an empty plate`, () => {
      const { state, lay, file, forms, made, row } = ride(window);
      state.field.chests.push({ id: state.field.chests.length, pos: BEYOND[side](state.view), source: 'elite', baseGold: NONE, opened: false, touched: false });
      const markers = guideMarkers(forms, state, lay, row, [], has);
      expect(markers.map((m) => m.name)).toEqual([`${CHEST_MARKER}, ${side}`]);
      const items = made(markers, has);
      // The composed sample itself, as its file holds it: the strength the composed picture shows the plate at.
      const sample = boxes(made([chestMarkerForm(file)!], has), PLATE);
      expect(sample.length).toBe(1);

      // The plate: once, at the composed strength (no half of it taken off: "an opaque dark plate in a gold frame").
      const plates = boxes(items, PLATE);
      expect(plates.length).toBe(1);
      const plate = plates[0]!;
      expect(plate.alpha).toBe(sample[0]!.alpha);

      // The plate points off the side it stands on: the composed picture points right (the way off the right
      // side, where the composed marker stands), and is told its turn, clockwise on the screen, to that side.
      const turn = ((plate as { turn?: number }).turn ?? 0) * (Math.PI / HALF_TURN);
      const points = { x: OFF.right.x * cos(turn) - OFF.right.y * sin(turn), y: OFF.right.x * sin(turn) + OFF.right.y * cos(turn) };
      expect(points.x).toBeCloseTo(OFF[side].x);
      expect(points.y).toBeCloseTo(OFF[side].y);
      // It is laid at the composed shape (never squeezed into a box that stands upright), and as turned it
      // fills the marker's own box in the window.
      expect(plate.rect.width / plate.rect.height).toBeCloseTo(sample[0]!.rect.width / sample[0]!.rect.height);
      const lying = OFF[side].x === 0;
      const mid = { x: plate.rect.x + plate.rect.width / HALF, y: plate.rect.y + plate.rect.height / HALF };
      const [fw, fh] = lying ? [plate.rect.height, plate.rect.width] : [plate.rect.width, plate.rect.height];
      const foot = { x: mid.x - fw / HALF, y: mid.y - fh / HALF, width: fw, height: fh };
      const [bx, by, bw, bh] = markers[0]!.box as [number, number, number, number];
      const box = pinnedRect(lay, { x: bx, y: by, width: bw, height: bh }, markers[0]!.pin as Pin);
      expect(foot.x).toBeCloseTo(box.x);
      expect(foot.y).toBeCloseTo(box.y);
      expect(foot.width).toBeCloseTo(box.width);
      expect(foot.height).toBeCloseTo(box.height);

      // The chest: the kit's piece, once, inside the plate, laid whole at its own shape (never stretched).
      const chests = boxes(items, CHEST_PIECE);
      expect(chests.length).toBe(1);
      const chest = chests[0]!;
      expect(chest.alpha).toBe(sample[0]!.alpha);
      expect(chest.rect.width).toBeGreaterThan(0);
      expect(chest.rect.height).toBeGreaterThan(0);
      expect((chest as { turn?: number }).turn).toBeUndefined(); // a chest stays upright
      expect(chest.rect.x).toBeGreaterThanOrEqual(foot.x - HAIR);
      expect(chest.rect.y).toBeGreaterThanOrEqual(foot.y - HAIR);
      expect(chest.rect.x + chest.rect.width).toBeLessThanOrEqual(foot.x + foot.width + HAIR);
      expect(chest.rect.y + chest.rect.height).toBeLessThanOrEqual(foot.y + foot.height + HAIR);
      const laid = layPiece(register, chest.piece, chest.rect);
      expect(laid.kind).toBe('whole');
      if (laid.kind === 'whole') {
        const [w, h] = register.parts[CHEST_PIECE]!.size;
        expect(laid.width / laid.height).toBeCloseTo(w / h);
        expect(laid.x).toBeGreaterThanOrEqual(chest.rect.x - HAIR);
        expect(laid.y).toBeGreaterThanOrEqual(chest.rect.y - HAIR);
        expect(laid.x + laid.width).toBeLessThanOrEqual(chest.rect.x + chest.rect.width + HAIR);
        expect(laid.y + laid.height).toBeLessThanOrEqual(chest.rect.y + chest.rect.height + HAIR);
      }

      // Nothing of the marker is drawn as an empty plate: every piece of it is a picture of the kit.
      expect(items.filter((item) => pieceOf(item) === undefined).map((item) => item.kind)).toEqual([]);

      // Dimmer than a threat's chevron: the plate stands in the styles' own dimmed look, which leaves less of a
      // colour's light than a chevron of the warning keeps (it stands in no state). The chest keeps its own
      // colours, as the composed picture shows it: darkened with its plate it did not read as a chest.
      expect(plate.piece?.state).toBe(DIMMED_STATE);
      expect(chest.piece?.state).toBeUndefined();
      expect(lightLeft(DIMMED_STATE)).toBeLessThan(1);
      const chevron = bossMarkerForm(layoutFile(CHEVRON_SOURCE.id, CHEVRON_SOURCE.moment, lay.family))!;
      const threat = made([chevron], has).filter((item) => pieceOf(item) !== undefined);
      expect(threat.length).toBeGreaterThan(0);
      for (const item of threat) expect(lightLeft(pieceOf(item)!.state)).toBeGreaterThan(lightLeft(DIMMED_STATE));
    });
  }

  // AT A CORNER (the lead's word of Dec 5, 2026, 12:32 PM MT: "which way the plate turns at a corner and that the
  // test holds it"): a chest beyond a corner has ONE marker, pinned on one of the corner's two sides (the side
  // l.405's pin lands on), and its plate points off that very side, never along the border and never inward.
  for (const window of WINDOWS) for (const [across, down] of [['left', 'top'], ['right', 'top'], ['left', 'bottom'], ['right', 'bottom']] as [Side, Side][]) {
    it(`${window}, a chest beyond the ${down} ${across} corner: one marker on one of the corner's two sides, its plate pointing off the side it is pinned on`, () => {
      const { state, lay, forms, made, row } = ride(window);
      const v = state.view;
      state.field.chests.push({ id: state.field.chests.length, pos: { x: BEYOND[across](v).x, y: BEYOND[down](v).y }, source: 'elite', baseGold: NONE, opened: false, touched: false });
      const markers = guideMarkers(forms, state, lay, row, [], has);
      expect(markers.length).toBe(1);
      const side = ([across, down] as Side[]).find((s) => markers[0]!.name === `${CHEST_MARKER}, ${s}`);
      expect(side, markers[0]!.name).toBeDefined();
      const plates = boxes(made(markers, has), PLATE);
      expect(plates.length).toBe(1);
      const turn = ((plates[0] as { turn?: number }).turn ?? 0) * (Math.PI / HALF_TURN);
      const points = { x: OFF.right.x * cos(turn) - OFF.right.y * sin(turn), y: OFF.right.x * sin(turn) + OFF.right.y * cos(turn) };
      expect(points.x).toBeCloseTo(OFF[side!].x);
      expect(points.y).toBeCloseTo(OFF[side!].y);
      // The one line that says which side it was, for the report.
      console.log(`CORNER ${window} ${down} ${across}: pinned on ${side}, turn ${(plates[0] as { turn?: number }).turn ?? 0}`);
    });
  }

  it('where the kit holds no piece of a chest the marker is laid as before the piece: its picture named, nothing thrown', () => {
    const { state, lay, forms, made, row } = ride(WINDOWS[0]!);
    state.field.chests.push({ id: state.field.chests.length, pos: BEYOND.right(state.view), source: 'elite', baseGold: NONE, opened: false, touched: false });
    const none = (part: string): boolean => part !== CHEST_PIECE && has(part);
    const markers = guideMarkers(forms, state, lay, row, [], none);
    expect(boxes(made(markers, none), CHEST_PIECE)).toEqual([]);
    expect(boxes(made(markers, none), PLATE).length).toBe(1);
  });
});
