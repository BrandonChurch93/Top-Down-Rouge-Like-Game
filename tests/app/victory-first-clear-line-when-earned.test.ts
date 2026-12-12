// A RED: A LEVEL WON AGAIN STILL DRAWS THE LINE "First clear bonus", WITH 0 BESIDE IT.
//
// game-plan/SCREENS-run.md l.818 (Screen 13, Victory): "Separate gold breakdown lines ...: `Collected`,
// `Unopened chests` (when unopened chests were left on the field per `LR26`), `Survival bonus, 3 quarters`,
// `Clear bonus`, `First clear bonus` (when earned), the total as the gold block's figure".
// game-plan/GAME-PLAN-exact-rules.md F5 (l.87): "Show gold sources already collected, final loose gold,
// ground-chest gold, survival and clear bonuses, any first-clear bonus"; l.109, the Clear's row: "clear bonus
// and first-clear bonus if owed"; F6 (l.89): "A completed clear pays replay rewards without another
// first-clear bonus or grant." game-plan/GAME-PLAN-text.md, `run.result.first_clear_bonus`: `First clear bonus`.
// research/round7/compose/look/victory/RULES.md (read whole by its blob of main, 7024289f): no line of it keeps
// on the Victory a bonus that pays nothing.
//
// MEASURED on main c8fa7029, Dec 11, 2026, 6:56 PM MT (clock read) under Node, the computer's window, LA1.10
// and LA8.10 won again on an account that has cleared every level: the Victory reads "Clear bonus 300 / First
// clear bonus 0" and "Clear bonus 825 / First clear bonus 0". The other line of the same sentence of the plan,
// `Unopened chests`, is not drawn there, as the plan says of a ride that left none.
//
// HELD: in each window, a level won on an account that has cleared it before (the settlement owes no first
// clear bonus) draws no line `First clear bonus`; the guards, which pass on main: the same level won for the
// first time draws the line (its bonus is owed), and the Victory of the level won again draws `Clear bonus`.
// READ IN EVERY WINDOW: where the gold's lines scroll in their window (the sideways phone: two lines in view at
// rest, MEASURED) every list of the Victory is laid at its rest and at places down to its end, and the words of
// all those pictures are taken together; the guard of the first win proves the line is read so in each window.
// THE BED: a page on a store in memory, the level begun through the core (`rideAt`) and ridden whole on a quiet
// field to its Clear, as tests/app/flow.test.ts and tests/app/ending-road.test.ts ride theirs; the level won
// again has the level laid in the account's clears before the ride, as tests/app/ending-road.test.ts lays its.
// NOT HELD HERE: a lord's level (its Clear on a quiet field needs the lord's fall laid by hand; measured as
// above, not held); the Victory's moments with a weapon revealed or chests left; where the lines under it move
// to when the line leaves; the Defeat.
// No file of src is changed; no cure in this head.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { levelId } from '../../src/sim/contract/data';
import { goldLines } from '../../src/ui/binders/results';
import { LANDS } from '../../src/ui/binders/world_map';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';

const VICTORY = 'victory';
const FIRST_CLEAR = 'run.result.first_clear_bonus';
const CLEAR_BONUS = 'run.result.clear_bonus';
const NOTHING = 0;
/** The places a scrolling list is laid at, from its rest to its end: the test's own count, no number of the game. */
const PLACES = 8;

/** The first level of the first land and of the last, by the map's own table. */
const LEVELS = [LANDS[0]!, LANDS[LANDS.length - 1]!].map((land) => ({ code: land.code, land: land.number, level: land.levels[0]!.level }));

interface Won { core: Core; texts: string[]; owed: number }

/** Every word of the screen: at rest, and with each of its scrolling lists laid at places down to its end. */
function everyText(core: Core): string[] {
  const seen = new Set<string>();
  const take = (picture: ReturnType<typeof composed>): void => { for (const item of picture.items) if (item.kind === 'text') seen.add(item.text); };
  const rest = composed(core);
  take(rest);
  for (const list of rest.scrolls) for (let place = 1; place <= PLACES; place += 1) take(composed(core, { [list.name]: (list.over * place) / PLACES }));
  return [...seen];
}

/** A page whose ride of a level ends in a Clear: on an empty store, or with that level laid as cleared before. */
async function won(window: string, at: (typeof LEVELS)[number], again: boolean): Promise<Won> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  if (again) await saves.changeAccount((draft) => { draft.clears[at.code] = [at.level]; });
  const level = levelId({ land: at.land, level: at.level });
  core.rideAt(level, true);
  expect(core.state()!.meta.level).toEqual({ land: at.land, level: at.level });
  expect(core.state()!.meta.start.clearedBefore, 'the level cleared before').toBe(again);
  const limit = core.data.level(level).lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  expect(core.screen().id).toBe(VICTORY);
  await saves.retry();
  return { core, texts: everyText(core), owed: goldLines(core.state()!)![FIRST_CLEAR]! };
}

describe('the Victory of a level won again: no line `First clear bonus` (SCREENS-run.md l.818: "`First clear bonus` (when earned)")', () => {
  for (const window of WINDOWS) {
    for (const at of LEVELS) {
      const name = levelId({ land: at.land, level: at.level });
      it(`${window}, ${name}, THE GUARD: won for the first time, the bonus is owed and its line stands`, async () => {
        const first = await won(window, at, false);
        expect(first.owed).toBeGreaterThan(NOTHING);
        expect(first.texts).toContain(words(FIRST_CLEAR));
      }, RIDES_LOOP_MS);
      it(`${window}, ${name}: won again, no first clear bonus is owed and no line of it is drawn`, async () => {
        const second = await won(window, at, true);
        expect(second.owed).toBe(NOTHING);
        expect(second.texts, 'the Victory\'s gold lines are read').toContain(words(CLEAR_BONUS));
        expect(second.texts).not.toContain(words(FIRST_CLEAR));
      }, RIDES_LOOP_MS);
    }
  }
});
