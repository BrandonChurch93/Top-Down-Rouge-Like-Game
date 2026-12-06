// EACH SHEET OF A PACK IS SENT TO THE CARD BEFORE THE LAND'S FIRST STEP (the lead's ruling of Dec 4, 2026,
// 4:56 PM MT, cure (b) of the 2048 px packs, as the sheets builder's mail of 7:34 PM MT names it: "where
// WorldBoot.begin's `door.enter(level)` answers and before the scene's first step, for each `t` of
// `door.sheets(level)`: `renderer.texture.initSource(t.source)`"; NO WAIT INSIDE A RIDE, the lead's order of
// 12:57 PM MT). What is held here is the app's door (src/app/world.ts, `WorldBoot.card` and `begin`) on doors
// and sheets that are made up: which sheets are sent, when, in what order, and that a door without the word, a
// page without a renderer and a sheet that cannot be sent leave the level's beginning as it was. That the
// sheets are then on the card at the ride's first step, and none comes later, needs a browser: the page's check
// is tests/doorways/picture-memory-check.mjs. No number of the game, no word of it.
import '../ui/fit/limit-files';
import type { Texture } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { noWorld, WorldBoot } from '../../src/app/world';
import type { Install, WorldDoor } from '../../src/app/world';

/** A made-up sheet: the door's own object, told apart by its name. */
const sheet = (name: string): Texture => ({ label: name }) as unknown as Texture;
const nameOf = (sent: Texture): string => (sent as unknown as { label: string }).label;
const [LAND, OTHER] = ['made_up_land', 'made_up_other'];
const [SHARED, FIRST, SECOND] = ['shared', 'first', 'second'];

/** A door whose lands answer when the test says, and whose sheets are the names given a level. */
interface MadeUp { install: Install; answer(level: string, painted: boolean): Promise<void>; log: string[] }
const madeUp = (sheets: Record<string, readonly string[]> | null): MadeUp => {
  const log: string[] = [];
  const waits = new Map<string, (painted: boolean) => void>();
  const door: WorldDoor = {
    ready: Promise.resolve(true),
    enter: (level) => new Promise<boolean>((answer) => { waits.set(level, answer); }),
    leave: (level) => { log.push(`left ${level}`); },
    faults: () => [],
    ...(sheets === null ? {} : { sheets: (level: string) => (sheets[level] ?? []).map(sheet) }),
  };
  return {
    install: () => door,
    log,
    // The door's answer, and the turns of the queue that carry it through the app's door.
    answer: async (level, painted) => { waits.get(level)!(painted); for (let i = 0; i < TURNS; i++) await Promise.resolve(); },
  };
};
/** Turns of the queue awaited after an answer: more than the app's door chains (a patience of the test, no number of the game). */
const TURNS = 8;
const STANDS = { [LAND]: [SHARED, FIRST, SECOND], [OTHER]: [SHARED] };

describe('each sheet of a level is sent to the card when its land has answered', () => {
  it('every sheet the door names for the level is sent, once, the shared pack\'s first, in the door\'s order', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    void world.begin(LAND);
    await made.answer(LAND, true);
    expect(sent).toEqual([SHARED, FIRST, SECOND]);
  });

  it('nothing is sent before the door has answered', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    void world.begin(LAND);
    for (let i = 0; i < TURNS; i++) await Promise.resolve();
    expect(sent).toEqual([]);
  });

  it('the sheets are sent before the beginning answers: the page\'s wait for the land holds the sending', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const order: string[] = [];
    world.card((s) => { order.push(nameOf(s)); });
    const begun = world.begin(LAND).then(() => { order.push('begun'); });
    await made.answer(LAND, true);
    await begun;
    expect(order).toEqual([SHARED, FIRST, SECOND, 'begun']);
  });

  it('a land that answers that it does not stand: what the door still names (the shared pack) is sent', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    const begun = world.begin(OTHER);
    await made.answer(OTHER, false);
    expect(await begun).toBe(false);
    expect(sent).toEqual([SHARED]);
  });

  it('a door without the word sends nothing, and the level begins as before', async () => {
    const made = madeUp(null);
    const world = new WorldBoot(made.install);
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    const begun = world.begin(LAND);
    await made.answer(LAND, true);
    expect(await begun).toBe(true);
    expect(sent).toEqual([]);
    expect(world.report().painted).toBe(true);
  });

  it('no painted world: nothing is sent', async () => {
    const world = new WorldBoot(noWorld);
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    expect(await world.begin(LAND)).toBe(false);
    expect(sent).toEqual([]);
  });

  it('a page that gave no renderer (Node, a test): the level begins as before', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const begun = world.begin(LAND);
    await made.answer(LAND, true);
    expect(await begun).toBe(true);
    expect(world.report().painted).toBe(true);
  });

  it('a sheet that cannot be sent stops neither the sheets after it nor the level', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const sent: string[] = [];
    world.card((s) => { if (nameOf(s) === FIRST) throw new Error(FIRST); sent.push(nameOf(s)); });
    const begun = world.begin(LAND);
    await made.answer(LAND, true);
    expect(await begun).toBe(true);
    expect(sent).toEqual([SHARED, SECOND]);
  });

  it('the same level again (Retry, Restart) keeps its pictures and sends nothing again', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    void world.begin(LAND);
    await made.answer(LAND, true);
    await world.begin(LAND);
    expect(sent).toEqual([SHARED, FIRST, SECOND]);
  });

  it('an answer that comes after another level began sends nothing for the level left', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    void world.begin(LAND);
    void world.begin(OTHER);
    await made.answer(LAND, true);
    expect(sent).toEqual([]);
    await made.answer(OTHER, true);
    expect(sent).toEqual([SHARED]);
  });

  it('a renderer given after the land has answered: the sheets of the level that stands are sent then', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    void world.begin(LAND);
    await made.answer(LAND, true);
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    expect(sent).toEqual([SHARED, FIRST, SECOND]);
  });

  it('a renderer given before any level begins sends nothing', () => {
    const world = new WorldBoot(madeUp(STANDS).install);
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    expect(sent).toEqual([]);
  });
});

// A LAND ASKED FOR AT A PRESS GOES TO THE CARD WHEN THE MENUS ARE LET GO (the lead's YES of Dec 6, 2026, 5:52 AM
// MT, finding (1) of the stand-in red: by R119 the press asks the land while the menu stands, and the door sent
// its sheets to the card at its answer, so a land's pictures and the menus' were on the card together until the
// ride began; row O619, tests/doorways/stand-in-check.mjs line 6: the ledger's peak is the base and the HEAVIER
// of the menus and a land, never both). The asking sends nothing. The ride's beginning sends, and where the kit
// was told the ride with its list, when the kit has answered that telling: the menus are let go then.
describe('a land asked for at a press is sent to the card when the menus are let go, not when the door answers', () => {
  /** A kit whose answer to a telling comes when the test says. */
  const kitOf = (): { hold(word: string): Promise<void>; answer(): Promise<void>; told: string[] } => {
    const told: string[] = [];
    let settle: () => void = () => undefined;
    return {
      told,
      hold: (word) => { told.push(word); return new Promise<void>((done) => { settle = done; }); },
      answer: async () => { settle(); for (let i = 0; i < TURNS; i++) await Promise.resolve(); },
    };
  };

  it('the asking sends nothing, though the door has answered and the land stands', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    const asked = world.ask(LAND);
    await made.answer(LAND, true);
    expect(await asked).toBe(true);
    expect(world.report().painted).toBe(true);
    expect(sent).toEqual([]);
  });

  it('the ride\'s beginning sends them, once, in the door\'s order, and enters nothing again', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    const asked = world.ask(LAND);
    await made.answer(LAND, true);
    await asked;
    expect(await world.begin(LAND)).toBe(true);
    expect(sent).toEqual([SHARED, FIRST, SECOND]);
    await world.begin(LAND);
    expect(sent).toEqual([SHARED, FIRST, SECOND]);
    expect(made.log).toEqual([]);
  });

  it('where the kit is told the ride with its list, they are sent when the kit has answered, and the ride waits until then', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const kit = kitOf();
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    const asked = world.ask(LAND);
    await made.answer(LAND, true);
    await asked;
    void world.holds(kit, 'run', [FIRST]);
    void world.begin(LAND);
    for (let i = 0; i < TURNS; i++) await Promise.resolve();
    expect(kit.told).toEqual(['run']);
    expect(sent).toEqual([]);
    expect(world.entering()).toBe(true);
    await kit.answer();
    expect(sent).toEqual([SHARED, FIRST, SECOND]);
    expect(world.entering()).toBe(false);
  });

  it('a land that answers after the kit has: sent at its answer, as a ride begun by no press', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const kit = kitOf();
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    void world.holds(kit, 'run', [FIRST]);
    void world.begin(LAND);
    await kit.answer();
    expect(sent).toEqual([]);
    await made.answer(LAND, true);
    expect(sent).toEqual([SHARED, FIRST, SECOND]);
  });

  it('a land asked for and left (the plate\'s BACK, a ride that did not begin) was never sent, and one asked again is sent at its own ride', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    const asked = world.ask(LAND);
    await made.answer(LAND, true);
    await asked;
    world.end();
    expect(made.log).toEqual([`left ${LAND}`]);
    expect(sent).toEqual([]);
    const again = world.ask(LAND);
    await made.answer(LAND, true);
    await again;
    expect(sent).toEqual([]);
    void world.begin(LAND);
    expect(sent).toEqual([SHARED, FIRST, SECOND]);
  });

  it('a renderer given after an asking answered sends nothing until the ride begins', async () => {
    const made = madeUp(STANDS);
    const world = new WorldBoot(made.install);
    const asked = world.ask(LAND);
    await made.answer(LAND, true);
    await asked;
    const sent: string[] = [];
    world.card((s) => { sent.push(nameOf(s)); });
    expect(sent).toEqual([]);
    void world.begin(LAND);
    expect(sent).toEqual([SHARED, FIRST, SECOND]);
  });
});
