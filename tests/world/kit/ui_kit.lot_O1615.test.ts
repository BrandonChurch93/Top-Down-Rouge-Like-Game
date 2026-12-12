// ROW O1615 (work/OWED.md; MARKED a fault of the first ten minutes): the Title's rider on the upright phone hangs
// clear of the ground. The keeper's line of Dec 11, 2026, 8:22 PM MT: "no coarser and the pin are read as met;
// 'left hangs clear of the ground, held by no expect'. A failing test that holds his foot to the ground is yours
// to write; whether it is cured is a look after it." This is that test (KIT 170).
//
// WHAT IS READ, ON THE PAINTED STILL. Every moment whose carried layout holds the rider's layer (pipeline/art/
// ui_kit.mjs `TITLE_RIDER_AT`: the Title, the Main menu, the Resume panel, the save's notices, the Abandon prompt;
// the folders are found by reading the files, none is typed), at the page's own Text size, in each of the four
// judged windows, is drawn twice by the kit's own tool (tests/world/kit/stills.mjs --source): as the game draws
// it, and with that one layer left out (`--without`: the tool's trial; the painting, the lettering and every
// control stand as they were). HIS PAINT is every px in which the two stills are not the same: the stills are
// lossless and the page draws by no clock, so nothing else differs (a moment in which nothing differs shows no
// paint of his: he is under something, and the cell is counted and not judged). HIS FOOT AS SEEN is the row under
// the lowest row that holds his paint.
//
// THE GROUND is where his row says his hooves stand in the painting of the window's family: the register's row
// `art.title.rider`, `on_painting.<family>.hooves`, a share of the painting's height from its top, read by the
// knight painter on the painting the kit binds for that family (assets-src/rider/title/rider.json;
// ui_kit.rider.test.ts holds the row to his record and the record to the painting, byte for byte). The painting
// is laid over the whole window (src/ui/compose.ts: a ground that bleeds is scaled to cover) and is cut to the
// window's shape (ui_kit.title.test.ts), so the place in the still is that share of the still's height. No size
// of the game is typed here.
//
// THE RULE. HE HANGS where his foot as seen stands more than WITHIN_PX over that place (the lead's figure of
// Dec 6, 2026, 1:50 AM MT, "within 2 px", borrowed from the measure of a word in its box, lay_measure.mjs: a PICK
// of this test; on the plain Title the measure and the record lie under 2 px apart in the four windows). There
// the painting under him is the valley's mist or the sky, not the bank. THE ROW NAMES THE UPRIGHT PHONE; the
// other three windows are read by the same rule because the first measure found the same fault in two of them
// (KIT 170, assets-src/ui-kit/RECIPE.md): one fault, one rule to cure it, one test to judge the cure.
// WHAT THE RULE DOES NOT SAY: a rider whose foot stands UNDER the place stands lower on the window than the
// painter set him; whether the painting holds ground for him there is printed for the eye (how far under) and
// judged by no line here: a look. A foot that a control or the window's edge covers is read where it is cut: a
// rider cut off over the valley by a button or a tile hangs to the eye as one whose hooves are seen there.
//
// WHOSE THE CURE IS: NOT A PICTURE'S AND NOT THE KIT'S ROW. The picture is the knight painter's, the place is his
// record's, and both hold on the plain Title. Where he hangs, the carried layout gives his layer a box higher on
// the window than the place (the files of src/ui/layouts stay byte for byte the carry's), and the game lays him
// in that box (src/app/title-art.ts `withPaintings`: "the layer becomes the rider's part in the layer's own
// box"). A rule of the app's or of the composer's that lays him by his row's `on_painting` wherever his layer
// stands cures it; then OPEN is set false here in the commit that brings the rule under the kit's line.
//
// NOT HELD HERE: Text 125 and 150; whether he reads well where he stands lower; a window that is none of the four.
//
// A BROWSER STANDS BEHIND THIS FILE. No build is asked. Where no browser is found the measure and the row are
// SKIPPED BY NAME, never green, and the plain test of the Title is red. The stills are this file's own: drawn
// before the tests, removed after them.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { LAYOUTS, TITLE_RIDER, TITLE_RIDER_AT } from '../../../pipeline/art/ui_kit.mjs';
import { findBrowser } from '../../../tools/browser.mjs';
import { FAMILY, ROOT, WINDOWS, WITHIN_PX } from './lay_measure.mjs';

/** Every test here decodes pictures: the named limit of a test that does (the lead's rule of Dec 4, 2026). */
const READS_MS = 60_000;
/** The drawing before the tests: two runs of the stills tool at one time, each the four windows. A RUN OF THE TOOL
 * WAITS ITS TURN (stills_turn.mjs: two runs at one time on a seat), so the limit is the one the folder's other
 * files that draw give themselves: it holds the wait behind their drawing as well as this file's own. MEASURED
 * Dec 11, 2026, 8:41 PM MT, alone: this file whole in 419.68 s. */
const DRAWS_MS = 2_400_000;
/** The screen that is the Title itself, by its folder's name: the plain test holds its moments. */
const TITLE = 'title';

const browser = (() => { try { return findBrowser() as { path: string; from: string }; } catch { return null; } })();
const DIR = join(ROOT, 'out', 'work', 'tests', 'lot_O1615');
const TOOL = join('tests', 'world', 'kit', 'stills.mjs');

type El = { name?: string; children?: El[] };
type Asked = { window: string; moment: string };
type Seen = Asked & { top: number; foot: number; left: number; right: number; height: number };
type Cell = Seen & { over: number; hangs: boolean; says: string };

const FAMILIES = FAMILY as Record<string, string>;
/** Whether a carried layout names his layer, at any depth. */
const holdsLayer = (list: El[]): boolean => list.some((el) => el.name === TITLE_RIDER_AT || holdsLayer(el.children ?? []));
/** The moments of a window's family, at the page's own Text size, whose carried layout holds his layer. */
const momentsOf = (window: string): string[] => {
  const end = `_${FAMILIES[window]!}.json`;
  return readdirSync(join(ROOT, LAYOUTS as string), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort().flatMap((screen) =>
    readdirSync(join(ROOT, LAYOUTS as string, screen)).filter((f) => f.endsWith(end)).sort()
      .filter((f) => holdsLayer((JSON.parse(readFileSync(join(ROOT, LAYOUTS as string, screen, f), 'utf8')) as { elements: El[] }).elements))
      .map((f) => `${screen}/${f.slice(0, -end.length)}`));
};
const ASKED: Asked[] = (WINDOWS as string[]).flatMap((window) => momentsOf(window).map((moment) => ({ window, moment })));
const MOMENTS = [...new Set(ASKED.map((c) => c.moment))];
const onTitle = (c: Asked): boolean => c.moment.startsWith(`${TITLE}/`);
const label = (c: Asked): string => `${c.moment} ${c.window}`;

/** Where his row says his hooves stand in the painting of a family: a share of the painting's height, from its top. */
const row = (JSON.parse(readFileSync(join(ROOT, 'public/assets/ui/kit/register.json'), 'utf8')) as { parts: Record<string, { on_painting?: Record<string, { hooves: number }> }> }).parts[TITLE_RIDER as string];
const hoovesOf = (window: string): number => row?.on_painting?.[FAMILIES[window]!]?.hooves ?? NaN;

const draw = (args: string[]): Promise<void> => new Promise((resolve, reject) => {
  const run = spawn(process.execPath, [TOOL, '--source', ...args], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  let said = '';
  run.stdout.on('data', (d: Buffer) => { said += d.toString(); });
  run.stderr.on('data', (d: Buffer) => { said += d.toString(); });
  run.on('error', reject);
  run.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`stills.mjs ${args.join(' ')} ended with ${code}: ${said.split('\n').slice(-6).join(' | ')}`))));
});

type Still = { width: number; height: number; data: Uint8Array };
const still = (kind: string, c: Asked): Still => {
  const path = join(DIR, kind, `${c.moment}_${c.window}.png`);
  return decodePng(readFileSync(path), path) as Still;
};

/** His paint in a cell: the box of the px in which the two stills differ, with the still's height; null where none differs. */
function seenIn(c: Asked): Seen | null {
  const a = still('with', c), b = still('bare', c);
  if (a.width !== b.width || a.height !== b.height || a.data.length !== b.data.length) throw new Error(`${label(c)}: the two stills are not of one size`);
  const bytes = a.data.length / (a.width * a.height);
  let top = -1, low = -1, left = a.width, right = -1;
  for (let y = 0; y < a.height; y++) {
    const from = y * a.width * bytes;
    let first = -1, last = -1;
    for (let i = 0; i < a.width * bytes; i++) if (a.data[from + i] !== b.data[from + i]) { if (first < 0) first = i; last = i; }
    if (first < 0) continue;
    if (top < 0) top = y;
    low = y;
    left = Math.min(left, Math.floor(first / bytes));
    right = Math.max(right, Math.floor(last / bytes));
  }
  return top < 0 ? null : { ...c, top, foot: low + 1, left, right: right + 1, height: a.height };
}

const round = (n: number): string => (Math.round(n * 10) / 10).toFixed(1);

/** THE ROW STANDS OPEN TODAY: an expected fail that names its row and fails for its own reason. The day every cell
 * holds it goes red: OPEN is set false in the commit that cures it, and the row is a plain test from then on. */
const OPEN = true;
/** MEASURED Dec 11, 2026, 8:41 to 8:48 PM MT, alone, by this file as a plain test on the tree of KIT 170 (main
 * 57b00891; the red that said so: assets-src/ui-kit/red/, KIT 170). */
const TODAY = 'of the 131 cells 119 show him and 46 of those hang, none on the Title and none in the wide window, each on the Main menu or under a panel that stands over it: the upright phone 13 (168.9 px on early_locked and the two locked_row_tooltip, 279.9 on the two view_victory, 732.9 on saved, over the Resume tile, 30.9 to 198.9 under a notice, 850.9 under the Resume panel), the iPad 8 (27.6 px, on saved 135.6), the sideways phone 25 (171.6 to 185.6 px)';

describe('row O1615: the Title\'s rider stands on the ground of the painting, on the painted still, in the four windows', { timeout: READS_MS }, () => {
  const cells: Cell[] = [];
  const hidden: Asked[] = [];
  let broke: unknown = null;

  beforeAll(async () => {
    if (!browser) return;
    rmSync(DIR, { recursive: true, force: true });
    mkdirSync(DIR, { recursive: true });
    const file = join(DIR, 'cells.json');
    writeFileSync(file, JSON.stringify(Object.fromEntries((WINDOWS as string[]).map((w) => [w, ASKED.filter((c) => c.window === w).map((c) => c.moment)]))));
    const args = ['--windows', (WINDOWS as string[]).join(','), '--cells', file];
    try {
      await Promise.all([draw([...args, '--out', join(DIR, 'with'), ...MOMENTS]), draw(['--without', TITLE_RIDER_AT as string, ...args, '--out', join(DIR, 'bare'), ...MOMENTS])]);
      for (const c of ASKED) {
        const s = seenIn(c);
        if (s === null) { hidden.push(c); continue; }
        const place = hoovesOf(c.window) * s.height;
        const over = place - s.foot;
        cells.push({ ...s, over, hangs: over > (WITHIN_PX as number), says: `his paint is seen in rows ${s.top} to ${s.foot}, columns ${s.left} to ${s.right}: his foot ${over >= 0 ? `${round(over)} px over` : `${round(-over)} px under`} the place of his hooves (${round(place)} of ${s.height})` });
      }
    } catch (e) { broke = e; }
    rmSync(DIR, { recursive: true, force: true });
  }, DRAWS_MS);

  afterAll(() => rmSync(DIR, { recursive: true, force: true }));

  const table = (): string => [...cells.map((c) => `${c.hangs ? 'HANGS' : 'stands'} ${label(c)}: ${c.says}`), ...hidden.map((c) => `unseen ${label(c)}: no px of his paint is seen`)].join('\n');

  it('his row says where his hooves stand in each family\'s painting, and carried layouts of each family hold his layer on the Title and beyond it', () => {
    for (const window of WINDOWS as string[]) {
      const hooves = hoovesOf(window);
      expect(Number.isFinite(hooves) && hooves > 0 && hooves < 1, `${TITLE_RIDER as string}: on_painting.${FAMILIES[window]!}.hooves`).toBe(true);
      expect(ASKED.filter((c) => c.window === window && onTitle(c)).length, window).toBeGreaterThan(0);
      expect(ASKED.filter((c) => c.window === window && !onTitle(c)).length, window).toBeGreaterThan(0);
    }
  });

  (browser ? it : it.skip)(`O1615 is measured in the ${ASKED.length} cells that hold his layer: his paint is found on the Title in each window, and every cell is either read or shows none of it`, () => {
    if (broke) throw broke;
    expect(cells.length + hidden.length).toBe(ASKED.length);
    for (const window of WINDOWS as string[]) expect(cells.filter((c) => c.window === window && onTitle(c)).length, `${window}\n${table()}`).toBeGreaterThan(0);
    for (const c of cells) expect(Number.isFinite(c.over) && c.foot > c.top && c.right > c.left, `${label(c)}: ${c.says}`).toBe(true);
  });

  (browser ? (OPEN ? it.fails : it) : it.skip)(`O1615 holds: in no cell his foot is seen more than ${WITHIN_PX as number} px over the place his row gives his hooves. ${OPEN ? `TODAY: ${TODAY}` : 'MET'}`, () => {
    // Nothing here can fail but the rule: the measure is green in the test above, on the same stills.
    if (broke) throw broke;
    expect(cells.filter((c) => c.hangs).map(label), table()).toEqual([]);
  });

  // THE TITLE ITSELF, held apart from the row. Plain, and red where no browser stands (no skip without a row of
  // tests/tools/skips.list.ts).
  it(`O1615, the Title itself: on no moment of the screen \`${TITLE}\`, in no window, his foot is seen more than ${WITHIN_PX as number} px over the place of his hooves`, () => {
    if (!browser) throw new Error('no browser is found on this host (tools/browser.mjs): the rider is not measured on the painted still, and his stand on the Title is not held');
    if (broke) throw broke;
    const own = cells.filter(onTitle);
    for (const window of WINDOWS as string[]) expect(own.filter((c) => c.window === window).length, `${window}\n${table()}`).toBeGreaterThan(0);
    expect(own.filter((c) => c.hangs).map(label), table()).toEqual([]);
  });
});
