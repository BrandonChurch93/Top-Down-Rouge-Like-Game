// A LEVEL'S GROUPS ARE FETCHED AHEAD WHILE THE LEVEL BEFORE IT IS PLAYED (the lead's order of Dec 5, 2026,
// 3:51 AM MT, for the level that loads its own bodies; the word settled with the sheets builder, 3:57 AM MT:
// "`WorldDoor.ahead?(level: string): void`, optional as `sheets` and `missing` are. Its argument is the level
// BEING PLAYED (the one `enter` just answered for); the door itself names what follows it [...] and asks the
// net for the sheet files of that level's groups that do not stand: a plain fetch into the browser's own
// cache, NOT decoded, no texture made, nothing for the card. It returns nothing, never throws, never rejects,
// writes no fault [...]. Called ONCE a level [...]: in begin's then, after `enter(level)` answered and the
// sheets went to the card; never awaited by the ride"). What is held here is the app's door (src/app/world.ts,
// `WorldBoot.begin`) on doors that are made up: that the word is called, with which level, when and how often,
// and that a door without the word or with a word that fails leaves the level's beginning as it was. What the
// word fetches is the door's own (src/world/). No number of the game, no word of it.
//
// WHEN, RULED ANEW (the lead, Dec 5, 2026, 9:10 PM MT, row (a), on the sheets builder's measure: "of 17 sheets
// fetched after RIDE on level 1, 7 (7,256,886 B) are LEVEL 2's, fired by src/app/world.ts l.210 when level 1's
// land answers"; "RULED: (a) ahead is called at the rides first step, not at the lands answer"): the word is
// called when the ride of the level takes its FIRST STEP (`WorldBoot.stepped`, which the page calls at every
// step of a ride), once a level, and no more at the land's answer. The settled word's "in begin's then, after
// `enter(level)` answered" above is the time before this ruling.
import '../ui/fit/limit-files';
import type { Texture } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { WorldBoot } from '../../src/app/world';
import type { Install, WorldDoor } from '../../src/app/world';

/** The patience of a clause, its own named number (no test stands on the runner's own). */
const LIMIT_MS = 60_000;
/** Turns of the queue awaited after an answer: more than the app's door chains (a patience of the test, no number of the game). */
const TURNS = 8;
const [LAND, OTHER] = ['made_up_land', 'made_up_other'];
const [SHARED, FIRST] = ['shared', 'first'];
const sheet = (name: string): Texture => ({ label: name }) as unknown as Texture;
const nameOf = (sent: Texture): string => (sent as unknown as { label: string }).label;
const turns = async (): Promise<void> => { for (let i = 0; i < TURNS; i++) await Promise.resolve(); };

/** What a made-up door carries beside the four words every door has. */
interface Words { ahead?: (level: string) => void; missing?: (level: string) => readonly string[] }
interface MadeUp { install: Install; answer(level: string, painted: boolean): Promise<void>; log: string[] }
/** A door whose lands answer when the test says; every call of `ahead` is written in the log as `ahead <level>`. */
const madeUp = (words: (log: string[]) => Words): MadeUp => {
  const log: string[] = [];
  const waits = new Map<string, (painted: boolean) => void>();
  const door: WorldDoor = {
    ready: Promise.resolve(true),
    enter: (level) => new Promise<boolean>((answer) => { waits.set(level, answer); }),
    leave: (level) => { log.push(`left ${level}`); },
    faults: () => [],
    sheets: () => [SHARED, FIRST].map(sheet),
    ...words(log),
  };
  return { install: () => door, log, answer: async (level, painted) => { waits.get(level)!(painted); await turns(); } };
};
const withAhead = (log: string[]): Words => ({ ahead: (level) => { log.push(`ahead ${level}`); } });
const aheads = (log: readonly string[]): string[] => log.filter((line) => line.startsWith('ahead '));

describe('a level\'s groups are fetched ahead while the level before it is played', { timeout: LIMIT_MS }, () => {
  it('the door\'s word is called once with the level being played, at the ride\'s first step', async () => {
    const made = madeUp(withAhead);
    const world = new WorldBoot(made.install);
    void world.begin(LAND);
    await made.answer(LAND, true);
    world.stepped();
    expect(aheads(made.log)).toEqual([`ahead ${LAND}`]);
  });

  it('it is NOT called at the land\'s answer: the land has answered, no step is taken, nothing is asked ahead', async () => {
    const made = madeUp(withAhead);
    const world = new WorldBoot(made.install);
    const begun = world.begin(LAND);
    await made.answer(LAND, true);
    expect(await begun).toBe(true);
    expect(aheads(made.log)).toEqual([]);
  });

  it('the steps after the first ask nothing more', async () => {
    const made = madeUp(withAhead);
    const world = new WorldBoot(made.install);
    void world.begin(LAND);
    await made.answer(LAND, true);
    for (let step = 0; step < TURNS; step++) world.stepped();
    expect(aheads(made.log)).toEqual([`ahead ${LAND}`]);
  });

  it('a step before the door has answered asks nothing, and the first step after the answer does', async () => {
    const made = madeUp(withAhead);
    const world = new WorldBoot(made.install);
    void world.begin(LAND);
    await turns();
    world.stepped();
    expect(aheads(made.log)).toEqual([]);
    await made.answer(LAND, true);
    world.stepped();
    expect(aheads(made.log)).toEqual([`ahead ${LAND}`]);
  });

  it('a step with no level begun asks nothing', () => {
    const made = madeUp(withAhead);
    const world = new WorldBoot(made.install);
    world.stepped();
    expect(aheads(made.log)).toEqual([]);
  });

  it('it is called after the level\'s sheets went to the card and after the beginning answered', async () => {
    const made = madeUp(withAhead);
    const world = new WorldBoot(made.install);
    world.card((s) => { made.log.push(nameOf(s)); });
    const begun = world.begin(LAND).then(() => { made.log.push('begun'); });
    await made.answer(LAND, true);
    await begun;
    world.stepped();
    expect(made.log).toEqual([SHARED, FIRST, 'begun', `ahead ${LAND}`]);
  });

  it('the step does not wait for what the word starts: it returns while a fetch ahead is still on its way', async () => {
    let [called, fetched] = [false, false];
    const made = madeUp(() => ({ ahead: () => { called = true; void new Promise<void>(() => { /* a fetch that never ends */ }).then(() => { fetched = true; }); } }));
    const world = new WorldBoot(made.install);
    const begun = world.begin(LAND);
    await made.answer(LAND, true);
    expect(await begun).toBe(true);
    world.stepped();
    expect(called).toBe(true);
    expect(fetched).toBe(false);
  });

  it('a door without the word: the level begins as before', async () => {
    const made = madeUp(() => ({}));
    const world = new WorldBoot(made.install);
    const begun = world.begin(LAND);
    await made.answer(LAND, true);
    expect(await begun).toBe(true);
    expect(() => world.stepped()).not.toThrow();
    expect(world.report().painted).toBe(true);
  });

  it('a word that throws stops neither the step nor what the land answered, and is not called again', async () => {
    const made = madeUp((log) => ({ ahead: (level) => { log.push(`ahead ${level}`); throw new Error(level); } }));
    const world = new WorldBoot(made.install);
    const begun = world.begin(LAND);
    await made.answer(LAND, true);
    expect(await begun).toBe(true);
    expect(() => world.stepped()).not.toThrow();
    expect(() => world.stepped()).not.toThrow();
    expect(world.report().painted).toBe(true);
    expect(aheads(made.log)).toEqual([`ahead ${LAND}`]);
  });

  it('the same level again (Retry, Restart) asks nothing ahead again', async () => {
    const made = madeUp(withAhead);
    const world = new WorldBoot(made.install);
    void world.begin(LAND);
    await made.answer(LAND, true);
    world.stepped();
    await world.begin(LAND);
    await turns();
    world.stepped();
    expect(aheads(made.log)).toEqual([`ahead ${LAND}`]);
  });

  it('another level after it is told in its turn', async () => {
    const made = madeUp(withAhead);
    const world = new WorldBoot(made.install);
    void world.begin(LAND);
    await made.answer(LAND, true);
    world.stepped();
    void world.begin(OTHER);
    await made.answer(OTHER, true);
    world.stepped();
    expect(aheads(made.log)).toEqual([`ahead ${LAND}`, `ahead ${OTHER}`]);
  });

  it('a level that took no step (left before its first) asked nothing ahead', async () => {
    const made = madeUp(withAhead);
    const world = new WorldBoot(made.install);
    void world.begin(LAND);
    await made.answer(LAND, true);
    void world.begin(OTHER);
    await made.answer(OTHER, true);
    world.stepped();
    expect(aheads(made.log)).toEqual([`ahead ${OTHER}`]);
  });

  it('an answer that comes after another level began asks nothing ahead for the level left', async () => {
    const made = madeUp(withAhead);
    const world = new WorldBoot(made.install);
    void world.begin(LAND);
    void world.begin(OTHER);
    await made.answer(LAND, true);
    world.stepped();
    expect(aheads(made.log)).toEqual([]);
    await made.answer(OTHER, true);
    world.stepped();
    expect(aheads(made.log)).toEqual([`ahead ${OTHER}`]);
  });

  it('an answer that comes after the level was left asks nothing ahead', async () => {
    const made = madeUp(withAhead);
    const world = new WorldBoot(made.install);
    void world.begin(LAND);
    world.end();
    await made.answer(LAND, true);
    world.stepped();
    expect(aheads(made.log)).toEqual([]);
  });

  it('a level that does not start because a pack of it does not stand (R119) asks nothing ahead', async () => {
    const made = madeUp((log) => ({ ...withAhead(log), missing: () => [SHARED] }));
    const world = new WorldBoot(made.install);
    const asked = world.ask(LAND);
    await made.answer(LAND, false);
    await made.answer(LAND, false);
    expect(await asked).toBe(false);
    world.stepped();
    expect(aheads(made.log)).toEqual([]);
  });

  it('a land that has no pack and is played on its stand-ins is told as any other: the door knows what follows it', async () => {
    const made = madeUp((log) => ({ ...withAhead(log), missing: () => [] }));
    const world = new WorldBoot(made.install);
    const asked = world.ask(LAND);
    await made.answer(LAND, false);
    expect(await asked).toBe(true);
    world.stepped();
    expect(aheads(made.log)).toEqual([`ahead ${LAND}`]);
  });
});
