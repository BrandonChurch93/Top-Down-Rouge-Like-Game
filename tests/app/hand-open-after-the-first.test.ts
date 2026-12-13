// OWED O2924, A MEASURE: ON THE HANDS THAT ARE NOT THE FIRST ARRIVAL OF A FIRST RIDE, DOES A TAP ON A CLOSED ROW
// STILL OPEN IT AND TAKE NOTHING? (the row: "on the same three forms of a Level up, the iPad's halves and the
// sideways phone's list and pane, a tap on a closed row takes it at once, where ruling 10 says it opens the row
// and takes nothing; nothing in the build holds which choice is open"; its last cell, Dec 12, 2026: "no failing
// test stands for it".) A test alone: no path of src is turned by it. Lent by the keeper's pick 2582 of Dec 13,
// 2026, 5:34 AM MT on the apps builder's yes by path of 5:31 AM ("a NEW file of tests/app, NOT a clause in
// tests/app/hand-open.test.ts"), written by the sheets' builder.
//
// THE RULE: research/round7/compose/look/level_up/RULES.md l.87, "Rulings that hold", 10: "The first choice is
// open when the hand arrives. A tap on a closed choice opens it; a tap on the open one takes it (in a pick step:
// picks it) ... Whether a shape at a Text size is one open is fixed by the count, never by the hand"; l.88, 11:
// "one open on both phones at 125% and 150% and on the iPad at 150%; on the computer never; never at 100% on any
// shape". The lead's cm192 of Dec 10, 2026, 7:34 PM MT: "on the two halves of the iPad at Text 150, and on the
// list and pane of the phone held on its side, the open one is the whole choice at the right AND the row that
// wears its rim ...; a tap on a closed row opens it and takes nothing."
//
// WHAT STANDS ALREADY (not asked again here): tests/app/hand-open.test.ts and tests/app/hand-one-open-ipad.test.ts
// hold the rule on the first hand of a first ride, as it arrives, on a core made for the test. The app keeps
// which choice is open beside the cards it counted it for (src/app/core.ts `handOpens`), so the rule can fail on
// a hand the app comes to by another road while it holds on the first. THE ROADS ASKED HERE, each on a page's
// core over a store (the hand's moment counted, as src/app/game.ts makes it), on every shape at a Text size
// whose hand's file lays the open choice beside a list (read off the carried files, never typed):
//  - the next hand of the same ride;
//  - Pause over the hand, then Resume;
//  - Save and leave under the hand (exact rules G6 l.103), then RESUME (H3 l.123: "Resume an open hand ... at its
//    exact decision state, with fresh input guard"): on a page opened again, and on the page that left;
//  - Restart under the hand: the first hand of the ride after it;
//  - the Text size turned under the hand (as the Pause's Settings turn it, src/app/core.ts `setTextSize`): to a
//    size that is one open, and back to the first size, where every card is whole and a tap takes it at once.
// ON EACH: a choice is open, the rim is on the row the app says and the pane says that row's card; a tap on
// every row drawn closed, one after the other and at last on the row that was open at first, takes nothing (the
// moment stays at rest, the same hand stands, the build is the build that stood) and opens that row; and a tap
// on the open row then takes it.
// PICK (ruling 10 says "when the hand arrives" and names no resume and no Pause): WHICH choice is open after a
// Pause or a resume is not asked, only that one is and that the drawing and the app agree. To undo: ask the
// first place in `stands`.
//
// A tap is what the page sends for a finger (src/app/game.ts: `handRest` at the landing, `handLift` at the lift
// and, where that says a tap, `act` on the control under the finger), as tests/app/hand-open.test.ts sends it.
// What a tap took is read off the state and the moment (a ride taken up from the store holds no replay).
//
// WHAT IT MEASURED (Dec 13, 2026, on main 48c727d8, the file alone): every road holds the rule but ONE. On THE
// PAGE THAT LEFT (Save and leave under the hand, RESUME on the same page) the app says no choice open, the rim
// is drawn on the first row, and a tap on a row drawn closed takes its card at once, on all three forms. READ,
// not measured: src/app/core.ts keeps the cards the open choice was counted for (`openFor`) beside the ride's
// facts and not in them; the facts are made fresh for the ride taken up, the same hand is the hand counted, and
// `handOpens` leaves the fresh fact unset. The cure is the apps builder's.
//
// TURNED FOR THE DOOR (the lead's cm260 of Dec 13, 2026, 5:58 AM MT; by the apps builder on the writer's word of
// 7:00 AM MT, under the lead's pr238; ONE clause, the first). BEFORE: the forms the showcase's first hands lay
// were both of the row, served: `a pane` (the phone held on its side) and `two halves` (the iPad). NOW: the hand
// of the phone held on its side is laid by a script (src/ui/laid/level_up/; kit/addenda/037-level-up-is-a-moment.md
// l.128, 2 (a): "the three cards stand side by side in one row on every shape"): every card is whole, no choice
// is open beside a list, and a tap takes a card at once (tests/app/hand-laid-door.test.ts holds that). So the
// roads are asked on the forms the page SERVES, and the first clause holds that a form of the row that the
// carried files lay is served, or its hand is a laid one: no form may go by any other road. Which is read off
// the files, never typed. The red this file was written for stands on the iPad at Text 150.
//
// NOT HELD HERE: the upright phone's form, the window turned under a hand, the pick steps of Hold and Banish on
// these roads, keys and a controller, the built page in a browser. No number of the game is typed; the ids of
// the Pause's controls are typed as the page names them (src/app/core.ts; no export holds them).
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { kids } from '../../src/ui/bind';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { bound } from '../../src/ui/bound';
import { isFace } from '../../src/ui/hand-face';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES, carriedFile, composed, handLimit, layoutFile, stepTo, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

type Control = Composed['controls'][number];
const HAND = 'level_up';
/** What a card's row is called in its file, and the pane beside the rows (src/ui/binders/hand-detail.ts `PANE`). */
const CARD = 'card ';
const PANE = 'card pane';
/** The end of the name of the element that says a card's name. */
const NAME = ' name';
/** A card's control by its id (src/ui/compose.ts `controlId`: "a card by its place"). */
const CARD_ID = /^card:\d+$/;
const PAUSE = 'pause';
const PAUSE_RESUME = 'run.pause.resume';
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const RESTART = 'run.pause.restart';
const RESTART_YES = 'run.pause.restart_btn';

interface Shape { window: string; scale: number }
interface Page { core: Core; saves: Saves; map: Map<string, string>; scale: number }
const said = (shape: Shape): string => `${shape.window} at Text ${pctOf(shape.scale)}`;
/** The windows of the showcase that are a reference shape (one of them is a note, no window). */
const windows = (): string[] => WINDOW_NAMES.filter((name) => { try { windowOf(name); return true; } catch { return false; } });
/** The rows of cards of a hand's file, the pane left out, in the file's order. */
const rowsOf = (elements: readonly LayoutElement[]): LayoutElement[] => elements.filter((el) => el.role === 'row' && el.name.startsWith(CARD) && el.name !== PANE);
/** What holds the open choice beside the list in a carried file: the pane by its name, or (two halves) the row that lays a second time a choice an earlier row lays. */
function besideOf(elements: readonly LayoutElement[]): LayoutElement | undefined {
  const pane = elements.find((el) => el.name === PANE);
  if (pane !== undefined) return pane;
  const rows = rowsOf(elements);
  return rows.find((row, i) => rows.findIndex((other) => other.name === row.name) < i);
}
/** The carried file of the screen showing. */
function carriedOf(core: Core, scale: number): LayoutFile {
  const screen = core.screen();
  return layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, scale);
}
/** Which of the row's two forms a file lays; undefined where it lays no open choice beside a list. */
const kindOf = (elements: readonly LayoutElement[]): string | undefined => (besideOf(elements) === undefined ? undefined : elements.some((el) => el.name === PANE) ? 'a pane' : 'two halves');
/**
 * The shapes whose first hand's CARRIED file lays the open choice beside a list while the page serves another
 * file there that lays none, with the kind the carried file lays and whether every card served is a face a
 * script has laid (src/ui/hand-face.ts `isFace`).
 */
function gone(): (Shape & { kind: string; faces: boolean })[] {
  const out: (Shape & { kind: string; faces: boolean })[] = [];
  for (const window of windows()) for (const scale of textScales()) {
    const core = createCore({ window: windowOf(window), seed: SEED });
    core.setTextSize(pctOf(scale));
    core.act(RIDE);
    stepTo(core, HAND);
    const screen = core.screen();
    const kind = kindOf(carriedFile(screen.id, screen.moment ?? screen.id, core.layout().family, scale).elements);
    const served = carriedOf(core, scale).elements;
    if (kind !== undefined && kindOf(served) === undefined) out.push({ window, scale, kind, faces: rowsOf(served).some(isFace) && rowsOf(served).every(isFace) });
  }
  return out;
}
/** The shapes whose first hand's file, as the page serves it, lays the open choice beside a list, and which of the two kinds each is. */
function besides(): (Shape & { kind: string })[] {
  const out: (Shape & { kind: string })[] = [];
  for (const window of windows()) for (const scale of textScales()) {
    const core = createCore({ window: windowOf(window), seed: SEED });
    core.setTextSize(pctOf(scale));
    core.act(RIDE);
    stepTo(core, HAND);
    const elements = carriedOf(core, scale).elements;
    if (besideOf(elements) !== undefined) out.push({ window, scale, kind: elements.some((el) => el.name === PANE) ? 'a pane' : 'two halves' });
  }
  return out;
}

/** A page on a store: the save opened, and the app's core over it with the hand's moment counted, as the page makes it. */
async function page(shape: Shape, map: Map<string, string> = new Map()): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(shape.window), seed: SEED, saves, handMoment: true });
  core.setTextSize(pctOf(shape.scale));
  return { core, saves, map, scale: shape.scale };
}
/** Steps until the hand on the screen takes a press: its moment at rest and the rules' guard past. */
function rests(core: Core): void {
  const shut = (): boolean => {
    if (core.screen().id !== HAND) return true;
    const moment = core.ui().handMoment ?? null;
    if (moment !== null && moment.name !== 'rest') return true;
    const overlay = core.state()!.run.overlay;
    return overlay === null || core.state()!.run.gateTick < overlay.inputFrom;
  };
  for (let n = 0; n < handLimit() && shut(); n++) core.step();
  expect(shut(), 'the hand takes presses').toBe(false);
}
/** A first ride on a page of the shape, at its first hand, the hand at rest. */
async function atHand(shape: Shape): Promise<Page> {
  const on = await page(shape);
  expect(on.core.act(RIDE)).toBe('screen');
  stepTo(on.core, HAND);
  rests(on.core);
  return on;
}

/** The hand as the page would lay it: the screen's file, bound; the rows, the pane, and the place of the one row that wears the pane's rim (-1 where none or more than one does). */
function laid(core: Core, scale: number): { list: LayoutElement[]; pane: LayoutElement | undefined; rim: number } {
  const screen = core.screen();
  const family = core.layout().family;
  const sibling = (other: string): LayoutFile | null => { try { return layoutFile(screen.id, other, family, scale); } catch { return null; } };
  const file = bound(screen.id, carriedOf(core, scale), core.state(), core.ui(), !core.fixed(), sibling, core.view());
  const pane = file.elements.find((el) => el.name === PANE && el.hidden !== true);
  const list = rowsOf(file.elements).filter((row) => row.hidden !== true);
  const wears = list.map((row, i) => (pane !== undefined && pane.state !== undefined && row.state === pane.state ? i : -1)).filter((i) => i >= 0);
  return { list, pane, rim: wears.length === [pane].length ? wears[0]! : -1 };
}
const nameSaid = (card: LayoutElement | undefined): string | undefined => (card === undefined ? undefined : kids(card).find((k) => k.name.endsWith(NAME))?.text);
const cardControls = (core: Core): Control[] => composed(core).controls.filter((c) => CARD_ID.test(c.id));
const middle = (c: Control): { x: number; y: number } => ({ x: c.hit.x + c.hit.width / 2, y: c.hit.y + c.hit.height / 2 });
/** The control under a point, as the page finds it (src/app/game.ts `controlAt`): the later in the layout wins. */
function under(core: Core, p: { x: number; y: number }): Control | null {
  const list = composed(core).controls;
  for (let i = list.length - 1; i >= 0; i--) {
    const c = list[i]!;
    if (c.enabled && !c.unseen && p.x >= c.hit.x && p.y >= c.hit.y && p.x < c.hit.x + c.hit.width && p.y < c.hit.y + c.hit.height) return c;
  }
  return null;
}
/** The open hand of the rules, word for word; 'none' where no hand stands. */
function handOf(core: Core): string {
  const overlay = core.state()!.run.overlay;
  return overlay !== null && overlay.kind === 'hand' ? JSON.stringify(overlay) : 'none';
}
/** The cards of the open hand. */
function cardsOf(core: Core): number {
  const overlay = core.state()!.run.overlay;
  return overlay !== null && overlay.kind === 'hand' ? overlay.cards.length : [].length;
}
const buildOf = (core: Core): string => JSON.stringify(core.state()!.build);
/** The app's own word of the open choice (`RunFacts.handOpen`); null where it says none. */
const saidOpen = (core: Core): number | null => core.ui().handOpen ?? null;
/** True while the hand's moment is the choice: the app holds a pick through the choice it shows (kit/addenda/037). */
const choosing = (core: Core): boolean => (core.ui().handMoment ?? null) !== null && core.ui().handMoment!.name === 'choice';
/**
 * A finger's tap at the middle of the row of a place, as the page sends it, and the step of the page after it.
 * Says whether the tap TOOK the card: the moment is the choice, or the hand that stood is no longer the hand, or
 * the build is no longer the build.
 */
function tap(core: Core, at: number, where: string): boolean {
  const on = cardControls(core)[at];
  if (on === undefined) throw new Error(`${where}: the hand lays no control of place ${at}`);
  const hit = under(core, middle(on));
  if (hit === null || hit.id !== on.id) throw new Error(`${where}: a finger at the middle of ${on.name} lands on ${hit === null ? 'no control' : hit.name}`);
  const hand = handOf(core);
  const build = buildOf(core);
  if (!core.handRest({ id: hit.id, name: hit.name })) throw new Error(`${where}: ${hit.name} takes no finger's rest`);
  if (core.handLift() === 'tap') core.act(hit.id);
  core.step();
  return choosing(core) || handOf(core) !== hand || buildOf(core) !== build;
}

/**
 * What ruling 10 asks of a hand at rest that is one open beside a list. Says what it found against it, and
 * counts the taps on a closed row that it made.
 */
function stands(core: Core, scale: number, where: string, tally: { closed: number }): string[] {
  const found: string[] = [];
  const first = laid(core, scale);
  if (first.pane === undefined) return [`${where}: no open choice is laid beside the list`];
  if (saidOpen(core) === null) found.push(`${where}: the app says no choice open`);
  else if (first.rim !== saidOpen(core)) found.push(`${where}: the rim is on row ${first.rim}, the app says ${saidOpen(core)} open`);
  if (first.rim < 0) return [...found, `${where}: no one row wears the rim`];
  if (nameSaid(first.pane) === undefined || nameSaid(first.pane) !== nameSaid(first.list[first.rim])) found.push(`${where}: the pane says ${nameSaid(first.pane)}, the row with the rim ${nameSaid(first.list[first.rim])}`);
  // Every row drawn closed, from the one after the row with the rim, round to that row itself, closed by then.
  const count = cardsOf(core);
  for (let n = [first].length; n <= count; n++) {
    const at = (first.rim + n) % count;
    tally.closed += 1;
    if (tap(core, at, where)) return [...found, `${where}: a tap on row ${at}, drawn closed (the rim on row ${laid(core, scale).rim}), TOOK it at once`];
    if (saidOpen(core) !== at) found.push(`${where}: after the tap on row ${at} the app says ${saidOpen(core)} open`);
    const now = laid(core, scale);
    if (now.rim !== at) found.push(`${where}: after the tap on row ${at} the rim is on row ${now.rim}`);
    if (nameSaid(now.pane) === undefined || nameSaid(now.pane) !== nameSaid(now.list[at])) found.push(`${where}: after the tap on row ${at} the pane says ${nameSaid(now.pane)}, the row ${nameSaid(now.list[at])}`);
  }
  // The row opened last is the open one: a tap on it takes it, and the hand that stood goes.
  const hand = handOf(core);
  if (!tap(core, first.rim, where)) return [...found, `${where}: a tap on the open row ${first.rim} took nothing`];
  for (let n = 0; n < handLimit() && handOf(core) === hand; n++) core.step();
  if (handOf(core) === hand) found.push(`${where}: the hand still stands after the tap on the open row`);
  return found;
}

/** Pause is taken over the hand: the Pause screen stands. */
function pauses(core: Core): void {
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe('pause');
}
/** The Pause's Resume: the hand comes back and takes presses. */
function resumes(core: Core): void {
  expect(core.act(PAUSE_RESUME)).toBe('input');
  core.step();
  expect(core.state()!.run.pause).toBeNull();
  rests(core);
}
/** The last place of the hand, opened by a tap before the road is taken, so that the first is not the one open. */
function opensLast(core: Core, where: string): void {
  const last = cardsOf(core) - [core].length;
  expect(tap(core, last, where), `${where}: the tap that opens the last row before the road`).toBe(false);
  expect(saidOpen(core), where).toBe(last);
}

describe('OWED O2924, RULES.md l.87 ruling 10: on a hand the app comes to by another road than the first arrival, a tap on a closed row opens it and takes nothing', () => {
  const shapes = besides();

  it('the showcase holds the forms of the row: a pane beside a list and two halves, each past the first Text size, and the first hand of each has a closed choice to open', async () => {
    // Turned for the door (the head of this file): the two forms of the row are laid by the carried files, and
    // each is served or its hand is one a script has laid, whose cards are all faces.
    const laidOver = gone();
    expect([...new Set([...shapes, ...laidOver].map((s) => s.kind))].sort()).toEqual(['a pane', 'two halves']);
    expect(shapes, 'a form of the row is served').not.toEqual([]);
    for (const shape of laidOver) expect(shape.faces, `${said(shape)}: the carried hand lays ${shape.kind}, the page serves no open choice beside a list, and its hand is not a laid one`).toBe(true);
    const [first] = textScales();
    expect(shapes.filter((s) => s.scale === first)).toEqual([]);
    for (const shape of shapes) {
      const { core } = await atHand(shape);
      expect(cardsOf(core), said(shape)).toBeGreaterThan([core].length);
      // The control of every clause below: on the first hand as it arrives the rule holds by this file's own asking.
      const tally = { closed: 0 };
      const count = cardsOf(core);
      expect(stands(core, shape.scale, said(shape), tally), said(shape)).toEqual([]);
      // Every row was tapped once while it was closed: the others first, the first one last.
      expect(tally.closed).toBe(count);
    }
  });

  it('the next hand of the same ride: its first choice is open, whatever was open on the hand before it', async () => {
    const found: string[] = [];
    const tally = { closed: 0 };
    for (const shape of shapes) {
      const { core } = await atHand(shape);
      const where = `${said(shape)}, the next hand`;
      const before = handOf(core);
      // The last choice of the first hand is opened and taken, so the place open at the end is not the first.
      opensLast(core, where);
      expect(tap(core, cardsOf(core) - [core].length, where), `${where}: the tap on the open row takes it`).toBe(true);
      for (let n = 0; n < handLimit() && core.screen().id === HAND; n++) core.step();
      expect(core.screen().id, where).not.toBe(HAND);
      stepTo(core, HAND);
      rests(core);
      expect(handOf(core), where).not.toBe(before);
      // "The first choice is open when the hand arrives."
      if (saidOpen(core) !== laid(core, shape.scale).list.findIndex(() => true)) found.push(`${where}: as it arrives the app says ${saidOpen(core)} open`);
      found.push(...stands(core, shape.scale, where, tally));
    }
    expect(tally.closed).toBeGreaterThan(0);
    expect(found, found.join('\n')).toEqual([]);
  });

  it('Pause over the hand, then Resume: the hand that comes back is one open', async () => {
    const found: string[] = [];
    const tally = { closed: 0 };
    for (const shape of shapes) {
      const { core } = await atHand(shape);
      const where = `${said(shape)}, after a Pause`;
      opensLast(core, where);
      const hand = handOf(core);
      pauses(core);
      resumes(core);
      expect({ ...JSON.parse(handOf(core)), inputFrom: null }, where).toEqual({ ...JSON.parse(hand), inputFrom: null });
      found.push(...stands(core, shape.scale, where, tally));
    }
    expect(tally.closed).toBeGreaterThan(0);
    expect(found, found.join('\n')).toEqual([]);
  });

  for (const by of ['a page opened again', 'the page that left'] as const) {
    it(`Save and leave under the hand, then RESUME on ${by}: the hand taken up is one open`, async () => {
      const found: string[] = [];
      const tally = { closed: 0 };
      for (const shape of shapes) {
        const left = await atHand(shape);
        const where = `${said(shape)}, taken up on ${by}`;
        opensLast(left.core, where);
        const hand = handOf(left.core);
        pauses(left.core);
        expect(left.core.act(LEAVE)).toBe('input');
        left.core.step();
        expect(left.core.screen().id).toBe('leave_prompt');
        expect(left.core.act(SAVE_AND_LEAVE), 'Save and leave takes the press').not.toBe('none');
        await left.saves.retry();
        left.core.step();
        expect(left.core.screen()).toEqual({ id: 'main_menu', moment: 'saved' });
        const on = by === 'the page that left' ? left : await page(shape, new Map(left.map));
        if (on !== left) expect(on.core.act(TO_MAIN)).toBe('screen');
        expect(on.core.act(RESUME_CARD)).toBe('screen');
        expect(on.core.act(RESUME)).toBe('screen');
        expect(on.core.screen().id, where).toBe('pause');
        resumes(on.core);
        // H3: "at its exact decision state, with fresh input guard".
        expect({ ...JSON.parse(handOf(on.core)), inputFrom: null }, where).toEqual({ ...JSON.parse(hand), inputFrom: null });
        found.push(...stands(on.core, shape.scale, where, tally));
      }
      expect(tally.closed).toBeGreaterThan(0);
      expect(found, found.join('\n')).toEqual([]);
    });
  }

  it('Restart under the hand: the first hand of the ride after it is one open, its first choice open', async () => {
    const found: string[] = [];
    const tally = { closed: 0 };
    for (const shape of shapes) {
      const { core } = await atHand(shape);
      const where = `${said(shape)}, after a Restart`;
      opensLast(core, where);
      pauses(core);
      expect(core.act(RESTART)).toBe('input');
      core.step();
      expect(core.screen().id).toBe('restart_confirm');
      expect(core.act(RESTART_YES)).toBe('input');
      core.step();
      expect(core.screen().id, where).not.toBe(HAND);
      stepTo(core, HAND);
      rests(core);
      if (saidOpen(core) !== laid(core, shape.scale).list.findIndex(() => true)) found.push(`${where}: as it arrives the app says ${saidOpen(core)} open`);
      found.push(...stands(core, shape.scale, where, tally));
    }
    expect(tally.closed).toBeGreaterThan(0);
    expect(found, found.join('\n')).toEqual([]);
  });

  it('the Text size turned under the hand: to a size that is one open the hand is one open; back at the first size no choice is open and a tap takes the card at once (ruling 11: "never at 100% on any shape")', async () => {
    const found: string[] = [];
    const tally = { closed: 0 };
    const [first] = textScales();
    for (const shape of shapes) {
      // To the size that is one open, from the first size, where every card is whole.
      const to = await atHand({ window: shape.window, scale: first! });
      const where = `${said(shape)}, the Text size turned under the hand`;
      expect(saidOpen(to.core), `${where}: at the first size`).toBeNull();
      to.core.setTextSize(pctOf(shape.scale));
      to.core.step();
      rests(to.core);
      found.push(...stands(to.core, shape.scale, where, tally));
      // And back: a choice opened at the size that is one open, then the first size again.
      const back = await atHand(shape);
      opensLast(back.core, where);
      back.core.setTextSize(pctOf(first!));
      back.core.step();
      rests(back.core);
      if (saidOpen(back.core) !== null) found.push(`${where}: back at the first size the app says ${saidOpen(back.core)} open`);
      if (!tap(back.core, [back].length, where)) found.push(`${where}: back at the first size a tap on a card took nothing`);
    }
    expect(tally.closed).toBeGreaterThan(0);
    expect(found, found.join('\n')).toEqual([]);
  });
});
