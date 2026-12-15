// THE STILLS TOOL DRAWS A MOMENT THE SAME, WHATEVER WAS DRAWN BEFORE IT (KIT 141).
//
// WHY: the page keeps a place that moves by its file's own word where it stands through the moments of its screen
// (src/app/game.ts, at `sameScreen`: "A place that moves by its file's own word (the World Map of the phones) stays
// where it stands through the moments of its screen: a land picked changes the moment"), and it brings a place to
// its picked land once a screen, as the screen comes (`openedOn`). That is the game's rule and stays. But the stills
// tool (tests/world/kit/stills.mjs) opens the moments of a screen one after another on one page, so a moment asked
// after another of its screen was drawn at the EARLIER moment's place, not where the same moment stands when it is
// asked alone: SEEN Dec 10, 2026, on the first sheet of the grounds (KIT 140), where the World Map's fully_open,
// asked after focus_land, showed other lands than the tip under them named. A proof sheet says "the moment
// <screen>/<moment>": its still must not hang on what the tool drew before it.
//
// WHAT IS ASKED: of the carried layouts the first two moments of one screen and one family whose files move the same
// PLACE by different amounts (a place as the composer knows one, src/ui/compose.ts at `ways`: a window that clips
// whole, `clip: true`, and is given more than it shows, `content_h` or `content_w`; a list, `clip: "y"`, begins at
// its top on every moment and is not asked). Read from the files: no name of a screen and no amount is typed here.
// The tool draws the two in one run, then the second alone; the two stills of the second are the same picture, byte
// for byte, and the controls stand where they stood.
//
// A BROWSER STANDS BEHIND THIS FILE (the stills tool with --source rides the page). Where none is found the tool
// ends in a fault and this test is RED with the tool's own words: it is not skipped (a skip is a row of
// tests/tools/skips.list.ts, and a still nobody drew holds nothing).
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { drawBy, kept } from './drawn.mjs';
import { ROOT } from './lay_measure.mjs';

/** Every test of this file reads carried files and pictures: a named limit of its own in ms (the lead's rule: "at
 * least 60,000 for one that reads a pack, a carried file or decodes pictures"); the kit's rule holds every suite of
 * its files to this name (tests/world/kit/ui_kit.test.ts). */
const READS_MS = 60_000;
/** The drawing before the tests rides the page in a browser (the same rule: "at least 240,000 for a test that rides
 * the real loop"): two runs of the stills tool, one after the other. MEASURED Dec 10, 2026, alone: 33,083 ms.
 * SINCE KIT 150 A RUN OF THE TOOL WAITS ITS TURN, AND SINCE KIT 173 ONE RUN DRAWS AT A TIME ON A SEAT (stills_turn.mjs,
 * `TURNS`; the keeper's row O3308): where this file asks two runs at once the second waits for the first. So this
 * limit holds the wait behind the five other files of the folder that draw as well as the drawing: the six files'
 * own runs, one after another, are the most a file can wait. A BOUND RECKONED, NOT MEASURED: what four of the six
 * took alone with their two runs abreast (the lay test 568 s on another seat, STATED by its rider; rows O1922
 * 234 s, O1921 121 s, O1794 107 s, MEASURED) taken twice, and the two that already drew one run after the other
 * (33 s; row O1615 1,716 s): 3,809 s at most. The limit is 1.9 times that. What the list measured is in the kit's
 * report (work/reports/kit_builder.md, KIT 173).
 * PICK (the kit builder's, a WORKING pick, KIT 200): this const was RIDES_MS and is DRAWS_MS, the same figure, so
 * that this file hands the keeper's own to the hook below in the very words every turned file writes, the words
 * tests/world/kit/ui_kit.draw_said.test.ts asks of each (its clause "gives beforeAll the keeper's own"), and that
 * clause is not loosened. Undo: the old name here and at its one use below, and a column for the limit's name in
 * that test's TURNED. */
const DRAWS_MS = 7_200_000;
const LAYOUTS = 'src/ui/layouts';
const TOOL = join('tests', 'world', 'kit', 'stills.mjs');
/** Where the stills are drawn: under out/work (git ignores it), a folder of this file's own, gone after. */
const OUT = join('out', 'work', 'tests', 'stills-alone');

const read = (path: string): unknown => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
type Window = { width: number; height: number };
const windows = (read('config/showcase.json') as { windows: Record<string, Window | string> }).windows;
const shapes = (read('src/data/ui/rules.json') as { shapes: Record<string, { pt: [number, number]; px_per_pt: number }> }).shapes;
/** The judged window whose size is a family's reference window. */
const windowOf = (family: string): string | undefined => Object.keys(windows).find((k) => {
  const w = windows[k]; const s = shapes[family]!;
  return typeof w === 'object' && w.width === s.pt[0] * s.px_per_pt && w.height === s.pt[1] * s.px_per_pt;
});

type El = { name?: string; scroll?: number; clip?: boolean | string; content_h?: number; content_w?: number; children?: El[] };
/** How far a file moves each place it names (`scroll` on a window that clips whole and is given more than it shows), by the element's name. */
function moved(file: string): Record<string, number> {
  const out: Record<string, number> = {};
  const walk = (e: El): void => { if (e.name !== undefined && typeof e.scroll === 'number' && e.clip === true && (e.content_h !== undefined || e.content_w !== undefined)) out[e.name] = e.scroll; for (const c of e.children ?? []) walk(c); };
  for (const e of (read(file) as { elements?: El[] }).elements ?? []) walk(e);
  return out;
}
/** The first two moments of one screen and one family whose files move one place by different amounts. */
function pair(): { screen: string; family: string; window: string; first: string; second: string; place: string } | undefined {
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    for (const family of Object.keys(shapes)) {
      const window = windowOf(family);
      if (window === undefined) continue;
      const end = `_${family}.json`;
      const moments = readdirSync(join(ROOT, LAYOUTS, d.name)).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length)).sort();
      const at = moments.map((m) => moved(`${LAYOUTS}/${d.name}/${m}${end}`));
      for (let i = 0; i < moments.length; i += 1) {
        for (let j = i + 1; j < moments.length; j += 1) {
          const place = Object.keys(at[i]!).find((name) => at[j]![name] !== undefined && at[j]![name] !== at[i]![name]);
          if (place !== undefined) return { screen: d.name, family, window, first: moments[i]!, second: moments[j]!, place };
        }
      }
    }
  }
  return undefined;
}

/** One run of the stills tool; rejects with the tool's last lines where it ends in a fault (KIT 200: the run this
 * file wrote by its own hand until then is the one of tests/world/kit/drawn.mjs, word for word). */
const draw = drawBy(TOOL, ROOT) as (args: string[]) => Promise<void>;

describe('the stills tool draws a moment the same, whatever was drawn before it', { timeout: READS_MS }, () => {
  const p = pair();
  const after = join(OUT, 'after'), alone = join(OUT, 'alone');

  /**
   * KIT 200: THE DRAW'S FAULT IS KEPT, NOT THROWN HERE (tests/world/kit/drawn.mjs, KIT 190). A fault thrown in a
   * `beforeAll` stands on the describe, and the json reporter writes a row's own errors and a file's own alone: a
   * draw that ended at once (no browser found, say) said why in the plain reporter and in no other. So the row
   * below asks the keeper first (`drawn.said()`) and is red with the tool's own last lines where the draw fell.
   * What is drawn, read and removed is what it was. The limit's name is DRAWS_MS from this rev (RIDES_MS before,
   * the same figure): the name the turned files share. Held by tests/world/kit/ui_kit.draw_said.test.ts.
   */
  const drawn = kept(async () => {
    if (p === undefined) return;
    await draw(['--windows', p.window, '--out', after, `${p.screen}/${p.first}`, `${p.screen}/${p.second}`]);
    await draw(['--windows', p.window, '--out', alone, `${p.screen}/${p.second}`]);
  });
  beforeAll(drawn.before, DRAWS_MS);
  afterAll(() => { rmSync(join(ROOT, OUT), { recursive: true, force: true }); });

  it('a moment asked after another of its screen is the same still as that moment asked alone', () => {
    drawn.said();
    expect(p, 'no two moments of one screen move one place by different amounts: this test says nothing').toBeDefined();
    const { screen, window, first, second } = p!;
    const still = (dir: string) => join(ROOT, dir, screen, `${second}_${window}.png`);
    const controls = (dir: string) => readFileSync(join(ROOT, dir, screen, `${second}_${window}.controls.json`), 'utf8');
    expect(existsSync(still(after)) && existsSync(still(alone)), 'the tool wrote both stills').toBe(true);
    const said = `${screen}/${second} in the window ${window}, asked after ${screen}/${first} and asked alone (the place "${p!.place}")`;
    expect(controls(after), `the controls of ${said}`).toBe(controls(alone));
    expect(readFileSync(still(after)).equals(readFileSync(still(alone))), `the still of ${said} is the same picture`).toBe(true);
  });
});
