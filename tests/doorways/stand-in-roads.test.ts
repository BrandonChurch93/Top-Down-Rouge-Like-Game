// THE STAND-IN CHECK STANDS ON DEFEAT AGAIN, BY THE STORED RIDE THAT ENDS IN A DEATH (row O2440; the lead's
// pr17 of Dec 9, 2026, 10:00 PM MT, RULE 24; the capture builder's word of 6:53 PM MT: R59 (c) "stands on
// replays/la1-1-death.json, no new ride").
// WHY: since the screens app builder's road (c21f4cb6) End the run leaves to the Main menu with no Defeat
// between, and the stand-in check (tests/doorways/stand-in-check.mjs) leaves its rides by End the run: the
// Defeat screen's frames were read by no played check. A FALL is the one road to Defeat
// (game-plan/GAME-PLAN-exact-rules.md l.224, J18: "Fall banks 110 and opens Defeat; End the run banks 75 and
// goes Main."), and a stored ride holds one.
// HELD HERE, under Node, on the core the page runs: the stored ride the check plays ends in a death by its own
// word; played back on the core it ends on Defeat, and the Defeat screen's own way back comes to the menu; and
// the check takes its roads from tests/doorways/stand-in-roads.mjs, of which one is that ride.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ReplayFile } from '../../src/sim/contract/index';
import { handLimit, makeCore } from '../app/helpers';
import { READS_FILES_MS, ridePatience } from '../ui/fit/patience';
import { FALL_BACK, FALL_ON, FALL_RIDE, MENU } from './end-road.mjs';
import { liveScreens } from './live-screens.mjs';
import { standInRoads } from './stand-in-roads.mjs';

const file = JSON.parse(readFileSync(resolve(__dirname, '../..', FALL_RIDE.file), 'utf8')) as ReplayFile;

describe('the stand-in check stands on Defeat by the stored ride that ends in a death (O2440)', () => {
  it('the stored ride the check plays ends in a death, by the word of its own end', () => {
    expect(file.end?.route).toBe(FALL_RIDE.route);
  }, READS_FILES_MS);

  it('played back on the app\'s own core the stored ride ends on Defeat (FALL_ON), and the Defeat screen\'s own way back (FALL_BACK) comes to the menu', () => {
    const core = makeCore();
    core.setPlayback(true);
    core.startRun(file.start, file.seed, file.capRow, file.buildCommit);
    core.queueInputs(file.inputs);
    for (let i = 0; i < file.steps; i++) core.step();
    expect(core.state()?.run.end?.route, 'the ride has ended as its file says').toBe(FALL_RIDE.route);
    // The app still counts its death moment out before Defeat opens (src/app/core.ts).
    let n = 0;
    while (core.screen().id !== FALL_ON && n < handLimit()) { core.step(); n += 1; }
    expect(core.screen().id).toBe(FALL_ON);
    // A ride played back takes no press: the playing back is ended, as the check ends it on the page.
    core.setPlayback(false);
    for (const [on, control] of FALL_BACK) {
      expect(core.screen().id, `${control} is pressed on ${on}`).toBe(on);
      // A press of a result's own control is the screens' (it answers `screen`), not an input of the rules.
      expect(core.act(control), control).toBe('screen');
      core.step();
    }
    expect(core.screen().id).toBe(MENU);
    expect(core.state(), 'no ride stands under the menu').toBeNull();
  }, ridePatience(file.steps));

  it('one road of the stand-in check is the stored ride that ends in a death, left by the Defeat screen\'s own way back; the roads before it are left by End the run', () => {
    const roads = standInRoads(liveScreens());
    const falls = roads.filter((road) => road.ride !== null);
    expect(falls.map((road) => road.ride)).toEqual([FALL_RIDE]);
    expect(falls[0].stands).toBe(FALL_ON);
    expect(falls[0].out).toEqual(FALL_BACK);
    expect(roads.at(-1)).toBe(falls[0]);
    for (const road of roads) expect(road.menu).toBe(MENU);
    // The rides a person begins and leaves by End the run stand as they were: from the Title, and through the menus.
    expect(roads.filter((road) => road.ride === null).map((road) => [road.in[0][0], road.stands])).toEqual([['title', null], [MENU, null]]);
  }, READS_FILES_MS);

  it('the stand-in check takes its roads from tests/doorways/stand-in-roads.mjs and types none of its own', () => {
    const text = readFileSync(resolve(__dirname, 'stand-in-check.mjs'), 'utf8');
    expect(text).toMatch(/import \{[^}]*\bstandInRoads\b[^}]*\} from '\.\/stand-in-roads\.mjs'/);
    expect(text, 'no press of a menu is typed in the check').not.toMatch(/'menu\.(title|map|land|loadout)\./);
    expect(text, 'no press of the Defeat screen is typed in the check').not.toMatch(/'run\.result\./);
  }, READS_FILES_MS);
});
