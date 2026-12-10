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
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { firstRideStart } from '../../src/sim/index';
import { handLimit, makeCore, quietField, SEED } from '../app/helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { END_ROAD, FALL, FALL_BACK, FALL_ON, MENU, PAUSE, RESUME } from './end-road.mjs';
import { liveScreens } from './live-screens.mjs';
import { standInRoads } from './stand-in-roads.mjs';

const LIVE = liveScreens();
/** The word of an end by a death, as the rules write it (the stored ride that ends in one carries it). */
const DEATH = (JSON.parse(readFileSync(resolve(__dirname, '../../replays/la1-1-death.json'), 'utf8')) as { end: { route: string } }).end.route;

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

/** The fall of a road and what the check does after it, on the core: the fields laid to nothing, a paused ride taken up, stepped until the road's screen stands. */
function falls(core: Core, road: ReturnType<typeof standInRoads>[number]): void {
  const state = core.state()!;
  for (const field of road.fall!) (state.rider as unknown as Record<string, number>)[field] = 0;
  let n = 0;
  while (core.screen().id !== road.stands && n < handLimit()) {
    for (const [on, control] of road.up) if (core.screen().id === on) expect(core.act(control), control).toBe('input');
    core.step();
    n += 1;
  }
}

describe('the stand-in check stands on Defeat by a fall by its own hand (O2440)', () => {
  it('the last road of the stand-in check is a ride begun through the menus that FALLS (FALL), stands on Defeat (FALL_ON) and is left by the Defeat screen\'s own way back (FALL_BACK); the roads before it are left by End the run', () => {
    const roads = standInRoads(LIVE);
    const falling = roads.filter((road) => road.fall !== null);
    expect(falling).toHaveLength(1);
    expect(roads.at(-1)).toBe(falling[0]);
    expect(falling[0].fall).toEqual(FALL);
    expect(falling[0].stands).toBe(FALL_ON);
    expect(falling[0].out).toEqual(FALL_BACK);
    // A ride that paused itself is taken up again by Pause's own Resume.
    expect(falling[0].up).toEqual([[PAUSE, RESUME]]);
    // It is begun as the second is, through the menus: their pictures are made and let go a third time.
    expect(falling[0].in).toEqual(roads[1].in);
    expect(falling[0].in[0][0]).toBe(MENU);
    for (const road of roads) expect(road.menu).toBe(MENU);
    // The rides left by End the run stand as they were: from the Title, and through the menus.
    const ended = roads.filter((road) => road.fall === null);
    expect(ended.map((road) => [road.in[0][0], road.stands])).toEqual([['title', null], [MENU, null]]);
    for (const road of ended) expect(road.out).toEqual([[LIVE, PAUSE], ...END_ROAD]);
  }, READS_FILES_MS);

  it('a ride that falls as the road says ends by the route of a death and comes to Defeat, and the Defeat screen\'s own way back comes to the menu', () => {
    const road = standInRoads(LIVE).at(-1)!;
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
    const road = standInRoads(LIVE).at(-1)!;
    const core = riding(false);
    expect(core.act(PAUSE), 'Pause is taken on a screen of live play').toBe('input');
    core.step();
    expect(core.screen().id).toBe(PAUSE);
    falls(core, road);
    expect(core.state()?.run.end?.route).toBe(DEATH);
    expect(core.screen().id).toBe(road.stands);
  }, RIDES_LOOP_MS);

  it('the stand-in check takes its roads from tests/doorways/stand-in-roads.mjs and types none of its own', () => {
    const text = readFileSync(resolve(__dirname, 'stand-in-check.mjs'), 'utf8');
    expect(text).toMatch(/import \{[^}]*\bstandInRoads\b[^}]*\} from '\.\/stand-in-roads\.mjs'/);
    expect(text, 'no press of a menu is typed in the check').not.toMatch(/'menu\.(title|map|land|loadout)\./);
    expect(text, 'no press of the Defeat screen is typed in the check').not.toMatch(/'run\.result\./);
    expect(text, 'no field of the rider is typed in the check').not.toMatch(/reviveLeft|\.hp\b/);
  }, READS_FILES_MS);
});
