// NO ROW OF THE BUILD LIST IS HIGHER THAN THE LIST'S WINDOW, IN A CARRIED FILE OF THE BUILD (row O3255 of the
// keeper's list, found beside O2909).
//
// A RED OVER MAIN. WHAT IS HELD: the Pause's Build list turns by whole rows inside its window. A row higher than
// that window is cut by it wherever the list stands: no place of the list shows the row whole, and a player
// cannot read all its lines. One statement, the second screens' helper's own words (Dec 11, 2026): "no row of
// the Build list is higher than the list's window in a carried file of the build".
//
// WHAT IS READ: every row a ride can show alone, bound by the Pause's binder in every carried file of the build
// (each window at each Text size): each weapon of the data at each rank, each final form (evolved, fusion), and
// each relic at each rank. The row's height is its box's, as the rows' grower leaves it (a row is as high as its
// own words, tests/ui/binders/pause-row-lines.test.ts); the window's is the list's box's.
// WHOSE THE CURE IS: the second screens' helper's (the composer's file of that window, lent to him); nothing is
// built for it here.
// THE BED, as tests/ui/binders/pause-row-lines.test.ts lays its own: a ride just begun, its build given by hand,
// one slot a build. No word and no number of the game is typed here.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { relics, settingNumber, weapons } from '../../../src/data/index';
import { fusions } from '../../../src/data/weapons';
import { kids, named } from '../../../src/ui/bind';
import { bind } from '../../../src/ui/binders/pause';
import { shownItem } from '../../../src/ui/item-art';
import type { LayoutElement } from '../../../src/ui/layouts';
import { saidBy, widths } from '../../../src/ui/own-words';
import { G2_READS_FILES_MS, carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts): it reads the carried files.
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const [SCREEN, BUILD, LIST] = ['pause', 'pause_build', 'build list'] as const;
const ROW = /^row /;
const NONE = [].length;
const ONE = [SCREEN].length;
const HALF = 2;
/** The place of a box's height in its four lengths (src/ui/layouts/SCHEMA.md: x, y, width, height). */
const TALL = 3;
/** Less than this is the arithmetic's own. */
const HAIR = 1e-6;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;

type Form = 'base' | 'evolved' | 'fusion';
type Kind = 'weapon' | 'relic';
/** One slot, alone in its build: the weapons and the relics of the data, the fusions, every rank to the last. */
interface Held { kind: Kind; item: string; rank: number; form: Form }
const CAP = settingNumber('rank_cap');
const RANKS = Array.from({ length: CAP }, (_, i) => i + ONE);
const BASES = Object.keys(weapons);
const RELICS: string[] = [...relics.order];
const HELD: Held[] = [
  ...RANKS.flatMap((rank) => [
    ...BASES.map((item): Held => ({ kind: 'weapon', item, rank, form: 'base' })),
    ...RELICS.map((item): Held => ({ kind: 'relic', item, rank, form: 'base' })),
  ]),
  ...BASES.filter((id) => shownItem({ item: id, form: 'evolved' }) !== id).map((item): Held => ({ kind: 'weapon', item, rank: CAP, form: 'evolved' })),
  ...Object.keys(fusions).map((item): Held => ({ kind: 'weapon', item, rank: CAP, form: 'fusion' })),
];

/** A row as bound: what it says first, its height and its window's. */
interface Read { where: string; file: string; says: string; tall: number; window: number }
const READ: Read[] = [];
const UNREAD: string[] = [];
let files = NONE;

describe('no row of the Build list is higher than the list\'s window in a carried file of the build (O3255)', () => {
  // The hook's own time limit, by its name: it binds the carried files.
  beforeAll(async () => {
    await widths();
    const core = makeCore(WINDOW_NAMES[NONE]!);
    core.act('menu.title.ride');
    core.step();
    const [state, ui] = [structuredClone(core.state()!), { ...core.ui(), pauseTab: 'build' as const }];
    const first = state.build.weapons[NONE]!;
    for (const of of carried(SCREEN)) {
      if (of.moment !== BUILD) continue;
      files += ONE;
      for (const held of HELD) {
        const where = `${of.name} ${held.item} ${held.form === 'base' ? `rank ${held.rank}` : held.form}`;
        const bed = structuredClone(state);
        const slot = { ...structuredClone(first), item: held.item, rank: held.rank, form: held.form };
        bed.build.weapons = held.kind === 'weapon' ? [slot] : [];
        bed.build.relics = held.kind === 'relic' ? [slot] : [];
        const elements = structuredClone(of.file.elements);
        bind(elements, { screen: SCREEN, state: bed, ui, file: of.file });
        const list: LayoutElement = named(elements, LIST)!;
        const rows = kids(list).filter((r) => ROW.test(r.name) && r.hidden !== true);
        // The bed proves itself: one slot, one row, and the row says words.
        const says = rows.length === ONE ? kids(rows[NONE]!).filter((k) => k.hidden !== true).map(saidBy).find((t) => t !== '') : undefined;
        if (says === undefined) { UNREAD.push(`${where}: ${rows.length} rows shown`); continue; }
        READ.push({ where, file: of.name, says, tall: rows[NONE]!.box![TALL]!, window: list.box![TALL]! });
      }
    }
  }, G2_READS_FILES_MS);

  it('the bed: the data holds weapons, relics and final forms, every file of the build is read and each build shows its one row', () => {
    for (const kind of ['weapon', 'relic'] as const) expect(HELD.filter((h) => h.kind === kind).length, kind).toBeGreaterThan(NONE);
    for (const form of ['evolved', 'fusion'] as const) expect(HELD.filter((h) => h.form === form).length, form).toBeGreaterThan(NONE);
    console.log(`pause-row-window: ${files} files of the build, ${HELD.length} slots, ${READ.length} rows read; not read: ${UNREAD.length} ${UNREAD.slice(NONE, SHOWN).join(', ')}`);
    expect(files).toBeGreaterThan(NONE);
    expect(UNREAD.slice(NONE, SHOWN)).toEqual([]);
    expect(READ.length).toBe(files * HELD.length);
  });

  it('no row of the Build list is higher than the list\'s window', () => {
    const taller = READ.filter((r) => r.tall > r.window + HAIR);
    const told = (r: Read): string => `${r.where}: \`${r.says}\` ${r.tall.toFixed(HALF)} of ${r.window.toFixed(HALF)}`;
    console.log(`pause-row-window: ${taller.length} of ${READ.length} rows are higher than the list's window, in ${new Set(taller.map((r) => r.file)).size} of ${files} files: ${[...new Set(taller.map((r) => r.file))].join(', ')}; they say: ${[...new Set(taller.map((r) => `${r.says} ${r.tall.toFixed(HALF)}`))].join(', ')}${taller.slice(NONE, SHOWN).map((r) => `\n  ${told(r)}`).join('')}`);
    expect(taller.slice(NONE, SHOWN).map(told)).toEqual([]);
  });
});
