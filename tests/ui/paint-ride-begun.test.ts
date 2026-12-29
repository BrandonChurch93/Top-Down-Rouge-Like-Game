// A RIDE BEGUN FROM THE MENUS: THE SCREEN THAT IS LEFT DOES NOT FETCH ITS PICTURES BACK (the lead's order of
// Dec 6, 2026, 5:32 AM MT: "no frame holds both", the menus' pictures and a land's).
// MEASURED Dec 11, 2026 on the built page (tests/app/pointer-ride-check.mjs, the computer's window, the second
// ride, RIDE OUT on the Loadout): the kit let the menus' pictures go (31 held, then 0) and the picture after
// held 10 of them again with the land's 10, to the ride's first step and on: the knight's painting, the
// knight's head and the eight mounts' heads, the single pictures the Loadout shows. READ in src/ui/paint.ts
// `hold`: where pictures go the kit has the painters draw again without them (`watch`), the screen drawn is
// still the menu that was left (the ride's own is laid when its land has come), and what that drawing asks for
// (`Kit.ask`) is loaded again, inside the ride, where nothing lets it go.
// WHAT `Kit.hold` DOES NOW: where the word turns to a ride's from the menus', what the painters ask for while
// they draw the screen left again is not fetched back; a picture a screen asks for after that, inside the
// ride, is fetched as before (never a hole).
// The register and the pictures of this file are made up; no number of the game, no screen's name.
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { addressOf, readRegister, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const row = (file: string, hold?: string): Record<string, unknown> => ({ file: `kit/${file}.webp`, size: [8, 8], kind: 'piece', ...(hold !== undefined ? { hold } : {}) });
const RAW = {
  version: 1,
  fonts: {},
  over_screens: ['made_up_one'],
  parts: { in_run: row('in_run', RUN), in_over: row('in_over', OVER), in_menus: row('in_menus', MENUS) },
};
const { register: MADE_UP } = readRegister(RAW);
const single = (name: string): string => `made_up/singles/${name}.webp`;
const [ONE, TWO, THREE] = [single('one'), single('two'), single('three')];
const SINGLES = [ONE, TWO, THREE];

describe('a ride begun from the menus lets the menus\' single pictures go and the screen left does not fetch them back', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  /** A loader that keeps count: every picture loads, each a texture of its own; what happens is written to `log`. A picture named in `slow` loads when `go` is called. */
  const ioOf = (log: string[], slow: readonly string[] = []): KitIo & { go(): void } => {
    const waiting: (() => void)[] = [];
    return {
      load: (address) => {
        log.push(`load ${address}`);
        const made = (): InstanceType<typeof pixi.Texture> => new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) });
        return slow.includes(address) ? new Promise((done) => { waiting.push(() => done(made())); }) : Promise.resolve(made());
      },
      unload: (address) => { log.push(`unload ${address}`); return Promise.resolve(); },
      go: () => { for (const done of waiting.splice(0)) done(); },
    };
  };
  const since = (log: string[], from: number, what: string): string[] => log.slice(from).filter((line) => line.startsWith(`${what} `)).map((line) => line.slice(what.length + 1)).sort();
  const kitOf = async (log: string[] = [], slow: readonly string[] = []): Promise<{ kit: Kit; io: ReturnType<typeof ioOf> }> => {
    const io = ioOf(log, slow);
    const kit = paint.kitOf(MADE_UP, io);
    await kit.ready;
    return { kit, io };
  };
  /** The single pictures the kit gives now, of the three. */
  const given = (kit: Kit): string[] => SINGLES.filter((address) => kit.texture(address) !== undefined);

  const [closed, half, open, pause, level] = ['chest.front.closed', 'chest.front.half.not_approved', 'chest.front.open', 'pause', 'level'];
  const file = (name: string) => addressOf(`kit/${name}.webp`);
  const chestKit = (io: KitIo) => paint.kitOf(readRegister({
    ...RAW, parts: Object.fromEntries([closed, half, open, pause, level].map(name => [name, row(name, RUN)])),
  }).register, io, true, null, true, true, null, () => 'title');

  it('keeps the HUD, Pause and Level Up, promotes an early reveal and pins both late frames through card loss', async () => {
    const log: string[] = [];
    const io = ioOf(log, [file(half), file(open)]);
    const kit = chestKit(io);
    const sent: unknown[] = [];
    kit.card!(texture => sent.push(texture));
    kit.openingChest!('defer');
    await kit.short!();
    await kit.hold!(RUN, []);
    expect(since(log, 0, 'load')).toEqual([closed, pause, level].map(file).sort());
    const fallback = kit.texture(file(closed));
    expect(fallback).toBeDefined();
    expect(kit.texture(file(open))).toBe(fallback);
    expect(log.at(-1)).toBe('load ' + file(open));
    kit.openingChest!('live');
    await kit.hold!(RUN, []);
    expect(since(log, 0, 'load')).toEqual([closed, pause, level, open, half].map(file).sort());
    io.go();
    await new Promise(resolve => setTimeout(resolve, 0));
    for (const name of [half, open]) {
      const texture = kit.texture(file(name));
      expect(texture).not.toBe(fallback);
      expect(texture?.source.autoGarbageCollect).toBe(false);
      expect(sent).toContain(texture);
    }
    sent.length = 0;
    kit.openingChest!('restore');
    expect(sent).toContain(kit.texture(file(open)));
    await kit.hold!(RUN, []);
    expect(since(log, 0, 'unload')).toEqual([]);
  });

  it('readies base gear and Level Up before the first step, then replaces the painted fallback with the evolution', async () => {
    const { itemAddress, shownItem } = await import('../../src/ui/item-art');
    const base = itemAddress('greatsword'), partner = itemAddress('relic_whetstone');
    const upgrade = itemAddress(shownItem({ item: 'greatsword', form: 'evolved' }));
    const lance = itemAddress('knight_lance');
    const lanceUpgrade = itemAddress(shownItem({ item: 'knight_lance', form: 'evolved' }));
    const list = [base, partner, upgrade, lance, lanceUpgrade];
    const log: string[] = [], io = ioOf(log, [upgrade, lanceUpgrade]), kit = chestKit(io);
    kit.openingChest!('defer');
    kit.deferEvolutions!(list);
    for (const address of list) kit.ask!(address);
    await kit.asked!();
    await kit.short!();
    await kit.hold!(RUN, list);
    const meter = kit.tally!(undefined, list);
    expect(meter.come).toBe(meter.asked);
    for (const key of [base, partner, lance, file(level)]) expect(kit.texture(key)).toBeDefined();
    expect(log).not.toContain('load ' + upgrade);
    kit.openingChest!('live', [base]);
    expect(log).toContain('load ' + upgrade);
    expect(log).not.toContain('load ' + lanceUpgrade);
    expect(log).toContain('load ' + file(open));
    kit.openingChest!('live', [base, lance]);
    expect(log).toContain('load ' + lanceUpgrade);
    expect(kit.texture(lanceUpgrade)).toBe(kit.texture(lance));
    expect(kit.texture(upgrade)).toBe(kit.texture(base));
    io.go();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(kit.texture(upgrade)).toBeDefined();
    expect(kit.texture(upgrade)).not.toBe(kit.texture(base));
    expect(kit.texture(lanceUpgrade)).toBeDefined();
    expect(kit.texture(lanceUpgrade)).not.toBe(kit.texture(lance));
    expect(log.filter(line => line === 'load ' + upgrade)).toHaveLength(1);
  });

  it('recovers the Treasure evolution after warmup and first paint both fail', async () => {
    const { itemAddress, shownItem } = await import('../../src/ui/item-art');
    const base = itemAddress('greatsword');
    const upgrade = itemAddress(shownItem({ item: 'greatsword', form: 'evolved' }));
    const io = ioOf([]);
    let interrupted = true;
    const kit = chestKit({ ...io, load: address =>
      interrupted && address === upgrade ? Promise.reject() : io.load(address) });
    kit.openingChest!('defer');
    kit.deferEvolutions!([base, upgrade]);
    await kit.short!();
    await kit.hold!(RUN, [base, upgrade]);
    kit.openingChest!('live');
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(kit.texture(upgrade)).toBe(kit.texture(base));
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(kit.faults()).toContain(upgrade);
    interrupted = false;
    kit.shows!([upgrade, base]);
    await kit.asked!();
    expect(kit.faults()).not.toContain(upgrade);
    expect(kit.texture(upgrade)).toBeDefined();
    expect(kit.texture(upgrade)).not.toBe(kit.texture(base));
  });

  it('holds the lesson ribbon through immediate Pause and promotes the matching bare chest ribbon after an offline start', async () => {
    const tall = 'section.strip.iron.tall', bare = tall + '.bare';
    const raw = JSON.parse(readFileSync('public/assets/ui/kit/register.json', 'utf8'));
    const parts = { ...RAW.parts, ...Object.fromEntries([closed, tall, bare].map(name => [name, raw.parts[name]])) };
    const log: string[] = [];
    const io = ioOf(log);
    let offline = true;
    const kit = paint.kitOf(readRegister({ ...RAW, parts }).register, {
      ...io, load: address => offline && address === file(bare) ? Promise.reject() : io.load(address),
    }, true, null, true, true, null, () => 'title');
    kit.openingChest!('defer');
    kit.warmRide!();
    await kit.short!();
    await kit.hold!(RUN, []);
    await kit.hold!(OVER);
    expect(kit.texture(file(closed))).toBeDefined();
    const ribbon = kit.texture(file(tall));
    expect(ribbon).toBeDefined();
    expect(kit.faults()).not.toContain(file(bare));
    await kit.hold!(RUN, []);
    kit.openingChest!('live');
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(kit.faults()).toContain(file(bare));
    offline = false;
    expect(kit.texture(file(bare))).toBe(ribbon);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(kit.texture(file(bare))).not.toBe(ribbon);
    expect(kit.texture(file(bare))?.source.autoGarbageCollect).toBe(false);
    expect(kit.faults()).not.toContain(file(bare));
  });

  it('keeps real art offline and retries a failed background request at first use', async () => {
    const io = ioOf([]);
    let offline = true;
    const kit = chestKit({ ...io, load: address => offline && address === file(open) ? Promise.reject() : io.load(address) });
    kit.openingChest!('defer');
    await kit.short!();
    await kit.hold!(RUN, []);
    kit.openingChest!('live');
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(kit.faults()).toContain(file(open));
    offline = false;
    expect(kit.texture(file(open))).toBe(kit.texture(file(closed)));
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(kit.faults()).not.toContain(file(open));
    expect(kit.texture(file(open))).not.toBe(kit.texture(file(closed)));
  });

  it('Back then Ride keeps the chest frames and bare strip that finished loading on Title', async () => {
    const tall = 'section.strip.iron.tall', bare = tall + '.bare';
    const raw = JSON.parse(readFileSync('public/assets/ui/kit/register.json', 'utf8'));
    const parts = Object.fromEntries([closed, half, open, tall, bare].map(name => [name, raw.parts[name]]));
    const log: string[] = [], io = ioOf(log);
    let offline = false;
    const kit = paint.kitOf(readRegister({ ...RAW, parts }).register, {
      ...io, load: address => offline ? Promise.reject() : io.load(address),
    }, true, null, true, true, null, () => 'title');
    kit.openingChest!('defer');
    await kit.short!();
    await kit.rest!();
    const frames = [half, open, bare].map(name => [file(name), kit.texture(file(name))] as const);
    offline = true;
    kit.openingChest!('defer');
    await kit.hold!(RUN, []);
    kit.openingChest!('live');
    await new Promise(resolve => setTimeout(resolve, 0));
    // Even after the first-use promotion gets a chance to finish.
    for (const [address] of frames) kit.texture(address);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(frames.filter(([address, texture]) => !texture || kit.texture(address) !== texture)
      .map(([address]) => address)).toEqual([]);
    expect(kit.faults()).toEqual([]);
  });

  it('never defers Resume or a cancelled first opening', async () => {
    for (const cancel of [false, true]) {
      const log: string[] = [];
      const kit = chestKit(ioOf(log));
      if (cancel) { kit.openingChest!('defer'); kit.openingChest!('cancel'); }
      await kit.short!();
      expect(since(log, 0, 'load')).toEqual([closed, half, open, pause, level].map(file).sort());
    }
  });

  it('the menu\'s own picture, asked again by the drawing the kit orders as it goes, is not loaded back into the ride', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    await kit.hold!(MENUS);
    // A screen of the menus shows a single picture: its painter asks for it at every drawing.
    kit.ask!(THREE);
    await kit.asked!();
    expect(given(kit)).toEqual([THREE]);
    kit.watch!(() => { kit.ask!(THREE); });
    const from = log.length;
    await kit.hold!(RUN, [ONE]);
    await kit.asked!();
    expect(since(log, from, 'unload')).toContain(THREE);
    expect(since(log, from, 'load').filter((address) => address === THREE)).toEqual([]);
    expect(given(kit)).toEqual([ONE]);
    expect(kit.late!()).toEqual([]);
  });

  it('BOUND, a picture a screen asks for after the ride was told, beside its list, is fetched all the same', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    await kit.hold!(MENUS);
    await kit.hold!(RUN, [ONE]);
    const from = log.length;
    kit.ask!(TWO);
    await kit.asked!();
    expect(since(log, from, 'load')).toEqual([TWO]);
    expect(given(kit)).toEqual([ONE, TWO]);
    expect(kit.late!()).toEqual([TWO]);
  });

  it('BOUND, the menu comes back after the ride and has its picture again when it asks', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    await kit.hold!(MENUS);
    kit.ask!(THREE);
    await kit.asked!();
    const redraw = (): void => { kit.ask!(THREE); };
    const stop = kit.watch!(redraw);
    await kit.hold!(RUN, [ONE]);
    stop();
    await kit.hold!(MENUS);
    kit.ask!(THREE);
    await kit.asked!();
    expect(given(kit)).toEqual([THREE]);
  });
});
