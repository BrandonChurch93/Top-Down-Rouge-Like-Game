// ROW O2901 OF THE KEEPER'S LIST (work/OWED.md, rev 268; the third screens' helper's find of Dec 10, 2026, 5:42 PM MT):
// "THE WORDS' PASS MOVES A SECTION'S HEAD AGAINST ITS LIST. src/ui/strip-words.ts l.2086 to l.2104 takes the head of a
// section of the Armoury for a word alone on the panel and sets it between the tile rows over and under it; once the
// row above has left the list's sight the room's top is the foot of the chips, outside the list. Upright phone,
// Armoury early [...] the head stands still over 22 px of the list's way, then goes 28 px at once."
// THE OWNER'S CLAUSE (the third screens' helper, Dec 10, 2026, 7:34 PM MT): "for every word that carries the `clip` of
// a list that scrolls, its drawn top less the list's place (the offset of the list) is the same at every place of the
// list where the word is in sight: step for step, never still, never by a leap; read under Node from the composed
// items, the list moved by the state the page moves it by." "Hold all four windows and the three Text sizes if the
// time of the file allows it (READS_FILES_MS by name), and name which are red."
//
// WHAT IS READ, with no page: the app is walked from the Title to the Armoury of the Codex by its own presses
// (tests/app/bestiary-chips.ts `roadTo`, `walked`: found, not named), in each window of config/showcase.json at each
// Text size, and the screen is composed as the page composes it (tests/app/helpers.ts `composed`) with each of its
// lists that scroll up and down set at every place of its own way, a pixel at a time (the place the page keeps for a
// list, by the list's name: src/ui/compose.ts `Scroll.at`).
// A WORD OF A LIST: a word that stands in the list's window and, at some place of the list's way, carries the list's
// own mark `ends` with the list's window for its box (src/ui/compose.ts `SoftEnds`); the same word by its text and
// its left edge. NOT by its `clip`, and not by `ends` at every place: the composer writes a `clip` only on a word
// the window cuts, and `ends` only while an edge of the window cuts a thing of the list (MEASURED: the head "Evolved
// Forms" of the upright phone carries no `clip` at the places 700, 738 and 745 and one at 760; on the computer it
// carries no `ends` at the places 318 to 323, where nothing of the list is cut, and stands there as before).
// THE CLAUSE: a list moved on by one pixel moves each of its words up by one pixel. A word in sight at two places next
// to each other is the same word where its text is the same; it GOES WITH ITS LIST where its top and the list's place
// make the same sum at both. A word that comes into sight at the place (it lay wholly outside the window a pixel
// before, had it gone with the list) is not asked at that place.
//
// MEASURED Dec 10, 2026, 7:35 PM to 7:43 PM MT on the head this file was written over (a6373480, over main 57b00891):
//   The upright phone, Text size 100, the Armoury's list, the head "Evolved Forms" (its box 96 px high): with the list
//   at 700 its top stands at 1094; at 738, at 1077; at 745, at 1055; at 760, at 1040. The list's own step would have
//   it at 1100, 1062, 1055 and 1040. It stands still at 1173.75 from 610 to 620 and at 1077 from 718 to 739, and goes
//   17 px between 739 and 740. (The owner's probe reads 1094, 1068.75, 1068.75 and 1040: STATED, his.)
//   The computer, Text size 100, the same head: with the list at 325 its top stands at 616; at 326, at 601.97, and it
//   stands there to 334.
//   ALL TWELVE (four windows, three Text sizes) ARE RED: in each the heads "Evolved Forms" and "Relics" of the list
//   leave it, and in ten "Fusions" too (not on the computer at Text size 100 and 125), by 13.03 px (the computer,
//   Text size 100) to 24.25 px (the two phones, Text size 150) at the most, over 2 to 88 places of the list's way. Of
//   the detail beside the list, one word leaves it on the iPad at Text size 100 (the name, 2 px at one place) and one
//   on the upright phone at Text size 150 (a line of the description, 24 px, 42 places); the detail is clear in the
//   other ten.
// No word and no number of the game is typed: the numbers below are the test's own.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed, Item, Scroll } from '../../src/ui/compose';
import { widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { WINDOWS, roadTo, walked } from '../app/bestiary-chips';
import { composed } from '../app/helpers';
import { READS_FILES_MS } from './fit/patience';

/** The screen the row names: the Armoury of the Codex, as its carried files are named. */
const SCREEN = 'codex_armoury';
/** A list is moved a pixel at a time. */
const STEP_PX = 1;
/** What two sums of one word may differ by, in px: far under a pixel. */
const HAIR_PX = 0.01;
/** How many of the faults are said in a failing line. */
const SAID = 6;

type Word = Extract<Item, { kind: 'text' }>;
const px = (n: number): string => n.toFixed(2);
const sameBox = (a: Scroll['rect'], b: Scroll['rect']): boolean => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
/** The lists of a composing that scroll up and down by themselves. */
const lists = (laid: Composed): Scroll[] => laid.scrolls.filter((sc) => sc.axis === undefined && sc.place !== true && sc.lead === undefined && sc.over > 0);
const key = (word: Word): string => `${word.text} @ ${px(word.rect.x)}`;
const marked = (word: Word, list: Scroll): boolean => word.ends !== undefined && sameBox(word.ends.rect, list.rect);
/** The words that stand in a list's window, wholly or in part. */
const inWindow = (laid: Composed, list: Scroll): Word[] => laid.items.filter((it): it is Word => it.kind === 'text'
  && it.rect.x < list.rect.x + list.rect.width && it.rect.x + it.rect.width > list.rect.x && it.rect.y < list.rect.y + list.rect.height && it.rect.y + it.rect.height > list.rect.y);

/** One word that did not go with its list. */
interface Stray { text: string; steps: number; first: number; most: number; at: number; stands: number; owed: number }

/** A list walked over its whole way: the words followed, the places asked, and the words that did not go with it. */
function walkedList(core: ReturnType<typeof walked>, name: string): { places: number; followed: number; strays: Stray[] } {
  const rest = composed(core).scrolls.find((sc) => sc.name === name)!;
  // Every place of the list's way: the words in its window there, and which words are the list's own.
  const own = new Set<string>();
  const seen: { at: number; list: Scroll; words: Word[] }[] = [];
  for (let at = 0; at <= rest.over; at += STEP_PX) {
    const laid = composed(core, { [name]: at });
    const list = laid.scrolls.find((sc) => sc.name === name)!;
    const words = inWindow(laid, list);
    for (const word of words) if (marked(word, list)) own.add(key(word));
    seen.push({ at, list, words });
  }
  const strays = new Map<string, Stray>();
  const followed = new Set<string>();
  for (let i = 1; i < seen.length; i += 1) {
    const { at, list, words } = seen[i]!;
    const before = seen[i - 1]!.words;
    for (const word of words) {
      if (!own.has(key(word))) continue;
      // Where the word stood a pixel before, had it gone with the list.
      const owed = word.rect.y + STEP_PX;
      if (owed >= list.rect.y + list.rect.height || owed + word.rect.height <= list.rect.y) continue;
      const same = before.filter((w) => key(w) === key(word));
      if (same.length === 0) continue;
      followed.add(key(word));
      const was = same.reduce((a, b) => (Math.abs(b.rect.y - owed) < Math.abs(a.rect.y - owed) ? b : a));
      // Under nought: the word stayed behind (it stood still, or went less than the list); over nought: it went further than the list.
      const off = was.rect.y - owed;
      if (Math.abs(off) <= HAIR_PX) continue;
      const stray = strays.get(key(word)) ?? { text: word.text, steps: 0, first: at, most: 0, at, stands: word.rect.y, owed: was.rect.y - STEP_PX };
      stray.steps += 1;
      if (Math.abs(off) > Math.abs(stray.most)) { stray.most = off; stray.at = at; stray.stands = word.rect.y; stray.owed = was.rect.y - STEP_PX; }
      strays.set(key(word), stray);
    }
  }
  return { places: seen.length, followed: followed.size, strays: [...strays.values()] };
}

// THE TABLE OF WIDTHS HAS COME BEFORE ANY LIST IS WALKED (added by the screens helper 3, Dec 10, 2026, to floor reader 1's file; no expect of it is moved).
// As written the file awaited no table: a measure asks for it and nobody waits, so it came when the machine let it. Run alone it never came within the file
// (12 green of 12); in the whole list of tests/ui and tests/app it came after the fifth test, and six of the seven after it were red: with the table a block
// is told its lines, and a line of the detail's description leaps 5 to 8.2 px at one or two places of the list's way. A player reads the screen with the
// table, so the file holds that state.
beforeAll(async () => { await widths(); }, READS_FILES_MS);

describe('O2901: a word of a list that scrolls goes with its list, step for step (the Armoury of the Codex)', () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    const pct = pctOf(scale);
    it(`${window}, Text size ${pct}: over the whole way of each list, every word of it stands a pixel higher for each pixel the list has moved`, () => {
      const core = walked(window, pct, roadTo(window, pct, SCREEN));
      expect(core.screen().id).toBe(SCREEN);
      const mine = lists(composed(core));
      expect(mine.length, `${window}, Text size ${pct}: the Armoury lays a list that scrolls`).toBeGreaterThan(0);
      const wrong: string[] = [];
      const told: string[] = [];
      let followed = 0;
      for (const list of mine) {
        const read = walkedList(core, list.name);
        followed += read.followed;
        told.push(`"${list.name}" ${read.places} places, ${read.followed} words, ${read.strays.length} astray`);
        for (const s of read.strays) wrong.push(`"${s.text}" of "${list.name}" does not go with the list at ${s.steps} of its ${read.places} places, first at ${s.first}; the most at ${s.at}: it stands at ${px(s.stands)} where the list's step has it at ${px(s.owed)} (${px(Math.abs(s.most))} px ${s.most < 0 ? 'behind' : 'ahead'})`);
      }
      console.log(`O2901 ${window}, Text size ${pct}: ${told.join('; ')}`);
      expect(followed, `${window}, Text size ${pct}: some word of a list is followed`).toBeGreaterThan(0);
      expect(wrong.slice(0, SAID), `${window}, Text size ${pct}: ${wrong.length} words move against their list`).toEqual([]);
    });
  }
});
