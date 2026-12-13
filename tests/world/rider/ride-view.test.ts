// A RIDE OF MY OWN IS HANDED THE VIEW A PLAYER'S RUN IS HANDED (the lead's order of Dec 5, 2026, 1:10 AM MT: `a
// test that your tool hands the rules the same view the app hands them, by windowView, so that no ride of yours
// can again differ from a player's`). The wall ride (src/world/rider/dev/wall-ride.mjs) makes a replay that the
// game's own page draws with the real interface over it; it handed the rules {w, h, hudTop} alone, so the camera
// held the knight at the strip's foot and the page's tray lay over him: a picture no player sees, mailed as a
// fault of the game at 1:02 AM and taken back at 1:10 AM.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as levels from '../../../bots/levels-ride';
import * as bar from '../../../bots/bar-view';
import * as sim from '../../../src/sim/index';
import type { LevelId, State } from '../../../src/sim/contract/index';
import * as hudTop from '../../../src/ui/hud-top';
import * as rule from '../../../src/ui/window-rule';
import { rideViewOf } from '../../../src/world/rider/dev/ride-view.mjs';

const ROOT = path.resolve(__dirname, '../../..');
const io = { read: (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8') };
const data = sim.buildData();
const mods = { levels, bar, sim, hudTop, rule };
const LEVEL = 'LA1.3';   // the walled map of the corner's stills
const windows = Object.entries((JSON.parse(io.read('config/showcase.json')) as { windows: Record<string, { width?: number; height?: number }> }).windows)
  .filter(([, w]) => typeof w.width === 'number' && typeof w.height === 'number') as [string, { width: number; height: number }][];
/** The view the app hands the rules at a run's start in that window (src/app/core.ts, viewNow: windowView under the kind of the level's first bar). */
function appView(name: string, size: { width: number; height: number }, kind: hudTop.BarKind = hudTop.barMemoAtStart(data.level(LEVEL as never).fights).told) {
  const win = rule.referenceWindow(name, size);
  return hudTop.windowView(win, rule.layoutWindow(win), data, rule.textScales()[0] * 100, kind);
}
/** The first level of the data whose fights hold a lord's (the made table of the levels, in its own order). */
function lordsLevel(): LevelId {
  for (const land of data.tables.levels) for (const row of land.levels) {
    const id = sim.levelId({ land: land.number, level: row.level });
    if (data.level(id).fights.some((f) => f.row.lord === true)) return id;
  }
  throw new Error('No level of the data holds a lord\'s fight.');
}

describe("a ride of the knight's painter is handed the app's view", () => {
  it('the judged windows are the four of config/showcase.json, and the app tells a tray in at least one of them', () => {
    expect(windows.map(([name]) => name).sort()).toEqual(['ipad', 'phoneSideways', 'phoneUpright', 'wide']);
    expect(windows.some(([name, size]) => appView(name, size).hudTray !== undefined)).toBe(true);
  });
  for (const [name, size] of windows) {
    it(`${name}: the view of the ride's start is the app's windowView, the tray's foot and the parts over the field with it`, () => {
      expect(rideViewOf(mods, io, data, LEVEL, name).start).toEqual(appView(name, size));
    });
  }
  it("the view told in mid-ride is the app's rule's: the ride holds a teller, and its word when the lord's bar is owed is the input of the app's view under that bar", () => {
    // The caller: src/world/rider/dev/wall-ride.mjs hands the rules the teller's WORD before each step (`tell?.(state)`,
    // held below), so the word is held here and not that a teller is there. The level is the first of the data whose
    // fights hold a lord's (the one level where the bar ahead changes its kind, as tests/ui/bar-view.test.ts takes it);
    // the state is what the rule reads of one and no more: every fight but the lord's done, none on hand.
    const level = lordsLevel();
    const fights = data.level(level).fights;
    const done = fights.map((_, i) => i).slice(0, fights.length - 1);
    const at = (tick: number): State => ({ clock: { tick }, boss: null, fightsDone: done, meta: { start: { level } } }) as unknown as State;
    const teller = rideViewOf(mods, io, data, level, 'wide').teller;
    expect(typeof teller).toBe('function');
    teller(at(0));   // the lord's bar is owed from here: the wait of the camera's way back begins
    const [, size] = windows.find(([name]) => name === 'wide')!;
    expect(teller(at(sim.ticksOf(data.number('boss_camera_ease_s')) + 1))).toEqual(hudTop.viewInputOf(appView('wide', size, hudTop.barKindOf(fights[fights.length - 1]!))));
  });
  it('the wall ride takes its view from this one place and hands the rules the teller\'s word before each step', () => {
    const source = io.read('src/world/rider/dev/wall-ride.mjs');
    expect(source).toContain("from './ride-view.mjs'");
    expect(source).not.toMatch(/view: window\.view/);
    expect(source).not.toMatch(/rideWindows\(/);
    expect(source).toMatch(/tell\?\.\(state\)/);
  });
});
