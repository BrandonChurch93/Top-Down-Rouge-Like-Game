// OWED O2591, THE LAND'S HALF: MOUNT WON DRAWS THE PICTURE OF ITS LAND WHERE THE SITE HOLDS ONE: A RED, by floor
// reader 4 (the lead's ruling fr4o173 of Dec 10, 2026, 10:44 AM MT; the screens' app builder's word of 10:47 AM
// MT: "write over 54008e81").
//
// THE RULING, in the lead's words: "the row is cut in two. THE MOUNT: the pick of the kit builder stands, no cut
// body on Mount won ...; that half waits on the reveal painting of the mount (O2616) and gets no red. THE LAND:
// the note of its own files names the painting of the land as the stand-in there, so that half holds: Mount won
// draws the picture of the land where the site holds one (LA1 today), by the address rule of the app builder as
// on the Resume card, fetched when the screen opens and NOT held through the ride ...; where the site holds
// none, or it has not come, the stand-in stays. YOUR RED for that half alone: ... the form of Land 1 binds and
// draws picture.LA1".
// THE FILES' OWN NOTE (src/ui/layouts/mount_won/, the first thing of every file, `scene: land painting <land>`,
// `fit: cover`, `bleed`): "STAND-IN: the land's painting, until the reveal painting of this mount lands (K)".
//
// HELD HERE:
//  1. the seam: the one answer the composer asks (src/ui/item-art.ts `artLaid`) gives the ground of every
//     carried file of Mount won whose land's row the MENUS' PACK holds that row's file, filling its box (the
//     pack alone since the lead's ruling pr60 of Dec 10, 2026, 9:10 PM MT: "the ground of Mount won reads the
//     menus pack alone"; "lands 2 to 8 keep the stand-in there": since KIT 134 the kit holds `picture.LA2` to
//     `picture.LA8`, the Resume card's pictures at the card's size, awaited by the card's screens alone);
//  2. bound and drawn, no ride on hand (as VIEW VICTORY of Main opens it): in the four windows, on the real core,
//     Mount won of the mount Land 1's lord gives, bound by its binder, tells the painter that file once, filling its box, at the
//     size its file gives that box (the whole window where the file says `bleed`: the computer, the iPad and
//     the sideways phone, and there under every word of the screen; the upright phone's file lays the land
//     in a panel of its own, its title above it: READ on the files);
//  2b. THE ROAD OF THE FIRST REVEAL (grown Dec 10, 2026, 11:45 AM MT; game-plan l.172: "Mount won | Victory
//     continuation"; tests/app/mount-road.test.ts): a lord's Victory of a whole first level, CONTINUE, the ride
//     STILL ON HAND under the reveal: the same, in the four windows. The page composes a screen that stands
//     while a ride is on hand as over a ride (src/app/game.ts l.1141, `overScene: core.state() !== null`), and
//     there src/ui/compose.ts l.1519 leaves out a bleeding ground that holds a picture: so the seam's one line
//     alone does not draw the land on this road in the three families whose file bleeds it (MEASURED below).
//  3. guards: the land's row is read from the menus' pack and its file stands on the site; a ground whose row
//     the pack does not hold is told none (the stand-in stays), the kit holding that row or not (pr60); the
//     mount's own figure on Mount won is told none (the mount's half: no red).
// ON 54008e81 BY THE LINES: src/ui/menu-pictures.ts knows the ground of the Land view alone (`GROUND`: the screen
// `land_view`, the name `backdrop (painted art)`) and says of Mount won "is told neither", so 1 and 2 are red
// and 3 holds. The cure turns one line of a test of the builder's own, tests/ui/menu-pictures-laid.test.ts ("the
// screen of the mount won ... is told none"): his to turn, not moved here.
// MEASURED (runner 4, Dec 10, 2026, 11:33 AM MT, this file alone over 54008e81): 5 red (1 and 2 in the four
// windows), the 3 guards green. With a trial of one line in src/ui/menu-pictures.ts `laidWhole` (the screen of
// these files and the head of the ground's name; NOT committed, the cure is the builder's) all 8 were green,
// and tests/ui/menu-pictures-laid.test.ts was red at its l.188 alone ("is told none": the line to turn).
// GROWN BY 2b, MEASURED (runner 4, Dec 10, 2026, 11:45 AM MT, this file alone over 54008e81): 12 tests, 9 red (1,
// 2 and 2b in the four windows), the 3 guards green. With the same trial of one line (NOT committed): 2b told
// the land's picture on the upright phone alone; wide, ipad and phoneSideways told none.
// CURED on the app builder's lend (runner 4, Dec 10, 2026): 1 and 2 by the line of `laidWhole` (412e46a5); 2b by
// `wonGround` of src/ui/menu-pictures.ts, by which src/ui/compose.ts lays this one bleeding ground over a ride
// as well. The lines above stand as what was measured before each.
// NOT HELD HERE, each the page's (no test of Node loads the painter's fetch): "fetched when the screen opens and
// NOT held through the ride"; "or it has not come, the stand-in stays". A look is not held: working looks.
// Every id is read (the files' own pictures, the pack's own rows, the data's mounts and lands); none is typed.
import './fit/limit-files';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { firstRideStart } from '../../src/sim/index';
import { CONTINUE } from '../../src/ui/binders/results';
import { RIDE } from '../../src/ui/binders/title';
import { artLaid } from '../../src/ui/item-art';
import { addressOf } from '../../src/ui/kit-register';
import type { Item } from '../../src/ui/compose';
import { WON, landOfMount, momentOf, screens } from '../../src/ui/binders/mount_won';
import { LANDS } from '../../src/ui/binders/world_map';
import { layoutMoments } from '../../src/ui/layouts';
import type { LayoutElement } from '../../src/ui/layouts';
import { SEED, WINDOW_NAMES, composed, layoutFile, makeCore, quietField, windowOf } from '../app/helpers';
import showcase from '../../config/showcase.json';
import { layoutsOf } from './fit/walk';

const ROOT = process.cwd();
const SITE = 'public';
const PICTURES_AT = 'assets/pictures/';
const REGISTER = 'public/assets/ui/kit/register.json';
const WHOLE_ROW = 'picture.';
const PICTURED = /^art\/cache\/(.+?)(?:_\d+)?\.webp$/;
/** The fit of a picture that fills its box (research/round7/compose/SCHEMA.md l.95). */
const FILLS = 'cover';
/** The two places of a file of Mount won, by the heads of the names its files give them (READ on the files). */
const GROUND = 'scene: land painting ';
const FIGURE = 'mount art ';
const SCREEN = screens[0];
/** The reference windows that are windows (config/showcase.json holds a note beside them). */
/** The time one ride of a whole level may take, in ms: a test's patience, not a number of the game (tests/app/mount-road.test.ts). */
const RIDE_MS = 180_000;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

interface Sheet { file: string; name: string }
interface Row { file?: string }
const sheets = (JSON.parse(readFileSync(resolve(ROOT, SITE, PICTURES_AT, 'pack.json'), 'utf8')) as { sheets: Sheet[] }).sheets;
const register = JSON.parse(readFileSync(resolve(ROOT, REGISTER), 'utf8')) as { parts: Record<string, Row> };
/** The address of a row's file: the menus' pack first, then the kit (src/ui/menu-pictures.ts `rowAddress`); none where neither holds it. */
function rowAddress(name: string): string | undefined {
  const sheet = sheets.find((one) => one.name === name);
  if (sheet !== undefined) return PICTURES_AT + sheet.file;
  const row = register.parts[name];
  return row?.file === undefined ? undefined : addressOf(row.file);
}
/** The address of a row's file in the menus' pack alone: what the ground of Mount won reads (the lead's ruling pr60 of Dec 10, 2026, 9:10 PM MT). */
const packAddress = (name: string): string | undefined => { const sheet = sheets.find((one) => one.name === name); return sheet === undefined ? undefined : PICTURES_AT + sheet.file; };
const rowOf = (el: LayoutElement): string | undefined => { const id = PICTURED.exec(el.picture ?? '')?.[1]; return id === undefined ? undefined : WHOLE_ROW + id; };
/** The ground of a file of Mount won: the one thing at its top named as the land's painting. */
const groundsOf = (elements: readonly LayoutElement[]): LayoutElement[] => elements.filter((el) => el.name.startsWith(GROUND) && el.picture !== undefined);

/** The first land of the plan, the mount its lord gives, and the row of its picture. */
const LAND = LANDS[0]!.code;
const MOUNT = WON.find((mount) => landOfMount(mount) === LAND);
const ROW = WHOLE_ROW + LAND;

/** The moment of the first land's mount in the family the core's window takes. */
function momentIn(core: Core): string {
  const family = core.layout().family;
  return momentOf({ mount: MOUNT! }, layoutMoments(family).filter((m) => m.startsWith(`${SCREEN}/`)).map((m) => m.slice(SCREEN.length + 1)))!;
}

/** Mount won stands on the core, of the moment named: its composed picture tells the painter the land's file once, as its file lays the ground. */
function landDrawn(core: Core, window: string, moment: string): void {
  const address = rowAddress(ROW)!;
  expect(core.screen()).toMatchObject({ id: SCREEN, moment });
  // The file the window takes names the first land's painting (a guard: the form of Land 1).
  const grounds = groundsOf(layoutFile(SCREEN, moment, core.layout().family).elements);
  expect(grounds.map(rowOf)).toEqual([ROW]);
  const ground = grounds[0]!;
  const box = ground.box!;
  const items: Item[] = composed(core).items;
  const told = items.flatMap((item, at) => (item.kind !== 'text' && item.art?.address === address ? [{ item, at }] : []));
  expect(told.length, `${window}: ${SCREEN}/${moment} tells the painter ${address}`).toBe(1);
  const { item, at } = told[0]!;
  expect(item.art?.fit, window).toBe(FILLS);
  const lay = core.layout();
  // The box is the file's own: its size in the window's pixels (the reference windows are their files' shapes).
  expect(item.rect.width, window).toBeCloseTo(box[2] * lay.pxPerUnit, 3);
  expect(item.rect.height, window).toBeCloseTo(box[3] * lay.pxPerUnit, 3);
  if (ground.bleed === true) {
    expect(item.rect.x, window).toBeLessThanOrEqual(0);
    expect(item.rect.y, window).toBeLessThanOrEqual(0);
    expect(item.rect.x + item.rect.width, window).toBeGreaterThanOrEqual(lay.widthPx);
    expect(item.rect.y + item.rect.height, window).toBeGreaterThanOrEqual(lay.heightPx);
    // Over the whole window it is the ground: every word of the screen is drawn after it.
    const firstWord = items.findIndex((one) => one.kind === 'text');
    expect(firstWord, `${window}: the screen says its words`).toBeGreaterThanOrEqual(0);
    expect(at, `${window}: the land lies under every word`).toBeLessThan(firstWord);
  }
}

/**
 * A core on an empty store whose first ride, a whole first level on a quiet field, ends in a Clear with a lord's
 * victory locked, the mount the first land's: the Victory stands and the ride is on hand (the way of
 * tests/app/mount-road.test.ts, `wonPage`, taken as it is).
 */
async function wonCore(window: string): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  core.act(RIDE);
  const state = core.state()!;
  const land = landCode(state.meta.level.land)!;
  expect(land, 'the first ride is of the first land').toBe(LAND);
  const next = LANDS[LANDS.findIndex((l) => l.code === land) + 1]!;
  state.stats.lordKilled = { card: 'a lord of a test', mount: MOUNT!, opensLand: next.number };
  const others = LANDS.find((l) => l.code === land)!.levels.map((l) => l.level).filter((l) => l !== state.meta.level.level);
  await saves.changeAccount((draft) => { draft.clears[land] = others; });
  const level = core.data.level(firstRideStart().level);
  const limit = level.lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  expect(core.screen().id).toBe('victory');
  await saves.retry();
  return core;
}

describe('OWED O2591, the land\'s half: the guards', () => {
  it('the menus\' pack holds the picture of the first land, and its file stands on the site', () => {
    const address = rowAddress(ROW);
    expect(address, `no pack holds ${ROW}`).toBeDefined();
    expect(address!.startsWith(PICTURES_AT), `${ROW} is a picture of the menus' pack`).toBe(true);
    expect(existsSync(resolve(ROOT, SITE, address!)), address).toBe(true);
  });

  it('a lord gives a mount in the first land, and every carried file of its Mount won names that land\'s painting as its ground, filling its box', () => {
    expect(MOUNT, `no mount is given in ${LAND}`).toBeDefined();
    const moment = momentOf({ mount: MOUNT! }, layoutMoments().filter((m) => m.startsWith(`${SCREEN}/`)).map((m) => m.slice(SCREEN.length + 1)));
    expect(moment, `no moment is composed for ${MOUNT}`).not.toBeNull();
    const files = layoutsOf(SCREEN).filter((held) => held.name.startsWith(`${moment}_`));
    expect(files.length).toBeGreaterThan(0);
    for (const held of files) {
      const grounds = groundsOf(held.file.elements);
      expect(grounds.length, held.name).toBe(1);
      expect(rowOf(grounds[0]!), held.name).toBe(ROW);
      expect(grounds[0]!.fit ?? FILLS, held.name).toBe(FILLS);
    }
  });

  it('a ground whose row the menus\' pack does not hold is told none, the kit holding that row or not: the stand-in stays (pr60); and the mount\'s own figure is told none (the mount\'s half)', () => {
    const lacking: Record<string, number> = {};
    const inKit = new Set<string>();
    let figures = 0;
    for (const held of layoutsOf(SCREEN)) {
      for (const el of groundsOf(held.file.elements)) {
        const row = rowOf(el)!;
        if (packAddress(row) !== undefined) continue;
        expect(artLaid(el, held.file.screen_id), `${held.name} ${el.name}`).toBeNull();
        if (rowAddress(row) !== undefined) inKit.add(row);
        lacking[row] = (lacking[row] ?? 0) + 1;
      }
      for (const el of held.file.elements.filter((one) => one.name.startsWith(FIGURE) && one.picture !== undefined)) {
        expect(artLaid(el, held.file.screen_id), `${held.name} ${el.name}`).toBeNull();
        figures += 1;
      }
    }
    expect(figures).toBeGreaterThan(0);
    console.log(`mount-won-land-picture: grounds with no row in the menus' pack, told none: ${JSON.stringify(lacking)}; of these rows the kit holds: ${[...inKit].sort().join(', ')}; figures told none: ${figures}`);
  });
});

describe('OWED O2591, the land\'s half: Mount won draws the picture of its land where the site holds one', () => {
  it('the seam: the ground of every carried file of Mount won whose land\'s row the menus\' pack holds is answered that row\'s file, filling its box', () => {
    const held = layoutsOf(SCREEN).flatMap((one) => groundsOf(one.file.elements).map((el) => ({ one, el, address: packAddress(rowOf(el)!) }))).filter(({ address }) => address !== undefined);
    expect(held.some(({ el }) => rowOf(el) === ROW), `a file of Mount won names ${ROW}`).toBe(true);
    for (const { one, el, address } of held) expect(artLaid(el, one.file.screen_id), `${one.name} ${el.name}`).toEqual({ address, fit: FILLS });
  });

  it.each(WINDOWS)('bound and drawn, the window %s, no ride on hand (as VIEW VICTORY of Main opens it): Mount won of the first land\'s mount tells the painter the land\'s picture once, filling its box, at the size its file gives it (the whole window, under every word, where the file bleeds)', (window) => {
    const core = makeCore(window);
    const moment = momentIn(core);
    core.openLive(SCREEN, moment);
    expect(core.state(), 'no ride is on hand').toBeNull();
    landDrawn(core, window, moment);
  });

  it.each(WINDOWS)('THE ROAD OF THE FIRST REVEAL, the window %s: a lord\'s Victory in the first land, CONTINUE, the ride still on hand: Mount won tells the painter the land\'s picture as above', async (window) => {
    const core = await wonCore(window);
    expect(core.act(CONTINUE), 'CONTINUE of the Victory').toBe('screen');
    expect(core.state(), 'the ride is still on hand under the reveal').not.toBeNull();
    landDrawn(core, window, momentIn(core));
  }, RIDE_MS);
});
