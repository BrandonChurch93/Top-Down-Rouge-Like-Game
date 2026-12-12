// THE NAME OF A ROW OF THE PAUSE'S BUILD IS LAID BY THE ROWS' GROWER FOR THE LINES THE COMPOSER TELLS IT IN, IN
// EVERY CARRIED FILE OF THE BUILD (row O3253 of the keeper's list, found beside O3236).
//
// A RED OVER THE CURE OF O3236 (agent/cards-o3236), NOT OVER MAIN: on main the row of an evolved weapon names it
// by its base (O3236), so the longer names of the final forms are not on the screen there and this file is green
// for want of them. It is a fault the cure of O3236 uncovers, not one main draws today.
//
// WHAT IS HELD: a row is as high as its own words (tests/ui/binders/pause-row-lines.test.ts). The grower counts a
// name's lines by the breaker alone (src/ui/own-words.ts `needOf`); the composer draws the name in the lines the
// record's rules tell (src/ui/line-break.ts `linesTold`). Where the grower counts more lines than the composer
// draws, the row is higher than its words and the name's box does not stand whole on the row's plate (the judge
// of tests/ui/binders/pause-final-form-rows.test.ts then leaves that row unjudged and says so). One statement:
// for every weapon of the data and every final form, in every carried file of the build, the two counts are one.
//
// WHOSE THE CURE IS: not this file's and not src/ui/binders/pause.ts's: the two measures live in
// src/ui/own-words.ts and src/ui/line-break.ts, their owners' to say which is right (the second screens' helper's
// ruling of Dec 11, 2026: "the cure is not in pause.ts").
// THE BED, as tests/ui/binders/pause-final-form-rows.test.ts lays its own: a ride just begun, its build given by
// hand, one weapon a row. No word and no number of the game is typed here.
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
import { nameOf } from '../../../src/ui/words';
import { G2_READS_FILES_MS, carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts): it reads the carried files.
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const [SCREEN, BUILD, LIST] = ['pause', 'pause_build', 'build list'] as const;
const ROW = /^row /;
const NONE = [].length;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;

/** A slot as the rules write one, and the name its row owes. */
interface Held { item: string; form: 'base' | 'evolved' | 'fusion'; name: string }
const HELD: Held[] = [
  ...Object.keys(weapons).map((id): Held => ({ item: id, form: 'base', name: nameOf(id) })),
  ...Object.keys(weapons).filter((id) => shownItem({ item: id, form: 'evolved' }) !== id).map((id): Held => ({ item: id, form: 'evolved', name: nameOf(shownItem({ item: id, form: 'evolved' })) })),
  ...Object.keys(fusions).map((id): Held => ({ item: id, form: 'fusion', name: nameOf(id) })),
];

/** A row's name as the grower lays it (`need`) and as the composer tells it (`told`), in lines. */
interface Read { where: string; name: string; need: number; told: number }
const READ: Read[] = [];
const UNREAD: string[] = [];
let files = NONE;

describe('the name of a row of the Pause\'s build: the grower\'s lines are the composer\'s, in every carried file of the build (O3253)', () => {
  // The hook's own time limit, by its name: it binds the carried files.
  beforeAll(async () => {
    await widths();
    const core = makeCore(WINDOW_NAMES[0]!);
    core.act('menu.title.ride');
    core.step();
    const [state, ui] = [structuredClone(core.state()!), { ...core.ui(), pauseTab: 'build' as const }];
    const first = state.build.weapons[NONE]!;
    for (const of of carried(SCREEN)) {
      if (of.moment !== BUILD) continue;
      files += [of].length;
      for (const held of HELD) {
        const where = `${of.name} ${held.item} ${held.form}`;
        const bed = structuredClone(state);
        bed.build.weapons = [held.form === 'base' ? { ...structuredClone(first), item: held.item } : { ...structuredClone(first), item: held.item, form: held.form }];
        bed.build.relics = [];
        const elements = structuredClone(of.file.elements);
        bind(elements, { screen: SCREEN, state: bed, ui, file: of.file });
        const list: LayoutElement = named(elements, LIST)!;
        const row = kids(list).find((r) => ROW.test(r.name));
        const name = row === undefined ? undefined : kids(row).filter((k) => k.hidden !== true).find((k) => saidBy(k) === held.name);
        if (name === undefined) { UNREAD.push(`${where}: no row says \`${held.name}\``); continue; }
        const [need, told] = [needOf(name, of.file)?.lines, linesTold(name, of.file, held.name)?.length];
        if (need === undefined || told === undefined) { UNREAD.push(`${where}: \`${held.name}\` is not measured (the grower ${String(need)}, the composer ${String(told)})`); continue; }
        READ.push({ where, name: held.name, need, told });
      }
    }
  }, G2_READS_FILES_MS);

  it('the bed: the data holds weapons, evolved forms and fusions, every file of the build is read and every row\'s name is measured by both', () => {
    for (const form of ['base', 'evolved', 'fusion'] as const) expect(HELD.filter((h) => h.form === form).length, form).toBeGreaterThan(NONE);
    console.log(`pause-name-lines: ${files} files of the build, ${HELD.length} names, ${READ.length} rows read; not read: ${UNREAD.length} ${UNREAD.slice(NONE, SHOWN).join(', ')}`);
    expect(files).toBeGreaterThan(NONE);
    expect(UNREAD.slice(NONE, SHOWN)).toEqual([]);
    expect(READ.length).toBe(files * HELD.length);
  });

  it('the grower lays a row\'s name for the lines the composer tells it in', () => {
    const apart = READ.filter((r) => r.need !== r.told);
    console.log(`pause-name-lines: ${apart.length} of ${READ.length} names are laid for other lines than they are told in${apart.slice(NONE, SHOWN).map((r) => `\n  ${r.where}: \`${r.name}\`, the grower's lines ${r.need}, the composer's ${r.told}`).join('')}`);
    expect(apart.slice(NONE, SHOWN).map((r) => `${r.where}: \`${r.name}\`, the grower's lines ${r.need}, the composer's ${r.told}`)).toEqual([]);
  });
});
