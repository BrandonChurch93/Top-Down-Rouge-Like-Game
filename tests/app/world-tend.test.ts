// THE STAGES OF A LEVEL, THE PAGE'S TWO LINES (src/world/index.ts `WorldDoor.enter` and `WorldDoor.tend`, the
// contract of the call agreed with the lead Dec 7, 2026, 11:40 PM and 11:43 PM MT; the lead's order of Dec 8,
// 2026, 2:35 AM MT, to the screens: "your two lines for the stages"). What is held here is the app's door
// (src/app/world.ts `WorldBoot.begin`, `ask`, `renewing`, `pictured`, `tend`) on a door, sheets and a state
// that are made up:
//  - THE RIDE'S STATE GOES TO THE DOOR: the played game hands the ride's own state at a ride's beginning and
//    `null` at the press; the driven drive hands no third word at all.
//  - THE SAME LEVEL AGAIN (Retry, Restart; a land asked for at the press) is entered again with the ride's
//    state, with no leave between; the page is told to take no step and not to tend until the door answers and
//    one picture more has passed, so the picture after it is a first picture of the page's clock.
//  - ONCE A PICTURE the door is tended with the level, the state and the page's word of rest; what it gives
//    back is sent to the card in that call, in its order, and the door is told of each one sent.
//  - Nothing of it before the land went to the card, while a level is brought to its ride, on a driven page,
//    on a door without the word, on a page without a renderer.
// That the sheets then lie on the card in that picture, and what the glass holds through it, needs a browser:
// the sheets builder's probe (tests/world/sheets/dev/staged-probe.mjs). No number of the game, no word of it.
import '../ui/fit/limit-files';
import type { Texture } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { WorldBoot } from '../../src/app/world';
import type { Install, WorldDoor } from '../../src/app/world';
import type { State } from '../../src/sim/contract/index';

/** A made-up sheet: the door's own object, told apart by its name. */
const sheet = (name: string): Texture => ({ label: name }) as unknown as Texture;
const nameOf = (sent: Texture): string => (sent as unknown as { label: string }).label;
/** A made-up state of a ride: the door's own to read, told apart by its name. */
const stateOf = (name: string): State => ({ label: name }) as unknown as State;
const rideOf = (ride: unknown): string => (ride === null ? 'null' : ride === undefined ? 'absent' : (ride as { label: string }).label);
const [LAND, OTHER] = ['made_up_land', 'made_up_other'];
const [SHARED, FIRST, LAST, LATER] = ['shared', 'first', 'last', 'later'];
const [RIDE, AGAIN] = ['the ride', 'the ride again'];
/** Turns of the queue awaited after an answer: more than the app's door chains (a patience of the test, no number of the game). */
const TURNS = 8;
const turns = async (): Promise<void> => { for (let i = 0; i < TURNS; i++) await Promise.resolve(); };

/** One call of the door's `enter`: the level, how many words it was handed, and its third. */
interface Entered { level: string; words: number; ride: string }
/** One call of the door's `tend`. */
interface Tended { level: string; state: string; atRest: boolean | undefined }
interface MadeUp {
  install: Install;
  entered: Entered[];
  tended: Tended[];
  log: string[];
  /** The sheets the next `tend` gives back, once. */
  due(names: readonly string[]): void;
  /** The oldest unanswered `enter` answers, and the turns of the queue that carry it. */
  answer(): Promise<void>;
}
/** A door whose lands answer when the test says; `tends`: it bears the word `tend`. */
const madeUp = (tends = true): MadeUp => {
  const entered: Entered[] = [];
  const tended: Tended[] = [];
  const log: string[] = [];
  const waits: ((painted: boolean) => void)[] = [];
  let owed: readonly string[] = [];
  const door: WorldDoor = {
    ready: Promise.resolve(true),
    enter: (...words: [string, unknown?, (State | null)?]) => {
      entered.push({ level: words[0], words: words.length, ride: rideOf(words[2]) });
      log.push(`entered ${words[0]}`);
      return new Promise<boolean>((answer) => { waits.push(answer); });
    },
    leave: (level) => { log.push(`left ${level}`); },
    faults: () => [],
    sheets: () => [sheet(SHARED), sheet(FIRST)],
    carded: (sent) => { log.push(`carded ${nameOf(sent)}`); },
    ...(tends ? { tend: (level: string, state: State, atRest?: boolean) => { tended.push({ level, state: rideOf(state), atRest }); const now = owed; owed = []; return now.map(sheet); } } : {}),
  };
  return { install: () => door, entered, tended, log, due: (names) => { owed = names; }, answer: async () => { waits.shift()!(true); await turns(); } };
};

/** A page: the app's door on a made-up door, with the renderer's call; `played` as the page says it of itself. */
function pageOf(made: MadeUp, played: boolean): { world: WorldBoot; sent: string[] } {
  const world = new WorldBoot(made.install);
  const sent: string[] = [];
  world.card((s) => { sent.push(nameOf(s)); made.log.push(`sent ${nameOf(s)}`); }, played);
  return { world, sent };
}
/** A played page whose ride of `LAND` has begun and whose land has answered and gone to the card. */
async function riding(made: MadeUp): Promise<{ world: WorldBoot; sent: string[] }> {
  const page = pageOf(made, true);
  const begun = page.world.begin(LAND, stateOf(RIDE));
  await made.answer();
  expect(await begun).toBe(true);
  expect(page.sent).toEqual([SHARED, FIRST]);
  page.sent.length = 0;
  made.log.length = 0;
  return page;
}

describe('the ride\'s own state goes to the world\'s door', () => {
  it('the played game hands the state at a ride\'s beginning', async () => {
    const made = madeUp();
    const { world } = pageOf(made, true);
    const state = stateOf(RIDE);
    void world.begin(LAND, state);
    await made.answer();
    expect(made.entered).toEqual([{ level: LAND, words: [LAND, [], state].length, ride: RIDE }]);
  });

  it('the played game hands null at the press, where no state stands yet', async () => {
    const made = madeUp();
    const { world } = pageOf(made, true);
    const asked = world.ask(LAND);
    await made.answer();
    expect(await asked).toBe(true);
    expect(made.entered).toEqual([{ level: LAND, words: [LAND, [], null].length, ride: 'null' }]);
  });

  it('THE DRIVEN DRIVE HANDS NOTHING: two words, with a state at hand or none', async () => {
    const made = madeUp();
    const { world } = pageOf(made, false);
    void world.begin(LAND, stateOf(RIDE));
    await made.answer();
    expect(made.entered).toEqual([{ level: LAND, words: [LAND, []].length, ride: 'absent' }]);
    expect(world.renewing()).toBe(false);
  });

  it('a page that never said what it is (no renderer: Node) hands two words', async () => {
    const made = madeUp();
    const world = new WorldBoot(made.install);
    void world.begin(LAND, stateOf(RIDE));
    await made.answer();
    expect(made.entered.map((e) => e.words)).toEqual([[LAND, []].length]);
  });
});

describe('the same level again is entered again with its ride\'s state', () => {
  it('Retry, Restart: the door is entered again, with the new ride\'s state and no leave between', async () => {
    const made = madeUp();
    const { world } = await riding(made);
    void world.begin(LAND, stateOf(AGAIN));
    expect(made.entered.map((e) => e.ride)).toEqual([RIDE, AGAIN]);
    expect(made.entered.every((e) => e.level === LAND)).toBe(true);
    expect(made.log.filter((line) => line.startsWith('left'))).toEqual([]);
    // The level stands: its beginning answers at once, and the scene is not hidden for it.
    expect(world.entering()).toBe(false);
  });

  it('a land asked for at the press is entered again with the state when its ride begins', async () => {
    const made = madeUp();
    const { world } = pageOf(made, true);
    const asked = world.ask(LAND);
    await made.answer();
    await asked;
    void world.begin(LAND, stateOf(RIDE));
    expect(made.entered.map((e) => e.ride)).toEqual(['null', RIDE]);
    expect(made.log.filter((line) => line.startsWith('left'))).toEqual([]);
  });

  it('NO STEP AND NO TEND UNTIL THE DOOR ANSWERS, AND ONE PICTURE MORE: the picture after it is the clock\'s first', async () => {
    const made = madeUp();
    const { world, sent } = await riding(made);
    expect(world.renewing()).toBe(false);
    void world.begin(LAND, stateOf(AGAIN));
    expect(world.renewing()).toBe(true);
    // Pictures pass while the door has not answered: the hold stands, and the door is not tended.
    made.due([LAST]);
    world.pictured();
    world.tend(stateOf(AGAIN), true);
    world.pictured();
    expect(world.renewing()).toBe(true);
    expect(made.tended).toEqual([]);
    // The answer comes between two pictures: the hold stands for one picture more.
    await made.answer();
    expect(world.renewing()).toBe(true);
    world.tend(stateOf(AGAIN), true);
    expect(made.tended).toEqual([]);
    world.pictured();
    expect(world.renewing()).toBe(false);
    // The first picture of the ride: the door is tended, and what the answer brought goes to the card in it.
    world.tend(stateOf(AGAIN), false);
    expect(made.tended).toEqual([{ level: LAND, state: AGAIN, atRest: false }]);
    expect(sent).toEqual([LAST]);
  });

  it('another level leaves the one before and is entered once, with its state: nothing is brought again', async () => {
    const made = madeUp();
    const { world } = await riding(made);
    void world.begin(OTHER, stateOf(AGAIN));
    expect(made.log).toEqual([`left ${LAND}`, `entered ${OTHER}`]);
    expect(made.entered[made.entered.length - 1]).toEqual({ level: OTHER, words: [OTHER, [], null].length, ride: AGAIN });
    expect(world.renewing()).toBe(false);
  });

  it('a level left while it was brought to its ride holds nothing more', async () => {
    const made = madeUp();
    const { world } = await riding(made);
    void world.begin(LAND, stateOf(AGAIN));
    expect(world.renewing()).toBe(true);
    void world.begin(OTHER, stateOf(RIDE));
    expect(world.renewing()).toBe(false);
    // The answer of the entering that was left changes nothing.
    await made.answer();
    expect(world.renewing()).toBe(false);
  });
});

describe('once a picture the door is tended, and what it gives back goes to the card', () => {
  it('the door is handed the level, the state and the page\'s word of rest, each picture', async () => {
    const made = madeUp();
    const { world } = await riding(made);
    world.tend(stateOf(RIDE), false);
    world.tend(stateOf(AGAIN), true);
    expect(made.tended).toEqual([{ level: LAND, state: RIDE, atRest: false }, { level: LAND, state: AGAIN, atRest: true }]);
  });

  it('each sheet given back is sent in that call, in the door\'s order, and the door is told of each one sent', async () => {
    const made = madeUp();
    const { world, sent } = await riding(made);
    made.due([LAST, LATER]);
    world.tend(stateOf(RIDE), true);
    expect(sent).toEqual([LAST, LATER]);
    expect(made.log).toEqual([`sent ${LAST}`, `carded ${LAST}`, `sent ${LATER}`, `carded ${LATER}`]);
    // Nothing is due in the picture after: nothing is sent again.
    world.tend(stateOf(RIDE), true);
    expect(sent).toEqual([LAST, LATER]);
  });

  it('a sheet that cannot be sent is not told, and the ones after it are sent', async () => {
    const made = madeUp();
    const world = new WorldBoot(made.install);
    const sent: string[] = [];
    world.card((s) => { if (nameOf(s) === LAST) throw new Error('made up'); sent.push(nameOf(s)); }, true);
    const begun = world.begin(LAND, stateOf(RIDE));
    await made.answer();
    await begun;
    made.log.length = 0;
    made.due([LAST, LATER]);
    world.tend(stateOf(RIDE), true);
    expect(sent.slice(-1)).toEqual([LATER]);
    expect(made.log).toEqual([`carded ${LATER}`]);
  });

  it('nothing before the land has answered and gone to the card', async () => {
    const made = madeUp();
    const { world, sent } = pageOf(made, true);
    void world.begin(LAND, stateOf(RIDE));
    made.due([LAST]);
    world.tend(stateOf(RIDE), true);
    expect(made.tended).toEqual([]);
    await made.answer();
    world.tend(stateOf(RIDE), true);
    expect(made.tended.length).toBe(1);
    expect(sent).toEqual([SHARED, FIRST, LAST]);
  });

  it('the driven drive tends nothing', async () => {
    const made = madeUp();
    const { world, sent } = pageOf(made, false);
    const begun = world.begin(LAND, stateOf(RIDE));
    await made.answer();
    await begun;
    made.due([LAST]);
    world.tend(stateOf(RIDE), true);
    expect(made.tended).toEqual([]);
    expect(sent).toEqual([SHARED, FIRST]);
  });

  it('a door without the word, and a door that throws: nothing is sent, and nothing stops', async () => {
    const plain = madeUp(false);
    const first = await riding(plain);
    expect(() => first.world.tend(stateOf(RIDE), true)).not.toThrow();
    expect(first.sent).toEqual([]);
    const made = madeUp();
    const door = made.install();
    const second = await riding({ ...made, install: () => ({ ...door, tend: () => { throw new Error('made up'); } }) });
    expect(() => second.world.tend(stateOf(RIDE), true)).not.toThrow();
    expect(second.sent).toEqual([]);
  });

  it('after the level is let go nothing is tended', async () => {
    const made = madeUp();
    const { world } = await riding(made);
    world.end();
    world.tend(stateOf(RIDE), true);
    expect(made.tended).toEqual([]);
  });
});
