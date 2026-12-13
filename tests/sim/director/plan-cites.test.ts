// THE LINES OF THE PLAN THAT THE COMMENTS OF THE MINUTE'S PLAN NAME (src/sim/director/plan-of-level.ts), held
// against the plan's own file, game-plan/ENEMIES-behaviours.md.
//
// WHY. The kit's rule 5 asks a PICK to name "the plan file and line", and a reader of a comment goes to that
// line. The test of the plan's table, tests/sim/director/minute-rows-plan.test.ts (the keeper's row O827),
// found the table's rows by search and so showed that comments of plan-of-level.ts name a line beside the one
// their quoted words stand on: the words of the 240 s row under the number of the 300 s row, and the words of
// the 840 s row under the number of the 900 s row ("Lord duel only"). Named NOT DONE in that head's hand-in.
//
// WHAT IS HELD, a clause a test:
//  - the reader reads something: the file has comments, quotes in them, and quotes it can judge;
//  - every quote that stands on ONE line of the plan stands on a line that the cite before it names;
//  - the reader is no yes-sayer: the plan's own words under their own line pass, and under the line after it
//    they are named.
//
// HOW A COMMENT IS READ. A run of comment lines is one comment, its lines joined by one space. A quote is the
// words between two double marks; " ... " in a quote parts it, and each part is sought by itself. A quote is
// JUDGED when each of its parts stands on exactly one line of the plan and all on the same line. Its cite is
// the last cite before it in the same comment: "l." and a number, and the numbers joined to it by ", ", " and "
// or " to " (a run from the first to the last) are one cite of several lines. A cite that follows the name of
// another book of the plan in its comment is that book's and is not judged here. A comment that names no book
// before its cite is read as naming this file's book: every cite of plan-of-level.ts that names none is of
// ENEMIES-behaviours.md (read, Dec 12, 2026).
//
// WHAT THE READER DOES NOT JUDGE: a cite with no quoted words after it; words that stand on no line of the
// plan or on more than one (a ruling's words, a word like "known"); a comment at the end of a line of code.
//
// NO NUMBER OF THE GAME IS TYPED: a line's number is found by search in the plan's text. It reads two files,
// lays no bed and rides no loop: the same at every view.
import { describe, expect, it, vi } from 'vitest';
import { text } from './driver';

/**
 * The time limit of one test of this file, in milliseconds: a limit of the test's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack ...; none
 * stands on vitest's own 5,000"). It reads two files and rides no loop.
 */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

/** The book of the plan the file's cites name, and the file. */
const BOOK = 'ENEMIES-behaviours.md';
const FILE = ['src', 'sim', 'director', 'plan-of-level.ts'];

const planLines = text('game-plan', BOOK).split('\n');

/** A comment: its lines joined, and for each of its characters the line of the file it stands on, from one. */
interface Comment { words: string; at: number[] }
/** A quote the reader judged: its words, the line of the plan they stand on, the lines its cite names. */
interface Judged { srcLine: number; words: string; standsAt: number; cited: number[] }
interface Reading { comments: number; quotes: number; judged: Judged[]; misses: Judged[] }

const COMMENT_LINE = /^\s*(?:\/\*\*?|\*(?!\/)|\/\/)\s?(.*)$/;
const CITE = /l\.(\d+)((?:(?:, | and | to )l\.\d+)*)/g;
const CITE_MORE = /(, | and | to )l\.(\d+)/g;
const QUOTE = /"([^"]+)"/g;
const A_BOOK = /[A-Za-z][A-Za-z0-9_-]*\.md/g;
const PARTS = / ?\.\.\. ?/;
const RUN = ' to ';

function commentsOf(source: string): Comment[] {
  const out: Comment[] = [];
  let open: Comment | null = null;
  const lines = source.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const m = COMMENT_LINE.exec(lines[i]!);
    if (m === null) {
      open = null;
      continue;
    }
    if (open === null) {
      open = { words: '', at: [] };
      out.push(open);
    }
    const t = `${m[1]!.replace(/\*\/\s*$/, '').trim()} `;
    for (let k = 0; k < t.length; k += 1) open.at.push(i + 1);
    open.words += t;
  }
  return out;
}

/** The lines of the plan, from one, on which the words stand. */
function linesOf(words: string): number[] {
  const out: number[] = [];
  for (let i = 0; i < planLines.length; i += 1) if (planLines[i]!.includes(words)) out.push(i + 1);
  return out;
}

function read(source: string): Reading {
  const reading: Reading = { comments: 0, quotes: 0, judged: [], misses: [] };
  for (const c of commentsOf(source)) {
    reading.comments += 1;
    const cites = [...c.words.matchAll(CITE)].map((m) => {
      const lines = [Number(m[1])];
      for (const more of m[2]!.matchAll(CITE_MORE)) {
        const last = Number(more[2]);
        if (more[1] === RUN) for (let n = lines[lines.length - 1]! + 1; n < last; n += 1) lines.push(n);
        lines.push(last);
      }
      return { start: m.index, end: m.index + m[0].length, lines };
    });
    for (const q of c.words.matchAll(QUOTE)) {
      reading.quotes += 1;
      const parts = q[1]!.split(PARTS).map((p) => p.trim()).filter((p) => p.length > 0);
      const stands = parts.map(linesOf);
      if (stands.length === 0 || stands.some((s) => s.length !== 1) || stands.some((s) => s[0] !== stands[0]![0])) continue;
      const before = cites.filter((cite) => cite.end <= q.index);
      if (before.length === 0) continue;
      const cite = before[before.length - 1]!;
      const books = [...c.words.slice(0, cite.start).matchAll(A_BOOK)].map((b) => b[0]);
      if (books.length > 0 && books[books.length - 1] !== BOOK) continue;
      const one: Judged = { srcLine: c.at[q.index]!, words: q[1]!, standsAt: stands[0]![0]!, cited: cite.lines };
      reading.judged.push(one);
      if (!cite.lines.includes(one.standsAt)) reading.misses.push(one);
    }
  }
  return reading;
}

const reading = read(text(...FILE));

describe('the lines of the plan that the comments of the minute\'s plan name (src/sim/director/plan-of-level.ts against game-plan/ENEMIES-behaviours.md)', () => {
  it('the reader reads something: the file has comments, quotes in them, and quotes that stand on one line of the plan under a cite', { timeout: LIMIT_MS }, () => {
    console.log(`CITES: ${reading.comments} comments, ${reading.quotes} quotes, ${reading.judged.length} judged, ${reading.misses.length} under a line they do not stand on`);
    expect(reading.comments).toBeGreaterThan(0);
    expect(reading.quotes).toBeGreaterThan(0);
    expect(reading.judged.length).toBeGreaterThan(0);
  });

  it('every quote that stands on one line of the plan stands on a line that the cite before it names', { timeout: LIMIT_MS }, () => {
    const named = reading.misses.map((m) => `${FILE.join('/')} l.${m.srcLine}: "${m.words}" stands at l.${m.standsAt} of ${BOOK}; the cite before it names l.${m.cited.join(', l.')}`);
    expect(named).toEqual([]);
  });

  it('the reader is no yes-sayer: the plan\'s own words under their own line pass, and under the line after it they are named', { timeout: LIMIT_MS }, () => {
    expect(reading.judged.length).toBeGreaterThan(0);
    const { words, standsAt } = reading.judged[0]!;
    const right = read(`// (${BOOK} l.${standsAt}, "${words}")`);
    expect(right.judged.length).toBe(1);
    expect(right.misses).toEqual([]);
    const after = read(`// (${BOOK} l.${standsAt + 1}, "${words}")`);
    expect(after.judged.length).toBe(1);
    expect(after.misses.map((m) => m.standsAt)).toEqual([standsAt]);
    expect(after.misses.map((m) => m.cited)).toEqual([[standsAt + 1]]);
    // a run of lines names every line of it, the first and the last and those between
    const run = read(`// (l.${standsAt - 1} to l.${standsAt + 1}, "${words}")`);
    expect(run.misses).toEqual([]);
    // a cite of another book is not this book's
    const other = read(`// (BALANCE.md l.${standsAt + 1}, "${words}")`);
    expect(other.judged).toEqual([]);
  });
});
