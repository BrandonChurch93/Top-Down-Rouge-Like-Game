// The forge behind Upgrades, WORKING PICTURES, NOT APPROVED (KIT 187; the keeper's rows O1727 and O1744; the lead's
// kt100 (2), kt110 and kt111 of Dec 12, 2026: "The red test, the rows art.forge by family and the cuts at the bars
// smallest size in ONE head, THE PACKS COMMIT HELD BACK until my word; nothing ships"). Four cuts, one a judged window,
// made by assets-src/ui-kit/forge/make.py from the takes under original/takes/ (that each cut is what its take gives
// now is the script's own `--check`, a line of assets-src/ui-kit/join/checks.sh: it needs Pillow, so no test of npm test
// asks it and none is skipped for it). Held here:
//   - a cut is THE SMALLEST THE BAR LETS: of each side of its window the fewest px the window still draws UNDER the
//     lead's bar of a picture owed a larger cut (pipeline/art/ui_kit.trim.mjs `OWED_LARGER_AT`): one px more than the
//     side divided by the bar, rounded down. `times` says how many times the page enlarges it, under the bar in
//     every judged window. No take is enlarged by the kit: the take's file holds the cut's px on both sides;
//   - EACH IS BOUND AS A ROW OF ITS WINDOW'S FAMILY, `art.forge.<family>`, carrying the word `window`, so that a
//     window fetches and decodes ONE forge;
//   - the carried layouts of Upgrades, and the moments of Buy confirm and Refund confirm that stand on it, hold the
//     forge as a placeholder named by its window's size in px, one name a family ("PLACEHOLDER backdrop owed: the
//     forge (fire, anvil, tool rack), 1920 x 1080 px"); each stands for the row of the family whose reference window
//     has that size (`stoodFor`), in a list of the forge's own: neither the Defeat's list, the Title's, the ground's
//     nor the Ending's name moves;
//   - THE HOLD IS `over`, worked out and not typed: Upgrades is a row of OVER_A_RUN by the app's road (it is opened
//     from the results of an ended run, the land loaded under it), so its painting is awaited beside the land before
//     its first frame, and no ride that goes or stands holds it;
//   - THE SMALL FORGE ART OF THE DETAIL CARD (the lead's kt110 (3): "bound nowhere and cut into no pack"): its two
//     cuts lie in the folder at the px the page draws the stand-in, and NO ROW of the kit names them or their take.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';
import { OWED_LARGER_AT } from '../../../pipeline/art/ui_kit.trim.mjs';

const { HOLDS, LAYOUTS, OVER_A_RUN, ROOT, SIDE_MOST, SRC, STOOD_FOR, TITLE_STOOD_FOR, EVERY_STOOD_FOR, LANDSCAPE_STOOD_FOR, ENDING_AT, asksOver, build, holdsOf, sizeOf } = kitScript;
/** Read as they stand, so that the file fails in its tests and not at its head while the names are not there. */
const script = kitScript as unknown as {
  FORGE_AT?: string;
  FORGE_ROW?: (family: string) => string;
  FORGE_STOOD_FOR?: Record<string, string>;
  forgeAt?: (family: string) => string;
  stoodFor?: (e: El, shape: string | undefined) => string | undefined;
};

/** The limit of a test that reads carried files and decodes pictures (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
const FORGE = 'forge';
const TRIAL = 'trial.json';
const SCREEN = 'upgrades';
/** What the carried layouts name the forge, before the px of the family's window (src/ui/layouts/upgrades/, every file). */
const PAINTING_AT = 'PLACEHOLDER backdrop owed: the forge (fire, anvil, tool rack)';
/** What the carried layouts name the small forge art of the detail card, before its px. */
const CARD_AT = 'PLACEHOLDER ART OWED: forge art';
/** A cut's name by its window of config/showcase.json (make.py, `NAMES`). */
const NAMES: Record<string, string> = { wide: 'wide', ipad: 'ipad', phoneUpright: 'upright', phoneSideways: 'sideways' };

type Window = { width: number; height: number };
type Row = { file: string; size: [number, number]; frame: { x: number; y: number; w: number; h: number }; kind: string; status: string; from: string };
type Bind = { piece: string; take: string; status: string; why: string; window?: string };
type Part = { file: string; size: [number, number]; kind: string; status?: string; hold?: string; window?: string | string[]; from?: string; asked_by?: string[] };
type El = { name?: string; part?: string; box?: number[]; children?: El[] };
type Over = { screen: string; moments?: string[]; by?: string; app?: string; in_a_ride?: string };
type Stands = { shape: string; screen: string; file: string; name: string; box: number[] | undefined };

const read = (path: string): unknown => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const windows = (read('config/showcase.json') as { windows: Record<string, Window | string> }).windows;
const trial = read(`${SRC}/${FORGE}/${TRIAL}`) as { note: string; times: Record<string, number>; parts: Record<string, Row> };
/** The families of the window rule and the px of each one's reference window (src/data/ui/rules.json `shapes`). */
const shapes = (read('src/data/ui/rules.json') as { shapes: Record<string, { pt: [number, number]; px_per_pt: number }> }).shapes;
const FAMILIES = Object.keys(shapes);
const pxOf = (family: string): [number, number] => [shapes[family]!.pt[0] * shapes[family]!.px_per_pt, shapes[family]!.pt[1] * shapes[family]!.px_per_pt];
/** The family whose reference window a judged window is, by its size. */
const familyOf = (win: Window): string => FAMILIES.find((f) => pxOf(f)[0] === win.width && pxOf(f)[1] === win.height)!;
const rowName = (family: string) => `art.forge.${family}`;
/** The placeholder a family's layouts hold for the forge: named by the px of the family's reference window. */
const sized = (family: string) => `${PAINTING_AT}, ${pxOf(family)[0]} x ${pxOf(family)[1]} px`;
/** The fewest px a side of a window is still drawn from under the bar (make.py, `least`). */
const least = (side: number) => Math.floor(side / OWED_LARGER_AT) + 1;

const binds = (read(`${SRC}/binds.json`) as { rows: Record<string, Bind> }).rows;
const made = build(ROOT) as { register: { parts: Record<string, Part>; over_screens?: string[] }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;

/** Every element of the carried layouts whose name begins with `words` and that names no part: its file's shape and screen, its whole name and its box. */
function standing(words: string): Stands[] {
  const out: Stands[] = [];
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json'))) {
      const layout = read(`${LAYOUTS}/${d.name}/${f}`) as { shape?: string; elements?: El[] };
      const walk = (e: El): void => {
        if (typeof e.name === 'string' && e.name.startsWith(words) && e.part === undefined) out.push({ shape: String(layout.shape), screen: d.name, file: f, name: e.name, box: e.box });
        (e.children ?? []).forEach(walk);
      };
      (layout.elements ?? []).forEach(walk);
    }
  }
  return out;
}
const forges = standing(PAINTING_AT);
const cards = standing(CARD_AT);
/** The families whose carried layouts hold the card's stand-in, and the px the page draws it at there (its box times the family's px to a pt). */
const CARD_FAMILIES = [...new Set(cards.map((g) => g.shape))].sort();
const cardName = (family: string) => `art.forge_card.${family}`;

describe('the forge behind Upgrades, working pictures, each a row of its window\'s family', { timeout: READS_MS }, () => {
  it('holds one cut a judged window, at the smallest size the bar lets: one px more than each side of the window divided by the bar', () => {
    expect(Object.keys(trial.parts).sort()).toEqual([...Object.values(NAMES).map((n) => `art.forge.${n}`), ...CARD_FAMILIES.map(cardName)].sort());
    for (const [key, name] of Object.entries(NAMES)) {
      const win = windows[key] as Window;
      const row = trial.parts[`art.forge.${name}`]!;
      // the bar's smallest size, across and down, and no side over the most a side may be
      expect(row.size, name).toEqual([least(win.width), least(win.height)]);
      expect(Math.max(...row.size), name).toBeLessThanOrEqual(SIDE_MOST);
      // one px fewer on a side and the window would draw it the bar's times or more
      expect(win.width / (row.size[0] - 1), name).toBeGreaterThanOrEqual(OWED_LARGER_AT);
      expect(win.height / (row.size[1] - 1), name).toBeGreaterThanOrEqual(OWED_LARGER_AT);
      expect(row.frame, name).toEqual({ x: 0, y: 0, w: row.size[0], h: row.size[1] });
      expect(row.from, name).toBe(`${SRC}/${FORGE}/art.forge.${name}.webp`);
      // the file's own header says the size the row says
      expect(sizeOf(readFileSync(join(ROOT, row.from)), row.from), name).toEqual(row.size);
      expect(row.status, name).toBe('not approved');
    }
  });

  it('says how many times the page enlarges each cut in its judged window, each under the bar of a picture owed a larger cut', () => {
    expect(Object.keys(trial.times).sort()).toEqual(Object.keys(trial.parts).sort());
    for (const [key, name] of Object.entries(NAMES)) {
      const win = windows[key] as Window;
      const row = trial.parts[`art.forge.${name}`]!;
      const times = Math.max(win.width / row.size[0], win.height / row.size[1]);
      expect(trial.times[`art.forge.${name}`], name).toBeCloseTo(times, 2);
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
      const size = trial.parts[`art.forge.${cut}`]!.size;
      expect(size[0], family).toBeLessThanOrEqual(take[0]);
      expect(size[1], family).toBeLessThanOrEqual(take[1]);
    }
  });

  it('binds each cut as the row of its window\'s family, which carries the word of that family', () => {
    expect(made.faults).toEqual([]);
    expect(script.FORGE_ROW).toBeTypeOf('function');
    for (const [key, cut] of Object.entries(NAMES)) {
      const family = familyOf(windows[key] as Window);
      const name = rowName(family);
      expect(script.FORGE_ROW!(family), name).toBe(name);
      const b = binds[name]!, row = parts[name]!;
      expect(b, name).toBeDefined();
      expect(b.piece, name).toBe(`${FORGE}/art.forge.${cut}.webp`);
      expect(b.take.startsWith('original/takes/forge_'), name).toBe(true);
      expect(b.status, name).toBe('not approved');
      expect(b.window, name).toBe(family);
      expect(row, name).toBeDefined();
      expect(row.window, name).toBe(family);
      expect(row.kind, name).toBe('piece');
      expect(row.status, name).toBe('not approved');
      expect(row.size, name).toEqual(trial.parts[`art.forge.${cut}`]!.size);
      expect(row.from, name).toBe(`${SRC}/${b.take}`);
      // the file that ships is the cut, byte for byte
      expect(Buffer.from(made.files.get(row.file)!).equals(readFileSync(join(ROOT, SRC, b.piece))), name).toBe(true);
    }
    // four rows, four files: no painting ships twice
    expect(new Set(FAMILIES.map((f) => parts[rowName(f)]!.file)).size).toBe(FAMILIES.length);
  });

  it('the placeholder of a family\'s carried layouts, named by its window\'s px, stands for the row of that family, in a list of the forge\'s own', () => {
    expect(script.FORGE_AT).toBe(PAINTING_AT);
    expect(script.forgeAt).toBeTypeOf('function');
    // every file of Upgrades holds it, in every family, under the name of its OWN family's window; and the moments of
    // the two confirms that stand on Upgrades hold it too: the screens are read here, none typed but Upgrades' own
    const screens = [...new Set(forges.map((g) => g.screen))].sort();
    expect(screens).toContain(SCREEN);
    expect([...new Set(forges.filter((g) => g.screen === SCREEN).map((g) => g.shape))].sort()).toEqual([...FAMILIES].sort());
    expect(forges.filter((g) => g.screen === SCREEN).length).toBe(readdirSync(join(ROOT, LAYOUTS, SCREEN)).filter((n) => n.endsWith('.json')).length);
    for (const g of forges) expect(g.name, `${g.screen}/${g.file}`).toBe(sized(g.shape));
    const stoodFor = script.stoodFor!;
    for (const family of FAMILIES) {
      expect(script.forgeAt!(family), family).toBe(sized(family));
      expect(script.FORGE_STOOD_FOR?.[sized(family)], family).toBe(rowName(family));
      // by its size: the family whose reference window has it, whatever the file's own shape says
      expect(stoodFor({ name: sized(family) }, family), family).toBe(rowName(family));
      expect(stoodFor({ name: sized(family) }, undefined), family).toBe(rowName(family));
      // an element that names a part stands for nothing
      expect(stoodFor({ name: sized(family), part: 'floor.iron' }, family), family).toBeUndefined();
      // asked by the screens whose files of this family hold it, and by no other
      expect(parts[rowName(family)]!.asked_by, family).toEqual([...new Set(forges.filter((g) => g.shape === family).map((g) => g.screen))].sort());
    }
    expect(Object.keys(script.FORGE_STOOD_FOR ?? {}).sort()).toEqual(FAMILIES.map(sized).sort());
    // the words with no size are held by no carried file and stand for nothing
    expect(forges.some((g) => g.name === PAINTING_AT)).toBe(false);
    expect(stoodFor({ name: PAINTING_AT }, FAMILIES[0])).toBeUndefined();
    // the lists that stood before are as they stood: no name of the forge is in any of them, nor is it the Ending's
    for (const list of [STOOD_FOR, TITLE_STOOD_FOR, EVERY_STOOD_FOR, LANDSCAPE_STOOD_FOR]) for (const family of FAMILIES) expect(Object.hasOwn(list as Record<string, string>, sized(family)), family).toBe(false);
    expect(ENDING_AT).not.toBe(PAINTING_AT);
  });

  it('THE HOLD IS `over`: Upgrades stands over the ended run, so its forge is awaited beside the land and held by no ride', () => {
    const rows = (OVER_A_RUN as Over[]).filter((o) => o.screen === SCREEN);
    expect(rows.length).toBe(1);
    // by the app's road, whole (every moment), and not of a ride that goes or stands still
    expect(rows[0]!.app).toBeTypeOf('string');
    expect(rows[0]!.moments).toBeUndefined();
    expect(rows[0]!.in_a_ride).toBeUndefined();
    expect(asksOver(SCREEN)).toBe(true);
    expect(made.register.over_screens).toContain(SCREEN);
    const held = holdsOf(ROOT, parts) as { holds: Map<string, string>; askedBy: Map<string, string[]>; faults: string[] };
    expect(held.faults).toEqual([]);
    expect(HOLDS[1]).toBe('over');
    for (const family of FAMILIES) {
      const row = parts[rowName(family)];
      expect(row, family).toBeDefined();
      expect(held.holds.get(row!.file), family).toBe(HOLDS[1]);
      expect(row!.hold, family).toBe(HOLDS[1]);
    }
  });

  it('says the window on the pack\'s row of a forge too, and its hold: the picture ledger reads pack.json alone', () => {
    const pack = JSON.parse(Buffer.from(made.files.get('pack.json')!).toString('utf8')) as { sheets: { file: string; hold?: string; window?: string }[] };
    for (const family of FAMILIES) {
      const name = rowName(family);
      expect(parts[name], name).toBeDefined();
      const sheet = pack.sheets.find((s) => s.file === parts[name]!.file)!;
      expect(sheet, name).toBeDefined();
      expect(sheet.window, name).toBe(family);
      expect(sheet.hold, name).toBe(parts[name]!.hold);
      // what a loader told this family reads of the forge's rows: its own painting alone (src/ui/kit-register.ts, `inWindow`)
      const mine = Object.entries(parts).filter(([n, row]) => n.startsWith('art.forge.') && (row.window === undefined || row.window === family)).map(([n]) => n);
      expect(mine, family).toEqual([name]);
    }
  });

  it('holds the small forge art of the detail card at the px the page draws its stand-in, and binds it in no row and no pack', () => {
    // the families that hold the stand-in are read from the carried layouts; each holds it at ONE size
    expect(CARD_FAMILIES.length).toBeGreaterThan(0);
    for (const family of CARD_FAMILIES) {
      const boxes = [...new Set(cards.filter((g) => g.shape === family).map((g) => JSON.stringify(g.box)))];
      expect(boxes.length, family).toBe(1);
      const box = JSON.parse(boxes[0]!) as number[];
      const by = shapes[family]!.px_per_pt;
      // a part of a px rounded up: the page never draws the cut larger than it is cut
      const size = [Math.ceil(box[2]! * by), Math.ceil(box[3]! * by)];
      const row = trial.parts[cardName(family)]!;
      expect(row, family).toBeDefined();
      expect(row.size, family).toEqual(size);
      expect(row.from, family).toBe(`${SRC}/${FORGE}/${cardName(family)}.webp`);
      expect(sizeOf(readFileSync(join(ROOT, row.from)), row.from), family).toEqual(size);
      expect(row.status, family).toBe('not approved');
      expect(trial.times[cardName(family)], family).toBeLessThanOrEqual(1);
    }
    // bound nowhere (the lead's kt110 (3)): no bind names a card's cut or its take, no row of the register is it,
    // and no file of the pack is one of the cuts
    for (const [name, b] of Object.entries(binds)) {
      expect(String(b.piece).includes('art.forge_card'), name).toBe(false);
      expect(String(b.take).includes('forge_card'), name).toBe(false);
    }
    expect(Object.keys(parts).filter((n) => n.includes('forge_card'))).toEqual([]);
    for (const family of CARD_FAMILIES) {
      const cut = readFileSync(join(ROOT, SRC, FORGE, `${cardName(family)}.webp`));
      expect([...made.files.entries()].filter(([, bytes]) => Buffer.from(bytes).equals(cut)).map(([file]) => file), family).toEqual([]);
    }
  });

  it('says of the trial\'s rows what they are: the working sheet\'s own, beside the rows to come', () => {
    expect(trial.note).toContain('WORKING PICTURES, NOT APPROVED');
    expect(trial.note).toContain('art.forge.<family>');
    for (const row of Object.values(trial.parts)) expect(row.file.startsWith('trial/'), row.file).toBe(true);
  });

  it('holds in the folder what the script writes and nothing else', () => {
    const walk = (dir: string): string[] => readdirSync(join(ROOT, SRC, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
    expect(walk(FORGE).sort()).toEqual([`${FORGE}/${TRIAL}`, `${FORGE}/make.py`, ...Object.values(NAMES).map((n) => `${FORGE}/art.forge.${n}.webp`), ...CARD_FAMILIES.map((f) => `${FORGE}/${cardName(f)}.webp`)].sort());
  });
});
