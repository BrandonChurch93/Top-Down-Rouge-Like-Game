// The Title's painting, WORKING PICTURES, NOT APPROVED (O1228; the lead's rulings of Dec 4, 2026, 11:29 and 11:30 PM
// MT, and of Dec 5, 12:51, 12:59 and 1:43 AM MT): four cuts, one a judged window, made by
// assets-src/ui-kit/title/make.py from the takes under original/takes/. Held here: a cut is its window's shape, none
// wider or taller than the most a side may be, each what the script gives; EACH IS BOUND AS A ROW OF ITS WINDOW'S
// FAMILY, `art.title.<family>`, carrying the word `window` (the screens' reader: src/ui/kit-register.ts, WINDOW_KEY,
// on agent/screens-3-ring b2f2ada87: a row whose `window` does not hold the window's family is not loaded at all),
// so that a window fetches and decodes ONE painting; and the rider, `art.title.rider` (the knight painter's picture
// from KIT 122, the cut on clear of the approved KN1-1 before it: ui_kit.rider.test.ts), is a
// row of every window ("the rider IS a layer", game-plan/SCREENS-menus.md l.86, l.116, l.624; LR382). All are held
// `menus`: no ride holds one. The placeholders of the carried layouts stand for the rows (TITLE_STOOD_FOR) until the
// screens name them (kit/REQUESTS.md R132).
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

const { HOLDS, LAYOUTS, ROOT, SIDE_MOST, SRC, STOOD_FOR, TITLE_STOOD_FOR, build, isLandscape, sizeOf } = kitScript;
/** Read as it stands, so that the file fails in its tests and not at its head while the name is not there. */
const WINDOW_KEY = (kitScript as unknown as { WINDOW_KEY?: string }).WINDOW_KEY;

/** The limit of a test that reads carried files and decodes pictures (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
const TITLE = 'title';
const TRIAL = 'trial.json';
/** A cut's name by its window of config/showcase.json (make.py, `NAMES`). */
const NAMES: Record<string, string> = { wide: 'wide', ipad: 'ipad', phoneUpright: 'upright', phoneSideways: 'sideways' };

type Window = { width: number; height: number };
type Row = { file: string; size: [number, number]; frame: { x: number; y: number; w: number; h: number }; kind: string; status: string; from: string };

const read = (path: string): unknown => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const windows = (read('config/showcase.json') as { windows: Record<string, Window | string> }).windows;
const trial = read(`${SRC}/${TITLE}/${TRIAL}`) as { note: string; parts: Record<string, Row> };
/** The families of the window rule and the px of each one's reference window (src/data/ui/rules.json `shapes`). */
const shapes = (read('src/data/ui/rules.json') as { shapes: Record<string, { pt: [number, number]; px_per_pt: number }> }).shapes;
const FAMILIES = Object.keys(shapes);
const pxOf = (family: string): [number, number] => [shapes[family]!.pt[0] * shapes[family]!.px_per_pt, shapes[family]!.pt[1] * shapes[family]!.px_per_pt];
/** The family whose reference window a judged window is, by its size. */
const familyOf = (win: Window): string => FAMILIES.find((f) => pxOf(f)[0] === win.width && pxOf(f)[1] === win.height)!;
/** The row of a family's painting, and the rider's. */
const rowName = (family: string) => `art.title.${family}`;
const RIDER = 'art.title.rider';
/** KIT 164: the row of a family's painted lettering, of its window alone as the painting is (tests/world/kit/ui_kit.lettering.test.ts). */
const letteringName = (family: string) => `art.title.lettering.${family}`;
/** KIT 186: the Ending's painting, a row of one window as the Title's is (tests/world/kit/ui_kit.ending.test.ts holds it). */
const endingName = (family: string) => `art.ending.${family}`;
/** The placeholders of the carried layouts that the rows stand for until the screens name them. */
const paintingAt = (family: string) => `PLACEHOLDER ART OWED: Title painting, ${pxOf(family).join(' x ')} px`;
const RIDER_AT = 'rider layer (knight; Greatsword rider owed)';

type Bind = { piece: string; take: string; take_from?: string; status: string; why: string; window?: string };
type Part = { file: string; size: [number, number]; kind: string; status?: string; hold?: string; window?: string | string[]; from?: string; asked_by?: string[] };
type El = { name?: string; part?: string; children?: El[] };
const binds = (read(`${SRC}/binds.json`) as { rows: Record<string, Bind> }).rows;
const made = build(ROOT) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
/**
 * The carried layouts, READ ONCE for this file (O2784, the floor reader's row: `standing` and `groundOf` each read
 * every carried file anew at every call, eight whole readings in the one test that binds the cuts, under the limit of
 * a test that reads carried files). Nothing of what is asked changed: the same files, the same questions.
 */
type Carried = { screen: string; shape: string; elements: El[] };
let carriedOnce: Carried[] | undefined;
function carried(): Carried[] {
  if (carriedOnce) return carriedOnce;
  const out: Carried[] = [];
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json'))) {
      const layout = read(`${LAYOUTS}/${d.name}/${f}`) as { shape?: string; elements?: El[] };
      out.push({ screen: d.name, shape: String(layout.shape), elements: layout.elements ?? [] });
    }
  }
  return (carriedOnce = out);
}
/** The shapes of the carried layouts that hold an element of a name, and the screens. */
function standing(name: string): { shapes: Set<string>; screens: Set<string> } {
  const out = { shapes: new Set<string>(), screens: new Set<string>() };
  const hit = (e: El): boolean => (e.name === name && e.part === undefined) || (e.children ?? []).some(hit);
  for (const layout of carried()) if (layout.elements.some(hit)) { out.shapes.add(layout.shape); out.screens.add(layout.screen); }
  return out;
}
/** KIT 120: the screens whose carried layouts of a family hold the ground of the menu landscape, which stands for that family's painting too (tests/world/kit/ui_kit.landscape.test.ts). */
function groundOf(family: string): string[] {
  const out = new Set<string>();
  const hit = (e: El): boolean => isLandscape(e) || (e.children ?? []).some(hit);
  for (const layout of carried()) if (layout.shape === family && layout.elements.some(hit)) out.add(layout.screen);
  return [...out];
}

describe('the Title\'s painting, working pictures, each a row of its window\'s family', { timeout: READS_MS }, () => {
  it('holds one cut a judged window, of the window\'s shape and no side over the most a side may be', () => {
    expect(Object.keys(trial.parts).sort()).toEqual(Object.values(NAMES).map((n) => `art.title.${n}`).sort());
    for (const [key, name] of Object.entries(NAMES)) {
      const win = windows[key] as Window;
      const row = trial.parts[`art.title.${name}`]!;
      const by = Math.min(1, SIDE_MOST / Math.max(win.width, win.height));
      expect(row.size, name).toEqual([Math.round(win.width * by), Math.round(win.height * by)]);
      expect(Math.max(...row.size), name).toBeLessThanOrEqual(SIDE_MOST);
      expect(row.frame, name).toEqual({ x: 0, y: 0, w: row.size[0], h: row.size[1] });
      expect(row.from, name).toBe(`${SRC}/${TITLE}/art.title.${name}.webp`);
      // the file's own header says the size the row says
      expect(sizeOf(readFileSync(join(ROOT, row.from)), row.from), name).toEqual(row.size);
      expect(row.status, name).toBe('not approved');
    }
  });

  it('binds each cut as the row of its window\'s family, which carries the word of that family and is held with the menus', () => {
    expect(WINDOW_KEY).toBe('window');
    expect(made.faults).toEqual([]);
    expect(Object.keys(windows).filter((k) => typeof windows[k] === 'object').map((k) => familyOf(windows[k] as Window)).sort()).toEqual([...FAMILIES].sort());
    for (const [key, cut] of Object.entries(NAMES)) {
      const family = familyOf(windows[key] as Window);
      const name = rowName(family);
      const b = binds[name]!, row = parts[name]!;
      expect(b, name).toBeDefined();
      expect(b.piece, name).toBe(`${TITLE}/art.title.${cut}.webp`);
      expect(b.take.startsWith('original/takes/'), name).toBe(true);
      expect(b.status, name).toBe('not approved');
      expect(b.window, name).toBe(family);
      expect(row, name).toBeDefined();
      expect(row.window, name).toBe(family);
      expect(row.kind, name).toBe('piece');
      expect(row.status, name).toBe('not approved');
      expect(row.size, name).toEqual(trial.parts[`art.title.${cut}`]!.size);
      expect(row.from, name).toBe(`${SRC}/${b.take}`);
      // the file that ships is the cut, byte for byte
      expect(Buffer.from(made.files.get(row.file)!).equals(readFileSync(join(ROOT, SRC, b.piece))), name).toBe(true);
      // no ride holds a painting: the weakest word of the three
      expect(row.hold, name).toBe(HOLDS.at(-1));
      // the placeholder that stands for it stands in layouts of that family alone
      expect((TITLE_STOOD_FOR as Record<string, string>)[paintingAt(family)], name).toBe(name);
      const at = standing(paintingAt(family));
      expect([...at.shapes], name).toEqual([family]);
      // (and the screens that hold the ground of the menu landscape in that family ask it too: KIT 120)
      expect(row.asked_by, name).toEqual([...new Set([...at.screens, ...groundOf(family)])].sort());
    }
  });

  it('gives a window one painting: no row but a painting and (KIT 164) a painted lettering carries a family\'s word, and each family reads one of each four', () => {
    const worded = Object.entries(parts).filter(([, row]) => row.window !== undefined).map(([name]) => name).sort();
    // KIT 186: and the Ending's painting is a painting, a row of one window too.
    expect(worded).toEqual([...FAMILIES.map(rowName), ...FAMILIES.map(letteringName), ...FAMILIES.map(endingName)].sort());
    for (const family of FAMILIES) {
      // what a loader told this family reads of the Title's rows: its own painting, its own lettering and the rider (src/ui/kit-register.ts, `inWindow`)
      const mine = Object.entries(parts).filter(([name, row]) => name.startsWith('art.title.') && (row.window === undefined || row.window === family)).map(([name]) => name).sort();
      expect(mine, family).toEqual([rowName(family), letteringName(family), RIDER].sort());
    }
    // four rows, four files: no painting ships twice
    expect(new Set(FAMILIES.map((f) => parts[rowName(f)]!.file)).size).toBe(FAMILIES.length);
  });

  it('says the window on the pack\'s row of a painting too: the picture ledger reads pack.json alone, and counts a window\'s painting for that window', () => {
    // The third screens helper's finding (its mail of Dec 5, 2026, 4:13 AM MT): "pack.json's `sheets[]` rows of the
    // four paintings carry `hold` and no `window`, and the ledger [...] reads pack.json alone, so made anew it would
    // count four paintings in the menus". The row of the pack says the word the register's row says, and no other row one.
    const pack = JSON.parse(Buffer.from(made.files.get('pack.json')!).toString('utf8')) as { sheets: { file: string; hold?: string; window?: string }[] };
    const worded = pack.sheets.filter((s) => s.window !== undefined);
    // KIT 164: and of a painted lettering, a row of one window as a painting is.
    // KIT 186: and of the Ending's painting.
    expect(worded.map((s) => s.file).sort()).toEqual([...FAMILIES.map(rowName), ...FAMILIES.map(letteringName), ...FAMILIES.map(endingName)].map((n) => parts[n]!.file).sort());
    for (const family of FAMILIES) {
      for (const name of [rowName(family), letteringName(family)]) {
        const sheet = pack.sheets.find((s) => s.file === parts[name]!.file)!;
        expect(sheet.window, name).toBe(family);
        expect(sheet.hold, name).toBe(parts[name]!.hold);
      }
    }
  }, READS_MS);

  it('holds the rider as one row of every window, held with the menus, the layer\'s box in every family of the shape of his inner box (KIT 122: the knight painter\'s picture, ui_kit.rider.test.ts)', () => {
    // KIT 122: the row held the cut on clear of the approved KN1-1 from KIT 60; it holds the knight painter's picture
    // of the Title's rider now, bound from his folder (tests/world/kit/ui_kit.rider.test.ts holds the bind, the bleed
    // and where he stands on each painting). What stays held here: one row, no window's word, the menus' hold, the
    // layer that stands for it, and the layer's box.
    const b = binds[RIDER]!, row = parts[RIDER]! as Part & { bleed?: { left: number; top: number; right: number; bottom: number } };
    expect(b, RIDER).toBeDefined();
    expect(b.status).toBe('not approved');
    expect(b.window).toBeUndefined();
    expect(row, RIDER).toBeDefined();
    expect(row.window).toBeUndefined();
    expect(row.kind).toBe('piece');
    expect(row.status).toBe('not approved');
    expect(row.hold).toBe(HOLDS.at(-1));
    expect(existsSync(join(ROOT, SRC, b.take))).toBe(true);
    expect((TITLE_STOOD_FOR as Record<string, string>)[RIDER_AT]).toBe(RIDER);
    // The Defeat's list holds none of the Title's: the app's binder holds its own list to it (tests/app/defeat-art.test.ts).
    expect(Object.keys(STOOD_FOR as Record<string, string>).filter((n) => Object.hasOwn(TITLE_STOOD_FOR as Record<string, string>, n))).toEqual([]);
    const at = standing(RIDER_AT);
    expect([...at.shapes].sort()).toEqual([...FAMILIES].sort());
    expect(row.asked_by).toEqual([...at.screens].sort());
    // the layer's box in every family is of the shape of the picture less its bleed (the picture is laid whole in it, not pulled out of shape, its bleed outside it)
    expect(row.bleed, RIDER).toBeDefined();
    const w = row.size[0] - row.bleed!.left - row.bleed!.right, h = row.size[1] - row.bleed!.top - row.bleed!.bottom;
    for (const screen of at.screens) {
      for (const f of readdirSync(join(ROOT, LAYOUTS, screen)).filter((n) => n.endsWith('.json'))) {
        const layout = read(`${LAYOUTS}/${screen}/${f}`) as { elements?: (El & { box?: number[] })[] };
        const boxes: number[][] = [];
        const walk = (e: El & { box?: number[] }): void => { if (e.name === RIDER_AT && e.box) boxes.push(e.box); for (const c of (e.children ?? []) as (El & { box?: number[] })[]) walk(c); };
        for (const e of layout.elements ?? []) walk(e);
        // within one unit of the box's own rounding
        for (const box of boxes) expect(Math.abs(box[2]! * h - box[3]! * w) / w, `${screen}/${f}`).toBeLessThan(1);
      }
    }
  });

  it('says of the trial\'s rows what they are now: the working sheets\' own, beside the bound rows', () => {
    expect(trial.note).not.toContain('bound in NO row');
    expect(trial.note).toContain('art.title.<family>');
    for (const row of Object.values(trial.parts)) expect(row.file.startsWith('trial/'), row.file).toBe(true);
  });

  it('holds in the folder what the scripts write and nothing else', () => {
    const walk = (dir: string): string[] => readdirSync(join(ROOT, SRC, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
    const guides = [...readFileSync(join(ROOT, SRC, TITLE, 'guide.py'), 'utf8').matchAll(/'out': '([^']+)'/g)].map((m) => `${TITLE}/guides/${m[1]}`);
    expect(guides.length).toBeGreaterThan(0);
    expect(walk(TITLE).sort()).toEqual([`${TITLE}/${TRIAL}`, `${TITLE}/make.py`, `${TITLE}/guide.py`, `${TITLE}/standin.py`, ...Object.values(NAMES).map((n) => `${TITLE}/art.title.${n}.webp`), ...guides].sort());
  });

  const pillow = spawnSync('python3', ['-c', 'import PIL'], { encoding: 'utf8' }).status === 0;
  it.skipIf(!pillow)('the kit\'s own scripts find every cut and every guide what the takes give now, where python3 with Pillow answers', () => {
    for (const script of ['make.py', 'guide.py']) {
      const ran = spawnSync('python3', [join(ROOT, SRC, TITLE, script), '--check'], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
      expect(ran.status, `${script}: ${ran.stdout}${ran.stderr}`).toBe(0);
      expect(ran.stdout, script).not.toContain('WRONG');
    }
  });
});
