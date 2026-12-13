import '../ui/fit/limit-loop';
// THE ELITE'S EDGE MARKER LIES ON NO BODY'S SMALL BAR (the keeper's row O1829: on LA1.1 the interface's edge
// marker lies across the Ironclad Captain's small bar). A MEASURE AND NO CURE (the screens app builder's order
// of Dec 10, 2026, 3:04 AM MT: "the steps and the px of the overlap per window, where the bar's box comes from
// ..., and whether clearOfHud given that box as one more part would clear it ... the cure is mine"; the lead's
// yes fr2y of 3:06 AM MT: "it fails for the overlap alone and would pass with the plate clear of the bar").
//
// WHERE IT ARISES: an elite who has come on stands with his centre a little BELOW THE FOOT of the view. The
// app lays his gold arrow on the HUD-safe border's foot, centred on him (src/ui/edge-marker.ts, guideMarkers:
// "one for each whose centre is off the screen"; src/app/game.ts, where the page lays guideMarkers and then
// clearOfHud). The scene still lists his small bar, lifted over his head, so the bar stands inside the view
// (src/scenes/level/model.ts, list(): an item of the kind `health` at his place less his lift, for every body
// with health that is `seen`, which reaches his radius times the cull's ratio past the view). The two are laid
// by two hands that do not read each other: clearOfHud moves a marker off the parts of the HUD alone.
//
// THE BED: the elites' own (tests/sim/enemies/elites/bed.ts: the Captain's real body, one the rules have had on
// screen, so the scene cues no coming for him), the scene's real model, the game's packs and the registered
// painters, in the four windows of config/showcase.json, at the window itself by name and at the data's start.
// He is stood under the middle of the foot a pixel of the window farther at each place, from the first pixel
// to the last his bar is listed at. At each place the marker is laid as the page lays it (the forms from the
// carried files, the row's share, the scene's cued bodies, the kit's register, then clearOfHud over the HUD's
// own elements as their binder leaves them) and his bar's box is read from what its painter lays.
//  1. THE BED BITES: in every window at both views there are places where his marker and his bar both show.
//  2. RED UNTIL THE CURE: at no such place does the marker's box meet his bar's box.
//  3. THE MEASURE'S OWN CONTROL, no cure: the same marker with the bar handed to clearOfHud as one more part of
//     the foot is moved at the places the two met and at no other, meets the bar at none, and stays in the
//     window. So test 2 fails for the overlap alone. The cure is the app builder's: this control is his to
//     strike or to turn with it.
// No number of the game is typed: every length is the window's, the view's, the composed files' or a painter's.
//
// TURNED TO THE CURE by floor reader 6 on Dec 10, 2026, 3:49 AM MT (floor reader 2's yes of 3:40 AM MT; the
// screens app builder's order for O1829), in sweep(), in the fields it fills and in what test 3 compares with,
// and nowhere else:
//  - THE MARKER OF TEST 2 is laid with the HUD's elements AND the parts of smallBarParts (src/ui/small-bar-part.ts:
//    the bars the scene lists, of the bodies that carry a marker, as parts of the window's foot), the ONE
//    function the page is to call for them. So test 2 is green by that function and by nothing else.
//  - THE BARE MARKER (the HUD's elements alone, as the page laid it before the cure) is kept as a field of its
//    own, and test 3, the control, compares against IT: against the cured marker it would hold nothing (the
//    two never meet), and it holds besides that the bare marker does meet his bar at places in every window
//    at both views. The control's own part is still the box the painter lays, not the cure's.
// THE PAGE IS HELD TO THE CURE BY READING ALONE: sweep() copies the page's lines (src/app/game.ts, where
// guideMarkers and then clearOfHud are laid) and does not call them. Until the page's line hands clearOfHud the
// parts of smallBarParts (the screens app builder's line; the scene's door to what it lists is the scene
// builder's), this file is green and the page is not cured.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { cuedOf } from '../../src/app/world';
import { settingNumber } from '../../src/data/index';
import { ZOOM_NONE, buildData, fieldZoomStart, firstRideStart, viewAtStart } from '../../src/sim/contract/index';
import { SceneModel, STANDS_AT, shareOf } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { bound } from '../../src/ui/bound';
import { CHEST_SOURCE, CHEVRON_SOURCE, ELITE_MARKER, bossMarkerForm, chestMarkerForm, clearOfHud, guideMarkers, inDrawOrder, markerSource } from '../../src/ui/edge-marker';
import { LIVE_SCREENS, freshRunUi, runScreen } from '../../src/ui/flow';
import { hudRowShare, windowView } from '../../src/ui/hud-top';
import { REGISTER_FILE, readRegister } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { markerBodies, smallBarParts } from '../../src/ui/small-bar-part';
import { boxAt } from '../../src/ui/status-row';
import { layoutWindow, pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, Rect, WindowLayout } from '../../src/ui/window-rule';
import { ANY, frameInfo, register, unregister } from '../../src/world/index';
import { bodyLines } from '../../src/world/bodies/index';
import { FIELD_UNIT_SETTING, HEALTH_FRAMES } from '../../src/world/marks/field';
import { MARK_ROWS, installField, installMarks } from '../../src/world/marks/index';
import { drop, hold } from '../../src/world/sheets/pack';
import type { PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import type { Pic } from '../scenes/level/run';
import { makeEliteBed } from '../sim/enemies/elites/bed';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { layoutFile, windowOf } from './helpers';

/** The limit of each test and hook of this file, in milliseconds: it reads the packs and the carried files and lays a bed a place (a named number of its own). */
const BED_MS = RIDES_LOOP_MS;
const ELITE = 'Ironclad Captain';
/** The pin of a part of the window's foot: what the control hands the bar to clearOfHud as. */
const FOOT_PIN: Pin = 'bottom_left';
const HALF = 2; // the middle of a box: half its side
const PER_CENT = 100;
const DATA = buildData();
const TEXT_PCT = textScales()[0]! * PER_CENT;
/** The window itself, by name, and the view the data starts a ride at. */
const VIEWS: readonly number[] = [...new Set([ZOOM_NONE, fieldZoomStart(firstRideStart(DATA), DATA)])];
/** The windows of config/showcase.json, by name. */
const WINDOWS: string[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => (typeof entry === 'object' && entry !== null ? [name] : []));
const PACKS = ['la1', 'common'].map((name) => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);
const { register: kit } = readRegister(JSON.parse(readFileSync(REGISTER_FILE, 'utf8')));
/** The page's own question of the kit: is this piece cut. */
const cut = (part: string): boolean => kit.parts[part] !== undefined;

const rectOf = (el: LayoutElement, lay: WindowLayout): Rect => {
  const [x, y, width, height] = el.box as [number, number, number, number];
  return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
};
/** How far two boxes lie over each other each way, in the window's px: both over 0 where they meet. */
const meet = (a: Rect, b: Rect): { w: number; h: number } => ({
  w: Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x),
  h: Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y),
});
const meets = (a: Rect, b: Rect): boolean => meet(a, b).w > 0 && meet(a, b).h > 0;
const inWindow = (r: Rect, lay: WindowLayout): boolean => r.x >= 0 && r.y >= 0 && r.x + r.width <= lay.widthPx && r.y + r.height <= lay.heightPx;
/** The box of laid pictures, each frame turned about its anchor. */
function boxOf(pictures: readonly Pic[]): Rect {
  let left = Infinity, top = Infinity, right = -Infinity, foot = -Infinity;
  for (const p of pictures) {
    const ax = p.ax ?? 1 / HALF, ay = p.ay ?? 1 / HALF, sx = Math.abs(p.sx), sy = Math.abs(p.sy);
    const l = -sx * (p.sx < 0 ? 1 - ax : ax), u = -sy * (p.sy < 0 ? 1 - ay : ay);
    for (const lx of [l, l + sx]) for (const ly of [u, u + sy]) {
      const x = p.x + lx * Math.cos(p.rot) - ly * Math.sin(p.rot);
      const y = p.y + lx * Math.sin(p.rot) + ly * Math.cos(p.rot);
      left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); foot = Math.max(foot, y);
    }
  }
  return { x: left, y: top, width: right - left, height: foot - top };
}

/** One place of the Captain under the foot where his marker and his bar both show: every box in the window's px. */
interface Place {
  /** How far his centre stands under the view's foot, in px of the window. */
  under: number;
  /** His marker as the page is to lay it: clear of the HUD's elements and of the parts of smallBarParts. And the side it names. */
  marker: Rect;
  side: string;
  /** His marker clear of the HUD's elements alone: the page before the cure. */
  bare: Rect;
  /** His small bar as its painter lays it. */
  bar: Rect;
  /** His marker with the bar handed to clearOfHud as one more part of the foot. */
  control: Rect;
}
interface Bed { where: string; lay: WindowLayout; places: Place[]; screen: string; cued: number }

/** The Captain stood under the middle of the foot, a pixel of the window farther at each place, while his bar is listed. */
function sweep(window: string, zoom: number): Bed {
  const win = windowOf(window);
  const lay = layoutWindow(win);
  const bed = makeEliteBed(ELITE);
  const state = bed.state;
  const view = viewAtStart(windowView(win, lay, DATA, TEXT_PCT), zoom);
  view.x = state.rider.pos.x; view.y = state.rider.pos.y;
  state.view = view;
  const model = new SceneModel();
  model.setScreen(win.width, win.height);
  const ui = freshRunUi();
  const screen = runScreen(state, ui);
  const own = layoutFile(screen.id, screen.moment ?? screen.id, lay.family);
  const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, lay.family); } catch { return null; } };
  const source = markerSource(state) ?? CHEVRON_SOURCE;
  const forms = { chest: chestMarkerForm(layoutFile(CHEST_SOURCE.id, CHEST_SOURCE.moment, lay.family)), elite: bossMarkerForm(layoutFile(source.id, source.moment, lay.family)) };
  const row = hudRowShare(lay, TEXT_PCT);
  const out: Bed = { where: `${window}, view ${zoom}`, lay, places: [], screen: screen.id, cued: 0 };
  let listed = false;
  // Bound: the window's own height in px.
  for (let under = 1; under <= lay.heightPx; under++) {
    const at = { x: view.x, y: view.y + view.h / HALF + (under * view.h) / lay.heightPx };
    bed.e.pos = { ...at };
    bed.e.prev = { ...at };
    state.clock.tick++;
    state.run.gateTick++;
    model.tick(state, []);
    const list = model.list(state, STANDS_AT);
    const cam = model.camera;
    const item = list.find((o) => o.kind === 'health' && o.id === bed.e.id);
    if (!item) { if (listed) break; continue; }
    listed = true;
    const cued = cuedOf(model);
    out.cued += cued.length;
    // The page's own lines (src/app/game.ts): the gold markers, then clear of the HUD's parts as their binder leaves them.
    const hud = bound(screen.id, own, state, ui, true, sibling).elements;
    const gold = guideMarkers(forms, state, lay, row, cued, cut).filter((el) => el.name.startsWith(ELITE_MARKER));
    if (gold.length === 0) continue;
    const [bare] = clearOfHud(inDrawOrder([], gold), hud, lay, state.view);
    // The cure: the bars the scene lists, of the bodies that carry a marker, as parts of the foot beside the HUD's elements.
    const bars = list.filter((o) => o.kind === 'health').map((o) => ({ id: o.id, x: o.x, y: o.y, size: o.size }));
    const parts = smallBarParts(bars, markerBodies(state, row, cued), frameInfo(HEALTH_FRAMES.track), settingNumber(FIELD_UNIT_SETTING), cam, lay);
    const [marker] = clearOfHud(inDrawOrder([], gold), [...hud, ...parts], lay, state.view);
    const mark = recorder();
    layItem({ ...item }, Object.assign(mark.sink, { now: state.clock.tick + shareOf(state, STANDS_AT), pixelL: 1 / Math.max(win.width / cam.w, win.height / cam.h) }));
    const inL = boxOf(mark.pictures);
    const kx = lay.widthPx / cam.w, ky = lay.heightPx / cam.h;
    const bar: Rect = { x: (inL.x - (cam.x - cam.w / HALF)) * kx, y: (inL.y - (cam.y - cam.h / HALF)) * ky, width: inL.width * kx, height: inL.height * ky };
    const part: LayoutElement = { ...bare!, name: 'the small bar', box: boxAt(lay, { x: bar.x, y: bar.y, w: bar.width, h: bar.height }, FOOT_PIN), pin: FOOT_PIN };
    delete part.children;
    const [control] = clearOfHud(inDrawOrder([], gold), [...hud, part], lay, state.view);
    out.places.push({ under, marker: rectOf(marker!, lay), side: marker!.name, bare: rectOf(bare!, lay), bar, control: rectOf(control!, lay) });
  }
  return out;
}

const px = (n: number): string => n.toFixed(1);

describe('the elite\'s edge marker and his small bar, where he stands a little under the foot of the view', () => {
  let beds: Bed[] = [];
  beforeAll(() => {
    for (const p of PACKS) hold(p);
    for (const l of bodyLines()) register('enemy', l.look, l.form, l.painter(frameInfo));
    expect(installMarks()).toBe(MARK_ROWS.length);
    expect(installField()).toBe(true);
    beds = WINDOWS.flatMap((window) => VIEWS.map((zoom) => sweep(window, zoom)));
  }, BED_MS);
  afterAll(() => {
    for (const l of bodyLines()) unregister('enemy', l.look, l.form);
    for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
    unregister('number', ANY, ANY);
    unregister('health', ANY, ANY);
    for (const p of PACKS) drop(p);
  });

  it('the bed bites: four windows, the window itself and the data\'s start; in each his marker stands on the foot and his bar is painted in the window, at more places than one', () => {
    expect(WINDOWS.length).toBeGreaterThan(VIEWS.length);
    expect(VIEWS).toContain(ZOOM_NONE);
    expect(VIEWS).toContain(fieldZoomStart(firstRideStart(DATA), DATA));
    expect(beds.length).toBe(WINDOWS.length * VIEWS.length);
    for (const b of beds) {
      // The screen of the field, and no cue of the scene's on him: the arrow is the app's.
      expect(LIVE_SCREENS, b.where).toContain(b.screen);
      expect(b.cued, b.where).toBe(0);
      expect(b.places.length, `${b.where}: the places his marker and his bar both show at`).toBeGreaterThan(1);
      for (const p of b.places) {
        expect(p.side, `${b.where}, ${p.under} px under the foot`).toBe(`${ELITE_MARKER}, bottom`);
        expect(inWindow(p.marker, b.lay), `${b.where}, ${p.under} px under the foot: the marker stands in the window`).toBe(true);
        expect(p.bar.width, `${b.where}, ${p.under} px under the foot: his bar is painted`).toBeGreaterThan(0);
        expect(p.bar.height, `${b.where}, ${p.under} px under the foot: his bar is painted`).toBeGreaterThan(0);
      }
    }
  }, BED_MS);

  it('at no place does the marker\'s box meet his small bar\'s box', () => {
    expect(beds.length).toBeGreaterThan(0);
    const lies = beds.flatMap((b) => {
      const over = b.places.filter((p) => meets(p.marker, p.bar));
      if (over.length === 0) return [];
      const most = over.reduce((a, p) => (meet(p.marker, p.bar).w * meet(p.marker, p.bar).h > meet(a.marker, a.bar).w * meet(a.marker, a.bar).h ? p : a));
      const m = meet(most.marker, most.bar);
      return [
        `${b.where}: the marker lies over his bar at ${over.length} of ${b.places.length} places, his centre ${over[0]!.under} to ${over[over.length - 1]!.under} px under the foot; ` +
          `the most ${px(m.w)} by ${px(m.h)} px at ${most.under} px (the bar ${px(most.bar.width)} by ${px(most.bar.height)} px, the marker ${px(most.marker.width)} by ${px(most.marker.height)} px, ` +
          `the window ${b.lay.widthPx} by ${b.lay.heightPx} px)`,
      ];
    });
    expect(lies).toEqual([]);
  }, BED_MS);

  it('the measure\'s own control, no cure: with the bar handed to clearOfHud as one more part of the foot the marker is moved where the two met and nowhere else, meets the bar at no place and stays in the window', () => {
    expect(beds.length).toBeGreaterThan(0);
    for (const b of beds) {
      const met = b.places.filter((p) => meets(p.bare, p.bar)).map((p) => p.under);
      expect(met.length, `${b.where}: the bare marker meets his bar at places (the control bites)`).toBeGreaterThan(0);
      const moved = b.places.filter((p) => p.control.y !== p.bare.y || p.control.x !== p.bare.x).map((p) => p.under);
      expect(moved, `${b.where}: moved where the two met, and nowhere else`).toEqual(met);
      expect(b.places.filter((p) => meets(p.control, p.bar)).map((p) => p.under), `${b.where}: the places the moved marker meets the bar at`).toEqual([]);
      expect(b.places.filter((p) => !inWindow(p.control, b.lay)).map((p) => p.under), `${b.where}: the places the moved marker leaves the window at`).toEqual([]);
    }
  }, BED_MS);
});
