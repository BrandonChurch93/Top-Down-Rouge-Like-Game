// THE LINES OF A ROW OF THE PAUSE'S BUILD IN THEIR MIDDLE, IN THE BEDS THE ROW O2909 LEFT UNREAD.
//
// THE ROW (O2909 of the keeper's list): "on the upright phone the words of a line of the Build on Pause ...
// stand high of their middle at the first of the three Text sizes"; left by its second reading: "the lead's
// four ... (a line of rank 2 or more, an evolved or fused line, a list long enough to turn, the other
// windows)". THE RULE: the lead's of Dec 7, 2026, 1:00 PM MT, as tests/ui/binders/pause-row-lines.test.ts
// writes it down: "every word judged on a container stands with the middle of its capitals body within 2 px of
// the middle of the painted face of its container, up and down"; "where a plate carries two lines, the lines
// taken together".
//
// WHAT tests/ui/binders/pause-row-lines.test.ts READS ALREADY: every carried file of the build, with the file's
// own four things and the starter with each relic in its turn, each slot a copy of the starter's (its first
// rank, its base form). THIS FILE READS THE REST, in every carried file of the build (each window at each Text
// size), by the same judge (tests/ui/binders/g2-row-lines.ts) and in the same bed (a ride just begun, its build
// given by hand, bound as the page binds it, the list moved to each row by whole units):
//  A. RANKED: each weapon and each relic of the data alone, at every rank from the first to the last;
//  B. FINAL: each weapon evolved (the slot keeps the base weapon's id and tells the form) and each fusion;
//  C. FULL: every slot of the build held, weapons and relics, of mixed ranks, with an evolved weapon and a
//     fusion among them: a list long enough to turn, every row read with the list moved to it.
// HELD OF EVERY ROW: it is composed on its row plate with its name; no word of it passes the painted face of
// its row; the middle of the body of its words stands within the rule of the middle of that face.
// WHAT IS NOT JUDGED, and said by the run: a row whose name the rows' grower lays for more lines than the
// composer tells it in (src/ui/own-words.ts `needOf` against src/ui/line-break.ts `linesTold`): the box of
// such a name does not stand whole on the plate and the judge does not read it. None other may go unjudged.
// WHAT IS NOT READ, and said by the run with each row's height and its window's: a row higher than the list's
// window, cut by it wherever the list stands (tests/ui/binders/pause-row-lines.test.ts leaves such a row unread
// in the same way). That a row is higher than its window is a fault of its own and is not this file's to hold:
// it is named to the owner of the Pause and to the keeper of the list with this file's first run.
// The drawn pixels are read on the built page by the words' judge (tests/ui/words-middle.mjs), not here.
// No word and no number of the game is typed here.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { relics, settingNumber, settingNumbers, weapons } from '../../../src/data/index';
import { fusions } from '../../../src/data/weapons';
import { kids, named } from '../../../src/ui/bind';
import { bind } from '../../../src/ui/binders/pause';
import { shownItem } from '../../../src/ui/item-art';
import type { LayoutElement } from '../../../src/ui/layouts';
import { linesTold } from '../../../src/ui/line-break';
import { needOf, saidBy, widths } from '../../../src/ui/own-words';
import { referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';
import { G2_READS_FILES_MS, carried, composedOf } from './g2-kit';
import { RULE_PX, painter, rowsRead } from './g2-row-lines';
import type { Paint } from './g2-row-lines';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts): it reads the carried files.
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const [SCREEN, BUILD, LIST] = ['pause', 'pause_build', 'build list'] as const;
const [ROW, NAME] = [/^row /, / name$/] as const;
const NONE = [].length;
const ONE = [SCREEN].length;
const HALF = 2;
/** The places of a box's top and height in its four lengths (src/ui/layouts/SCHEMA.md: x, y, width, height). */
const [TOP, TALL] = [1, 3] as const;
/** Less than this is the arithmetic's own. */
const HAIR = 1e-6;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
const [BEDS, RANKED, FINAL, FULL] = [['ranked', 'final', 'full'], 'ranked', 'final', 'full'] as const;

type Form = 'base' | 'evolved' | 'fusion';
interface Held { item: string; rank: number; form: Form }
/** The weapons a ride may hold in their base form (each has a final form of its own), the fusions, the relics, the last rank and the slots of a build, all the data's. */
const BASES = Object.keys(weapons).filter((id) => shownItem({ item: id, form: 'evolved' }) !== id);
const FUSIONS = Object.keys(fusions);
const RELICS: string[] = [...relics.order];
const CAP = settingNumber('rank_cap');
const [WEAPON_SLOTS, RELIC_SLOTS] = settingNumbers('slot_counts') as [number, number];
/** Every rank, the first to the last. */
const RANKS = Array.from({ length: CAP }, (_, i) => i + ONE);
/** The rank of the i-th slot of the full build: the ranks in their turn, the first rank among them. */
const rankAt = (i: number): number => (i % CAP) + ONE;

interface Build { bed: (typeof BEDS)[number]; name: string; weapons: Held[]; relics: Held[] }
const BUILDS: Build[] = [
  ...RANKS.flatMap((rank) => [
    ...BASES.map((item): Build => ({ bed: RANKED, name: `${item} rank ${rank}`, weapons: [{ item, rank, form: 'base' }], relics: [] })),
    ...RELICS.map((item): Build => ({ bed: RANKED, name: `${item} rank ${rank}`, weapons: [{ item: BASES[NONE]!, rank, form: 'base' }], relics: [{ item, rank, form: 'base' }] })),
  ]),
  ...BASES.map((item): Build => ({ bed: FINAL, name: `${item} evolved`, weapons: [{ item, rank: CAP, form: 'evolved' }], relics: [] })),
  ...FUSIONS.map((item): Build => ({ bed: FINAL, name: `${item} fusion`, weapons: [{ item, rank: CAP, form: 'fusion' }], relics: [] })),
  {
    bed: FULL,
    name: 'every slot',
    // The first slot evolved, the last a fusion, the others of the ranks in their turn.
    weapons: [...BASES.slice(NONE, WEAPON_SLOTS - ONE).map((item, i): Held => ({ item, rank: i === NONE ? CAP : rankAt(i), form: i === NONE ? 'evolved' : 'base' })), { item: FUSIONS[NONE]!, rank: CAP, form: 'fusion' }],
    relics: RELICS.slice(NONE, RELIC_SLOTS).map((item, i): Held => ({ item, rank: rankAt(i + ONE), form: 'base' })),
  },
];

/** A row as the judge reads it on its plate: `whole` where the plate carries the row's name; `lines`: the name's lines by the grower and by the composer. */
interface Read { where: string; bed: Build['bed']; window: string; name: string; lines: [need: number | null, told: number | null]; whole: boolean; off: number | null; out: number | null }
const READ: Read[] = [];
const UNREAD: string[] = [];
/** The files in which the full build is higher than the list's window (the list turns), of all read. */
const TURNS: string[] = [];
let files = NONE;
/** The rows higher than the list's window: cut by it wherever the list stands, and not read. */
const TALLER: string[] = [];
let paint: Paint;

describe('the lines of a row of the Pause\'s build in their middle: ranked, final, and a full build that turns, in every carried file (O2909)', () => {
  // The hook's own time limit, by its name: it binds the carried files.
  beforeAll(async () => {
    await widths();
    paint = await painter();
    const core = makeCore(WINDOW_NAMES[NONE]!);
    core.act('menu.title.ride');
    core.step();
    const [state, ui] = [structuredClone(core.state()!), { ...core.ui(), pauseTab: 'build' as const }];
    const first = state.build.weapons[NONE]!;
    const slot = (held: Held) => ({ ...structuredClone(first), ...held });
    for (const of of carried(SCREEN)) {
      if (of.moment !== BUILD) continue;
      files += ONE;
      const px = referenceSize(of.file.shape as Family).pxPerPt;
      for (const build of BUILDS) {
        const where = `${of.name} ${build.name}`;
        const held = structuredClone(state);
        held.build.weapons = build.weapons.map(slot);
        held.build.relics = build.relics.map(slot);
        const elements = structuredClone(of.file.elements);
        bind(elements, { screen: SCREEN, state: held, ui, file: of.file });
        const list: LayoutElement = named(elements, LIST)!;
        const room = list.box![TALL]!;
        const rows = kids(list).filter((row) => ROW.test(row.name));
        if (rows.length !== build.weapons.length + build.relics.length) { UNREAD.push(`${where}: ${rows.length} rows`); continue; }
        const foot = Math.max(...rows.map((row) => row.box![TOP]! + row.box![TALL]!));
        if (build.bed === FULL && foot > room + HAIR) TURNS.push(of.name);
        const names = rows.map((row) => kids(row).find((k) => NAME.test(k.name) && k.hidden !== true)).map((k) => (k === undefined ? '' : saidBy(k)));
        for (const row of rows) {
          // In the beds of one thing the row read is the thing's own: the starter above a relic is read by its own bed.
          if (build.bed !== FULL && row !== rows[rows.length - ONE]) continue;
          // A row higher than the list's window is cut by it wherever the list stands: its words are not all read.
          if (row.box![TALL]! > room + HAIR) { TALLER.push(`${where} ${row.name}: ${row.box![TALL]!} of ${room}`); continue; }
          const name = kids(row).find((k) => NAME.test(k.name) && k.hidden !== true);
          const said = name === undefined ? '' : saidBy(name);
          // The list moved to the row by whole units, no further than its foot needs (tests/ui/binders/pause-row-lines.test.ts).
          const moved = Math.max(NONE, Math.floor(row.box![TOP]! + row.box![TALL]! - room));
          const plates = rowsRead(paint, composedOf(of.file, elements, { scroll: { [LIST]: moved * px } }).items);
          // The row's plate: the one that carries the row's name; where none does, the one plate in view that carries no other row's name.
          const others = names.filter((other) => other !== said);
          const nameless = plates?.filter((r) => !r.texts.includes(said) && !others.some((other) => r.texts.includes(other))) ?? [];
          const read = plates?.find((r) => r.texts.includes(said)) ?? (nameless.length === ONE ? nameless[NONE] : undefined);
          if (name === undefined || said === '' || read === undefined) { UNREAD.push(`${where} ${row.name}`); continue; }
          const whole = read.texts.includes(said);
          READ.push({ where: `${where} ${row.name}`, bed: build.bed, window: `${of.family}${of.size}`, name: said, lines: [needOf(name, of.file)?.lines ?? null, linesTold(name, of.file, said)?.length ?? null], whole, off: whole ? read.off : null, out: whole ? read.out : null });
        }
      }
    }
  }, G2_READS_FILES_MS);

  it('the beds: the data gives ranks over the first, final forms of both kinds and a full build; every file is read in each, and the full build turns the list', () => {
    expect(RANKS.length).toBeGreaterThan(ONE);
    expect(BASES.length).toBeGreaterThanOrEqual(WEAPON_SLOTS - ONE);
    expect(FUSIONS.length).toBeGreaterThan(NONE);
    expect(RELICS.length).toBeGreaterThanOrEqual(RELIC_SLOTS);
    const by = BEDS.map((bed) => `${bed} ${READ.filter((r) => r.bed === bed).length}`).join(', ');
    console.log(`pause-lines-beds: ${files} files of the build, ${BUILDS.length} builds a file, ${READ.length} rows read (${by}); the full build turns the list in ${TURNS.length} of ${files} files; not read: ${UNREAD.length} ${UNREAD.slice(NONE, SHOWN).join(', ')}`);
    console.log(`pause-lines-beds: ${TALLER.length} rows are HIGHER THAN THE LIST'S WINDOW and not read, in ${new Set(TALLER.map((t) => t.split(' ')[NONE])).size} files; the first of them:${TALLER.slice(NONE, SHOWN).map((t) => `\n  ${t}`).join('')}`);
    expect(files).toBeGreaterThan(NONE);
    expect(UNREAD.slice(NONE, SHOWN)).toEqual([]);
    for (const bed of BEDS) expect(new Set(READ.filter((r) => r.bed === bed).map((r) => r.window)).size, `the windows and Text sizes read in the bed ${bed}`).toBe(files);
    expect(TURNS.length).toBeGreaterThan(NONE);
  });

  it('the judge reads the name on its row\'s plate in every row but one whose name the grower lays for more lines than the composer tells', () => {
    const unjudged = READ.filter((r) => !r.whole);
    console.log(`pause-lines-beds: ${unjudged.length} of ${READ.length} rows are NOT JUDGED (the name's box does not stand whole on the row's plate)${unjudged.slice(NONE, SHOWN).map((r) => `\n  ${r.where}: \`${r.name}\`, the grower's lines ${String(r.lines[NONE])}, the composer's ${String(r.lines[ONE])}`).join('')}`);
    expect(unjudged.length).toBeLessThan(READ.length);
    expect(unjudged.filter((r) => r.lines[NONE] === null || r.lines[ONE] === null || r.lines[NONE] <= r.lines[ONE]).slice(NONE, SHOWN).map((r) => r.where)).toEqual([]);
  });

  it('NO WORD PASSES ITS ROW, in each bed: the body of the words of every row stands on the painted face of its row', () => {
    const judged = READ.filter((r) => r.whole);
    const untold = judged.filter((r) => r.out === null);
    const out = judged.filter((r): r is Read & { out: number } => r.out !== null && r.out > HAIR);
    console.log(`pause-lines-beds: ${out.length} of ${judged.length} rows carry words that pass the painted face of the row${out.slice(NONE, SHOWN).map((r) => `\n  ${r.where}: ${r.out.toFixed(HALF)} px`).join('')}`);
    expect(untold.slice(NONE, SHOWN).map((r) => r.where)).toEqual([]);
    expect(out.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.out.toFixed(HALF)} px`)).toEqual([]);
  });

  it('THE LINES TOGETHER, in each bed: the middle of the body of the words of every row stands within the rule of the middle of the row\'s painted face', () => {
    const judged = READ.filter((r) => r.whole);
    const untold = judged.filter((r) => r.off === null);
    const off = judged.filter((r): r is Read & { off: number } => r.off !== null && Math.abs(r.off) > RULE_PX);
    const far = BEDS.map((bed) => judged.filter((r): r is Read & { off: number } => r.bed === bed && r.off !== null).reduce<(Read & { off: number }) | null>((most, r) => (most === null || Math.abs(r.off) > Math.abs(most.off) ? r : most), null));
    console.log(`pause-lines-beds: ${off.length} of ${judged.length} rows stand more than ${RULE_PX} px off the middle of their face (under nought is high); the furthest of each bed:${far.map((r) => (r === null ? '' : `\n  ${r.bed}: ${r.where}: ${r.off.toFixed(HALF)} px`)).join('')}`);
    expect(untold.slice(NONE, SHOWN).map((r) => r.where)).toEqual([]);
    expect(off.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.off.toFixed(HALF)} px`)).toEqual([]);
  });
});
