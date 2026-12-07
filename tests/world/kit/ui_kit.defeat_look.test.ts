// THE LOOK OF DEFEAT: THE BLACK OVER ITS FIELD, AND THE PLACE OF THE KNIGHT ON THE UPRIGHT PHONE (KIT 88).
//
// The lead's ruling of Dec 6, 2026, 2:58 PM MT on the sheet of KIT 84: "(1) YOUR PICK YES: black of 0.60 over the
// field for DEFEAT ALONE, all four windows, a working value; Victory keeps 0.50. ... (2) ... with the field at
// 0.60 the upright phone takes the knight cut free at 91.0 as the working look too, so the four windows wear one
// look ... (3) Build it red first ...; the game draws it, not the hand". His word of 3:14 PM MT: "the red test
// holds both values". His rulings of 3:25 PM MT: "(1) THE BLACK: Defeat takes dim_layer of the styles (black 60
// percent), no new key ... (3) THE PLACE: ... the box of the knight on the upright phone moved down until its
// foot stands on the frame of the panel; no number typed".
//
// Held here on the page as the app calls it (tests/app/helpers.ts: the screen showing, bound and composed as the
// page composes it) in the four judged windows, and on the binder in every carried file of Defeat that asks the
// lying knight. No number of the game is typed: the two blacks are read by their names from
// src/data/ui/styles.json, the panel's top from the carried file. THE PIECE cut free of its ground is held by
// tests/world/kit/ui_kit.test.ts (the test of the Defeat art).
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import styles from '../../../src/data/ui/styles.json';
import { compose } from '../../../src/ui/compose';
import { ART_OF, bind as bindResults } from '../../../src/ui/binders/results';
import type { LayoutElement } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import type { State } from '../../../src/sim/contract/index';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from '../../app/helpers';
import { carried, composedOf, type Carried } from '../../ui/binders/g2-kit';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
/** The two tests that step the app's own core to an ended ride stand under the limit of a test that rides the real
 * loop (the same rule: "at least 240,000 for a test that rides the real loop"). */
const RIDES_MS = 240_000;
/** The four judged windows (config/showcase.json). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SCREEN = 'defeat';
const RING = 'defeat_boss_ring';
const ROWS_FORM = 'defeat_standard';
/** Victory's carried file, whose own dim is the black it keeps. */
const VICTORY = ['victory', 'victory_first_clear'] as const;
/** The way to a Defeat: a ride of the first level ended by End the run (as tests/app/results.test.ts walks it). */
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
/** The two blacks by their names in src/data/ui/styles.json: Defeat's is the black of a prompt over a menu
 * (`"dim": true`), Victory's its own. */
const BLACK = { defeat: styles.dim_layer.color, victory: styles.dim_layer_victory.color };
/** A black of the styles, and its strength: the last figure of its `rgba`. */
const BLACK_OF = /^rgba\(0,0,0,(\.\d+)\)$/;
const strength = (color: string): number => Number(BLACK_OF.exec(color)![1]);
/** The lying knight of the upright phone, by the placeholder its layouts name him with (the binder's own list), and
 * the panel he lies before. */
const [, [BAND_ASKS, BAND]] = Object.entries(ART_OF) as [[string, string], [string, string]];
const PANEL = 'panel.frame';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const HAIR = 1e-6;
type Core = ReturnType<typeof makeCore>;

function defeated(window?: string): Core {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  for (const id of END) { core.act(id); core.step(); }
  expect(core.screen().id, window).toBe(SCREEN);
  return core;
}
function bound(c: Carried, all: Carried[], state: State, ui: ReturnType<Core['ui']>): LayoutElement[] {
  const form = c.moment === RING ? all.find((o) => o.moment === ROWS_FORM && o.family === c.family && o.size === c.size)?.file ?? null : null;
  const elements = structuredClone(c.file.elements);
  bindResults(elements, { screen: SCREEN, state: structuredClone(state), ui, file: c.file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
  return elements;
}

describe('the look of Defeat', { timeout: READS_MS }, () => {
  it('the two blacks are two: each a black of the styles by its name, Defeat\'s the stronger', () => {
    expect(BLACK.defeat).toMatch(BLACK_OF);
    expect(BLACK.victory).toMatch(BLACK_OF);
    expect(strength(BLACK.defeat)).toBeGreaterThan(strength(BLACK.victory));
  });

  it('in the four windows Defeat lays ONE black over its ended field, the styles\' `dim_layer`; Victory keeps its own, `dim_layer_victory`', () => {
    const said: string[] = [];
    for (const window of WINDOWS) {
      const core = defeated(window);
      const lay = core.layout();
      const whole = composed(core).items.filter((item) => item.kind === 'rect' && item.rect.width >= lay.widthPx && item.rect.height >= lay.heightPx);
      const victory = layoutFile(VICTORY[0], VICTORY[1], lay.family);
      const won = compose({ ...victory, elements: victory.elements.filter((el) => el.dim !== undefined) }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut }).items;
      // What the composer lays of a black: its colour and its strength.
      const laid = (item: (typeof whole)[number] | undefined): unknown => (item !== undefined && 'fill' in item ? item.fill : null);
      said.push(`${window}: Defeat ${whole.map((item) => JSON.stringify(laid(item))).join(' ')}, Victory ${won.map((item) => JSON.stringify(laid(item))).join(' ')}`);
      expect(whole.length, `${window}: the things of Defeat that cover the whole window`).toBe(1);
      expect(won.length, `${window}: Victory's dims`).toBe(1);
      const [mine, theirs] = [laid(whole[0]), laid(won[0])] as { color: number; alpha: number }[];
      expect(theirs!.alpha, `${window}: Victory's black, the strength of \`dim_layer_victory\``).toBe(strength(BLACK.victory));
      expect(mine!.alpha, `${window}: Defeat's black, the strength of \`dim_layer\``).toBe(strength(BLACK.defeat));
      expect(mine!.color, `${window}: Defeat's black is the colour of Victory's`).toBe(theirs!.color);
    }
    console.log(`the blacks over an ended field:\n  ${said.join('\n  ')}`);
    }, RIDES_MS);

  it('on the upright phone the lying knight is moved down until his foot stands on the panel\'s frame: in every carried file that asks him his box ends at the panel\'s top, as broad and as high as the file has it; composed, his picture ends at the panel\'s top or above it, lies under the window\'s top and within the panel\'s breadth, and is laid before the panel, so the crest stands over him', () => {
    const core = defeated();
    const [state, ui] = [structuredClone(core.state()!), core.ui()];
    const all = carried(SCREEN);
    const faults: string[] = [];
    let files = 0;
    for (const c of all) {
      const asked = c.file.elements.find((el) => el.name === BAND_ASKS);
      if (asked === undefined) continue;
      files += 1;
      const panel = c.file.elements.find((el) => el.part === PANEL);
      expect(panel?.box, `${c.name}: the panel, a thing of the file's first rank`).toBeDefined();
      const elements = bound(c, all, state, ui);
      const band = elements.filter((el) => el.part === BAND);
      expect(band.length, c.name).toBe(1);
      const box = band[0]!.box!;
      if (box[X] !== asked.box![X] || box[W] !== asked.box![W] || box[H] !== asked.box![H]) faults.push(`${c.name}: the knight's box [${box}] is not as broad or as high as the file's [${asked.box}]`);
      if (Math.abs(box[Y]! + box[H]! - panel!.box![Y]!) > HAIR) faults.push(`${c.name}: the knight's box ends at ${box[Y]! + box[H]!}, the panel begins at ${panel!.box![Y]}`);
      if (box[Y]! < asked.box![Y]!) faults.push(`${c.name}: the knight's box was moved up`);
      const items = composedOf(c.file, elements).items;
      const at = (part: string): number => items.findIndex((item) => item.kind === 'rect' && item.piece?.part === part);
      const [picture, frame] = [items[at(BAND)], items[at(PANEL)]];
      expect(picture, `${c.name}: the knight's picture`).toBeDefined();
      expect(frame, `${c.name}: the panel's frame`).toBeDefined();
      const [p, f] = [picture!.rect, frame!.rect];
      if (p.y + p.height > f.y + HAIR) faults.push(`${c.name}: the knight's picture ends at pixel ${p.y + p.height}, the panel's frame begins at ${f.y}`);
      if (p.y < -HAIR || p.x < f.x - HAIR || p.x + p.width > f.x + f.width + HAIR) faults.push(`${c.name}: the knight's picture [${p.x}, ${p.y}, ${p.width}, ${p.height}] leaves the window's top or the panel's breadth`);
      if (at(BAND) > at(PANEL)) faults.push(`${c.name}: the knight is laid after the panel`);
    }
    expect(files).toBeGreaterThan(0);
    expect(faults).toEqual([]);
    }, RIDES_MS);
});
