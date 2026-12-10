// THE WORDS OF THE PAUSE'S STAT PLATE, TAKEN TOGETHER, STAND IN THE MIDDLE OF ITS FACE, UP AND DOWN (the lead's
// row of Dec 9, 2026, 10:08 AM MT, s2l (3), on the measures of the words' judge on the built page: "the Pauses
// stat plates are still off live", the upright phone at Text 125, the computer and the iPad at Text 150, the
// words 6 to 9 px HIGH). THE RULE: the lead's of Dec 7, 2026, 1:00 PM MT, "every word judged on a container
// stands with the middle of its capitals body within 2 px of the middle of the painted face of its container, up
// and down"; "where a plate carries two lines, the lines taken together".
// WHAT IS READ: every carried file that holds the plate (the Pause's two tabs and the three prompts that stand
// over the Pause), in the four windows at the three Text sizes, bound as the page binds it to a ride just begun,
// and composed; on the plate, the body of the words it carries as the painter sets them
// (tests/ui/binders/g2-row-lines.ts `platesRead`). The drawn pixels are read on the built page by the words' judge.
// ONE PLACE IN EVERY FILE OF A WINDOW AND A TEXT SIZE: the Pause shows under its prompts, so the words stand
// in one place on the Pause, on its other tab and under each prompt: nothing hops when a prompt opens.
// No word and no number of the game is typed here.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { bind, screens } from '../../../src/ui/binders/pause';
import { STAT_PLATE } from '../../../src/ui/strip-words';
import { widths } from '../../../src/ui/own-words';
import { G2_READS_FILES_MS, carried, composedOf } from './g2-kit';
import { RULE_PX, painter, platesRead } from './g2-row-lines';
import type { Paint } from './g2-row-lines';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const NONE = [].length;
const HALF = 2;
/** How many faults a red test shows of all it found. */
const SHOWN = 12;

interface Read { where: string; window: string; off: number | null; top: number }
const READ: Read[] = [];
let files = NONE;
let paint: Paint;

describe('the words of the Pause\'s stat plate, taken together, stand in the middle of its face', () => {
  beforeAll(async () => {
    await widths();
    paint = await painter();
    const core = makeCore(WINDOW_NAMES[NONE]!);
    core.act('menu.title.ride');
    core.step();
    const [state, ui] = [structuredClone(core.state()!), core.ui()];
    for (const screen of screens) for (const of of carried(screen)) {
      files += [of].length;
      const elements = structuredClone(of.file.elements);
      bind(elements, { screen, state: structuredClone(state), ui, file: of.file });
      const plates = platesRead(paint, composedOf(of.file, elements).items, STAT_PLATE);
      expect(plates, `${of.name}: the table tells no flat face of ${STAT_PLATE}`).not.toBeNull();
      for (const plate of plates!) READ.push({ where: `${screen} ${of.name}`, window: `${of.family}${of.size}`, off: plate.off, top: plate.rect.y });
    }
  });

  it('EVERY FILE THAT HOLDS THE PLATE IS READ: one plate with words in each, every word of it read', () => {
    console.log(`pause-stat-lines: ${files} files, ${READ.length} plates read, ${READ.filter((r) => r.off === null).length} with a word not read`);
    expect(files).toBeGreaterThan(NONE);
    expect(READ.length).toBe(files);
    expect(READ.filter((r) => r.off === null).map((r) => r.where)).toEqual([]);
  });

  it('THE WORDS TOGETHER: the middle of their body stands within the rule of the middle of the plate\'s face', () => {
    const read = READ.filter((r): r is Read & { off: number } => r.off !== null);
    const off = read.filter((r) => Math.abs(r.off) > RULE_PX);
    const by = new Map<string, Read & { off: number }>();
    for (const r of read) if (!by.has(r.window) || Math.abs(r.off) > Math.abs(by.get(r.window)!.off)) by.set(r.window, r);
    console.log(`pause-stat-lines: ${off.length} of ${read.length} plates carry their words more than ${RULE_PX} px off the middle of the face (under nought is high); the furthest by window and Text size:${[...by.values()].map((r) => `\n  ${r.where}: ${r.off.toFixed(HALF)} px`).join('')}`);
    expect(off.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.off.toFixed(HALF)} px`)).toEqual([]);
  });

  it('ONE PLACE: in a window at a Text size the words stand as far off the middle on the Pause, on its other tab and under each prompt', () => {
    const by = new Map<string, Set<string>>();
    for (const r of READ) if (r.off !== null) by.set(r.window, (by.get(r.window) ?? new Set()).add(r.off.toFixed(HALF)));
    expect([...by.entries()].filter(([, offs]) => offs.size > [by].length).map(([window, offs]) => `${window}: ${[...offs].join(', ')}`)).toEqual([]);
  });
});
