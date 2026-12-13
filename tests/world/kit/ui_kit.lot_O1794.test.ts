// ROW O1794 (work/OWED.md), WHAT IS LEFT OF IT: the sixth reader's C19, C12 and C24 and the lesson plate, which no
// row of ui_kit.lay.test.ts names. The kit builder's ask of Dec 10, 2026, 6:16 PM MT: "A red row for each that
// still stands open on this head; one that is met you say MET with the still's name."
//
// THE FOUR, by the sixth reader's thirteenth table (work/readers/, Dec 6, 2026, 8:38 AM MT) and the landing's
// message (7e5612b0):
//   C19  the counter "1 of 3" beside the LEVEL UP plate: it stood 2.5 px high in its pill.
//   C12  the lesson's words "Hold to ride" with the four key caps as one group, on the computer: 5 px high, 3 px left.
//   C24  "Skip" of two lines on its button: the upper line 1 row from the rim.
//   THE LESSON PLATE in the other windows and the other ways to ride (touch, stick, mouse): the words high.
//
// THE RULES, the lead's of Dec 6, 2026, 1:50 AM MT (quoted whole in ui_kit.lay.test.ts): "up and down the capitals'
// and figures' height middle on the face's middle within 2 px; across the ink ends equally far from the face's
// painted ends or the nearest painted thing within 2 px ... a word with an icon: one group in the middle". And his
// ruling of 7:21 AM MT for a word near a rim: "no fewer than 2 clear rows of the face over the capital AS WELL AS
// under the tail".
// UP AND DOWN IS WALKED AS THE KIT WALKS IT in ui_kit.lay.test.ts (lay_measure.mjs, `faceOf`): T, the ground from
// the face's top to the capitals' top, and B, the ground from the baseline to the face's foot. Each cell says its T
// and its B.
// THE FIGURE IS THE LEAD'S OWN WORDS, NOT THE READERS' (the kit builder's ruling of Dec 10, 2026, 8:15 PM MT, by
// rule 24, a question inside his piece): "the capitals' and figures' height middle on the face's middle within
// 2 px". The middles stand |T - B| / 2 apart, so a cell holds where T and B are no more than 4 px apart. The lay
// test's own `upDown` asks twice as much (the sixth reader's word of 2:42 AM MT, "A PLATE HAS MOVED when
// |T - B| <= 2", the figure a cure is judged by) and stays as it is for its rows. WHY HERE: these are rows the sixth
// reader CLOSED (his eighteenth table for C12: "Capitals y801..840; between the gold lines T18 B20", the rows the
// capitals stand on today; his nineteenth for the lesson plate on the phones: "T26 B27"). On the computer's still
// the kit's walk reads the face's top one row lower than he did (y783, the gold line's shaded last row, is no ground
// to it): T17 B20. Measured Dec 10 by floor reader 2 with the readers' figure: C12 3 px apart, the lesson plate 3
// (computer), 4 (iPad) and 4 (both phones), the word high: the middles 1.5, 2.0 and 2.0 px apart, each within the
// lead's 2. Seen by the kit builder at twice its size on the computer and on the sideways phone: the words read
// in the plate's middle.
//
// THE MEASURE is the kit's (lay_measure.mjs): the ink is what differs between the still with its words and the
// still without (`inkOf`); the face is walked on the wordless still (`faceOf`). Px are px of the still.
// The cells of the lesson plate are read from the folder of the layouts: none is typed.
//
// A BROWSER STANDS BEHIND THIS FILE. The stills tool draws from the source (tests/world/kit/stills.mjs --source):
// no build is asked. Where no browser is found every test is SKIPPED BY NAME, never green.
// The stills are this file's own: drawn before the tests, removed after them.
//
// NOT HELD HERE: Text 125 and 150; the other hands of Level Up; C12 across in any window but the computer's.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { findBrowser } from '../../../tools/browser.mjs';
import { drawBy, kept } from './drawn.mjs';
import { FAMILY, ROOT, WINDOWS, WITHIN_PX, elementsOf, faceOf, inkOf, stillOf } from './lay_measure.mjs';

/** Every test here decodes pictures: the named limit of a test that does (the lead's rule of Dec 4, 2026). */
const READS_MS = 60_000;
/** The drawing before the tests: two runs of the stills tool at one time. MEASURED Dec 10, 2026, alone: this file
 * whole in 106.67 s.
 * SINCE KIT 150 A RUN OF THE TOOL WAITS ITS TURN, AND SINCE KIT 173 ONE RUN DRAWS AT A TIME ON A SEAT (stills_turn.mjs,
 * `TURNS`; the keeper's row O3308): where this file asks two runs at once the second waits for the first. So this
 * limit holds the wait behind the five other files of the folder that draw as well as the drawing: the six files'
 * own runs, one after another, are the most a file can wait. A BOUND RECKONED, NOT MEASURED: what four of the six
 * took alone with their two runs abreast (the lay test 568 s on another seat, STATED by its rider; rows O1922
 * 234 s, O1921 121 s, O1794 107 s, MEASURED) taken twice, and the two that already drew one run after the other
 * (33 s; row O1615 1,716 s): 3,809 s at most. The limit is 1.9 times that. What the list measured is in the kit's
 * report (work/reports/kit_builder.md, KIT 173). */
const DRAWS_MS = 7_200_000;
/** The rows of the face that stay clear over a capital and under a foot (the lead's ruling of 7:21 AM MT; the
 * kit's TAIL_CLEAR, which lay_measure.mjs does not hand out). */
const CLEAR_ROWS = 2;
/** A row is of the lit flat face where its light is within this of the face's own (the kit's FACE_LIT). */
const FACE_LIT = 4;
/** How far from a stud's box the walk between a stud and the group begins, in px of the layout. */
const BESIDE_STUD = 3;
const BYTES = 4;
/** A word's middle moves half as far as its two grounds come apart. */
const HALVES = 2;

const browser = (() => { try { return findBrowser() as { path: string; from: string }; } catch { return null; } })();
const DIR = join(ROOT, 'out', 'work', 'tests', 'lot_O1794');
const TOOL = join('tests', 'world', 'kit', 'stills.mjs');
const families = FAMILY as Record<string, string>;

type Still = { width: number; height: number; data: Uint8Array };
type El = { name?: string; part?: string; box?: number[]; px: number[]; children?: { name?: string; part?: string }[] };
type Ink = number[] & { cap: number; base: number };
type Face = { top: number; bottom: number; gaps: number[] };
type Asked = { moment: string; window: string; plate?: string };
type Cell = Asked & { off: number; holds: boolean; says: string };
type Opened = { worded: Still; bare: Still; els: El[] };
type Row = { row: string; what: string; rule: string; cells: Asked[]; measure: (cell: Asked) => { off: number; holds: boolean; says: string } };

const round1 = (v: number): number => Math.round(v * 10) / 10;
const open = (cell: Asked): Opened => {
  const [screen, moment] = cell.moment.split('/') as [string, string];
  const worded = stillOf(DIR, 'words', screen, moment, cell.window, '') as Still;
  const bare = stillOf(DIR, 'bare', screen, moment, cell.window, '') as Still;
  return { worded, bare, els: elementsOf(screen, moment, cell.window, '', worded.width) as El[] };
};
const named = (s: Opened, cell: Asked, name: string): El => {
  const el = s.els.find((e) => e.name === name);
  if (!el) throw new Error(`${cell.moment} ${cell.window}: the layout holds no "${name}"`);
  return el;
};
const inkIn = (s: Opened, cell: Asked, name: string): Ink => {
  const ink = inkOf(s.worded, s.bare, named(s, cell, name).px) as Ink | null;
  if (!ink) throw new Error(`${cell.moment} ${cell.window}: no ink of "${name}" is found (the two stills are one in its box)`);
  return ink;
};

/** Up and down, by the lead's words: how far the capitals' middle stands from the face's middle, half of what T and
 * B stand apart; ink over the face's end is a fault. */
const upDown = (s: Opened, cell: Asked, name: string): { off: number; says: string } => {
  const ink = inkIn(s, cell, name);
  const face = faceOf(s.bare, ink) as Face;
  const t = face.gaps[1]!, b = face.gaps[3]!;
  const over = Math.max(0, -t, -b);
  return { off: Math.max(Math.abs(t - b) / HALVES, over > 0 ? over + WITHIN_PX : 0), says: `capitals y${ink.cap}..${ink.base}, face y${round1(face.top)}..${round1(face.bottom)}, T${round1(t)} B${round1(b)}: T and B ${round1(Math.abs(t - b))} px apart, the middles ${round1(Math.abs(t - b) / HALVES)} px apart, the word ${t > b ? 'low' : 'high'}${over > 0 ? `, ${round1(over)} px of ink over the face's end` : ''}` };
};

/** Across, a group between a plate's two studs: the ground from the one stud to the group and from the group to the
 * other, walked on the wordless still on the studs' own row. */
const betweenStuds = (s: Opened, cell: Asked, plate: string): { off: number; says: string } => {
  const studs = (named(s, cell, plate).children ?? []).filter((c) => c.part === 'plate.lesson.stud').map((c) => named(s, cell, c.name!));
  if (studs.length !== 2) throw new Error(`${cell.moment} ${cell.window}: "${plate}" holds ${studs.length} studs, not 2`);
  const [one, other] = studs as [El, El];
  const k = (one.px[2]! - one.px[0]!) / one.box![2]!;
  const row = Math.round((one.px[1]! + one.px[3]!) / 2);
  const ground = (x: number): number => { const f = faceOf(s.bare, [x, row - 1, x, row + 1]) as Face; return f.gaps[0]! + 1 + f.gaps[2]!; };
  const l = ground(Math.round(one.px[2]! + BESIDE_STUD * k)), r = ground(Math.round(other.px[0]! - BESIDE_STUD * k));
  return { off: Math.abs(l - r), says: `on row y${row} the ground from the left stud to the group L${round1(l)}, from the group to the right stud R${round1(r)}: ${round1(Math.abs(l - r))} px apart, the group ${l > r ? 'right' : 'left'} of the middle` };
};

/** Two lines on one face: the rows of the lit flat face clear over the upper line's top and under the lower line's foot. */
const twoLines = (s: Opened, cell: Asked, upper: string, lower: string): { off: number; says: string } => {
  const up = inkIn(s, cell, upper), low = inkIn(s, cell, lower);
  const rowLight = (y: number): number => { let sum = 0; for (let x = up[0]!; x <= up[2]!; x++) { const i = (y * s.bare.width + x) * BYTES; sum += s.bare.data[i]! + s.bare.data[i + 1]! + s.bare.data[i + 2]!; } return sum / (up[2]! - up[0]! + 1) / 3; };
  const mid = Math.round((up[1]! + low[3]!) / 2), own = rowLight(mid);
  let top = mid, foot = mid;
  while (top > 0 && Math.abs(rowLight(top - 1) - own) <= FACE_LIT) top--;
  while (foot < s.bare.height - 1 && Math.abs(rowLight(foot + 1) - own) <= FACE_LIT) foot++;
  const over = up[1]! - top, under = foot - low[3]!;
  return { off: Math.min(over, under) - CLEAR_ROWS, says: `upper line from y${up[1]}, lower line to y${low[3]}, the lit flat face y${top}..${foot} (${foot - top + 1} rows): ${over} rows clear over the upper line, ${under} under the lower, ${CLEAR_ROWS} asked of each` };
};

const four = (moment: string): Asked[] => (WINDOWS as string[]).map((window) => ({ moment, window }));
/** The counter's name in the carried layout of each window. */
const COUNTER: Record<string, string> = { wide: 'title banner counter', ipad: 'title banner counter', phoneUpright: 'panel head counter', phoneSideways: 'head counter' };
const HAND = 'level_up/hand_standard';
const LESSONS = 'teach_captions';
/** The lesson of the ride with the keys on the computer: the sixth reader's C12. */
const C12: Asked = { moment: `${LESSONS}/teach_ride`, window: 'wide' };

/** Every carried layout of the lessons that holds a lesson plate with its words and its trail (the ride's lesson). */
const RIDE_PLATES: Asked[] = (() => {
  const dir = join(ROOT, 'src', 'ui', 'layouts', LESSONS);
  const found: Asked[] = [];
  for (const window of WINDOWS as string[]) {
    const end = `_${families[window]}.json`;
    for (const file of readdirSync(dir).filter((f) => f.endsWith(end)).sort()) {
      const lay = JSON.parse(readFileSync(join(dir, file), 'utf8')) as { elements: { name?: string; part?: string; children?: { name?: string }[] }[] };
      const plate = lay.elements.find((e) => e.part === 'plate.lesson' && ['words', 'trail'].every((w) => (e.children ?? []).some((c) => c.name === `${e.name} ${w}`)));
      if (plate) found.push({ moment: `${LESSONS}/${file.slice(0, -end.length)}`, window, plate: plate.name! });
    }
  }
  return found;
})();
const isC12 = (c: Asked): boolean => c.moment === C12.moment && c.window === C12.window;
const within = (m: { off: number; says: string }): { off: number; holds: boolean; says: string } => ({ ...m, holds: m.off <= WITHIN_PX });

const ROWS: Row[] = [
  { row: 'C19', what: 'the counter "1 of 3" in its pill, Level Up', rule: `the figures' height middle on the face's middle within ${WITHIN_PX} px, in the four windows`,
    cells: four(HAND), measure: (cell) => within(upDown(open(cell), cell, COUNTER[cell.window]!)) },
  { row: 'C12', what: 'the lesson\'s words with the four key caps as one group, the computer', rule: `the capitals' height middle on the face's middle within ${WITHIN_PX} px, and the group as far from the one stud as from the other to ${WITHIN_PX} px`,
    cells: RIDE_PLATES.filter(isC12), measure: (cell) => {
      const s = open(cell);
      const up = upDown(s, cell, `${cell.plate} words`), side = betweenStuds(s, cell, cell.plate!);
      return within({ off: Math.max(up.off, side.off), says: `${up.says}; ${side.says}` });
    } },
  { row: 'the lesson plate', what: 'the ride\'s lesson in the other windows and the other ways to ride', rule: `the capitals' height middle on the face's middle within ${WITHIN_PX} px, in every carried lesson of the ride`,
    cells: RIDE_PLATES.filter((c) => !isC12(c)), measure: (cell) => within(upDown(open(cell), cell, `${cell.plate} words`)) },
  { row: 'C24', what: '"Skip" of two lines on its button, Level Up', rule: `${CLEAR_ROWS} rows of the lit flat face clear over the upper line and as many under the lower, in the four windows`,
    cells: four(HAND), measure: (cell) => { const m = twoLines(open(cell), cell, 'tool skip word', 'tool skip number'); return { ...m, holds: m.off >= 0 }; } },
];

const CELLS = ROWS.flatMap((r) => r.cells);
const MOMENTS = [...new Set(CELLS.map((c) => c.moment))];
const label = (c: Asked): string => `${c.moment} ${c.window}`;

/** One run of the stills tool; rejects with the tool's last lines where it ends in a fault (KIT 199: the run this
 * file wrote by its own hand until then is the one of tests/world/kit/drawn.mjs, word for word). */
const draw = drawBy(TOOL, ROOT) as (args: string[]) => Promise<void>;

/** THE ROWS THAT STAND OPEN TODAY, each with its figure of today (words of a name, held by no test). When a rule
 * cures one its expected fail goes red: its name is taken out here in the commit that cures it. */
const OPEN: Record<string, string> = {
  // MEASURED Dec 10, 2026, 7:55 PM MT, on a child of agent/world-kit-lands 8d5ac29f, which holds main 57b00891.
  // C12 and the lesson plate stood here until the kit builder's ruling of 8:15 PM MT (the head of this file).
  C24: 'on the computer 1 row of the face is clear over the upper line ("Skip" from y896, the lit flat face from y895) and 4 under the lower; on the iPad 5 and 7 and on the two phones 6 and 12, and there it holds',
};

describe('row O1794, what is left: C19, C12, C24 and the lesson plate, measured on the painted still', { timeout: READS_MS }, () => {
  const measured = new Map<string, Cell[]>();
  const broke = new Map<string, unknown>();
  const cellsOf = (row: Row): Cell[] => {
    if (broke.has(row.row)) throw broke.get(row.row);
    return measured.get(row.row) ?? [];
  };

  /**
   * KIT 199: THE DRAW'S FAULT IS KEPT, NOT THROWN HERE (tests/world/kit/drawn.mjs, KIT 190). A fault thrown in a
   * `beforeAll` stands on the describe, and the json reporter writes a row's own errors and a file's own alone: a
   * draw that ended at once said why in the plain reporter and in no other. So every plain row below asks the
   * keeper first (`drawn.said()`) and is red with the tool's own last lines where the draw fell. The row that
   * holds a rule is an expected fail where its row stands in OPEN: there it returns at once where the draw fell,
   * which the runner reads as red (an expected fail that failed because nothing was drawn would read as held);
   * where its row is not open it is plain and throws the kept fault as the others (`if (!open) drawn.said();`,
   * the shape of tests/world/kit/ui_kit.lay.test.ts and of ui_kit.lot_O1921.test.ts, KIT 198). What is drawn,
   * measured and removed is what it was. Held by tests/world/kit/ui_kit.draw_said.test.ts.
   * PICK (the kit builder's, a WORKING pick, KIT 198 and the same here): the two first lines of that row,
   * `if (!open) drawn.said();` and `if (drawn.fell()) return;`, are the shape of the lay test's row that holds a
   * rule (tests/world/kit/ui_kit.lay.test.ts l.397 to l.398, KIT 190: `if (held) drawn.said();`, then
   * `if (drawn.fell()) return;`). TO UNDO IT: write `drawn.said();` alone as that row's first line and `waits: 0`
   * in this file's row of TURNED in tests/world/kit/ui_kit.draw_said.test.ts; then no row of ROWS may stand in
   * OPEN again without this shape (an expected fail that throws the kept fault reads as held).
   */
  const drawn = kept(async () => {
    if (!browser) return;
    rmSync(DIR, { recursive: true, force: true });
    mkdirSync(DIR, { recursive: true });
    // Each window draws the moments its own cells read, and no other.
    const file = join(DIR, 'cells.json');
    writeFileSync(file, JSON.stringify(Object.fromEntries((WINDOWS as string[]).map((w) => [w, [...new Set(CELLS.filter((c) => c.window === w).map((c) => c.moment))]]))));
    const args = ['--cells', file];
    await Promise.all([draw([...args, '--out', join(DIR, 'words'), ...MOMENTS]), draw(['--wordless', ...args, '--out', join(DIR, 'bare'), ...MOMENTS])]);
    for (const row of ROWS) {
      try { measured.set(row.row, row.cells.map((cell) => ({ ...cell, ...row.measure(cell) }))); } catch (e) { broke.set(row.row, e); }
    }
    rmSync(DIR, { recursive: true, force: true });
  });
  beforeAll(drawn.before, DRAWS_MS);

  afterAll(() => rmSync(DIR, { recursive: true, force: true }));

  it('the folder of the layouts holds the ride\'s lesson with the keys on the computer, and in the three other windows', () => {
    drawn.said();
    expect(RIDE_PLATES.filter(isC12).length).toBe(1);
    for (const window of WINDOWS as string[]) expect(RIDE_PLATES.filter((c) => c.window === window).length, window).toBeGreaterThan(0);
    expect(Object.keys(OPEN).filter((r) => !ROWS.some((row) => row.row === r))).toEqual([]);
  });

  for (const row of ROWS) {
    (browser ? it : it.skip)(`${row.row} is measured in its ${row.cells.length} cells: ${row.what}`, () => {
      drawn.said();
      const cells = cellsOf(row);
      expect(cells.length).toBe(row.cells.length);
      for (const c of cells) {
        expect(Number.isFinite(c.off), `${label(c)}: ${c.says}`).toBe(true);
        expect(c.says.length, label(c)).toBeGreaterThan(0);
      }
    });

    const open = row.row in OPEN;
    (browser ? (open ? it.fails : it) : it.skip)(`${row.row} ${row.rule}: holds in every cell. ${open ? `TODAY: ${OPEN[row.row]}` : 'MET'}`, () => {
      // Nothing here can fail but the rule: the measure is green in the test above, on the same stills.
      if (!open) drawn.said();
      if (drawn.fell()) return;
      const cells = cellsOf(row);
      const table = cells.map((c) => `${c.holds ? 'holds' : 'FAULT'} ${label(c)}: ${c.says}`).join('\n');
      expect(cells.filter((c) => !c.holds).map(label), table).toEqual([]);
    });
  }

  it('the folder the stills were drawn into is gone when the rows are measured', () => {
    drawn.said();
    expect(existsSync(DIR), `${DIR} is left on the disk`).toBe(false);
  });
});
