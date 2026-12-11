// ROW O844 OF work/OWED.md, HELD ("`cap.trigger` is named by 16 elements and drawn by nothing ...: no row of
// `parts`, none of `by_code`, no drawer; 0 px painted"; the app builder's pick on the row: "the settling is the
// name: `cap.trigger.wide` in the 8 files").
//
// Held here, on every carried file: every element whose part is of the trigger cap's family names a part the
// kit's register holds a row for, and the reader of what is drawn (tests/ui/fit/drawn.ts, itself held to the
// painter by tests/ui/kit_lacking.test.ts) says it is drawn by that row; none is left with no row. The family
// is read by the head of the name the row gives; no number of the game is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { COMMITTED } from '../../src/ui/kit-register';
import { READS_FILES_MS } from './fit/patience';
import { boxOf, drawnOf } from './fit/drawn';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** The head of the trigger cap's names: the row's own part, and every part named from it (`cap.trigger.wide`). */
const FAMILY = 'cap.trigger';
/** How the reader says a part is drawn by a row of the register's `parts` (tests/ui/fit/drawn.ts `Verdict.how`). */
const BY_ROW = 'row';
const NONE = 0;
const ofFamily = (part: string | undefined): part is string => part !== undefined && (part === FAMILY || part.startsWith(`${FAMILY}.`));

describe('row O844: the trigger cap an element names is drawn', () => {
  it('in every carried file: each element of the trigger cap\'s family names a part of the register, drawn by its row', () => {
    const named: Record<string, number> = {};
    const screens = new Set<string>();
    const undrawn: string[] = [];
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      for (const { el, who } of everyElement(file)) {
        if (!ofFamily(el.part)) continue;
        named[el.part] = (named[el.part] ?? NONE) + 1;
        screens.add(screen);
        const verdict = drawnOf(COMMITTED, { part: el.part, ...(el.state !== undefined ? { state: el.state } : {}), pt: 1 }, boxOf(el)).part;
        if (COMMITTED.parts[el.part] === undefined || !verdict.drawn || verdict.how !== BY_ROW) undrawn.push(`${screen}/${name}: ${who} names ${el.part} (${verdict.how})`);
      }
    }
    expect(undrawn).toEqual([]);
    expect(Object.keys(named).length).toBeGreaterThan(NONE);
    console.log(`O844-held: ${Object.entries(named).map(([part, n]) => `${part} named by ${n} elements`).join(', ')}, on ${[...screens].sort().join(', ')}: each a row of the register, drawn by it`);
  }, READS_FILES_MS);
});
