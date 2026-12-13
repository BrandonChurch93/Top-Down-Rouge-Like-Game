// A FILLED SLOT IS TOLD FROM AN EMPTY ONE BY WHAT THE CARRIED FILE LAYS, NOT BY THE STATE (the keeper's row O500,
// what was left of it: `slot | filled`, the one state of the count of tests/ui/kit_lacking.test.ts that the styles
// name and give no look, tests/ui/fit/drawn.ts `no_look`).
// The styles give the state `filled` no look of its own (src/ui/state-look.ts). What a player tells the two
// by is laid by the carried file itself: a filled slot holds its picture and its pips and stands at its whole
// strength; an empty one holds nothing and is dimmed by an opacity of its own, which the composer hands on to the
// painter as the plate's strength (src/ui/compose.ts `walk`). SEEN on stills of 25 files in the four windows
// (tests/ui/stills/slot3.mjs, Dec 13, 2026: the two plates alone differ over the plate's whole box in every one).
// Held here, over every carried file: a filled slot holds something; no filled slot is dimmed; an empty slot is
// dimmed; and as composed in its own window no empty slot's plate is laid at a filled one's strength.
// ONE SCREEN STANDS OUT, by name: the kit's swatch (src/ui/binders/kit_swatch.ts: "a reference sheet [...] no road
// of the game leads to it") lays its empty slots at their whole strength. The carried files are the carry's and
// are not turned here; when the swatch's are dimmed the name goes out of this file.
// No number of the game is typed: the opacity is the carried file's own, read and compared, never named.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { layoutWindow } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { WINDOW_NAMES, windowOf } from '../app/helpers';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';

/** The part and the state of the row. */
const PART = 'slot';
const STATE = 'filled';
/** The screen that stands out: the kit's swatch, which no road of the game leads to. */
const SWATCH = 'kit_swatch';
/** The strength of a thing that nothing dims: the canvas's own whole, not a number of the game. */
const WHOLE = 1;
/** The limit of a test here that composes every carried file holding both kinds of slot: its own, named. */
const COMPOSES_FILES_MS = 240_000;

type Plate = Item & { piece: { part: string; state?: string }; alpha: number };
interface Slot { el: LayoutElement; who: string; strength: number }
interface Read { screen: string; name: string; file: LayoutFile; filled: Slot[]; empty: Slot[] }

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The window of a file's shape: the reference window whose family is the file's. */
const windowFor = (file: LayoutFile) => WINDOWS.map(windowOf).find((win) => layoutWindow(win).family === file.shape)!;
const holds = (el: LayoutElement): boolean => (el.children ?? []).length > 0;

/** The slots of a file: the filled ones (the state), and the empty ones (no state, nothing held), each with the strength its own opacity and its parents' leave it. */
function slotsOf(file: LayoutFile): { filled: Slot[]; empty: Slot[] } {
  const filled: Slot[] = [];
  const empty: Slot[] = [];
  for (const { el, who, outer } of everyElement(file)) {
    if (el.part !== PART) continue;
    const strength = [...outer, el].reduce((s, one) => s * (one.opacity ?? WHOLE), WHOLE);
    if (el.state === STATE) filled.push({ el, who, strength });
    else if (el.state === undefined && !holds(el)) empty.push({ el, who, strength });
  }
  return { filled, empty };
}

let read: Read[] | null = null;
/** Every carried file that holds a filled or an empty slot. */
function carried(): Read[] {
  read ??= screenFolders().flatMap((screen) => layoutsOf(screen)
    .filter(({ file }) => Array.isArray(file.elements))
    .map(({ name, file }) => ({ screen, name, file, ...slotsOf(file) }))
    .filter((one) => one.filled.length > 0 || one.empty.length > 0));
  return read;
}

/** The faults of a file's slots as the file lays them, each named. */
const bare = (one: { filled: Slot[] }): string[] => one.filled.filter(({ el }) => !holds(el)).map(({ who }) => who);
const dimmed = (one: { filled: Slot[] }): string[] => one.filled.filter(({ strength }) => strength < WHOLE).map(({ who }) => who);
const strong = (one: { empty: Slot[] }): string[] => one.empty.filter(({ strength }) => !(strength < WHOLE)).map(({ who }) => who);

/** A file as composed in its own window: the plates of its slots in no state, those laid weaker than every filled slot's plate and those not. */
function composedPlates(file: LayoutFile): { full: number; weaker: number; whole: number } {
  const win = windowFor(file);
  const made = compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
  const plates = made.items.filter((item): item is Plate => 'piece' in item && item.piece !== undefined && item.piece.part === PART);
  const full = plates.filter((item) => item.piece.state === STATE);
  const least = Math.min(...full.map((item) => item.alpha));
  const stateless = plates.filter((item) => item.piece.state === undefined);
  const weaker = stateless.filter((item) => item.alpha < least).length;
  return { full: full.length, weaker, whole: stateless.length - weaker };
}

/**
 * The fault of a file as composed in its own window, or null. A pane lays nothing of what it hides (a list that
 * scrolls), so fewer plates than slots may be laid, never more: the plates in no state laid weaker than every
 * filled one are no more than the file's empty slots, and those laid at a filled one's strength are no more than
 * its slots in no state that hold something.
 */
function composedFault(file: LayoutFile): string | null {
  const { full, weaker, whole } = composedPlates(file);
  if (full === 0) return 'no plate of a filled slot is laid';
  const empty = slotsOf(file).empty.length;
  const holding = everyElement(file).filter(({ el }) => el.part === PART && el.state === undefined && holds(el)).length;
  if (whole > holding) return `${whole} plates in no state laid at a filled slot's strength, ${holding} slots in no state that hold something`;
  return weaker > empty ? `${weaker} plates laid weaker than every filled one, ${empty} empty slots in the file` : null;
}

/**
 * Files as composed, each in its own window: those that lay no empty slot's plate weaker than every filled
 * one's, by name; and of the others, how many lay every empty slot, how many fewer, and the plates in all.
 */
function weakerLaid(files: readonly { label: string; file: LayoutFile }[]): { none: string[]; every: number; fewer: number; plates: number } {
  const told = { none: [] as string[], every: 0, fewer: 0, plates: 0 };
  for (const { label, file } of files) {
    const { weaker } = composedPlates(file);
    told.plates += weaker;
    if (weaker === slotsOf(file).empty.length) told.every += 1;
    else if (weaker > 0) told.fewer += 1;
    else told.none.push(label);
  }
  return told;
}

/** A copy of a file with its first slot of a kind turned, or with every one of them (`all`). */
function turned(file: LayoutFile, pick: (el: LayoutElement) => boolean, turn: (el: LayoutElement) => void, all = false): LayoutFile {
  const copy = JSON.parse(JSON.stringify(file)) as LayoutFile;
  const found = everyElement(copy).filter(({ el }) => el.part === PART && pick(el));
  if (found.length === 0) throw new Error('The file holds no such slot.');
  for (const { el } of all ? found : found.slice(0, [file].length)) turn(el);
  return copy;
}
const isFilled = (el: LayoutElement): boolean => el.state === STATE;
const isEmpty = (el: LayoutElement): boolean => el.state === undefined && !holds(el);
/** The first carried file, off the swatch, that holds both kinds: the ground of the made cases. */
const both = (): Read => {
  const found = carried().find((one) => one.screen !== SWATCH && one.filled.length > 0 && one.empty.length > 0);
  if (found === undefined) throw new Error('No carried file holds a filled slot and an empty one.');
  return found;
};

describe('a filled slot is told from an empty one by what the carried file lays, not by the state (row O500)', () => {
  beforeAll(async () => { await widths(); });

  it('the carried files hold filled slots and empty ones, and files that hold both', () => {
    const files = carried();
    const counts = { files: files.length, filled: 0, empty: 0, both: 0 };
    for (const one of files) {
      counts.filled += one.filled.length;
      counts.empty += one.empty.length;
      if (one.filled.length > 0 && one.empty.length > 0) counts.both += 1;
    }
    console.log(`paint-slot-empty: ${counts.files} carried files hold a filled or an empty slot; ${counts.filled} filled, ${counts.empty} empty; ${counts.both} files hold both`);
    expect([counts.filled > 0, counts.empty > 0, counts.both > 0]).toEqual([true, true, true]);
  });

  it('every filled slot holds something', () => {
    expect(carried().flatMap((one) => bare(one).map((who) => `${one.screen}/${one.name}: ${who}`))).toEqual([]);
  });

  it('no filled slot is dimmed, by an opacity of its own or of a parent', () => {
    expect(carried().flatMap((one) => dimmed(one).map((who) => `${one.screen}/${one.name}: ${who}`))).toEqual([]);
  });

  it('every empty slot is dimmed by an opacity, on every screen but the kit\'s swatch', () => {
    const screens = [...new Set(carried().filter((one) => strong(one).length > 0).map((one) => one.screen))];
    expect(screens).toEqual([SWATCH]);
  });

  it('as composed in its own window, no empty slot\'s plate is laid at a filled slot\'s strength, in every file off the swatch that holds both', () => {
    const files = carried().filter((one) => one.screen !== SWATCH && one.filled.length > 0 && one.empty.length > 0);
    const faults = files.flatMap((one) => { const fault = composedFault(one.file); return fault === null ? [] : [`${one.screen}/${one.name}: ${fault}`]; });
    console.log(`paint-slot-empty: ${files.length} files composed, each in its own window; ${faults.length} with a fault`);
    expect(faults).toEqual([]);
  }, COMPOSES_FILES_MS);

  it('as composed in its own window, every such file lays the plate of an empty slot, weaker than every filled one\'s', () => {
    const files = carried().filter((one) => one.screen !== SWATCH && one.filled.length > 0 && one.empty.length > 0);
    const told = weakerLaid(files.map((one) => ({ label: `${one.screen}/${one.name}`, file: one.file })));
    console.log(`paint-slot-empty: ${tally({ files: files.length, 'with every empty slot laid': told.every, 'with fewer laid': told.fewer, plates: told.plates })}; with none laid ${told.none.length}`);
    expect(told.none).toEqual([]);
  }, COMPOSES_FILES_MS);

  it('a made file whose filled slot holds nothing is named', () => {
    const made = turned(both().file, isFilled, (el) => { delete el.children; });
    expect(bare(slotsOf(made))).toHaveLength(bare(slotsOf(both().file)).length + [made].length);
  });

  it('a made file whose filled slot takes the empty one\'s opacity is named', () => {
    const { file, empty } = both();
    const made = turned(file, isFilled, (el) => { el.opacity = empty[0]!.el.opacity!; });
    expect(dimmed(slotsOf(made))).toHaveLength(dimmed(slotsOf(file)).length + [made].length);
  });

  it('a made file whose empty slot lost its opacity is named', () => {
    const made = turned(both().file, isEmpty, (el) => { delete el.opacity; });
    expect(strong(slotsOf(made))).toHaveLength(strong(slotsOf(both().file)).length + [made].length);
  });

  it('a made file whose empty slot lost its opacity is named as composed, and the file as carried is not', () => {
    const { file } = both();
    const made = turned(file, isEmpty, (el) => { delete el.opacity; });
    expect([composedFault(file), composedFault(made) === null]).toEqual([null, false]);
  });

  it('a made file whose every empty slot lost its opacity is named as laying none, and the file as carried is not', () => {
    const { file } = both();
    const made = turned(file, isEmpty, (el) => { delete el.opacity; }, true);
    const [CARRIED, MADE] = ['as carried', 'made'];
    expect(weakerLaid([{ label: CARRIED, file }, { label: MADE, file: made }]).none).toEqual([MADE]);
  });
});
