// The ride's pictures are sent to the card at its telling (the lead's ruling of Dec 4, 2026, 9:22 PM MT: "A
// picture that goes to the card inside a ride is a wait inside a ride; the ride's held kit pictures are sent
// through card at the telling"; src/ui/paint.ts, `Kit.card`). What this file counts: the pictures the kit hands
// to the call the page gave it (the renderer's, in the page; a list here), when it hands them, and the word of
// the library's own letting go on each picture's source (`autoGarbageCollect`), which is what keeps a picture
// sent on the card through a ride. The card's copy freed by the library's own call is counted by the source's
// event `unload`, as in tests/ui/paint-card.test.ts. The register and the pictures of this file are made up;
// no number of the game, no screen's name. The limit of every test is the least of a test that reads a carried
// file (tests/ui/fit/limit-files.ts); none stands on vitest's own.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Texture } from 'pixi.js';
import { addressOf, heldIn, readRegister, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';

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
const [ONE, TWO, THREE] = [single('one'), single('two'), single('three')];
const sorted = (list: readonly string[]): string[] => [...list].sort();

describe('the ride\'s pictures are sent to the card at its telling (Kit.card)', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  /** A kit of made-up pictures, each a texture of its own whose source lets the library let it go (as a picture file's does). */
  const made = async (): Promise<{ kit: Kit; freed: string[]; sent: string[]; give: () => void; name: (picture: Texture) => string }> => {
    const freed: string[] = [];
    const names = new Map<Texture, string>();
    const io: KitIo = {
      load: (address) => {
        const source = new pixi.TextureSource({ width: 8, height: 8, autoGarbageCollect: true });
        source.on('unload', () => { freed.push(address); });
        const texture = new pixi.Texture({ source });
        names.set(texture, address);
        return Promise.resolve(texture);
      },
      unload: () => Promise.resolve(),
    };
    const kit = paint.kitOf(MADE_UP, io);
    await kit.ready;
    const sent: string[] = [];
    const name = (picture: Texture): string => names.get(picture) ?? '';
    return { kit, freed, sent, give: () => { kit.card!((picture) => { sent.push(name(picture)); }); }, name };
  };
  /** Whether the library may let the card's copy of a picture go by itself. */
  const lets = (kit: Kit, address: string): boolean => kit.texture(address)!.source.autoGarbageCollect;

  it('the kit takes the page\'s call', async () => {
    const { kit } = await made();
    expect(typeof kit.card).toBe('function');
  });

  it('a ride told with no list: every picture of a ride\'s row is sent, each once', async () => {
    const { kit, sent, give } = await made();
    give();
    await kit.hold!(RUN);
    expect(sorted(sent)).toEqual(RIDES);
  });

  it('a ride told with its list: the single pictures of the list are sent with the rows\', those held before and those that came with the telling', async () => {
    const { kit, sent, give } = await made();
    give();
    kit.ask!(ONE);
    await kit.asked!();
    await kit.hold!(RUN, [ONE, TWO]);
    expect(sorted(sent)).toEqual([...RIDES, ONE, TWO].sort());
  });

  it('the pictures are sent before the telling settles: the page\'s wait for it holds the sending', async () => {
    const { kit, sent, give } = await made();
    give();
    let settled = false;
    const told = kit.hold!(RUN, [ONE]).then(() => { settled = true; });
    expect(sent).toEqual([]);
    await told;
    expect(settled).toBe(true);
    expect(sent.length).toBe(RIDES.length + 1);
  });

  it('nothing a ride cannot show is sent: no picture of over, none of the menus', async () => {
    const { kit, sent, give } = await made();
    give();
    await kit.hold!(RUN, [ONE]);
    expect(sent).not.toContain(at('in_over'));
    expect(sent).not.toContain(at('in_menus'));
  });

  it('a ride told with no list sends no single picture: which of them it shows is not told', async () => {
    const { kit, sent, give } = await made();
    give();
    kit.ask!(ONE);
    await kit.asked!();
    await kit.hold!(RUN);
    expect(sent).not.toContain(ONE);
  });

  it('the single pictures of a ride\'s list are not freed from the card at the telling', async () => {
    const { kit, freed, give } = await made();
    give();
    kit.ask!(ONE);
    await kit.asked!();
    await kit.hold!(RUN, [ONE, TWO]);
    expect(freed).not.toContain(ONE);
    expect(freed).not.toContain(TWO);
  });

  it('what is sent stays on the card while the ride is held: the library does not let it go by itself', async () => {
    const { kit, give } = await made();
    give();
    await kit.hold!(RUN, [ONE]);
    for (const address of [...RIDES, ONE]) expect(lets(kit, address), address).toBe(false);
  });

  it('what is not sent is the library\'s to let go as before', async () => {
    const { kit, give } = await made();
    give();
    await kit.hold!(RUN);
    expect(lets(kit, at('in_over'))).toBe(true);
    for (const address of RIDES) expect(lets(kit, address), address).toBe(false);
  });

  it('the time over a ride told: every picture is the library\'s to let go again, as it was', async () => {
    const { kit, give } = await made();
    give();
    await kit.hold!(RUN, [ONE]);
    await kit.hold!(OVER);
    for (const address of [...RIDES, ONE]) expect(lets(kit, address), address).toBe(true);
  });

  it('the menus told: every picture held is the library\'s to let go again', async () => {
    const { kit, give } = await made();
    give();
    await kit.hold!(RUN, [ONE]);
    await kit.hold!(MENUS);
    for (const address of RIDES) expect(lets(kit, address), address).toBe(true);
  });

  it('the ride told again (a screen of over behind a pause was closed): its pictures are sent again and held on the card again', async () => {
    const { kit, sent, give } = await made();
    give();
    await kit.hold!(RUN, [ONE]);
    await kit.hold!(OVER);
    sent.length = 0;
    await kit.hold!(RUN, [ONE]);
    expect(sorted(sent)).toEqual([...RIDES, ONE].sort());
    for (const address of [...RIDES, ONE]) expect(lets(kit, address), address).toBe(false);
  });

  it('a single picture asked for after the telling is not sent and not held on the card by the kit', async () => {
    const { kit, sent, give } = await made();
    give();
    await kit.hold!(RUN, [ONE]);
    sent.length = 0;
    kit.ask!(THREE);
    await kit.asked!();
    expect(sent).toEqual([]);
    expect(lets(kit, THREE)).toBe(true);
  });

  it('a call given after a ride was told: the ride\'s pictures are sent then', async () => {
    const { kit, sent, give } = await made();
    await kit.hold!(RUN, [ONE]);
    expect(sent).toEqual([]);
    give();
    expect(sorted(sent)).toEqual([...RIDES, ONE].sort());
  });

  it('a call given outside a ride sends nothing', async () => {
    const { kit, sent, give } = await made();
    give();
    expect(sent).toEqual([]);
    await kit.hold!(MENUS);
    expect(sent).toEqual([]);
  });

  it('a kit given no call holds as before and keeps the ride\'s pictures on the card all the same', async () => {
    const { kit, freed } = await made();
    await kit.hold!(RUN, [ONE]);
    expect(freed).toEqual([]);
    for (const address of [...RIDES, ONE]) expect(lets(kit, address), address).toBe(false);
  });

  it('a picture that cannot be sent stops neither the pictures after it nor the telling', async () => {
    const { kit, name } = await made();
    const sent: string[] = [];
    let first = true;
    kit.card!((picture) => { if (first) { first = false; throw new Error('made up'); } sent.push(name(picture)); });
    await kit.hold!(RUN, [ONE]);
    expect(sent.length).toBe(RIDES.length);
  });
});
