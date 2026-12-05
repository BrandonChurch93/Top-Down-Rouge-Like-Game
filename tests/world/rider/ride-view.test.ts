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
import * as hudTop from '../../../src/ui/hud-top';
import * as rule from '../../../src/ui/window-rule';
// @ts-expect-error a dev tool of the proof, plain JavaScript with no types of its own
import { rideViewOf } from '../../../src/world/rider/dev/ride-view.mjs';

const ROOT = path.resolve(__dirname, '../../..');
const io = { read: (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8') };
const data = sim.buildData();
const mods = { levels, bar, sim, hudTop, rule };
const LEVEL = 'LA1.3';   // the walled map of the corner's stills
const windows = Object.entries((JSON.parse(io.read('config/showcase.json')) as { windows: Record<string, { width?: number; height?: number }> }).windows)
  .filter(([, w]) => typeof w.width === 'number' && typeof w.height === 'number') as [string, { width: number; height: number }][];
/** The view the app hands the rules at a run's start in that window (src/app/core.ts, viewNow: windowView under the kind of the level's first bar). */
function appView(name: string, size: { width: number; height: number }) {
  const win = rule.referenceWindow(name, size);
  const kind = hudTop.barMemoAtStart(data.level(LEVEL as never).fights).told;
  return hudTop.windowView(win, rule.layoutWindow(win), data, rule.textScales()[0] * 100, kind);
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
  it("the view told in mid-ride is the app's rule's: the ride holds a teller", () => {
    expect(typeof rideViewOf(mods, io, data, LEVEL, 'wide').teller).toBe('function');
  });
  it('the wall ride takes its view from this one place and hands the rules the teller\'s word before each step', () => {
    const source = io.read('src/world/rider/dev/wall-ride.mjs');
    expect(source).toContain("from './ride-view.mjs'");
    expect(source).not.toMatch(/view: window\.view/);
    expect(source).not.toMatch(/rideWindows\(/);
    expect(source).toMatch(/tell\?\.\(state\)/);
  });
});
