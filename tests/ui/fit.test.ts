// M7, the fit test (kit/05-ARCHITECTURE.md l.239: "every string ... fits its room in every layout at every value
// of text_size_pct in the four windows, drawn in the real typefaces"; work/PHASE-2-MAP.md l.29, the row G1 l.185).
// Every word of every composed layout under src/ui/layouts/ is measured in its own room, at the file's own
// window family and Text size, with the widths of the plan's typeface (tests/ui/fit/measure.ts tells how, and
// what of the plan's lint it does not do). A screen joins by its folder alone.
// It prints, for each screen and in all: the keys drawn, the keys not in the text file, the keys that do not fit.
// PICK (kit/05-ARCHITECTURE.md l.239 says "drawn in the real typefaces" and LEAD-RULINGS LR512 (5)(a) that the
// fit is judged by the real measure alone; the faces are not in the built game yet): the measure here is the
// real face's widths from a table made of the font file, not a drawing in a browser. To undo: delete
// tests/ui/fit/ and judge in the page once the faces are in it.
import './fit/limit-files';
import { afterAll, describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import provenance from '../../src/data/provenance/text.json';
import text from '../../src/data/text.json';
import type { LayoutElement } from '../../src/ui/layouts';
import { FAMILIES } from '../../src/ui/window-rule';
import { fill, hasWords, nameOf, words } from '../../src/ui/words';
import { clean, judge, lineWidth, unknownChars } from './fit/measure';
import widths from '../../src/ui/face-widths.json';
import type { Judged } from './fit/measure';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';

const data = text as unknown as { placeholders: Record<string, { longest: string | number }>; rankCards: Record<string, unknown>; strings: Record<string, string> };
const textScales = (rules as unknown as { text_scales: number[] }).text_scales;
const longest: Record<string, string | number> = Object.fromEntries(Object.entries(data.placeholders).map(([name, row]) => [name, row.longest]));
const told_ = provenance as unknown as Record<string, { fills?: string } | undefined>;
/** A key's own bound, where its row of the text file states one ("Longest: `{amount}` `9,999`"): it comes before the blank's. */
function ownBound(key: string): Record<string, string> {
  const stated = /Longest:\s*((?:`\{\w+\}`\s*`[^`]*`[,\s]*)+)/.exec(told_[key]?.fills ?? '')?.[1] ?? '';
  return Object.fromEntries([...stated.matchAll(/`\{(\w+)\}`\s*`([^`]*)`/g)].map((m) => [m[1]!, m[2]!]));
}
const BY_CASE = /Longest: one case of the plan's own, by id/;
const BLANK = /\{(\w+)\}/;
const PLURAL = /\{\s*(\w+)\s*,\s*plural\s*,/g;

/**
 * The marks the plan's face does not hold (the table's `missing`, written by face-widths.py). An element whose whole
 * word is such marks is a picture of the kit: the app draws the mark by code in the element's box (the lead's ruling
 * of Dec 3, 2026, 1:52 AM MT, on the two caps of remap_keys). It is measured by its BOX and not as a word: the box
 * has a width and a height and stands whole inside the box of what holds it.
 */
const noGlyph = new Set((widths as unknown as { missing: string[] }).missing);
const isPicture = (drawn: string): boolean => clean(drawn) !== '' && [...clean(drawn)].every((ch) => noGlyph.has(ch));
function boxFault(el: LayoutElement, outer: LayoutElement[]): boolean {
  const [x, y, w, h] = el.box as [number, number, number, number];
  const room = outer[outer.length - 1]?.box as [number, number, number, number] | undefined;
  return !(w > 0 && h > 0) || (room !== undefined && (x < 0 || y < 0 || x + w > room[2] || y + h > room[3]));
}

interface Miss { file: string; who: string; key: string; judged: Judged }
interface Count {
  files: number; perFamily: Record<string, number>; perScale: Record<string, number>; strings: number;
  keys: Set<string>; unknown: Set<string>; unnamed: Set<string>; unfilled: Set<string>; noWidth: Set<string>; byCase: Set<string>;
  drawn: Miss[]; atLongest: Miss[]; longestJudged: number; pictures: number; boxes: string[];
}
const fresh = (): Count => ({ files: 0, perFamily: {}, perScale: {}, strings: 0, keys: new Set(), unknown: new Set(), unnamed: new Set(), unfilled: new Set(), noWidth: new Set(), byCase: new Set(), drawn: [], atLongest: [], longestJudged: 0, pictures: 0, boxes: [] });
const all = fresh();
const lines: string[] = [];

/** The words of a key with every blank at the longest value the text file names for it (the key's own bound, else the blank's); of a plural's forms, the widest in the style. */
function atLongest(key: string, el: LayoutElement): string | null {
  const template = data.strings[key]!;
  if (!BLANK.test(template) && !template.includes('plural')) return null;
  const counts = [...template.matchAll(PLURAL)].map((m) => m[1]!);
  const one = Object.fromEntries(counts.map((name) => [name, 1])); // the count one: the other form of an English plural
  const bound = { ...longest, ...ownBound(key) };
  const cases = [fill(template, bound), fill(template, { ...bound, ...one })];
  return cases.sort((a, b) => lineWidth(clean(b), el.style!, el.size!) - lineWidth(clean(a), el.style!, el.size!))[0]!;
}

const told = (m: Miss): string => `${m.file}: ${m.who} (${m.key}) "${m.judged.words}" at ${m.judged.size.toFixed(2)}: ${m.judged.widest.toFixed(1)} wide in ${m.judged.roomW.toFixed(1)}, ${m.judged.used} of ${m.judged.allowed} lines, over by ${Math.max(m.judged.overX, 0).toFixed(1)} across and ${Math.max(m.judged.overY, 0).toFixed(1)} down`;
const keysOf = (misses: Miss[]): string[] => [...new Set(misses.map((m) => m.key))].sort();

describe('M7: every word of a composed screen fits its room in the four windows at each Text size', () => {
  for (const screen of screenFolders()) {
    it(`${screen}: every word of every layout fits its room`, () => {
      const c = fresh();
      for (const held of layoutsOf(screen)) {
        const { file } = held;
        const at = `${screen}/${held.name}`;
        c.files += 1;
        c.perFamily[file.shape] = (c.perFamily[file.shape] ?? 0) + 1;
        c.perScale[String(file.text_scale)] = (c.perScale[String(file.text_scale)] ?? 0) + 1;
        for (const { el, who, outer } of everyElement(file)) {
          if (el.text_key === undefined && el.name_id === undefined && el.text === undefined) continue;
          const own = el as LayoutElement & { own_words?: boolean; longest_key?: string };
          const key = el.text_key ?? (el.name_id !== undefined ? `name:${el.name_id}` : `words:${el.name}`);
          expect(el.style !== undefined && el.size !== undefined && el.box !== undefined, `${at}: ${who} has words and no style, size or box`).toBe(true);
          let drawn: string;
          if (el.text_key !== undefined) {
            if (!hasWords(el.text_key)) { c.unknown.add(el.text_key); continue; }
            c.keys.add(el.text_key);
            drawn = words(el.text_key, el.vars);
            // A blank the layout does not fill is measured at its longest value, as the plan's lint measures it.
            if (BLANK.test(drawn)) { c.unfilled.add(el.text_key); drawn = fill(drawn, longest); }
          } else if (el.name_id !== undefined) {
            drawn = nameOf(el.name_id);
            // An id the build cannot name is drawn as itself in brackets: a fault of src/ui/words.ts, counted apart from the text keys.
            if (drawn === `[${el.name_id}]`) { c.unnamed.add(el.name_id); continue; }
          } else drawn = el.text!;
          // A mark the face does not hold is a picture: its box is measured, not a word.
          if (isPicture(drawn)) { c.pictures += 1; if (boxFault(el, outer)) c.boxes.push(`${at}: ${who}`); continue; }
          c.strings += 1;
          for (const ch of unknownChars(drawn, el.style!)) c.noWidth.add(ch);
          const judged = judge(el, file, drawn);
          if (!judged.fits) c.drawn.push({ file: at, who, key, judged });
          // The second count, the lint's --longest: a rank card and a box sized to its own words are left out, as there.
          if (el.text_key === undefined || own.own_words === true || own.longest_key !== undefined || el.text_key in data.rankCards) continue;
          // A key whose row bounds it by "one case of the plan's own, by id" is not the product of its blanks' longest values.
          if (BY_CASE.test(told_[el.text_key]?.fills ?? '')) { c.byCase.add(el.text_key); continue; }
          const long = atLongest(el.text_key, el);
          if (long === null) continue;
          c.longestJudged += 1;
          const again = judge(el, file, long);
          if (!again.fits) c.atLongest.push({ file: at, who, key, judged: again });
        }
      }
      lines.push(`fit: ${screen}: ${c.files} layouts (${tally(c.perFamily)}; Text size ${tally(c.perScale)}), ${c.strings} words measured, ${c.keys.size} keys drawn, ${c.unknown.size} keys not in the text file, ${c.unnamed.size} ids the build cannot name, ${keysOf(c.drawn).length} keys that do not fit (${c.drawn.length} places); with every blank at its longest value: ${keysOf(c.atLongest).length} keys do not fit (${c.atLongest.length} of ${c.longestJudged} places)${c.pictures > 0 ? `; marks the face does not hold, measured by their box: ${c.pictures}, ${c.boxes.length} not in their room` : ''}`);
      all.files += c.files; all.strings += c.strings; all.longestJudged += c.longestJudged;
      for (const [k, n] of Object.entries(c.perFamily)) all.perFamily[k] = (all.perFamily[k] ?? 0) + n;
      for (const [k, n] of Object.entries(c.perScale)) all.perScale[k] = (all.perScale[k] ?? 0) + n;
      for (const k of c.keys) all.keys.add(k);
      for (const k of c.unknown) all.unknown.add(k);
      for (const k of c.unnamed) all.unnamed.add(k);
      for (const k of c.unfilled) all.unfilled.add(k);
      for (const k of c.noWidth) all.noWidth.add(k);
      for (const k of c.byCase) all.byCase.add(k);
      all.drawn.push(...c.drawn); all.atLongest.push(...c.atLongest);
      // Each window family, and each Text size of the data, has a layout of this screen.
      expect(Object.keys(c.perFamily).filter((f) => !(FAMILIES as readonly string[]).includes(f)), `${screen}: a family the window rule does not name`).toEqual([]);
      expect(Object.keys(c.perScale).map(Number).sort(), `${screen}: the Text sizes its layouts are composed at`).toEqual([...textScales].sort());
      expect([...c.noWidth], `${screen}: characters src/ui/face-widths.json holds no width for (run tests/ui/fit/face-widths.py)`).toEqual([]);
      expect([...c.unknown].sort(), `${screen}: keys that are not in the text file`).toEqual([]);
      expect([...c.unnamed].sort(), `${screen}: ids of a layout the build cannot name (src/ui/words.ts nameOf)`).toEqual([]);
      expect(c.drawn.map(told), `${screen}: words that do not fit their room as drawn`).toEqual([]);
      expect(c.boxes, `${screen}: marks drawn by code whose box is not whole inside what holds it`).toEqual([]);
    });
  }

  afterAll(() => {
    const total = Object.keys(data.strings).length;
    const late = keysOf(all.atLongest);
    const list = (names: string[]): string => (names.length > 0 ? `: ${names.join(', ')}` : '');
    // The line that begins "M7: " is the one the gate of Phase 2 reads (tools/GATE-2.md, the tools builder's seam).
    console.log([
      ...lines,
      `fit: ALL: ${screenFolders().length} screens, ${all.files} layouts (${tally(all.perFamily)}; Text size ${tally(all.perScale)}), ${all.strings} words measured`,
      `fit: KEYS DRAWN: ${all.keys.size} of the ${total} of src/data/text.json (${total - all.keys.size} are drawn by no composed layout)`,
      `fit: KEYS NOT IN THE TEXT FILE: ${all.unknown.size}${list([...all.unknown].sort())}`,
      `fit: IDS THE BUILD CANNOT NAME (src/ui/words.ts nameOf draws "[id]"; not measured): ${all.unnamed.size}${list([...all.unnamed].sort())}`,
      `fit: KEYS THAT DO NOT FIT, as drawn: ${keysOf(all.drawn).length} (${all.drawn.length} places)${list(keysOf(all.drawn))}`,
      `fit: KEYS THAT DO NOT FIT, every blank at its longest value (printed, not failed: the lint's second count): ${late.length} (${all.atLongest.length} of ${all.longestJudged} places)${list(late)}`,
      `fit: keys left out of that second count, their bound being one case of the plan's own by id: ${all.byCase.size}${list([...all.byCase].sort())}`,
      `fit: keys drawn with a blank the layout does not fill (measured at the longest value): ${all.unfilled.size}${list([...all.unfilled].sort())}`,
      `M7: ${screenFolders().length} screens, ${all.files} layouts, ${all.strings} words measured; keys drawn ${all.keys.size}; keys not in the text file ${all.unknown.size}; keys that do not fit ${keysOf(all.drawn).length}; ids the build cannot name ${all.unnamed.size}`,
    ].join('\n'));
  });
});
