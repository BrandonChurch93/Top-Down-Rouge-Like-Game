// THE ROWS A KIT WOULD BRING (`Kit.toBring`, src/ui/paint.ts; O1666): the page asks for the bytes of the
// menus' rows left at a ride's first step (`Kit.bring`), and asks the level after only when they have come
// (src/app/ride-fetch.ts). To keep the level after at the first step where nothing is to come (the lead's
// ruling of Dec 5, 2026, 9:10 PM MT, row (a)), the page must know, in the step itself, whether `bring` has
// anything to ask. `toBring` says it: the very rows `bring` asks the loader to keep, in its order.
// The made-up register, the loader that answers when the test lets it and the kit made `behind` are the
// pattern of tests/doorways/ride-first-kit.test.ts (the sandbox prober's, read and not moved) and of
// tests/ui/kit-two-parts.test.ts. No number of the game and no word of it is typed here.
import { beforeAll, describe, expect, it } from 'vitest';
import { addressOf, addressesOf, heldIn, readRegister, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';

/** The test's own time limit, in milliseconds: none of its clauses stands on vitest's own. */
const OWN_MS = 60_000;
const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const fileOf = (name: string): string => `kit/${name}.webp`;
const at = (name: string): string => addressOf(fileOf(name));
const row = (name: string, more: Record<string, unknown> = {}): Record<string, unknown> => ({ file: fileOf(name), size: [8, 8], kind: 'piece', ...more });
/** How many rows of each time the made-up register holds: more than one gang of the rest, so that the first gang is of a ride's rows alone. */
const MANY = 12;
const names = (word: string): string[] => Array.from({ length: MANY }, (_, i) => `${word}_${i}`);
const RAW = {
  version: 1,
  fonts: {},
  parts: {
    plate: row('plate', { hold: MENUS }),
    ...Object.fromEntries(names(MENUS).map((name) => [name, row(name, { hold: MENUS })])),
    ...Object.fromEntries(names(OVER).map((name) => [name, row(name, { hold: OVER })])),
    ...Object.fromEntries(names(RUN).map((name) => [name, row(name, { hold: RUN })])),
  },
};
const { register: MADE_UP, faults: FAULTS } = readRegister(RAW);
const ALL = addressesOf(MADE_UP);
const FIRST = [at('plate')];
const RIDES_SET = new Set(heldIn(MADE_UP, OVER));
/** The rows of the menus alone that the first screen did not take. */
const LEFT = ALL.filter((address) => !RIDES_SET.has(address) && !FIRST.includes(address));
type Brings = Kit & Required<Pick<Kit, 'take' | 'rest' | 'short' | 'bring' | 'toBring' | 'hold'>>;

describe('the rows a kit would bring', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  }, OWN_MS);

  const made = (): InstanceType<typeof pixi.Texture> => new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) });
  /** A loader whose answers come when the test lets them; `kept` the files whose bytes alone were asked. `keeps` false: a loader that keeps no bytes. */
  const gate = (keeps = true) => {
    const kept: string[] = [];
    const open = new Map<string, () => void>();
    const wait = <T>(address: string, value: () => T): Promise<T> => new Promise((come) => { open.set(address, () => { open.delete(address); come(value()); }); });
    const io: KitIo = {
      load: (address) => wait(address, made),
      unload: () => Promise.resolve(),
      ...(keeps ? { keep: (address: string) => { kept.push(address); return wait(address, () => undefined); } } : {}),
    };
    const turn = (): Promise<void> => new Promise((next) => setTimeout(next, 0));
    return {
      io, kept, turn,
      /** Lets everything through until nothing more is asked. */
      all: async (): Promise<void> => { while (open.size > 0) { for (const go of [...open.values()]) go(); await turn(); } await turn(); },
    };
  };
  /** A kit whose first screen stands and whose rest has begun, as on the page a player opens. */
  const begun = async (keeps = true) => {
    const net = gate(keeps);
    const kit = paint.kitOf(MADE_UP, net.io, paint.CARD_FREED_AT_RIDE, null, true) as Brings;
    void kit.take(FIRST);
    await net.all();
    void kit.rest();
    await net.turn();
    return { net, kit };
  };

  it('the made-up register reads without a fault and holds rows of the menus alone beside the first screen\'s', () => {
    expect(FAULTS).toEqual([]);
    expect(MANY).toBeGreaterThan(paint.REST_AT_ONCE);
    expect(LEFT.length).toBe(MANY);
  }, OWN_MS);

  it('a kit whose rest was not cut short has no row to bring', async () => {
    const { net, kit } = await begun();
    expect(kit.toBring()).toEqual([]);
    await net.all();
    expect(kit.toBring()).toEqual([]);
  }, OWN_MS);

  it('after the rest was cut short for a ride it names the rows of the menus left, and they are the very rows bring asks the loader to keep, in its order', async () => {
    const { net, kit } = await begun();
    void kit.short();
    void kit.hold(RUN, []);
    await net.all();
    const named = [...kit.toBring()];
    expect([...named].sort()).toEqual([...LEFT].sort());
    expect(net.kept).toEqual([]);
    void kit.bring();
    await net.all();
    expect(net.kept).toEqual(named);
  }, OWN_MS);

  it('the menus told after the ride end the cut: no row is left to bring', async () => {
    const { net, kit } = await begun();
    void kit.short();
    void kit.hold(RUN, []);
    await net.all();
    void kit.bring();
    await net.all();
    void kit.hold(MENUS);
    await net.turn();
    await net.all();
    expect(kit.toBring()).toEqual([]);
  }, OWN_MS);

  it('on a loader that keeps no bytes there is no row to bring, cut short or not', async () => {
    const { net, kit } = await begun(false);
    void kit.short();
    void kit.hold(RUN, []);
    await net.all();
    expect(kit.toBring()).toEqual([]);
  }, OWN_MS);
});
