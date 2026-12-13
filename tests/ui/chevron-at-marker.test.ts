// A LANE'S ENTRY CHEVRON AND THE LORD'S OWN MARKER AT ONE SPOT OF THE BORDER, AND THE CHEVRON'S LOOK (the keeper's
// row O1371: "On the upright phone a lane's entry chevron is hidden under the lord's own marker, and its plate is
// dark with a pale arrow where the plan says pulsing and danger-coloured"; the lords' builder: "the chevron is
// laid first and the marker after it, each pinned where the lane's middle line and his body meet the border,
// which for a lane that starts at him is the same spot"; the lead: "a chevron and a lord's marker 0.00 to 0.01 L
// apart show one plate", "the entry chevron's box reads as a button").
//
// The plan: game-plan/BALANCE-feel.md l.105 ("every off-screen attack MUST paint an always-on HUD-safe
// attack-entry chevron plus its lane/line danger mark for the full tell duration"), l.127 ("pulsing
// danger-coloured attack-entry chevrons at the HUD-safe edge where any off-screen telegraphed lane enters the
// screen"; "the boss-icon edge marker showing where an active Boss, Lord, or Runner lies"), l.405 (each "pins
// its marker cleanly along that border").
//
// THE BED, in each window of config/showcase.json: a fight standing as the boss's module holds one (the bed of
// tests/ui/border-danger.test.ts), the lord's body out of sight at a bearing from the view's middle, and a lane
// that starts at him and runs to the rider, laid as the boss's module lays one (its told shape and its card's
// rectangle). The bearings are the four ways of the screen's sides and the ways between, a count of ways.
// HELD:
//  1. THE BED BITES: laid each by its own reader (entryChevrons, bossMarker), the chevron and the marker share
//     ground at the four straight ways in every window, and at one way or more the chevron lies wholly under
//     the marker (the app lays the marker after it). The counts are said.
//  2. THE CURE'S READER (src/ui/lane-entry.ts, chevronsBeside): the chevron shares no ground with the marker at
//     any bearing; the marker is not touched; a moved chevron is still on its own border, between the border's
//     ends, the plan's inset from the marker, and nothing else of it is changed; one that stood clear is as it was.
//  3. THE LOOK'S READER (src/ui/lane-entry.ts, chevronsInKitLook): with the kit's row of the danger chevrons
//     handed, a chevron is that picture alone (no backing, no box), in its own shape, inside the room the
//     chevron stood in, turned to point into the window; with no row handed it is as it was (the stand-in);
//     what is no chevron is not touched.
//  5. AS THE PAGE COMPOSES IT (src/ui/compose.ts, added with the cure): a chevron in the kit's look is ONE thing
//     drawn, the kit's picture whole, told its turn; turned, it points into the window and lies inside the
//     chevron's own room; the stand-in of the same chevron is more than one thing with a filled backing.
//  4. WHAT THE APP LAYS (src/ui/border-danger.ts, dangerOnBorder, the screens app builder's): the chevron
//     beside the marker, of the one call the page makes. RED until his line stands.
// NOT HELD, said: the pulse (the plan names it and no rate; no setting of the data holds one); two chevrons at
// one marker, on each other; a moved chevron on a gate's mark; that the page hands the kit's row (src/app/game.ts
// and the kit's lists, not this seat's).
// No number of the game is typed: every place is the view's, every measure the data's, the composed file's or
// the kit's register's.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { cos, sin, TAU } from '../../src/core/math';
import { proseNumber } from '../../src/data/index';
import { laneBox, laneTold } from '../../src/sim/boss/lane';
import type { Lane } from '../../src/sim/boss/lane';
import { addHazard } from '../../src/sim/contract/index';
import type { Enemy, State } from '../../src/sim/contract/index';
import { stampedeLaneWidthL } from '../../src/sim/director/index';
import { dangerOnBorder } from '../../src/ui/border-danger';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { borderSpan, bossMarker, bossMarkerForm, bossSafe, CHEVRON, entryChevrons, isChevronPart, markerSource, OPPOSITE } from '../../src/ui/edge-marker';
import type { Side } from '../../src/ui/edge-marker';
import { hudRowShare } from '../../src/ui/hud-top';
import { lay as layPiece, REGISTER_FILE, readRegister } from '../../src/ui/kit-register';
import type { Piece } from '../../src/ui/kit-register';
import * as laneEntry from '../../src/ui/lane-entry';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number
 * of its own, at least 60,000 where it reads a carried file). Each test reads the composed marker's file and
 * the kit's register from the disk and rides no loop. A number of the tests' patience, none of the game.
 */
const READS_CARRIED_MS = 60_000;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2; // the middle of a length: half of it
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const QUARTERS = 4; // the four ways of the screen's sides: a count of ways, not a value of the game
const WAYS = QUARTERS * QUARTERS; // the four ways and three between each two: a count of ways
const QUARTER = 90; // degrees: a unit of the turn
const FULL = QUARTERS * QUARTER;
const SIDES = Object.keys(OPPOSITE) as Side[];
type Box = [number, number, number, number];
const shares = (a: Box, b: Box): boolean => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
const within = (a: Box, b: Box): boolean => a[0] >= b[0] && a[1] >= b[1] && a[0] + a[2] <= b[0] + b[2] && a[1] + a[3] <= b[1] + b[3];
/** What a sum of floats may stand off its whole by, in the layout's units: the arithmetic's hair, no value of the game. */
const HAIR = 1e-6;

/** The kit's row of the attack-entry chevrons' picture (KIT 42: public/assets/ui/kit/register.json), by its name. */
const KIT_ROW = 'icon.chevrons.danger';
const { register: kit } = readRegister(JSON.parse(readFileSync(REGISTER_FILE, 'utf8')));
const piece = kit.parts[KIT_ROW];

/** The cure's two readers, as src/ui/lane-entry.ts is to export them (read through the module, so that a head without them fails by an assertion). */
type Beside = (chevrons: readonly LayoutElement[], marker: LayoutElement | null, state: State, lay: WindowLayout, safe: ReturnType<typeof bossSafe>) => LayoutElement[];
type KitLook = (chevrons: readonly LayoutElement[], part: string, row: { size: readonly [number, number] } | undefined) => LayoutElement[];
const chevronsBeside = (laneEntry as unknown as { chevronsBeside?: Beside }).chevronsBeside;
const chevronsInKitLook = (laneEntry as unknown as { chevronsInKitLook?: KitLook }).chevronsInKitLook;

/**
 * A fight standing in a window, the lord's body out of sight at a bearing from the view's middle (a way of
 * WAYS), and a lane that starts at him and runs to the rider. The form is the composed boss's marker.
 */
function bed(window: string, way: number) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const v = state.view;
  const dir = (TAU * way) / WAYS;
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
  // Beyond the screen whatever the bearing: the view's width and its height from its middle.
  const at = { x: v.x + cos(dir) * (v.w + v.h), y: v.y + sin(dir) * (v.w + v.h) };
  state.enemies.push({ ...(state.enemies[0] ?? {}), id, pos: at, gone: false } as unknown as Enemy);
  state.boss = { fight: 0, last: false, card: '', enemyId: id, stage: 'fight', warningUntil: state.run.gateTick, ring: null, open: false, openUntil: state.run.gateTick } as unknown as State['boss'];
  const lane: Lane = { x0: at.x, y0: at.y, x1: state.rider.pos.x, y1: state.rider.pos.y, r: stampedeLaneWidthL() / HALF };
  const when = state.clock.tick + core.data.stepHz;
  addHazard(state, { ownerId: id, owner: 'boss', class: 'Graze', phase: 'tell', liveAt: when, endAt: when, once: false, raw: 0, attack: 'A lane', own: {}, shape: laneTold(lane), mark: { kind: 'lane', shape: laneBox(lane), from: state.clock.tick } });
  const lay = core.layout();
  const source = markerSource(state)!;
  const file = layoutFile(source.id, source.moment, lay.family);
  const form = bossMarkerForm(file)!;
  /** The elements as the page composes them over a run, with the kit's own cuts. */
  const made = (elements: LayoutElement[]): Item[] =>
    compose({ ...file, elements } as LayoutFile, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, cut: (part) => kit.parts[part] !== undefined }).items;
  return { state, lay, form, made, row: hudRowShare(lay, BASE) };
}

const sideOf = (el: LayoutElement): Side => SIDES.find((s) => el.name === `${CHEVRON}, ${s}`)!;
/** The plan's inset between a marker and what stands by it, in the layout's units, as clearOfHud keeps it. */
const roomOf = (state: State, lay: WindowLayout): number => ((proseNumber('edge_marker_inset_below_top_hud_L') / state.view.h) * lay.heightPx) / lay.pxPerUnit;

/** What is held of a chevron laid with the marker: no shared ground, its own border, the border's ends, the room, the rest as it was. */
function heldBeside(where: string, laid: LayoutElement, alone: LayoutElement, marker: LayoutElement, state: State, lay: WindowLayout): boolean {
  const c = laid.box as Box;
  const a = alone.box as Box;
  const m = marker.box as Box;
  expect(shares(c, m), `${where}: the chevron and the marker share no ground`).toBe(false);
  const side = sideOf(alone);
  const lying = side === 'top' || side === 'bottom';
  const room = roomOf(state, lay);
  // Along the border and across it: a top or a bottom border lies along x.
  const along = (b: Box): [number, number] => (lying ? [b[0], b[2]] : [b[1], b[3]]);
  const across = (b: Box): [number, number] => (lying ? [b[1], b[3]] : [b[0], b[2]]);
  const apart = (b: Box): number => Math.max(along(b)[0] - (along(m)[0] + along(m)[1]), along(m)[0] - (along(b)[0] + along(b)[1]));
  const level = across(a)[0] < across(m)[0] + across(m)[1] && across(m)[0] < across(a)[0] + across(a)[1];
  // One that stood the plan's inset or more from the marker, or not level with it, is as its own reader laid it.
  if (!level || apart(a) >= room) { expect(laid, `${where}: a chevron that stood clear of the marker is as it was`).toEqual(alone); return false; }
  // Still on its own border: moved along it and not off it.
  expect(across(c), `${where}: on its own border`).toEqual(across(a));
  const { low, high } = borderSpan(bossSafe(state.view), side, state.view, lay);
  expect(along(c)[0], `${where}: between the border's ends`).toBeGreaterThanOrEqual(low - HAIR);
  expect(along(c)[0] + along(c)[1], `${where}: between the border's ends`).toBeLessThanOrEqual(high + HAIR);
  // The plan's inset between the two, along the border.
  expect(Math.abs(apart(c) - room), `${where}: the plan's inset between the two`).toBeLessThan(HAIR);
  expect({ ...laid, box: null }, `${where}: nothing else of the chevron is changed`).toEqual({ ...alone, box: null });
  return true;
}

/** What is held of a chevron in the kit's look: the picture alone, its own shape, inside the chevron's room, pointing into the window. */
function heldLook(where: string, shown: LayoutElement, standIn: LayoutElement): void {
  expect(shown.name, where).toBe(standIn.name);
  expect(shown.box, `${where}: the chevron's room is not moved`).toEqual(standIn.box);
  const children = shown.children ?? [];
  expect(children.length, `${where}: one part, the picture alone`).toBe(1);
  const child = children[0]!;
  expect(child.part, `${where}: the kit's row`).toBe(KIT_ROW);
  expect(child.fill, `${where}: no backing`).toBeUndefined();
  expect(isChevronPart(child), `${where}: a part the chevron keeps where it is laid (src/ui/edge-marker.ts, isChevronPart)`).toBe(true);
  const [, , mw, mh] = shown.box as Box;
  const [cx, cy, cw, ch] = child.box as Box;
  const [pw, ph] = piece!.size;
  // Its own shape: the register's.
  expect(Math.abs(cw / ch - pw / ph), `${where}: the picture's own shape`).toBeLessThan(HAIR);
  // The turn: the stand-in's guide arrow is cut pointing up and the kit's chevrons pointing right, a quarter on.
  const arrow = (standIn.children ?? []).find((el) => el.icon !== undefined)!;
  const turn = (((arrow.rotate ?? 0) - QUARTER) % FULL + FULL) % FULL;
  expect(((child.rotate ?? 0) % FULL + FULL) % FULL, `${where}: turned as the stand-in's arrow points, into the window`).toBe(turn);
  // Inside the chevron's room as it is drawn: turned about its box's middle, a quarter lays it on its side.
  const onSide = turn % (QUARTER + QUARTER) !== 0;
  const [dw, dh] = onSide ? [ch, cw] : [cw, ch];
  const drawn: Box = [cx + cw / HALF - dw / HALF, cy + ch / HALF - dh / HALF, dw, dh];
  expect(within(drawn, [-HAIR, -HAIR, mw + HAIR + HAIR, mh + HAIR + HAIR]), `${where}: drawn inside the chevron's room`).toBe(true);
  // As large as the room takes: it reaches the room's sides one way.
  expect(Math.min(mw - dw, mh - dh), `${where}: as large as the room takes`).toBeLessThan(HAIR);
  // In the room's middle.
  expect(Math.abs(cx + cw / HALF - mw / HALF) + Math.abs(cy + ch / HALF - mh / HALF), `${where}: in the room's middle`).toBeLessThan(HAIR);
}

describe('a lane\'s entry chevron and the lord\'s own marker at one spot of the border; the chevron\'s look', () => {
  for (const window of WINDOWS) {
    it(`${window}: the bed bites: laid each by its own reader, the chevron and the marker share ground at the four straight ways, and the chevron lies wholly under the marker at one or more`, () => {
      let shared = 0;
      let hidden = 0;
      for (let way = 0; way < WAYS; way += 1) {
        const { state, lay, form, row } = bed(window, way);
        const marker = bossMarker(form, state, lay);
        expect(marker, `way ${way}: the lord stands out of sight, his marker stands`).not.toBeNull();
        const chevrons = entryChevrons(form, state, lay);
        expect(chevrons.length, `way ${way}: one lane, one chevron`).toBe(state.hazards.length);
        const meets = shares(chevrons[0]!.box as Box, marker!.box as Box);
        if (way % QUARTERS === 0) expect(meets, `way ${way}, a straight way: the two share ground`).toBe(true);
        if (meets) shared += 1;
        // Wholly under it, to the arithmetic's hair (the lead: "0.00 to 0.01 L apart show one plate").
        const [mx, my, mw, mh] = marker!.box as Box;
        if (within(chevrons[0]!.box as Box, [mx - HAIR, my - HAIR, mw + HAIR + HAIR, mh + HAIR + HAIR])) hidden += 1;
        // The app lays the marker after the chevron: on top of it.
        expect(dangerOnBorder(form, state, lay, true, row).map((el) => el.name), `way ${way}`).toEqual([chevrons[0]!.name, marker!.name]);
      }
      expect(hidden, 'the bearings the chevron lies wholly under the marker at').toBeGreaterThanOrEqual(1);
      console.info(`[chevron at marker] ${window}: of ${WAYS} bearings, laid each alone, the two share ground at ${shared} and the chevron lies wholly under the marker at ${hidden}`);
    }, READS_CARRIED_MS);

    it(`${window}: the cure's reader: the chevron stands beside the marker on its own border, the plan's inset between the two, at every bearing; the marker holds its place`, () => {
      expect(typeof chevronsBeside, 'src/ui/lane-entry.ts exports chevronsBeside').toBe('function');
      let moved = 0;
      for (let way = 0; way < WAYS; way += 1) {
        const { state, lay, form } = bed(window, way);
        const marker = bossMarker(form, state, lay)!;
        const before = structuredClone(marker);
        const alone = entryChevrons(form, state, lay);
        const laid = chevronsBeside!(alone, marker, state, lay, bossSafe(state.view));
        expect(laid.length, `way ${way}`).toBe(alone.length);
        expect(marker, `way ${way}: the marker is not touched`).toEqual(before);
        laid.forEach((el, i) => { if (heldBeside(`way ${way}`, el, alone[i]!, marker, state, lay)) moved += 1; });
        // With no marker, nothing is moved.
        expect(chevronsBeside!(alone, null, state, lay, bossSafe(state.view)), `way ${way}: no marker`).toEqual(alone);
      }
      expect(moved, 'the bearings a chevron was moved at').toBeGreaterThanOrEqual(QUARTERS);
      console.info(`[chevron at marker] ${window}: of ${WAYS} bearings the chevron was moved beside the marker at ${moved}`);
    }, READS_CARRIED_MS);

    it(`${window}: the look's reader: with the kit's row handed the chevron is the kit's danger chevrons alone, in their own shape, turned into the window; with none it is the stand-in`, () => {
      expect(piece, `the kit holds ${KIT_ROW}`).toBeDefined();
      expect(typeof chevronsInKitLook, 'src/ui/lane-entry.ts exports chevronsInKitLook').toBe('function');
      const seen = new Set<Side>();
      for (let quarter = 0; quarter < QUARTERS; quarter += 1) {
        const { state, lay, form } = bed(window, quarter * QUARTERS);
        const standIn = entryChevrons(form, state, lay);
        const before = structuredClone(standIn);
        const shown = chevronsInKitLook!(standIn, KIT_ROW, piece);
        expect(standIn, `way ${quarter}: what was handed is not written on`).toEqual(before);
        expect(shown.length, `way ${quarter}`).toBe(standIn.length);
        shown.forEach((el, i) => { heldLook(`way ${quarter}`, el, standIn[i]!); seen.add(sideOf(el)); });
        expect(chevronsInKitLook!(standIn, KIT_ROW, undefined), `way ${quarter}: no row, the stand-in`).toEqual(standIn);
        // What is no chevron is not touched.
        const marker = bossMarker(form, state, lay)!;
        expect(chevronsInKitLook!([marker], KIT_ROW, piece), `way ${quarter}: a marker is no chevron`).toEqual([marker]);
      }
      expect([...seen].sort(), 'a chevron on each side of the border').toEqual([...SIDES].sort());
    }, READS_CARRIED_MS);

    it(`${window}: as the page composes it: a chevron in the kit's look is one thing drawn, the kit's picture whole, turned to point into the window, inside the chevron's room; the stand-in is a filled backing and more`, () => {
      expect(typeof chevronsInKitLook, 'src/ui/lane-entry.ts exports chevronsInKitLook').toBe('function');
      for (let quarter = 0; quarter < QUARTERS; quarter += 1) {
        const { state, lay, form, made } = bed(window, quarter * QUARTERS);
        const standIn = entryChevrons(form, state, lay);
        const side = sideOf(standIn[0]!);
        // The stand-in, as it is drawn today: more than one thing, the first a filled box.
        const before = made(standIn);
        expect(before.length, `${side}: the stand-in is a backing and an arrow`).toBeGreaterThan(1);
        expect(before.some((item) => item.kind === 'rect' && (item as { piece?: Piece }).piece === undefined), `${side}: the stand-in has a plain box`).toBe(true);
        // The kit's look.
        const shown = chevronsInKitLook!(standIn, KIT_ROW, piece);
        const items = made(shown);
        expect(items.length, `${side}: one thing is drawn`).toBe(shown.length);
        const item = items[0]! as Item & { piece?: Piece; turn?: number; about?: unknown; rect: { x: number; y: number; width: number; height: number } };
        expect(item.piece?.part, `${side}: the kit's picture`).toBe(KIT_ROW);
        expect(layPiece(kit, item.piece, item.rect).kind, `${side}: laid whole`).toBe('whole');
        expect(item.about, `${side}: turned about its own middle`).toBeUndefined();
        // It points into the window: the picture is cut pointing right and is told its turn, clockwise on the screen.
        const turn = ((item.turn ?? 0) * TAU) / FULL;
        const points = { x: cos(turn), y: sin(turn) };
        const into = { left: { x: 1, y: 0 }, right: { x: -1, y: 0 }, top: { x: 0, y: 1 }, bottom: { x: 0, y: -1 } }[side];
        expect(points.x, `${side}: points into the window`).toBeCloseTo(into.x);
        expect(points.y, `${side}: points into the window`).toBeCloseTo(into.y);
        // Turned about its middle it lies inside the chevron's own room on the page, and reaches its sides one way.
        const [x, y, width, height] = shown[0]!.box as Box;
        const room = pinnedRect(lay, { x, y, width, height }, shown[0]!.pin as Pin);
        const onSide = Math.abs(points.y) > Math.abs(points.x);
        const [dw, dh] = onSide ? [item.rect.height, item.rect.width] : [item.rect.width, item.rect.height];
        const mid = { x: item.rect.x + item.rect.width / HALF, y: item.rect.y + item.rect.height / HALF };
        const PX = 1; // a pixel of the page: what a drawn rectangle may be rounded by
        expect(within([mid.x - dw / HALF, mid.y - dh / HALF, dw, dh], [room.x - PX, room.y - PX, room.width + PX + PX, room.height + PX + PX]), `${side}: inside the chevron's room`).toBe(true);
        expect(Math.min(room.width - dw, room.height - dh), `${side}: as large as the room takes`).toBeLessThanOrEqual(PX);
        // The picture's own shape, as drawn.
        expect(Math.abs(item.rect.width / item.rect.height - piece!.size[0] / piece!.size[1]), `${side}: the picture's own shape`).toBeLessThan(PX / Math.min(item.rect.width, item.rect.height));
      }
    }, READS_CARRIED_MS);

    it(`${window}: what the app lays (dangerOnBorder): the chevron beside the lord's marker at every bearing, the marker last and in its place; the look's reader over its list touches the chevrons alone`, () => {
      for (let way = 0; way < WAYS; way += 1) {
        const { state, lay, form, row } = bed(window, way);
        const marker = bossMarker(form, state, lay)!;
        const alone = entryChevrons(form, state, lay);
        const laid = dangerOnBorder(form, state, lay, true, row);
        expect(laid.map((el) => el.name), `way ${way}`).toEqual([...alone.map((el) => el.name), marker.name]);
        expect(laid.at(-1), `way ${way}: the marker holds its place`).toEqual(marker);
        laid.slice(0, -1).forEach((el, i) => { heldBeside(`way ${way}`, el, alone[i]!, marker, state, lay); });
        // The look over the app's list: each chevron where the app laid it, the marker as it was.
        expect(typeof chevronsInKitLook, 'src/ui/lane-entry.ts exports chevronsInKitLook').toBe('function');
        const shown = chevronsInKitLook!(laid, KIT_ROW, piece);
        expect(shown.at(-1), `way ${way}: the marker is as it was`).toEqual(marker);
        shown.slice(0, -1).forEach((el, i) => { heldLook(`way ${way}`, el, laid[i]!); });
      }
    }, READS_CARRIED_MS);
  }
});
