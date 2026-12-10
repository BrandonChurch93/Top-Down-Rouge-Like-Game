import './fit/limit-loop';
// THE SMALL BAR AS A PART OF THE WINDOW'S FOOT (src/ui/small-bar-part.ts; the keeper's row O1829, the lead's
// order: "the edge marker gives way to its own body"). The cure's reader, held against the real painter and the
// real page's lines, on floor reader 2's bed (tests/app/marker-off-small-bar.test.ts, his 7ada0189: the elites'
// own bed, the Ironclad Captain's real body, the scene's real model, the game's packs and the registered
// painters, the four windows of config/showcase.json at the window itself and at the data's start).
//
// THE BED, wider than his: the Captain is stood off EACH SIDE of the view (the foot, the top, the left, the
// right), at the side's start, its middle and its end, a pixel of the window farther at each place, while his
// bar is listed. At each place the marker is laid as the page lays it (guideMarkers, then clearOfHud over the
// HUD's elements as their binder leaves them: the BARE marker), then with the parts of smallBarParts handed to
// clearOfHud beside the HUD's elements (the CLEARED marker), and his bar's box is read from what the registered
// painter lays for the scene's item of the kind `health`.
//  1. THE BED BITES: in every window at both views the bare marker lies over his bar at places off the foot.
//  2. THE PART IS THE PAINTED BAR: wherever the painted bar shows in the window his part is one, and its
//     rectangle is the painted bar's; where it does not show there is none. markerBodies names him at every place
//     the page lays his arrow and at no other (one rule, the arrow's own), and his bar is a part there alone.
//  3. THE CLEARED MARKER meets his bar at no place, stays in the window, goes up over a bar of the lower half
//     or down under one of the upper half and no way else, and is as the bare marker wherever the bare one did
//     not meet the bar.
//  4. THE PICK: a bar of a body that carries no marker is no part; markerBodies names the Captain out of sight
//     and not while he stands in sight or the scene cues his coming; with every listed id handed (the undo)
//     every painted bar that shows is a part.
//  5. NOTHING WHERE NOTHING IS PAINTED: no frame, a radius or a unit of 0, a view of no size, a bar off the window.
// THE PAGE IS HELD TO THIS BY READING ALONE until its line stands (src/app/game.ts is the screens app builder's;
// the scene's door to what it lists is the scene builder's): this file calls smallBarParts as the page will.
// No number of the game is typed: every length is the window's, the view's, the composed files', the pack's or a
// painter's.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { cuedOf } from '../../src/app/world';
import { settingNumber } from '../../src/data/index';
import { ZOOM_NONE, buildData, fieldZoomStart, firstRideStart, viewAtStart } from '../../src/sim/contract/index';
import { SceneModel, STANDS_AT, shareOf } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { bound } from '../../src/ui/bound';
import { CHEST_SOURCE, CHEVRON_SOURCE, ELITE_MARKER, FOOT_PINS, bossMarkerForm, chestMarkerForm, clearOfHud, guideMarkers, inDrawOrder, markerSource } from '../../src/ui/edge-marker';
import { freshRunUi, runScreen } from '../../src/ui/flow';
import { TOP_PINS, hudRowShare, windowView } from '../../src/ui/hud-top';
import { REGISTER_FILE, readRegister } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { SMALL_BAR_PIN, SMALL_BAR_TOP_PIN, markerBodies, smallBarBoxL, smallBarName, smallBarParts, smallBarPin } from '../../src/ui/small-bar-part';
import type { ListedBar } from '../../src/ui/small-bar-part';
import { layoutWindow, pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, Rect, WindowLayout } from '../../src/ui/window-rule';
import { ANY, frameInfo, register, unregister } from '../../src/world/index';
import { bodyLines } from '../../src/world/bodies/index';
import { FIELD_UNIT_SETTING, HEALTH_FRAMES } from '../../src/world/marks/field';
import { MARK_ROWS, installField, installMarks } from '../../src/world/marks/index';
import { drop, hold } from '../../src/world/sheets/pack';
import type { PackJson } from '../../src/world/sheets/pack';
import { layoutFile, windowOf } from '../app/helpers';
import { recorder } from '../scenes/level/run';
import type { Pic } from '../scenes/level/run';
import { makeEliteBed } from '../sim/enemies/elites/bed';
import { RIDES_LOOP_MS } from './fit/patience';

/** The limit of each test and hook of this file, in milliseconds: it reads the packs and the carried files and lays a bed a place (a named number of its own). */
const BED_MS = RIDES_LOOP_MS;
const ELITE = 'Ironclad Captain';
const HALF = 2; // the middle of a box: half its side
const PER_CENT = 100;
/** How near two lengths of the window are the same, in px: the sums' own rounding, far under a pixel. */
const SAME_PX = 1e-6;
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
/** The sides he is stood off, and the stations along a side: its start, its middle, its end (shares of the side). */
const SIDES = ['bottom', 'top', 'left', 'right'] as const;
type Side = (typeof SIDES)[number];
const STATIONS: readonly number[] = [0, 1 / HALF, 1];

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
const shows = (r: Rect, lay: WindowLayout): boolean => r.x < lay.widthPx && r.y < lay.heightPx && r.x + r.width > 0 && r.y + r.height > 0;
/** The box of laid pictures, each frame turned about its anchor (floor reader 2's, of his file). */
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

/** One place of the Captain off a side where his bar is listed: every box in the window's px. */
interface Place {
  /** How far his centre stands off the side, in px of the window. */
  off: number;
  /** His small bar as its painter lays it. */
  bar: Rect;
  /** The parts as the page is to hand them: the bars of the bodies markerBodies names (his, where his arrow is laid and the bar shows). */
  parts: LayoutElement[];
  /** markerBodies names him here. */
  carries: boolean;
  /** The parts with every listed id handed: the PICK undone. */
  all: LayoutElement[];
  /** His marker as the page lays it today (the HUD's elements alone), and null where he has none. */
  bare: LayoutElement | null;
  /** His marker with the parts handed to clearOfHud beside the HUD's elements. */
  cleared: LayoutElement | null;
}
interface Bed { where: string; side: Side; lay: WindowLayout; places: Place[]; id: number }

/** The Captain stood off a side at a station of it, a pixel of the window farther at each place, while his bar is listed. */
function sweep(window: string, zoom: number, side: Side, station: number): Bed {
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
  const track = frameInfo(HEALTH_FRAMES.track);
  const unitL = settingNumber(FIELD_UNIT_SETTING);
  const out: Bed = { where: `${window}, view ${zoom}, off the ${side} at ${station} of it`, side, lay, places: [], id: bed.e.id };
  const upright = side === 'bottom' || side === 'top';
  const far = side === 'bottom' || side === 'right' ? 1 : -1;
  let listed = false;
  // Bound: the window's own side in px.
  const most = upright ? lay.heightPx : lay.widthPx;
  for (let off = 1; off <= most; off++) {
    const at = upright
      ? { x: view.x + (station - 1 / HALF) * view.w, y: view.y + far * (view.h / HALF + (off * view.h) / lay.heightPx) }
      : { x: view.x + far * (view.w / HALF + (off * view.w) / lay.widthPx), y: view.y + (station - 1 / HALF) * view.h };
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
    // What the scene lists of small bars, as the page is handed it.
    const bars: ListedBar[] = list.filter((o) => o.kind === 'health').map((o) => ({ id: o.id, x: o.x, y: o.y, size: o.size }));
    // The scene's cued bodies, as the page reads them before it lays the arrows.
    const cued = cuedOf(model);
    const carry = markerBodies(state, row, cued);
    const parts = smallBarParts(bars, carry, track, unitL, cam, lay);
    const all = smallBarParts(bars, bars.map((b) => b.id), track, unitL, cam, lay);
    // The page's own lines (src/app/game.ts): the gold markers, then clear of the HUD's parts as their binder leaves them.
    const hud = bound(screen.id, own, state, ui, true, sibling).elements;
    const gold = guideMarkers(forms, state, lay, row, cued, cut).filter((el) => el.name.startsWith(ELITE_MARKER));
    const [bare] = clearOfHud(inDrawOrder([], gold), hud, lay, state.view);
    const [cleared] = clearOfHud(inDrawOrder([], gold), [...hud, ...parts], lay, state.view);
    const mark = recorder();
    layItem({ ...item }, Object.assign(mark.sink, { now: state.clock.tick + shareOf(state, STANDS_AT), pixelL: 1 / Math.max(win.width / cam.w, win.height / cam.h) }));
    const inL = boxOf(mark.pictures);
    const kx = lay.widthPx / cam.w, ky = lay.heightPx / cam.h;
    const bar: Rect = { x: (inL.x - (cam.x - cam.w / HALF)) * kx, y: (inL.y - (cam.y - cam.h / HALF)) * ky, width: inL.width * kx, height: inL.height * ky };
    out.places.push({ off, bar, parts, carries: carry.includes(bed.e.id), all, bare: bare ?? null, cleared: cleared ?? null });
  }
  return out;
}

const px = (n: number): string => n.toFixed(1);

describe('the small bar of a body that carries a marker, as a part of the window\'s foot for clearOfHud', () => {
  let beds: Bed[] = [];
  beforeAll(() => {
    for (const p of PACKS) hold(p);
    for (const l of bodyLines()) register('enemy', l.look, l.form, l.painter(frameInfo));
    expect(installMarks()).toBe(MARK_ROWS.length);
    expect(installField()).toBe(true);
    beds = WINDOWS.flatMap((window) => VIEWS.flatMap((zoom) => SIDES.flatMap((side) => STATIONS.map((station) => sweep(window, zoom, side, station)))));
  }, BED_MS);
  afterAll(() => {
    for (const l of bodyLines()) unregister('enemy', l.look, l.form);
    for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
    unregister('number', ANY, ANY);
    unregister('health', ANY, ANY);
    for (const p of PACKS) drop(p);
  });

  it('the bed bites: four windows, two views, four sides, three stations; off the foot the bare marker lies over his bar in every window at both views', () => {
    expect(WINDOWS.length).toBeGreaterThan(VIEWS.length);
    expect(VIEWS).toContain(ZOOM_NONE);
    expect(beds.length).toBe(WINDOWS.length * VIEWS.length * SIDES.length * STATIONS.length);
    for (const window of WINDOWS) for (const zoom of VIEWS) {
      const foot = beds.filter((b) => b.side === 'bottom' && b.where.startsWith(`${window}, view ${zoom},`));
      expect(foot.length, `${window}, view ${zoom}`).toBe(STATIONS.length);
      const met = foot.flatMap((b) => b.places.filter((p) => p.bare !== null && meets(rectOf(p.bare, b.lay), p.bar)));
      expect(met.length, `${window}, view ${zoom}: the places off the foot the bare marker lies over his bar at`).toBeGreaterThan(1);
    }
    // The count of what the bed holds, said for the hand-in.
    const say = SIDES.map((side) => {
      const of = beds.filter((b) => b.side === side);
      const places = of.flatMap((b) => b.places.map((p) => ({ p, b })));
      const marked = places.filter(({ p }) => p.bare !== null);
      const met = marked.filter(({ p, b }) => meets(rectOf(p.bare!, b.lay), p.bar));
      return `${side}: ${places.length} places his bar is listed at, ${marked.length} with a marker, ${met.length} where the bare marker lies over his bar`;
    });
    console.info(`small-bar-part, the bed: ${say.join('; ')}`);
  }, BED_MS);

  it('the part is the painted bar: one part of his wherever the painted bar shows in the window, its rectangle the painter\'s, pinned to the foot or the top by the half of the window it stands in; none where the bar does not show; handed where his arrow is laid and nowhere else', () => {
    expect(FOOT_PINS).toContain(SMALL_BAR_PIN);
    expect(TOP_PINS).toContain(SMALL_BAR_TOP_PIN);
    const pinned: Record<string, number> = {};
    let held = 0;
    let handed = 0;
    let unhanded = 0;
    for (const b of beds) {
      for (const p of b.places) {
        const where = `${b.where}, ${p.off} px off`;
        // One rule: the body is named where the page lays his arrow, and at no other place.
        expect(p.carries, `${where}: markerBodies names the Captain where his arrow is laid and nowhere else`).toBe(p.bare !== null);
        expect(p.bar.width, `${where}: his bar is painted`).toBeGreaterThan(0);
        expect(p.bar.height, `${where}: his bar is painted`).toBeGreaterThan(0);
        const his = p.all.filter((el) => el.name === smallBarName(b.id));
        if (!shows(p.bar, b.lay)) { expect(his, `${where}: a bar off the window is no part`).toEqual([]); expect(p.parts, where).toEqual([]); continue; }
        expect(his.length, `${where}: one part`).toBe(1);
        expect(p.parts, `${where}: his part is handed where his arrow is laid, and no part where it is not`).toEqual(p.carries ? his : []);
        if (p.carries) handed++; else unhanded++;
        const part = his[0]!;
        // By the painter's own box: a bar whose middle stands in the window's upper half is a part of the top.
        expect(part.pin, `${where}: the pin of the half the painted bar's middle stands in`).toBe(p.bar.y + p.bar.height / HALF < b.lay.heightPx / HALF ? SMALL_BAR_TOP_PIN : SMALL_BAR_PIN);
        pinned[part.pin as string] = (pinned[part.pin as string] ?? 0) + 1;
        expect(part.name.startsWith(smallBarName(0).slice(0, -1)), where).toBe(true);
        // Nothing of it is drawn: a name, a box and a pin, and no more.
        expect(Object.keys(part).sort(), where).toEqual(['box', 'name', 'pin']);
        const r = rectOf(part, b.lay);
        expect(Math.abs(r.x - p.bar.x), `${where}: left, the part ${r.x} and the painter ${p.bar.x}`).toBeLessThan(SAME_PX);
        expect(Math.abs(r.y - p.bar.y), `${where}: top, the part ${r.y} and the painter ${p.bar.y}`).toBeLessThan(SAME_PX);
        expect(Math.abs(r.width - p.bar.width), `${where}: wide`).toBeLessThan(SAME_PX);
        expect(Math.abs(r.height - p.bar.height), `${where}: tall`).toBeLessThan(SAME_PX);
        held++;
      }
    }
    expect(held).toBeGreaterThan(beds.length);
    expect(handed).toBeGreaterThan(beds.length);
    expect(pinned[SMALL_BAR_PIN] ?? 0, 'the bed holds bars in the lower half').toBeGreaterThan(0);
    expect(pinned[SMALL_BAR_TOP_PIN] ?? 0, 'the bed holds bars in the upper half').toBeGreaterThan(0);
    console.info(`small-bar-part, the pins: ${JSON.stringify(pinned)}`);
    console.info(`small-bar-part, the parts: ${held} places his painted bar shows at; handed at ${handed} (his arrow is laid), not handed at ${unhanded} (no arrow of his)`);
  }, BED_MS);

  it('the cleared marker meets his bar at no place and stays in the window; where the bare marker did not meet his bar it is as the bare marker', () => {
    const lies: string[] = [];
    let moved = 0;
    for (const b of beds) {
      for (const p of b.places) {
        const where = `${b.where}, ${p.off} px off`;
        expect(p.cleared === null, where).toBe(p.bare === null);
        if (p.bare === null || p.cleared === null) continue;
        const bare = rectOf(p.bare, b.lay);
        const cleared = rectOf(p.cleared, b.lay);
        if (!meets(bare, p.bar)) { expect(p.cleared, `${where}: not moved where the two did not meet`).toEqual(p.bare); continue; }
        moved++;
        if (meets(cleared, p.bar)) lies.push(`${where}: the cleared marker lies over his bar by ${px(meet(cleared, p.bar).w)} by ${px(meet(cleared, p.bar).h)} px`);
        if (!inWindow(cleared, b.lay)) lies.push(`${where}: the cleared marker leaves the window (${px(cleared.x)}, ${px(cleared.y)}, ${px(cleared.width)} by ${px(cleared.height)} px of ${b.lay.widthPx} by ${b.lay.heightPx})`);
        // It goes over the bar, to the field's side, and no way else.
        expect(cleared.x, `${where}: moved up or down alone`).toBe(bare.x);
        if (p.parts[0]!.pin === SMALL_BAR_PIN) expect(cleared.y, `${where}: over a bar of the lower half`).toBeLessThan(bare.y);
        else expect(cleared.y, `${where}: under a bar of the upper half`).toBeGreaterThan(bare.y);
      }
    }
    expect(lies).toEqual([]);
    expect(moved).toBeGreaterThan(WINDOWS.length * VIEWS.length);
  }, BED_MS);

  it('the pick: a bar of a body that carries no marker is no part; with every listed id handed, every painted bar that shows is a part', () => {
    const track = frameInfo(HEALTH_FRAMES.track)!;
    const unitL = settingNumber(FIELD_UNIT_SETTING);
    let seen = 0;
    let others = 0;
    for (const b of beds) for (const p of b.places) {
      // The undone pick gives his part as it was, and a part for each other bar the scene lists (on this bed
      // the mount's own bar, which the scene lists as an item of the kind `health` too): the pick gives none of those.
      const his = smallBarName(b.id);
      expect(p.parts.every((el) => el.name === his), `${b.where}, ${p.off} px off: the pick names him alone`).toBe(true);
      if (p.carries) expect(p.all.filter((el) => el.name === his), `${b.where}, ${p.off} px off`).toEqual(p.parts);
      else expect(p.parts, `${b.where}, ${p.off} px off: no arrow of his, no part`).toEqual([]);
      seen += p.parts.length;
      others += p.all.length - p.parts.length;
    }
    expect(seen).toBeGreaterThan(0);
    expect(others, 'the bed lists a bar of a body that carries no marker, which the pick leaves out').toBeGreaterThan(0);
    // markerBodies, by the arrow's own rule: the Captain in sight is not named; out of sight he is; out of sight
    // while the scene cues his coming he is not.
    {
      const win = windowOf(WINDOWS[0]!);
      const lay = layoutWindow(win);
      const bed = makeEliteBed(ELITE);
      const state = bed.state;
      const view = viewAtStart(windowView(win, lay, DATA, TEXT_PCT), VIEWS[0]!);
      view.x = state.rider.pos.x; view.y = state.rider.pos.y;
      state.view = view;
      const row = hudRowShare(lay, TEXT_PCT);
      bed.e.pos = { x: view.x, y: view.y };
      expect(markerBodies(state, row, []), 'in sight: not named').toEqual([]);
      bed.e.pos = { x: view.x, y: view.y + view.h };
      expect(markerBodies(state, row, []), 'out of sight: named').toEqual([bed.e.id]);
      expect(markerBodies(state, row, [bed.e.id]), 'out of sight and cued by the scene: not named').toEqual([]);
      expect(markerBodies(state), 'out of sight, by the view\'s own strip: named').toEqual([bed.e.id]);
    }
    // The pin, by the half: the window's middle height and under it is the foot's, over it the top's.
    {
      const lay = layoutWindow(windowOf(WINDOWS[0]!));
      expect(smallBarPin(0, lay)).toBe(SMALL_BAR_TOP_PIN);
      expect(smallBarPin(lay.heightPx / HALF, lay)).toBe(SMALL_BAR_PIN);
      expect(smallBarPin(lay.heightPx, lay)).toBe(SMALL_BAR_PIN);
    }
    // A bar in the middle of the window, of a body nobody names and of a body somebody names.
    const lay = layoutWindow(windowOf(WINDOWS[0]!));
    const view = { x: 0, y: 0, w: lay.widthPx / lay.pxPerUnit, h: lay.heightPx / lay.pxPerUnit };
    const bars: ListedBar[] = [{ id: 1, x: 0, y: 0, size: unitL }, { id: HALF, x: 0, y: 0, size: unitL }];
    expect(smallBarParts(bars, [], track, unitL, view, lay)).toEqual([]);
    expect(smallBarParts(bars, [HALF], track, unitL, view, lay).map((el) => el.name)).toEqual([smallBarName(HALF)]);
    expect(smallBarParts(bars, bars.map((bar) => bar.id), track, unitL, view, lay).map((el) => el.name)).toEqual(bars.map((bar) => smallBarName(bar.id)));
  }, BED_MS);

  it('nothing where nothing is painted: no frame, a radius or a unit of 0, a view of no size, a bar wholly off the window', () => {
    const track = frameInfo(HEALTH_FRAMES.track)!;
    const unitL = settingNumber(FIELD_UNIT_SETTING);
    const lay = layoutWindow(windowOf(WINDOWS[0]!));
    const view = { x: 0, y: 0, w: lay.widthPx / lay.pxPerUnit, h: lay.heightPx / lay.pxPerUnit };
    const bar: ListedBar = { id: 1, x: 0, y: 0, size: unitL };
    expect(smallBarParts([bar], [bar.id], track, unitL, view, lay).length).toBe(1);
    // At the part's unit the bar is the frame's own size about its anchor.
    expect(smallBarBoxL(bar, track, unitL)).toEqual({ x: -track.wL * track.ax, y: -track.hL * track.ay, w: track.wL, h: track.hL });
    expect(smallBarParts([bar], [bar.id], null, unitL, view, lay)).toEqual([]);
    expect(smallBarParts([bar], [bar.id], undefined, unitL, view, lay)).toEqual([]);
    expect(smallBarParts([{ ...bar, size: 0 }], [bar.id], track, unitL, view, lay)).toEqual([]);
    expect(smallBarParts([bar], [bar.id], track, 0, view, lay)).toEqual([]);
    expect(smallBarParts([bar], [bar.id], track, unitL, { ...view, w: 0 }, lay)).toEqual([]);
    expect(smallBarParts([bar], [bar.id], track, unitL, { ...view, h: 0 }, lay)).toEqual([]);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      expect(smallBarParts([{ ...bar, x: dx * view.w, y: dy * view.h }], [bar.id], track, unitL, view, lay), `a window's width or height off, ${dx}, ${dy}`).toEqual([]);
    }
  }, BED_MS);
});
