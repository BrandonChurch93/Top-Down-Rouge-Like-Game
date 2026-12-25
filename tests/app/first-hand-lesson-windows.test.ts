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
import { createCore, type Core } from '../../src/app/core';
import type { HandOverlay } from '../../src/sim/contract/index';
import { handCards, handTools } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, holdsLesson, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { pctOf } from '../../src/ui/chest-extras';
import { bound } from '../../src/ui/bound';
import { compose } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { hasLayout, loadedLayout, loadLayout } from '../../src/ui/layouts';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { designBox, FAMILIES, textScales, unitsPerPt } from '../../src/ui/window-rule';
import handInputs from '../../src/ui/lay-hand.inputs.json';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES as NAMED, composed, handLimit, layoutFile, makeCore, presentHand, windowOf } from './helpers';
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
const OWED: Record<number, Record<string, string>> = {};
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
  wide: ReturnType<typeof wideDeal> | null;
  source: LayoutFile;
  names: string[];
  ranksAtDraw: number[];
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
  const wide = family === 'computer' && scaleOf(core) !== textScales()[0] ? wideDeal(core) : null;
  return { page, source, names, ranksAtDraw: handOf(core)!.cards.map(c => c.rank), wide, hand: handOf(core)!.handNo, plates,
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

// Keep only the live first-deal facts needed to read the large tablet's
// repeated offer and its rail. The same ride will close it before H2.
function tabletDeal(core: Core, hand: HandOverlay) {
  const state = core.state()!, ui = core.ui();
  return structuredClone({
    device: ui.lesson?.device, mode: ui.handMode, open: ui.handOpen, moment: ui.handMoment?.name ?? null,
    cards: hand.cards, cost: hand.cost, land: state.meta.level.land, loan: state.meta.start.loan,
    offers: hand.cards.map(card => cardTold(state, card)), ready: toolTold(state, hand), charges: state.charges,
  });
}

/** What a first ride told of its first two hands. */
interface Told {
  /** The files of the lessons of this window: of each hand at the Text size ridden, and at the first Text size. */
  files: { first: LayoutFile | null; second: LayoutFile | null; firstAtFirst: LayoutFile | null; secondAtFirst: LayoutFile | null };
  first: Look; second: Look;
  tablet: ReturnType<typeof tabletDeal> | null;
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
  const tablet = window === 'ipad' && scale === 1.5 ? tabletDeal(core, opened) : null;
  close(core);
  // The second hand is owed by the test's hand, not waited for from the fight (./next-hand.ts; lb257, row O3780).
  oweHand(core);
  toHand(core, opened.handNo);
  return { files, first, second: look(core), tablet };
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
      // Each measured ride also runs in isolation, without a preceding width load.
      if (measured(cell)) beforeAll(() => widths());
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
      if (measured(window + ' ' + scale)) await widths();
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

function measured(cell: string): boolean {
  return cell === 'phoneUpright 1' || cell === 'ipad 1' || cell === 'ipad 1.25' || cell === 'phoneUpright 1.25'
    || cell === 'phoneSideways 1.25' || cell === 'phoneSideways 1.5' || cell === 'wide 1.25' || cell === 'wide 1.5'
    || cell === 'ipad 1.5' || cell === 'phoneUpright 1.5';
}

// Snapshot the deal before tell closes it. No presenter, receipt or layout planner.
function wideDeal(core: Core) {
  const state = core.state()!, hand = handOf(core)!, ui = core.ui();
  return structuredClone({ safe: core.layout().safe, keys: ui.toolKeys, device: ui.lesson?.device,
    cards: hand.cards, facts: hand.cards.map(c => cardTold(state, c)), land: state.meta.level.land,
    loan: state.meta.start.loan, ready: toolTold(state, hand), charges: state.charges, cost: hand.cost });
}

function wideInk(at: Look, file: LayoutFile, head: number, floor: number, why: string) {
  const { wide, source, page, placed, unit, plates } = at;
  if (!wide || wide.device !== 'keys') throw new Error(why + ' missing keyboard deal');
  const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  const child = (r: Rect, e: LayoutElement): Rect => ({ x: r.x + e.box![X]! * unit, y: r.y + e.box![Y]! * unit,
    width: e.box![W]! * unit, height: e.box![H]! * unit });
  const clear = (i: typeof page.items[number]) => i.alpha > 0 && !i.fade && !i.ends && inside(i.rect, wide.safe)
    && (!i.clip || inside(i.rect, i.clip));
  const parts = (...ids: string[]) => page.items.flatMap(i => i.kind === 'rect' && i.piece
    && ids.includes(i.piece.part) && clear(i) ? [i] : []);
  const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 ? [t] : []);
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const read = (t: typeof labels[number]) => clean((t.told ?? [t.text]).join(' '));
  const ink = (r: Rect) => labels.filter(t => inside(t.rect, r));
  function whole(t: typeof labels[number], size: number) {
    const rows = t.told ?? [t.text], measure = lineMeasure('small', t.weight, t.tracking);
    const icon = t.icon ? iconWidth(COMMITTED, t.icon.piece, t.icon.h) + t.icon.gap : 0;
    expect([clear(t), read(t), t.fit ?? 1, t.sizePx], why + ' ' + t.text).toEqual([true, clean(t.text), 1, size]);
    expect(rows.length > 0 && rows.length <= t.lines && measure !== null, t.text).toBe(true);
    for (const line of rows) expect(measure!(line, size) + icon, line).toBeLessThanOrEqual(t.rect.width + 1e-7);
    expect(rows.length * size * t.lineHeight, t.text).toBeLessThanOrEqual(t.rect.height + 1e-7);
    expect(labels.filter(o => o !== t && laps(o.rect, t.rect)), t.text).toEqual([]);
    expect(page.items.slice(page.items.indexOf(t) + 1).some(i => i.kind !== 'text' && i.alpha > 0
      && (i.piece || i.art || i.fill?.alpha || i.stroke?.alpha || i.wash || i.glow) && laps(i.rect, t.rect)),
    why + ' covered ' + t.text).toBe(false);
  }
  const hosts = platesOf(file.elements);
  expect(plates, why).toEqual(hosts.map(h => ({ rect: placed(h.plate.box!), keys: h.lines.map(l => l.text_key) })));
  expect(parts(PLATE).map(p => p.rect), why).toEqual(plates.map(p => p.rect));
  expect(parts('plate.lesson.stud').map(p => p.rect), why).toEqual(hosts.flatMap(({ plate }, i) =>
    plate.children!.filter(k => k.part === 'plate.lesson.stud').map(k => child(plates[i]!.rect, k))));
  for (const [i, host] of hosts.entries()) {
    const tip = plates[i]!.rect, line = host.lines[0]!;
    expect(labels.filter(t => laps(t.rect, tip)).map(read), why).toEqual([clean(words(line.text_key!))]);
    const t = ink(tip)[0]!;
    expect(t.rect, why).toEqual(child(tip, line));
    whole(t, sizeAt(line, file) * unit);
  }
  const cards = page.controls.filter(c => c.id.startsWith('card:'));
  const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  const rows = handCards(source.elements), rail = handTools(source.elements).filter(e => e.kind === 'tool');
  const pt = unit * unitsPerPt('computer'), groups = plates.map(p => [p.rect]);
  expect([cards.length, tools.length], why).toEqual([3, 4]);
  expect(parts('card.frame.default', 'card.frame.gold').map(p => p.rect), why).toEqual(cards.map(c => c.drawn));
  for (const c of page.controls) {
    groups.push([c.hit, c.drawn, ...c.over.map(i => i.rect)]);
    if (!cards.includes(c) && !tools.includes(c)) continue;
    expect(c.hit, why).toEqual(c.drawn);
    expect(Math.min(c.hit.width, c.hit.height), why).toBeGreaterThanOrEqual(handInputs.floors.finger_pt * pt);
  }
  // Count before clipping or card containment can hide a stray copy. The field
  // has its own pictures, and the pinned gear carries both pictures and ranks.
  const field = source.elements.find(e => e.name.startsWith('the field '))?.children?.map(e => e.picture);
  const gear = source.elements.filter(e => !e.hidden && e.part === 'slot.hud').map(e => placed(e.box!));
  for (const v of page.items) {
    if (v.kind !== 'rect' || !(v.alpha > 0)) continue;
    const part = v.piece?.part;
    if (part !== 'pill.pale') {
      if (part !== 'pips' && (!v.art || field?.includes(v.art.address))) continue;
      if (gear.some(b => inside(v.rect, b))) continue;
    }
    expect(clear(v), why + ' ' + (v.art?.address ?? part)).toBe(true);
    expect(cards.filter(c => inside(v.rect, c.drawn)), why + ' ' + (v.art?.address ?? part)).toHaveLength(1);
  }
  for (const [i, c] of cards.entries()) {
    const row = rows[i]!, [x, y, w] = row.box!, r = c.drawn, start = y! + (head - cardsBegin(source));
    const slot = (suffix: string) => row.children!.find(k => k.name.endsWith(' ' + suffix))!;
    const card = wide.cards[i]!, id = card.item!, { mount, ready } = wide.facts[i]!;
    expect([c.enabled, card.held, r], why).toEqual([true, false, placed([x!, start, w!, floor - start])]);
    const tags = [card.kind, ...(card.isNew ? [id === wide.loan ? 'found' : 'new'] : []),
      ...(mount ? ['mutation'] : []), ...(ready ? ['evolve_ready'] : [])];
    if (tags.length > 3) tags.splice(1, 1);
    const badges = parts('pill.dark.plain', 'ribbon.card').filter(b => c.over.includes(b));
    const sample = row.children!.find(k => k.name.startsWith('badge '))!;
    expect(badges.map(b => ink(b.rect).map(read)), id).toEqual(tags.map(k => [clean(words('run.card.badge_' + k))]));
    for (const b of badges) {
      expect([b.rect.y, b.rect.height, laps(b.rect, r)], id).toEqual([child(r, sample).y, sample.box![H]! * unit, true]);
      const t = ink(b.rect)[0]!;
      expect(c.over, id).toContain(t);
      whole(t, sizeAt(sample, source) * unit);
    }
    const cap = parts('key.square').filter(p => inside(p.rect, r)), model = slot('cap ' + (i + 1));
    expect(cap.map(p => ink(p.rect).map(read)), id).toEqual([[String(i + 1)]]);
    const key = cap[0]!.rect;
    expect([key.width, key.height], id).toEqual([model.box![W]! * unit, model.box![H]! * unit]);
    const rank = card.isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: card.rank - 1, to: card.rank });
    const body = bodyLines(card.kind, id, card.rank, wide.land).map(l => words(l.key, l.vars));
    const mate = partnerLine(card.kind, id), title = nameOf(id);
    const copy = [title, rank, ...body, String(i + 1)];
    const element = card.kind === 'weapon' ? words('card.element.' + factsOf(id)!.element.toLowerCase()) : null;
    if (element !== null) copy.push(element);
    const pills = parts('pill.pale').filter(p => inside(p.rect, r));
    expect(pills.map(p => ink(p.rect).map(read)), id).toEqual(element === null ? [] : [[clean(element)]]);
    const ownLabel = pills.length ? ink(pills[0]!.rect)[0]! : null;
    if (mount) copy.push(words('run.card.mutation_line', { stage: nameOf(LINES[mount.element.toLowerCase()]![mount.stage - 1]!) }));
    if (mate) copy.push(words(mate.key, mate.vars));
    const face = ink(r);
    expect(face.map(read).sort(), id).toEqual(copy.map(clean).sort());
    for (const t of face) whole(t, sizeAt(slot(read(t) === clean(title) ? 'name' : 'rank words'), source) * unit);
    const well = parts('well.art').filter(v => inside(v.rect, r));
    expect(well, id).toHaveLength(1);
    const basin = well[0]!.rect, native = child(r, slot('well'));
    expect([basin.x, basin.width, basin.height], id).toEqual([native.x, native.width, native.height]);
    const art = page.items.flatMap(v => v.kind === 'rect' && v.art && clear(v) && inside(v.rect, r)
      ? [{ address: v.art.address, fit: v.art.fit, rect: v.rect }] : []);
    expect(art.map(a => a.address).sort(), id).toEqual([id, ...partnerItems(card.kind, id)].map(itemAddress).sort());
    for (const a of art) {
      const main = a.address === itemAddress(id), pattern = child(r, main ? slot('art')
        : row.children!.find(k => k.name.endsWith(' picture 1'))!);
      if (main) {
        expect(a.rect.x, id).toBe(pattern.x);
        expect(a.rect.y - basin.y, id).toBeCloseTo(pattern.y - native.y, 6);
      }
      expect([inside(a.rect, basin), a.fit, a.rect.width, a.rect.height], id).toEqual([main, 'contain', pattern.width, pattern.height]);
    }
    const pips = parts('pips').filter(p => inside(p.rect, r)).sort((a, b) => a.rect.x - b.rect.x);
    expect(pips, id).toHaveLength(5);
    expect(pips.filter(p => p.piece!.state?.includes('filled')), id).toHaveLength(card.rank);
    // At 150 the native rank track stays below the words. At 125 the
    // whole run (optional element, New, diamonds) centres under the title.
    const track = slot('rank'), name = slot('name').box!, grade = slot('rank words');
    const width = (e: LayoutElement, s: string) =>
      lineMeasure(e.style, undefined, e.tracking_em)!(s, sizeAt(e, source));
    const rule = row.children!.find(k => k.name.endsWith(' rule') && !k.name.endsWith(' foot rule'))!;
    expect(card.rank, id).toBeGreaterThan(0);
    const rim = rule.box![H]!;
    const modelPill = rows.flatMap(e => e.children!).find(k => k.part === 'pill.pale')!;
    const band = (element === null ? grade : modelPill).box![H]! * unit;
    if (element !== null) expect(pills[0]!.rect.height, id).toBe(band);
    const word = face.find(t => read(t) === clean(rank))!.rect;
    const middle = pctOf(source.text_scale) === 125;
    let left = track.box![X]!;
    if (middle) {
      const bodyTop = Math.min(...row.children!.filter(k => / (stat \d+|description)$/.test(k.name)).map(k => k.box![Y]!));
      const gap = bodyTop - rule.box![Y]! - rim;
      let lead = Math.ceil(width(grade, words('run.card.rank_new'))) + gap;
      if (element !== null) {
        const sample = slot('kind'), w = sample.box![W]!;
        const span = Math.max(w, Math.ceil(w - width(sample, words(sample.text_key!)) + width(sample, element)));
        expect(pills[0]!.rect.width, id).toBe(span * unit);
        lead += span + gap;
      }
      left = name[X]! + (name[W]! + lead - track.box![W]!) / 2;
    }
    const centre = word.y + word.height / 2;
    const top = centre + (middle ? -track.box![H]! * unit / 2 : band / 2 + rim * unit);
    const lane = { ...child(r, track), x: r.x + left * unit, y: top };
    expect(track.children, id).toHaveLength(5);
    // The newest mark can be a star and paint last. Its slot fixes the fill.
    for (const [j, pip] of pips.entries()) {
      const b = child(lane, track.children![j]!);
      expect([pip.rect.x, pip.rect.width, pip.rect.height], id).toEqual([b.x, b.width, b.height]);
      expect(pip.rect.y, id).toBeCloseTo(b.y, 6);
      const fill = pip.piece!.state?.split(/\s+/).filter(s => s === 'empty' || s === 'filled');
      expect(fill, id).toEqual([j < card.rank ? 'filled' : 'empty']);
    }
    const boxes = [basin, key, ...art.filter(a => !inside(a.rect, basin)).map(a => a.rect),
      ...[...pips, ...pills, ...badges, ...face.filter(t => t !== ownLabel && !inside(t.rect, key))].map(v => v.rect)];
    for (const [j, box] of boxes.entries()) expect(boxes.slice(j + 1).filter(b => laps(box, b)), id).toEqual([]);
  }
  const spec = handInputs.tools, row = spec.rows.computer, d = row.tool_pt * pt, step = d + row.tool_gap_pt * pt;
  const top = Math.min(...rail.map(e => placed(e.box!).y));
  for (const [i, action] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
    const c = tools[i]!, r = c.drawn, sample = rail[i]!.children!.find(k => k.part === 'key.square')!;
    const legend = wide.keys?.[action]?.find(k => k !== null) ?? sample.text!;
    expect([c.enabled, r], why + ' ' + action).toEqual([wide.ready[action] === 'ready', {
      x: wide.safe.x + (wide.safe.width - d - step * (tools.length - 1)) / 2 + i * step,
      y: top, width: d, height: spec.count_rise_pt * pt + d + spec.cap_drop_pt * pt }]);
    const rims = parts('button.round.iron', 'button.round.gold', 'button.round.lit').filter(v => inside(v.rect, r));
    expect(rims, action).toHaveLength(1);
    const icons = parts('icon.tool.' + action, 'icon.tool.' + action + '.light').filter(v => inside(v.rect, rims[0]!.rect));
    const caps = parts('key.square', 'key.wide').filter(v => inside(v.rect, r));
    const marks = parts(action === 'skip' ? 'badge.count.wide' : 'badge.count').filter(v => laps(v.rect, r));
    const xp = Math.max(SKIP_FLOOR_XP, Math.floor(wide.cost * settingNumber('skip_xp_share')));
    const count = action === 'skip' ? words('run.card.tool_skip_xp', { xp }) : String(wide.charges[action]);
    expect(icons, action).toHaveLength(1);
    expect(caps.map(v => ink(v.rect).map(read)), action).toEqual([[legend]]);
    expect(marks.map(v => ink(v.rect).map(read)), action).toEqual([[clean(count)]]);
    for (const v of [...caps, ...marks]) {
      expect(laps(v.rect, icons[0]!.rect), action).toBe(false);
      whole(ink(v.rect)[0]!, spec.figure_pt * pt);
      groups[plates.length + page.controls.indexOf(c)]!.push(v.rect);
    }
  }
  for (const [i, group] of groups.entries()) for (const r of group) {
    expect(inside(r, wide.safe), why).toBe(true);
    expect(groups.slice(i + 1).flat().filter(b => laps(r, b)), why).toEqual([]);
  }
}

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
    if (measured(cell)) await widths();
    const { first, second, files, tablet } = told(window, scale);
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
      let head = top + shift, floor = rowEnd + shift;
      if (at === first && cell === 'wide 1') {
        // The old shift alone put the frame flush with the lower lesson.
        // Keep the native hosts and all three full-size choices. The row
        // now reserves both focus strokes and air; tags use part of the lift.
        const lower = stood(at, CARD_TOOLS);
        if (!upper || !high || !low || !lower) throw new Error(why + ' missing lesson pair');
        expect([head, floor, least], why).toEqual([385, 824, 60.5]);
        expect([high.rect, lower.rect], why).toEqual([at.placed(upper), at.placed(low)]);
        head -= 5;
        floor -= 9;
        expect([head, floor, head - foot(upper), low[Y]! - floor], why).toEqual([380, 815, 61, 9]);
        expect(primary, why).toHaveLength(3);
        for (const [i, c] of primary.entries()) {
          const [x, y, w, h] = rows[i]!.box!;
          const want = at.placed([x, y + shift - 9, w, h]);
          expect([c.drawn, c.hit], why).toEqual([want, want]);
          const worn = badges.filter(b => laps(b, c.drawn));
          expect(worn.length, why).toBeGreaterThan(0);
          for (const b of worn) near(units(b.y), head);
        }
      }
      // One candidate can be measured without the other. A drawn lower plate
      // at 125 or either plate at 150 requires the entire corresponding fit;
      // stock still faces the exact old endpoint and debt checks below.
      const middle = cell === 'wide 1.25';
      if ((middle && at === first && low) || (cell === 'wide 1.5' && (first.plates.length || second.plates.length))) {
        expect(source, why).toEqual(layoutFile('level_up', 'hand_standard', 'computer', scale));
        const guides = handCards(file.elements), sampleEnd = Math.max(...guides.map(g => foot(g.box!)));
        const rail = Math.min(...tools.map(t => t.box![Y]!));
        expect([top, end, air, rail], why).toEqual(middle ? [302, 825, 47.5, 872.5] : [279.5, 931, 25, 956]);
        expect([mark, sampleEnd], why + ' nominal').toEqual(middle ? [344.5, 782.5] : [at === first ? 348.5 : 266.5, at === first ? 944 : 862]);
        expect(guides.map(g => [g.box![X], g.box![W], foot(g.box!)]), why)
          .toEqual(rows.map(r => [r.box![X], r.box![W], sampleEnd]));
        if (at === first) {
          if (!upper || !high || least === null || ask === null || room === null) throw new Error(why + ' missing upper');
          expect([least, ask, foot(upper) - top, ask - air], why + ' upper shift only')
            .toEqual(middle ? [60.5, 86.5, 26, 39] : [60.5, 118, 57.5, 93]);
          expect(roomIn(file), why).toBeLessThan(least);
          head = foot(upper) + least;
          near(room, least);
          if (middle) {
            if (!low) throw new Error(why + ' missing lower');
            expect([top + air - foot(upper), shift, ask - shift], why + ' both by shift alone').toEqual([21.5, -25.5, 112]);
            floor = low[Y]! - (rail - foot(low));
            expect([head, floor], why).toEqual([388.5, 788.5]);
            expect(second.plates, why).toEqual([]);
          } else {
            expect([low, shift], why).toEqual([null, air]);
            floor = sampleEnd;
            expect([head, floor, rail - floor], why).toEqual([397.5, 944, 12]);
          }
        } else {
          if (!low || above) throw new Error(why + ' missing second tools');
          expect([mark - top, shift, mark - top - shift], why + ' shift only').toEqual([-13, -57, 44]);
          head = top;
          floor = sampleEnd;
          expect([head, floor, low[Y]! - floor, rail - foot(low)], why).toEqual([279.5, 862, 12, 11]);
        }
        expect(slots, why).toHaveLength(12);
        for (const s of source.elements.filter(e => e.part === 'slot.hud')) expect(slots, why).toContainEqual(at.placed(s.box!));
        for (const c of primary) for (const b of [c.drawn, ...c.over.map(i => i.rect)])
          expect(hud.filter(h => laps(b, h)), why).toEqual([]);
        wideInk(at, file, head, floor, why);
      }
      if (at === first && cell === 'ipad 1.5') {
        if (!tablet || !upper || !high || tool || ask === null || least === null || room === null)
          throw new Error(why + ' missing live deal or single first-card plate');
        const { unit, placed } = at, { offers, charges, ready } = tablet;
        expect(source, why).toEqual(layoutFile('level_up', 'hand_standard', 'ipad', scale));
        expect([tablet.device, tablet.mode, tablet.open, tablet.moment], why).toEqual(['touch', 'pick', 0, null]);
        expect(tablet.cards.map(c => c.item), why).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
        expect(offers.map(o => !!o.mount), why).toEqual([true, true, false]);
        expect([primary.length, cards.length, tools.length], why).toEqual([3, 4, 4]);
        const frames = source.elements.filter(e => e.part === 'card.frame.default' && !e.hidden);
        const right = frames.filter(e => e.box![X]! > rows[0]!.box![X]!);
        expect([frames.length, right.length], why).toEqual([4, 1]);
        const slot = right[0]!;
        const buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
        // Neither copying the lesson sample nor exhausting the stock air works.
        // A full translation would run both columns through the actual tool rail.
        expect([upper, roomIn(file), least], why).toEqual([[306.5, 209, 411, 48], 9, 43.5]);
        expect([top, end, foot(slot.box!), air, ask], why).toEqual([238, 628, 628, 37, 62.5]);
        const rail = Math.min(...tools.map(e => e.box![Y]!));
        expect([rail, limit, shift, head, floor, head - foot(upper), ask - shift], why + ' shift alone')
          .toEqual([665, 37, 37, 275, 665, 18, 25.5]);
        for (const e of [rows[2]!, slot]) {
          const [x, y, w, h] = e.box!, full = placed([x!, y! + ask, w!, h!]);
          near(units(full.y + full.height) - rail, ask - shift);
          expect(buttons.some(c => laps(c.drawn, full)), why).toBe(true);
        }
        const tag = rows[0]!.children!.find(k => k.name.startsWith('badge '))!.box!;
        const well = rows[0]!.children!.find(k => k.part === 'well.art')!.box!;
        const inset = -tag[Y]!, gap = inset + 1, firstY = foot(upper) + least + inset;
        const tall = well[H]! + inset + 1, short = well[H]! + 4;
        head = firstY - inset;
        floor = firstY + 2 * (tall + gap) + short;
        expect([head, firstY, tall, short, gap, floor, rail - floor], why)
          .toEqual([300.5, 318.5, 107, 92, 19, 662.5, 2.5]);
        near(room, least);
        near(units(crest) - units(high.rect.y + high.rect.height), least);
        const d = designBox('ipad'), bounds = placed([d.x, d.y, d.width, d.height]);
        const child = (r: Rect, x: number, y: number, w: number, h: number): Rect =>
          ({ x: r.x + x * unit, y: r.y + y * unit, width: w * unit, height: h * unit });
        const apart = (boxes: Rect[]) => {
          for (const [n, b] of boxes.entries()) expect(boxes.slice(n + 1).filter(a => laps(a, b)), why).toEqual([]);
        };
        type Draw = typeof page.items[number];
        const clear = (v: Draw) => v.alpha > 0 && !v.fade && !v.ends && inside(v.rect, bounds)
          && (!v.clip || inside(v.rect, v.clip)) && v.rect.width > 0 && v.rect.height > 0;
        const parts = (...ids: string[]) => page.items.flatMap(v => v.kind === 'rect' && v.piece
          && ids.includes(v.piece.part) && clear(v) ? [v] : []);
        const boxes = (...ids: string[]) => parts(...ids).map(v => v.rect);
        const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 ? [t] : []);
        const ink = (r: Rect) => labels.filter(t => inside(t.rect, r)).sort((a, b) => a.rect.y - b.rect.y);
        const checked = new Set<typeof labels[number]>();
        const textOf = (s: string) => clean(s.replace(/\u2060/g, ''));
        const whole = (t: typeof labels[number], copy: string, size: number) => {
          expect(checked.has(t), copy).toBe(false);
          checked.add(t);
          const lines = t.told ?? [t.text], measure = lineMeasure('small', t.weight, t.tracking);
          const extra = t.icon ? iconWidth(COMMITTED, t.icon.piece, t.icon.h) + t.icon.gap : 0;
          expect([clear(t), textOf(t.text), textOf(lines.join(' ')), t.sizePx, t.fit ?? 1], why + ' ' + copy)
            .toEqual([true, textOf(copy), textOf(copy), size * unit, 1]);
          expect(measure, copy).not.toBeNull();
          expect(lines.length > 0 && lines.length <= t.lines, copy).toBe(true);
          for (const line of lines) expect(measure!(line, t.sizePx) + extra, line).toBeLessThanOrEqual(t.rect.width + 1e-7);
          expect(lines.length * t.sizePx * t.lineHeight, copy).toBeLessThanOrEqual(t.rect.height + 1e-7);
          expect(labels.filter(v => v !== t && laps(v.rect, t.rect)), copy).toEqual([]);
          expect(page.items.slice(page.items.indexOf(t) + 1).some(v => v.kind !== 'text' && v.alpha > 0
            && (v.piece || v.art || v.fill?.alpha || v.stroke?.alpha || v.wash || v.glow) && laps(t.rect, v.rect)),
          copy + ' overpainted').toBe(false);
        };
        const tip = high.rect, line = platesOf(file.elements)[0]!.lines[0]!, title = texts(FIRST_CARD)[0]!;
        expect(plates, why).toEqual([{ rect: placed(upper), keys: [FIRST_CARD] }]);
        expect(boxes(PLATE), why).toEqual([tip]);
        expect(boxes('plate.lesson.stud'), why).toEqual([child(tip, 6, 21, 6, 6), child(tip, 399, 21, 6, 6)]);
        expect(labels.filter(t => laps(t.rect, tip)), why).toEqual([title]);
        expect([title.rect, title.align, title.valign, title.weight], why)
          .toEqual([child(tip, 30, 0, 351, 48), 'center', 'middle', 700]);
        whole(title, words(FIRST_CARD), sizeAt(line, file));
        expect(boxes('card.frame.default'), why).toEqual(cards.map(c => c.drawn));
        const pinned = source.elements.filter(e => e.part === 'slot.hud' && !e.hidden);
        expect(pinned, why).toHaveLength(12);
        for (const e of pinned) expect(slots, why).toContainEqual(placed(e.box!));
        const ranks = pieces('pips').filter(r => !slots.some(b => inside(r, b)));
        expect(ranks, why).toHaveLength(20);
        for (const r of ranks) expect(cards.filter(c => inside(r, c.drawn)), why).toHaveLength(1);
        const groups = [[tip], ...page.controls.map(c => [c.hit, c.drawn, ...c.over.map(v => v.rect)])];
        for (const c of [...cards, ...buttons]) {
          expect(c.hit, why).toEqual(c.drawn);
          expect(Math.min(c.hit.width, c.hit.height), why).toBeGreaterThanOrEqual(48 * unit);
          const x = c.hit.x + c.hit.width / 2, y = c.hit.y + c.hit.height / 2;
          expect(page.controls.filter(v => v.enabled && !v.unseen && x >= v.hit.x && y >= v.hit.y
            && x < v.hit.x + v.hit.width && y < v.hit.y + v.hit.height).map(v => v.id), why)
            .toEqual(c.enabled ? [c.id] : []);
        }
        for (const [i, c] of cards.entries()) {
          const repeat = i === primary.length, n = repeat ? 0 : i, r = c.drawn;
          const card = tablet.cards[n]!, id = card.item!, { mount, ready: evolves } = offers[n]!;
          const model = repeat ? slot : rows[n]!, stock = model.box!, relic = card.kind === 'relic';
          expect(card, why).toMatchObject({ rank: 1, held: false, isNew: true });
          expect([c.enabled, c.id], why).toEqual([true, 'card:' + n]);
          const y = firstY + n * (tall + gap), h = repeat ? floor - firstY : relic ? short : tall;
          expect(r, why).toEqual(placed([stock[X]!, y, stock[W]!, h]));
          if (repeat) {
            expect(stock, why).toEqual([519, 256, 481, 372]);
            near((r.x - primary[0]!.drawn.x - primary[0]!.drawn.width) / unit, 14);
            near(r.height / unit, 344);
            near(units(r.y + r.height), floor);
          } else expect([stock[X], stock[W]], why).toEqual([24, 481]);
          const own = parts('pill.dark.plain', 'ribbon.card').filter(v => c.over.includes(v));
          const tags = [card.kind, id === tablet.loan ? 'found' : 'new',
            ...(mount ? ['mutation'] : []), ...(evolves ? ['evolve_ready'] : [])];
          if (tags.length > 3) tags.splice(1, 1);
          expect(own, id).toHaveLength(tags.length);
          const sample = model.children!.find(k => k.name.startsWith('badge '))!;
          for (const [j, badge] of own.entries()) {
            const b = badge.rect, tagInk = ink(b);
            near((r.y - b.y) / unit, inset);
            near(b.height / unit, 36);
            if (n) near((b.y - primary[n - 1]!.drawn.y - primary[n - 1]!.drawn.height) / unit, 1);
            else near(units(b.y), head);
            expect(b.x >= r.x && b.x + b.width <= r.x + r.width && laps(b, r), id).toBe(true);
            expect(tagInk, id).toHaveLength(1);
            expect(c.over.includes(tagInk[0]!), id).toBe(true);
            whole(tagInk[0]!, words('run.card.badge_' + tags[j]!), sizeAt(sample, source));
          }
          const wellY = repeat ? 45 : relic ? 2 : inset;
          const wells = boxes('well.art').filter(b => inside(b, r));
          expect(wells, id).toEqual([child(r, 12, wellY, 92, 88)]);
          const art = page.items.flatMap(v => v.kind === 'rect' && v.art && clear(v) && inside(v.rect, r)
            ? [{ address: v.art.address, fit: v.art.fit, rect: v.rect }] : []);
          const mates = repeat ? partnerItems(card.kind, id) : [];
          expect(art.map(a => a.address).sort(), id).toEqual([id, ...mates].map(itemAddress).sort());
          for (const a of art) {
            expect(a.fit, id).toBe('contain');
            if (a.address === itemAddress(id)) expect(a.rect, id).toEqual(child(r, 14, wellY + 2, 88, 84));
            else expect([a.rect.width, a.rect.height], id).toEqual([26.5 * unit, 26.5 * unit]);
          }
          const rankY = repeat ? 101.5 : relic ? 60 : 63, rankX = repeat ? 191.5 : 112;
          const pips = parts('pips').filter(v => inside(v.rect, r)).sort((a, b) => a.rect.x - b.rect.x);
          expect(pips, id).toHaveLength(5);
          for (const [j, pip] of pips.entries()) {
            expect(pip.piece!.state, id).toContain(j < card.rank ? 'filled' : 'empty');
            expect(pip.rect, id).toEqual(child(r, rankX + 65 + 28 * j, rankY + 4.5, 21, 21));
          }
          const pills = boxes('pill.pale').filter(b => inside(b, r)), face = ink(r);
          expect(pills, id).toHaveLength(relic ? 0 : 1);
          const sampleOf = (suffix: string) => model.children!.find(k => k.name.endsWith(suffix))!;
          const copy: [string, LayoutElement][] = [[nameOf(id), sampleOf(' name')]];
          if (!relic) {
            const pill = pills[0]!;
            near(pill.height / unit, 36);
            near((pill.y - r.y) / unit, repeat ? 64.5 : 60);
            if (repeat) near((pill.x + pill.width / 2 - r.x) / unit, 290.5);
            else near((pill.x + pill.width - r.x) / unit, 469);
            expect(ink(pill), id).toEqual([face[1]]);
            copy.push([words('card.element.' + factsOf(id)!.element.toLowerCase()), sampleOf(' kind')]);
          }
          const rank = face[copy.length]!;
          copy.push([words('run.card.rank_new'), sampleOf(' rank words')]);
          expect(inside(face[0]!.rect, child(r, 112, repeat ? 23.5 : 19, 357, 40)), id).toBe(true);
          expect(inside(rank.rect, child(r, rankX, rankY, 57, 30)), id).toBe(true);
          if (repeat) {
            const body = bodyLines(card.kind, id, card.rank, tablet.land), mate = partnerLine(card.kind, id)!;
            expect(body.length, id).toBeGreaterThan(0);
            near((face[copy.length]!.rect.y - r.y) / unit, 149);
            for (const l of body) copy.push([words(l.key, l.vars), sampleOf(' stat 1')]);
            const stage = LINES[mount!.element.toLowerCase()]![mount!.stage - 1]!;
            copy.push([words('run.card.mutation_line', { stage: nameOf(stage) }), sampleOf(' foot 1')],
              [words(mate.key, mate.vars), sampleOf(' foot 2')]);
          }
          expect(face, id).toHaveLength(copy.length);
          for (const [j, [s, sampleLine]] of copy.entries()) whole(face[j]!, s, sizeAt(sampleLine, source));
          apart([...own.map(v => v.rect), ...wells, ...pips.map(v => v.rect), ...pills,
            ...art.filter(a => a.address !== itemAddress(id)).map(a => a.rect),
            ...face.filter(t => !pills.some(b => inside(t.rect, b))).map(t => t.rect)]);
        }
        expect(boxes('badge.count', 'badge.count.wide'), why).toHaveLength(4);
        for (const [i, key] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
          const c = buttons[i]!, r = c.drawn;
          expect([c.id, c.enabled, r], why).toEqual(['run.card.tool_' + key, ready[key] === 'ready',
            placed([358 + i * 84, rail, 56, 60.5])]);
          const rims = boxes('button.round.iron', 'button.round.lit', 'button.round.gold').filter(b => inside(b, r));
          expect(rims, key).toEqual([child(r, 0, 4.5, 56, 56)]);
          const icons = boxes('icon.tool.' + key, 'icon.tool.' + key + '.light').filter(b => inside(b, rims[0]!));
          const marks = boxes(key === 'skip' ? 'badge.count.wide' : 'badge.count').filter(b => laps(b, r));
          expect(icons, key).toHaveLength(1);
          expect(marks, key).toHaveLength(1);
          const mark = marks[0]!, count = ink(mark);
          near(units(mark.y), rail);
          expect(laps(mark, icons[0]!), key).toBe(false);
          expect(count, key).toHaveLength(1);
          const xp = Math.max(SKIP_FLOOR_XP, Math.floor(tablet.cost * settingNumber('skip_xp_share')));
          whole(count[0]!, key === 'skip' ? words('run.card.tool_skip_xp', { xp }) : String(charges[key]), 11);
          groups[1 + page.controls.indexOf(c)]!.push(mark);
        }
        expect(labels.filter(t => units(t.rect.y + t.rect.height) > upper[Y]!
          && units(t.rect.y) < rail + 60.5 && !checked.has(t)), why + ' unowned ink').toEqual([]);
        for (const [i, group] of groups.entries()) for (const r of group) {
          expect(r.width > 0 && r.height > 0 && inside(r, bounds), why).toBe(true);
          expect(groups.slice(i + 1).flat().filter(b => laps(r, b)), why).toEqual([]);
        }
      }
      if (at === first && cell === 'ipad 1.25') {
        const lower = stood(at, CARD_TOOLS);
        if (!upper || !high || !low || !lower || ask === null || least === null)
          throw new Error(why + ' missing native pair');
        expect(source, why).toEqual(layoutFile('level_up', 'hand_standard', 'ipad', scale));
        const { unit, placed } = at;
        const hosts = platesOf(file.elements);
        expect(hosts.map(h => h.lines.map(l => l.text_key)), why).toEqual(pair.map(k => [k]));
        expect([upper, low], why).toEqual([[339, 209, 346, 42], [197.5, 615, 629, 42]]);
        expect(plates, why).toEqual(pair.map((key, i) => ({ rect: placed(hosts[i]!.plate.box!), keys: [key] })));
        expect(platesOf(files.second!.elements), why).toHaveLength(0);
        expect(second.plates, why).toHaveLength(0);
        expect([primary.length, tools.length], why).toEqual([3, 4]);

        // Price the uncut, translated stock columns first. Their collision
        // is a counterfactual, never a missing lesson on the actual page.
        expect([top, end, air, least, ask], why).toEqual([248, 618, 47, 43.5, 46.5]);
        const debt = ask - Math.min(air, low[Y]! - end);
        expect(debt, why + ' short by shift alone').toBe(49.5);
        for (const row of rows) {
          const [x, y, w, h] = row.box!;
          const full = placed([x!, y! + ask, w!, h!]);
          expect(laps(full, lower.rect), why).toBe(true);
          near((full.y + full.height - lower.rect.y) / unit, debt);
        }
        const toolTop = Math.min(...tools.map(e => e.box![Y]!));
        const margin = toolTop - foot(low), stop = low[Y]! - margin;
        expect([toolTop, margin, stop], why).toEqual([665, 8, 607]);
        // Stock translation alone tops out at -3. Keep that result above;
        // compare the real endpoints against both independent lesson slots.
        expect([limit, shift, head, floor], why).toEqual([-3, -3, 245, 615]);
        near(ask - shift, debt);
        head = foot(upper) + least;
        floor = stop;
        expect([head, floor], why).toEqual([294.5, 607]);
        expect(room, why).toBe(least);
        expect(pieces('card.frame.default'), why).toEqual(primary.map(c => c.drawn));
        near(units(crest) - units(high.rect.y + high.rect.height), least);
        near(units(bottom), stop);
        const ink = page.items.flatMap(v => v.kind === 'text' && v.alpha > 0 && v.color.alpha > 0 ? [v] : []);
        const child = (r: Rect, el: LayoutElement): Rect => ({
          x: r.x + el.box![X]! * unit, y: r.y + el.box![Y]! * unit,
          width: el.box![W]! * unit, height: el.box![H]! * unit,
        });
        expect(pieces('plate.lesson.stud'), why).toEqual(hosts.flatMap(({ plate }, i) =>
          plate.children!.filter(k => k.part === 'plate.lesson.stud').map(k => child(plates[i]!.rect, k))));
        for (const [i, host] of hosts.entries()) {
          const tip = plates[i]!.rect, t = texts(pair[i]!)[0]!;
          expect(ink.filter(l => laps(l.rect, tip)), why).toEqual([t]);
          expect(t.rect, why).toEqual(child(tip, host.lines[0]!));
          expect(t.fit ?? 1, why).toBe(1);
        }
        const groups: Rect[][] = plates.map(p => [p.rect]);
        const counts = pieces('badge.count', 'badge.count.wide');
        expect(counts, why).toHaveLength(4);
        const buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
        for (const c of page.controls) {
          const group = [c.drawn, c.hit, ...c.over.map(v => v.rect)];
          groups.push(group);
          const i = buttons.indexOf(c);
          if (i < 0 && !primary.includes(c)) continue;
          expect(c.hit, why).toEqual(c.drawn);
          expect(Math.min(c.hit.width, c.hit.height), why).toBeGreaterThanOrEqual(48 * unit);
          if (i < 0) continue;
          near(units(c.drawn.y), tools[i]!.box![Y]!);
          near((c.drawn.y - lower.rect.y - lower.rect.height) / unit, margin);
          const own = counts.filter(r => laps(r, c.drawn));
          expect(own, why).toHaveLength(1);
          const count = own[0]!;
          near(units(count.y), toolTop);
          expect(ink.filter(t => inside(t.rect, count)), why).toHaveLength(1);
          group.push(count);
        }
        const d = designBox('ipad'), safe = placed([d.x, d.y, d.width, d.height]);
        for (const [i, group] of groups.entries()) for (const r of group) {
          expect(r.width > 0 && r.height > 0 && inside(r, safe), why).toBe(true);
          expect(groups.slice(i + 1).flat().filter(b => laps(r, b)), why).toEqual([]);
        }
        // The pinned equipment slots also paint rank diamonds. Only their
        // own contained pips are exempt from the three offer rows.
        const pinned = source.elements.filter(e => !e.hidden && e.part === 'slot.hud');
        expect(pinned, why).toHaveLength(12);
        for (const e of pinned) expect(slots, why).toContainEqual(placed(e.box!));
        const pips = page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 && v.piece?.part === 'pips'
          && !slots.some(s => inside(v.rect, s)) ? [v] : []);
        expect(pips, why).toHaveLength(15);
        for (const p of pips) expect(primary.filter(c => inside(p.rect, c.drawn)), why).toHaveLength(1);
        for (const t of ink) {
          if (plates.some(p => inside(t.rect, p.rect))) continue;
          const y = units(t.rect.y), last = units(t.rect.y + t.rect.height);
          if (last <= upper[Y]! || y >= toolTop) continue;
          expect(y >= top + ask && last <= stop, why + ' ' + t.text).toBe(true);
          expect(primary.filter(c => inside(t.rect, c.drawn)
            || c.over.some(v => badges.includes(v.rect) && inside(t.rect, v.rect))), why).toHaveLength(1);
        }
        for (const [i, c] of primary.entries()) {
          const [x, y, w] = rows[i]!.box!, start = y! + ask;
          expect(c.enabled, why).toBe(true);
          expect(c.drawn, why).toEqual(placed([x!, start, w!, stop - start]));
          near((lower.rect.y - c.drawn.y - c.drawn.height) / unit, margin);
          const own = badges.filter(b => c.over.some(v => v.rect === b));
          expect(own.length, why).toBeGreaterThan(0);
          for (const b of own) {
            near(units(b.y), top + ask);
            expect(ink.filter(t => c.over.includes(t) && inside(t.rect, b)), why).toHaveLength(1);
          }
          near(units(c.drawn.y + c.drawn.height), floor);
          near(rows[i]!.box![H]! - c.drawn.height / unit, debt + margin);
          // The last filled pip rises over its neighbours to pulse. Compare its slot,
          // not its place in the paint list, and check every slot against this offer.
          const marks = pips.filter(v => inside(v.rect, c.drawn)).sort((a, b) => a.rect.x - b.rect.x);
          const rank = marks.map(v => v.rect);
          const filled = at.ranksAtDraw[i]!;
          expect(Number.isInteger(filled) && filled > 0 && filled <= rank.length, why).toBe(true);
          for (const [j, m] of marks.entries())
            expect(m.piece!.state, why).toContain(j < filled ? 'filled' : 'empty');
          expect(rank, why).toHaveLength(5);
          const track = rows[i]!.children!.find(k => k.name.endsWith(' rank'))!;
          const line = child(c.drawn, track);
          expect(rank.map(p => [p.x, p.width, p.height]), why).toEqual(track.children!.map(k => {
            const b = child(line, k);
            return [b.x, b.width, b.height];
          }));
          for (const p of rank) near(units(p.y), units(rank[0]!.y));
          const face = ink.filter(t => inside(t.rect, c.drawn));
          expect(face.length, why).toBeGreaterThan(0);
          for (const t of face) {
            const lines = t.told ?? [t.text];
            expect([t.fit ?? 1, !!t.fade, !!t.ends, !t.clip || inside(t.rect, t.clip)], why + ' ' + t.text)
              .toEqual([1, false, false, true]);
            expect(lines.length > 0 && lines.length <= t.lines && t.sizePx > 0, why).toBe(true);
          }
          const art = page.items.flatMap(v => v.kind === 'rect' && v.art && v.alpha > 0
            && inside(v.rect, c.drawn) ? [v.rect] : []);
          expect(art.length, why).toBeGreaterThan(0);
          const cells = [...own, ...rank, ...art, ...face.map(t => t.rect)];
          for (const [n, r] of cells.entries()) {
            expect(r.width > 0 && r.height > 0, why).toBe(true);
            expect(cells.slice(n + 1).filter(b => laps(r, b)), why).toEqual([]);
          }
        }
      }
      if (at === first && cell === 'phoneUpright 1.25') {
        if (!upper || !high || !low || least === null || ask === null || room === null)
          throw new Error(why + ' missing native pair');
        expect(source, why).toEqual(layoutFile('level_up', 'hand_standard', 'upright_phone', scale));
        // Moving stock far enough up to clear the lower plate loses 59 at the crest.
        expect([top, end, air, ask, shift, ask - Math.min(air, low[Y]! - end)], why + ' short by shift alone')
          .toEqual([228.5, 663.5, 23.5, 14.5, -44.5, 59]);
        expect([upper, low], why).toEqual([[35, 201, 323, 36], [35, 619, 323, 60]]);
        const hosts = [at.placed(upper), at.placed(low)];
        expect(plates, why).toEqual(hosts.map((rect, i) => ({ rect, keys: [pair[i]] })));
        expect([platesOf(files.second!.elements), second.plates], why).toEqual([[], []]);
        const { unit, placed } = at;
        const visible = (...ids: string[]) => page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0
          && v.piece && ids.includes(v.piece.part) && !v.clip && !v.fade && !v.ends ? [v] : []);
        const boxes = (...ids: string[]) => visible(...ids).map(v => v.rect);
        const child = (r: Rect, b: readonly number[]) => ({
          x: r.x + b[X]! * unit, y: r.y + b[Y]! * unit, width: b[W]! * unit, height: b[H]! * unit,
        });
        const ink = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 ? [t] : []);
        expect(boxes(PLATE), why).toEqual(hosts);
        const lessons = platesOf(file.elements);
        expect(lessons.map(p => p.lines.map(l => l.text_key)), why).toEqual(pair.map(k => [k]));
        expect(boxes('plate.lesson.stud'), why).toEqual(lessons.flatMap(({ plate }, i) => {
          const studs = plate.children!.filter(e => e.part === 'plate.lesson.stud');
          expect(studs, why).toHaveLength(2);
          return studs.map(e => child(hosts[i]!, e.box!));
        }));
        for (const [i, r] of hosts.entries()) {
          const line = lessons[i]!.lines[0]!, slot = child(r, line.box!), t = texts(pair[i]!)[0]!;
          const lines = t.told ?? [t.text], size = sizeAt(line, file) * unit;
          expect(ink.filter(v => laps(v.rect, r)), why).toEqual([t]);
          expect([t.sizePx, t.fit ?? 1, t.weight, t.align, t.valign, lines.length, !!t.clip], why)
            .toEqual([size, 1, 700, 'center', 'middle', line.lines ?? 1, false]);
          expect(inside(t.rect, slot), why).toBe(true);
          near((t.rect.x - slot.x) / unit, 0);
          near(t.rect.width / unit, slot.width / unit);
          near(t.rect.height / unit, lines.length * t.lineHeight * size / unit);
          const measure = lineMeasure(line.style, t.weight, t.tracking);
          for (const s of lines) expect(measure!(s, size) / unit, why).toBeLessThanOrEqual(slot.width / unit + epsilon);
        }
        // Solve the span from the baseline, full stock stat steps and both filed gutters.
        const guides = handCards(file.elements), buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
        expect([primary.length, cards.length, guides.length, buttons.length], why).toEqual([3, 3, 3, 4]);
        expect(boxes('card.frame.default'), why).toEqual(primary.map(c => c.drawn));
        const stat = rows[0]!.children!.filter(e => / stat [12]$/.test(e.name));
        const body = guides[0]!.children!.find(e => e.name.endsWith(' description'))!;
        expect(stat.map(s => s.box![H]), why).toEqual([19.5, 19.5]);
        const extra = stat.reduce((h, e) => h + e.box![H]!, 0) - body.box![H]!;
        head = foot(upper) + least;
        floor = head + foot(guides[2]!.box!) - mark + extra;
        expect([least, extra, head, floor, low[Y]! - floor], why).toEqual([6, 0.5, 243, 612, 7]);
        near(room, least);
        const rank = rows[2]!.children!.find(e => e.name.endsWith(' rank'))!;
        for (const [i, c] of primary.entries()) {
          const g = guides[i]!.box!, r = c.drawn, stock = rows[i]!.box!;
          const frame = placed([stock[X]!, head + g[Y]! - mark + (i ? extra : 0), stock[W]!, g[H]! + (i ? 0 : extra)]);
          expect([c.enabled, r, c.hit], why).toEqual([true, frame, frame]);
          const own = badges.filter(b => c.over.some(v => v.rect === b));
          expect(own, why).toHaveLength(i === 2 ? 2 : 3);
          const prev = primary[i - 1]?.drawn;
          for (const b of own) {
            near((r.y - b.y) / unit, 12.5);
            near(b.height / unit, 25);
            expect(b.x >= r.x && b.x + b.width <= r.x + r.width, why).toBe(true);
            if (prev) near((b.y - prev.y - prev.height) / unit, 2);
            else near(units(b.y), head);
            expect(ink.filter(t => inside(t.rect, b)), why).toHaveLength(1);
          }
          const pips = visible('pips').filter(v => inside(v.rect, r)).sort((a, b) => a.rect.x - b.rect.x);
          expect(pips, why).toHaveLength(5);
          expect(pips.map(p => p.rect), why).toEqual(rank.children!.map(p => child(child(r, rank.box!), p.box!)));
          for (const [j, p] of pips.entries()) expect(p.piece!.state, why).toContain(j ? 'empty' : 'filled');
          const wells = boxes('well.art').filter(b => inside(b, r));
          expect(wells, why).toHaveLength(1);
          expect([wells[0]!.width, wells[0]!.height], why).toEqual([67 * unit, 64 * unit]);
          const face = ink.filter(t => inside(t.rect, r));
          expect(face.filter(t => t.text === words('run.card.rank_new')), why).toHaveLength(1);
          expect(face.length, why).toBeGreaterThanOrEqual(i === 0 ? 4 : i === 1 ? 3 : 2);
          const cells = [...own, ...wells, ...pips.map(p => p.rect), ...face.map(t => t.rect)];
          for (const [j, b] of cells.entries()) expect(cells.slice(j + 1).filter(v => laps(b, v)), why).toEqual([]);
        }
        const last = primary[2]!.drawn;
        near(units(last.y + last.height), floor);
        near((hosts[1]!.y - last.y - last.height) / unit, 7);
        // The strip alone retires. The XP rail and the round tools keep equal outer margins.
        expect([buried, slots.length], why).toEqual([true, 0]);
        for (const id of bars) {
          const pinned = source.elements.filter(e => !e.hidden && e.part === id && e.pin);
          expect(pinned, why).toHaveLength(1);
          expect(boxes(id), why).toEqual([placed(pinned[0]!.box!)]);
        }
        const xp = boxes('bar.xp.track')[0]!, counts = boxes('badge.count', 'badge.count.wide');
        const rims = boxes('button.round.iron', 'button.round.lit', 'button.round.gold');
        expect([counts.length, rims.length], why).toEqual([4, 4]);
        const groups = [...hosts.map(r => [r]), ...primary.map(c => [c.drawn, c.hit, ...c.over.map(v => v.rect)])];
        for (const [i, c] of buttons.entries()) {
          const r = c.drawn, count = counts.filter(b => laps(b, r));
          expect([c.hit, r], why).toEqual([r, placed([68.5 + i * 68, 735.5, 52, 56.5])]);
          expect(rims.filter(b => inside(b, r)), why).toEqual([child(r, [0, 4.5, 52, 52])]);
          expect(count, why).toHaveLength(1);
          near((count[0]!.y - r.y) / unit, 0);
          near((r.y - hosts[1]!.y - hosts[1]!.height) / unit, 56.5);
          near(852 - units(r.y + r.height), units(xp.y));
          groups.push([r, c.hit, ...count, ...c.over.map(v => v.rect)]);
        }
        for (const c of page.controls) if (!cards.includes(c) && !buttons.includes(c))
          groups.push([c.drawn, c.hit, ...c.over.map(v => v.rect)]);
        const box = designBox('upright_phone'), bounds = placed([box.x, box.y, box.width, box.height]);
        for (const [i, group] of groups.entries()) for (const r of group) {
          expect(r.width > 0 && r.height > 0 && inside(r, bounds), why).toBe(true);
          expect(groups.slice(i + 1).flat().filter(b => laps(r, b)), why).toEqual([]);
        }
      }
      if (cell === 'phoneUpright 1.5') {
        const opening = at === first, host = opening ? upper : tool;
        if (!host || (opening ? !high || tool || least === null || ask === null : upper || !low || above))
          throw new Error(why + ' missing or misplaced lesson');
        expect(source, why).toEqual(layoutFile('level_up', 'hand_standard', 'upright_phone', scale));
        expect(host, why).toEqual(opening ? [35, 202.5, 323, 41] : [35, 613, 323, 70]);
        const plate = at.placed(host), rail = end + air;
        expect(plates, why).toEqual([{ rect: plate, keys: [opening ? FIRST_CARD : CARD_TOOLS] }]);
        expect([top, end, air, rail], why).toEqual([144.5, 647.5, 39.5, 687]);
        // Translation runs out of air below H1 or drives H2 into the panel head.
        if (opening) {
          expect([least, foot(host) - top, ask, shift, ask! - shift], why + ' short by shift alone')
            .toEqual([6, 99, 105, 39.5, 65.5]);
          expect([mark, roomIn(file), least! - roomIn(file)!], why + ' nominal room').toEqual([245.5, 2, 4]);
        } else {
          expect([ask, shift, end - host[Y]!, rail - foot(host)], why + ' short by shift alone')
            .toEqual([null, -34.5, 34.5, 4]);
        }
        // Keep the stock head and footer. Price two or three full stat steps
        // instead of copying the two-line description or the narrower H2 art.
        const stock = rows[0]!.box!, closed = rows[2]!.box![H]!, tag = stock[Y]! - top;
        const gutters = rows.slice(1).map((e, i) => e.box![Y]! - foot(rows[i]!.box!));
        const stats = rows[0]!.children!.filter(e => / stat \d+$/.test(e.name));
        const budget = stats.slice(0, opening ? 2 : 3).reduce((sum, e) => sum + e.box![H]!, 0);
        const open = stock[H]! - stats.reduce((sum, e) => sum + e.box![H]!, 0) + budget;
        expect([stats.map(e => e.box![H]), closed, tag, gutters], why)
          .toEqual([[23.5, 23.5, 23.5, 23.5], 83.5, 15, [17, 17]]);
        const guides = handCards(file.elements);
        const sample = guides[0]!.children!.find(e => e.name.endsWith(' description'))!;
        expect(budget - sample.box![H]!, why + ' nominal body shortfall').toBe(opening ? 0.5 : 24);
        head = opening ? foot(host) + least! : top;
        const middle = head + tag + open + gutters[0]!, last = middle + closed + gutters[1]!;
        floor = last + closed;
        if (!opening) {
          expect(guides.map(e => e.box![H]), why).toEqual([204, 78.5, 77.5]);
          expect(mark + (floor - head) - host[Y]!, why + ' full stack from nominal crest').toBe(33.5);
        }
        expect([head, open, middle, last, floor, (opening ? rail : host[Y]!) - floor], why)
          .toEqual(opening ? [249.5, 210.5, 492, 592.5, 676, 11] : [144.5, 234, 410.5, 511, 594.5, 18.5]);
        const frames = [head + tag, middle, last].map((y, i) => at.placed([35, y, 323, i ? closed : open]));
        expect(pieces('card.frame.default'), why).toEqual(frames);
        expect(cards.map(c => [c.drawn, c.hit, c.enabled]), why).toEqual(frames.map(r => [r, r, true]));
        for (const [i, c] of cards.entries()) {
          const own = badges.filter(b => c.over.some(v => v.rect === b));
          expect(own.length, why).toBeGreaterThan(0);
          for (const b of own) {
            near((c.drawn.y - b.y) / at.unit, tag);
            near(b.height / at.unit, 2 * tag);
            const prev = frames[i - 1];
            if (prev) near((b.y - prev.y - prev.height) / at.unit, 2);
          }
        }
        const buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
        expect(tools.map(t => t.box), why).toEqual([[35, 687, 157.5, 52], [200.5, 687, 157.5, 52],
          [35, 747, 157.5, 52], [200.5, 747, 157.5, 52]]);
        // Stock prices translation only. Both hands wear the same uncapped round row.
        const row = upright150Tools(at, plate);
        expect(buttons, why).toHaveLength(row.length);
        for (const { button } of row)
          near(units(button.drawn.y) - (opening ? floor : foot(host)), opening ? 59.5 : 52.5);
        const groups = [[plate], ...page.controls.map(c => [c.drawn, c.hit, ...c.over.map(v => v.rect)])];
        const d = designBox('upright_phone'), bounds = at.placed([d.x, d.y, d.width, d.height]);
        for (const [i, group] of groups.entries()) for (const r of group) {
          expect(r.width > 0 && r.height > 0 && inside(r, bounds), why).toBe(true);
          expect(groups.slice(i + 1).flat().filter(v => laps(v, r)), why).toEqual([]);
        }
      }
      // H18: price translation alone before checking the actual two-column fill.
      if (at === second && cell === 'phoneSideways 1.5') {
        if (upper || !tool || above !== tool || !high || low || least === null || ask === null || room === null)
          throw new Error(why + ' missing or misfiled tools lesson');
        expect(source, why).toEqual(layoutFile('level_up', 'hand_standard', 'sideways_phone', scale));
        expect([top, end, foot(tool), least, air, shift, ask - air], why + ' short by shift alone')
          .toEqual([51.5, 368.5, 82, 15.5, 0, 0, 46]);
        expect(stood(first, CARD_TOOLS), why).toBeNull();
        expect(plates, why).toEqual([{ rect: at.placed(tool), keys: [CARD_TOOLS] }]);
        head = foot(tool) + least;
        floor = end;
        near(room, least);
        near((crest - high.rect.y - high.rect.height) / at.unit, least);
        const visible = (part: string) => page.items.flatMap(i => i.kind === 'rect' && i.piece?.part === part
          && i.alpha > 0 && !i.clip && !i.ends && !i.fade ? [i.rect] : []);
        expect(visible(PLATE), why).toEqual([high.rect]);
        expect(visible('plate.lesson.stud'), why).toEqual([at.placed([65, 44, 6, 6]), at.placed([613, 44, 6, 6])]);
        expect([buried, slots.length], why).toEqual([true, 0]);
        const life = at.placed(source.elements.find(e => e.name === 'health bar')!.box!);
        expect(hud, why).toEqual([life]);
        const buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
        expect([primary.length, cards.length, buttons.length], why).toEqual([3, 4, 4]);
        expect(visible('card.frame.default'), why).toEqual(cards.map(c => c.drawn));
        const box = designBox('sideways_phone'), bounds = at.placed([box.x, box.y, box.width, box.height]);
        const groups = [[high.rect], [life], ...page.controls.map(c => [c.hit, c.drawn, ...c.over.map(i => i.rect)])];
        for (const [i, group] of groups.entries()) for (const r of group) {
          expect(r.width > 0 && r.height > 0 && inside(r, bounds), why).toBe(true);
          expect(groups.slice(i + 1).flat().filter(b => laps(r, b)), why).toEqual([]);
        }
        for (const [i, c] of buttons.entries()) {
          const slot = tools[i]!;
          near(off(at, c.drawn, slot.box!), 0);
          expect(c.hit, why).toEqual(c.drawn);
          expect(visible(slot.part!), why).toContainEqual(c.drawn);
          near((c.drawn.x - high.rect.x - high.rect.width) / at.unit, 10);
        }
        near((buttons[0]!.drawn.y - life.y - life.height) / at.unit, 32);
        // Three equal frames; the next badge clears the previous foot by two.
        let ceiling = head;
        for (const [i, c] of primary.entries()) {
          const stock = rows[i]!.box!, r = c.drawn;
          const own = badges.filter(b => c.over.some(item => item.rect === b));
          expect(own.length, why).toBeGreaterThan(0);
          for (const b of own) {
            near(units(b.y), ceiling);
            near(b.height / at.unit, 30);
            expect(b.x >= r.x && b.x + b.width <= r.x + r.width, why).toBe(true);
          }
          near(off(at, r, [stock[X]!, ceiling + 15, stock[W]!, 74]), 0);
          expect([c.enabled, c.hit], why).toEqual([true, r]);
          ceiling = units(r.y + r.height) + 2;
        }
        near(ceiling - 2, floor);
        const open = cards[3]!, paneBox = open.drawn, row = primary[0]!.drawn;
        const slot = source.elements.find(e => e.name === 'card pane')!.box!;
        expect([open.id, open.enabled, open.hit], why).toEqual([PICK, true, paneBox]);
        near(off(at, paneBox, [slot[X]!, 112.5, slot[W]!, 256]), 0);
        near(units(paneBox.y), units(row.y));
        near(units(paneBox.y + paneBox.height), floor);
        near((paneBox.x - row.x - row.width) / at.unit, 8);
        near((buttons[0]!.drawn.x - paneBox.x - paneBox.width) / at.unit, 10);
      }
      // H16 spends the two gaps. H17 also redistributes row height;
      // only the first tip is filed on H1. Price both against stock.
      const single = cell === 'phoneSideways 1.5';
      if (at === first && (cell === 'phoneSideways 1.25' || single)) {
        if (!upper || tool !== (single ? null : upper) || !high || least === null || ask === null || room === null)
          throw new Error(why + ' missing or misfiled upper lesson');
        expect(source, why).toEqual(layoutFile('level_up', 'hand_standard', 'sideways_phone', scale));
        expect([foot(upper) - top, air, ask - air, least], why + ' short by shift alone')
          .toEqual(single ? [1.5, 0, 17, 15.5] : [6.5, 0, 22, 15.5]);
        if (single) {
          expect([top, end, roomIn(file)], why + ' stock endpoints and insufficient sample gap').toEqual([51.5, 368.5, 5.5]);
          expect(rows.map(e => e.box![H]!), why).toEqual([80.5, 107, 77.5]);
        }
        head = foot(upper) + least;
        floor = end;
        near(room, least);
        expect(plates, why).toEqual([{ rect: at.placed(upper), keys: single ? [FIRST_CARD] : pair }]);
        const visible = (part: string) => page.items.flatMap(i => i.kind === 'rect' && i.piece?.part === part
          && i.alpha > 0 && !i.clip && !i.ends && !i.fade ? [i.rect] : []);
        expect(visible(PLATE), why).toEqual([high.rect]);
        const buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
        expect([primary.length, cards.length, buttons.length], why).toEqual([3, 4, 4]);
        expect(visible('card.frame.default'), why).toEqual(cards.map(c => c.drawn));
        const box = designBox('sideways_phone'), bounds = at.placed([box.x, box.y, box.width, box.height]);
        const groups = [[high.rect], ...page.controls.map(c => [c.hit, c.drawn, ...c.over.map(i => i.rect)])];
        for (const [i, group] of groups.entries()) for (const r of group) {
          expect(r.width > 0 && r.height > 0 && inside(r, bounds), why).toBe(true);
          expect(groups.slice(i + 1).flat().filter(b => laps(r, b)), why).toEqual([]);
        }
        for (const [i, c] of buttons.entries()) {
          const slot = tools[i]!;
          near(off(at, c.drawn, slot.box!), 0);
          expect(c.hit, why).toEqual(c.drawn);
          expect(visible(slot.part!), why).toContainEqual(c.drawn);
        }
        // First badge on the full baseline, last foot fixed, equal loss
        // from the two stock gutters. This determines the middle row too.
        const losses: number[] = [];
        for (const [i, c] of primary.entries()) {
          const slot = rows[i]!, stock = slot.box!, r = c.drawn;
          const tag = slot.children!.find(k => k.name.startsWith('badge '))!.box!;
          near((r.x - at.placed(stock).x) / at.unit, 0);
          near(r.width / at.unit, stock[W]!);
          // H17: 265 stock points less 17 leaves 248. Three whole
          // 83-point rows take one further point from the two gutters.
          near(r.height / at.unit, single ? 83 : stock[H]!);
          expect([c.enabled, c.hit], why).toEqual([true, r]);
          const own = badges.filter(b => c.over.some(item => item.rect === b));
          expect(own.length, why).toBeGreaterThan(0);
          for (const b of own) {
            near((b.y - r.y) / at.unit, tag[Y]!);
            near(b.height / at.unit, tag[H]!);
            expect(b.x >= r.x && b.x + b.width <= r.x + r.width, why).toBe(true);
            expect(units(b.y), why).toBeGreaterThanOrEqual(head - epsilon);
          }
          if (i === 0) near(units(r.y) + tag[Y]!, head);
          else {
            const prior = primary[i - 1]!.drawn;
            const gap = (r.y - prior.y - prior.height) / at.unit;
            expect(gap + tag[Y]!, why).toBeGreaterThanOrEqual(-epsilon);
            if (single) near(gap, 18);
            losses.push(stock[Y]! - foot(rows[i - 1]!.box!) - gap);
          }
        }
        near(losses[0]!, losses[1]!);
        near(units(primary[2]!.drawn.y + primary[2]!.drawn.height), floor);
        const open = cards[3]!, r = open.drawn;
        const slot = source.elements.find(e => e.name === 'card pane')!.box!;
        expect([open.id, open.enabled, open.hit], why).toEqual([PICK, true, r]);
        near((r.x - at.placed(slot).x) / at.unit, 0);
        near(r.width / at.unit, slot[W]!);
        near(units(r.y), units(primary[0]!.drawn.y));
        near(units(r.y + r.height), foot(slot));
        near(foot(slot), floor);
        if (single) {
          near(units(r.y), 83.5);
          near(r.height / at.unit, 285);
        }
      }
      near(units(crest), head);
      near(units(at.begin), units(crest));
      near(units(bottom), floor);
      if (high && above && least !== null) {
        if (room === null) throw new Error(why + ' missing drawn gap');
        const gap = head - foot(above);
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
import { COMMITTED, frameIn } from '../../src/ui/kit-register';
import rules from '../../src/data/ui/rules.json';
import faceInk from '../../src/ui/face-ink.json';
import { baseUnder, capsOf, inkRow, stemRows, tailOf, tailRow } from '../../src/ui/strip-words';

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
import { bindHud, rankPlaces } from '../../src/ui/bind';
import { topFileOf } from '../../src/ui/hud-top';
import { SLOT_PART } from '../../src/ui/strip-words';
import { wellOf } from '../../src/ui/kit-register';

// Driven Game uses the ordinary presenter, not the live tablet selector or
// the stock lesson helper. Compare the actual painted wave, not just inventory.
for (const offset of [0, -1]) {
  it(`iPad earned presenter: pinned equipment and both lessons through read, lift and Back (${offset})`, async () => {
    await widths();
    const { id, moment } = HAND_STANDARD;
    const file = await loadLayout(id, moment, 'ipad', 100);
    await loadLayout(LESSONS, HAND_MOMENTS.first, 'ipad', 100);
    const sibling = (m: string) => loadedLayout(id, m, 'ipad', 100);
    const core = createCore({ seed: showcase.seed + offset, window: windowOf('ipad'), handMoment: false });
    core.act(RIDE);
    until(core, () => !!handOf(core), 'earned hand');
    const state = core.state()!, ui = core.ui();
    for (let i = 0; i < 20; i++) core.step();
    const h = handOf(core)!;
    expect(takesPress(core, h)).toBe(true);
    if (offset < 0) expect(h.cards.some(c => !c.isNew && c.rank > 1)).toBe(true);
    const lay = core.layout(), unit = lay.pxPerUnit, hud = topFileOf(lay, 100)!;
    const draw = (source: LayoutFile) => compose(source, lay, { words, nameOf, overScene: true, shut: core.shut,
      deviceScale: core.window().deviceScale, cut: part => !!COMMITTED.parts[part],
      iconWidth: (id, height) => iconWidth(COMMITTED, id, height), well: (id, rect) => wellOf(COMMITTED, id, rect) });
    const wave = structuredClone(hud.elements);
    bindHud(wave, state);
    const homes = wave.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
    const native = draw({ ...hud, elements: homes });
    const slots = (page: typeof native) => page.items.filter(i => i.kind !== 'text' && i.piece?.part === SLOT_PART);
    const bottom = Math.max(...slots(native).map(p => p.rect.y + p.rect.height));
    const weapon = state.build.weapons[0]!;
    expect([lay.widthPx, lay.heightPx, unit, bottom / unit, homes.length, weapon.item])
      .toEqual([2048, 1536, 2, 198, 12, 'greatsword']);
    expect(rankPlaces(homes[0]!).filter(p => p.state?.includes('filled'))).toHaveLength(weapon.rank);
    expect(native.items.filter(i => i.kind !== 'text' && i.art?.address === itemAddress(weapon.item))).toHaveLength(1);
    const pair = [FIRST_CARD, CARD_TOOLS];
    let before = structuredClone([h, state.charges, state.stats.cards]);
    let targets: unknown;
    function read(phase: string) {
      const laid = bound(id, file, state, ui, true, sibling, core.view(), core.flashing(), 'presenter', false);
      const page = draw(laid), gear = slots(page);
      expect(gear.length, phase + ' lit homes').toBe(homes.length);
      const start = page.items.indexOf(gear[0]!), end = start + native.items.length;
      expect(page.items.slice(start, end), phase).toEqual(native.items);
      for (const p of gear) {
        expect(p.alpha).toBe(1);
        expect(page.items.slice(end).some(i => i.alpha > 0 && laps(i.rect, p.rect)), phase).toBe(false);
      }
      const controls = page.controls.filter(c => !c.unseen && /^(card:|run\.card\.tool_)/.test(c.id));
      expect(controls).toHaveLength(7);
      const positions = controls.map(c => [c.id, c.hit, c.drawn, c.enabled]);
      targets ??= positions;
      expect(positions, phase).toEqual(targets);
      for (const c of controls) for (const r of [c.hit, c.drawn, ...c.over.map(o => o.rect)])
        expect((r.y - bottom) / unit, phase).toBeGreaterThanOrEqual(handInputs.rule.rows_clear_pt);
      const labels = page.items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
        && pair.some(key => words(key) === i.text) ? [i] : []);
      expect(labels.map(i => i.text), phase).toEqual(pair.map(key => words(key)));
      for (const t of labels) {
        expect(!t.clip && !t.fade && !t.ends && (t.fit ?? 1) === 1).toBe(true);
        expect(page.items.slice(page.items.indexOf(t) + 1).some(i => i.alpha > 0 && laps(t.rect, i.rect)), phase).toBe(false);
      }
      const sheet = laid.elements.filter(e => e.name.startsWith('detail card') && !e.hidden);
      if (ui.handDetail && 'card' in ui.handDetail) {
        const index = ui.handDetail.card;
        expect(sheet.map(e => e.name)).toEqual(['detail card ' + handOf(core)!.cards[index]!.item]);
        const [x, y, w, height] = sheet[0]!.box!;
        const face = { x: x * unit, y: y * unit, width: w * unit, height: height * unit };
        expect(controls.filter(c => laps(c.drawn, face)).map(c => c.id)).toEqual(['card:' + index]);
      } else expect(sheet).toHaveLength(0);
      if (ui.handDetail && 'tool' in ui.handDetail)
        expect(laid.elements.filter(e => !e.hidden && e.name.startsWith('detail tool')).map(e => e.name))
          .toEqual(['detail ' + ui.handDetail.tool]);
      // A covered face and its sheet each carry a rank. Count only the
      // exposed words, not the matching face still composed underneath.
      const ranks = handOf(core)!.cards.map(c => c.isNew ? words('run.card.rank_new')
        : words('run.card.rank_change', { from: c.rank - 1, to: c.rank }));
      const visible = page.items.flatMap((t, i) => t.kind === 'text' && t.alpha * t.color.alpha > 0
        && ranks.includes(t.text) && !page.items.slice(i + 1).some(v => v.kind !== 'text' &&
          v.piece?.part.startsWith('card.frame.') && v.alpha === 1 && laps(v.rect, t.rect)) ? [t.text] : []);
      expect(visible.sort(), phase).toEqual(ranks.sort());
      expect([handOf(core), state.charges, state.stats.cards]).toEqual(before);
      expect(core.handSubmittedPair()).toBe(false);
      expect(ui.lessonsSeen?.filter(k => pair.includes(k))).toEqual([]);
      return controls;
    }
    const stock = bound(id, file, state, ui, true, sibling, core.view(), core.flashing());
    expect(slots(draw(stock))).toHaveLength(0);
    const foreign = structuredClone(file);
    foreign.screen += ' unknown';
    expect(slots(draw(bound(id, foreign, state, ui, true, sibling, core.view(), core.flashing(), 'presenter')))).toHaveLength(0);
    const controls = read('earned');
    for (const card of controls.filter(c => c.id.startsWith('card:'))) {
      expect(core.handRest(card)).toBe(true);
      if (card.id === PICK) for (let step = 0; step < 25; step++) core.step();
      else core.handRested(settingNumber('level_up_long_press_s'));
      expect(ui.handDetail).toEqual({ card: Number(card.id.slice(5)) });
      read('held ' + card.id);
      expect(core.handLift()).toBe('read');
      read('lifted ' + card.id);
    }
    for (const tool of controls.filter(c => c.id.startsWith('run.card.tool_'))) {
      expect(core.handRest(tool)).toBe(true);
      core.handRested(settingNumber('level_up_long_press_s'));
      expect(ui.handDetail).toEqual({ tool: tool.name });
      read('held ' + tool.id);
      expect(core.handLift()).toBe('read');
      read('lifted ' + tool.id);
    }
    core.setAttached({ keyboard: true });
    core.setRideDevice('keys');
    core.act('back');
    expect([ui.handMode, ui.lesson?.device, core.screen().moment]).toEqual(['pick', 'keys', moment]);
    read('Back');
    core.handFocus(controls.find(c => c.id === PICK)!);
    expect(ui.handFocus).toEqual({ card: 0 });
    read('keyboard focus');
    core.handFocus(null);
    const lost = await loadLayout('controller_lost', 'ctrl_lost_over_overlay', 'ipad', 100);
    const prompt = draw(bound('controller_lost', lost, state, { ...ui, controllerLost: true },
      true, undefined, core.view(), core.flashing(), 'presenter'));
    expect(slots(prompt)).toEqual(slots(native));
    expect(prompt.controls.some(c => controls.some(under => under.id === c.id))).toBe(false);
    core.setRideDevice('touch');
    const paid = state.charges.reroll;
    expect(core.act('run.card.tool_reroll')).toBe('input');
    core.step();
    const next = toHand(core, FIRST - 1);
    expect([next.handNo, next.op, state.charges.reroll, state.stats.cards]).toEqual([FIRST, 2, paid - 1, 0]);
    before = structuredClone([next, state.charges, state.stats.cards]);
    targets = undefined;
    const again = read('rerolled').find(c => c.id === PICK)!;
    expect(core.handRest(again)).toBe(true);
    core.handRested(settingNumber('level_up_long_press_s'));
    read('rerolled held');
    expect(core.handLift()).toBe('read');
    read('rerolled lifted');
  }, RIDES_LOOP_MS);
}

// The ordinary presenter carries the held object. The disk copy in look()
// deliberately has no such authority and supplies the unchanged layout here.
for (const handMoment of [false, true]) for (const offset of [0, -1]) {
  it(`iPad first deal: one New per offer (moment ${handMoment}, seed offset ${offset})`, async () => {
    await widths();
    const { id, moment } = HAND_STANDARD;
    const file = await loadLayout(id, moment, 'ipad', 100);
    await loadLayout(LESSONS, HAND_MOMENTS.first, 'ipad', 100);
    expect(COMMITTED.parts['ribbon.card']).toBeDefined();
    const sibling = (m: string) => loadedLayout(id, m, 'ipad', 100);
    expect(sibling(moment)).toBe(file);
    const disk = layoutFile(id, moment, 'ipad');
    expect(file).not.toBe(disk);
    const core = createCore({ seed: showcase.seed + offset, window: windowOf('ipad'), handMoment });
    core.setTextSize(100);
    core.act(RIDE);
    until(core, () => !!handOf(core), 'first deal arrives');
    const hand = handOf(core)!, state = core.state()!, ui = core.ui();
    expect([hand.handNo, hand.op, hand.cards.length, ui.lesson?.device, takesPress(core, hand)])
      .toEqual([FIRST, 1, 3, 'touch', false]);
    const fresh = words('run.card.badge_new');
    expect(fresh).toBe(words('run.card.rank_new'));
    const counts: Record<string, number[]> = {}, expected: Record<string, number[]> = {};
    const snapshot = () => JSON.stringify([state, ui, core.replay()!.inputs, core.handSubmittedPair()]);
    function read(phase: string) {
      expect(core.screen()).toMatchObject({ id, moment });
      const before = snapshot();
      const bind = (source: LayoutFile, facts = ui) =>
        bound(id, source, state, facts, true, sibling, core.view(), core.flashing(), 'presenter', false);
      const laid = bind(file), stock = bind(disk);
      const page = compose(laid, core.layout(), { words, nameOf, overScene: true, shut: core.shut,
        deviceScale: core.window().deviceScale, cut: part => !!COMMITTED.parts[part] });
      const cards = page.controls.filter(c => c.id.startsWith('card:') && !c.unseen);
      const rows = handCards(stock.elements);
      const ink = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 ? [t] : []);
      const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
      const copies: number[] = [], want: number[] = [];
      for (const c of cards) {
        const i = Number(c.id.slice('card:'.length)), offer = hand.cards[i]!;
        const row = rows.find(r => r.name === 'card ' + offer.item)!;
        expect(c.name).toBe(row.name);
        const kids = row.children!.filter(k => !k.hidden);
        const badge = kids.find(k => k.text_key === 'run.card.badge_new');
        const rank = kids.find(k => k.text_key === 'run.card.rank_new');
        const face = ink.filter(t => t.rect.x >= c.drawn.x && t.rect.x + t.rect.width <= c.drawn.x + c.drawn.width
          && t.rect.y >= c.drawn.y && t.rect.y + t.rect.height <= c.drawn.y + c.drawn.height);
        expect(face.some(t => clean(t.text) === clean(nameOf(offer.item!))), phase).toBe(true);
        // over holds only the pieces crossing the rim. Locate the interior
        // caption at its own position, never count the sheet above it.
        const tags = ink.filter(t => c.over.includes(t) && t.text === fresh);
        const unit = core.layout().pxPerUnit;
        const ranks = rank ? face.filter(t => t.text === fresh && t.rect.x === c.drawn.x + rank.box![X]! * unit
          && t.rect.y === c.drawn.y + rank.box![Y]! * unit) : [];
        if (badge) {
          expect([offer.isNew, !!rank], phase).toEqual([true, true]);
          expect(badge.part).toBe('ribbon.card');
          expect(tags.filter(t => t.rect.y < c.drawn.y && !t.clip && !t.fade && !t.ends
            && (t.fit ?? 1) === 1 && (t.told ?? [t.text]).join(' ') === fresh), phase).toHaveLength(1);
          rank!.hidden = true;
        }
        copies.push(tags.length + ranks.length);
        want.push(offer.isNew ? 1 : 0);
      }
      counts[phase] = copies;
      expected[phase] = want;
      // Include the detail sheet's own rank, pips, slots, targets, lessons
      // and all other words in the comparison, not the count for a card.
      expect.soft(JSON.stringify(laid) === JSON.stringify(stock), phase + ': only duplicate face labels').toBe(true);
      if (phase === 'ready') {
        expect(cards.map(c => [c.id, c.enabled])).toEqual(hand.cards.map((_, i) => ['card:' + i, true]));
        expect(want).toContain(1);
        expect(ink.filter(t => clean(t.text) === clean(words('run.card.title')))).toHaveLength(1);
        expect(platesOf(laid.elements).flatMap(p => p.lines.map(l => l.text_key))).toContain(FIRST_CARD);
        for (const other of [{ ...ui, controllerLost: true }, { ...ui, handChain: { from: 1, to: 2 } }]) {
          expect(bind(file, other)).toEqual(bind(disk, other));
        }
      }
      if (phase === 'detail') {
        const rest = bind(file, { ...ui, handDetail: null });
        // Unframed lessons lower the cards only without a detail. Tracery
        // uses the animated rest, where the entire underlying row is stable.
        const captions = (f: LayoutFile) => handCards(f.elements).map(row =>
          row.children!.filter(k => k.text_key === 'run.card.rank_new').map(k => k.hidden));
        expect(captions(laid)).toEqual(captions(rest));
        if (handMoment) expect(handCards(laid.elements)).toEqual(handCards(rest.elements));
        expect(laid.elements.some(e => e.name.startsWith('detail card'))).toBe(true);
      }
      expect(snapshot() === before).toBe(true);
      expect(file).toEqual(disk);
      return cards;
    }
    read('arrival');
    if (handMoment) {
      until(core, () => !!ui.handMoment?.parts.cards.some(c => c.light > 0 && c.rise > 0), 'first rising card');
      expect(ui.handMoment?.name).toBe('entrance');
      expect(read('stagger').length).toBeGreaterThan(0);
    }
    toHand(core, FIRST - 1);
    const cards = read('ready');
    const index = hand.cards.findIndex(c => c.isNew);
    expect(core.handRest(cards[index]!)).toBe(true);
    core.handRested(settingNumber('level_up_long_press_s'));
    expect(ui.handDetail).toEqual({ card: index });
    read('detail');
    expect(core.handLift()).toBe('read');
    expect(ui.handDetail).toBeNull();
    read('lift');
    expect(core.act('run.card.tool_hold')).toBe('screen');
    expect(ui.handMode).toBe('hold');
    core.setAttached({ keyboard: true });
    core.setRideDevice('keys');
    expect(core.act('back')).toBe('screen');
    expect([ui.handMode, ui.lesson?.device, handOf(core)]).toEqual(['pick', 'keys', hand]);
    read('back');
    expect(counts).toEqual(expected);
  }, RIDES_LOOP_MS);
}

// The old larger-Text equality preserved both copies of New. Keep the
// entire native layout except the direct rank that repeats a fitted badge.
// The open pane repeats an id, not a physical face: it needs its own New.
for (const pct of [100, 125, 150] as const) {
  it('iPad first deal ' + pct + ': one New per face through Hold, Banish and Cancel', async () => {
    await widths();
    const family = 'ipad', core = makeCore(family, showcase.seed);
    core.setTextSize(pct);
    const standard = await loadLayout('level_up', 'hand_standard', family, pct);
    for (const m of ['hand_pick_hold', 'hand_pick_banish']) await loadLayout('level_up', m, family, pct);
    await loadLayout('banish_confirm', formMoment('banish_confirm', 'banish_new', family, pct), family, pct);
    await loadLayout(LESSONS, HAND_MOMENTS.first, family, pct);
    core.act(RIDE);
    const first = toHand(core, FIRST - 1), lay = core.layout(), win = core.window();
    const offers = structuredClone(first.cards), initial = core.state()!;
    const kept = structuredClone([initial.charges, initial.build.banished, initial.meta.start.loan]);
    expect([lay.family, win.touch, core.store.textSizePct()]).toEqual([family, true, pct]);
    expect(offers.map(c => c.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
    for (const c of offers) {
      expect(c).toMatchObject({ isNew: true, held: false, rank: 1 });
      expect(c.item).not.toBe(core.state()!.meta.start.loan);
    }
    const fresh = words('run.card.badge_new');
    expect([fresh, words('run.card.rank_new')]).toEqual(['New', 'New']);
    const held = (id: string, m: string) => loadedLayout(id, m, family, pct);
    const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
      && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
    const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
    const inputs = () => core.replay()!.inputs.map(i => 'position' in i ? [i.type, i.position] : [i.type]);
    function read(mode: 'pick' | 'hold' | 'banish', phase: string, chosen = 0, asking = false) {
      const h = handOf(core)!, ui = core.ui(), screen = core.screen(), id = asking ? 'banish_confirm' : 'level_up';
      const moment = asking ? 'banish_new' : mode === 'pick' ? 'hand_standard' : 'hand_pick_' + mode;
      const open = pct === 150 ? chosen : null;
      const state = core.state()!;
      expect([state.charges, state.build.banished, state.meta.start.loan], phase).toEqual(kept);
      expect([h.handNo, h.op, h.cards, h.banishAsk, takesPress(core, h)], phase)
        .toEqual([FIRST, 1, offers, asking ? 1 : null, true]);
      expect([screen.id, screen.moment, ui.handMode, ui.handOpen, ui.lesson?.device, ui.handMoment ?? null], phase)
        .toEqual([id, moment, mode, open, 'touch', null]);
      const from = formMoment(screen.id, screen.moment!, family, pct);
      const sibling = (m: string) => held(id, m);
      const file = sibling(from)!, disk = layoutFile(id, from, family, scaleOf(core));
      if (mode === 'pick') expect(file, phase).toBe(standard);
      expect(file, phase).not.toBe(disk);
      expect(file, phase).toEqual(disk);
      const room = roomUnderBanner(id, file, screen.moment, core.banner(), sibling);
      expect(room.file, phase).toBe(file);
      const bind = (source: LayoutFile) =>
        bound(id, source, core.state(), ui, true, room.sibling, core.view(), core.flashing(), 'presenter', false);
      const stock = bind(disk), actual = bind(room.file);
      expect(handCards(actual.elements), phase).toHaveLength(3);
      const page = compose(overRide(underBanner(id, core.saveStands(), actual, held)!), lay, {
        overScene: true, words, nameOf, deviceScale: win.deviceScale, shut: core.shut,
        cut: p => !!COMMITTED.parts[p], well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, size) => iconWidth(COMMITTED, p, size),
      });
      const cards = page.controls.filter(c => c.id.startsWith('card:'));
      const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 && t.sizePx > 0 ? [t] : []);
      const rows = handCards(stock.elements), panes = stock.elements.filter(e => !e.hidden && e.name === 'card pane');
      expect([rows.length, panes.length, cards.length], phase).toEqual([3, open === null ? 0 : 1, open === null ? 3 : 4]);
      for (const [i, row] of [...rows, ...panes].entries()) {
        const n = i === 3 ? chosen : i, offer = offers[n]!, c = cards[i]!, box = c.drawn;
        const why = phase + ' ' + row.name + ' ' + offer.item;
        expect(row.name, why).toBe(i === 3 ? 'card pane' : 'card ' + offer.item);
        expect([c.id, c.name, c.enabled, c.unseen], why).toEqual(['card:' + n, row.name, !asking, false]);
        const face = labels.filter(t => inside(t.rect, box));
        expect(face.map(t => clean(t.text)), why).toContain(clean(nameOf(offer.item!)));
        const kids = row.children!.filter(k => !k.hidden);
        const ranks = kids.filter(k => k.text_key === 'run.card.rank_new' && k.name.endsWith(' rank words'));
        const badges = kids.filter(k => k.text_key === 'run.card.badge_new');
        expect(ranks, why).toHaveLength(1);
        const tags = labels.filter(t => c.over.includes(t) && t.text === fresh);
        expect(badges, why).toHaveLength(1);
        expect(tags, why).toHaveLength(1);
        const tag = tags[0]!;
        const rim = c.over.filter(v => v.kind === 'rect' && v.alpha > 0 && !v.clip && !v.fade && !v.ends
          && ['pill.dark.plain', 'ribbon.card'].includes(v.piece?.part ?? '') && inside(tag.rect, v.rect)
          && v.rect.y < box.y && laps(v.rect, box) && inside(v.rect, lay.safe));
        const fitted = rim.length === 1 && tag.rect.y < box.y && !tag.clip && !tag.fade && !tag.ends
          && (tag.fit ?? 1) === 1 && (tag.told ?? [tag.text]).join(' ') === fresh;
        // Unreadable ink cannot replace the rank. This deal fits every badge.
        if (fitted) ranks[0]!.hidden = true;
        expect.soft(fitted, why + ' fitted New badge').toBe(true);
        expect.soft(Number(fitted) + face.filter(t => t.text === fresh).length, why + ' visible New').toBe(1);
        const pips = page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 && v.piece?.part === 'pips'
          && inside(v.rect, box) ? [v] : []).sort((a, b) => a.rect.x - b.rect.x);
        expect(pips, why).toHaveLength(5);
        for (const [j, pip] of pips.entries()) expect(pip.piece!.state, why).toContain(j < offer.rank ? 'filled' : 'empty');
      }
      expect.soft(handCards(actual.elements), phase + ': native rows').toEqual(rows);
      expect.soft(JSON.stringify(actual) === JSON.stringify(stock), phase + ': only direct duplicate ranks').toBe(true);
      expect(file, phase).toEqual(disk);
      const said = labels.map(t => clean(t.text));
      if (asking) {
        expect(said).toContain(clean(words('run.card.banish_new', { item: nameOf(offers[1]!.item!) })));
        for (const key of ['run.card.cancel', 'run.card.banish_confirm']) {
          expect(page.controls.filter(c => c.id === key && c.enabled && !c.unseen)).toHaveLength(1);
          expect(said).toContain(clean(words(key)));
        }
      } else {
        const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
        expect(tools, phase).toHaveLength(4);
        for (const key of mode === 'pick' ? ['hold', 'banish'] : [mode])
          expect(tools.filter(c => c.id === 'run.card.tool_' + key && c.enabled && !c.unseen), phase).toHaveLength(1);
        if (mode !== 'pick') {
          expect(said, phase).toContain(clean(words('run.card.pick_' + mode)));
          const cancel = handTools(actual.elements).filter(e => e.name === 'tool ' + mode);
          expect(cancel.map(e => e.text_key), phase).toEqual(['run.card.tool_cancel']);
        }
      }
      return cards;
    }
    const start = inputs(), hold = 'run.card.tool_hold', banish = 'run.card.tool_banish';
    function tool(key: string) {
      expect(core.act(key)).toBe('screen');
      expect(core.step()).toBe(true);
    }
    read('pick', 'deal');
    tool(hold);
    read('hold', 'Hold');
    tool(hold);
    read('pick', 'disarm');
    tool(banish);
    let cards = read('banish', 'Banish');
    function second(action: 'screen' | 'input') {
      const card = cards[1]!;
      expect(core.handRest(card)).toBe(true);
      expect(core.handLift()).toBe('tap');
      expect(core.act(card.id)).toBe(action);
      expect(core.step()).toBe(true);
    }
    if (pct === 150) {
      second('screen');
      cards = read('banish', 'open Blight', 1);
    }
    expect(inputs()).toEqual(start);
    second('input');
    read('banish', 'prompt', 1, true);
    expect(inputs()).toEqual([...start, ['banish', 1]]);
    expect(core.act('run.card.cancel')).toBe('input');
    expect(core.step()).toBe(true);
    read('pick', 'Cancel', 1);
    expect(inputs()).toEqual([...start, ['banish', 1], ['cancel']]);
  }, RIDES_LOOP_MS);
}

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

// Every other new relic in the sample, including its longest description and
// recipe. Ordinary draw commands only: no presenter, submission or choice.
it('O2673 iPad 100: other first-deal relics keep their words and partners clear of both lessons or retain stock', async () => {
  await widths();
  expect(lineMeasure('ink_text')).not.toBeNull();
  const stock = layoutFile('level_up', 'hand_standard', 'ipad', 1);
  const native = layoutFile(LESSONS, HAND_MOMENTS.first, 'ipad', 1);
  const rows = handCards(stock.elements), samples = rows.flatMap(e => e.children!);
  const tools = handTools(stock.elements).filter(e => e.kind === 'tool');
  const pair = [FIRST_CARD, CARD_TOOLS], low = plateBox(native, CARD_TOOLS)!;
  const air = Math.min(...tools.map(e => e.box![Y]!)) - low[Y]! - low[H]!;
  const bottom = low[Y]! - air, cut = rows[0]!.box![Y]! + rows[0]!.box![H]! - bottom;
  expect([air, cut]).toEqual([8, 33]);
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  const end = (e: LayoutElement) => e.box![Y]! + e.box![H]!;
  const stat = samples.find(e => e.name.endsWith(' stat 1'))!.box![H]!;
  const feet = samples.filter(e => / foot \d+$/.test(e.name));
  const step = Math.min(...feet.map(e => e.box![H]!));
  const last = Math.max(...feet.map(end)) - cut;
  const bodies = rows.map(r => r.children!.filter(e => / (stat \d+|description)$/.test(e.name)));
  const rules = rows.map(r => r.children!.find(e => e.name.endsWith(' foot rule'))!.box![Y]!);
  const gap = Math.min(...bodies.map((body, i) => rules[i]! - Math.max(...body.map(end))));
  let paired = 0;
  for (const offset of [-1, 1, -2, 2, -3, 3, -4, 4]) {
    const core = makeCore('ipad', showcase.seed + offset);
    core.setTextSize(100);
    core.act(RIDE);
    const h = toHand(core, FIRST - 1), state = core.state()!, ui = core.ui();
    if (!h.cards.some(c => c.kind === 'relic' && c.isNew && c.item && c.item !== 'relic_trolls_heart')) continue;
    const why = [offset, ...h.cards.map(c => c.item)].join(' '), before = structuredClone(h);
    expect([h.handNo, h.op, h.cards.length, ui.handMoment ?? null, ui.handMode, ui.lesson?.device], why)
      .toEqual([FIRST, 1, 3, null, 'pick', 'touch']);
    expect(firstHandLesson(state, ui)?.keys, why).toEqual(pair);
    const at = look(core), { page, unit, placed } = at;
    const both = stood(at, CARD_TOOLS) !== null, keys = both ? pair : [FIRST_CARD];
    if (both) paired++;
    expect(at.source, why).toEqual(stock);
    expect(at.plates, why).toEqual(keys.map(key => ({ rect: placed(plateBox(native, key)!), keys: [key] })));
    expect(handLessonLaid(state, ui, core.screen(), 'ipad', 100), why).toEqual(keys);
    expect([at.covers, roomOn(at)], why).toEqual([false, 56.5]);
    const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 ? [t] : []);
    const said = (t: typeof labels[number]) => clean((t.told ?? [t.text]).join(' '));
    function whole(t: typeof labels[number], size: number, host: Rect) {
      const lines = t.told ?? [t.text], measure = lineMeasure('small', t.weight, t.tracking)!;
      const icon = t.icon ? iconWidth(COMMITTED, t.icon.piece, t.icon.h) + t.icon.gap : 0;
      expect([said(t), inside(t.rect, host), !!(t.clip || t.ends || t.fade)], why).toEqual([clean(t.text), true, false]);
      expect(lines.length, why).toBeLessThanOrEqual(t.lines);
      expect(t.sizePx, why).toBeGreaterThan(0);
      if (!both && size !== 20) return; // Stock can already fit down; H15 may not.
      expect([t.sizePx, t.fit ?? 1], why + ': ' + t.text).toEqual([size * unit, 1]);
      for (const line of lines) expect(measure(line, t.sizePx) + icon, why + ': ' + line).toBeLessThanOrEqual(t.rect.width + 1e-7);
      expect(lines.length * t.sizePx * t.lineHeight, why).toBeLessThanOrEqual(t.rect.height + 1e-7);
      expect(labels.filter(l => l !== t && laps(l.rect, t.rect)).map(said), why + ': ' + t.text).toEqual([]);
      expect(page.items.slice(page.items.indexOf(t) + 1).some(v => v.kind !== 'text' && v.alpha > 0
        && (v.piece || v.art || v.fill?.alpha || v.stroke?.alpha || v.wash || v.glow) && laps(v.rect, t.rect)), why + ': ' + t.text).toBe(false);
    }
    for (const key of pair) {
      const ink = labels.filter(t => clean(t.text) === words(key) || said(t) === words(key));
      expect(ink, why).toHaveLength(keys.includes(key) ? 1 : 0);
      if (ink.length) whole(ink[0]!, 20, placed(plateBox(native, key)!));
    }
    const cards = page.controls.filter(c => c.id.startsWith('card:'));
    const buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
    expect([cards.length, buttons.length], why).toEqual([3, 4]);
    for (const [i, b] of buttons.entries()) expect([b.hit, b.drawn.y, b.drawn.width, b.drawn.height], why)
      .toEqual([b.drawn, placed(tools[i]!.box!).y, 56 * unit, 60.5 * unit]);
    const parts = page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 && !v.clip && !v.ends && !v.fade ? [v] : []);
    expect(parts.filter(v => v.piece?.part === 'card.frame.default').map(v => v.rect), why).toEqual(cards.map(c => c.drawn));
    let tight = false;
    for (const [i, c] of cards.entries()) {
      const offer = h.cards[i]!, id = offer.item!, box = rows[i]!.box!, r = c.drawn;
      const frame = placed([box[X]!, box[Y]!, box[W]!, box[H]! - (both ? cut : 0)]);
      expect(c, why).toMatchObject({ id: 'card:' + i, name: 'card ' + id, enabled: true, drawn: frame, hit: frame });
      const body = bodyLines(offer.kind, id, offer.rank, state.meta.level.land).map(l => clean(words(l.key, l.vars)));
      const recipe = partnerLine(offer.kind, id)!, foot = [clean(words(recipe.key, recipe.vars))];
      const { mount } = cardTold(state, offer);
      if (mount) foot.unshift(clean(words('run.card.mutation_line', { stage: nameOf(LINES[mount.element.toLowerCase()]![mount.stage - 1]!) })));
      const title = clean(nameOf(id)), small = [...foot];
      if (offer.kind === 'weapon') small.push(clean(words('card.element.' + factsOf(id)!.element.toLowerCase())));
      const rank = offer.isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: offer.rank - 1, to: offer.rank });
      const face = labels.filter(t => inside(t.rect, r));
      expect(face.map(said).sort(), why).toEqual([title, clean(rank), ...body, ...small].sort());
      for (const t of face) whole(t, said(t) === title ? 30 : small.includes(said(t)) ? 16 : 18, r);
      const art = parts.filter(v => v.art && inside(v.rect, r));
      expect(art.map(v => v.art!.address).sort(), why).toEqual([id, ...partnerItems(offer.kind, id)].map(itemAddress).sort());
      const pips = parts.filter(v => v.piece?.part === 'pips' && inside(v.rect, r));
      expect(pips, why).toHaveLength(5);
      const badges = parts.filter(v => c.over.includes(v) && (v.piece?.part === 'pill.dark.plain' || v.piece?.part === 'ribbon.card'));
      expect(badges.length, why).toBeGreaterThan(0);
      const cells = [...art, ...pips, ...face, ...badges].map(v => v.rect);
      if (both) for (const [j, a] of cells.entries()) expect(cells.slice(j + 1).filter(b => laps(a, b)), why).toEqual([]);
      // A rejection needs actual pressure even before trying a higher divider.
      // Count drawn line breaks, not a character estimate or the planner's verdict.
      const count = (texts: string[]) => face.filter(t => texts.includes(said(t))).reduce((n, t) => n + (t.told?.length ?? 1), 0);
      const firstFoot = Math.min(...rows[i]!.children!.filter(e => / foot \d+$/.test(e.name)).map(e => e.box![Y]!));
      const room = last - bodies[i]![0]!.box![Y]! - gap - (firstFoot - rules[i]!);
      tight ||= count(body) * stat + count(foot) * step > room
        || face.some(t => (body.includes(said(t)) || foot.includes(said(t))) && t.sizePx < (body.includes(said(t)) ? 18 : 16) * unit);
    }
    expect(both || tight, why + ': no full-size pressure to justify withholding tools').toBe(true);
    expect(handOf(core), why).toEqual(before);
  }
  expect(paired, 'at least one different relic must actually stand between two plates').toBeGreaterThan(0);
}, RIDES_LOOP_MS);

import { healthVars } from '../../src/ui/bind';
import { sizeAt } from '../../src/ui/text-size';

function checkCardFoot(row: LayoutElement, file: LayoutFile, unit: number, card: Rect, boxes: Rect[]) {
  const frame = frameIn(COMMITTED, row.part!, row.slice_pt);
  expect(frame, row.name).not.toBeNull();
  const floor = frame!.band + rules.label_inset_pt * unitsPerPt(file.shape) / 4;
  expect(boxes.length, row.name).toBeGreaterThan(0);
  for (const b of boxes) {
    expect((card.y + card.height - b.y - b.height) / unit, row.name).toBeGreaterThanOrEqual(floor - 1e-3);
  }
}

// Ordinary composition only: no live moment, fitted page, submission, focus or choice.
it('O2673 sideways 125 H1: one fixed plate teaches both above three offers and the open pane', async () => {
  await widths();
  expect(lineMeasure('ink_text')).not.toBeNull();
  const core = makeCore('phoneSideways', showcase.seed);
  core.setTextSize(125);
  core.act(RIDE);
  const h = toHand(core, FIRST - 1), state = core.state()!, ui = core.ui();
  const family = 'sideways_phone', keys = [FIRST_CARD, CARD_TOOLS];
  expect([core.layout().family, core.store.textSizePct(), ui.lesson?.device, ui.handMode, ui.handOpen,
    ui.handMoment ?? null, h.handNo, h.op, h.cards.length, new Set(h.cards.map(c => c.item)).size])
    .toEqual([family, 125, 'touch', 'pick', 0, null, FIRST, 1, 3, 3]);
  expect(firstHandLesson(state, ui)).toMatchObject({ moment: HAND_MOMENTS.first, keys });
  const snapshot = () => JSON.stringify([handOf(core), state.build, state.xp, state.charges, state.run.gateTick,
    core.replay()!.inputs, core.ui().handOpen, core.ui().handMode, core.ui().handDetail, core.ui().handFocus,
    core.ui().handMoment, core.ui().lessonsSeen, core.handSubmittedPair()]);
  const before = snapshot();
  const at = look(core), { source, page, placed, unit } = at, { safe } = core.layout();
  const file = layoutFile(LESSONS, HAND_MOMENTS.first, family, 1.25);
  const base = layoutFile(LESSONS, HAND_MOMENTS.first, family, 1);
  expect(source).toEqual(layoutFile('level_up', 'hand_standard', family, 1.25));
  const rows = handCards(source.elements), rail = handTools(source.elements).filter(e => e.kind === 'tool');
  const lessons = platesOf(file.elements), host = lessons[0]!;
  expect(lessons.map(p => p.lines.map(l => l.text_key))).toEqual([keys]);
  expect(keys.map(k => words(k))).toEqual(['Choose a weapon or relic', 'Reroll, Banish and Hold use charges. Skip is free.']);
  expect(host.plate.box).toEqual([59, 12, 566, 64]);
  // Price the old translation from the unbound hand, not from the proposed cure.
  const least = roomIn(base)!, top = cardsBegin(source), foot = host.plate.box![Y]! + host.plate.box![H]!;
  const end = Math.max(...rows.map(e => e.box![Y]! + e.box![H]!));
  const below = rail.map(e => e.box![Y]!).filter(y => y >= end);
  const air = below.length ? Math.min(...below) - end : 0;
  expect([rows.length, rail.length, least, top, end, foot - top, air, foot + least - top - air])
    .toEqual([3, 4, 15.5, 69.5, 369, 6.5, 0, 22]);
  expect(roomIn(file), 'copying the lesson sample alone also misses').toBe(11);
  const plate = placed(host.plate.box!);
  expect(at.plates, 'both lessons must actually be printed on H1').toEqual([{ rect: plate, keys }]);
  expect(handLessonLaid(state, core.ui(), core.screen(), family, 125)).toEqual(keys);
  expect(at.covers).toBe(false);
  const bottom = (r: Rect) => r.y + r.height;
  const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && bottom(a) <= bottom(b);
  const apart = (boxes: Rect[]) => {
    for (const [i, b] of boxes.entries()) {
      expect(inside(b, safe)).toBe(true);
      expect(boxes.slice(i + 1).filter(a => laps(a, b))).toEqual([]);
    }
  };
  type Draw = typeof page.items[number];
  const clear = (i: Draw) => i.alpha > 0 && !i.clip && !i.ends && !i.fade && inside(i.rect, safe);
  const parts = (...ids: string[]) => page.items.flatMap(i => i.kind === 'rect' && i.piece
    && ids.includes(i.piece.part) && clear(i) ? [i] : []);
  const boxes = (...ids: string[]) => parts(...ids).map(i => i.rect);
  const labels = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 ? [i] : []);
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const ink = (r: Rect) => labels.filter(t => inside(t.rect, r));
  function whole(t: typeof labels[number], text: string, model: LayoutElement) {
    const lines = t.told ?? [t.text], measure = lineMeasure(model.style!, t.weight, t.tracking);
    const extra = t.icon ? iconWidth(COMMITTED, t.icon.piece, t.icon.h) + t.icon.gap : 0;
    expect([clear(t), clean(t.text), clean(lines.join(' ')), t.sizePx, t.fit ?? 1], text)
      .toEqual([true, clean(text), clean(text), sizeAt(model, source) * unit, 1]);
    expect(measure, text).not.toBeNull();
    expect(lines.length, text).toBeGreaterThan(0);
    expect(lines.length, text).toBeLessThanOrEqual(t.lines);
    for (const s of lines) expect(measure!(s, t.sizePx) + extra, s).toBeLessThanOrEqual(t.rect.width + 1e-7);
    expect(lines.length * t.sizePx * t.lineHeight, text).toBeLessThanOrEqual(t.rect.height + 1e-7);
    expect(labels.filter(v => v !== t && laps(v.rect, t.rect)), text).toEqual([]);
    expect(page.items.slice(page.items.indexOf(t) + 1).some(v => v.kind !== 'text' && v.alpha > 0
      && (v.piece || v.art || v.fill?.alpha || v.stroke?.alpha || v.wash || v.glow) && laps(v.rect, t.rect)),
    text + ' covered').toBe(false);
  }
  expect(boxes(PLATE)).toEqual([plate]);
  const studs = boxes('plate.lesson.stud');
  expect(studs).toEqual([placed([65, 41, 6, 6]), placed([613, 41, 6, 6])]);
  expect(ink(plate)).toHaveLength(2);
  for (const [i, key] of keys.entries()) {
    const line = host.lines[i]!, copy = words(key), matches = labels.filter(t => clean(t.text) === clean(copy));
    expect(matches, key).toHaveLength(1);
    const t = matches[0]!;
    expect([t.rect, t.weight, t.align, t.valign, t.sizePx]).toEqual([
      placed([82, 18 + i * 28, 520, 24]), 700, 'center', 'middle', 20 * unit]);
    whole(t, copy, line);
  }
  apart([...studs, ...ink(plate).map(t => t.rect)]);
  expect(labels.some(t => clean(t.text) === clean(words('run.card.hint_read_all')))).toBe(false);
  // Only the overlapping build strip retires; the ordinary header and live health stay.
  const stock = (name: string) => source.elements.find(e => e.name === name)!;
  expect(laps(placed(stock('build strip').box!), plate)).toBe(true);
  expect(page.items.filter(v => v.kind === 'rect' && v.alpha > 0 && v.piece?.part.startsWith('slot.hud'))).toEqual([]);
  const title = placed(stock('head word').box!), life = placed(stock('health bar').box!);
  expect(boxes('bar.health.track')).toEqual([life]);
  for (const id of ['bar.xp.track', 'plate.level', 'button.iconbox.pause']) {
    expect(boxes(id)).toEqual(source.elements.filter(e => e.part === id && !e.hidden).map(e => placed(e.box!)));
  }
  expect([ink(title).length, ink(life).length]).toEqual([1, 1]);
  whole(ink(title)[0]!, words('run.card.title'), stock('head word'));
  whole(ink(life)[0]!, words('run.hud.health', healthVars(state.rider)), stock('health'));

  const hits = page.controls.filter(c => c.id.startsWith('card:'));
  const buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  expect(hits.map(c => [c.id, c.name])).toEqual([...h.cards.map((c, i) => ['card:' + i, 'card ' + c.item]),
    [PICK, 'card pane']]);
  expect(buttons).toHaveLength(4);
  expect(page.controls).toHaveLength(hits.length + buttons.length);
  expect(boxes('card.frame.default')).toEqual(hits.map(c => c.drawn));
  const groups: Rect[][] = [[plate], [title], [life]];
  for (const c of page.controls) {
    expect([c.hit, c.unseen]).toEqual([c.drawn, false]);
    expect(Math.min(c.hit.width, c.hit.height)).toBeGreaterThanOrEqual(48 * unit);
    groups.push([c.drawn, c.hit, ...c.over.map(v => v.rect)]);
  }
  for (const [i, group] of groups.entries()) for (const r of group) {
    expect(inside(r, safe)).toBe(true);
    expect(groups.slice(i + 1).flat().filter(b => laps(b, r))).toEqual([]);
  }
  const crests: number[] = [];
  const floor = placed([0, end, 0, 0]).y;
  let previous = bottom(plate);
  const pictures = (r: Rect) => page.items.flatMap(i => i.kind === 'rect' && i.art && clear(i) && inside(i.rect, r)
    ? [{ address: i.art.address, rect: i.rect, fit: i.art.fit }] : []);
  for (const [i, row] of rows.entries()) {
    const c = hits[i]!, r = c.drawn, ref = placed(row.box!), card = h.cards[i]!, id = card.item!;
    expect(['weapon', 'relic']).toContain(card.kind);
    expect(id).toBeTruthy();
    expect([c.enabled, card.held, r.x, r.width]).toEqual([true, false, ref.x, ref.width]);
    expect(bottom(r)).toBeLessThanOrEqual(floor);
    const part = (suffix: string) => row.children!.find(e => e.name.endsWith(suffix))!;
    const well = boxes('well.art').filter(b => inside(b, r)), art = pictures(r);
    expect(well).toHaveLength(1);
    checkCardFoot(row, source, unit, r, well);
    expect([well[0]!.width, well[0]!.height]).toEqual([58.5 * unit, 56 * unit]);
    expect(art.map(a => [a.address, a.fit, a.rect.width, a.rect.height, inside(a.rect, well[0]!)]))
      .toEqual([[itemAddress(id), 'contain', 54.5 * unit, 52 * unit, true]]);
    const pips = parts('pips').filter(v => inside(v.rect, r)).sort((a, b) => a.rect.x - b.rect.x);
    expect(pips).toHaveLength(5);
    for (const [n, pip] of pips.entries()) {
      expect(pip.piece!.state).toContain(n < card.rank ? 'filled' : 'empty');
      expect([pip.rect.width, pip.rect.height]).toEqual([14 * unit, 14 * unit]);
    }
    const { mount, ready } = cardTold(state, card);
    const tags = [card.kind, ...(card.isNew ? [id === state.meta.start.loan ? 'found' : 'new'] : []),
      ...(mount ? ['mutation'] : []), ...(ready ? ['evolve_ready'] : [])];
    if (tags.length > 3) tags.splice(1, 1);
    const badges = parts('pill.dark.plain').filter(b => c.over.includes(b));
    expect(badges).toHaveLength(tags.length);
    for (const [n, badge] of badges.entries()) {
      const b = badge.rect, tag = ink(b);
      expect([b.height, b.y, tag.length, c.over.includes(tag[0]!)])
        .toEqual([25 * unit, r.y - 12.5 * unit, 1, true]);
      expect(b.y - bottom(plate)).toBeGreaterThanOrEqual(least * unit);
      expect(b.y).toBeGreaterThanOrEqual(previous);
      expect(b.x >= r.x && b.x + b.width <= r.x + r.width).toBe(true);
      crests.push(b.y);
      whole(tag[0]!, words('run.card.badge_' + tags[n]!), row.children!.find(e => e.name.startsWith('badge '))!);
    }
    const rank = card.isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: card.rank - 1, to: card.rank });
    const face = ink(r), pills = boxes('pill.pale').filter(b => inside(b, r));
    expect([face.length, pills.length]).toEqual(card.kind === 'weapon' ? [3, 1] : [2, 0]);
    const name = face.find(t => clean(t.text) === clean(nameOf(id)))!;
    const grade = face.find(t => clean(t.text) === clean(rank))!;
    whole(name, nameOf(id), part(' name'));
    whole(grade, rank, part(' rank words'));
    if (card.kind === 'weapon') {
      expect(ink(pills[0]!)).toHaveLength(1);
      whole(ink(pills[0]!)[0]!, words('card.element.' + factsOf(id)!.element.toLowerCase()),
        rows.flatMap(e => e.children!).find(e => e.part === 'pill.pale')!);
    }
    apart([...well, ...pips.map(v => v.rect), ...badges.map(v => v.rect), ...pills, name.rect, grade.rect]);
    previous = bottom(r);
  }
  expect(Math.min(...crests)).toBe(at.begin);
  expect(roomOn(at)!).toBeGreaterThanOrEqual(least);
  // Pane is a second target for the open offer, not a fourth deal. Its body
  // is the dealt lines in reading order, not the sample's four stat tags.
  const pane = hits[3]!, p = pane.drawn, pattern = stock('card pane'), ref = placed(pattern.box!);
  expect([pane.enabled, p.x, p.width]).toEqual([true, ref.x, ref.width]);
  expect(p.y - bottom(plate)).toBeGreaterThanOrEqual(least * unit);
  expect(bottom(p)).toBeLessThanOrEqual(floor);
  const open = h.cards[0]!, item = open.item!, mate = partnerLine(open.kind, item);
  const body = bodyLines(open.kind, item, open.rank, state.meta.level.land);
  expect(body.length).toBeGreaterThan(0);
  const model = (re: RegExp) => pattern.children!.find(e => re.test(e.name))!;
  const copy: [string, LayoutElement][] = [[nameOf(item), model(/ name$/)]];
  for (const l of body) copy.push([words(l.key, l.vars), model(/ stat 1$/)]);
  const { mount } = cardTold(state, open);
  if (mount) {
    const stage = LINES[mount.element.toLowerCase()]?.[mount.stage - 1];
    expect(stage).toBeTruthy();
    copy.push([words('run.card.mutation_line', { stage: nameOf(stage!) }), model(/ foot 1$/)]);
  }
  if (mate) copy.push([words(mate.key, mate.vars), model(/ foot 2$/)]);
  const reading = ink(p).sort((a, b) => a.rect.y - b.rect.y), partners = pictures(p).sort((a, b) => a.rect.x - b.rect.x);
  expect(reading).toHaveLength(copy.length);
  for (const [i, [text, slot]] of copy.entries()) whole(reading[i]!, text, slot);
  expect(partners.map(a => a.address)).toEqual(partnerItems(open.kind, item).map(itemAddress));
  for (const a of partners) expect([a.fit, a.rect.width, a.rect.height]).toEqual(['contain', 16.5 * unit, 16.5 * unit]);
  apart([...reading.map(t => t.rect), ...partners.map(a => a.rect)]);

  const ready = toolTold(state, h);
  for (const [i, key] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
    const c = buttons[i]!, el = rail[i]!, r = placed(el.box!), id = 'run.card.tool_' + key;
    expect(c).toMatchObject({ id, name: 'tool ' + key, drawn: r, enabled: ready[key] === 'ready' });
    expect(boxes(el.part!)).toContainEqual(r);
    const lines = ink(r).sort((a, b) => a.rect.y - b.rect.y);
    expect(lines).toHaveLength(key === 'skip' ? 2 : 1);
    if (key !== 'skip') whole(lines[0]!, words(id, { charges: state.charges[key] }), el);
    else {
      const xp = Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share')));
      whole(lines[0]!, words(id), el.children![0]!);
      whole(lines[1]!, words('run.card.tool_skip_xp', { xp }), el.children![1]!);
    }
  }
  expect(snapshot()).toBe(before);
  const drawn = (a: Look) => JSON.stringify([a.plates,
    a.page.controls.map(c => [c.name, c.id, c.hit, c.drawn, c.enabled, c.unseen]),
    a.page.items.map(v => [v.rect, v.alpha, v.kind === 'text' ? [v.text, v.told, v.sizePx, v.fit] : [v.piece, v.art]])]);
  const first = drawn(at);
  expect(drawn(look(core))).toBe(first);
  expect(core.state()).toBe(state);
  expect(snapshot()).toBe(before);
}, RIDES_LOOP_MS);

it('O2673 sideways 150 H1: the first-card lesson clears the offers and open pane; tools wait', async () => {
  await widths();
  const core = makeCore('phoneSideways', showcase.seed);
  core.setTextSize(150);
  core.act(RIDE);
  const hand = toHand(core, FIRST - 1), state = core.state()!, ui = core.ui();
  const { family, safe } = core.layout(), pct = core.store.textSizePct(), scale = scaleOf(core);
  expect([family, pct, pctOf(scale), ui.lesson?.device, ui.handMode, ui.handOpen, ui.handMoment ?? null,
    hand.handNo, hand.cards.length]).toEqual(['sideways_phone', 150, 150, 'touch', 'pick', 0, null, FIRST, 3]);
  const before = structuredClone({ hand, charges: state.charges, seen: ui.lessonsSeen });
  const file = lessonsFile(core, HAND_MOMENTS.first, scale)!;
  const base = lessonsFile(core, HAND_MOMENTS.first, textScales()[0]!)!;
  // The request precedes layout filtering. Unlike 125, this file carries only the first tip.
  const lines = platesOf(file.elements).flatMap(p => p.lines);
  const keys = lines.map(l => l.text_key!);
  expect(keys).toEqual([FIRST_CARD]);
  const at = look(core), { page, source, placed, unit } = at;
  expect([source.shape, source.text_scale, file.shape, file.text_scale]).toEqual([family, scale, family, scale]);
  const plate = placed(plateBox(file, FIRST_CARD)!);
  expect(at.plates, 'the first-card instruction must be drawn on H1').toEqual([{ rect: plate, keys }]);
  expect(handLessonLaid(state, core.ui(), core.screen(), family, pct)).toEqual(keys);
  expect(at.covers).toBe(false);
  const gap = roomIn(base);
  expect(gap).not.toBeNull();
  expect(roomOn(at)).toBeGreaterThanOrEqual(gap!);

  const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0
    && !t.clip && !t.ends && !t.fade ? [t] : []);
  const copy = (r: Rect) => labels.filter(t => inside(t.rect, r)).sort((a, b) => a.rect.y - b.rect.y)
    .map(t => clean((t.told ?? [t.text]).join(' ')));
  expect(copy(plate)).toEqual([words(FIRST_CARD)]);
  expect(labels.filter(t => inside(t.rect, plate)).map(t => [t.sizePx, t.fit ?? 1]))
    .toEqual([[sizeAt(lines[0]!, file) * unit, 1]]);
  expect(copy(safe)).not.toContain(words(CARD_TOOLS));
  const cards = page.controls.filter(c => c.id.startsWith('card:'));
  expect(cards.map(c => [c.id, c.name, c.enabled])).toEqual([
    ...hand.cards.map((c, i) => ['card:' + i, 'card ' + c.item, true]), [PICK, 'card pane', true],
  ]);
  const groups: Rect[][] = [[plate]];
  for (const c of page.controls) {
    expect([c.hit, c.unseen]).toEqual([c.drawn, false]);
    const group = [c.drawn, ...c.over.map(v => v.rect)];
    for (const r of group) {
      expect(inside(r, safe)).toBe(true);
      expect(groups.flat().filter(b => laps(b, r))).toEqual([]);
    }
    groups.push(group);
  }
  const offers = handCards(source.elements);
  expect(hand.cards.some(card => card.kind === 'weapon')).toBe(true);
  for (const [i, card] of hand.cards.entries()) {
    const c = cards[i]!;
    expect(card.item).toBeTruthy();
    expect(card.held).toBe(false);
    expect(copy(c.drawn)).toContain(clean(nameOf(card.item!)));
    expect(c.over.some(v => v.kind === 'rect' && v.piece?.part === 'pill.dark.plain' && v.alpha > 0)).toBe(true);
    const pills = page.items.flatMap(v => v.kind === 'rect' && v.piece?.part === 'pill.pale'
      && v.alpha > 0 && !v.clip && !v.ends && !v.fade && inside(v.rect, c.drawn) ? [v.rect] : []);
    expect(pills).toHaveLength(card.kind === 'weapon' ? 1 : 0);
    const face = labels.filter(t => inside(t.rect, c.drawn));
    expect(face.length).toBeGreaterThanOrEqual(2);
    checkCardFoot(offers[i]!, source, unit, c.drawn, [...pills, ...face.map(t => t.rect)]);
    const rank = card.isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: card.rank - 1, to: card.rank });
    expect(copy(c.drawn)).toContain(clean(rank));
    if (card.kind === 'weapon') {
      expect(copy(pills[0]!)).toEqual([clean(words('card.element.' + factsOf(card.item!)!.element.toLowerCase()))]);
    }
    for (const t of face) expect(t.fit ?? 1).toBe(1);
    const pips = page.items.filter(v => v.kind === 'rect' && v.piece?.part === 'pips'
      && v.alpha > 0 && !v.clip && inside(v.rect, c.drawn));
    expect(pips).toHaveLength(5);
    for (const badge of c.over) {
      expect([...pills, ...face.map(t => t.rect), ...pips.map(v => v.rect)].some(b => laps(b, badge.rect))).toBe(false);
    }
    expect(page.items.flatMap(v => v.kind === 'rect' && v.art && v.alpha > 0 && inside(v.rect, c.drawn)
      ? [v.art.address] : [])).toEqual([itemAddress(card.item!)]);
  }
  const open = hand.cards[ui.handOpen!]!, pane = cards[hand.cards.length]!.drawn;
  const body = bodyLines(open.kind, open.item!, open.rank, state.meta.level.land);
  expect(body.length).toBeGreaterThan(0);
  expect(copy(pane).slice(0, body.length + 1)).toEqual([clean(nameOf(open.item!)),
    ...body.map(l => clean(words(l.key, l.vars)))]);

  const ready = toolTold(state, hand);
  const rail = handTools(source.elements).filter(e => e.kind === 'tool');
  const buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  expect(page.controls).toHaveLength(cards.length + buttons.length);
  expect(buttons).toHaveLength(4);
  for (const [i, key] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
    const id = 'run.card.tool_' + key, c = buttons[i]!;
    expect(c).toMatchObject({ id, name: rail[i]!.name, drawn: placed(rail[i]!.box!), enabled: ready[key] === 'ready' });
    expect(copy(c.drawn)).toContain(key === 'skip' ? words(id) : words(id, { charges: state.charges[key] }));
  }
  expect({ hand: handOf(core), charges: core.state()!.charges, seen: core.ui().lessonsSeen }).toEqual(before);
}, RIDES_LOOP_MS);

it('O2673 sideways 150 H2: the charges lesson clears the second deal and its open pane after H1 closes', async () => {
  await widths();
  const core = makeCore('phoneSideways', showcase.seed);
  core.setTextSize(150);
  core.act(RIDE);
  expect(toHand(core, FIRST - 1).handNo).toBe(FIRST);
  const first = look(core);
  expect(first.plates.map(p => p.keys)).toEqual([[FIRST_CARD]]);
  expect(first.page.items.some(t => t.kind === 'text' && t.alpha > 0 && t.text === words(CARD_TOOLS))).toBe(false);
  presentHand(core);
  close(core);
  const seen = () => (core.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
  expect(seen()).toEqual([FIRST_CARD]);
  // As in tell(), owe the next deal only after the first choice has taken effect.
  expect(oweHand(core)).toBe(true);
  const hand = toHand(core, FIRST), state = core.state()!, ui = core.ui();
  const { family, safe } = core.layout(), pct = core.store.textSizePct(), scale = scaleOf(core);
  expect([family, pct, pctOf(scale), ui.lesson?.device, ui.handMode, ui.handOpen, ui.handMoment ?? null,
    hand.handNo, hand.cards.length]).toEqual(['sideways_phone', 150, 150, 'touch', 'pick', 0, null, FIRST + 1, 3]);
  const snapshot = () => {
    const s = core.state()!, u = core.ui();
    return JSON.stringify([s.rider, s.build, s.xp, s.charges, s.run.gateTick, s.run.overlay, core.replay()!.inputs,
      u.handMode, u.handOpen, u.handDetail, u.handFocus, u.handMoment, u.lessonsSeen, core.handSubmittedPair()]);
  };
  const before = snapshot();
  const file = lessonsFile(core, HAND_MOMENTS.second, scale)!;
  const base = lessonsFile(core, HAND_MOMENTS.second, textScales()[0]!)!;
  const lessons = platesOf(file.elements), keys = [CARD_TOOLS];
  expect(lessons.map(p => p.lines.map(l => l.text_key))).toEqual([keys]);
  expect(firstHandLesson(state, ui)).toMatchObject({ moment: HAND_MOMENTS.second, keys });
  const at = look(core), { page, source, placed, unit } = at;
  expect([source.shape, source.text_scale, file.shape, file.text_scale]).toEqual([family, scale, family, scale]);
  const plate = placed(plateBox(file, CARD_TOOLS)!), line = lessons[0]!.lines[0]!;
  expect(at.plates, 'the second hand must actually print the charges lesson').toEqual([{ rect: plate, keys }]);
  expect(handLessonLaid(state, core.ui(), core.screen(), family, pct)).toEqual(keys);
  expect(at.covers).toBe(false);
  const gap = roomIn(base);
  expect(gap).not.toBeNull();
  expect(roomOn(at)).toBeGreaterThanOrEqual(gap!);

  const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  const clear = (i: typeof page.items[number]) => i.alpha > 0 && !i.clip && !i.ends && !i.fade && inside(i.rect, safe);
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 ? [t] : []);
  const said = (t: typeof labels[number]) => clean((t.told ?? [t.text]).join(' '));
  const copy = (r: Rect) => labels.filter(t => clear(t) && inside(t.rect, r)).sort((a, b) => a.rect.y - b.rect.y).map(said);
  const tip = words(CARD_TOOLS);
  expect(page.items.filter(i => i.kind === 'rect' && i.piece?.part === PLATE && clear(i)).map(i => i.rect))
    .toEqual([plate]);
  expect(labels.filter(t => [words(FIRST_CARD), tip].includes(said(t))).map(said)).toEqual([tip]);
  function whole(owner: Rect, text: string, model: LayoutElement) {
    const matches = labels.filter(t => inside(t.rect, owner) && said(t) === clean(text));
    expect(matches, text).toHaveLength(1);
    const t = matches[0]!, rows = t.told ?? [t.text], measure = lineMeasure(model.style!, t.weight, t.tracking);
    expect([clear(t), clean(t.text), t.sizePx, t.fit ?? 1], text).toEqual([true, clean(text), sizeAt(model, source) * unit, 1]);
    expect(measure, text).not.toBeNull();
    expect(rows.length).toBeLessThanOrEqual(t.lines);
    for (const row of rows) expect(measure!(row, t.sizePx), row).toBeLessThanOrEqual(t.rect.width + 1e-7);
    expect(rows.length * t.sizePx * t.lineHeight).toBeLessThanOrEqual(t.rect.height + 1e-7);
    expect(labels.filter(l => l !== t && laps(l.rect, t.rect)), text).toEqual([]);
    expect(page.items.slice(page.items.indexOf(t) + 1).some(v => v.kind !== 'text' && v.alpha > 0
      && (v.piece || v.art || v.fill?.alpha || v.stroke?.alpha || v.wash || v.glow) && laps(v.rect, t.rect)), text).toBe(false);
    return rows;
  }
  expect(labels.filter(t => laps(t.rect, plate)).map(said)).toEqual([tip]);
  expect(whole(plate, tip, line)).toHaveLength(line.lines!);

  const cards = page.controls.filter(c => c.id.startsWith('card:'));
  expect(cards.map(c => [c.id, c.name, c.enabled])).toEqual([
    ...hand.cards.map((c, i) => ['card:' + i, 'card ' + c.item, true]), [PICK, 'card pane', true],
  ]);
  const groups: Rect[][] = [[plate]];
  for (const c of page.controls) {
    expect([c.hit, c.unseen]).toEqual([c.drawn, false]);
    const group = [c.drawn, ...c.over.map(v => v.rect)];
    for (const r of group) {
      expect(inside(r, safe)).toBe(true);
      expect(groups.flat().filter(b => laps(b, r))).toEqual([]);
    }
    groups.push(group);
  }
  const pictures = (r: Rect) => page.items.flatMap(v => v.kind === 'rect' && v.art && clear(v) && inside(v.rect, r)
    ? [{ x: v.rect.x, address: v.art.address }] : []).sort((a, b) => a.x - b.x).map(a => a.address);
  const offers = handCards(source.elements);
  const title = (el: LayoutElement) => el.children!.find(k => k.name.endsWith(' name'))!;
  for (const [i, card] of hand.cards.entries()) {
    const c = cards[i]!, id = card.item!;
    expect(id).toBeTruthy();
    expect(card.held).toBe(false);
    expect(c.over.some(v => v.kind === 'rect' && v.piece?.part === 'pill.dark.plain' && clear(v))).toBe(true);
    expect(pictures(c.drawn)).toEqual([itemAddress(id)]);
    const rank = card.isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: card.rank - 1, to: card.rank });
    whole(c.drawn, nameOf(id), title(offers[i]!));
    expect(copy(c.drawn)).toContain(clean(rank));
  }
  // The extra hit repeats the active card. Read its actual lines, not the sample stats.
  const open = hand.cards[ui.handOpen!]!, id = open.item!, pane = cards[hand.cards.length]!.drawn;
  const body = bodyLines(open.kind, id, open.rank, state.meta.level.land);
  expect(body.length).toBeGreaterThan(0);
  const reading = [nameOf(id), ...body.map(l => words(l.key, l.vars))];
  const { mount } = cardTold(state, open), mate = partnerLine(open.kind, id);
  if (mount) {
    const stage = LINES[mount.element.toLowerCase()]?.[mount.stage - 1];
    expect(stage).toBeTruthy();
    reading.push(words('run.card.mutation_line', { stage: nameOf(stage!) }));
  }
  if (mate) reading.push(words(mate.key, mate.vars));
  whole(pane, nameOf(id), title(source.elements.find(e => e.name === 'card pane')!));
  expect(copy(pane)).toEqual(reading.map(clean));
  expect(pictures(pane)).toEqual(partnerItems(open.kind, id).map(itemAddress));

  const ready = toolTold(state, hand), rail = handTools(source.elements).filter(e => e.kind === 'tool');
  const buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  expect(page.controls).toHaveLength(cards.length + buttons.length);
  expect(buttons).toHaveLength(4);
  for (const [i, key] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
    const c = buttons[i]!, tool = 'run.card.tool_' + key;
    expect(c).toMatchObject({ id: tool, name: rail[i]!.name, drawn: placed(rail[i]!.box!), enabled: ready[key] === 'ready' });
    if (key === 'skip') {
      const xp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
      const expected = [words(tool), words('run.card.tool_skip_xp', { xp })];
      expect(expected[1]).toBe(`+${xp}\u00a0XP`);
      // Both labels are single lines. Check the raw and painted text without folding the XP separator.
      const ink = labels.filter(t => clear(t) && inside(t.rect, c.drawn)).sort((a, b) => a.rect.y - b.rect.y);
      expect(ink.map(t => t.text)).toEqual(expected);
      expect(ink.map(t => t.told ?? [t.text])).toEqual(expected.map(text => [text]));
    } else expect(copy(c.drawn)).toEqual([words(tool, { charges: state.charges[key] })]);
  }
  expect(seen()).toEqual([FIRST_CARD]);
  expect(core.state()).toBe(state);
  expect(snapshot()).toBe(before);
}, RIDES_LOOP_MS);

it('O2673 iPad 125: the first playable deal leaves both native tips clear of every offer and tool', async () => {
  await widths();
  // Use the ordinary module-level type-size calculation.
  const core = makeCore('ipad', showcase.seed);
  core.setTextSize(125);
  core.act(RIDE);
  const h = toHand(core, FIRST - 1), state = core.state()!, ui = core.ui();
  expect([core.layout().family, core.store.textSizePct(), ui.lesson?.device, ui.handMode, ui.handMoment ?? null,
    h.handNo, h.op, state.run.frozen, state.run.gateTick >= h.inputFrom])
    .toEqual(['ipad', 125, 'touch', 'pick', null, FIRST, 1, false, true]);
  const before = structuredClone(h), charges = structuredClone(state.charges);
  expect(h.cards.map(c => c.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const first = layoutFile(LESSONS, HAND_MOMENTS.first, 'ipad', 1.25);
  const second = layoutFile(LESSONS, HAND_MOMENTS.second, 'ipad', 1.25);
  const base = layoutFile(LESSONS, HAND_MOMENTS.first, 'ipad', 1);
  const native = platesOf(first.elements), pair = [FIRST_CARD, CARD_TOOLS];
  expect(platesOf(second.elements)).toHaveLength(0);
  expect(native.map(p => p.lines.map(l => l.text_key))).toEqual(pair.map(k => [k]));
  expect(native.map(p => p.plate.box)).toEqual([[339, 209, 346, 42], [197.5, 615, 629, 42]]);
  expect(roomIn(base)).toBe(43.5);
  expect(firstHandLesson(state, ui)).toMatchObject({ moment: HAND_MOMENTS.first, keys: pair });

  const at = look(core), { page, unit, placed } = at, { safe } = core.layout();
  expect(at.source).toEqual(layoutFile('level_up', 'hand_standard', 'ipad', 1.25));
  const tips = native.map(p => placed(p.plate.box!));
  expect(at.plates, 'no second-hand plate can carry the missing tools lesson')
    .toEqual(pair.map((k, i) => ({ rect: tips[i], keys: [k] })));
  expect(at.covers).toBe(false);
  const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  type Draw = typeof page.items[number];
  const visible = (v: Draw) => v.alpha > 0 && !v.fade && !v.ends && inside(v.rect, safe)
    && (!v.clip || inside(v.rect, v.clip));
  const parts = (...ids: string[]) => page.items.flatMap(v => v.kind === 'rect' && v.piece
    && ids.includes(v.piece.part) && visible(v) ? [v] : []);
  const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 ? [t] : []);
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const read = (t: typeof labels[number]) => clean((t.told ?? [t.text]).join(' '));
  const separate = (boxes: Rect[], why: string) => {
    for (const [n, b] of boxes.entries()) expect(boxes.slice(n + 1).filter(r => laps(b, r)), why).toEqual([]);
  };
  function whole(t: typeof labels[number]) {
    const rows = t.told ?? [t.text], measure = lineMeasure('small', t.weight, t.tracking);
    expect([visible(t), read(t), t.fit ?? 1], t.text).toEqual([true, clean(t.text), 1]);
    expect(t.sizePx, t.text).toBeGreaterThanOrEqual(11 * unit);
    expect(measure, t.text).not.toBeNull();
    expect(rows.length > 0 && rows.length <= t.lines, t.text).toBe(true);
    const extra = t.icon ? iconWidth(COMMITTED, t.icon.piece, t.icon.h) + t.icon.gap : 0;
    for (const s of rows) expect(measure!(s, t.sizePx) + extra, s).toBeLessThanOrEqual(t.rect.width + 1e-7);
    expect(rows.length * t.sizePx * t.lineHeight, t.text).toBeLessThanOrEqual(t.rect.height + 1e-7);
    expect(labels.filter(v => v !== t && laps(v.rect, t.rect)), t.text).toEqual([]);
    expect(page.items.slice(page.items.indexOf(t) + 1).some(v => v.kind !== 'text' && v.alpha > 0
      && (v.piece || v.art || v.fill?.alpha || v.stroke?.alpha || v.wash || v.glow) && laps(t.rect, v.rect)),
    t.text + ' overpainted').toBe(false);
  }
  const child = (b: Rect, e: LayoutElement): Rect => ({
    x: b.x + e.box![X]! * unit, y: b.y + e.box![Y]! * unit,
    width: e.box![W]! * unit, height: e.box![H]! * unit,
  });
  expect(parts(PLATE).map(v => v.rect)).toEqual(tips);
  expect(parts('plate.lesson.stud').map(v => v.rect)).toEqual(native.flatMap(({ plate }, i) =>
    plate.children!.filter(e => e.part === 'plate.lesson.stud').map(e => child(tips[i]!, e))));
  for (const [i, key] of pair.entries()) {
    const tip = tips[i]!, line = native[i]!.lines[0]!, copy = clean(words(key));
    const found = labels.filter(t => clean(t.text) === copy || read(t) === copy);
    expect(found, key).toHaveLength(1);
    expect(labels.filter(t => laps(t.rect, tip))).toEqual(found);
    const t = found[0]!;
    expect([read(t), inside(t.rect, tip), t.rect, t.sizePx, t.weight, t.align, t.valign])
      .toEqual([copy, true, child(tip, line), sizeAt(line, first) * unit, 700, 'center', 'middle']);
    whole(t);
  }

  // This tablet size has three independent faces, not a repeated open-pane hit.
  const cards = page.controls.filter(c => c.id.startsWith('card:'));
  const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  expect(cards.map(c => [c.id, c.name])).toEqual(h.cards.map((c, i) => ['card:' + i, 'card ' + c.item]));
  expect(parts('card.frame.default', 'card.frame.gold').map(v => v.rect)).toEqual(cards.map(c => c.drawn));
  expect(tools).toHaveLength(4);
  const groups: Rect[][] = tips.map(b => [b]);
  for (const c of page.controls) {
    const boxes = [c.drawn, c.hit, ...c.over.map(v => v.rect)];
    groups.push(boxes);
    if (!cards.includes(c) && !tools.includes(c)) continue;
    expect(c).toMatchObject({ unseen: false, hit: c.drawn });
    expect(Math.min(c.hit.width, c.hit.height)).toBeGreaterThanOrEqual(48 * unit);
    const x = c.hit.x + c.hit.width / 2, y = c.hit.y + c.hit.height / 2;
    expect(page.controls.filter(v => v.enabled && !v.unseen && x >= v.hit.x && y >= v.hit.y
      && x < v.hit.x + v.hit.width && y < v.hit.y + v.hit.height).map(v => v.id))
      .toEqual(c.enabled ? [c.id] : []);
  }
  const crests: number[] = [];
  for (const [i, c] of cards.entries()) {
    const card = h.cards[i]!, id = card.item!, r = c.drawn;
    expect(c.enabled).toBe(true);
    expect(card).toMatchObject({ isNew: true, held: false, rank: 1 });
    expect(r.y + r.height).toBeLessThanOrEqual(tips[1]!.y);
    const badges = parts('pill.dark.plain', 'ribbon.card').filter(b => c.over.includes(b));
    expect(badges.length, id).toBeGreaterThan(0);
    const badgeInk = labels.filter(t => c.over.includes(t));
    expect(badgeInk.map(read), id).toContain(clean(words('run.card.badge_new')));
    for (const b of badges) {
      expect(b.rect.y < r.y && laps(b.rect, r), id).toBe(true);
      expect(badgeInk.filter(t => inside(t.rect, b.rect)), id).toHaveLength(1);
      crests.push(b.rect.y);
    }
    const face = labels.filter(t => inside(t.rect, r));
    const body = bodyLines(card.kind, id, card.rank, state.meta.level.land)[0]!;
    expect(face.map(read), id).toContain(clean(nameOf(id)));
    expect(face.map(read), id).toContain(clean(words(body.key, body.vars)));
    expect([...face, ...badgeInk].map(read), id).toContain(clean(words('run.card.badge_' + card.kind)));
    for (const t of [...face, ...badgeInk]) whole(t);
    const art = page.items.flatMap(v => v.kind === 'rect' && v.art && visible(v) && inside(v.rect, r)
      ? [{ address: v.art.address, rect: v.rect }] : []);
    expect(art.map(a => a.address).sort(), id).toEqual([id, ...partnerItems(card.kind, id)].map(itemAddress).sort());
    const pips = parts('pips').filter(v => inside(v.rect, r));
    expect(pips, id).toHaveLength(5);
    expect(pips.filter(v => v.piece!.state?.includes('filled')), id).toHaveLength(card.rank);
    separate([...art.map(a => a.rect), ...[...badges, ...face, ...pips].map(v => v.rect)], id);
  }
  expect(Math.min(...crests)).toBe(at.begin);
  expect((at.begin - tips[0]!.y - tips[0]!.height) / unit).toBeGreaterThanOrEqual(roomIn(base)!);

  const ready = toolTold(state, h);
  for (const [i, key] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
    const c = tools[i]!, r = c.drawn;
    expect(c).toMatchObject({ id: 'run.card.tool_' + key, name: 'tool ' + key, enabled: ready[key] === 'ready' });
    const rims = parts('button.round.iron', 'button.round.lit', 'button.round.gold').filter(v => inside(v.rect, r));
    expect(rims, key).toHaveLength(1);
    const icons = parts('icon.tool.' + key, 'icon.tool.' + key + '.light').filter(v => inside(v.rect, rims[0]!.rect));
    const marks = parts(key === 'skip' ? 'badge.count.wide' : 'badge.count').filter(v => laps(v.rect, r));
    expect(icons, key).toHaveLength(1);
    expect(marks, key).toHaveLength(1);
    const mark = marks[0]!.rect;
    expect(laps(mark, icons[0]!.rect), key).toBe(false);
    const ink = labels.filter(t => inside(t.rect, mark));
    const xp = Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share')));
    expect(ink.map(read), key).toEqual([key === 'skip' ? clean(words('run.card.tool_skip_xp', { xp })) : String(charges[key])]);
    whole(ink[0]!);
    // The wide Skip payout can reach beyond both the circle and the hit.
    groups[tips.length + page.controls.indexOf(c)]!.push(mark);
  }
  for (const [i, group] of groups.entries()) for (const r of group) {
    expect(inside(r, safe)).toBe(true);
    expect(groups.slice(i + 1).flat().filter(b => laps(r, b))).toEqual([]);
  }
  expect([handOf(core), state.charges]).toEqual([before, charges]);
}, RIDES_LOOP_MS);

it('O2673 upright 125: both native lessons clear the live open choice, two closed offers and four tools', async () => {
  // Use the ordinary module-level type-size calculation.
  await widths();
  const core = makeCore('phoneUpright', showcase.seed);
  core.setTextSize(125);
  core.act(RIDE);
  const h = toHand(core, FIRST - 1), state = core.state()!;
  expect([h.handNo, h.op, core.ui().handMoment ?? null, core.layout().family, core.store.textSizePct()])
    .toEqual([FIRST, 1, null, 'upright_phone', 125]);
  const before = structuredClone(h);
  const at = look(core), { page, placed, unit } = at, { safe } = core.layout();
  const file = layoutFile(LESSONS, HAND_MOMENTS.first, 'upright_phone', 1.25);
  const second = layoutFile(LESSONS, HAND_MOMENTS.second, 'upright_phone', 1.25);
  const lessons = platesOf(file.elements), pair = [FIRST_CARD, CARD_TOOLS];
  const copy = ['Choose a weapon or relic', 'Reroll, Banish and Hold use charges. Skip is free.'];
  expect(at.source).toEqual(layoutFile('level_up', 'hand_standard', 'upright_phone', 1.25));
  expect(platesOf(second.elements)).toEqual([]);
  expect(lessons.map(p => p.lines.map(l => l.text_key))).toEqual(pair.map(k => [k]));
  expect(pair.map(k => words(k))).toEqual(copy);
  expect(lessons.map(p => p.plate.box)).toEqual([[35, 201, 323, 36], [35, 619, 323, 60]]);
  const plates = lessons.map(p => placed(p.plate.box!));
  expect(at.plates, 'the charges lesson belongs below the offers on hand one, not on hand two')
    .toEqual(plates.map((rect, i) => ({ rect, keys: [pair[i]!] })));
  expect(handLessonLaid(state, core.ui(), core.screen(), core.layout().family, 125)).toEqual(pair);
  const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  const clear = (v: typeof page.items[number]) => v.alpha > 0 && !v.clip && !v.fade && !v.ends && inside(v.rect, safe);
  const parts = (...ids: string[]) => page.items.flatMap(v => v.kind === 'rect' && clear(v)
    && v.piece && ids.includes(v.piece.part) ? [v] : []);
  const boxes = (...ids: string[]) => parts(...ids).map(v => v.rect);
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 ? [t] : []);
  const said = (t: typeof labels[number]) => clean((t.told ?? [t.text]).join(' '));
  // Use the authored Text growth cap, not a uniform multiplier or the size of a fitted result.
  function whole(t: typeof labels[number], sample: LayoutElement) {
    const rows = t.told ?? [t.text], measure = lineMeasure(sample.style, t.weight, t.tracking);
    const icon = t.icon ? iconWidth(COMMITTED, t.icon.piece, t.icon.h) + t.icon.gap : 0;
    expect([clear(t), t.sizePx, t.fit ?? 1, said(t)], t.text)
      .toEqual([true, sizeAt(sample, file) * unit, 1, clean(t.text)]);
    expect(measure, t.text).not.toBeNull();
    expect(rows.length, t.text).toBeGreaterThan(0);
    expect(rows.length, t.text).toBeLessThanOrEqual(t.lines);
    for (const row of rows) expect(measure!(row, t.sizePx) + icon, row).toBeLessThanOrEqual(t.rect.width + 1e-7);
    expect(rows.length * t.sizePx * t.lineHeight, t.text).toBeLessThanOrEqual(t.rect.height + 1e-7);
    expect(labels.filter(l => l !== t && laps(l.rect, t.rect)), t.text).toEqual([]);
    expect(page.items.slice(page.items.indexOf(t) + 1).some(v => v.kind !== 'text' && v.alpha > 0
      && (v.piece || v.art || v.fill?.alpha || v.stroke?.alpha || v.wash || v.glow) && laps(v.rect, t.rect)),
    t.text + ' covered').toBe(false);
  }
  expect(boxes(PLATE)).toEqual(plates);
  expect(boxes('plate.lesson.stud')).toEqual(lessons.flatMap(({ plate }) => {
    const studs = plate.children!.filter(k => k.part === 'plate.lesson.stud');
    expect(studs).toHaveLength(2);
    return studs.map(s => placed([plate.box![X]! + s.box![X]!, plate.box![Y]! + s.box![Y]!, s.box![W]!, s.box![H]!]));
  }));
  for (const [i, p] of lessons.entries()) {
    const r = plates[i]!, text = copy[i]!, line = p.lines[0]!;
    expect(line).toMatchObject({ style: 'small_bold', size: 16, scales: true });
    const printed = labels.filter(t => clean(t.text) === text || said(t) === text);
    expect(printed, text).toHaveLength(1);
    expect(labels.filter(t => laps(t.rect, r))).toEqual(printed);
    const t = printed[0]!;
    expect([t.text, t.weight, t.align, t.valign, inside(t.rect, r)]).toEqual([text, 700, 'center', 'middle', true]);
    expect((t.told ?? [t.text]).length).toBe(line.lines ?? 1);
    expect(boxes('plate.lesson.stud').filter(b => laps(b, t.rect))).toEqual([]);
    whole(t, line);
  }
  const cards = page.controls.filter(c => c.id.startsWith('card:'));
  const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  const rows = handCards(file.elements);
  expect([h.cards.length, new Set(h.cards.map(c => c.item)).size, rows.length, cards.length, tools.length])
    .toEqual([3, 3, 3, 3, 4]);
  expect(boxes('card.frame.default')).toEqual(cards.map(c => c.drawn));
  expect(labels.filter(t => said(t) === clean(words('run.card.title')))).toHaveLength(1);
  const other = page.controls.filter(c => !cards.includes(c) && !tools.includes(c));
  const groups: Rect[][] = [[plates[0]!], [plates[1]!], other.flatMap(c => [c.drawn, c.hit, ...c.over.map(v => v.rect)])];
  const crests: number[] = [];
  for (const [i, c] of cards.entries()) {
    const card = h.cards[i]!, id = card.item!, r = c.drawn, row = rows[i]!, frame = placed(row.box!);
    const sample = (pattern: RegExp) => row.children!.find(k => pattern.test(k.name))!;
    expect(['weapon', 'relic']).toContain(card.kind);
    expect(id).toBeTruthy();
    expect(card.held).toBe(false);
    expect(c).toMatchObject({ id: 'card:' + i, name: 'card ' + id, enabled: true, unseen: false, hit: r });
    expect([r.x, r.width]).toEqual([frame.x, frame.width]);
    expect(r.y).toBeGreaterThan(plates[0]!.y + plates[0]!.height);
    expect(r.y + r.height).toBeLessThan(plates[1]!.y);
    if (i) expect(r.y).toBeGreaterThan(cards[i - 1]!.drawn.y);
    const open = i === 0;
    const art = page.items.flatMap(v => v.kind === 'rect' && v.art && clear(v) && inside(v.rect, r)
      ? [{ id: v.art.address, rect: v.rect }] : []);
    const partners = open ? partnerItems(card.kind, id) : [];
    expect(art.map(a => a.id).sort()).toEqual([id, ...partners].map(itemAddress).sort());
    const well = boxes('well.art').filter(b => inside(b, r));
    expect(well).toHaveLength(1);
    expect(inside(art.find(a => a.id === itemAddress(id))!.rect, well[0]!)).toBe(true);
    const pips = parts('pips').filter(v => inside(v.rect, r)).sort((a, b) => a.rect.x - b.rect.x);
    expect(pips).toHaveLength(5);
    for (const [n, p] of pips.entries()) expect(p.piece!.state).toContain(n < card.rank ? 'filled' : 'empty');
    const { mount, ready } = cardTold(state, card);
    const tags = [card.kind, ...(card.isNew ? [id === state.meta.start.loan ? 'found' : 'new'] : []),
      ...(mount ? ['mutation'] : []), ...(ready ? ['evolve_ready'] : [])];
    if (tags.length > 3) tags.splice(1, 1);
    const badges = parts('pill.dark.plain', 'ribbon.card').filter(b => c.over.includes(b));
    expect(badges).toHaveLength(tags.length);
    const badgeSample = sample(/^badge /);
    for (const [n, badge] of badges.entries()) {
      const b = badge.rect, ink = labels.filter(t => c.over.includes(t) && inside(t.rect, b));
      expect([b.y, b.height, laps(b, r)]).toEqual([r.y + badgeSample.box![Y]! * unit, badgeSample.box![H]! * unit, true]);
      expect(ink.map(said)).toEqual([clean(words('run.card.badge_' + tags[n]!))]);
      whole(ink[0]!, badgeSample);
      crests.push(b.y);
    }
    // This disk copy is not the held form. Its rank must survive even beside a New badge.
    const rank = card.isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: card.rank - 1, to: card.rank });
    const body = open ? bodyLines(card.kind, id, card.rank, state.meta.level.land).map(l => words(l.key, l.vars)) : [];
    if (open) expect(body.length).toBeGreaterThan(0);
    const element = card.kind === 'weapon' ? [words('card.element.' + factsOf(id)!.element.toLowerCase())] : [];
    const foot: string[] = [], relation = open ? partnerLine(card.kind, id) : null;
    if (open && mount) {
      const stage = LINES[mount.element.toLowerCase()]?.[mount.stage - 1];
      expect(stage).toBeTruthy();
      foot.push(words('run.card.mutation_line', { stage: nameOf(stage!) }));
    }
    if (relation) foot.push(words(relation.key, relation.vars));
    const face = labels.filter(t => inside(t.rect, r));
    expect(face.map(said).sort(), id).toEqual([nameOf(id), rank, ...element, ...body, ...foot].map(clean).sort());
    for (const t of face) {
      const slot = said(t) === clean(nameOf(id)) ? sample(/ name$/) : element.map(clean).includes(said(t))
        ? rows[0]!.children!.find(k => / kind$/.test(k.name))! : foot.map(clean).includes(said(t))
          ? sample(/ foot \d+$/) : sample(/ rank words$/);
      whole(t, slot);
    }
    const cells = [...art.map(a => a.rect), ...pips.map(p => p.rect), ...badges.map(b => b.rect), ...face.map(t => t.rect)];
    for (const [n, box] of cells.entries()) expect(cells.slice(n + 1).filter(v => laps(v, box)), id).toEqual([]);
    groups.push([r, c.hit, ...c.over.map(v => v.rect)]);
  }
  expect(Math.min(...crests)).toBe(at.begin);
  expect(roomOn(at)).toBeGreaterThanOrEqual(roomIn(layoutFile(LESSONS, HAND_MOMENTS.first, 'upright_phone', 1))!);
  const ready = toolTold(state, h);
  for (const [i, key] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
    const c = tools[i]!, r = c.drawn;
    expect(c).toMatchObject({ id: 'run.card.tool_' + key, name: 'tool ' + key, unseen: false,
      enabled: ready[key] === 'ready', hit: r });
    expect([r.width, r.height, r.y]).toEqual([52 * unit, 56.5 * unit, tools[0]!.drawn.y]);
    expect(r.y).toBeGreaterThan(plates[1]!.y + plates[1]!.height);
    const rim = boxes('button.round.iron', 'button.round.lit', 'button.round.gold').filter(b => inside(b, r));
    expect(rim).toEqual([{ x: r.x, y: r.y + 4.5 * unit, width: r.width, height: r.width }]);
    const icon = boxes('icon.tool.' + key, 'icon.tool.' + key + '.light').filter(b => inside(b, rim[0]!));
    const count = boxes(key === 'skip' ? 'badge.count.wide' : 'badge.count').filter(b => laps(b, r));
    expect([icon.length, count.length]).toEqual([1, 1]);
    expect(laps(icon[0]!, count[0]!)).toBe(false);
    const xp = Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share')));
    const ink = labels.filter(t => inside(t.rect, count[0]!));
    expect(ink.map(said)).toEqual([key === 'skip' ? clean(words('run.card.tool_skip_xp', { xp })) : String(state.charges[key])]);
    whole(ink[0]!, { name: 'count', style: 'number', size: 11, scales: false });
    groups.push([r, c.hit, ...count, ...c.over.map(v => v.rect)]);
  }
  for (const [i, group] of groups.entries()) for (const r of group) {
    expect(inside(r, safe)).toBe(true);
    expect(groups.slice(i + 1).flat().filter(b => laps(r, b))).toEqual([]);
  }
  expect(handOf(core)).toEqual(before);
  close(core);
  oweHand(core);
  expect(toHand(core, FIRST).handNo).toBe(FIRST + 1);
  const next = look(core);
  expect(next.plates).toEqual([]);
  expect(next.page.items.filter(t => t.kind === 'text' && t.alpha > 0 && copy.includes(said(t)))).toEqual([]);
  const geometry = (a: Look) => a.page.controls.filter(c => c.id.startsWith('run.card.tool_')).map(c => [c.id, c.drawn, c.hit]);
  expect(geometry(next)).toEqual(geometry(at));
  await uprightFirstRims(125);
}, RIDES_LOOP_MS);

import { referenceSize } from '../../src/ui/window-rule';

// Upright touch at 150: centre four circles, not their overhanging prices.
// The bottom inset mirrors the top HUD inset; no key caps or moment shift.
function upright150Tools(at: Look, plate: Rect) {
  const { page, source, placed } = at;
  const family = 'upright_phone', spec = handInputs.tools, row = spec.rows[family];
  const order = ['reroll', 'hold', 'banish', 'skip'] as const;
  const stock = handTools(source.elements).filter(e => e.kind === 'tool');
  expect(spec.order).toEqual(order);
  expect(stock.map(e => e.name)).toEqual(order.map(k => 'tool ' + k));
  const pt = unitsPerPt(family), design = designBox(family), ref = referenceSize(family);
  const d = row.tool_pt * pt, pitch = d + row.tool_gap_pt * pt, radius = d / 2;
  const rise = spec.count_rise_pt * pt, badge = spec.count_pt * pt, side = d * spec.icon_share;
  const left = (ref.width - d - (order.length - 1) * pitch) / 2;
  const top = Math.max(Math.min(...stock.map(e => e.box![Y]!)), ref.height - design.y - d - rise);
  expect([left, top, pitch, d, rise, badge, side, spec.figure_pt]).toEqual([68.5, 735.5, 68, 52, 4.5, 20, 26, 11]);
  const bounds = placed([design.x, design.y, design.width, design.height]);
  const buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  expect(buttons).toHaveLength(order.length);
  const groups = page.controls.map(c => [c.drawn, c.hit, ...c.over.map(v => v.rect)]);
  groups.push([plate]);
  const pieces = page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 && v.piece &&
    /^(button\.round\.|icon\.tool\.|badge\.count)/.test(v.piece.part) ? [v] : []);
  expect(pieces).toHaveLength(3 * order.length);
  const result = order.map((tool, i) => {
    const button = buttons[i]!, x = left + i * pitch, centre = x + radius;
    const box = placed([x, top, d, d + rise]);
    expect(button).toMatchObject({ name: 'tool ' + tool, id: 'run.card.tool_' + tool, unseen: false, drawn: box, hit: box });
    // C2: the centre of a charge lies on the rim. C5: Skip spans a whole pitch.
    const dx = Math.sqrt(radius ** 2 - (radius + rise - badge / 2) ** 2);
    const price = tool === 'skip' ? [centre - pitch / 2, top, pitch, badge]
      : [centre + dx - badge / 2, top, badge, badge];
    const rim = [x, top + rise, d, d];
    const iconCentre = top + (badge + rise + d - spec.cap_overlap_pt * pt) / 2;
    const icon = [centre - side / 2, iconCentre - side / 2, side, side];
    const one = (target: number[], ...names: string[]) => {
      const matches = pieces.filter(v => names.includes(v.piece!.part) && laps(v.rect, box));
      expect(matches, tool).toHaveLength(1);
      const v = matches[0]!;
      expect(!v.clip && !v.fade && !v.ends, tool).toBe(true);
      expect(off(at, v.rect, target), tool).toBeLessThanOrEqual(8 * Number.EPSILON * ref.height);
      groups[page.controls.indexOf(button)]!.push(v.rect);
      return v;
    };
    const ring = one(rim, 'button.round.gold', 'button.round.iron');
    const glyph = one(icon, 'icon.tool.' + tool, 'icon.tool.' + tool + '.light');
    const mark = one(price, tool === 'skip' ? 'badge.count.wide' : 'badge.count');
    expect(laps(glyph.rect, mark.rect), tool).toBe(false);
    return { tool, button, ring, glyph, mark };
  });
  for (const [i, group] of groups.entries()) for (const r of group) {
    expect(r.width > 0 && r.height > 0 && r.x >= bounds.x && r.y >= bounds.y
      && r.x + r.width <= bounds.x + bounds.width && r.y + r.height <= bounds.y + bounds.height).toBe(true);
    expect(groups.slice(i + 1).flat().filter(b => laps(r, b))).toEqual([]);
  }
  return result;
}
it('O2673 upright 150: each ordinary lesson leaves the live choice, ranks, tags and priced tools readable', async () => {
  await widths();
  const core = makeCore('phoneUpright', showcase.seed);
  core.setTextSize(150);
  core.act(RIDE);
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const inBox = (r: Rect, b: Rect) => r.width > 0 && r.height > 0 && r.x >= b.x && r.y >= b.y
    && r.x + r.width <= b.x + b.width && r.y + r.height <= b.y + b.height;
  for (const [no, moment, key, text] of [
    [FIRST, HAND_MOMENTS.first, FIRST_CARD, 'Choose a weapon or relic'],
    [FIRST + 1, HAND_MOMENTS.second, CARD_TOOLS, 'Reroll, Banish and Hold use charges. Skip is free.'],
  ] as const) {
    if (no !== FIRST) { close(core); oweHand(core); }
    const hand = toHand(core, no - 1), state = core.state()!, ui = core.ui(), before = structuredClone(hand);
    expect([hand.handNo, hand.op, ui.lesson?.device, ui.handMode, ui.handOpen, ui.handMoment ?? null,
      ui.handFocus ?? null, ui.handDetail ?? null, core.layout().family, core.store.textSizePct()])
      .toEqual([no, 1, 'touch', 'pick', 0, null, null, null, 'upright_phone', 150]);
    const at = look(core), { page, placed, source, unit, plates, covers } = at, { safe } = core.layout();
    const file = layoutFile(LESSONS, moment, 'upright_phone', 1.5), lesson = platesOf(file.elements)[0]!;
    const host = placed(lesson.plate.box!), line = lesson.lines[0]!;
    expect([line.text_key, words(key), covers, plates]).toEqual([key, text, false, [{ rect: host, keys: [key] }]]);
    expect(handLessonLaid(state, ui, core.screen(), 'upright_phone', 150)).toEqual([key]);
    const clear = (v: typeof page.items[number]) => v.alpha > 0 && !v.fade && !v.ends && !v.clip && inBox(v.rect, safe);
    const images = page.items.flatMap(v => v.kind === 'rect' && clear(v) ? [v] : []);
    const parts = (part: string) => images.filter(v => v.piece?.part === part);
    const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 ? [t] : []);
    // Match each label to an independent live string and its typography sample.
    // Consume matches so an extra copy or a badge in place of a rank cannot pass.
    type Copy = [string, LayoutElement];
    function read(box: Rect, expected: Copy[]) {
      const left = labels.filter(t => inBox(t.rect, box));
      expect(left.map(t => clean(t.text)).sort()).toEqual(expected.map(([s]) => clean(s)).sort());
      return expected.map(([s, model]) => {
        const [t] = left.splice(left.findIndex(v => clean(v.text) === clean(s)), 1);
        if (!t) throw new Error('missing ' + s);
        const lines = t.told ?? [t.text], measure = lineMeasure(model.style, t.weight, t.tracking);
        const icon = t.icon ? iconWidth(COMMITTED, t.icon.piece, t.icon.h) + t.icon.gap : 0;
        expect([clear(t), clean(lines.join(' ')), t.fit ?? 1, t.sizePx], s)
          .toEqual([true, clean(s), 1, sizeAt(model, source) * unit]);
        expect(lines.length > 0 && lines.length <= t.lines && measure !== null, s).toBe(true);
        for (const row of lines) expect(measure!(row, t.sizePx) + icon, s).toBeLessThanOrEqual(t.rect.width + 1e-7);
        expect(lines.length * t.sizePx * t.lineHeight, s).toBeLessThanOrEqual(t.rect.height + 1e-7);
        expect(labels.filter(v => v !== t && laps(v.rect, t.rect)), s).toEqual([]);
        expect(page.items.slice(page.items.indexOf(t) + 1).some(v => v.kind !== 'text' && v.alpha > 0
          && (v.piece || v.art || v.fill?.alpha || v.stroke?.alpha || v.wash || v.glow) && laps(v.rect, t.rect)), s).toBe(false);
        return t;
      });
    }
    expect(parts(PLATE).map(v => v.rect)).toEqual([host]);
    const studs = lesson.plate.children!.filter(v => v.part === 'plate.lesson.stud');
    expect(studs).toHaveLength(2);
    expect(parts('plate.lesson.stud').map(v => v.rect)).toEqual(studs.map(v => placed([
      lesson.plate.box![X]! + v.box![X]!, lesson.plate.box![Y]! + v.box![Y]!, v.box![W]!, v.box![H]!])));
    const caption = read(host, [[text, line]])[0]!;
    expect(labels.filter(t => laps(t.rect, host) || [words(FIRST_CARD), words(CARD_TOOLS)].includes(t.text))).toEqual([caption]);
    expect([caption.text, caption.weight, caption.align, caption.valign, (caption.told ?? [caption.text]).length])
      .toEqual([text, 700, 'center', 'middle', no === FIRST ? 1 : 2]);
    expect(parts('plate.lesson.stud').some(v => laps(v.rect, caption.rect))).toBe(false);
    const rows = handCards(source.elements), cards = page.controls.filter(c => c.id.startsWith('card:'));
    expect([hand.cards.length, cards.length, rows.length]).toEqual([3, 3, 3]);
    for (const [i, c] of cards.entries()) {
      const card = hand.cards[i]!, id = card.item!, r = c.drawn, { mount, ready } = cardTold(state, card);
      expect(c).toMatchObject({ id: 'card:' + i, name: 'card ' + id, enabled: true, unseen: false, hit: r });
      const sample = (suffix: string) => rows[0]!.children!.find(v => v.name.endsWith(' ' + suffix))!;
      const rank = card.isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: card.rank - 1, to: card.rank });
      const due: Copy[] = [[nameOf(id), sample('name')], [rank, sample('rank words')]];
      if (card.kind === 'weapon') due.push([words('card.element.' + factsOf(id)!.element.toLowerCase()), sample('kind')]);
      if (!i) {
        const body = bodyLines(card.kind, id, card.rank, state.meta.level.land);
        expect(body.length).toBeGreaterThan(0);
        for (const l of body) due.push([words(l.key, l.vars), sample('stat 1')]);
        if (mount) due.push([words('run.card.mutation_line', {
          stage: nameOf(LINES[mount.element.toLowerCase()]![mount.stage - 1]!),
        }), sample('foot 1')]);
        const mate = partnerLine(card.kind, id);
        if (mate) due.push([words(mate.key, mate.vars), sample('foot 2')]);
      }
      const face = read(r, due);
      const tags = [card.kind, ...(card.isNew ? [state.meta.start.loan === id ? 'found' : 'new'] : []),
        ...(mount ? ['mutation'] : []), ...(ready ? ['evolve_ready'] : [])];
      if (tags.length > 3) tags.splice(1, 1);
      const badges = images.filter(v => c.over.includes(v) && ['pill.dark.plain', 'ribbon.card'].includes(v.piece?.part ?? ''));
      expect(badges).toHaveLength(tags.length);
      for (const [j, b] of badges.entries()) {
        const sampleTag = rows[i]!.children!.find(v => v.name.startsWith('badge '))!;
        const tag = read(b.rect, [[words('run.card.badge_' + tags[j]!), sampleTag]])[0]!;
        expect(c.over).toContain(tag);
      }
      const art = images.filter(v => v.art && inBox(v.rect, r)), partners = i ? [] : partnerItems(card.kind, id);
      expect(art.map(v => v.art!.address).sort()).toEqual([id, ...partners].map(itemAddress).sort());
      const wells = parts('well.art').filter(v => inBox(v.rect, r));
      expect(wells).toHaveLength(1);
      expect(inBox(art.find(v => v.art!.address === itemAddress(id))!.rect, wells[0]!.rect)).toBe(true);
      const pips = parts('pips').filter(v => inBox(v.rect, r)).sort((a, b) => a.rect.x - b.rect.x);
      expect(pips).toHaveLength(5);
      for (const [j, p] of pips.entries()) expect(p.piece!.state).toContain(j < card.rank ? 'filled' : 'empty');
      const cells = [...art, ...pips, ...face, ...badges];
      for (const [j, v] of cells.entries()) expect(cells.slice(j + 1).some(o => laps(o.rect, v.rect)), id).toBe(false);
    }
    const ready = toolTold(state, hand);
    const payout = handTools(source.elements).find(e => e.name === 'tool skip')!.children!
      .find(e => e.text_key === 'run.card.tool_skip_xp')!;
    const xp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
    const row = upright150Tools(at, host);
    for (const { tool, button, ring, glyph, mark } of row) {
      const enabled = ready[tool] === 'ready', iron = tool === 'skip' || !enabled;
      expect([button.enabled, ring.piece!.part, glyph.piece!.part], tool).toEqual([
        enabled, iron ? 'button.round.iron' : 'button.round.gold', 'icon.tool.' + tool + (iron ? '.light' : ''),
      ]);
      for (const r of [button.drawn, button.hit, ...button.over.map(v => v.rect), ring.rect, glyph.rect, mark.rect])
        expect(inBox(r, safe), tool).toBe(true);
      const price = tool === 'skip' ? words('run.card.tool_skip_xp', { xp }) : String(state.charges[tool]);
      const model: LayoutElement = tool === 'skip' ? payout : { name: 'count', style: 'number' };
      const ink = read(mark.rect, [[price, { ...model, size: handInputs.tools.figure_pt, scales: false }]])[0]!;
      expect((ink.told ?? [ink.text]).map(clean), tool).toEqual([clean(price)]);
      expect(labels.filter(t => laps(t.rect, button.drawn) || laps(t.rect, mark.rect)), tool).toEqual([ink]);
    }
    expect(handOf(core)).toEqual(before);
  }
  await uprightFirstRims(150);
}, RIDES_LOOP_MS);

// The ordinary look above reads fresh JSON. Only the live presenter's exact held
// form can lose a direct rank; compare the entire result to that unmodified route.
async function uprightFirstRims(pct: 125 | 150) {
  const family = 'upright_phone', core = createCore({ window: windowOf('phoneUpright'), seed: showcase.seed, handMoment: false });
  core.setTextSize(pct);
  for (const moment of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish'])
    await loadLayout('level_up', moment, family, pct);
  await loadLayout('banish_confirm', 'banish_new_not_approved', family, pct);
  await loadLayout('hud', 'hud_wave', family, pct);
  for (const moment of Object.values(HAND_MOMENTS)) await loadLayout(LESSONS, moment, family, pct);
  core.act(RIDE);
  const first = toHand(core, FIRST - 1), state = core.state()!, lay = core.layout(), win = core.window();
  expect([win.width / win.deviceScale, win.height / win.deviceScale, win.touch, lay.family, core.store.textSizePct()])
    .toEqual([393, 852, true, family, pct]);
  const offers = structuredClone(first.cards), charges = structuredClone(state.charges);
  expect(offers).toHaveLength(3);
  expect(new Set(offers.map(c => c.item)).size).toBe(3);
  for (const c of offers) {
    expect(c).toMatchObject({ isNew: true, held: false, rank: 1 });
    expect(c.item).toBeTruthy();
    expect(c.item).not.toBe(state.meta.start.loan);
  }
  const fresh = words('run.card.badge_new');
  expect([fresh, words('run.card.rank_new')]).toEqual(['New', 'New']);
  const held = (id: string, m: string) => loadedLayout(id, m, family, pct);
  const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const inputs = () => core.replay()!.inputs.map(i => 'position' in i ? [i.type, i.position] : [i.type]);
  const counts: number[][] = [], wanted: number[][] = [];
  function read(mode: 'pick' | 'hold' | 'banish', open: number, phase: string, asking = false, detail = false) {
    const h = handOf(core)!, ui = core.ui(), screen = core.screen(), id = asking ? 'banish_confirm' : 'level_up';
    const moment = asking ? 'banish_new' : mode === 'pick' ? 'hand_standard' : 'hand_pick_' + mode;
    const why = pct + ' ' + phase;
    expect([h.handNo, h.op, h.cards, state.charges, h.banishAsk, takesPress(core, h)], why)
      .toEqual([FIRST, 1, offers, charges, asking ? open : null, true]);
    expect([screen.id, screen.moment, ui.handMode, ui.handOpen, ui.lesson?.device, ui.handMoment ?? null,
      ui.handDetail ?? null, core.fixed(), core.banner()], why)
      .toEqual([id, moment, mode, open, 'touch', null, detail ? { card: open } : null, false, null]);
    const from = formMoment(screen.id, screen.moment!, family, pct);
    expect(from, why).toBe(asking ? 'banish_new_not_approved' : moment);
    const sibling = (m: string) => held(id, m);
    const file = sibling(from)!, disk = layoutFile(id, from, family, pct / 100);
    expect(file, why).not.toBe(disk);
    expect(file, why).toEqual(disk);
    const room = roomUnderBanner(id, file, screen.moment, core.banner(), sibling);
    expect(room.file, why).toBe(loadedLayout(id, from, family, pct));
    const bind = (source: LayoutFile) =>
      bound(id, source, core.state(), ui, true, room.sibling, core.view(), core.flashing(), 'presenter', false);
    const stock = bind(disk), actual = bind(room.file);
    const page = compose(overRide(underBanner(id, core.saveStands(), actual, held)!), lay, {
      overScene: true, words, nameOf, deviceScale: win.deviceScale, shut: core.shut,
      cut: p => !!COMMITTED.parts[p], well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, size) => iconWidth(COMMITTED, p, size),
    });
    const cards = page.controls.filter(c => c.id.startsWith('card:'));
    const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 ? [t] : []);
    const said = labels.map(t => clean(t.text));
    const rows = handCards(stock.elements);
    expect([cards.length, rows.length], why).toEqual([3, 3]);
    const copies: number[] = [];
    for (const [i, c] of cards.entries()) {
      const offer = offers[i]!, row = rows[i]!, box = c.drawn;
      expect([c.id, c.name, row.name, c.unseen], why).toEqual(['card:' + i, 'card ' + offer.item, c.name, false]);
      expect(said, why).toContain(clean(nameOf(offer.item!)));
      const kids = row.children!.filter(k => !k.hidden);
      const badge = kids.filter(k => k.text_key === 'run.card.badge_new');
      const rank = kids.filter(k => k.text_key === 'run.card.rank_new' && k.name.endsWith(' rank words'));
      expect([badge.length, rank.length], why).toEqual([1, 1]);
      const tags = labels.filter(t => c.over.includes(t) && t.text === fresh);
      expect(tags, why).toHaveLength(1);
      const tag = tags[0]!;
      const rim = c.over.filter(v => v.kind === 'rect' && v.alpha > 0 && !v.clip && !v.fade && !v.ends
        && ['pill.dark.plain', 'ribbon.card'].includes(v.piece?.part ?? '') && inside(tag.rect, v.rect)
        && v.rect.y < box.y && laps(v.rect, box) && inside(v.rect, lay.safe));
      expect(rim, why).toHaveLength(1);
      expect([tag.rect.y < box.y, !!tag.clip, !!tag.fade, !!tag.ends, tag.fit ?? 1, tag.told ?? [tag.text]], why)
        .toEqual([true, false, false, false, 1, [fresh]]);
      const pips = page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 && v.piece?.part === 'pips'
        && !v.clip && !v.fade && !v.ends && inside(v.rect, box) ? [v] : []).sort((a, b) => a.rect.x - b.rect.x);
      expect(pips, why).toHaveLength(5);
      for (const [j, pip] of pips.entries()) expect(pip.piece!.state, why).toContain(j < offer.rank ? 'filled' : 'empty');
      // A long read owns a separate rank. Only the direct face slot belongs to this count.
      const at = rank[0]!.box!;
      const below = labels.filter(t => t.text === fresh && inside(t.rect, box) && (!detail ||
        (t.rect.x === box.x + at[X]! * lay.pxPerUnit && t.rect.y === box.y + at[Y]! * lay.pxPerUnit)));
      copies.push(tags.length + below.length);
      rank[0]!.hidden = true;
    }
    counts.push(copies);
    wanted.push([1, 1, 1]);
    expect.soft(JSON.stringify(actual) === JSON.stringify(stock), why + ': only the three direct rank labels').toBe(true);
    expect(file, why).toEqual(disk);
    if (detail) expect(actual.elements.some(e => e.name.startsWith('detail card ')), why).toBe(true);
    if (asking) {
      expect(said, why).toContain(clean(words('run.card.banish_new', { item: nameOf(offers[open]!.item!) })));
      for (const key of ['run.card.cancel', 'run.card.banish_confirm']) {
        expect(page.controls.filter(c => c.id === key && c.enabled && !c.unseen), why).toHaveLength(1);
        expect(said, why).toContain(clean(words(key)));
      }
      expect(cards.some(c => c.enabled), why).toBe(false);
    } else if (mode !== 'pick') {
      expect(said, why).toContain(clean(words('run.card.pick_' + mode)));
      const cancel = handTools(actual.elements).filter(e => e.name === 'tool ' + mode);
      expect(cancel.map(e => e.text_key), why).toEqual(['run.card.tool_cancel']);
      expect(page.controls.filter(c => c.id === 'run.card.tool_' + mode && c.enabled && !c.unseen), why).toHaveLength(1);
    }
    return cards;
  }
  function tap(card: ReturnType<typeof read>[number], action: 'screen' | 'input') {
    expect(card.enabled).toBe(true);
    expect(core.handRest(card)).toBe(true);
    expect(core.handLift()).toBe('tap');
    expect(core.act(card.id)).toBe(action);
    expect(core.step()).toBe(true);
  }
  const start = inputs();
  let cards = read('pick', 0, 'first');
  expect(core.handRest(cards[0]!)).toBe(true);
  core.handRested(settingNumber('level_up_long_press_s'));
  read('pick', 0, 'long read', false, true);
  expect(core.handLift()).toBe('read');
  cards = read('pick', 0, 'lift');
  tap(cards[2]!, 'screen');
  read('pick', 2, 'open third');
  const hold = 'run.card.tool_hold', banish = 'run.card.tool_banish';
  expect(core.act(hold)).toBe('screen');
  cards = read('hold', 2, 'Hold');
  tap(cards[0]!, 'screen');
  read('hold', 0, 'Hold first');
  expect(core.act(hold)).toBe('screen');
  read('pick', 0, 'cancel Hold');
  expect(core.act(banish)).toBe('screen');
  cards = read('banish', 0, 'Banish');
  tap(cards[1]!, 'screen');
  cards = read('banish', 1, 'Banish first tap');
  expect(inputs()).toEqual(start);
  tap(cards[1]!, 'input');
  read('banish', 1, 'Banish second tap', true);
  expect(inputs()).toEqual([...start, ['banish', 1]]);
  expect(core.act('run.card.cancel')).toBe('input');
  expect(core.step()).toBe(true);
  read('pick', 1, 'Cancel returns to second');
  expect(inputs()).toEqual([...start, ['banish', 1], ['cancel']]);
  expect(counts, pct + ': one New on each rim through every contact').toEqual(wanted);
}

import { releaseHand } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';

// A second down is a fresh hit test. It must not inherit the previous
// target; only a tap on the currently open offer can take it.
async function uprightRepeat(index: 1 | 2) {
  await widths();
  const core = makeCore('phoneUpright', showcase.seed);
  core.setTextSize(150);
  core.act(RIDE);
  const hand = toHand(core, FIRST - 1), initial = look(core);
  expect([hand.handNo, hand.op, hand.cards.length, core.layout().family, core.store.textSizePct()])
    .toEqual([FIRST, 1, 3, 'upright_phone', 150]);
  const offers = structuredClone(hand.cards), chosen = offers[index]!;
  expect(offers.every(c => c.isNew && c.item && (c.kind === 'weapon' || c.kind === 'relic'))).toBe(true);
  expect(new Set(offers.map(c => c.item)).size).toBe(3);
  const inventory = () => {
    const { weapons, relics } = core.state()!.build;
    return [...weapons, ...relics].map(v => [v.item, v.rank]).sort();
  };
  const worn = inventory(), funds = structuredClone(core.state()!.charges);
  const snapshot = () => {
    const { build, charges, xp } = core.state()!;
    return JSON.stringify([handOf(core), build, charges, xp, core.replay()!.inputs, core.ui().lessonsSeen]);
  };
  const before = snapshot();
  const model = layoutFile(LESSONS, HAND_MOMENTS.first, 'upright_phone', 1.5);
  const host = initial.placed(platesOf(model.elements)[0]!.plate.box!);
  const xp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const cards = (at: Look) => at.page.controls.filter(c => c.id.startsWith('card:'));
  const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  const gear = (at: Look) => {
    const parts = at.page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 ? [v] : []);
    return parts.filter(v => ['slot.hud', 'slot.hud.final', 'bar.xp.track', 'bar.health.track', 'plate.level',
      'button.iconbox.pause'].includes(v.piece?.part ?? '')).map(v => [v.piece!.part, v.rect,
      parts.filter(p => inside(p.rect, v.rect) && (p.art || p.piece?.part === 'pips'))
        .map(p => [p.art?.address, p.piece?.state, p.rect])]);
  };
  const fixed = structuredClone(gear(initial));
  // Only the nested build strip may retire beneath this particular lesson.
  const elements = initial.source.elements;
  const rack = elements.find(e => e.name === 'build strip' || e.name === 'build strip panel');
  const strip = rack?.name === 'build strip' ? rack : rack?.children?.find(e => e.name === 'build strip');
  const buried = rack?.box && laps(host, initial.placed(rack.box));
  const slots = initial.page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 &&
    (v.piece?.part === 'slot.hud' || v.piece?.part === 'slot.hud.final') ? [v.rect] : []);
  expect.soft(slots).toHaveLength(elements.filter(e => !e.hidden && e.part === 'slot.hud').length
    + (buried ? 0 : strip?.children?.filter(e => e.part === 'slot').length ?? 0));
  for (const id of ['bar.health.track', 'bar.xp.track', 'plate.level', 'button.iconbox.pause'])
    expect.soft(fixed.filter(([part]) => part === id)).toHaveLength(elements.filter(e => !e.hidden && e.part === id).length);
  const buttons = (at: Look) => at.page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  const prices = (at: Look) => at.page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0
    && (v.piece?.part === 'badge.count' || v.piece?.part === 'badge.count.wide') ? [v] : []);
  // Compare to the actual circles, glyphs and badges, not stock file boxes.
  // Keep rail failures non-fatal until both contacts have been exercised.
  const rail = (at: Look) => ({
    controls: buttons(at).map(c => [c.id, c.name, c.enabled, c.unseen, c.drawn, c.hit, c.over.map(v => v.rect)]),
    pieces: at.page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 && v.piece
      && /^(button\.round\.|icon\.tool\.|badge\.count)/.test(v.piece.part) ? [[v.piece.part, v.rect]] : []),
  });
  const baseline = structuredClone(rail(initial));
  expect.soft(baseline.pieces).toHaveLength(12);
  expect(initial.plates).toEqual([{ rect: host, keys: [FIRST_CARD] }]);
  function check(at: Look, open: number) {
    const ui = core.ui(), state = core.state()!, rows = cards(at);
    expect(snapshot()).toBe(before);
    expect([ui.lesson?.device, ui.handMode, ui.handOpen, ui.handDetail ?? null, ui.handFocus ?? null, ui.handMoment ?? null])
      .toEqual(['touch', 'pick', open, null, null, null]);
    const labels = at.page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 && t.sizePx > 0 ? [t] : []);
    const ink = (box: Rect) => labels.filter(t => inside(t.rect, box)).map(t => clean((t.told ?? [t.text]).join(' ')));
    expect.soft(labels.filter(t => clean(t.text) === clean(words('run.card.title')))).toHaveLength(1);
    // Keep inspecting the next touch even if the redraw dropped the lesson.
    expect.soft([at.covers, at.plates, handLessonLaid(state, ui, core.screen(), 'upright_phone', 150)])
      .toEqual([false, [{ rect: host, keys: [FIRST_CARD] }], [FIRST_CARD]]);
    const lessons = labels.filter(t => [words(FIRST_CARD), words(CARD_TOOLS)].includes(clean(t.text)));
    expect.soft(lessons.map(t => [clean((t.told ?? [t.text]).join(' ')), inside(t.rect, host), !!(t.clip || t.ends || t.fade)]))
      .toEqual([['Choose a weapon or relic', true, false]]);
    expect.soft(gear(at)).toEqual(fixed);
    expect(rows).toHaveLength(3);
    for (const [i, row] of rows.entries()) {
      const card = offers[i]!, id = card.item!, r = row.drawn;
      expect(row).toMatchObject({ id: 'card:' + i, name: 'card ' + id, enabled: true, unseen: false, hit: r });
      expect(rows.some(other => other !== row && laps(r, other.hit))).toBe(false);
      const titles = offers.map(c => clean(nameOf(c.item!)));
      expect.soft(ink(r).filter(s => titles.includes(s))).toEqual([titles[i]]);
      if (i === open) {
        const body = bodyLines(card.kind, id, card.rank, state.meta.level.land);
        expect(body.length).toBeGreaterThan(0);
        for (const line of body) expect.soft(ink(r)).toContain(clean(words(line.key, line.vars)));
      }
    }
    expect.soft(rail(at)).toEqual(baseline);
    const controls = buttons(at), marks = prices(at);
    expect.soft([controls.length, marks.length]).toEqual([4, 4]);
    const ready = toolTold(state, handOf(core)!);
    for (const [i, tool] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
      const button = controls[i], enabled = ready[tool] === 'ready';
      expect.soft(button, tool).toMatchObject({ id: 'run.card.tool_' + tool, name: 'tool ' + tool,
        hit: button?.drawn, unseen: false, enabled });
      const badge = marks.filter(m => button && laps(m.rect, button.drawn));
      const price = tool === 'skip' ? clean(words('run.card.tool_skip_xp', { xp })) : String(funds[tool]);
      expect.soft(badge.map(m => m.piece!.part), tool).toEqual([tool === 'skip' ? 'badge.count.wide' : 'badge.count']);
      // Skip is wider than the hit. Read the entire badge, including both shoulders.
      const copy = labels.filter(t => (button && laps(t.rect, button.drawn)) || badge.some(m => laps(t.rect, m.rect)));
      expect.soft(copy.map(t => [clean(t.text), (t.told ?? [t.text]).map(clean), badge.some(m => inside(t.rect, m.rect)),
        !!(t.clip || t.ends || t.fade)]), tool).toEqual([[price, [price], true, false]]);
    }
  }
  check(initial, 0);
  const rows = cards(initial), closed = rows[index]!.drawn, previous = rows[index - 1]!.drawn;
  // Probe the lower interior, where a stack moving up can expose the next card.
  const inset = (closed.y - previous.y - previous.height) / 2;
  expect(inset > 0 && inset < closed.height / 2).toBe(true);
  const point = { x: closed.x + closed.width / 2, y: closed.y + closed.height - inset };
  type Point = typeof point;
  const hit = (at: Look, p: Point) => {
    const hits = at.page.controls.filter(({ hit: r, unseen }) => !unseen && p.x >= r.x && p.x < r.x + r.width
      && p.y >= r.y && p.y < r.y + r.height);
    expect(hits.length).toBeLessThanOrEqual(1);
    return hits[0] ?? null;
  };
  const taps = new TapWatch();
  let pointer = 0;
  function touch(at: Look, p: Point, target: number, how: 'cancel' | 'read' | 'tap') {
    const open = core.ui().handOpen!;
    expect(snapshot()).toBe(before);
    const row = cards(at)[target]!;
    expect(hit(at, p)).toBe(row);
    expect(core.pressed(p)).toBe(true);
    core.setRideDevice('touch');
    expect(core.handRest(row)).toBe(true);
    const screen = core.screen(), id = row.id, along = (p.x - row.drawn.x) / row.drawn.width;
    pointer += 1;
    const landing = { pointer, id, screen: screen.id + '/' + screen.moment, ...p, along };
    taps.begin(landing);
    expect(taps.waiting(pointer)).toBe(landing);
    const held = { pointer, id, enabled: row.enabled }, end = how === 'cancel' ? null : p;
    const seconds = how === 'read' ? settingNumber('level_up_long_press_s') : 0;
    if (how === 'read') {
      core.handRested(seconds);
      expect(core.ui().handDetail).toEqual({ card: target });
    }
    expect(snapshot()).toBe(before);
    const live = look(core);
    const tap = releaseHand(core, taps, held, pointer, end !== null, seconds, q => hit(live, q), end);
    expect(taps.waits(pointer)).toBe(false);
    expect(core.ui().handDetail ?? null).toBeNull();
    expect(tap).toBe(how === 'tap' ? landing : null);
    expect(core.ui().handOpen).toBe(open);
    expect(snapshot()).toBe(before);
    return tap ? core.act(tap.id, tap.along) : null;
  }
  for (const how of ['cancel', 'read'] as const) {
    expect(touch(look(core), point, index, how)).toBeNull();
    check(look(core), 0);
    core.step();
    check(look(core), 0);
  }
  expect(touch(look(core), point, index, 'tap')).toBe('screen');
  check(look(core), index);
  core.step();
  const opened = look(core);
  check(opened, index);
  // Ruling 11: opening covers the former closed frame. Check that
  // independently of ruling 10 (what a new tap on a visible row does).
  expect.soft(inside(closed, cards(opened)[index]!.drawn)).toBe(true);
  const owner = hit(opened, point);
  const next = cards(opened).findIndex(c => c === owner);
  expect.soft(owner?.id).toBe('card:' + index);
  if (next === index) {
    expect(touch(opened, point, index, 'tap')).toBe('input');
  } else {
    let current = opened;
    if (next >= 0) {
      expect(touch(opened, point, next, 'tap')).toBe('screen');
      check(look(core), next);
      core.step();
      current = look(core);
      check(current, next);
      const back = cards(current)[index]!.drawn;
      expect(touch(current, { x: back.x + back.width / 2, y: back.y + back.height / 2 }, index, 'tap')).toBe('screen');
      check(look(core), index);
      core.step();
      current = look(core);
      check(current, index);
    }
    const r = cards(current)[index]!.drawn;
    expect(touch(current, { x: r.x + r.width / 2, y: r.y + r.height / 2 }, index, 'tap')).toBe('input');
  }
  until(core, () => handOf(core)?.handNo !== FIRST, 'only the open choice closes the first hand');
  expect(core.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([index]);
  expect(inventory()).toEqual([...worn, [chosen.item, chosen.rank]].sort());
  expect(core.state()!.charges).toEqual(funds);
}

it('O2673 upright 150 H1: a low tap opens the second offer with its lesson before a fresh pick', async () => {
  await uprightRepeat(1);
}, RIDES_LOOP_MS);

it('O2673 upright 150 H1: a low tap opens the third offer with its lesson before a fresh pick', async () => {
  await uprightRepeat(2);
}, RIDES_LOOP_MS);

it('O2673 iPad 150 H1: touch opens Blight and Trolls Heart without buying; the repeated pane picks only its offer', async () => {
  await widths();
  for (const chosen of [1, 2] as const) {
    const core = makeCore('ipad');
    core.setTextSize(150);
    core.act(RIDE);
    const hand = toHand(core, FIRST - 1), before = tabletDeal(core, hand);
    expect([hand.handNo, hand.op, before.device, before.mode, before.open, before.moment, scaleOf(core)])
      .toEqual([FIRST, 1, 'touch', 'pick', 0, null, 1.5]);
    expect(before.cards.map(c => c.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
    expect(before.offers.map(o => !!o.mount)).toEqual([true, true, false]);
    const seen = () => (core.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
    const picks = () => core.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
    const facts = () => {
      const s = core.state()!;
      return { hand: handOf(core), gear: s.build, xp: s.xp, charges: s.charges, spent: s.stats.cards,
        inputs: core.replay()!.inputs, seen: seen(), pair: core.handSubmittedPair() };
    };
    const start = structuredClone(facts());
    expect([start.seen, start.pair, picks()]).toEqual([[], false, []]);
    const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
    const inside = (r: Rect, b: Rect) => r.width > 0 && r.height > 0 && r.x >= b.x && r.y >= b.y
      && r.x + r.width <= b.x + b.width && r.y + r.height <= b.y + b.height;
    type Control = ReturnType<typeof composed>['controls'][number];
    // Rows and the pane can share an id. Resolve both ends at the actual
    // centre, including the accepting lift, rather than acting a bare id.
    const tap = (c: Control) => {
      const r = c.drawn, x = r.x + r.width / 2, y = r.y + r.height / 2;
      const lands = () => {
        const hits = composed(core).controls.filter(v => v.enabled && !v.unseen && x >= v.hit.x && y >= v.hit.y
          && x < v.hit.x + v.hit.width && y < v.hit.y + v.hit.height);
        expect(hits.map(v => [v.id, v.name, v.drawn])).toEqual([[c.id, c.name, r]]);
        return hits.length === 1 && hits[0]!.id === c.id && hits[0]!.name === c.name;
      };
      expect(lands()).toBe(true);
      expect(core.handRest(c)).toBe(true);
      let accepted = false;
      expect(core.handLift(undefined, () => { accepted = lands(); return accepted; })).toBe('tap');
      expect(accepted).toBe(true);
      expect(facts()).toEqual(start);
      return core.act(c.id);
    };

    // On the relic ride, replace a live weapon pane, including its pill.
    for (let open = 1; open <= chosen; open++) {
      const row = composed(core).controls.filter(c => c.id === 'card:' + open);
      expect(row).toHaveLength(1);
      expect(row[0]!.name).toBe('card ' + before.cards[open]!.item);
      expect(tap(row[0]!)).toBe('screen');
      expect(facts()).toEqual(start);
      expect(tabletDeal(core, handOf(core)!)).toEqual({ ...before, open });
      const at = look(core), { page, placed, unit } = at;
      const tip = placed(plateBox(lessonsFile(core, HAND_MOMENTS.first, 1.5), FIRST_CARD)!);
      expect(at.plates).toEqual([{ rect: tip, keys: [FIRST_CARD] }]);
      expect(at.covers).toBe(false);
      expect(handLessonLaid(core.state()!, core.ui(), core.screen(), 'ipad', 150)).toEqual([FIRST_CARD]);
      const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 ? [t] : []);
      expect(labels.some(t => clean(t.text) === clean(words(CARD_TOOLS)))).toBe(false);
      const ink = (box: Rect) => labels.filter(t => inside(t.rect, box)).sort((a, b) => a.rect.y - b.rect.y);
      const read = (box: Rect, due: string[]) => {
        const lines = ink(box);
        expect(lines.map(t => clean(t.text))).toEqual(due.map(clean));
        expect(lines.map(t => clean((t.told ?? [t.text]).join(' ')))).toEqual(due.map(clean));
        for (const t of lines) {
          expect(!t.ends && !t.fade && (!t.clip || inside(t.rect, t.clip))).toBe(true);
          expect(labels.filter(other => other !== t && laps(other.rect, t.rect))).toEqual([]);
        }
      };
      read(tip, [words(FIRST_CARD)]);
      const cards = page.controls.filter(c => c.id.startsWith('card:'));
      expect(cards.map(c => c.id)).toEqual(['card:0', 'card:1', 'card:2', 'card:' + open]);
      const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
      expect(tools).toHaveLength(4);
      for (const [i, key] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
        const b = placed([358 + 84 * i, 665, 56, 60.5]);
        expect(tools[i]).toMatchObject({ id: 'run.card.tool_' + key, enabled: before.ready[key] === 'ready',
          drawn: b, hit: b, unseen: false });
      }
      const groups = page.controls.map(c => [c.drawn, c.hit, ...c.over.map(v => v.rect)]);
      for (const [i, group] of groups.entries()) for (const b of group)
        expect(groups.slice(i + 1).flat().some(a => laps(a, b))).toBe(false);

      const images = page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 ? [v] : []);
      const parts = (part: string) => images.filter(v => v.piece?.part === part);
      for (const [i, c] of cards.entries()) {
        const pane = i === 3, n = pane ? open : i, card = before.cards[n]!, id = card.item!;
        const r = c.drawn, relic = card.kind === 'relic', { mount } = before.offers[n]!;
        expect(card).toMatchObject({ isNew: true, rank: 1, held: false });
        expect(r).toEqual(placed(pane ? [519, 318.5, 481, 344] : [24, 318.5 + 126 * i, 481, relic ? 92 : 107]));
        expect(c).toMatchObject({ name: pane ? 'card pane' : 'card ' + id, enabled: true, unseen: false, hit: r });
        const tags = [card.kind, 'new', ...(mount ? ['mutation'] : [])];
        const badges = images.filter(v => c.over.includes(v) && ['pill.dark.plain', 'ribbon.card'].includes(v.piece?.part ?? ''));
        expect(badges).toHaveLength(tags.length);
        for (const [j, badge] of badges.entries()) {
          expect(badge.rect.y).toBe(r.y - 18 * unit);
          read(badge.rect, [words('run.card.badge_' + tags[j]!)]);
          expect(c.over).toContain(ink(badge.rect)[0]!);
        }
        const art = images.filter(v => v.art && inside(v.rect, r));
        const mates = pane ? partnerItems(card.kind, id) : [];
        expect(art.map(v => v.art!.address).sort()).toEqual([id, ...mates].map(itemAddress).sort());
        const due = [nameOf(id)];
        const pills = parts('pill.pale').filter(v => laps(v.rect, r));
        expect(pills).toHaveLength(relic ? 0 : 1);
        if (!relic) {
          const element = words('card.element.' + factsOf(id)!.element.toLowerCase());
          expect(inside(pills[0]!.rect, r)).toBe(true);
          read(pills[0]!.rect, [element]);
          due.push(element);
        }
        due.push(words('run.card.rank_new'));
        if (pane) {
          const body = bodyLines(card.kind, id, card.rank, before.land);
          expect(body.length).toBeGreaterThan(0);
          for (const line of body) due.push(words(line.key, line.vars));
          if (mount) due.push(words('run.card.mutation_line', {
            stage: nameOf(LINES[mount.element.toLowerCase()]![mount.stage - 1]!),
          }));
          const mate = partnerLine(card.kind, id)!;
          due.push(words(mate.key, mate.vars));
        }
        read(r, due);
        const pips = parts('pips').filter(v => inside(v.rect, r)).sort((a, b) => a.rect.x - b.rect.x);
        expect(pips).toHaveLength(5);
        const rank = ink(r)[relic ? 1 : 2]!.rect;
        // Removing the pane pill shares its gap between title and rank.
        const shift = pane && relic ? (101.5 - 64.5) / 2 : 0;
        const rankY = pane ? 101.5 - shift : relic ? 60 : 63;
        expect(inside(rank, { x: r.x + (pane ? 191.5 : 112) * unit, y: r.y + rankY * unit,
          width: 57 * unit, height: 30 * unit })).toBe(true);
        for (const [j, pip] of pips.entries()) {
          expect(pip.piece!.state).toContain(j < card.rank ? 'filled' : 'empty');
          expect(pip.rect.x).toBe(r.x + ((pane ? 256.5 : 177) + 28 * j) * unit);
          expect([pip.rect.width, pip.rect.height]).toEqual([21 * unit, 21 * unit]);
          expect(pip.rect.y).toBe(r.y + (rankY + 4.5) * unit);
          expect([...ink(r), ...art, ...pills].some(v => laps(v.rect, pip.rect))).toBe(false);
        }
      }
      expect(facts()).toEqual(start);
      if (open === chosen) {
        presentHand(core);
        expect(facts()).toEqual(start);
        expect(tap(cards[3]!)).toBe('input');
      }
    }
    until(core, () => handOf(core)?.handNo !== FIRST, 'the selected H1 pane closes');
    const end = facts(), selected = before.cards[chosen]!;
    expect([picks(), seen(), end.spent, end.charges]).toEqual([[chosen], [FIRST_CARD], start.spent + 1, start.charges]);
    for (const slot of ['weapons', 'relics'] as const) {
      const expected = start.gear[slot].map(v => [v.item, v.rank]);
      if (slot === (chosen === 1 ? 'weapons' : 'relics')) expected.push([selected.item!, selected.rank]);
      expect(end.gear[slot].map(v => [v.item, v.rank])).toEqual(expected);
    }
  }
}, RIDES_LOOP_MS);

// The held presenter form and a fresh read have the same deal. Only the
// direct rank repeating a fitted rim tag may differ, never a detail strip.
for (const pct of [100, 125, 150] as const) {
  it('computer first deal ' + pct + ': one New per offer through Hold, Banish and Cancel', async () => {
    await widths();
    const family = 'computer', core = makeCore('wide', showcase.seed);
    core.setTextSize(pct);
    for (const m of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish'])
      await loadLayout('level_up', m, family, pct);
    await loadLayout('banish_confirm', formMoment('banish_confirm', 'banish_new', family, pct), family, pct);
    await loadLayout(LESSONS, HAND_MOMENTS.first, family, pct);
    core.act(RIDE);
    const first = toHand(core, FIRST - 1), lay = core.layout(), win = core.window();
    expect([lay.family, win.touch, core.store.textSizePct()]).toEqual([family, false, pct]);
    const offers = structuredClone(first.cards);
    expect(offers).toHaveLength(3);
    expect(new Set(offers.map(c => c.item)).size).toBe(3);
    for (const c of offers) {
      expect(c).toMatchObject({ isNew: true, held: false, rank: 1 });
      expect(c.item).toBeTruthy();
      expect(c.item).not.toBe(core.state()!.meta.start.loan);
    }
    const gear = () => [core.state()!.build, core.state()!.charges, core.state()!.meta.start.loan];
    const kept = structuredClone(gear()), start = structuredClone(core.replay()!.inputs);
    const fresh = words('run.card.badge_new');
    expect([fresh, words('run.card.rank_new')]).toEqual(['New', 'New']);
    const held = (id: string, m: string) => loadedLayout(id, m, family, pct);
    const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
      && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
    const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();

    function read(mode: 'pick' | 'hold' | 'banish', phase: string, asking = false) {
      const h = handOf(core)!, ui = core.ui(), screen = core.screen(), id = asking ? 'banish_confirm' : 'level_up';
      const moment = asking ? 'banish_new' : mode === 'pick' ? 'hand_standard' : 'hand_pick_' + mode;
      expect([h.handNo, h.op, h.cards, h.banishAsk, takesPress(core, h)], phase)
        .toEqual([FIRST, 1, offers, asking ? 1 : null, true]);
      expect([screen.id, screen.moment, ui.handMode, ui.handOpen ?? null, ui.lesson?.device], phase)
        .toEqual([id, moment, mode, null, 'keys']);
      const from = formMoment(id, moment, family, pct), sibling = (m: string) => held(id, m);
      const file = sibling(from)!, disk = layoutFile(id, from, family, scaleOf(core));
      const room = roomUnderBanner(id, file, screen.moment, core.banner(), sibling);
      expect(room.file, phase).toBe(loadedLayout(id, from, family, pct));
      expect(file, phase).not.toBe(disk);
      const bind = (source: LayoutFile) =>
        bound(id, source, core.state(), ui, true, room.sibling, core.view(), core.flashing(), 'presenter', false);
      const stock = bind(disk), actual = bind(room.file);
      const page = compose(overRide(underBanner(id, core.saveStands(), actual, held)!), lay, {
        overScene: true, words, nameOf, deviceScale: win.deviceScale, shut: core.shut,
        cut: p => !!COMMITTED.parts[p], well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, size) => iconWidth(COMMITTED, p, size),
      });
      const cards = page.controls.filter(c => c.id.startsWith('card:')), rows = handCards(stock.elements);
      const labels = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 && t.sizePx > 0 ? [t] : []);
      expect([cards.length, rows.length], phase).toEqual([3, 3]);
      for (const [i, c] of cards.entries()) {
        const offer = offers[i]!, row = rows[i]!, why = phase + ' ' + offer.item, box = c.drawn;
        expect([c.id, c.name, c.enabled, c.unseen, row.name], why)
          .toEqual(['card:' + i, 'card ' + offer.item, !asking, false, c.name]);
        const face = labels.filter(t => inside(t.rect, box));
        expect(face.map(t => clean(t.text)), why).toContain(clean(nameOf(offer.item!)));
        const kids = row.children!.filter(k => !k.hidden);
        const badges = kids.filter(k => k.text_key === 'run.card.badge_new');
        const ranks = kids.filter(k => k.text_key === 'run.card.rank_new' && k.name.endsWith(' rank words'));
        const tags = labels.filter(t => c.over.includes(t) && clean(t.text) === fresh);
        expect([badges.length, ranks.length, tags.length], why).toEqual([1, 1, 1]);
        const tag = tags[0]!;
        const rim = c.over.filter(v => v.kind === 'rect' && v.alpha > 0 && !v.clip && !v.fade && !v.ends
          && ['pill.dark.plain', 'ribbon.card'].includes(v.piece?.part ?? '') && inside(tag.rect, v.rect)
          && v.rect.y < box.y && laps(v.rect, box) && inside(v.rect, lay.safe));
        expect([rim.length, tag.rect.y < box.y, !!tag.clip, !!tag.fade, !!tag.ends, tag.fit ?? 1, tag.told ?? [tag.text]], why)
          .toEqual([1, true, false, false, false, 1, [fresh]]);
        const measure = lineMeasure('small', tag.weight, tag.tracking)!;
        expect(measure(fresh, tag.sizePx), why).toBeLessThanOrEqual(tag.rect.width + 1e-7);
        expect(tag.sizePx * tag.lineHeight, why).toBeLessThanOrEqual(tag.rect.height + 1e-7);
        expect.soft(tags.length + face.filter(t => clean(t.text) === fresh).length, why + ' visible New').toBe(1);
        ranks[0]!.hidden = true;
      }
      expect.soft(JSON.stringify(actual) === JSON.stringify(stock), phase + ': only duplicate face ranks').toBe(true);
      expect(file, phase).toEqual(disk);
      expect(gear(), phase).toEqual(kept);
      const said = labels.map(t => clean(t.text));
      const enabled = (key: string) => page.controls.filter(c => c.id === key && c.enabled && !c.unseen);
      if (asking) {
        expect(said).toContain(clean(words('run.card.banish_new', { item: nameOf(offers[1]!.item!) })));
        for (const key of ['run.card.cancel', 'run.card.banish_confirm']) {
          expect(enabled(key)).toHaveLength(1);
          expect(said).toContain(clean(words(key)));
        }
      } else {
        for (const tool of mode === 'pick' ? ['hold', 'banish'] : [mode])
          expect(enabled('run.card.tool_' + tool), phase).toHaveLength(1);
        if (mode !== 'pick') {
          expect(said, phase).toContain(clean(words('run.card.pick_' + mode)));
          const cancel = handTools(actual.elements).filter(e => e.name === 'tool ' + mode);
          expect(cancel.map(e => e.text_key), phase).toEqual(['run.card.tool_cancel']);
        }
      }
    }
    read('pick', 'deal');
    for (const tool of ['hold', 'banish'] as const) {
      expect(core.act('run.card.tool_' + tool)).toBe('screen');
      read(tool, tool);
      expect(core.act('run.card.tool_' + tool)).toBe('screen');
      read('pick', 'disarm ' + tool);
    }
    expect(core.act('run.card.tool_banish')).toBe('screen');
    expect(core.replay()!.inputs).toEqual(start);
    expect(core.act('card:1')).toBe('input');
    expect(core.step()).toBe(true);
    read('banish', 'prompt', true);
    expect(core.act('run.card.cancel')).toBe('input');
    expect(core.step()).toBe(true);
    read('pick', 'Cancel');
    const added = core.replay()!.inputs.slice(start.length);
    expect(added.map(i => 'position' in i ? [i.type, i.position] : [i.type])).toEqual([['banish', 1], ['cancel']]);
  }, RIDES_LOOP_MS);
}

// 037:6. Compare the first computer hand to the rider's own HUD, not to
// another hand (both could be missing the rows) or the optional build strip.
for (const gearPct of [100, 125, 150] as const) {
  it('computer first deal ' + gearPct + ': lit equipped rows through tool help and back from Banish', async () => {
    await widths();
    const family = 'computer', core = makeCore('wide', showcase.seed);
    core.setTextSize(gearPct);
    for (const m of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish'])
      await loadLayout('level_up', m, family, gearPct);
    await loadLayout('banish_confirm', formMoment('banish_confirm', 'banish_new', family, gearPct), family, gearPct);
    await loadLayout(LESSONS, HAND_MOMENTS.first, family, gearPct);
    await loadLayout('hud', 'hud_wave', family, gearPct);
    core.act(RIDE);
    const first = toHand(core, FIRST - 1), lay = core.layout(), win = core.window();
    expect([lay.family, lay.widthPx, lay.heightPx, lay.pxPerUnit, win.deviceScale, win.touch, core.store.textSizePct()])
      .toEqual([family, 1920, 1080, 1, 1, false, gearPct]);
    const state = core.state()!, offers = structuredClone(first.cards);
    const kept = structuredClone([state.build, state.charges, state.meta.start.loan]);
    const start = structuredClone(core.replay()!.inputs);
    expect(offers).toHaveLength(3);
    expect(offers[1]).toMatchObject({ isNew: true, item: 'blight_curse' });
    expect(state.build.weapons[0]).toMatchObject({ item: 'greatsword', rank: 1 });
    const draw = (file: LayoutFile) => compose(file, lay, {
      overScene: true, words, nameOf, deviceScale: win.deviceScale, shut: core.shut,
      cut: p => !!COMMITTED.parts[p], well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, size) => iconWidth(COMMITTED, p, size),
    });
    type Page = ReturnType<typeof draw>;
    const slots = (page: Page) => page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0
      && (v.piece?.part === SLOT_PART || v.piece?.part === 'slot.hud.final') ? [v] : [])
      .sort((a, b) => a.rect.y - b.rect.y || a.rect.x - b.rect.x);
    // The presenter now has the HUD as in play. Derive the reference
    // independently, from the file on disk, not from the presenter's cache.
    const wave = layoutFile('hud', 'hud_wave', family, scaleOf(core));
    const elements = structuredClone(wave.elements);
    bindHud(elements, state);
    const homes = elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
    const reference = draw({ ...wave, elements: homes });
    const native = slots(reference);
    expect(native).toHaveLength(12);
    const boxes = native.map(v => v.rect);
    for (const [i, r] of boxes.entries()) {
      expect([r.x, r.y]).toEqual([boxes[i % 6]!.x, boxes[i < 6 ? 0 : 6]!.y]);
      expect(r.width > 0 && r.height > 0 && r.x >= 0 && r.y >= 0
        && r.x + r.width <= lay.widthPx && r.y + r.height <= lay.heightPx).toBe(true);
      expect(boxes.slice(i + 1).some(b => laps(b, r))).toBe(false);
    }
    const inside = (r: Rect, b: Rect) => r.width > 0 && r.height > 0 && r.x >= b.x && r.y >= b.y
      && r.x + r.width <= b.x + b.width && r.y + r.height <= b.y + b.height;
    const above = (page: Page, slot: typeof native[number]) =>
      page.items.slice(page.items.indexOf(slot) + 1).filter(v => v.alpha > 0 && laps(v.rect, slot.rect)
        && (v.kind === 'text' ? v.color.alpha > 0 : v.piece || v.art || v.fill?.alpha || v.stroke?.alpha));
    function lit(page: Page, phase: string) {
      const seen = slots(page);
      expect.soft(seen.map(v => v.rect), phase + ' native two rows').toEqual(boxes);
      if (seen.length !== 12) return; // Keep taking the remaining readings after a missing row.
      for (const [i, slot] of seen.entries()) {
        const why = phase + ' slot ' + i, r = slot.rect;
        expect.soft([slot.alpha, !slot.clip || inside(r, slot.clip), !!slot.fade, slot.piece!.part], why)
          .toEqual([1, true, false, native[i]!.piece!.part]);
        const ink = above(page, slot);
        expect.soft(ink, why + ' native contents without later cover').toEqual(above(reference, native[i]!));
        const marks = ink.flatMap(v => v.kind === 'rect' && inside(v.rect, r)
          && (!v.clip || inside(v.rect, v.clip)) && !v.fade && (v.art || v.piece?.part === 'pips') ? [v] : []);
        const worn = i < 6 ? state.build.weapons[i] : state.build.relics[i - 6];
        const art = marks.flatMap(v => v.art ? [[v.art.address, v.alpha]] : []);
        const filled = marks.filter(v => v.piece?.part === 'pips' && v.piece.state?.includes('filled'));
        expect.soft(art, why).toEqual(worn ? [[itemAddress(worn.item), 1]] : []);
        expect.soft(filled.map(v => v.alpha), why).toEqual(Array(worn?.rank ?? 0).fill(1));
      }
    }
    const held = (id: string, m: string) => loadedLayout(id, m, family, gearPct);
    const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
    function read(mode: 'pick' | 'hold' | 'banish', phase: string, asking = false, help = false) {
      const h = handOf(core)!, ui = core.ui(), screen = core.screen(), s = core.state()!;
      const id = asking ? 'banish_confirm' : 'level_up';
      const moment = asking ? 'banish_new' : mode === 'pick' ? 'hand_standard' : 'hand_pick_' + mode;
      expect([h.handNo, h.op, h.cards, h.banishAsk, takesPress(core, h)], phase)
        .toEqual([FIRST, 1, offers, asking ? 1 : null, true]);
      expect([screen.id, screen.moment, ui.handMode, ui.lesson?.device, ui.handOpen ?? null, ui.handDetail ?? null], phase)
        .toEqual([id, moment, mode, 'keys', null, null]);
      expect([s.build, s.charges, s.meta.start.loan], phase).toEqual(kept);
      const sibling = (m: string) => held(id, m);
      const file = sibling(formMoment(id, moment, family, gearPct))!;
      const room = roomUnderBanner(id, file, screen.moment, core.banner(), sibling);
      expect(room.file, phase).toBe(file);
      const actual = bound(id, room.file, s, ui, true, room.sibling, core.view(), core.flashing(), 'presenter', false);
      const page = draw(overRide(underBanner(id, core.saveStands(), actual, held)!));
      const text = clean(page.items.flatMap(v => v.kind === 'text' && v.alpha * v.color.alpha > 0 && v.sizePx > 0
        ? [v.text] : []).join(' '));
      if (asking) {
        // The prompt has its own panel dim. Test its controls, not full
        // brightness or unobstructed paint in the deliberately covered hand.
        expect(text).toContain(clean(words('run.card.banish_new', { item: nameOf(offers[1]!.item!) })));
        expect(page.controls.filter(c => c.id.startsWith('card:') && c.enabled)).toHaveLength(0);
        control(page, 'run.card.banish_confirm');
        control(page, 'run.card.cancel');
      } else {
        lit(page, phase);
        if (mode !== 'pick') expect(text).toContain(clean(words('run.card.pick_' + mode)));
        if (help) {
          expect(ui.handFocus, phase).toEqual({ tool: 'tool ' + mode });
          expect.soft(text, phase + ' focused help').toContain(mode === 'hold'
            ? 'Save an item for the next hand.' : 'Remove an item for this run. You still choose.');
        }
      }
      return page;
    }
    function control(page: Page, id: string) {
      const at = page.controls.filter(c => c.id === id && c.enabled && !c.unseen);
      expect(at, id).toHaveLength(1);
      const c = at[0]!, r = c.drawn, x = r.x + r.width / 2, y = r.y + r.height / 2;
      expect(page.controls.filter(v => v.enabled && !v.unseen && x >= v.hit.x && y >= v.hit.y
        && x < v.hit.x + v.hit.width && y < v.hit.y + v.hit.height).map(v => v.id), id).toEqual([id]);
      return c;
    }
    const hold = 'run.card.tool_hold', banish = 'run.card.tool_banish';
    let page = read('pick', 'deal');
    for (const tool of [hold, banish]) {
      expect(core.act(control(page, tool).id)).toBe('screen');
      const mode = tool === hold ? 'hold' : 'banish';
      page = read(mode, mode + ' armed');
      core.handFocus(control(page, tool));
      page = read(mode, mode + ' help', false, true);
      control(page, tool);
      expect(core.replay()!.inputs).toEqual(start);
      core.handFocus(null);
      page = read(mode, mode + ' blur');
      if (tool === hold) {
        expect(core.act(control(page, hold).id)).toBe('screen');
        page = read('pick', 'disarm Hold');
      }
    }
    expect(core.act(control(page, 'card:1').id)).toBe('input');
    expect(core.step()).toBe(true);
    page = read('banish', 'confirmation', true);
    expect(core.act(control(page, 'run.card.cancel').id)).toBe('input');
    expect(core.step()).toBe(true);
    read('pick', 'Cancel');
    const inputs = core.replay()!.inputs;
    expect(inputs.slice(0, start.length)).toEqual(start);
    expect(inputs.slice(start.length).map(i => 'position' in i ? [i.type, i.position] : [i.type]))
      .toEqual([['banish', 1], ['cancel']]);
  }, RIDES_LOOP_MS);
}

// Y6094: a focused tool's on-demand backing is not the teaching plate.
// Inspect the held presenter's final draw commands, not a recipe or a text-only gap.
// A second click restores the standard hand under the same pointer. Both the
// help and the returned charge instructions must be readable without moving it.
for (const pct of [100, 125, 150] as const) for (const action of ['hold', 'banish'] as const) {
  it('Y6094 PC first deal ' + pct + ': armed ' + action + ' help clears frames and tools', async () => {
    await widths();
    const core = makeCore('wide', showcase.seed), family = 'computer', id = 'level_up';
    const target = 'run.card.tool_' + action, armed = 'hand_pick_' + action;
    core.setTextSize(pct);
    for (const moment of ['hand_standard', armed]) await loadLayout(id, moment, family, pct);
    await loadLayout(LESSONS, HAND_MOMENTS.first, family, pct);
    core.act(RIDE);
    const first = toHand(core, FIRST - 1), lay = core.layout(), win = core.window();
    expect([lay.family, lay.widthPx, lay.heightPx, win.deviceScale, win.touch, core.store.textSizePct()])
      .toEqual([family, 1920, 1080, 1, false, pct]);
    expect(first.cards.map(c => c.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
    const facts = () => [handOf(core), core.state()!.charges, core.replay()!.inputs];
    const start = structuredClone(facts());
    const held = (screen: string, m: string) => loadedLayout(screen, m, family, pct);
    function draw(mode: 'pick' | 'hold' | 'banish') {
      const screen = core.screen(), ui = core.ui(), h = handOf(core)!;
      const m = mode === 'pick' ? 'hand_standard' : armed;
      expect([screen.id, screen.moment, ui.handMode, ui.lesson?.device, ui.handDetail ?? null,
        h.handNo, h.op, h.banishAsk, takesPress(core, h)]).toEqual([id, m, mode, 'keys', null, FIRST, 1, null, true]);
      const sibling = (key: string) => held(id, key);
      const room = roomUnderBanner(id, sibling(formMoment(id, m, family, pct))!, screen.moment, core.banner(), sibling);
      const file = bound(id, room.file, core.state(), ui, true, room.sibling, core.view(), core.flashing(), 'presenter', false);
      return compose(overRide(underBanner(id, core.saveStands(), file, held)!), lay, {
        overScene: true, words, nameOf, deviceScale: win.deviceScale, shut: core.shut,
        cut: p => !!COMMITTED.parts[p], well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, s) => iconWidth(COMMITTED, p, s),
      });
    }
    type Page = ReturnType<typeof draw>;
    function focus(page: Page) {
      const matches = page.controls.filter(c => c.id === target && !c.unseen && c.enabled);
      expect(matches.map(c => c.name)).toEqual(['tool ' + action]);
      core.handFocus(matches[0]!);
      expect(core.ui().handFocus).toEqual({ tool: 'tool ' + action });
      return matches[0]!.drawn;
    }
    const pointer = focus(draw('pick'));
    expect(core.act(target)).toBe('screen');
    core.handFocus(null);
    expect(core.ui().handFocus ?? null).toBeNull();
    const blurred = draw(action);
    expect(within(pointer, focus(blurred))).toBe(true);
    const armedOn = draw(action);
    expect(core.act(target)).toBe('screen'); // do not blur or move away between clicks
    expect(within(pointer, focus(draw('pick')))).toBe(true);
    const standardOn = draw('pick');
    core.handFocus(null);
    expect(core.ui().handFocus ?? null).toBeNull();
    const standardOff = draw('pick');
    expect(facts()).toEqual(start);

    const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
      && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
    const whole = (v: Page['items'][number]) => v.alpha > 0 && !v.ends && !v.fade && inside(v.rect, lay.safe)
      && (!v.clip || inside(v.rect, v.clip));
    const paint = (page: Page) => page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0
      && (v.piece || v.art || v.fill?.alpha || v.wash) ? [v] : []);
    const labels = (page: Page) => page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0
      && t.sizePx > 0 ? [t] : []);
    const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
    const read = (t: ReturnType<typeof labels>[number]) => clean((t.told ?? [t.text]).join(' '));
    for (const [phase, on, off] of [['armed', armedOn, blurred], ['disarmed', standardOn, standardOff]] as const) {
      const before = labels(off).map(read), images = paint(on), base = paint(off);
      const copy = labels(on).filter(t => read(t) && !before.includes(read(t)));
      expect(copy.length, 'focus must actually add visible help').toBeGreaterThan(0);
      for (const t of copy) expect([whole(t), read(t)]).toEqual([true, clean(t.text)]);
      // Match the focus-only background behind the actual caption, even when
      // a strip replaces the floating plate. Never use the glyphs as its bounds.
      const panels = images.filter(v => copy.every(t => on.items.indexOf(v) < on.items.indexOf(t) && inside(t.rect, v.rect))
        && !base.some(b => b.piece?.part === v.piece?.part && inside(b.rect, v.rect) && inside(v.rect, b.rect)));
      expect(panels.map(v => v.rect), 'one painted caption backing').toHaveLength(1);
      const panel = panels[0]!;
      expect(whole(panel), 'help is on-screen and unclipped').toBe(true);
      const taken: { name: string; rect: Rect }[] = [];
      if (phase === 'disarmed') {
        expect(copy.map(read)).toContain(clean(words('run.card.help_' + action)));
        const hosts = images.filter(v => v.piece?.part === PLATE).map(v => v.rect);
        for (const rect of hosts) taken.push({ name: 'lesson', rect });
        // The standard 100% hand has both lessons. Larger text can defer a
        // lesson, so protect every backing actually painted at those sizes.
        if (pct === 100) {
          expect(hosts).toEqual(base.filter(v => v.piece?.part === PLATE).map(v => v.rect));
          const advice = labels(on).filter(t => read(t) === clean(words(CARD_TOOLS)));
          expect(advice.map(t => whole(t) && hosts.some(r => inside(t.rect, r)))).toEqual([true]);
        }
      }
      const cards = on.controls.filter(c => c.id.startsWith('card:'));
      expect(cards.map(c => c.id)).toEqual(['card:0', 'card:1', 'card:2']);
      const frames = images.filter(v => v.piece?.part.startsWith('card.frame.'));
      expect(frames).toHaveLength(3);
      for (const c of cards) {
        const match = frames.filter(v => within(v.rect, c.drawn));
        expect(match.map(whole), c.name).toEqual([true]);
        taken.push({ name: c.name, rect: match[0]!.rect });
        for (const v of c.over) if (v.alpha > 0) taken.push({ name: c.name + ' overhang', rect: v.rect });
      }
      const tools = (p: Page) => p.controls.filter(c => c.id.startsWith('run.card.tool_'));
      const rail = (p: Page) => tools(p).map(c => [c.id, c.name, c.enabled, c.unseen, c.hit, c.drawn]);
      expect(rail(on)).toEqual(rail(off));
      const keys = ['reroll', 'hold', 'banish', 'skip'] as const;
      expect(tools(on).map(c => c.id)).toEqual(keys.map(k => 'run.card.tool_' + k));
      for (const [i, key] of keys.entries()) {
        const c = tools(on)[i]!, r = c.drawn;
        expect([c.unseen, c.hit, inside(r, lay.safe)], key).toEqual([false, r, true]);
        const one = (...parts: string[]) => {
          const found = images.filter(v => v.piece && parts.includes(v.piece.part) && laps(v.rect, r));
          expect(found.map(whole), key + ' ' + parts.join('/')).toEqual([true]);
          return found[0]!.rect;
        };
        const rim = one('button.round.iron', 'button.round.gold', 'button.round.lit');
        const icon = one('icon.tool.' + key, 'icon.tool.' + key + '.light');
        const cap = one('key.square', 'key.wide'), badge = one(key === 'skip' ? 'badge.count.wide' : 'badge.count');
        const ink = (b: Rect) => labels(on).filter(t => whole(t) && inside(t.rect, b)).map(read);
        const xp = Math.max(SKIP_FLOOR_XP, Math.floor(first.cost * settingNumber('skip_xp_share')));
        expect(ink(badge), key).toEqual([key === 'skip' ? clean(words('run.card.tool_skip_xp', { xp })) : String(core.state()!.charges[key])]);
        expect(ink(cap), key).toEqual([expect.stringMatching(/\S/)]);
        for (const rect of [r, rim, icon, cap, badge, ...c.over.filter(v => v.alpha > 0).map(v => v.rect)])
          taken.push({ name: key, rect });
      }
      expect(taken.filter(v => laps(v.rect, panel.rect)), phase + ' help ' + JSON.stringify(panel.rect)).toEqual([]);
    }
  }, RIDES_LOOP_MS);
}

// 037:6 / 056: a hand is not a reference for another hand. On the upright
// phone the lesson can bury the old build strip. It must not bury the HUD.
// A still and the legacy binder both lack a moment. Only the presenter names the driven route.
for (const [pct, driven] of [[100, false], [125, false], [150, false], [125, true], [150, true]] as const) {
  const title = (driven ? 'upright driven first deal ' : 'upright first deal ') + pct;
  it(title + ': keep the two combat rows through a Banish question and Cancel', async () => {
    await widths();
    const family = 'upright_phone', core = createCore({ window: windowOf('phoneUpright'), seed: showcase.seed, handMoment: false });
    core.setTextSize(pct);
    for (const m of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish'])
      await loadLayout('level_up', formMoment('level_up', m, family, pct), family, pct);
    await loadLayout('banish_confirm', formMoment('banish_confirm', 'banish_new', family, pct), family, pct);
    await loadLayout('hud', 'hud_wave', family, pct);
    for (const m of Object.values(HAND_MOMENTS)) await loadLayout(LESSONS, m, family, pct);
    core.act(RIDE);
    const hand = toHand(core, FIRST - 1), lay = core.layout(), win = core.window();
    expect([lay.family, lay.widthPx, lay.heightPx, lay.pxPerUnit, win.deviceScale, win.touch, core.store.textSizePct()])
      .toEqual([family, 1179, 2556, 3, 3, true, pct]);
    if (driven) expect([win.name, win.insets]).toEqual(['phoneUpright', { top: 59, right: 0, bottom: 34, left: 0 }]);
    const offers = structuredClone(hand.cards), start = structuredClone(core.replay()!.inputs);
    const gear = () => { const s = core.state()!; return [s.build, s.charges, s.meta.start.loan]; };
    const kept = structuredClone(gear());
    expect(offers.map(c => c.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
    expect(core.state()!.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1]]);
    expect(core.state()!.charges).toMatchObject({ hold: 1, banish: 1, reroll: 1 });
    const draw = (file: LayoutFile) => compose(file, lay, {
      overScene: true, words, nameOf, deviceScale: win.deviceScale, shut: core.shut,
      cut: p => !!COMMITTED.parts[p], well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, size) => iconWidth(COMMITTED, p, size),
    });
    type Page = ReturnType<typeof draw>;
    type Ink = Page['items'][number];
    const painted = (v: Ink) => v.alpha > 0 && v.rect.width > 0 && v.rect.height > 0
      && (v.kind === 'text' ? v.color.alpha > 0 && v.text.length > 0
        : !!(v.piece || v.art || v.fill?.alpha || v.stroke?.alpha || v.wash || v.glow));
    const slots = (p: Page) => p.items.flatMap(v => painted(v) && v.kind === 'rect'
      && (v.piece?.part === SLOT_PART || v.piece?.part === 'slot.hud.final') ? [v] : [])
      .sort((a, b) => a.rect.y - b.rect.y || a.rect.x - b.rect.x);
    const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
      && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
    // Do not use the loaded hand, a screenshot scale or a second safe origin.
    const wave = layoutFile('hud', 'hud_wave', family, scaleOf(core)), elements = structuredClone(wave.elements);
    bindHud(elements, core.state()!);
    const homes = elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
    const reference = draw({ ...wave, elements: homes }), native = slots(reference);
    expect(native).toHaveLength(12);
    const boxes = native.map(v => v.rect);
    for (const [i, r] of boxes.entries()) {
      expect([r.x, r.y]).toEqual([boxes[i % 6]!.x, boxes[i < 6 ? 0 : 6]!.y]);
      expect(inside(r, lay.safe) && !boxes.slice(i + 1).some(b => laps(r, b))).toBe(true);
    }
    expect(boxes[6]!.y).toBeGreaterThan(boxes[0]!.y);
    const ink = reference.items.filter(painted);
    expect(ink.flatMap(v => v.kind === 'rect' && v.art ? [v.art.address] : [])).toEqual([itemAddress('greatsword')]);
    expect(ink.flatMap(v => v.kind === 'rect' && v.piece?.part === 'pips' ? [v.piece.state] : []))
      .toEqual(['diamond filled', ...Array(4).fill('diamond empty')]);
    expect(ink.every(v => v.alpha === 1 && !v.fade && !v.ends && (!v.clip || inside(v.rect, v.clip)))).toBe(true);

    function rows(page: Page, phase: string, question: boolean) {
      const paint = page.items.filter(painted), seen = slots(page);
      const dim = paint.filter(v => v.kind === 'rect' && !v.piece && !v.art && !v.glow && !v.wash
        && !v.stroke?.alpha && !v.clip && !v.fade && !v.ends && v.fill?.color === 0 && v.alpha === 1
        && v.rect.x === 0 && v.rect.y === 0 && v.rect.width === lay.widthPx && v.rect.height === lay.heightPx);
      expect.soft(dim.map(v => v.kind !== 'text' && v.fill?.alpha), phase + ' field and question only')
        .toEqual(question ? [0.6, 0.45] : [0.6]);
      if (driven) {
        // 037:6–7. Compare against combat, not another hand. At rest the
        // readouts are under the field shade; only the equipment is lit.
        const field = elements.filter(e =>
          /^(experience bar|health( bar)?|level( plate| seal( star)?)?|(gold|kills)( plate| icon)?|Pause)$/.test(e.name));
        expect(field).toHaveLength(14);
        expect(new Set(field.map(e => e.name)).size).toBe(14);
        const hud = draw({ ...wave, elements: field });
        const timer = draw({ ...wave, elements: elements.filter(e => e.name === 'clock') });
        const time = timer.items.flatMap(v => painted(v) && v.kind === 'text' ? [v.text] : []);
        expect(time).toHaveLength(1);
        expect.soft(paint.some(v => v.kind === 'text' && v.text === time[0]), phase + ' no timer at rest').toBe(false);
        const shade = paint.indexOf(dim[0]!);
        const mark = (v: Ink) => v.kind === 'text' ? v.text : v.piece?.part ?? v.art?.address;
        const tag = (v: Ink) => {
          const { x, y, width, height } = v.rect;
          return JSON.stringify([v.kind, mark(v), x, y, width, height, v.alpha]);
        };
        const marks = paint.map(tag);
        // Preserve native paint order, including each figure over its own plate.
        const reading = hud.items.filter(painted), native = reading.map(tag);
        const keys = new Set(native);
        expect.soft(marks.slice(0, shade).filter(k => keys.has(k)), phase + ' native field paint order')
          .toEqual(native);
        const behind = (items: Ink[]) => items.filter(v => {
          const key = tag(v), at = marks.indexOf(key);
          if (at < 0 || at >= shade || at !== marks.lastIndexOf(key)) return true;
          const part = paint[at]!;
          return part.fade || part.ends || (part.clip && !inside(part.rect, part.clip));
        }).map(v => mark(v) ?? v.kind);
        expect.soft(paint.filter(v => mark(v) === 'bar.xp.track').length, phase + ' one XP track').toBe(1);
        // Compose the whole row before isolating kills. Its plate encloses
        // all three parts and would count as a backdrop if drawn alone.
        const skull = reading.findIndex(v => mark(v) === 'icon.boss_skull');
        expect(reading.filter(v => mark(v) === 'icon.boss_skull')).toHaveLength(1);
        expect(skull).toBeGreaterThan(0);
        const kills = reading.slice(skull - 1, skull + 2);
        expect(kills.map(mark)).toEqual(['pill.dark.plain', 'icon.boss_skull', core.state()!.stats.kills.toLocaleString('en-US')]);
        expect(kills[2]!.kind).toBe('text');
        expect(kills.slice(1).every(v => inside(v.rect, kills[0]!.rect))).toBe(true);
        expect.soft(behind(reading.filter(v => !kills.includes(v))),
          phase + ' native XP, health, level, gold and Pause under shade').toEqual([]);
        // The star is a sibling of the red seal, not ink inside its plate.
        const badge = hud.items.filter(v => painted(v) && (mark(v) === 'seal' || mark(v) === 'seal.star.pale'));
        expect(badge.map(mark)).toEqual(['seal', 'seal.star.pale']);
        expect(inside(badge[1]!.rect, badge[0]!.rect)).toBe(true);
        const at = marks.indexOf(tag(badge[0]!)), star = marks.indexOf(tag(badge[1]!));
        expect.soft(at >= 0 && at < star && star < shade, phase + ' star over level seal before shade').toBe(true);
        // Gold and kills use the same plate and can have the same value.
        // Match the skull, its own plate AND its figure at the combat boxes.
        const icon = paint.findIndex(v => mark(v) === 'icon.boss_skull');
        expect.soft(icon > 0 && icon + 1 < shade ? marks.slice(icon - 1, icon + 2) : [],
          phase + ' kills grouped at their native positions').toEqual(kills.map(tag));
        expect.soft(paint.filter(v => mark(v) === 'icon.boss_skull').length, phase + ' one kills skull').toBe(1);
        expect.soft(behind(kills), phase + ' native kills plate, skull and count under shade').toEqual([]);
        const pause = hud.controls.filter(c => c.id === 'pause');
        expect(pause).toHaveLength(1);
        const box = pause[0]!.drawn;
        expect.soft(page.controls.filter(c => c.id === 'pause').map(c => [c.enabled, c.unseen, c.drawn]),
          phase + ' Pause visible but inert').toEqual([[false, false, box]]);
        expect.soft(page.controls.filter(c => c.enabled && !c.unseen && laps(c.hit, box)).map(c => c.id),
          phase + ' no other hit on Pause').toEqual([]);
      }
      expect.soft(seen.map(v => v.rect), phase + ' exactly two native rows').toEqual(boxes);
      // Look in both directions: painting a sword over the heading or crest
      // is just as wrong as painting the heading over the sword.
      const used = paint.filter(v => !dim.includes(v) && boxes.some(b => laps(b, v.rect)));
      const name = (v: Ink) => v.kind === 'text' ? v.text : v.piece?.part ?? v.art?.address;
      expect.soft(paint.filter(v => v.kind === 'rect' && v.art?.address === itemAddress('greatsword')).length,
        phase + ' no second copy of the sword').toBe(1);
      const other = used.filter(v => !ink.some(q => name(q) === name(v)));
      expect.soft(other.map(name), phase + ' keep the frame, crests and title off both rows').toEqual([]);
      if (seen.length !== 12 || used.length !== ink.length || other.length) {
        expect.soft(used.length, phase + ' native paint count').toBe(ink.length);
        return; // Keep checking the rest of the taps, even after a missing row.
      }
      // Preserve order where marks overlap, not between unrelated slots.
      for (const [i, box] of boxes.entries()) {
        const touches = (v: Ink) => laps(box, v.rect);
        expect.soft(used.filter(touches), phase + ' native slot ' + i).toEqual(ink.filter(touches));
      }
      const field = paint.indexOf(dim[0]!), end = question ? paint.indexOf(dim[1]!) : paint.length;
      expect.soft(used.every(v => field >= 0 && field < paint.indexOf(v) && paint.indexOf(v) < end),
        phase + ' above the field shade, below the question shade').toBe(true);
    }
    const held = (id: string, m: string) => loadedLayout(id, m, family, pct);
    function read(phase: string, mode: 'hold' | 'banish' | 'pick', open: number | null, actions: 0 | 1 | 2 = 0) {
      const question = actions === 1, h = handOf(core)!, ui = core.ui(), screen = core.screen();
      const id = question ? 'banish_confirm' : 'level_up';
      const moment = question ? 'banish_new' : mode === 'pick' ? 'hand_standard' : 'hand_pick_' + mode;
      expect([h.handNo, h.op, h.cards, h.banishAsk, takesPress(core, h), gear()], phase)
        .toEqual([FIRST, 1, offers, question ? 1 : null, true, kept]);
      expect([screen.id, screen.moment, ui.handOpen ?? null, ui.handMode, ui.lesson?.device, ui.handMoment ?? null], phase)
        .toEqual([id, moment, open, mode, 'touch', null]);
      if (driven) expect([ui.handChain, ui.handDetail ?? null, ui.handFocus ?? null], phase)
        .toEqual([{ from: 1, to: 1 }, null, null]);
      const inputs = core.replay()!.inputs;
      expect(inputs.slice(0, start.length), phase).toEqual(start);
      expect(inputs.slice(start.length).map(i => 'position' in i ? [i.type, i.position] : [i.type]), phase)
        .toEqual([['banish', 1], ['cancel']].slice(0, actions));
      const from = formMoment(id, moment, family, pct), sibling = (m: string) => held(id, m);
      const file = sibling(from)!, disk = layoutFile(id, from, family, scaleOf(core));
      expect(file, phase).not.toBe(disk);
      expect(file, phase).toEqual(disk);
      const room = roomUnderBanner(id, file, screen.moment, core.banner(), sibling);
      expect(room.file, phase).toBe(file);
      const actual = driven
        ? bound(id, room.file, core.state(), ui, true, room.sibling, core.view(), core.flashing(), 'presenter', false, 'driven')
        : bound(id, room.file, core.state(), ui, true, room.sibling, core.view(), core.flashing(), 'presenter', false);
      const page = draw(overRide(underBanner(id, core.saveStands(), actual, held)!));
      expect(file, phase).toEqual(disk);
      expect(page.controls.filter(c => c.enabled && c.id.startsWith('card:')).map(c => c.id), phase)
        .toEqual(question ? [] : ['card:0', 'card:1', 'card:2']);
      if (question) expect(page.controls.filter(c => c.enabled && !c.unseen).map(c => c.id).sort(), phase)
        .toEqual(['run.card.banish_confirm', 'run.card.cancel']);
      rows(page, phase, question);
      return page;
    }
    function tap(page: Page, key: string, result: 'screen' | 'input') {
      const targets = page.controls.filter(c => c.enabled && !c.unseen && c.id === key);
      expect(targets, key).toHaveLength(1);
      const c = targets[0]!, r = c.drawn, x = r.x + r.width / 2, y = r.y + r.height / 2;
      expect(page.controls.filter(t => t.enabled && !t.unseen && x >= t.hit.x && y >= t.hit.y
        && x < t.hit.x + t.hit.width && y < t.hit.y + t.hit.height).map(t => t.id), key).toEqual([key]);
      if (key !== 'run.card.cancel') {
        expect(core.handRest(c), key).toBe(true);
        expect(core.handLift(), key).toBe('tap');
      }
      expect(core.act(key), key).toBe(result);
      if (driven && key === 'run.card.cancel') {
        // A driven caller can draw immediately, without advance(1). The
        // question still owns this frame; Cancel is not in the replay yet.
        const mode = core.ui().handMode;
        expect(['pick', 'banish']).toContain(mode);
        read('Cancel queued', mode, 1, 1);
      }
      expect(core.step(), key).toBe(true);
    }
    const initial = pct === 100 ? null : 0, last = pct === 100 ? null : 1;
    let page = read('first', 'pick', initial);
    for (const tool of ['hold', 'banish'] as const) {
      const key = 'run.card.tool_' + tool;
      tap(page, key, 'screen');
      page = read('arm ' + tool, tool, initial);
      tap(page, key, 'screen');
      page = read('disarm ' + tool, 'pick', initial);
    }
    tap(page, 'run.card.tool_banish', 'screen');
    page = read('Banish again', 'banish', initial);
    if (last !== null) {
      tap(page, 'card:1', 'screen');
      page = read('expand Blight Curse', 'banish', last);
    }
    tap(page, 'card:1', 'input');
    page = read('ask to remove Blight Curse', 'banish', last, 1);
    tap(page, 'run.card.cancel', 'input');
    read('Cancel', 'pick', last, 2);
  }, RIDES_LOOP_MS);
}

// 037:4. A fresh card's badge and inline rank both say New. Count the
// painted words on the three physical offers, not bindings or pane copies.
for (const [family, width, height, pct] of [
  ['upright_phone', 393, 852, 150], ['sideways_phone', 852, 393, 125],
] as const) it(family + ' ' + pct + ': one New per card on the next earned deal after Banish Cancel', async () => {
  await widths();
  for (const m of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish'])
    await loadLayout('level_up', formMoment('level_up', m, family, pct), family, pct);
  await loadLayout('banish_confirm', formMoment('banish_confirm', 'banish_new', family, pct), family, pct);
  await loadLayout('hud', 'hud_wave', family, pct);
  for (const m of Object.values(HAND_MOMENTS)) await loadLayout(LESSONS, m, family, pct);
  const core = createCore({ seed: showcase.seed, handMoment: true, window: { name: null, width, height, deviceScale: 1,
    touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } } });
  core.setTextSize(pct);
  core.setReduceMotion('off');
  core.setRideDevice('touch');
  core.act(RIDE);
  const lay = core.layout();
  expect([lay.family, lay.widthPx, lay.heightPx, lay.pxPerUnit, core.window().touch, core.window().deviceScale,
    core.store.textSizePct(), core.store.reduceMotionWord()]).toEqual([family, width, height, 1, true, 1, pct, 'off']);
  const held = (id: string, m: string) => loadedLayout(id, m, family, pct);
  function draw() {
    const screen = core.screen(), id = screen.id, sibling = (m: string) => held(id, m);
    const file = sibling(formMoment(id, screen.moment!, family, pct))!;
    const room = roomUnderBanner(id, file, screen.moment, core.banner(), sibling);
    // As on a live phone: no computer pad, and the upright binding stays enabled.
    const actual = bound(id, room.file, core.state(), core.ui(), !core.fixed(), room.sibling, core.view(), core.flashing(),
      'presenter', false);
    return compose(overRide(underBanner(id, core.saveStands(), actual, held)!), lay, {
      overScene: true, words, nameOf, deviceScale: 1, shut: core.shut, cut: p => !!COMMITTED.parts[p],
      well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, size) => iconWidth(COMMITTED, p, size),
    });
  }
  function tap(id: string, result: 'screen' | 'input') {
    const page = draw();
    const rows = page.controls.filter(t => t.id === id && t.name !== 'card pane' && t.enabled && !t.unseen);
    expect(rows, id).toHaveLength(1);
    const row = rows[0]!, b = row.hit, x = b.x + b.width / 2, y = b.y + b.height / 2;
    expect(page.controls.filter(t => t.enabled && !t.unseen && x >= t.hit.x && y >= t.hit.y
      && x < t.hit.x + t.hit.width && y < t.hit.y + t.hit.height), id).toEqual([row]);
    if (id !== 'run.card.cancel') {
      expect(core.handRest(row), id).toBe(true);
      expect(core.handLift(), id).toBe('tap');
    }
    expect(core.act(id), id).toBe(result);
    expect(core.step(), id).toBe(true);
  }
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  function faces(hand: HandOverlay) {
    const ui = core.ui(), page = draw();
    expect([ui.lesson?.device, ui.handMode, ui.handMoment?.name, ui.handOpen, ui.handDetail ?? null])
      .toEqual(['touch', 'pick', 'rest', 0, null]);
    const rows = page.controls.filter(c => c.id.startsWith('card:') && c.name !== 'card pane' && c.enabled && !c.unseen);
    expect(rows.map(r => r.id)).toEqual(['card:0', 'card:1', 'card:2']);
    const ink = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 && t.sizePx > 0
      && t.rect.width > 0 && t.rect.height > 0 && (!t.clip || laps(t.rect, t.clip)) ? [t] : []);
    const said = (t: typeof ink[number]) => clean((t.told ?? [t.text]).join(' '));
    const parts = page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 ? [v] : []);
    const fresh = words('run.card.badge_new');
    expect([fresh, words('run.card.rank_new')]).toEqual(['New', 'New']);
    expect(hand.cards).toHaveLength(3);
    for (const [i, card] of hand.cards.entries()) {
      const row = rows[i]!, r = row.drawn, id = card.item!;
      const why = 'H' + hand.handNo + ' ' + row.id + ' ' + id;
      expect(card, why).toMatchObject({ isNew: true, held: false, rank: 1 });
      expect(id, why).not.toBe(core.state()!.meta.start.loan);
      expect(row.name, why).toBe('card ' + id);
      const own = ink.filter(t => t.rect.x >= r.x && t.rect.x + t.rect.width <= r.x + r.width && laps(t.rect, r));
      expect.soft(own.filter(t => inside(t.rect, r) && said(t) === clean(nameOf(id))), why + ' name').toHaveLength(1);
      const dots = parts.filter(v => v.piece?.part === 'pips' && inside(v.rect, r)).sort((a, b) => a.rect.x - b.rect.x);
      expect.soft(dots, why + ' pips').toHaveLength(5);
      for (const [j, dot] of dots.entries()) {
        expect.soft(dot.piece!.state, why).toContain(j < card.rank ? 'filled' : 'empty');
        expect.soft(!!(dot.clip || dot.fade || dot.ends), why).toBe(false);
      }
      const plates = parts.filter(v => ['pill.dark.plain', 'ribbon.card'].includes(v.piece?.part ?? '')
        && v.rect.y < r.y && laps(v.rect, r) && inside(v.rect, lay.safe) && !v.clip && !v.fade && !v.ends);
      const copies = own.filter(t => said(t) === fresh);
      const rim = copies.filter(t => t.rect.y < r.y && !t.clip && !t.fade && !t.ends && (t.fit ?? 1) === 1
        && plates.some(v => inside(t.rect, v.rect)));
      expect.soft(rim.map(said), why + ' intact badge').toEqual([fresh]);
      expect.soft(copies.map(t => t.rect.y < r.y ? 'rim' : 'inline'), why + ' visible New').toEqual(['rim']);
    }
  }
  const first = toHand(core, FIRST - 1), offers = structuredClone(first.cards);
  expect(offers.map(c => c.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const charges = structuredClone(core.state()!.charges), before = structuredClone(core.state()!.build);
  const start = core.replay()!.inputs.length;
  faces(first);
  tap('run.card.tool_hold', 'screen');
  tap('run.card.tool_hold', 'screen');
  tap('run.card.tool_banish', 'screen');
  tap('card:1', 'screen');
  expect(core.ui().handOpen).toBe(1);
  tap('card:1', 'input');
  expect(core.screen()).toMatchObject({ id: 'banish_confirm', moment: 'banish_new' });
  expect(handOf(core)!.banishAsk).toBe(1);
  tap('run.card.cancel', 'input');
  const same = toHand(core, FIRST - 1);
  expect([same.handNo, same.op, same.banishAsk, same.cards, core.state()!.build, core.state()!.charges])
    .toEqual([FIRST, 1, null, offers, before, charges]);
  expect([core.ui().handMode, core.ui().handOpen]).toEqual(['pick', 1]);
  tap(PICK, 'screen');
  expect(core.ui().handOpen).toBe(0);
  presentHand(core);
  tap(PICK, 'input');
  const second = toHand(core, FIRST), state = core.state()!;
  expect([second.handNo, second.op, state.xp.level, state.xp.handsShown]).toEqual([2, 1, 3, 2]);
  expect(core.replay()!.inputs.slice(start).map(i => 'position' in i ? [i.type, i.position] : [i.type]))
    .toEqual([['banish', 1], ['cancel'], ['pick', 0]]);
  expect([state.build.banished, state.charges]).toEqual([before.banished, charges]);
  expect(state.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1], ['knight_lance', 1]]);
  expect(second.cards.map(c => c.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  faces(second);
}, RIDES_LOOP_MS);

// 037:6 / 056. The ordinary portrait presenter must keep the combat rows
// on both earned hands. A driven still has no moment. Distinguish it in
// argument eleven from the false sent while fading or showing trouble.
for (const [dpr, pct, driven] of [[1, 150, false], [3, 150, false], [3, 100, true], [1, 125, false]] as const) {
  const scope = pct === 125 ? ': H1 through Lance' : ': H1 and H2 after Lance';
  it('upright earned gear ' + (driven ? 'driven' : 'ordinary live') + ' ' + dpr + 'x ' + pct + scope, async () => {
    await widths();
    const family = 'upright_phone';
    const win = driven ? windowOf('phoneUpright') : { name: null, width: 393 * dpr, height: 852 * dpr,
      deviceScale: dpr, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } };
    const core = createCore({ seed: showcase.seed, window: win, handMoment: !driven });
    core.setTextSize(pct);
    core.setReduceMotion('off');
    for (const m of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish'])
      await loadLayout('level_up', formMoment('level_up', m, family, pct), family, pct);
    await loadLayout('banish_confirm', formMoment('banish_confirm', 'banish_new', family, pct), family, pct);
    await loadLayout('hud', 'hud_wave', family, pct);
    for (const m of Object.values(HAND_MOMENTS)) await loadLayout(LESSONS, m, family, pct);
    core.setRideDevice('touch');
    core.act(RIDE);
    const first = toHand(core, FIRST - 1), lay = core.layout();
    expect([lay.family, lay.widthPx, lay.heightPx, lay.pxPerUnit, core.window().deviceScale, core.window().touch,
      core.store.textSizePct()]).toEqual([family, 393 * dpr, 852 * dpr, dpr, dpr, true, pct]);
    // The named still owns its reference insets. Only the live
    // CSS 393 x 852 windows request zero on every side.
    const actualWindow = core.window();
    expect([actualWindow.name, actualWindow.width, actualWindow.height, actualWindow.insets])
      .toEqual([driven ? 'phoneUpright' : null, 393 * dpr, 852 * dpr,
        driven ? windowOf('phoneUpright').insets : { top: 0, right: 0, bottom: 0, left: 0 }]);
    if (!driven) expect(Object.values(lay.insetsPx).every(n => n === 0)).toBe(true);
    const held = (id: string, m: string) => loadedLayout(id, m, family, pct);
    const draw = (file: LayoutFile) => compose(file, lay, {
      overScene: true, words, nameOf, deviceScale: dpr, scroll: {}, shut: core.shut,
      cut: p => !!COMMITTED.parts[p], well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, size) => iconWidth(COMMITTED, p, size),
    });
    type Page = ReturnType<typeof draw>;
    type Ink = Page['items'][number];
    const painted = (v: Ink) => v.alpha > 0 && v.rect.width > 0 && v.rect.height > 0
      && (v.kind === 'text' ? v.color.alpha > 0 && v.text.length > 0
        : !!(v.piece || v.art || v.fill?.alpha || v.stroke?.alpha || v.wash || v.glow));
    const slots = (ink: Ink[]) => ink.flatMap(v => v.kind === 'rect'
      && (v.piece?.part === SLOT_PART || v.piece?.part === 'slot.hud.final') ? [v.rect] : [])
      .sort((a, b) => a.y - b.y || a.x - b.x);
    const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
      && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;

    // Rebind the combat HUD from disk after each level, never from the
    // hand or from the presenter's cached layout. Check the oracle too.
    function combat(no: number) {
      const state = core.state()!, wave = layoutFile('hud', 'hud_wave', family, scaleOf(core));
      const elements = structuredClone(wave.elements);
      bindHud(elements, state);
      const homes = elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
      const native = draw({ ...wave, elements: homes }).items.filter(painted), boxes = slots(native);
      expect(boxes).toHaveLength(12);
      const weapons = no === FIRST ? ['greatsword'] : ['greatsword', 'knight_lance'];
      expect(state.build.weapons.map(w => [w.item, w.rank])).toEqual(weapons.map(id => [id, 1]));
      expect(state.build.relics).toHaveLength(0);
      expect(boxes[6]!.y).toBeGreaterThan(boxes[0]!.y);
      for (const [i, box] of boxes.entries()) {
        expect([box.x, box.y]).toEqual([boxes[i % 6]!.x, boxes[i < 6 ? 0 : 6]!.y]);
        expect(inside(box, lay.safe) && !boxes.slice(i + 1).some(other => laps(box, other))).toBe(true);
        const marks = native.filter(v => laps(v.rect, box)), item = weapons[i];
        expect(marks.flatMap(v => v.kind === 'rect' && v.art ? [v.art.address] : [])).toEqual(item ? [itemAddress(item)] : []);
        expect(marks.flatMap(v => v.kind === 'rect' && v.piece?.part === 'pips' ? [v.piece.state] : []))
          .toEqual(item ? ['diamond filled', ...Array(4).fill('diamond empty')] : []);
      }
      expect(native.every(v => v.alpha === 1 && !v.fade && !v.ends && (!v.clip || inside(v.rect, v.clip))
        && boxes.some(b => laps(b, v.rect)))).toBe(true);
      if (driven || dpr !== 1) return { native, boxes, field: null };
      const row = elements.filter(e =>
        /^(experience bar|health( bar)?|level( plate| seal( star)?)?|(gold|kills)( plate| icon)?|Pause)$/.test(e.name));
      expect(row).toHaveLength(14);
      expect(new Set(row.map(e => e.name)).size).toBe(14);
      const hud = draw({ ...wave, elements: row }), reading = hud.items.filter(painted);
      const timer = draw({ ...wave, elements: elements.filter(e => e.name === 'clock') });
      const time = timer.items.flatMap(v => painted(v) && v.kind === 'text' ? [v.text] : []);
      expect(time).toHaveLength(1);
      const pause = hud.controls.filter(c => c.id === 'pause');
      expect(pause).toHaveLength(1);
      return { native, boxes, field: { reading, time: time[0]!, box: pause[0]!.drawn, tick: state.clock.tick } };
    }

    // Keep the entire path observable on a missing strip. A later deal
    // must not pass just because the first one had no slots to compare.
    const faults: string[] = [];
    function audit(page: Page, ref: ReturnType<typeof combat>, phase: string, question: boolean) {
      const ink = page.items.filter(painted), actual = slots(ink);
      const dim = ink.filter(v => v.kind === 'rect' && !v.piece && !v.art && !v.glow && !v.wash
        && !v.stroke?.alpha && !v.clip && !v.fade && !v.ends && v.fill?.color === 0 && v.alpha === 1
        && v.rect.x === 0 && v.rect.y === 0 && v.rect.width === lay.widthPx && v.rect.height === lay.heightPx);
      expect.soft(dim.map(v => v.kind === 'rect' && v.fill?.alpha), phase + ' field/question shades')
        .toEqual(question ? [0.6, 0.45] : [0.6]);
      const start = ink.indexOf(dim[0]!), end = question ? ink.indexOf(dim[1]!) : ink.length;
      if (ref.field) {
        const { reading, time, box, tick } = ref.field;
        expect(core.state()!.clock.tick, phase).toBe(tick);
        const mark = (v: Ink) => v.kind === 'text' ? v.text : v.piece?.part ?? v.art?.address;
        const tag = (v: Ink) => {
          const { x, y, width, height } = v.rect;
          return JSON.stringify([v.kind, mark(v), x, y, width, height, v.alpha]);
        };
        const native = reading.map(tag), keys = new Set(native), marks = ink.map(tag);
        expect(keys.size).toBe(native.length);
        const skull = reading.findIndex(v => mark(v) === 'icon.boss_skull');
        expect(skull).toBeGreaterThan(0);
        const kills = reading.slice(skull - 1, skull + 2);
        expect(kills.map(mark)).toEqual(['pill.dark.plain', 'icon.boss_skull', core.state()!.stats.kills.toLocaleString('en-US')]);
        expect(kills[2]!.kind).toBe('text');
        expect(kills.slice(1).every(v => inside(v.rect, kills[0]!.rect))).toBe(true);
        const at = ink.findIndex(v => mark(v) === 'icon.boss_skull');
        expect.soft(at > 0 && at + 1 < start ? marks.slice(at - 1, at + 2) : [],
          phase + ' native kills plate, skull and count under shade').toEqual(kills.map(tag));
        for (const part of ['icon.boss_skull', 'bar.xp.track', 'seal.star.pale'])
          expect.soft(ink.filter(v => mark(v) === part), phase + ' one ' + part).toHaveLength(1);
        // The HUD, hand and open Banish question each own one seal. A
        // second combat seal must fail even when a crest is missing.
        const seals = ink.flatMap((v, i) => mark(v) !== 'seal' ? []
          : [i < start ? 'hud' : i < end ? 'hand' : 'question']);
        expect.soft(seals, phase + ' one seal per layer')
          .toEqual(question ? ['hud', 'hand', 'question'] : ['hud', 'hand']);
        const seen = ink.filter(v => keys.has(tag(v)));
        expect.soft(seen.map(tag), phase + ' native readouts once in combat order').toEqual(native);
        expect.soft(seen.every(v => ink.indexOf(v) < start && !v.fade && !v.ends && (!v.clip || inside(v.rect, v.clip))),
          phase + ' intact under shade').toBe(true);
        expect.soft(ink.some(v => v.kind === 'text' && v.text === time), phase + ' no clock').toBe(false);
        expect.soft(page.controls.filter(c => c.id === 'pause').map(c => [c.enabled, c.unseen, c.drawn]),
          phase + ' inert Pause').toEqual([[false, false, box]]);
        expect.soft(page.controls.filter(c => c.enabled && !c.unseen && laps(c.hit, box)), phase + ' Pause clear').toEqual([]);
      }
      const used = ink.filter(v => !dim.includes(v) && ref.boxes.some(b => laps(b, v.rect)));
      const wrong = ref.boxes.flatMap((b, i) => {
        const r = actual[i];
        return r && r.x === b.x && r.y === b.y && r.width === b.width && r.height === b.height
          ? [] : [(i < 6 ? 'W' : 'R') + (i % 6 + 1)];
      });
      if (actual.length !== ref.boxes.length || wrong.length)
        faults.push(phase + ': ' + actual.length + ' slots; misplaced or absent ' + wrong.join(','));
      if (used.length !== ref.native.length)
        faults.push(phase + ': ' + used.length + ' marks in combat homes, expected ' + ref.native.length);
      if (used.some(v => start < 0 || ink.indexOf(v) <= start || ink.indexOf(v) >= end))
        faults.push(phase + ': equipment outside the field/question depth interval');
      // All paint touching a slot, not just recognized gear. This catches
      // a crest, title or panel crossing it in either draw order, as well
      // as a wrong icon, pip, opacity or clip on an otherwise correct row.
      if (!wrong.length && used.length === ref.native.length) {
        for (const [i, b] of ref.boxes.entries()) {
          const touches = (v: Ink) => laps(b, v.rect);
          expect.soft(used.filter(touches), phase + ' combat slot ' + i).toEqual(ref.native.filter(touches));
        }
      }
    }
    function tap(page: Page, id: string, result: 'screen' | 'input', queued?: () => void) {
      const targets = page.controls.filter(t => t.enabled && !t.unseen && t.id === id);
      expect(targets, id).toHaveLength(1);
      const target = targets[0]!, r = target.hit, x = r.x + r.width / 2, y = r.y + r.height / 2;
      expect(page.controls.filter(t => t.enabled && !t.unseen && x >= t.hit.x && y >= t.hit.y
        && x < t.hit.x + t.hit.width && y < t.hit.y + t.hit.height).map(t => t.id), id).toEqual([id]);
      if (id !== 'run.card.cancel') {
        expect(core.handRest(target), id).toBe(true);
        expect(core.handLift(), id).toBe('tap');
      }
      expect(core.act(id), id).toBe(result);
      queued?.();
      expect(core.step(), id).toBe(true);
    }
    const charges = structuredClone(core.state()!.charges);
    function deal(h: HandOverlay) {
      const no = h.handNo, ref = combat(no), offers = structuredClone(h.cards);
      const build = structuredClone(core.state()!.build), start = core.replay()!.inputs.length;
      expect([h.op, offers.length, core.state()!.xp.level, core.state()!.xp.handsShown]).toEqual([1, 3, no + 1, no]);
      function read(label: string, mode: 'pick' | 'hold' | 'banish', open: number | null, ask = false) {
        const phase = 'H' + no + ' ' + label, state = core.state()!, ui = core.ui(), hand = handOf(core)!;
        const id = ask ? 'banish_confirm' : 'level_up';
        const m = ask ? 'banish_new' : mode === 'pick' ? 'hand_standard' : 'hand_pick_' + mode;
        expect(core.screen(), phase).toMatchObject({ id, moment: m });
        expect([hand.handNo, hand.op, hand.banishAsk, ui.handMode, ui.lesson?.device], phase)
          .toEqual([no, 1, ask ? 1 : null, mode, 'touch']);
        expect([hand.cards, state.build, state.charges], phase).toEqual([offers, build, charges]);
        expect([ui.handChain, ui.handFocus ?? null, ui.handLessonBefore ?? null], phase)
          .toEqual([{ from: 1, to: 1 }, null, null]);
        expect([ui.handMoment?.name ?? null, ui.handOpen ?? null], phase)
          .toEqual([driven ? null : 'rest', open]);
        if (!ask) expect(takesPress(core, hand), phase).toBe(true);
        const sibling = (moment: string) => held(id, moment);
        const file = sibling(formMoment(id, m, family, pct))!;
        const room = roomUnderBanner(id, file, m, core.banner(), sibling);
        // Compare the ordinary result, never the stock callback's input
        // for an optional fitted install. A driven page has no install.
        const captured: LayoutFile[] = [];
        const ordinary = bound(id, room.file, state, ui, !core.fixed(), room.sibling, core.view(), core.flashing(),
          'presenter', false, driven ? 'driven' : stock => { captured.push(stock); });
        // The fitted presenter still gets the stock page, never the move.
        const stock = bound(id, room.file, state, ui, !core.fixed(), room.sibling, core.view(), core.flashing());
        expect(captured, phase + ' stock binding').toEqual(driven ? [] : [stock]);
        if (label === 'initial') {
          const bypass = bound(id, room.file, state, ui, !core.fixed(), room.sibling, core.view(), core.flashing(),
            'presenter', false, false);
          expect(bypass, phase + ' fade/trouble bypass').toEqual(stock);
        }
        const page = draw(overRide(underBanner(id, core.saveStands(), ordinary, held)!));
        if (ask) expect(page.controls.filter(c => c.enabled && !c.unseen).map(c => c.id).sort(), phase)
          .toEqual(['run.card.banish_confirm', 'run.card.cancel']);
        if (ref.field) {
          const active = page.controls.filter(c => c.enabled && !c.unseen);
          expect.soft(active.filter(c => c.id.startsWith('card:')).map(c => c.id).sort(), phase)
            .toEqual(ask ? [] : ['card:0', 'card:1', 'card:2']);
          if (!ask) for (const key of mode === 'pick' ? ['reroll', 'hold', 'banish', 'skip'] : [mode])
            expect.soft(active.filter(c => c.id === 'run.card.tool_' + key), phase + ' ' + key).toHaveLength(1);
          if (ask) expect(core.replay()!.inputs.slice(start).map(i => 'position' in i ? [i.type, i.position] : [i.type]), phase)
            .toEqual([['banish', 1]]);
        }
        audit(page, ref, phase, ask);
        return page;
      }
      const initial = pct === 100 ? null : 0, last = pct === 100 ? null : 1;
      let page = read('initial', 'pick', initial);
      if (no !== FIRST) return;
      expect(offers[1]).toMatchObject({ isNew: true, item: 'blight_curse' });
      const hold = 'run.card.tool_hold', banish = 'run.card.tool_banish';
      tap(page, hold, 'screen');
      tap(read('Hold', 'hold', initial), hold, 'screen');
      tap(read('Hold off', 'pick', initial), banish, 'screen');
      tap(read('Banish', 'banish', initial), banish, 'screen');
      tap(read('Banish off', 'pick', initial), banish, 'screen');
      page = read('Banish again', 'banish', initial);
      if (last !== null) {
        tap(page, 'card:1', 'screen');
        page = read('second open', 'banish', last);
      }
      if (ref.field) expect(core.replay()!.inputs).toHaveLength(start);
      tap(page, 'card:1', 'input');
      tap(read('question', 'banish', last, true), 'run.card.cancel', 'input',
        ref.field ? () => { read('Cancel queued', 'pick', last, true); } : undefined);
      toHand(core, no - 1);
      page = read('Cancel', 'pick', last);
      expect(core.replay()!.inputs.slice(start).map(i => 'position' in i ? [i.type, i.position] : [i.type]))
        .toEqual([['banish', 1], ['cancel']]);
      if (last !== null) {
        tap(page, PICK, 'screen');
        page = read('Lance open', 'pick', initial);
      }
      if (!driven) presentHand(core);
      tap(page, PICK, 'input');
    }
    expect(first.cards[0]).toMatchObject({ item: 'knight_lance', rank: 1 });
    deal(first);
    const second = toHand(core, FIRST);
    expect(second.handNo).toBe(FIRST + 1);
    expect(core.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0]);
    if (pct !== 125) deal(second);
    expect(faults).toEqual([]);
  }, RIDES_LOOP_MS);
}

// 037:6 / 038:5 / 056. Use the returned ordinary page. The final
// callback is the portrait presenter's stock hook, not a tablet selector.
for (const driven of [true, false]) {
  it('iPad 100 ordinary ' + (driven ? 'driven' : 'live rest') + ': first Hold, Banish, prompt and Cancel', async () => {
    await widths();
    const family = 'ipad', pct = 100;
    const core = createCore({ window: windowOf(family), seed: showcase.seed, handMoment: !driven });
    core.setTextSize(pct);
    core.setRideDevice('touch');
    core.setReduceMotion('off');
    for (const m of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish'])
      await loadLayout('level_up', m, family, pct);
    await loadLayout('banish_confirm', formMoment('banish_confirm', 'banish_new', family, pct), family, pct);
    for (const m of Object.values(HAND_MOMENTS)) await loadLayout(LESSONS, m, family, pct);
    await loadLayout('hud', 'hud_wave', family, pct);
    core.act(RIDE);
    const first = toHand(core, FIRST - 1), lay = core.layout(), win = core.window();
    const offers = structuredClone(first.cards), start = structuredClone(core.replay()!.inputs);
    const standing = () => {
      const s = core.state()!;
      return [s.clock.tick, s.build, s.charges, s.stats.cards, s.meta.start.loan];
    };
    const kept = structuredClone(standing());
    expect([lay.family, lay.widthPx, lay.heightPx, lay.pxPerUnit, win.touch, win.deviceScale, core.store.textSizePct()])
      .toEqual([family, 2048, 1536, 2, true, 2, pct]);
    expect(win.insets).toEqual({ top: 32, right: 0, bottom: 20, left: 0 });
    expect(lay.safe).toEqual({ x: 20, y: 64, width: 2008, height: 1422 });
    expect(offers).toHaveLength(3);
    expect(offers[1]).toMatchObject({ item: 'blight_curse', isNew: true });
    expect(core.state()!.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1]]);
    expect(core.state()!.build.relics).toHaveLength(0);
    const draw = (f: LayoutFile) => compose(f, lay, {
      words, nameOf, overScene: true, deviceScale: win.deviceScale, shut: core.shut,
      cut: p => !!COMMITTED.parts[p], well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h),
    });
    type Page = ReturnType<typeof draw>;
    type Ink = Page['items'][number];
    const painted = (v: Ink) => v.alpha > 0 && v.rect.width > 0 && v.rect.height > 0
      && (v.kind === 'text' ? v.color.alpha > 0 && v.text.length > 0
        : !!(v.art || v.piece || v.fill?.alpha || v.stroke?.alpha || v.glow || v.wash));
    const slots = (ink: Ink[]) => ink.flatMap(v => v.kind === 'rect' &&
      (v.piece?.part === SLOT_PART || v.piece?.part === 'slot.hud.final') ? [v] : []);
    const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
      && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
    // Independent combat file, not the hand's strip, a clone of the candidate or its previous frame.
    const wave = layoutFile('hud', 'hud_wave', family, scaleOf(core)), elements = structuredClone(wave.elements);
    bindHud(elements, core.state()!);
    const homes = elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
    const native = draw({ ...wave, elements: homes }).items.filter(painted);
    const boxes = slots(native).map(v => v.rect);
    expect(boxes).toHaveLength(12);
    for (const [i, r] of boxes.entries()) {
      expect([homes[i]!.name, homes[i]!.pin, homes[i]!.part])
        .toEqual([(i < 6 ? 'weapon' : 'relic') + ' slot ' + (i % 6 + 1), 'top_left', SLOT_PART]);
      expect(r).toEqual({ x: 20 + 96 * (i % 6), y: i < 6 ? 208 : 308, width: 88, height: 88 });
      expect(inside(r, lay.safe)).toBe(true);
    }
    const sword = (v: Ink) => v.kind === 'rect' && v.art?.address === itemAddress('greatsword');
    expect(native.filter(sword)).toHaveLength(1);
    expect(native.filter(v => v.kind === 'rect' && (v.art || v.piece?.part === 'pips'))
      .every(v => inside(v.rect, boxes[0]!))).toBe(true);
    expect(native.flatMap(v => v.kind === 'rect' && v.piece?.part === 'pips' ? [v.piece.state] : []))
      .toEqual(['diamond filled', ...Array(4).fill('diamond empty')]);
    expect(native.every(v => v.alpha === 1 && !v.fade && !v.ends && (!v.clip || inside(v.rect, v.clip)))).toBe(true);

    const clean = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
    function equipment(page: Page, phase: string, question: boolean, mode: 'pick' | 'hold' | 'banish') {
      const ink = page.items.filter(painted);
      const dim = ink.filter(v => v.kind === 'rect' && !v.piece && !v.art && !v.stroke?.alpha && !v.glow && !v.wash
        && v.fill?.color === 0 && v.alpha === 1 && !v.clip && !v.fade && !v.ends && v.rect.x === 0 && v.rect.y === 0
        && v.rect.width === lay.widthPx && v.rect.height === lay.heightPx);
      expect.soft(dim.map(v => v.kind !== 'text' && v.fill?.alpha), phase + ': shades').toEqual(question ? [0.6, 0.45] : [0.6]);
      const field = ink.indexOf(dim[0]!), end = question ? ink.indexOf(dim[1]!) : ink.length;
      const inRows = ink.filter(v => !dim.includes(v) && boxes.some(b => laps(b, v.rect)));
      // A missing row must not prevent the later disarm, question or Cancel readings.
      expect.soft(slots(ink).map(v => v.rect), phase + ': W1–W6 then R1–R6').toEqual(boxes);
      expect.soft(ink.filter(sword).length, phase + ': sword once').toBe(1);
      // Include all paint within the rows, whether above or below them.
      expect.soft(inRows.length, phase + ': mark count').toBe(native.length);
      if (inRows.length === native.length) expect.soft(inRows, phase + ': exact combat paint').toEqual(native);
      expect.soft(inRows.length > 0 && field >= 0 && inRows.every(v => field < ink.indexOf(v) && ink.indexOf(v) < end),
        phase + ': above play, below question').toBe(true);
      const air = handInputs.rule.rows_clear_pt * lay.pxPerUnit;
      const clear = (r: Rect) => boxes.every(b => b.x + b.width + air <= r.x || r.x + r.width + air <= b.x
        || b.y + b.height + air <= r.y || r.y + r.height + air <= b.y);
      // Test the space even when homes are absent. Neither draw order can hide a title/crest intrusion.
      const front = ink.filter(v => !dim.includes(v) && !native.some(n => n.kind === 'rect' && v.kind === 'rect'
        && n.piece?.part === v.piece?.part && n.art?.address === v.art?.address && inside(v.rect, n.rect)));
      expect.soft(front.filter(v => !clear(v.rect)).map(v => v.rect), phase + ': clear combat sites').toEqual([]);
      const bottom = Math.max(...boxes.map(b => b.y + b.height));
      for (const c of page.controls.filter(c => c.id.startsWith('card:')))
        expect.soft([c.hit, c.drawn, ...c.over.map(v => v.rect)].every(r => r.y >= bottom + air),
          phase + ': tags clear the whole lower row ' + c.id).toBe(true);
      if (mode === 'pick') return;
      const labels = ink.flatMap(v => v.kind === 'text' && v.sizePx > 0 ? [v] : []);
      const says = (key: string) => labels.filter(t => clean(t.text) === clean(words(key)));
      const visible = (v: Ink) => v.alpha === 1 && inside(v.rect, lay.safe) && !v.fade && !v.ends
        && (!v.clip || inside(v.rect, v.clip));
      expect([...says(FIRST_CARD), ...says(CARD_TOOLS)], phase + ': no lesson in pick step').toEqual([]);
      expect(ink.filter(v => v.kind === 'rect' && v.piece?.part === PLATE), phase).toHaveLength(0);
      const titles = says('run.card.pick_' + mode), title = titles[0]!;
      expect(titles, phase + ': actual instruction').toHaveLength(1);
      const plates = ink.filter(v => v.kind === 'rect' && v.piece?.part === 'header.plate' && inside(title.rect, v.rect));
      expect(plates, phase + ': complete title plate').toHaveLength(1);
      expect([plates[0]!, title].every(v => visible(v) && ink.indexOf(v) > field && ink.indexOf(v) < end), phase).toBe(true);
      expect(ink.indexOf(plates[0]!)).toBeLessThan(ink.indexOf(title));
      expect(clean((title.told ?? [title.text]).join(' '))).toBe(clean(words('run.card.pick_' + mode)));
      if (!question) return;
      const modal = ink.slice(end + 1);
      const asked = clean(words('run.card.banish_new', { item: nameOf(offers[1]!.item!) }));
      expect(labels.filter(v => visible(v) && modal.includes(v) && clean(v.text) === asked), phase).toHaveLength(1);
      expect(modal.filter(v => v.kind === 'rect' && v.art?.address === itemAddress(offers[1]!.item!) && visible(v)), phase)
        .toHaveLength(1);
      const active = page.controls.filter(c => c.enabled);
      expect(active.map(c => c.id).sort(), phase).toEqual(['run.card.banish_confirm', 'run.card.cancel']);
      expect(laps(active[0]!.hit, active[1]!.hit), phase).toBe(false);
      for (const c of active) {
        expect(!c.unseen && inside(c.hit, lay.safe) && inside(c.drawn, c.hit), c.id).toBe(true);
        expect(says(c.id).filter(t => visible(t) && modal.includes(t) && inside(t.rect, c.drawn)), c.id).toHaveLength(1);
        expect(modal.some(v => v.kind === 'rect' && v.piece?.part.startsWith('button.') && visible(v)
          && inside(c.drawn, v.rect)), c.id).toBe(true);
      }
    }

    const held = (id: string, m: string) => loadedLayout(id, m, family, pct);
    function read(phase: string, mode: 'pick' | 'hold' | 'banish', actions: 0 | 1 | 2 = 0) {
      const question = actions === 1, h = handOf(core)!, ui = core.ui(), screen = core.screen();
      const id = question ? 'banish_confirm' : 'level_up';
      const moment = question ? 'banish_new' : mode === 'pick' ? 'hand_standard' : 'hand_pick_' + mode;
      expect([screen.id, screen.moment, ui.handMode, ui.handOpen ?? null, ui.handMoment?.name ?? null, ui.lesson?.device], phase)
        .toEqual([id, moment, mode, null, driven ? null : 'rest', 'touch']);
      expect([ui.handChain, ui.handFocus ?? null, ui.handDetail ?? null], phase).toEqual([{ from: 1, to: 1 }, null, null]);
      expect([h.handNo, h.op, h.cards, h.banishAsk, standing()], phase)
        .toEqual([FIRST, 1, offers, question ? 1 : null, kept]);
      if (!question) expect(takesPress(core, h), phase).toBe(true);
      const inputs = core.replay()!.inputs;
      expect(inputs.slice(0, start.length), phase).toEqual(start);
      expect(inputs.slice(start.length).map(i => 'position' in i ? [i.type, i.position] : [i.type]), phase)
        .toEqual([['banish', 1], ['cancel']].slice(0, actions));
      const sibling = (m: string) => held(id, m), from = formMoment(id, moment, family, pct);
      const file = sibling(from)!, room = roomUnderBanner(id, file, screen.moment, core.banner(), sibling);
      expect(room.file, phase).toBe(file);
      const state = core.state()!, captured: LayoutFile[] = [];
      const capture = (s: LayoutFile) => { captured.push(s); };
      const actual = bound(id, room.file, state, ui, !core.fixed(), room.sibling, core.view(), core.flashing(),
        'presenter', false, driven ? 'driven' : capture);
      const composeHand = (f: LayoutFile) => draw(overRide(underBanner(id, core.saveStands(), f, held)!));
      const page = composeHand(actual);
      if (mode !== 'pick') {
        const stock = bound(id, room.file, state, ui, true, room.sibling, core.view(), core.flashing());
        const project = (source: LayoutFile, path: Parameters<typeof bound>[10]) =>
          bound(id, source, state, ui, true, room.sibling, core.view(), core.flashing(), 'presenter', false, path);
        expect(project(file, false), phase + ': disabled').toEqual(stock);
        expect(project(file, undefined), phase + ': no route').toEqual(stock);
        expect(project(file, driven ? capture : 'driven'), phase + ': wrong frame').toEqual(stock);
        const foreign = structuredClone(file);
        expect(project(foreign, driven ? 'driven' : capture), phase + ': not held')
          .toEqual(bound(id, foreign, state, ui, true, room.sibling, core.view(), core.flashing()));
        expect(page.controls, phase + ': exact controls including overhangs').toEqual(composeHand(stock).controls);
        expect(platesOf(actual.elements), phase).toHaveLength(0);
        const banner = (f: LayoutFile) => f.elements.filter(e => e.name.startsWith('title banner '));
        const had = banner(stock), now = banner(actual);
        expect(now.map(e => e.name)).toEqual(['title banner plate', 'title banner word', 'title banner crest']);
        const dx = now[0]!.box![0]! - had[0]!.box![0]!;
        expect(now, phase + ': intact banner group').toEqual(had.map(e => ({ ...e,
          box: e.box!.map((n, i) => i === 0 ? n + dx : n) })));
        expect.soft(actual.elements.some(e => e.name === 'build strip panel'), phase + ': no second host').toBe(false);
        if (question) {
          const top = (f: LayoutFile) => f.elements.slice(f.elements.findIndex(e => e.dim === 'panel'));
          expect(top(actual), phase + ': unchanged prompt').toEqual(top(stock));
        }
      }
      expect(captured, phase + ': no portrait callback').toEqual([]);
      expect(file, phase).toEqual(layoutFile(id, from, family, scaleOf(core)));
      expect(page.controls.filter(c => c.enabled && !c.unseen && c.id.startsWith('card:')).map(c => c.id), phase)
        .toEqual(question ? [] : ['card:0', 'card:1', 'card:2']);
      // Live pick is still the separate fitted path's input, including on Cancel.
      if (driven || mode !== 'pick') equipment(page, phase, question, mode);
      else expect(actual).toEqual(bound(id, file, state, ui, true, room.sibling, core.view(), core.flashing()));
      return page;
    }
    function tap(page: Page, key: string, result: 'screen' | 'input') {
      const active = page.controls.filter(c => c.enabled && !c.unseen), targets = active.filter(c => c.id === key);
      expect(targets, key).toHaveLength(1);
      const c = targets[0]!, r = c.hit, x = r.x + r.width / 2, y = r.y + r.height / 2;
      expect(active.filter(t => x >= t.hit.x && x < t.hit.x + t.hit.width && y >= t.hit.y && y < t.hit.y + t.hit.height)
        .map(t => t.id), key).toEqual([key]);
      if (key !== 'run.card.cancel') {
        expect(core.handRest(c), key).toBe(true);
        expect(core.handLift(), key).toBe('tap');
      }
      expect(core.act(key), key).toBe(result);
      expect(core.step(), key).toBe(true);
    }
    let page = read('deal', 'pick');
    for (const tool of ['hold', 'banish'] as const) {
      const key = 'run.card.tool_' + tool;
      tap(page, key, 'screen');
      page = read('arm ' + tool, tool);
      tap(page, key, 'screen');
      page = read('disarm ' + tool, 'pick');
    }
    tap(page, 'run.card.tool_banish', 'screen');
    page = read('rearm Banish', 'banish');
    tap(page, 'card:1', 'input');
    page = read('ask about Blight Curse', 'banish', 1);
    const blocked = page.controls.filter(c => c.id.startsWith('card:') || c.id.startsWith('run.card.tool_'));
    expect(blocked).toHaveLength(7);
    expect(blocked.every(c => !c.enabled)).toBe(true);
    expect(core.handRest(blocked.find(c => c.id === PICK)!)).toBe(false);
    expect(core.act(PICK)).toBe('none');
    expect(handOf(core)!.banishAsk).toBe(1);
    tap(page, 'run.card.cancel', 'input');
    toHand(core, FIRST - 1);
    read('Cancel', 'pick', 2);
  }, RIDES_LOOP_MS);
}

it('upright 150: H2 carries Blight after Lance and each fresh sibling shows New once', async () => {
  const family = 'upright_phone', width = 393, height = 852, pct = 150;
  await widths();
  for (const m of ['hand_standard', 'hand_pick_hold', 'hand_held_card'])
    await loadLayout('level_up', formMoment('level_up', m, family, pct), family, pct);
  await loadLayout('hud', 'hud_wave', family, pct);
  for (const m of Object.values(HAND_MOMENTS)) await loadLayout(LESSONS, m, family, pct);
  const core = createCore({ seed: showcase.seed, handMoment: true, window: { name: null, width, height, deviceScale: 1,
    touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } } });
  core.setTextSize(pct);
  core.setReduceMotion('off');
  core.setRideDevice('touch');
  core.act(RIDE);
  const lay = core.layout();
  expect([lay.family, lay.widthPx, lay.heightPx, lay.pxPerUnit, core.window().touch, core.window().deviceScale,
    core.store.textSizePct(), core.store.reduceMotionWord()]).toEqual([family, width, height, 1, true, 1, pct, 'off']);
  const held = (id: string, m: string) => loadedLayout(id, m, family, pct);
  function draw() {
    const screen = core.screen(), id = screen.id, sibling = (m: string) => held(id, m);
    const file = sibling(formMoment(id, screen.moment!, family, pct))!;
    const room = roomUnderBanner(id, file, screen.moment, core.banner(), sibling);
    // Read what the live presenter returns, not the uncaptured legacy route.
    const stock: LayoutFile[] = [];
    const actual = bound(id, room.file, core.state(), core.ui(), !core.fixed(), room.sibling, core.view(), core.flashing(),
      'presenter', false, f => { stock.push(f); });
    expect(stock, 'exactly one unprojected hand').toHaveLength(1);
    return compose(overRide(underBanner(id, core.saveStands(), actual, held)!), lay, {
      overScene: true, words, nameOf, deviceScale: 1, shut: core.shut, cut: p => !!COMMITTED.parts[p],
      well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, size) => iconWidth(COMMITTED, p, size),
    });
  }
  function tap(id: string, result: 'screen' | 'input') {
    const page = draw();
    const rows = page.controls.filter(t => t.id === id && t.name !== 'card pane' && t.enabled && !t.unseen);
    expect(rows, id).toHaveLength(1);
    const row = rows[0]!, b = row.hit, x = b.x + b.width / 2, y = b.y + b.height / 2;
    expect(page.controls.filter(t => t.enabled && !t.unseen && x >= t.hit.x && y >= t.hit.y
      && x < t.hit.x + t.hit.width && y < t.hit.y + t.hit.height), id).toEqual([row]);
    if (id !== 'run.card.cancel') {
      expect(core.handRest(row), id).toBe(true);
      expect(core.handLift(), id).toBe('tap');
    }
    expect(core.act(id), id).toBe(result);
    expect(core.step(), id).toBe(true);
  }
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  const h = toHand(core, FIRST - 1), hold = 'run.card.tool_hold';
  const start = core.replay()!.inputs.length, funds = { ...core.state()!.charges };
  expect([h.cards[0]!.item, h.cards[1]!.item, funds.hold]).toEqual(['knight_lance', 'blight_curse', 1]);
  tap(hold, 'screen');
  tap('card:1', 'screen');
  tap('card:1', 'input');
  const paid = { ...funds, hold: 0 };
  expect([core.state()!.xp.held, core.state()!.charges, core.ui().handOpen]).toEqual(['blight_curse', paid, 0]);
  presentHand(core);
  tap(PICK, 'input');
  const hand = toHand(core, FIRST), s = core.state()!;
  expect([hand.handNo, hand.op, hand.landedAt, s.xp.level, s.xp.held, s.charges, core.screen().moment])
    .toEqual([2, 1, 0, 3, null, paid, 'hand_held_card']);
  expect(hand.cards.filter(c => c.held).map(c => c.item)).toEqual(['blight_curse']);
  expect(hand.cards[0]).toMatchObject({ held: true, isNew: true, rank: 1 });
  expect(s.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1], ['knight_lance', 1]]);
  expect(core.replay()!.inputs.slice(start).map(i => 'position' in i ? [i.type, i.position] : [i.type]))
    .toEqual([['hold', 1], ['pick', 0]]);
  const ui = core.ui(), page = draw();
  expect([ui.lesson?.device, ui.handMode, ui.handMoment?.name, ui.handOpen, ui.handDetail ?? null])
    .toEqual(['touch', 'pick', 'rest', 0, null]);
  const rows = page.controls.filter(c => c.id.startsWith('card:') && c.name !== 'card pane' && c.enabled && !c.unseen);
  expect(rows.map(r => r.id)).toEqual(['card:0', 'card:1', 'card:2']);
  const ink = page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 && t.sizePx > 0
    && t.rect.width > 0 && t.rect.height > 0 && (!t.clip || laps(t.rect, t.clip)) ? [t] : []);
  const said = (t: typeof ink[number]) => clean((t.told ?? [t.text]).join(' '));
  const parts = page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 ? [v] : []);
  const fresh = words('run.card.badge_new');
  expect([fresh, words('run.card.rank_new')]).toEqual(['New', 'New']);
  expect(hand.cards).toHaveLength(3);
  const t = page.controls.find(c => c.id === hold)!;
  expect(t).toMatchObject({ enabled: false, unseen: false });
  const badge = parts.filter(p => p.piece?.part === 'badge.count' && laps(p.rect, t.drawn));
  expect(badge).toHaveLength(1);
  expect(ink.filter(v => inside(v.rect, badge[0]!.rect)).map(said)).toEqual(['0']);
  let checked = 0;
  for (const [i, c] of hand.cards.entries()) {
    const r = rows[i]!.drawn;
    expect(rows[i]!.name).toBe('card ' + (c.item ?? c.kind));
    if (!c.item || !c.isNew || c.item === s.meta.start.loan) continue;
    const own = ink.filter(v => laps(v.rect, r) && v.rect.x >= r.x && v.rect.x + v.rect.width <= r.x + r.width);
    const tag = c.held ? words('run.card.badge_held') : fresh;
    const rim = own.filter(v => said(v) === tag && v.rect.y < r.y && !v.clip && !v.fade && !v.ends
      && (v.fit ?? 1) === 1 && parts.some(p => ['pill.dark.plain', 'ribbon.card'].includes(p.piece?.part ?? '')
        && laps(p.rect, r) && inside(p.rect, lay.safe) && inside(v.rect, p.rect)));
    expect.soft(rim, c.item).toHaveLength(1);
    if (!c.held && rim.length === 1) checked++;
    expect.soft(own.filter(v => said(v) === fresh).map(v => v.rect.y < r.y ? 'rim' : 'rank'), c.item)
      .toEqual([c.held ? 'rank' : 'rim']);
  }
  expect(checked, 'coverage: at least one genuinely fresh visible sibling').toBeGreaterThan(0);
}, RIDES_LOOP_MS);

// 057:4. The authored homes are not proof of the ink in a ride. Keep the
// current deal open through targeting, both taps, the question and Cancel.
for (const [pct, driven, second] of [[125, false, false], [125, true, false], [150, false, false], [150, false, true]] as const) {
  const which = second ? 'second after Lance' : 'first';
  it('sideways ' + pct + ': ' + (driven ? 'driven' : 'live') + ' ' + which + ' Banish keeps combat equipment and both taps', async () => {
    const family = 'sideways_phone', width = 852, height = 393;
    await widths();
    for (const m of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish'])
      await loadLayout('level_up', formMoment('level_up', m, family, pct), family, pct);
    await loadLayout('banish_confirm', formMoment('banish_confirm', 'banish_new', family, pct), family, pct);
    await loadLayout('hud', 'hud_wave', family, pct);
    for (const m of Object.values(HAND_MOMENTS)) await loadLayout(LESSONS, m, family, pct);
    const core = createCore({ seed: showcase.seed, handMoment: !driven, window: { name: null, width, height, deviceScale: 1,
      touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } } });
    core.setTextSize(pct);
    core.setReduceMotion('off');
    core.setRideDevice('touch');
    core.act(RIDE);
    const lay = core.layout();
    expect([lay.family, lay.widthPx, lay.heightPx, lay.pxPerUnit, core.window().touch, core.window().deviceScale,
      core.store.textSizePct(), core.store.reduceMotionWord()]).toEqual([family, width, height, 1, true, 1, pct, 'off']);
    const held = (id: string, m: string) => loadedLayout(id, m, family, pct);
    const first = toHand(core, FIRST - 1), win = core.window();
    expect(win.name).toBeNull();
    expect(win.insets).toEqual({ top: 0, right: 0, bottom: 0, left: 0 });
    expect(core.fixed()).toBe(false);
    expect(core.banner()).toBeNull();
    const draw = (f: LayoutFile) => compose(f, lay, {
      words, nameOf, overScene: true, deviceScale: win.deviceScale, shut: core.shut,
      cut: p => !!COMMITTED.parts[p], well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h),
    });
    const seenLessons = () => core.ui().lessonsSeen?.filter(k => k === FIRST_CARD || k === CARD_TOOLS) ?? [];
    const plain = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
    const deal = second ? FIRST + 1 : FIRST;
    if (second) {
      expect(first.cards[0]).toMatchObject({ item: 'knight_lance', rank: 1 });
      expect(seenLessons()).toEqual([]);
      const source = held('level_up', 'hand_standard')!;
      const actual = bound('level_up', source, core.state(), core.ui(), true, m => held('level_up', m),
        core.view(), core.flashing(), 'presenter', false, () => {});
      const laid = overRide(underBanner('level_up', core.saveStands(), actual, held)!);
      const seal = core.prepareHand(source, laid), page = draw(laid);
      expect(page.items.flatMap(v => v.kind === 'text' && v.alpha > 0 ? [plain(v.text)] : [])).toContain(plain(words(FIRST_CARD)));
      expect(seal).toBeTruthy();
      seal!(page)!.submit(page, { visible: () => true, render: p => p });
      tap(page, PICK, 'input');
      const next = toHand(core, FIRST);
      expect([next.handNo, next.op, core.state()!.xp.level, core.state()!.xp.handsShown]).toEqual([deal, 1, 3, 2]);
      expect(core.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0]);
      expect(seenLessons()).toEqual([FIRST_CARD]);
      expect(firstHandLesson(core.state()!, core.ui())?.keys).toEqual([CARD_TOOLS]);
    }
    const offers = structuredClone(handOf(core)!.cards), start = structuredClone(core.replay()!.inputs);
    const standing = () => {
      const s = core.state()!;
      return [s.clock.tick, s.build, s.charges, s.stats.cards, s.meta.start.loan];
    };
    const kept = structuredClone(standing());
    const target = second ? 'iron_bulwark' : 'blight_curse';
    expect(offers.map(c => c.item)).toEqual(second ? ['censer', target, 'longbow'] : ['knight_lance', target, 'relic_trolls_heart']);
    expect(core.state()!.meta.start.loan).not.toBe(target);
    expect(offers).toHaveLength(3);
    expect(offers[1]).toMatchObject({ item: target, isNew: true });
    const weapons = second ? ['greatsword', 'knight_lance'] : ['greatsword'];
    expect(core.state()!.build.weapons.map(w => [w.item, w.rank])).toEqual(weapons.map(id => [id, 1]));
    expect(core.state()!.build.relics).toHaveLength(0);
    type Page = ReturnType<typeof draw>;
    type Ink = Page['items'][number];
    const painted = (v: Ink) => v.alpha > 0 && v.rect.width > 0 && v.rect.height > 0
      && (v.kind === 'text' ? v.color.alpha > 0 && v.text.length > 0
        : !!(v.art || v.piece || v.fill?.alpha || v.stroke?.alpha || v.glow || v.wash));
    const slots = (ink: Ink[]) => ink.flatMap(v => v.kind === 'rect' &&
      (v.piece?.part === SLOT_PART || v.piece?.part === 'slot.hud.final') ? [v] : []);
    const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
      && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
    // Independent combat file, not the hand's strip, a clone of the candidate or its previous frame.
    const wave = layoutFile('hud', 'hud_wave', family, scaleOf(core)), elements = structuredClone(wave.elements);
    bindHud(elements, core.state()!);
    const homes = elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
    const native = draw({ ...wave, elements: homes }).items.filter(painted);
    const boxes = slots(native).map(v => v.rect);
    expect(boxes).toHaveLength(12);
    for (const [i, r] of boxes.entries()) {
      expect(homes[i]!.name).toBe((i < 6 ? 'weapon' : 'relic') + ' slot ' + (i % 6 + 1));
      expect(inside(r, lay.safe) && !boxes.slice(i + 1).some(b => laps(r, b))).toBe(true);
    }
    const sword = (v: Ink) => v.kind === 'rect' && v.art?.address === itemAddress('greatsword');
    expect(native.filter(sword)).toHaveLength(1);
    for (const [i, id] of weapons.entries()) {
      const marks = native.filter(v => inside(v.rect, boxes[i]!));
      expect(marks.filter(v => v.kind === 'rect' && v.art?.address === itemAddress(id))).toHaveLength(1);
    }
    expect(native.filter(v => v.kind === 'rect' && (v.art || v.piece?.part === 'pips'))
      .every(v => weapons.some((_, i) => inside(v.rect, boxes[i]!)))).toBe(true);
    expect(native.flatMap(v => v.kind === 'rect' && v.piece?.part === 'pips' ? [v.piece.state] : []))
      .toEqual(weapons.flatMap(() => ['diamond filled', ...Array(4).fill('diamond empty')]));
    expect(native.every(v => v.alpha === 1 && !v.fade && !v.ends && (!v.clip || inside(v.rect, v.clip)))).toBe(true);

    let underneath: Ink[] | undefined;
    function read(mode: 'pick' | 'banish', open: 0 | 1, actions: 0 | 1 | 2) {
      const h = handOf(core)!, ui = core.ui(), question = actions === 1;
      const phase = mode + '/' + open + '/' + actions;
      const id = question ? 'banish_confirm' : 'level_up';
      const moment = question ? 'banish_new' : mode === 'pick' ? 'hand_standard' : 'hand_pick_banish';
      expect(core.screen(), phase).toMatchObject({ id, moment });
      expect([ui.handMode, ui.handOpen, ui.handDetail ?? null, ui.handMoment?.name ?? null, ui.lesson?.device], phase)
        .toEqual([mode, open, null, driven ? null : 'rest', 'touch']);
      expect([h.handNo, h.op, h.cards, h.banishAsk, standing()], phase).toEqual([deal, 1, offers, question ? 1 : null, kept]);
      if (!question) expect(takesPress(core, h), phase).toBe(true);
      const inputs = core.replay()!.inputs;
      expect(inputs.slice(0, start.length), phase).toEqual(start);
      expect(inputs.slice(start.length).map(i => 'position' in i ? [i.type, i.position] : [i.type]), phase)
        .toEqual([['banish', 1], ['cancel']].slice(0, actions));
      const sibling = (m: string) => held(id, m);
      const file = sibling(formMoment(id, moment, family, pct))!, disk = structuredClone(file);
      const room = roomUnderBanner(id, file, moment, core.banner(), sibling);
      expect(room.file, phase).toBe(file);
      const captured: LayoutFile[] = [];
      const actual = bound(id, room.file, core.state(), ui, !core.fixed(), room.sibling, core.view(), core.flashing(),
        'presenter', false, driven ? 'driven' : f => { captured.push(f); });
      const laid = overRide(underBanner(id, core.saveStands(), actual, held)!);
      const prepare = second && actions === 2 ? core.prepareHand(file, laid) : null;
      const page = draw(laid);
      if (second && actions === 2) {
        const frame = prepare?.(page);
        expect.soft(!!frame, phase + ': restored visible hand').toBe(true);
        frame?.submit(page, { visible: () => true, render: p => p });
      }
      expect(file, phase).toEqual(disk);
      const cards = page.controls.filter(c => c.id.startsWith('card:'));
      const offersOnPage = cards.filter(c => c.name !== 'card pane');
      expect(offersOnPage.map(c => c.id), phase).toEqual(['card:0', 'card:1', 'card:2']);
      const aliases = cards.filter(c => c.name === 'card pane');
      expect(aliases.length, phase).toBeLessThanOrEqual(1);
      expect(aliases.every(c => c.id === 'card:' + open && !c.unseen), phase).toBe(true);
      if (question) {
        const active = page.controls.filter(c => c.enabled);
        expect(active.map(c => c.id).sort()).toEqual(['run.card.banish_confirm', 'run.card.cancel']);
        expect(active.every(c => !c.unseen && inside(c.hit, lay.safe))).toBe(true);
        expect(laps(active[0]!.hit, active[1]!.hit)).toBe(false);
        expect(core.handRest(offersOnPage[0]!)).toBe(false);
        expect(core.act(PICK)).toBe('none');
        expect(handOf(core)!.banishAsk).toBe(1);
      }
      const ink = page.items.filter(painted);
      const dim = ink.filter(v => v.kind === 'rect' && !v.piece && !v.art && !v.stroke?.alpha && !v.glow && !v.wash
        && v.fill?.color === 0 && v.alpha === 1 && !v.clip && !v.fade && !v.ends && v.rect.x === 0 && v.rect.y === 0
        && v.rect.width === lay.widthPx && v.rect.height === lay.heightPx);
      expect.soft(dim.map(v => v.kind !== 'text' && v.fill?.alpha), phase + ': shades').toEqual(question ? [0.6, 0.45] : [0.6]);
      const field = ink.indexOf(dim[0]!), end = question ? ink.indexOf(dim[1]!) : ink.length;
      if (pct === 150) {
        const row = elements.filter(e =>
          /^(experience bar|health( bar)?|level( plate| seal( star)?)?|(gold|kills)( plate| icon)?|Pause)$/.test(e.name));
        expect(row).toHaveLength(14);
        const hud = draw({ ...wave, elements: row }), reading = hud.items.filter(painted);
        const timer = draw({ ...wave, elements: elements.filter(e => e.name === 'clock') });
        const time = timer.items.flatMap(v => painted(v) && v.kind === 'text' ? [v.text] : []);
        expect(time).toHaveLength(1);
        const pause = hud.controls.filter(c => c.id === 'pause');
        expect(pause).toHaveLength(1);
        const box = pause[0]!.drawn;
        const tag = (v: Ink) => JSON.stringify([v.kind, v.rect, v.alpha,
          v.kind === 'text' ? v.text : v.piece?.part ?? v.art?.address]);
        const keys = new Set(reading.map(tag));
        expect(keys.size).toBe(reading.length);
        const seen = ink.filter(v => keys.has(tag(v)));
        expect.soft(seen.map(tag), phase + ': combat readouts once in order').toEqual(reading.map(tag));
        expect.soft(seen.every(v => ink.indexOf(v) < field && !v.fade && !v.ends && (!v.clip || inside(v.rect, v.clip))),
          phase + ': intact before shade').toBe(true);
        expect.soft(ink.some(v => v.kind === 'text' && v.text === time[0]), phase + ': no timer').toBe(false);
        expect.soft(page.controls.filter(c => c.id === 'pause').map(c => [c.enabled, c.unseen, c.drawn]),
          phase + ': inert Pause').toEqual([[false, false, box]]);
        expect.soft(page.controls.some(c => c.enabled && !c.unseen && laps(c.hit, box)), phase + ': Pause clear').toBe(false);
        const title = ink.filter(v => v.kind === 'text' && v.text === words('run.card.title'));
        expect.soft(title.map(v => v.rect.x + v.rect.width / 2), phase + ': centered heading').toEqual([width / 2]);
        const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
        expect.soft(tools.map(c => c.id), phase).toEqual(['reroll', 'hold', 'banish', 'skip'].map(k => 'run.card.tool_' + k));
        const bottom = Math.max(...offersOnPage.map(c => c.drawn.y + c.drawn.height));
        expect.soft(tools.every(c => c.drawn.y > bottom && inside(c.drawn, lay.safe)), phase + ': tools below cards').toBe(true);
        if (second) {
          expect(seenLessons(), phase).toEqual([FIRST_CARD]);
          const labels = ink.slice(field + 1, end).flatMap(v => v.kind === 'text' ? [v] : []);
          const lesson = mode === 'pick' ? CARD_TOOLS : 'run.card.pick_banish';
          const lines = labels.filter(t => plain(t.text) === plain(words(lesson)));
          const heading = labels.find(t => t.text === words('run.card.title'));
          const pill = ink.slice(field + 1, end).find(v => v.kind === 'rect' && v.piece?.part === 'pill.dark');
          expect.soft(!!heading && !!pill, phase + ': title and level').toBe(true);
          if (heading && pill && lines.length === 1) {
            const capTop = (t: typeof heading) => {
              const cap = capsOf(t.sizePx, t.weight)!;
              return inkRow(t.rect, cap, 0, 1) - cap;
            };
            const outer = height - Math.max(...tools.map(t => t.drawn.y + t.drawn.height));
            const upper = capTop(lines[0]!) - pill.rect.y - pill.rect.height;
            const lower = Math.min(...tools.map(t => t.drawn.y)) - bottom;
            expect.soft(Math.abs(capTop(heading) - outer), phase + ': outer balance').toBeLessThanOrEqual(handInputs.rule.within_pt);
            expect.soft(Math.abs(upper - lower), phase + ': inner balance').toBeLessThanOrEqual(handInputs.rule.within_pt);
            expect.soft(Math.min(upper, lower), phase + ': clear gaps').toBeGreaterThan(0);
          }
          expect.soft(labels.every(t => (t.fit ?? 1) === 1 && !t.ends && !t.fade
            && (!t.clip || inside(t.rect, t.clip))), phase + ': uncut words').toBe(true);
          expect.soft(lines.map(t => [t.sizePx, t.fit ?? 1, !!t.fade, !!t.ends]), phase + ': full instruction')
            .toEqual([[24, 1, false, false]]);
          expect.soft(labels.some(t => plain(t.text) === plain(words(FIRST_CARD))), phase).toBe(false);
          for (const [i, row] of offersOnPage.entries()) {
            expect.soft(inside(row.hit, lay.safe) && row.hit.width >= 48 && row.hit.height >= 48
              && !offersOnPage.slice(i + 1).some(c => laps(row.hit, c.hit)), phase + ': grip ' + i).toBe(true);
            const name = plain(nameOf(offers[i]!.item!));
            expect.soft(labels.filter(t => plain(t.text) === name && inside(t.rect, row.drawn)
              && !t.fade && !t.ends && (t.fit ?? 1) === 1), phase + ': ' + name).toHaveLength(1);
          }
        }
        if (question) expect.soft(ink.slice(0, end).map(tag), phase + ': same hand under question').toEqual(underneath?.map(tag));
        else if (mode === 'banish' && open === 1) underneath = ink;
      }
      const inRows = ink.filter(v => !dim.includes(v) && boxes.some(b => laps(b, v.rect)));
      // A missing row must not prevent the later disarm, question or Cancel readings.
      expect.soft(slots(ink).map(v => v.rect).sort(order), phase + ': all twelve laid combat homes').toEqual([...boxes].sort(order));
      expect.soft(ink.filter(sword).length, phase + ': sword once').toBe(1);
      expect.soft(inRows.length, phase + ': mark count').toBe(native.length);
      if (inRows.length === native.length) for (const [i, box] of boxes.entries()) {
        const touches = (v: Ink) => laps(box, v.rect);
        expect.soft(inRows.filter(touches), phase + ': native marks for slot ' + i).toEqual(native.filter(touches));
      }
      expect.soft(inRows.length > 0 && field >= 0 && inRows.every(v => field < ink.indexOf(v) && ink.indexOf(v) < end),
        phase + ': above play, below question').toBe(true);
      if (question) {
        const modal = ink.slice(end + 1);
        const clean = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
        const text = modal.flatMap(v => v.kind === 'text' ? [v.text] : []);
        expect.soft(clean(text.join(' ')), phase).toContain(clean(words('run.card.banish_new', { item: nameOf(target) })));
        expect.soft(modal.filter(v => v.kind === 'rect' && v.art?.address === itemAddress(target)), phase).toHaveLength(1);
      }
      return page;
    }
    function order(a: Rect, b: Rect) { return a.y - b.y || a.x - b.x; }
    function tap(page: Page, id: string, result: 'screen' | 'input') {
      const rows = page.controls.filter(t => t.id === id && t.name !== 'card pane' && t.enabled && !t.unseen);
      expect(rows, id).toHaveLength(1);
      const row = rows[0]!, b = row.hit, x = b.x + b.width / 2, y = b.y + b.height / 2;
      expect(page.controls.filter(t => t.enabled && !t.unseen && x >= t.hit.x && y >= t.hit.y
        && x < t.hit.x + t.hit.width && y < t.hit.y + t.hit.height), id).toEqual([row]);
      if (id !== 'run.card.cancel') {
        expect(core.handRest(row), id).toBe(true);
        expect(core.handLift(), id).toBe('tap');
      }
      expect(core.act(id), id).toBe(result);
      expect(core.step(), id).toBe(true);
    }
    tap(read('pick', 0, 0), 'run.card.tool_banish', 'screen');
    tap(read('banish', 0, 0), 'card:1', 'screen');
    tap(read('banish', 1, 0), 'card:1', 'input');
    tap(read('banish', 1, 1), 'run.card.cancel', 'input');
    toHand(core, deal - 1);
    const restored = read('pick', 1, 2);
    if (second) {
      tap(restored, 'card:1', 'input');
      until(core, () => handOf(core)?.handNo !== deal, 'second deal ends');
      expect(seenLessons()).toEqual([FIRST_CARD, CARD_TOOLS]);
      expect(core.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0, 1]);
    }
  }, RIDES_LOOP_MS);
}
