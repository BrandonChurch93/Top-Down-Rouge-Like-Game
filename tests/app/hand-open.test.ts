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
// WHICH FORM A SHAPE AT A TEXT SIZE IS is read off the carried file of the hand on the screen, never typed:
// one open where it lays a choice closed (a row of a card with no stat line and no description).
//
// A CLOSED CHOICE IS OPENED BY A FINGER'S TAP ALONE (the scaffold builder's yes of Dec 10, 2026, 9:08 PM MT, to
// the one line of `handLift`, with its bounds, held in the last block below): the lift of a tap on a card marks
// the very next act as the finger's; a card acted bare (`core.act('card:N')`, as a rider and many a test of
// the app do, with no finger) is taken as it always was, on every form. On the page no other road reaches a
// closed choice: keys, a controller, a number key and the mouse tell their focus first, and the focus opens.
//
// THE CHOICE A PLAYER OPENED IS KEPT (the lead's cm198 (2)(b) of Dec 10, 2026, 10:57 PM MT, on
// game-plan/rulings/LR515.md l.21, (h): "nothing lost on an open hand or prompt: an open page is laid again in
// the new family at the same moment and focus"; ruled: "The choice a player opened is kept through a turn, a
// Pause, a Resume and back; it is not laid anew as the first"), held in the third block below in the form of
// floor reader 4's tests/app/closed-choice-turn.test.ts for the chest. For a change of the Text size under a
// hand the plan gives no line (read: game-plan/rulings/LR515.md, LR512.md, LR508.md): by cm198 "the same
// holds, as a working pick", marked PICK in src/app/core.ts `handOpens`.
//
// NOT HELD HERE: the upright phone's open form as drawn, the built page in a browser, and the page's own keys.
// Nothing of the game is typed: the windows, the Text sizes, the files and the hand are the game's own.
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { windowRestS } from '../../src/app/open';
import { stepHz } from '../../src/sim/index';
import type { InputEvent } from '../../src/sim/contract/index';
import { kids } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed } from '../../src/ui/compose';
import { layoutsOf } from '../../src/ui/layouts';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { WINDOW_NAMES, composed, handLimit, layoutFile, makeCore, toHand, windowOf } from './helpers';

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
/** The controls pressed as a card's place, in their order: the rows, and the pane where a finger reaches it. */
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
/**
 * The stops of the keys' and the controller's focus on the screen showing, as the page's own Focus walks them
 * (src/app/inputs/intents.ts `Focus.move`: "One stop for a control, however many places it is pressed at"),
 * from where it lands round to it again; each as the page finds the control its ring is drawn on
 * (src/app/game.ts: the first control of that id that takes a press).
 */
function stopsOf(core: Core): Control[] {
  const focus = new Focus();
  const list = composed(core).controls;
  const ids: string[] = [];
  for (let id = focus.on(core.screen(), list); id !== null && !ids.includes(id); id = focus.on(core.screen(), list)) {
    ids.push(id);
    if (!focus.move(core.screen(), list, [core].length as 1)) break;
  }
  return ids.map((id) => list.find((c) => c.id === id && c.enabled)!);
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
/** The pane's control: the one of the pane's name, pressed as the row it says again; undefined where a finger reaches none. */
const paneControl = (core: Core): Control | undefined => cardControls(core).find((c) => c.name === PANE);
/** A line of a choice's body, by the composing's own names (`<name> stat <n>`, `<name> description`). */
const BODY = / (stat \d+|description)$/;
/** A file is one open where it lays a choice closed: a row of a card with no line of its body. */
const laysClosed = (elements: readonly LayoutElement[]): boolean => rowsOf(elements).some((row) => !kids(row).some((kid) => BODY.test(kid.name)));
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
  it('the showcase holds the three forms that are one open (a pane beside a list, two halves, a stack with no pane) and forms that lay every card whole, at the first Text size and past it; the first hand has a closed choice to open', () => {
    const { beside, stack, open: one, whole } = forms();
    const kinds = new Set<string>();
    for (const shape of one) {
      const core = open(shape.window, shape.scale);
      kinds.add(stack.includes(shape) ? 'a stack' : carriedOf(core, shape.scale).elements.some((el) => el.name === PANE) ? 'a pane' : 'two halves');
      expect(handOf(core).length, said(shape)).toBeGreaterThan([core].length);
    }
    expect([...kinds].sort()).toEqual(['a pane', 'a stack', 'two halves']);
    expect(one.length).toBe(beside.length + stack.length);
    // No shape is one open at the first Text size (RULES.md l.88, "never at 100% on any shape"), and one is whole past it.
    const [first] = textScales();
    expect(one.filter((shape) => shape.scale === first)).toEqual([]);
    expect(whole.some((shape) => shape.scale !== first)).toBe(true);
  });

  it('the app says of a shape at a Text size what every carried file of its hand and of its Banish prompt says: one open where they lay a choice closed, and each file of a shape at a size says the same', () => {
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

  // THE FOCUS HAS NO STOP PAST THE HAND'S CHOICES (the lead's cm202 of Dec 11, 2026, 12:06 AM MT, on the tools
  // builder's ride of tests/app/hand-keys-one-open-check.mjs: on the sideways phone at Text 125 and 150 "a
  // control card:3 takes the focus and ui.handOpen stays 2"; RULED: "a stop of the focus on which a Confirm
  // does nothing may not stand. Either the pane takes no stop for keys and controller, or a Confirm on it does
  // what a finger does there"). Taken: the pane is no stop of its own. It is pressed as the row it says again
  // (as the whole choice of the iPad is: src/ui/binders/level_up.ts, row O2804), so the page's Focus, which
  // keeps one stop for a control however many places it is pressed at, stops once a choice, on its row.
  it('the focus of the keys and a controller walks one stop a choice and none past them: the pane is no stop of its own, a stop is on the row of its choice, and a confirm on every stop takes the choice that stop opened', () => {
    const found: string[] = [];
    let walked = 0;
    for (const shape of forms().open) {
      const first = open(shape.window, shape.scale);
      const count = handOf(first).length;
      const stops = stopsOf(first).filter((c) => CARD_ID.test(c.id));
      const where = said(shape);
      walked += stops.length;
      if (stops.length !== count) found.push(`${where}: the focus walks ${stops.length} stops of cards (${stops.map((c) => `${c.id} on ${c.name}`).join(', ')}), the hand holds ${count} choices`);
      for (const stop of stops.filter((c) => c.name === PANE)) found.push(`${where}: the stop ${stop.id} is on the pane, not on a row`);
      for (const stop of stops) {
        const core = open(shape.window, shape.scale);
        const before = taken(core).length;
        // As the page tells the focus (src/app/game.ts `tellHandFocus`), then Confirm as it sends it (`liftOf`).
        core.handFocus({ id: stop.id, name: stop.name });
        core.step();
        const opened = saidOpen(core);
        core.handFocus({ id: stop.id, name: stop.name });
        core.act(stop.id);
        core.step();
        const sent = taken(core).slice(before);
        if (sent.length !== [core].length || sent[0]!.type !== 'pick' || (sent[0] as { position: number }).position !== opened) found.push(`${where}, the stop ${stop.id}: ${opened} was open and confirm sent ${JSON.stringify(sent)}`);
      }
    }
    expect(walked).toBeGreaterThan(0);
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

describe('the choice a player opened is kept: through a turn of the window with its Pause and Resume and back, through the player\'s own Pause, and through a change of the Text size (LR515 (h))', () => {
  /** The screen that stands over a turn, the control that goes on, and the player's own Pause (src/app/core.ts). */
  const PAUSED = 'pause';
  const RESUME = 'run.pause.resume';
  const PAUSE = 'pause';
  /** The steps of the rest after a window is turned in a ride (LR515 (h)), and one over. */
  const rest = (): number => Math.round(windowRestS() * stepHz()) + [stepHz].length;
  /** The window turned and rested, Pause seen, Resume pressed, the hand's screen standing again. */
  function turn(core: Core, to: string, where: string): void {
    const screen = core.screen().id;
    core.setWindow(windowOf(to));
    for (let n = 0; n < rest(); n++) core.step();
    expect(core.screen().id, `${where}: Pause stands over the turn`).toBe(PAUSED);
    expect(core.act(RESUME), `${where}: Resume is taken`).not.toBe('none');
    core.step();
    expect(core.screen().id, `${where}: the hand's screen stands again`).toBe(screen);
  }
  /**
   * O3188 (game-plan/GAME-PLAN-exact-rules.md l.123, H3: "with fresh input guard"): a hand that stood open under a
   * Pause is guarded anew where the Pause closes, so a finger's rest is taken again only once the gate has come to
   * the hand's `inputFrom` (tests/app/helpers.ts `toHand` walks an opening's guard the same way). Nothing is pressed
   * on the way.
   */
  function pastGuard(core: Core): void {
    const overlay = core.state()!.run.overlay!;
    while (core.state()!.run.gateTick < overlay.inputFrom) core.step();
  }
  /** The picture's items and controls, as words. */
  const picture = (core: Core): { items: string; controls: string } => { const p = composed(core); return { items: JSON.stringify(p.items), controls: JSON.stringify(p.controls) }; };
  /** True where the file of the hand on the screen is one open. */
  const oneOpenNow = (core: Core, scale: number): boolean => { const elements = carriedOf(core, scale).elements; return besideOf(elements) !== undefined || laysClosed(elements); };
  /** A core at a one open shape with its last choice opened by a tap; the place opened and the hand's cards as words. */
  function opened(shape: Shape, where: string): { core: Core; place: number; cards: string } {
    const core = open(shape.window, shape.scale);
    const place = handOf(core).length - [core].length;
    const sent = tap(core, cardControls(core)[place]!, where);
    expect(sent, `${where}: the tap that opens sends nothing`).toEqual([]);
    expect(openAt(core, shape.scale), `${where}: the choice tapped is open before anything moves`).toBe(place);
    return { core, place, cards: JSON.stringify(handOf(core)) };
  }
  /** What is found wrong of the open choice where the form on the screen is one open: the app's word, and where a pane is laid the rim and the pane's card. */
  function wrongOpen(core: Core, scale: number, place: number): string[] {
    const found: string[] = [];
    if (saidOpen(core) !== place) found.push(`the app says ${saidOpen(core)} open`);
    if (!hasPane(core, scale)) return found;
    const now = laid(core, scale);
    if (now.rim !== place) found.push(`the rim is on row ${now.rim}`);
    if (nameSaid(now.pane) === undefined || nameSaid(now.pane) !== nameSaid(now.list[place])) found.push(`the pane says ${nameSaid(now.pane)}, the row ${nameSaid(now.list[place])}`);
    return found;
  }
  const picked = (sent: InputEvent[], at: number): boolean => sent.length === [at].length && sent[0]!.type === 'pick' && (sent[0] as { position: number }).position === at;

  it('a turn of the window: the choice opened stays the open one in a window that is one open too, a window of whole cards shows what a ride that opened nothing shows there, nothing is sent, and turned back the choice is open again and one tap takes it', () => {
    const found: string[] = [];
    let oneOpen = 0;
    let whole = 0;
    for (const shape of forms().open) for (const to of windows().filter((name) => name !== shape.window)) {
      const where = `${said(shape)}, turned to ${to}`;
      const { core, place, cards } = opened(shape, where);
      const before = taken(core).length;

      turn(core, to, where);
      expect(JSON.stringify(handOf(core)), `${where}: the same hand`).toBe(cards);
      expect(taken(core).length, `${where}: the ride was sent nothing`).toBe(before);
      if (oneOpenNow(core, shape.scale)) {
        for (const wrong of wrongOpen(core, shape.scale, place)) found.push(`${where}: ${wrong}`);
        oneOpen += 1;
      } else {
        if (saidOpen(core) !== null) found.push(`${where}: where every card is whole the app says ${saidOpen(core)} open`);
        // The same road with nothing opened: the first hand at the first window, turned the same way.
        const bare = open(shape.window, shape.scale);
        turn(bare, to, `${where}, nothing opened`);
        const now = picture(core);
        const fresh = picture(bare);
        if (now.items !== fresh.items) found.push(`${where}: the picture's items are not those of a ride that opened nothing`);
        if (now.controls !== fresh.controls) found.push(`${where}: the picture's controls are not those of a ride that opened nothing`);
        whole += 1;
      }

      turn(core, shape.window, `${where} and back`);
      expect(JSON.stringify(handOf(core)), `${where} and back: the same hand`).toBe(cards);
      expect(taken(core).length, `${where} and back: the ride was sent nothing`).toBe(before);
      const back = wrongOpen(core, shape.scale, place);
      for (const wrong of back) found.push(`${where} and back: ${wrong}`);
      if (back.length > 0) continue;
      pastGuard(core);
      const sent = tap(core, cardControls(core)[place]!, where);
      if (!picked(sent, place)) found.push(`${where} and back: one tap on the open choice sent ${JSON.stringify(sent)}`);
    }
    expect(oneOpen, 'turns into a window that is one open').toBeGreaterThan(0);
    expect(whole, 'turns into a window of whole cards').toBeGreaterThan(0);
    expect(found, found.join('\n')).toEqual([]);
  });

  it('a choice is said open at once, before the page steps: by the tap that opens it and by the focus told on it; and with the hand taken and gone the app says none open', () => {
    for (const shape of forms().open) {
      const where = said(shape);
      const core = open(shape.window, shape.scale);
      const last = handOf(core).length - [core].length;
      const row = cardControls(core)[last]!;
      expect(core.handRest({ id: row.id, name: row.name }), where).toBe(true);
      expect(core.handLift(), where).toBe('tap');
      expect(core.act(row.id), where).toBe('screen');
      expect(saidOpen(core), `${where}: after the tap, no step`).toBe(last);
      const focused = open(shape.window, shape.scale);
      focused.handFocus({ id: row.id, name: row.name });
      expect(saidOpen(focused), `${where}: after the focus, no step`).toBe(last);
      // The open choice taken: the hand goes, and with no cards laid nothing is open.
      expect(picked(tap(core, cardControls(core)[last]!, where), last), `${where}: the open choice is taken`).toBe(true);
      for (let n = 0; n < handLimit() && (handOf(core).length > 0 || (core.ui().handMoment ?? null) !== null); n++) core.step();
      expect([handOf(core).length, core.ui().handMoment ?? null], `${where}: the hand is gone`).toEqual([[].length, null]);
      expect(saidOpen(core), `${where}: with no hand laid`).toBe(null);
    }
  });

  it('the player\'s own Pause and Resume under a hand: the choice opened is the open one after it, nothing is sent, and one tap takes it', () => {
    const found: string[] = [];
    for (const shape of forms().open) {
      const where = said(shape);
      const { core, place, cards } = opened(shape, where);
      const before = taken(core).length;
      const screen = core.screen().id;
      expect(core.act(PAUSE), `${where}: Pause is taken`).not.toBe('none');
      core.step();
      expect(core.screen().id, `${where}: Pause stands`).toBe(PAUSED);
      expect(core.act(RESUME), `${where}: Resume is taken`).not.toBe('none');
      core.step();
      expect(core.screen().id, `${where}: the hand's screen stands again`).toBe(screen);
      expect(JSON.stringify(handOf(core)), `${where}: the same hand`).toBe(cards);
      expect(taken(core).length, `${where}: the ride was sent nothing`).toBe(before);
      const wrong = wrongOpen(core, shape.scale, place);
      for (const line of wrong) found.push(`${where}, after Pause and Resume: ${line}`);
      if (wrong.length > 0) continue;
      pastGuard(core);
      const sent = tap(core, cardControls(core)[place]!, where);
      if (!picked(sent, place)) found.push(`${where}, after Pause and Resume: one tap on the open choice sent ${JSON.stringify(sent)}`);
    }
    expect(found, found.join('\n')).toEqual([]);
  });

  it('a change of the Text size under a hand (a working pick, the plan gives no line): after the page\'s step the choice opened is the open one where the new size is one open, and the app says none open where it is whole; nothing is sent; changed back, the choice is open again and one tap takes it', () => {
    const found: string[] = [];
    let oneOpen = 0;
    let whole = 0;
    for (const shape of forms().open) for (const scale of textScales().filter((other) => other !== shape.scale)) {
      const where = `${said(shape)}, the Text size changed to ${pctOf(scale)}`;
      const { core, place, cards } = opened(shape, where);
      const before = taken(core).length;

      core.setTextSize(pctOf(scale));
      core.step();
      const open = oneOpenNow(core, scale);
      expect(JSON.stringify(handOf(core)), `${where}: the same hand`).toBe(cards);
      expect(taken(core).length, `${where}: the ride was sent nothing`).toBe(before);
      if (open) { for (const wrong of wrongOpen(core, scale, place)) found.push(`${where}: ${wrong}`); oneOpen += 1; }
      else { if (saidOpen(core) !== null) found.push(`${where}: where every card is whole the app says ${saidOpen(core)} open`); whole += 1; }

      core.setTextSize(pctOf(shape.scale));
      core.step();
      expect(taken(core).length, `${where} and back: the ride was sent nothing`).toBe(before);
      const back = wrongOpen(core, shape.scale, place);
      for (const wrong of back) found.push(`${where} and back: ${wrong}`);
      if (back.length > 0) continue;
      const sent = tap(core, cardControls(core)[place]!, where);
      if (!picked(sent, place)) found.push(`${where} and back: one tap on the open choice sent ${JSON.stringify(sent)}`);
    }
    expect(oneOpen, 'changes to a Text size that is one open').toBeGreaterThan(0);
    expect(whole, 'changes to a Text size of whole cards').toBeGreaterThan(0);
    expect(found, found.join('\n')).toEqual([]);
  });
});

// THE MIXED ORDER: A FINGER OPENS A CHOICE, THEN THE KEYS OR A CONTROLLER (the keeper's row O2996; the lead's
// cm201 (2) of Dec 10, 2026, 11:56 PM MT: "THE MIXED ORDER IS RULED (fr4r188): after a finger opened a choice,
// the first confirm of keys or controller takes nothing and shows the ring; the next one takes. Floor reader 4
// builds it for the chest ...; the Level up hand is yours by the same rule, a failing test first, agreed with
// him so the two read alike"). The form is floor reader 4's tests/app/closed-choice-mixed.test.ts (row O2995).
// THE HAND AS BUILT, MEASURED before the cure: a finger's tap on a closed choice opens it; the page's ring is
// not told of it (src/app/inputs/intents.ts `Focus.press` keeps a pointer's press for the way back alone), so
// the confirm lands on the screen's first control that takes a press, the first choice; the page asks the core
// whether that control is a card of a hand by telling it the focus (src/app/game.ts `liftCard`, `onHandCard`),
// the focus told opens the first choice, and at the lift of the key the first choice is taken: a choice that
// stood closed when the press began, and not the one the player had opened.
// HOW IT IS SAID: the devices are the page's (`keyIntent`, `PadReader.read`, `takeIntent`, the page's own
// `Focus`); the page's lines are followed by hand and each is named beside its step. No page is opened.
/** A controller with the buttons named held down and its sticks at rest. */
const padWith = (down: readonly number[]): PadLike => ({ connected: true, axes: [], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + [down].length }, (_, i) => ({ pressed: down.includes(i) })) });
const each = (intent: Intent | null): Intent[] => (intent === null ? [] : [intent]);
/** The intents of one fresh press of a controller's button (off the ride, on a screen with no tabs). */
const fresh = (button: number): Intent[] => new PadReader().read(padWith([button]), false, false).intents;
/** The ground of the keys on a hand (src/app/inputs/keyboard.ts `KeyGround`). */
const ON_HAND = 'hand';
/** The first place of a hand. */
const FIRST = 0;
/** How a card is pressed, before its place (src/app/game.ts `cardOf`). */
const CARD_PLACE = 'card:';
const DEVICES: { name: string; confirm: () => Intent[]; walk: () => Intent[] }[] = [
  { name: 'the keys', confirm: () => each(keyIntent('Enter', ON_HAND)), walk: () => each(keyIntent('ArrowDown', ON_HAND)) },
  { name: 'a controller', confirm: () => fresh(PAD.a), walk: () => fresh(PAD.down) },
];
/** A picture under a finger: the page tells the core no focus (src/app/game.ts `tellHandFocus`: "A finger has no focus"), and a step is taken. */
function fingerPicture(core: Core): void {
  core.handFocus(null);
  core.step();
}
/**
 * A picture with the keys or a controller leading: the page tells the core the control its ring is drawn on
 * (`tellHandFocus`, by `focus.peek`), and a step is taken. Says the place of the choice the ring stands on, or
 * null where it stands on no choice.
 */
function ringPicture(core: Core, focus: Focus): number | null {
  const list = composed(core).controls;
  const id = focus.peek(core.screen(), list);
  const on = list.find((c) => c.id === id);
  core.handFocus(on === undefined ? null : { id: on.id, name: on.name });
  core.step();
  const place = cardControls(core).findIndex((c) => c.id === id);
  return place < 0 ? null : place;
}
/**
 * One press and its lift, as the page takes them (src/app/game.ts `onKeyDown` and `pollPad`, both by
 * `liftCard`; `liftOf`): the control the press lands on (the ring's for a confirm, the card of its number for
 * a number key) is asked of the core as a card of a hand (`onHandCard`: the focus told, the core's fact read
 * back); a card of a hand waits for the lift, a picture later, where it is asked again and acted; anything
 * else is taken at once (`intent`, `takeIntent`). The step after it is taken.
 */
function pressed(core: Core, focus: Focus, intents: Intent[]): void {
  expect(intents.length, 'the press is an intent').toBeGreaterThan(0);
  for (const intent of intents) {
    const list = composed(core).controls;
    const id = intent.kind === 'confirm' ? focus.peek(core.screen(), list) : intent.kind === 'quick' ? `${CARD_PLACE}${intent.position}` : null;
    const on = list.find((c) => c.id === id && c.enabled && !c.unseen);
    const isCard = (): boolean => {
      core.handFocus({ id: on!.id, name: on!.name });
      const fact = core.ui().handFocus ?? null;
      return fact !== null && 'card' in fact;
    };
    if (on !== undefined && isCard()) {
      ringPicture(core, focus);
      if (isCard()) { focus.press(core.screen(), on.id); core.act(on.id); }
    } else {
      takeIntent(core, focus, composed(core).controls, intent);
    }
  }
  core.step();
}
/** The hand at rest with a closed choice opened by a finger, as the page sends it: the last choice. Says its place. */
function fingerOpens(core: Core, focus: Focus, where: string): number {
  const last = handOf(core).length - [core].length;
  fingerPicture(core);
  const row = cardControls(core)[last]!;
  focus.press(core.screen(), row.id);
  expect(tap(core, row, where), `${where}: the finger's tap sent nothing`).toEqual([]);
  fingerPicture(core);
  expect(saidOpen(core), `${where}: the choice the finger tapped is the one open`).toBe(last);
  return last;
}
const pickOf = (sent: InputEvent[]): number | null => (sent.length === [sent].length && sent[0]!.type === 'pick' ? (sent[0] as { position: number }).position : null);

describe.each(DEVICES)('a finger opens another choice of the hand, then $name (row O2996, the lead\'s cm201 (2))', ({ confirm, walk }) => {
  it('the first confirm takes nothing and shows the ring on the one open choice; the next confirm takes that choice', () => {
    let seen = 0;
    for (const shape of forms().open) {
      const core = open(shape.window, shape.scale);
      const where = said(shape);
      const focus = new Focus();
      const hand = JSON.stringify(handOf(core));
      fingerOpens(core, focus, where);
      const before = taken(core).length;

      pressed(core, focus, confirm());
      expect(taken(core).slice(before), `${where}: the first confirm sent the ride nothing`).toEqual([]);
      expect(JSON.stringify(handOf(core)), `${where}: the same hand stands`).toBe(hand);
      const ring = ringPicture(core, focus);
      expect(ring, `${where}: the ring stands on a choice`).not.toBeNull();
      expect(saidOpen(core), `${where}: the choice the ring stands on is the one open`).toBe(ring);
      if (hasPane(core, shape.scale)) expect(laid(core, shape.scale).rim, `${where}: the rim is on the ring's row`).toBe(ring);
      expect(taken(core).slice(before), `${where}: the picture sent nothing`).toEqual([]);

      pressed(core, focus, confirm());
      expect(pickOf(taken(core).slice(before)), `${where}: the next confirm takes the choice the ring stands on`).toBe(ring);
      seen += 1;
    }
    expect(seen, 'forms that are one open').toBeGreaterThan(0);
  });

  it('the keys\' own way stays: after the finger, a move of the focus opens the choice the ring comes to, and one confirm a picture later takes it', () => {
    let seen = 0;
    for (const shape of forms().open) {
      const core = open(shape.window, shape.scale);
      const where = said(shape);
      const focus = new Focus();
      fingerOpens(core, focus, where);
      const before = taken(core).length;

      for (const intent of walk()) expect(takeIntent(core, focus, composed(core).controls, intent), `${where}: the focus moves`).toBe('screen');
      const ring = ringPicture(core, focus);
      expect(ring, `${where}: the ring stands on a choice`).not.toBeNull();
      expect(saidOpen(core), `${where}: the choice the ring came to is the one open`).toBe(ring);
      expect(taken(core).slice(before), `${where}: the move sent nothing`).toEqual([]);

      pressed(core, focus, confirm());
      expect(pickOf(taken(core).slice(before)), `${where}: one confirm takes the choice the ring stands on`).toBe(ring);
      seen += 1;
    }
    expect(seen, 'forms that are one open').toBeGreaterThan(0);
  });

  it('with no finger before it the device takes as it did: one confirm takes the first choice as the hand arrives, and after a move of the focus one confirm takes the choice the ring came to, the focus said at once', () => {
    let seen = 0;
    for (const shape of forms().open) {
      const first = open(shape.window, shape.scale);
      const where = said(shape);
      const lands = new Focus();
      expect(ringPicture(first, lands), `${where}: the ring lands on the first choice`).toBe(FIRST);
      pressed(first, lands, confirm());
      expect(pickOf(taken(first)), `${where}: one confirm takes the first choice`).toBe(FIRST);

      const core = open(shape.window, shape.scale);
      const focus = new Focus();
      ringPicture(core, focus);
      for (const intent of walk()) expect(takeIntent(core, focus, composed(core).controls, intent), `${where}: the focus moves`).toBe('screen');
      // The focus told at the picture after the move is said by the app at that telling: no picture without it.
      const list = composed(core).controls;
      const on = list.find((c) => c.id === focus.peek(core.screen(), list))!;
      core.handFocus({ id: on.id, name: on.name });
      const ring = cardControls(core).findIndex((c) => c.id === on.id);
      expect(core.ui().handFocus ?? null, `${where}: the focus that moved is said at once`).toEqual({ card: ring });
      core.step();
      pressed(core, focus, confirm());
      expect(pickOf(taken(core)), `${where}: one confirm takes the choice the ring came to`).toBe(ring);
      seen += 1;
    }
    expect(seen, 'forms that are one open').toBeGreaterThan(0);
  });
});

describe('the mixed order\'s mark: what tells no focus takes as before, and a step of the page spends it (the scaffold builder\'s bounds of Dec 10, 2026, 11:33 PM MT)', () => {
  it('after a finger opened a choice, a card acted bare with no focus told is taken at once, whichever card', () => {
    let seen = 0;
    for (const shape of forms().open) {
      const count = handOf(open(shape.window, shape.scale)).length;
      for (let at = 0; at < count; at++) {
        const core = open(shape.window, shape.scale);
        const where = `${said(shape)}, row ${at}`;
        fingerOpens(core, new Focus(), where);
        const before = taken(core).length;
        core.act(cardControls(core)[at]!.id);
        core.step();
        expect(pickOf(taken(core).slice(before)), `${where}: acted bare, it is taken`).toBe(at);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('a step of the page spends the mark: after a finger the focus told on the first choice, a step, and that choice acted with no focus told again is taken', () => {
    let seen = 0;
    for (const shape of forms().open) {
      const core = open(shape.window, shape.scale);
      const where = said(shape);
      fingerOpens(core, new Focus(), where);
      const before = taken(core).length;
      const row = cardControls(core)[FIRST]!;
      core.handFocus({ id: row.id, name: row.name });
      core.step();
      core.act(row.id);
      core.step();
      expect(pickOf(taken(core).slice(before)), `${where}: a step later the choice is taken`).toBe(FIRST);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  });

  // THE SCAFFOLD BUILDER'S BOUNDS of Dec 11, 2026, 1:13 AM MT, (3): "At that ONE telling the fact is SET null,
  // never left as it stood (a tool's fact left standing would paint the strip on the wrong control); the very
  // next telling on the same card says the true fact. One test: tell twice, the second gives { card }."
  // PICK, said to the app's builder (his (4)): the page tells the focus before the steps of every picture
  // (src/app/game.ts `tellHandFocus`), so a mouse that comes over another choice, or a key's move to one,
  // after a finger opened a choice, paints ONE picture with that choice open and no strip of the focus.
  it('the focus told on another choice after a finger: at that one telling the choice opens and the fact of the focus is null, a tool\'s fact gone with it; told again on the same card the fact is that card', () => {
    let seen = 0;
    for (const shape of forms().open) {
      for (const tooled of [false, true]) {
        const core = open(shape.window, shape.scale);
        const where = `${said(shape)}${tooled ? ', a tool\'s focus told first' : ''}`;
        fingerOpens(core, new Focus(), where);
        const fact = (): unknown => core.ui().handFocus ?? null;
        expect(fact(), `${where}: under the finger no focus is said`).toBeNull();
        if (tooled) {
          const tool = composed(core).controls.find((c) => c.id === PICK_STEPS[FIRST].tool);
          expect(tool, `${where}: the tool ${PICK_STEPS[FIRST].tool}`).toBeDefined();
          core.handFocus({ id: tool!.id, name: tool!.name });
          expect(fact(), `${where}: the tool's focus is said`).toEqual({ tool: tool!.name });
        }
        const row = cardControls(core)[FIRST]!;
        core.handFocus({ id: row.id, name: row.name });
        expect(saidOpen(core), `${where}: the choice the focus came to is open`).toBe(FIRST);
        expect(fact(), `${where}: at that one telling no focus is said`).toBeNull();
        core.handFocus({ id: row.id, name: row.name });
        expect(fact(), `${where}: told again, the card has the focus`).toEqual({ card: FIRST });
        expect(taken(core), `${where}: a focus told takes nothing`).toEqual([]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('a finger is never held back: after a finger opened a choice and the focus came to another, a finger\'s tap on that open choice at the same step of the page takes it (ruling 10: "a tap on the open one takes it")', () => {
    let seen = 0;
    for (const shape of forms().open) {
      const core = open(shape.window, shape.scale);
      const where = said(shape);
      fingerOpens(core, new Focus(), where);
      const before = taken(core).length;
      const row = cardControls(core)[FIRST]!;
      core.handFocus({ id: row.id, name: row.name });
      expect(saidOpen(core), `${where}: the choice the focus came to is open`).toBe(FIRST);
      expect(pickOf(tap(core, cardControls(core)[FIRST]!, where)), `${where}: the tap takes the open choice`).toBe(FIRST);
      expect(taken(core).length - before, `${where}: one choice`).toBe([core].length);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  });

  // PICK (the ruling names "the first confirm of keys or controller"; a number key names its card itself,
  // game-plan/GAME-PLAN-settings.md l.276 to l.295, and no line says what it does after a finger): the core
  // cannot tell a number key's press from a confirm's (both tell it the focus of a card), so the number key
  // is held to the same rule. Marked in src/app/core.ts `handFocus`.
  it('PICK, a number key after a finger is held to the same rule: its first press takes nothing and the ring is shown on the one open choice; pressed again it takes its card', () => {
    let seen = 0;
    for (const shape of forms().open) {
      const core = open(shape.window, shape.scale);
      const where = said(shape);
      const focus = new Focus();
      const last = fingerOpens(core, focus, where);
      const before = taken(core).length;
      // A choice that stands closed and is not the first: the one before the finger's, where there is one.
      const position = last - [core].length;
      if (position <= FIRST) continue;
      const number: Intent = { kind: 'quick', position };

      pressed(core, focus, [number]);
      expect(taken(core).slice(before), `${where}: the first press of the number sent the ride nothing`).toEqual([]);
      const ring = ringPicture(core, focus);
      expect(ring, `${where}: the ring stands on a choice`).not.toBeNull();
      expect(ringPicture(core, focus), `${where}: and stays`).toBe(ring);
      expect(saidOpen(core), `${where}: the choice the ring stands on is the one open`).toBe(ring);

      pressed(core, focus, [number]);
      expect(pickOf(taken(core).slice(before)), `${where}: pressed again, the number takes its card`).toBe(position);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  });
});
