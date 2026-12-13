// A RIDE OF MY OWN PAGE IS HANDED THE VIEW A PLAYER'S RUN IS HANDED (the lead's order of Dec 5, 2026, 1:10 AM MT:
// `a test that your tool hands the rules the same view the app hands them, by windowView, so that no ride of yours
// can again differ from a player's`). The page of the painted rider in the level (src/world/rider/dev/level.ts)
// rides on its own where a replay is played in a window of another shape and into a lord's fight; it handed the
// rules the ground alone (viewOf of the shape), with no strip, no tray's foot and no part over the field, so at a
// top wall its camera stood where no player's stands. One clause, one test.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as bar from '../../../bots/bar-view';
import * as sim from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { ticksOf } from '../../../src/sim/contract/index';
import * as hudTop from '../../../src/ui/hud-top';
import * as rule from '../../../src/ui/window-rule';
import { pageViewOf } from '../../../src/world/rider/dev/page-view';

const ROOT = path.resolve(__dirname, '../../..');
const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
/** A file's CODE: its text without its notes (a block that opens at a line's start, a whole-line or trailing `//`), as tests/sim/field/barrier-one-measure.test.ts l.35 takes it. */
const code = (file: string): string => read(file).replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, '').replace(/(^|\s)\/\/.*$/gm, '$1');
const data = sim.buildData();
const WALLED = 'LA1.3' as LevelId;   // the walled map of the corner's stills
const LORDS = 'LA1.10' as LevelId;   // a land's tenth: a lord fights on it (the first test below holds that)
const windows = Object.entries((JSON.parse(read('config/showcase.json')) as { windows: Record<string, { width?: number; height?: number }> }).windows)
  .filter(([, w]) => typeof w.width === 'number' && typeof w.height === 'number') as [string, { width: number; height: number }][];
/** The view the app hands the rules in that window under a kind of bar (src/app/core.ts, viewNow). */
function appView(name: string, size: { width: number; height: number }, kind: hudTop.BarKind) {
  const win = rule.referenceWindow(name, size);
  return hudTop.windowView(win, rule.layoutWindow(win), data, rule.textScales()[0]! * 100, kind);
}
/** A stored ride's start, for a whole start of a run (the level and the view are laid over it). */
const file = JSON.parse(read('replays/la1-1-all-seed-0.json')) as sim.ReplayFile;
const firstKind = (level: LevelId): hudTop.BarKind => hudTop.barMemoAtStart(data.level(level).fights).told;

describe("a ride of the painted rider's page is handed the app's view", () => {
  for (const [name, size] of windows) {
    it(`${name}: on a walled map the view of the ride's start is the app's windowView, the tray's foot and the parts over the field with it`, () => {
      expect(pageViewOf(data, WALLED, size.width, size.height).start).toEqual(appView(name, size, firstKind(WALLED)));
    });
    it(`${name}: on a lord's level the view of the ride's start is the app's under that level's first bar`, () => {
      expect(pageViewOf(data, LORDS, size.width, size.height).start).toEqual(appView(name, size, firstKind(LORDS)));
    });
  }
  it("a lord fights on the lord's level of these tests", () => {
    expect(data.level(LORDS).fights.some((f) => f.row.lord === true)).toBe(true);
  });
  it("the word told in mid-ride is the app's: through the ticks before a lord's bar it is the word of the bots' teller, tick for tick, and a view is told", () => {
    const [name, size] = windows[0]!;
    const twin = () => {
      const made = sim.createSim({ ...file.start, level: LORDS, view: appView(name, size, firstKind(LORDS)) }, file.seed, file.capRow, sim.buildModules(), { data });
      const fights = data.level(LORDS).fights;
      made.state.fightsDone = fights.map((_, i) => i).filter((i) => i < fights.findIndex((f) => f.row.lord === true));
      return made.state;
    };
    const mine = pageViewOf(data, LORDS, size.width, size.height).teller;
    const theirs = bar.barViewOf(hudTop, data, LORDS, (kind) => appView(name, size, kind ?? 'bar')).teller()!;
    expect(mine).not.toBeNull();
    const a = twin(), b = twin();
    const told: unknown[] = [];
    const ticks = ticksOf(data.number('boss_camera_ease_s')) + 1 + 1;
    for (let t = 0; t <= ticks; t++) {
      a.clock.tick = t; b.clock.tick = t;
      const word = mine!(a);
      expect(word).toEqual(theirs(b));
      if (word !== null) told.push(word);
    }
    expect(told.length).toBe(1);
    expect((told[0] as { type: string }).type).toBe('view');
  });
  it('the page takes its view from this one place, hands the rules the teller\'s word before each step, and plays no view of another window', () => {
    // held to the page's CODE, not to its text: a note that says these words holds nothing, and a note that names `viewOf(` reddens nothing
    const source = code('src/world/rider/dev/level.ts');
    expect(source).toContain("from './page-view'");
    expect(source).not.toMatch(/\bviewOf\(/);
    expect(source).toMatch(/telling\?\.\(sim\.state\)/);
    expect(source.match(/\.step\(/g)).toHaveLength(1);   // the one place that steps the rules is the one that tells
    expect(source).toMatch(/i\.type !== 'view'/);
  });
});
