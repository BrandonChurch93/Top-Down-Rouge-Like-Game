// THE CARD IS TOLD OF, LOST AND BACK (the lead's order of Dec 7, 2026, 2:29 AM MT: "the one who holds the
// renderer tells carded for each sheet of sheets(level) after it is sent, in the played game alone (the driven
// drive is never told); at the return of the card it calls again(), waits for it before the world is drawn for
// a player, sends the sheets and tells carded anew; Resume is held until again() has answered"; the sheets
// builder's door, src/world/index.ts `carded` and `again`). What is held here is the app's door
// (src/app/world.ts `card`, `lost`, `back`, `returning`) on a door and sheets that are made up: who is told,
// when, what is sent anew and when the wait ends. That the bitmaps are then closed and the land is on the card
// again needs a browser: tests/doorways/lost-context-check.mjs and tests/world/sheets/bitmaps-check.mjs.
// No number of the game, no word of it.
import '../ui/fit/limit-files';
import type { Texture } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { WorldBoot } from '../../src/app/world';
import type { Install, WorldDoor } from '../../src/app/world';
import type { State } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';

const sheet = (name: string): Texture => ({ label: name }) as unknown as Texture;
const nameOf = (sent: Texture): string => (sent as unknown as { label: string }).label;
const LAND = 'made_up_land';
const [SHARED, FIRST, SECOND] = ['shared', 'first', 'second'];
const NAMES = [SHARED, FIRST, SECOND];
/** Turns of the queue awaited after an answer: more than the app's door chains (a patience of the test, no number of the game). */
const TURNS = 8;
const turns = async (): Promise<void> => { for (let i = 0; i < TURNS; i++) await Promise.resolve(); };

/** A door whose land answers at once and whose `again` answers when the test says; `words`: with `carded` and `again`, or without. */
interface MadeUp { install: Install; log: string[]; answerAgain(came?: boolean): Promise<void>; asked(): number }
const madeUp = (words: boolean): MadeUp => {
  const log: string[] = [];
  const waits: ((came: boolean) => void)[] = [];
  let asked = 0;
  const sheets = NAMES.map(sheet);
  const door: WorldDoor = {
    ready: Promise.resolve(true),
    enter: () => Promise.resolve(true),
    leave: () => {},
    faults: () => [],
    sheets: () => sheets,
    tend: () => [],
    ...(words ? {
      carded: (s: Texture) => { log.push(`told ${nameOf(s)}`); },
      again: () => { asked += 1; log.push('again'); return new Promise<boolean>((answer) => { waits.push(answer); }); },
    } : {}),
  };
  return {
    install: () => door,
    log,
    asked: () => asked,
    answerAgain: async (came = true) => { waits.shift()!(came); await turns(); },
  };
};
/** A world whose land stands on the card: `tells` as the page says it (the played game true, the driven drive false). */
const standing = async (made: MadeUp, tells: boolean | undefined, cannot: string | null = null): Promise<{ world: WorldBoot; log: string[] }> => {
  const world = new WorldBoot(made.install);
  const send = (s: Texture): void => { if (nameOf(s) === cannot) throw new Error(cannot); made.log.push(`sent ${nameOf(s)}`); };
  if (tells === undefined) world.card(send); else world.card(send, tells);
  void world.begin(LAND);
  await turns();
  return { world, log: made.log };
};
const each = (word: string): string[] => NAMES.map((n) => `${word} ${n}`);
const sentAndTold = NAMES.flatMap((n) => [`sent ${n}`, `told ${n}`]);

describe('the door is told of each sheet sent, in the played game alone', () => {
  it('the played game tells each sheet after it was sent', async () => {
    const { log } = await standing(madeUp(true), true);
    expect(log).toEqual(sentAndTold);
  });

  it('the driven drive is never told, and a page that says nothing tells nothing', async () => {
    expect((await standing(madeUp(true), false)).log).toEqual(each('sent'));
    expect((await standing(madeUp(true), undefined)).log).toEqual(each('sent'));
  });

  it('a sheet that could not be sent is not told: it keeps its picture', async () => {
    const { log } = await standing(madeUp(true), true, FIRST);
    expect(log).toEqual([`sent ${SHARED}`, `told ${SHARED}`, `sent ${SECOND}`, `told ${SECOND}`]);
  });
});

describe('at the return of the card the door loads again, and the land is sent and told anew', () => {
  it('nothing is sent anew and the world waits until `again` has answered; then every sheet is sent and told anew', async () => {
    const made = madeUp(true);
    const { world, log } = await standing(made, true);
    log.length = 0;
    world.lost();
    expect(world.returning()).toBe(false);
    let answered: boolean | null = null;
    void world.back().then((newest) => { answered = newest; });
    await turns();
    expect(log).toEqual(['again']);
    expect(world.returning()).toBe(true);
    expect(answered).toBe(null);
    await made.answerAgain();
    expect(log).toEqual(['again', ...sentAndTold]);
    expect(world.returning()).toBe(false);
    expect(answered).toBe(true);
  });

  it('retries missing sheets before upload and releases Resume even if the retry fails', async () => {
    const made = madeUp(true);
    const { world, log } = await standing(made, true);
    log.length = 0;
    world.lost();
    const back = world.back();
    await turns();
    await made.answerAgain(false);
    expect(world.returning()).toBe(true);
    expect(log).toEqual(['again', 'again']);
    await made.answerAgain(false);
    expect(await back).toBe(true);
    expect(world.returning()).toBe(false);
    expect(log).toEqual(['again', 'again', ...sentAndTold]);
  });

  it('repairs in play after Resume also failed, backing off without repeated requests on a held tick', async () => {
    const made = madeUp(true);
    const { world } = await standing(made, true);
    const step = (tick: number) => world.tend({ clock: { tick } } as State, false);
    world.lost();
    const back = world.back();
    await turns();
    await made.answerAgain(false);
    await made.answerAgain(false);
    await back;
    const resume = world.retryMissingSheets();
    await made.answerAgain(false);
    await resume;
    let tick = ticksOf(100);
    step(tick);
    let requests = 3;
    for (const wait of [1, 2, 4, 8, 8]) {
      tick += ticksOf(wait);
      step(tick - 1);
      expect(made.asked()).toBe(requests);
      step(tick);
      expect(made.asked()).toBe(++requests);
      step(tick);
      await world.retryMissingSheets();
      expect(world.returning()).toBe(false);
      expect(made.asked()).toBe(requests);
      await made.answerAgain(false);
      step(tick);
    }
    await world.begin(LAND);
    step(0);
    step(ticksOf(1));
    expect(made.asked()).toBe(++requests);
    await made.answerAgain();
    step(ticksOf(99));
    step(ticksOf(100));
    expect(made.asked()).toBe(requests);
  });

  it('a return that a newer loss overtook sends nothing and ends nothing: the newest return answers', async () => {
    const made = madeUp(true);
    const { world, log } = await standing(made, true);
    log.length = 0;
    world.lost();
    const first = world.back();
    await turns();
    world.lost();
    const second = world.back();
    await turns();
    await made.answerAgain();
    expect(await first).toBe(false);
    expect(log).toEqual(['again', 'again']);
    expect(world.returning()).toBe(true);
    await made.answerAgain();
    expect(await second).toBe(true);
    expect(log).toEqual(['again', 'again', ...sentAndTold]);
    expect(world.returning()).toBe(false);
  });

  it('a door without the words is waited for by nothing and sent nothing anew', async () => {
    const made = madeUp(false);
    const { world, log } = await standing(made, true);
    expect(log).toEqual(each('sent'));
    log.length = 0;
    world.lost();
    expect(await world.back()).toBe(true);
    expect(world.returning()).toBe(false);
    expect(log).toEqual([]);
    expect(made.asked()).toBe(0);
  });

  it('a return before any land stands asks the door and sends nothing', async () => {
    const made = madeUp(true);
    const world = new WorldBoot(made.install);
    world.card((s) => { made.log.push(`sent ${nameOf(s)}`); }, true);
    world.lost();
    const back = world.back();
    await turns();
    await made.answerAgain();
    expect(await back).toBe(true);
    expect(made.log).toEqual(['again']);
  });
});
