/**
 * THE TITLE'S RIDER AS THE GAME LAYS HIM, MEASURED IN THE FOUR JUDGED WINDOWS (work/OWED.md O1615, a row of the
 * kit's builder lent to the sheets' builder: his yes of Dec 10, 2026, 9:54 AM MT, "O1615 is lent to you as a test
 * that MEASURES, a new file in tests/world/sheets, none of mine or of src touched"; the keeper's pairing of
 * 8:58 AM MT by the lead's order).
 *
 * The row, in the lead's words of Dec 5, 2026, 10:34 AM MT: "the rider hangs clear of the ground over the mist,
 * his hooves about 40 px above the bank, and he is drawn coarser than the painting behind him". Since then the
 * knight's painter painted a rider for the Title on ground of his own (assets-src/rider/title/rider.png, a
 * WORKING PICTURE, NOT APPROVED) and wrote where he stands in each family's painting, in shares of the painting
 * (assets-src/rider/title/rider.json `on_painting`); the kit bound it as the row `art.title.rider` (KIT 122).
 * What those two hold of it is the record against the files (tests/world/rider/title-rider.test.ts, by sums of
 * its own) and the bind (tests/world/kit/ui_kit.rider.test.ts). Neither reads what the page draws.
 *
 * HERE THE GAME'S OWN CODE LAYS HIM: every carried file that holds his layer (src/app/title-art.ts `RIDER_AT`)
 * is given its paintings as the page gives them (`withPaintings`), composed in its family's judged window
 * (config/showcase.json `windows`; src/ui/window-rule.ts; src/ui/compose.ts) and its two pictures laid by the
 * kit's register as served (public/assets/ui/kit/register.json; src/ui/kit-register.ts `lay`). From that, in px
 * of the window:
 *   HOW COARSE: the px of the window one px of his picture is drawn on, and the same of the painting behind him;
 *   WHERE HE STANDS: the line of his foot, his middle, his height and the lowest row of his paint, as shares of
 *   the painting as it lies in the window, against the place the hand's record names for that family.
 *
 * WHAT HELD BEFORE THE PIN, and is held: he is drawn at no more than his own px and no coarser than the painting
 * behind him in every file; at the Title's first moment of each window, the file the hand read his place on, he
 * stands on that place to less than a px.
 * WHAT DID NOT, MEASURED by the sheets' builder at ab47e34b (this file as he wrote it, the two clauses `it.fails`
 * with their rows in tests/tools/skips.list.ts): in the other files his layer's box stands higher or lower than in
 * the first moment, so he stood off the one place of the painting he was painted for, over its ground or sunk in
 * it (336 files of 381); and where he was laid lowest the window's edge cut the last rows of his paint.
 * THE PIN (the screens' app builder's word of Dec 9, 2026, 3:44 PM MT: "the rider is pinned to the PAINTING", one
 * place a window, laid in src/app/title-art.ts; work/reports/screens_app_builder.md, title.101; lent to floor
 * reader 6 by his mail of Dec 10, 2026, 10:34 AM MT) makes the two plain clauses: red without it, by this file
 * laid first.
 *
 * NO LOOK IS JUDGED HERE: whether the place of the record is the right place for him is a look, Brandon's.
 * No number of the game is typed: sizes, shares, windows and names are read from the files named above.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { RIDER_AT, RIDER_ROW, paintingOf, withPaintings } from '../../../src/app/title-art';
import type { WindowSpec } from '../../../src/core/window';
import { compose } from '../../../src/ui/compose';
import { lay, readRegister } from '../../../src/ui/kit-register';
import type { LayoutFile } from '../../../src/ui/layouts';
import { layoutWindow, referenceWindow } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { layoutsOf, screenFolders } from '../../ui/fit/walk';

/**
 * The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file
 * composes every carried file that holds the layer and decodes one picture. MEASURED alone on this machine,
 * Dec 10, 2026: the file whole in 3 s; the limit is many times that. A limit of the machine's time, not an
 * expect of the game.
 */
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });
/** How near counts as the same place: a px of the window. The test's own measure, not a number of the game. */
const NEAR_PX = 1;

const ROOT = join(__dirname, '..', '..', '..');
const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8');
const RECORD = 'assets-src/rider/title/rider.json';
const REGISTER = 'public/assets/ui/kit/register.json';
const WINDOWS = 'config/showcase.json';
const LAYOUTS = 'src/ui/layouts';

/** Where he stands in one family's painting by the hand's record: shares of that painting (`foot_middle` of its width, the rest of its height). */
interface Place { layout: string; foot_line: number; foot_middle: number; height: number; hooves: number }
interface Rec { file: string; size: [number, number]; on_painting: Record<string, Place>; picks: { ALPHA_FLOOR: number } }
const rec = JSON.parse(read(RECORD)) as Rec;
const { register, faults: registerFaults } = readRegister(JSON.parse(read(REGISTER)));
const riderRow = register.parts[RIDER_ROW];
const NO_SIDES = { left: [].length, top: [].length, right: [].length, bottom: [].length };
const bleed = riderRow?.bleed ?? NO_SIDES;

/** The lowest row of his picture that holds paint (an alpha over the hand's own floor), counted from its top; the picture's size. */
const picture = decodePng(readFileSync(join(ROOT, rec.file)), rec.file) as { width: number; height: number; data: Uint8Array };
const RGBA = ['r', 'g', 'b', 'a'].length;
const paintOn = (y: number): boolean => { for (let x = 0; x < picture.width; x++) if (picture.data[(y * picture.width + x) * RGBA + RGBA - 1]! > rec.picks.ALPHA_FLOOR) return true; return false; };
let lowestPaint = picture.height - 1;
while (lowestPaint > 0 && !paintOn(lowestPaint)) lowestPaint--;

/** The four judged windows by their names, each as the reference window it is. */
const judged = Object.entries((JSON.parse(read(WINDOWS)) as { windows: Record<string, unknown> }).windows)
  .filter((entry): entry is [string, { width: number; height: number }] => typeof entry[1] === 'object' && entry[1] !== null && 'width' in entry[1] && 'height' in entry[1])
  .map(([name, size]) => referenceWindow(name, size));

/** How he stands in one file, as the game lays him in one window: px of the window, and shares of the painting as it lies there. */
interface Standing {
  /** Px of the window one px of his picture is drawn on, and one px of the painting behind him. */
  scale: number; behind: number;
  /** Shares of the painting as laid: the line of his foot, the lowest row of his paint, his height (of its height); his middle (of its width). */
  foot: number; hooves: number; height: number; middle: number;
  /** The painting as it lies in the window, and how far the window shows past its edge at the worst side (0 or less: covered). */
  painting: { width: number; height: number }; bare: number;
  /** How far the lowest row of his paint lies past the window's lower edge, and his picture's sides past its sides (0 or less: inside). */
  under: number; beside: number;
}

/** Lay a file as the page does and measure him; a string where the game does not lay the two pictures whole. */
function standing(file: LayoutFile, win: WindowSpec): Standing | string {
  const laidFile = withPaintings(file, (part) => register.parts[part] !== undefined);
  const { items } = compose(laidFile, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
  const laidOf = (part: string): { x: number; y: number; width: number; height: number } | string => {
    const item = items.find((i) => i.kind !== 'text' && i.piece?.part === part);
    if (item === undefined || item.kind === 'text' || item.piece === undefined) return `${part} is not told to the painter`;
    const laid = lay(register, item.piece, item.rect);
    return laid.kind === 'whole' ? laid : `${part} is laid as ${laid.kind}, not whole`;
  };
  const row = register.parts[RIDER_ROW];
  const ground = register.parts[paintingOf(file.shape)];
  if (row === undefined || ground === undefined) return 'the register holds no row of him or of his painting';
  const him = laidOf(RIDER_ROW);
  const art = laidOf(paintingOf(file.shape));
  if (typeof him === 'string') return him;
  if (typeof art === 'string') return art;
  const scale = him.width / row.size[0];
  const footY = him.y + (row.size[1] - bleed.bottom) * scale;
  const paintY = him.y + (lowestPaint + 1) * scale;
  const middleX = him.x + (bleed.left + (row.size[0] - bleed.left - bleed.right) / 2) * scale;
  return {
    scale,
    behind: art.width / ground.size[0],
    foot: (footY - art.y) / art.height,
    hooves: (paintY - art.y) / art.height,
    height: ((row.size[1] - bleed.top - bleed.bottom) * scale) / art.height,
    middle: (middleX - art.x) / art.width,
    painting: { width: art.width, height: art.height },
    bare: Math.max(art.x, art.y, win.width - (art.x + art.width), win.height - (art.y + art.height)),
    under: paintY - win.height,
    beside: Math.max(-him.x, him.x + him.width - win.width),
  };
}

/** How far he stands from the place of the record, in px of the window: the worst of the four measures. */
const offPlace = (s: Standing, place: Place): number => Math.max(
  Math.abs(s.foot - place.foot_line) * s.painting.height,
  Math.abs(s.hooves - place.hooves) * s.painting.height,
  Math.abs(s.height - place.height) * s.painting.height,
  Math.abs(s.middle - place.foot_middle) * s.painting.width,
);
/** The judge: what is wrong with a standing, in words; none where nothing is. */
function faultsOf(s: Standing, place: Place): string[] {
  const out: string[] = [];
  if (s.scale > 1) out.push('COARSE: he is drawn larger than he is painted');
  if (s.scale > s.behind) out.push('COARSER THAN THE PAINTING: a px of his is drawn larger than a px of the painting behind him');
  if (s.bare >= NEAR_PX) out.push('BARE: the painting behind him leaves the window bare at an edge');
  if (offPlace(s, place) >= NEAR_PX) out.push('OFF HIS PLACE: he does not stand where the hand\'s record places him in the painting');
  if (s.under > 0 || s.beside > 0) out.push('CUT: the window\'s edge cuts his paint');
  return out;
}
const only = (kind: string) => (fault: string): boolean => fault.startsWith(kind);

/** Every carried file that holds his layer, with the judged window of its family; and how the game lays him there. */
const held = screenFolders().flatMap((screen) => layoutsOf(screen)
  .filter(({ file }) => file.elements.some((el) => el.name === RIDER_AT))
  .map(({ name, file }) => ({ path: `${LAYOUTS}/${screen}/${name}`, file, win: judged.find((win) => layoutWindow(win).family === file.shape) })));
const measured = held.flatMap(({ path, file, win }) => (win === undefined ? [] : [{ path, family: file.shape, at: standing(file, win) }]));
const stood = measured.flatMap((m) => (typeof m.at === 'string' ? [] : [{ path: m.path, family: m.family, at: m.at, place: rec.on_painting[m.family] }]));
const judgedFaults = (kind: string): string[] => stood.flatMap(({ path, at, place }) => (place === undefined ? [`${path}: the record names no place for its family`] : faultsOf(at, place).filter(only(kind)).map((fault) => `${path}: ${fault}`)));
/** The files the hand read his place on: the Title's first moment of each family, by the record's own word. */
const firstMoments = new Set(Object.values(rec.on_painting).map((place) => place.layout));

describe('the Title\'s rider as the game lays him in the four judged windows (O1615)', () => {
  it('the judged windows are one of each family, the record names a place in each, and the served register reads without a fault', () => {
    expect(registerFaults).toEqual([]);
    expect(riderRow?.size).toEqual(rec.size);
    expect([picture.width, picture.height]).toEqual(rec.size);
    const families = judged.map((win) => layoutWindow(win).family).sort();
    expect(families.length).toBeGreaterThan(0);
    expect(new Set(families).size).toBe(families.length);
    expect(Object.keys(rec.on_painting).sort()).toEqual(families);
  });

  it('in every carried file that holds his layer the game lays him and his family\'s painting whole, by the kit\'s rows', () => {
    expect(held.length).toBeGreaterThan(0);
    expect(held.filter(({ win }) => win === undefined).map(({ path }) => path)).toEqual([]);
    expect(measured.flatMap((m) => (typeof m.at === 'string' ? [`${m.path}: ${m.at}`] : []))).toEqual([]);
    for (const family of Object.keys(rec.on_painting)) expect(stood.some((m) => m.family === family), family).toBe(true);
  });

  it('he is drawn at no more than his own px in every one of them', () => {
    expect(judgedFaults('COARSE:')).toEqual([]);
  });

  it('he is drawn no coarser than the painting behind him in every one of them', () => {
    expect(judgedFaults('COARSER THAN THE PAINTING')).toEqual([]);
  });

  it('the painting behind him covers its window to less than a px in every one of them', () => {
    expect(judgedFaults('BARE')).toEqual([]);
  });

  it('at the Title\'s first moment of each window, the file the hand read his place on, he stands on the record\'s place to less than a px, his paint whole in the window', () => {
    const first = stood.filter(({ path }) => firstMoments.has(path));
    expect(first.map(({ path }) => path).sort()).toEqual([...firstMoments].sort());
    for (const { path, at, place } of first) expect(faultsOf(at, place!), path).toEqual([]);
  });

  it('THE PIN (the screens app builder, title.101): in EVERY carried file he stands on the one place of the painting the record names', () => {
    expect(judgedFaults('OFF HIS PLACE')).toEqual([]);
  });

  it('THE PIN: in no carried file does the edge of the window cut his paint', () => {
    expect(judgedFaults('CUT')).toEqual([]);
  });
});

describe('THE RULE BITES: the judge on standings changed by hand', () => {
  const first = stood.find(({ path }) => firstMoments.has(path))!;
  const judge = (change: Partial<Standing>): string[] => faultsOf({ ...first.at, ...change }, first.place!);

  it('names nothing on the standing as measured', () => {
    expect(judge({})).toEqual([]);
  });
  it('names a rider drawn larger than he is painted', () => {
    expect(judge({ scale: 1 + first.at.scale }).some(only('COARSE:'))).toBe(true);
  });
  it('names a rider drawn coarser than the painting behind him', () => {
    expect(judge({ behind: first.at.scale / (1 + first.at.scale) }).some(only('COARSER THAN THE PAINTING'))).toBe(true);
  });
  it('names a painting that leaves the window bare', () => {
    expect(judge({ bare: NEAR_PX }).some(only('BARE'))).toBe(true);
  });
  it('names a rider lifted off his place by his own height, and one set two px aside', () => {
    expect(judge({ foot: first.at.foot - first.at.height, hooves: first.at.hooves - first.at.height }).some(only('OFF HIS PLACE'))).toBe(true);
    expect(judge({ middle: first.at.middle + (NEAR_PX + NEAR_PX) / first.at.painting.width }).some(only('OFF HIS PLACE'))).toBe(true);
  });
  it('names paint that lies past the window\'s edge', () => {
    expect(judge({ under: NEAR_PX }).some(only('CUT'))).toBe(true);
    expect(judge({ beside: NEAR_PX }).some(only('CUT'))).toBe(true);
  });
});
