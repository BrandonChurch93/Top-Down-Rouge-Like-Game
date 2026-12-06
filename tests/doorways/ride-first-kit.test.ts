// THE REST OF THE KIT CUT SHORT FOR A RIDE (the T53 peak row; the lead's YES of Dec 6, 2026, 8:13 AM MT: "the
// Title's pictures let go at the press of RIDE and a ride skipping the menus' rows", and the ruling of 9:59 AM
// MT on the way back: "my 5:32 AM order stands (no menus' file asked from a ride's beginning on) ... the menus'
// files are asked from the step the ride ENDS (the fall begins, or the level is won), not from the player's
// press"; the two files of the kit lent for this row by the same mail).
// WHY: a player who presses RIDE while the rest of a kit in two parts still comes waited for EVERY picture of
// the window, the menus' rows too (src/app/game.ts `asksLand`: "the door into a ride waits for the rest of the
// kit"), and each of those was made a picture only to be let go by the ride's telling.
// WHAT IS HELD HERE, on a made-up register with a loader that keeps count (src/ui/paint.ts `kitOf`, a kit made
// `behind`; the pattern of tests/ui/kit-two-parts.test.ts, the apps builder's, read and not moved):
// - `short` asks for no row of the menus alone from its telling on; the rows a ride holds and those of the time
//   over it are still asked for, and it settles, with `ready` and `whole`, when those have come;
// - a ride told after it is answered with no menus' row asked, and lets go the menus' rows that had come;
// - the menus told before the ride (the page tells them at boot; the telling is answered when the rest has
//   come) ask for no row left either;
// - `bring` (the page tells it at the ride's first step: the lead's ruling of 12:29 PM MT, "the bytes alone from
//   the first step of the ride, a gang of 6, no picture made, nothing to the card") asks the loader for the
//   BYTES of the rows left, by its word `keep`: no picture is made of them, never more than a gang at once, and
//   none before it is told;
// - the menus told after the ride load every row of the window, and the kit is whole;
// - `rest` told after `short` (the way back to the Title out of the wait) asks for the rows left, and the kit
//   is not whole until they have come;
// - the loader that keeps bytes (`keptIo`): a file kept is fetched once, whether its picture is asked for after
//   the keeping or while it is still on its way.
// The register and the pictures are made up; no number of the game and no word of it is typed here.
import { beforeAll, describe, expect, it } from 'vitest';
import { addressOf, addressesOf, heldIn, readRegister, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';

/** The test's own time limit, in milliseconds: none of its clauses stands on vitest's own. */
const OWN_MS = 60_000;
const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const fileOf = (name: string): string => `kit/${name}.webp`;
const at = (name: string): string => addressOf(fileOf(name));
const row = (name: string, more: Record<string, unknown> = {}): Record<string, unknown> => ({ file: fileOf(name), size: [8, 8], kind: 'piece', ...more });
/** How many rows of each time the made-up register holds: enough that each is more than one gang of the rest. */
const MANY = 12;
const names = (word: string): string[] => Array.from({ length: MANY }, (_, i) => `${word}_${i}`);
const RAW = {
  version: 1,
  fonts: {},
  parts: {
    // The first screen's own picture, a row of the menus.
    plate: row('plate', { hold: MENUS }),
    ...Object.fromEntries(names(MENUS).map((name) => [name, row(name, { hold: MENUS })])),
    ...Object.fromEntries(names(OVER).map((name) => [name, row(name, { hold: OVER })])),
    ...Object.fromEntries(names(RUN).map((name) => [name, row(name, { hold: RUN })])),
  },
};
const { register: MADE_UP, faults: FAULTS } = readRegister(RAW);
const ALL = addressesOf(MADE_UP);
const FIRST = [at('plate')];
/** What a ride and the time over it can show: every row but those of the menus alone. */
const RIDES = heldIn(MADE_UP, OVER);
const RIDES_SET = new Set(RIDES);
/** The rows of the menus alone, and of them those the first screen did not take. */
const OF_MENUS = ALL.filter((address) => !RIDES_SET.has(address));
const LEFT = OF_MENUS.filter((address) => !FIRST.includes(address));
type Short = Kit & Required<Pick<Kit, 'take' | 'rest' | 'whole' | 'lacks'>> & { short(): Promise<void>; bring(): Promise<void> };

describe('the rest of the kit cut short for a ride', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  }, OWN_MS);

  const made = (): InstanceType<typeof pixi.Texture> => new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) });
  /**
   * A loader whose answers come when the test lets them: `asked` the pictures in the order asked, `kept` the
   * files whose bytes alone were asked (`keep`), `let(address)` answers one, `all()` every one asked so far.
   */
  const gate = () => {
    const asked: string[] = [];
    const kept: string[] = [];
    const open = new Map<string, () => void>();
    let most = 0;
    const wait = <T>(address: string, value: () => T): Promise<T> => new Promise((come) => { open.set(address, () => { open.delete(address); come(value()); }); most = Math.max(most, open.size); });
    const io: KitIo & { keep(address: string): Promise<void> } = {
      load: (address) => { asked.push(address); return wait(address, made); },
      unload: () => Promise.resolve(),
      keep: (address) => { kept.push(address); return wait(address, () => undefined); },
    };
    const turn = (): Promise<void> => new Promise((next) => setTimeout(next, 0));
    return {
      io, asked, kept, turn,
      waiting: (): string[] => [...open.keys()],
      most: (): number => most,
      calm: (): void => { most = open.size; },
      let: async (address: string): Promise<void> => { open.get(address)?.(); await turn(); },
      /** Lets everything through until nothing more is asked. */
      all: async (): Promise<void> => { while (open.size > 0) { for (const go of [...open.values()]) go(); await turn(); } await turn(); },
    };
  };
  const behind = (io: KitIo): Short => paint.kitOf(MADE_UP, io, paint.CARD_FREED_AT_RIDE, null, true) as Short;
  const settled = (promise: Promise<unknown>): (() => boolean) => { let done = false; void promise.then(() => { done = true; }, () => { done = true; }); return () => done; };
  /** A kit whose first screen stands and whose rest has begun: the first gang of it is on its way. */
  const begun = async () => {
    const net = gate();
    const kit = behind(net.io);
    void kit.take(FIRST);
    await net.all();
    void kit.rest();
    await net.turn();
    return { net, kit };
  };

  it('the made-up register reads without a fault, and holds more rows of the menus, of a ride and of the time over it than one gang of the rest', () => {
    expect(FAULTS).toEqual([]);
    expect(MANY).toBeGreaterThan(paint.REST_AT_ONCE);
    expect(heldIn(MADE_UP, RUN).length).toBe(MANY);
    expect(RIDES.length).toBe(MANY + MANY);
    expect(LEFT.length).toBe(MANY);
  }, OWN_MS);

  it('short asks for no row of the menus alone from its telling on, and still for every row of a ride and of the time over it', async () => {
    const { net, kit } = await begun();
    const before = net.asked.length;
    void kit.short();
    await net.all();
    const after = net.asked.slice(before);
    expect(after.filter((address) => !RIDES_SET.has(address))).toEqual([]);
    expect(RIDES.filter((address) => !net.asked.includes(address))).toEqual([]);
    expect(net.kept).toEqual([]);
  }, OWN_MS);

  it('short settles, with ready and whole, when the rows of a ride and of the time over it have come, the rows of the menus left not', async () => {
    const { net, kit } = await begun();
    const cut = settled(kit.short());
    const ready = settled(kit.ready);
    await net.turn();
    expect(cut()).toBe(false);
    expect(kit.whole()).toBe(false);
    await net.all();
    expect(cut()).toBe(true);
    expect(ready()).toBe(true);
    expect(kit.whole()).toBe(true);
    expect(kit.lacks(RIDES)).toEqual([]);
    expect(kit.lacks(LEFT)).toEqual(LEFT);
  }, OWN_MS);

  it('short told on a kit whose rest was never told begins the short rest itself', async () => {
    const net = gate();
    const kit = behind(net.io);
    void kit.take(FIRST);
    await net.all();
    const cut = settled(kit.short());
    await net.all();
    expect(cut()).toBe(true);
    expect([...net.asked].sort()).toEqual([...FIRST, ...RIDES].sort());
  }, OWN_MS);

  it('a ride told after short is answered with no row of the menus asked, and lets go the rows of the menus that had come', async () => {
    const { net, kit } = await begun();
    void kit.short();
    const told = settled(kit.hold!(RUN, []));
    await net.all();
    expect(told()).toBe(true);
    expect(net.asked.filter((address) => LEFT.includes(address))).toEqual([]);
    expect(kit.texture(FIRST[0]!)).toBeUndefined();
    expect(heldIn(MADE_UP, RUN).every((address) => kit.texture(address) !== undefined)).toBe(true);
  }, OWN_MS);

  it('the menus told before the ride, as the page tells them at boot, are answered when the short rest has come and ask for no row of the menus left', async () => {
    const net = gate();
    const kit = behind(net.io);
    const boot = settled(kit.hold!(MENUS));
    void kit.take(FIRST);
    await net.all();
    void kit.rest();
    await net.turn();
    void kit.short();
    await net.all();
    expect(boot()).toBe(true);
    expect(net.asked.filter((address) => LEFT.includes(address))).toEqual([]);
    expect(kit.lacks(RIDES)).toEqual([]);
    expect(kit.texture(FIRST[0]!)).toBeDefined();
  }, OWN_MS);

  it('bring asks the loader for the bytes alone of the rows left, never more than a gang at once, and none before it is told', async () => {
    const { net, kit } = await begun();
    void kit.short();
    void kit.hold!(RUN, []);
    await net.all();
    expect(net.kept).toEqual([]);
    const pictures = net.asked.length;
    net.calm();
    const brought = settled(kit.bring());
    await net.turn();
    expect(net.waiting().length).toBe(paint.REST_AT_ONCE);
    expect(brought()).toBe(false);
    await net.all();
    expect(brought()).toBe(true);
    expect(net.most()).toBe(paint.REST_AT_ONCE);
    expect([...net.kept].sort()).toEqual([...LEFT].sort());
    expect(net.asked.length).toBe(pictures);
    expect(LEFT.every((address) => kit.texture(address) === undefined)).toBe(true);
  }, OWN_MS);

  it('the menus told after the ride load every row of the window, and the kit is whole', async () => {
    const { net, kit } = await begun();
    void kit.short();
    void kit.hold!(RUN, []);
    await net.all();
    void kit.bring();
    await net.all();
    const told = settled(kit.hold!(MENUS));
    // The telling stands in the kit's queue: what it asks for is asked a turn later.
    await net.turn();
    await net.all();
    expect(told()).toBe(true);
    expect(kit.lacks(ALL)).toEqual([]);
    expect(ALL.every((address) => kit.texture(address) !== undefined)).toBe(true);
    expect(kit.whole()).toBe(true);
  }, OWN_MS);

  it('rest told after short asks for the rows left, and the kit is not whole until they have come', async () => {
    const { net, kit } = await begun();
    void kit.short();
    await net.all();
    expect(kit.whole()).toBe(true);
    const again = settled(kit.rest());
    await net.turn();
    expect(kit.whole()).toBe(false);
    expect(again()).toBe(false);
    expect(net.waiting().every((address) => LEFT.includes(address))).toBe(true);
    await net.all();
    expect(again()).toBe(true);
    expect(kit.whole()).toBe(true);
    expect(kit.lacks(ALL)).toEqual([]);
    expect(net.asked.length).toBe(new Set(net.asked).size);
  }, OWN_MS);

  it('the loader that keeps bytes fetches a kept file once: its picture asked for after the keeping, or while the file is still on its way, costs no second fetch', async () => {
    const fetched: string[] = [];
    const open = new Map<string, () => void>();
    const bytes = {
      fetch: (address: string): Promise<Blob> => { fetched.push(address); return new Promise((come) => { open.set(address, () => come(new Blob([address]))); }); },
      picture: (): Promise<InstanceType<typeof pixi.Texture>> => Promise.resolve(made()),
    };
    const io = paint.keptIo(() => true, bytes) as KitIo & { keep(address: string): Promise<void> };
    const [after, during] = ['a.webp', 'b.webp'];
    const keptAfter = io.keep(after);
    open.get(after)!();
    await keptAfter;
    await io.load(after);
    const keptDuring = io.keep(during);
    const picture = io.load(during);
    open.get(during)!();
    await Promise.all([keptDuring, picture]);
    expect(fetched).toEqual([after, during]);
  }, OWN_MS);
});
