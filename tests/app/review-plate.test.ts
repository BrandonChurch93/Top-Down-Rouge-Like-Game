// THE BLOCK OF THE START VIEWS STANDS ON A PLATE OF THE KIT (the lead's order of Dec 8, 2026, 8:52 PM MT; row O2155,
// marked for the first ten minutes; src/app/review-door.ts pick 5 (a), changed by that order):
// "ON THE TITLE OF THE PLAY COPY THE BLOCK OF THE START VIEWS IS SMALL AND HARD TO READ OVER THE PAINTING, in both
// windows ... I CHANGE THAT PICK: the block stands on the kits own shade or plate (no new form drawn, a piece the
// kit already holds), wide enough for its caption and rows, so that every row reads over the painting in the four
// windows. In the play copy alone; the shipped Title does not move by a pixel."
// THE PLATE LIES OVER NO PICTURE (the lead's order of Dec 9, 2026, 1:35 AM MT, sa9 (b); row O2207, marked for the
// first ten minutes: a ride left by closing the page, and a private window, are things of a first day): "on the
// upright phone the plate lies over a picture in 11 carried files of Main and 7 of the Title ... The cure: where
// the block is laid the plate lies over no picture, in every carried file; your pick how (another place, a
// narrower plate, or the block left off where no room holds it; say which and its undo)".
// No number of the game is typed here: the plate's part, the kit's list of parts, the register, the inset of the
// kit and the design box are read.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import * as doorFile from '../../src/app/review-door';
import kitParts from '../../src/data/ui/kit_parts.json';
import rules from '../../src/data/ui/rules.json';
import { buildData, fieldZoomChoices } from '../../src/sim/contract/index';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { kitInset } from '../../src/ui/sheet-inset';
import { designBox } from '../../src/ui/window-rule';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { layoutsOf } from '../ui/fit/walk';
import { composed, layoutFile, makeCore, SEED, WINDOW_NAMES, windowOf } from './helpers';

beforeAll(async () => { await widths(); });

/** The door's file as this test reads it: the plate's names are read by cast, so that the file compiles before they stand (red first). */
interface Door { lay(file: LayoutFile, screen: { id: string; moment?: string | null }, sibling: (moment: string) => LayoutFile | null): LayoutFile; fieldZoom(): number | null }
const file = doorFile as unknown as {
  reviewDoor(): Door;
  zoomName(row: number): string;
  zoomControl(row: number): string;
  zoomCaption(chosen: number | null): string;
  ZOOM_CAPTION_NAME: string;
  REVIEW_NAME: string;
  /** The name of the plate's element, and the part of the kit it is. */
  ZOOM_PLATE_NAME?: string;
  ZOOM_PLATE_PART?: string;
};
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const ROWS = fieldZoomChoices(buildData());
const KIT_PARTS = (kitParts as unknown as { parts: { id: string }[] }).parts.map((p) => p.id);
const FLOATS = rules.floating_parts as readonly string[];
/** The tests' own hair's breadth for a sum of halves (no number of the game). */
const HAIR = 1e-6;

const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = readonly [number, number, number, number];
const boxOf = (el: LayoutElement): Box => el.box as unknown as Box;
const hits = (a: Box, b: Box): boolean => a[X] < b[X] + b[W] && b[X] < a[X] + a[W] && a[Y] < b[Y] + b[H] && b[Y] < a[Y] + a[H];
const floats = (el: LayoutElement): boolean => (el.part !== undefined && FLOATS.includes(el.part)) || (el.children ?? []).some(floats);
/** Every box of a file that holds words or takes a press, with its name; a picture is not one. */
function worded(out: LayoutFile): { who: string; box: Box }[] {
  const found: { who: string; box: Box }[] = [];
  const walk = (el: LayoutElement, left: number, top: number): void => {
    if (el.box === undefined || el.hidden === true || floats(el)) return;
    const box: Box = [left + el.box[X]!, top + el.box[Y]!, el.box[W]!, el.box[H]!];
    if (el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined || el.role !== undefined) found.push({ who: el.name, box });
    for (const kid of el.children ?? []) walk(kid, box[X], box[Y]);
  };
  for (const el of out.elements) walk(el, 0, 0);
  return found;
}
const momentOfName = (name: string): { moment: string; family: string } | null => {
  const m = /^(.*)_(computer|ipad|sideways_phone|upright_phone)(_t\d+)?\.json$/.exec(name);
  return m === null ? null : { moment: m[1]!, family: m[2]! };
};
const siblingOf = (screen: string, held: { name: string; file: LayoutFile }) => (moment: string): LayoutFile | null => {
  const tail = held.name.slice(momentOfName(held.name)!.moment.length);
  return layoutsOf(screen).find((h) => h.name === `${moment}${tail}`)?.file ?? null;
};
/** The pieces of the block in a file the door laid: the plate, the caption, the rows; each undefined where it is not laid. */
const blockOf = (out: LayoutFile) => ({
  plate: file.ZOOM_PLATE_NAME === undefined ? undefined : out.elements.find((el) => el.name === file.ZOOM_PLATE_NAME),
  caption: out.elements.find((el) => el.name === file.ZOOM_CAPTION_NAME),
  rows: ROWS.map((_, i) => out.elements.find((el) => el.name === file.zoomName(i))),
});
/** What the order asks of a plate that stands: a painted part of the kit, under the block, holding it by the kit's inset, in the design box, on nothing else. */
function judgePlate(out: LayoutFile, who: string): void {
  const { plate, caption, rows } = blockOf(out);
  expect(plate, `${who}: the plate`).toBeDefined();
  expect(caption, `${who}: the caption`).toBeDefined();
  expect(rows.every((r) => r !== undefined), `${who}: every row`).toBe(true);
  // A piece the kit already holds (no new form drawn): a part of the kit's own list, with a painted picture in the
  // register; none that floats (rules.json `floating_parts`: such a piece is laid over the screen, not in it).
  expect(plate!.part, `${who}: the plate is the door's named part`).toBe(file.ZOOM_PLATE_PART);
  expect(KIT_PARTS, `${who}: a part of the kit's list`).toContain(plate!.part);
  expect(COMMITTED.parts[plate!.part!], `${who}: a painted part of the register`).toBeDefined();
  expect(FLOATS, `${who}: no floating part`).not.toContain(plate!.part);
  // It is a ground alone: it says nothing and takes no press.
  expect([plate!.role, plate!.control, plate!.text, plate!.text_key, plate!.children], `${who}: the plate says nothing and takes no press`).toEqual([undefined, undefined, undefined, undefined, undefined]);
  // It is drawn under the block: laid before the caption and before every row.
  const at = out.elements.indexOf(plate!);
  for (const el of [caption!, ...rows]) expect(at, `${who}: the plate is laid before ${el!.name}`).toBeLessThan(out.elements.indexOf(el!));
  // Wide enough for its caption and rows: each stands in from every edge of the plate by the inset of the kit.
  const inset = kitInset(plate!, out);
  expect(inset, `${who}: the kit names an inset`).toBeGreaterThan(0);
  const p = boxOf(plate!);
  for (const el of [caption!, ...rows]) {
    const b = boxOf(el!);
    expect(b[X] - p[X] >= inset - HAIR && b[Y] - p[Y] >= inset - HAIR && p[X] + p[W] - (b[X] + b[W]) >= inset - HAIR && p[Y] + p[H] - (b[Y] + b[H]) >= inset - HAIR,
      `${who}: ${el!.name} ${JSON.stringify(b)} stands ${inset} in from every edge of the plate ${JSON.stringify(p)}`).toBe(true);
  }
  const d = designBox(out.shape);
  expect(p[X] >= d.x && p[Y] >= d.y && p[X] + p[W] <= d.x + d.width && p[Y] + p[H] <= d.y + d.height, `${who}: the plate inside the design box`).toBe(true);
  const own = [file.ZOOM_CAPTION_NAME, ...ROWS.map((_, i) => file.zoomName(i))];
  expect(worded(out).filter((w) => !own.includes(w.who) && hits(p, w.box)).map((w) => w.who), `${who}: under the plate`).toEqual([]);
}

describe('the review door\'s choice on its plate (O2155): the fresh Title of the play copy in the four windows', () => {
  const made = (window: string): { core: Core; door: Door } => {
    const door = file.reviewDoor();
    return { core: createCore({ window: windowOf(window), seed: SEED, review: door as never }), door };
  };
  for (const window of WINDOWS) {
    it(`${window}: the block stands on a painted part of the kit, which holds its caption and rows by the kit's inset, under them, inside the design box and on nothing else`, () => {
      const { core, door } = made(window);
      const screen = core.screen();
      expect(screen.id).toBe('title');
      const family = core.layout().family;
      const bare = layoutFile('title', screen.moment ?? 'title', family);
      const out = door.lay(bare, screen, (moment) => { try { return layoutFile('title', moment, family); } catch { return null; } });
      judgePlate(out, `${window} (${family})`);
      // In the four windows the plate covers nothing of the rider's picture.
      const plate = boxOf(blockOf(out).plate!);
      expect(out.elements.filter((el) => el.picture !== undefined && el.box !== undefined && hits(plate, boxOf(el))).map((el) => el.name), `${window}: pictures under the plate`).toEqual([]);
      // The file given is not changed.
      expect(bare.elements.some((el) => el.name === file.ZOOM_PLATE_NAME || el.name === file.ZOOM_CAPTION_NAME), `${window}: the carried file is as it was`).toBe(false);
    }, READS_FILES_MS);

    it(`${window}: composed as the page composes it, the plate is painted under the caption, and every row on it takes its press`, () => {
      const { core, door } = made(window);
      const now = composed(core);
      const plates = now.items.map((item, i) => ({ item, i })).filter(({ item }) => item.kind !== 'text' && (item as { piece?: { part: string } }).piece?.part === file.ZOOM_PLATE_PART);
      expect(file.ZOOM_PLATE_PART, 'the door names the plate\'s part').toBeDefined();
      expect(plates.length, `${window}: one item of the plate's part`).toBe(1);
      const caption = now.items.findIndex((item) => item.kind === 'text' && item.text === file.zoomCaption(door.fieldZoom()));
      expect(caption, `${window}: the caption is composed`).toBeGreaterThanOrEqual(0);
      expect(plates[0]!.i, `${window}: the plate is painted before the caption`).toBeLessThan(caption);
      const ground = plates[0]!.item.rect;
      for (const [i] of ROWS.entries()) {
        const row = now.controls.find((c) => c.id === file.zoomControl(i));
        expect(row?.enabled, `${window}: row ${i} takes a press`).toBe(true);
        const hit = row!.hit;
        expect(hit.x >= ground.x - HAIR && hit.y >= ground.y - HAIR && hit.x + hit.width <= ground.x + ground.width + HAIR && hit.y + hit.height <= ground.y + ground.height + HAIR, `${window}: row ${i} is pressed on the plate`).toBe(true);
      }
    }, READS_FILES_MS);

    it(`${window}: the plain game's Title holds no item of the plate's part (the shipped Title does not move)`, () => {
      const plain = composed(makeCore(window));
      expect(file.ZOOM_PLATE_PART, 'the door names the plate\'s part').toBeDefined();
      expect(plain.items.filter((item) => item.kind !== 'text' && (item as { piece?: { part: string } }).piece?.part === file.ZOOM_PLATE_PART).length).toBe(0);
    }, READS_FILES_MS);
  }
});

describe('the review door\'s choice on its plate (O2155): every file of the Title and of Main', () => {
  const laid = file.reviewDoor();
  // The Main a first day meets (a first ride ended, none kept to resume; the moment is the core's own word): the
  // choice stands on it in the four windows, clear of every picture.
  for (const window of WINDOWS) {
    it(`main_menu, ${window}: the Main a first ride that was ended leaves holds the choice, over no picture`, () => {
      const core = createCore({ window: windowOf(window), seed: SEED, review: laid as never });
      // The road of a first day: the first ride, ended from its Pause, and Main from where the end leaves the player
      // (the result's own door where a result stands).
      core.act('menu.title.ride');
      core.step();
      for (const id of ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { core.act(id); core.step(); }
      if (core.screen().id !== 'main_menu') expect(core.act('run.result.main_menu')).toBe('screen');
      const screen = core.screen();
      expect(screen.id).toBe('main_menu');
      const family = core.layout().family;
      const out = laid.lay(layoutFile('main_menu', screen.moment!, family), screen, (other) => { try { return layoutFile('main_menu', other, family); } catch { return null; } });
      const { plate, caption, rows } = blockOf(out);
      expect(caption, `${window}: the caption on ${screen.moment}`).toBeDefined();
      expect(rows.every((r) => r !== undefined), `${window}: every row`).toBe(true);
      const pictures = out.elements.filter((el) => el.picture !== undefined && el.box !== undefined);
      for (const piece of [plate, caption, ...rows]) if (piece !== undefined) expect(pictures.filter((el) => hits(boxOf(piece), boxOf(el))).map((el) => el.name), `${window}: pictures under ${piece.name}`).toEqual([]);
    }, RIDES_LOOP_MS);
  }
  for (const screen of ['title', 'main_menu']) {
    it(`${screen}: where the plate stands it holds the block as the order asks; where the block stands without it, the file is named`, () => {
      const plated: string[] = [], bare: string[] = [], none: string[] = [], tight: string[] = [], overPicture: string[] = [], bareOverPicture: string[] = [], leftOff: string[] = [];
      for (const held of layoutsOf(screen)) {
        const at = momentOfName(held.name);
        if (at === null) continue;
        const out = laid.lay(held.file, { id: screen, moment: at.moment }, siblingOf(screen, held));
        const { plate, caption } = blockOf(out);
        if (caption === undefined) {
          expect(plate, `${held.name}: no plate without its block`).toBeUndefined();
          none.push(held.name);
          // The door stands in the file (its line is laid) and the choice does not: the block was left off.
          if (out.elements.some((el) => el.name === file.REVIEW_NAME)) leftOff.push(held.name);
          continue;
        }
        const pictures = out.elements.filter((el) => el.picture !== undefined && el.box !== undefined);
        if (plate === undefined) {
          bare.push(held.name);
          const words = [caption, ...blockOf(out).rows.filter((r) => r !== undefined)];
          if (words.some((w) => pictures.some((el) => hits(boxOf(w!), boxOf(el))))) bareOverPicture.push(held.name);
          continue;
        }
        judgePlate(out, held.name);
        plated.push(held.name);
        const rows = blockOf(out).rows;
        if (boxOf(rows[0]!)[Y] - (boxOf(caption)[Y] + boxOf(caption)[H]) < HAIR) tight.push(held.name);
        if (pictures.some((el) => hits(boxOf(plate), boxOf(el)))) overPicture.push(held.name);
      }
      console.log(`review door's plate: ${screen}: the block on its plate in ${plated.length} files; the block with no plate in ${bare.length}: ${bare.join(', ')}; no block in ${none.length}; the caption on the rows with no gap in ${tight.length}: ${tight.join(', ')}; the plate over a picture in ${overPicture.length}: ${overPicture.join(', ')}; the block with no plate over a picture in ${bareOverPicture.length}: ${bareOverPicture.join(', ')}; the block left off beside the door's line in ${leftOff.length}: ${leftOff.join(', ')}`);
      expect(plated.length).toBeGreaterThan(0);
      // O2207: where the block is laid, the plate lies over no picture, in every carried file; nor do the words of a block with no plate.
      expect(overPicture, `${screen}: the plate over a picture`).toEqual([]);
      expect(bareOverPicture, `${screen}: the block with no plate over a picture`).toEqual([]);
    }, READS_FILES_MS);
  }
});
