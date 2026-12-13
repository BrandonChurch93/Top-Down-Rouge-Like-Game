// THE OBSIDIAN EMBER ON A DARK FLOOR, AT THE GAME'S OWN SIZE: ONE WORKING SHEET, A LAY ON A PAINTING, NO STILL OF THE
// GAME, NOT APPROVED, bound nowhere (the lead's kp136 of Dec 13, 2026, 11:22 AM MT: "ONE ROW by the script, no ride and
// no take: the Obsidian Ember with its matching cloak and with the crimson, and the knight as he is today beside them,
// laid at the games own size on a cut of Brandons approved picture of the DARKEST land (your own measure names the
// picture; its figure STATED on the sheet; its px untouched), the computer at the closer start and the upright phone,
// one pane of them inside a danger mark. Said on the sheet in plain words: a lay on a painting, no still of the game").
// WRITTEN RED FIRST: every clause reads the record, and on the tree before the script's one run with --sheet no record
// stands. The script is `assets-src/rider/outfitter/dark-floor.py`; its record `dark-floor.json`; its words
// `dark-floor-sheet.json`; its one sheet in `assets-src/rider/proof/`.
// WHAT IS HELD: the record says what it is; its lands are the lands of the list of what Brandon approved, each by its
// row's sha256, and the darkest is the one of the least lightness the record carries; the floor is a box of that
// picture at its own pixels, at the words' corner, as large as a panel of the sheet of kp131; the panes are the
// words', and among them stand the three the lead asks; an Ember figure carries the cut, the scale and the turn of its
// scene of the record of kp131, and the knight of today the approved default cut; the fill is the data's by their
// names; the sheet is the file the record names; the words say in plain words what the sheet is.
// WHAT IS NOT HELD: the pictures of the lands themselves (a seat may not hold them), so that a land's lightness is
// what the record carries is the script's own measure, STATED here; so are the count of seen pixels by which the
// knight of today is as large as the Ember, and every pixel of the sheet. No number of the game is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are read
// from the disk and hashed; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/outfitter';
const RECORD = `${AT}/dark-floor.json`;
const FIGHT = `${AT}/fight-dyes.json`;
const DEFAULT = `${AT}/default.json`;
const APPROVED = 'references/approved/APPROVED.tsv';
const DATA = 'src/data';
/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
/** A land's picture in the list of what Brandon approved: its key. */
const LAND = /^LA\d+$/;
/** The lead's plain words for the sheet. */
const PLAIN = 'A LAY ON A PAINTING, NO STILL OF THE GAME';
const RULING = 'kp136';
/** The data's names of a danger mark's fill. */
const NAME_KEY = 'danger_mark_palette';
const STRENGTH_KEY = 'mark_fill_release_pct';
const FILL_HEAD = 'Translucent fill';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

type Pair = [number, number];
interface Figure { name: string; file: string; sha256: string; scale: number; mirrored: boolean; sizePx: Pair; atPx: Pair }
interface Pane { id: string; scene: string; window: string; view: string; wash: boolean; figures: Record<string, Figure> }
interface Record_ {
  what: string; status: string; takes: number; bound: string; pack: string; words: string;
  lands: Record<string, { sha256: string; px: Pair; light: number }>;
  darkest: string;
  floor: { of: string; atPx: Pair; sizePx: Pair; scale: number };
  wash: { palette: string; colour: string; strengthPct: number };
  order: string[];
  panes: Pane[];
  sheet: { file: string; bytes: number; sha256: string };
}
interface Words {
  what: string; standing: string; title: string; says: string; faults: string; file: string; cutAtPx: Pair;
  panes: { id: string; scene: string; wash: boolean; says: string }[];
  figures: { id: string; name: string; asLargeAs?: string }[];
}
interface Look { file: string; sha256: string; scale: number; mirrored: boolean }
interface Fight { panelPx: Pair; scenes: Record<string, { window: string; view: string; looks: Record<string, Look> }> }
const record = (): Record_ => json<Record_>(RECORD);
const words = (r: Record_): Words => json<Words>(`${AT}/${r.words}`);
const fight = (): Fight => json<Fight>(FIGHT);

describe('the Obsidian Ember on a dark floor at the game\'s own size: one working sheet, a lay on a painting (kp136)', () => {
  it('the record says what it is: no take, a working sheet not approved, bound nowhere, in no pack', () => {
    const r = record();
    expect([r.what, r.takes]).toEqual([words(r).what, 0]);
    expect(r.status).toContain('NOT APPROVED');
    expect([r.bound.startsWith('nowhere'), r.pack.startsWith('none')]).toEqual([true, true]);
  });

  it('the lands are those of the list of what Brandon approved, each by its row\'s sha256, and the darkest is the one of the least lightness', () => {
    const r = record();
    const rows = read(APPROVED).toString('utf8').split('\n').map((l) => l.split('\t'));
    const head = rows[0] ?? [];
    const listed = rows.filter((c) => LAND.test(c[head.indexOf('key')] ?? '')).map((c) => [c[head.indexOf('key')], c[head.indexOf('sha256')]]);
    expect(Object.entries(r.lands).map(([k, l]) => [k, l.sha256])).toEqual(listed);
    const least = Math.min(...Object.values(r.lands).map((l) => l.light));
    expect(Object.keys(r.lands).filter((k) => r.lands[k]?.light === least)).toEqual([r.darkest]);
  });

  it('the floor is a box of the darkest picture at its own pixels, at the words\' corner, as large as a panel of the sheet of kp131', () => {
    const r = record();
    const px = r.lands[r.darkest]?.px ?? [0, 0];
    expect([r.floor.of, r.floor.scale, r.floor.atPx, r.floor.sizePx]).toEqual([r.darkest, 1, words(r).cutAtPx, fight().panelPx]);
    expect([r.floor.atPx[0] >= 0, r.floor.atPx[1] >= 0, r.floor.atPx[0] + r.floor.sizePx[0] <= px[0], r.floor.atPx[1] + r.floor.sizePx[1] <= px[1]]).toEqual([true, true, true, true]);
  });

  it('the panes are the words\', and among them stand the computer at the closer start, the upright phone, and one inside a danger mark', () => {
    const r = record();
    expect(r.panes.map((p) => [p.id, p.scene, p.wash])).toEqual(words(r).panes.map((p) => [p.id, p.scene, p.wash]));
    const bare = r.panes.filter((p) => !p.wash).map((p) => p.window);
    expect([bare.includes('wide'), bare.includes('phoneUpright'), r.panes.filter((p) => p.wash).length]).toEqual([true, true, 1]);
    for (const p of r.panes) expect([p.window, p.view], p.id).toEqual([fight().scenes[p.scene]?.window, 'the closer start']);
  });

  it('an Ember figure carries the cut, the scale and the turn of its scene of the record of kp131; the knight of today the approved default cut, turned as the Ember beside him', () => {
    const r = record();
    const w = words(r);
    expect(r.order).toEqual(w.figures.map((f) => f.id));
    const cut = json<{ cut: { file: string; sha256: string } }>(DEFAULT).cut;
    for (const p of r.panes) {
      const looks = fight().scenes[p.scene]?.looks ?? {};
      for (const f of w.figures) {
        const g = p.figures[f.id];
        const like = looks[f.asLargeAs ?? f.id];
        // The knight of today's scale is NOT HELD: it is the script's count of seen pixels (see the head).
        const ember = f.asLargeAs === undefined;
        const want = ember ? [like?.file, like?.sha256, like?.mirrored, like?.scale] : [cut.file, cut.sha256, like?.mirrored];
        expect(ember ? [g?.file, g?.sha256, g?.mirrored, g?.scale] : [g?.file, g?.sha256, g?.mirrored], `${p.id} ${f.id}`).toEqual(want);
        expect(sha(`${AT}/${g?.file}`), `${p.id} ${f.id}`).toBe(g?.sha256);
      }
    }
  });

  it('the fill of the danger mark is the data\'s, by their names: the palette the setting names, its colour in the plan\'s table, the strength at the release', () => {
    const r = record();
    const name = json<Record<string, { value: string }>>(`${DATA}/settings.json`)[NAME_KEY]?.value;
    const strength = json<{ prose: Record<string, { value: number }> }>(`${DATA}/views.json`).prose[STRENGTH_KEY]?.value;
    expect([r.wash.palette, r.wash.strengthPct]).toEqual([name, strength]);
    const tables = json<{ tables: { header: string[]; rows: string[][] }[] }>(`${DATA}/plan-tables/GAME-PLAN-settings.json`).tables;
    const table = tables.find((t) => (t.header[0] ?? '').includes(NAME_KEY));
    const column = table?.header.findIndex((h) => h.startsWith(FILL_HEAD)) ?? -1;
    const cell = table?.rows.find((row) => (row[0] ?? '').includes('`' + name + '`'))?.[column] ?? '';
    expect(cell.toUpperCase()).toContain(r.wash.colour);
  });

  it('the sheet is the file the record names, under the proofs\' most bytes', () => {
    const r = record();
    const rel = join(AT, r.sheet.file).split('\\').join('/');
    expect(rel).toMatch(/^assets-src\/rider\/proof\/Dusk Knight - .+ - \d+x\d+\.jpg$/);
    expect(rel).toContain(words(r).file);
    expect(has(rel), rel).toBe(true);
    expect([statSync(join(ROOT, rel)).size, sha(rel)]).toEqual([r.sheet.bytes, r.sheet.sha256]);
    expect(r.sheet.bytes).toBeLessThan(MOST_BYTES);
  });

  it('the words say in plain words that it is a lay on a painting and no still of the game, that it is not approved, by whose word, and what a fresh eye would fault', () => {
    const r = record();
    const w = words(r);
    expect([w.title.includes(PLAIN), w.standing.includes(PLAIN), r.status.includes(PLAIN)]).toEqual([true, true, true]);
    expect([w.standing.includes(RULING), w.standing.includes('NOT APPROVED'), w.title.includes('NOT APPROVED'), w.file.includes('not approved')]).toEqual([true, true, true, true]);
    expect(w.faults.length).toBeGreaterThan(w.title.length);
  });
});
