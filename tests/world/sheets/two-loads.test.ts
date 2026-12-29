// TWO LOADS OF ONE PACK AT ONCE: A LOAD THAT IS LET GO TAKES NO PICTURE FROM THE ONE THAT STANDS.
//
// THE FAULT (found by reading, Dec 10, 2026, on the counted pass of work/reports/sheets_builder.md: no test of
// the list reached the line of src/world/index.ts that lets go a land whose level was left while it came).
// The engine's loader keeps ONE answer an address (READ in pixi.js 8.23.0, assets/loader/Loader.mjs: `load`
// answers a second asking of an address with the promise of the first; `unload` waits for that promise,
// forgets it and hands the texture to its parser, and loadTextures.unload is `texture.destroy(true)`). So where
// a level is left while its land comes and a level of the same land is entered before the first has answered,
// both loads hold the SAME textures; the first, let go, unloaded every sheet by its address, and the land that
// stood after it drew from destroyed pictures.
//
// The double of the engine below does what the engine was read to do: one answer an address, and an unload
// that destroys it. No number of the game is typed: the levels are the first of the staged level's land and
// the one that follows it, read from the made data; the sizes are this file's own.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { SHARED, install, leave, lookFor } from '../../../src/world/index';
import { STAGED, levelAfter, levelOf, needsOf } from '../../../src/world/sheets/levels';
import { holdSide, loadPack } from '../../../src/world/sheets/load';

interface Source { of: string; destroyed: boolean; autoGarbageCollect: boolean }
interface Sheet { source: Source }

/** The engine's answers by address, the unloads asked of it, and the gate its loads wait behind. */
const answers = new Map<string, Promise<Sheet>>();
const unloaded: string[] = [];
let open: () => void = () => undefined;
let gate: Promise<void> = Promise.resolve();
const shutGate = (): void => { gate = new Promise((done) => { open = done; }); };

vi.mock('pixi.js', () => {
  class Texture {
    readonly source: Source;
    constructor(made: { source: Source }) { this.source = made.source; }
    destroy(whole?: boolean): void { if (whole === true) this.source.destroyed = true; }
  }
  return {
    Assets: {
      load: (ask: { alias: string; src: string }) => {
        let answer = answers.get(ask.src);
        if (!answer) {
          answer = gate.then(() => new Texture({ source: { of: ask.src, destroyed: false, autoGarbageCollect: true } }));
          answers.set(ask.src, answer);
        }
        return answer;
      },
      unload: (name: string) => {
        unloaded.push(name);
        const answer = answers.get(name);
        if (!answer) return Promise.resolve();
        return answer.then((sheet) => { answers.delete(name); (sheet as Texture).destroy(true); });
      },
    },
    Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
    Texture,
  };
});

const LAND = levelOf(STAGED[0]!)!.code;
const PACK = LAND.toLowerCase();
const FIRST_LEVEL = `${LAND}.${levels.find((l) => l.code === LAND)!.levels[0]!.level}`;
const NEXT_LEVEL = levelAfter(FIRST_LEVEL)!;
/** A body both levels show: its group is asked for by each. */
const BODY = needsOf(FIRST_LEVEL)!.find((n) => needsOf(NEXT_LEVEL)!.some((m) => m.look === n.look))!.look;

const SIDE = 8;
const BYTES = SIDE * SIDE * 4;
const frame = (sheet: number) => ({ sheet, x: 0, y: 0, w: SIDE, h: SIDE, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const sheet = (file: string, more: object = {}) => ({ file, width: SIDE, height: SIDE, bytes: 1, sha256: '', ...more });
const land = {
  packer: 1, pack: PACK, sheets: [sheet('land-0.webp'), sheet('land-1.webp', { group: 'body' })],
  frames: { 'floor/base': frame(0), 'body/one': frame(1) },
  parts: {}, looks: [{ kind: 'enemy', look: BODY, form: 'regular', part: 'body', sets: { walk: ['body/one'] } }],
  groups: { body: { parts: ['body'], sheets: [1], memoryBytes: BYTES } },
  memoryBytes: 2 * BYTES,
};
const shared = { packer: 1, pack: SHARED, sheets: [sheet('common-0.webp')], frames: { 'kit/one': frame(0) }, parts: {}, looks: [], memoryBytes: BYTES };

function page(): void {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', (url: string) => {
    const json = url.endsWith('pack.json') ? (url.includes(`/${SHARED}/`) ? shared : land) : null;
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(json), arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) });
  });
  holdSide(SIDE);
}
/** Every promise that is already answered runs to its end (a test's wait, not the game's). */
const settle = (): Promise<void> => new Promise((done) => { setTimeout(done, 0); });

afterEach(async () => {
  open();
  await settle();
  leave(PACK);
  leave(SHARED);
  await settle();
  holdSide(null);
  vi.unstubAllGlobals();
  answers.clear();
  unloaded.length = 0;
  gate = Promise.resolve();
});

const LAND_SHEETS = [`/d/${PACK}/land-0.webp`, `/d/${PACK}/land-1.webp`];

it('a cancelled group still sharing a timed-out request releases only its original Pixi sheet', async () => {
  page();
  const pack = await loadPack(PACK, '/handoff/', false, () => []);
  vi.useFakeTimers();
  try {
    shutGate();
    const original = pack.add('body').catch(error => error);
    pack.drop('body');
    await vi.advanceTimersByTimeAsync(1000);
    const cancelled = pack.add('body');
    pack.drop('body');
    // Only the older wait expires. Pixi still has the original URL in flight.
    await vi.advanceTimersToNextTimerAsync();
    expect(await original).toBeInstanceOf(Error);
    gate = Promise.resolve();
    expect(await pack.add('body')).toBe(true);
    const replacement = pack.of('body')[0]!;
    open();
    expect(await cancelled).toBe(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(replacement.source.destroyed).toBe(false);
    expect(unloaded).toEqual([`/handoff/${PACK}/land-1.webp`]);
  } finally {
    open();
    pack.release();
    vi.useRealTimers();
  }
});

describe('the loader: two loads of one pack hold the engine\'s sheets together', () => {
  it('lets go of nothing the other holds: the first released, the second\'s sheets stand; the second released, each is unloaded once', async () => {
    page();
    shutGate();
    const one = loadPack(PACK, '/d/');
    const two = loadPack(PACK, '/d/');
    await settle();
    open();
    const [first, second] = await Promise.all([one, two]);
    first.release();
    await settle();
    expect(unloaded).toEqual([]);
    expect(second.sheets.map((s) => (s as unknown as Sheet).source.destroyed)).toEqual([false, false]);
    second.release();
    await settle();
    expect([...unloaded].sort()).toEqual(LAND_SHEETS);
  });

  it('counts a load that did not come as no holding: the sheet is unloaded when the one load that holds it lets go', async () => {
    page();
    const first = await loadPack(PACK, '/d/');
    // a second load of the same pack whose pictures are refused by the device: it holds nothing
    holdSide(SIDE - 1);
    await expect(loadPack(PACK, '/d/')).rejects.toThrow();
    first.release();
    await settle();
    expect([...unloaded].sort()).toEqual(LAND_SHEETS);
  });
});

describe('the door: a level left while its land comes, and a level of the same land entered at once', () => {
  it('stands on pictures no one has destroyed, and the load that was left answers false', async () => {
    page();
    const door = install('/d/', [SHARED, PACK]);
    await door.ready;
    shutGate();
    const left = door.enter(FIRST_LEVEL);
    await settle();
    door.leave(FIRST_LEVEL);
    const stays = door.enter(NEXT_LEVEL);
    await settle();
    open();
    await expect(left).resolves.toBe(false);
    await expect(stays).resolves.toBe(true);
    await settle();
    const sheets = door.sheets(NEXT_LEVEL).map((t) => (t as unknown as Sheet).source);
    expect(sheets.map((s) => s.of)).toEqual(['/d/common/common-0.webp', ...LAND_SHEETS]);
    expect(sheets.filter((s) => s.destroyed).map((s) => s.of)).toEqual([]);
    expect(unloaded).toEqual([]);
    expect(lookFor('enemy', BODY, 'regular')).not.toBeNull();
    expect(door.faults()).toEqual([]);
    // and the land that stands is let go whole when its level is left
    door.leave(NEXT_LEVEL);
    await settle();
    expect([...unloaded].sort()).toEqual(LAND_SHEETS);
  });

  it('the same level left and entered again while it comes stands the same way', async () => {
    page();
    const door = install('/d/', [SHARED, PACK]);
    await door.ready;
    shutGate();
    const left = door.enter(FIRST_LEVEL);
    await settle();
    door.leave(FIRST_LEVEL);
    const stays = door.enter(FIRST_LEVEL);
    await settle();
    open();
    await expect(left).resolves.toBe(false);
    await expect(stays).resolves.toBe(true);
    await settle();
    expect(door.sheets(FIRST_LEVEL).map((t) => (t as unknown as Sheet).source).filter((s) => s.destroyed)).toEqual([]);
  });
});
