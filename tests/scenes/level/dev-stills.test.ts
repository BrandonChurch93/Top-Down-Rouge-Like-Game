// THE SCENE'S DEV STILLS: two faults the knight's painter met in src/scenes/level/dev/fox-trail-still.mjs (his
// mail of Dec 11, 2026, 7:28 AM MT), held here so that they stay cured.
//  (1) On a line whose name holds a slash (every line of origin is named agent/...) the tool rode and then fell
//      at the writing of the still: the name went whole into the file's name and the slash made a folder that
//      is not there. Four tools of the folder name their stills so.
//  (2) In the upright phone's window the ride found no trail in all its steps. MEASURED: the fight is reached
//      and the trail stands, but the Runner and the far end of the WHOLE trail never stand in that narrow
//      window together, and the tool asked for the far end. Asked now: in every judged window the ride finds
//      the trail; where the whole trail cannot stand, the Runner and the fewest places asked stand inside.
// The sim is made here as the page makes it (dev.ts, foxRide): a test bed, state set by hand.
// No number of the game is typed here; the tools' own asks are read from still-asks.mjs.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { headOff } from '../../../src/sim/boss/runner-la1';
import { CAP_ROW_NAMES, buildModules, createSim, firstRideStart, ticksOf, viewOf } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/index';
import { foxOn, foxPerL, foxRideOf } from '../../../src/scenes/level/dev/fox-ride';
import { FOX_EDGE, FOX_MOST, FOX_PLACES, FOX_SEED, lineWord } from '../../../src/scenes/level/dev/still-asks.mjs';
import { foxTrailOf } from '../../../src/scenes/level/fox-trail';
import { hudTopShareOf } from '../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../src/ui/window-rule';
import { PHASE_1_WINDOWS, windowPx } from './run';

const RIDE_MS = 240_000;
const DEV = 'src/scenes/level/dev';
/** The windows the still is made in: the three of Phase 1 and the sideways phone (config/showcase.json). */
const WINDOWS = [...PHASE_1_WINDOWS, 'phoneSideways'];
const RUNNER = 'Runner';
const PER_CENT = 100;

/** The page's own sim of the Fox's fight in a window (dev.ts, foxRide): the fights before it done, the wave a tick before the fight's. */
function makerOf(name: string): () => Sim {
  const px = windowPx(name);
  const land = levels.find((l) => l.number === headOff().land)!;
  const lv = land.levels.find((l) => l.fights.some((f) => f.role === RUNNER && !f.strongerForm))!;
  const fightAt = lv.fights.findIndex((f) => f.role === RUNNER && !f.strongerForm);
  const level = `LA${land.number}.${lv.level}` as ReturnType<typeof firstRideStart>['level'];
  const share = hudTopShareOf(referenceWindow('the test', px), textScales()[0]! * PER_CENT);
  return () => {
    const sim = createSim({ ...firstRideStart(), level, firstRun: false, view: viewOf(px.width / px.height, undefined, share), keptAlive: true }, FOX_SEED, CAP_ROW_NAMES[0]!, buildModules());
    sim.state.fightsDone = lv.fights.map((_, i) => i).filter((i) => i < fightAt);
    sim.state.clock.wave = ticksOf(sim.data.level(level).fights[fightAt]!.atS) - 1;
    return sim;
  };
}

describe('the scene\'s dev stills', () => {
  it('a line\'s name goes into a still\'s file name as one word: no slash of a folder is left in it, and a name with none is left as it is', () => {
    const name = ['agent', 'knight-gallop-arc-2'].join('/');
    const word = lineWord(name);
    expect(word.split(/[\\/]/).length).toBe(1);
    expect(word.length).toBe(name.length);
    expect(word.split('-').length).toBe(name.split(/[-/]/).length);
    expect(lineWord(['a', 'b', 'c'].join('\\')).split(/[\\/]/).length).toBe(1);
    const plain = name.split('/')[1]!;
    expect(lineWord(plain)).toBe(plain);
  });

  it('every tool of the folder that asks git for the line\'s name puts it into a file\'s name through lineWord alone', () => {
    const tools = readdirSync(DEV).filter((f) => f.endsWith('.mjs')).filter((f) => readFileSync(`${DEV}/${f}`, 'utf8').includes('--abbrev-ref'));
    expect(tools.length).toBeGreaterThan(1);
    for (const f of tools) {
      const text = readFileSync(`${DEV}/${f}`, 'utf8');
      expect(text.includes('lineWord(branch)'), `${f}: lineWord`).toBe(true);
      expect(text.split('\n').filter((l) => l.includes('${branch}')), `${f}: the name whole in a template`).toEqual([]);
    }
  });

  it('the ride to the Fox\'s dust trail finds it in every window the still is made in: the Runner and the fewest places asked stand inside; the far end too wherever the whole trail can', () => {
    const wholeIn: string[] = [];
    for (const name of WINDOWS) {
      const px = windowPx(name);
      const ask = { ...px, places: FOX_PLACES, edge: FOX_EDGE, most: FOX_MOST, hz: settingNumber('sim_step_hz') };
      const got = foxRideOf(makerOf(name), ask, () => {});
      expect(got.found, `${name}: found (${got.end}, ${got.steps} steps)`).toBe(true);
      const state = got.sim.state;
      const fight = state.boss!;
      const trail = foxTrailOf(fight)!;
      expect(trail.length, `${name}: the places`).toBeGreaterThanOrEqual(FOX_PLACES);
      const body = state.enemies.find((e) => e.id === fight.enemyId)!;
      const room = FOX_EDGE * body.radius * foxPerL(state, px);
      const inside = (x: number, y: number): boolean => {
        const p = foxOn(state, px, x, y);
        return p.x >= room && p.x <= px.width - room && p.y >= room && p.y <= px.height - room;
      };
      expect(inside(body.pos.x, body.pos.y), `${name}: the Runner inside`).toBe(true);
      const least = trail[FOX_PLACES - 1]!;
      expect(inside(least.x, least.y), `${name}: the fewest places inside`).toBe(true);
      const far = trail[trail.length - 1]!;
      // The whole trail where it can stand; where the ride says it cannot, its far end is outside at this tick.
      expect(inside(far.x, far.y), `${name}: the far end of the whole trail`).toBe(got.whole);
      if (got.whole) wholeIn.push(name);
    }
    // A control of the first rule: the widest window holds the whole trail.
    expect(wholeIn).toContain(PHASE_1_WINDOWS[0]);
  }, RIDE_MS);
});
