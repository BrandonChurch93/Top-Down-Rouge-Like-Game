// THE FIRST LAND IS ASKED OF THE NET WHEN THE TITLE STANDS (the lead's ruling of Dec 6, 2026, 6:58 AM MT, on the
// measure of the Title on a held line: a player who presses RIDE at once waits 36 s at 1,500,000 B a second
// while 53 million B come; "the land is asked as soon as the Title stands, beside the ride's rows of the kit
// and before the menus' rows. Which land: the one the save's Resume names, else land 1"). The door's own word
// for it is `warm` (src/world/index.ts, THE WARMING, the lead's YES of Dec 5, 2026, 9:10 PM MT: "for the one
// who knows a level before it is entered (the Title, before RIDE is pressed)": the land's list and sheets are
// asked of the net and left to the browser, nothing is decoded, no texture is made, nothing is for the card).
// What is held here is the app's door (src/app/world.ts `WorldBoot.warm`) on doors that are made up: that the
// word is called with the level and the bodies it can show, once a level, never for a level that is entered or
// asked for, and that a door without the word or with a word that fails stops nothing. What the word fetches
// is the door's own (src/world/). That the page calls it when its first screen stands needs a browser:
// tests/app/pointer-ride-check.mjs. No number of the game, no word of it.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { noWorld, WorldBoot } from '../../src/app/world';
import type { Install, LooksOf, WorldDoor } from '../../src/app/world';

/** Turns of the queue awaited after an answer: more than the app's door chains (a patience of the test, no number of the game). */
const TURNS = 8;
const [LAND, OTHER] = ['made_up_land', 'made_up_other'];
const BODY = { look: 'made_up_look', form: 'made_up_form' };
const looks: LooksOf = (level) => (level === LAND ? [BODY] : undefined);

interface MadeUp { install: Install; answer(level: string): Promise<void>; log: string[] }
/** A door whose lands answer when the test says; every call of `warm` is written in the log. */
const madeUp = (warm: ((log: string[]) => WorldDoor['warm']) | null): MadeUp => {
  const log: string[] = [];
  const waits = new Map<string, (painted: boolean) => void>();
  const word = warm === null ? undefined : warm(log);
  const door: WorldDoor = {
    ready: Promise.resolve(true),
    enter: (level) => { log.push(`enter ${level}`); return new Promise<boolean>((answer) => { waits.set(level, answer); }); },
    leave: (level) => { log.push(`leave ${level}`); },
    faults: () => [],
    ...(word === undefined ? {} : { warm: word }),
  };
  return { install: () => door, log, answer: async (level) => { waits.get(level)!(true); for (let i = 0; i < TURNS; i++) await Promise.resolve(); } };
};
const keeps = (log: string[]): WorldDoor['warm'] => (level, shown) => { log.push(`warm ${level} ${JSON.stringify(shown ?? null)}`); };

describe('the land a player is likely to ride first is asked of the net before the press', () => {
  it('the door\'s word is called with the level and the bodies it can show, and nothing is entered', () => {
    const made = madeUp(keeps);
    const world = new WorldBoot(made.install, looks);
    world.warm(LAND);
    expect(made.log).toEqual([`warm ${LAND} ${JSON.stringify([BODY])}`]);
    expect(world.report()).toMatchObject({ level: null, entering: false, painted: false });
  });

  it('once a level: told again it asks nothing again; another level is asked', () => {
    const made = madeUp(keeps);
    const world = new WorldBoot(made.install, looks);
    world.warm(LAND);
    world.warm(LAND);
    world.warm(OTHER);
    expect(made.log).toEqual([`warm ${LAND} ${JSON.stringify([BODY])}`, `warm ${OTHER} null`]);
  });

  it('a level that is asked for or entered is not warmed: its own load asks for its files', async () => {
    const made = madeUp(keeps);
    const world = new WorldBoot(made.install, looks);
    void world.ask(LAND);
    world.warm(LAND);
    await made.answer(LAND);
    world.warm(LAND);
    expect(made.log).toEqual([`enter ${LAND}`]);
  });

  it('a door without the word, and no painted world: nothing is asked and nothing fails', () => {
    const made = madeUp(null);
    new WorldBoot(made.install, looks).warm(LAND);
    expect(made.log).toEqual([]);
    expect(() => new WorldBoot(noWorld).warm(LAND)).not.toThrow();
  });

  it('a word that throws stops nothing: the level is entered as before', async () => {
    const made = madeUp((log) => (level) => { log.push(`warm ${level}`); throw new Error('made up'); });
    const world = new WorldBoot(made.install, looks);
    expect(() => world.warm(LAND)).not.toThrow();
    const begun = world.begin(LAND);
    await made.answer(LAND);
    expect(await begun).toBe(true);
    expect(made.log).toEqual([`warm ${LAND}`, `enter ${LAND}`]);
  });
});
