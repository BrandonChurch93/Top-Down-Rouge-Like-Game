// O1615'S PRICE, ONE UNKNOWN OF THE KIT'S BUILDER, A MEASURE AND NO CURE (his row of Dec 10, 2026, 1:33 PM MT):
// "on main 57b00891, by the menus' hold (src/app/world.ts `holds`, src/app/title-art.ts), which files of
// art.title.* are LOADED in each of the four families outside a ride: the family's own painting alone and the
// rider, or all four paintings; and the bytes loaded by width x height x 4 for each family, read from the
// pack's sizes, no size typed. Say where the rule lies (file and line) and whether a change of family lets the
// old painting go. No threshold."
//
// WHERE THE RULE LIES (this tree, main 57b00891 under my line):
//  - the rows: public/assets/ui/kit/register.json, `art.title.<family>` each with `window: <family>` and
//    `hold: menus`; `art.title.rider` with `hold: menus` and no `window` (a row of every window);
//  - which rows a family reads: src/ui/kit-register.ts l.292 `inWindow`, l.995 `addressesOf`, and at a time
//    l.1033 `LET_GO` with l.1040 `heldIn` (a ride lets the rows of `menus` go);
//  - the loader: src/ui/paint.ts l.463 `WindowTeller`; `kitOf` loads at boot the addresses of the family told
//    (l.497), and a kit in two parts, the played page's (src/app/game.ts `twoParts`), takes the rest of that
//    family alone (`begin`, l.547);
//    `hold`, l.664: the family read again at l.682, what is held at l.683, and a telling of the menus at the
//    menus keeps what the family left held until the new family's has come (l.672 `stays`, l.707) and lets it
//    go then (l.692 `letGo`);
//  - the page: src/app/game.ts l.347 gives the kit the family of the page's window, and l.910 says it with every
//    asking; src/app/world.ts l.669 `holds`, l.672 to l.674: a family other than the last, at the menus, tells
//    the menus again (held on a made-up kit by tests/app/title-art.test.ts; the loader on a made-up register by
//    tests/ui/paint-window.test.ts).
// WHAT THIS FILE ADDS: the two together on the COMMITTED register, with the kit's own loader counted: a kit of
// the register as the page makes it (told its window's family), a loader that makes no picture but writes what
// is asked of it, and the page's own `WorldBoot.holds` telling the kit. THE BYTES are each loaded row's
// `size`, width by height, times the four bytes of a px of a decoded picture (`RGBA`: the arithmetic the row
// asks, not a number of the game); each row's shipped file is read and is of that size. What the card holds
// beyond that (a copy made smaller, the library's own) is NOT measured.
//
// WHAT IS HELD (green; no threshold, no expected fail): by the register's rule, by the loader at boot and by the
// loader in two parts, each family loads its own painting and the rider and no painting of another family; a
// kit told no family loads all of them; a ride and the time over one hold none; at a change of family at the menus the page tells the kit,
// the new family's painting is asked, the old one is let go AFTER the new has come, and the rider is neither
// asked again nor let go. WHAT IS NOT HELD: a browser; the card's own bytes; the look.
//
// THE TITLE'S PAINTED LETTERING (the kit's KIT 164, the keeper's row O2371, Dec 11, 2026): the register holds four
// rows more under the same head, `art.title.lettering.<family>`, each of its family's window alone and of the
// menus, as the paintings are. This file counted the register of before them (the four paintings and the rider) and
// was red on a tree that holds the kit's rows (MEASURED by the landing builder on the join of the eighth, Dec 12,
// 2026: 5 failed of 6, first "expected [ 'art.title.computer', …(8) ] to deeply equal [ 'art.title.computer',
// …(4) ]"). The loader did what the rows ask: a family loads its own painting, ITS OWN LETTERING and the rider.
// So what a family holds is now those three, and a change of family asks the new family's painting and lettering
// and lets the old two go after the new have come. The lettering's name is the kit's own (`TITLE_LETTERING`).
//
// No number of the game is typed: the rows, their sizes and the families are read.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { TITLE_LETTERING, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { RIDER_ROW, paintingOf } from '../../../src/app/title-art';
import { noWorld, WorldBoot } from '../../../src/app/world';
import { COMMITTED, addressOf, heldIn, type Hold } from '../../../src/ui/kit-register';
import type { Kit, KitIo } from '../../../src/ui/paint';
import { FAMILIES, type Family } from '../../../src/ui/window-rule';

/** The time a clause that reads the register's files or loads the whole kit through a counting loader may take, in ms. A test's patience, not a number of the game. */
const READS_MS = 60_000;
const ROW = 'O1615 (the price: what of the Title\'s art is loaded)';
const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
/** The bytes of one px of a decoded picture: red, green, blue and its alpha. */
const RGBA = 4;
/** The bytes of a mebibyte, for the print alone. */
const MIB = 1024 * 1024;
const NONE = 0;
const ONE = 1;
const KIT_AT = 'public/';
const here = (path: string): URL => new URL(`../../../${path}`, import.meta.url);

/** The rows of the Title's art: every row of the register under the head the page's own names bear. */
const HEAD = paintingOf('');
const ROWS = Object.keys(COMMITTED.parts).filter((name) => name.startsWith(HEAD)).sort();
const at = (row: string): string => addressOf(COMMITTED.parts[row]!.file);
const rowAt = new Map(ROWS.map((row) => [at(row), row]));
const bytesOf = (row: string): number => COMMITTED.parts[row]!.size[NONE]! * COMMITTED.parts[row]!.size[ONE]! * RGBA;
const sum = (rows: readonly string[]): number => rows.reduce((all, row) => all + bytesOf(row), NONE);
/** The rows of the Title's art among addresses, sorted. */
const ofTitle = (addresses: readonly string[]): string[] => addresses.flatMap((address) => (rowAt.has(address) ? [rowAt.get(address)!] : [])).sort();
/** The row of a family's painted lettering, by the kit's own name. */
const letteringOf = (family: Family): string => (TITLE_LETTERING as (family: string) => string)(family);
/** The two rows of one family's window: its painting and its lettering. */
const ofWindow = (family: Family): string[] => [paintingOf(family), letteringOf(family)].sort();
const own = (family: Family): string[] => [...ofWindow(family), RIDER_ROW].sort();
const mib = (bytes: number): string => `${bytes.toLocaleString('en-US')} bytes (${(bytes / MIB).toFixed(1)} MiB)`;

describe(`${ROW}: which files of art.title.* a family loads outside a ride, and what a change of family lets go`, () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (tests/ui/paint-window.test.ts).
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../../src/ui/paint');
  }, READS_MS);

  const made = (): InstanceType<typeof pixi.Texture> => new pixi.Texture({ source: new pixi.TextureSource({ width: ONE, height: ONE }) });
  /** A loader that makes no picture of a file and writes what is asked of it. */
  const ioOf = (log: string[]): KitIo => ({
    load: (address) => { log.push(`load ${address}`); return Promise.resolve(made()); },
    unload: (address) => { log.push(`unload ${address}`); return Promise.resolve(); },
  });
  const since = (log: string[], from: number, what: string): string[] => ofTitle(log.slice(from).filter((line) => line.startsWith(`${what} `)).map((line) => line.slice(what.length + ONE)));
  /** The committed kit as the page makes it, told its window's family by `told`, ready. */
  const kitIn = async (told: (() => Family | null) | null, log: string[]): Promise<Kit> => {
    const kit = paint.kitOf(COMMITTED, ioOf(log), paint.CARD_FREED_AT_RIDE, told);
    await kit.ready;
    return kit;
  };

  it('the register holds a painting and a lettering for each family, of that family\'s window alone and of the menus, and the rider of every window; each shipped file is of its row\'s size', () => {
    expect(ROWS).toEqual([...FAMILIES.flatMap((family) => ofWindow(family)), RIDER_ROW].sort());
    for (const family of FAMILIES) for (const row of ofWindow(family)) expect(COMMITTED.parts[row]!.window, row).toBe(family);
    expect(COMMITTED.parts[RIDER_ROW]!.window).toBeUndefined();
    for (const row of ROWS) {
      expect(COMMITTED.parts[row]!.hold, row).toBe(MENUS);
      const file = `${KIT_AT}${at(row)}`;
      expect(sizeOf(readFileSync(here(file)), file), file).toEqual(COMMITTED.parts[row]!.size);
    }
  }, READS_MS);

  it('by the register\'s rule: at the menus a family holds its own painting, its own lettering and the rider alone; told no family, all of them; a ride and the time over one hold none', () => {
    for (const family of FAMILIES) {
      expect(ofTitle(heldIn(COMMITTED, MENUS, family)), family).toEqual(own(family));
      expect(ofTitle(heldIn(COMMITTED, RUN, family)), family).toEqual([]);
      expect(ofTitle(heldIn(COMMITTED, OVER, family)), family).toEqual([]);
    }
    expect(ofTitle(heldIn(COMMITTED, MENUS, null))).toEqual(ROWS);
  }, READS_MS);

  it('by the loader at boot: a kit told its family asks for its own painting, its own lettering and the rider and no other family\'s; a kit told none asks for all', async () => {
    for (const family of FAMILIES) {
      const log: string[] = [];
      await kitIn(() => family, log);
      expect(since(log, NONE, 'load'), family).toEqual(own(family));
      expect(since(log, NONE, 'unload'), family).toEqual([]);
    }
    const log: string[] = [];
    await kitIn(null, log);
    expect(since(log, NONE, 'load')).toEqual(ROWS);
  }, READS_MS);

  it('by the loader of the played page (the kit in two parts, the rest told): the same, its own painting, its own lettering and the rider and no other', async () => {
    for (const family of FAMILIES) {
      const log: string[] = [];
      const kit = paint.kitOf(COMMITTED, ioOf(log), paint.CARD_FREED_AT_RIDE, () => family, true);
      // Made behind, it has asked for nothing yet.
      expect(log, family).toEqual([]);
      expect(kit.rest, family).toBeDefined();
      await kit.rest!();
      await kit.ready;
      expect(since(log, NONE, 'load'), family).toEqual(own(family));
      expect(since(log, NONE, 'unload'), family).toEqual([]);
    }
  }, READS_MS);

  it('at a change of family at the menus the page tells the kit: the new family\'s painting and lettering are asked, the old two are let go after the new have come, the rider stays', async () => {
    for (const [i, family] of FAMILIES.entries()) {
      const next = FAMILIES[(i + ONE) % FAMILIES.length]!;
      const log: string[] = [];
      let now: Family = family;
      const kit = await kitIn(() => now, log);
      const world = new WorldBoot(noWorld);
      // The first family said is the one the kit loaded in: nothing is told.
      expect(world.holds(kit, MENUS, undefined, family), family).toBeNull();
      const from = log.length;
      now = next;
      const coming = world.holds(kit, MENUS, undefined, next);
      expect(coming, `${family} to ${next}`).not.toBeNull();
      await coming;
      expect(since(log, from, 'load'), `${family} to ${next}`).toEqual(ofWindow(next));
      expect(since(log, from, 'unload'), `${family} to ${next}`).toEqual(ofWindow(family));
      // Every row of the new window has come before any row of the old one goes.
      const came = Math.max(...ofWindow(next).map((row) => log.indexOf(`load ${at(row)}`)));
      const went = Math.min(...ofWindow(family).map((row) => log.indexOf(`unload ${at(row)}`)));
      expect(came, `${family} to ${next}`).toBeLessThan(went);
      for (const row of ofWindow(next)) expect(kit.texture(at(row)), row).toBeDefined();
      for (const row of ofWindow(family)) expect(kit.texture(at(row)), row).toBeUndefined();
      expect(kit.texture(at(RIDER_ROW))).toBeDefined();
    }
  }, READS_MS);

  // THE NEW HAVE COME, not only been asked (row O3958). The case above reads where `load` and `unload` lie in the
  // loader's log, and its loader answers at once: a kit that let the old two go as soon as the new were asked would
  // write the same log. Here the loader holds its answers back until it is told: while the new two are asked and
  // have not come, none of the old two has been let go; they go once the new have come.
  it('at a change of family at the menus, while the new painting and lettering are asked and have not yet come, the old two are not let go; they are once the new have come', async () => {
    for (const [i, family] of FAMILIES.entries()) {
      const next = FAMILIES[(i + ONE) % FAMILIES.length]!;
      const log: string[] = [];
      const quick = ioOf(log);
      const waiting: (() => void)[] = [];
      let late = false;
      /** The loader of the case above until `late` is said; then a file asked is written down and comes only when told. */
      const slow: KitIo = {
        load: (address) => (late ? new Promise<ReturnType<typeof made>>((come) => { log.push(`load ${address}`); waiting.push(() => come(made())); }) : quick.load(address)),
        unload: (address) => quick.unload(address),
      };
      let now: Family = family;
      const kit = paint.kitOf(COMMITTED, slow, paint.CARD_FREED_AT_RIDE, () => now);
      await kit.ready;
      const world = new WorldBoot(noWorld);
      expect(world.holds(kit, MENUS, undefined, family), family).toBeNull();
      const from = log.length;
      late = true;
      now = next;
      const coming = world.holds(kit, MENUS, undefined, next);
      expect(coming, `${family} to ${next}`).not.toBeNull();
      // The kit is given its turns: whatever it does before the new have come, it has done by now.
      await new Promise<void>((turn) => { setTimeout(turn); });
      expect(since(log, from, 'load'), `${family} to ${next}: asked, not yet come`).toEqual(ofWindow(next));
      expect(since(log, from, 'unload'), `${family} to ${next}: let go while the new have not come`).toEqual([]);
      for (const come of waiting) come();
      await coming;
      expect(since(log, from, 'unload'), `${family} to ${next}: let go once the new have come`).toEqual(ofWindow(family));
      for (const row of ofWindow(next)) expect(kit.texture(at(row)), `${row}: come`).toBeDefined();
    }
  }, READS_MS);

  it('prints the figures the row owes: by family the files loaded outside a ride and their bytes, what a kit told no family would load, and the most held at a change of family', () => {
    const size = (row: string): string => `${COMMITTED.parts[row]!.size[NONE]} x ${COMMITTED.parts[row]!.size[ONE]} px`;
    const lines: string[] = [];
    for (const family of FAMILIES) lines.push(`${family}: ${own(family).map((row) => `${COMMITTED.parts[row]!.file} (${size(row)}, ${mib(bytesOf(row))})`).join(' and ')}; together ${mib(sum(own(family)))}`);
    lines.push(`told no family (all ${ROWS.length} files, what no window of the page loads): ${mib(sum(ROWS))}`);
    const turns = FAMILIES.flatMap((family) => FAMILIES.filter((other) => other !== family).map((other) => ({ family, other, bytes: sum([...ofWindow(family), ...ofWindow(other), RIDER_ROW]) }))).sort((a, b) => a.bytes - b.bytes);
    const [least, most] = [turns[NONE]!, turns[turns.length - ONE]!];
    lines.push(`at a change of family the old painting and lettering stay until the new have come, then go: the most held then ${mib(most.bytes)} (${most.family} and ${most.other}), the least ${mib(least.bytes)} (${least.family} and ${least.other})`);
    lines.push('in a ride and at the time over one: none of them is held');
    for (const turn of turns) expect(Number.isFinite(turn.bytes) && turn.bytes > NONE).toBe(true);
    console.log(`${ROW}, MEASURED (the bytes: each row's width by height by ${RGBA}, the sizes read from the register and held equal to the shipped files):\n${lines.join('\n')}`);
  }, READS_MS);
});
