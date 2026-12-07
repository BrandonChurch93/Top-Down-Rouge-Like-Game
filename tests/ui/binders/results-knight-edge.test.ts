// The painted knight's box (the lead's row of Dec 6, 2026, 9:59 AM MT: the computer as it is; "THE iPAD AND THE
// SIDEWAYS PHONE: YES, a T53 row: measure on stills whether the piece's cut side stands inside the window there
// (the iPad's box 10 units in, the sideways phone's 59); if it does, the binder lays it to the window's edge in
// those two; red first"). The piece is a box cut of the picked picture, painted to its four sides
// (public/assets/ui/kit/register.json, `art.defeat.knight.sword`): a side of it that stands inside the window
// shows as a cut. Held here on the binder as the page calls it, in every carried file of Defeat, composed in the
// window of its family: the knight with his sword lies to the window's left edge and ends where the file ends
// his box; the upright phone's lying knight (another piece, laid over the panel's width) keeps the file's breadth
// and height and stands with his foot on the top of the panel's frame (the lead's rulings of Dec 6, 2026, 2:58 PM
// and 3:25 PM MT on the kit's sheets: "the box of the knight on the upright phone moved down until its foot
// stands on the frame of the panel; no number typed"; the rule is the kit builder's, in the binder by the lead's
// leave by name, commit deefe9e4b; this test was red by it and is turned here, the screens' pen).
// No number of the game is typed.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { ART_OF, bind as bindResults } from '../../../src/ui/binders/results';
import type { LayoutElement } from '../../../src/ui/layouts';
import type { State } from '../../../src/sim/contract/index';
import { carried, composedOf, G2_READS_FILES_MS, type Carried } from './g2-kit';

const SCREEN = 'defeat';
const RING = 'defeat_boss_ring';
const ROWS_FORM = 'defeat_standard';
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** The window's edge, and less than the arithmetic's own. */
const EDGE = 0;
const HAIR = 1e-6;
/** The panel's frame, by the part the kit draws it with. */
const PANEL = 'panel.frame';
/** The tall box's piece and the lying band's, by the placeholders the layouts name them with (the binder's own list). */
const [[TALL_ASKS, TALL], [BAND_ASKS, BAND]] = Object.entries(ART_OF) as [[string, string], [string, string]];
type Ui = ReturnType<ReturnType<typeof makeCore>['ui']>;

function ended(): { state: State; ui: Ui } {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act('menu.title.ride');
  core.step();
  for (const id of END) { core.act(id); core.step(); }
  const state = core.state()!;
  expect(state.run.end).not.toBeNull();
  return { state: structuredClone(state), ui: core.ui() };
}
function bound(c: Carried, all: Carried[], state: State, ui: Ui): LayoutElement[] {
  const form = c.moment === RING ? all.find((o) => o.moment === ROWS_FORM && o.family === c.family && o.size === c.size)?.file ?? null : null;
  const elements = structuredClone(c.file.elements);
  bindResults(elements, { screen: SCREEN, state: structuredClone(state), ui, file: c.file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
  return elements;
}
const rightOf = (el: LayoutElement): number => el.box![X]! + el.box![W]!;
const footOf = (el: LayoutElement): number => el.box![Y]! + el.box![H]!;

describe('the painted knight of Defeat lies to the window\'s edge', () => {
  it('in every carried file that holds the knight with his sword, his box begins at the window\'s left edge and ends where the file ends it, as high as the file has it; composed, his picture begins at the window\'s first pixel or before it', () => {
    const { state, ui } = ended();
    const all = carried(SCREEN);
    const faults: string[] = [];
    const families = new Set<string>();
    for (const c of all) {
      const asked = c.file.elements.find((el) => el.name === TALL_ASKS);
      if (asked === undefined) continue;
      const elements = bound(c, all, state, ui);
      const art = elements.filter((el) => el.part === TALL);
      expect(art.length, c.name).toBe(1);
      const knight = art[0]!;
      families.add(c.family);
      if (Math.abs(knight.box![X]! - EDGE) > HAIR) faults.push(`${c.name}: the knight's box begins ${knight.box![X]} units inside the window`);
      if (Math.abs(rightOf(knight) - rightOf(asked)) > HAIR) faults.push(`${c.name}: the knight's box ends at ${rightOf(knight)}, the file's at ${rightOf(asked)}`);
      if (knight.box![Y] !== asked.box![Y] || knight.box![H] !== asked.box![H]) faults.push(`${c.name}: the knight's box is not as high as the file has it`);
      const drawn = composedOf(c.file, elements).items.filter((item) => item.kind === 'rect' && item.piece?.part === TALL);
      expect(drawn.length, c.name).toBe(1);
      const picture = drawn[0]!;
      if (picture.kind !== 'rect') throw new Error('a piece is a rect');
      if (picture.rect.x > EDGE + HAIR) faults.push(`${c.name}: the knight's picture begins at pixel ${picture.rect.x} of the window`);
    }
    expect(families.size).toBeGreaterThan(1);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  it('the upright phone\'s lying knight keeps the breadth and the height the file gives him and stands with his foot on the top of the panel\'s frame', () => {
    const { state, ui } = ended();
    const all = carried(SCREEN);
    const faults: string[] = [];
    let files = 0;
    let moved = 0;
    for (const c of all) {
      const asked = c.file.elements.find((el) => el.name === BAND_ASKS);
      if (asked === undefined) continue;
      const elements = bound(c, all, state, ui);
      const band = elements.filter((el) => el.part === BAND);
      expect(band.length, c.name).toBe(1);
      const knight = band[0]!;
      const panels = elements.filter((el) => el.part === PANEL);
      expect(panels.length, c.name).toBe(1);
      const top = panels[0]!.box![Y]!;
      files += 1;
      if (knight.box![X] !== asked.box![X] || knight.box![W] !== asked.box![W] || knight.box![H] !== asked.box![H]) faults.push(`${c.name}: the lying knight's box ${knight.box} has not the breadth and the height of the file's ${asked.box}`);
      // A panel that begins above the foot the file gives him moves nothing.
      if (!(top > footOf(asked) + HAIR)) { if (knight.box![Y] !== asked.box![Y]) faults.push(`${c.name}: the panel begins at ${top}, above the file's foot ${footOf(asked)}, and the knight is moved to ${knight.box![Y]}`); continue; }
      moved += 1;
      if (Math.abs(footOf(knight) - top) > HAIR) faults.push(`${c.name}: the lying knight's foot stands at ${footOf(knight)}, the panel's frame begins at ${top}`);
    }
    expect(files).toBeGreaterThan(0);
    expect(moved).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);
});
