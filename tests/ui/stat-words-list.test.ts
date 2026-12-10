// THE WORDS OF A STAT'S PLATE INSIDE THE LIST THAT SCROLLS (the lead's order of Dec 8, 2026, 9:26 PM MT: "the
// ACROSS of the Defeat plate.stat on the sideways phone at Text 150 [...] The UP AND DOWN of that plate [...] STAYS").
// Where the results do not fit their window the files of Victory and Defeat lay the stats' plates inside the list
// that scrolls. There the composer moves the label and the figure ACROSS, as one, to the middle of the room right
// of the icon (src/ui/strip-words.ts `statWords`; held on the carried files by tests/ui/ink-middle.test.ts), and:
//   (1) it moves them across ONLY: each word keeps the row its file lays it on;
//   (2) a word the list shows whole is not cut: its box stands on a length the composer's sums hold exactly (the
//       list cuts a word whose box it finds, by its sums, a hair wider than what is in sight; a word cut so was
//       set aside by the page's check and kept its cut where a later pass moved it).
// No word and no number of the game is typed: the plates are the carried files' own.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { STAT_PLATE, statWords } from '../../src/ui/strip-words';
import { composed, ready } from './warning-walk';

/** The limit of each test here, its own: the carried files of two folders are read and composed. */
const LIST_MS = 240_000;
const FOLDERS = ['victory', 'defeat'];
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** A word is shown whole where what is in sight of it is no more than this less than its box, in px. */
const WHOLE_PX = 1;
const told = (faults: string[]): { count: number; first: string[] } => ({ count: faults.length, first: faults.slice(0, SHOWN) });
const isWord = (el: LayoutElement): boolean => el.text_key !== undefined || typeof (el as { text?: unknown }).text === 'string';
const kidsOf = (el: LayoutElement): LayoutElement[] => (el as { children?: LayoutElement[] }).children ?? [];
/** A stat's plate with an icon of its own, and whether it stands inside another element. */
const platesOf = (elements: readonly LayoutElement[], deep = false): { plate: LayoutElement; deep: boolean }[] =>
  elements.flatMap((el) => (el.part === STAT_PLATE && kidsOf(el).some((kid) => kid.icon !== undefined && !isWord(kid)) ? [{ plate: el, deep }] : platesOf(kidsOf(el), true)));

const files: { name: string; file: LayoutFile }[] = [];
const cutWhole: string[] = [];
let wordsInLists = 0;

beforeAll(async () => {
  await ready();
  for (const folder of FOLDERS) {
    const at = new URL(`../../src/ui/layouts/${folder}/`, import.meta.url);
    for (const name of readdirSync(at).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, at), 'utf8')) as LayoutFile;
      const inList = platesOf(file.elements).filter((p) => p.deep);
      if (inList.length === 0) continue;
      files.push({ name: `${folder}/${name}`, file });
      const items: Item[] = composed(file);
      // The plates as composed, and the words drawn on them.
      const plates = items.filter((it) => it.kind !== 'text' && it.piece?.part === STAT_PLATE);
      for (const item of items) {
        if (item.kind !== 'text' || !plates.some((p) => item.rect.x >= p.rect.x && item.rect.x + item.rect.width <= p.rect.x + p.rect.width && item.rect.y >= p.rect.y && item.rect.y + item.rect.height <= p.rect.y + p.rect.height)) continue;
        wordsInLists += 1;
        const clip = item.clip;
        if (clip !== undefined && clip.width >= item.rect.width - WHOLE_PX && clip.height >= item.rect.height - WHOLE_PX) cutWhole.push(`${folder}/${name}: "${item.text}": cut to ${clip.width} of ${item.rect.width} wide`);
      }
    }
  }
}, LIST_MS);

describe('the words of a stat\'s plate inside the list that scrolls', () => {
  it('files of Victory and of Defeat lay such plates, and their words are read', () => {
    expect(files.length).toBeGreaterThan(0);
    expect(wordsInLists).toBeGreaterThan(files.length);
  }, LIST_MS);

  it('up and down: the composer moves the words across only; each keeps the row its file lays it on', () => {
    const faults: string[] = [];
    for (const { name, file } of files) {
      const sides = { left: 0, right: 0 };
      const moved = statWords(file, (_part, box) => ({ kind: 'plate', left: box.height, right: box.height }), () => sides);
      const before = platesOf(file.elements).filter((p) => p.deep);
      const after = platesOf(moved.elements).filter((p) => p.deep);
      expect(after.length).toBe(before.length);
      let across = 0;
      before.forEach(({ plate }, n) => kidsOf(plate).forEach((kid, k) => {
        const [was, is] = [kid.box!, kidsOf(after[n]!.plate)[k]!.box!];
        if (!isWord(kid)) { expect(is).toEqual(was); return; }
        if (is[0] !== was[0]) across += 1;
        if (is[1] !== was[1] || is[2] !== was[2] || is[3] !== was[3]) faults.push(`${name}: ${plate.name}: ${kid.name}: laid at ${was[1]} down, moved to ${is[1]}`);
      }));
      expect(across).toBeGreaterThan(0);
    }
    expect(told(faults)).toEqual(told([]));
  }, LIST_MS);

  it('a word the list shows whole is not cut', () => {
    expect(told(cutWhole)).toEqual(told([]));
  }, LIST_MS);
});
