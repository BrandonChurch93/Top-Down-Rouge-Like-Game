// A MARKER STANDS ON NO PART SHOWN OVER THE LIVE FIELD, AT THE FOOT TOO (the lead's order and ruling of Dec 5,
// 2026, 10:43 AM MT, a fault of the first ten minutes: on the iPad at the first boss's warning two going cues lay
// over the words of the lesson "A boss is coming. ..." at the window's foot; the manager's reading of Dec 2, 9:45 PM
// MT: "a marker stands on no HUD part and goes under the part instead"). RULED: "a marker whose box would lie over
// a part pinned to the window's foot goes OVER that part, to the field's side, by the same inset the plan keeps
// under the top strip"; "the lesson does not move (its place is composed)".
//
// The first boss's lesson is laid as its file composed it in each of the four windows; a marker of each kind the
// app lays on the border (the boss's, an attack's chevron, an elite's arrow, a chest's arrow, a going cue) is
// pinned at every place along the border, a window's pixel apart; no box may lie over the plate.
//
// AT EVERY VIEW A RIDE MAY START AT (the lead's mail of Dec 6, 2026, 12:23 AM MT: on the dry join, the data's
// `field_zoom_start` at its closer row, the wide window's two beds were red, "the plate pinned bottom; 5,344
// places a kind; 0 boxes over the plate before, 0 moved over it": at the closer view the border the markers are
// pinned on stands higher in the window than the plate's top there, so no marker reaches the plate and this
// file's premise of some before failed). The bed is laid at every row of the data's list
// `field_zoom_start_choices` (a ride begun with the row, RunStart.fieldZoomStart), so it holds whichever row the
// data starts at: at each row no box lies over the plate, and each that would is moved over it; that the fault
// is MET is asked once, of the rows together (in every window whose plate stands at the foot some row has boxes
// over the plate before), and the count of each row is said. No row is typed.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { proseNumber } from '../../src/data/index';
import { buildData, fieldZoomChoices, fieldZoomStart } from '../../src/sim/contract/index';
import type { RunStart, State } from '../../src/sim/contract/index';
import { riderRadius } from '../../src/scenes/level/kinds';
import { bossMarkerForm, CHEST_MARKER, CHEST_SOURCE, CHEVRON, chestMarkerForm, clearOfHud, ELITE_MARKER, hudSafe, isChevronPart, OPPOSITE, pictureBox, place, WITHDRAW_CUE } from '../../src/ui/edge-marker';
import type { SafeRect, Side } from '../../src/ui/edge-marker';
import { hudRowShare, TOP_PINS } from '../../src/ui/hud-top';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { layoutMoments } from '../../src/ui/layouts';
import type { LayoutElement } from '../../src/ui/layouts';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { layoutFile, makeCore, SEED, WINDOW_NAMES } from '../app/helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2;
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const NEAR = 6; // the digits a place in the window is held to: the arithmetic's, not the game's
/** The screen of the lessons and its two moments of the first boss (src/ui/layouts/teach_captions). */
const LESSONS = 'teach_captions';
const FIRST_BOSS = ['teach_first_boss', 'teach_first_boss_alt'];
/** The part of a lesson's plate (src/ui/binders/teach_captions.ts). */
const PLATE = 'plate.lesson';
/** The pins of a piece at the window's foot (src/ui/window-rule.ts PINS). */
const FOOT: readonly string[] = ['span_bottom', 'bottom', 'bottom_left', 'bottom_right'];
/** The rows a ride's field may start at, as the data holds them, and the row the data starts at. */
const DATA = buildData();
const ROWS = fieldZoomChoices(DATA);
const TODAY = fieldZoomStart({} as RunStart, DATA);
interface Rect { x: number; y: number; width: number; height: number }

const rectOf = (el: LayoutElement, lay: WindowLayout): Rect => {
  const [x, y, width, height] = el.box as [number, number, number, number];
  return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
};
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** A ride begun in a window at a row of the field zoom's list: its view, the window's layout, the forms of the markers, the border the field's markers are pinned on. */
function ride(window: string, row: number = TODAY) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  // The same ride begun again with the row (RunStart.fieldZoomStart; the contract makes the view of tick 0 by it).
  if (row !== TODAY) { core.startRun({ ...core.state()!.meta.start, fieldZoomStart: row }, SEED, core.capRow()); core.step(); }
  const state = core.state()!;
  const lay = core.layout();
  const lesson = layoutFile(LESSONS, FIRST_BOSS[0]!, lay.family);
  const forms = { boss: bossMarkerForm(lesson)!, chest: chestMarkerForm(layoutFile(CHEST_SOURCE.id, CHEST_SOURCE.moment, lay.family))! };
  // The lesson stands over the field, where no boss's block is on the screen: the border is the row's (src/app/game.ts).
  const safe = hudSafe(state.view, hudRowShare(lay, BASE) * state.view.base.h);
  return { state, lay, forms, safe };
}

/** Every place along the border, a pixel of the window apart, each on its side. */
function border(view: State['view'], lay: WindowLayout, safe: SafeRect): { x: number; y: number; side: Side }[] {
  const out: { x: number; y: number; side: Side }[] = [];
  const [dx, dy] = [view.w / lay.widthPx, view.h / lay.heightPx];
  for (let x = safe.left; x <= safe.right; x += dx) { out.push({ x, y: safe.top, side: 'top' }); out.push({ x, y: safe.bottom, side: 'bottom' }); }
  for (let y = safe.top; y <= safe.bottom; y += dy) { out.push({ x: safe.left, y, side: 'left' }); out.push({ x: safe.right, y, side: 'right' }); }
  return out;
}

/** A marker of each kind at a place of the border, as the app's own makers lay it (src/ui/edge-marker.ts: bossMarker, entryChevrons, guideMarkers, withdrawCues). */
function kinds(forms: { boss: LayoutElement; chest: LayoutElement }, state: State, lay: WindowLayout, safe: SafeRect): Record<string, (pin: { x: number; y: number; side: Side }) => LayoutElement> {
  const view = state.view;
  return {
    'the boss\'s marker': (pin) => place(forms.boss, `boss edge marker, ${pin.side}`, pin, pin.side, view, lay, () => true, safe),
    'an attack\'s chevron': (pin) => place(forms.boss, `${CHEVRON}, ${pin.side}`, pin, OPPOSITE[pin.side], view, lay, isChevronPart, safe),
    'an elite\'s arrow': (pin) => place(forms.boss, `${ELITE_MARKER}, ${pin.side}`, pin, pin.side, view, lay, isChevronPart, safe),
    'a chest\'s arrow': (pin) => place(forms.chest, `${CHEST_MARKER}, ${pin.side}`, pin, pin.side, view, lay, () => true, safe),
    'a going cue': (pin) => place(forms.boss, `${WITHDRAW_CUE}, ${pin.side}`, pin, pin.side, view, lay, isChevronPart, safe),
  };
}

/** The boxes that lay over the plate before they were cleared, by window, moment and row: filled by each bed, read by the test of the premise. */
const before = new Map<string, { atFoot: boolean; raw: number }>();
const bedOf = (window: string, moment: string, row: number): string => `${window} ${moment} ${row}`;

describe('a marker of the border stands on no part at the window\'s foot', () => {
  for (const window of WINDOWS) for (const moment of FIRST_BOSS) for (const row of ROWS) {
    it(`${window}, ${moment}, the view ${row}: no marker of any kind, at any place of the border, lies over the lesson's plate; one that would goes over it, to the field's side`, () => {
      const { state, lay, forms, safe } = ride(window, row);
      const view = state.view;
      const hud = layoutFile(LESSONS, moment, lay.family).elements;
      const plates = hud.filter((el) => el.part === PLATE && el.hidden !== true);
      expect(plates.length).toBe(1);
      const plate = rectOf(plates[0]!, lay);
      const atFoot = FOOT.includes(plates[0]!.pin ?? '');
      const tops = hud.filter((el) => el.hidden !== true && el.box !== undefined && el.pin !== undefined && TOP_PINS.includes(el.pin as Pin)).map((el) => rectOf(el, lay));
      // The inset the plan keeps under the top strip, in the window (the ruling: the same over a part of the foot).
      const inset = (proseNumber('edge_marker_inset_below_top_hud_L') / view.h) * lay.heightPx;
      // The knight's picture in the window (the scene's own box of a body on the ground).
      const body = pictureBox({ pos: state.rider.pos, radius: riderRadius() });
      const toX = (x: number): number => ((x - (view.x - view.w / HALF)) / view.w) * lay.widthPx;
      const toY = (y: number): number => ((y - (view.y - view.h / HALF)) / view.h) * lay.heightPx;
      const knight: Rect = { x: toX(body.left), y: toY(body.top), width: toX(body.right) - toX(body.left), height: toY(body.bottom) - toY(body.top) };
      const pins = border(view, lay, safe);
      expect(pins.length).toBeGreaterThan(lay.widthPx);
      const found: string[] = [];
      const seen = { raw: 0, moved: 0, knight: 0, top: 0, sides: 0, marker: 0 };
      const all: { was: Rect; now: Rect; moved: boolean }[] = [];
      for (const [kind, make] of Object.entries(kinds(forms, state, lay, safe))) {
        const raw = pins.map(make);
        const clear = clearOfHud(raw, hud, lay, view);
        expect(clear.length).toBe(raw.length);
        for (const [i, marker] of clear.entries()) {
          const was = rectOf(raw[i]!, lay);
          const now = rectOf(marker, lay);
          const pin = pins[i]!;
          const where = `${kind} on the ${pin.side} side at ${Math.round(toX(pin.x))}, ${Math.round(toY(pin.y))}`;
          if (meet(was, plate)) seen.raw += 1;
          all.push({ was, now, moved: atFoot && meet(was, plate) && !meet(now, plate) });
          if (meet(now, plate)) { found.push(`${where}: its box ${JSON.stringify(Object.values(now).map(Math.round))} lies over the plate ${JSON.stringify(Object.values(plate).map(Math.round))}`); continue; }
          if (!atFoot || !meet(was, plate)) continue;
          // Over a part of the foot it goes up, by the plan's inset over the part, and nowhere sideways; it stays in the window.
          seen.moved += 1;
          if (pin.side === 'left' || pin.side === 'right') seen.sides += 1;
          expect(now.x, where).toBeCloseTo(was.x, NEAR);
          expect(now.y + now.height, where).toBeCloseTo(plate.y - inset, NEAR);
          expect(now.y, where).toBeGreaterThan(0);
          // MEASURED for the hand-in, each a count: a moved marker on the knight, a moved marker on a part of the top.
          if (meet(now, knight)) seen.knight += 1;
          if (tops.some((p) => meet(now, p))) seen.top += 1;
        }
      }
      // MEASURED for the hand-in: the pairs a move brings together, a moved marker and any other that did not meet before.
      for (const m of all) if (m.moved) for (const n of all) if (n !== m && meet(m.now, n.now) && !meet(m.was, n.was)) seen.marker += 1;
      console.log(`MEASURED ${window} ${moment} at the view ${row}${row === TODAY ? ' (the data\'s start)' : ''}: the plate pinned ${plates[0]!.pin}; ${pins.length} places a kind; ${seen.raw} boxes over the plate before, ${seen.moved} moved over it; of the moved ${seen.sides} stood on the left or right side, ${seen.knight} lie on the knight, ${seen.top} on a part of the top; ${seen.marker} pairs of markers meet after a move that did not meet before`);
      // Every box that lay over a plate of the foot was moved over it (none stays: `found`, below). Whether any
      // lay over it at this view is kept for the test of the premise: at a closer view none may reach the plate.
      if (atFoot) expect(seen.moved).toBe(seen.raw);
      before.set(bedOf(window, moment, row), { atFoot, raw: seen.raw });
      expect(seen.knight).toBe(0);
      expect(seen.top).toBe(0);
      expect(found.slice(0, NEAR)).toEqual([]);
      expect(found.length).toBe(0);
    });
  }

  it('the fault is met on these beds: in every window whose plate stands at the foot a marker\'s box lies over the plate before it is cleared at some row of the data\'s list, in both moments', () => {
    // The beds above are this test's measure (they ran before it, in this file's order): one that did not run is a fault here.
    const said: string[] = [];
    let feet = 0;
    for (const window of WINDOWS) for (const moment of FIRST_BOSS) {
      const rows = ROWS.map((row) => ({ row, bed: before.get(bedOf(window, moment, row)) }));
      for (const { row, bed } of rows) expect(bed, `the bed ${bedOf(window, moment, row)} was laid`).toBeDefined();
      if (!rows[0]!.bed!.atFoot) continue;
      feet += 1;
      const met = rows.filter(({ bed }) => bed!.raw > 0).map(({ row }) => row);
      said.push(`${window} ${moment}: ${rows.map(({ row, bed }) => `${row}${row === TODAY ? ' (the data\'s start)' : ''} ${bed!.raw}`).join(', ')}`);
      expect(met.length, `${window} ${moment}: a row of the list at which a marker reaches the plate`).toBeGreaterThan(0);
    }
    expect(feet).toBeGreaterThan(0);
    console.log(`MEASURED the boxes over the plate before, by the view: ${said.join('; ')}`);
  });

  it('no marker at any place of the border lies over a part that is pinned neither to the top nor to the foot (the ride\'s lesson in the middle), in any moment of the live screens', () => {
    for (const window of WINDOWS) {
      const { state, lay, forms, safe } = ride(window);
      const pins = border(state.view, lay, safe);
      const raw = Object.values(kinds(forms, state, lay, safe)).flatMap((make) => pins.map(make)).map((marker) => rectOf(marker, lay));
      const said: string[] = [];
      for (const at of layoutMoments(lay.family)) {
        const [id, moment] = at.split('/') as [string, string];
        if (!LIVE_SCREENS.includes(id)) continue;
        const file = layoutFile(id, moment, lay.family);
        // The composed samples of the markers themselves are no parts: the app lays its own in their place.
        const samples = [bossMarkerForm(file), chestMarkerForm(file)];
        for (const el of file.elements) {
          if (el.hidden === true || el.box === undefined || el.pin === undefined || TOP_PINS.includes(el.pin as Pin) || FOOT.includes(el.pin) || samples.includes(el)) continue;
          const part = rectOf(el, lay);
          const over = raw.filter((r) => meet(r, part)).length;
          said.push(`${id}/${moment} "${el.name}" pinned ${el.pin}: ${over}`);
          expect(over, `${window}: ${id}/${moment} "${el.name}" pinned ${el.pin}`).toBe(0);
        }
      }
      console.log(`MEASURED ${window}: the parts pinned neither to the top nor to the foot, and the markers of ${raw.length} over each: ${said.length === 0 ? 'none' : said.join('; ')}`);
    }
  });

  it('the lesson\'s plate is pinned to the foot on the three wide shapes and to the top on the upright phone, as its files compose it', () => {
    const feet = WINDOWS.filter((window) => { const { lay } = ride(window); return FOOT.includes(layoutFile(LESSONS, FIRST_BOSS[0]!, lay.family).elements.find((el) => el.part === PLATE)?.pin ?? ''); });
    expect(feet.length).toBeGreaterThan(0);
    expect(feet.length).toBeLessThan(WINDOWS.length);
  });
});
