// A PRESS ON THE WHOLE CHOICE OF A LEVEL UP TAKES IT (the keeper's row O2804 of rev 258, Dec 10, 2026; the thing
// STATED by the sound's builder, read and not run; this file by floor reader 3, a failing test alone).
//
// THE RULE, research/round7/compose/look/level_up/RULES.md l.87 (ruling 10): "past the order, the hand is shown
// one open ... A tap on a closed choice opens it; a tap on the open one takes it (in a pick step: picks it)";
// l.74: on the iPad at 150% "the three closed choices stacked at the left ..., the choice in focus whole at the
// right".
//
// WHAT IS: a file of the hand on the iPad at the largest Text lays the choice in focus a second time, whole,
// right of its list, as one more row named as a card (src/ui/layouts/level_up/hand_standard_ipad_t150.json).
// A control named as a card is pressed by its place among the cards (src/ui/compose.ts `controlId`), so the
// whole choice's id is one past the hand's last card, and the core answers a card past the hand with nothing
// (src/app/core.ts, the hand's cards: `position >= overlay.cards.length`).
//
// HELD HERE, on a hand of a real ride, open and taking presses, the iPad at the largest Text, nothing of a
// focus told, the page counting the hand's moment and not:
//   the whole choice is pressed and the press is taken by the core as the pick of the row it says again (the
//   file names the two alike): one input of the ride, a pick, at that row's place in the hand.
// THE CONTROL PRESSED is the page's own where the page shows the whole choice: the live control under a finger
// in the middle of the whole choice's place, found as the page finds it. Where the page shows none there (the
// whole choice not shown at all is the row O2768's, not this one's), it is the control the file lays for the
// whole choice, by the id the page's composing gives it. So the test asks nothing of how the cure is made: a
// core that takes the id past the hand, or a whole choice that is given the id of its row, both hold it.
// NOT HELD HERE: the tap on a closed choice that opens it, the pick steps of Hold and Banish, the phones'
// pane. No number of the game is typed: the Text size is the last of the window rule's own, the ids are read.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { pctOf } from '../../src/ui/chest-extras';
import { compose } from '../../src/ui/compose';
import type { Control } from '../../src/ui/compose';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { SEED, composed, handLimit, layoutFile, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const WINDOW = 'ipad';
const CARD = /^card:(\d+)$/;
const HALF = 1 / 2;
/** The part of the hand's moment a page shows between a press on a card and the pick handed to the rules. */
const CHOICE = 'choice';
const PICK = 'pick';
const largest = (): number => textScales().at(-1)!;

/** The hand of a real ride on the iPad at the largest Text, open and taking presses. */
function atRest(moment: boolean): Core {
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, ...(moment ? { handMoment: true } : {}) });
  core.setTextSize(pctOf(largest()));
  core.act(RIDE);
  stepTo(core, HAND);
  while ((core.ui().handMoment ?? null) !== null ? core.ui().handMoment!.name !== 'rest' : core.state()!.run.gateTick < core.state()!.run.overlay!.inputFrom) expect(core.step()).toBe(true);
  return core;
}

/** How many cards the rules' open hand holds. */
function held(core: Core): number {
  const overlay = core.state()!.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error(`No hand is open: ${JSON.stringify(overlay)}`);
  return overlay.cards.length;
}

/** The whole choice of the hand's own file, as the page's composing lays the file: the card that lies right of every other card, and the row of the list the file names as it. */
function wholeOfFile(core: Core): { whole: Control; row: Control } {
  const screen = core.screen();
  const file = layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, largest());
  const cards = compose(file, core.layout(), { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut }).controls.filter((c) => CARD.test(c.id));
  const whole = cards.find((c) => cards.every((o) => o === c || c.drawn.x >= o.drawn.x + o.drawn.width));
  if (whole === undefined) throw new Error(`The file of ${JSON.stringify(screen)} lays no card right of its list: ${cards.map((c) => `${c.id} ${c.name}`).join(', ')}`);
  const row = cards.find((c) => c !== whole && c.name === whole.name);
  if (row === undefined) throw new Error(`The file of ${JSON.stringify(screen)} names no row of its list as its whole choice "${whole.name}"`);
  return { whole, row };
}

/** The control under a finger, as the page finds it (src/app/game.ts `controlAt`): the later in the layout wins. */
function under(core: Core, p: { x: number; y: number }): Control | null {
  const list = composed(core).controls;
  for (let i = list.length - 1; i >= 0; i--) {
    const c = list[i]!;
    if (c.enabled && !c.unseen && p.x >= c.hit.x && p.y >= c.hit.y && p.x < c.hit.x + c.hit.width && p.y < c.hit.y + c.hit.height) return c;
  }
  return null;
}

describe('a press on the whole choice of a Level Up, the iPad at the largest Text (O2804)', () => {
  it.each([true, false])('is taken as the pick of the row it says again (the moment counted: %s)', (moment) => {
    const core = atRest(moment);
    const { whole, row } = wholeOfFile(core);
    const met = under(core, { x: whole.hit.x + whole.hit.width * HALF, y: whole.hit.y + whole.hit.height * HALF });
    const said = met === null ? 'the page shows no control in its place: the id is the file\'s' : 'the control the page shows in its place';
    const id = met === null ? whole.id : met.id;
    const position = Number(CARD.exec(row.id)![1]);
    const hand = held(core);
    expect(position, 'the row the whole choice says again is a card of the hand').toBeLessThan(hand);
    const before = core.replay()!.inputs.filter((input) => input.type === PICK).length;
    expect(core.act(id), `a press on the whole choice ("${id}", ${said}; a hand of ${hand}) does nothing`).not.toBe('none');
    // A page that counts the hand's moment shows the choice before the rules are handed the pick (tests/app/hand-wiring.test.ts).
    let steps = 0;
    do { expect(core.step()).toBe(true); steps += 1; } while (core.ui().handMoment?.name === CHOICE && steps < handLimit());
    const picks = core.replay()!.inputs.filter((input) => input.type === PICK);
    expect(picks.length, 'one pick is made by the press').toBe(before + 1);
    expect(picks.at(-1)).toMatchObject({ type: PICK, position });
  });
});
