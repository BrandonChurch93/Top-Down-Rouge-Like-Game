// The Ending's painting, WORKING PICTURES, NOT APPROVED (KIT 186; the keeper's rows O1727 and O1744; the lead's kt100
// (1), kt102, kt103 and kt106 of Dec 12, 2026: "a WORKING picture, ONE take first from the computers Round 5 picture,
// the same painting with those six taken out and sky, terrace and pool carried on; no new look, no new knight";
// "EACH WINDOW ITS OWN TAKE, as drawn"; "Rows art.ending by family, as art.title stands"; "THE ROWS say the model and
// the pixels of each take and how many times the page enlarges it in each window"). Four cuts, one a judged window,
// made by assets-src/ui-kit/ending/make.py from the takes under original/takes/ (that each cut is what its take gives
// now is the script's own `--check`, a line of assets-src/ui-kit/join/checks.sh: it needs Pillow, so no test of npm test
// asks it and none is skipped for it). Held here:
//   - a cut is its window's shape and is the take's box AT ITS OWN PX: no take is enlarged by the kit; the page draws
//     it to its window, and `times` says by how much, under the lead's bar of a picture owed a larger cut
//     (pipeline/art/ui_kit.trim.mjs `OWED_LARGER_AT`) in every judged window;
//   - EACH IS BOUND AS A ROW OF ITS WINDOW'S FAMILY, `art.ending.<family>`, carrying the word `window`, so that a
//     window fetches and decodes ONE Ending painting;
//   - the carried layouts of the Ending (and the Credits' moments that stand on it) hold the painting as ONE placeholder of one name in all four families
//     ("PLACEHOLDER backdrop owed: the Ending painting"); it stands for the row of its file's own family (`stoodFor`),
//     in a list of the Ending's own: neither the Defeat's list, the Title's nor the ground's moves;
//   - THE HOLD IS `over`, NOT `menus`: the Ending stands over the ended run (src/app/core.ts, `ending`: "it stands over
//     the ended run, whose Victory is its way back"; game-plan/SCREENS-menus.md l.40: "After Gryphon reveal and before
//     credits. Back returns to Victory; the ending stays pending and the grant is kept"), so a land is loaded under it.
//     A picture of the menus is let go while a land is loaded; so the Ending is a row of OVER_A_RUN by the app's road,
//     asks the state `over`, and its painting is awaited before its first frame. No ride that goes or stands holds it.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';
import { OWED_LARGER_AT } from '../../../pipeline/art/ui_kit.trim.mjs';

const { HOLDS, LAYOUTS, OVER_A_RUN, ROOT, SIDE_MOST, SRC, STOOD_FOR, TITLE_STOOD_FOR, EVERY_STOOD_FOR, asksOver, build, holdsOf, sizeOf } = kitScript;
/** Read as they stand, so that the file fails in its tests and not at its head while the names are not there. */
const script = kitScript as unknown as {
  ENDING_AT?: string;
  ENDING_ROW?: (family: string) => string;
  LANDSCAPE_STOOD_FOR?: Record<string, string>;
  stoodFor?: (e: El, shape: string | undefined) => string | undefined;
};

/** The limit of a test that reads carried files and decodes pictures (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
const ENDING = 'ending';
const TRIAL = 'trial.json';
const SCREEN = 'campaign_ending';
/** What the carried layouts name the painting (src/ui/layouts/campaign_ending/, every file). */
const PAINTING_AT = 'PLACEHOLDER backdrop owed: the Ending painting';
/** A cut's name by its window of config/showcase.json (make.py, `NAMES`). */
const NAMES: Record<string, string> = { wide: 'wide', ipad: 'ipad', phoneUpright: 'upright', phoneSideways: 'sideways' };
/** How near a cut stands to its window's shape, in px of the cut: a box of whole px of a take, one side of it rounded (make.py), so half a px on that side. */
const SHAPE_PX = 0.5;

type Window = { width: number; height: number };
type Row = { file: string; size: [number, number]; frame: { x: number; y: number; w: number; h: number }; kind: string; status: string; from: string };
type Bind = { piece: string; take: string; status: string; why: string; window?: string };
type Part = { file: string; size: [number, number]; kind: string; status?: string; hold?: string; window?: string | string[]; from?: string; asked_by?: string[] };
type El = { name?: string; part?: string; children?: El[] };
type Over = { screen: string; moments?: string[]; by?: string; app?: string; in_a_ride?: string };

const read = (path: string): unknown => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const windows = (read('config/showcase.json') as { windows: Record<string, Window | string> }).windows;
const trial = read(`${SRC}/${ENDING}/${TRIAL}`) as { note: string; times: Record<string, number>; parts: Record<string, Row> };
/** The families of the window rule and the px of each one's reference window (src/data/ui/rules.json `shapes`). */
const shapes = (read('src/data/ui/rules.json') as { shapes: Record<string, { pt: [number, number]; px_per_pt: number }> }).shapes;
const FAMILIES = Object.keys(shapes);
const pxOf = (family: string): [number, number] => [shapes[family]!.pt[0] * shapes[family]!.px_per_pt, shapes[family]!.pt[1] * shapes[family]!.px_per_pt];
/** The family whose reference window a judged window is, by its size. */
const familyOf = (win: Window): string => FAMILIES.find((f) => pxOf(f)[0] === win.width && pxOf(f)[1] === win.height)!;
const rowName = (family: string) => `art.ending.${family}`;

const binds = (read(`${SRC}/binds.json`) as { rows: Record<string, Bind> }).rows;
const made = build(ROOT) as { register: { parts: Record<string, Part>; over_screens?: string[] }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;

/** Every element of the carried layouts that bears the painting's name and names no part: its file's shape and screen. */
function standing(): { shape: string; screen: string; file: string }[] {
  const out: { shape: string; screen: string; file: string }[] = [];
  const hit = (e: El): boolean => (e.name === PAINTING_AT && e.part === undefined) || (e.children ?? []).some(hit);
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json'))) {
      const layout = read(`${LAYOUTS}/${d.name}/${f}`) as { shape?: string; elements?: El[] };
      if ((layout.elements ?? []).some(hit)) out.push({ shape: String(layout.shape), screen: d.name, file: f });
    }
  }
  return out;
}

describe('the Ending\'s painting, working pictures, each a row of its window\'s family', { timeout: READS_MS }, () => {
  it('holds one cut a judged window, of the window\'s shape, the take\'s own px and never more than the window asks', () => {
    expect(Object.keys(trial.parts).sort()).toEqual(Object.values(NAMES).map((n) => `art.ending.${n}`).sort());
    for (const [key, name] of Object.entries(NAMES)) {
      const win = windows[key] as Window;
      const row = trial.parts[`art.ending.${name}`]!;
      const by = Math.min(1, SIDE_MOST / Math.max(win.width, win.height));
      // never more px than the window asks, and no side over the most a side may be
      expect(row.size[0], name).toBeLessThanOrEqual(Math.round(win.width * by));
      expect(row.size[1], name).toBeLessThanOrEqual(Math.round(win.height * by));
      expect(Math.max(...row.size), name).toBeLessThanOrEqual(SIDE_MOST);
      // the window's shape, to the px a box of whole px allows
      expect(Math.min(Math.abs(row.size[0] * win.height / win.width - row.size[1]), Math.abs(row.size[1] * win.width / win.height - row.size[0])), name).toBeLessThanOrEqual(SHAPE_PX);
      expect(row.frame, name).toEqual({ x: 0, y: 0, w: row.size[0], h: row.size[1] });
      expect(row.from, name).toBe(`${SRC}/${ENDING}/art.ending.${name}.webp`);
      // the file's own header says the size the row says
      expect(sizeOf(readFileSync(join(ROOT, row.from)), row.from), name).toEqual(row.size);
      expect(row.status, name).toBe('not approved');
    }
  });

  it('says how many times the page enlarges each cut in its judged window, each under the bar of a picture owed a larger cut', () => {
    expect(Object.keys(trial.times).sort()).toEqual(Object.keys(trial.parts).sort());
    for (const [key, name] of Object.entries(NAMES)) {
      const win = windows[key] as Window;
      const row = trial.parts[`art.ending.${name}`]!;
      const times = Math.max(win.width / row.size[0], win.height / row.size[1]);
      expect(trial.times[`art.ending.${name}`], name).toBeCloseTo(times, 2);
      expect(times, name).toBeGreaterThanOrEqual(1);
      expect(times, name).toBeLessThan(OWED_LARGER_AT);
    }
  });

  it('no cut is larger than its take: the take\'s file, as the tool wrote it, holds the cut\'s px on both sides', () => {
    for (const [key, cut] of Object.entries(NAMES)) {
      const family = familyOf(windows[key] as Window);
      const b = binds[rowName(family)];
      expect(b, family).toBeDefined();
      const take = sizeOf(readFileSync(join(ROOT, SRC, b!.take)), b!.take) as [number, number];
      const size = trial.parts[`art.ending.${cut}`]!.size;
      expect(size[0], family).toBeLessThanOrEqual(take[0]);
      expect(size[1], family).toBeLessThanOrEqual(take[1]);
    }
  });

  it('binds each cut as the row of its window\'s family, which carries the word of that family', () => {
    expect(made.faults).toEqual([]);
    expect(script.ENDING_ROW).toBeTypeOf('function');
    for (const [key, cut] of Object.entries(NAMES)) {
      const family = familyOf(windows[key] as Window);
      const name = rowName(family);
      expect(script.ENDING_ROW!(family), name).toBe(name);
      const b = binds[name]!, row = parts[name]!;
      expect(b, name).toBeDefined();
      expect(b.piece, name).toBe(`${ENDING}/art.ending.${cut}.webp`);
      expect(b.take.startsWith('original/takes/ending_'), name).toBe(true);
      expect(b.status, name).toBe('not approved');
      expect(b.window, name).toBe(family);
      expect(row, name).toBeDefined();
      expect(row.window, name).toBe(family);
      expect(row.kind, name).toBe('piece');
      expect(row.status, name).toBe('not approved');
      expect(row.size, name).toEqual(trial.parts[`art.ending.${cut}`]!.size);
      expect(row.from, name).toBe(`${SRC}/${b.take}`);
      // the file that ships is the cut, byte for byte
      expect(Buffer.from(made.files.get(row.file)!).equals(readFileSync(join(ROOT, SRC, b.piece))), name).toBe(true);
    }
    // four rows, four files: no painting ships twice
    expect(new Set(FAMILIES.map((f) => parts[rowName(f)]!.file)).size).toBe(FAMILIES.length);
  });

  it('the placeholder of the Ending\'s carried layouts stands for the row of its file\'s own family, in a list of the Ending\'s own', () => {
    expect(script.ENDING_AT).toBe(PAINTING_AT);
    const found = standing();
    // every file of the Ending holds it, in every family; and the Credits hold it too, in the moments that stand on it
    // (src/ui/binders/credits.ts `creditsMoment`, LR455: the campaign's finale, and a later viewing "once the ending was
    // seen"): the screens are read here, none typed but the Ending's own
    const screens = [...new Set(found.map((g) => g.screen))].sort();
    expect(screens).toContain(SCREEN);
    expect([...new Set(found.filter((g) => g.screen === SCREEN).map((g) => g.shape))].sort()).toEqual([...FAMILIES].sort());
    expect(found.filter((g) => g.screen === SCREEN).length).toBe(readdirSync(join(ROOT, LAYOUTS, SCREEN)).filter((n) => n.endsWith('.json')).length);
    const stoodFor = script.stoodFor!;
    for (const family of FAMILIES) {
      expect(stoodFor({ name: PAINTING_AT }, family), family).toBe(rowName(family));
      // an element that names a part stands for nothing, and a file of no family has no painting
      expect(stoodFor({ name: PAINTING_AT, part: 'floor.iron' }, family), family).toBeUndefined();
      // asked by the screens whose files of this family hold it, and by no other
      expect(parts[rowName(family)]!.asked_by, family).toEqual([...new Set(found.filter((g) => g.shape === family).map((g) => g.screen))].sort());
    }
    expect(stoodFor({ name: PAINTING_AT }, undefined)).toBeUndefined();
    expect(stoodFor({ name: PAINTING_AT }, 'no_such_family')).toBeUndefined();
    // the three lists that stood before are as they stood: the name is in none of them
    for (const list of [STOOD_FOR, TITLE_STOOD_FOR, EVERY_STOOD_FOR, script.LANDSCAPE_STOOD_FOR ?? {}]) expect(Object.hasOwn(list as Record<string, string>, PAINTING_AT)).toBe(false);
  });

  it('THE HOLD IS `over`: the Ending stands over the ended run, so its painting is awaited beside the land and held by no ride', () => {
    const rows = (OVER_A_RUN as Over[]).filter((o) => o.screen === SCREEN);
    expect(rows.length).toBe(1);
    // by the app's road, whole (every moment), and not of a ride that goes or stands still
    expect(rows[0]!.app).toBeTypeOf('string');
    // the road itself, not a comment of it: the app's `ending` takes the word `over` (src/app/core.ts)
    expect(readFileSync(join(ROOT, rows[0]!.app!), 'utf8')).toMatch(/function ending\(runId: string, over: boolean\)/);
    expect(rows[0]!.moments).toBeUndefined();
    expect(rows[0]!.in_a_ride).toBeUndefined();
    expect(asksOver(SCREEN)).toBe(true);
    expect(made.register.over_screens).toContain(SCREEN);
    const held = holdsOf(ROOT, parts) as { holds: Map<string, string>; askedBy: Map<string, string[]>; faults: string[] };
    expect(held.faults).toEqual([]);
    expect(HOLDS[1]).toBe('over');
    for (const family of FAMILIES) {
      const row = parts[rowName(family)]!;
      expect(held.holds.get(row.file), family).toBe(HOLDS[1]);
      expect(row.hold, family).toBe(HOLDS[1]);
    }
  });

  it('says the window on the pack\'s row of a painting too, and its hold: the picture ledger reads pack.json alone', () => {
    const pack = JSON.parse(Buffer.from(made.files.get('pack.json')!).toString('utf8')) as { sheets: { file: string; hold?: string; window?: string }[] };
    for (const family of FAMILIES) {
      const name = rowName(family);
      const sheet = pack.sheets.find((s) => s.file === parts[name]!.file)!;
      expect(sheet, name).toBeDefined();
      expect(sheet.window, name).toBe(family);
      expect(sheet.hold, name).toBe(parts[name]!.hold);
      // what a loader told this family reads of the Ending's rows: its own painting alone (src/ui/kit-register.ts, `inWindow`)
      const mine = Object.entries(parts).filter(([n, row]) => n.startsWith('art.ending.') && (row.window === undefined || row.window === family)).map(([n]) => n);
      expect(mine, family).toEqual([name]);
    }
  });

  it('says of the trial\'s rows what they are: the working sheet\'s own, beside the bound rows', () => {
    expect(trial.note).toContain('WORKING PICTURES, NOT APPROVED');
    expect(trial.note).toContain('art.ending.<family>');
    for (const row of Object.values(trial.parts)) expect(row.file.startsWith('trial/'), row.file).toBe(true);
  });

  it('holds in the folder what the script writes and nothing else', () => {
    const walk = (dir: string): string[] => readdirSync(join(ROOT, SRC, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
    expect(walk(ENDING).sort()).toEqual([`${ENDING}/${TRIAL}`, `${ENDING}/make.py`, ...Object.values(NAMES).map((n) => `${ENDING}/art.ending.${n}.webp`)].sort());
  });

});
