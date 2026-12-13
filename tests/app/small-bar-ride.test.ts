// AN ELITE'S ARROW AND THE SMALL BARS, IN STORED RIDES PLAYED BY THE REAL RULES (the keeper's row O1829; the lead's
// order: "the edge marker gives way to its own body"; the screens app builder's ask of Dec 10, 2026, 3:53 AM MT:
// "the ridden test on the real page (the Captain off the foot, and the boar raider), a red under tests/app in a
// new file").
//
// THE RIDES: for each window of config/showcase.json, the stored rides that the showcase's views of that window
// and of the data's first level name, each file once, in the config's order; and of them THE FIRST THAT BITES
// (clause 1) is the window's ride. A ride that does not bite is played whole, said, and passed: a stored ride is
// made anew on every round's joined head and may then no longer bring an arrow over a bar (Dec 12, 2026: on the
// eighth round's record the upright phone's first ride gave 0 marker-steps over a bar, the lead's cap78: "the
// upright window takes a ride of the set that bites; only if none bites are the windows asked together, the
// test then saying in a NOT HELD line that the upright window has no tooth"; the app's builder's terms of
// 12:47 AM MT: by rule, not by name). A WINDOW WITH NO RIDE THAT BITES prints a NOT HELD line with its name and
// is asked the cleared arrow's claims on every ride it played; the last case then asks that a window bites.
// Each is played whole through the app's core (createCore,
// startRun with the ride's own start, its inputs but the views, as tests/bots/bar-view.test.ts plays one), with
// the scene's real model told every step (the page's own `core.onStep`). On every step of a live
// screen the border's marks are laid by the page's lines (src/app/game.ts: the danger marks of dangerOnBorder,
// the gold ones of guideMarkers with the row's share, the scene's cued bodies and the kit's register, the going
// cues of withdrawCues, in the page's order; then clearOfHud): the BARE marks over the HUD's elements alone,
// and the CLEARED marks with the parts of smallBarParts beside them (src/ui/small-bar-part.ts: the bars the
// scene lists, of the bodies whose arrow the page lays, as parts of the window's foot).
// THE BARS AND THE CAMERA are read by the scene's doors where the model has them (`listedBars`, `pictureCamera`:
// the scene builder's head 99df4fe7, his mail of Dec 10, 2026, 4:03 AM MT) and else from the model's list and its
// camera, which are what the doors hand (the items of the kind `health` of the living bodies; the mount's own
// bar is in the list and not in the door, and carries no marker either way).
// HELD, a ride:
//  1. THE RIDE BITES: the bare marker lies over the bar of a body whose arrow is laid, on steps of the ride.
//  2. THE CLEARED MARKER meets the bar of no such body, stays in the window, goes to the field's side alone (up
//     over a bar of the window's lower half, down under one of its upper half), lies over no part of the HUD's
//     top that the bare marker did not lie over, and is where the bare marker is wherever the marker met no
//     such bar ON ITS WAY: neither where the bare one ends, nor anywhere between where the marker first lay
//     and that end.
//     WHY "ON ITS WAY" (Dec 12, 2026, the rehearsal on the ninth round's cut, the capture builder's three
//     steps of judged/la1-1-none-seed-20261203-phone-upright.json, steps 33869, 33906 and 33907, by the
//     prober's mail of 10:18 PM MT): the elite's arrow first lay over five parts of the HUD's top AND over its
//     own body's bar. Cleared of the top alone it ended under the top and missed the bar by less than the
//     inset; cleared of both in the one pass (src/ui/edge-marker.ts `clearOfHud`: "each pass goes under every
//     part the box lies over") it ended at the bar's foot plus the inset, 4 to 12 px lower, never sideways.
//     The page did what its rule says; the clause, which asked the bare arrow's END place alone, called that
//     moved for nothing. It asks the way now. A marker that met a bar on its way alone still goes no way but
//     up or down.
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
import { dangerOnBorder } from '../../src/ui/border-danger';
import { CHEST_SOURCE, CHEVRON_SOURCE, bossMarkerForm, chestMarkerForm, chestsToFind, FOOT_PINS, clearOfHud, elitesToFind, eventMarks, guideMarkers, inDrawOrder, markerSource, withdrawCues } from '../../src/ui/edge-marker';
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
/** The screen of the boss's bar, by the page's own word (src/app/game.ts, `barShown`; src/ui/hud-top.ts). */
const BOSS_SCREEN = 'boss_bar';
const TEXT_PCT = textScales()[0]! * PER_CENT;
/** A stored ride, as its file holds it: what this test reads of it. */
interface Stored { seed: number; dataHash: string; start: RunStart; capRow: Parameters<ReturnType<typeof createCore>['startRun']>[2]; inputs: InputEvent[]; steps: number }
/** The windows of config/showcase.json, by name, and for each the stored rides of the views that name it and the data's first level: each file once, in the config's order (a unit's view the config holds as null names none). */
const WINDOWS: string[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => (typeof entry === 'object' && entry !== null ? [name] : []));
const VIEWS = Object.values(showcase.units as unknown as Record<string, { views?: Record<string, { window?: string | null; level?: string | null; replay?: string | null }> }>).flatMap((unit) => Object.values(unit.views ?? {}));
const FIRST_LEVEL = firstRideStart().level;
const RIDES: { window: string; rides: { file: string; ride: Stored }[] }[] = WINDOWS.flatMap((window) => {
  const files = [...new Set(VIEWS.filter((v) => (v as unknown) !== null && v.window === window && v.level === FIRST_LEVEL && typeof v.replay === 'string').map((v) => v.replay as string))];
  return files.length === 0 ? [] : [{ window, rides: files.map((file) => ({ file, ride: JSON.parse(readFileSync(file, 'utf8')) as Stored })) }];
});
/** The windows whose ride bit, and the windows of which no ride did (said by a NOT HELD line), as the cases below ran. */
const BIT: string[] = [];
const NO_TOOTH: string[] = [];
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
  met: number; metBySide: Record<string, number>; metByBody: Record<string, number>; metByKind: Record<string, number>;
  /** Every marker laid, by its kind (its name before the side). */
  laidByKind: Record<string, number>;
  /** The cleared marker: over such a bar, out of the window where the bare one was in it (and, said, out where the bare one was out too), over a part of the HUD's top the bare one was clear of, moved another way than to the field's side, moved where the bare one met no such bar. */
  stillMet: number; out: number; outBefore: number; onTop: number; wrongWay: number; movedForNothing: number;
  /** Said: the bare marker's end met no such bar, and the marker met one between where it first lay and that end. */
  metOnWay: number;
  /** The bare marker over bars of the lower half alone (it goes up), of the upper half alone (it goes down), of both; the farthest it went, in px. */
  metFoot: number; metTop: number; metBoth: number; mostPx: number;
  /** Said and not held: the bare marker over the bar of another elite who stands in sight, and the cleared marker over it. */
  overOther: number; overOtherCleared: number;
  /** Said: the steps a boss is in the state (the boss's own line of markerBodies is ridden on those alone). */
  withBoss: number; bossNamed: number;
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
  const told: Told = { steps: 0, withElite: 0, withMarker: 0, met: 0, metBySide: {}, metByBody: {}, metByKind: {}, laidByKind: {}, stillMet: 0, out: 0, outBefore: 0, onTop: 0, wrongWay: 0, movedForNothing: 0, metOnWay: 0, metFoot: 0, metTop: 0, metBoth: 0, mostPx: 0, overOther: 0, overOtherCleared: 0, withBoss: 0, bossNamed: 0, doors: typeof doors.listedBars === 'function' && typeof doors.pictureCamera === 'function', sameData: core.replay()?.dataHash === ride.dataHash, ended: '' };
  for (let n = 0; n < ride.steps; n++) {
    if (!core.step()) break;
    told.steps++;
    const state = core.state();
    if (state === null) break;
    if (state.boss !== null) told.withBoss++;
    if (elitesToFind(state).length > 0) told.withElite++;
    const screen = core.screen();
    // The page lays the border's marks on a live screen alone (src/app/game.ts).
    if (!LIVE_SCREENS.includes(screen.id) || screen.moment === null) continue;
    // THE PAGE'S OWN LINES (src/app/game.ts, the border's marks): the forms it borrows, the danger marks, the gold
    // ones, their order; then clearOfHud. Not ridden of the page: thinUnder (it moves no box).
    const arrows = core.store.guideArrows();
    const elites = arrows && elitesToFind(state).length > 0;
    const chests = arrows && chestsToFind(state).length > 0;
    const leaving = arrows ? core.leaving() : [];
    const source = markerSource(state) ?? (eventMarks(state) || elites || leaving.length > 0 ? CHEVRON_SOURCE : null);
    const form = source === null ? null : bossMarkerForm(layoutFile(source.id, source.moment, lay.family));
    const chestForm = chests || elites || leaving.length > 0 ? chest : null;
    const barShown = screen.id === BOSS_SCREEN;
    const cued = cuedOf(model);
    const danger: LayoutElement[] = form === null ? [] : dangerOnBorder(form, state, lay, barShown, row);
    const gold: LayoutElement[] = [];
    if (arrows) gold.push(...guideMarkers({ chest: chestForm, elite: elites ? form : null }, state, lay, row, cued, cut));
    if (form !== null && leaving.length > 0) gold.push(...withdrawCues(form, state, lay, leaving, row, cued, chestForm, cut));
    const more = inDrawOrder(danger, gold);
    if (more.length === 0) continue;
    told.withMarker++;
    const list = model.list(state, STANDS_AT);
    const bars: readonly ListedBar[] = doors.listedBars?.() ?? list.filter((o) => o.kind === 'health' && state.enemies.some((e) => e.id === o.id)).map((o) => ({ id: o.id, x: o.x, y: o.y, size: o.size }));
    const cam: Shown = doors.pictureCamera?.() ?? model.camera;
    const moment = screen.moment;
    const sibling = (other: string): LayoutFile | null => { try { return layoutFile(screen.id, other, lay.family); } catch { return null; } };
    const hud = bound(screen.id, layoutFile(screen.id, moment, lay.family), state, core.ui(), true, sibling).elements;
    // The cure, as the page is to call it: the bars of the bodies whose marker the page lays, as parts of the foot.
    const carry = markerBodies(state, row, cued);
    if (state.boss !== null && carry.includes(state.boss.enemyId)) told.bossNamed++;
    const parts = smallBarParts(bars, carry, track, unitL, cam, lay);
    const bare = clearOfHud(more, hud, lay, state.view);
    const cleared = clearOfHud(more, [...hud, ...parts], lay, state.view);
    const own = parts.map((el) => ({ rect: rectOf(el, lay), id: Number(el.name.slice(el.name.lastIndexOf(' ') + 1)), foot: FOOT_PINS.includes(el.pin as Pin) }));
    const others = smallBarParts(bars, bars.map((b) => b.id).filter((id) => !carry.includes(id)), track, unitL, cam, lay).map((el) => rectOf(el, lay));
    const tops = hud.filter((el) => el.hidden !== true && el.box !== undefined && el.pin !== undefined && TOP_PINS.includes(el.pin as Pin)).map((el) => rectOf(el, lay));
    bare.forEach((marker, i) => {
      const was = rectOf(marker, lay);
      const now = rectOf(cleared[i]!, lay);
      const kind = marker.name.slice(0, marker.name.lastIndexOf(','));
      told.laidByKind[kind] = (told.laidByKind[kind] ?? 0) + 1;
      const over = own.filter((b) => meets(was, b.rect));
      if (others.some((b) => meets(was, b))) told.overOther++;
      if (others.some((b) => meets(now, b))) told.overOtherCleared++;
      if (own.some((b) => meets(now, b.rect))) told.stillMet++;
      if (!inWindow(now, lay)) { if (inWindow(was, lay)) told.out++; else told.outBefore++; }
      if (tops.some((t) => meets(now, t)) && !tops.some((t) => meets(was, t))) told.onTop++;
      if (over.length === 0) {
        if (now.x === was.x && now.y === was.y) return;
        // The marker's way: from where it first lay to where the bare one ends (it goes up and down alone).
        const first = rectOf(more[i]!, lay);
        const way: Rect = { x: Math.min(first.x, was.x), y: Math.min(first.y, was.y), width: Math.max(first.x + first.width, was.x + was.width) - Math.min(first.x, was.x), height: Math.max(first.y + first.height, was.y + was.height) - Math.min(first.y, was.y) };
        if (!own.some((b) => meets(way, b.rect))) { told.movedForNothing++; return; }
        told.metOnWay++;
        if (now.x !== was.x) told.wrongWay++;
        told.mostPx = Math.max(told.mostPx, Math.abs(was.y - now.y));
        return;
      }
      told.met++;
      told.metByKind[kind] = (told.metByKind[kind] ?? 0) + 1;
      const side = marker.name.slice(marker.name.lastIndexOf(' ') + 1);
      told.metBySide[side] = (told.metBySide[side] ?? 0) + 1;
      for (const b of over) { const body = state.enemies.find((e) => e.id === b.id)?.body ?? 'no body'; told.metByBody[body] = (told.metByBody[body] ?? 0) + 1; }
      // Over a bar of the lower half the marker goes up; under a bar of the upper half, down; never sideways.
      const feet = over.filter((b) => b.foot).length;
      if (feet === over.length) { told.metFoot++; if (!(now.y < was.y)) told.wrongWay++; }
      else if (feet === 0) { told.metTop++; if (!(now.y > was.y)) told.wrongWay++; }
      else told.metBoth++;
      if (now.x !== was.x) told.wrongWay++;
      told.mostPx = Math.max(told.mostPx, Math.abs(was.y - now.y));
    });
  }
  told.ended = core.screen().id;
  return told;
}

describe('an elite\'s arrow and the small bars of the bodies whose arrow is laid, in the showcase\'s stored rides of the first level', () => {
  beforeAll(() => { for (const p of PACKS) hold(p); }, READS_FILES_MS);
  afterAll(() => { for (const p of PACKS) drop(p); });

  it('a stored ride of the first level for each window of the showcase, and no file in two windows', () => {
    expect(RIDES.map((r) => r.window)).toEqual(WINDOWS);
    const files = RIDES.flatMap((r) => r.rides.map((one) => one.file));
    expect(new Set(files).size).toBe(files.length);
  }, READS_FILES_MS);

  /** The cleared arrow's claims, of a ride played whole. */
  const cleared = (told: Told): void => {
    expect(told.stillMet, 'marker-steps the cleared arrow lies over such a bar').toBe(0);
    expect(told.out, 'marker-steps the cleared arrow leaves the window').toBe(0);
    expect(told.onTop, 'marker-steps the cleared arrow lies over a part of the HUD\'s top that the bare arrow was clear of').toBe(0);
    expect(told.wrongWay, 'marker-steps the cleared arrow went another way than up over a bar of the lower half or down under a bar of the upper half').toBe(0);
    expect(told.movedForNothing, 'marker-steps the cleared arrow was moved where the marker met no such bar on its way').toBe(0);
  };

  for (const { window, rides } of RIDES) {
    it(`${window}, of ${rides.map((one) => one.file).join(', ')} the first that bites, played whole: the bare arrow lies over the bar of a body whose arrow is laid; the cleared arrow over none, in the window, to the field's side alone, on no part of the HUD's top`, () => {
      const passed: Told[] = [];
      for (const { file, ride } of rides) {
        const told = played(window, ride);
        console.info(`[small-bar ride] ${window} ${file}: ${JSON.stringify(told)}`);
        // The ride was played as it was stored: the same data, every step.
        expect(told.sameData, 'the data\'s hash is the file\'s').toBe(true);
        expect(told.steps).toBe(ride.steps);
        expect(told.withMarker).toBeGreaterThan(0);
        if (told.met === 0) {
          // The ride does not bite: said, and the next ride of the window is asked.
          console.info(`[small-bar ride] ${window} ${file}: no marker-step of the bare arrow over the bar of a body whose arrow is laid; the ride is passed`);
          passed.push(told);
          continue;
        }
        // THE WINDOW'S RIDE: it bites, and the cleared arrow's claims are asked of it.
        cleared(told);
        BIT.push(window);
        return;
      }
      // No ride of the window bites: never a silent pass. The claims are asked of every ride played.
      console.warn(`NOT HELD: ${window}: no stored ride of the first level in this window bites (${rides.map((one) => one.file).join(', ')}): the window has no tooth, and the windows are asked together in the last case`);
      NO_TOOTH.push(window);
      for (const told of passed) cleared(told);
    }, rides.reduce((ms, one) => ms + ridePatience(one.ride.steps), 0));
  }

  it('the windows together: every window was asked, and a ride of a window bites', () => {
    expect([...BIT, ...NO_TOOTH].sort()).toEqual(RIDES.map((r) => r.window).sort());
    if (NO_TOOTH.length) console.warn(`NOT HELD: the tooth of ${NO_TOOTH.join(', ')}: no stored ride of the first level bites there; it is held by ${BIT.join(', ') || 'no window'}`);
    expect(BIT.length, 'windows of which a stored ride of the first level bites').toBeGreaterThan(0);
  }, READS_FILES_MS);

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
