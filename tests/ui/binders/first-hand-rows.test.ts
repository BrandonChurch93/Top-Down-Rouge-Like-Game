// THE BUILD ON A HAND THAT DRAWS NO STRIP UNDER A LESSON'S PLATE (row O3449 of the keeper's list; the lead's
// kp97 of Dec 12, 2026, 7:48 PM MT: "nothing of the build on the first hand of the computer and iPad" is a
// FAULT; kit/addenda/037-level-up-is-a-moment.md, rule 6: "The HUD's build rows stay lit through the dim, at
// their place, and are not drawn a second time").
//
// WHAT STOOD: where a lesson's plate lies over the build strip of a hand, the strip is not drawn on that hand
// (src/ui/binders/first-hand-lesson.ts, PICK H10, H11: "as the lessons' own files hold none"). The lessons' own
// files of the computer and the iPad hold no strip, but they hold the build: the HUD's rows of slots, at the
// HUD's place. The hand under the plate showed neither, so a new player's first hand, and its two pick steps,
// showed nothing of what he carries.
//
// WHAT IS HELD HERE, one clause a thing, on every carried file of the hand, bound by the hand's own binder on
// the first hand of a new account's first ride (the real loop, tests/app/helpers `toHand`), in each of the
// hand's three modes and with each lesson that can be due on it:
//   1. the files this test stands on;
//   2. a hand that draws no strip under a plate shows the rows its lesson's own file holds (THE RED CLAUSE);
//   3. each row at the place its lesson's file gives it, which is the place of the HUD's own files;
//   4. each row says what the HUD's own binder says of that slot for the same ride;
//   5. no row meets a shown piece of the hand; where one would, none is laid (all the rows or none);
//   6. the build is never shown twice: no row beside a strip that is drawn, no row twice;
//   7. with no lesson facts of the app every hand is as it was;
//   8. no hand under a plate shows nothing of the build for its own title's sake (PICK J99: the iPad's two pick
//      steps at the first Text size lay their prompt's plate over the sixth slot of both rows);
//   9. where the title's plate would lie over a row it is drawn narrower about its own middle, clear of the
//      rows by the rows' own gap and no narrower; its word keeps its room's edges and its middle and is as much
//      smaller as its room; nothing else of the title moves; a plate that lies over no row is as it was.
// No number of the game and no word of it is typed: the rows, their places and what they say are the files'
// and the binders' own.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import type { State } from '../../../src/sim/contract/index';
import { bindHud, each } from '../../../src/ui/bind';
import { HAND_SCREEN, firstHandLesson } from '../../../src/ui/binders/first-hand-lesson';
import { screens as HUD_SCREENS } from '../../../src/ui/binders/hud';
import { bind } from '../../../src/ui/binders/level_up';
import { FIRST_CARD, screens as LESSON_SCREENS } from '../../../src/ui/binders/teach_captions';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { makeCore, toHand } from '../../app/helpers';
import { RIDES_LOOP_MS } from '../fit/patience';
import { carried } from './g2-kit';
import type { Carried } from './g2-kit';

/** A slot of the HUD's build rows, as every file that holds one names it (src/ui/bind.ts `bindHud`). */
const ROW = /^(weapon|relic) slot \d+$/;
/** The build's strip of a hand's file (src/ui/binders/level_up.ts `stripOf`). */
const STRIP = 'build strip';
/** The modes of a hand (src/ui/flow.ts `RunUi.handMode`): the choice, and the two pick steps. */
const MODES: readonly RunUi['handMode'][] = ['pick', 'hold', 'banish'];
/** The pieces of a hand's title, as its files name them; and the files of the two pick steps. */
const TITLE = /^title banner /;
const PLATE = 'title banner plate';
const WORD = 'title banner word';
const HALVES = 2;
/** Less than this of a design unit is the arithmetic's own. */
const NEAR = 1e-6;
const near = (a: number, b: number): boolean => Math.abs(a - b) < NEAR;
const PICK_STEP = /^hand_pick_/;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const meet = (a: readonly number[], b: readonly number[]): boolean => a[X]! < b[X]! + b[W]! && b[X]! < a[X]! + a[W]! && a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;
/** The boxes of a shown element and of what it holds, each in the window's own measure. */
function boxesOf(el: LayoutElement, left = 0, top = 0): number[][] {
  if (el.hidden === true || el.box === undefined) return [];
  const at = [left + el.box[X]!, top + el.box[Y]!, el.box[W]!, el.box[H]!];
  return [at, ...(el.children ?? []).flatMap((kid) => boxesOf(kid, at[X], at[Y]))];
}
const rowsOf = (elements: readonly LayoutElement[]): LayoutElement[] => elements.filter((el) => ROW.test(el.name) && el.hidden !== true);
/** A thing as it is written: two that say the same are written the same. */
const said = (thing: unknown): string => JSON.stringify(thing) ?? '';

/** One carried file of the hand, bound once: what it shows of the build. */
interface Case {
  at: string;
  /** The file and the mode: the same hand with other lesson facts has the same. */
  hand: string;
  family: string;
  /** The pieces of the hand's title after the bind, as bound. */
  title: LayoutElement[];
  /** The rows the hand's file itself carries. */
  own: string[];
  /** The rows shown after the bind, as bound. */
  rows: LayoutElement[];
  /** The file lays a strip; and the bind left it drawn. */
  strip: boolean;
  stripDrawn: boolean;
  /** The rows of the lessons' own file of the lesson due, of this family and Text size; none where none is due. */
  taught: LayoutElement[];
  /** The same slots as the HUD's own binder says them on the HUD's own file of this family and Text size. */
  hud: Map<string, LayoutElement>;
  /** The names of the shown pieces of the hand, over its dim, that a shown row meets. */
  met: string[];
  /** The names of the shown pieces of the hand, over its dim, that a row of the lessons' file would meet at its file's place. */
  wouldMeet: string[];
  /** ROW O4183 (the keeper's; sweep sheet 053, a wanting guard): how many pieces the stage found on the hand over its dim that show a box. Were it none, no row could meet a piece and clauses 5 and 8 would ask nothing. */
  pieces: number;
}

const LESSONS = carried(LESSON_SCREENS[0]);
const HUDS = carried(HUD_SCREENS[0]);
const HANDS = carried(HAND_SCREEN);

function caseOf(of: Carried, state: State, ui: RunUi, word: string): Case {
  const elements = structuredClone(of.file.elements);
  bind(elements, { screen: HAND_SCREEN, state, ui, file: of.file });
  const strip = [...each(elements)].find((el) => el.name === STRIP);
  const holder = strip === undefined ? undefined : elements.find(function holds(el: LayoutElement): boolean { return el === strip || (el.children ?? []).some(holds); });
  const due = firstHandLesson(state, ui);
  const lesson = due === null ? undefined : LESSONS.find((c) => c.moment === due.moment && c.family === of.family && c.size === of.size);
  const hud = new Map<string, LayoutElement>();
  for (const file of HUDS.filter((c) => c.family === of.family && c.size === of.size)) {
    const bound = structuredClone(file.file.elements);
    bindHud(bound, state);
    for (const el of bound) if (ROW.test(el.name) && !hud.has(el.name)) hud.set(el.name, el);
  }
  const rows = rowsOf(elements);
  const dim = elements.findIndex((el) => el.dim !== undefined);
  const pieces = elements.slice(dim + 1).filter((el) => !ROW.test(el.name));
  const meets = (list: readonly LayoutElement[]): string[] => pieces.filter((el) => boxesOf(el).some((box) => list.some((row) => meet(row.box!, box)))).map((el) => el.name);
  const taught = lesson === undefined ? [] : lesson.file.elements.filter((el) => ROW.test(el.name));
  return {
    at: `${of.name} ${word}`,
    hand: `${of.name} ${ui.handMode}`,
    family: of.family,
    title: elements.filter((el) => TITLE.test(el.name)),
    own: of.file.elements.filter((el) => ROW.test(el.name)).map((el) => el.name),
    rows,
    strip: strip !== undefined,
    stripDrawn: strip !== undefined && strip.hidden !== true && holder?.hidden !== true,
    taught,
    hud,
    met: meets(rows),
    wouldMeet: meets(taught),
    pieces: pieces.filter((el) => boxesOf(el).length > 0).length,
  };
}

describe('the build on a hand that draws no strip under a lesson\'s plate (O3449; addendum 037, rule 6)', () => {
  /** Under the lesson facts of the app: every file, mode and lesson due. */
  let taught: Case[];
  /** With no lesson facts: every file and mode. */
  let bare: Case[];
  /** The cases the row is about: the file lays a strip, the bind does not draw it, the lesson's file holds rows that stand clear of the hand. */
  let owed: Case[];
  /** The same, but a row of the lessons' file would meet a piece the hand shows: none is owed there (all the rows or none). */
  let lapped: Case[];
  beforeAll(() => {
    const core = makeCore();
    toHand(core);
    const state = core.state()!;
    const facts = core.ui() as RunUi & { lesson?: unknown; lessonsSeen?: readonly string[] };
    const { lesson: _lesson, ...none } = facts;
    taught = [];
    bare = [];
    for (const of of HANDS) {
      for (const handMode of MODES) {
        taught.push(caseOf(of, state, { ...facts, handMode, lessonsSeen: [] } as RunUi, `${handMode}, both lessons due`));
        taught.push(caseOf(of, state, { ...facts, handMode, lessonsSeen: [FIRST_CARD] } as RunUi, `${handMode}, the tools' lesson due`));
        bare.push(caseOf(of, state, { ...none, handMode } as RunUi, `${handMode}, no lesson facts`));
      }
    }
    owed = taught.filter((c) => c.strip && !c.stripDrawn && c.taught.length > 0 && c.wouldMeet.length === 0);
    lapped = taught.filter((c) => c.strip && !c.stripDrawn && c.taught.length > 0 && c.wouldMeet.length > 0);
  }, RIDES_LOOP_MS);

  it('1. the files this test stands on: hands that draw no strip under a plate, of them some whose lesson\'s own file holds the HUD\'s rows and some whose file holds none; every such file a HUD\'s file beside it', () => {
    const hidden = taught.filter((c) => c.strip && !c.stripDrawn);
    expect(hidden.length).toBeGreaterThan(0);
    expect(owed.length).toBeGreaterThan(0);
    expect(hidden.length).toBeGreaterThan(owed.length + lapped.length);
    // Every family whose lessons' file holds the rows has hands on which they stand clear.
    expect(new Set(owed.map((c) => c.family))).toEqual(new Set([...owed, ...lapped].map((c) => c.family)));
    expect(owed.filter((c) => c.taught.some((row) => !c.hud.has(row.name))).map((c) => c.at)).toEqual([]);
    // With no lesson facts no plate is laid, and no strip is taken.
    expect(bare.filter((c) => c.strip && !c.stripDrawn).map((c) => c.at)).toEqual([]);
  }, RIDES_LOOP_MS);

  it('2. a hand that draws no strip under a plate shows the rows of the build that its lesson\'s own file holds, each once', () => {
    const faults = owed.filter((c) => said(c.rows.map((row) => row.name)) !== said(c.taught.map((row) => row.name))).map((c) => `${c.at}: ${c.rows.length} of ${c.taught.length} rows shown`);
    expect(faults).toEqual([]);
  }, RIDES_LOOP_MS);

  it('3. each row stands at the place its lesson\'s own file gives it, and that is the place of the HUD\'s own file (rule 6: "at their place")', () => {
    const laid = owed.filter((c) => c.rows.length > 0);
    expect(laid.length).toBeGreaterThan(0);
    const faults = laid.flatMap((c) => c.rows.filter((row) => said(row.box) !== said(c.taught.find((t) => t.name === row.name)?.box) || said(row.box) !== said(c.hud.get(row.name)?.box)).map((row) => `${c.at}: ${row.name} at ${said(row.box)}`));
    expect(faults).toEqual([]);
  }, RIDES_LOOP_MS);

  it('4. each row says what the HUD\'s own binder says of that slot for the same ride: its thing, its rank, or nothing', () => {
    const laid = owed.filter((c) => c.rows.length > 0);
    expect(laid.length).toBeGreaterThan(0);
    const faults = laid.flatMap((c) => c.rows.filter((row) => said(row) !== said(c.hud.get(row.name))).map((row) => `${c.at}: ${row.name} says ${said(row)}, the HUD ${said(c.hud.get(row.name))}`));
    expect(faults).toEqual([]);
    // The ride holds something: a row of bare slots alone would say nothing of the build.
    expect(laid.every((c) => c.rows.some((row) => (row.children ?? []).length > 0))).toBe(true);
  }, RIDES_LOOP_MS);

  it('5. no row meets a shown piece of the hand over its dim: no card, no tag, no tool, no plate, no word; where a row would, none is laid: all the rows or none', () => {
    const laid = owed.filter((c) => c.rows.length > 0);
    expect(laid.length).toBeGreaterThan(0);
    expect(taught.filter((c) => c.pieces === 0).map((c) => c.at), 'the hands on which no shown piece was found over the dim').toEqual([]);
    expect(taught.filter((c) => c.met.length > 0).map((c) => `${c.at}: ${c.met.join(', ')}`)).toEqual([]);
    expect(lapped.filter((c) => c.rows.length > 0).map((c) => `${c.at}: ${c.rows.length} rows over ${c.wouldMeet.join(', ')}`)).toEqual([]);
    // As the files are carried no hand is lapped now: clause 8 holds it, since the pick steps' wider plate is drawn narrower (clause 9).
    // What lapped before was that plate and its words, on no hand of the choice itself: were a hand lapped again, these two say by what and where.
    expect([...new Set(lapped.flatMap((c) => c.wouldMeet))].filter((name) => !TITLE.test(name))).toEqual([]);
    expect(lapped.filter((c) => !PICK_STEP.test(c.at)).map((c) => c.at)).toEqual([]);
  }, RIDES_LOOP_MS);

  it('6. the build is never shown twice (rule 6: "not drawn a second time"): beside a strip that is drawn, and on a hand whose lesson\'s file holds no rows, the rows are the hand\'s own file\'s and no other; no row stands twice', () => {
    const asCarried = taught.filter((c) => c.stripDrawn || c.taught.length === 0);
    expect(asCarried.length).toBeGreaterThan(0);
    expect(asCarried.filter((c) => said(c.rows.map((row) => row.name)) !== said(c.own)).map((c) => c.at)).toEqual([]);
    expect(taught.filter((c) => new Set(c.rows.map((row) => row.name)).size !== c.rows.length).map((c) => c.at)).toEqual([]);
  }, RIDES_LOOP_MS);

  it('7. with no lesson facts of the app every hand shows of the build what its own file carries: no row is laid', () => {
    expect(bare.length).toBeGreaterThan(0);
    expect(bare.filter((c) => said(c.rows.map((row) => row.name)) !== said(c.own)).map((c) => c.at)).toEqual([]);
  }, RIDES_LOOP_MS);

  it('8. no hand that draws no strip under a plate shows nothing of the build for its own title\'s sake: no row of its lesson\'s file would meet a piece the hand shows', () => {
    expect(lapped.map((c) => `${c.at}: ${c.wouldMeet.join(', ')}`)).toEqual([]);
  }, RIDES_LOOP_MS);

  it('9. a title\'s plate that would lie over a row is drawn narrower about its own middle, clear of the rows by the rows\' own gap and no narrower; its word keeps its room\'s edges and its middle and is as much smaller as its room; nothing else of the title moves, and a plate that lies over no row is as it was', () => {
    const asWas = new Map(bare.map((c) => [c.hand, c.title]));
    const piece = (list: readonly LayoutElement[], name: string): LayoutElement | undefined => list.find((el) => el.name === name);
    const faults: string[] = [];
    let narrowed = 0;
    for (const c of taught.filter((t) => t.strip && !t.stripDrawn && t.rows.length > 0)) {
      const was = asWas.get(c.hand) ?? [];
      const [plate, before] = [piece(c.title, PLATE)?.box, piece(was, PLATE)?.box];
      if (plate === undefined || before === undefined) continue;
      const rows = c.rows.map((row) => row.box!);
      const lay = rows.some((row) => meet(row, before));
      if (said(plate) === said(before)) {
        if (lay) faults.push(`${c.at}: the plate lies over a row and is as it was`);
        if (said(c.title) !== said(was)) faults.push(`${c.at}: the plate is as it was and the title is not`);
        continue;
      }
      narrowed += 1;
      if (!lay) faults.push(`${c.at}: the plate lay over no row and is ${said(plate)}, was ${said(before)}`);
      if (!near(plate[X]! + plate[W]! / HALVES, before[X]! + before[W]! / HALVES) || plate[Y] !== before[Y] || plate[H] !== before[H] || !(plate[W]! < before[W]!)) faults.push(`${c.at}: the plate is ${said(plate)}, was ${said(before)}: narrower about its own middle and nothing else`);
      // The rows' own gap: the least way from a slot to the next of its row.
      const gap = Math.min(...rows.flatMap((a) => rows.filter((b) => b[Y] === a[Y] && b[X]! > a[X]!).map((b) => b[X]! - a[X]! - a[W]!)));
      const beside = rows.filter((row) => row[Y]! < plate[Y]! + plate[H]! && plate[Y]! < row[Y]! + row[H]!);
      const clear = Math.min(...beside.map((row) => Math.max(plate[X]! - row[X]! - row[W]!, row[X]! - plate[X]! - plate[W]!)));
      if (!(gap > 0) || !near(clear, gap)) faults.push(`${c.at}: the plate stands ${clear} from the nearest row, the rows ${gap} apart`);
      const [word, wordWas] = [piece(c.title, WORD), piece(was, WORD)];
      if (word?.box === undefined || wordWas?.box === undefined) { faults.push(`${c.at}: the title holds no word`); continue; }
      const [room, roomWas] = [word.box, wordWas.box];
      const share = room[W]! / roomWas[W]!;
      if (!near(room[X]! - plate[X]!, roomWas[X]! - before[X]!) || !near(plate[X]! + plate[W]! - room[X]! - room[W]!, before[X]! + before[W]! - roomWas[X]! - roomWas[W]!)) faults.push(`${c.at}: the word's room is ${said(room)} on ${said(plate)}, was ${said(roomWas)} on ${said(before)}: not as far from the plate's edges`);
      if (!near(room[Y]! + room[H]! / HALVES, roomWas[Y]! + roomWas[H]! / HALVES) || !near(room[H]!, roomWas[H]! * share)) faults.push(`${c.at}: the word's room is ${said(room)}, was ${said(roomWas)}: not about its own middle, as much lower as it is narrower`);
      if (typeof word.size !== 'number' || typeof wordWas.size !== 'number' || !near(word.size, wordWas.size * share)) faults.push(`${c.at}: the word is set at ${word.size}, was ${wordWas.size}, its room ${share} of what it was`);
      if (said({ ...word, box: null, size: null }) !== said({ ...wordWas, box: null, size: null })) faults.push(`${c.at}: the word says another thing than it did`);
      const others = (list: readonly LayoutElement[]): string => said(list.filter((el) => el.name !== PLATE && el.name !== WORD));
      if (others(c.title) !== others(was) || said({ ...piece(c.title, PLATE), box: null }) !== said({ ...piece(was, PLATE), box: null })) faults.push(`${c.at}: more of the title than the plate's and the word's room moved`);
    }
    expect(faults).toEqual([]);
    expect(narrowed).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
