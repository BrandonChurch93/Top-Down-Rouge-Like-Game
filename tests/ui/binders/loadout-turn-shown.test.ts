// THE LOADOUT SHOWS ITS FIGURE TURNED WHEN AN ARROW IS PRESSED (the keeper's row of rev 278, thing (d): "the
// Loadout shows no turned figure", seen by the second screens helper, Dec 10, 2026; what the keeper's row O72
// leaves over: "Turn left and Turn right take the press and turn nothing").
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. The Loadout, the rider on the plinth, the two curved gold arrows
// beside it. A press on either arrow is taken (the screen stays, the view holds the turn) and the Loadout is
// drawn as before: the same pieces in the same places, the figure's picture among them. On the Store the same
// press draws the figure another way (its stand-in of a turned figure, the art of a turn being owed).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.249: "Drag horizontally on the preview plinth in Store, Outfitter,
// Loadout or Stable to turn the mount, or tap the two curved gold arrows beside the plinth to step 45 deg per
// tap." l.295, the row of the bindings by screen: "Store, Outfitter, Loadout, Stable | Turn the plinth".
// game-plan/SCREENS-menus.md l.529: "In Store, Outfitter, Loadout and Stable, horizontal drag turns the plinth
// and the curved gold arrows step 45° per tap". No line excepts the Loadout.
//
// WHAT MAIN DOES (READ in src/ui/binders/loadout.ts, the words over `show`: "NOT SHOWN: the turn (no file of the
// Loadout is composed with a turned figure)"; `press` steps the view's turn by ./g2/turn, held by
// tests/ui/binders/loadout-road.test.ts l.155): the turn is kept and nothing reads it.
//
// THE CLAUSES ask what is drawn: the pieces the composer lays of a file of the Loadout bound with a view at its
// front and with the same view one press turned. They ask that the two differ, as the Store's do by the same
// reading, and name no way of showing a turn: a stand-in, a picture of the turned figure, or the painter's own
// turn of it is the cure's. No word or number of the game is typed here: the step is the data's.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { planTable } from '../../../src/data/index';
import type { BindContext, Binder } from '../../../src/ui/bind';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { TURN, turnOf, turnStepDeg, turnedOn } from '../../../src/ui/binders/g2/turn';
import * as loadout from '../../../src/ui/binders/loadout';
import * as store from '../../../src/ui/binders/store';
import { carried, composedOf, contextOf, pressable, storeOn, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name: each reads the carried files (tests/ui/binders/g2-kit.ts).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const NONE = [].length;
const ARROWS = [TURN.left, TURN.right] as const;
const LOADOUT = carried(loadout.screens[0]);
const STORE = carried(store.screens[0]);
/** The front: the turn of a view that names none. */
const FRONT = turnOf({});
/** What the composer draws of a file bound with a view, as one string: every piece, its place, its picture, its words. */
function drawn(bind: Binder, screen: string, files: Carried[], of: Carried, view: unknown): string {
  const sibling = (moment: string): LayoutFile | null => files.find((f) => f.moment === moment && f.family === of.family && f.size === of.size)?.file ?? null;
  const elements: LayoutElement[] = structuredClone(of.file.elements);
  bind(elements, { ...contextOf(screen, of, elements, view), sibling } as BindContext);
  return JSON.stringify(composedOf(of.file, elements));
}
/** The files of a list on which both arrows take a press. */
const turning = (files: Carried[]): Carried[] => files.filter((c) => ARROWS.every((arrow) => pressable(c.file).includes(arrow)));

describe('the turn of the figure on the Loadout (GAME-PLAN-settings.md l.249, l.295; SCREENS-menus.md l.529)', () => {
  beforeAll(async () => { await widths(); });

  it('kept: the plan\'s row of the plinth names the Loadout among the screens whose figure turns', () => {
    const rows = planTable('GAME-PLAN-settings').tables.flatMap((t) => t.rows).filter((r) => r.some((cell) => /turn the plinth/i.test(cell)));
    expect(rows).toHaveLength([rows].length);
    for (const screen of [loadout.screens[0], store.screens[0]]) expect(rows[NONE]!.some((cell) => cell.toLowerCase().split(/[^a-z]+/).includes(screen)), screen).toBe(true);
  });

  it('kept: the two arrows take a press on every file of the Loadout, and a press turns the view one step and stays', () => {
    expect(LOADOUT.length).toBeGreaterThan(NONE);
    expect(turning(LOADOUT).map((c) => c.name)).toEqual(LOADOUT.map((c) => c.name));
    const front = loadout.viewOf(emptyKept());
    expect(turnOf(front)).toBe(FRONT);
    expect(loadout.press(front, TURN.right)).toEqual({ kind: 'stay', view: { ...front, turn: FRONT + turnStepDeg() } });
    expect(turnOf(loadout.press(front, TURN.left)!.view)).not.toBe(FRONT);
  });

  it('kept: by the same reading the Store draws a figure one press turned another way than at its front, on every file whose arrows take a press', () => {
    // A file that is itself the composed moment of a turn is left out: its front is another file's.
    const files = turning(STORE).filter((c) => !turnedOn(c.file.elements));
    expect(files.length).toBeGreaterThan(NONE);
    const same: string[] = [];
    for (const c of files) {
      const front: store.StoreView = { ...storeOn(c.file.elements), turn: FRONT };
      const right = store.press(front, TURN.right)!.view;
      expect(turnOf(right), c.name).toBe(FRONT + turnStepDeg());
      if (drawn(store.bind, store.screens[0], STORE, c, right) === drawn(store.bind, store.screens[0], STORE, c, front)) same.push(c.name);
    }
    expect(same).toEqual([]);
  });

  it('the Loadout draws a figure one press turned another way than at its front, on every file whose arrows take a press', () => {
    const files = turning(LOADOUT);
    expect(files.length).toBeGreaterThan(NONE);
    const front = loadout.viewOf(emptyKept());
    const same: string[] = [];
    for (const arrow of ARROWS) {
      const turned = loadout.press(front, arrow)!.view;
      for (const c of files) if (drawn(loadout.bind, loadout.screens[0], LOADOUT, c, turned) === drawn(loadout.bind, loadout.screens[0], LOADOUT, c, front)) same.push(`${c.name}, ${arrow}`);
    }
    expect(same).toEqual([]);
  });

  it('kept: the Loadout at its front is drawn the same whether the view names the front or names no turn', () => {
    const front = loadout.viewOf(emptyKept());
    for (const c of LOADOUT) expect(drawn(loadout.bind, loadout.screens[0], LOADOUT, c, { ...front, turn: FRONT }), c.name).toBe(drawn(loadout.bind, loadout.screens[0], LOADOUT, c, front));
  });
});
