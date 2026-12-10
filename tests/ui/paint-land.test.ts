// THE ROW'S WORD OF ITS LAND (R225 of kit/REQUESTS.md, the kit builder's ask, ruled yes by the lead, his mail
// g3p24 of Dec 10, 2026, 2:39 PM MT: "a word land on a packs row, read as the word window is read. YOUR HALF,
// the loader (src/ui/kit-register.ts, src/ui/paint.ts ...): a row bearing the word land is loaded only while
// that land is the one the standing screen shows, and is let go at a change of land ... WHY: the eight whole
// land pictures ... cannot stand in the menus all at once").
// WHAT IS HELD HERE: the reader keeps the word (`LAND_KEY`); `addressesOf` and `heldIn` leave the pictures of
// another land out where they are told a land, and every row with the word where they are told that no land is
// shown; a kit told the land the standing screen shows (`kitOf`'s teller of the land, read at boot and at every
// telling) asks its loader for no row of another land, takes none ahead and counts none; at a telling with
// another land the new land's rows come and the left land's are let go.
// PICKS (rule 24 (1); the form mailed to the kit builder and the prober at 3:07 PM MT, built on until one says
// no): (1) the word is ONE land's `code` of src/data/levels.json, a string, never a list (a painting is one
// land's); (2) a kit given no teller of the land, and one whose teller names none, fetches NO row with the word:
// not as the word of the window, where no teller loads all, for the reason of this word is the memory; (3) at a
// change of land the left land's rows GO FIRST and the new land's are fetched after, so ONE land's rows alone
// stand at every instant (the prober's word of Dec 10, 3:12 PM MT, whose ledger counts one land alone: "let the
// left land go first (the stand-in ground until the new has come)"; my first form, the new first as a window
// that turned, held two lands for a moment and is struck); one of the left land still on its way at the change
// is not held when it comes; (4) a word that is no land of the data is said as a fault and the row is read as a row without the
// word; (5) by address: a picture that a row without the word reads too stays under every land.
// NOT HELD HERE: that the app tells the land and tells the kit again when it changes (src/app, the screens app
// builder's); the ledger of the packs (the prober's half); a real picture (the register here is made up).
// No land is typed: the codes are the data's own, read by name.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import * as kitRegister from '../../src/ui/kit-register';
import { addressOf, readRegister, type Hold, type KitRegister } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';
import { FAMILIES, type Family } from '../../src/ui/window-rule';

/** The words of the land as the cure names them, read loosely so that this file is red by its expects and not by its types. */
const LAND_KEY = (kitRegister as unknown as { LAND_KEY?: string }).LAND_KEY ?? 'land';
type Land = string | null;
const addressesOf = kitRegister.addressesOf as unknown as (register: KitRegister, family?: Family | null, land?: Land) => string[];
const heldIn = kitRegister.heldIn as unknown as (register: KitRegister, word: Hold, family?: Family | null, land?: Land) => string[];

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const LANDS = levels.map((land) => land.code).filter((code): code is string => code !== undefined);
const [FIRST, SECOND, THIRD] = LANDS as [string, string, string];
const [WIDE] = FAMILIES;
const fileOf = (name: string): string => `kit/${name}.webp`;
const row = (name: string, more: Record<string, unknown> = {}): Record<string, unknown> => ({ file: fileOf(name), size: [8, 8], kind: 'piece', ...more });
const groundOf = (land: string): string => `ground.${land}`;
const RAW = {
  version: 1,
  fonts: {},
  parts: {
    // A whole painting of each land, the menus' own.
    ...Object.fromEntries(LANDS.map((land) => [groundOf(land), row(groundOf(land), { hold: MENUS, [LAND_KEY]: land })])),
    // A painting of each land for the time over a ride.
    ...Object.fromEntries(LANDS.map((land) => [`over.${land}`, row(`over.${land}`, { hold: OVER, [LAND_KEY]: land })])),
    plain_menus: row('plain_menus', { hold: MENUS }),
    plain_run: row('plain_run', { hold: RUN }),
    // A row of one land with a well's shape of its own.
    welled: row('welled', { hold: MENUS, [LAND_KEY]: FIRST, well_mask: fileOf('welled.well') }),
    // One picture two rows read: one of a land, one of every land.
    shared_land: row('shared', { hold: MENUS, [LAND_KEY]: FIRST }),
    shared_plain: row('shared', { hold: MENUS }),
    // A painting of one land cut for one window.
    cut_land: row('cut_land', { hold: MENUS, [LAND_KEY]: FIRST, [kitRegister.WINDOW_KEY]: WIDE }),
  },
};
const { register: MADE_UP, faults: FAULTS } = readRegister(RAW);
const at = (name: string): string => addressOf(fileOf(name));
const ground = (land: string): string => at(groundOf(land));
const others = (land: string): string[] => LANDS.filter((other) => other !== land);
const wordOf = (register: KitRegister, name: string): unknown => (register.parts[name] as unknown as Record<string, unknown> | undefined)?.[LAND_KEY];

describe('the row\'s word of its land', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  const made = (): InstanceType<typeof pixi.Texture> => new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) });
  /** A loader that keeps count: every picture loads; what happens is written to `log`. */
  const ioOf = (log: string[]): KitIo => ({
    load: (address) => { log.push(`load ${address}`); return Promise.resolve(made()); },
    unload: (address) => { log.push(`unload ${address}`); return Promise.resolve(); },
  });
  const since = (log: string[], from: number, what: string): string[] => log.slice(from).filter((line) => line.startsWith(`${what} `)).map((line) => line.slice(what.length + 1)).sort();
  type KitOf = (register: KitRegister, io: KitIo, frees?: boolean, teller?: null, behind?: boolean, atHand?: boolean, land?: (() => Land) | null) => Kit;
  /** A kit of the made-up register told the land by `told` (none given where it is left out), ready; `behind`: the kit in two parts. */
  const kitIn = async (told: (() => Land) | undefined, log: string[] = [], behind = false): Promise<Kit> => {
    const kit = (paint.kitOf as unknown as KitOf)(MADE_UP, ioOf(log), undefined, undefined, behind, undefined, told);
    if (!behind) await kit.ready;
    return kit;
  };

  it('the data names three lands at least, each by a code of its own', () => {
    expect(LANDS.length).toBeGreaterThanOrEqual(3);
    expect(new Set(LANDS).size).toBe(LANDS.length);
  });

  describe('read in the register', () => {
    it('the key of the word is the register\'s own', () => {
      expect((kitRegister as unknown as { LAND_KEY?: string }).LAND_KEY).toBe(LAND_KEY);
    });

    it('the made-up register reads without a fault', () => {
      expect(FAULTS).toEqual([]);
    });

    it('a row keeps the word of its land', () => {
      for (const land of LANDS) expect(wordOf(MADE_UP, groundOf(land))).toBe(land);
    });

    it('a row without the word has none', () => {
      expect(wordOf(MADE_UP, 'plain_menus')).toBeUndefined();
    });

    it('a word that is no land of the data is said', () => {
      const { faults } = readRegister({ version: 1, fonts: {}, parts: { odd: row('odd', { [LAND_KEY]: 'made_up_land' }) } });
      expect(faults.filter((fault) => fault.startsWith('odd '))).toHaveLength(1);
    });

    it('a row whose word is no land is read as a row without the word', () => {
      const { register } = readRegister({ version: 1, fonts: {}, parts: { odd: row('odd', { [LAND_KEY]: 'made_up_land' }) } });
      expect(register.parts.odd).toBeDefined();
      expect(wordOf(register, 'odd')).toBeUndefined();
      expect(addressesOf(register, null, null)).toEqual([at('odd')]);
    });

    it('a list of lands is no word: it is said and read as none', () => {
      const { register, faults } = readRegister({ version: 1, fonts: {}, parts: { odd: row('odd', { [LAND_KEY]: [FIRST, SECOND] }) } });
      expect(faults.filter((fault) => fault.startsWith('odd '))).toHaveLength(1);
      expect(wordOf(register, 'odd')).toBeUndefined();
    });
  });

  describe('the addresses under a land', () => {
    it('told nothing of the land, every picture of the register is named, as before', () => {
      for (const land of LANDS) expect(addressesOf(MADE_UP)).toContain(ground(land));
    });

    it('told a land, its own painting is named', () => {
      for (const land of LANDS) expect(addressesOf(MADE_UP, null, land)).toContain(ground(land));
    });

    it('told a land, no painting of another land is named', () => {
      for (const land of LANDS) for (const other of others(land)) expect(addressesOf(MADE_UP, null, land), `${land} / ${other}`).not.toContain(ground(other));
    });

    it('told that no land is shown, no row with the word is named', () => {
      for (const land of LANDS) expect(addressesOf(MADE_UP, null, null)).not.toContain(ground(land));
    });

    it('a row without the word is named under every land and under none', () => {
      for (const land of [...LANDS, null]) expect(addressesOf(MADE_UP, null, land)).toEqual(expect.arrayContaining([at('plain_menus'), at('plain_run')]));
    });

    it('the well\'s shape of a row goes with its row', () => {
      expect(addressesOf(MADE_UP, null, FIRST)).toContain(at('welled.well'));
      for (const other of [...others(FIRST), null]) expect(addressesOf(MADE_UP, null, other)).not.toContain(at('welled.well'));
    });

    it('a picture that a row without the word reads too is named under every land and under none', () => {
      for (const land of [...LANDS, null]) expect(addressesOf(MADE_UP, null, land)).toContain(at('shared'));
    });

    it('a row of a land and of a window is named in that window under that land alone', () => {
      expect(addressesOf(MADE_UP, WIDE, FIRST)).toContain(at('cut_land'));
      expect(addressesOf(MADE_UP, WIDE, SECOND)).not.toContain(at('cut_land'));
      for (const family of FAMILIES.filter((other) => other !== WIDE)) expect(addressesOf(MADE_UP, family, FIRST), family).not.toContain(at('cut_land'));
    });

    it('a ride holds no painting of the menus, its land told or not', () => {
      expect(heldIn(MADE_UP, RUN, null, FIRST)).not.toContain(ground(FIRST));
    });

    it('the time over a ride holds its land\'s painting of that time and no other land\'s', () => {
      expect(heldIn(MADE_UP, OVER, null, FIRST)).toContain(at(`over.${FIRST}`));
      for (const other of others(FIRST)) expect(heldIn(MADE_UP, OVER, null, FIRST)).not.toContain(at(`over.${other}`));
    });
  });

  describe('obeyed by the loader', () => {
    it('a kit given no teller of the land fetches no row with the word', async () => {
      const log: string[] = [];
      await kitIn(undefined, log);
      for (const land of LANDS) expect(since(log, 0, 'load'), land).not.toContain(ground(land));
    });

    it('a kit given no teller of the land fetches every row without the word, as before', async () => {
      const log: string[] = [];
      await kitIn(undefined, log);
      expect(since(log, 0, 'load')).toEqual(expect.arrayContaining([at('plain_menus'), at('plain_run'), at('shared')]));
    });

    it('a kit whose teller names no land fetches no row with the word', async () => {
      const log: string[] = [];
      await kitIn(() => null, log);
      for (const land of LANDS) expect(since(log, 0, 'load'), land).not.toContain(ground(land));
    });

    it('a kit told a land fetches that land\'s painting as it is made', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => FIRST, log);
      expect(since(log, 0, 'load')).toContain(ground(FIRST));
      expect(kit.texture(ground(FIRST))).toBeDefined();
    });

    it('a kit told a land fetches no other land\'s painting as it is made', async () => {
      const log: string[] = [];
      await kitIn(() => FIRST, log);
      for (const other of others(FIRST)) expect(since(log, 0, 'load'), other).not.toContain(ground(other));
    });

    it('a change of land: the telling after it fetches the new land\'s painting', async () => {
      let land: Land = FIRST;
      const log: string[] = [];
      const kit = await kitIn(() => land, log);
      land = SECOND;
      const from = log.length;
      await kit.hold!(MENUS);
      expect(since(log, from, 'load')).toContain(ground(SECOND));
      expect(kit.texture(ground(SECOND))).toBeDefined();
    });

    it('a change of land: the telling after it lets the left land\'s painting go', async () => {
      let land: Land = FIRST;
      const log: string[] = [];
      const kit = await kitIn(() => land, log);
      land = SECOND;
      const from = log.length;
      await kit.hold!(MENUS);
      expect(since(log, from, 'unload')).toContain(ground(FIRST));
      expect(kit.texture(ground(FIRST))).toBeUndefined();
    });

    it('a change of land: the left land\'s painting goes before the new land\'s is fetched', async () => {
      let land: Land = FIRST;
      const log: string[] = [];
      const kit = await kitIn(() => land, log);
      land = SECOND;
      const from = log.length;
      await kit.hold!(MENUS);
      const after = log.slice(from);
      expect(after.indexOf(`unload ${ground(FIRST)}`)).toBeGreaterThanOrEqual(0);
      expect(after.indexOf(`load ${ground(SECOND)}`)).toBeGreaterThan(after.indexOf(`unload ${ground(FIRST)}`));
    });

    it('a change of land: no painting of the left land is held at the moment the new land\'s is fetched', async () => {
      let land: Land = FIRST;
      const heldAtFetch: string[] = [];
      const kit: Kit = (paint.kitOf as unknown as KitOf)(MADE_UP, {
        load: (address) => { if (address === ground(SECOND)) heldAtFetch.push(...LANDS.filter((code) => kit.texture(ground(code)) !== undefined)); return Promise.resolve(made()); },
        unload: () => Promise.resolve(),
      }, undefined, undefined, false, undefined, () => land);
      await kit.ready;
      land = SECOND;
      await kit.hold!(MENUS);
      expect(kit.texture(ground(SECOND))).toBeDefined();
      expect(heldAtFetch).toEqual([]);
    });

    it('a change of land: the screen that stands is drawn again when the left land\'s painting has gone', async () => {
      let land: Land = FIRST;
      const kit = await kitIn(() => land);
      const seen: boolean[] = [];
      kit.watch!(() => { seen.push(kit.texture(ground(FIRST)) === undefined); });
      land = SECOND;
      await kit.hold!(MENUS);
      expect(seen[0]).toBe(true);
    });

    it('a painting of the left land still on its way at the change is not held when it comes', async () => {
      let land: Land = null;
      const log: string[] = [];
      let come: (() => void) | null = null;
      const kit: Kit = (paint.kitOf as unknown as KitOf)(MADE_UP, {
        load: (address) => {
          log.push(`load ${address}`);
          if (address !== ground(FIRST)) return Promise.resolve(made());
          return new Promise((resolve) => { come = () => resolve(made()); });
        },
        unload: (address) => { log.push(`unload ${address}`); return Promise.resolve(); },
      }, undefined, undefined, false, undefined, () => land);
      await kit.ready;
      land = FIRST;
      const taken = kit.take!([ground(FIRST)]);
      expect(come).not.toBeNull();
      land = SECOND;
      await kit.hold!(MENUS);
      expect(kit.texture(ground(SECOND))).toBeDefined();
      come!();
      await taken;
      expect(kit.texture(ground(FIRST))).toBeUndefined();
      expect(since(log, 0, 'unload')).toContain(ground(FIRST));
    });

    it('three lands gone through: one land\'s painting alone is held after each telling', async () => {
      let land: Land = FIRST;
      const kit = await kitIn(() => land);
      for (const next of [SECOND, THIRD, FIRST]) {
        land = next;
        await kit.hold!(MENUS);
        expect(LANDS.filter((code) => kit.texture(ground(code)) !== undefined), next).toEqual([next]);
      }
    });

    it('three lands gone through: at no fetch of a land\'s painting is another land\'s held', async () => {
      let land: Land = FIRST;
      const two: string[] = [];
      let madeKit: Kit | null = null;
      const kit: Kit = (paint.kitOf as unknown as KitOf)(MADE_UP, {
        load: (address) => {
          const mine = LANDS.find((code) => ground(code) === address);
          const now = madeKit;
          if (mine !== undefined && now !== null) two.push(...LANDS.filter((code) => code !== mine && now.texture(ground(code)) !== undefined).map((code) => `${code} beside ${mine}`));
          return Promise.resolve(made());
        },
        unload: () => Promise.resolve(),
      }, undefined, undefined, false, undefined, () => land);
      madeKit = kit;
      await kit.ready;
      for (const next of [SECOND, THIRD, FIRST]) {
        land = next;
        await kit.hold!(MENUS);
      }
      expect(two).toEqual([]);
    });

    it('the land no more shown: the telling after it lets its painting go and fetches none', async () => {
      let land: Land = FIRST;
      const log: string[] = [];
      const kit = await kitIn(() => land, log);
      land = null;
      const from = log.length;
      await kit.hold!(MENUS);
      expect(since(log, from, 'unload')).toContain(ground(FIRST));
      expect(since(log, from, 'load')).toEqual([]);
    });

    it('the same land told again: a telling of the same word asks for nothing and lets nothing go', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => FIRST, log);
      const from = log.length;
      await kit.hold!(MENUS);
      expect(log.slice(from)).toEqual([]);
    });

    it('a picture that a row without the word reads too stays at a change of land', async () => {
      let land: Land = FIRST;
      const log: string[] = [];
      const kit = await kitIn(() => land, log);
      land = SECOND;
      await kit.hold!(MENUS);
      expect(kit.texture(at('shared'))).toBeDefined();
    });

    it('a painting of a land that is not the one told is not taken ahead', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => FIRST, log);
      const from = log.length;
      await kit.take!([ground(SECOND)]);
      expect(since(log, from, 'load')).toEqual([]);
      expect(kit.texture(ground(SECOND))).toBeUndefined();
    });

    it('a painting of a land that is not the one told is not named among what a screen lacks', async () => {
      const kit = await kitIn(() => FIRST);
      expect(kit.lacks!([ground(SECOND), ground(THIRD)])).toEqual([]);
    });

    it('a painting of a land that is not the one told is not fetched when a screen asks for it', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => FIRST, log);
      const from = log.length;
      kit.ask!(ground(SECOND));
      await kit.asked!();
      expect(since(log, from, 'load')).toEqual([]);
    });

    it('the count of the kit\'s pictures names no painting of a land that is not the one told', async () => {
      const kit = await kitIn(() => FIRST);
      const told = kit.tally!();
      expect(told.asked).toBe(addressesOf(MADE_UP, null, FIRST).length);
      expect(told.come).toBe(told.asked);
    });

    it('the kit in two parts: the rest fetches the told land\'s painting and no other land\'s', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => FIRST, log, true);
      await kit.rest!();
      expect(since(log, 0, 'load')).toContain(ground(FIRST));
      for (const other of others(FIRST)) expect(since(log, 0, 'load'), other).not.toContain(ground(other));
    });

    it('a ride begun under a land holds no painting of the menus of that land', async () => {
      const kit = await kitIn(() => FIRST);
      await kit.hold!(RUN, []);
      expect(kit.texture(ground(FIRST))).toBeUndefined();
    });

    it('the time over a ride under a land holds that land\'s painting of that time and no other land\'s', async () => {
      const kit = await kitIn(() => FIRST);
      await kit.hold!(RUN, []);
      await kit.hold!(OVER);
      expect(kit.texture(at(`over.${FIRST}`))).toBeDefined();
      for (const other of others(FIRST)) expect(kit.texture(at(`over.${other}`)), other).toBeUndefined();
    });
  });
});
