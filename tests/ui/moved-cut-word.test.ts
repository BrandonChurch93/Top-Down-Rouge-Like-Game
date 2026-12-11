// A WORD CUT BY ITS WINDOW AND THEN MOVED UP OR DOWN BY A LATER PASS TAKES ITS CUT WITH IT (work/OWED.md O2184,
// found by the third screens' helper: "a word cut by its list and then moved up or down by a later pass keeps
// its cut where it was (seen 9 px apart, defeat_weapon_revealed, sideways phone, Text 150, on a cure of mine
// that is not in the sha)").
// The composer cuts a word by the window it stands in (src/ui/compose.ts `cut`: the word keeps its box, `rect`,
// and carries the part of it in sight, `clip`); after everything is laid the pass of the capitals on plates
// (src/ui/strip-words.ts `capsOnPlates`) moves words up and down on their plates. The rule of a word so moved
// is that pass's own, written at its `shift`: "an edge the pane does not cut moves with the box, an edge it
// cuts stays the pane's. A word that would so leave the pane is not moved."
// WHAT IS MEASURED:
//   (1) on things made here, one clause for each way the pass moves a word's box up or down: the name of two
//       lines on a tall plate, the boss's name of two lines on its plate, the two words of a block on a button,
//       the same block where it closes from below for its tail, the label and the figure of a stat's plate, the cells of a stat's plate, the word of a key cap on the
//       line of its legend. In each the word carries a part in sight whose foot a pane cut; after the pass the
//       part's top must stand on the box's top, where it stood, and its foot must be the pane's still. And the
//       box itself must stand exactly where the same word with no cut stands (the words' middles are judged on
//       the boxes: the lead's rule of Dec 7, 2026).
//   (2) over every carried file, composed in its own window at its own Text size by the composer itself: every
//       word that carries a part in sight and that one of the composer's late passes moves keeps the same rule.
// No file of the game is written and no number of the game is typed: the sizes of the made things are the
// build's own, the names of the kit's parts are read from src/ui/tail-plates.json.
import './fit/limit-files';
import { describe, expect, it, vi } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { LINE_HEIGHT } from '../../src/ui/own-words';
import { capsOnPlates } from '../../src/ui/strip-words';
import type { PlateWords } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutsOf, screenFolders } from './fit/walk';

/**
 * The time limit of a clause on made things, in the machine's milliseconds (the screens app builder's brief of
 * Dec 10, 2026, 2:01 AM MT: "60,000 ms at least where it reads a carried file or a pack"). PICK (no line of the
 * plan): the least the brief names. A limit of the clock only.
 */
const MADE_MS = 60_000;
/**
 * The time limit of the clause that composes every carried file (MEASURED here on four cores, Dec 10, 2026: the
 * walk took under 30 s; tests/ui/fit/patience.ts allows a walk eight times its loaded time and no less than
 * 60,000; tests/ui/stacked-words.test.ts gives the same walk the same limit). PICK (no line of the plan).
 */
const CARRIED_MS = 480_000;

type Text = Item & { kind: 'text' };
type Thing = Exclude<Item, { kind: 'text' }>;
interface Rect { x: number; y: number; width: number; height: number }
interface Stood { rect: Rect; clip: Rect | undefined }
interface Moved { where: string; pass: string; text: string; was: Stood; now: Stood }

/** The words that carried a part in sight and that a late pass of the composer moved, as the passes left them. */
const moved: Moved[] = [];
let where = '';

vi.mock('../../src/ui/strip-words', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/ui/strip-words')>();
  const stoodOf = (it: Item): Stood => ({ rect: { ...it.rect }, clip: it.clip === undefined ? undefined : { ...it.clip } });
  // A pass, watched: where each word with a part in sight stood before it, and where after.
  const watched = <A extends unknown[], R>(pass: string, run: (items: Item[], ...rest: A) => R) => (items: Item[], ...rest: A): R => {
    const before = new Map(items.filter((it) => it.kind === 'text' && it.clip !== undefined).map((it) => [it, stoodOf(it)]));
    const out = run(items, ...rest);
    for (const [it, was] of before) {
      const now = stoodOf(it);
      if (now.rect.x !== was.rect.x || now.rect.y !== was.rect.y || now.rect.width !== was.rect.width || now.rect.height !== was.rect.height) moved.push({ where, pass, text: it.kind === 'text' ? it.text : '', was, now });
    }
    return out;
  };
  return { ...real, capsOnPlates: watched('capsOnPlates', real.capsOnPlates), capRooms: watched('capRooms', real.capRooms), besideInk: watched('besideInk', real.besideInk), besideRows: watched('besideRows', real.besideRows) };
});

/** A hair of a pixel: what a sum of floats may lose, not a number of the game. */
const HAIR = 1e-6;
const HALF = 2;
const near = (a: number, b: number): boolean => Math.abs(a - b) <= HAIR;

/**
 * What a word moved up or down fails of the rule, in words; null where it keeps it. The rule (`shift`): an edge
 * of the part in sight that stood on the box's edge moves with the box; an edge a pane cut stays the pane's, or
 * the box's where the box's edge has passed it; across nothing changes.
 */
function fault(was: Stood, now: Stood): string | null {
  if (was.clip === undefined) return null;
  if (now.clip === undefined) return 'the part in sight is lost';
  const [r, c] = [now.rect, now.clip];
  if (!near(r.x, was.rect.x) || !near(r.width, was.rect.width) || !near(r.height, was.rect.height)) {
    // Moved across or made another size: no row asks more of it here than that the part lies in the box.
    return c.x >= r.x - HAIR && c.y >= r.y - HAIR && c.x + c.width <= r.x + r.width + HAIR && c.y + c.height <= r.y + r.height + HAIR ? null : 'the part in sight lies outside the box';
  }
  const top = near(was.clip.y, was.rect.y) ? r.y : Math.max(was.clip.y, r.y);
  const foot = near(was.clip.y + was.clip.height, was.rect.y + was.rect.height) ? r.y + r.height : Math.min(was.clip.y + was.clip.height, r.y + r.height);
  if (!(foot > top)) return 'the word was moved out of the part of it in sight';
  if (!near(c.y, top)) return `the top of the part in sight stands at ${c.y}, not at ${top} (the box's top ${r.y})`;
  if (!near(c.y + c.height, foot)) return `the foot of the part in sight stands at ${c.y + c.height}, not at ${foot}`;
  return near(c.x, was.clip.x) && near(c.width, was.clip.width) ? null : 'the part in sight changed across';
}

// THE MADE THINGS (as tests/ui/words-by-capitals.test.ts makes them).
const SIZE = 40;
const WEIGHT = 700;
const PAINT = { color: 0xffffff, alpha: 1 };
const word = (text: string, rect: Rect, more: Partial<Text> = {}): Text => ({
  kind: 'text', rect, text, color: PAINT, sizePx: SIZE, weight: WEIGHT, align: 'center', valign: 'middle', lines: 1, lineHeight: LINE_HEIGHT, alpha: 1, unit: 1, caps: true, ...more,
});
const thing = (part: string, rect: Rect): Thing => ({ kind: 'rect', rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: { part, pt: 1 } });
type Rows = { top: number; foot: number };
/** The kit as the pass asks it: `plates` are plates of the kit, each with its lit flat face and the ground under it. */
const kit = (plates: Map<Item, Rows | null>, grounds: Map<Item, Rows> = new Map()): PlateWords => ({
  screen: 'made', plate: (item) => plates.has(item), well: () => false, dead: () => false, face: (item) => plates.get(item) ?? null, ground: (item) => grounds.get(item) ?? null, ends: () => null,
  across: (item) => ({ left: item.rect.x, right: item.rect.x + item.rect.width }),
});

const TAILS = tailPlates as unknown as { tall: Record<string, Record<string, string>>; names: Record<string, string>; caps: string[]; stacks: { parts: string[]; figures: Record<string, string> } };
/** A plate drawn as its tall kind; the plate of a boss's name; a button of two words; the plate of a stat; a key cap. */
const TALL = Object.values(TAILS.tall).flatMap((kinds) => Object.values(kinds))[0]!;
const NAME = Object.keys(TAILS.names)[0]!;
const BUTTON = TAILS.stacks.parts.find((part) => TAILS.stacks.figures[part] === undefined)!;
const STAT = Object.keys(TAILS.stacks.figures)[0]!;
const CAP = `${TAILS.caps[0]!}made`;

/** The parts a box is cut in: a count, not a number of the game. */
const PARTS = 4;
/** The part of `r` a pane leaves in sight where it cuts the box's last part of `PARTS` away: the top is the box's own. */
const footCut = (r: Rect): Rect => ({ ...r, height: (r.height * (PARTS - 1)) / PARTS });
/** A lit flat face that stands lower than its plate's middle by `by`, so that what stands on it is moved. */
const lowFace = (r: Rect, by: number): Rows => ({ top: r.y + by + by, foot: r.y + r.height });

/** The plate of the block that closes: its height, and the rows its lit flat face keeps off its top and its foot. */
const LOW_PLATE = 100;
const LOW_FACE = { over: 2, under: 1 };
interface Case { name: string; closes?: true; lay: (cutWord: boolean) => { items: Item[]; kit: PlateWords; cut: Text[] } }
const PLATE: Rect = { x: 100, y: 100, width: 600, height: 160 };
const upperHalf = (r: Rect): Rect => ({ ...r, height: r.height / HALF });
const lowerHalf = (r: Rect): Rect => ({ ...r, y: r.y + r.height / HALF, height: r.height / HALF });
const leftHalf = (r: Rect): Rect => ({ ...r, width: r.width / HALF });
const rightHalf = (r: Rect): Rect => ({ ...r, x: r.x + r.width / HALF, width: r.width / HALF });
const cutting = (cutWord: boolean, ...texts: Text[]): Text[] => { if (cutWord) for (const text of texts) text.clip = footCut(text.rect); return texts; };

const CASES: Case[] = [
  { name: 'a name of two lines alone on a plate drawn as its tall kind', lay: (cutWord) => {
    const plate = thing(TALL, PLATE);
    const name = word('ABC DEF', PLATE, { lines: HALF, told: ['ABC', 'DEF'], caps: undefined });
    return { items: [plate, name], kit: kit(new Map([[plate, lowFace(PLATE, SIZE / PARTS)]])), cut: cutting(cutWord, name) };
  } },
  { name: 'a boss\'s name of two lines on its plate', lay: (cutWord) => {
    const plate = thing(NAME, PLATE);
    const name = word('ABC DEF', PLATE, { lines: HALF, told: ['ABC', 'DEF'], caps: undefined });
    return { items: [plate, name], kit: kit(new Map([[plate, lowFace(PLATE, SIZE / PARTS)]])), cut: cutting(cutWord, name) };
  } },
  { name: 'the two words of a block on a button', lay: (cutWord) => {
    const plate = thing(BUTTON, PLATE);
    const [upper, lower] = [word('ABC', upperHalf(PLATE)), word('DEF', lowerHalf(PLATE))];
    return { items: [plate, upper, lower], kit: kit(new Map([[plate, lowFace(PLATE, SIZE / PARTS)]])), cut: cutting(cutWord, upper, lower) };
  } },
  { name: 'the two words of a block on a button that closes from below for its tail', closes: true, lay: (cutWord) => {
    // A plate too low for the block to rise as far as its tail asks: the lower word alone comes up (found by a sweep
    // of the plate's height and of its face's rows on these letters: the build's own numbers, none of the game).
    const low: Rect = { ...PLATE, height: LOW_PLATE };
    const plate = thing(BUTTON, low);
    const [upper, lower] = [word('ABC', upperHalf(low)), word('Agy', lowerHalf(low))];
    return { items: [plate, upper, lower], kit: kit(new Map([[plate, { top: low.y + LOW_FACE.over, foot: low.y + low.height - LOW_FACE.under }]])), cut: cutting(cutWord, upper, lower) };
  } },
  { name: 'the label and the figure of a stat\'s plate', lay: (cutWord) => {
    const plate = thing(STAT, PLATE);
    const [upper, lower] = [word('ABC', upperHalf(PLATE)), word('123', lowerHalf(PLATE))];
    return { items: [plate, upper, lower], kit: kit(new Map([[plate, lowFace(PLATE, SIZE / PARTS)]])), cut: cutting(cutWord, upper, lower) };
  } },
  { name: 'the cells of a stat\'s plate', lay: (cutWord) => {
    const plate = thing(STAT, PLATE);
    const cells = [leftHalf(PLATE), rightHalf(PLATE)].flatMap((cell) => [word('ABC', upperHalf(cell)), word('123', lowerHalf(cell))]);
    const face = lowFace(PLATE, SIZE / PARTS);
    return { items: [plate, ...cells], kit: kit(new Map([[plate, face]]), new Map([[plate, { top: face.foot, foot: face.foot + PLATE.height }]])), cut: cutting(cutWord, ...cells) };
  } },
  { name: 'the word of a key cap brought to the line of its legend', lay: (cutWord) => {
    const box: Rect = { x: PLATE.x, y: PLATE.y, width: PLATE.height / HALF, height: PLATE.height / HALF };
    const cap = thing(CAP, box);
    const key = word('A', box);
    const legend = word('ABC', { ...box, x: box.x + box.width + SIZE / PARTS, width: PLATE.width / HALF }, { caps: undefined, align: 'left' });
    return { items: [cap, key, legend], kit: kit(new Map([[cap, { top: box.y, foot: box.y + box.height }]])), cut: cutting(cutWord, key) };
  } },
];

describe('a word cut by its window and then moved up or down takes its cut with it (O2184)', () => {
  for (const made of CASES) {
    it(`${made.name}: the part in sight goes with the box, and the box stands where the word with no cut stands`, () => {
      const [cut, whole] = [made.lay(true), made.lay(false)];
      const was = cut.cut.map((text) => ({ rect: { ...text.rect }, clip: text.clip === undefined ? undefined : { ...text.clip } }));
      capsOnPlates(whole.items, whole.kit);
      capsOnPlates(cut.items, cut.kit);
      const texts = (items: Item[]): Text[] => items.filter((item): item is Text => item.kind === 'text');
      // The case is one: the pass moves every word here that carries a part in sight, up or down.
      const twins = texts(whole.items);
      cut.cut.forEach((text, n) => expect(twins[texts(cut.items).indexOf(text)]!.rect.y, `${made.name}: the word ${text.text} is moved by the pass`).not.toBe(was[n]!.rect.y));
      // The block that closes: its two words are not moved alike.
      if (made.closes === true) expect(new Set(cut.cut.map((text, n) => twins[texts(cut.items).indexOf(text)]!.rect.y - was[n]!.rect.y)).size, made.name).toBe(cut.cut.length);
      // The box stands where the same word with no cut stands, to the last bit.
      expect(texts(cut.items).map((text) => text.rect)).toEqual(twins.map((text) => text.rect));
      // The part in sight went with it.
      expect(cut.cut.map((text, n) => fault(was[n]!, { rect: text.rect, clip: text.clip })).filter((said) => said !== null)).toEqual([]);
    }, MADE_MS);
  }

  it('in every carried file a word that carries a part in sight and is moved by a late pass of the composer keeps the rule', () => {
    moved.length = 0;
    let files = 0;
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      const family = file.shape as Family;
      const ref = referenceSize(family);
      const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
      where = `${screen}/${name}`;
      compose(file as LayoutFile, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
      files += 1;
    }
    where = '';
    const faults = moved.map((m) => ({ m, said: fault(m.was, m.now) })).filter(({ said }) => said !== null).map(({ m, said }) => `${m.where} ${m.pass} ${JSON.stringify(m.text)}: ${said}`);
    const passes = [...new Set(moved.map((m) => m.pass))].sort().join(', ');
    console.log(`READING moved-cut-word: ${files} carried files composed; ${moved.length} words that carry a part in sight are moved by a late pass (${passes === '' ? 'none' : passes}); ${faults.length} of them break the rule${faults.length > 0 ? ` (the first: ${faults[0]})` : ''}`);
    expect(files).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, CARRIED_MS);
});
