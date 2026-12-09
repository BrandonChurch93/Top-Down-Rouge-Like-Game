// THE ROWS OF THE PAUSE'S BUILD: EACH AS HIGH AS ITS OWN WORDS, ITS LINES TOGETHER IN ITS MIDDLE.
// (1) THE LINES TOGETHER (the lead's order of Dec 9, 2026, 6:47 AM MT, (2), on the measures of the words' judge,
// tests/ui/words-middle.mjs: on the upright phone at Text 100 the name of a relic, its partner's line and its
// rank, "taken together 3 px too HIGH"). THE RULE: the lead's of Dec 7, 2026, 1:00 PM MT, "every word judged on a
// container stands with the middle of its capitals body within 2 px of the middle of the painted face of its
// container, up and down"; "where a plate carries two lines, the lines taken together".
// (2) EACH ROW AS HIGH AS ITS OWN WORDS (a fault of the first ten minutes, named to the lead Dec 9, 2026, 7:35 AM
// MT, seen on the built page while measuring (1)): the binder gave every row the height of the file's first row.
// A relic whose partner's line takes two lines (the whetstone, on the upright phone at Text 100) had its second
// line on the foot rim of its row, cut by it; at Text 125 and 150 every relic stood in a row as high as a
// weapon's, its words 44 to 70 px high in it. THE MEASURE of what a row's words need is the composer's own: each
// carried file lays four rows, each as high as its own words; so the file's own build, bound, must stand as the
// file lays it. WHERE A FILE'S ROW HOLDS ROOM OVER ITS WORDS (the room of a line more than the words take, told
// by src/ui/own-words.ts `needOf` on the file's own words: said in the log by name), the bound row is as high as
// the words need: the file's height less that room, and the rows under it that much higher up; but no row is
// lower than its picture between the pads the line beside it keeps.
// WHAT IS READ: every carried file of the Pause's build (each window at each Text size), bound as the page binds
// it to a ride just begun whose build is given by hand: the file's own four things, and the first weapon with
// each relic of the data in its turn; composed as the page composes it, the list moved to each row in its turn
// (by whole units);
// on each row plate the body of the words it carries (tests/ui/binders/g2-row-lines.ts). The drawn pixels are
// read on the built page by the words' judge.
// No word and no number of the game is typed here.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { relics, weapons } from '../../../src/data/index';
import { kids, named } from '../../../src/ui/bind';
import { bind } from '../../../src/ui/binders/pause';
import type { LayoutElement } from '../../../src/ui/layouts';
import { needOf, widths } from '../../../src/ui/own-words';
import { referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';
import { nameOf } from '../../../src/ui/words';
import { G2_READS_FILES_MS, carried, composedOf } from './g2-kit';
import { RULE_PX, painter, rowsRead } from './g2-row-lines';
import type { Paint } from './g2-row-lines';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The screen, its moment of the build, and the list of the rows, as the files name them. */
const [SCREEN, BUILD, LIST] = ['pause', 'pause_build', 'build list'] as const;
/** A row of the list, a row's picture and the line beside it, by their names in the files. */
const [ROW, TILE, HAIRLINE, DEALT, OWN_WORDS] = [/^row /, /^tile /, / hairline$/, / damage dealt$/, / (name|partner)$/] as const;
const NONE = [].length;
const HALF = 2;
/** The places of a box's top and height in its four lengths (src/ui/layouts/SCHEMA.md: x, y, width, height). */
const [TOP, TALL] = [1, 3] as const;
/** The carried files are laid in halves of a unit. */
const GRAIN = [SCREEN].length / HALF;
/** Less than this is the arithmetic's own. */
const HAIR = 1e-6;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
const ALL = [...Object.keys(weapons), ...relics.order];

interface Laid { where: string; row: string; top: number; tall: number; tile: number | null; line: number | null; spare: number; least: number }
interface Read { where: string; window: string; row: string; off: number | null; out: number | null }
/** The file's own build: where the file lays each row, and where the binder left it. */
const OWN: { file: Laid; bound: Laid | null }[] = [];
const READ: Read[] = [];
const UNREAD: string[] = [];
let files = NONE;
let looks = NONE;
let taller = NONE;
let paint: Paint;

const rowsOf = (elements: LayoutElement[]): LayoutElement[] => kids(named(elements, LIST)!).filter((row) => ROW.test(row.name));
const laidOf = (where: string, row: LayoutElement): Laid => {
  const [tile, line] = [TILE, HAIRLINE].map((name) => kids(row).find((k) => name.test(k.name))?.box ?? null);
  // The least a row may be: its picture between the pads the line beside it keeps.
  return { where, row: row.name, top: row.box![TOP]!, tall: row.box![TALL]!, tile: tile?.[TOP] ?? null, line: line?.[TALL] ?? null, spare: NONE, least: (tile?.[TALL] ?? NONE) + (line?.[TOP] ?? NONE) * HALF };
};
/** The room a file's row holds over what its own words take: of its name and of its partner's line, each the height of its box less the height of the lines of its words (src/ui/own-words.ts `needOf`). */
const spareOf = (row: LayoutElement, file: Parameters<typeof needOf>[1]): number => kids(row).filter((k) => OWN_WORDS.test(k.name)).reduce((sum, k) => sum + Math.max(NONE, k.box![TALL]! - (needOf(k, file)?.height ?? k.box![TALL]!)), NONE);

describe('the rows of the Pause\'s build: each as high as its own words, its lines together in its middle', () => {
  // The hook's own time limit, by its name (the lead's ruling of Dec 9, 2026, 3:57 AM MT): it binds the carried files.
  beforeAll(async () => {
    await widths();
    paint = await painter();
    const core = makeCore(WINDOW_NAMES[0]!);
    core.act('menu.title.ride');
    core.step();
    const [state, ui] = [structuredClone(core.state()!), { ...core.ui(), pauseTab: 'build' as const }];
    const first = state.build.weapons[NONE]!;
    const slot = (item: string) => ({ ...structuredClone(first), item });
    for (const of of carried(SCREEN)) {
      if (of.moment !== BUILD) continue;
      files += [of].length;
      // The file's own things, by the names its rows show: a weapon's row tells its damage, a relic's none.
      const own = rowsOf(of.file.elements).map((row) => ({ id: ALL.find((id) => `row ${nameOf(id)}` === row.name), weapon: kids(row).some((k) => DEALT.test(k.name)) }));
      expect(own.map((o) => o.id)).not.toContain(undefined);
      const builds = [
        { name: 'own', weapons: own.filter((o) => o.weapon).map((o) => o.id!), relics: own.filter((o) => !o.weapon).map((o) => o.id!) },
        ...relics.order.map((relic) => ({ name: relic as string, weapons: [first.item], relics: [relic as string] })),
      ];
      for (const build of builds) {
        looks += [build].length;
        const where = `${of.name} ${build.name}`;
        const held = structuredClone(state);
        held.build.weapons = build.weapons.map(slot);
        held.build.relics = build.relics.map(slot);
        const elements = structuredClone(of.file.elements);
        bind(elements, { screen: SCREEN, state: held, ui, file: of.file });
        const rows = rowsOf(elements);
        // The file's own rows as its words need them: a row that holds room over its words (SPARE) closes by it, and the rows under it come up.
        if (build.name === 'own') {
          let up = NONE;
          for (const [i, row] of rowsOf(of.file.elements).entries()) {
            const laid = laidOf(where, row);
            const spare = Math.min(spareOf(row, of.file), laid.tall - laid.least);
            OWN.push({ file: { ...laid, top: laid.top - up, tall: laid.tall - spare, tile: laid.tile === null ? null : laid.tile - spare / HALF, line: laid.line === null ? null : laid.line - spare, spare }, bound: rows[i] === undefined ? null : laidOf(where, rows[i]) });
            up += spare;
          }
        }
        // The list moved to each row in its turn (px of the file's own window), by whole units and no further than
        // the row's foot needs: the row's words are composed in view. BY WHOLE UNITS: the painter stands a line of
        // words on a whole unit of the window (src/ui/paint.ts `wordPlace`), so in a list moved by a part of a unit
        // the lines stand up to half a unit off where they stand at rest; that is the painter's, on every list, and
        // not what this test reads.
        const px = referenceSize(of.file.shape as Family).pxPerPt;
        const room = named(elements, LIST)!.box![TALL]!;
        for (const [i, row] of rows.entries()) {
          const item = [...build.weapons, ...build.relics][i]!;
          // A row higher than the list's window is cut by it wherever the list stands: its words are not all read.
          if (row.box![TALL]! > room + HAIR) { taller += [row].length; continue; }
          const moved = Math.max(NONE, Math.floor(row.box![TOP]! + row.box![TALL]! - room));
          const read = rowsRead(paint, composedOf(of.file, elements, { scroll: { [LIST]: moved * px } }).items)?.find((r) => r.texts.includes(nameOf(item)));
          if (read === undefined) { UNREAD.push(`${where} ${row.name}`); continue; }
          READ.push({ where, window: `${of.family}${of.size}`, row: row.name, off: read.off, out: read.out });
        }
      }
    }
  }, G2_READS_FILES_MS);

  it('the rows are read: every row of every look is composed on its row plate, and the tables tell its letters', () => {
    const untold = READ.filter((r) => r.off === null).map((r) => `${r.where} ${r.row}`);
    console.log(`pause-row-lines: ${files} files of the build, ${looks} looks, ${READ.length} rows read; higher than the list's window and not read: ${taller}; not composed on a row plate: ${UNREAD.length} ${UNREAD.slice(NONE, SHOWN).join(', ')}; a word not told: ${untold.length} ${untold.slice(NONE, SHOWN).join(', ')}`);
    expect(files).toBeGreaterThan(NONE);
    expect(READ.length).toBeGreaterThan(NONE);
    expect(UNREAD.slice(NONE, SHOWN)).toEqual([]);
    expect(untold.slice(NONE, SHOWN)).toEqual([]);
  });

  it('EACH ROW AS HIGH AS ITS OWN WORDS: the file\'s own build, bound, stands as the file lays it: each row\'s top and height, its picture in its middle, its line as long', () => {
    const off = OWN.filter(({ file, bound }) => bound === null || Math.abs(bound.top - file.top) > HAIR || Math.abs(bound.tall - file.tall) > HAIR
      || (file.tile !== null && (bound.tile === null || Math.abs(bound.tile - file.tile) > GRAIN + HAIR)) || (file.line !== null && (bound.line === null || Math.abs(bound.line - file.line) > HAIR)));
    const spare = OWN.filter(({ file }) => file.spare > HAIR);
    console.log(`pause-row-lines: ${spare.length} of ${OWN.length} rows of the files hold room over what their own words take (the file's row is that much higher than its words need):${spare.map(({ file }) => ` ${file.where} ${file.row} ${file.spare}`).join(',')}`);
    console.log(`pause-row-lines: ${off.length} of ${OWN.length} rows of the files' own builds do not stand as their file lays them${off.slice(NONE, SHOWN).map(({ file, bound }) => `\n  ${file.where} ${file.row}: the file ${JSON.stringify([file.top, file.tall, file.tile, file.line])}, bound ${bound === null ? 'none' : JSON.stringify([bound.top, bound.tall, bound.tile, bound.line])}`).join('')}`);
    expect(OWN.length).toBeGreaterThan(NONE);
    expect(off.slice(NONE, SHOWN).map(({ file }) => `${file.where} ${file.row}`)).toEqual([]);
  });

  it('NO WORD PASSES ITS ROW: the body of the words of every row stands on the painted face of its row, with every relic of the data', () => {
    const read = READ.filter((r): r is Read & { out: number } => r.out !== null);
    const out = read.filter((r) => r.out > HAIR);
    console.log(`pause-row-lines: ${out.length} of ${read.length} rows carry words that pass the painted face of the row${out.slice(NONE, SHOWN).map((r) => `\n  ${r.where} ${r.row}: ${r.out.toFixed(HALF)} px`).join('')}`);
    expect(out.slice(NONE, SHOWN).map((r) => `${r.where} ${r.row}: ${r.out.toFixed(HALF)} px`)).toEqual([]);
  });

  it('THE LINES TOGETHER: the middle of the body of the words of every row stands within the rule of the middle of the row\'s painted face', () => {
    const read = READ.filter((r): r is Read & { off: number } => r.off !== null);
    const off = read.filter((r) => Math.abs(r.off) > RULE_PX);
    const by = new Map<string, Read & { off: number }>();
    for (const r of read) if (!by.has(r.window) || Math.abs(r.off) > Math.abs(by.get(r.window)!.off)) by.set(r.window, r);
    console.log(`pause-row-lines: ${off.length} of ${read.length} rows stand more than ${RULE_PX} px off the middle of their face (under nought is high); the furthest by window and Text size:${[...by.values()].map((r) => `\n  ${r.where} ${r.row}: ${r.off.toFixed(HALF)} px`).join('')}`);
    expect(off.slice(NONE, SHOWN).map((r) => `${r.where} ${r.row}: ${r.off.toFixed(HALF)} px`)).toEqual([]);
  });
});
