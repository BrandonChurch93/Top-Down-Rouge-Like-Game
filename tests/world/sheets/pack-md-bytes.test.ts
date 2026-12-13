// THE BYTES OF THE PACKS AS `pipeline/art/PACK.md` SAYS THEM, HELD TO THE PACKS (the keeper's row O3002: "lines of
// `pipeline/art/PACK.md` give old figures of the packs' bytes"; the sheets' builder's word of Dec 12, 2026, 6:17 PM
// MT, whose file it is: "a failing test first that holds the lines against the packs (each pack.json names its
// sheets' bytes in its own "bytes" words; the pack.json's own size by the file), so the next old figure reads red").
// WHAT IS HELD: the figures PACK.md gives for today's packs in four places: the bytes of each whole land, the
// page's first load (the shared pack), the level's start (the land's list and the sheets the line names), and the
// one base tile of the floor. Each is found by the words that stand round it, never by a line's number, and no
// figure is typed here: every one is read from PACK.md and reckoned from the packs.
// WHAT IS NOT HELD: the figures of earlier rounds that stand in brackets behind today's (history, as written); the
// code's bytes in the page's script (they want a run of `src/world/sheets/dev/bytes.mjs`); the load time, UNKNOWN.
// That a list's `bytes` words are the files' own bytes is held by tests/world/sheets/bytes.test.ts, not here.
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. A page of words
// and some lists are read from the disk; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const OUT = join(ROOT, 'public', 'assets');
const PAGE = 'pipeline/art/PACK.md';
const LIST = 'pack.json';
const page = readFileSync(join(ROOT, PAGE), 'utf8');

interface Sheet { file: string; bytes: number }
/** The list of a pack: the sheets it names, each with its bytes in the list's own words. */
const sheetsOf = (pack: string): Sheet[] => (JSON.parse(readFileSync(join(OUT, pack, LIST), 'utf8')) as { sheets: Sheet[] }).sheets;
/** The bytes of a pack's list itself, by the file. */
const listBytes = (pack: string): number => statSync(join(OUT, pack, LIST)).size;
const sum = (sheets: Sheet[]): number => sheets.reduce((n, s) => n + s.bytes, 0);
/** A figure as PACK.md writes it, its thousands set off by commas. */
const figure = (said: string): number => Number(said.replace(/,/g, ''));
/** A figure of PACK.md, in a pattern. */
const N = '([\\d,]+)';
/** The one place of PACK.md a pattern finds: the test stops if the words round a figure are gone or stand twice. */
const place = (pattern: string): RegExpExecArray => {
  const found = [...page.matchAll(new RegExp(pattern, 'g'))];
  expect(found.length, `${PAGE}: ${pattern}`).toBe(1);
  return found[0]!;
};

describe('the bytes of the packs as PACK.md says them are the bytes of the packs', () => {
  it('the bytes of each whole land: its list by the file and the sheets its list names', () => {
    const said = place('the bytes of a whole land, its sheets and its `pack\\.json`: (.*)')[1]!;
    const lands = [...said.matchAll(new RegExp(`(\\w+) ${N}(?: \\((\\d+) sheets ${N}, \`pack\\.json\` ${N}\\))?(?:;|\\.)`, 'g'))];
    expect(lands.length).toBeGreaterThan(0);
    // nothing of the line is left unread: each land ends with its mark, and the marks are as many as the lands
    expect(said.split(/;|\.$/).filter((part) => part.trim().length > 0)).toHaveLength(lands.length);
    for (const [, land, whole, count, ofSheets, ofList] of lands) {
      const sheets = sheetsOf(land!);
      expect(figure(whole!), `${land}, the whole land`).toBe(sum(sheets) + listBytes(land!));
      if (count === undefined) continue;
      expect(Number(count), `${land}, its sheets`).toBe(sheets.length);
      expect(figure(ofSheets!), `${land}, its sheets' bytes`).toBe(sum(sheets));
      expect(figure(ofList!), `${land}, its list`).toBe(listBytes(land!));
    }
  });

  it('the page\'s first load: the shared pack\'s list, its sheets and the sum of the two', () => {
    const [, pack, ofList, count, ofSheets, whole] = place(`\`(\\w+)/pack\\.json\` ${N}, (\\d+) sheets ${N} \\| ${N} \\(`);
    const sheets = sheetsOf(pack!);
    expect(figure(ofList!), `${pack}, its list`).toBe(listBytes(pack!));
    expect(Number(count), `${pack}, its sheets`).toBe(sheets.length);
    expect(figure(ofSheets!), `${pack}, its sheets' bytes`).toBe(sum(sheets));
    expect(figure(whole!), `${pack}, the first load`).toBe(sum(sheets) + listBytes(pack!));
  });

  it('the level\'s start: the land\'s list, the sheets the line names out of the land\'s own, and the sum of the two', () => {
    const [, pack, ofList, count, all, names, ofSheets, whole] = place(`\`(\\w+)/pack\\.json\` ${N}, (\\d+) of the (\\d+) sheets \\(([^)]*)\\) ${N} \\| ${N} \\(`);
    const sheets = sheetsOf(pack!);
    expect(figure(ofList!), `${pack}, its list`).toBe(listBytes(pack!));
    expect(Number(all), `${pack}, its sheets`).toBe(sheets.length);
    // the line names the first sheet whole and each other by its end alone: `la1-0`, `-1`, ...
    const named = [...names!.matchAll(/`([^`]+)`/g)].map((m) => (m[1]!.startsWith('-') ? `${pack}${m[1]}` : m[1]!));
    expect(named).toHaveLength(Number(count));
    expect(new Set(named).size).toBe(named.length);
    const picked = named.map((name) => sheets.filter((s) => s.file.startsWith(`${name}.`)));
    for (const [i, hit] of picked.entries()) expect(hit, named[i]).toHaveLength(1);
    const these = picked.map((hit) => hit[0]!);
    expect(figure(ofSheets!), `${pack}, the named sheets' bytes`).toBe(sum(these));
    expect(figure(whole!), `${pack}, the level's start`).toBe(sum(these) + listBytes(pack!));
  });

  it('the one base tile of the floor: the bytes the page says are the bytes its pack\'s list names', () => {
    const [, said, file] = place(`${N} bytes are the floor's one base tile \\(\`([^\`]+)\`\\)`);
    const lists = [...page.matchAll(/`(\w+)\/pack\.json`/g)].map((m) => m[1]!);
    const hits = [...new Set(lists)].flatMap((pack) => sheetsOf(pack).filter((s) => s.file === file));
    expect(hits, file).toHaveLength(1);
    expect(figure(said!), file).toBe(hits[0]!.bytes);
  });
});
