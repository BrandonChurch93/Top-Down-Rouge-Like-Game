// THE KIT IN TWO PARTS (the lead's ruling of Dec 6, 2026, 12:48 AM MT on the first load, after the sheets
// builder's measure of 12:44 AM MT: 381 files and 39.8 megabytes before the Title, the kit's 220 pictures
// 26,413,464 B of them, the Title's own about 15 files: "(1) the kit in two parts, yours"; "the app icon out of
// the first part").
// WHAT IS HELD HERE, on a made-up register with a loader that keeps count (src/ui/paint.ts `kitOf`, its fifth
// word `behind`; src/ui/kit-register.ts `kinOf`):
// - a kit made `behind` asks its loader for NO picture when it is made;
// - `take` loads the pictures named, those alone, and settles when they have come or failed;
// - `rest` loads every other picture of the window, the rows of a ride first, never more than `REST_AT_ONCE`
//   on their way at once, and a picture taken meanwhile is asked for at once; `ready` settles when the rest has
//   come, and `whole` says so;
// - the menus told before the rest are answered when the rest has come, in the order told;
// - `lacks` names what the kit neither holds nor has failed to load; `tally` counts the window's pictures;
// - `asksOf` names the pictures a painting of a composed screen asks the kit for, by the painter itself;
// - `kinOf` names, with a picture, the others its row reads and those of the row's states;
// - a kit not made `behind` is as before: every picture is asked for when it is made.
// The register and the pictures are made up; no number of the game and no word of it is typed here.
import './fit/limit-files';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { addressOf, addressesOf, heldIn, kinOf, readRegister, type Hold, type Piece } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const fileOf = (name: string): string => `kit/${name}.webp`;
const at = (name: string): string => addressOf(fileOf(name));
const row = (name: string, more: Record<string, unknown> = {}): Record<string, unknown> => ({ file: fileOf(name), size: [8, 8], kind: 'piece', ...more });
/** How many rows of each time the made-up register holds beside the named ones: enough that the rest is more than one gang. */
const MANY = 12;
const names = (word: string): string[] => Array.from({ length: MANY }, (_, i) => `${word}_${i}`);
const ON = 'on';
const RAW = {
  version: 1,
  fonts: {},
  parts: {
    // The first screen's own: a plate with a state of its own picture, and a track with its well's shape.
    plate: row('plate', { hold: MENUS, states: { [ON]: 'plate_on' } }),
    plate_on: row('plate_on', { hold: MENUS }),
    track: row('track', { hold: MENUS, well: [1, 1, 1, 1], well_mask: fileOf('track.well') }),
    ...Object.fromEntries(names(MENUS).map((name) => [name, row(name, { hold: MENUS })])),
    ...Object.fromEntries(names(OVER).map((name) => [name, row(name, { hold: OVER })])),
    ...Object.fromEntries(names(RUN).map((name) => [name, row(name, { hold: RUN })])),
  },
};
const { register: MADE_UP, faults: FAULTS } = readRegister(RAW);
const ALL = addressesOf(MADE_UP);
const FIRST = [at('plate'), at('track')];
const BOX: Rect = { x: 0, y: 0, width: 80, height: 40 };
const item = (piece: Piece): Item => ({ kind: 'rect', rect: BOX, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece });
type TwoParts = Kit & Required<Pick<Kit, 'take' | 'rest' | 'whole' | 'lacks' | 'tally'>>;

describe('the kit in two parts', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  const made = (): InstanceType<typeof pixi.Texture> => new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) });
  /** A loader whose pictures come when the test lets them: `asked` in the order asked, `let(address)` answers one, `all()` every one asked so far. */
  const gate = (fails: readonly string[] = []) => {
    const asked: string[] = [];
    const open = new Map<string, () => void>();
    const io: KitIo = {
      load: (address) => { asked.push(address); return new Promise((come, fail) => { open.set(address, () => { open.delete(address); if (fails.includes(address)) fail(new Error(address)); else come(made()); }); }); },
      unload: () => Promise.resolve(),
    };
    const turn = (): Promise<void> => new Promise((next) => setTimeout(next, 0));
    return {
      io, asked,
      waiting: (): string[] => [...open.keys()],
      let: async (address: string): Promise<void> => { open.get(address)?.(); await turn(); },
      /** Lets everything through until nothing more is asked. */
      all: async (): Promise<void> => { while (open.size > 0) { for (const go of [...open.values()]) go(); await turn(); } },
      turn,
    };
  };
  const behind = (io: KitIo): TwoParts => paint.kitOf(MADE_UP, io, paint.CARD_FREED_AT_RIDE, null, true) as TwoParts;
  const settled = (promise: Promise<unknown>): (() => boolean) => { let done = false; void promise.then(() => { done = true; }, () => { done = true; }); return () => done; };

  it('starts the opening field while parchment warms, but its first user joins the same request', async ({ onTestFinished }) => {
    vi.stubEnv('LOCAL_PLAY', 'true');
    onTestFinished(() => { vi.unstubAllEnvs(); });
    const { register } = readRegister({ version: 1, fonts: {}, parts: {
      hud: row('hud', { hold: RUN }), 'floor.parchment': row('paper', { hold: RUN }),
    } });
    const net = gate();
    let page = 'title';
    const kit = paint.kitOf(register, net.io, false, null, true, false, null, () => page);
    kit.warmRide!();
    const ready = settled(kit.short!());
    await net.turn();
    expect(ready()).toBe(false);
    await net.let(at('hud'));
    expect(ready()).toBe(true);
    page = 'teach_captions';
    const field = settled(kit.hold!(RUN, []));
    await net.turn();
    expect(field()).toBe(true);
    page = 'level_up';
    const rail = settled(kit.take!([at('paper')]));
    await net.turn();
    expect(rail()).toBe(false);
    await net.let(at('paper'));
    expect(rail()).toBe(true);
    expect(kit.texture(at('paper'))).toBeDefined();
    expect(net.asked.filter(a => a === at('paper'))).toHaveLength(1);
  });

  it('starts live Ride before the Winter Crown cue, then repaints it without shortening driven waits', async () => {
    const cue = 'assets/mutations/mutation_frost_winter_crown_cue.webp';
    const { register } = readRegister({ version: 1, fonts: {}, parts: { hud: row('hud', { hold: RUN }) } });
    for (const live of [true, false]) {
      const net = gate();
      const kit = paint.kitOf(register, net.io, false, null, live, false, null, () => 'title');
      const ready = live ? kit.short!() : kit.ready;
      await net.let(at('hud'));
      await ready;
      const field = settled(kit.hold!(RUN, [cue]));
      await net.turn();
      const launch = settled(kit.asked!('launch'));
      const all = settled(kit.asked!());
      await net.turn();
      expect(net.waiting()).toEqual([cue]);
      expect(field()).toBe(live);
      expect(launch()).toBe(live);
      expect(all()).toBe(false);
      const before = kit.stamp();
      await net.let(cue);
      expect(field() && launch() && all()).toBe(true);
      expect(kit.stamp()).toBeGreaterThan(before);
      expect(kit.texture(cue)).toBeDefined();
      expect(net.asked.filter(address => address === cue)).toHaveLength(1);
    }
  });

  it.each([
    ['defeat', 'art.defeat.knight.sword'],
    ['defeat', 'art.defeat.knight'],
    ['victory', 'pennant.victory'],
  ])('reopens %s before %s arrives, but still waits for the controls', async (page, name) => {
    const net = gate();
    const { register, faults } = readRegister({ version: 1, fonts: {}, parts: {
      [name]: row('painting', { hold: OVER }),
      controls: row('controls', { hold: OVER }),
    } });
    expect(faults).toEqual([]);
    const kit = paint.kitOf(register, net.io, false, null, true, false, null, () => page);
    const ready = settled(kit.short!());
    const drawn = settled(kit.hold!(OVER));
    await net.turn();
    expect(ready()).toBe(false);
    expect(kit.lacks!([at('painting'), at('controls')])).toEqual([at('controls')]);
    await net.let(at('controls'));
    expect(ready()).toBe(true);
    expect(drawn()).toBe(true);
    expect(net.waiting()).toEqual([at('painting')]);
    const stamp = kit.stamp();
    await net.let(at('painting'));
    expect(kit.stamp()).toBeGreaterThan(stamp);
    expect(kit.texture(at('painting'))).toBeDefined();
    expect(net.asked.filter(address => address === at('painting'))).toHaveLength(1);
  });

  it('starts the first ride with a pending prewarmed keycap, not a pending HUD', async () => {
    const net = gate();
    const { register } = readRegister({ version: 1, fonts: {}, parts: {
      'key.square': row('key', { hold: RUN }),
      hud: row('hud', { hold: RUN }),
    } });
    const kit = paint.kitOf(register, net.io, false, null, true, false, null, () => 'title');
    kit.warmRide!();
    expect(net.waiting()).toContain(at('key'));
    const ready = settled(kit.short!());
    const field = settled(kit.hold!(RUN, []));
    await net.turn();
    expect(ready()).toBe(false);
    expect(kit.lacks!([at('key'), at('hud')])).toEqual([at('hud')]);
    await net.let(at('hud'));
    expect(field()).toBe(true);
    expect(ready()).toBe(true);
    expect(net.waiting()).toEqual([at('key')]);
    expect(kit.tally!(() => 1)).toEqual({ asked: 1, come: 1 });
    expect(kit.tally!()).toEqual({ asked: 2, come: 1 });
    await net.let(at('key'));
    expect(kit.texture(at('key'))).toBeDefined();
    expect(net.asked.filter(address => address === at('key'))).toHaveLength(1);
  });

  it('starts a keyboard ride before the pad face button but still joins it for an actual prompt', async () => {
    const net = gate();
    const { register } = readRegister({ version: 1, fonts: {}, parts: {
      'cap.round': row('pad', { hold: RUN }),
      hud: row('hud', { hold: RUN }),
    } });
    const kit = paint.kitOf(register, net.io, false, null, true, false, null, () => 'title');
    kit.warmRide!();
    const ready = settled(kit.short!());
    const field = settled(kit.hold!(RUN, []));
    await net.turn();
    expect(ready()).toBe(false);
    await net.let(at('hud'));
    expect(field()).toBe(true);
    expect(ready()).toBe(true);
    expect(kit.lacks!([at('hud'), at('pad')])).toEqual([at('pad')]);
    const prompt = settled(kit.take!([at('pad')]));
    await net.turn();
    expect(prompt()).toBe(false);
    await net.let(at('pad'));
    expect(prompt()).toBe(true);
    expect(kit.texture(at('pad'))).toBeDefined();
    expect(net.asked.filter(address => address === at('pad'))).toHaveLength(1);
  });

  it('still waits for result paintings and keycaps in a driven capture', async () => {
    const net = gate();
    const { register } = readRegister({ version: 1, fonts: {}, parts: {
      'key.square': row('key', { hold: RUN }),
      'pennant.victory': row('painting', { hold: OVER }),
    } });
    const kit = paint.kitOf(register, net.io, false, null, false, false, null, () => 'victory');
    const ready = settled(kit.ready);
    expect(kit.lacks!([at('key'), at('painting')])).toEqual([at('key'), at('painting')]);
    await net.let(at('key'));
    expect(ready()).toBe(false);
    await net.let(at('painting'));
    expect(ready()).toBe(true);
  });

  it('keeps the fitted Title while a turn is loading, without gating the field on new menu artwork', async () => {
    const net = gate();
    const { register, faults } = readRegister({ version: 1, fonts: {}, parts: {
      old: row('old', { hold: MENUS, window: 'upright_phone' }),
      wide: row('wide', { hold: MENUS, window: 'sideways_phone' }),
      hud: row('hud', { hold: RUN }),
    } });
    expect(faults).toEqual([]);
    let family: 'upright_phone' | 'sideways_phone' = 'upright_phone';
    const kit = paint.kitOf(register, net.io, false, () => family, true);
    const boot = settled(kit.hold!(MENUS));
    void kit.take!([at('old')]);
    await net.let(at('old'));
    const ready = settled(kit.short!());
    family = 'sideways_phone';
    const refit = settled(kit.take!([at('wide')], 'refit'));
    await net.let(at('hud'));
    expect(ready()).toBe(true);
    expect(boot()).toBe(true);
    expect(refit()).toBe(false);
    expect(kit.texture(at('old'))).toBeDefined();
    expect(net.waiting()).toEqual([at('wide')]);
    const riding = settled(kit.hold!(RUN, []));
    await net.turn();
    expect(riding()).toBe(true);
    expect(kit.texture(at('old'))).toBeUndefined();
    await net.let(at('wide'));
    expect(refit()).toBe(true);
    expect(kit.texture(at('wide'))).toBeUndefined();
    expect(kit.texture(at('hud'))).toBeDefined();
  });

  it('the made-up register reads without a fault, and holds more of each time than one gang of the rest', () => {
    expect(FAULTS).toEqual([]);
    expect(MANY).toBeGreaterThan(paint.REST_AT_ONCE);
    expect(heldIn(MADE_UP, RUN).length).toBe(MANY);
  });

  it('a kit made behind asks its loader for no picture when it is made', async () => {
    const net = gate();
    const kit = behind(net.io);
    await net.turn();
    expect(net.asked).toEqual([]);
    expect(kit.whole()).toBe(false);
    expect(kit.tally()).toEqual({ asked: ALL.length, come: 0 });
    expect(kit.lacks(FIRST)).toEqual(FIRST);
  });

  it('weights failures and single pictures without fetching skipped menus or the deferred reveal', async () => {
    const net = gate(['cue.webp']);
    const { register } = readRegister({ version: 1, fonts: {}, parts: {
      'chest.front.closed': row('closed', { hold: RUN }),
      'chest.front.half.not_approved': row('half', { hold: RUN }),
      'chest.front.open': row('open', { hold: RUN }),
      menu: row('menu', { hold: MENUS }),
    } });
    const kit = paint.kitOf(register, net.io, false, null, true);
    kit.openingChest!('defer');
    kit.ask!('cue.webp');
    void kit.short!();
    const read = () => kit.tally!(address => address === at('closed') ? 100 : 10, ['cue.webp']);
    expect(read()).toEqual({ asked: 110, come: 0 });
    await net.all();
    expect(read()).toEqual({ asked: 110, come: 110 });
    expect(kit.faults()).toEqual(['cue.webp']);
    expect(net.asked.sort()).toEqual([at('closed'), 'cue.webp'].sort());
  });

  it('take loads the pictures named, those alone, and settles when they have come', async () => {
    const net = gate();
    const kit = behind(net.io);
    const done = settled(kit.take(FIRST));
    await net.turn();
    expect([...net.asked].sort()).toEqual([...FIRST].sort());
    expect(done()).toBe(false);
    await net.let(FIRST[0]!);
    expect(done()).toBe(false);
    expect(kit.lacks(FIRST)).toEqual([FIRST[1]]);
    await net.let(FIRST[1]!);
    expect(done()).toBe(true);
    expect(kit.lacks(FIRST)).toEqual([]);
    expect(FIRST.every((address) => kit.texture(address) !== undefined)).toBe(true);
    expect(net.asked.length).toBe(FIRST.length);
    expect(kit.tally()).toEqual({ asked: ALL.length, come: FIRST.length });
    expect(kit.whole()).toBe(false);
  });

  it('unpins a menu load joined to a silent warm fetch, even when old bytes arrive after retry', async () => {
    vi.useFakeTimers();
    const events = new EventTarget();
    vi.stubGlobal('addEventListener', events.addEventListener.bind(events));
    vi.stubGlobal('removeEventListener', events.removeEventListener.bind(events));
    try {
      const address = FIRST[0]!;
      const good = new Blob(['new']);
      const pending: { send: (b: Blob) => void; signal?: AbortSignal; progress?: () => void }[] = [];
      const io = paint.keptIo(() => true, {
        fetch: (_, signal, progress) => new Promise<Blob>(send => pending.push({ send, signal, progress })),
        picture: async bytes => { expect(bytes).toBe(good); return made(); },
      });
      const first = settled(io.keep!(address));
      const menu = settled(io.load(address));
      expect(pending).toHaveLength(1);
      events.dispatchEvent(new Event('offline'));
      await vi.advanceTimersByTimeAsync(0);
      expect(first() && menu()).toBe(true);
      expect(pending[0]!.signal?.aborted).toBe(true);

      const silent = settled(io.keep!(address));
      await vi.advanceTimersByTimeAsync(120_001);
      expect(silent()).toBe(true);
      expect(pending[1]!.signal?.aborted).toBe(true);

      const retry = io.keep!(address);
      await vi.advanceTimersByTimeAsync(90_000);
      pending[2]!.progress!();
      await vi.advanceTimersByTimeAsync(90_000);
      expect(pending[2]!.signal?.aborted).toBe(false);
      pending[2]!.send(good);
      await retry;
      pending[0]!.send(new Blob(['offline']));
      pending[1]!.send(new Blob(['expired']));
      await vi.advanceTimersByTimeAsync(0);
      await io.load(address);
      expect(io.fetched().get(address)).toBe(3);
      await io.unload(address);
    } finally { vi.unstubAllGlobals(); vi.useRealTimers(); }
  });

  it('releases the first screen if one required image never answers', async () => {
    vi.useFakeTimers();
    try {
      const stalled = FIRST[0]!, good = FIRST[1]!;
      const bad = new Blob(['interrupted']);
      let late!: (texture: ReturnType<typeof made>) => void;
      let interrupted = true;
      const io = paint.keptIo(() => true, {
        fetch: async address => address === stalled && interrupted ? bad : new Blob(),
        picture: bytes => bytes === bad ? new Promise(resolve => { late = resolve; }) : Promise.resolve(made()),
      });
      const kit = behind(io);
      const shown = settled(kit.take(FIRST));
      await vi.advanceTimersByTimeAsync(1000);
      expect(shown()).toBe(false);
      await vi.advanceTimersByTimeAsync(120_000);
      expect(shown()).toBe(true);
      expect(kit.lacks(FIRST)).toEqual([]);
      expect(kit.faults()).toEqual([stalled]);
      expect(kit.texture(good)).toBeDefined();
      expect(io.kept().has(stalled)).toBe(false);
      interrupted = false;
      const retry = await io.load(stalled);
      const old = made();
      late(old);
      await vi.advanceTimersByTimeAsync(0);
      expect(old.destroyed).toBe(true);
      await io.unload(stalled);
      expect(retry.destroyed).toBe(true);
    } finally { vi.useRealTimers(); }
  });

  it('a picture taken twice, and one held, is asked of the loader once; one that is no picture of the register is not asked', async () => {
    const net = gate();
    const kit = behind(net.io);
    void kit.take(FIRST);
    void kit.take([FIRST[0]!, 'elsewhere/none.webp']);
    await net.all();
    await kit.take(FIRST);
    expect([...net.asked].sort()).toEqual([...FIRST].sort());
  });

  it('a picture that fails settles the taking, is named in the faults and is not lacked: it is its stand-in', async () => {
    const net = gate([FIRST[0]!]);
    const kit = behind(net.io);
    const done = settled(kit.take(FIRST));
    await net.all();
    expect(done()).toBe(true);
    expect(kit.faults()).toEqual([FIRST[0]]);
    expect(kit.texture(FIRST[0]!)).toBeUndefined();
    expect(kit.lacks(FIRST)).toEqual([]);
    expect(kit.tally().come).toBe(FIRST.length);
  });

  it('the rest loads every other picture, the rows of a ride first, never more than a gang at once', async () => {
    const net = gate();
    const kit = behind(net.io);
    void kit.take(FIRST);
    await net.all();
    const whole = settled(kit.rest());
    const ready = settled(kit.ready);
    let most = 0;
    for (let n = 0; net.waiting().length > 0 && n <= ALL.length; n++) {
      most = Math.max(most, net.waiting().length);
      expect(whole()).toBe(false);
      await net.let(net.waiting()[0]!);
    }
    expect(most).toBe(paint.REST_AT_ONCE);
    expect(whole()).toBe(true);
    expect(ready()).toBe(true);
    expect(kit.whole()).toBe(true);
    expect([...net.asked].sort()).toEqual(ALL);
    const rest = net.asked.slice(FIRST.length);
    const rides = heldIn(MADE_UP, RUN);
    expect(rest.slice(0, rides.length).sort()).toEqual(rides);
    expect(kit.tally()).toEqual({ asked: ALL.length, come: ALL.length });
    expect(kit.lacks(ALL)).toEqual([]);
  });

  it('a picture taken while the rest comes is asked for at once, over the gang', async () => {
    const net = gate();
    const kit = behind(net.io);
    void kit.rest();
    await net.turn();
    expect(net.waiting().length).toBe(paint.REST_AT_ONCE);
    const late = ALL.filter((address) => !net.asked.includes(address)).at(-1)!;
    const done = settled(kit.take([late]));
    await net.turn();
    expect(net.waiting()).toContain(late);
    await net.let(late);
    expect(done()).toBe(true);
    await net.all();
    expect(kit.whole()).toBe(true);
    expect(net.asked.filter((address) => address === late).length).toBe(1);
  });

  it('the rest told twice is one coming', async () => {
    const net = gate();
    const kit = behind(net.io);
    expect(kit.rest()).toBe(kit.rest());
    await net.all();
    expect(net.asked.length).toBe(ALL.length);
  });

  it('the menus told before the rest are answered when the rest has come, and not before', async () => {
    const net = gate();
    const kit = behind(net.io);
    const told = settled(kit.hold!(MENUS));
    void kit.take(FIRST);
    await net.all();
    expect(told()).toBe(false);
    void kit.rest();
    await net.all();
    await net.turn();
    expect(told()).toBe(true);
    expect(net.asked.length).toBe(ALL.length);
  });

  it('a kit not made behind asks for every picture when it is made, as before, and is whole when it is ready', async () => {
    const net = gate();
    const kit = paint.kitOf(MADE_UP, net.io) as TwoParts;
    await net.turn();
    expect([...net.asked].sort()).toEqual(ALL);
    expect(kit.whole()).toBe(false);
    await net.all();
    await kit.ready;
    expect(kit.whole()).toBe(true);
    expect(kit.rest()).toBe(kit.ready);
    expect(kit.tally()).toEqual({ asked: ALL.length, come: ALL.length });
  });

  it('asksOf names the pictures a painting of a screen asks the kit for, by the painter itself, and lays nothing on a stage', async () => {
    const net = gate();
    const kit = behind(net.io);
    const screen = { items: [item({ part: 'plate', pt: 1 })], controls: [], scrolls: [] };
    expect(paint.asksOf(kit, screen)).toEqual([at('plate')]);
    expect(paint.asksOf(kit, { ...screen, items: [item({ part: 'plate', state: ON, pt: 1 })] })).toEqual([at('plate_on')]);
    expect(paint.asksOf(kit, { ...screen, items: [] })).toEqual([]);
    // Asking is no loading: the loader has heard nothing.
    await net.turn();
    expect(net.asked).toEqual([]);
  });

  it('kinOf names with a picture the others its row reads and those of the row\'s states', () => {
    expect(kinOf(MADE_UP, [at('plate')])).toEqual([at('plate'), at('plate_on')].sort());
    expect(kinOf(MADE_UP, [at('track')])).toEqual([at('track'), at('track.well')].sort());
    expect(kinOf(MADE_UP, [at(`${RUN}_0`)])).toEqual([at(`${RUN}_0`)]);
    expect(kinOf(MADE_UP, [])).toEqual([]);
  });
});
