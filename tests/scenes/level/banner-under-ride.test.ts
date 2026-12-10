// THE BOSS WARNING'S BANNER OVER THE KNIGHT AND OVER A DANGER MARK, COUNTED ON THE STORED RIDES PLAYED BY THE REAL
// RULES (the keeper's row O893; the lead's ask of the scene builder, sc167 point 1 of Dec 10, 2026, 4:45 AM MT; lent
// to the weapons helper by the scene builder's mail of Dec 10, 2026, 5:25 AM MT: "on the four stored rides, the count
// of steps in the three seconds of a boss warning where the knight or a danger mark lies under the banner").
//
// THE MEASURE is game-plan/SCREENS-run.md l.955, of the boss warning: "What it must never cover: Never covers the
// knight, any danger mark, the top-left health/slots, or the Pause button".
//
// THE RIDES: for each window of config/showcase.json, the first view of the showcase that names that window and
// the data's first level, and the stored ride it names (the walk of tests/app/small-bar-ride.test.ts of the floor
// reader's head 4ea73468, by the screens app builder's word of 4:50 AM MT). Each is played whole through the app's
// core (createCore, startRun with the ride's own start, its inputs but the views), with the scene's real model
// told every step (the page's own `core.onStep`).
//
// As a first ride on the page: not as a ride played back (`setPlayback`), so the lessons stand, and the first
// boss's lesson stands in the warning's place on its own screen (src/ui/flow.ts: "the file is the warning's with
// the lesson's plate"); the later warnings are the warning's own screen. Both are counted, each by its screen.
//
// ON EVERY STEP OF A BOSS WARNING, by the rules' own word (State.boss.stage is `warning`; src/ui/flow.ts reads the
// same), whatever screen the app shows on it:
//  - THE BANNER is every item of the screen composed as the page composes it (tests/app/helpers.ts, `composed`)
//    whose piece is the kit's warning plate: the part SCREENS-run.md l.948 names ("The warning is the kit part
//    `banner.danger`"), or the taller plate the register's own row names for a name of two lines (`words.taller`,
//    which the composer follows). Its box is the item's, in the window's px.
//  - THE KNIGHT is the item of the kind `rider` of the picture's list (SceneModel.list at STANDS_AT, the end of the
//    tick). His box, by the scene builder's word: "the square of drawnHeightL(radius) over its feet"
//    (src/scenes/level/bodies.ts), turned to the window's px by the view's own scale, the larger of width / view.w
//    and height / view.h about the picture's camera (src/scenes/level/view.ts, `lay`; the door `pictureCamera`).
//  - A DANGER MARK is what the scene itself calls one (src/scenes/level/in-mark.ts, `isThinningMark`): every item of
//    the kind `hazard`, said once, from its tell until it is gone; and an event's warning the lead ruled a danger
//    mark (`isEventMark`: the lane, the ring, the landing ring). It lies under the banner where the banner's box,
//    turned back to the ground, touches the mark AS PAINTED (`boxInPaintedMark`: the card's shape grown by
//    `mark_paint_outset_L`, the scene's own answer and its own fineness).
//    PICK (l.955 says "any danger mark" and not which of the scene's kinds, nor painted or bare): the scene's own
//    list of what is one, as painted; the two sorts are counted apart. To undo: one line of `under`.
// HELD, a ride: the ride is the file's (its data, every step); a warning is ridden; its banner is found on every
// step of it the app shows a live screen (src/ui/flow.ts, LIVE_SCREENS: a hand that opens inside the warning is
// another screen, the rules stand under it and no banner is composed; those steps are counted and said); the
// knight is in the picture on every step a banner is; AND NO STEP OF A WARNING HAS THE KNIGHT OR A DANGER MARK
// UNDER THE BANNER.
// SAID AND NOT HELD (measures for the hand-in, printed): the steps of a warning with a danger mark in the picture at
// all, and the steps of a warning and of the whole ride on which the rules hold a hazard that is not spent (so that
// a zero is known to be of a ride with marks or of one without); the least room between the banner and the
// knight's box, in px.
// NOT READ HERE: the picture's shake (the drawing's own, laid about the same camera); the red edge of the warning
// (no part of the banner); the border's marks, which the app lays and not the scene (src/ui/border-danger.ts);
// the HUD's top left and the Pause button, the two other things of l.955, which are the screens' own.
// No number of the game is typed: every length is the window's, the view's, the composed file's or the data's.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { createCore } from '../../../src/app/core';
import { drawnHeightL } from '../../../src/scenes/level/bodies';
import { boxInPaintedMark, isEventMark, isThinningMark } from '../../../src/scenes/level/in-mark';
import { SceneModel, STANDS_AT } from '../../../src/scenes/level/model';
import { firstRideStart } from '../../../src/sim/contract/index';
import type { BossStage, Hazard, InputEvent, RunStart } from '../../../src/sim/contract/index';
import { LIVE_SCREENS } from '../../../src/ui/flow';
import { REGISTER_FILE, readRegister } from '../../../src/ui/kit-register';
import type { Rect } from '../../../src/ui/window-rule';
import { drop, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { composed, windowOf } from '../../app/helpers';
import { READS_FILES_MS, ridePatience } from '../../ui/fit/patience';

/** The kit's warning plate, by the plan's own word of it (game-plan/SCREENS-run.md l.948): a name, no number. */
const BANNER = 'banner.danger';
/** The stage of a fight that is its warning, by the contract's word (src/sim/contract/types.ts, BossStage; src/ui/flow.ts reads the same). */
const WARNING: BossStage = 'warning';
/** The phase of a hazard that is over, by the contract's word (src/sim/contract/types.ts, Hazard.phase). */
const SPENT: Hazard['phase'] = 'spent';
const { register: kit } = readRegister(JSON.parse(readFileSync(REGISTER_FILE, 'utf8')));
/** The plates a warning is laid on: the banner, and the taller one its own row of the register names for one line more. */
const PLATES: readonly string[] = [BANNER, ...(kit.parts[BANNER]?.words?.taller !== undefined ? [kit.parts[BANNER].words.taller] : [])];
/** How many steps of a fault a ride's line prints: the first of them and no more (a bound of the print, no number of the game). */
const PRINTED = 12;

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

/** Two boxes share ground: more than an edge. */
const meets = (a: Rect, b: Rect): boolean => Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 0 && Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 0;
/** The room between two boxes, in their own units: 0 where they meet or touch. */
const roomBetween = (a: Rect, b: Rect): number => Math.hypot(Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.width, b.x + b.width)), Math.max(0, Math.max(a.y, b.y) - Math.min(a.y + a.height, b.y + b.height)));

/** One step of a fault: the ride's step (from 1), the rules' tick, which thing, and of a mark its item's look and id. */
interface Under { step: number; tick: number; thing: 'knight' | 'hazard' | 'event'; look?: string; id?: number }
/** What one ride was. */
interface Told {
  steps: number; sameData: boolean; ended: string;
  /** The steps of a warning; the warnings (runs of such steps), each by its first step, its length and the screen the app showed on its first step; the steps a banner was found; the steps the screen shown was a live one; the plates found, by part; the steps by the screen shown. */
  warningSteps: number; warnings: { from: number; steps: number; screen: string }[]; bannerSteps: number; liveSteps: number; plates: Record<string, number>; screens: Record<string, number>;
  /** The warning's steps with the knight in the picture's list; with a danger mark in it at all; the marks seen on them (mark-steps), by sort. */
  knightSteps: number; withMark: number; hazardsSeen: number; eventsSeen: number;
  /** Said: the steps on which the rules hold a hazard that is not spent (State.hazards), over the whole ride and over the warnings. */
  rideHazardSteps: number; warningHazardSteps: number;
  /** THE COUNT: the warning's steps the knight lies under the banner; a hazard's mark does; an event's mark does. And the first of them. */
  knightUnder: number; hazardUnder: number; eventUnder: number; first: Under[];
  /** Said: the least room between the banner and the knight's box over the warnings, in px of the window (null: no banner met a knight's step). */
  leastRoomPx: number | null;
}

function played(window: string, ride: Stored): Told {
  const core = createCore({ window: windowOf(window), seed: ride.seed });
  core.startRun(structuredClone(ride.start), ride.seed, ride.capRow, '');
  core.queueInputs(ride.inputs.filter((i) => i.type !== 'view'));
  const lay = core.layout();
  const model = new SceneModel();
  model.setScreen(lay.widthPx, lay.heightPx);
  core.onStep = (state, events) => { model.tick(state, events); };
  const told: Told = { steps: 0, sameData: core.replay()?.dataHash === ride.dataHash, ended: '', warningSteps: 0, warnings: [], bannerSteps: 0, liveSteps: 0, plates: {}, screens: {}, knightSteps: 0, withMark: 0, hazardsSeen: 0, eventsSeen: 0, rideHazardSteps: 0, warningHazardSteps: 0, knightUnder: 0, hazardUnder: 0, eventUnder: 0, first: [], leastRoomPx: null };
  const fault = (u: Under): void => { if (told.first.length < PRINTED) told.first.push(u); };
  let last = -1;
  for (let n = 0; n < ride.steps; n++) {
    if (!core.step()) break;
    told.steps++;
    const state = core.state();
    if (state === null) break;
    const held = state.hazards.some((h) => h.phase !== SPENT);
    if (held) told.rideHazardSteps++;
    if (state.boss === null || state.boss.stage !== WARNING) continue;
    if (held) told.warningHazardSteps++;
    const shown = core.screen().id;
    told.warningSteps++;
    told.screens[shown] = (told.screens[shown] ?? 0) + 1;
    if (LIVE_SCREENS.includes(shown)) told.liveSteps++;
    if (last === n - 1 && told.warnings.length > 0) told.warnings[told.warnings.length - 1]!.steps++;
    else told.warnings.push({ from: told.steps, steps: 1, screen: shown });
    last = n;
    // The banner, as the page composes the screen: the boxes of its plate, in the window's px.
    const banners: Rect[] = [];
    for (const item of composed(core).items) {
      if (item.kind === 'text' || item.piece === undefined || !PLATES.includes(item.piece.part)) continue;
      banners.push(item.rect);
      told.plates[item.piece.part] = (told.plates[item.piece.part] ?? 0) + 1;
    }
    if (banners.length === 0) continue;
    told.bannerSteps++;
    // The picture at the end of the tick, and its camera: a place of the ground stands in the window at the
    // window's middle plus its distance from the camera's, at the view's own scale (src/scenes/level/view.ts, `lay`).
    const list = model.list(state, STANDS_AT);
    const cam = model.pictureCamera() ?? model.camera;
    const k = Math.max(lay.widthPx / cam.w, lay.heightPx / cam.h);
    const tick = state.clock.tick;
    // THE KNIGHT: the square of his drawn height over his feet.
    const rider = list.find((it) => it.kind === 'rider');
    if (rider !== undefined) {
      told.knightSteps++;
      const high = drawnHeightL(rider.size) * k;
      const box: Rect = { x: lay.widthPx / 2 + (rider.x - cam.x) * k - high / 2, y: lay.heightPx / 2 + (rider.y - cam.y) * k - high, width: high, height: high };
      if (banners.some((b) => meets(b, box))) { told.knightUnder++; fault({ step: told.steps, tick, thing: 'knight' }); }
      for (const b of banners) { const room = roomBetween(b, box); if (told.leastRoomPx === null || room < told.leastRoomPx) told.leastRoomPx = room; }
    }
    // THE DANGER MARKS: the banner's box turned back to the ground, against each mark as painted.
    const marks = list.filter((it) => isThinningMark(it));
    if (marks.length > 0) told.withMark++;
    let hazard = false;
    let event = false;
    for (const it of marks) {
      const sort = isEventMark(it) ? 'event' : 'hazard';
      if (sort === 'event') told.eventsSeen++; else told.hazardsSeen++;
      const under = banners.some((b) => boxInPaintedMark(it, cam.x + (b.x - lay.widthPx / 2) / k, cam.y + (b.y - lay.heightPx / 2) / k, cam.x + (b.x + b.width - lay.widthPx / 2) / k, cam.y + (b.y + b.height - lay.heightPx / 2) / k));
      if (!under) continue;
      if (sort === 'event') event = true; else hazard = true;
      fault({ step: told.steps, tick, thing: sort, look: it.look, id: it.id });
    }
    if (hazard) told.hazardUnder++;
    if (event) told.eventUnder++;
  }
  told.ended = core.screen().id;
  return told;
}

describe('the boss warning\'s banner over the knight and over a danger mark, in the showcase\'s stored rides of the first level (SCREENS-run.md l.955)', () => {
  beforeAll(() => { for (const p of PACKS) hold(p); }, READS_FILES_MS);
  afterAll(() => { for (const p of PACKS) drop(p); });

  it('a stored ride of the first level for each window of the showcase, and the banner is a part of the kit', () => {
    expect(RIDES.map((r) => r.window)).toEqual(WINDOWS);
    expect(new Set(RIDES.map((r) => r.file)).size).toBe(WINDOWS.length);
    expect(kit.parts[BANNER], `${BANNER} is a row of the kit's register`).toBeDefined();
  }, READS_FILES_MS);

  for (const { window, file, ride } of RIDES) {
    it(`${window}, ${file} played whole: on no step of a boss warning does the knight or a danger mark lie under the banner`, () => {
      const told = played(window, ride);
      console.info(`[banner-under ride] ${window} ${file}: ${JSON.stringify(told)}`);
      // The ride was played as it was stored: the same data, every step.
      expect(told.sameData, 'the data\'s hash is the file\'s').toBe(true);
      expect(told.steps).toBe(ride.steps);
      // The measure bites: a warning is ridden, its banner is found on every step of it on a live screen, the knight is in every such picture.
      expect(told.warningSteps, 'steps of the ride a boss warning stands').toBeGreaterThan(0);
      expect(told.liveSteps, 'steps of a warning the app shows a live screen').toBeGreaterThan(0);
      expect(told.bannerSteps, 'steps of a warning a banner\'s plate is composed: every step of a live screen and no other').toBe(told.liveSteps);
      expect(told.knightSteps, 'steps of a warning with a banner the knight is in the picture').toBe(told.bannerSteps);
      // THE COUNT (SCREENS-run.md l.955).
      expect(told.knightUnder, `steps of a warning the knight lies under the banner: ${JSON.stringify(told.first)}`).toBe(0);
      expect(told.hazardUnder, `steps of a warning a danger mark lies under the banner: ${JSON.stringify(told.first)}`).toBe(0);
      expect(told.eventUnder, `steps of a warning an event's danger mark lies under the banner: ${JSON.stringify(told.first)}`).toBe(0);
    }, ridePatience(ride.steps));
  }
});
