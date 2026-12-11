// A TURN OF THE WINDOW OVER THE CHEST'S CHOICE WITH ANOTHER CHOICE OPENED (row O2926, beside row O2949).
//
// THE RULE, game-plan/rulings/LR515.md (h): "the game's own Pause shows in the new layout and the player
// resumes ... No restart, no lost run, and nothing lost on an open hand or prompt: an open page is laid again
// in the new family at the same moment and focus." The choice a player opened where one choice stands open is
// a thing of that prompt (the lead's ruling of Dec 10, 2026, 8:06 PM MT: "a tap on a closed choice opens it, a
// tap on the open one takes it"): a turn must not shut it and must not answer the chest.
//
// HELD HERE, on the page's core, for every cell that shows one open, turned to each other window of the
// showcase at the same Text size (a setting, which a turn does not move), and turned back:
//  - Pause stands over the turn; after Resume the chest asks the same choices and the ride was sent nothing;
//  - in a window that shows one open too, the choice opened is the open one: its lines are drawn, the first
//    choice's are not;
//  - in a window that lays every choice whole, the picture is the picture of a ride that opened nothing, item
//    for item and control for control: what was opened elsewhere marks nothing there;
//  - turned back, the choice opened is the open one again, and ONE tap on it takes it.
//
// The ride, the cells and the reading of the files are tests/app/closed-choice.ts. NOT HELD HERE: where the
// keys' focus stands after the turn (row O2949: the page's own, src/app/inputs/intents.ts). No name of a window
// and no number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { windowRestS } from '../../src/app/open';
import { stepHz } from '../../src/sim/index';
import { chestOf } from '../../src/ui/binders/chest';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { CELLS, SCREEN, answers, atChoice, cardOf, cells, fileOf, said, tap, usesOf } from './closed-choice';
import { composed, windowOf } from './helpers';

/** The screen that stands over a turn, and its control that goes on (src/app/core.ts). */
const PAUSE = 'pause';
const RESUME = 'run.pause.resume';
/** The windows of the showcase, as the cells name them. */
const WINDOWS = [...new Set(CELLS.map((cell) => cell.window))];
/** The steps of the rest after a window is turned in a ride (LR515 (h)), and one over. */
const rest = (): number => Math.round(windowRestS() * stepHz()) + 1;

/** The window turned and rested, Pause seen, Resume pressed, the chest's choice standing again. */
function turn(core: Core, to: string, at: string): void {
  core.setWindow(windowOf(to));
  for (let n = 0; n < rest(); n++) core.step();
  expect(core.screen().id, `${at}: Pause stands over the turn`).toBe(PAUSE);
  expect(core.act(RESUME), `${at}: Resume is taken`).not.toBe('none');
  core.step();
  expect(core.screen().id, `${at}: the chest's choice stands again`).toBe(SCREEN);
}
/** The picture's items and controls, as words. */
const picture = (core: Core): { items: string; controls: string } => { const p = composed(core); return { items: JSON.stringify(p.items), controls: JSON.stringify(p.controls) }; };

describe('a turn of the window over the chest\'s choice with another choice opened (LR515 (h), row O2926)', () => {
  it('the choice opened stays the open one through a turn and back, nothing is sent, a window of whole choices shows what it always showed, and one tap then takes it', () => {
    let oneOpen = 0;
    let whole = 0;
    for (const { cell, closed } of cells(true)) {
      for (const to of WINDOWS.filter((name) => name !== cell.window)) {
        const at = `${cell.at}, turned to ${to}`;
        const core = atChoice(cell.window, cell.scale, cell.lot);
        const choices = [...chestOf(core.state()!)!.choices];
        const place = closed.find((p) => cardOf(core, p) !== null)!;
        tap(core, cardOf(core, place)!);
        expect(said(core, usesOf(core, place)).length, `${at}: the choice tapped is open before the turn`).toBeGreaterThan(0);

        turn(core, to, at);
        expect(chestOf(core.state()!)?.stage, `${at}: the chest still asks`).toBe('choice');
        expect(chestOf(core.state()!)!.choices, `${at}: the same choices`).toEqual(choices);
        expect(answers(core), `${at}: the ride was sent nothing`).toEqual([]);
        if (fileOf(core, cell.scale).closed.length > 0) {
          expect(said(core, usesOf(core, place)).length, `${at}: the lines of the choice opened are drawn`).toBeGreaterThan(0);
          expect(said(core, usesOf(core, 0)), `${at}: the lines of the first choice are not`).toHaveLength(0);
          oneOpen += 1;
        } else {
          const fresh = picture(atChoice(to, cell.scale, cell.lot));
          const now = picture(core);
          expect(now.items === fresh.items, `${at}: the picture's items are those of a ride that opened nothing`).toBe(true);
          expect(now.controls === fresh.controls, `${at}: the picture's controls are those of a ride that opened nothing`).toBe(true);
          whole += 1;
        }

        turn(core, cell.window, `${at} and back`);
        expect(answers(core), `${at} and back: the ride was sent nothing`).toEqual([]);
        expect(said(core, usesOf(core, place)).length, `${at} and back: the lines of the choice opened are drawn`).toBeGreaterThan(0);
        expect(said(core, usesOf(core, 0)), `${at} and back: the lines of the first choice are not`).toHaveLength(0);
        tap(core, cardOf(core, place)!);
        expect(answers(core), `${at} and back: one tap on the open choice takes it`).toEqual([choices[place]]);
      }
    }
    expect(oneOpen, 'turns into a window that shows one open').toBeGreaterThan(0);
    expect(whole, 'turns into a window of whole choices').toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
