// THE FIRST HAND'S LESSONS STAND IN EVERY WINDOW AT EVERY TEXT SIZE, AND THE HAND STARTS LOWER UNDER THEM
// (row O2673 of the keeper's list; the order of its owner, the screens and app builder, Dec 10, 2026, 10:47 AM
// MT: "THE FAILING TEST FIRST, a commit alone: your 6:28 table made a test: on a first ride, each window at
// each Text size, the first card's plate is laid on the first hand and the tools' plate on the first or the
// second hand, each at its file's own place, on no card and no button; and the first card's badges begin no
// nearer the plate than in that window at Text 100. Red today in 4 of 12 and 10 of 12.").
//
// THE RULING it holds (the lead's, as the owner gives it: research/round7/compose/KNOWN-ITEMS.md l.89): "The
// Level up's hand starts its first card lower when a lesson stands over it, so that the badges begin no nearer
// to the plate than at 100% (6 pt on the upright phone); the room is, in the Level up writer's words, `taken
// from the pictures before the air over the tools`; the lesson's plate does not move or shrink". The same
// line reads the room at 100% from the lessons' own file ("where 100% has 6 pt on the upright phone and 15.5 pt
// on the sideways phone": src/ui/layouts/teach_captions/teach_first_hand_upright_phone.json and
// teach_first_hand_sideways_phone.json hold those two rooms between the plate's foot and the highest tag of
// the hand under it), and so does this file.
// THE PLAN (game-plan/SCREENS-run.md, Screen 15): l.889, (2) the first card's lesson "on the first level-up
// hand"; l.907, the tools' lesson "stands on the first hand only where the shape at that Text size holds both
// lessons ...; elsewhere it stands on the second hand"; l.908, the plate "covers no card or button".
//
// WHAT IS HELD HERE, on the app's core at each window of the showcase and each Text size, a first ride from the
// Title ridden to its first hand and its second, the page read as it is composed (`composed(core)`):
//  1. THE FIRST CARD'S PLATE STANDS ON THE FIRST HAND, in every window at every Text size: the plate of the
//     lessons' file of that family and size, with the lesson's words on it, at the file's own place.
//  2. THE TOOLS' PLATE STANDS ON THE FIRST HAND OR THE SECOND: on the first where the first hand's file of the
//     lessons holds it, else on the second, whose file then holds it; at the file's own place.
//  3. ON NO CARD AND NO BUTTON: no lesson plate of either hand meets the drawn box of a control.
//  4. THE HAND STARTS NO NEARER THE PLATE THAN AT TEXT 100: where a lesson plate stands over the cards of a
//     hand, the room from the plate's foot to where the cards begin (their highest tag) is no less than the
//     room the lessons' file of that hand holds in this window at Text 100, in the files' own unit.
//  5. THE TABLE: one row a window and a Text size is printed, the red's and the cure's alike (the hand-in's
//     "12-row table before and after").
// WHERE A PLACE IS READ FROM: the page's unit is read from a tool of the hand (a tool does not move: the room
// is "taken from the pictures before the air over the tools"), the plate's place from the lessons' file, the
// room at Text 100 from the lessons' file at the first Text size. No box, no room and no list of windows is
// typed; no number of the game is typed here.
// NOT HELD HERE: what the account has seen (tests/app/first-hand-lesson.test.ts; it waits on the app's lines of
// src/app/core.ts, the scaffold builder's). Nothing in this file reads `lessonsSeen`.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import type { HandOverlay } from '../../src/sim/contract/index';
import { handCards, handTools } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, holdsLesson, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { pctOf } from '../../src/ui/chest-extras';
import { hasLayout } from '../../src/ui/layouts';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES as NAMED, composed, handLimit, layoutFile, makeCore } from './helpers';

/** The windows of the showcase (its list holds a note beside them). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The screen whose files carry the lessons' plates. */
const LESSONS = screens[0];
const RIDE = 'menu.title.ride';
/** The first card of a hand, as the page names its press. */
const PICK = 'card:0';
/** The kit's part a lesson plate is drawn with, read from a file of the lessons (no name of it is typed here). */
const PLATE = platesOf(layoutFile(LESSONS, HAND_MOMENTS.first, FAMILIES[0], textScales()[0]!).elements)[0]!.plate.part!;
/** Less than this of a file's unit is the rounding of the page's sums, not a plate that moved or a room that shrank. Not a value of the game. */
const HAIR = 1 / 2;
const [X, Y, W, H] = [0, 1, 2, 3] as const;

/** The hand that stands open, or null. */
function handOf(core: Core): HandOverlay | null {
  const overlay = core.state()?.run.overlay ?? null;
  return overlay !== null && overlay.kind === 'hand' ? overlay : null;
}
/** Steps until `done` says so; throws past the limit. */
function until(core: Core, done: () => boolean, what: string): void {
  for (let n = 0; n < handLimit(); n += 1) { if (done()) return; core.step(); }
  throw new Error(`${what}: not in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
}
/** Whether the hand that stands takes a press (the rules' gate is open, and the app's where it counts the Level Up moment). */
function takesPress(core: Core, hand: HandOverlay): boolean {
  const moment = core.ui().handMoment ?? null;
  return core.state()!.run.gateTick >= hand.inputFrom && (moment === null || moment.name === 'rest');
}
/** To a hand later than `after`, on the step it takes a press. */
function toHand(core: Core, after: number): HandOverlay {
  until(core, () => { const hand = handOf(core); return hand !== null && hand.handNo > after && takesPress(core, hand); }, `a hand after hand ${after} takes a press`);
  return handOf(core)!;
}
/** On to the step this hand stands no longer, by a press of its first card. */
function close(core: Core): void {
  const no = handOf(core)!.handNo;
  expect(core.act(PICK), `the press of the first card of hand ${no}`).toBe('input');
  until(core, () => handOf(core)?.handNo !== no, `hand ${no} is gone`);
}

/** The Text size the store holds, as the files name it. */
const scaleOf = (core: Core): number => textScales().find((s) => pctOf(s) === core.store.textSizePct()) ?? textScales()[0]!;
/** The window's file of a moment of the lessons at a Text size, or null where the build holds none. */
function lessonsFile(core: Core, moment: string, scale: number): LayoutFile | null {
  const family = core.layout().family;
  return hasLayout(LESSONS, moment, family, pctOf(scale)) ? layoutFile(LESSONS, moment, family, scale) : null;
}
/** The plate of a lesson in a file of the lessons: its box, or null where the file holds none. */
function plateBox(file: LayoutFile | null, key: string): readonly number[] | null {
  if (file === null) return null;
  return platesOf(file.elements).find((p) => p.lines.some((line) => line.text_key === key))?.plate.box ?? null;
}
/** Where the cards of a file begin: the highest part of any card of it, its tags over its edge among them. */
function cardsBegin(file: LayoutFile): number {
  const tops = handCards(file.elements).map((card: LayoutElement) => card.box![Y]! + Math.min(0, ...(card.children ?? []).flatMap((kid) => (kid.box === undefined || kid.hidden === true ? [] : [kid.box[Y]!]))));
  return Math.min(...tops);
}
/**
 * The room a file of the lessons holds between the foot of the plate that stands over its cards and where its
 * cards begin; null where no plate of it stands over its cards (a plate over the tools, or no plate).
 */
function roomIn(file: LayoutFile | null): number | null {
  if (file === null) return null;
  const begin = cardsBegin(file);
  const over = platesOf(file.elements).map((p) => p.plate.box!).filter((box) => box[Y]! < begin);
  return over.length === 0 ? null : begin - Math.max(...over.map((box) => box[Y]! + box[H]!));
}

/** A lesson plate on the page: its drawn box and the lessons whose words stand on it. */
interface Stood { rect: Rect; keys: string[] }
/** One look at a hand of the page. */
interface Look {
  hand: number;
  /** The lesson plates the page shows. */
  plates: Stood[];
  /** Whether a lesson plate meets the drawn box of a control. */
  covers: boolean;
  /** Where the page's cards begin: the highest drawn part of a card, its tags among them. */
  begin: number;
  /** A box of a file of this window, where the page would draw it: by the page's unit, read from a tool of the hand as carried. */
  placed(box: readonly number[]): Rect;
  /** How many of the page's pixels a unit of the files is. */
  unit: number;
}
const laps = (a: Rect, b: Rect): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const within = (inner: Rect, outer: Rect): boolean => inner.x + inner.width / 2 >= outer.x && inner.x + inner.width / 2 <= outer.x + outer.width && inner.y + inner.height / 2 >= outer.y && inner.y + inner.height / 2 <= outer.y + outer.height;
function look(core: Core): Look {
  const page = composed(core);
  const rects = page.items.flatMap((item) => (item.kind === 'rect' && item.piece?.part === PLATE && item.alpha > 0 ? [item.rect] : []));
  const said = page.items.flatMap((item) => (item.kind === 'text' && item.alpha > 0 ? [{ rect: item.rect, text: item.text.replace(/\s+/g, ' ').trim() }] : []));
  const plates = rects.map((rect) => ({ rect, keys: [FIRST_CARD, CARD_TOOLS].filter((key) => said.some((line) => line.text === words(key) && within(line.rect, rect))) }));
  const cards = page.controls.filter((control) => control.id.split(':')[0] === PICK.split(':')[0]);
  const begin = Math.min(...cards.map((card) => Math.min(card.drawn.y, ...card.over.map((item) => item.rect.y))));
  // The page's unit and where the files' own corner lies on it: from a tool of the hand's file as carried, which the binder does not move.
  const screen = core.screen();
  const tool = handTools(layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, scaleOf(core)).elements).find((el) => page.controls.some((control) => control.name === el.name))!;
  const drawn = page.controls.find((control) => control.name === tool.name)!.drawn;
  const unit = drawn.width / tool.box![W]!;
  const [left, top] = [drawn.x - tool.box![X]! * unit, drawn.y - tool.box![Y]! * unit];
  const placed = (box: readonly number[]): Rect => ({ x: left + box[X]! * unit, y: top + box[Y]! * unit, width: box[W]! * unit, height: box[H]! * unit });
  return { hand: handOf(core)!.handNo, plates, covers: plates.some((plate) => page.controls.some((control) => laps(plate.rect, control.drawn))), begin, placed, unit };
}
/** The plate of the page that holds a lesson's words, or null. */
const stood = (at: Look, key: string): Stood | null => at.plates.find((plate) => plate.keys.includes(key)) ?? null;
/** How far a drawn box lies from where a file's box would be drawn, in the files' unit: the most of its four sides. */
function off(at: Look, rect: Rect, box: readonly number[]): number {
  const want = at.placed(box);
  return Math.max(Math.abs(rect.x - want.x), Math.abs(rect.y - want.y), Math.abs(rect.width - want.width), Math.abs(rect.height - want.height)) / at.unit;
}
/** The room of the page between the foot of the plate that stands over its cards and where its cards begin, in the files' unit; null where no plate stands over them. */
function roomOn(at: Look): number | null {
  const over = at.plates.filter((plate) => plate.rect.y < at.begin);
  return over.length === 0 ? null : (at.begin - Math.max(...over.map((plate) => plate.rect.y + plate.rect.height))) / at.unit;
}

/** What a first ride told of its first two hands. */
interface Told {
  /** The files of the lessons of this window: of each hand at the Text size ridden, and at the first Text size. */
  files: { first: LayoutFile | null; second: LayoutFile | null; firstAtFirst: LayoutFile | null; secondAtFirst: LayoutFile | null };
  first: Look; second: Look;
}
function tell(window: string, scale: number): Told {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  const base = textScales()[0]!;
  const files = { first: lessonsFile(core, HAND_MOMENTS.first, scale), second: lessonsFile(core, HAND_MOMENTS.second, scale), firstAtFirst: lessonsFile(core, HAND_MOMENTS.first, base), secondAtFirst: lessonsFile(core, HAND_MOMENTS.second, base) };
  const opened = toHand(core, FIRST - 1);
  expect(opened.handNo, 'the first hand of the run').toBe(FIRST);
  const first = look(core);
  close(core);
  toHand(core, opened.handNo);
  return { files, first, second: look(core) };
}
/** Each ride is ridden once and read by every test of its window and Text size. */
const rides = new Map<string, Told>();
function told(window: string, scale: number): Told {
  const name = `${window} ${scale}`;
  if (!rides.has(name)) rides.set(name, tell(window, scale));
  return rides.get(name)!;
}
/** Whether a file of the lessons holds a lesson's plate. */
const holds = (file: LayoutFile | null, key: string): boolean => file !== null && holdsLesson(file.elements, key);
/** A room in the files' unit, for a message and the table. */
const told2 = (room: number | null): string => (room === null ? 'none' : String(Math.round(room / HAIR) * HAIR));

describe('the first hand\'s lessons stand in every window at every Text size, the hand lower under them (O2673; KNOWN-ITEMS l.89; Screen 15 (2), l.907, l.908)', () => {
  for (const window of WINDOW_NAMES) for (const scale of textScales()) {
    describe(`${window} at ${scale}`, () => {
      it('1. the first card\'s plate stands on the first hand, with its words, at its file\'s own place', () => {
        const { files, first } = told(window, scale);
        const box = plateBox(files.first, FIRST_CARD);
        expect(box, 'the lessons\' file of the first hand holds the first card\'s plate in this window at this Text size').not.toBeNull();
        const plate = stood(first, FIRST_CARD);
        expect(plate, `"${words(FIRST_CARD)}" stands on a lesson plate of the first hand`).not.toBeNull();
        expect(off(first, plate!.rect, box!), 'the plate lies where its file lays it and is as large (in the files\' unit)').toBeLessThan(HAIR);
      }, RIDES_LOOP_MS);

      it('2. the tools\' plate stands on the first hand where the first hand\'s file holds it, else on the second, at its file\'s own place', () => {
        const { files, first, second } = told(window, scale);
        const onFirst = holds(files.first, CARD_TOOLS);
        expect(onFirst || holds(files.second, CARD_TOOLS), 'the lessons\' files of this window at this Text size hold the tools\' plate for one of the two hands').toBe(true);
        const [at, file, name] = onFirst ? [first, files.first, 'first'] as const : [second, files.second, 'second'] as const;
        const plate = stood(at, CARD_TOOLS);
        expect(plate, `"${words(CARD_TOOLS)}" stands on a lesson plate of the ${name} hand, whose file holds it`).not.toBeNull();
        expect(off(at, plate!.rect, plateBox(file, CARD_TOOLS)!), 'the plate lies where its file lays it and is as large (in the files\' unit)').toBeLessThan(HAIR);
        if (!onFirst) expect(stood(first, CARD_TOOLS), 'the tools\' words do not stand on a first hand whose file does not hold them').toBeNull();
      }, RIDES_LOOP_MS);

      it('3. on no card and no button: no lesson plate of either hand meets the drawn box of a control (l.908)', () => {
        const { first, second } = told(window, scale);
        expect([first.covers, second.covers], 'a lesson plate meets a control on the first hand, on the second').toEqual([false, false]);
      }, RIDES_LOOP_MS);

      it('4. the hand starts no nearer the plate over it than in this window at Text 100 (KNOWN-ITEMS l.89)', () => {
        const { files, first, second } = told(window, scale);
        for (const [at, atFirst, name] of [[first, files.firstAtFirst, 'first'], [second, files.secondAtFirst, 'second']] as const) {
          const [room, least] = [roomOn(at), roomIn(atFirst)];
          // No plate over this hand's cards (none laid, or the tools' over the tools): no room to hold. Where the
          // file of Text 100 holds no plate over its cards there is no room to read: tests 1 and 3 hold that hand.
          if (room === null || least === null) continue;
          expect(room, `the room from the plate's foot to where the ${name} hand's cards begin is ${told2(room)}; the lessons' file of this window at Text 100 holds ${told2(least)}`).toBeGreaterThanOrEqual(least - HAIR);
        }
      }, RIDES_LOOP_MS);
    });
  }

  it('5. the table: one row a window and a Text size', () => {
    for (const window of WINDOW_NAMES) for (const scale of textScales()) {
      const { files, first, second } = told(window, scale);
      const onFirst = holds(files.first, CARD_TOOLS);
      const tools = onFirst ? first : second;
      const row = [
        `the first card's plate ${stood(first, FIRST_CARD) === null ? 'NOT LAID' : 'laid'}`,
        `the tools' plate due on the ${onFirst ? 'first' : 'second'} hand ${stood(tools, CARD_TOOLS) === null ? 'NOT LAID' : 'laid'}`,
        `meets a control: ${first.covers || second.covers ? 'YES' : 'no'}`,
        `room over the first hand ${told2(roomOn(first))} (Text 100's file ${told2(roomIn(files.firstAtFirst))})`,
        `over the second ${told2(roomOn(second))} (Text 100's file ${told2(roomIn(files.secondAtFirst))})`,
      ];
      console.log(`ROW ${window} ${scale} | ${row.join(' | ')}`);
    }
    expect(rides.size, 'a ride for each window at each Text size').toBe(WINDOW_NAMES.length * textScales().length);
  }, RIDES_LOOP_MS);
});
