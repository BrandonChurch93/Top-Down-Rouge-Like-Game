// WHICH ROW IS TODAY'S DOES NOT TAKE THE REVIEW DOOR'S CHOICE AWAY (row O3279; the lead's word of Dec 11, 2026,
// 10:05 PM MT, sb73 (5): "YES, the row must hold at 1.00: the door stands so that Brandon may try each start
// view, and the one he picks becomes the value of the day; a door that lays no choice then is a fault of the
// review copy").
//
// THE FAULT (floor reader 5, on main with the setting `field_zoom_start` turned on disk to the list's last row;
// measured by the scaffold builder): the door shows the row a start that carries none takes with the mark
// `(today)` after its hundredths (src/app/review-door.ts `zoomLabel`; kit/addenda/032, rule 8), and lays the
// rows as equal shares of their band. The mark's row was as wide as its words with the setting as merged; with
// the list's last row as today the words are a figure longer, they break in that share on the phones, and a
// row whose words break is no row: the door laid no choice at all on the sideways phone's fresh Title and on
// the first day's Main of both phones (tests/app/review-plate.test.ts, review-zoom.test.ts and
// shut-asks-only.test.ts went red there, 8 cases).
//
// HELD HERE, with EVERY row of the data's list laid as today in turn (through the contract's own helper,
// tests/sim/contract/field-zoom-data.ts `withFieldZoom`, given to the door as its data: in memory, no file
// turned): where the door lays its choice with the data's own today, it lays it with that row as today: on the
// fresh Title of the play copy as the page composes it in the four windows, every row a control that takes a
// press; on the Main a first ride that was ended leaves; and in every carried file of the Title and of Main.
// No number of the game is typed: the rows are the data's list, the windows the showcase's.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import * as doorFile from '../../src/app/review-door';
import { buildData, fieldZoomChoices, fieldZoomStart } from '../../src/sim/contract/index';
import type { RunStart, SimData } from '../../src/sim/contract/index';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { withFieldZoom } from '../sim/contract/field-zoom-data';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { layoutsOf } from '../ui/fit/walk';
import { composed, layoutFile, SEED, WINDOW_NAMES, windowOf } from './helpers';

beforeAll(async () => { await widths(); });

interface Door { lay(file: LayoutFile, screen: { id: string; moment?: string | null }, sibling: (moment: string) => LayoutFile | null): LayoutFile; fieldZoom(): number | null }
const file = doorFile as unknown as {
  reviewDoor(packs?: readonly string[], data?: SimData): Door;
  zoomName(row: number): string;
  zoomControl(row: number): string;
  zoomLabel(value: number, today: number): string;
  ZOOM_CAPTION_NAME: string;
};
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const DATA = buildData();
const ROWS = fieldZoomChoices(DATA);
/** The row a start that carries none takes, as the data holds it. */
const MERGED = fieldZoomStart({} as RunStart, DATA);
/** The data with a row of its own list laid as today, and the door that reads it. */
const dataAt = (today: number): SimData => withFieldZoom({ start: today }, DATA);
const doorAt = (today: number): Door => file.reviewDoor(undefined, dataAt(today));
/** Whether a file the door laid holds the whole choice: the caption and every row of the list. */
const holds = (out: LayoutFile): boolean =>
  out.elements.some((el) => el.name === file.ZOOM_CAPTION_NAME) && ROWS.every((_, i) => out.elements.some((el) => el.name === file.zoomName(i)));
const momentOfName = (name: string): { moment: string; family: string } | null => {
  const m = /^(.*)_(computer|ipad|sideways_phone|upright_phone)(_t\d+)?\.json$/.exec(name);
  return m === null ? null : { moment: m[1]!, family: m[2]! };
};
const siblingOf = (screen: string, held: { name: string; file: LayoutFile }) => (moment: string): LayoutFile | null => {
  const tail = held.name.slice(momentOfName(held.name)!.moment.length);
  return layoutsOf(screen).find((h) => h.name === `${moment}${tail}`)?.file ?? null;
};
/** The Main a first day meets: a first ride, ended from its Pause (tests/app/review-plate.test.ts walks the same road). */
function firstDayMain(core: Core): void {
  core.act('menu.title.ride');
  core.step();
  for (const id of ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { core.act(id); core.step(); }
  if (core.screen().id !== 'main_menu') expect(core.act('run.result.main_menu')).toBe('screen');
  expect(core.screen().id).toBe('main_menu');
}

describe('the review door\'s choice with each row of the data\'s list as today (O3279)', () => {
  it('the rows laid are the data\'s own list, the merged today is one of them, and the door reads the row laid (ROW LAID)', () => {
    expect(ROWS.length).toBeGreaterThan([MERGED].length);
    expect(ROWS).toContain(MERGED);
    for (const today of ROWS) {
      const read = fieldZoomStart({} as RunStart, dataAt(today));
      expect(read, 'the start a ride that carries none takes, in the data given to the door').toBe(today);
      console.log(`ROW LAID: field_zoom_start ${today} in memory (the data given to the door reads ${read}); the row reads "${file.zoomLabel(today, today)}"; the file on disk holds ${MERGED}`);
    }
  }, READS_FILES_MS);

  for (const window of WINDOWS) {
    it(`${window}: the fresh Title as the page composes it shows every row as a control that takes a press, whichever row is today`, () => {
      const without: number[] = [];
      for (const today of ROWS) {
        const core = createCore({ window: windowOf(window), seed: SEED, review: doorAt(today) as never });
        expect(core.screen().id).toBe('title');
        const shown = composed(core);
        if (!ROWS.every((_, i) => shown.controls.find((c) => c.id === file.zoomControl(i))?.enabled === true)) without.push(today);
      }
      expect(without.includes(MERGED), `${window}: the choice stands with the data's own today`).toBe(false);
      expect(without, `${window}: the rows which, laid as today, take the choice off the fresh Title`).toEqual([]);
    }, RIDES_LOOP_MS);

    it(`${window}: the Main a first ride that was ended leaves holds the choice, whichever row is today`, () => {
      const without: number[] = [];
      for (const today of ROWS) {
        const door = doorAt(today);
        const core = createCore({ window: windowOf(window), seed: SEED, review: door as never });
        firstDayMain(core);
        const screen = core.screen();
        const family = core.layout().family;
        const out = door.lay(layoutFile('main_menu', screen.moment!, family), screen, (other) => { try { return layoutFile('main_menu', other, family); } catch { return null; } });
        if (!holds(out)) without.push(today);
      }
      expect(without.includes(MERGED), `${window}: the choice stands with the data's own today`).toBe(false);
      expect(without, `${window}: the rows which, laid as today, take the choice off the first day's Main`).toEqual([]);
    }, RIDES_LOOP_MS);
  }

  for (const screen of ['title', 'main_menu']) {
    it(`${screen}: every carried file that holds the choice with the data's own today holds it with each row as today`, () => {
      const merged = doorAt(MERGED);
      const lost: string[] = [];
      let stands = [].length;
      for (const held of layoutsOf(screen)) {
        const at = momentOfName(held.name);
        if (at === null) continue;
        const lay = (door: Door): LayoutFile => door.lay(held.file, { id: screen, moment: at.moment }, siblingOf(screen, held));
        if (!holds(lay(merged))) continue;
        stands += [held].length;
        for (const today of ROWS) if (!holds(lay(doorAt(today)))) lost.push(`${held.name} with ${today} as today`);
      }
      console.log(`review door, each row as today: ${screen}: the choice stands in ${stands} carried files with the data's own today (${MERGED}); lost with another row as today in ${lost.length}: ${lost.join(', ')}`);
      expect(stands).toBeGreaterThan([].length);
      expect(lost, `${screen}: files that lose the choice with another row as today`).toEqual([]);
    }, RIDES_LOOP_MS);
  }
});
