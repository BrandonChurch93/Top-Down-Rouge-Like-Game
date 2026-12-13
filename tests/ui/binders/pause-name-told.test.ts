// THE OWN WORDS OF A ROW OF THE PAUSE'S BUILD: EACH BOX HOLDS THE LINES THE PAGE DRAWS, NO LINE MORE (row O3253).
// THE FAULT (the first ten minutes: a new save's Level 1 can evolve, game-plan/GAME-PLAN-systems.md l.287, so a
// weapon at its rank cap and its final form stand on the Pause's build early): the binder lays the box of a row's
// name and of its partner's line by src/ui/own-words.ts `needOf`, which counts the lines a browser makes of the
// words; the page draws the lines src/ui/line-break.ts `linesTold` tells (the record's rules on top of the
// breaker). Where the two count apart the row is laid for a line the page never draws: a row a line too high,
// its words not where the row's room is. Found by the cards' builder on the evolved censer's name in the
// computer's file at the first Text size (work/reports/land-8.md, O3253).
// WHAT NO TEST OF tests/ui ASKED (floor reader 4's sheet of Dec 12, 11:06 PM MT, STATED): the builds of
// tests/ui/binders/pause-row-lines.test.ts are the file's own and the first weapon with each relic; no weapon at
// its rank cap, no final form and no weapon's name but the file's own is judged there.
// WHAT IS READ: every carried file of the Pause's build (each window at each Text size), bound as the page binds
// it to a ride just begun whose build is given by hand, one weapon a look: (a) each weapon of the data in its
// base form at the rank cap with the relic that evolves it held beside it (ready to evolve); (b) each weapon
// evolved, its relic beside it; (c) each fusion. Of every row, every shown line of its own words (its name, its
// partner's line).
// WHAT IS ASKED:
//  1. the box of the line is as high as the lines the page draws of it: the lines `linesTold` tells (where it
//     tells none of these words, the lines the browser makes, `needOf`), each the size times the line height, up
//     to the next half unit as the carried boxes stand;
//  2. no line the page draws is wider than its box as the breaker measured it (src/ui/own-words.ts `over`, the
//     breaker's own word for it). THE BREAKER'S MEASURE OF THE LAST LINE: it pairs the last two words of the
//     words with a no-break space before it breaks them (src/ui/line-break.ts `glue`) and hands the page the
//     line with a plain space again (`plain`); in the faces' table a line with the no-break space is the
//     narrower (MEASURED by this file's probe of Dec 13, 2026, 1:04 AM MT: `Thurible of Judgement` 450.67 with
//     the plain space, 447.34 paired, in a box 448 wide: THE CAUSE OF THE ROW, the browser's count takes the
//     plain measure and makes two lines, the breaker the paired one and tells one). So the last line is asked
//     by the lesser of its two measures, every other line by its plain one. A line whose PLAIN measure passes
//     its box is drawn smaller by the painter until it holds (src/ui/paint.ts l.2989, `fit`): those are counted
//     and said in the bed's line, not judged here; whether the page should draw the pair as the breaker measured
//     it is the breaker's owner's and the painter's owner's, and is named to both.
// No word and no number of the game is typed here.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { fusions, weapons } from '../../../src/data/index';
import { num } from '../../../src/sim/weapons/frame';
import { kids, named } from '../../../src/ui/bind';
import { bind } from '../../../src/ui/binders/pause';
import { partnerItems } from '../../../src/ui/card-lines';
import { shownItem } from '../../../src/ui/item-art';
import type { LayoutElement } from '../../../src/ui/layouts';
import { linesTold } from '../../../src/ui/line-break';
import { LINE_HEIGHT, NBSP, needOf, over, saidBy, widths, wordWidth } from '../../../src/ui/own-words';
import { sizeAt } from '../../../src/ui/text-size';
import { G2_READS_FILES_MS, carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The screen, its moment of the build, and the list of the rows, as the files name them. */
const [SCREEN, BUILD, LIST] = ['pause', 'pause_build', 'build list'] as const;
/** A row of the list and a line of its own words, by their names in the files. */
const [ROW, OWN_WORDS] = [/^row /, / (name|partner)$/] as const;
const NONE = [].length;
const HALF = 2;
/** The places of a box's width and height in its four lengths (src/ui/layouts/SCHEMA.md: x, y, width, height). */
const [WIDE, TALL] = [2, 3] as const;
/** Less than this is the arithmetic's own. */
const HAIR = 1e-6;
/** The space between two words, as the words are said. */
const SPACE = ' ';
/** How many faults a red test shows of all it found. */
const SHOWN = 12;

/** A look: the one weapon's slot as the rules write it, and the relic held beside it. */
interface Look { name: string; item: string; form: 'base' | 'evolved' | 'fusion'; rank: number; relics: string[] }
/** A line of a row's own words as bound: the lines the browser makes of it, the lines the page draws, its box. */
interface Line { where: string; said: string; need: number; told: string[] | null; tall: number; owed: number; past: number; plainPast: number }
const READ: Line[] = [];
let files = NONE;
let looks = NONE;
let rows = NONE;

describe('the own words of a row of the Pause\'s build: each box holds the lines the page draws (O3253)', () => {
  // The hook's own time limit, by its name (the lead's ruling of Dec 9, 2026, 3:57 AM MT): it binds the carried files.
  beforeAll(async () => {
    await widths();
    const core = makeCore(WINDOW_NAMES[NONE]!);
    core.act('menu.title.ride');
    core.step();
    const [state, ui] = [structuredClone(core.state()!), { ...core.ui(), pauseTab: 'build' as const }];
    const first = state.build.weapons[NONE]!;
    const cap = num('rank_cap');
    const ids = Object.keys(weapons);
    const LOOKS: Look[] = [
      ...ids.map((item): Look => ({ name: `${item} ready`, item, form: 'base', rank: cap, relics: partnerItems('weapon', item) })),
      ...ids.filter((item) => shownItem({ item, form: 'evolved' }) !== item).map((item): Look => ({ name: `${item} evolved`, item, form: 'evolved', rank: cap, relics: partnerItems('weapon', item) })),
      ...Object.keys(fusions).map((item): Look => ({ name: `${item} fused`, item, form: 'fusion', rank: cap, relics: [] })),
    ];
    for (const of of carried(SCREEN)) {
      if (of.moment !== BUILD) continue;
      files += [of].length;
      for (const look of LOOKS) {
        looks += [look].length;
        const held = structuredClone(state);
        held.build.weapons = [{ ...structuredClone(first), item: look.item, form: look.form, rank: look.rank }];
        held.build.relics = look.relics.map((item) => ({ ...structuredClone(first), item }));
        const elements = structuredClone(of.file.elements);
        bind(elements, { screen: SCREEN, state: held, ui, file: of.file });
        for (const row of kids(named(elements, LIST)!).filter((r) => ROW.test(r.name))) {
          rows += [row].length;
          for (const line of kids(row).filter((k: LayoutElement) => OWN_WORDS.test(k.name) && k.hidden !== true && k.box !== undefined)) {
            const said = saidBy(line);
            const need = needOf(line, of.file);
            if (need === null) continue;
            const told = linesTold(line, of.file, said);
            const drawn = told?.length ?? need.lines;
            const owed = Math.ceil(drawn * sizeAt(line, of.file) * (line.line_height ?? LINE_HEIGHT) * HALF - HAIR) / HALF;
            const wide = (one: string): number => wordWidth(line, of.file, one) ?? NONE;
            /** A line with its last space the no-break one: as the breaker measured the last line of the words. */
            const paired = (one: string): string => (one.includes(SPACE) ? one.slice(NONE, one.lastIndexOf(SPACE)) + NBSP + one.slice(one.lastIndexOf(SPACE) + SPACE.length) : one);
            const plainWidest = Math.max(...(told ?? []).map(wide), NONE);
            const widest = Math.max(...(told ?? []).map((one, at, all) => (at + [one].length === all.length ? Math.min(wide(one), wide(paired(one))) : wide(one))), NONE);
            READ.push({ where: `${of.name}, ${look.name}, ${line.name}`, said, need: need.lines, told, tall: line.box![TALL]!, owed, past: over(widest, line.box![WIDE]!) ? widest - line.box![WIDE]! : NONE, plainPast: over(plainWidest, line.box![WIDE]!) ? plainWidest - line.box![WIDE]! : NONE });
          }
        }
      }
    }
  }, G2_READS_FILES_MS);

  it('the bed: every file of the build is read, with a weapon ready to evolve, an evolved one and a fusion, and the page is told the lines of some of them', () => {
    const apart = READ.filter((r) => r.told !== null && r.told.length !== r.need);
    console.log(`pause-name-told: ${files} files of the build, ${looks} looks, ${rows} rows, ${READ.length} lines of own words read; told by the page's breaker: ${READ.filter((r) => r.told !== null).length}; the browser's count and the page's apart: ${apart.length}${apart.slice(NONE, SHOWN).map((r) => `\n  ${r.where}: \`${r.said}\` the browser ${r.need}, the page ${r.told!.length} (${r.told!.map((l) => `\`${l}\``).join(' / ')}), box ${r.tall} high`).join('')}`);
    const fitted = READ.filter((r) => r.plainPast > NONE);
    console.log(`pause-name-told: lines whose plain measure passes their box (the painter draws them smaller until they hold): ${fitted.length}${fitted.slice(NONE, SHOWN).map((r) => `\n  ${r.where}: \`${r.said}\` by ${r.plainPast.toFixed(HALF)}`).join('')}`);
    expect(files).toBeGreaterThan(NONE);
    for (const kind of [' ready, ', ' evolved, ', ' fused, ']) expect(READ.filter((r) => r.where.includes(kind)).length, `lines read of a look${kind}`).toBeGreaterThan(NONE);
    expect(READ.filter((r) => r.told !== null).length).toBeGreaterThan(NONE);
  });

  it('1. the box of every line of a row\'s own words is as high as the lines the page draws of it', () => {
    const faults = READ.filter((r) => Math.abs(r.tall - r.owed) > HAIR).map((r) => `${r.where}: \`${r.said}\` stands in a box ${r.tall} high; the page draws ${r.told?.length ?? r.need} line(s) of it, which need ${r.owed}`);
    expect(faults.slice(NONE, SHOWN), `${faults.length} of ${READ.length} lines`).toEqual([]);
  });

  it('2. no line the page draws of a row\'s own words is wider than its box as the breaker measured it', () => {
    const faults = READ.filter((r) => r.past > NONE).map((r) => `${r.where}: a line of \`${r.said}\` is ${r.past.toFixed(HALF)} wider than its box (${(r.told ?? []).map((l) => `\`${l}\``).join(' / ')})`);
    expect(faults.slice(NONE, SHOWN), `${faults.length} of ${READ.length} lines`).toEqual([]);
  });
});
