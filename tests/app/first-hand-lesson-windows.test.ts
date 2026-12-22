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
//  2. THE TOOLS' PLATE STANDS ON THE FIRST HAND OR THE SECOND, at its file's own place: on the first, beside
//     the first card's, where both keep their room; else on the next hand that holds it (the owner's PICK of
//     Dec 10, 2026, 11:09 AM MT: "where both plates cannot keep their room, THE FIRST CARD'S PLATE STANDS and
//     the tools' goes to the next hand that holds it (l.907)"). Never on a first hand without the first card's.
//  3. ON NO CARD AND NO BUTTON: no lesson plate of either hand meets the drawn box of a control, nor a part of
//     it that stands over its edge (the same PICKS: "\"meets\" COUNTS THE TAGS that stand over a card's edge").
//  4. THE HAND STARTS NO NEARER THE PLATE THAN AT TEXT 100: where a lesson plate stands over the cards of a
//     hand, the room from the plate's foot to where the cards begin (their highest tag) is no less than the
//     room the lessons' file of that hand holds in this window at Text 100, in the files' own unit.
//  5. THE TABLE: one row a window and a Text size is printed, the red's and the cure's alike (the hand-in's
//     "12-row table before and after").
// WHERE A PLACE IS READ FROM: the core's window gives the scale and the origin of the design box. The round
// tools move and change size, so no tool measures a plate. Its place comes from the lessons' file, the room
// at Text 100 from the lessons' file at the first Text size. No box, no room and no list of windows is
// typed; no number of the game is typed here.
// WHAT THE SHIFT CANNOT HOLD (the lead's ruling of Dec 10, 2026, 11:08 AM MT: "the shift alone is built now, as
// far as the air over the tools gives it; the plate neither moves nor shrinks and no picture is made smaller
// for it ... The cells where the line cannot hold by the shift ..., each with its shortfall in points, stay in
// your test as expected fails under ONE row at the keeper that names them"): `OWED` names each cell of a
// clause that is an expected fail (`it.fails`), with its shortfall as MEASURED on the carried files of the
// standard hand (Dec 10, 2026) in the files' unit; each has its row in tests/tools/skips.list.ts. A cell that
// comes to hold fails to fail, and its name is taken out of `OWED` and its row out of the list.
// NOT HELD HERE: what the account has seen (tests/app/first-hand-lesson.test.ts; it waits on the app's lines of
// src/app/core.ts, the scaffold builder's). Nothing in this file reads `lessonsSeen`.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import type { HandOverlay } from '../../src/sim/contract/index';
import { handCards, handTools } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, holdsLesson, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { pctOf } from '../../src/ui/chest-extras';
import { hasLayout } from '../../src/ui/layouts';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { designBox, FAMILIES, textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES as NAMED, composed, handLimit, layoutFile, makeCore } from './helpers';
import { oweHand } from './next-hand';

/** The windows of the showcase (its list holds a note beside them). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The screen whose files carry the lessons' plates. */
const LESSONS = screens[0];
const RIDE = 'menu.title.ride';
/** The first card of a hand, as the page names its press. */
const PICK = 'card:0';
/** The kit's part a lesson plate is drawn with, read from a file of the lessons (no name of it is typed here). */
const PLATE = platesOf(layoutFile(LESSONS, HAND_MOMENTS.first, FAMILIES[0], textScales()[0]!).elements)[0]!.plate.part!;
/**
 * THE EXPECTED FAILS, by clause, each cell as `window scale` and what it is short of. Clause 1: the air under
 * the cards is less than the plate laps them (the cards and their tags), so no shift clears it and nothing is
 * laid; on the sideways phone the tools stand beside the cards and there is no air at all. Clause 4: the first
 * card's plate stands, clear of the cards and their tags, with the whole air used and less room than at Text
 * 100. Clause 2: the tools' plate stands on neither hand: `no plate` where the lessons' file of the second hand
 * holds none for the window at that size (a file the planning must carry), else the points the air is short.
 */
const OWED: Record<number, Record<string, string>> = {
  1: {
    'wide 1.5': 'short by 93 of the room of Text 100 (the plate laps the tags by 57.5, the air is 25)',
    'phoneUpright 1.5': 'short by 65.5 (the plate laps the tags by 99, the air is 39.5)',
    'phoneSideways 1.25': 'short by 22 (the plate laps the tags by 6.5, no air)',
    'phoneSideways 1.5': 'short by 17 (the plate laps the tags by 1.5, no air)',
  },
  2: {
    'wide 1.25': 'no plate in the second hand\'s file; beside the first card\'s the room is short by 112',
    'wide 1.5': 'on the second hand, short by 44',
    'ipad 1.25': 'no plate in the second hand\'s file; beside the first card\'s short by 49.5',
    'phoneUpright 1.25': 'no plate in the second hand\'s file; beside the first card\'s short by 59',
    'phoneUpright 1.5': 'on the second hand, short by 34.5',
    'phoneSideways 1.25': 'no plate in the second hand\'s file; on the first, one plate with the first card\'s, short by 22',
    'phoneSideways 1.5': 'on the second hand, short by 46',
  },
  4: {
    'wide 1.25': 'the room is 21.5 where Text 100 holds 60.5: short by 39',
    'ipad 1.5': 'the room is 18 where Text 100 holds 43.5: short by 25.5',
  },
};
/** A clause's test of a cell: a plain test, or an expected fail named with what it is short of. */
function clause(no: number, cell: string, title: string, body: () => void): void {
  const owed = OWED[no]?.[cell];
  if (owed === undefined) it(title, body, RIDES_LOOP_MS);
  else it.fails(`EXPECTED FAIL O2673 (${no}. ${cell}: ${owed}): ${title}`, body, RIDES_LOOP_MS);
}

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
  page: ReturnType<typeof composed>;
  source: LayoutFile;
  names: string[];
  hand: number;
  /** The lesson plates the page shows. */
  plates: Stood[];
  /** Whether a lesson plate meets the drawn box of a control. */
  covers: boolean;
  /** Where the page's cards begin: the highest drawn part of a card, its tags among them. */
  begin: number;
  /** A box of a file of this window, where the page would draw it: from the window, not from a drawn control. */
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
  const { family, block, pxPerUnit: unit } = core.layout();
  const screen = core.screen();
  const source = layoutFile(screen.id, screen.moment ?? screen.id, family, scaleOf(core));
  const tools = handTools(source.elements);
  expect(tools.some((el) => el.kind === 'tool' && page.controls.some((control) => control.name === el.name)), 'a carried tool stands on the hand').toBe(true);
  expect(cards.length, 'the hand shows cards').toBeGreaterThan(0);
  expect(Number.isFinite(begin), 'the cards have a top').toBe(true);

  // The block begins at the design box, not necessarily at the file's upper left.
  expect(Number.isFinite(unit) && unit > 0, 'the window has a finite positive scale').toBe(true);
  const design = designBox(family);
  const left = block.x - design.x * unit;
  const top = block.y - design.y * unit;
  const placed = (box: readonly number[]): Rect => ({ x: left + box[X]! * unit, y: top + box[Y]! * unit, width: box[W]! * unit, height: box[H]! * unit });
  // A control is its drawn box and its own parts that stand over its edge (a card's tags).
  const taken = page.controls.flatMap((control) => [control.drawn, ...control.over.map((item) => item.rect)]);
  const names = handOf(core)!.cards.map(c => 'card ' + (c.item ?? c.kind));
  return { page, source, names, hand: handOf(core)!.handNo, plates,
    covers: plates.some((plate) => taken.some((rect) => laps(plate.rect, rect))), begin, placed, unit };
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
  // The second hand is owed by the test's hand, not waited for from the fight (./next-hand.ts; lb257, row O3780).
  oweHand(core);
  toHand(core, opened.handNo);
  return { files, first, second: look(core) };
}
// The assisted second hand of tell(), not an earned level or a submission.
import { firstHandLesson, handLessonLaid } from '../../src/ui/binders/first-hand-lesson';

function portraitDeal(seed: number) {
  const core = makeCore('phoneUpright', seed);
  core.setTextSize(100);
  core.act(RIDE);
  expect(toHand(core, FIRST - 1).handNo).toBe(FIRST);
  close(core);
  oweHand(core);
  const hand = toHand(core, FIRST);
  expect([hand.handNo, hand.op, hand.cards.length, core.ui().handMoment ?? null]).toEqual([2, 1, 3, null]);
  expect(firstHandLesson(core.state()!, core.ui())).toMatchObject({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
  return { core, hand };
}

function portraitDraw(core: Core, warmFit: boolean) {
  const at = look(core), { page, placed } = at;
  const standard = layoutFile('level_up', 'hand_standard', 'upright_phone', 1);
  const native = layoutFile(LESSONS, HAND_MOMENTS.second, 'upright_phone', 1);
  expect(at.source).toEqual(standard);
  const rows = handCards((warmFit ? native : standard).elements);
  const cards = page.controls.filter(c => c.id.startsWith('card:'));
  const rects = (part: string) => page.items.flatMap(i => i.kind === 'rect' && i.alpha > 0
    && !i.clip && i.piece?.part === part ? [i.rect] : []);
  expect(cards.map(c => [c.id, c.name, c.drawn, c.hit, c.unseen])).toEqual(rows.map((e, i) => {
    const r = placed(e.box!);
    return ['card:' + i, at.names[i], r, r, false];
  }));
  expect(rects('card.frame.default')).toEqual(rows.map(e => placed(e.box!)));
  expect(rects('well.art')).toEqual(rows.map(e => {
    const b = e.children!.find(k => k.part === 'well.art')!.box!;
    return placed([e.box![X]! + b[X]!, e.box![Y]! + b[Y]!, b[W]!, b[H]!]);
  }));
  const keys = warmFit ? [CARD_TOOLS] : [];
  expect(at.plates).toEqual(warmFit ? [{ rect: placed(plateBox(native, CARD_TOOLS)!), keys }] : []);
  expect(page.items.filter(i => i.kind === 'text' && i.alpha > 0 && i.text === words(CARD_TOOLS))).toHaveLength(keys.length);
  expect(handLessonLaid(core.state()!, core.ui(), core.screen(), core.layout().family, core.store.textSizePct())).toEqual(keys);
  return at;
}

// Widths are a module singleton. Take both cold readings in the same turn;
// this independent iPad deal must not borrow a ride from the matrix below.
function tabletBeforeWidths(): () => void {
  const core = makeCore('ipad', showcase.seed);
  core.setTextSize(100);
  core.act(RIDE);
  const h = toHand(core, FIRST - 1), before = structuredClone(h);
  const state = core.state()!, tick = state.run.gateTick;
  const pair = [FIRST_CARD, CARD_TOOLS];
  const standard = layoutFile('level_up', 'hand_standard', 'ipad', 1);
  const native = layoutFile(LESSONS, HAND_MOMENTS.first, 'ipad', 1);
  const rows = handCards(standard.elements);
  const lower = plateBox(native, CARD_TOOLS)!;
  const toolTop = Math.min(...handTools(standard.elements).filter(e => e.kind === 'tool').map(e => e.box![Y]!));
  const air = toolTop - lower[Y]! - lower[H]!, bottom = lower[Y]! - air;
  expect([h.handNo, h.op, h.cards.length, rows.length, air, bottom]).toEqual([FIRST, 1, 3, 3, 8, 565.5]);
  expect(tick).toBeGreaterThanOrEqual(h.inputFrom);
  expect(h.cards.every(c => c.item && !c.held)).toBe(true);

  function read(warm: boolean) {
    const ui = core.ui();
    expect([core.layout().family, core.store.textSizePct(), ui.lesson?.device, ui.handMode, ui.handMoment ?? null])
      .toEqual(['ipad', 100, 'touch', 'pick', null]);
    expect(firstHandLesson(state, ui)).toMatchObject({ moment: HAND_MOMENTS.first, keys: pair });
    expect(lineMeasure('ink_text') !== null).toBe(warm);
    const at = look(core), { page, placed, unit } = at, { safe } = core.layout();
    expect(lineMeasure('ink_text') !== null).toBe(warm);
    expect(at.source).toEqual(standard);
    const keys = warm ? pair : [FIRST_CARD];
    const plates = keys.map(key => placed(plateBox(native, key)!));
    expect(at.plates).toEqual(plates.map((rect, i) => ({ rect, keys: [keys[i]!] })));
    expect(handLessonLaid(state, ui, core.screen(), 'ipad', 100)).toEqual(keys);
    const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
      && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
    const parts = (part: string) => page.items.flatMap(v => v.kind === 'rect' && v.piece?.part === part
      && v.alpha > 0 && !v.clip && !v.ends && !v.fade && inside(v.rect, safe) ? [v.rect] : []);
    expect(parts(PLATE)).toEqual(plates);
    const studs = parts('plate.lesson.stud');
    expect(studs).toHaveLength(2 * keys.length);
    const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
    for (const [i, key] of pair.entries()) {
      const text = words(key), host = plates[i];
      const ink = page.items.flatMap(v => v.kind === 'text' && (clean(v.text) === text
        || clean((v.told ?? [v.text]).join(' ')) === text) ? [v] : []);
      expect(ink, key).toHaveLength(host ? 1 : 0);
      if (!host) continue;
      const t = ink[0]!;
      expect([t.text, clean((t.told ?? [t.text]).join(' ')), t.sizePx, t.fit ?? 1]).toEqual([text, text, 20 * unit, 1]);
      expect(t.alpha > 0 && t.color.alpha > 0 && !t.clip && !t.ends && !t.fade && inside(t.rect, host)).toBe(true);
      expect(studs.filter(b => inside(b, host) && !laps(b, t.rect))).toHaveLength(2);
      expect(page.items.slice(page.items.indexOf(t) + 1).some(v => v.alpha > 0 && laps(v.rect, t.rect)
        && (v.kind === 'text' ? v.color.alpha > 0 : v.piece || v.art || v.fill?.alpha || v.stroke?.alpha || v.wash || v.glow)),
      key + ' covered').toBe(false);
    }

    const cards = page.controls.filter(c => c.id.startsWith('card:'));
    const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
    const frames = rows.map(e => {
      const [x, y, w, height] = e.box!;
      expect([y, height]).toEqual([313.5, 285]);
      return placed([x!, y!, w!, warm ? bottom - y! : height!]);
    });
    expect(parts('card.frame.default')).toEqual(frames);
    expect(cards.map(c => [c.id, c.name, c.enabled, c.unseen, c.drawn, c.hit])).toEqual(frames.map((r, i) =>
      ['card:' + i, 'card ' + before.cards[i]!.item, true, false, r, r]));
    expect(tools.map(c => c.id)).toEqual(['reroll', 'hold', 'banish', 'skip'].map(k => 'run.card.tool_' + k));
    expect(at.covers).toBe(false);
    expect(roomOn(at)).toBe(56.5);
    const groups = [...plates.map(p => [p]), ...page.controls.map(c => [c.hit, c.drawn, ...c.over.map(v => v.rect)])];
    for (const [i, group] of groups.entries()) for (const box of group) {
      expect(inside(box, safe)).toBe(true);
      expect(groups.slice(i + 1).flat().filter(b => laps(b, box))).toEqual([]);
    }
    const ready = toolTold(state, h);
    for (const [i, k] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
      const c = tools[i]!;
      expect([c.unseen, c.enabled, c.hit, c.drawn.y]).toEqual([false, ready[k] === 'ready', c.drawn, placed([0, toolTop, 0, 0]).y]);
    }
    expect(core.state()).toBe(state);
    expect(state.run.gateTick).toBe(tick);
    expect(handOf(core)).toEqual(before);
    return structuredClone(tools.map(c => [c.id, c.drawn, c.hit, c.enabled]));
  }
  const cold = read(false);
  return () => { expect(read(true)).toEqual(cold); };
}

// First in this module. No await, import or reset between the cold check and draw.
it('O2673 upright 100: the same due hand keeps the standard rows until its widths arrive', async () => {
  const { core, hand } = portraitDeal(showcase.seed);
  const before = structuredClone(hand);
  expect(lineMeasure('ink_text')).toBeNull();
  portraitDraw(core, false);
  const tabletAfterWidths = tabletBeforeWidths();
  await widths();
  expect(lineMeasure('ink_text')).not.toBeNull();
  portraitDraw(core, true);
  expect(handOf(core)).toEqual(before);
  tabletAfterWidths();
}, RIDES_LOOP_MS);

it('O2673 upright 100: a dealt body and partner too tall at full size keep all three standard rows', async () => {
  await widths();
  const native = handCards(layoutFile(LESSONS, HAND_MOMENTS.second, 'upright_phone', 1).elements);
  // Select by the real words alone, never by the decision under test.
  // Body + partner: 4 + 1 needs 75.5 pt; 3 + 2 needs 73.5 pt.
  const measure = lineMeasure('ink_text')!;
  const samples = native.flatMap(e => e.children!);
  const stat = samples.find(e => e.name.endsWith(' stat 1'))!;
  const feet = samples.filter(e => e.text_key?.startsWith('run.card.partner_'));
  const step = Math.min(...feet.map(e => e.box![H]!));
  const footOf = (e: LayoutElement) => e.box![Y]! + e.box![H]!;
  const gaps = native.map(e => {
    const parts = e.children!;
    const bodyEnd = Math.max(...parts.filter(k => / (stat \d+|description)$/.test(k.name)).map(footOf));
    return parts.find(k => k.name.endsWith(' foot rule'))!.box![Y]! - bodyEnd;
  });
  for (let offset = 0; offset < 32; offset++) {
    const { core, hand } = portraitDeal(showcase.seed + offset);
    for (const [i, card] of hand.cards.entries()) {
      if (card.kind !== 'relic' || !card.item || !card.isNew) continue;
      const partner = partnerLine(card.kind, card.item);
      if (!partner) continue;
      const body = bodyLines(card.kind, card.item, card.rank, core.state()!.meta.level.land).map(l => words(l.key, l.vars));
      const last = words(partner.key, partner.vars);
      const sample = feet.find(e => Object.keys(e.vars!).length === Object.keys(partner.vars).length)!;
      const minimum = (s: string, e: LayoutElement) => measure(s, e.size!) > e.box![W]! ? 2 : 1;
      const need = body.reduce((n, s) => n + minimum(s, stat) * stat.box![H]!, 0) + minimum(last, sample) * step;
      const kids = native[i]!.children!;
      const top = kids.find(e => / (stat \d+|description)$/.test(e.name))!.box![Y]!;
      const rule = kids.find(e => e.name.endsWith(' foot rule'))!.box![Y]!;
      const first = kids.find(e => / foot \d+$/.test(e.name))!.box![Y]!;
      const room = footOf(feet[i]!) - top - Math.min(...gaps) - (first - rule);
      if (need <= room) continue;
      expect(room).toBe([73, 68, 75][i]);
      expect(need, card.item).toBeGreaterThan(room);
      // The stock binder can already reduce text (even 75.5 exceeds the
      // third stock row's 75). Require its intact fallback and no lesson
      // candidate, not a new size rule or a claim about submission credit.
      const at = portraitDraw(core, false);
      const r = at.page.controls.find(c => c.id === 'card:' + i)!.drawn;
      const ink = at.page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 && t.sizePx > 0
        && !t.clip && !t.fade && !t.ends && t.rect.x >= r.x && t.rect.y >= r.y
        && t.rect.x + t.rect.width <= r.x + r.width && t.rect.y + t.rect.height <= r.y + r.height ? [t] : []);
      const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
      for (const s of [...body, last]) {
        const matches = ink.filter(t => t.text === s);
        expect(matches, card.item + ' ' + s).toHaveLength(1);
        const t = matches[0]!, rows = t.told ?? [t.text];
        expect(rows.length).toBeLessThanOrEqual(t.lines);
        expect(clean(rows.join(' '))).toBe(clean(s));
      }
      return;
    }
  }
  throw new Error('No genuine over-budget second hand in the bounded seed sample');
}, RIDES_LOOP_MS);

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
      const cell = `${window} ${scale}`;
      // Keep the measured iPad H1 and upright H2 rides warm even when run in isolation.
      if (cell === 'phoneUpright 1' || cell === 'ipad 1') beforeAll(() => widths());
      clause(1, cell, '1. the first card\'s plate stands on the first hand, with its words, at its file\'s own place', () => {
        const { files, first } = told(window, scale);
        const box = plateBox(files.first, FIRST_CARD);
        expect(box, 'the lessons\' file of the first hand holds the first card\'s plate in this window at this Text size').not.toBeNull();
        const plate = stood(first, FIRST_CARD);
        expect(plate, `"${words(FIRST_CARD)}" stands on a lesson plate of the first hand`).not.toBeNull();
        expect(off(first, plate!.rect, box!), 'the plate lies where its file lays it and is as large (in the files\' unit)').toBeLessThan(HAIR);
      });

      clause(2, cell, '2. the tools\' plate stands on the first hand beside the first card\'s, else on the second, at its file\'s own place', () => {
        const { files, first, second } = told(window, scale);
        const onFirst = stood(first, CARD_TOOLS);
        const [at, file, name] = onFirst !== null ? [first, files.first, 'first'] as const : [second, files.second, 'second'] as const;
        const plate = stood(at, CARD_TOOLS);
        expect(plate, `"${words(CARD_TOOLS)}" stands on a lesson plate of the first hand or of the second (the first hand's file ${holds(files.first, CARD_TOOLS) ? 'holds' : 'does not hold'} the tools' plate, the second's ${holds(files.second, CARD_TOOLS) ? 'holds' : 'does not hold'} it)`).not.toBeNull();
        expect(holds(file, CARD_TOOLS), `the lessons' file of the ${name} hand holds the tools' plate`).toBe(true);
        expect(off(at, plate!.rect, plateBox(file, CARD_TOOLS)!), 'the plate lies where its file lays it and is as large (in the files\' unit)').toBeLessThan(HAIR);
        if (onFirst !== null) expect(stood(first, FIRST_CARD), 'the tools\' words stand on no first hand without the first card\'s').not.toBeNull();
      });

      clause(3, cell, '3. on no card and no button: no lesson plate of either hand meets a control or a tag over its edge (l.908)', () => {
        const { first, second } = told(window, scale);
        expect([first.covers, second.covers], 'a lesson plate meets a control on the first hand, on the second').toEqual([false, false]);
      });

      clause(4, cell, '4. the hand starts no nearer the plate over it than in this window at Text 100 (KNOWN-ITEMS l.89)', () => {
        const { files, first, second } = told(window, scale);
        for (const [at, atFirst, name] of [[first, files.firstAtFirst, 'first'], [second, files.secondAtFirst, 'second']] as const) {
          const [room, least] = [roomOn(at), roomIn(atFirst)];
          // No plate over this hand's cards (none laid, or the tools' over the tools): no room to hold. Where the
          // file of Text 100 holds no plate over its cards there is no room to read: tests 1 and 3 hold that hand.
          if (room === null || least === null) continue;
          expect(room, `the room from the plate's foot to where the ${name} hand's cards begin is ${told2(room)}; the lessons' file of this window at Text 100 holds ${told2(least)}`).toBeGreaterThanOrEqual(least - HAIR);
        }
      });
    });
  }

  it('5. the table: one row a window and a Text size', async () => {
    for (const window of WINDOW_NAMES) for (const scale of textScales()) {
      if ((window === 'phoneUpright' || window === 'ipad') && scale === 1) await widths();
      const { files, first, second } = told(window, scale);
      const onFirst = stood(first, CARD_TOOLS) !== null;
      const tools = onFirst ? first : second;
      const row = [
        `the first card's plate ${stood(first, FIRST_CARD) === null ? 'NOT LAID' : 'laid'}`,
        `the tools' plate ${stood(tools, CARD_TOOLS) === null ? `NOT LAID on either hand (the first hand's file ${holds(files.first, CARD_TOOLS) ? 'holds' : 'does not hold'} it, the second's ${holds(files.second, CARD_TOOLS) ? 'holds' : 'does not hold'} it)` : `laid on the ${onFirst ? 'first' : 'second'} hand`}`,
        `meets a control: ${first.covers || second.covers ? 'YES' : 'no'}`,
        `room over the first hand ${told2(roomOn(first))} (Text 100's file ${told2(roomIn(files.firstAtFirst))})`,
        `over the second ${told2(roomOn(second))} (Text 100's file ${told2(roomIn(files.secondAtFirst))})`,
      ];
      console.log(`ROW ${window} ${scale} | ${row.join(' | ')}`);
    }
    expect(rides.size, 'a ride for each window at each Text size').toBe(WINDOW_NAMES.length * textScales().length);
  }, RIDES_LOOP_MS);
});

// Ordinary composition only. Never infer a receipt from a plate. Observe before
// consulting OWED. This checks draw commands, not raster ink or legibility.
it('O2673 ordinary draws: only the recorded physical shortfalls remain', async () => {
  type Reasons = Record<string, [string, ...number[]]>;
  const found: Reasons = {};
  const foot = (b: readonly number[]) => b[Y]! + b[H]!;
  const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
  const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  for (const window of WINDOW_NAMES) for (const scale of textScales()) {
    const cell = window + ' ' + scale;
    if (cell === 'phoneUpright 1' || cell === 'ipad 1') await widths();
    const { first, second, files } = told(window, scale);
    expect([first.hand, second.hand], cell).toEqual([FIRST, FIRST + 1]);
    const pair = [FIRST_CARD, CARD_TOOLS];
    const authored = (f: LayoutFile) => platesOf(f.elements).flatMap(p => p.lines.map(l => l.text_key));
    expect([...authored(files.first!), ...authored(files.second!)], cell).toEqual(pair);
    expect(holds(files.first, FIRST_CARD), cell).toBe(true);
    expect(stood(first, CARD_TOOLS) && !stood(first, FIRST_CARD), cell).not.toBe(true);
    for (const [at, file, base] of [[first, files.first!, files.firstAtFirst!],
      [second, files.second!, files.secondAtFirst!]] as const) {
      const { source, page, plates } = at, why = cell + ' H' + at.hand;
      expect([source.shape, source.text_scale, base.shape, base.text_scale], why)
        .toEqual([file.shape, scale, file.shape, textScales()[0]]);
      const rows = handCards(source.elements), tools = handTools(source.elements).filter(e => e.kind === 'tool');
      // handPane: one extra hit repeats the open first choice on these three carriers.
      const pane = (source.shape === 'ipad' && pctOf(scale) === 150)
        || (source.shape === 'sideways_phone' && [125, 150].includes(pctOf(scale)));
      const cards = page.controls.filter(c => c.id.startsWith('card:'));
      const expected = at.names.map((name, i) => ['card:' + i, name]);
      expect(expected, why).toHaveLength(rows.length);
      if (pane) expected.push([PICK, 'card pane']);
      expect(cards.map(c => [c.id, c.name, c.unseen]), why).toEqual(expected.map(e => [...e, false]));
      expect(page.controls.filter(c => c.id.startsWith('run.card.tool_')).map(c => [c.id, c.name, c.unseen]), why)
        .toEqual(tools.map(e => ['run.card.tool_' + e.name.slice('tool '.length), e.name, false]));
      expect(at.covers, why).toBe(false);
      const pieces = (...ids: string[]) => page.items.flatMap(i => i.kind === 'rect' && i.alpha > 0
        && i.piece && ids.includes(i.piece.part) ? [i.rect] : []);
      const bars = ['bar.health.track', 'bar.xp.track', 'plate.level', 'button.iconbox.pause'];
      for (const id of bars) expect(pieces(id), why + ' ' + id)
        .toHaveLength(source.elements.filter(e => !e.hidden && e.part === id).length);
      // A nested build strip retires under a lesson. Pinned HUD slots are not that strip.
      const rack = source.elements.find(e => e.name === 'build strip' || e.name === 'build strip panel');
      const strip = rack?.name === 'build strip' ? rack : rack?.children?.find(e => e.name === 'build strip');
      const buried = rack?.box && plates.some(p => laps(p.rect, at.placed(rack.box!)));
      const slots = pieces('slot.hud', 'slot.hud.final');
      expect(slots, why + ' equipment').toHaveLength(source.elements.filter(e => !e.hidden && e.part === 'slot.hud').length
        + (buried ? 0 : strip?.children?.filter(e => e.part === 'slot').length ?? 0));
      const hud = [...slots, ...pieces(...bars)];
      for (const r of hud) expect(Number.isFinite(r.x + r.y + r.width + r.height)
        && r.width > 0 && r.height > 0, why + ' HUD').toBe(true);
      const texts = (key: string) => page.items.flatMap(i => i.kind === 'text' && i.alpha > 0
        && clean(i.text) === clean(words(key)) ? [i] : []);
      expect(texts('run.card.title').filter(t => t.color.alpha > 0 && t.sizePx > 0), why).toHaveLength(1);
      const shown = plates.flatMap(p => p.keys);
      expect(plates.length, why).toBe(platesOf(file.elements).filter(p => p.lines.some(l => shown.includes(l.text_key!))).length);
      for (const p of plates) {
        expect(p.keys.length, why).toBeGreaterThan(0);
        expect(hud.filter(r => laps(p.rect, r)), why).toEqual([]);
      }
      for (const key of pair) {
        const host = stood(at, key), labels = texts(key);
        expect(labels, why + ' ' + key).toHaveLength(host ? 1 : 0);
        if (!host) continue;
        const t = labels[0]!;
        expect(shown.filter(k => k === key), why).toHaveLength(1);
        expect(off(at, host.rect, plateBox(file, key)!), why).toBeLessThan(HAIR);
        expect(t.color.alpha > 0 && t.sizePx > 0 && t.rect.width > 0 && t.rect.height > 0
          && !t.fade && !t.ends && inside(t.rect, host.rect)
          && (!t.clip || inside(t.rect, t.clip)) && (t.told?.length ?? 1) <= t.lines, why).toBe(true);
        expect(clean((t.told ?? [t.text]).join(' ')), why).toBe(clean(words(key)));
      }
      // Infer the required translation from the hosts present on this draw.
      // No host: no shift. Only the carried tool row sets the available air.
      const top = cardsBegin(source), end = Math.max(...rows.map(e => foot(e.box!)));
      const below = tools.map(e => e.box![Y]!).filter(y => y >= end);
      const air = below.length ? Math.min(...below) - end : 0;
      const mark = cardsBegin(file), upper = plateBox(file, FIRST_CARD), tool = plateBox(file, CARD_TOOLS);
      const least = roomIn(base), room = roomOn(at);
      const above = upper ?? (tool && tool[Y]! < mark ? tool : null);
      if (above && (least === null || !Number.isFinite(least))) throw new Error(why + ' missing Text 100 room');
      const ask = above && least !== null ? foot(above) + least - top : null;
      const high = above && stood(at, upper ? FIRST_CARD : CARD_TOOLS);
      const low = tool && tool !== above && stood(at, CARD_TOOLS) ? tool : null;
      // Only this lower plate uses the lesson's own three rows. Keep the
      // shift-only counterfactual against the standard hand, not the cure.
      const native = at === second && cell === 'phoneUpright 1';
      let rowEnd = end;
      if (native) {
        if (!low || above) throw new Error(why + ' missing lower tools lesson');
        expect(mark, why).toBe(top);
        expect(end - low[Y]!, why + ' short by shift alone').toBe(46);
        rowEnd = Math.max(...handCards(file.elements).map(e => foot(e.box!)));
        expect(rowEnd, why).toBeLessThan(low[Y]!);
      }
      const origin = at.placed([0, 0, 0, 0]).y;
      const units = (y: number) => (y - origin) / at.unit;
      // Only roundoff of pixel conversion and sums, never a new layout allowance.
      const epsilon = 8 * Number.EPSILON * Math.max(1, end, Math.abs(origin / at.unit));
      const near = (a: number, b: number) => expect(Math.abs(a - b), why + ': ' + a + ' vs ' + b)
        .toBeLessThanOrEqual(epsilon);
      const primary = cards.slice(0, rows.length);
      const badges = primary.flatMap(c => c.over.flatMap(i => i.kind === 'rect' && i.alpha > 0
        && (i.piece?.part === 'pill.dark.plain' || i.piece?.part === 'ribbon.card')
        && i.rect.y < c.drawn.y && laps(i.rect, c.drawn) && page.items.includes(i) ? [i.rect] : []));
      const crest = Math.min(...badges.map(b => b.y));
      const bottom = Math.max(...primary.map(c => c.drawn.y + c.drawn.height));
      for (const [i, c] of primary.entries()) expect(pieces(rows[i]!.part!), why).toContainEqual(c.drawn);
      // H15 keeps the standard heads in place. Price the old shift before
      // measuring the shorter rows between the two native lesson plates.
      if (at === first && cell === 'ipad 1') {
        const lower = stood(at, CARD_TOOLS);
        if (!upper || !high || !low || !lower || ask === null || least === null)
          throw new Error(why + ' missing native pair');
        expect(source, why).toEqual(layoutFile('level_up', 'hand_standard', 'ipad', scale));
        expect(plates, why).toHaveLength(2);
        expect(high.rect, why).toEqual(at.placed(upper));
        expect(lower.rect, why).toEqual(at.placed(low));
        expect(primary, why).toHaveLength(3);
        expect(tools, why).toHaveLength(4);
        const floor = Math.min(...tools.map(e => e.box![Y]!));
        const margin = floor - foot(low);
        expect(ask - Math.min(air, low[Y]! - end), why + ' short by shift alone').toBe(12);
        expect(margin, why).toBe(8);
        rowEnd = low[Y]! - margin;
        expect(rowEnd, why).toBeLessThan(end);
        const gap = units(crest) - units(high.rect.y + high.rect.height);
        expect(gap, why).toBeGreaterThanOrEqual(least);
        const buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
        for (const [i, c] of buttons.entries()) {
          near(units(c.drawn.y), tools[i]!.box![Y]!);
          near((c.drawn.y - lower.rect.y - lower.rect.height) / at.unit, margin);
          expect(c.hit, why).toEqual(c.drawn);
        }
        for (const [i, c] of primary.entries()) {
          const stock = rows[i]!.box!, frame = at.placed(stock);
          const own = badges.filter(b => c.over.some(item => item.rect === b));
          expect(own.length, why).toBeGreaterThan(0);
          near(units(Math.min(...own.map(b => b.y))), top);
          near((c.drawn.x - frame.x) / at.unit, 0);
          near(c.drawn.width / at.unit, stock[W]!);
          near(units(c.drawn.y), stock[Y]!);
          expect(foot(stock), why).toBe(end);
          expect(c.drawn.height, why).toBeGreaterThan(0);
          near(c.drawn.height / at.unit, rowEnd - stock[Y]!);
          near((lower.rect.y - c.drawn.y - c.drawn.height) / at.unit, margin);
          expect(c.hit, why).toEqual(c.drawn);
        }
      }
      const limit = low ? Math.min(air, low[Y]! - rowEnd) : air;
      const shift = Math.min(limit, high && ask !== null ? Math.max(0, ask) : 0);
      near(units(crest), top + shift);
      near(units(at.begin), units(crest));
      near(units(bottom), rowEnd + shift);
      if (high && above && least !== null) {
        if (room === null) throw new Error(why + ' missing drawn gap');
        const gap = top + shift - foot(above);
        near(room, gap);
        if (room < least - HAIR) {
          expect(at, why).toBe(first);
          found['4 ' + cell] = ['H1 room', gap, least, least - gap];
        }
      } else expect(room, why).toBeNull();
      // An upper plate can cut the card below its badge (upright 150).
      // Measure its foot from the lit badge; require a real collision too.
      if (above && !high && ask !== null) {
        const b = at.placed(above), lap = foot(above) - top;
        near((b.y + b.height - crest) / at.unit, lap);
        expect([...badges, ...primary.map(c => c.drawn)].some(r => laps(b, r)), why).toBe(true);
        expect(lap, why).toBeGreaterThan(air);
        if (upper) found['1 ' + cell] = ['H1 tag', ask - air, lap, air];
      }
      if (tool && !stood(at, CARD_TOOLS)) {
        const shared = upper === tool;
        let short: number;
        if (tool === above) {
          if (ask === null) throw new Error(why + ' unpriced upper tool');
          short = ask - air;
        } else {
          const b = at.placed(tool);
          expect(primary.some(c => laps(c.drawn, b) && c.drawn.y + c.drawn.height === bottom), why).toBe(true);
          near((bottom - b.y) / at.unit, end + shift - tool[Y]!);
          // Only existing headroom can be reclaimed (upright 150 has none).
          short = (ask ?? Math.min(0, mark - top)) - Math.min(air, tool[Y]! - end);
        }
        expect(short, why).toBeGreaterThan(0);
        found['2 ' + cell] = [at === second ? 'H2' : shared ? 'H1 shared' : 'H1 separate', short];
      }
    }
  }
  // Read the one existing debt register; no second per-window answer table.
  const named: Reasons = {};
  for (const [clause, cells] of Object.entries(OWED)) for (const [cell, reason] of Object.entries(cells)) {
    const id = clause + ' ' + cell;
    const values = (reason.replace('Text 100', 'baseline').replace('no air', 'air 0')
      .match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    expect(values, id).toHaveLength(clause === '2' ? 1 : 3);
    expect(values.every(Number.isFinite), id).toBe(true);
    if (clause === '1') named[id] = ['H1 tag', ...values];
    else if (clause === '4') named[id] = ['H1 room', ...values];
    else {
      expect(clause).toBe('2');
      const place = reason.startsWith('on the second hand,') ? 'H2'
        : reason.startsWith("no plate in the second hand's file; beside") ? 'H1 separate'
        : reason.includes('one plate with') ? 'H1 shared' : 'unclassified';
      named[id] = [place, ...values];
    }
  }
  expect(found).toEqual(named);
}, RIDES_LOOP_MS);

// Read a fresh ordinary ride with the type table present. Nothing submitted;
// plate identity is a draw assertion, not evidence of account credit.
import { widths, lineMeasure } from '../../src/ui/own-words';
import { nameOf } from '../../src/ui/words';
import { itemAddress } from '../../src/ui/item-art';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { cardTold, toolTold } from '../../src/sim/cards/told';
import { factsOf } from '../../src/sim/weapons/recipes';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { COMMITTED } from '../../src/ui/kit-register';
import faceInk from '../../src/ui/face-ink.json';
import { baseUnder, capsOf, stemRows, tailOf, tailRow } from '../../src/ui/strip-words';

it('O2673 upright 100: the second hand keeps its three live offers above the native tools lesson', async () => {
  await widths();
  const core = makeCore('phoneUpright');
  core.setTextSize(100);
  core.act(RIDE);
  expect(toHand(core, FIRST - 1).handNo).toBe(FIRST);
  const first = look(core);
  expect(first.plates.map(p => p.keys)).toEqual([[FIRST_CARD]]);
  expect(roomOn(first)).toBe(6);
  close(core);
  oweHand(core);
  const h = toHand(core, FIRST), state = core.state()!;
  expect([h.handNo, h.op, core.layout().family, core.store.textSizePct()]).toEqual([2, 1, 'upright_phone', 100]);
  const at = look(core), { page, placed, unit } = at, { safe } = core.layout();
  const file = layoutFile(LESSONS, 'teach_second_hand', 'upright_phone', 1);
  expect(at.source).toEqual(layoutFile('level_up', 'hand_standard', 'upright_phone', 1));
  const lesson = platesOf(file.elements)[0]!, line = lesson.lines[0]!;
  expect(lesson.lines.map(l => l.text_key)).toEqual([CARD_TOOLS]);
  expect([unit, lesson.plate.box]).toEqual([3, [35, 628.5, 323, 50.5]]);
  expect(line).toMatchObject({ box: [24, 0, 275, 50.5], style: 'small_bold', size: 16,
    scales: true, lines: 2, break: 'sentence', text_key: 'run.teach.first_card_tools' });
  const studs = lesson.plate.children!.filter(e => e.part === 'plate.lesson.stud');
  expect(studs.map(e => e.box)).toEqual([[6, 22.5, 6, 6], [311, 22.5, 6, 6]]);
  expect(lesson.plate.children!).toHaveLength(3);
  expect(lesson.plate.children!).toContainEqual(line);
  const plate = placed(lesson.plate.box!);
  const child = (parent: Rect, el: LayoutElement): Rect => ({
    x: parent.x + el.box![X]! * unit, y: parent.y + el.box![Y]! * unit,
    width: el.box![W]! * unit, height: el.box![H]! * unit,
  });
  const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  const clear = (i: typeof page.items[number]) => i.alpha > 0 && !i.clip && !i.ends && !i.fade
    && i.rect.width > 0 && i.rect.height > 0 && inside(i.rect, safe);
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const labels = page.items.flatMap(t => t.kind === 'text' && clear(t) && t.color.alpha > 0 && t.sizePx > 0 ? [t] : []);
  const said = (t: typeof labels[number]) => clean((t.told ?? [t.text]).join(' '));
  const parts = (...ids: string[]) => page.items.flatMap(i => i.kind === 'rect' && clear(i)
    && i.piece && ids.includes(i.piece.part) ? [i] : []);
  const boxes = (...ids: string[]) => parts(...ids).map(i => i.rect);
  // Find the copy before testing its bounds: a protruding child must fail as such.
  const rowsDue = ['Reroll, Banish and Hold use charges.', 'Skip is free.'];
  const expectedCopy = words(CARD_TOOLS);
  expect(expectedCopy).toBe(rowsDue.join(' '));
  const copy = page.items.flatMap(i => i.kind === 'text' && (i.text === expectedCopy || said(i) === expectedCopy) ? [i] : []);
  expect(copy, 'the tools lesson is due exactly once on H2').toHaveLength(1);
  const t = copy[0]!;
  expect([t.text, t.told?.map(clean), t.sizePx, t.fit ?? 1, t.lines, t.lineHeight])
    .toEqual([expectedCopy, rowsDue, line.size! * unit, 1, line.lines, 1.2]);
  expect([t.weight, t.valign, t.align, t.unit]).toEqual([700, 'middle', 'center', unit]);
  expect(labels).toContain(t);
  expect(at.plates).toEqual([{ rect: plate, keys: [CARD_TOOLS] }]);
  expect(boxes(lesson.plate.part!)).toEqual([plate]);
  expect(boxes('plate.lesson.stud')).toEqual(studs.map(e => child(plate, e)));
  expect(inside(t.rect, plate), 'the full tools child must stay inside its native plate').toBe(true);
  expect(labels.filter(l => laps(l.rect, plate)).map(said)).toEqual([expectedCopy]);
  // The authored child defines the middle, not a full-height box to shift off the plate.
  const authored = child(plate, line), middle = authored.y + authored.height / 2;
  const pitch = t.sizePx * 1.2, high = pitch * rowsDue.length;
  const under = baseUnder(pitch, { rise: Math.round(faceInk.rise * t.sizePx / unit),
    fall: Math.round(faceInk.fall * t.sizePx / unit), unit });
  const cap = capsOf(t.sizePx, t.weight);
  expect(cap).not.toBeNull();
  const capRows = Math.round(cap!) + 1;
  const shift = (pitch + capRows) / 2 - under;
  const epsilon = 8 * Number.EPSILON * middle;
  expect([t.rect.x, t.rect.width]).toEqual([authored.x, authored.width]);
  expect(Math.abs(t.rect.height - high)).toBeLessThanOrEqual(epsilon);
  expect(Math.abs(t.rect.y - (middle - high / 2 + shift))).toBeLessThanOrEqual(epsilon);

  // The painter snaps the first baseline to the nearest unit. Enclose either
  // raster phase of the next row, not an assumed direction of pixel rounding.
  const base = Math.round((t.rect.y + (t.rect.height - high) / 2 + under) / unit) * unit;
  const last = base + pitch;
  const stems = stemRows(t.sizePx, t.weight);
  expect(stems).not.toBeNull();
  let previous = t.rect.y;
  for (const [i, row] of rowsDue.entries()) {
    const tail = tailOf(row, t.sizePx, t.weight);
    expect(tail).not.toBeNull();
    const top = Math.floor(base + i * pitch) - Math.max(stems!, capRows);
    const bottom = tailRow(Math.ceil(base + i * pitch), tail!) + 1;
    expect(top, row).toBeGreaterThan(previous);
    expect(bottom, row).toBeLessThan(t.rect.y + t.rect.height);
    previous = bottom;
  }
  for (const end of [Math.floor(last), Math.ceil(last)]) {
    const optical = (base - capRows + end) / 2;
    expect(Math.abs(optical - middle)).toBeLessThanOrEqual(unit / 2 + Math.abs(end - last) / 2 + epsilon);
  }
  function whole(l: typeof t, size: number) {
    const lines = l.told ?? [l.text], measure = lineMeasure('small', l.weight, l.tracking)!;
    const icon = l.icon ? iconWidth(COMMITTED, l.icon.piece, l.icon.h) + l.icon.gap : 0;
    expect([l.sizePx, l.fit ?? 1, said(l)], l.text).toEqual([size * unit, 1, clean(l.text)]);
    expect(lines.length, l.text).toBeLessThanOrEqual(l.lines);
    for (const row of lines) expect(measure(row, l.sizePx) + icon, row).toBeLessThanOrEqual(l.rect.width);
    expect(lines.length * l.sizePx * l.lineHeight, l.text).toBeLessThanOrEqual(l.rect.height);
    expect(labels.filter(o => o !== l && laps(o.rect, l.rect)), l.text).toEqual([]);
    expect(page.items.slice(page.items.indexOf(l) + 1).some(i => i.kind !== 'text' && i.alpha > 0
      && (i.piece || i.art || i.fill?.alpha || i.stroke?.alpha) && laps(i.rect, l.rect)), l.text + ' covered').toBe(false);
  }
  whole(t, line.size!);

  const rows = handCards(file.elements);
  const cards = page.controls.filter(c => c.id.startsWith('card:'));
  const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  expect([rows.length, cards.length, tools.length, new Set(h.cards.map(c => c.item)).size]).toEqual([3, 3, 4, 3]);
  expect(labels.filter(l => said(l) === clean(words('run.card.title')))).toHaveLength(1);
  expect(boxes('card.frame.default')).toEqual(rows.map(e => placed(e.box!)));
  const art = (r: Rect) => page.items.flatMap(i => i.kind !== 'text' && i.art && clear(i) && inside(i.rect, r)
    ? [i.art.address] : []).sort();
  const pips = (r: Rect) => parts('pips').filter(i => inside(i.rect, r));
  const filled = (r: Rect) => pips(r).filter(i => i.piece!.state?.includes('filled')).length;
  const rack = at.source.elements.find(e => e.name === 'build strip')!;
  const slots = boxes('slot.hud', 'slot.hud.final');
  expect(slots).toHaveLength(12);
  expect(slots).toEqual(rack.children!.filter(e => e.part === 'slot').map(e => child(placed(rack.box!), e)));
  for (const [i, r] of slots.entries()) {
    const worn = i < slots.length / 2 ? state.build.weapons[i] : state.build.relics[i - slots.length / 2];
    expect([art(r), filled(r)]).toEqual([worn ? [itemAddress(worn.item)] : [], worn?.rank ?? 0]);
  }
  const hud = ['bar.health.track', 'bar.xp.track', 'plate.level', 'button.iconbox.pause'].map(id => {
    const before = first.page.items.flatMap(i => i.kind === 'rect' && i.piece?.part === id && clear(i) ? [i.rect] : []);
    expect(before).toHaveLength(1);
    expect(boxes(id)).toEqual(before);
    return before[0]!;
  });
  const other = page.controls.filter(c => !cards.includes(c) && !tools.includes(c));
  const groups: Rect[][] = [[plate], [...slots, ...hud, ...other.flatMap(c => [c.drawn, c.hit])]];
  for (const [i, c] of cards.entries()) {
    const row = rows[i]!, r = placed(row.box!), card = h.cards[i]!, id = card.item!;
    expect(['weapon', 'relic']).toContain(card.kind);
    expect(card.held).toBe(false);
    expect(id).toBeTruthy();
    expect(c).toMatchObject({ id: 'card:' + i, name: 'card ' + id, enabled: true, unseen: false, drawn: r, hit: r });
    const pic = child(r, row.children!.find(e => e.name.endsWith(' art'))!);
    expect(boxes('well.art')).toContainEqual(child(r, row.children!.find(e => e.part === 'well.art')!));
    expect(page.items.flatMap(i => i.kind === 'rect' && clear(i) && i.art?.address === itemAddress(id)
      && inside(i.rect, r) ? [i.rect] : [])).toEqual([pic]);
    expect(art(r)).toEqual([id, ...partnerItems(card.kind, id)].map(itemAddress).sort());
    expect([pips(r).length, filled(r)]).toEqual([5, card.rank]);
    const { mount, ready } = cardTold(state, card);
    const badges = parts('pill.dark.plain', 'ribbon.card').filter(i => c.over.includes(i));
    const tags = [card.kind, ...(card.isNew ? [id === state.meta.start.loan ? 'found' : 'new'] : []),
      ...(mount ? ['mutation'] : []), ...(ready ? ['evolve_ready'] : [])];
    if (tags.length > 3) tags.splice(1, 1);
    expect(badges.map(b => labels.filter(l => c.over.includes(l) && inside(l.rect, b.rect)).map(said)))
      .toEqual(tags.map(k => [words('run.card.badge_' + k)]));
    const sample = row.children!.find(e => e.name.startsWith('badge '))!;
    for (const b of badges) {
      expect([b.rect.y, b.rect.height, laps(b.rect, r)]).toEqual([child(r, sample).y, child(r, sample).height, true]);
      whole(labels.find(l => c.over.includes(l) && inside(l.rect, b.rect))!, sample.size!);
    }
    const partner = partnerLine(card.kind, id)!;
    const face = labels.filter(l => inside(l.rect, r));
    const rank = card.isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: card.rank - 1, to: card.rank });
    const body = bodyLines(card.kind, id, card.rank, state.meta.level.land).map(l => words(l.key, l.vars));
    const expected = [nameOf(id), ...(card.kind === 'weapon' ? [words('card.element.' + factsOf(id)!.element.toLowerCase())] : []),
      rank, ...body,
      ...(mount ? [words('run.card.mutation_line', { stage: words('card.mutation.' + mount.id + '.name') })] : []),
      words(partner.key, partner.vars)];
    expect(face.map(said).sort(), id).toEqual(expected.map(clean).sort());
    for (const l of face) {
      const slot = said(l) === clean(nameOf(id)) ? / name$/ : [rank, ...body].map(clean).includes(said(l))
        ? / rank words$/ : / foot \d+$/;
      whole(l, row.children!.find(e => slot.test(e.name))!.size!);
    }
    groups.push([c.drawn, c.hit, ...c.over.map(i => i.rect)]);
  }
  expect((plate.y - Math.max(...cards.map(c => c.drawn.y + c.drawn.height))) / unit).toBe(10.5);
  const ready = toolTold(state, h);
  const old = first.page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  expect(old).toHaveLength(4);
  for (const [i, key] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
    const c = tools[i]!, r = old[i]!.drawn;
    expect(c).toMatchObject({ id: 'run.card.tool_' + key, name: 'tool ' + key, drawn: r, hit: r,
      unseen: false, enabled: ready[key] === 'ready' });
    expect(c.hit).toEqual(old[i]!.hit);
    expect(boxes('icon.tool.' + key, 'icon.tool.' + key + '.light').filter(b => inside(b, r))).toHaveLength(1);
    const rim = boxes('button.round.iron', 'button.round.lit', 'button.round.gold').filter(b => inside(b, r));
    const count = boxes(key === 'skip' ? 'badge.count.wide' : 'badge.count').filter(b => laps(b, r));
    expect([rim.length, count.length, rim[0]?.width, rim[0]?.height]).toEqual([1, 1, r.width, r.width]);
    const prior = first.page.items.flatMap(v => v.kind === 'rect' && clear(v) && laps(v.rect, r)
      && (v.piece?.part.startsWith('button.round.') || v.piece?.part.startsWith('badge.count')) ? [v.rect] : []);
    expect([...rim, ...count]).toEqual(prior);
    const xp = Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share')));
    const ink = labels.filter(l => inside(l.rect, count[0]!));
    expect(ink.map(said)).toEqual([key === 'skip' ? clean(words('run.card.tool_skip_xp', { xp })) : String(state.charges[key])]);
    whole(ink[0]!, 11);
    groups.push([r, c.hit, ...rim, ...count, ...c.over.map(i => i.rect)]);
  }
  for (const [i, group] of groups.entries()) for (const r of group) {
    expect(inside(r, safe)).toBe(true);
    expect(groups.slice(i + 1).flat().filter(b => laps(r, b))).toEqual([]);
  }
}, RIDES_LOOP_MS);

import { LINES } from '../../src/ui/binders/stable';

it('O2673 iPad 100: both first-hand lessons stand clear of the three real offers and four tools', async () => {
  await widths();
  expect(lineMeasure('ink_text')).not.toBeNull();
  const core = makeCore('ipad');
  core.setTextSize(100);
  core.act(RIDE);
  const h = toHand(core, FIRST - 1), state = core.state()!;
  expect([h.handNo, h.op, core.ui().handMoment ?? null, core.layout().family, core.store.textSizePct()])
    .toEqual([FIRST, 1, null, 'ipad', 100]);
  const before = structuredClone(h);
  const at = look(core), { page, placed, unit } = at, { safe } = core.layout();
  const file = layoutFile(LESSONS, HAND_MOMENTS.first, 'ipad', 1);
  const lessons = platesOf(file.elements), pair = [FIRST_CARD, CARD_TOOLS];
  const copy = ['Choose a weapon or relic', 'Reroll, Banish and Hold use charges. Skip is free.'];
  expect(at.plates.map(p => p.keys), 'both lessons printed on separate plates on this first deal')
    .toEqual([[FIRST_CARD], [CARD_TOOLS]]);
  expect(at.source).toEqual(layoutFile('level_up', 'hand_standard', 'ipad', 1));
  expect(pair.map(k => words(k))).toEqual(copy);
  expect(lessons.map(p => p.lines.map(l => l.text_key))).toEqual(pair.map(k => [k]));
  expect(lessons.map(p => p.plate.box)).toEqual([[371.5, 209, 281, 36], [258.5, 573.5, 507, 36]]);
  const plates = lessons.map(p => placed(p.plate.box!));
  const [upper, lower] = [plates[0]!, plates[1]!];
  const child = (r: Rect, el: LayoutElement): Rect => ({
    x: r.x + el.box![X]! * unit, y: r.y + el.box![Y]! * unit,
    width: el.box![W]! * unit, height: el.box![H]! * unit,
  });
  const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  type Draw = typeof page.items[number];
  const clear = (i: Draw) => i.alpha > 0 && !i.clip && !i.fade && !i.ends && inside(i.rect, safe);
  const parts = (...ids: string[]) => page.items.flatMap(i => i.kind === 'rect' && clear(i)
    && i.piece && ids.includes(i.piece.part) ? [i] : []);
  const boxes = (...ids: string[]) => parts(...ids).map(i => i.rect);
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 ? [t] : []);
  const said = (t: typeof labels[number]) => clean((t.told ?? [t.text]).join(' '));
  // Read the submitted rows, not just the unbroken source string or a lesson receipt.
  function whole(t: typeof labels[number], size: number) {
    const rows = t.told ?? [t.text], measure = lineMeasure('small', t.weight, t.tracking);
    const icon = t.icon ? iconWidth(COMMITTED, t.icon.piece, t.icon.h) + t.icon.gap : 0;
    expect([clear(t), t.sizePx, t.fit ?? 1, said(t)], t.text).toEqual([true, size * unit, 1, clean(t.text)]);
    expect(measure, t.text).not.toBeNull();
    expect(rows.length, t.text).toBeGreaterThan(0);
    expect(rows.length, t.text).toBeLessThanOrEqual(t.lines);
    for (const row of rows) expect(measure!(row, t.sizePx) + icon, row).toBeLessThanOrEqual(t.rect.width + 1e-7);
    expect(rows.length * t.sizePx * t.lineHeight, t.text).toBeLessThanOrEqual(t.rect.height + 1e-7);
    expect(labels.filter(l => l !== t && laps(l.rect, t.rect)), t.text).toEqual([]);
    expect(page.items.slice(page.items.indexOf(t) + 1).some(i => i.kind !== 'text' && i.alpha > 0
      && (i.piece || i.art || i.fill?.alpha || i.stroke?.alpha || i.wash || i.glow) && laps(i.rect, t.rect)),
    t.text + ' covered').toBe(false);
  }
  expect(boxes(PLATE)).toEqual(plates);
  expect(boxes('plate.lesson.stud')).toEqual(lessons.flatMap(({ plate }, i) => {
    const studs = plate.children!.filter(k => k.part === 'plate.lesson.stud');
    expect(plate.children).toHaveLength(3);
    expect(studs.map(s => s.box)).toEqual([[6, 15, 6, 6], [plate.box![W]! - 12, 15, 6, 6]]);
    return studs.map(s => child(plates[i]!, s));
  }));
  for (const [i, lesson] of lessons.entries()) {
    const r = plates[i]!, line = lesson.lines[0]!, text = copy[i]!;
    expect(line).toMatchObject({ box: [23, 0, lesson.plate.box![W]! - 46, 36], style: 'small_bold', size: 20 });
    const printed = labels.filter(t => clean(t.text) === text || said(t) === text);
    expect(printed, text).toHaveLength(1);
    expect(labels.filter(t => laps(t.rect, r))).toEqual(printed);
    const t = printed[0]!;
    expect([t.text, t.rect, t.weight, t.align, t.valign]).toEqual([text, child(r, line), 700, 'center', 'middle']);
    whole(t, 20);
  }

  const cards = page.controls.filter(c => c.id.startsWith('card:'));
  const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  const rows = handCards(file.elements);
  expect([h.cards.length, new Set(h.cards.map(c => c.item)).size, rows.length, cards.length, tools.length])
    .toEqual([3, 3, 3, 3, 4]);
  expect(boxes('card.frame.default')).toEqual(cards.map(c => c.drawn));
  expect(labels.filter(t => said(t) === clean(words('run.card.title')))).toHaveLength(1);
  const other = page.controls.filter(c => !cards.includes(c) && !tools.includes(c));
  const groups: Rect[][] = [[upper], [lower], other.flatMap(c => [c.drawn, c.hit, ...c.over.map(v => v.rect)])];
  const crests: number[] = [];
  for (const [i, c] of cards.entries()) {
    const card = h.cards[i]!, id = card.item!, r = c.drawn, row = placed(rows[i]!.box!);
    expect(['weapon', 'relic']).toContain(card.kind);
    expect(id).toBeTruthy();
    expect(card.held).toBe(false);
    expect(c).toMatchObject({ id: 'card:' + i, name: 'card ' + id, enabled: true, unseen: false, hit: r });
    expect([r.x, r.width, r.y]).toEqual([row.x, row.width, cards[0]!.drawn.y]);
    expect(r.height).toBeGreaterThanOrEqual(row.height);
    expect(r.y + r.height).toBeLessThanOrEqual(lower.y);
    const art = page.items.flatMap(v => v.kind === 'rect' && v.art && clear(v) && inside(v.rect, r)
      ? [{ id: v.art.address, fit: v.art.fit, rect: v.rect }] : []);
    const partners = partnerItems(card.kind, id), relation = partnerLine(card.kind, id);
    expect(art.map(a => a.id).sort()).toEqual([id, ...partners].map(itemAddress).sort());
    const well = boxes('well.art').filter(b => inside(b, r));
    expect(well).toHaveLength(1);
    expect([well[0]!.width, well[0]!.height]).toEqual([92 * unit, 88 * unit]);
    for (const a of art) {
      const main = a.id === itemAddress(id);
      expect([a.fit, a.rect.width, a.rect.height, inside(a.rect, well[0]!)]).toEqual([
        'contain', (main ? 88 : 18) * unit, (main ? 84 : 18) * unit, main,
      ]);
    }
    const pips = parts('pips').filter(v => inside(v.rect, r)).sort((a, b) => a.rect.x - b.rect.x);
    expect(pips).toHaveLength(5);
    for (const [n, p] of pips.entries()) {
      expect(p.piece!.state).toContain(n < card.rank ? 'filled' : 'empty');
      expect([p.rect.width, p.rect.height]).toEqual([21 * unit, 21 * unit]);
    }
    const { mount, ready } = cardTold(state, card);
    const tags = [card.kind, ...(card.isNew ? [id === state.meta.start.loan ? 'found' : 'new'] : []),
      ...(mount ? ['mutation'] : []), ...(ready ? ['evolve_ready'] : [])];
    if (tags.length > 3) tags.splice(1, 1);
    const badges = parts('pill.dark.plain', 'ribbon.card').filter(b => c.over.includes(b));
    expect(badges.map(b => b.piece!.part)).toEqual(tags.map((_, n) => n ? 'ribbon.card' : 'pill.dark.plain'));
    for (const [n, badge] of badges.entries()) {
      const b = badge.rect, ink = labels.filter(t => c.over.includes(t) && inside(t.rect, b));
      expect([b.y, b.height, laps(b, r)]).toEqual([r.y - 12 * unit, 24 * unit, true]);
      expect(ink.map(said)).toEqual([clean(words('run.card.badge_' + tags[n]!))]);
      whole(ink[0]!, 16);
      crests.push(b.y);
    }
    // New on a ribbon and New in the rank row are separate. A relic has no element;
    // the body can include several stats, a mount stage adds a foot, and a recipe may be absent.
    const rank = card.isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: card.rank - 1, to: card.rank });
    const body = bodyLines(card.kind, id, card.rank, state.meta.level.land).map(l => words(l.key, l.vars));
    expect(body.length).toBeGreaterThan(0);
    const small: string[] = [];
    if (card.kind === 'weapon') small.push(words('card.element.' + factsOf(id)!.element.toLowerCase()));
    if (mount) {
      const stage = LINES[mount.element.toLowerCase()]?.[mount.stage - 1];
      expect(stage).toBeTruthy();
      small.push(words('run.card.mutation_line', { stage: nameOf(stage!) }));
    }
    if (relation) small.push(words(relation.key, relation.vars));
    const face = labels.filter(t => inside(t.rect, r));
    expect(face.map(said).sort(), id).toEqual([nameOf(id), rank, ...body, ...small].map(clean).sort());
    for (const t of face) whole(t, said(t) === clean(nameOf(id)) ? 30 : small.map(clean).includes(said(t)) ? 16 : 18);
    const cells = [...art.map(a => a.rect), ...pips.map(p => p.rect), ...badges.map(b => b.rect), ...face.map(t => t.rect)];
    for (const [n, box] of cells.entries()) expect(cells.slice(n + 1).filter(v => laps(v, box)), id).toEqual([]);
    groups.push([r, c.hit, ...c.over.map(v => v.rect)]);
  }
  expect(roomIn(file)).toBe(43.5);
  expect(Math.min(...crests)).toBe(at.begin);
  expect((at.begin - upper.y - upper.height) / unit).toBeGreaterThanOrEqual(roomIn(file)!);
  const ready = toolTold(state, h);
  for (const [i, key] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
    const c = tools[i]!, r = c.drawn;
    expect(c).toMatchObject({ id: 'run.card.tool_' + key, name: 'tool ' + key, unseen: false,
      enabled: ready[key] === 'ready', hit: r });
    expect([r.width, r.height, r.y]).toEqual([56 * unit, 60.5 * unit, tools[0]!.drawn.y]);
    expect(r.y).toBeGreaterThanOrEqual(lower.y + lower.height);
    const rim = boxes('button.round.iron', 'button.round.lit', 'button.round.gold').filter(b => inside(b, r));
    expect(rim).toEqual([{ x: r.x, y: r.y + 4.5 * unit, width: r.width, height: r.width }]);
    const icon = boxes('icon.tool.' + key, 'icon.tool.' + key + '.light').filter(b => inside(b, rim[0]!));
    expect(icon).toHaveLength(1);
    expect([icon[0]!.width, icon[0]!.height]).toEqual([28 * unit, 28 * unit]);
    const count = boxes(key === 'skip' ? 'badge.count.wide' : 'badge.count').filter(b => laps(b, r));
    expect(count).toHaveLength(1);
    expect([count[0]!.width, count[0]!.height, laps(icon[0]!, count[0]!)]).toEqual([(key === 'skip' ? 84 : 20) * unit, 20 * unit, false]);
    const xp = Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share')));
    const ink = labels.filter(t => inside(t.rect, count[0]!));
    expect(ink.map(said)).toEqual([key === 'skip' ? clean(words('run.card.tool_skip_xp', { xp })) : String(state.charges[key])]);
    whole(ink[0]!, 11);
    groups.push([r, c.hit, ...count, ...c.over.map(v => v.rect)]);
  }
  for (const [i, group] of groups.entries()) for (const r of group) {
    expect(inside(r, safe)).toBe(true);
    expect(groups.slice(i + 1).flat().filter(b => laps(r, b))).toEqual([]);
  }
  expect(handOf(core)).toEqual(before);
}, RIDES_LOOP_MS);
