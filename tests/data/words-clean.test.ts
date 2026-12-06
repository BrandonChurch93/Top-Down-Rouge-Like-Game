// The words a player reads are clean (a held test in place of a scratch read: the lead's word of Dec 5, 2026,
// 2:20 AM MT, "a figure of a builder's own probe is STATED until a test holds it"). Every string of
// src/data/text.json: no mark of the plan's own writing left in it (a code mark, a bold mark, a backslash, a
// tag, a planning word), no doubled space, no space at an edge or before a stop, and blanks that read: each
// "{name}" a name, each plural of the one form the page fills ("{n, plural, one {..} other {..}}", src/ui/words.ts
// `fill`) with a branch for every count. Every line of a rank card fills exactly the blanks of its string, so no
// "{name}" reaches a card raw. No word of the game is typed here: every fault below is made from a string of
// the data, found by its shape.
import { describe, expect, it } from 'vitest';
import textJson from '../../src/data/text.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This reads a carried file.
const READS_A_CARRIED_FILE_MS = 60_000;

const strings = textJson.strings as unknown as Record<string, string>;
const rankCards = textJson.rankCards as unknown as Record<string, { lines: { key: string; fills?: Record<string, string | number> }[] }>;

/** The blanks of a text, or the fault that stops their reading. A plural names its count; its branches are read too. */
function blanksOf(text: string): { names: string[]; fault: string | null } {
  const names: string[] = [];
  const closeOf = (s: string, open: number): number => {
    let depth = 0;
    for (let i = open; i < s.length; i++) {
      if (s[i] === '{') depth++;
      else if (s[i] === '}' && --depth === 0) return i;
    }
    return -1;
  };
  const walk = (s: string): string | null => {
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '}') return 'a closing brace with no opening one';
      if (s[i] !== '{') continue;
      const close = closeOf(s, i);
      if (close < 0) return 'an opening brace that never closes';
      const inner = s.slice(i + 1, close);
      const plural = /^\s*(\w+)\s*,\s*plural\s*,/.exec(inner);
      if (plural) {
        names.push(plural[1]!);
        let rest = inner.slice(plural[0].length);
        const branches: string[] = [];
        while (rest.trim() !== '') {
          const head = /^\s*(=\d+|\w+)\s*\{/.exec(rest);
          if (!head) return `a plural whose branches do not read: "${rest.trim()}"`;
          const open = head[0].length - 1;
          const end = closeOf(rest, open);
          if (end < 0) return 'a plural branch that never closes';
          branches.push(head[1]!);
          const fault = walk(rest.slice(open + 1, end));
          if (fault) return fault;
          rest = rest.slice(end + 1);
        }
        if (!branches.includes('other')) return 'a plural with no branch "other": a count without its own branch shows nothing';
      } else if (/^\w+$/.test(inner)) names.push(inner);
      else return `a blank that is no name and no plural: "{${inner}}"`;
      i = close;
    }
    return null;
  };
  const fault = walk(text);
  return { names: [...new Set(names)], fault };
}

/** What is not clean in a text a player reads; none when it is. */
function faultsOf(text: string): string[] {
  const out: string[] = [];
  if (text === '') out.push('empty');
  if (text.includes('`')) out.push('a code mark');
  if (text.includes('**')) out.push('a bold mark');
  if (text.includes('\\')) out.push('a backslash');
  if (/<\/?[a-z][^>]*>/i.test(text)) out.push('a tag');
  if (/\bLR\d+\b|\bTODO\b|\bPROPOSAL\b/.test(text)) out.push('a planning word');
  if (text.includes('  ')) out.push('a doubled space');
  if (/^\s|\s$/.test(text)) out.push('a space at an edge');
  if (/\s[,.;:!?](\s|$)/.test(text)) out.push('a space before a stop');
  const { fault } = blanksOf(text);
  if (fault) out.push(fault);
  return out;
}

describe('the words a player reads', () => {
  it('are there', () => {
    expect(Object.keys(strings).length).toBeGreaterThan(0);
    expect(Object.keys(rankCards).length).toBeGreaterThan(0);
  }, READS_A_CARRIED_FILE_MS);

  it('hold no mark of the plan\'s writing, no stray space and blanks that read, string by string', () => {
    const said = Object.entries(strings).flatMap(([key, text]) => faultsOf(text).map((f) => `${key}: ${f}: ${JSON.stringify(text)}`));
    expect(said).toEqual([]);
  }, READS_A_CARRIED_FILE_MS);

  it('fill every blank of a rank card\'s line and no blank its string does not have', () => {
    const said: string[] = [];
    let lines = 0;
    for (const [card, c] of Object.entries(rankCards)) {
      for (const line of c.lines) {
        lines++;
        const text = strings[line.key];
        if (text === undefined) { said.push(`${card}: its line ${line.key} is no string of the data`); continue; }
        const need = blanksOf(text).names;
        const have = Object.keys(line.fills ?? {});
        for (const n of need) if (!have.includes(n)) said.push(`${card}: ${line.key} leaves {${n}} unfilled`);
        for (const h of have) if (!need.includes(h)) said.push(`${card}: ${line.key} is given ${h}, which its string does not hold`);
      }
    }
    expect(lines).toBeGreaterThan(0);
    expect(said).toEqual([]);
  }, READS_A_CARRIED_FILE_MS);
});

describe('a fault laid into a string of the data is named', () => {
  const all = Object.values(strings);
  // strings of the data by their shape: one with a blank and words around it, one with a plural, one of two words or more
  const withBlank = all.find((t) => /\w \{\w+\}/.test(t) && blanksOf(t).fault === null);
  const withPlural = all.find((t) => /,\s*plural\s*,/.test(t));
  const twoWords = all.find((t) => /^\w+ \w+/.test(t) && !t.includes('{'));

  it('finds the three shapes in the data', () => {
    expect(withBlank).toBeDefined();
    expect(withPlural).toBeDefined();
    expect(twoWords).toBeDefined();
    expect(faultsOf(withBlank!)).toEqual([]);
    expect(faultsOf(withPlural!)).toEqual([]);
    expect(faultsOf(twoWords!)).toEqual([]);
  }, READS_A_CARRIED_FILE_MS);

  it('a mark of the plan\'s writing, each by its name', () => {
    const t = twoWords!;
    const firstWord = /^\w+/.exec(t)![0];
    expect(faultsOf(t.replace(firstWord, `\`${firstWord}\``))).toEqual(['a code mark']);
    expect(faultsOf(t.replace(firstWord, `**${firstWord}**`))).toEqual(['a bold mark']);
    expect(faultsOf(t.replace(firstWord, `\\${firstWord}`))).toEqual(['a backslash']);
    expect(faultsOf(t.replace(firstWord, `<b>${firstWord}</b>`))).toEqual(['a tag']);
    expect(faultsOf('')).toEqual(['empty']);
  }, READS_A_CARRIED_FILE_MS);

  it('a stray space, each by its name', () => {
    const t = twoWords!;
    expect(faultsOf(t.replace(' ', '  '))).toEqual(['a doubled space']);
    expect(faultsOf(` ${t}`)).toEqual(['a space at an edge']);
    expect(faultsOf(`${t} `)).toEqual(['a space at an edge']);
    expect(faultsOf(`${t.replace(/[.!?]$/, '')} .`)).toEqual(['a space before a stop']);
  }, READS_A_CARRIED_FILE_MS);

  it('a blank that does not read: a brace lost, a brace too many, a blank of two words', () => {
    const t = withBlank!;
    const blank = /\{\w+\}/.exec(t)![0];
    expect(faultsOf(t.replace(blank, blank.slice(0, -1)))).toEqual(['an opening brace that never closes']);
    expect(faultsOf(t.replace(blank, blank.slice(1)))).toEqual(['a closing brace with no opening one']);
    const inner = blank.slice(1, -1);
    expect(faultsOf(t.replace(blank, `{${inner} ${inner}}`))).toEqual([`a blank that is no name and no plural: "{${inner} ${inner}}"`]);
  }, READS_A_CARRIED_FILE_MS);

  it('a plural with no branch for the other counts, and the names a plural gives', () => {
    const t = withPlural!;
    const read = blanksOf(t);
    expect(read.fault).toBeNull();
    expect(read.names.length).toBeGreaterThan(0);
    const other = t.indexOf('other');
    expect(other).toBeGreaterThan(0);
    const cut = `${t.slice(0, other)}}`;
    expect(faultsOf(cut)).toEqual(['a plural with no branch "other": a count without its own branch shows nothing']);
  }, READS_A_CARRIED_FILE_MS);

  it('a rank card\'s fills are read against the blanks of its string: a name the string holds, a name it does not', () => {
    const line = Object.values(rankCards).flatMap((c) => c.lines).find((l) => Object.keys(l.fills ?? {}).length > 0 && strings[l.key] !== undefined);
    expect(line).toBeDefined();
    const need = blanksOf(strings[line!.key]!).names;
    expect(Object.keys(line!.fills!).sort()).toEqual([...need].sort());
  }, READS_A_CARRIED_FILE_MS);
});
