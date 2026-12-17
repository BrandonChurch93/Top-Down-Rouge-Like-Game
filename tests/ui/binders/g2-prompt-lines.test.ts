// A PROMPT THAT GROWS BY A LINE OF ITS WORDS STAYS A PROMPT (the map's row O2284; src/ui/binders/g2/prompt-lines.ts).
// The red of the row is floor reader 3's (tests/ui/binders/gold-words-bound.test.ts: the words at their full size
// on the lines they need). Held here, on every carried file of the Abandon prompt and of the three prompts over
// the Pause, bound with a figure as long as the most a wallet keeps and with a figure of one digit:
//  (1) with the long figure a prompt grows in some files, and where it grew: its panel is higher by what its words
//      grew, what stood under the words stands as far under them as the file laid it, the panel's foot as far under
//      its lowest thing, nothing is moved sideways, and all of it stands in the design box of its family;
//  (2) with the short figure no prompt grows: every thing is as high and as wide as the file laid it.
// No word and no number of the game is typed: the figures are the test's own digits, the boxes the files'.
import '../fit/limit-files';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { BindContext } from '../../../src/ui/bind';
import * as abandon from '../../../src/ui/binders/abandon_confirm';
import * as pause from '../../../src/ui/binders/pause';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { designBox } from '../../../src/ui/window-rule';
import { makeCore } from '../../app/helpers';
import { G2_READS_FILES_MS, boundOf, carried } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const NONE = [].length;
const ONE = [abandon].length;
const [X, Y, W, H] = [NONE, ONE, ONE + ONE, ONE + ONE + ONE];
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** The longest figure a wallet keeps, and a figure of one digit. */
const LONG = settingNumber('wallet_gold_max');
const SHORT = ONE;
const SEAL = 'seal';
const isDim = (el: LayoutElement): boolean => { const dim = (el as LayoutElement & { dim?: unknown }).dim; return dim !== undefined && dim !== false; };
const holdsSeal = (el: LayoutElement): boolean => el.part === SEAL || (el.children ?? []).some(holdsSeal);
const foot = (box: number[]): number => box[Y]! + box[H]!;
const inside = (a: number[], b: number[]): boolean => a[X]! >= b[X]! - HAIR && a[Y]! >= b[Y]! - HAIR && a[X]! + a[W]! <= b[X]! + b[W]! + HAIR && foot(a) <= foot(b) + HAIR;
/** The top and the foot of all a thing shows, from the file's corner. */
function reach(el: LayoutElement, y = NONE): [number, number] {
  if (el.box === undefined || el.hidden === true) return [Infinity, -Infinity];
  const top = y + el.box[Y]!;
  return (el.children ?? []).reduce<[number, number]>((ends, kid) => { const [a, b] = reach(kid, top); return [Math.min(ends[NONE], a), Math.max(ends[ONE], b)]; }, [top, top + el.box[H]!]);
}
/** A file's prompt and its things: what stands over the last dim inside the first thing there that holds a seal. */
function promptOf(elements: LayoutElement[]): { prompt: LayoutElement; things: LayoutElement[] } | null {
  const dim = elements.reduce((last, el, i) => (isDim(el) ? i : last), -ONE);
  const over = elements.slice(dim + ONE);
  const prompt = over.find((el) => el.hidden !== true && el.box !== undefined && holdsSeal(el));
  return prompt === undefined ? null : { prompt, things: over.filter((el) => el.box !== undefined && inside(el.box, prompt.box!)) };
}

/** A ride paused: the state the prompts over the Pause are bound with (as tests/ui/binders/gold-words-bound.test.ts). */
function paused() {
  const core = makeCore();
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  return core;
}
let ride: ReturnType<typeof paused> | null = null;
interface Prompt { screen: string; lay: (of: Carried, gold: number) => LayoutElement[] }
const OVER_PAUSE = pause.screens.slice(ONE);
const PROMPTS: Prompt[] = [
  {
    screen: abandon.screens[NONE],
    lay: (of, gold) => {
      const view = abandon.shownView(abandon.roadOf(of.file.elements));
      return boundOf(abandon.bind, abandon.screens[NONE], of, { ...view, run: { ...view.run, kept: gold } });
    },
  },
  ...OVER_PAUSE.map((screen) => ({
    screen,
    lay: (of: Carried, gold: number): LayoutElement[] => {
      ride ??= paused();
      const elements = structuredClone(of.file.elements);
      pause.bind(elements, { screen, state: ride.state()!, ui: { ...ride.ui(), endKeeps: gold } as RunUi, file: { ...of.file, elements } } as BindContext);
      return elements;
    },
  })),
];

describe('a prompt that grows by a line of its words (O2284)', () => {
  beforeAll(async () => { await widths(); });

  it('the binder of the Pause names a prompt over it', () => {
    expect(OVER_PAUSE.length).toBeGreaterThan(NONE);
  });

  it.each(PROMPTS.map((prompt) => [prompt.screen, prompt] as const))('%s: with the longest figure the prompt grows whole and stays in the design box; with a short one nothing grows', (_screen, prompt) => {
    let [files, grew] = [NONE, NONE];
    let passed = NONE;
    for (const of of carried(prompt.screen)) {
      const was = promptOf(of.file.elements);
      if (was === null) passed += ONE;
      if (was === null) continue;
      files += ONE;
      const names = was.things.map((el) => el.name);
      for (const gold of [LONG, SHORT]) {
        const now = promptOf(prompt.lay(of, gold))!;
        const at = `${prompt.screen}/${of.name} with ${gold}`;
        expect(now.things.map((el) => el.name), at).toEqual(names);
        const by = now.prompt.box![H]! - was.prompt.box![H]!;
        // Nothing is moved sideways or made wider; nothing is lower than it was laid.
        now.things.forEach((el, i) => {
          expect([el.box![X], el.box![W]], `${at}: ${el.name}`).toEqual([was.things[i]!.box![X], was.things[i]!.box![W]]);
          expect(el.box![H]!, `${at}: ${el.name}`).toBeGreaterThanOrEqual(was.things[i]!.box![H]! - HAIR);
        });
        if (gold === SHORT) {
          // (2) No prompt grows: every thing is as high as the file laid it.
          expect(now.things.map((el) => el.box![H]), at).toEqual(was.things.map((el) => el.box![H]));
          continue;
        }
        if (by < HAIR) continue;
        grew += ONE;
        // (1) The panel is higher by what its words grew.
        const taller = now.things.map((el, i) => el.box![H]! - was.things[i]!.box![H]!);
        expect(taller.slice(ONE).reduce((sum, n) => sum + n, NONE), at).toBeCloseTo(by);
        // What stood under a thing stands as far under it as the file laid it; the panel's foot as far under its lowest thing.
        const order = (things: LayoutElement[]): LayoutElement[] => things.slice(ONE).sort((a, b) => a.box![Y]! - b.box![Y]!);
        const [rows, rowsWas] = [order(now.things), order(was.things)];
        expect(rows.map((el) => el.name), at).toEqual(rowsWas.map((el) => el.name));
        rows.forEach((el, i) => {
          if (i === NONE) { expect(el.box![Y]! - now.prompt.box![Y]!, `${at}: ${el.name}`).toBeCloseTo(rowsWas[i]!.box![Y]! - was.prompt.box![Y]!); return; }
          const [over, overWas] = [rows[i - ONE]!, rowsWas[i - ONE]!];
          const [gap, gapWas] = [el.box![Y]! - foot(over.box!), rowsWas[i]!.box![Y]! - foot(overWas.box!)];
          // Two things of one row (two buttons side by side) keep their tops alike; a thing under another keeps its gap.
          expect(gapWas >= -HAIR ? gap : el.box![Y]! - over.box![Y]!, `${at}: ${el.name}`).toBeCloseTo(gapWas >= -HAIR ? gapWas : rowsWas[i]!.box![Y]! - overWas.box![Y]!);
        });
        expect(foot(now.prompt.box!) - Math.max(...rows.map((el) => foot(el.box!))), at).toBeCloseTo(foot(was.prompt.box!) - Math.max(...rowsWas.map((el) => foot(el.box!))));
        // All of it stands in the design box of its family.
        const design = designBox(of.file.shape);
        const [top, low] = now.things.map((el) => reach(el)).reduce((ends, [a, b]) => [Math.min(ends[NONE], a), Math.max(ends[ONE], b)], [Infinity, -Infinity]);
        expect(top, `${at}: its top in the design box`).toBeGreaterThanOrEqual(design.y - HAIR);
        expect(low, `${at}: its foot in the design box`).toBeLessThanOrEqual(design.y + design.height + HAIR);
      }
    }
    expect(passed, `${prompt.screen}: every file holds a prompt`).toBe(NONE);
    expect(files).toBeGreaterThan(NONE);
    expect(grew, `${prompt.screen}: some file grows`).toBeGreaterThan(NONE);
    console.info(`O2284 ${prompt.screen}: ${grew} of ${files} carried files grow by a line with the longest figure; ${passed} hold no prompt`);
  });
});
