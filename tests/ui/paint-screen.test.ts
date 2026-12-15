// THE ROW'S WORD OF ITS PAGE (the keeper's row O3483; the lead's ruling kt110 (4) of Dec 12, 2026: "the page
// paintings that never stand together (the Ending, the forge, Mount won and the like) are held ONE AT A TIME:
// the app takes a page painting up when its page opens and lets it go when the page closes, and the measure
// counts the heaviest of them, not their sum. A failing test first. THE MEASURE NEVER COUNTS LESS THAN THE APP
// HOLDS: the test shows the first painting let go before the second is held.").
// Built as the row's word of its land is (R225 of kit/REQUESTS.md; tests/ui/paint-land.test.ts, whose form this
// file takes): a third word on a row of the kit's register, read in src/ui/kit-register.ts and obeyed by the
// loader, src/ui/paint.ts.
// WHAT IS HELD HERE: the reader keeps the word (`SCREENS_KEY`); `addressesOf` and `heldIn` leave the pictures of
// another page out where they are told a page, and every row with the word where they are told that no page
// stands; a kit told the page that stands (`kitOf`'s teller of the page, read at boot and at every telling) asks
// its loader for no row of another page, takes none ahead and counts none; at a telling with another page THE
// LEFT PAGE'S ROWS GO BEFORE THE TOLD PAGE'S ARE FETCHED, so one page's paintings alone stand at every instant.
// PICKS (the scaffold builder's, rule 24; each with its undo in the commit's message): (1) the word is
// `screens`, ALWAYS A LIST of the ids of the screens whose layouts lay the painting, as the data names them
// (src/data/ui/screens_menus.json, src/data/ui/screens_run.json): the name and the form are the kit builder's
// (his mail of Dec 12, 2026, 9:31 PM MT: his register names them so already as `asked_by`, "a sorted LIST of
// screen ids, written by my tool from the layouts"; a prompt that stands over a page draws the page behind it,
// so a painting stands under more than one id); (2) a kit given no teller of the page, and one whose teller
// names none, fetches NO row with the word, as with the land: the reason of the word is the memory; (3) a row
// whose word names both the page left and the page told stays: it is neither let go nor fetched again; (3b) THE
// KIT OBEYS THE PAGE LAST TOLD (read at boot and at every telling, not between): a page that stands but is not
// yet told is not open, so no order of the app's calls takes a second painting up beside the first; (4) the
// reader judges the shape of the word alone (a list of strings, none empty, one at least): a word of another
// shape, a bare id among them, is said as a fault and the row is read as a row without the word; (5) by
// address: a picture that a row without the word reads too stays under every page.
// NOT HELD HERE: that the app tells the page and tells the kit again when it changes (src/app, the apps
// builder's); the ledger of the packs (src/app/doorways/picture-memory.mjs, the prober's); that each word of
// the committed register is a screen of the data; a real picture (the register here is made up).
// No screen is typed: the ids are the data's own, read by name.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import screensMenus from '../../src/data/ui/screens_menus.json';
import * as kitRegister from '../../src/ui/kit-register';
import { addressOf, readRegister, type Hold, type KitRegister } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';
import { FAMILIES, type Family } from '../../src/ui/window-rule';

/** The words of the page as the cure names them, read loosely so that this file is red by its expects and not by its types. */
const SCREENS_KEY = (kitRegister as unknown as { SCREENS_KEY?: string }).SCREENS_KEY ?? 'screens';
type Page = string | null;
type Land = string | null;
const addressesOf = kitRegister.addressesOf as unknown as (register: KitRegister, family?: Family | null, land?: Land, page?: Page) => string[];
const heldIn = kitRegister.heldIn as unknown as (register: KitRegister, word: Hold, family?: Family | null, land?: Land, page?: Page) => string[];

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const PAGES = (screensMenus as { screens: { id: string }[] }).screens.map((screen) => screen.id);
/** The lands' codes, the data's own (src/data/levels.json), for the one clause of the land. */
const LANDS = levels.map((land) => land.code).filter((code): code is string => code !== undefined);
const [FIRST, SECOND, THIRD, FOURTH] = PAGES as [string, string, string, string];
const [WIDE] = FAMILIES;
const fileOf = (name: string): string => `kit/${name}.webp`;
const row = (name: string, more: Record<string, unknown> = {}): Record<string, unknown> => ({ file: fileOf(name), size: [8, 8], kind: 'piece', ...more });
const paintingOf = (page: string): string => `painting.${page}`;
const RAW = {
  version: 1,
  fonts: {},
  parts: {
    // A whole painting of each page, the menus' own.
    ...Object.fromEntries(PAGES.map((page) => [paintingOf(page), row(paintingOf(page), { hold: MENUS, [SCREENS_KEY]: [page] })])),
    // A painting of each page for the time over a ride.
    ...Object.fromEntries(PAGES.map((page) => [`over.${page}`, row(`over.${page}`, { hold: OVER, [SCREENS_KEY]: [page] })])),
    plain_menus: row('plain_menus', { hold: MENUS }),
    plain_run: row('plain_run', { hold: RUN }),
    // A painting two pages lay: a page and the prompt that stands over it.
    of_two: row('of_two', { hold: MENUS, [SCREENS_KEY]: [FIRST, SECOND] }),
    // A row of one page with a well's shape of its own.
    welled: row('welled', { hold: MENUS, [SCREENS_KEY]: [FIRST], well_mask: fileOf('welled.well') }),
    // One picture two rows read: one of a page, one of every page.
    shared_page: row('shared', { hold: MENUS, [SCREENS_KEY]: [FIRST] }),
    shared_plain: row('shared', { hold: MENUS }),
    // A painting of one page cut for one window.
    cut_page: row('cut_page', { hold: MENUS, [SCREENS_KEY]: [FIRST], [kitRegister.WINDOW_KEY]: WIDE }),
  },
};
const { register: MADE_UP, faults: FAULTS } = readRegister(RAW);
const at = (name: string): string => addressOf(fileOf(name));
const painting = (page: string): string => at(paintingOf(page));
const others = (page: string): string[] => PAGES.filter((other) => other !== page);
const wordOf = (register: KitRegister, name: string): unknown => (register.parts[name] as unknown as Record<string, unknown> | undefined)?.[SCREENS_KEY];

describe('the row\'s word of its page', () => {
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
  type KitOf = (register: KitRegister, io: KitIo, frees?: boolean, teller?: null, behind?: boolean, atHand?: boolean, land?: null, page?: (() => Page) | null) => Kit;
  /** A kit of the made-up register told the page by `told` (none given where it is left out), ready; `behind`: the kit in two parts. */
  const kitIn = async (told: (() => Page) | undefined, log: string[] = [], behind = false): Promise<Kit> => {
    const kit = (paint.kitOf as unknown as KitOf)(MADE_UP, ioOf(log), undefined, undefined, behind, undefined, undefined, told);
    if (!behind) await kit.ready;
    return kit;
  };
  /** The pages whose own painting the kit holds now. */
  const held = (kit: Kit): string[] => PAGES.filter((page) => kit.texture(painting(page)) !== undefined);

  it('the data names four screens at least, each by an id of its own', () => {
    expect(PAGES.length).toBeGreaterThanOrEqual(4);
    expect(new Set(PAGES).size).toBe(PAGES.length);
  });

  describe('read in the register', () => {
    it('the key of the word is the register\'s own', () => {
      expect((kitRegister as unknown as { SCREENS_KEY?: string }).SCREENS_KEY).toBe(SCREENS_KEY);
    });

    it('the made-up register reads without a fault', () => {
      expect(FAULTS).toEqual([]);
    });

    it('a row keeps the word of its page', () => {
      for (const page of PAGES) expect(wordOf(MADE_UP, paintingOf(page))).toEqual([page]);
    });

    it('a row keeps a list of two pages as its word', () => {
      expect(wordOf(MADE_UP, 'of_two')).toEqual([FIRST, SECOND]);
    });

    it('a row without the word has none', () => {
      expect(wordOf(MADE_UP, 'plain_menus')).toBeUndefined();
    });

    it.each([['a bare id', FIRST], ['an empty list', []], ['a list with an empty word', [FIRST, '']], ['a list with a word that is no string', [FIRST, { page: SECOND }]]])('%s is said, and its row is read as a row without the word', (_what, word) => {
      const { register, faults } = readRegister({ version: 1, fonts: {}, parts: { odd: row('odd', { [SCREENS_KEY]: word }) } });
      expect(faults.filter((fault) => fault.startsWith('odd '))).toHaveLength(1);
      expect(register.parts.odd).toBeDefined();
      expect(wordOf(register, 'odd')).toBeUndefined();
      expect(addressesOf(register, null, undefined, null)).toEqual([at('odd')]);
    });
  });

  describe('the addresses under a page', () => {
    it('told nothing of the page, every picture of the register is named, as before', () => {
      for (const page of PAGES) expect(addressesOf(MADE_UP)).toContain(painting(page));
    });

    it('told a page, its own painting is named', () => {
      for (const page of PAGES) expect(addressesOf(MADE_UP, null, undefined, page)).toContain(painting(page));
    });

    it('told a page, no painting of another page is named', () => {
      for (const page of PAGES) for (const other of others(page)) expect(addressesOf(MADE_UP, null, undefined, page), `${page} / ${other}`).not.toContain(painting(other));
    });

    it('told that no page stands, no row with the word is named', () => {
      const none = addressesOf(MADE_UP, null, undefined, null);
      for (const page of PAGES) expect(none).not.toContain(painting(page));
      expect(none).not.toContain(at('of_two'));
    });

    it('a row without the word is named under every page and under none', () => {
      for (const page of [...PAGES, null]) expect(addressesOf(MADE_UP, null, undefined, page)).toEqual(expect.arrayContaining([at('plain_menus'), at('plain_run')]));
    });

    it('a painting two pages lay is named under each of the two and under no third', () => {
      for (const page of [FIRST, SECOND]) expect(addressesOf(MADE_UP, null, undefined, page), page).toContain(at('of_two'));
      for (const page of PAGES.filter((other) => other !== FIRST && other !== SECOND)) expect(addressesOf(MADE_UP, null, undefined, page), page).not.toContain(at('of_two'));
    });

    it('the well\'s shape of a row goes with its row', () => {
      expect(addressesOf(MADE_UP, null, undefined, FIRST)).toContain(at('welled.well'));
      for (const other of [...others(FIRST), null]) expect(addressesOf(MADE_UP, null, undefined, other)).not.toContain(at('welled.well'));
    });

    it('a picture that a row without the word reads too is named under every page and under none', () => {
      for (const page of [...PAGES, null]) expect(addressesOf(MADE_UP, null, undefined, page)).toContain(at('shared'));
    });

    it('a row of a page and of a window is named in that window under that page alone', () => {
      expect(addressesOf(MADE_UP, WIDE, undefined, FIRST)).toContain(at('cut_page'));
      expect(addressesOf(MADE_UP, WIDE, undefined, SECOND)).not.toContain(at('cut_page'));
      for (const family of FAMILIES.filter((other) => other !== WIDE)) expect(addressesOf(MADE_UP, family, undefined, FIRST), family).not.toContain(at('cut_page'));
    });

    it('a ride holds no painting of the menus, its page told or not', () => {
      expect(heldIn(MADE_UP, RUN, null, undefined, FIRST)).not.toContain(painting(FIRST));
    });

    it('the time over a ride holds its page\'s painting of that time and no other page\'s', () => {
      expect(heldIn(MADE_UP, OVER, null, undefined, FIRST)).toContain(at(`over.${FIRST}`));
      for (const other of others(FIRST)) expect(heldIn(MADE_UP, OVER, null, undefined, FIRST)).not.toContain(at(`over.${other}`));
    });
  });

  describe('the rows a page lays, said by the app to its telling', () => {
    const pageRows = (register: KitRegister, page: Page): string[] | undefined => (kitRegister as unknown as { pageRows?: (register: KitRegister, page: Page) => string[] }).pageRows?.(register, page);

    it('a page\'s rows are its own paintings and what it shares, by address, sorted, each once', () => {
      expect(pageRows(MADE_UP, THIRD)).toEqual([at(`over.${THIRD}`), painting(THIRD)].sort());
      expect(pageRows(MADE_UP, SECOND)).toEqual([at('of_two'), at(`over.${SECOND}`), painting(SECOND)].sort());
    });

    it('no row without the word is among them, and none where no page is told', () => {
      expect(pageRows(MADE_UP, THIRD)).not.toContain(at('plain_menus'));
      expect(pageRows(MADE_UP, null)).toEqual([]);
    });

    it('two screens that lay the same rows give the same list: the kit is not told again between them', () => {
      const { register } = readRegister({ version: 1, fonts: {}, parts: { shared: row('shared_two', { hold: MENUS, [SCREENS_KEY]: [FIRST, SECOND] }) } });
      expect(pageRows(register, FIRST)).toEqual([at('shared_two')]);
      expect(pageRows(register, SECOND)).toEqual(pageRows(register, FIRST));
      expect(pageRows(register, THIRD)).toEqual([]);
    });
  });

  describe('obeyed by the loader', () => {
    it('a kit given no teller of the page fetches no row with the word', async () => {
      const log: string[] = [];
      await kitIn(undefined, log);
      for (const page of PAGES) expect(since(log, 0, 'load'), page).not.toContain(painting(page));
      expect(since(log, 0, 'load')).not.toContain(at('of_two'));
    });

    it('a kit given no teller of the page fetches every row without the word, as before', async () => {
      const log: string[] = [];
      await kitIn(undefined, log);
      expect(since(log, 0, 'load')).toEqual(expect.arrayContaining([at('plain_menus'), at('plain_run'), at('shared')]));
    });

    it('a kit whose teller names no page fetches no row with the word', async () => {
      const log: string[] = [];
      await kitIn(() => null, log);
      for (const page of PAGES) expect(since(log, 0, 'load'), page).not.toContain(painting(page));
    });

    it('a kit told a page fetches that page\'s painting as it is made, and no other page\'s', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => FIRST, log);
      expect(since(log, 0, 'load')).toContain(painting(FIRST));
      expect(kit.texture(painting(FIRST))).toBeDefined();
      for (const other of others(FIRST)) expect(since(log, 0, 'load'), other).not.toContain(painting(other));
    });

    it('the page opens: the telling after it takes its painting up', async () => {
      let page: Page = null;
      const log: string[] = [];
      const kit = await kitIn(() => page, log);
      expect(held(kit)).toEqual([]);
      page = THIRD;
      const from = log.length;
      await kit.hold!(MENUS);
      expect(since(log, from, 'load')).toContain(painting(THIRD));
      expect(held(kit)).toEqual([THIRD]);
    });

    it('the page closes: the telling after it lets its painting go and fetches none', async () => {
      let page: Page = THIRD;
      const log: string[] = [];
      const kit = await kitIn(() => page, log);
      page = null;
      const from = log.length;
      await kit.hold!(MENUS);
      expect(since(log, from, 'unload')).toContain(painting(THIRD));
      expect(since(log, from, 'load')).toEqual([]);
      expect(held(kit)).toEqual([]);
    });

    it('a change of page: the first painting is let go before the second is fetched', async () => {
      let page: Page = THIRD;
      const log: string[] = [];
      const kit = await kitIn(() => page, log);
      page = FOURTH;
      const from = log.length;
      await kit.hold!(MENUS);
      const after = log.slice(from);
      expect(after.indexOf(`unload ${painting(THIRD)}`)).toBeGreaterThanOrEqual(0);
      expect(after.indexOf(`load ${painting(FOURTH)}`)).toBeGreaterThan(after.indexOf(`unload ${painting(THIRD)}`));
      expect(held(kit)).toEqual([FOURTH]);
    });

    it('a change of page: no painting of the page left is held at the moment the second is fetched', async () => {
      let page: Page = THIRD;
      const heldAtFetch: string[] = [];
      // The kit is not yet made while it makes itself: a fetch of the second painting at that moment is its own
      // fact (the page told then is the first), kept apart and not read through a name that is not yet set.
      const box: { kit: Kit | null } = { kit: null };
      let fetchedAsMade = false;
      const kit: Kit = (paint.kitOf as unknown as KitOf)(MADE_UP, {
        load: (address) => {
          if (address === painting(FOURTH)) { if (box.kit === null) fetchedAsMade = true; else heldAtFetch.push(...held(box.kit)); }
          return Promise.resolve(made());
        },
        unload: () => Promise.resolve(),
      }, undefined, undefined, false, undefined, undefined, () => page);
      box.kit = kit;
      await kit.ready;
      expect(fetchedAsMade).toBe(false);
      page = FOURTH;
      await kit.hold!(MENUS);
      expect(kit.texture(painting(FOURTH))).toBeDefined();
      expect(heldAtFetch).toEqual([]);
    });

    it('a change of page: the screen that stands is drawn again when the first painting has gone', async () => {
      let page: Page = THIRD;
      const kit = await kitIn(() => page);
      const seen: boolean[] = [];
      kit.watch!(() => { seen.push(kit.texture(painting(THIRD)) === undefined); });
      page = FOURTH;
      await kit.hold!(MENUS);
      expect(seen[0]).toBe(true);
    });

    it('a painting of the page left still on its way at the change is not held when it comes', async () => {
      let page: Page = THIRD;
      const log: string[] = [];
      let come: (() => void) | null = null;
      // Held back only once the kit has been made: the fetch of this painting while the kit makes itself comes
      // at once, so that the kit is made either way and the expects below speak.
      let heldBack = false;
      const kit: Kit = (paint.kitOf as unknown as KitOf)(MADE_UP, {
        load: (address) => {
          log.push(`load ${address}`);
          if (!heldBack || address !== painting(THIRD)) return Promise.resolve(made());
          return new Promise((resolve) => { come = () => resolve(made()); });
        },
        unload: (address) => { log.push(`unload ${address}`); return Promise.resolve(); },
      }, undefined, undefined, false, undefined, undefined, () => page);
      await kit.ready;
      heldBack = true;
      // A screen asks for the painting once more: it is on its way, outside every telling.
      kit.ask!(painting(THIRD));
      expect(come).not.toBeNull();
      page = FOURTH;
      const told = kit.hold!(MENUS);
      come!();
      await told;
      expect(kit.texture(painting(FOURTH))).toBeDefined();
      expect(kit.texture(painting(THIRD))).toBeUndefined();
      expect(since(log, 0, 'unload')).toContain(painting(THIRD));
    });

    it('a page that stands but is not yet told is not open: its painting is not taken ahead, not lacked and not fetched at an asking before the telling', async () => {
      let page: Page = THIRD;
      const log: string[] = [];
      const kit = await kitIn(() => page, log);
      page = FOURTH;
      const from = log.length;
      await kit.take!([painting(FOURTH)]);
      kit.ask!(painting(FOURTH));
      await kit.asked!();
      expect(kit.lacks!([painting(FOURTH)])).toEqual([]);
      expect(since(log, from, 'load')).toEqual([]);
      expect(held(kit)).toEqual([THIRD]);
      await kit.hold!(MENUS);
      expect(held(kit)).toEqual([FOURTH]);
    });

    it('a painting a screen asked for while its page stood is not fetched again once that page is left', async () => {
      let page: Page = THIRD;
      const log: string[] = [];
      const kit = await kitIn(() => page, log);
      kit.ask!(painting(THIRD));
      await kit.asked!();
      for (const next of [FOURTH, FIRST]) {
        page = next;
        const from = log.length;
        await kit.hold!(MENUS);
        expect(since(log, from, 'load'), next).not.toContain(painting(THIRD));
        expect(held(kit), next).toEqual([next]);
      }
    });

    // THE SAME OF THE LAND (G3's term of Dec 12, 2026, 9:56:15 PM MT: the line that lets a left page's asked
    // painting go lets a left land's go too, R225, "the land's half comes with its own failing clause, named
    // for the land"): a register of its own, a row of each of two lands of the data, told by the land's teller.
    it('THE LAND: a painting of a land a screen asked for while that land was shown is neither held nor fetched again once the land is left', async () => {
      const [here, there] = LANDS as [string, string];
      expect(here).not.toBe(there);
      const groundOf = (land: string): string => `ground.${land}`;
      const { register, faults } = readRegister({ version: 1, fonts: {}, parts: Object.fromEntries([here, there].map((land) => [groundOf(land), row(groundOf(land), { hold: MENUS, [kitRegister.LAND_KEY]: land })])) });
      expect(faults).toEqual([]);
      let land: Land = here;
      const log: string[] = [];
      type LandKitOf = (register: KitRegister, io: KitIo, frees?: boolean, teller?: null, behind?: boolean, atHand?: boolean, land?: (() => Land) | null) => Kit;
      const kit = (paint.kitOf as unknown as LandKitOf)(register, ioOf(log), undefined, undefined, undefined, undefined, () => land);
      await kit.ready;
      kit.ask!(at(groundOf(here)));
      await kit.asked!();
      expect(kit.texture(at(groundOf(here)))).toBeDefined();
      land = there;
      const from = log.length;
      await kit.hold!(MENUS);
      expect(since(log, from, 'load')).not.toContain(at(groundOf(here)));
      expect(kit.texture(at(groundOf(here)))).toBeUndefined();
      expect(kit.texture(at(groundOf(there)))).toBeDefined();
    });

    it('every page gone through, there and back: one page\'s painting alone is held after each telling', async () => {
      let page: Page = FIRST;
      const kit = await kitIn(() => page);
      for (const next of [...others(FIRST), FIRST]) {
        page = next;
        await kit.hold!(MENUS);
        expect(held(kit), next).toEqual([next]);
      }
    });

    it('every page gone through: at no fetch of a page\'s painting is another page\'s held', async () => {
      let page: Page = FIRST;
      const two: string[] = [];
      let madeKit: Kit | null = null;
      const kit: Kit = (paint.kitOf as unknown as KitOf)(MADE_UP, {
        load: (address) => {
          const mine = PAGES.find((id) => painting(id) === address);
          const now = madeKit;
          if (mine !== undefined && now !== null) two.push(...held(now).filter((id) => id !== mine).map((id) => `${id} beside ${mine}`));
          return Promise.resolve(made());
        },
        unload: () => Promise.resolve(),
      }, undefined, undefined, false, undefined, undefined, () => page);
      madeKit = kit;
      await kit.ready;
      for (const next of [...others(FIRST), FIRST]) {
        page = next;
        await kit.hold!(MENUS);
      }
      expect(two).toEqual([]);
    });

    it('a painting two pages lay stays at the change from the one to the other: not let go, not fetched again', async () => {
      let page: Page = FIRST;
      const log: string[] = [];
      const kit = await kitIn(() => page, log);
      expect(kit.texture(at('of_two'))).toBeDefined();
      page = SECOND;
      const from = log.length;
      await kit.hold!(MENUS);
      expect(since(log, from, 'unload')).not.toContain(at('of_two'));
      expect(since(log, from, 'load')).not.toContain(at('of_two'));
      expect(kit.texture(at('of_two'))).toBeDefined();
    });

    it('a painting two pages lay goes at the change to a third', async () => {
      let page: Page = SECOND;
      const log: string[] = [];
      const kit = await kitIn(() => page, log);
      page = THIRD;
      const from = log.length;
      await kit.hold!(MENUS);
      expect(since(log, from, 'unload')).toContain(at('of_two'));
      expect(kit.texture(at('of_two'))).toBeUndefined();
    });

    it('the same page told again: a telling of the same word asks for nothing and lets nothing go', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => FIRST, log);
      const from = log.length;
      await kit.hold!(MENUS);
      expect(log.slice(from)).toEqual([]);
    });

    it('a picture that a row without the word reads too stays at a change of page', async () => {
      let page: Page = FIRST;
      const kit = await kitIn(() => page);
      page = THIRD;
      await kit.hold!(MENUS);
      expect(kit.texture(at('shared'))).toBeDefined();
    });

    it('a painting of a page that is not the one told is not taken ahead', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => FIRST, log);
      const from = log.length;
      await kit.take!([painting(THIRD)]);
      expect(since(log, from, 'load')).toEqual([]);
      expect(kit.texture(painting(THIRD))).toBeUndefined();
    });

    it('a painting of a page that is not the one told is not named among what a screen lacks', async () => {
      const kit = await kitIn(() => FIRST);
      expect(kit.lacks!([painting(THIRD), painting(FOURTH)])).toEqual([]);
    });

    it('a painting of a page that is not the one told is not fetched when a screen asks for it', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => FIRST, log);
      const from = log.length;
      kit.ask!(painting(THIRD));
      await kit.asked!();
      expect(since(log, from, 'load')).toEqual([]);
    });

    it('the count of the kit\'s pictures names no painting of a page that is not the one told', async () => {
      const kit = await kitIn(() => FIRST);
      const told = kit.tally!();
      expect(told.asked).toBe(addressesOf(MADE_UP, null, undefined, FIRST).length);
      expect(told.come).toBe(told.asked);
    });

    it('the kit in two parts: the rest fetches the told page\'s painting and no other page\'s', async () => {
      const log: string[] = [];
      const kit = await kitIn(() => FIRST, log, true);
      await kit.rest!();
      expect(since(log, 0, 'load')).toContain(painting(FIRST));
      for (const other of others(FIRST)) expect(since(log, 0, 'load'), other).not.toContain(painting(other));
    });

    it('a ride begun under a page holds no painting of the menus of that page', async () => {
      const kit = await kitIn(() => FIRST);
      await kit.hold!(RUN, []);
      expect(kit.texture(painting(FIRST))).toBeUndefined();
    });

    it('the time over a ride under a page holds that page\'s painting of that time and no other page\'s', async () => {
      const kit = await kitIn(() => FIRST);
      await kit.hold!(RUN, []);
      await kit.hold!(OVER);
      expect(kit.texture(at(`over.${FIRST}`))).toBeDefined();
      for (const other of others(FIRST)) expect(kit.texture(at(`over.${other}`)), other).toBeUndefined();
    });
  });
});
