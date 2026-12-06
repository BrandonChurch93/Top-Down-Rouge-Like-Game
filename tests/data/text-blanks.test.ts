// A curly bracket left in a string the player reads is a fault everywhere (the lead's ruling of Dec 6, 2026,
// 2:16 AM MT). What the data can hold of it: every blank of every string of src/data/text.json is a blank of the
// text file's own table of blanks (its section 2; the one the packs alone read stands in packs-text.json), and
// the string with each blank at its longest value, each plural in each of its whole forms, holds no curly
// bracket. That a screen gives each blank its value when it shows the string is the screen's binder's to hold
// (src/ui/binders/). No key, no word and no blank's name is typed here.
import { describe, expect, it } from 'vitest';
import textData from '../../src/data/text.json';
import packsText from '../../src/data/packs-text.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
const data = textData as unknown as { strings: Record<string, string>; placeholders: Record<string, { longest: string | number }> };
const longest: Record<string, string> = Object.fromEntries(
  [...Object.entries((packsText as unknown as { placeholders: Record<string, { longest: string | number }> }).placeholders), ...Object.entries(data.placeholders)].map(([n, row]) => [n, String(row.longest)]),
);

/** The end of the bracket that opens at `open`. */
const closing = (text: string, open: number): number => {
  let depth = 0;
  for (let i = open; i < text.length; i++) { if (text[i] === '{') depth += 1; else if (text[i] === '}') { depth -= 1; if (depth === 0) return i; } }
  return -1;
};
/** Every whole form of a string with its blanks at their longest values; a blank the table does not hold stays as written. */
function forms(text: string): string[] {
  const open = text.indexOf('{');
  if (open < 0) return [text];
  const close = closing(text, open);
  if (close < 0) return [text];
  const inner = text.slice(open + 1, close), head = text.slice(0, open);
  const plural = /^\s*(\w+)\s*,\s*plural\s*,/.exec(inner);
  const rest = forms(text.slice(close + 1));
  let mine: string[];
  if (plural === null) mine = [inner.trim() in longest ? longest[inner.trim()]! : `{${inner}}`];
  else {
    const name = plural[1]!;
    mine = [];
    for (let i = plural[0].length; i < inner.length; i++) {
      if (inner[i] !== '{') continue;
      const end = closing(inner, i);
      if (end < 0) { mine.push(`{${inner}}`); break; }
      mine.push(...(name in longest ? forms(inner.slice(i + 1, end).replaceAll('#', longest[name]!)) : [`{${inner}}`]));
      i = end;
    }
    if (mine.length === 0) mine = [`{${inner}}`];
  }
  return mine.flatMap((m) => rest.map((r) => head + m + r));
}

describe('the blanks of the strings', () => {
  it('are blanks of the plan\'s own table of blanks, each with a longest value', () => {
    const unknown: string[] = [];
    let blanks = 0;
    for (const [key, words] of Object.entries(data.strings)) {
      for (const m of words.matchAll(/\{\s*(\w+)\s*(?=[},])/g)) { blanks += 1; if (!(m[1]! in longest) || longest[m[1]!] === '') unknown.push(`${key}: {${m[1]}}`); }
    }
    expect(blanks).toBeGreaterThan(0);
    expect(unknown).toEqual([]);
  }, READS_CARRIED_FILES_MS);

  it('leave no curly bracket in any string when each is at its longest value, in every whole form of a plural', () => {
    const left: string[] = [];
    let filled = 0;
    for (const [key, words] of Object.entries(data.strings)) {
      for (const form of forms(words)) { if (form !== words) filled += 1; if (/[{}]/.test(form)) left.push(`${key}: ${form}`); }
    }
    expect(filled).toBeGreaterThan(0);
    expect(left).toEqual([]);
  }, READS_CARRIED_FILES_MS);

  it('are found by the same reading on a made string: a blank the table does not hold stays, and is told', () => {
    const name = Object.keys(longest)[0]!;
    expect(forms(`A {${name}} b`)).toEqual([`A ${longest[name]} b`]);
    expect(forms(`A {${name}${name}_not_there} b`).some((f) => /[{}]/.test(f))).toBe(true);
    expect(forms(`{${name}, plural, one {# a} other {# as}}`)).toEqual([`${longest[name]} a`, `${longest[name]} as`]);
    expect(forms('A {b').some((f) => /[{}]/.test(f))).toBe(true);
  }, READS_CARRIED_FILES_MS);
});
