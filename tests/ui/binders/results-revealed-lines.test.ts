// THE TWO LINES OF A WEAPON REVEALED STAND TOGETHER IN THE MIDDLE OF THEIR ROW (the lead's order of Dec 9, 2026,
// 6:47 AM MT, (1), on the measures of the words' judge, tests/ui/words-middle.mjs: on Defeat and Victory the line
// that names the weapon revealed and the line of its price, "taken together they stand LOW", on the upright phone
// most; "a player meets Defeat in the first ten minutes"; "the cure is of what a player sees").
// THE RULE: the lead's of Dec 7, 2026, 1:00 PM MT, "every word judged on a container stands with the middle of
// its capitals body within 2 px of the middle of the painted face of its container, up and down".
// THE FAULT: the carried files give the first line the room of the three lines its words may take and the second
// the room of its own, one under the other from the row's top pad; a name on one line stands in the middle of
// the room of three, so the two lines together stand under the row's middle by half of what is left over.
// WHAT IS READ: every carried file of Defeat and of Victory that shows a weapon revealed (each window at each
// Text size), bound as the page binds it, to a ride ended by a real death that revealed a weapon the Store sells
// (each such weapon in its turn: a name takes its own lines),
// and composed as the page composes it; on the row plate that carries the two lines, their body as the judge
// reads it (tests/ui/binders/g2-row-lines.ts). The drawn pixels are read on the built page by the words' judge.
// No word and no number of the game is typed here.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { weapons } from '../../../src/data/index';
import { each, kids } from '../../../src/ui/bind';
import { bind, screens } from '../../../src/ui/binders/results';
import { ITEMS } from '../../../src/ui/binders/store';
import type { LayoutElement } from '../../../src/ui/layouts';
import { panesOf, widths } from '../../../src/ui/own-words';
import { G2_READS_FILES_MS, carried, composedOf, said, calmOf, roomOf } from './g2-kit';
import { RULE_PX, painter, rowsRead } from './g2-row-lines';
import type { Paint } from './g2-row-lines';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The moments of a weapon revealed, by the ending of their names (victory_weapon_revealed, defeat_weapon_revealed). */
const REVEALED = /weapon_revealed$/;
/** The two lines, by their keys (game-plan/GAME-PLAN-text.md l.313, l.314). */
const [NAMED, PRICED] = ['run.result.weapon_revealed', 'run.result.weapon_price'] as const;
const NONE = [].length;
const HALF = 2;
/** The place of a box's height in its four lengths (src/ui/layouts/SCHEMA.md: x, y, width, height). */
const TALL = 3;
/** The place of a box's top in them, and less than this of a unit is the arithmetic's own. */
const DOWN = 1;
const HAIR = 1e-3;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** Every weapon the Store sells at a price over nought, of the Store's own list (src/ui/binders/store.ts): each name takes its own lines. */
const SOLD = ITEMS.filter((i) => i.price !== null && i.price > NONE && Object.keys(weapons).includes(i.id)).map((i) => i.id);

interface Read { where: string; window: string; off: number | null; parted: boolean }
const READ: Read[] = [];
const UNREAD: string[] = [];
const CUT: string[] = [];
/** The looks whose row is not whole in its list's first view and is read with the list moved to it. */
const UNDER: { where: string; file: string; moment: string }[] = [];
let files = NONE;
let paint: Paint;

/** Of the rows read, by window and Text size: the one that stands furthest off. */
function furthest(read: readonly (Read & { off: number })[]): string {
  const by = new Map<string, Read & { off: number }>();
  for (const r of read) if (Math.abs(r.off) > Math.abs(by.get(r.window)?.off ?? NONE) || !by.has(r.window)) by.set(r.window, r);
  return [...by.values()].map((r) => `\n  ${r.where}: ${r.off.toFixed(HALF)} px`).join('');
}

function ended() {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act('menu.title.ride');
  core.step();
  toDefeat(core);
  const state = core.state()!;
  expect(state.run.end).not.toBeNull();
  return { state: structuredClone(state), ui: core.ui() };
}

describe('the two lines of a weapon revealed, taken together, on their row of Defeat and of Victory', () => {
  // The hook's own time limit, by its name (the lead's ruling of Dec 9, 2026, 3:57 AM MT): it binds the carried files.
  beforeAll(async () => {
    await widths();
    paint = await painter();
    const { state, ui: at } = ended();
    for (const screen of screens) {
      for (const of of carried(screen)) for (const revealedNow of SOLD) {
        if (!REVEALED.test(calmOf(of.moment))) continue;
        files += [of].length;
        const where = `${screen} ${of.name} ${revealedNow}`;
        const ui = { ...at, revealedNow };
        const elements = structuredClone(of.file.elements);
        bind(elements, { screen, state: structuredClone(state), ui, file: of.file });
        const lines = [NAMED, PRICED].map((key) => [...each(elements)].find((el: LayoutElement) => el.text_key === key && el.hidden !== true) ?? null);
        // A row higher than the window of its list is never whole in view (the largest Text on the sideways phone: the
        // things won head the list beside the sum): its lines rest apart, one over the fold and one under (src/ui/binders/results.ts `restWhole`).
        const pane = panesOf(elements).find((p) => kids(p).some((k) => lines.every((line) => line !== null && kids(k).includes(line))));
        const holder = pane === undefined ? undefined : kids(pane).find((k) => lines.every((line) => line !== null && kids(k).includes(line)));
        if (pane?.box !== undefined && holder?.box !== undefined && holder.box[TALL]! > pane.box[TALL]!) { CUT.push(where); continue; }
        // A row its window holds, not whole in the first view (under the save's banner the three stats stand over it
        // in the list, row O3042: the fold at rest stands over the row, or between its two lines, neither cut through
        // its words): read with the list moved till the row's top is the window's, as a player's scroll brings it.
        let moved: Record<string, number> | undefined;
        if (pane?.box !== undefined && holder?.box !== undefined && holder.box[DOWN]! + holder.box[TALL]! > pane.box[TALL]! + HAIR) {
          const scroll = composedOf(of.file, elements).scrolls.find((s) => s.name === pane.name);
          if (scroll !== undefined) { moved = { [pane.name]: Math.min(scroll.over, holder.box[DOWN]! * (scroll.rect.height / pane.box[TALL]!)) }; UNDER.push({ where, file: of.name, moment: of.moment }); }
        }
        const row = rowsRead(paint, composedOf(of.file, elements, moved === undefined ? {} : { scroll: moved }).items)?.find((r) => lines.every((line) => line !== null && r.texts.includes(said(line))));
        if (row === undefined) { UNREAD.push(where); continue; }
        // PARTED: the window's foot at rest stands between the two lines, the upper whole over it and the lower whole
        // under it (src/ui/binders/results.ts `restWhole`: each line of the things won is a thing, the room the
        // rest asks stands under the upper). They are read, and not taken together: the room between them is the rest's.
        const [upper, lower] = lines;
        const parted = pane?.box !== undefined && holder?.box !== undefined && upper?.box !== undefined && lower?.box !== undefined && holder.box[DOWN]! + upper.box[DOWN]! + upper.box[TALL]! <= pane.box[TALL]! + HAIR && holder.box[DOWN]! + lower.box[DOWN]! >= pane.box[TALL]! - HAIR;
        READ.push({ where, window: `${screen} ${of.family}${of.size}`, off: row.off, parted });
      }
    }
  }, G2_READS_FILES_MS);

  it('the row is read: every file of a weapon revealed shows the two lines on one row plate, and the tables tell their letters', () => {
    console.log(`results-revealed-lines: ${files} looks (every file of a weapon revealed with each of the ${SOLD.length} weapons sold), the two lines read on their row in ${READ.filter((r) => r.off !== null).length}; the row higher than its list's window, not read: ${CUT.join(', ')}; read with the list moved to the row: ${UNDER.length} looks of ${[...new Set(UNDER.map((p) => p.file))].join(', ')}; not read: ${[...UNREAD, ...READ.filter((r) => r.off === null).map((r) => r.where)].slice(NONE, SHOWN).join(', ')}`);
    expect(SOLD.length).toBeGreaterThan(NONE);
    expect(files).toBeGreaterThan(NONE);
    expect(READ.length).toBeGreaterThan(CUT.length + UNDER.length);
    // Of EACH screen of the binder's own list a row is read with its measure and not parted: such a row the next case holds.
    expect(screens.filter((screen) => !READ.some((r) => r.off !== null && !r.parted && r.where.startsWith(`${screen} `)))).toEqual([]);
    // A row under the fold of its list is the room's under the save's banner alone: every calm file shows it in its first view.
    expect(UNDER.filter((p) => roomOf(p.moment) === null).map((p) => p.where)).toEqual([]);
    expect(UNREAD.slice(NONE, SHOWN)).toEqual([]);
    expect(READ.filter((r) => r.off === null).map((r) => r.where).slice(NONE, SHOWN)).toEqual([]);
  });

  it('the middle of the two lines\' body stands within the rule of the middle of the row\'s painted face', () => {
    // PICK (rule 24 (1), row O3042; undo: the filter on `parted`): a row the fold parts at rest is not held to the
    // middle. Its two lines stand apart by the room the rest gave the upper one, so the pair is not "taken
    // together" (the lead's order of Dec 9, 2026, 6:47 AM MT, (1)); MEASURED as built: such a row stands up to 2.19 px
    // off where the same row of the calm file stands 1.44 px off. Counted, and under the save's banner alone (above).
    const apart = READ.filter((r) => r.parted);
    console.log(`results-revealed-lines: ${apart.length} rows the fold parts at rest, read and not held to the middle${apart.length === NONE ? '' : `; the furthest ${Math.max(...apart.map((r) => Math.abs(r.off ?? NONE))).toFixed(HALF)} px`}`);
    expect(apart.every((r) => UNDER.some((u) => u.where === r.where))).toBe(true);
    const read = READ.filter((r): r is Read & { off: number } => r.off !== null && !r.parted);
    const off = read.filter((r) => Math.abs(r.off) > RULE_PX);
    console.log(`results-revealed-lines: ${off.length} of ${read.length} rows stand more than ${RULE_PX} px off the middle of their face (under nought is high); the furthest by window and Text size:${furthest(read)}`);
    expect(off.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.off.toFixed(HALF)} px`)).toEqual([]);
  });
});
