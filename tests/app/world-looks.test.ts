// THE SCENE'S LIST OF A LEVEL'S BODIES IS HANDED TO THE DOOR (the lead's order of Dec 6, 2026, 1:25 AM MT, on
// the packs checker's measure on the T50 trial head: "on LA1.6 to LA1.10 the page never asks for
// assets/la1/la1-30.webp (the Warhorn Herald's first picture, the form 'event'): the level's list is counted
// WITH the scene's list (levelLooks, the door's enter(level, shown)), but the app does not hand the list on
// [...] So the event's Herald has no sheet at the start of levels 6 to 10. THE CURE [...]: the scene's
// levelLooks(level) handed to the door's enter and to the warm").
// What is held here is the app's door (src/app/world.ts, `WorldBoot.begin`) on a door that is made up: that
// `enter` is given the level AND the scene's own list of it (src/scenes/level/level-looks.ts), for every level
// of the game; that a level the rules do not know is entered with no list, as before; and that a list handed
// by the one who makes the door is the one passed. What the door loads for a list is the door's own
// (src/world/, tests/world/). No number of the game and no word of it is typed: the levels are the data's.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { WorldBoot } from '../../src/app/world';
import type { Install, WorldDoor } from '../../src/app/world';
import { levelLooks } from '../../src/scenes/level/level-looks';
import { buildData, levelId } from '../../src/sim/contract/index';

/** The patience of a clause that reads the data of every level, its own named number. */
const LIMIT_MS = 60_000;
const MADE_UP = 'made_up_land';

const data = buildData();
const LEVELS: string[] = data.tables.levels.flatMap((land) => land.levels.map((l) => levelId({ land: land.number, level: l.level })));

interface Asked { level: string; shown: unknown; words: number }
/** A door that writes down what each `enter` was given, and answers at once. */
const madeUp = (): { install: Install; asked: Asked[] } => {
  const asked: Asked[] = [];
  const door = {
    ready: Promise.resolve(true),
    enter: (...given: unknown[]) => { asked.push({ level: given[0] as string, shown: given[1], words: given.length }); return Promise.resolve(true); },
    leave: () => {},
    faults: () => [],
  } as unknown as WorldDoor;
  return { install: () => door, asked };
};

describe('the scene\'s list of a level\'s bodies is handed to the door\'s enter', { timeout: LIMIT_MS }, () => {
  it('every level of the game: enter is given the level and the scene\'s levelLooks of it', async () => {
    expect(LEVELS.length).toBeGreaterThan(0);
    for (const level of LEVELS) {
      const made = madeUp();
      const world = new WorldBoot(made.install);
      expect(await world.begin(level), level).toBe(true);
      expect(made.asked.length, level).toBe(1);
      const looks = levelLooks(level);
      expect(looks.length, level).toBeGreaterThan(0);
      expect(made.asked[0], level).toEqual({ level, shown: looks, words: [level, looks].length });
    }
  });

  it('the list bears a body the level\'s own fights do not name by that form on some level (an event\'s): the reason the list is handed', () => {
    // The forms of all levels' lists: more than one form stands in them, so a door that reads the level's own groups alone would miss some.
    const forms = new Set(LEVELS.flatMap((level) => levelLooks(level).map((l) => l.form)));
    expect(forms.size).toBeGreaterThan(1);
  });

  it('a level the rules do not know is entered with no list, as before, and nothing throws', async () => {
    const made = madeUp();
    const world = new WorldBoot(made.install);
    expect(await world.begin(MADE_UP)).toBe(true);
    expect(made.asked).toEqual([{ level: MADE_UP, shown: undefined, words: [MADE_UP, undefined].length }]);
  });

  it('a list given by the one who makes the door is the one handed on', async () => {
    const made = madeUp();
    const own = [{ look: 'made_up_look', form: 'made_up_form', picture: undefined }];
    const world = new WorldBoot(made.install, () => own);
    expect(await world.begin(MADE_UP)).toBe(true);
    expect(made.asked[0]!.shown).toBe(own);
  });
});
