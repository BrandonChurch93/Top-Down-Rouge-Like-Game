import '../ui/fit/limit-loop';
// ONE CHOICE OF A HAND IS OPEN, AND A FINGER OPENS BEFORE IT TAKES (the lead's cm192 of Dec 10, 2026, 7:34 PM
// MT, and cm194 of 8:04 PM MT, on research/round7/compose/look/level_up/RULES.md l.87, "Rulings that hold",
// 10: "The first choice is open when the hand arrives. A tap on a closed choice opens it; a tap on the open
// one takes it (in a pick step: picks it); with a controller or keys, moving the focus opens and confirm
// takes. Whether a shape at a Text size is one open is fixed by the count, never by the hand"; and l.88, 11:
// "one open on both phones at 125% and 150% and on the iPad at 150%; on the computer never; never at 100% on
// any shape").
// RULED in cm192: "on the two halves of the iPad at Text 150, and on the list and pane of the phone held on its
// side, the open one is the whole choice at the right AND the row that wears its rim: a tap on either takes
// the choice it shows (in a pick step: picks it); a tap on a closed row opens it and takes nothing." And in
// cm194: the core's line is written "for EVERY form that is one open by the count ..., the upright phone with
// it"; what is DRAWN open on the upright phone is its binder's (the cards and chests builder's row O2925,
// tests/lands/la8/hand-one-open-tap.test.ts) and is not read here.
//
// WHAT WAS FOUND (MEASURED Dec 10, 2026, 7:41 PM MT, on 09d37fd7 with the pane's call laid): on every one of
// those forms a tap on a closed row sent `pick` of its place at once; a tap on the whole choice of the iPad
// answered `none` (its control lies after the last card), and the pane of the sideways phone was no control
// at all; and nothing held which choice is open: the rim stood on the first row, where the file's sample has it.
//
// This file rides the app's core to the first hand of a first ride and sends it what the page sends for a
// finger's tap (src/app/game.ts: `handRest` at the landing, `handLift` at the lift and, where that says a tap,
// `act` on the control under the landing), on every window of config/showcase.json at every Text size. It
// reads what the ride was sent (`Core.replay`) and WHICH CHOICE IS OPEN: where the file lays the open choice
// beside a list (a pane, two halves), off what the page would lay (the hand's file bound, as
// tests/app/helpers.ts composes it): the row that wears the pane's rim; and on every form the app's own word
// of it (`RunFacts.handOpen`, read by a cast, so this file is read before the fact is there), which is all
// that says it on the upright phone on this head.
// WHICH FORM A SHAPE AT A TEXT SIZE IS is read off the file of the hand on the screen, never typed: the laid
// file where the shape's hand is laid (src/ui/laid/; tests/app/helpers.ts `layoutFile` reads it first), else
// the carried one. One open where it lays a choice closed: a row of a card with no stat line and no
// description that is no laid face either.
//
// A LAID HAND IS WHOLE AT EVERY TEXT SIZE (kit/addenda/037-level-up-is-a-moment.md l.62: "Three cards in a row
// below", under "COMPOSITION, THE SAME ON EVERY SHAPE"; the lead's cm260 of Dec 13, 2026, 5:58 AM MT: "on a
// shape whose hand is laid no choice is closed at any Text size and a tap takes at once"; "Rulings 10 and 11
// are NOT struck"; "for a laid shape the laid file is the count"; "The app keeps ONE answer for a shape at a
// Text size"). So a laid shape is among the whole ones in every test below, at the first Text size and past it.
//
// A CLOSED CHOICE IS OPENED BY A FINGER'S TAP ALONE (the scaffold builder's yes of Dec 10, 2026, 9:08 PM MT, to
// the one line of `handLift`, with its bounds, held in the last block below): the lift of a tap on a card marks
// the very next act as the finger's; a card acted bare (`core.act('card:N')`, as a rider and many a test of
// the app do, with no finger) is taken as it always was, on every form. On the page no other road reaches a
// closed choice: keys, a controller, a number key and the mouse tell their focus first, and the focus opens.
//
// NOT HELD HERE: the upright phone's open form as drawn, the built page in a browser, and the page's own keys.
// Nothing of the game is typed: the windows, the Text sizes, the files and the hand are the game's own.
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import type { InputEvent } from '../../src/sim/contract/index';
import { kids } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed } from '../../src/ui/compose';
import { layoutsOf } from '../../src/ui/layouts';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { WINDOW_NAMES, composed, layoutFile, makeCore, toHand, windowOf } from './helpers';

type Control = Composed['controls'][number];
/** The screens whose files lay a hand (src/ui/binders/level_up.ts, `screens`). */
const HAND_SCREENS = ['level_up', 'banish_confirm'];
/** What a card's control is called in its file, and the pane beside the rows (src/ui/binders/hand-detail.ts `PANE`). */
const CARD = 'card ';
const PANE = 'card pane';
/** The end of the name of the element that says a card's name, in a row and in a pane. */
const NAME = ' name';
/** The tools of the two pick steps and what each sends the rules for the card picked. */
const PICK_STEPS = [{ tool: 'run.card.tool_hold', sends: 'hold' }, { tool: 'run.card.tool_banish', sends: 'banish' }] as const;
/** The bodies that take or pick a card of a hand. */
const TAKES = ['pick', 'hold', 'banish'];

/** The windows of the showcase that are a reference shape (one of them is a note, no window). */
const windows = (): string[] => WINDOW_NAMES.filter((name) => { try { windowOf(name); return true; } catch { return false; } });
/** Every window at every Text size. */
const shapes = (): Shape[] => windows().flatMap((window) => textScales().map((scale) => ({ window, scale })));

/** The rows of cards of a hand's file, the pane left out, in the file's order. */
const rowsOf = (elements: readonly LayoutElement[]): LayoutElement[] => elements.filter((el) => el.role === 'row' && el.name.startsWith(CARD) && el.name !== PANE);
/**
 * What holds the open choice beside the list in a carried file: the pane by its name, or (the two halves) the
 * row that lays a second time, by its name in the file, a choice an earlier row lays. Undefined on every
 * other form.
 */
function besideOf(elements: readonly LayoutElement[]): LayoutElement | undefined {
  const pane = elements.find((el) => el.name === PANE);
  if (pane !== undefined) return pane;
  const rows = rowsOf(elements);
  return rows.find((row, i) => rows.findIndex((other) => other.name === row.name) < i);
}

/** A core at a window and a Text size, at the first hand of a first ride, the hand at rest. */
function open(window: string, scale: number): Core {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  toHand(core);
  while ((core.ui().handMoment ?? null) !== null && core.ui().handMoment!.name !== 'rest') core.step();
  return core;
}
/** The carried file of the screen showing. */
function carriedOf(core: Core, scale: number): LayoutFile {
  const screen = core.screen();
  return layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, scale);
}
/** The hand on the screen as the page would lay it: the screen's file, bound. */
function laid(core: Core, scale: number): { list: LayoutElement[]; pane: LayoutElement | undefined; rim: number } {
  const screen = core.screen();
  const family = core.layout().family;
  const sibling = (other: string): LayoutFile | null => { try { return layoutFile(screen.id, other, family, scale); } catch { return null; } };
  const file = bound(screen.id, carriedOf(core, scale), core.state(), core.ui(), !core.fixed(), sibling, core.view());
  const pane = file.elements.find((el) => el.name === PANE && el.hidden !== true);
  const list = rowsOf(file.elements).filter((row) => row.hidden !== true);
  const wears = list.map((row, i) => (pane !== undefined && pane.state !== undefined && row.state === pane.state ? i : -1)).filter((i) => i >= 0);
  // The place of the one row of the list that wears the pane's rim; -1 where none or more than one does.
  return { list, pane, rim: wears.length === [pane].length ? wears[0]! : -1 };
}
/** The name an element of a card says. */
const nameSaid = (card: LayoutElement | undefined): string | undefined => (card === undefined ? undefined : kids(card).find((k) => k.name.endsWith(NAME))?.text);
/** A card's control by its id, as the page composes it (src/ui/compose.ts `controlId`: "a card by its place"). */
const CARD_ID = /^card:\d+$/;
/** The controls pressed as a card's place, in their order: the rows, then the pane where a finger reaches it. */
const cardControls = (core: Core): Control[] => composed(core).controls.filter((c) => CARD_ID.test(c.id));
/** The middle of a control's own place under a finger. */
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
/** What the ride has been sent that takes or picks a card. */
const taken = (core: Core): InputEvent[] => core.replay()!.inputs.filter((i) => TAKES.includes(i.type));
/**
 * A finger's tap at the middle of a control, as the page sends it, and the step of the page after it. Says
 * what the ride was sent by it; throws where the finger does not reach that control.
 */
function tap(core: Core, on: Control, where: string): InputEvent[] {
  const hit = under(core, middle(on));
  if (hit === null || hit.id !== on.id) throw new Error(`${where}: a finger at the middle of ${on.name} lands on ${hit === null ? 'no control' : hit.name}`);
  const before = taken(core).length;
  if (!core.handRest({ id: hit.id, name: hit.name })) throw new Error(`${where}: ${hit.name} takes no finger's rest`);
  if (core.handLift() === 'tap') core.act(hit.id);
  core.step();
  return taken(core).slice(before);
}
/** The cards the rules hold in the open hand; none where no hand stands. */
function handOf(core: Core): readonly unknown[] {
  const overlay = core.state()!.run.overlay;
  return overlay !== null && overlay.kind === 'hand' ? overlay.cards : [];
}
/** The pane's control: the one pressed as the place after the hand's last card; undefined where a finger reaches none. */
const paneControl = (core: Core): Control | undefined => cardControls(core)[handOf(core).length];
/** A line of a choice's body, by the composing's own names (`<name> stat <n>`, `<name> description`). */
const BODY = / (stat \d+|description)$/;
/**
 * The two parts of a laid card's face, by the laying's own names (src/ui/hand-face.ts `isFace`: one kid named
 * `<own> line` and one `<own> kind word`, where `<own>` is the row's name less its first word, `card `, as
 * every kid of a card is named). A laid face is a whole card, its one line on it and the rest on demand, so it
 * is no closed choice though it holds no line of a body.
 */
const FACE = [' line', ' kind word'];
/** True where a row of a card is laid whole: it holds a line of its body, or it is a laid face. */
const wholeRow = (row: LayoutElement): boolean => kids(row).some((kid) => BODY.test(kid.name)) || FACE.every((part) => kids(row).some((kid) => kid.name === row.name.slice(CARD.length) + part));
/** A file is one open where it lays a choice closed: a row of a card that is not laid whole. */
const laysClosed = (elements: readonly LayoutElement[]): boolean => rowsOf(elements).some((row) => !wholeRow(row));
interface Shape { window: string; scale: number }
/**
 * The shapes by the form of the file of their first hand. `beside`: one open, the open choice beside a list (a
 * pane, two halves). `stack`: one open with no pane (the upright phone's). `open`: both. `whole`: every card
 * laid whole in its place.
 */
function forms(): { beside: Shape[]; stack: Shape[]; open: Shape[]; whole: Shape[] } {
  const out: ReturnType<typeof forms> = { beside: [], stack: [], open: [], whole: [] };
  for (const shape of shapes()) {
    const core = makeCore(shape.window);
    core.setTextSize(pctOf(shape.scale));
    toHand(core);
    const elements = carriedOf(core, shape.scale).elements;
    const form = besideOf(elements) !== undefined ? 'beside' : laysClosed(elements) ? 'stack' : 'whole';
    out[form].push(shape);
    if (form !== 'whole') out.open.push(shape);
  }
  return out;
}
/** The app's own word of the open choice (`RunFacts.handOpen`), by a cast; null where it says none. */
const saidOpen = (core: Core): number | null => (core.ui() as { handOpen?: number | null }).handOpen ?? null;
/** Which choice is open: the row that wears the pane's rim where a pane is laid, else the app's word of it. */
const openAt = (core: Core, scale: number): number | null => { const now = laid(core, scale); return now.pane !== undefined ? now.rim : saidOpen(core); };
/** True where the file of the hand on the screen lays the open choice beside a list. */
const hasPane = (core: Core, scale: number): boolean => besideOf(carriedOf(core, scale).elements) !== undefined;
const said = (shape: Shape): string => `${shape.window} at Text ${pctOf(shape.scale)}`;

describe('one choice of a hand is open: a tap on a closed choice opens it, a tap on the open one or on the pane takes it', () => {
  it('the showcase holds the two forms that are one open (two halves, a stack with no pane) and forms that lay every card whole, at the first Text size and past it; a shape whose hand is laid lays every card whole at every Text size; the first hand has a closed choice to open', () => {
    const { beside, stack, open: one, whole } = forms();
    const kinds = new Set<string>();
    for (const shape of one) {
      const core = open(shape.window, shape.scale);
      kinds.add(stack.includes(shape) ? 'a stack' : carriedOf(core, shape.scale).elements.some((el) => el.name === PANE) ? 'a pane' : 'two halves');
      expect(handOf(core).length, said(shape)).toBeGreaterThan([core].length);
    }
    expect([...kinds].sort()).toEqual(['a stack', 'two halves']);
    // The laid hands, by their folder: every file of them lays its cards whole, and no shape of theirs is one open at any Text size.
    const laidHands = Object.values(import.meta.glob<LayoutFile>('../../src/ui/laid/level_up/*.json', { import: 'default', eager: true }));
    expect(laidHands.flatMap((file) => rowsOf(file.elements)).length).toBeGreaterThan(0);
    expect(laidHands.filter((file) => laysClosed(file.elements)).map((file) => `${file.screen} ${file.shape} at ${pctOf(file.text_scale)}`)).toEqual([]);
    const laidShapes = new Set<string>(laidHands.map((file) => file.shape));
    expect(laidShapes.size).toBeGreaterThan(0);
    expect(one.filter((shape) => laidShapes.has(makeCore(shape.window).layout().family)).map(said)).toEqual([]);
    expect(one.length).toBe(beside.length + stack.length);
    // No shape is one open at the first Text size (RULES.md l.88, "never at 100% on any shape"), and one is whole past it.
    const [first] = textScales();
    expect(one.filter((shape) => shape.scale === first)).toEqual([]);
    expect(whole.some((shape) => shape.scale !== first)).toBe(true);
  });

  it('the app says of a shape at a Text size what every file of its hand and of its Banish prompt says: one open where they lay a choice closed, and each file of a shape at a size says the same', () => {
    // The door by a glob, so this file is read before the module is there.
    const doors = Object.values(import.meta.glob<{ oneOpenAt?(family: Family, textPct: number): boolean }>('../../src/app/hand-open.ts', { eager: true }));
    const oneOpenAt = doors[0]?.oneOpenAt;
    expect(typeof oneOpenAt, 'src/app/hand-open.ts `oneOpenAt`').toBe('function');
    const found: string[] = [];
    const tally = { open: 0, whole: 0 };
    const families = new Map<string, Family>();
    for (const window of windows()) families.set(makeCore(window).layout().family, makeCore(window).layout().family);
    for (const family of families.values()) for (const scale of textScales()) {
      const files = layoutsOf(HAND_SCREENS, family, pctOf(scale));
      expect(files.length, `${family} at ${pctOf(scale)}`).toBeGreaterThan(0);
      const says = files.map(([id, moment]) => laysClosed(layoutFile(id, moment, family, scale).elements));
      const one = says[0]!;
      if (says.some((other) => other !== one)) found.push(`${family} at ${pctOf(scale)}: its files do not say the same: ${files.map(([, moment], i) => `${moment} ${says[i]}`).join(', ')}`);
      if (oneOpenAt!(family, pctOf(scale)) !== one) found.push(`${family} at ${pctOf(scale)}: the app says ${oneOpenAt!(family, pctOf(scale))}, its files ${one}`);
      tally[one ? 'open' : 'whole'] += 1;
    }
    expect([tally.open > 0, tally.whole > 0]).toEqual([true, true]);
    expect(found, found.join('\n')).toEqual([]);
  });

  it('the first choice is open when the hand arrives: the app says the first place, and where a pane is laid the first row wears the rim and the pane says its card', () => {
    const found: string[] = [];
    const { open: one, beside } = forms();
    for (const shape of one) {
      const core = open(shape.window, shape.scale);
      const now = laid(core, shape.scale);
      const first = now.list.findIndex(() => true);
      if (saidOpen(core) !== first) found.push(`${said(shape)}: the app says ${saidOpen(core)} open`);
      if (!beside.includes(shape)) continue;
      if (now.pane === undefined) { found.push(`${said(shape)}: no pane is laid`); continue; }
      if (now.rim !== first) found.push(`${said(shape)}: the rim is on row ${now.rim}`);
      if (nameSaid(now.pane) === undefined || nameSaid(now.pane) !== nameSaid(now.list[first])) found.push(`${said(shape)}: the pane says ${nameSaid(now.pane)}, the first row ${nameSaid(now.list[first])}`);
    }
    expect(found, found.join('\n')).toEqual([]);
  });

  it('a tap on a closed choice opens it and takes nothing: the ride is sent nothing, the hand stands, the app says that place open, and where a pane is laid the rim is on that row and the pane says its card', () => {
    const found: string[] = [];
    let taps = 0;
    for (const shape of forms().open) {
      const count = handOf(open(shape.window, shape.scale)).length;
      for (let at = 0; at < count; at++) {
        const core = open(shape.window, shape.scale);
        if (openAt(core, shape.scale) === at || (at === 0 && saidOpen(core) === null)) continue;
        const where = `${said(shape)}, row ${at}`;
        const cards = JSON.stringify(handOf(core));
        const sent = tap(core, cardControls(core)[at]!, where);
        taps += 1;
        if (sent.length > 0) { found.push(`${where}: the ride was sent ${JSON.stringify(sent)}`); continue; }
        if (JSON.stringify(handOf(core)) !== cards) found.push(`${where}: the hand is not the hand that stood`);
        if (saidOpen(core) !== at) found.push(`${where}: the app says ${saidOpen(core)} open`);
        if (!hasPane(core, shape.scale)) continue;
        const now = laid(core, shape.scale);
        if (now.rim !== at) found.push(`${where}: the rim is on row ${now.rim}`);
        if (nameSaid(now.pane) === undefined || nameSaid(now.pane) !== nameSaid(now.list[at])) found.push(`${where}: the pane says ${nameSaid(now.pane)}, the row ${nameSaid(now.list[at])}`);
      }
    }
    expect(taps).toBeGreaterThan(0);
    expect(found, found.join('\n')).toEqual([]);
  });

  it('a tap on the open choice takes it: the first as the hand arrives, and a choice a tap opened at the second tap, each once', () => {
    const found: string[] = [];
    for (const shape of forms().open) {
      const count = handOf(open(shape.window, shape.scale)).length;
      for (let at = 0; at < count; at++) {
        const core = open(shape.window, shape.scale);
        const where = `${said(shape)}, row ${at}`;
        const opened = at === 0 ? [] : tap(core, cardControls(core)[at]!, where);
        const sent = tap(core, cardControls(core)[at]!, where);
        if (opened.length > 0) found.push(`${where}: the tap that opens sent ${JSON.stringify(opened)}`);
        else if (sent.length !== [core].length || sent[0]!.type !== 'pick' || (sent[0] as { position: number }).position !== at) found.push(`${where}: the tap on the open row sent ${JSON.stringify(sent)}`);
      }
    }
    expect(found, found.join('\n')).toEqual([]);
  });

  it('a tap on the pane takes the choice it shows: the first as the hand arrives, and the row a tap opened after it', () => {
    const found: string[] = [];
    for (const shape of forms().beside) {
      const count = handOf(open(shape.window, shape.scale)).length;
      for (let at = 0; at < count; at++) {
        const core = open(shape.window, shape.scale);
        const where = `${said(shape)}, row ${at}`;
        const opened = laid(core, shape.scale).rim === at ? [] : tap(core, cardControls(core)[at]!, where);
        if (opened.length > 0) { found.push(`${where}: the tap that opens sent ${JSON.stringify(opened)}`); continue; }
        const pane = paneControl(core);
        if (pane === undefined) { found.push(`${where}: the pane is no control: no finger reaches it`); continue; }
        const sent = tap(core, pane, where);
        if (sent.length !== [core].length || sent[0]!.type !== 'pick' || (sent[0] as { position: number }).position !== at) found.push(`${where}: the tap on the pane sent ${JSON.stringify(sent)}`);
      }
    }
    expect(found, found.join('\n')).toEqual([]);
  });

  it('in a pick step of Hold and of Banish a tap on a closed choice opens it and picks nothing, the step stays open, and a tap on the pane (where none is laid: on the open choice) picks the open one', () => {
    const found: string[] = [];
    for (const shape of forms().open) for (const step of PICK_STEPS) {
      const count = handOf(open(shape.window, shape.scale)).length;
      for (let at = 0; at < count; at++) {
        const core = open(shape.window, shape.scale);
        const where = `${said(shape)}, ${step.sends}, row ${at}`;
        expect(core.act(step.tool), where).toBe('screen');
        const mode = core.ui().handMode;
        const opened = at === 0 ? [] : tap(core, cardControls(core)[at]!, where);
        if (opened.length > 0) { found.push(`${where}: the tap that opens sent ${JSON.stringify(opened)}`); continue; }
        if (core.ui().handMode !== mode) { found.push(`${where}: the step is ${core.ui().handMode} after the tap that opens`); continue; }
        if (openAt(core, shape.scale) !== at) { found.push(`${where}: choice ${openAt(core, shape.scale)} is open`); continue; }
        const pane = hasPane(core, shape.scale) ? paneControl(core) : cardControls(core)[at];
        if (pane === undefined) { found.push(`${where}: the pane is no control: no finger reaches it`); continue; }
        const sent = tap(core, pane, where);
        if (sent.length !== [core].length || sent[0]!.type !== step.sends || (sent[0] as { position: number }).position !== at) found.push(`${where}: the tap on the ${hasPane(core, shape.scale) ? 'pane' : 'open choice'} sent ${JSON.stringify(sent)}`);
      }
    }
    expect(found, found.join('\n')).toEqual([]);
  });

  it('moving the focus opens and confirm takes: the focus told on a closed choice opens it (the app says its place; where a pane is laid the rim is on its row and the pane says its card) and sends nothing, and the press on it then takes it', () => {
    const found: string[] = [];
    let moves = 0;
    for (const shape of forms().open) {
      const count = handOf(open(shape.window, shape.scale)).length;
      for (let at = 1; at < count; at++) {
        const core = open(shape.window, shape.scale);
        const where = `${said(shape)}, row ${at}`;
        const row = cardControls(core)[at]!;
        const before = taken(core).length;
        // As the page tells the keys', the controller's and the mouse's focus (src/app/game.ts `tellHandFocus`).
        core.handFocus({ id: row.id, name: row.name });
        core.step();
        moves += 1;
        if (taken(core).length !== before) found.push(`${where}: the focus sent ${JSON.stringify(taken(core).slice(before))}`);
        if (saidOpen(core) !== at) { found.push(`${where}: the focus is on the choice and the app says ${saidOpen(core)} open`); continue; }
        if (hasPane(core, shape.scale)) {
          const now = laid(core, shape.scale);
          if (now.rim !== at) { found.push(`${where}: the focus is on the row and the rim on row ${now.rim}`); continue; }
          if (nameSaid(now.pane) !== nameSaid(now.list[at])) found.push(`${where}: the pane says ${nameSaid(now.pane)}`);
        }
        // Confirm, as the page sends it (`liftOf`): the focus told again, then the control acted.
        core.handFocus({ id: row.id, name: row.name });
        core.act(row.id);
        core.step();
        const sent = taken(core).slice(before);
        if (sent.length !== [core].length || sent[0]!.type !== 'pick' || (sent[0] as { position: number }).position !== at) found.push(`${where}: confirm on the open choice sent ${JSON.stringify(sent)}`);
      }
    }
    expect(moves).toBeGreaterThan(0);
    expect(found, found.join('\n')).toEqual([]);
  });

  it('a hand dealt anew opens its first choice: after a choice is opened and the hand rerolled, the app says the first place, and where a pane is laid the rim is on the first row and the pane says its card', () => {
    const found: string[] = [];
    for (const shape of forms().open) {
      const core = open(shape.window, shape.scale);
      const last = handOf(core).length - [core].length;
      const where = said(shape);
      const opened = tap(core, cardControls(core)[last]!, where);
      if (opened.length > 0 || openAt(core, shape.scale) !== last) { found.push(`${where}: the last choice was not opened by a tap`); continue; }
      const cards = JSON.stringify(handOf(core));
      expect(core.act('run.card.tool_reroll'), where).toBe('input');
      core.step();
      while ((core.ui().handMoment ?? null) !== null && core.ui().handMoment!.name !== 'rest') core.step();
      expect(JSON.stringify(handOf(core)), where).not.toBe(cards);
      const now = laid(core, shape.scale);
      const first = now.list.findIndex(() => true);
      if (saidOpen(core) !== first) found.push(`${where}: after the Reroll the app says ${saidOpen(core)} open`);
      if (!hasPane(core, shape.scale)) continue;
      if (now.rim !== first) found.push(`${where}: after the Reroll the rim is on row ${now.rim}`);
      if (nameSaid(now.pane) !== nameSaid(now.list[first])) found.push(`${where}: after the Reroll the pane says ${nameSaid(now.pane)}`);
    }
    expect(found, found.join('\n')).toEqual([]);
  });

  it('where every card is laid whole in its place, at the first Text size and past it, the app says no choice open and a tap takes the card at once, as it did, whichever card', () => {
    const found: string[] = [];
    for (const shape of forms().whole) {
      const count = handOf(open(shape.window, shape.scale)).length;
      for (let at = 0; at < count; at++) {
        const core = open(shape.window, shape.scale);
        const where = `${said(shape)}, card ${at}`;
        if (saidOpen(core) !== null) found.push(`${where}: the app says ${saidOpen(core)} open`);
        const sent = tap(core, cardControls(core)[at]!, where);
        if (sent.length !== [core].length || sent[0]!.type !== 'pick' || (sent[0] as { position: number }).position !== at) found.push(`${where}: the tap sent ${JSON.stringify(sent)}`);
      }
    }
    expect(found, found.join('\n')).toEqual([]);
  });
});

describe('a closed choice is opened by a finger\'s tap alone: a card acted bare is taken as it always was', () => {
  /** The way back, by its id (src/app/core.ts `BACK`): on a hand that waits for nothing it does nothing. */
  const BACK = 'back';
  /** A finger lands on a control and lifts at once, and nothing is acted: what the page does before its `act`. */
  function landAndLift(core: Core, on: Control, where: string): void {
    if (!core.handRest({ id: on.id, name: on.name })) throw new Error(`${where}: ${on.name} takes no finger's rest`);
    if (core.handLift() !== 'tap') throw new Error(`${where}: a finger lifted at once is no tap`);
  }
  /** What the ride was sent by a card acted bare, with no finger, and the step of the page after it. */
  function bare(core: Core, at: number): InputEvent[] {
    const before = taken(core).length;
    core.act(cardControls(core)[at]!.id);
    core.step();
    return taken(core).slice(before);
  }
  const picked = (sent: InputEvent[], at: number): boolean => sent.length === [at].length && sent[0]!.type === 'pick' && (sent[0] as { position: number }).position === at;

  it('both roads on every one open form: the tap opens a closed choice and takes nothing, a second tap on it takes it; the same choice acted bare is taken at once', () => {
    const found: string[] = [];
    let closed = 0;
    for (const shape of forms().open) {
      const count = handOf(open(shape.window, shape.scale)).length;
      for (let at = 1; at < count; at++) {
        const where = `${said(shape)}, row ${at}`;
        closed += 1;
        // The finger's road.
        const tapped = open(shape.window, shape.scale);
        const first = tap(tapped, cardControls(tapped)[at]!, where);
        if (first.length > 0 || saidOpen(tapped) !== at) found.push(`${where}: the tap sent ${JSON.stringify(first)} and the app says ${saidOpen(tapped)} open`);
        const second = tap(tapped, cardControls(tapped)[at]!, where);
        if (!picked(second, at)) found.push(`${where}: the second tap sent ${JSON.stringify(second)}`);
        // The bare road.
        const acted = open(shape.window, shape.scale);
        const sent = bare(acted, at);
        if (!picked(sent, at)) found.push(`${where}: acted bare, the ride was sent ${JSON.stringify(sent)}`);
      }
    }
    expect(closed).toBeGreaterThan(0);
    expect(found, found.join('\n')).toEqual([]);
  });

  it('the finger\'s mark is spent by the very next act, whatever it is: a tap landed and lifted on a closed choice, then an act that is no card, then that choice acted bare: it is taken; and a tap on a tool leaves no mark', () => {
    const found: string[] = [];
    let asked = 0;
    for (const shape of forms().open) {
      const count = handOf(open(shape.window, shape.scale)).length;
      const last = count - [count].length;
      const where = `${said(shape)}, row ${last}`;
      // A tap whose act is no card: the way back, which the hand that waits for nothing answers with nothing.
      const core = open(shape.window, shape.scale);
      landAndLift(core, cardControls(core)[last]!, where);
      expect(core.act(BACK), where).toBe('none');
      const sent = bare(core, last);
      asked += 1;
      if (!picked(sent, last)) found.push(`${where}: after an act that is no card, the choice acted bare sent ${JSON.stringify(sent)}`);
      // The mark outlives no act: the tap's own act opened the choice; another closed one acted bare is taken.
      const again = open(shape.window, shape.scale);
      const opened = tap(again, cardControls(again)[last]!, where);
      if (opened.length > 0) found.push(`${where}: the tap sent ${JSON.stringify(opened)}`);
      const other = bare(again, 0);
      if (!picked(other, 0)) found.push(`${where}: after the tap's own act, the first choice acted bare sent ${JSON.stringify(other)}`);
      // A tap on a tool leaves no mark: a tool is no card.
      const tooled = open(shape.window, shape.scale);
      const tool = composed(tooled).controls.find((c) => c.id === PICK_STEPS[0].tool);
      if (tool === undefined) { found.push(`${where}: no control of ${PICK_STEPS[0].tool}`); continue; }
      landAndLift(tooled, tool, where);
      const after = bare(tooled, last);
      if (!picked(after, last)) found.push(`${where}: after a tap landed on a tool, the choice acted bare sent ${JSON.stringify(after)}`);
    }
    expect(asked).toBeGreaterThan(0);
    expect(found, found.join('\n')).toEqual([]);
  });

  it('the mark is in nothing the app hands out: what the app says of the screen and the state of the ride are the same before a tap lands and after it lifts', () => {
    for (const shape of forms().open) {
      const core = open(shape.window, shape.scale);
      const last = handOf(core).length - [core].length;
      // A first lift, its mark spent by an act that is no card: what a lift itself leaves in the facts is there.
      landAndLift(core, cardControls(core)[last]!, said(shape));
      expect(core.act(BACK), said(shape)).toBe('none');
      const before = JSON.stringify([core.ui(), core.state(), core.screen()]);
      landAndLift(core, cardControls(core)[last]!, said(shape));
      expect(JSON.stringify([core.ui(), core.state(), core.screen()]), said(shape)).toBe(before);
    }
  });
});
