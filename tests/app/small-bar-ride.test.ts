// AN ELITE'S ARROW AND THE SMALL BARS, IN STORED RIDES PLAYED BY THE REAL RULES (the keeper's row O1829; the lead's
// order: "the edge marker gives way to its own body"; the screens app builder's ask of Dec 10, 2026, 3:53 AM MT:
// "the ridden test on the real page (the Captain off the foot, and the boar raider), a red under tests/app in a
// new file").
//
// THE RIDES: for each window of config/showcase.json, the first view of the showcase that names that window and
// the data's first level, and the stored ride it names. Each is played whole through the app's core (createCore,
// startRun with the ride's own start, its inputs but the views, as tests/bots/bar-view.test.ts plays one), with
// the scene's real model told every step (the page's own `core.onStep`). On every step with an elite on a live
// screen the gold markers are laid by the page's lines (src/app/game.ts: guideMarkers with the row's share, the
// scene's cued bodies and the kit's register; then clearOfHud): the BARE marker over the HUD's elements alone,
// and the CLEARED marker with the parts of smallBarParts beside them (src/ui/small-bar-part.ts: the bars the
// scene lists, of the bodies whose arrow the page lays, as parts of the window's foot).
// THE BARS AND THE CAMERA are read by the scene's doors where the model has them (`listedBars`, `pictureCamera`:
// the scene builder's head 99df4fe7, his mail of Dec 10, 2026, 4:03 AM MT) and else from the model's list and its
// camera, which are what the doors hand (the items of the kind `health` of the living bodies; the mount's own
// bar is in the list and not in the door, and carries no marker either way).
// HELD, a ride:
//  1. THE RIDE BITES: the bare marker lies over the bar of a body whose arrow is laid, on steps of the ride.
//  2. THE CLEARED MARKER meets the bar of no such body, stays in the window, goes up alone, lies over no part of
//     the HUD's top that the bare marker did not lie over, and is where the bare marker is wherever that met no
//     such bar.
// AND THE PAGE'S OWN SOURCE (as tests/app/stilled-view.test.ts reads it): src/app/game.ts hands clearOfHud the
// parts of smallBarParts. The page runs in a browser alone; what a test of Node holds of it is its lines, read.
// SAID AND NOT HELD (a measure for the hand-in): the steps on which an arrow lies over the bar of ANOTHER elite
// who stands in sight; that is not the arrow's own body, and no part is made of it.
// No number of the game is typed: every length is the window's, the view's, the composed files', the pack's or
// the ride's own.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import { cuedOf } from '../../src/app/world';
import { settingNumber } from '../../src/data/index';
import { firstRideStart } from '../../src/sim/contract/index';
import type { InputEvent, RunStart } from '../../src/sim/contract/index';
import { SceneModel, STANDS_AT } from '../../src/scenes/level/model';
import { bound } from '../../src/ui/bound';
import { CHEST_SOURCE, CHEVRON_SOURCE, ELITE_MARKER, bossMarkerForm, chestMarkerForm, clearOfHud, elitesToFind, guideMarkers, inDrawOrder, markerSource } from '../../src/ui/edge-marker';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { TOP_PINS, hudRowShare } from '../../src/ui/hud-top';
import { REGISTER_FILE, readRegister } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { markerBodies, smallBarParts } from '../../src/ui/small-bar-part';
import type { ListedBar, Shown } from '../../src/ui/small-bar-part';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, Rect, WindowLayout } from '../../src/ui/window-rule';
import { frameInfo } from '../../src/world/index';
import { FIELD_UNIT_SETTING, HEALTH_FRAMES } from '../../src/world/marks/field';
import { drop, hold } from '../../src/world/sheets/pack';
import type { PackJson } from '../../src/world/sheets/pack';
import { READS_FILES_MS, ridePatience } from '../ui/fit/patience';
import { layoutFile, windowOf } from './helpers';

const PER_CENT = 100;
const TEXT_PCT = textScales()[0]! * PER_CENT;
/** A stored ride, as its file holds it: what this test reads of it. */
interface Stored { seed: number; dataHash: string; start: RunStart; capRow: Parameters<ReturnType<typeof createCore>['startRun']>[2]; inputs: InputEvent[]; steps: number }
/** The windows of config/showcase.json, by name, and for each the stored ride of the first view that names it and the data's first level. */
const WINDOWS: string[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => (typeof entry === 'object' && entry !== null ? [name] : []));
const VIEWS = Object.values(showcase.units as unknown as Record<string, { views?: Record<string, { window?: string | null; level?: string | null; replay?: string | null }> }>).flatMap((unit) => Object.values(unit.views ?? {}));
const FIRST_LEVEL = firstRideStart().level;
const RIDES: { window: string; file: string; ride: Stored }[] = WINDOWS.flatMap((window) => {
  const view = VIEWS.find((v) => v.window === window && v.level === FIRST_LEVEL && typeof v.replay === 'string');
  if (view === undefined) return [];
  const file = view.replay as string;
  return [{ window, file, ride: JSON.parse(readFileSync(file, 'utf8')) as Stored }];
});
/** The packs a ride of the first land holds: the land's, by the level's own name, and the common one. */
const PACKS = [FIRST_LEVEL.slice(0, FIRST_LEVEL.indexOf('.')).toLowerCase(), 'common'].map((name) => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);
const { register: kit } = readRegister(JSON.parse(readFileSync(REGISTER_FILE, 'utf8')));
/** The page's own question of the kit: is this piece cut. */
const cut = (part: string): boolean => kit.parts[part] !== undefined;

const rectOf = (el: LayoutElement, lay: WindowLayout): Rect => {
  const [x, y, width, height] = el.box as [number, number, number, number];
  return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
};
const meets = (a: Rect, b: Rect): boolean => Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 0 && Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 0;
const inWindow = (r: Rect, lay: WindowLayout): boolean => r.x >= 0 && r.y >= 0 && r.x + r.width <= lay.widthPx && r.y + r.height <= lay.heightPx;
/** The scene's doors, where the model has them (read through a cast: this test stands on a head before the doors and on one after). */
type Doors = { listedBars?(): readonly ListedBar[]; pictureCamera?(): Shown | null };

/** What one ride was, in marker-steps (one for each marker of each step). */
interface Told {
  steps: number; withElite: number; withMarker: number;
  /** The bare marker over the bar of a body whose arrow is laid; by the side the marker stands on, and by the body. */
  met: number; metBySide: Record<string, number>; metByBody: Record<string, number>;
  /** The cleared marker: over such a bar, out of the window, over a part of the HUD's top the bare one was clear of, moved another way than up, moved where the bare one met no such bar. */
  stillMet: number; out: number; onTop: number; notUp: number; movedForNothing: number;
  mostUpPx: number;
  /** Said and not held: the bare marker over the bar of another elite who stands in sight, and the cleared marker over it. */
  overOther: number; overOtherCleared: number;
  doors: boolean; sameData: boolean; ended: string;
}

function played(window: string, ride: Stored): Told {
  const core = createCore({ window: windowOf(window), seed: ride.seed });
  core.startRun(structuredClone(ride.start), ride.seed, ride.capRow, '');
  core.queueInputs(ride.inputs.filter((i) => i.type !== 'view'));
  const lay = core.layout();
  const model = new SceneModel();
  model.setScreen(lay.widthPx, lay.heightPx);
  core.onStep = (state, events) => { model.tick(state, events); };
  const doors = model as unknown as Doors;
  const row = hudRowShare(lay, TEXT_PCT);
  const track = frameInfo(HEALTH_FRAMES.track);
  const unitL = settingNumber(FIELD_UNIT_SETTING);
  const chest = chestMarkerForm(layoutFile(CHEST_SOURCE.id, CHEST_SOURCE.moment, lay.family));
  const told: Told = { steps: 0, withElite: 0, withMarker: 0, met: 0, metBySide: {}, metByBody: {}, stillMet: 0, out: 0, onTop: 0, notUp: 0, movedForNothing: 0, mostUpPx: 0, overOther: 0, overOtherCleared: 0, doors: typeof doors.listedBars === 'function' && typeof doors.pictureCamera === 'function', sameData: core.replay()?.dataHash === ride.dataHash, ended: '' };
  for (let n = 0; n < ride.steps; n++) {
    if (!core.step()) break;
    told.steps++;
    const state = core.state();
    if (state === null) break;
    const elites = elitesToFind(state);
    if (elites.length === 0) continue;
    told.withElite++;
    const screen = core.screen();
    // The page lays the border's marks on a live screen alone (src/app/game.ts).
    if (!LIVE_SCREENS.includes(screen.id) || screen.moment === null) continue;
    const list = model.list(state, STANDS_AT);
    const bars: readonly ListedBar[] = doors.listedBars?.() ?? list.filter((o) => o.kind === 'health').map((o) => ({ id: o.id, x: o.x, y: o.y, size: o.size }));
    const cam: Shown = doors.pictureCamera?.() ?? model.camera;
    const source = markerSource(state) ?? CHEVRON_SOURCE;
    const forms = { chest, elite: bossMarkerForm(layoutFile(source.id, source.moment, lay.family)) };
    const cued = cuedOf(model);
    const gold = guideMarkers(forms, state, lay, row, cued, cut).filter((el) => el.name.startsWith(ELITE_MARKER));
    if (gold.length === 0) continue;
    told.withMarker++;
    const moment = screen.moment;
    const sibling = (other: string): LayoutFile | null => { try { return layoutFile(screen.id, other, lay.family); } catch { return null; } };
    const hud = bound(screen.id, layoutFile(screen.id, moment, lay.family), state, core.ui(), true, sibling).elements;
    // The cure, as the page is to call it: the bars of the bodies whose arrow the page lays, as parts of the foot.
    const carry = markerBodies(state, row, cued);
    const parts = smallBarParts(bars, carry, track, unitL, cam, lay);
    const bare = clearOfHud(inDrawOrder([], gold), hud, lay, state.view);
    const cleared = clearOfHud(inDrawOrder([], gold), [...hud, ...parts], lay, state.view);
    const own = parts.map((el) => ({ rect: rectOf(el, lay), id: Number(el.name.slice(el.name.lastIndexOf(' ') + 1)) }));
    const others = smallBarParts(bars, elites.map((e) => e.id).filter((id) => !carry.includes(id)), track, unitL, cam, lay).map((el) => rectOf(el, lay));
    const tops = hud.filter((el) => el.hidden !== true && el.box !== undefined && el.pin !== undefined && TOP_PINS.includes(el.pin as Pin)).map((el) => rectOf(el, lay));
    bare.forEach((marker, i) => {
      const was = rectOf(marker, lay);
      const now = rectOf(cleared[i]!, lay);
      const over = own.filter((b) => meets(was, b.rect));
      if (others.some((b) => meets(was, b))) told.overOther++;
      if (others.some((b) => meets(now, b))) told.overOtherCleared++;
      if (own.some((b) => meets(now, b.rect))) told.stillMet++;
      if (!inWindow(now, lay)) told.out++;
      if (tops.some((t) => meets(now, t)) && !tops.some((t) => meets(was, t))) told.onTop++;
      if (over.length === 0) { if (now.x !== was.x || now.y !== was.y) told.movedForNothing++; return; }
      told.met++;
      const side = marker.name.slice(marker.name.lastIndexOf(' ') + 1);
      told.metBySide[side] = (told.metBySide[side] ?? 0) + 1;
      for (const b of over) { const body = state.enemies.find((e) => e.id === b.id)?.body ?? 'no body'; told.metByBody[body] = (told.metByBody[body] ?? 0) + 1; }
      if (now.x !== was.x || !(now.y < was.y)) told.notUp++;
      told.mostUpPx = Math.max(told.mostUpPx, was.y - now.y);
    });
  }
  told.ended = core.screen().id;
  return told;
}

describe('an elite\'s arrow and the small bars of the bodies whose arrow is laid, in the showcase\'s stored rides of the first level', () => {
  beforeAll(() => { for (const p of PACKS) hold(p); }, READS_FILES_MS);
  afterAll(() => { for (const p of PACKS) drop(p); });

  it('a stored ride of the first level for each window of the showcase', () => {
    expect(RIDES.map((r) => r.window)).toEqual(WINDOWS);
    expect(new Set(RIDES.map((r) => r.file)).size).toBe(WINDOWS.length);
  }, READS_FILES_MS);

  for (const { window, file, ride } of RIDES) {
    it(`${window}, ${file} played whole: the bare arrow lies over the bar of a body whose arrow is laid; the cleared arrow over none, in the window, up alone, on no part of the HUD's top`, () => {
      const told = played(window, ride);
      console.info(`[small-bar ride] ${window} ${file}: ${JSON.stringify(told)}`);
      // The ride was played as it was stored: the same data, every step.
      expect(told.sameData, 'the data\'s hash is the file\'s').toBe(true);
      expect(told.steps).toBe(ride.steps);
      expect(told.withMarker).toBeGreaterThan(0);
      expect(told.met, 'marker-steps the bare arrow lies over the bar of a body whose arrow is laid (the ride bites)').toBeGreaterThan(0);
      expect(told.stillMet, 'marker-steps the cleared arrow lies over such a bar').toBe(0);
      expect(told.out, 'marker-steps the cleared arrow leaves the window').toBe(0);
      expect(told.onTop, 'marker-steps the cleared arrow lies over a part of the HUD\'s top that the bare arrow was clear of').toBe(0);
      expect(told.notUp, 'marker-steps the cleared arrow went another way than up').toBe(0);
      expect(told.movedForNothing, 'marker-steps the cleared arrow was moved where the bare one met no such bar').toBe(0);
    }, ridePatience(ride.steps));
  }

  it('the page hands clearOfHud the parts of smallBarParts (src/app/game.ts, read)', () => {
    const page = readFileSync(new URL('../../src/app/game.ts', import.meta.url), 'utf8');
    const lines = page.split('\n');
    const calls = lines.filter((line) => line.includes('clearOfHud('));
    expect(calls.length, 'the page\'s calls of clearOfHud').toBeGreaterThan(0);
    expect(page, 'the page calls smallBarParts').toContain('smallBarParts(');
    // The bodies are named by the one function this test rides (a second rule in the page would be held by no test).
    expect(page, 'the page names the bodies by markerBodies').toContain('markerBodies(');
    // In the call itself, or by a name the call hands on.
    const named = lines.flatMap((line) => { const found = /const (\w+) = smallBarParts\(/.exec(line); return found === null ? [] : [found[1]!]; });
    for (const call of calls) {
      const args = call.slice(call.indexOf('clearOfHud('));
      expect(args.includes('smallBarParts(') || named.some((name) => args.includes(name)), `the parts are handed in: ${call.trim()}`).toBe(true);
    }
  }, READS_FILES_MS);
});
