// pipeline/WORDS-OVERRIDES.tsv: the words of the plan that a ruling changed, laid over the plan's own words.
// The sister of pipeline/OVERRIDES.tsv (pipeline/lib/overrides.mjs) for a string of the text file: the kit names a
// way to change a setting of the plan (AGENTS.md l.193, kit/05-ARCHITECTURE.md l.75) and none for a string, and
// no builder edits the planning record. Built on the lead's rulings of Dec 6, 2026, 2:12 AM and 2:16 AM MT.
//
// One line a string: the key, the plan's file and line, the plan's words as the line was written against them,
// the new words, the reason, the date, who asked. The plan's file and line stay the string's source; the row
// stands beside them in the provenance (`overridden`). The reader stops by name and never falls back:
//   the plan's line or words have moved (the row is read again against the plan);
//   a blank of the new words that is not a blank of the text file's own table of blanks (its section 2);
//   a string whose Status is MEASURED: a word drawn on a picture Brandon passed is kept as drawn;
//   new words that do not fit the string's own Room at Text 100 with every blank at its longest value, judged
//   as the plan's own check judges it (game-plan/model/check_text.py, fits(): the length model of the text
//   file, whose three figures are read from the text file's own line and never typed here).
import { parseTsv } from './util.mjs';

export const WORD_OVERRIDES_HEADER = ['key', 'plan_file', 'plan_line', 'plan_words', 'new_words', 'reason', 'date', 'who_asked'];

export class WordOverrideError extends Error {}

// A key as the text file writes one (pipeline/lib/words.mjs reads the same form inside code marks).
const KEY = /^[a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+$/;
// The text file's line of its length model, as it writes it ("### The length model (PROPOSAL)").
const MODEL = /Characters per line = floor\((\d+(?:\.\d+)?) x width \/ \(font size x k\)\)\. k = (\d+(?:\.\d+)?) for mixed case and (\d+(?:\.\d+)?) for a string in capitals\./;
// A bound a row of the text file states for itself in its cell Fills ("Longest: `{amount}` `9,999`"): it comes before the blank's.
const OWN_BOUND = /Longest:\s*((?:`\{\w+\}`\s*`[^`]*`[,\s]*)+)/;

export function readWordOverrides(where) {
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== WORD_OVERRIDES_HEADER.join('\t')) throw new WordOverrideError(`${where.path}: the header must be exactly: ${WORD_OVERRIDES_HEADER.join(' <tab> ')}`);
  const seen = new Set();
  return rows.map(({ line, cells }) => {
    const at = `${where.path}:${line}`;
    if (cells.length !== WORD_OVERRIDES_HEADER.length) throw new WordOverrideError(`${at}: ${cells.length} columns, ${WORD_OVERRIDES_HEADER.length} wanted`);
    const o = Object.fromEntries(WORD_OVERRIDES_HEADER.map((h, i) => [h, cells[i]]));
    for (const h of WORD_OVERRIDES_HEADER) if (o[h] === '') throw new WordOverrideError(`${at}: the column ${h} is empty`);
    if (!KEY.test(o.key)) throw new WordOverrideError(`${at}: "${o.key}" is no text key`);
    if (!/^\d+$/.test(o.plan_line)) throw new WordOverrideError(`${at}: plan_line is not a line number`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date)) throw new WordOverrideError(`${at}: the date is not written as year-month-day`);
    if (seen.has(o.key)) throw new WordOverrideError(`${at}: the key ${o.key} has two lines`);
    seen.add(o.key);
    return { ...o, plan_line: Number(o.plan_line), tsvLine: line };
  });
}

/** The three figures of the text file's length model, from the one line that writes them. */
export function readLengthModel(file, text) {
  const hits = text.split('\n').map((l, i) => ({ m: MODEL.exec(l), line: i + 1 })).filter((h) => h.m);
  if (hits.length !== 1) throw new WordOverrideError(`${file}: the line of the length model ("Characters per line = floor(... x width / (font size x k)). k = ... for mixed case and ... for a string in capitals.") stands ${hits.length} times; once is needed to judge the fit of changed words`);
  const [, share, mixed, capitals] = hits[0].m;
  return { file, line: hits[0].line, widthShare: Number(share), kMixed: Number(mixed), kCapitals: Number(capitals) };
}

/** The names of the blanks of a string: "{name}" and the selector of "{name, plural, ...}". Stops on a bracket left open. */
function blanksOf(words, at, key) {
  const names = [];
  let depth = 0;
  for (let i = 0; i < words.length; i++) {
    if (words[i] === '{') {
      if (depth === 0) {
        const m = /^\{\s*(\w+)\s*(\}|,\s*plural\s*,)/.exec(words.slice(i));
        if (!m) throw new WordOverrideError(`${at}: a curly bracket of ${key} stands open or holds no blank's name: ${JSON.stringify(words.slice(i, i + 24))}`);
        names.push(m[1]);
      }
      depth += 1;
    } else if (words[i] === '}') {
      depth -= 1;
      if (depth < 0) throw new WordOverrideError(`${at}: a curly bracket of ${key} closes what was not opened`);
    }
  }
  if (depth !== 0) throw new WordOverrideError(`${at}: a curly bracket of ${key} stands open`);
  return names;
}

/** The string with every blank at its longest value and every plural in its longest whole form (check_text.py, fill and expand_plural). */
export function atLongest(words, longest) {
  let out = '';
  for (let i = 0; i < words.length;) {
    if (words[i] !== '{') { out += words[i]; i += 1; continue; }
    let depth = 0, j = i;
    for (; j < words.length; j++) { if (words[j] === '{') depth += 1; else if (words[j] === '}') { depth -= 1; if (depth === 0) break; } }
    const inner = words.slice(i + 1, j);
    const plural = /^\s*(\w+)\s*,\s*plural\s*,/.exec(inner);
    if (!plural) out += String(longest[inner.trim()]);
    else {
      const forms = [];
      let d = 0, start = -1;
      for (let k = plural[0].length; k < inner.length; k++) {
        if (inner[k] === '{') { if (d === 0) start = k + 1; d += 1; } else if (inner[k] === '}') { d -= 1; if (d === 0) forms.push(inner.slice(start, k)); }
      }
      out += forms.map((f) => atLongest(f.replaceAll('#', String(longest[plural[1]])), longest)).reduce((a, b) => (b.length > a.length ? b : a), '');
    }
    i = j + 1;
  }
  return out;
}

/** check_text.py fits(): the letters a line holds by the model, a word wrap that breaks no word, the lines against the room's. */
export function fitOf(filled, room, model) {
  const capitals = filled.toUpperCase() === filled && /\p{L}/u.test(filled);
  const charsPerLine = Math.floor((model.widthShare * room.widthPt) / (room.sizePt * (capitals ? model.kCapitals : model.kMixed)));
  const lines = [];
  // a word is what stands between spaces; a no-break space joins two words into one that is not broken (Python's textwrap)
  for (const word of filled.split(/[ \t\n\r\f\v]+/).filter(Boolean)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && last.length + 1 + word.length <= charsPerLine) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  if (!lines.length) lines.push('');
  return { capitals, charsPerLine, lines: lines.length, longestLine: Math.max(...lines.map((l) => l.length)), fits: lines.length <= room.lines && lines.every((l) => l.length <= charsPerLine) };
}

/**
 * Lays the rows over the strings of the plan's text file (changes `strings` and `provenance` in place).
 * @param strings the strings of the text file, by key
 * @param provenance their sources, by key ({ file, line, status, room, fills })
 * @param rows of readWordOverrides
 * @param blanks the text file's table of blanks, by name ({ longest })
 * @param otherStrings the strings of the plan's other files, by key (a row over one of them stops)
 * @param model of readLengthModel, or a function that gives it (called only when a row is laid)
 * @returns the keys laid, in the table's order
 */
export function applyWordOverrides(strings, provenance, rows, blanks, otherStrings, fileName, model) {
  const laid = [];
  let m = null;
  for (const o of rows) {
    const at = `${fileName}:${o.tsvLine}`;
    const key = o.key;
    if (!Object.hasOwn(strings, key)) {
      if (Object.hasOwn(otherStrings, key)) throw new WordOverrideError(`${at}: ${key} is a string of another file of the plan, not of the text file; this table changes the words of the text file's rows`);
      throw new WordOverrideError(`${at}: the key ${key} is gone from the plan's text (no string of that key is read from it)`);
    }
    const p = provenance[key];
    if (p.file !== o.plan_file || p.line !== o.plan_line || strings[key] !== o.plan_words) {
      throw new WordOverrideError(`${at}: the plan's words of ${key} have moved: the line says ${o.plan_file}:${o.plan_line} = ${JSON.stringify(o.plan_words)}, the plan holds ${p.file}:${p.line} = ${JSON.stringify(strings[key])}`);
    }
    if (String(p.status ?? '').startsWith('MEASURED')) throw new WordOverrideError(`${at}: ${key} is MEASURED (${p.status}): a word drawn on a picture Brandon passed is kept as drawn, and no row changes it`);
    if (o.new_words === o.plan_words) throw new WordOverrideError(`${at}: the new words of ${key} are the plan's own; the row changes nothing and is taken out`);
    if (o.new_words.includes('`')) throw new WordOverrideError(`${at}: the new words of ${key} hold a code mark; they are written as the player reads them`);
    if (o.new_words !== o.new_words.trim()) throw new WordOverrideError(`${at}: the new words of ${key} open or end with a space`);
    const names = blanksOf(o.new_words, at, key);
    for (const n of names) if (!Object.hasOwn(blanks, n)) throw new WordOverrideError(`${at}: the blank {${n}} of ${key} is no blank of the plan's table of blanks; what fills a blank is the plan's to say`);
    // The fit at Text 100 in the string's own Room, every blank at its longest value (the row's own bound first).
    const room = p.room;
    if (!room || !(room.widthPt > 0 && room.sizePt > 0 && room.lines > 0)) throw new WordOverrideError(`${at}: ${key} has no Room written as width/size/lines on ${p.file}:${p.line}, so the fit of its new words cannot be judged`);
    const own = Object.fromEntries([...(OWN_BOUND.exec(p.fills ?? '')?.[1] ?? '').matchAll(/`\{(\w+)\}`\s*`([^`]*)`/g)].map((x) => [x[1], x[2]]));
    const longest = Object.fromEntries(names.map((n) => [n, own[n] ?? blanks[n].longest]));
    m ??= typeof model === 'function' ? model() : model;
    if (!m) throw new WordOverrideError(`${at}: the length model of the text file is not read, so the fit of ${key} cannot be judged`);
    const filled = atLongest(o.new_words, longest);
    const fit = fitOf(filled, room, m);
    if (!fit.fits) {
      throw new WordOverrideError(`${at}: the new words of ${key} do not fit its Room ${room.widthPt}/${room.sizePt}/${room.lines} (${p.file}:${p.line}) at Text 100: ${JSON.stringify(filled)}, with ${names.map((n) => `{${n}} at ${JSON.stringify(String(longest[n]))}`).join(', ') || 'no blank'}, takes ${fit.lines} lines of ${fit.charsPerLine} letters (its longest line ${fit.longestLine}), the room holds ${room.lines} (the length model of ${m.file}:${m.line})`);
    }
    strings[key] = o.new_words;
    provenance[key] = {
      ...p,
      overridden: {
        date: o.date, new_words: o.new_words, overridesFile: fileName, overridesLine: o.tsvLine, plan_words: o.plan_words, reason: o.reason, who_asked: o.who_asked,
        fit: { at: 'the Room as the text file writes it: the upright phone, the Text size not grown', longest: filled, blanks: longest, charsPerLine: fit.charsPerLine, lines: fit.lines, longestLine: fit.longestLine, roomLines: room.lines, model: m },
      },
    };
    laid.push(key);
  }
  return laid;
}
