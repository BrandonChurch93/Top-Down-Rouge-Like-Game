// THE ROW OF A FINAL FORM ON THE PAUSE'S BUILD CARRIES THE FINAL FORM'S NAME ON ITS OWN PLATE, IN EVERY CARRIED
// FILE OF THE BUILD (row O3236 of the keeper's list: "on the Pause the Build row of an EVOLVED weapon names it
// by its base").
//
// THE PLAN: game-plan/LEAD-RULINGS.md LR498 (2): "A final form's row reads its name, then `Evolved`
// (`run.pause.item_evolved`) or `Fused` (`run.pause.item_fused`) for `Rank N`, no marks, no third line".
//
// WHY THIS FILE BESIDE tests/app/pause-final-form-name.test.ts (floor reader 3's, the row's red: the starter's
// final form in the four windows at the first Text size): the names of the final forms are longer than the
// names of the weapons they come from (READ in src/data/catalogue.json, Dec 11, 2026), and a row is as high as
// its own words (tests/ui/binders/pause-row-lines.test.ts, whose builds hold no final form). So the cure of
// the name is held here with EVERY final form of the data, evolved and fused, in every carried file of the
// build (each window at each Text size), by the judge of that test (tests/ui/binders/g2-row-lines.ts):
//  1. the row, bound, says the final form's name, then its word (`Evolved`, `Fused`), and no rank;
//  2. no word of it passes the painted face of its row;
//  3. the middle of the body of its words stands within the rule of the middle of the row's painted face.
// WHAT 2 AND 3 DO NOT JUDGE, and say so in their own line of the run: a row whose name the rows' grower lays for
// more lines than the composer tells it in (src/ui/own-words.ts `needOf`, the breaker alone, against
// src/ui/line-break.ts `linesTold`, the record's rules). The judge reads a row's words by their boxes on its
// plate, and the box of such a name, moved with the row's lines, does not stand whole on the plate. Such rows are
// counted and named by the run, and none other may go unjudged; whether those two measures should differ is
// their owners' to say, not this file's.
// THE BED, as that test lays its own: a ride just begun, its build given by hand: one weapon, told evolved in
// the word the rules write (`form`; the slot keeps the base weapon's id, src/sim/weapons/recipes.ts
// `makeRecipe`), or a fusion by its own id. No word and no number of the game is typed here.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { weapons } from '../../../src/data/index';
import { fusions } from '../../../src/data/weapons';
import { kids, named } from '../../../src/ui/bind';
import { bind } from '../../../src/ui/binders/pause';
import { shownItem } from '../../../src/ui/item-art';
import type { LayoutElement } from '../../../src/ui/layouts';
import { linesTold } from '../../../src/ui/line-break';
import { needOf, saidBy, widths } from '../../../src/ui/own-words';
import { referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { G2_READS_FILES_MS, carried, composedOf } from './g2-kit';
import { RULE_PX, painter, rowsRead } from './g2-row-lines';
import type { Paint } from './g2-row-lines';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts): it reads the carried files.
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const [SCREEN, BUILD, LIST] = ['pause', 'pause_build', 'build list'] as const;
const ROW = /^row /;
const NONE = [].length;
const HALF = 2;
/** The places of a box's top and height in its four lengths (src/ui/layouts/SCHEMA.md: x, y, width, height). */
const [TOP, TALL] = [1, 3] as const;
/** Less than this is the arithmetic's own. */
const HAIR = 1e-6;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
const [EVOLVED, FUSED] = [words('run.pause.item_evolved'), words('run.pause.item_fused')];
const RANK = 'run.pause.item_rank';

/** A final form of the data: the slot that holds it, as the rules write one, the name its row owes and the word after it. */
interface Final { item: string; form: 'evolved' | 'fusion'; name: string; word: string }
const FINALS: Final[] = [
  ...Object.keys(weapons).filter((id) => shownItem({ item: id, form: 'evolved' }) !== id).map((id): Final => ({ item: id, form: 'evolved', name: nameOf(shownItem({ item: id, form: 'evolved' })), word: EVOLVED })),
  ...Object.keys(fusions).map((id): Final => ({ item: id, form: 'fusion', name: nameOf(id), word: FUSED })),
];

/** A row as bound (`said`: what its shown children say, in the file's order; `ranked`: one of them is a rank's line) and as the judge reads it on its plate (`off`, `out`: null where the judge does not read the name on the plate). */
interface Read { where: string; final: Final; said: string[]; ranked: boolean; lines: [need: number | null, told: number | null]; whole: boolean; off: number | null; out: number | null }
const READ: Read[] = [];
const UNREAD: string[] = [];
let files = NONE;
let taller = NONE;
let paint: Paint;

describe('the row of a final form on the Pause\'s build, in every carried file of the build (LR498 (2); O3236)', () => {
  // The hook's own time limit, by its name: it binds the carried files.
  beforeAll(async () => {
    await widths();
    paint = await painter();
    const core = makeCore(WINDOW_NAMES[0]!);
    core.act('menu.title.ride');
    core.step();
    const [state, ui] = [structuredClone(core.state()!), { ...core.ui(), pauseTab: 'build' as const }];
    const first = state.build.weapons[NONE]!;
    for (const of of carried(SCREEN)) {
      if (of.moment !== BUILD) continue;
      files += [of].length;
      for (const final of FINALS) {
        const where = `${of.name} ${final.item} ${final.form}`;
        const held = structuredClone(state);
        held.build.weapons = [{ ...structuredClone(first), item: final.item, form: final.form }];
        held.build.relics = [];
        const elements = structuredClone(of.file.elements);
        bind(elements, { screen: SCREEN, state: held, ui, file: of.file });
        const list: LayoutElement = named(elements, LIST)!;
        const row = kids(list).find((r) => ROW.test(r.name));
        if (row === undefined) { UNREAD.push(`${where}: no row`); continue; }
        // A row higher than the list's window is cut by it wherever the list stands: its words are not all read.
        if (row.box![TALL]! > list.box![TALL]! + HAIR) { taller += [row].length; continue; }
        // The list moved to the row by whole units, no further than its foot needs (tests/ui/binders/pause-row-lines.test.ts).
        const moved = Math.max(NONE, Math.floor(row.box![TOP]! + row.box![TALL]! - list.box![TALL]!));
        const px = referenceSize(of.file.shape as Family).pxPerPt;
        const read = rowsRead(paint, composedOf(of.file, elements, { scroll: { [LIST]: moved * px } }).items)?.find((r) => r.texts.includes(final.word));
        if (read === undefined) { UNREAD.push(`${where}: no row plate carries \`${final.word}\``); continue; }
        const shown = kids(row).filter((k) => k.hidden !== true);
        const name = shown.find((k) => saidBy(k) === final.name);
        const lines: [number | null, number | null] = name === undefined ? [null, null] : [needOf(name, of.file)?.lines ?? null, linesTold(name, of.file, final.name)?.length ?? null];
        const whole = read.texts.includes(final.name);
        READ.push({ where, final, said: shown.map(saidBy).filter((t) => t !== ''), ranked: shown.some((k) => k.text_key === RANK), lines, whole, off: whole ? read.off : null, out: whole ? read.out : null });
      }
    }
  }, G2_READS_FILES_MS);

  it('the bed: the data holds final forms of both kinds, each of a name of its own, and every file of the build is read', () => {
    expect(FINALS.filter((f) => f.form === 'evolved').length).toBeGreaterThan(NONE);
    expect(FINALS.filter((f) => f.form === 'fusion').length).toBeGreaterThan(NONE);
    for (const final of FINALS) expect(final.name, `the name of the final form of ${final.item}`).not.toBe(nameOf(final.form === 'evolved' ? final.item : ''));
    console.log(`pause-final-form-rows: ${files} files of the build, ${FINALS.length} final forms, ${READ.length} rows read; higher than the list's window and not read: ${taller}; not read: ${UNREAD.length} ${UNREAD.slice(NONE, SHOWN).join(', ')}`);
    expect(files).toBeGreaterThan(NONE);
    expect(taller).toBe(NONE);
    expect(UNREAD.slice(NONE, SHOWN)).toEqual([]);
    expect(READ.length).toBe(files * FINALS.length);
  });

  it('1. the row, bound, says the final form\'s name, then its word, and no rank', () => {
    const wrong = READ.filter((r) => {
      const at = r.said.indexOf(r.final.name);
      return at < NONE || r.said.indexOf(r.final.word) <= at || r.ranked;
    });
    expect(wrong.slice(NONE, SHOWN).map((r) => `${r.where}: ${JSON.stringify(r.said)}`)).toEqual([]);
  });

  it('the judge reads the name on its row\'s plate in every row but one whose name the grower lays for more lines than the composer tells', () => {
    const unjudged = READ.filter((r) => !r.whole);
    console.log(`pause-final-form-rows: ${unjudged.length} of ${READ.length} rows are NOT JUDGED by 2 and 3 (the name's box does not stand whole on the row's plate)${unjudged.slice(NONE, SHOWN).map((r) => `\n  ${r.where}: \`${r.final.name}\`, the grower's lines ${String(r.lines[NONE])}, the composer's ${String(r.lines[[r].length])}`).join('')}`);
    expect(unjudged.length).toBeLessThan(READ.length);
    expect(unjudged.filter((r) => r.lines[NONE] === null || r.lines[[r].length] === null || r.lines[NONE] <= r.lines[[r].length]!).slice(NONE, SHOWN).map((r) => r.where)).toEqual([]);
  });

  it('2. no word of a row passes the painted face of its row', () => {
    const judged = READ.filter((r) => r.whole);
    const untold = judged.filter((r) => r.out === null);
    const out = judged.filter((r): r is Read & { out: number } => r.out !== null && r.out > HAIR);
    console.log(`pause-final-form-rows: ${out.length} of ${judged.length} rows carry words that pass the painted face of the row${out.slice(NONE, SHOWN).map((r) => `\n  ${r.where}: ${r.out.toFixed(HALF)} px`).join('')}`);
    expect(untold.slice(NONE, SHOWN).map((r) => r.where)).toEqual([]);
    expect(out.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.out.toFixed(HALF)} px`)).toEqual([]);
  });

  it('3. the middle of the body of a row\'s words stands within the rule of the middle of the row\'s painted face', () => {
    const judged = READ.filter((r) => r.whole);
    const untold = judged.filter((r) => r.off === null);
    const off = judged.filter((r): r is Read & { off: number } => r.off !== null && Math.abs(r.off) > RULE_PX);
    console.log(`pause-final-form-rows: ${off.length} of ${judged.length} rows stand more than ${RULE_PX} px off the middle of their face (under nought is high)${off.slice(NONE, SHOWN).map((r) => `\n  ${r.where}: ${r.off.toFixed(HALF)} px`).join('')}`);
    expect(untold.slice(NONE, SHOWN).map((r) => r.where)).toEqual([]);
    expect(off.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.off.toFixed(HALF)} px`)).toEqual([]);
  });
});
