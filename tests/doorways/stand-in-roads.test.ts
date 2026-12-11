// THE STAND-IN CHECK STANDS ON DEFEAT AGAIN, BY A FALL BY THE CHECK'S OWN HAND (row O2440; the lead's pr17 of
// Dec 9, 2026, 10:00 PM MT, RULE 24).
// WHY: since the screens app builder's road (c21f4cb6) End the run leaves to the Main menu with no Defeat
// between, and the stand-in check (tests/doorways/stand-in-check.mjs) leaves its rides by End the run: the
// Defeat screen's frames were read by no played check. A FALL is the one road to Defeat
// (game-plan/GAME-PLAN-exact-rules.md l.224, J18: "Fall banks 110 and opens Defeat; End the run banks 75 and
// goes Main.").
// THE ROAD, AND WHY IT IS NOT THE STORED RIDE (the first writing of this file, c19d18ad, named the stored ride
// that ends in a death, replays/la1-1-death.json, played whole on the page by the clock; that ride is not
// played by the check): MEASURED Dec 9, 2026, 10:40 to 10:43 PM MT, alone, the sideways phone's window, this
// machine's software card: in 3 minutes 2 seconds of the clock the page played 1,679 of the ride's 13,599
// steps, in stretches of about 14 steps a second and stretches of under 2 (a frame longer than the stall
// length steps once), and a run before it had not come to the death in 835 seconds. A check of four windows
// that costs hours is run by no one. So the third ride is a person's, begun through the menus, and the knight
// falls by the check's own hand: the fields of the rider tests/doorways/end-road.mjs names (FALL) are laid to
// nothing and the rules end the ride by the route of a death in their next step (the way of the heavy ride,
// tests/doorways/heavy-ride.mjs, and of tests/app/page-check.mjs; the lead's ruling of Dec 9, 2026, 3:57 AM
// MT: "a real death by the tests hand ... Defeat by the route death").
// HELD HERE, under Node, on the core the page runs: the last road of the check falls so; a ride that falls so
// ends by the route of a death and comes to Defeat, whether it rides or has paused itself, and the Defeat
// screen's own way back comes to the menu; and the check takes its roads from tests/doorways/stand-in-roads.mjs.
// THE DEFEAT SCREEN'S OTHER WAY OUT, AND A FOURTH RIDE THAT IS WON (row O732; the lead's ruling of Dec 10, 2026,
// 3:24 PM MT, pr46: "(a) measure the Upgrades anew in tests/doorways/stand-in-check.mjs ...; (b) YES to a fourth
// ride of tests/doorways/end-road.mjs, a screen after a WON ride, with a win by the checks own hand, as my
// ruling of Dec 9, 3:57 AM gave it for the death"). The ride that falls goes aside from Defeat by its other way
// out (FALL_ASIDE: the Upgrades, opened over the ended ride) and back before it is left; a fourth ride, begun
// as the second, is WON BY THE CHECK'S OWN HAND (WIN: the field of the ride's clock laid to the word the rules
// write when a level's last boss dies; the rules begin the clear in their next step, settle, and end the ride by
// the route of a win), stands on Victory (WON_ON) and is left by that screen's own way back (WON_BACK). Held
// here on the core, as the fall is.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { firstRideStart } from '../../src/sim/index';
import { handLimit, makeCore, quietField, SEED } from '../app/helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { END_ROAD, FALL, FALL_ASIDE, FALL_BACK, FALL_ON, MENU, PAUSE, RESUME, WIN, WON_BACK, WON_ON } from './end-road.mjs';
import { CHANGE } from './level-change.mjs';
import { liveScreens } from './live-screens.mjs';
import { standInRoads } from './stand-in-roads.mjs';

const LIVE = liveScreens();
/** The word of an end by a death, as the rules write it (the stored ride that ends in one carries it). */
const DEATH = (JSON.parse(readFileSync(resolve(__dirname, '../../replays/la1-1-death.json'), 'utf8')) as { end: { route: string } }).end.route;
/** The word of an end by a win, as the played check of picture memory names it of the stored ride that is won (tests/doorways/level-change.mjs). */
const CLEAR = CHANGE.won;

/** A ride of the first level on a field with no foe, on a screen of live play. `alive`: the knight kept alive, as the door of a check keeps him. */
function riding(alive: boolean): Core {
  const core = makeCore('wide', SEED, quietField);
  core.rideAt(firstRideStart(core.data).level, alive);
  let n = 0;
  while (!LIVE.includes(core.screen().id) && n < handLimit()) { core.step(); n += 1; }
  core.step();
  expect(LIVE, 'the ride stands on a screen of live play').toContain(core.screen().id);
  return core;
}

/** The end of a road by the check's own hand and what the check does after it, on the core: the rider's fields laid to nothing (a fall) or the clock's field laid to its word (a win), a paused ride taken up, stepped until the road's screen stands. */
function falls(core: Core, road: ReturnType<typeof standInRoads>[number]): void {
  const state = core.state()!;
  for (const field of road.fall ?? []) (state.rider as unknown as Record<string, number>)[field] = 0;
  if (road.win !== null) (state.clock as unknown as Record<string, string>)[road.win.field] = road.win.word;
  let n = 0;
  while (core.screen().id !== road.stands && n < handLimit()) {
    for (const [on, control] of road.up) if (core.screen().id === on) expect(core.act(control), control).toBe('input');
    core.step();
    n += 1;
  }
}

describe('the stand-in check stands on Defeat by a fall by its own hand (O2440)', () => {
  it('the third road of the stand-in check is a ride begun through the menus that FALLS (FALL), stands on Defeat (FALL_ON), goes aside by Defeat\'s other way out (FALL_ASIDE) and is left by the Defeat screen\'s own way back (FALL_BACK); the fourth is WON (WIN), stands on Victory (WON_ON) and is left by its own way back (WON_BACK); the roads before them are left by End the run', () => {
    const roads = standInRoads(LIVE);
    expect(roads).toHaveLength(4);
    const falling = roads.filter((road) => road.fall !== null);
    expect(falling).toHaveLength(1);
    expect(roads[2]).toBe(falling[0]);
    expect(falling[0].fall).toEqual(FALL);
    expect(falling[0].win).toBeNull();
    expect(falling[0].stands).toBe(FALL_ON);
    expect(falling[0].out).toEqual(FALL_BACK);
    expect(falling[0].aside).toEqual(FALL_ASIDE);
    expect(FALL_ASIDE.press[0], 'the other way out is pressed on the screen the fall ends on').toBe(FALL_ON);
    expect(FALL_ASIDE.back[0], 'the way back is pressed on the screen the other way out opens').toBe(FALL_ASIDE.on);
    // A ride that paused itself is taken up again by Pause's own Resume.
    expect(falling[0].up).toEqual([[PAUSE, RESUME]]);
    // It is begun as the second is, through the menus: their pictures are made and let go a third time.
    expect(falling[0].in).toEqual(roads[1].in);
    expect(falling[0].in[0][0]).toBe(MENU);
    for (const road of roads) expect(road.menu).toBe(MENU);
    // The ride that is won: the last, begun as the second, ended by the check's own hand, no fall and no way aside.
    const won = roads.filter((road) => road.win !== null);
    expect(won).toHaveLength(1);
    expect(roads.at(-1)).toBe(won[0]);
    expect(won[0].win).toEqual(WIN);
    expect(won[0].fall).toBeNull();
    expect(won[0].aside).toBeNull();
    expect(won[0].stands).toBe(WON_ON);
    expect(won[0].out).toEqual(WON_BACK);
    expect(won[0].up).toEqual([[PAUSE, RESUME]]);
    expect(won[0].in).toEqual(roads[1].in);
    // The rides left by End the run stand as they were: from the Title, and through the menus.
    const ended = roads.filter((road) => road.fall === null && road.win === null);
    expect(ended.map((road) => [road.in[0][0], road.stands, road.aside])).toEqual([['title', null, null], [MENU, null, null]]);
    for (const road of ended) expect(road.out).toEqual([[LIVE, PAUSE], ...END_ROAD]);
  }, READS_FILES_MS);

  it('a ride that falls as the road says ends by the route of a death and comes to Defeat, and the Defeat screen\'s own way back comes to the menu', () => {
    const road = standInRoads(LIVE).find((r) => r.fall !== null)!;
    const core = riding(false);
    falls(core, road);
    expect(core.state()?.run.end?.route).toBe(DEATH);
    expect(core.screen().id).toBe(road.stands);
    for (const [on, control] of road.out) {
      expect(core.screen().id, `${control} is pressed on ${String(on)}`).toBe(on);
      // A press of a result's own control is the screens' (it answers `screen`), not an input of the rules.
      expect(core.act(control), control).toBe('screen');
      core.step();
    }
    expect(core.screen().id).toBe(road.menu);
    expect(core.state(), 'no ride stands under the menu').toBeNull();
  }, RIDES_LOOP_MS);

  it('a ride that stands paused when it falls is taken up again by the road\'s own press (`up`) and comes to Defeat', () => {
    const road = standInRoads(LIVE).find((r) => r.fall !== null)!;
    const core = riding(false);
    expect(core.act(PAUSE), 'Pause is taken on a screen of live play').toBe('input');
    core.step();
    expect(core.screen().id).toBe(PAUSE);
    falls(core, road);
    expect(core.state()?.run.end?.route).toBe(DEATH);
    expect(core.screen().id).toBe(road.stands);
  }, RIDES_LOOP_MS);

  it('from Defeat the other way out of the road (`aside`) opens its screen with the ride still in hand, that screen\'s way back comes to Defeat again, and the Defeat screen\'s own way back then comes to the menu', () => {
    const road = standInRoads(LIVE).find((r) => r.aside !== null)!;
    const core = riding(false);
    falls(core, road);
    expect(core.screen().id).toBe(road.stands);
    const aside = road.aside!;
    expect(core.screen().id, `${aside.press[1]} is pressed on ${aside.press[0]}`).toBe(aside.press[0]);
    expect(core.act(aside.press[1]), aside.press[1]).toBe('screen');
    core.step();
    expect(core.screen().id).toBe(aside.on);
    expect(core.state(), 'the ended ride stands under the screen the other way out opens').not.toBeNull();
    expect(core.state()?.run.end?.route).toBe(DEATH);
    expect(core.act(aside.back[1]), aside.back[1]).toBe('screen');
    core.step();
    expect(core.screen().id).toBe(road.stands);
    for (const [on, control] of road.out) {
      expect(core.screen().id, `${control} is pressed on ${String(on)}`).toBe(on);
      expect(core.act(control), control).toBe('screen');
      core.step();
    }
    expect(core.screen().id).toBe(road.menu);
    expect(core.state(), 'no ride stands under the menu').toBeNull();
  }, RIDES_LOOP_MS);

  it('a ride that is won as the road says (WIN, by the check\'s own hand) ends by the route of a win and comes to Victory, whether it rides or has paused itself, and the Victory screen\'s own way back comes to the menu', () => {
    const road = standInRoads(LIVE).find((r) => r.win !== null)!;
    for (const pausedFirst of [false, true]) {
      const core = riding(false);
      if (pausedFirst) {
        expect(core.act(PAUSE), 'Pause is taken on a screen of live play').toBe('input');
        core.step();
        expect(core.screen().id).toBe(PAUSE);
      }
      falls(core, road);
      expect(core.state()?.run.end?.route).toBe(CLEAR);
      expect(CLEAR).not.toBe(DEATH);
      expect(core.screen().id).toBe(road.stands);
      for (const [on, control] of road.out) {
        expect(core.screen().id, `${control} is pressed on ${String(on)}`).toBe(on);
        expect(core.act(control), control).toBe('screen');
        core.step();
      }
      expect(core.screen().id).toBe(road.menu);
      expect(core.state(), 'no ride stands under the menu').toBeNull();
    }
  }, RIDES_LOOP_MS);

  it('the stand-in check takes its roads from tests/doorways/stand-in-roads.mjs and types none of its own', () => {
    const text = readFileSync(resolve(__dirname, 'stand-in-check.mjs'), 'utf8');
    expect(text).toMatch(/import \{[^}]*\bstandInRoads\b[^}]*\} from '\.\/stand-in-roads\.mjs'/);
    expect(text, 'no press of a menu is typed in the check').not.toMatch(/'menu\.(title|map|land|loadout)\./);
    expect(text, 'no press of the Defeat screen is typed in the check').not.toMatch(/'run\.result\./);
    expect(text, 'no field of the rider is typed in the check').not.toMatch(/reviveLeft|\.hp\b/);
    expect(text, 'no press of the Victory screen and no word of the clock is typed in the check').not.toMatch(/'run\.victory\.|'cleared'|clock\.held/);
  }, READS_FILES_MS);
});
