// THE ROW'S WORD OF ITS WINDOW (the lead's ruling of Dec 4, 2026, 11:30 PM MT: "one way for every painting
// that is cut by window (the Title now; the Defeat, the Settings ground and the failed-load screen after it):
// a row of the kit's register may carry the word of a window's family, read in kit-register.ts and obeyed by
// the loader, and such a row is fetched and decoded in that family alone; a row without the word is as today
// ... the test holds that a window of another family neither fetches nor decodes such a row, at boot and at
// each telling of menus").
// WHAT IS HELD HERE: the reader keeps the word (`WINDOW_KEY`); `addressesOf` and `heldIn` leave the pictures
// of another family out where they are told a family; a kit told its window's family (`kitOf`'s fourth word, a
// teller read at boot and at every telling) asks its loader for no row of another family, and a loader that
// keeps bytes (`keptIo`) then neither fetches nor decodes it.
// PICKS: (1) a kit told no family loads every row, as today (the page's kit until the app tells it);
// (2) the family is read again at EVERY telling, a ride's and the time over one too, so a window that turned
// (a phone laid on its side) has its own family's rows at the next telling and lets the other's go;
// (3) a row may carry a list of families (a painting two windows share); (4) a word that is no family of the
// window rule is said as a fault and the row is read as a row without the word (it is drawn in every window).
// The register and the pictures of this file are made up; the families are the window rule's own, read by name.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { WINDOW_KEY, addressOf, addressesOf, heldIn, readRegister, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitBytes, KitIo } from '../../src/ui/paint';
import { FAMILIES, type Family } from '../../src/ui/window-rule';

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const fileOf = (name: string): string => `kit/${name}.webp`;
const row = (name: string, more: Record<string, unknown> = {}): Record<string, unknown> => ({ file: fileOf(name), size: [8, 8], kind: 'piece', ...more });
const cutOf = (family: Family): string => `cut_${family}`;
const [FIRST, SECOND] = FAMILIES;
const RAW = {
  version: 1,
  fonts: {},
  parts: {
    // A painting cut by window: a row a family, each with the word of its family; the menus' own.
    ...Object.fromEntries(FAMILIES.map((family) => [cutOf(family), row(cutOf(family), { hold: MENUS, [WINDOW_KEY]: family })])),
    // A painting of the time over a ride, cut by window.
    ...Object.fromEntries(FAMILIES.map((family) => [`over_${family}`, row(`over_${family}`, { hold: OVER, [WINDOW_KEY]: family })])),
    plain_menus: row('plain_menus', { hold: MENUS }),
    plain_run: row('plain_run', { hold: RUN }),
    // A row of one family with a well's shape of its own.
    welled: row('welled', { hold: MENUS, [WINDOW_KEY]: FIRST, well_mask: fileOf('welled.well') }),
    // One picture two rows read: one of a family, one of every window.
    shared_cut: row('shared', { hold: MENUS, [WINDOW_KEY]: FIRST }),
    shared_plain: row('shared', { hold: MENUS }),
    // A painting two families share.
    of_two: row('of_two', { hold: MENUS, [WINDOW_KEY]: [FIRST, SECOND] }),
  },
};
const { register: MADE_UP, faults: FAULTS } = readRegister(RAW);
const at = (name: string): string => addressOf(fileOf(name));
const cut = (family: Family): string => at(cutOf(family));
const others = (family: Family): Family[] => FAMILIES.filter((other) => other !== family);

describe('the row\'s word of its window', () => {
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
  /** A kit of the made-up register in a window whose family `told` gives, ready. */
  const kitIn = async (told: (() => Family | null) | undefined, log: string[] = []): Promise<Kit> => {
    const kit = told === undefined ? paint.kitOf(MADE_UP, ioOf(log)) : paint.kitOf(MADE_UP, ioOf(log), paint.CARD_FREED_AT_RIDE, told);
    await kit.ready;
    return kit;
  };

  describe('read in the register', () => {
    it('the made-up register reads without a fault', () => {
      expect(FAULTS).toEqual([]);
    });

    it('a row keeps the word of its family', () => {
      for (const family of FAMILIES) expect(MADE_UP.parts[cutOf(family)]![WINDOW_KEY]).toBe(family);
    });

    it('a row keeps a list of families', () => {
      expect(MADE_UP.parts.of_two![WINDOW_KEY]).toEqual([FIRST, SECOND]);
    });

    it('a row without the word has none', () => {
      expect(MADE_UP.parts.plain_menus![WINDOW_KEY]).toBeUndefined();
    });

    it('a word that is no family is said', () => {
      const { faults } = readRegister({ version: 1, fonts: {}, parts: { odd: row('odd', { [WINDOW_KEY]: 'made_up_window' }) } });
      expect(faults.filter((fault) => fault.startsWith('odd '))).toHaveLength(1);
    });

    it('a row whose word is no family is read as a row without the word', () => {
      const { register } = readRegister({ version: 1, fonts: {}, parts: { odd: row('odd', { [WINDOW_KEY]: 'made_up_window' }) } });
      expect(register.parts.odd).toBeDefined();
      expect(register.parts.odd![WINDOW_KEY]).toBeUndefined();
      for (const family of FAMILIES) expect(addressesOf(register, family)).toEqual([at('odd')]);
    });

    it('a list with a word that is no family is said and read as no word', () => {
      const { register, faults } = readRegister({ version: 1, fonts: {}, parts: { odd: row('odd', { [WINDOW_KEY]: [FIRST, 'made_up_window'] }) } });
      expect(faults.filter((fault) => fault.startsWith('odd '))).toHaveLength(1);
      expect(register.parts.odd![WINDOW_KEY]).toBeUndefined();
    });
  });

  describe('the addresses of a family', () => {
    it('told no family, every picture of the register is named, as before', () => {
      for (const family of FAMILIES) expect(addressesOf(MADE_UP)).toContain(cut(family));
      expect(addressesOf(MADE_UP, null)).toEqual(addressesOf(MADE_UP));
    });

    it('told a family, its own cut is named', () => {
      for (const family of FAMILIES) expect(addressesOf(MADE_UP, family)).toContain(cut(family));
    });

    it('told a family, no cut of another family is named', () => {
      for (const family of FAMILIES) for (const other of others(family)) expect(addressesOf(MADE_UP, family), `${family} / ${other}`).not.toContain(cut(other));
    });

    it('a row without the word is named in every family', () => {
      for (const family of FAMILIES) expect(addressesOf(MADE_UP, family)).toEqual(expect.arrayContaining([at('plain_menus'), at('plain_run')]));
    });

    it('the well\'s shape of a row goes with its row', () => {
      expect(addressesOf(MADE_UP, FIRST)).toContain(at('welled.well'));
      for (const other of others(FIRST)) expect(addressesOf(MADE_UP, other)).not.toContain(at('welled.well'));
    });

    it('a picture that a row of every window reads too is named in every family', () => {
      for (const family of FAMILIES) expect(addressesOf(MADE_UP, family)).toContain(at('shared'));
    });

    it('a row of two families is named in those two and in no other', () => {
      for (const family of FAMILIES) expect(addressesOf(MADE_UP, family).includes(at('of_two')), family).toBe(family === FIRST || family === SECOND);
    });

    it('held at a time: a family\'s menus hold its own cut and no other\'s', () => {
      for (const family of FAMILIES) {
        const held = heldIn(MADE_UP, MENUS, family);
        expect(held).toContain(cut(family));
        for (const other of others(family)) expect(held).not.toContain(cut(other));
      }
    });

    it('held at a time: a ride holds no cut of the menus in any family', () => {
      for (const family of FAMILIES) for (const any of FAMILIES) expect(heldIn(MADE_UP, RUN, family)).not.toContain(cut(any));
    });

    it('held at a time: the time over a ride holds its own family\'s painting of that time alone', () => {
      for (const family of FAMILIES) expect(heldIn(MADE_UP, OVER, family).filter((address) => address.includes('over_'))).toEqual([at(`over_${family}`)]);
    });

    it('held at a time: told no family, as before', () => {
      expect(heldIn(MADE_UP, MENUS, null)).toEqual(heldIn(MADE_UP, MENUS));
      expect(heldIn(MADE_UP, MENUS)).toEqual(addressesOf(MADE_UP));
    });
  });

  describe('obeyed by the loader at boot', () => {
    it('a kit told its family asks for its own cut', async () => {
      for (const family of FAMILIES) {
        const log: string[] = [];
        await kitIn(() => family, log);
        expect(since(log, 0, 'load'), family).toContain(cut(family));
      }
    });

    it('a kit told its family asks for no cut of another family', async () => {
      for (const family of FAMILIES) {
        const log: string[] = [];
        await kitIn(() => family, log);
        for (const other of others(family)) expect(since(log, 0, 'load'), `${family} / ${other}`).not.toContain(cut(other));
      }
    });

    it('a kit told its family asks for exactly the addresses of its family', async () => {
      for (const family of FAMILIES) {
        const log: string[] = [];
        await kitIn(() => family, log);
        expect(since(log, 0, 'load'), family).toEqual(addressesOf(MADE_UP, family));
      }
    });

    it('a kit told its family gives no picture of another family\'s cut', async () => {
      const kit = await kitIn(() => FIRST);
      expect(kit.texture(cut(FIRST))).toBeDefined();
      for (const other of others(FIRST)) expect(kit.texture(cut(other))).toBeUndefined();
    });

    it('a kit told no family asks for every row, as before', async () => {
      const log: string[] = [];
      await kitIn(undefined, log);
      expect(since(log, 0, 'load')).toEqual(addressesOf(MADE_UP));
    });

    it('a kit whose teller knows no family yet asks for every row', async () => {
      const log: string[] = [];
      await kitIn(() => null, log);
      expect(since(log, 0, 'load')).toEqual(addressesOf(MADE_UP));
    });

    it('a loader that keeps bytes neither fetches nor decodes a cut of another family', async () => {
      for (const family of FAMILIES) {
        const [fetched, decoded]: string[][] = [[], []];
        const names = new WeakMap<Blob, string>();
        const bytes: KitBytes = {
          fetch: (address) => { fetched.push(address); const packed = new Blob([address]); names.set(packed, address); return Promise.resolve(packed); },
          picture: (packed) => { decoded.push(names.get(packed)!); return Promise.resolve(made()); },
        };
        const kit = paint.kitOf(MADE_UP, paint.keptIo(() => true, bytes), paint.CARD_FREED_AT_RIDE, () => family);
        await kit.ready;
        expect(fetched, family).toContain(cut(family));
        expect(decoded, family).toContain(cut(family));
        for (const other of others(family)) {
          expect(fetched, `${family} / ${other}`).not.toContain(cut(other));
          expect(decoded, `${family} / ${other}`).not.toContain(cut(other));
        }
      }
    });
  });

  describe('obeyed by the loader at each telling', () => {
    it('the menus told after a ride: the family\'s own cut is loaded again', async () => {
      for (const family of FAMILIES) {
        const log: string[] = [];
        const kit = await kitIn(() => family, log);
        await kit.hold!(RUN, []);
        expect(kit.texture(cut(family)), family).toBeUndefined();
        const from = log.length;
        await kit.hold!(MENUS);
        expect(since(log, from, 'load'), family).toContain(cut(family));
      }
    });

    it('the menus told after a ride: no cut of another family is asked for', async () => {
      for (const family of FAMILIES) {
        const log: string[] = [];
        const kit = await kitIn(() => family, log);
        await kit.hold!(RUN, []);
        await kit.hold!(MENUS);
        for (const other of others(family)) expect(since(log, 0, 'load'), `${family} / ${other}`).not.toContain(cut(other));
      }
    });

    it('the menus told a second and a third time: still no cut of another family', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => FIRST, log);
      for (let ride = 0; ride < 2; ride += 1) {
        await kit.hold!(RUN, []);
        await kit.hold!(OVER);
        await kit.hold!(MENUS);
      }
      for (const other of others(FIRST)) expect(since(log, 0, 'load')).not.toContain(cut(other));
    });

    it('a loader that keeps bytes neither fetches nor decodes a cut of another family at the menus told after a ride', async () => {
      const [fetched, decoded]: string[][] = [[], []];
      const names = new WeakMap<Blob, string>();
      const bytes: KitBytes = {
        fetch: (address) => { fetched.push(address); const packed = new Blob([address]); names.set(packed, address); return Promise.resolve(packed); },
        picture: (packed) => { decoded.push(names.get(packed)!); return Promise.resolve(made()); },
      };
      const kit = paint.kitOf(MADE_UP, paint.keptIo(() => true, bytes), paint.CARD_FREED_AT_RIDE, () => FIRST);
      await kit.ready;
      await kit.hold!(RUN, []);
      await kit.hold!(MENUS);
      expect(decoded.filter((address) => address === cut(FIRST))).toHaveLength(2);
      for (const other of others(FIRST)) {
        expect(fetched).not.toContain(cut(other));
        expect(decoded).not.toContain(cut(other));
      }
    });

    it('the time over a ride: the family\'s own painting of that time is loaded and no other family\'s', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => SECOND, log);
      await kit.hold!(RUN, []);
      const from = log.length;
      await kit.hold!(OVER);
      expect(since(log, from, 'load').filter((address) => address.includes('over_'))).toEqual([at(`over_${SECOND}`)]);
    });

    it('a window that turned to another family: the telling after it loads the new family\'s cut', async () => {
      let family: Family = FIRST;
      const log: string[] = [];
      const kit = await kitIn(() => family, log);
      family = SECOND;
      const from = log.length;
      await kit.hold!(MENUS);
      expect(since(log, from, 'load')).toContain(cut(SECOND));
      expect(kit.texture(cut(SECOND))).toBeDefined();
    });

    it('a window that turned to another family: the telling after it lets the old family\'s cut go', async () => {
      let family: Family = FIRST;
      const log: string[] = [];
      const kit = await kitIn(() => family, log);
      family = SECOND;
      const from = log.length;
      await kit.hold!(MENUS);
      expect(since(log, from, 'unload')).toContain(cut(FIRST));
      expect(kit.texture(cut(FIRST))).toBeUndefined();
    });

    it('a window that did not turn: a telling of the same word asks for nothing and lets nothing go', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => FIRST, log);
      const from = log.length;
      await kit.hold!(MENUS);
      expect(log.slice(from)).toEqual([]);
    });

    it('a kit told no family holds every cut at the menus, as before', async () => {
      const log: string[] = [];
      const kit = await kitIn(undefined, log);
      await kit.hold!(RUN, []);
      await kit.hold!(MENUS);
      for (const family of FAMILIES) expect(kit.texture(cut(family)), family).toBeDefined();
    });

    // THE TURN'S BARE MOMENT (the lead's word of Dec 5, 2026, 8:01 AM MT: "the turn's bare moment cured in
    // paint.ts hold (the new family's painting loaded before the old goes), as a row of its own"): the menus
    // told again at the menus. A loader that answers when the test lets it stands for the net.
    const slowIo = (log: string[]): { io: KitIo; slow(): void; come(): void } => {
      let held: (() => void)[] | null = null;
      return {
        io: {
          load: (address) => { log.push(`load ${address}`); const waits = held; return waits === null ? Promise.resolve(made()) : new Promise((done) => { waits.push(() => done(made())); }); },
          unload: (address) => { log.push(`unload ${address}`); return Promise.resolve(); },
        },
        slow: () => { held = []; },
        come: () => { const waits = held ?? []; held = null; for (const open of waits) open(); },
      };
    };
    /** The turns of the promises' queue that a telling takes before it waits on its loader. */
    const settled = async (): Promise<void> => { for (const _ of FAMILIES) await new Promise<void>((done) => setTimeout(done, 0)); };

    it('a window that turned at the menus: the old family\'s cut is given until the new family\'s has come', async () => {
      let family: Family = FIRST;
      const log: string[] = [];
      const net = slowIo(log);
      const kit = paint.kitOf(MADE_UP, net.io, paint.CARD_FREED_AT_RIDE, () => family);
      await kit.ready;
      family = SECOND;
      net.slow();
      const from = log.length;
      const told = kit.hold!(MENUS);
      await settled();
      expect(since(log, from, 'load')).toContain(cut(SECOND));
      expect(since(log, from, 'unload')).toEqual([]);
      expect(kit.texture(cut(FIRST))).toBeDefined();
      net.come();
      await told;
    });

    it('a window that turned at the menus: the old family\'s cut goes when the new family\'s has come', async () => {
      let family: Family = FIRST;
      const log: string[] = [];
      const net = slowIo(log);
      const kit = paint.kitOf(MADE_UP, net.io, paint.CARD_FREED_AT_RIDE, () => family);
      await kit.ready;
      family = SECOND;
      net.slow();
      const from = log.length;
      const told = kit.hold!(MENUS);
      await settled();
      net.come();
      await told;
      const after = log.slice(from);
      expect(after.indexOf(`unload ${cut(FIRST)}`)).toBeGreaterThan(after.indexOf(`load ${cut(SECOND)}`));
      expect(kit.texture(cut(FIRST))).toBeUndefined();
      expect(kit.texture(cut(SECOND))).toBeDefined();
    });
  });
});
