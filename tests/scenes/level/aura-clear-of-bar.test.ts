// THE RALLY'S AURA BEGINS CLEAR OF THE CAPTAIN'S SMALL BAR (the lead's rulings of Dec 6, 2026, 9:58 AM MT:
// "the Rally's aura rim begins clear of the boss's bar by a named gap; the bar stays", and of 10:23 AM MT on
// the sheet "Dusk Knight - the Captain's bar and his Rally's aura both ways true size - main fe55e8f6
// scene-line-wall f620dc18": "WAY A ... YES. The rim begins at the bar's far corner + the gap + the line's
// width and GROWS FROM THERE TO ITS WHOLE 3.00 L OVER THE WHOLE TELL ... THE GAP 0.10 L: YOUR PICK YES, as a
// NAMED value of the scene's in one place ... the scene writes the radius the line must stand CLEAR OF (the
// bar's far corner plus the gap) and the painter lays his line wholly outside it, adding his own width ...
// RED FIRST: on every step of the Rally's tell in the four windows no pixel of the aura's line lies under
// the Captain's bar or nearer its corners than the gap").
// The fault it cures, MEASURED on that sheet from the drawn pictures: the rim began at half the aura's
// radius, its line inside the bar's corners, and on the tell's tenth step all but a pixel or two of the
// line's breadth lay under the bar (computer, upright phone, iPad).
// THE WORD (the contract's builder, Dec 6, 2026, 10:25 AM MT; src/contracts/world.ts, WorldItem.size2 on a
// circle whose `mark` is `aura`): "the radius, in L from x, y, that the WHOLE of the aura's line stands
// outside when it begins. You write the far corner of the bar of the body it stands about, and your gap, and
// nothing of the line's breadth ... never more than `size`; 0: not told".
// HELD HERE, on the elites' own bed (tests/sim/enemies/elites/bed.ts: the Captain's real rules play the card
// Shield-Wall Rally; a bed, not the game's whole loop), with the game's packs and the registered painters, in
// the four windows of config/showcase.json, at the window itself by name and at the data's start, on EVERY
// step of the tell and on the strike's first:
//  1. THE SCENE'S HALF: the aura's item says the radius: the farthest corner of his bar, as the bar's painter
//     lays it in that picture, from the aura's middle, and the scene's gap; no more and no less.
//  2. THE WHOLE: no part of the aura's line, as the marks' painter lays it in that picture, lies nearer the
//     aura's middle than the bar's farthest corner and the gap: so none lies under the bar, and none nearer
//     its corners than the gap. (The painter's half, a line wholly outside the word, is the marks' painter's
//     to cure: this clause is red until his cure stands on the scene's word.)
// No number is typed: the card's lengths are read from the data by their keys, the gap is the scene's named
// value, every length of a picture is read from what the painters lay.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { ZOOM_NONE, buildData, fieldZoomStart, firstRideStart, viewAtStart } from '../../../src/sim/contract/index';
import type { ViewSize } from '../../../src/sim/contract/index';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { AURA_BAR_GAP_L, AURA_MARK } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel, shareOf } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, frameInfo, register, unregister } from '../../../src/world/index';
import { bodyLines } from '../../../src/world/bodies/index';
import { MARK_ROWS, installField, installMarks } from '../../../src/world/marks/index';
import { windowView } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { drop, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { half, makeEliteBed, start } from '../../sim/enemies/elites/bed';
import { PHASE_1_WINDOWS, copy, recorder } from './run';
import type { Part, Pic } from './run';

/** The limit of a test of this file, in milliseconds: it reads the packs and steps the elites' bed through one card a window and a view (a named number of its own). */
const BED_MS = 240_000;
/** The fourth window of config/showcase.json: the phone held sideways. */
const SIDEWAYS = 'phoneSideways';
/** The shapes a part of the aura's line is read as (nearest). */
const LINE_SHAPES: readonly string[] = ['box', 'sector'];
const ELITE = 'Ironclad Captain';
const HEADING = 'Shield-Wall Rally, Ironclad Captain';
/** Two lengths are one where they part by less than this share of a L: the sums' own rounding, no length of the game. */
const SAME = 1e-9;
const DATA = buildData();
const PER_CENT = 100;
const TEXT_PCT = textScales()[0]! * PER_CENT;
/** The window itself, by name, and the view the data starts a ride at. */
const VIEWS: readonly number[] = [...new Set([ZOOM_NONE, fieldZoomStart(firstRideStart(DATA), DATA)])];

interface Win { name: string; width: number; height: number; size: ViewSize }
/** The windows of config/showcase.json, each as the app sizes the ground in it. */
const WINDOWS: Win[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => {
  const size = entry as { width?: unknown; height?: unknown };
  if (typeof size.width !== 'number' || typeof size.height !== 'number') return [];
  const win = referenceWindow(name, { width: size.width, height: size.height });
  return [{ name, width: size.width, height: size.height, size: windowView(win, layoutWindow(win), DATA, TEXT_PCT) }];
});

const PACKS = ['la1', 'common'].map((name) => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);

/** The farthest from (cx, cy) that a corner of a laid picture lies, its frame turned about its anchor; 0 for no picture. */
function farthest(pictures: readonly Pic[], cx: number, cy: number): number {
  let far = 0;
  for (const p of pictures) {
    const ax = p.ax ?? 0.5, ay = p.ay ?? 0.5, sx = Math.abs(p.sx), sy = Math.abs(p.sy);
    const left = -sx * (p.sx < 0 ? 1 - ax : ax), up = -sy * (p.sy < 0 ? 1 - ay : ay);
    for (const lx of [left, left + sx]) for (const ly of [up, up + sy]) {
      const x = p.x + lx * Math.cos(p.rot) - ly * Math.sin(p.rot);
      const y = p.y + lx * Math.sin(p.rot) + ly * Math.cos(p.rot);
      far = Math.max(far, Math.hypot(x - cx, y - cy));
    }
  }
  return far;
}

/**
 * The nearest to (cx, cy) that a laid part of the line comes. A box: `sx` long and `sy` across about its
 * middle, turned by `rot`. A sector about (cx, cy) itself (src/contracts/world.ts, WorldShape: "outer radius
 * 1 ... `p1` its inner share"): its inner radius.
 */
function nearest(part: Part, cx: number, cy: number): number {
  const dx = cx - part.x, dy = cy - part.y;
  if (part.shape === 'sector') {
    expect(Math.hypot(dx, dy), 'a sector of the line lies about the aura\'s middle').toBeLessThan(SAME);
    return Math.min(Math.abs(part.sx), Math.abs(part.sy)) * part.p1;
  }
  const c = Math.cos(part.rot), s = Math.sin(part.rot);
  const along = Math.abs(dx * c + dy * s) - Math.abs(part.sx) / 2;
  const across = Math.abs(-dx * s + dy * c) - Math.abs(part.sy) / 2;
  return Math.hypot(Math.max(0, along), Math.max(0, across));
}

/** One step of the card in one window at one view: every length in L. */
interface Step {
  where: string;
  /** The steps of the tell behind it; the tell's whole count for the strike's first step. */
  k: number;
  /** The aura's item as the scene lists it. */
  aura: DrawItem;
  /** The farthest corner of his bar, as its painter lays it in this picture, from the aura's middle. */
  far: number;
  /** The nearest part of the aura's line, as its painter lays it in this picture, to the aura's middle. */
  line: number;
}

/** The Captain's Rally in every window at every view, step by step from the tell's first to the strike's first. */
function ridden(): Step[] {
  const steps: Step[] = [];
  for (const win of WINDOWS) for (const zoom of VIEWS) {
    const bed = makeEliteBed(ELITE);
    bed.rider(eliteNumber(HEADING, 'reach_L'), 0);
    // A regular within his reach: the Rally has one to link (the card's own bed, tests/sim/enemies/elites/ironclad-captain.test.ts).
    bed.regular(half(eliteNumber(HEADING, 'reach_L')), 0);
    // The window about the Captain, at this view.
    const view = viewAtStart(win.size, zoom);
    view.x = bed.e.pos.x; view.y = bed.e.pos.y;
    bed.state.view = view;
    start(bed, HEADING);
    const ring = bed.hazards().find((h) => h.card === HEADING && h.mark?.kind === AURA_MARK)!;
    expect(ring, `${win.name}, view ${zoom}: the Rally lays its aura`).toBeDefined();
    expect(ring.shape.kind).toBe('circle');
    const tell = ring.liveAt - bed.state.clock.tick;
    expect(tell).toBe(bed.ctx.ticks(eliteNumber(HEADING, 'tell_s')));
    const model = new SceneModel();
    model.setScreen(win.width, win.height);
    model.tick(bed.state, []);
    // Bound: the tell's own count of steps, and the strike's first.
    for (let k = 0; k <= tell; k++) {
      const where = `${win.name}, view ${zoom}, ${k < tell ? `tell step ${k} of ${tell}` : 'the strike\'s first step'}`;
      const list = copy(model.list(bed.state, 0));
      const cam = model.camera;
      const pixelL = 1 / Math.max(win.width / cam.w, win.height / cam.h);
      const now = bed.state.clock.tick + shareOf(bed.state, 0);
      const auras = list.filter((o) => o.id === ring.id && o.mark === AURA_MARK && (o.kind === 'warning' || o.kind === 'hazard'));
      expect(auras.length, `${where}: the aura is listed once`).toBe(1);
      const aura = auras[0]!;
      const bar = list.find((o) => o.kind === 'health' && o.id === bed.e.id)!;
      expect(bar, `${where}: his bar is listed`).toBeDefined();
      const mark = recorder();
      layItem(bar, Object.assign(mark.sink, { now, pixelL }));
      expect(mark.pictures.length, `${where}: his bar is painted`).toBeGreaterThan(0);
      expect(mark.parts.length, `${where}: his bar is pictures alone`).toBe(0);
      const paint = recorder();
      layItem(aura, Object.assign(paint.sink, { now, pixelL }));
      expect(paint.parts.length, `${where}: the aura's line is laid`).toBeGreaterThan(0);
      expect(paint.pictures.length, `${where}: the aura's line is shapes alone`).toBe(0);
      for (const p of paint.parts) expect(LINE_SHAPES, `${where}: the line is laid of boxes or of sectors`).toContain(p.shape);
      steps.push({ where, k, aura, far: farthest(mark.pictures, aura.x, aura.y), line: Math.min(...paint.parts.map((p) => nearest(p, aura.x, aura.y))) });
      bed.step();
      model.tick(bed.state, []);
    }
  }
  return steps;
}

describe('the Rally\'s aura and the Captain\'s small bar', () => {
  let steps: Step[] = [];
  beforeAll(() => {
    for (const p of PACKS) hold(p);
    for (const l of bodyLines()) register('enemy', l.look, l.form, l.painter(frameInfo));
    expect(installMarks()).toBe(MARK_ROWS.length);
    expect(installField()).toBe(true);
    steps = ridden();
  }, BED_MS);
  afterAll(() => {
    for (const l of bodyLines()) unregister('enemy', l.look, l.form);
    for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
    unregister('number', ANY, ANY);
    unregister('health', ANY, ANY);
    for (const p of PACKS) drop(p);
  });

  it('the bed bites: four windows, the window itself and the data\'s start, every step of the tell, and the bar inside the aura\'s whole reach with the gap to spare', () => {
    // The three windows of Phase 1 and the phone held sideways, by their names in config/showcase.json.
    expect(WINDOWS.map((w) => w.name)).toEqual(expect.arrayContaining([...PHASE_1_WINDOWS, SIDEWAYS]));
    expect(VIEWS).toContain(ZOOM_NONE);
    expect(VIEWS).toContain(fieldZoomStart(firstRideStart(DATA), DATA));
    const tell = Math.max(...steps.map((s) => s.k));
    expect(steps.length).toBe(WINDOWS.length * VIEWS.length * (tell + 1));
    expect(AURA_BAR_GAP_L).toBeGreaterThan(0);
    for (const s of steps) {
      expect(s.far, s.where).toBeGreaterThan(0);
      expect(s.far + AURA_BAR_GAP_L, `${s.where}: the bar and the gap lie within the aura's reach`).toBeLessThan(s.aura.size);
    }
  }, BED_MS);

  it('the aura\'s item says the radius its line begins clear of: his bar\'s farthest corner from the aura\'s middle, and the scene\'s gap (WorldItem.size2)', () => {
    expect(steps.length).toBeGreaterThan(0);
    for (const s of steps) {
      expect(s.aura.size2, `${s.where}: no less than the corner and the gap`).toBeGreaterThan(s.far + AURA_BAR_GAP_L - SAME);
      expect(s.aura.size2, `${s.where}: no more than the corner and the gap`).toBeLessThan(s.far + AURA_BAR_GAP_L + SAME);
      expect(s.aura.size2, `${s.where}: never more than the aura's size`).toBeLessThanOrEqual(s.aura.size);
    }
  }, BED_MS);

  it('on every step of the tell no part of the aura\'s line lies under his bar or nearer its corners than the gap', () => {
    expect(steps.length).toBeGreaterThan(0);
    for (const s of steps) expect(s.line, `${s.where}: the line's nearest part to the aura's middle, against the bar's farthest corner and the gap`).toBeGreaterThan(s.far + AURA_BAR_GAP_L - SAME);
  }, BED_MS);
});
