// KIT 195, THE COMMIT A TOOL OF THE KIT READS (the keeper's line under row O2899 of work/OWED.md, for the kit's folders).
//
// THE FAULT, as the row words it: "THE TRAILER CHECK BEFORE A PUSH READS A REF THAT A SEAT FETCHING BY SHA NEVER MOVES".
// The ref is the remote's name for main as a clone last saw it. A seat that fetches main by its full sha (the disk
// order) never moves that name, so a tool that reads it reads an OLD main and says nothing. THE RULING on the
// trailers (the lead's tb194 (4) of Dec 10, 2026, 9:58 PM MT, as tools/lib/trailers.mjs l.1 to l.3 quotes it): "the
// trailer check is typed against the full sha of main, read from GitHub by its one ref, and the line of the step
// before a push is yours to build"; the tools' builder built it (tools/pre-push.mjs, the word `--trailers`).
//
// The kit's tools held the same name: as the commit `--take` reads the record from where no `--rev` is given
// (pipeline/art/ui_kit.mjs), as the same default of three makers and sheets, as the typed commit of three more, and
// as a typed command in the join's lines (assets-src/ui-kit/join/JOIN.md) and in two notes. Held here:
//   - NO FILE OF THE KIT'S CODE OR OF ITS COMMANDS TYPES THAT NAME: every text file of pipeline/art/ui_kit.*, of
//     assets-src/ui-kit/ and of tests/world/kit/. Left out, by name: assets-src/ui-kit/RECIPE.md, the kit's record of
//     what was read and when; its old lines say what was typed then and are not written anew;
//   - A TOOL THAT READS A COMMIT READS THE ONE THE SEAT STANDS ON WHERE NONE IS NAMED: each of the seven names HEAD
//     (PICK, pipeline/art/ui_kit.mjs at `take`), and `--rev` still names another where the tool takes the word;
//   - THE JOIN'S LINES NAME THE TOOLS' BUILDER'S WORD for the trailers, as tools/pre-push.mjs spells it.
// NOT ASKED HERE: that a take with no `--rev` gives the kit that stands (a make: it writes kit.json and original/;
// the builder rides it by hand); the other folders of the repo (src/packs/carry.mjs holds the same default: not the
// kit's file).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, SRC } from '../../../pipeline/art/ui_kit.mjs';

/** The limit of a test that reads carried files (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
/** The name a seat that fetches by sha never moves; put together here, so that this file does not type it. */
const STALE = ['origin', 'main'].join('/');
/** What a tool reads where no commit is named: the commit the seat stands on. */
const STANDS = 'HEAD';
const SCRIPTS = 'pipeline/art';
const TESTS = 'tests/world/kit';
/** The files that are text: code, commands, records and lists (a picture or a face holds no command). */
const TEXT = /\.(py|mjs|js|ts|sh|md|json|txt|tsv)$/;
/** The kit's record of what was read and when: its old lines stay as they were typed. */
const HISTORY = [`${SRC}/RECIPE.md`];
const JOIN = `${SRC}/join/JOIN.md`;
/** The step before a push, the tools' builder's, and how its text names the word that reads the trailers alone. */
const STEP = 'tools/pre-push.mjs';
const WORD_OF_STEP = /^\s*trailers: '(--[a-z-]+)',$/m;

/**
 * The seven that read a commit, each with where its text names the commit read with no word given. A pattern
 * captures the name; every capture is asked, and a pattern that captures nothing is a red (the text moved).
 */
const READERS: { file: string; names: RegExp[] }[] = [
  { file: `${SCRIPTS}/ui_kit.mjs`, names: [/^export function take\(root = ROOT, rev = '([^']*)'\) \{$/gm, /take\(ROOT, value\('--rev'\) \?\? '([^']*)'\)/g] },
  { file: `${SRC}/bands/make.py`, names: [/if '--rev' in argv else '([^']*)'$/gm] },
  { file: `${SRC}/wells/make.py`, names: [/if '--rev' in argv else '([^']*)'$/gm] },
  { file: `${SRC}/proof_defeat_art.py`, names: [/if '--rev' in argv else '([^']*)'$/gm] },
  { file: `${SRC}/title/standin.py`, names: [/^REV = '([^']*)'$/gm] },
  { file: `${SRC}/proof_title.py`, names: [/'show', f'([^:{']*):\{/g] },
  { file: `${SRC}/proof_pause.py`, names: [/'show', f'([^:{']*):\{/g] },
];

const text = (path: string): string => readFileSync(join(ROOT, path), 'utf8');

/** Every file under a folder, by its path from the repo's root. */
function walk(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).sort().flatMap((name) => {
    const path = `${dir}/${name}`;
    return statSync(join(ROOT, path)).isDirectory() ? walk(path) : [path];
  });
}

/** The text files of the kit's three places: the scripts of its name, its folder, its tests. */
function kitTexts(): string[] {
  const scripts = readdirSync(join(ROOT, SCRIPTS)).sort().filter((n) => n.startsWith('ui_kit.')).map((n) => `${SCRIPTS}/${n}`);
  return [...scripts, ...walk(SRC), ...walk(TESTS)].filter((p) => TEXT.test(p));
}

describe('the kit: no file of its code or commands types the name a seat that fetches by sha never moves (O2899)', { timeout: READS_MS }, () => {
  it('holds the name in no text file of pipeline/art/ui_kit.*, assets-src/ui-kit/ and tests/world/kit/, the record of what was read left out by name', () => {
    const files = kitTexts();
    // The walk reads what it says: the readers, the join's lines, the record left out and this file are among them.
    for (const must of [...READERS.map((r) => r.file), JOIN, ...HISTORY, `${TESTS}/ui_kit.rev.test.ts`]) expect(files, must).toContain(must);
    const typed: string[] = [];
    for (const file of files) {
      if (HISTORY.includes(file)) continue;
      text(file).split('\n').forEach((line, i) => { if (line.includes(STALE)) typed.push(`${file} l.${i + 1}`); });
    }
    expect(typed, `types ${STALE}`).toEqual([]);
    // The record left out is left out for what it holds: it does type the name, in lines of what was read then.
    for (const file of HISTORY) expect(text(file).includes(STALE), `${file} is left out and holds no such line: take it off HISTORY`).toBe(true);
  });
});

describe('the kit: a tool that reads a commit reads the one the seat stands on where none is named (O2899)', { timeout: READS_MS }, () => {
  it('names HEAD in each of the seven, at every place its text names the commit read', () => {
    for (const reader of READERS) {
      const source = text(reader.file);
      for (const pattern of reader.names) {
        const named = [...source.matchAll(pattern)].map((m) => m[1]);
        expect(named.length, `${reader.file}: ${pattern} finds no place`).toBeGreaterThan(0);
        expect(named, `${reader.file}: ${pattern}`).toEqual(named.map(() => STANDS));
      }
    }
  });
});

describe('the kit: the lines of its join read the trailers by the tools\' builder\'s word (O2899, tb194 (4))', { timeout: READS_MS }, () => {
  it('names the step before a push with the word its own text gives, and no log typed by hand', () => {
    const word = WORD_OF_STEP.exec(text(STEP))?.[1];
    expect(word, `${STEP} names no word for the trailers`).toBeDefined();
    const lines = text(JOIN).split('\n');
    expect(lines.filter((l) => l.startsWith(`node ${STEP} ${word}`)), `${JOIN}: the line of the trailers`).toHaveLength(1);
    expect(lines.filter((l) => /^git log .*trailers/.test(l)), `${JOIN}: a log of the trailers typed by hand`).toEqual([]);
  });
});
