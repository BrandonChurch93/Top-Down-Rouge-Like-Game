// A FIGURE BESIDE ITS COIN STANDS IN THE MIDDLE OF THE ROOM THE COIN AND ITS RULE LEAVE (the lead's ruling (C) of the
// words rule, Dec 7, 2026: "a word that shares its plate with a picture stands in the middle of the room the picture
// leaves; that room is its container"; his yes of Dec 9, 2026, 12:38 AM MT: "the box of the riveted pill beside its
// coin as your next row", for Brandon's first point of Dec 5: "Pretty much everything is misaligned inside of its
// container").
// THE SHAPE: the files lay a pill of gold as a coin, a rule and ONE figure set in the middle of its box (the total of
// Victory and of Defeat, the gold of the Chest and of its lesson, the price of Buy Confirm). The painter sets such a
// figure by its ink in the middle of its box (the lead's ruling (A) of Dec 8, 10:46 PM MT), and the box stood left of
// the middle of the room from the rule to the pill's inner rim: 1.1 to 1.5 px in the four windows (MEASURED on the
// built page of 1aa4ec70c by tests/ui/words-middle-page-check.mjs, Dec 8, 2026: -1.2 px on the iPad, -1.6 px on the
// sideways phone, -2 px on the upright phone).
// THE ROOM is told here by the table the page's check reads (src/ui/part-edges.json `flat_ends`, at the height the
// pill is laid: tests/ui/words-middle.mjs), not by the composer's own sum.
// No word and no number of the game is typed: the pills are the carried files' own, found by their shape.
import './fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { BindContext } from '../../src/ui/bind';
import * as buy_confirm from '../../src/ui/binders/buy_confirm';
import { saveA } from '../../src/ui/binders/fixtures/account';
import { keptOf } from '../../src/ui/binders/g2/account';
import { layPrice } from '../../src/ui/binders/g2/row-ink';
import type { Item } from '../../src/ui/compose';
import { freshRunUi } from '../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import edges from '../../src/ui/part-edges.json';
import { coinFigures } from '../../src/ui/strip-words';
import { said } from './binders/screens3_helpers';
import { composed, ready } from './warning-walk';

/** The limit of each test here, its own: every carried file is read, and those of the shape are composed. */
const COIN_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
const HALF = 2;
/** A length of the file is the same where it differs by less than this of a unit: far under a pixel in every window. */
const NEAR = 1e-3;
/** As composed, in px: the composer's sums on a moved box, a hundredth of a pixel. */
const NEAR_PX = 1e-2;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = [number, number, number, number];
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; face?: number[]; flat_ends?: [number, number] } | undefined> }).parts;
const told = (faults: string[]): { count: number; first: string[] } => ({ count: faults.length, first: faults.slice(0, SHOWN) });
const isWord = (el: LayoutElement): boolean => el.text_key !== undefined || el.name_id !== undefined || typeof (el as { text?: unknown }).text === 'string';
const kidsOf = (el: LayoutElement): LayoutElement[] => (el as { children?: LayoutElement[] }).children ?? [];
const isRule = (el: LayoutElement): boolean => !isWord(el) && el.fill !== undefined && el.part === undefined && el.icon === undefined;
const isCoin = (el: LayoutElement): boolean => !isWord(el) && el.icon !== undefined;
/** The inner rim of a plate's right end, from the plate's left, as the page's check reckons it: the table's columns at the height the plate is laid. */
const rimOf = (plate: LayoutElement): number | null => {
  const row = plate.part === undefined ? undefined : EDGES[plate.part];
  const ends = row === undefined ? undefined : row.flat_ends ?? (row.face === undefined ? undefined : [row.face[X]!, row.face[W]!]);
  return row === undefined || ends === undefined || plate.box === undefined ? null : plate.box[W]! - (ends[1]! * plate.box[H]!) / row.size[1];
};

/** A plate of the shape: a coin, a rule and one figure set in the middle of its box, each with a box, the figure last. */
interface Coin { plate: LayoutElement; figure: LayoutElement; from: number; to: number; deep: boolean }
const coinOf = (plate: LayoutElement, deep: boolean): Coin | null => {
  const kids = kidsOf(plate).filter((kid) => kid.box !== undefined && kid.hidden !== true);
  const words = kids.filter(isWord);
  const figure = words[0];
  const to = rimOf(plate);
  if (words.length !== 1 || figure === undefined || figure.align === 'left' || figure.align === 'right' || to === null) return null;
  const others = kids.filter((kid) => kid !== figure);
  if (!others.some(isCoin) || !others.some(isRule) || others.some((kid) => kid.box![X]! + kid.box![W]! > figure.box![X]! + figure.box![W]! / HALF)) return null;
  return { plate, figure, from: Math.max(...others.map((kid) => kid.box![X]! + kid.box![W]!)), to, deep };
};
/**
 * Every such plate of a file, and whether it lies OUT OF THE SIGHT OF A LIST THAT SCROLLS BY THE FILE'S OWN BOXES: inside a window that cuts (the file's
 * `clip`; src/ui/compose.ts `cut` drops a part of the kit that is wholly out of its window), its top at or under that window's foot where the list stands
 * at its top. Row O4198: before it every pill inside ANY element was let be counted out of sight where nothing of its part was drawn, so a pill in no
 * list, or in a list's sight, that the composer did not draw was passed in silence.
 */
const coinsOf = (elements: readonly LayoutElement[], foot: number | null = null, top = 0): Coin[] => elements.flatMap((el) => {
  const at = top + (el.box?.[Y] ?? 0);
  const coin = coinOf(el, foot !== null && at >= foot);
  const cuts = el.clip !== undefined && el.clip !== false && el.box !== undefined;
  return coin !== null ? [coin] : coinsOf(kidsOf(el), cuts ? el.box![H]! : foot, cuts ? 0 : at);
});
/** How far the middle of the figure's box stands right of the middle of its room, in the file's units. */
const off = (coin: Coin): number => coin.figure.box![X]! + coin.figure.box![W]! / HALF - (coin.from + coin.to) / HALF;
/** The pill's rims as this test tells them to the rule: the table's, at the height of the box. */
const endsOf = (plate: LayoutElement, box: { x: number; width: number }): { left: number; right: number } | null => {
  const rim = rimOf(plate);
  return rim === null ? null : { left: box.x, right: box.x + rim };
};

interface Read { name: string; folder: string; file: LayoutFile; coins: Coin[] }
const reads: Read[] = [];
const others: { name: string; file: LayoutFile }[] = [];
const asComposed: string[] = [];
/** Of the carried files as they are. `unseen`: pills inside a list that scrolls which the composer lays out of the list's sight where the list stands at its top: not drawn, and not judged as composed. */
const whole: Tally = { composed: 0, unseen: 0, widest: 0, dashes: 0 };

/** What a judging of files as composed found: the figures found on their pills, those out of a list's sight, the furthest off in px, the figures with no digit. */
interface Tally { composed: number; unseen: number; widest: number; dashes: number }
/**
 * AS THE COMPOSER LAYS A FILE: each figure of the shape on its pill, in px, against the middle of the room from what stands before it
 * to the pill's rim by the table. The faults go into `into`; returns the middles of the figures found, in the order of the pills.
 */
function judge(name: string, file: LayoutFile, coins: readonly Coin[], into: string[], tally: Tally = whole): number[] {
  const middles: number[] = [];
  // AS THE COMPOSER LAYS THE FILE, in px: the figure's word on its pill, the things of the pill before it, the pill's rim by the table.
  const items: Item[] = composed(file);
  const inside = (a: Item, b: Item): boolean => a.rect.x >= b.rect.x - NEAR_PX && a.rect.x + a.rect.width <= b.rect.x + b.rect.width + NEAR_PX && a.rect.y >= b.rect.y - NEAR_PX && a.rect.y + a.rect.height <= b.rect.y + b.rect.height + NEAR_PX;
  for (const coin of coins) {
    const row = EDGES[coin.plate.part!]!;
    const ends = row.flat_ends ?? [row.face![X]!, row.face![W]!];
    // The pill and, after it in the order of the paint, its coin, its rule and its figure (what lies under a panel is before the pill).
    const pillAt = items.findIndex((it, n) => it.kind !== 'text' && it.piece?.part === coin.plate.part && items.slice(n + 1).some((w) => w.kind === 'text' && w.text === said(coin.figure) && inside(w, it)));
    const pill = items[pillAt];
    const wordAt = pill === undefined ? -1 : items.findIndex((it, n) => n > pillAt && it.kind === 'text' && it.text === said(coin.figure) && inside(it, pill));
    const word = items[wordAt];
    if (pill === undefined || word === undefined || word.kind !== 'text') {
      if (coin.deep && !items.some((it) => it.kind !== 'text' && it.piece?.part === coin.plate.part)) tally.unseen += 1;
      else into.push(`${name}: ${coin.plate.name}: the figure "${said(coin.figure)}" is not found on its pill as composed`);
      continue;
    }
    tally.composed += 1;
    // The painter sets a one-line word by its INK in the middle of its box where the composer marks it for its capitals and it is set
    // in the middle (src/ui/paint.ts `wordSpot`, the lead's ruling (A) of Dec 8, 2026, 10:46 PM MT): so the box's middle is the ink's.
    // A figure with no digit in it (the dash of a ride that won no gold) has no capitals to be marked by: counted, and set by its letters.
    if (!/\d/.test(word.text)) tally.dashes += 1;
    else if (word.caps !== true || word.align !== 'center' || word.lines !== 1) into.push(`${name}: ${coin.plate.name}: "${word.text}" is not marked as a one-line word set in the middle by its ink (caps ${String(word.caps)}, ${word.align}, ${word.lines} lines)`);
    const middle = word.rect.x + word.rect.width / HALF;
    middles.push(middle);
    const before = items.slice(pillAt + 1, wordAt).filter((it) => it.kind !== 'text' && inside(it, pill) && it.rect.x + it.rect.width / HALF < middle);
    const from = Math.max(pill.rect.x, ...before.map((it) => it.rect.x + it.rect.width));
    const to = pill.rect.x + pill.rect.width - (ends[1]! * pill.rect.height) / row.size[1];
    const by = middle - (from + to) / HALF;
    tally.widest = Math.max(tally.widest, Math.abs(by));
    if (Math.abs(by) > NEAR_PX) into.push(`${name}: ${coin.plate.name}: "${word.text}" stands ${by.toFixed(2)} px right of the middle of its room (${from.toFixed(1)} to ${to.toFixed(1)})`);
  }
  return middles;
}

beforeAll(async () => {
  await ready();
  const root = new URL('../../src/ui/layouts/', import.meta.url);
  for (const dir of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const at = new URL(`${dir}/`, root);
    for (const name of readdirSync(at).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, at), 'utf8')) as LayoutFile;
      const coins = coinsOf(file.elements);
      if (coins.length === 0) { others.push({ name: `${dir}/${name}`, file }); continue; }
      reads.push({ name: `${dir}/${name}`, folder: dir, file, coins });
      judge(`${dir}/${name}`, file, coins, asComposed);
    }
  }
}, COIN_MS);

describe('a figure beside its coin stands in the middle of the room the coin and its rule leave', () => {
  it('the carried files hold such pills, in more folders than one, and the page composes their figures', () => {
    const folders = new Set(reads.map((r) => r.folder));
    console.log(`coin figures: ${reads.reduce((n, r) => n + r.coins.length, 0)} pills in ${reads.length} files of ${folders.size} folders (${[...folders].join(', ')}); ${whole.composed} composed, ${whole.unseen} out of the sight of a list that scrolls; ${others.length} files hold none`);
    expect(folders.size).toBeGreaterThan(1);
    expect(whole.composed).toBeGreaterThan(whole.unseen);
    expect(whole.composed + whole.unseen + asComposed.filter((line) => line.includes('is not found')).length).toBe(reads.reduce((n, r) => n + r.coins.length, 0));
    expect(others.length).toBeGreaterThan(0);
  }, COIN_MS);

  it('the rule puts the middle of the figure\'s box at the middle of its room, in every such pill of every carried file', () => {
    const faults: string[] = [];
    for (const { name, file } of reads) for (const coin of coinsOf(coinFigures(file, endsOf).elements)) {
      if (Math.abs(off(coin)) > NEAR) faults.push(`${name}: ${coin.plate.name}: the figure's box stands ${off(coin).toFixed(3)} units right of the middle of its room`);
    }
    expect(told(faults)).toEqual(told([]));
  }, COIN_MS);

  it('the rule moves the figure across only: its row, its width and its height are the file\'s, and so are the pill, the coin and the rule', () => {
    const faults: string[] = [];
    for (const { name, file, coins } of reads) {
      const after = coinsOf(coinFigures(file, endsOf).elements);
      expect(after.length).toBe(coins.length);
      coins.forEach((coin, n) => {
        const now = after[n]!;
        if (JSON.stringify({ ...now.plate, children: [] }) !== JSON.stringify({ ...coin.plate, children: [] })) faults.push(`${name}: ${coin.plate.name}: the pill itself is changed`);
        kidsOf(coin.plate).forEach((kid, k) => {
          const then = kidsOf(now.plate)[k]!;
          if (kid !== coin.figure) { if (JSON.stringify(then) !== JSON.stringify(kid)) faults.push(`${name}: ${coin.plate.name}: ${kid.name} is changed`); return; }
          const [was, is] = [kid.box as Box, then.box as Box];
          if (is[Y] !== was[Y] || is[W] !== was[W] || is[H] !== was[H] || JSON.stringify({ ...then, box: [] }) !== JSON.stringify({ ...kid, box: [] })) faults.push(`${name}: ${coin.plate.name}: the figure is changed in more than its place across`);
        });
      });
    }
    expect(told(faults)).toEqual(told([]));
  }, COIN_MS);

  it('the rule leaves a file as it is where no pill of it has the shape: the same file is given back', () => {
    const changed = others.filter(({ file }) => coinFigures(file, endsOf) !== file).map(({ name }) => name);
    expect(told(changed)).toEqual(told([]));
  }, COIN_MS);

  it('a pill whose rim is not told is left as laid', () => {
    const { file } = reads[0]!;
    expect(coinFigures(file, () => null)).toBe(file);
  }, COIN_MS);

  it('as the composer lays the files, each figure stands in the middle of the room from what stands before it to the pill\'s inner rim', () => {
    console.log(`coin figures: as composed, the furthest a figure stands from the middle of its room: ${whole.widest.toFixed(3)} px; ${whole.dashes} of them hold no digit and are set by their letters`);
    expect(told(asComposed)).toEqual(told([]));
  }, COIN_MS);

  // THE LEAD'S CONDITION (3) of Dec 9, 2026, 12:53 AM MT: "a test on Buy Confirm live: with the rule on, his layPrice leaves the figure
  // where the rule set it, moved once and not twice". The binder of Buy Confirm moves the price by its ink at the bind
  // (src/ui/binders/g2/row-ink.ts, `layPrice`, the second helper's, read here and not changed); the composer's rule comes after it.
  it('on Buy Confirm live the price is moved once and not twice: after the binder\'s own move the rule sets it where it sets the file\'s', () => {
    const faults: string[] = [];
    const live: Tally = { composed: 0, unseen: 0, widest: 0, dashes: 0 };
    const account = keptOf(saveA());
    let movedAtBind = 0;
    let files = 0;
    let pills = 0;
    for (const { name, folder, file } of reads) {
      if (!(buy_confirm.screens as readonly string[]).includes(folder)) continue;
      files += 1;
      // THE RULE AFTER THE BINDER'S MOVE ALONE: the figure's box where the rule sets the file's own.
      const priced = structuredClone(file.elements);
      movedAtBind += layPrice(priced, file).length;
      const [once, both] = [coinsOf(coinFigures(file, endsOf).elements), coinsOf(coinFigures({ ...file, elements: priced }, endsOf).elements)];
      expect(both.length).toBe(once.length);
      once.forEach((coin, n) => {
        const by = both[n]!.figure.box![X]! - coin.figure.box![X]!;
        if (Math.abs(by) > NEAR) faults.push(`${name}: ${coin.plate.name}: after the binder's move the rule sets the figure ${by.toFixed(3)} units right of where it sets the file's`);
      });
      // AS THE PAGE LAYS IT LIVE: bound by the screen's own binder, with no view of the road and with the view of an account, then composed.
      const asFile = judge(name, file, coinsOf(file.elements), [], { composed: 0, unseen: 0, widest: 0, dashes: 0 });
      for (const view of [undefined, buy_confirm.viewOf(account)]) {
        const elements = structuredClone(file.elements);
        const bound: LayoutFile = { ...file, elements };
        buy_confirm.bind(elements, { screen: folder, state: null, ui: freshRunUi(), file: bound, ...(view === undefined ? {} : { view }) } as BindContext);
        const asBound = judge(`${name} bound`, bound, coinsOf(elements), faults, live);
        pills += coinsOf(elements).length;
        asBound.forEach((middle, n) => {
          const by = middle - (asFile[n] ?? Number.NaN);
          if (!(Math.abs(by) <= NEAR_PX) && asBound.length === asFile.length) faults.push(`${name} bound: the figure stands ${by.toFixed(2)} px right of where it stands unbound`);
        });
      }
    }
    console.log(`coin figures: Buy Confirm live: ${files} files, ${movedAtBind} prices moved by the binder before the rule, ${live.composed} composed as bound, the furthest from the middle of its room ${live.widest.toFixed(3)} px`);
    // The clause is not hollow: the binder does move the price before the rule, and the bound files are composed.
    expect(files).toBeGreaterThan(0);
    expect(movedAtBind).toBeGreaterThan(0);
    expect(live.composed).toBeGreaterThan(0);
    // A GUARD (row O4198): EACH figure of every file and view walked is found on its pill as bound, not some: counted by the walk itself.
    expect(live.composed).toBe(pills);
    expect(told(faults)).toEqual(told([]));
  }, COIN_MS);
});
