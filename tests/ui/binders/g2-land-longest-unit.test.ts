// THE LAND VIEW SAYS THE LONGEST RIDE OF ITS OPEN LEVEL AS LONG AS THE SAVE KEPT IT (found while reading for the
// keeper's row O3220, Dec 11, 2026; a fault a player meets after his first ride lost).
//
// THE PLAN: game-plan/GAME-PLAN-text.md l.424, `menu.land.longest`, "Longest survived {clock}", "Best time on an
// uncleared level; left off until a run on that level has ended"; game-plan/GAME-PLAN-exact-rules.md l.101 (G5):
// "Record actual kills, Bestiary, Longest survived ... on every terminal route".
//
// THE FAULT: the settlement keeps the record in SECONDS (src/app/settle.ts: the wave clock over the step rate),
// and the Land view's binder read it as the clock's TICKS (src/ui/binders/land_view.ts `viewOf`), so the panel
// said a ride shorter than it stood by the step rate: MEASURED Dec 11, 2026 on 4089953c, the first ride lost after
// its first kill, this file 4 failed of 4 (the line with the save's seconds on the clock's face is not drawn).
// tests/ui/binders/land_view-records.test.ts hands the binder a view made by hand and so holds the row and its
// place, not the unit.
//
// HELD HERE, on the real core in every window: a first ride of the real field lost after its first kill and left
// by the Defeat's MAIN MENU; then LEVEL SELECT, the map's ENTER; the Land view's panel says `menu.land.longest`
// with the save's own record on the clock's face, in sight or a scroll of its list away. A CONTROL: the record is a second or more, so the two readings
// of it differ. No number and no name of the game is typed here.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../../src/app/core';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { killKind } from '../../../src/sim/contract/state';
import { firstRideStart } from '../../../src/sim/index';
import { clockText } from '../../../src/ui/bind';
import { RIDE } from '../../../src/ui/binders/title';
import { words } from '../../../src/ui/words';
import { composed, handLimit, SEED, toDefeat, windowOf } from '../../app/helpers';
import { WINDOWS } from '../../app/hand-head';
import { RIDES_LOOP_MS } from '../fit/patience';

const LONGEST = 'menu.land.longest';
const TO_MAIN = 'run.result.main_menu';
/** The presses from Main to the Land view of the open land (tests/app/road.test.ts `DOWN`). */
const DOWN: readonly (readonly [string, string])[] = [['level_select', 'world_map'], ['menu.map.enter', 'land_view']];
const NONE = 0;
const ONE = 1;
const LEVEL = String(firstRideStart().level);

describe.each(WINDOWS)('%s: the Land view says the longest ride of its open level as long as the save kept it', (window) => {
  it('after a first ride lost: `menu.land.longest` with the save\'s own seconds on the clock\'s face', async () => {
    const saves = createSaves({ door: memoryDoor(new Map()) });
    await saves.open();
    const core = createCore({ window: windowOf(window), seed: SEED, saves });
    expect(core.act(RIDE)).toBe('screen');
    let kills = NONE;
    core.onStep = (_state, events) => { for (const event of events) if (event.type === 'enemyKilled' && killKind(event) === 'kill') kills += ONE; };
    for (let n = NONE; kills === NONE && core.state()!.run.end === null && n < handLimit(); n += ONE) core.step();
    expect(kills, 'the rules told a true kill').toBeGreaterThan(NONE);
    toDefeat(core);
    await saves.retry();
    expect(core.act(TO_MAIN)).toBe('screen');
    await saves.retry();
    core.step();
    const seconds = saves.account().records.longest[LEVEL] ?? NONE;
    // CONTROL: a second or more, so the seconds read as ticks would say another clock.
    expect(seconds, 'the save holds the record').toBeGreaterThanOrEqual(ONE);
    const said = clockText(Math.round(seconds * core.data.stepHz));
    expect(said).not.toBe(clockText(seconds));
    for (const [press, screen] of DOWN) { expect(core.act(press), press).not.toBe('none'); core.step(); expect(core.screen().id).toBe(screen); }
    // What the panel says, as it stands and with each list that scrolls moved to its end (on the sideways phone the row waits under the fold).
    const first = composed(core);
    const pages = [first, ...first.scrolls.filter((list) => list.over > NONE).map((list) => composed(core, { [list.name]: list.over }))];
    const texts = pages.flatMap((page) => page.items.flatMap((item) => (item.kind === 'text' ? [item.text] : [])));
    expect(texts).toContain(words(LONGEST, { clock: said }));
  }, RIDES_LOOP_MS);
});
