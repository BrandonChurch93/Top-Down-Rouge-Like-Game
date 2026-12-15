// ROW O1871 OF THE KEEPER'S LIST (the lead's ruling g3p29 of Dec 10, 2026, 10:57 PM MT; MEASURED by floor reader 8 on
// main caf5e0f3: "169 bitmaps of the kit and the single pictures stand alive in a ride and 193 to 230 after the menus,
// none closed, 115.7 to 136.6 megabytes by window, each a second copy of pixels that are on the graphics card
// already"). THE LEAD'S WORKING PICK: "no bitmap stays alive beside its texture when nothing reads it again."
// HIS BOUNDS: "a lost graphics context is still survived (STORES.md l.174: the pictures load again), so a closed
// pictures bytes are fetched anew there; a picture that IS read again at a layout or a Text size is named in your
// record with its megabytes and stays." The form: the sheets builder's loader (src/world/sheets/load.ts: the bitmap
// closed once the picture is on the card, one blank pixel in its place).
//
// WHICH BITMAPS NOTHING READS AGAIN (READ in src/ui/paint.ts and in pixi.js 8.23.0, GlTextureSystem and GCManagedHash):
// a picture's bitmap is read when the library lays the picture on the card. It lays it there once for a picture the
// kit SENDS at a ride's telling and holds there (`Kit.card`: the library's own letting go is turned off for it), so
// that bitmap is a second copy from then on. A picture the kit does NOT hold on the card is the library's to free
// after a minute undrawn and is laid again from its bitmap in the frame that next draws it: every picture of the
// menus, the rows of the time over a ride (freed from the card at the telling, laid again when a ride ends). Those
// bitmaps ARE read again and stay (PICK J21, the record).
//
// WHAT THIS FILE COUNTS, under node, with a made-up register and made-up pictures: the bitmaps alive (made and not
// closed), by address; the one blank; what the kit hands to the page's call; the library's word on each source
// (`autoGarbageCollect`) and its event `unload` (the card's copy freed); what the loader fetches.
// No number of the game and no screen's name is typed. The limit of every test is the least of a test that reads a
// carried file (tests/ui/fit/limit-files.ts); none stands on vitest's own.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Texture } from 'pixi.js';
import { addressOf, heldIn, readRegister, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitBytes, KitIo } from '../../src/ui/paint';

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const row = (file: string, hold?: string): Record<string, unknown> => ({ file: `kit/${file}.webp`, size: [8, 8], kind: 'piece', ...(hold !== undefined ? { hold } : {}) });
const RAW = {
  version: 1,
  fonts: {},
  over_screens: ['made_up_one'],
  parts: {
    in_run: row('in_run', RUN),
    in_run_too: row('in_run_too', RUN),
    no_word: row('no_word'),
    in_over: row('in_over', OVER),
    in_menus: row('in_menus', MENUS),
  },
};
const { register: MADE_UP } = readRegister(RAW);
const at = (name: string): string => addressOf(`kit/${name}.webp`);
const RIDES = [...heldIn(MADE_UP, RUN)].sort();
const single = (name: string): string => `made_up/singles/${name}.webp`;
const [ONE, TWO] = [single('one'), single('two')];
const sorted = (list: Iterable<string>): string[] => [...list].sort();

/** A made-up bitmap: it says whose it is and whether it was closed. */
interface Bitmap { of: string; closed: boolean; close(): void }

describe('O1871: no bitmap of the kit stays alive beside its texture when nothing reads it again', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  /**
   * A kit on the browser's own kind of loader (`keptIo`: the bytes of what a ride lets go are kept, as the page's
   * loader keeps them), over bytes that keep count. `blank: false`: a browser that makes no blank.
   */
  const made = async (how: { blank?: boolean; fail?: () => boolean } = {}): Promise<{
    kit: Kit; io: KitIo & { fetched(): ReadonlyMap<string, number> }; alive: () => string[]; bitmaps: Bitmap[]; blank: Bitmap | null; sent: string[]; freed: string[]; updated: string[];
    give: (closes?: boolean) => void; name: (picture: Texture) => string;
  }> => {
    const bitmaps: Bitmap[] = [];
    const whose = new Map<Blob, string>();
    const names = new Map<Texture, string>();
    const freed: string[] = [];
    const updated: string[] = [];
    const theBlank: Bitmap | null = how.blank === false ? null : { of: 'the blank', closed: false, close() { this.closed = true; } };
    const unpack = (bytes: Blob): Promise<Bitmap> => {
      const bitmap: Bitmap = { of: whose.get(bytes) ?? '', closed: false, close() { this.closed = true; } };
      bitmaps.push(bitmap);
      return Promise.resolve(bitmap);
    };
    const bytes: KitBytes = {
      fetch: (address) => {
        if (how.fail?.() === true) return Promise.reject(new Error(`no net: ${address}`));
        const got = new Blob([address]);
        whose.set(got, address);
        return Promise.resolve(got);
      },
      unpack,
      blank: () => Promise.resolve(theBlank),
      picture: async (packed) => {
        const source = new pixi.TextureSource({ width: 8, height: 8, autoGarbageCollect: true, resource: await unpack(packed) });
        const address = whose.get(packed) ?? '';
        source.on('unload', () => { freed.push(address); });
        source.on('update', () => { updated.push(address); });
        const texture = new pixi.Texture({ source });
        names.set(texture, address);
        return texture;
      },
    } as KitBytes;
    const stays = new Set(RIDES);
    const io = paint.keptIo((address) => !stays.has(address), bytes);
    const kit = paint.kitOf(MADE_UP, io);
    await kit.ready;
    const sent: string[] = [];
    const name = (picture: Texture): string => names.get(picture) ?? '';
    const give = (closes?: boolean): void => {
      const send = (picture: Texture): void => { sent.push(name(picture)); };
      if (closes === undefined) kit.card!(send); else (kit.card as (send: (picture: Texture) => void, closes: boolean) => void)(send, closes);
    };
    return { kit, io, alive: () => sorted(bitmaps.filter((b) => !b.closed).map((b) => b.of)), bitmaps, blank: theBlank, sent, freed, updated, give, name };
  };
  const lets = (kit: Kit, address: string): boolean => kit.texture(address)!.source.autoGarbageCollect;
  const again = (kit: Kit): Promise<void> => (kit as Kit & { again?: () => Promise<void> }).again!();

  it('RED CONTROL: the kit of this file holds every picture with its bitmap alive before a ride is told', async () => {
    // A GUARD (row O4219): the rows of a ride, as the sum gives them for the register above, are the rows typed there with the ride's word or with no word. Without it a sum that gave no row for a ride left the cases that walk those rows passing on nothing.
    expect(RIDES).toEqual(sorted(['in_run', 'in_run_too', 'no_word'].map((name) => at(name))));
    const { kit, alive } = await made();
    expect(alive()).toEqual(sorted(heldIn(MADE_UP, MENUS)));
    expect(typeof kit.card).toBe('function');
  });

  it('IN A RIDE TOLD WITH ITS LIST, as the game tells it: no bitmap of the kit is alive at all', async () => {
    const { kit, alive, give } = await made();
    give(true);
    await kit.hold!(RUN, [ONE, TWO]);
    expect(alive()).toEqual([]);
  });

  it('IN A RIDE: no bitmap of a picture the kit sent to the card is alive, row or single picture of the list', async () => {
    const { kit, alive, sent, give } = await made();
    give(true);
    await kit.hold!(RUN, [ONE, TWO]);
    expect(sorted(sent)).toEqual([...RIDES, ONE, TWO].sort());
    for (const address of [...RIDES, ONE, TWO]) expect(alive(), address).not.toContain(address);
  });

  it('a closed picture has the one blank in its place, the same for every picture, and the blank is never closed', async () => {
    const { kit, blank, give } = await made();
    give(true);
    await kit.hold!(RUN, [ONE]);
    for (const address of [...RIDES, ONE]) expect(kit.texture(address)!.source.resource, address).toBe(blank);
    expect(blank!.closed).toBe(false);
  });

  it('A PICTURE THAT IS READ AGAIN STAYS: the rows of the time over a ride, not sent and freed from the card, keep their bitmap', async () => {
    const { kit, alive, sent, give } = await made();
    give(true);
    // A ride told with no list keeps the pictures of the time over it (`Kit.hold`); a ride told with its list lets them go whole, bitmap and all.
    await kit.hold!(RUN);
    expect(sent).not.toContain(at('in_over'));
    expect(alive()).toEqual([at('in_over')]);
  });

  it('A PICTURE THAT IS READ AGAIN STAYS: at the menus, before any ride, nothing is sent and nothing is closed', async () => {
    const { kit, alive, sent, give } = await made();
    give(true);
    await kit.hold!(MENUS);
    expect(sent).toEqual([]);
    expect(alive()).toEqual(sorted(heldIn(MADE_UP, MENUS)));
  });

  it('what is closed stays on the card for as long as the kit holds it: at the time over a ride and at the menus the library does not let it go by itself', async () => {
    const { kit, freed, give } = await made();
    give(true);
    await kit.hold!(RUN);
    await kit.hold!(OVER);
    for (const address of RIDES) expect(lets(kit, address), `over: ${address}`).toBe(false);
    await kit.hold!(MENUS);
    for (const address of RIDES) expect(lets(kit, address), `menus: ${address}`).toBe(false);
    for (const address of RIDES) expect(freed, address).not.toContain(address);
  });

  it('the ride told again: a closed picture is not freed from the card and nothing of it is fetched', async () => {
    const { kit, io, alive, freed, give } = await made();
    give(true);
    await kit.hold!(RUN);
    await kit.hold!(MENUS);
    const before = new Map(io.fetched());
    await kit.hold!(RUN);
    for (const address of RIDES) expect(freed, address).not.toContain(address);
    for (const address of RIDES) expect(io.fetched().get(address), address).toBe(before.get(address));
    for (const address of RIDES) expect(alive(), address).not.toContain(address);
  });

  it('THE DRIVEN DRIVE (the page gives its call with no leave to close): nothing is closed', async () => {
    const { kit, alive, sent, give } = await made();
    give(false);
    await kit.hold!(RUN, [ONE]);
    expect(sorted(sent)).toEqual([...RIDES, ONE].sort());
    expect(alive()).toEqual([...RIDES, ONE].sort());
  });

  it('a page that says nothing of closing (the call alone, as before): nothing is closed', async () => {
    const { kit, alive, give } = await made();
    give();
    await kit.hold!(RUN, [ONE]);
    expect(alive()).toEqual([...RIDES, ONE].sort());
  });

  it('a browser that makes no blank: nothing is closed', async () => {
    const { kit, alive, give } = await made({ blank: false });
    give(true);
    await kit.hold!(RUN, [ONE]);
    expect(alive()).toEqual([...RIDES, ONE].sort());
  });

  it('THE CARD WAS LOST AND IS BACK (Kit.again): the bytes of every closed picture are fetched anew, a bitmap is made of them and the picture is sent again', async () => {
    const { kit, io, sent, updated, give } = await made();
    give(true);
    await kit.hold!(RUN, [ONE]);
    const before = new Map(io.fetched());
    sent.length = 0;
    await again(kit);
    // A row of a ride is not kept by the loader (it is never let go): its file is asked of the net once more. A single picture's bytes are kept: none.
    for (const address of RIDES) expect(io.fetched().get(address), address).toBe((before.get(address) ?? 0) + 1);
    expect(io.fetched().get(ONE)).toBe(before.get(ONE));
    expect(sorted(sent)).toEqual([...RIDES, ONE].sort());
    // The library is told the picture changed: a card that holds its (empty) copy takes it anew.
    expect(sorted(updated)).toEqual([...RIDES, ONE].sort());
  });

  it('after the return every picture sent again is closed again: no bitmap of it is alive, and the blank stands in its place', async () => {
    const { kit, alive, blank, bitmaps, give } = await made();
    give(true);
    await kit.hold!(RUN, [ONE]);
    const before = bitmaps.length;
    await again(kit);
    expect(bitmaps.length - before).toBe(RIDES.length + 1);
    expect(alive()).toEqual([]);
    for (const address of [...RIDES, ONE]) expect(kit.texture(address)!.source.resource, address).toBe(blank);
    expect(blank!.closed).toBe(false);
  });

  it('a picture whose file does not come at the return stays as it was and stops no other; asked again, it comes', async () => {
    let down = false;
    const { kit, alive, sent, give } = await made({ fail: () => down });
    give(true);
    await kit.hold!(RUN, [ONE]);
    down = true;
    sent.length = 0;
    await again(kit);
    // The rows' files did not come; the single picture's bytes were kept and it came.
    expect(sent).toEqual([ONE]);
    down = false;
    sent.length = 0;
    await again(kit);
    // A return is a new card: every closed picture is made anew for it, the one that came before as well.
    expect(sorted(sent)).toEqual([...RIDES, ONE].sort());
    expect(alive()).toEqual([]);
  });

  it('a picture the return could not send again keeps its bitmap, and is the library\'s to let go again once the ride that holds it is over', async () => {
    const { kit, alive, give } = await made();
    give(true);
    await kit.hold!(RUN);
    await kit.hold!(MENUS);
    await kit.hold!(RUN);
    // The card takes nothing at this return.
    (kit.card as (send: (picture: Texture) => void, closes: boolean) => void)(() => { throw new Error('no card'); }, true);
    await again(kit);
    expect(alive()).toEqual(expect.arrayContaining(RIDES));
    // Held through the ride as every row of a ride is, and the library's again after it, as it was made.
    for (const address of RIDES) expect(lets(kit, address), `ride: ${address}`).toBe(false);
    await kit.hold!(MENUS);
    for (const address of RIDES) expect(lets(kit, address), `menus: ${address}`).toBe(true);
  });

  it('a closed picture let go (a single picture no more of the ride\'s list) does not close the blank', async () => {
    const { kit, blank, give } = await made();
    give(true);
    await kit.hold!(RUN, [ONE, TWO]);
    await kit.hold!(RUN, [TWO]);
    expect(kit.texture(ONE)).toBeUndefined();
    expect(blank!.closed).toBe(false);
    expect(kit.texture(TWO)!.source.resource).toBe(blank);
  });

  it('a picture let go and loaded anew has a bitmap of its own again, and is closed again when a ride sends it', async () => {
    const { kit, alive, blank, give } = await made();
    give(true);
    await kit.hold!(RUN, [ONE]);
    await kit.hold!(MENUS);
    expect(kit.texture(ONE)).toBeUndefined();
    kit.ask!(ONE);
    await kit.asked!();
    expect(alive()).toContain(ONE);
    await kit.hold!(RUN, [ONE]);
    expect(alive()).not.toContain(ONE);
    expect(kit.texture(ONE)!.source.resource).toBe(blank);
  });

  it('a kit on a loader that cannot close (it has no word for it) is as before, and has no return to make', async () => {
    const io: KitIo = { load: () => Promise.resolve(new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8, autoGarbageCollect: true }) })), unload: () => Promise.resolve() };
    const kit = paint.kitOf(MADE_UP, io);
    await kit.ready;
    (kit.card as (send: (picture: Texture) => void, closes: boolean) => void)(() => undefined, true);
    await kit.hold!(RUN);
    await kit.hold!(MENUS);
    for (const address of RIDES) expect(lets(kit, address), address).toBe(true);
    await expect(again(kit)).resolves.toBeUndefined();
  });
});
