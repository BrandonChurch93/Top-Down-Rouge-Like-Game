// THE FILE LAID AHEAD OF THE HAND HOLDS NO SAMPLE NUMBER (the lead's order of Dec 8, 2026, 4:35 AM MT: "the
// pages own textures in a ride at most 9.6 MB in every window ... and lower where the first hand still opens
// without its hitch"; his yes of 4:40 AM MT to the way: "keep only the words the hand lays as they were made
// and the two grounds; let go at once the words the cards overwrite in any case"; O2025).
// A carried file of the hand says its words three ways: a word of its own (`text`), a word of the game's text
// (`text_key`), a thing's name (`name_id`); and a word that hangs on a value carries the file's SAMPLE of that
// value (`vars`: a card's "Damage +17%", the clock's "07:42"). A word is kept for a hand by its letters
// (src/ui/paint.ts `wordLabel`), so a sample kept is a texture no hand takes unless its value is the sample's.
// MEASURED before it (the built page, the computer's window, a probe of the card's own calls): of 75 textures
// of words kept off the stage, 4.69 MB, the first hand drew 32 as made, 2.20 MB, and 43, 2.49 MB, lay idle.
// HELD HERE, on every carried file of the hand's standard moment (each shape, each Text size; no name of a
// file typed): the file laid ahead (src/app/hand-ahead.ts `aheadFile`) shows no word that hangs on a number
// but a control's own (a tool's count is the ride's at its first hand where none was spent or bought) and a
// card's rank words (four in all to a rank's cap: a hand that raises takes them as made); a word
// that hangs on a thing's name alone stands (a card's foot, with its inked picture); every word that hangs on
// no value stands as carried; the file given is not touched. The built page's side of it, in bytes:
// tests/app/ride-memory-check.mjs.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { aheadFile, numbered } from '../../src/app/hand-ahead';
import { takesPress } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { RANK_WORDS } from '../../src/ui/hand-moment';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { READS_FILES_MS } from '../ui/fit/patience';

const FOLDER = join('src', 'ui', 'layouts', HAND_STANDARD.id);
const NAMES = readdirSync(FOLDER).filter((name) => name.startsWith(`${HAND_STANDARD.moment}_`) && name.endsWith('.json')).sort();
const read = (name: string): LayoutFile => JSON.parse(readFileSync(join(FOLDER, name), 'utf8')) as LayoutFile;

/** Every element that is shown: not hidden, and under no hidden one. */
function shown(elements: readonly LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (list: readonly LayoutElement[]): void => { for (const el of list) { if (el.hidden === true) continue; out.push(el); walk(el.children ?? []); } };
  walk(elements);
  return out;
}
const says = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined;
/** What stays though it hangs on a number, as the page says it (src/app/game.ts `handAhead`): a control's own word, a card's rank words. */
const stays = (el: LayoutElement): boolean => takesPress(el) || RANK_WORDS.test(el.name);
/** A word that hangs on a number and stays for neither reason: the file's sample number. */
const sample = (el: LayoutElement): boolean => numbered(el) && !stays(el);
/** A word that hangs on values and on no number: on a thing's name alone. */
const named = (el: LayoutElement): boolean => el.vars !== undefined && !numbered(el);
/** The shown words that hang on no number and stand under no sample, by their names in the file's order. */
function fixed(elements: readonly LayoutElement[]): string[] {
  const out: string[] = [];
  const walk = (list: readonly LayoutElement[]): void => { for (const el of list) { if (el.hidden === true || sample(el)) continue; if (says(el)) out.push(el.name); walk(el.children ?? []); } };
  walk(elements);
  return out;
}

describe('the file laid ahead of the hand holds no sample number', () => {
  it('the hand\'s standard moment is carried for every shape and Text size', () => {
    expect(NAMES.length).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('every carried file holds sample numbers: words that hang on a number and are no control\'s', () => {
    for (const name of NAMES) expect(shown(read(name).elements).filter(sample).length, name).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('laid ahead, no word that hangs on a number is shown but a control\'s own and a card\'s rank words', () => {
    for (const name of NAMES) expect(shown(aheadFile(read(name), stays).elements).filter(sample).map((el) => el.name), name).toEqual([]);
  }, READS_FILES_MS);

  it('a control\'s own word stands with its value as carried (a tool and its count)', () => {
    for (const name of NAMES) {
      const of = (file: LayoutFile): [string, unknown][] => shown(file.elements).filter((el) => numbered(el) && takesPress(el)).map((el) => [el.name, el.vars]);
      expect(of(read(name)).length, name).toBeGreaterThan(0);
      expect(of(aheadFile(read(name), stays)), name).toEqual(of(read(name)));
    }
  }, READS_FILES_MS);

  it('a card\'s rank words stand with their values as carried: a hand that raises takes them as made', () => {
    for (const name of NAMES) {
      const of = (file: LayoutFile): [string, unknown][] => shown(file.elements).filter((el) => numbered(el) && RANK_WORDS.test(el.name)).map((el) => [el.name, el.vars]);
      expect(of(read(name)).length, name).toBeGreaterThan(0);
      expect(of(aheadFile(read(name), stays)), name).toEqual(of(read(name)));
    }
  }, READS_FILES_MS);

  it('the page keeps what this test keeps: a control\'s own word and a card\'s rank words', () => {
    // The page lays the hand's file ahead through src/app/hand-ahead-dress.ts (row O2086), which keeps them.
    const page = readFileSync(join('src', 'app', 'game.ts'), 'utf8');
    expect(page).toContain('compose(handAheadFile(file, ');
    const dress = readFileSync(join('src', 'app', 'hand-ahead-dress.ts'), 'utf8');
    expect(dress).toContain('aheadFile(file, (el) => takesPress(el) || RANK_WORDS.test(el.name))');
  }, READS_FILES_MS);

  it('a number is a number or a word that holds a figure; a name holds none', () => {
    expect(numbered({ vars: { a: 1 } })).toBe(true);
    expect(numbered({ vars: { a: 'x', b: '0.5' } })).toBe(true);
    expect(numbered({ vars: { a: '07:42' } })).toBe(true);
    expect(numbered({ vars: { a: 'War Barding' } })).toBe(false);
    expect(numbered({ vars: {} })).toBe(false);
    expect(numbered({})).toBe(false);
  }, READS_FILES_MS);

  it('a word that hangs on a thing\'s name alone stands, with its values as carried (a card\'s foot)', () => {
    for (const name of NAMES) {
      const of = (file: LayoutFile): [string, unknown][] => shown(file.elements).filter(named).map((el) => [el.name, el.vars]);
      expect(of(read(name)).length, name).toBeGreaterThan(0);
      expect(of(aheadFile(read(name), stays)), name).toEqual(of(read(name)));
    }
  }, READS_FILES_MS);

  it('every word that hangs on no number stands as carried', () => {
    for (const name of NAMES) {
      expect(fixed(read(name).elements).length, name).toBeGreaterThan(0);
      expect(fixed(aheadFile(read(name), stays).elements), name).toEqual(fixed(read(name).elements));
    }
  }, READS_FILES_MS);

  it('the file given is not touched: the hand is laid from it as carried', () => {
    for (const name of NAMES) {
      const file = read(name);
      aheadFile(file, stays);
      expect(file, name).toEqual(read(name));
    }
  }, READS_FILES_MS);
});
