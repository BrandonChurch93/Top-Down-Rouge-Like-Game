// THE ROW `Chest luck bonus` OF THE PAUSE'S STATS TAB IN EVERY CARRIED FILE OF THE TAB (row O3227 of the keeper's
// list: "on the Pause the Stats tab draws a dash for Chest luck bonus").
//
// THE PLAN: game-plan/SCREENS-run.md l.765: "Chest luck bonus (percentage-point shift from eligible one-item
// rolls, not a generic Luck number)"; the files' own sample of the row is written with a number and its words.
//
// WHY THIS FILE BESIDE tests/app/pause-chest-luck.test.ts (floor reader 3's, the row's red: the four windows at
// the first Text size, through the core): the figure of a build that moves points is longer than the files'
// sample of a build that moves none, and the row's value stands in a box of the file's own. So here, in every
// carried file of the tab (each window at each Text size), with no such relic and with the relic at each rank:
//  1. the value is no dash: it is the points the chests' own rule gives (src/sim/chests/index.ts
//     `chestLuckShift`), written as the file writes its sample: as many decimals, the same words after;
//  2. the value takes no more lines than its box holds: the lines it is given and the height of its box
//     (src/ui/own-words.ts `needOf`);
//  3. the row stands whole: its label as high as its value, both in the row, nothing of the list on the row's
//     foot; and where the words are the file's own sample the row is as high as the file lays it.
// THE BED, as tests/ui/binders/pause-row-lines.test.ts lays its own: a ride just begun, bound as the page binds
// it, the relic laid in the build by hand. No word and no number of the game is typed here but the relic's id.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { settingNumber } from '../../../src/data/index';
import { chestLuckShift } from '../../../src/sim/chests/index';
import { NO_VALUE } from '../../../src/ui/bind';
import { bind, writtenLike } from '../../../src/ui/binders/pause';
import type { LayoutElement } from '../../../src/ui/layouts';
import { needOf, saidBy, widths } from '../../../src/ui/own-words';
import { G2_READS_FILES_MS, carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts): it reads the carried files.
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const [SCREEN, STATS, KEY] = ['pause', 'pause_stats', 'run.pause.stat_chest_luck'] as const;
const [LABEL, VALUE] = [/ label$/, / value$/] as const;
/** The relic that moves a chest's odds, by its id in the data (src/sim/chests/index.ts names it so). */
const BONES = 'relic_gamblers_bones';
const NONE = [].length;
const ONE = [SCREEN].length;
/** Less than this is the arithmetic's own. */
const HAIR = 1e-6;
/** The places of a box's top and height in its four lengths (src/ui/layouts/SCHEMA.md: x, y, width, height). */
const [TOP, TALL] = [1, 3] as const;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** No relic, then every rank of it. */
const RANKS = Array.from({ length: settingNumber('rank_cap') + ONE }, (_, i) => i);

/** The row of the chest luck in a tree of elements: its label, the value beside it (the next element of the label's own list that is a value), the row that holds both and the list the row stands in. */
interface Row { label: LayoutElement; value: LayoutElement | undefined; row: LayoutElement | undefined; list: LayoutElement[] }
function rowOf(elements: LayoutElement[], row?: LayoutElement, list: LayoutElement[] = elements): Row | undefined {
  for (const [i, el] of elements.entries()) {
    if (el.text_key === KEY && LABEL.test(el.name)) return { label: el, value: elements.slice(i + ONE).find((n) => VALUE.test(n.name)), row, list };
    const under = rowOf(el.children ?? [], el, elements);
    if (under !== undefined) return under;
  }
  return undefined;
}

/** `lines`, `tall`: what the value's words need (null where it is not told); `given`, `box`: what it has. `row`: the heights of the row, its label and its value, and how far the next thing of the list under the row's top begins under the row's foot (under nought: it stands on the row). `file`: the row's height as the file lays it. */
interface Read { where: string; said: string; owed: string | null; points: number; lines: number | null; given: number; tall: number | null; box: number; row: [row: number, label: number, value: number, clear: number]; file: number; sample: boolean }
const READ: Read[] = [];
const UNREAD: string[] = [];
let files = NONE;

describe('the row Chest luck bonus of the Pause\'s Stats tab, in every carried file of the tab (SCREENS-run.md l.765; O3227)', () => {
  // The hook's own time limit, by its name: it binds the carried files.
  beforeAll(async () => {
    await widths();
    const core = makeCore(WINDOW_NAMES[NONE]!);
    core.act('menu.title.ride');
    core.step();
    const [state, ui] = [structuredClone(core.state()!), { ...core.ui(), pauseTab: 'stats' as const }];
    for (const of of carried(SCREEN)) {
      if (of.moment !== STATS) continue;
      files += ONE;
      const laid = rowOf(of.file.elements);
      const sample = laid?.value;
      for (const rank of RANKS) {
        const where = `${of.name} rank ${rank}`;
        const held = structuredClone(state);
        held.build.relics = rank === NONE ? [] : [{ item: BONES, rank, form: 'base', since: held.clock.tick, own: {} }];
        const elements = structuredClone(of.file.elements);
        bind(elements, { screen: SCREEN, state: held, ui, file: of.file });
        const bound = rowOf(elements);
        const [value, row, label] = [bound?.value, bound?.row, bound?.label];
        if (sample === undefined || laid?.row?.box === undefined || value?.box === undefined || row?.box === undefined || label?.box === undefined) { UNREAD.push(where); continue; }
        const foot = row.box[TOP]! + row.box[TALL]!;
        const under = bound!.list.filter((el) => el !== row && el.box !== undefined && el.box[TOP]! > row.box![TOP]!).map((el) => el.box![TOP]!);
        const points = chestLuckShift(held);
        const need = needOf(value, of.file);
        READ.push({ where, said: saidBy(value), owed: writtenLike(sample.vars?.['stat_value'] ?? sample.text, points), points, lines: need?.lines ?? null, given: value.lines ?? ONE, tall: need?.height ?? null, box: value.box[TALL]!, row: [row.box[TALL]!, label.box[TALL]!, value.box[TALL]!, under.length === NONE ? NONE : Math.min(...under) - foot], file: laid.row.box[TALL]!, sample: saidBy(value) === saidBy(sample) });
      }
    }
  }, G2_READS_FILES_MS);

  it('the bed: every file of the tab is read at every rank, and the relic moves points, more at each rank', () => {
    console.log(`pause-chest-luck-row: ${files} files of the tab, ${RANKS.length} builds a file, ${READ.length} rows read; not read: ${UNREAD.length} ${UNREAD.slice(NONE, SHOWN).join(', ')}`);
    expect(files).toBeGreaterThan(NONE);
    expect(UNREAD.slice(NONE, SHOWN)).toEqual([]);
    expect(READ.length).toBe(files * RANKS.length);
    const points = READ.slice(NONE, RANKS.length).map((r) => r.points);
    expect(points[NONE]).toBe(NONE);
    for (const [i, p] of points.entries()) if (i > NONE) expect(p).toBeGreaterThan(points[i - ONE]!);
  });

  it('1. the value is no dash: the points of the chests\' own rule, written as the file writes its sample', () => {
    const wrong = READ.filter((r) => r.said === NO_VALUE || r.owed === null || r.said !== r.owed);
    expect(wrong.slice(NONE, SHOWN).map((r) => `${r.where}: "${r.said}", owed "${String(r.owed)}"`)).toEqual([]);
  });

  it('2. the value takes no more lines than the file gives it, and no more height than its box', () => {
    const untold = READ.filter((r) => r.lines === null || r.tall === null);
    const over = READ.filter((r) => r.lines !== null && r.tall !== null && (r.lines > r.given || r.tall > r.box + HAIR));
    console.log(`pause-chest-luck-row: ${over.length} of ${READ.length} values take more lines than their file gives or more height than their box${over.slice(NONE, SHOWN).map((r) => `\n  ${r.where}: "${r.said}" ${String(r.lines)} lines of ${r.given}, ${String(r.tall)} of ${r.box}`).join('')}`);
    expect(untold.slice(NONE, SHOWN).map((r) => r.where)).toEqual([]);
    expect(over.slice(NONE, SHOWN).map((r) => `${r.where}: "${r.said}" ${String(r.lines)} lines of ${r.given}, ${String(r.tall)} of ${r.box}`)).toEqual([]);
  });

  it('3. the row stands whole: its label as high as its value, both in the row, nothing of the list on its foot; with the file\'s own words it is as the file lays it', () => {
    const [ROW_TALL, LABEL_TALL, VALUE_TALL, CLEAR] = [NONE, ONE, ONE + ONE, ONE + ONE + ONE];
    const broken = READ.filter((r) => Math.abs(r.row[LABEL_TALL]! - r.row[VALUE_TALL]!) > HAIR || r.row[VALUE_TALL]! > r.row[ROW_TALL]! + HAIR || r.row[CLEAR]! < -HAIR);
    const moved = READ.filter((r) => r.sample && Math.abs(r.row[ROW_TALL]! - r.file) > HAIR);
    const grown = READ.filter((r) => r.row[ROW_TALL]! > r.file + HAIR);
    console.log(`pause-chest-luck-row: ${grown.length} of ${READ.length} rows stand higher than their file lays them, for a figure of more lines${grown.slice(NONE, SHOWN).map((r) => `\n  ${r.where}: "${r.said}" ${r.row[ROW_TALL]!} of ${r.file}`).join('')}`);
    expect(READ.filter((r) => r.sample).length).toBeGreaterThan(NONE);
    expect(broken.slice(NONE, SHOWN).map((r) => `${r.where}: ${JSON.stringify(r.row)}`)).toEqual([]);
    expect(moved.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.row[ROW_TALL]!} of ${r.file}`)).toEqual([]);
  });
});
