// ONE CHOICE OPEN ON THE iPAD: A TAP ON A CLOSED CHOICE OPENS IT, AND ONLY A TAP ON THE OPEN ONE TAKES IT (the
// keeper's row O3083, Dec 11, 2026; found by floor reader 5 on the built page, measured again by floor reader 10).
//
// THE PLAN. game-plan/rulings/LR487.md, third list point 20 (f), l.213: "the hand is shown one open. ... The
// first choice is open when the hand arrives. A tap on a closed choice opens it; a tap on the open one takes it
// (in the pick step: picks it) ... Whether a shape at a Text size is one open is fixed by the count for that
// shape and size, never by the hand: a player's tap means one thing on one device." Fourth list point 22 (d),
// l.241: "One open on a wide shape (the sideways phone at 125% and 150%, the iPad at 150%): two halves. ... Left:
// the choices closed, stacked ... Right: the choice in focus. ... The use is third list point 20 (f)'s on every
// shape. ... One open, then: both phones at 125% and 150%, the iPad at 150%, the computer never."
//
// WHAT THE PAGE DID (MEASURED by floor reader 10 on the built pages of main caf5e0f3 and of trial/t65 48134a75,
// the iPad's window by its points and its touch at 1 px a point, a finger's tap): at Text 150, where the hand's
// file lays the choice in focus whole beside the three closed rows, ONE tap on the second row took its card in
// 3 of 3 tries on each page: the app said a choice of it, the rider held it after, and no pane turned to it.
//
// HELD HERE, on the page's core, the iPad's window, at each Text size of the data:
//  - where the hand's carried file lays one choice open (the file lays a row of cards a second time, whole,
//    under the rim of its row in the list: the form of l.241), a finger's tap on a choice that is not the first
//    takes NOTHING: no pick goes to the rules and the same hand stands;
//  - and the tap after it, on the same choice (open now), takes it: one pick, of that place;
//  - where the file lays every choice open (no row laid twice), the one tap takes it, as before.
// Which Text size is one open is read from the carried file, never typed; no number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { pctOf } from '../../src/ui/chest-extras';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { textScales } from '../../src/ui/window-rule';
import { SEED, composed, handLimit, layoutFile, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const WINDOW = 'ipad';
/** The control of the hand's card of a place, as the page names it (src/app/core.ts `HAND_CARD`). */
const cardOf = (place: number): string => `card:${place}`;
/** The choice tapped: the one after the first, closed where the hand is one open. */
const SECOND = 1;

interface Row { name: string; role?: string; state?: string; children?: Row[] }
/** The rows of cards a hand's file lays, in its order. */
const cardRows = (file: { elements: Row[] }): Row[] => file.elements.filter((el) => el.role === 'row' && el.name.startsWith('card '));
/** True where the file lays one choice open: a row of cards laid a second time, under the rim of a row before it. */
const oneOpen = (file: { elements: Row[] }): boolean => {
  const rows = cardRows(file);
  return rows.some((row, i) => row.state !== undefined && rows.slice(0, i).some((before) => before.state === row.state));
};

/** The places of the picks the rules have been sent on this ride. */
const places = (core: Core): (number | undefined)[] => (core.replay()!.inputs.filter((input) => input.type === 'pick') as { position?: number }[]).map((input) => input.position);
/**
 * What a tap sent, read once it has run. The app holds a pick through the choice it shows (kit/addenda/037; the
 * fact `handMoment`, part `choice`, of `steps` steps): a choice in flight is stepped to its end by that count,
 * its own; a hand at rest is read as it stands. The places picked.
 */
function picked(core: Core): (number | undefined)[] {
  const moment = core.ui().handMoment ?? null;
  if (moment !== null && moment.name === 'choice' && moment.steps !== null) {
    for (let step = moment.step ?? 0; step <= moment.steps && places(core).length === 0; step++) expect(core.step()).toBe(true);
  }
  return places(core);
}
/** The hand of a first ride on the iPad at a Text size, open and taking presses. */
function atRest(scale: number): Core {
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, handMoment: true });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  stepTo(core, HAND);
  // The gate of the moment, or the rules' own guard where no moment is counted; no more steps than a hand may take to open.
  const shut = (): boolean => ((core.ui().handMoment ?? null) !== null ? core.ui().handMoment!.name !== 'rest' : core.state()!.run.gateTick < core.state()!.run.overlay!.inputFrom);
  for (let step = 0; step < handLimit() && shut(); step++) expect(core.step()).toBe(true);
  expect(shut(), 'the hand takes presses').toBe(false);
  return core;
}
/**
 * A finger's tap on a control of the hand, as the page hands it on: landed, lifted before the rest is whole, then
 * acted (src/app/game.ts, the pointer's lift); and the page's next step, which hands the rules what the tap sent.
 */
function tap(core: Core, id: string, pane = false): void {
  const found = pane ? paneOf(core) : composed(core).controls.find((c) => c.id === id);
  if (found === undefined) throw new Error(`The hand lays no control ${id}: ${composed(core).controls.map((c) => c.id).join(', ')}`);
  expect(core.handRest({ id: found.id, name: found.name }), `the finger on ${id} is held back`).toBe(true);
  expect(core.handLift(), `the finger lifted from ${id} at once is a tap`).toBe('tap');
  core.act(found.id);
  expect(core.step()).toBe(true);
}
/** The hand's controls pressed as a card's place, in the page's own order: the rows of the list, then the choice shown whole where one is laid. */
const cardControls = (core: Core): { id: string; name: string }[] => composed(core).controls.filter((c) => /^card:\d+$/.test(c.id));
/**
 * The pane: the control pressed as a card's place that stands after the hand's rows, one row a card (by its
 * order among them and not by its id: MEASURED, trial/t65 48134a75 names it the place after the last card, the
 * core math builder's e50e5aa2 the place of the open choice). Undefined where the hand lays none.
 */
function paneOf(core: Core): { id: string; name: string } | undefined {
  const overlay = core.state()!.run.overlay!;
  if (overlay.kind !== 'hand') throw new Error('The first overlay of the ride is no hand.');
  return cardControls(core)[overlay.cards.length];
}

describe('the hand on the iPad: one choice open where its file lays one open', () => {
  it.each(textScales().map((scale) => [pctOf(scale), scale] as const))('Text %i: a tap on the second choice', (_pct, scale) => {
    const core = atRest(scale);
    expect(core.layout().family, 'the window is the iPad\'s').toBe(WINDOW);
    const screen = core.screen();
    const file = layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, scale) as unknown as { elements: Row[] };
    const cards = core.state()!.run.overlay!;
    expect(cards.kind).toBe('hand');
    const before = JSON.stringify(cards);
    expect(places(core)).toEqual([]);
    tap(core, cardOf(SECOND));
    if (!oneOpen(file)) {
      // Every choice stands open: the tap takes it.
      expect(picked(core), 'every choice open: one tap takes the second').toEqual([SECOND]);
      return;
    }
    // One open: the second was closed. The tap opens it and takes nothing.
    expect(picked(core), 'one open: a tap on a closed choice takes nothing').toEqual([]);
    expect(core.screen().id, 'the hand stands').toBe(HAND);
    expect(JSON.stringify(core.state()!.run.overlay), 'the same hand stands').toBe(before);
    // The tap after it, on the choice now open, takes it.
    tap(core, cardOf(SECOND));
    expect(picked(core), 'a tap on the open choice takes it').toEqual([SECOND]);
  }, RIDES_LOOP_MS);

  // THE PANE (the keeper's word of Dec 11, 5:08 AM MT; his row O2923; research/round7/compose/look/level_up/
  // RULES.md l.87, ruling 10: "a tap on the open one takes it"): the choice shown whole beside the list IS the
  // open one. MEASURED by floor reader 10 on the built page of trial/t65 48134a75: the pane is a control
  // after the rows, and 4 taps on it in 2 tries took nothing.
  it.each(textScales().map((scale) => [pctOf(scale), scale] as const))('Text %i: a tap on the choice shown whole beside the list', (_pct, scale) => {
    const core = atRest(scale);
    const screen = core.screen();
    const file = layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, scale) as unknown as { elements: Row[] };
    const laid = paneOf(core) !== undefined;
    if (!oneOpen(file)) {
      // Every choice open: no choice is laid a second time, and the hand lays no control past its cards.
      expect(laid, 'every choice open: no pane').toBe(false);
      return;
    }
    expect(laid, 'one open: the choice shown whole is a control after the rows').toBe(true);
    // The second choice is opened by a tap; the pane shows it then, and a tap on the pane takes it.
    tap(core, cardOf(SECOND));
    expect(picked(core), 'one open: a tap on a closed choice takes nothing').toEqual([]);
    tap(core, 'the pane', true);
    expect(picked(core), 'a tap on the pane takes the open choice').toEqual([SECOND]);
  }, RIDES_LOOP_MS);

  it.each(textScales().map((scale) => [pctOf(scale), scale] as const))('Text %i: a tap on the pane as the hand arrives', (_pct, scale) => {
    const core = atRest(scale);
    const screen = core.screen();
    const file = layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, scale) as unknown as { elements: Row[] };
    if (!oneOpen(file)) { expect(paneOf(core), 'every choice open: no pane').toBeUndefined(); return; }
    // "The first choice is open when the hand arrives": the place the page's own first card control names.
    const first = Number(cardControls(core)[0]!.id.split(':')[1]);
    tap(core, 'the pane', true);
    expect(picked(core), 'a tap on the pane takes the first choice, open as the hand arrives').toEqual([first]);
  }, RIDES_LOOP_MS);
});
