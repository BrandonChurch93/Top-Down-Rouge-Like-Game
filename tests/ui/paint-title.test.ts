// A WINDOW FETCHES, DECODES AND HOLDS THE ONE TITLE PAINTING OF ITS OWN FAMILY (kit/REQUESTS.md R132, the
// screens' half; the lead's order of Dec 5, 2026, 3:24 AM MT: "KIT 31 e55707ee [...] holds rows
// art.title.computer, .ipad, .upright_phone, .sideways_phone, each with `window`, its family [...]. Build, red
// first, on a merge of e55707ee: a window fetches, decodes and holds the ONE painting of its own family and
// never the other three (a turn of a phone lets the old go and takes the new); the picture ledger made anew
// says the menus' count").
// WHAT IS HELD HERE, ON THE REAL ROWS: the register is the one the kit's own script gives from its sources
// today (pipeline/art/ui_kit.mjs `build`: what public/assets/ui/kit/register.json holds once the join makes the
// kit's pack anew), read by the screens' reader (src/ui/kit-register.ts) and loaded by the screens' kit
// (src/ui/paint.ts `kitOf`, `keptIo`) with a loader that keeps count. The rows are named by the kit's own
// `TITLE_ROW` and `TITLE_RIDER`, the families by the window rule. The reader and the kit's obedience on
// made-up rows are held in tests/ui/paint-window.test.ts (red first there, e6ce535cd before b2f2ada87).
// THE MENUS' COUNT: what the menus of a family hold is what a kit told no family holds less the three
// paintings of the other families, and nothing else; the pictures and the pixels are counted here by family.
// PICK (the order names the decoded picture; it names no kept file): after a turn the packed FILE of the
// painting the window left stays kept, as every file of the menus is (O732), so a turn back asks the net for
// nothing; its decoded picture is let go at once. Easiest to undo: `keptIo`'s `keep` given the family.
// No number of the game and no word of it is typed here.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import * as kitScript from '../../pipeline/art/ui_kit.mjs';
import { WINDOW_KEY, addressOf, addressesOf, heldIn, readRegister, type Hold, type KitRegister } from '../../src/ui/kit-register';
import type { KeptIo, Kit, KitBytes } from '../../src/ui/paint';
import { FAMILIES, type Family } from '../../src/ui/window-rule';

/** The limit of a clause that reads the kit's carried files and decodes pictures (a named number of its own). */
const READS_MS = 120_000;
const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const script = kitScript as unknown as {
  ROOT: string;
  build(root: string): { register: unknown; faults: string[] };
  TITLE_ROW(family: string): string;
  TITLE_RIDER: string;
};
/** The register as the kit's script gives it now, through the screens' reader; made once. */
let REAL: KitRegister;
let FAULTS: string[];
let KIT_FAULTS: string[];
const rowOf = (family: Family): string => script.TITLE_ROW(family);
const painting = (family: Family): string => addressOf(REAL.parts[rowOf(family)]!.file);
const rider = (): string => addressOf(REAL.parts[script.TITLE_RIDER]!.file);
const others = (family: Family): Family[] => FAMILIES.filter((other) => other !== family);
/** A row a window of the family reads: one that carries no word of a window, or the family's (src/ui/kit-register.ts, `KitPart.window`). */
const readBy = (window: Family | readonly Family[] | undefined, family: Family): boolean =>
  window === undefined || (typeof window === 'string' ? window === family : window.includes(family));
/**
 * The pictures a window of the family leaves out: of EVERY row that carries the word of a window and not this
 * family's (the Title's paintings, and any row a later round gives a window, as the kit's round 164 gives the
 * lettering), by address: a picture a row of this window reads too is not left out.
 */
const leftOut = (family: Family): Set<string> => {
  const rows = Object.values(REAL.parts);
  const read = new Set(rows.filter((row) => readBy(row.window, family)).map((row) => addressOf(row.file)));
  return new Set(rows.filter((row) => !readBy(row.window, family)).map((row) => addressOf(row.file)).filter((address) => !read.has(address)));
};
/** The pictures of the menus a window of `family` holds and a window of `other` leaves out, in order. */
const ownAgainst = (family: Family, other: Family): string[] => heldIn(REAL, MENUS, family).filter((address) => leftOut(other).has(address)).sort();
const pixels = (addresses: readonly string[]): number => {
  const sizes = new Map(Object.values(REAL.parts).map((part) => [addressOf(part.file), part.size[0] * part.size[1]] as const));
  return addresses.reduce((sum, address) => sum + (sizes.get(address) ?? 0), 0);
};

describe('the Title\'s painting: a window fetches, decodes and holds the one of its own family', { timeout: READS_MS }, () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    const made = script.build(script.ROOT);
    KIT_FAULTS = made.faults;
    ({ register: REAL, faults: FAULTS } = readRegister(made.register));
  }, READS_MS);

  const made = (): InstanceType<typeof pixi.Texture> => new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) });
  /** A loader that keeps the menus' files as the browser's does, and writes what it fetches, decodes and lets go. */
  interface Counted { io: KeptIo; fetched: string[]; decoded: string[]; freed: string[] }
  const counted = (): Counted => {
    const [fetched, decoded, freed]: string[][] = [[], [], []];
    const names = new WeakMap<Blob, string>();
    const bytes: KitBytes = {
      fetch: (address) => { fetched.push(address); const packed = new Blob([address]); names.set(packed, address); return Promise.resolve(packed); },
      picture: (packed) => { decoded.push(names.get(packed)!); return Promise.resolve(made()); },
    };
    const stays = new Set(heldIn(REAL, RUN));
    const kept = paint.keptIo((address) => !stays.has(address), bytes);
    const io: KeptIo = { ...kept, unload: (address) => { freed.push(address); return kept.unload(address); } };
    return { io, fetched, decoded, freed };
  };
  /** A kit of the real register in a window whose family `told` gives, ready. */
  const kitIn = async (told: () => Family | null, of: Counted = counted()): Promise<Kit> => {
    const kit = paint.kitOf(REAL, of.io, paint.CARD_FREED_AT_RIDE, told);
    await kit.ready;
    return kit;
  };

  describe('the rows as the kit gives them', () => {
    it('the kit\'s script builds its register without a fault', () => {
      expect(KIT_FAULTS).toEqual([]);
    });

    it('the screens\' reader reads it without a fault of a Title row', () => {
      const named = [...FAMILIES.map(rowOf), script.TITLE_RIDER];
      expect(FAULTS.filter((fault) => named.some((name) => fault.startsWith(`${name} `)))).toEqual([]);
    });

    it('every family of the window rule has its row, and the row carries the word of that family alone', () => {
      for (const family of FAMILIES) expect(REAL.parts[rowOf(family)]?.[WINDOW_KEY], family).toBe(family);
    });

    it('the four paintings are four files', () => {
      expect(new Set(FAMILIES.map(painting)).size).toBe(FAMILIES.length);
    });

    it('the rider is a row of every window: it carries no word of a window', () => {
      expect(REAL.parts[script.TITLE_RIDER]).toBeDefined();
      expect(REAL.parts[script.TITLE_RIDER]![WINDOW_KEY]).toBeUndefined();
    });

    it('the paintings and the rider are the menus\': no ride holds one', () => {
      for (const address of [...FAMILIES.map(painting), rider()]) {
        expect(heldIn(REAL, MENUS), address).toContain(address);
        expect(heldIn(REAL, RUN), address).not.toContain(address);
      }
    });
  });

  describe('at boot', () => {
    it('a window fetches the painting of its own family', async () => {
      for (const family of FAMILIES) {
        const of = counted();
        await kitIn(() => family, of);
        expect(of.fetched.filter((address) => address === painting(family)), family).toHaveLength(1);
      }
    });

    it('a window fetches none of the other three', async () => {
      for (const family of FAMILIES) {
        const of = counted();
        await kitIn(() => family, of);
        for (const other of others(family)) expect(of.fetched, `${family} / ${other}`).not.toContain(painting(other));
      }
    });

    it('a window decodes the painting of its own family, once', async () => {
      for (const family of FAMILIES) {
        const of = counted();
        await kitIn(() => family, of);
        expect(of.decoded.filter((address) => address === painting(family)), family).toHaveLength(1);
      }
    });

    it('a window decodes none of the other three', async () => {
      for (const family of FAMILIES) {
        const of = counted();
        await kitIn(() => family, of);
        for (const other of others(family)) expect(of.decoded, `${family} / ${other}`).not.toContain(painting(other));
      }
    });

    it('a window holds the painting of its own family and none of the other three', async () => {
      for (const family of FAMILIES) {
        const kit = await kitIn(() => family);
        expect(kit.texture(painting(family)), family).toBeDefined();
        for (const other of others(family)) expect(kit.texture(painting(other)), `${family} / ${other}`).toBeUndefined();
      }
    });

    it('a window keeps the file of its own painting alone', async () => {
      for (const family of FAMILIES) {
        const of = counted();
        await kitIn(() => family, of);
        const kept = [...of.io.kept().keys()];
        expect(kept, family).toContain(painting(family));
        for (const other of others(family)) expect(kept, `${family} / ${other}`).not.toContain(painting(other));
      }
    });

    it('every window fetches, decodes and holds the rider', async () => {
      for (const family of FAMILIES) {
        const of = counted();
        const kit = await kitIn(() => family, of);
        expect(of.fetched, family).toContain(rider());
        expect(of.decoded, family).toContain(rider());
        expect(kit.texture(rider()), family).toBeDefined();
      }
    });
  });

  describe('a ride and the menus after it', () => {
    it('a ride holds no painting: the window\'s own is let go when the ride is told', async () => {
      for (const family of FAMILIES) {
        const of = counted();
        const kit = await kitIn(() => family, of);
        await kit.hold!(RUN, []);
        expect(of.freed, family).toContain(painting(family));
        expect(kit.texture(painting(family)), family).toBeUndefined();
      }
    });

    it('the menus after a ride: the window\'s own painting is decoded again from its kept file, with no fetch', async () => {
      for (const family of FAMILIES) {
        const of = counted();
        const kit = await kitIn(() => family, of);
        await kit.hold!(RUN, []);
        await kit.hold!(MENUS);
        expect(of.decoded.filter((address) => address === painting(family)), family).toHaveLength(2);
        expect(of.fetched.filter((address) => address === painting(family)), family).toHaveLength(1);
        expect(kit.texture(painting(family)), family).toBeDefined();
      }
    });

    it('over a ride, in a ride and at the menus after it none of the other three is fetched or decoded', async () => {
      for (const family of FAMILIES) {
        const of = counted();
        const kit = await kitIn(() => family, of);
        for (const time of [RUN, OVER, MENUS, RUN, MENUS]) await (time === RUN ? kit.hold!(time, []) : kit.hold!(time));
        for (const other of others(family)) {
          expect(of.fetched, `${family} / ${other}`).not.toContain(painting(other));
          expect(of.decoded, `${family} / ${other}`).not.toContain(painting(other));
        }
      }
    });
  });

  describe('a turn of the window', () => {
    /** Every turn from a family to another one: a phone's two, and the rest for the rule's sake. */
    const turns = (): [Family, Family][] => FAMILIES.flatMap((from) => others(from).map((to) => [from, to] as [Family, Family]));

    it('the telling after a turn lets the old family\'s painting go', async () => {
      for (const [from, to] of turns()) {
        let family: Family = from;
        const of = counted();
        const kit = await kitIn(() => family, of);
        family = to;
        await kit.hold!(MENUS);
        expect(of.freed, `${from} to ${to}`).toContain(painting(from));
        expect(kit.texture(painting(from)), `${from} to ${to}`).toBeUndefined();
      }
    });

    it('the telling after a turn fetches, decodes and holds the new family\'s painting', async () => {
      for (const [from, to] of turns()) {
        let family: Family = from;
        const of = counted();
        const kit = await kitIn(() => family, of);
        family = to;
        await kit.hold!(MENUS);
        expect(of.fetched.filter((address) => address === painting(to)), `${from} to ${to}`).toHaveLength(1);
        expect(of.decoded.filter((address) => address === painting(to)), `${from} to ${to}`).toHaveLength(1);
        expect(kit.texture(painting(to)), `${from} to ${to}`).toBeDefined();
      }
    });

    it('after a turn the window holds one painting, and the two it never showed were never fetched or decoded', async () => {
      for (const [from, to] of turns()) {
        let family: Family = from;
        const of = counted();
        const kit = await kitIn(() => family, of);
        family = to;
        await kit.hold!(MENUS);
        expect(FAMILIES.filter((any) => kit.texture(painting(any)) !== undefined), `${from} to ${to}`).toEqual([to]);
        for (const never of FAMILIES.filter((any) => any !== from && any !== to)) {
          expect(of.fetched, `${from} to ${to} / ${never}`).not.toContain(painting(never));
          expect(of.decoded, `${from} to ${to} / ${never}`).not.toContain(painting(never));
        }
      }
    });

    it('a turn keeps the rider: it is neither let go nor fetched or decoded again', async () => {
      for (const [from, to] of turns()) {
        let family: Family = from;
        const of = counted();
        const kit = await kitIn(() => family, of);
        family = to;
        await kit.hold!(MENUS);
        expect(of.freed, `${from} to ${to}`).not.toContain(rider());
        expect(of.decoded.filter((address) => address === rider()), `${from} to ${to}`).toHaveLength(1);
      }
    });

    it('a turn lets go and takes the pictures of the rows that carry a window alone, the paintings among them: no other picture of the menus moves', async () => {
      for (const [from, to] of turns()) {
        let family: Family = from;
        const of = counted();
        const kit = await kitIn(() => family, of);
        const [decodedBefore] = [of.decoded.length];
        family = to;
        await kit.hold!(MENUS);
        expect([...of.freed].sort(), `${from} to ${to}`).toEqual(ownAgainst(from, to));
        expect(of.freed, `${from} to ${to}`).toContain(painting(from));
        expect(of.decoded.slice(decodedBefore).sort(), `${from} to ${to}`).toEqual(ownAgainst(to, from));
        expect(of.decoded.slice(decodedBefore), `${from} to ${to}`).toContain(painting(to));
      }
    });

    it('a turn back takes the first painting again from its kept file: the net is asked for nothing', async () => {
      for (const [from, to] of turns()) {
        let family: Family = from;
        const of = counted();
        const kit = await kitIn(() => family, of);
        family = to;
        await kit.hold!(MENUS);
        const fetchedBefore = of.fetched.length;
        family = from;
        await kit.hold!(MENUS);
        expect(of.fetched.slice(fetchedBefore), `${from} to ${to} and back`).toEqual([]);
        expect(FAMILIES.filter((any) => kit.texture(painting(any)) !== undefined), `${from} to ${to} and back`).toEqual([from]);
      }
    });

    it('a turn inside a ride takes no painting; the menus after the ride take the new family\'s alone', async () => {
      for (const [from, to] of turns()) {
        let family: Family = from;
        const of = counted();
        const kit = await kitIn(() => family, of);
        await kit.hold!(RUN, []);
        family = to;
        await kit.hold!(RUN, []);
        expect(FAMILIES.filter((any) => kit.texture(painting(any)) !== undefined), `${from} to ${to}, in the ride`).toEqual([]);
        await kit.hold!(MENUS);
        expect(FAMILIES.filter((any) => kit.texture(painting(any)) !== undefined), `${from} to ${to}, the menus`).toEqual([to]);
        expect(of.decoded.filter((address) => address === painting(from)), `${from} to ${to}`).toHaveLength(1);
      }
    });
  });

  describe('the menus\' count', () => {
    it('the menus of a family hold what a kit told no family holds, less the pictures of the rows of the other families\' windows, the three paintings among them', () => {
      for (const family of FAMILIES) {
        const less = leftOut(family);
        for (const other of others(family)) expect(less, `${family} leaves out the painting of ${other}`).toContain(painting(other));
        expect(heldIn(REAL, MENUS, family), family).toEqual(heldIn(REAL, MENUS).filter((address) => !less.has(address)));
      }
    });

    it('the pictures a kit loads at boot are the menus\' count of its family, each once', async () => {
      for (const family of FAMILIES) {
        const of = counted();
        await kitIn(() => family, of);
        expect([...of.decoded].sort(), family).toEqual([...heldIn(REAL, MENUS, family)].sort());
      }
    });

    it('the pixels the menus of a family hold are every window\'s less those of the rows of the other families\' windows', () => {
      for (const family of FAMILIES) {
        const less = heldIn(REAL, MENUS).filter((address) => leftOut(family).has(address));
        expect(pixels(heldIn(REAL, MENUS, family)), family).toBe(pixels(heldIn(REAL, MENUS)) - pixels(less));
        expect(pixels(less), family).toBeGreaterThanOrEqual(pixels(others(family).map(painting)));
      }
    });

    it('a ride\'s count is the same in every family: no painting stands beside a land', () => {
      for (const family of FAMILIES) expect(heldIn(REAL, RUN, family), family).toEqual(heldIn(REAL, RUN));
    });

    it('every picture of the register is of some family: the families\' addresses together are the register\'s', () => {
      expect([...new Set(FAMILIES.flatMap((family) => addressesOf(REAL, family)))].sort()).toEqual([...addressesOf(REAL)].sort());
    });
  });
});
