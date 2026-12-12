// A CAP THAT STANDS AT A FILE'S OWN LEVEL BEARS THE LETTERS OF THE DEVICE HELD
// (floor reader 2's rows O3154 to O3158 of the keeper's list, the rest of them; found on Dec 11, 2026 by
// tests/app/menu-caps-follow-the-device.test.ts and tests/app/legend-caps-follow-the-device.test.ts run with the
// data's builder's moments of each device laid beside: a PlayStation's and a Nintendo's controller drew `LB`,
// `RB` over the Pause's tabs and `LT`, `RT` beside the plinth of the Loadout and the Outfitter).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.254 and its table l.256 to l.266: Previous tab is `Q`, `LB`,
// `L1`, `L`; Next tab `E`, `RB`, `R1`, `R`; Turn plinth left `[`, `LT`, `L2`, `ZL`; Turn plinth right `]`,
// `RT`, `R2`, `ZR`. LEAD-RULINGS.md LR402.
//
// WHAT STOOD: the screen's one line after its binder (src/ui/device-caps.ts `bindScreenCaps`) wrote the app's
// letters on the caps of every HOLDER of caps, an element with a cap among its children. The two caps of the
// tabs and the two caps of the turn are children of no element: the composed files lay them at their own
// level, beside the tabs and beside the plinth. They kept the letters of the file, the Xbox's.
//
// WHAT IS HELD HERE, with no app, on every carried file of every screen that lays a cap at its own level:
//   1. the files are read: caps of the tabs and pairs of caps of the turn stand at a file's own level, of one
//      device a file;
//   2. the rows the turn's caps say are the app's two ways of the turn, the left one first;
//   3. a cap of a tab bears the letters the app says of its row, the row its name tells;
//   4. of the two caps of the turn the one that stands to the left bears the letters of the turn to the left,
//      the other of the turn to the right;
//   5. a row the player emptied shows no cap;
//   6. with no word of the app, and with a word that names no row of these, the file stands as laid.
// No word of the game and no number of it is typed: letters, parts, names and boxes are read from the files.
import './fit/limit-files';
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ROW, TURN_WAYS } from '../../src/app/inputs/keyboard';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import * as caps from '../../src/ui/device-caps';
import { DEVICE_PARTS } from '../../src/ui/device-caps';
import type { DeviceCaps } from '../../src/ui/device-caps';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { carried } from './binders/g2-kit';
import { READS_FILES_MS } from './fit/patience';

const bindScreenCaps = caps.bindScreenCaps;
/** The rows the turn's caps say, as the program names them: undefined before the cure. */
const TURN_ROWS = (caps as unknown as { TURN_ROWS?: readonly string[] }).TURN_ROWS;

const NONE = 0, ONE = 1, X = 0;
/** How a cap of a tab is named, and how a cap of the turn (the composed files' own names). */
const TAB_CAP = 'cap ', TURN_CAP = 'turn cap ';
const TABS = [ROW.previousTab, ROW.nextTab] as const;
const TURNS = TURN_WAYS.map((way) => way.action);
/** Letters no file bears, a row its own. */
const marked = (row: string): string => `marked ${row}`;
const WORDS: Record<string, readonly string[]> = Object.fromEntries([...TABS, ...TURNS].map((row) => [row, [marked(row)]]));

const DEVICES = Object.keys(DEVICE_PARTS) as DeviceCaps['by'][];
const isCap = (el: LayoutElement): boolean => typeof el.text === 'string' && el.part !== undefined && KEY_CAPS.some((begin) => el.part!.startsWith(begin));
const deviceOf = (cap: LayoutElement): DeviceCaps['by'] => DEVICES.find((by) => cap.part!.startsWith(DEVICE_PARTS[by]))!;
const rowOfTab = (cap: LayoutElement): string => cap.name.slice(TAB_CAP.length).split(' ').join('_');
const isTab = (cap: LayoutElement): boolean => cap.name.startsWith(TAB_CAP) && (TABS as readonly string[]).includes(rowOfTab(cap));
const isTurn = (cap: LayoutElement): boolean => cap.name.startsWith(TURN_CAP);
const ui = (of: DeviceCaps | null): RunUi => (of === null ? {} : { deviceCaps: of }) as unknown as RunUi;
const said = (by: DeviceCaps['by'], words: Record<string, readonly string[]>): DeviceCaps => ({ by, words, back: null, confirm: null });

/** Every carried file that lays a cap at its own level, with where it stands. */
const SCREENS = readdirSync(new URL('../../src/ui/layouts/', import.meta.url), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
const FILES = SCREENS.flatMap((screen) => carried(screen).map((of) => ({ where: `${screen}/${of.name}`, elements: of.file.elements })))
  .filter((of) => Array.isArray(of.elements) && of.elements.some(isCap));
/** The caps at a file's own level, of a copy of it bound by the screen's one line under `words` said of the file's own device (null: no word of the app). */
function boundCaps(elements: LayoutElement[], words: Record<string, readonly string[]> | null): { all: LayoutElement[]; caps: LayoutElement[] } {
  const all = structuredClone(elements);
  bindScreenCaps(all, { ui: ui(words === null ? null : said(deviceOf(all.find(isCap)!), words)) });
  return { all, caps: all.filter(isCap) };
}
/** The two caps of the turn of a file's own level, the left one first. */
const turnPair = (level: LayoutElement[]): LayoutElement[] => level.filter(isTurn).sort((a, b) => a.box![X]! - b.box![X]!);

describe('1. the files are read', () => {
  it('caps of the tabs and pairs of caps of the turn stand at a file\'s own level, of one device a file, and no other cap does', () => {
    expect(FILES.filter((of) => of.elements.some((el) => isCap(el) && isTab(el))).length, 'files with a cap of a tab').toBeGreaterThan(NONE);
    expect(FILES.filter((of) => of.elements.some((el) => isCap(el) && isTurn(el))).length, 'files with a cap of the turn').toBeGreaterThan(NONE);
    const faults: string[] = [];
    for (const of of FILES) {
      const level = of.elements.filter(isCap);
      if (new Set(level.map(deviceOf)).size !== ONE) faults.push(`${of.where}: caps of ${new Set(level.map(deviceOf)).size} devices`);
      if (level.some((cap) => !isTab(cap) && !isTurn(cap))) faults.push(`${of.where}: ${level.filter((cap) => !isTab(cap) && !isTurn(cap)).map((cap) => cap.name).join(', ')}`);
      if (level.some(isTurn) && turnPair(level).length !== TURNS.length) faults.push(`${of.where}: ${turnPair(level).length} caps of the turn`);
      if (level.some((cap) => cap.box === undefined)) faults.push(`${of.where}: a cap with no box`);
    }
    expect(faults).toEqual([]);
  }, READS_FILES_MS);
});

describe('2. the rows of the turn', () => {
  it('the rows the turn\'s caps say are the app\'s two ways of the turn, the left one first', () => {
    expect(TURN_ROWS).toEqual(TURNS);
    expect(TURN_WAYS.map((way) => way.step)).toEqual(TURN_WAYS.map((way) => way.step).sort((a, b) => a - b));
  }, READS_FILES_MS);
});

describe('3. a cap of a tab', () => {
  it('bears the letters the app says of its row, in every carried file that lays one at its own level', () => {
    const faults: string[] = [];
    for (const of of FILES) for (const cap of boundCaps(of.elements, WORDS).caps.filter(isTab)) if (cap.text !== marked(rowOfTab(cap)) || cap.hidden === true) faults.push(`${of.where}: ${cap.name} bears ${cap.text}`);
    expect(faults).toEqual([]);
  }, READS_FILES_MS);
});

describe('4. the two caps of the turn', () => {
  it('the one that stands to the left bears the letters of the turn to the left, the other of the turn to the right, in every carried file that lays them', () => {
    const faults: string[] = [];
    for (const of of FILES) {
      const pair = turnPair(boundCaps(of.elements, WORDS).caps);
      pair.forEach((cap, at) => { if (cap.text !== marked(TURNS[at]!) || cap.hidden === true) faults.push(`${of.where}: ${cap.name} bears ${cap.text}`); });
    }
    expect(faults).toEqual([]);
  }, READS_FILES_MS);
});

describe('5. a row the player emptied', () => {
  it('shows no cap: of a tab and of the turn, in every carried file', () => {
    const emptied: Record<string, readonly string[]> = Object.fromEntries(Object.keys(WORDS).map((row) => [row, []]));
    const faults: string[] = [];
    for (const of of FILES) for (const cap of boundCaps(of.elements, emptied).caps) if (cap.hidden !== true) faults.push(`${of.where}: ${cap.name} is drawn`);
    expect(faults).toEqual([]);
  }, READS_FILES_MS);
});

describe('6. the file stands as laid', () => {
  it('with no word of the app, and with a word that names no row of these', () => {
    const faults: string[] = [];
    for (const of of FILES) for (const words of [null, {}]) if (JSON.stringify(boundCaps(of.elements, words).all) !== JSON.stringify(of.elements)) faults.push(`${of.where}: moved, ${words === null ? 'no word' : 'no row'}`);
    expect(faults).toEqual([]);
  }, READS_FILES_MS);
});
