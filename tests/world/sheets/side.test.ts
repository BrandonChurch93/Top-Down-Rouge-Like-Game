// The guard on the device's largest picture (the lead's word of Dec 3, 2026, 5:52 AM MT): the plan cuts a sheet
// to 4096 px a side at most (game-plan/STORES.md l.175) and WebGL 2 promises only 2048, so the loader asks the
// device, and a pack with a sheet over its answer is refused by name before a sheet is fetched; the door keeps
// the fault and the scene its stand-ins. Under Node nothing is asked and nothing is refused.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SHARED, entered, install, lookFor } from '../../../src/world/index';
import { PACKS, deviceSide, holdSide, loadPack } from '../../../src/world/sheets/load';
import { overSide, type PackJson } from '../../../src/world/sheets/pack';
import { MAX_SIDE, ROOT } from '../../../pipeline/art/pack.mjs';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000). It is a limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });


const packs = PACKS.filter((p) => existsSync(join(ROOT, 'public/assets', p, 'pack.json')))
  .map((p) => JSON.parse(readFileSync(join(ROOT, 'public/assets', p, 'pack.json'), 'utf8')) as PackJson);
const longest = (json: PackJson): number => Math.max(...json.sheets.flatMap((s) => [s.width, s.height]));
/** The pack of the game with the longest sheet: the one a small device refuses first. */
const big = [...packs].sort((a, b) => longest(b) - longest(a))[0]!;
/**
 * The land's pack with the longest sheet, for the door. Since the round of Dec 4, 2026, 2:16 PM MT (t41) the
 * shared pack's sheet is as long as a land's (4096 px), and the door of a site is entered by a land, never by
 * the shared pack: the test of the door names a land's pack, and expects of it what it expected before.
 */
const bigLand = [...packs].filter((p) => p.pack !== SHARED).sort((a, b) => longest(b) - longest(a))[0]!;

/** A page whose WebGL 2 answers `most` for MAX_TEXTURE_SIZE; `asked` counts the contexts made, `lost` those let go. */
function page(most: number) {
  const made = { asked: 0, lost: 0 };
  const NAME = 'the name of MAX_TEXTURE_SIZE';
  const gl = {
    MAX_TEXTURE_SIZE: NAME,
    getParameter: (name: unknown) => (name === NAME ? most : null),
    getExtension: (name: string) => (name === 'WEBGL_lose_context' ? { loseContext: () => { made.lost++; } } : null),
  };
  vi.stubGlobal('document', { createElement: () => ({ getContext: (kind: string) => { made.asked++; return kind === 'webgl2' ? gl : null; } }) });
  return made;
}

/** A site that holds the game's packs' JSON and counts what is asked of it. */
function site(): string[] {
  const asked: string[] = [];
  vi.stubGlobal('fetch', (url: string) => {
    asked.push(url);
    const json = packs.find((p) => url.endsWith(`/${p.pack}/pack.json`));
    return Promise.resolve(json ? { ok: true, status: 200, json: () => Promise.resolve(json) } : { ok: false, status: 404 });
  });
  return asked;
}

afterEach(() => { holdSide(null); vi.unstubAllGlobals(); });

describe('the device\'s largest picture', () => {
  it('has the game\'s packs on disk to hold it to', () => {
    expect(packs.length).toBe(PACKS.length);
    expect(packs.length).toBeGreaterThan(0);
  });

  it('names the first sheet over a side, and none where every sheet fits', () => {
    for (const json of packs) {
      // the plan's own ceiling: no sheet of the game is over it
      expect(overSide(json, MAX_SIDE), json.pack).toBeNull();
      const most = longest(json);
      expect(overSide(json, most)).toBeNull();
      const over = overSide(json, most - 1)!;
      expect(Math.max(over.width, over.height)).toBe(most);
      expect(over).toBe(json.sheets.find((s) => s.width === most || s.height === most));
    }
  });

  it('is not asked under Node, nor of a page that gives no canvas', () => {
    expect(deviceSide()).toBeNull();
    holdSide(null);
    vi.stubGlobal('document', {});
    expect(deviceSide()).toBeNull();
  });

  // A COUNTED PASS (work/reports/sheets_builder.md, Dec 10, 2026): no test of the list reached the lines that
  // catch a page that refuses the asking; they are held by the four clauses below.
  it('is none where the page refuses to make a canvas, and the refusal reaches no caller', () => {
    vi.stubGlobal('document', { createElement: () => { throw new Error('this page makes no canvas'); } });
    expect(() => deviceSide()).not.toThrow();
    expect(deviceSide()).toBeNull();
  });

  it('is none where the canvas refuses the context, and where the context refuses its own measure', () => {
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => { throw new Error('this canvas gives no context'); } }) });
    expect(deviceSide()).toBeNull();
    holdSide(null);
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ MAX_TEXTURE_SIZE: 'name', getParameter: () => { throw new Error('the context is lost'); }, getExtension: () => null }) }) });
    expect(deviceSide()).toBeNull();
  });

  it('is none where the context says no size, a size of nothing or a size that is no number, and the context is let go all the same', () => {
    for (const said of [null, 0, -1, 'wide', '64']) {
      holdSide(null);
      let lost = 0;
      vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ MAX_TEXTURE_SIZE: 'name', getParameter: () => said, getExtension: () => ({ loseContext: () => { lost += 1; } }) }) }) });
      expect(deviceSide(), String(said)).toBeNull();
      expect(lost, String(said)).toBe(1);
    }
  });

  it('is asked once of a page that refused: the refusal is kept as the answer', () => {
    let asked = 0;
    vi.stubGlobal('document', { createElement: () => { asked += 1; throw new Error('this page makes no canvas'); } });
    expect(deviceSide()).toBeNull();
    expect(deviceSide()).toBeNull();
    expect(asked).toBe(1);
  });

  it('is asked once, of a context of its own that is let go', () => {
    const made = page(longest(big));
    expect(deviceSide()).toBe(longest(big));
    expect(deviceSide()).toBe(longest(big));
    expect(made).toEqual({ asked: 1, lost: 1 });
  });

  it('refuses a pack with a sheet over it by name, before a sheet is asked for', async () => {
    const most = longest(big) - 1;
    const made = page(most);
    const asked = site();
    const over = overSide(big, most)!;
    const said = await loadPack(big.pack, '/here/').then(() => '', (e: Error) => e.message);
    expect(said).toContain(`The pack ${big.pack} was not loaded`);
    expect(said).toContain(over.file);
    expect(said).toContain(`${over.width} by ${over.height}`);
    expect(said).toContain(`over ${most} px a side`);
    expect(said).toContain('MAX_TEXTURE_SIZE');
    // the pack's JSON alone: no byte of a sheet
    expect(asked).toEqual([`/here/${big.pack}/pack.json`]);
    expect(made).toEqual({ asked: 1, lost: 1 });
  });

  it('leaves the door on its stand-ins, with the fault kept by the pack\'s name', async () => {
    page(longest(bigLand) - 1);
    const asked = site();
    // the door of a site that holds that pack alone: the shared pack is not asked for
    const world = install('/here/', [bigLand.pack]);
    await expect(world.ready).resolves.toBe(false);
    await expect(world.enter(bigLand.pack.toUpperCase())).resolves.toBe(false);
    expect(world.faults()).toHaveLength(1);
    expect(world.faults()[0]!.startsWith(`${bigLand.pack}: The pack ${bigLand.pack} was not loaded`)).toBe(true);
    expect(entered(bigLand.pack)).toBe(false);
    expect(lookFor('ground', bigLand.pack.toUpperCase(), '')).toBeNull();
    expect(asked).toEqual([`/here/${bigLand.pack}/pack.json`]);
    world.leave(bigLand.pack.toUpperCase());
  });

  it('can be held to a side by a test and a dev page, and asked anew after', () => {
    const made = page(MAX_SIDE);
    holdSide(MAX_SIDE - 1);
    expect(deviceSide()).toBe(MAX_SIDE - 1);
    expect(made.asked).toBe(0);
    holdSide(null);
    expect(deviceSide()).toBe(MAX_SIDE);
    expect(made.asked).toBe(1);
  });
});
