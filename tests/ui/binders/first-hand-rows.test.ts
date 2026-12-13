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
//   7. with no lesson facts of the app every hand is as it was.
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
  family: string;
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
    family: of.family,
    own: of.file.elements.filter((el) => ROW.test(el.name)).map((el) => el.name),
    rows,
    strip: strip !== undefined,
    stripDrawn: strip !== undefined && strip.hidden !== true && holder?.hidden !== true,
    taught,
    hud,
    met: meets(rows),
    wouldMeet: meets(taught),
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
    expect(taught.filter((c) => c.met.length > 0).map((c) => `${c.at}: ${c.met.join(', ')}`)).toEqual([]);
    expect(lapped.filter((c) => c.rows.length > 0).map((c) => `${c.at}: ${c.rows.length} rows over ${c.wouldMeet.join(', ')}`)).toEqual([]);
    // KNOWN, as the files are carried: what laps is a pick step's wider plate and its words, on no hand of the choice itself.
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
});
