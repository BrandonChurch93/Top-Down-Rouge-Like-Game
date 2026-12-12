// BACK, WITH A TILE'S NAME OPEN ON THE RESUME PANEL, PUTS THE NAME AWAY AND THE PANEL STAYS (row O3248, found by
// floor reader 7 in a walk of the panel on the sideways phone, Dec 11, 2026).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On a phone held sideways he opens the Resume panel of a saved
// ride and asks a tile of the strip what it holds: the small plate with its name opens over the tile. He
// presses Back (Escape, B, or the phone's own Back) to put the plate away: the whole panel closes and Main
// stands, and he opens the panel a second time to do what he came for.
//
// THE RULE. game-plan/SCREENS-menus.md l.545: on the sideways phone "a tap on a tile, or the focus on it,
// shows its name in the `tooltip` part; LR500". game-plan/LEAD-RULINGS.md LR243 (3), of the `tooltip` part:
// "It closes on the next tap, or by Back, Escape or B (I4: the deepest open detail closes first)".
// game-plan/GAME-PLAN-exact-rules.md I4, l.147: "On a menu press once to close the deepest open detail
// first"; "Escape, controller B, the visible Back arrow and Android Back use the same route".
//
// THE SEAM. src/ui/road.ts, of the one control `back`: "the road gives it to the screen's reducer first (a
// panel or a pick that is open closes: a `stay` with the closed view), and where the reducer answers null the
// road returns to the opener". So what Back does with a name open is the reducer's to say
// (src/ui/binders/resume_panel.ts, `press`), as Main's reducer says it of its lock tip
// (src/ui/binders/main_menu.ts, `press`).
//
// WHAT IS HELD HERE, of the reducer alone, on the view the lists' fixture gives: for every item the ride
// carries, its name open and Back: the panel stays with the name gone, in the moment it had with none open;
// Back once more is the road's. And what Back must NOT be spent on: no name open; a tile named over the
// restart note of a boss fight, where no plate is drawn (`resumeMoment`: "a tile named there shows no name");
// a ride this build cannot read.
// NOT HELD HERE: the road itself (src/app/core.ts, `actInMenu`, READ: Back goes to the reducer first); the
// page played by a keyboard, by a controller and by the phone's own Back, which floor reader 7's
// tests/app/resume-tile-name-closes-first-at-back.test.ts holds (8fbf9707, on his line: it stands on
// tests/app/saved-page.ts and tests/app/pause-page.ts, which are no files of this tree); where the ring
// stands after the first Back; Back over the DISCARD RUN prompt.
//
// No number, name or word of the game is typed here.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { BACK } from '../../../src/app/core';
import type { SavedRun } from '../../../src/ui/binders/fixtures/account';
import { KINDS, TILE_NAME, UNREADABLE, press, resumeMoment, shownView } from '../../../src/ui/binders/resume_panel';
import type { ResumeView } from '../../../src/ui/binders/resume_panel';

const saved = shownView();
const run = saved.run as SavedRun;
/** The moments of a family that holds the plate (the sideways phone's), as far as a view with a tile named asks. */
const HELD = [TILE_NAME];
/** Every item the ride carries, weapons and relics. */
const carried = KINDS.flatMap((kind) => run[kind].map((c) => c.id));

describe('Back on the Resume panel\'s reducer (the road gives Back to the reducer first)', () => {
  it('the fixture\'s ride can be read, is saved outside a boss fight and carries an item', () => {
    expect(saved.run).not.toBe(UNREADABLE);
    expect(run.atBoss).toBe(false);
    expect(carried.length).toBeGreaterThan(0);
  });

  it('a tile\'s name open, Back: the name is put away and the panel stays, for every item the ride carries', () => {
    for (const id of carried) {
      const named: ResumeView = { ...saved, named: id };
      expect(resumeMoment(named, false, HELD), `${id}: its name is open`).toBe(TILE_NAME);
      const step = press(named, BACK);
      expect(step, `${id}: Back with the name open stays on the panel`).toEqual({ kind: 'stay', view: saved });
      expect(step!.view.named, `${id}: the name is gone`).toBeUndefined();
      expect(resumeMoment(step!.view, false, HELD), `${id}: the panel as with no name open`).toBe(resumeMoment(saved, false, HELD));
      expect(press(step!.view, BACK), `${id}: Back once more is the road's`).toBeNull();
    }
  });

  it('no name open, Back: the reducer answers nothing, and the road returns to the opener', () => {
    expect(press(saved, BACK)).toBeNull();
  });

  it('a tile named over the restart note of a boss fight shows no plate: Back is not spent on it', () => {
    for (const id of carried) {
      const atBoss: ResumeView = { ...saved, named: id, run: { ...run, atBoss: true } };
      expect(resumeMoment(atBoss, false, HELD), `${id}: no plate over the restart note`).not.toBe(TILE_NAME);
      expect(press(atBoss, BACK), id).toBeNull();
    }
  });

  it('a ride this build cannot read: Back is the road\'s', () => {
    expect(press({ ...saved, run: UNREADABLE }, BACK)).toBeNull();
  });
});
