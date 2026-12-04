// The pictures held in a ride and outside one (KIT 7: `hold` on the register's rows, "run" or "menus"; the check
// tests/doorways/picture-memory-check.mjs, M12.8: "after a ride is entered no texture of a menus-only sheet may be
// held", and they are held again after the ride is left; the first screens agent's seam of Dec 3, 2026, 1:24 PM
// MT: the painter gives `hold(word)`). The register and the pictures of this file are made up; no number of the game.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { addressOf, addressesOf, COMMITTED, heldIn, readRegister, REGISTER_FILE, type Hold } from '../../src/ui/kit-register';
import type { KitIo } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

const [RUN, MENUS]: Hold[] = ['run', 'menus'];
const row = (file: string, hold?: string, more: Record<string, unknown> = {}): Record<string, unknown> => ({ file: `kit/${file}.webp`, size: [8, 8], kind: 'piece', ...(hold !== undefined ? { hold } : {}), ...more });
const RAW = {
  version: 1,
  fonts: {},
  parts: {
    in_run: row('in_run', RUN),
    no_word: row('no_word'),
    other_word: row('other_word', 'made_up'),
    in_menus: row('in_menus', MENUS),
    in_menus_too: row('in_menus_too', MENUS, { well: [1, 1, 1, 1], well_mask: 'kit/in_menus_too.well.webp' }),
    // A copy: a menus row and a run row read one picture; it stays.
    copy_in_menus: row('in_run', MENUS),
    masked_in_run: row('masked', RUN, { well: [1, 1, 1, 1], well_mask: 'kit/in_menus.webp' }),
  },
};
const { register: MADE_UP, faults: MADE_UP_FAULTS } = readRegister(RAW);
const at = (name: string): string => addressOf(`kit/${name}.webp`);
const GONE = [at('in_menus_too'), at('in_menus_too.well')].sort();
const BOX: Rect = { x: 10, y: 20, width: 64, height: 64 };

describe('which pictures are held (heldIn)', () => {
  it('reads the rows whole, with their word or none', () => {
    expect(MADE_UP_FAULTS).toEqual([]);
    expect(Object.keys(MADE_UP.parts)).toEqual(Object.keys(RAW.parts));
  });

  it('outside a ride every picture; in a ride every picture but those only rows of hold menus read', () => {
    expect(heldIn(MADE_UP, MENUS)).toEqual(addressesOf(MADE_UP));
    expect(addressesOf(MADE_UP).filter((address) => !heldIn(MADE_UP, RUN).includes(address))).toEqual(GONE);
    // A row with no word, with another word, and a picture a run row reads too (a copy, a well's shape) all stay.
    for (const name of ['in_run', 'no_word', 'other_word', 'masked', 'in_menus']) expect(heldIn(MADE_UP, RUN)).toContain(at(name));
  });

  it('RED CONTROL: with no row of hold menus a ride lets nothing go', () => {
    const { register } = readRegister({ ...RAW, parts: Object.fromEntries(Object.entries(RAW.parts).map(([name, part]) => [name, { ...part, hold: RUN }])) });
    expect(heldIn(register, RUN)).toEqual(addressesOf(register));
  });

  it('the committed register: what a ride lets go, counted; no picture of a row that stays is among it', () => {
    const file = resolve(process.cwd(), REGISTER_FILE);
    const raw = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as { parts?: Record<string, { file: string; hold?: string; well_mask?: string }> }) : {};
    const all = addressesOf(COMMITTED);
    const held = heldIn(COMMITTED, RUN);
    const words = Object.values(raw.parts ?? {}).filter((part) => part.hold !== undefined).length;
    console.log(`hold: the committed register has ${Object.keys(raw.parts ?? {}).length} rows, ${words} with a word; ${all.length} pictures, ${all.length - held.length} let go in a ride`);
    for (const part of Object.values(COMMITTED.parts)) if (part.hold !== MENUS) expect(held).toContain(addressOf(part.file));
    if (words === 0) expect(held).toEqual(all);
  });
});

describe('the kit lets the menus\' pictures go in a ride and loads them again after it', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  /** A loader that keeps count: every picture loads (but `fail`), each a texture of its own; what happens is written to `log`. */
  const ioOf = (log: string[], fail: readonly string[] = [], onUnload: (address: string) => void = () => undefined): KitIo => ({
    load: (address) => {
      log.push(`load ${address}`);
      return fail.includes(address) ? Promise.reject(new Error(address)) : Promise.resolve(new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) }));
    },
    unload: (address) => { log.push(`unload ${address}`); onUnload(address); return Promise.resolve(); },
  });
  const since = (log: string[], from: number, what: string): string[] => log.slice(from).filter((line) => line.startsWith(`${what} `)).map((line) => line.slice(what.length + 1)).sort();
  const piece = (part: string): Item => ({ kind: 'rect', rect: BOX, fill: { color: 0x112233, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: { part, pt: 1 } });

  it('a kit with no loader of its own (a test\'s, node) loads nothing and its hold settles', async () => {
    const kit = paint.kitOf(MADE_UP);
    await kit.ready;
    await kit.hold!(RUN);
    await kit.hold!(MENUS);
    for (const address of addressesOf(MADE_UP)) expect(kit.texture(address)).toBeUndefined();
  });

  it('run: exactly the menus-only pictures are let go, once; menus: exactly those are loaded again; the others are never touched', async () => {
    const log: string[] = [];
    const kit = paint.kitOf(MADE_UP, ioOf(log));
    await kit.ready;
    expect(since(log, 0, 'load')).toEqual(addressesOf(MADE_UP));
    const stays = new Map(heldIn(MADE_UP, RUN).map((address) => [address, kit.texture(address)]));
    for (const address of addressesOf(MADE_UP)) expect(kit.texture(address), address).toBeDefined();

    let from = log.length;
    let stamp = kit.stamp();
    await kit.hold!(RUN);
    expect(since(log, from, 'unload')).toEqual(GONE);
    expect(since(log, from, 'load')).toEqual([]);
    for (const address of GONE) expect(kit.texture(address), address).toBeUndefined();
    for (const [address, texture] of stays) expect(kit.texture(address), address).toBe(texture);
    expect(kit.stamp()).toBeGreaterThan(stamp);

    // Asked again in a ride: nothing more is let go, nothing loaded.
    from = log.length;
    await kit.hold!(RUN);
    expect(log.length).toBe(from);

    stamp = kit.stamp();
    await kit.hold!(MENUS);
    expect(since(log, from, 'load')).toEqual(GONE);
    expect(since(log, from, 'unload')).toEqual([]);
    for (const address of addressesOf(MADE_UP)) expect(kit.texture(address), address).toBeDefined();
    for (const [address, texture] of stays) expect(kit.texture(address), address).toBe(texture);
    expect(kit.stamp()).toBeGreaterThan(stamp);

    from = log.length;
    await kit.hold!(MENUS);
    expect(log.length).toBe(from);
  });

  it('asked before the kit is ready, and twice in a row: each call follows the one before, the pictures end as the last word says', async () => {
    const log: string[] = [];
    const kit = paint.kitOf(MADE_UP, ioOf(log));
    const calls = [kit.hold!(RUN), kit.hold!(MENUS), kit.hold!(RUN)];
    await Promise.all(calls);
    for (const address of GONE) expect(kit.texture(address), address).toBeUndefined();
    for (const address of heldIn(MADE_UP, RUN)) expect(kit.texture(address), address).toBeDefined();
    // Nothing was let go before it had loaded: the first thing of the log is every picture's loading.
    const first = log.findIndex((line) => line.startsWith('unload '));
    expect(since(log.slice(0, first), 0, 'load')).toEqual(addressesOf(MADE_UP));
    expect(since(log, 0, 'unload').length).toBe(GONE.length * 2);
  });

  it('a picture that did not load is asked again when the menus come back, and is no fault once it has loaded', async () => {
    const log: string[] = [];
    const failing = [GONE[0]!];
    const io = ioOf(log, failing);
    const kit = paint.kitOf(MADE_UP, io);
    await kit.ready;
    expect(kit.faults()).toEqual(failing);
    failing.length = 0;
    await kit.hold!(MENUS);
    expect(kit.faults()).toEqual([]);
    expect(kit.texture(GONE[0]!)).toBeDefined();
  });

  it('a painter draws its screen again before a picture is let go: no sprite of it is on the stage when it is destroyed, and its part is its stand-in until the menus come back', async () => {
    const log: string[] = [];
    const seen: string[][] = [];
    let painter: InstanceType<typeof paint.ScreenPainter> | null = null;
    const kinds = (): string[] => painter!.root.children.map((kid) => (kid instanceof pixi.Sprite ? `sprite ${kid.label}` : 'drawn'));
    const kit = paint.kitOf(MADE_UP, ioOf(log, [], () => { seen.push(kinds()); }));
    await kit.ready;
    painter = new paint.ScreenPainter(kit);
    const composed = { items: [piece('in_menus_too'), piece('in_run')], controls: [], scrolls: [] };
    painter.show(composed, null, null);
    expect(kinds()).toEqual(['sprite in_menus_too', 'sprite in_run']);

    await kit.hold!(RUN);
    // At each letting go the stage held the run's picture and the stand-in of the menus' one.
    expect(seen.length).toBe(GONE.length);
    for (const stage of seen) expect(stage).toEqual(['drawn', 'sprite in_run']);
    expect(kinds()).toEqual(['drawn', 'sprite in_run']);

    await kit.hold!(MENUS);
    painter.show(composed, null, null);
    expect(kinds()).toEqual(['sprite in_menus_too', 'sprite in_run']);

    // RED CONTROL: a painter that is destroyed watches no more; the kit lets go without it.
    painter.destroy();
    seen.length = 0;
    await kit.hold!(RUN);
    expect(seen.length).toBe(GONE.length);
    expect(kit.texture(GONE[0]!)).toBeUndefined();
  });
});
