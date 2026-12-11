// ROW O2258 (the keeper's list, rev 299: "the app's builder's own, his next head: a sixth band under the door's
// line on Main, not built on main"): ON THE UPRIGHT PHONE THE CHOICE OF THE FIELD'S VIEW STANDS ON MAIN.
// The lead's line, as the row keeps it (his mail to the keeper of 5:46 AM MT, Dec 9, 2026): "on the upright
// phone in a private window, and with a ride kept, the choice of the field view stands nowhere on Title or
// Main; the place his pick (a sixth band, or behind the doors line), one line to me with place and cost before
// he builds." The owner's place, as the row keeps it (the app's builder's mail of 6:39 PM MT, Dec 9): "a sixth
// band under the door's line on Main, is taken as the plan, a head of its own after B2 lands." B2 is landed
// (floor reader 10's reading, on the row). A TEST ALONE: no file of src is touched and no file of another is
// moved. The owner's yes was asked in one line at 10:47 AM MT, Dec 11, 2026, and not waited on (the lead's fr3h).
//
// WHAT A PLAYER OF THE PLAY COPY MEETS WHERE THIS FILE FAILS. On an upright phone, in a private window (the
// save cannot be written and Main says so), or with a ride kept, or in another tab's shadow, he opens Main:
// the door's line may stand, and the choice "Field view at a level start" with its rows stands nowhere, so he
// cannot choose the view the level starts with. src/app/review-door.ts, pick 5 (d), says why: the block is
// LEFT OFF where none of the five bands holds it clear of every picture, and "another place than the five bands
// is NOT SEARCHED FOR".
//
// THE PLAY COPY ALONE: the door is asked for behind the build's word (src/app/review-door.ts l.8); the shipped
// game holds no line of it and is not asked here.
//
// WHAT IS HELD HERE, under Node, with no page, by the carried files of the upright phone (src/ui/layouts, as
// tests/app/review-plate.test.ts walks them) and the door's own `lay`:
//   1. EVERY CARRIED FILE OF MAIN OF THE UPRIGHT PHONE holds the choice once the door has laid it: the caption
//      and every row of the data's list. The files that do not are named.
//      PICK, MARKED: every moment and each of the three Text sizes, since the row names two moments ("a private
//      window", "a ride kept") and no Text size, and a player who cannot read small words is a player. If the
//      owner's sixth band is owed at the first Text size alone, or to some moments alone, the list `OWED` below
//      is his to narrow in one line. UNDO: this file out.
//   2. GREEN TODAY, kept (O2207, the lead's order of Dec 9, 2026, 1:35 AM MT): where the choice is laid in a
//      file of the upright phone, of the Title or of Main, no piece of it lies over a picture.
//   3. GREEN TODAY, a control of this file: the door does lay the choice in some file of Main of the upright
//      phone, so the measure of 1 can be met.
// PRINTED, NOT ASKED: the files of the Title of the upright phone with no choice (the owner's place is Main);
// the files of Main of the upright phone in which the door lays nothing at all, neither its line nor the choice
// (the door's pick 3: "Where none holds it the line is not laid"; three on main 567ee9a4 by this file's run).
// NOT HELD HERE: where the sixth band stands and how it looks (the owner's); that every row takes its press
// on the page (tests/app/review-plate.test.ts holds it for the fresh Title); the other three windows; a
// built page.
//
// No number of the game is typed here: the rows are the data's list, the names the door's own.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import * as door from '../../src/app/review-door';
import { buildData, fieldZoomChoices } from '../../src/sim/contract/index';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { layoutsOf } from '../ui/fit/walk';
import type { Held } from '../ui/fit/walk';

beforeAll(async () => { await widths(); });

/** The family of the upright phone, as the carried files name it. */
const UPRIGHT = 'upright_phone';
const MAIN = 'main_menu';
const TITLE = 'title';
const ROWS = fieldZoomChoices(buildData());

const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = readonly [number, number, number, number];
const boxOf = (el: LayoutElement): Box => el.box as unknown as Box;
const hits = (a: Box, b: Box): boolean => a[X] < b[X] + b[W] && b[X] < a[X] + a[W] && a[Y] < b[Y] + b[H] && b[Y] < a[Y] + a[H];
/** The moment, the family and the Text size's tail of a carried file's name (as tests/app/review-plate.test.ts reads it). */
const momentOfName = (name: string): { moment: string; family: string; tail: string } | null => {
  const m = /^(.*)_(computer|ipad|sideways_phone|upright_phone)((?:_t\d+)?\.json)$/.exec(name);
  return m === null ? null : { moment: m[1]!, family: m[2]!, tail: `_${m[2]!}${m[3]!}` };
};

interface Laid { name: string; moment: string; out: LayoutFile; line: boolean; caption: LayoutElement | undefined; rows: (LayoutElement | undefined)[]; plate: LayoutElement | undefined }
/** Every carried file of a screen for the upright phone, as the door lays it. */
function laidOf(screen: string): Laid[] {
  const all: Held[] = layoutsOf(screen);
  const laid = door.reviewDoor();
  const found: Laid[] = [];
  for (const held of all) {
    const at = momentOfName(held.name);
    if (at === null || at.family !== UPRIGHT) continue;
    const sibling = (moment: string): LayoutFile | null => all.find((h) => h.name === `${moment}${at.tail}`)?.file ?? null;
    const out = laid.lay(held.file, { id: screen, moment: at.moment }, sibling);
    found.push({
      name: held.name, moment: at.moment, out,
      line: out.elements.some((el) => el.name === door.REVIEW_NAME),
      caption: out.elements.find((el) => el.name === door.ZOOM_CAPTION_NAME),
      rows: ROWS.map((_, i) => out.elements.find((el) => el.name === door.zoomName(i))),
      plate: out.elements.find((el) => el.name === door.ZOOM_PLATE_NAME),
    });
  }
  return found;
}
const whole = (l: Laid): boolean => l.caption !== undefined && l.rows.every((r) => r !== undefined);

describe('O2258: on the upright phone the choice of the field\'s view stands on Main (the play copy)', () => {
  it('the data holds rows of the choice, and the upright phone has carried files of the Title and of Main', () => {
    expect(ROWS.length).toBeGreaterThan(0);
    expect(laidOf(TITLE).length).toBeGreaterThan(0);
    expect(laidOf(MAIN).length).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('a control: the door lays the choice in some file of Main of the upright phone', () => {
    const main = laidOf(MAIN);
    const held = main.filter(whole);
    console.log(`O2258: Main, upright phone: the choice whole in ${held.length} of ${main.length} files: ${held.map((l) => l.name).join(', ')}`);
    expect(held.length, 'files of Main of the upright phone with the choice').toBeGreaterThan(0);
    // PRINTED, NOT ASKED (the door's pick 3: "Where none holds it the line is not laid"): the files in which the door lays nothing at all.
    const bare = main.filter((l) => !l.line && !whole(l));
    console.log(`O2258: Main, upright phone: neither the door's line nor the choice in ${bare.length} files: ${bare.map((l) => l.name).join(', ')}`);
  }, READS_FILES_MS);

  it('kept (O2207): where the choice is laid on the upright phone, on the Title or on Main, no piece of it lies over a picture', () => {
    const over: string[] = [];
    for (const l of [...laidOf(TITLE), ...laidOf(MAIN)]) {
      const pictures = l.out.elements.filter((el) => el.picture !== undefined && el.box !== undefined);
      for (const piece of [l.plate, l.caption, ...l.rows]) if (piece !== undefined && pictures.some((el) => hits(boxOf(piece), boxOf(el)))) over.push(`${l.name}: ${piece.name}`);
    }
    expect(over, 'pieces of the choice over a picture').toEqual([]);
  }, READS_FILES_MS);

  it('printed, not asked: the files of the Title of the upright phone with no choice', () => {
    const title = laidOf(TITLE);
    const none = title.filter((l) => !whole(l));
    console.log(`O2258: Title, upright phone: no choice in ${none.length} of ${title.length} files: ${none.map((l) => l.name).join(', ')}`);
    expect(title.length).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('OWED: every carried file of Main of the upright phone holds the choice, its caption and every row', () => {
    const main = laidOf(MAIN);
    const none = main.filter((l) => !whole(l));
    const moments = [...new Set(none.map((l) => l.moment))];
    console.log(`O2258: Main, upright phone: NO choice in ${none.length} of ${main.length} files, ${moments.length} moments: ${none.map((l) => l.name).join(', ')}`);
    expect(none.map((l) => l.name), 'files of Main of the upright phone with no choice').toEqual([]);
  }, READS_FILES_MS);
});
