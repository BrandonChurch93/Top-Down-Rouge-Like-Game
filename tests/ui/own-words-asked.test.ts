// A TABLE OF WIDTHS THAT DID NOT COME IS ASKED AGAIN (src/ui/own-words.ts `widths`; G's ask of Dec 5, 2026,
// 4:04 AM MT, for the layouts' door of row O1392: "`widths()` keeps its promise for good [...], so a table that
// did NOT come is never asked again: every later `widths()` hands the same rejected promise, and my door [...]
// then can never hold it: no ride begins until the page is loaded anew. [...] My pick: in `widths()` forget a
// failed asking"). The table is its own chunk of the built game (src/ui/face-table.ts), so its coming can fail
// as any file's can (a lost net). Here the chunk is a double that fails while the test says so and is the real
// table after; what is held is the asking alone. No number of the game, no word of it.
import './fit/limit-files';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { each } from '../../src/ui/bind';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { everyFile } from './binders/screens3_helpers';

/** The patience of a clause that reads the carried files, its own named number. */
const LIMIT_MS = 60_000;
const CODEX = 'codex_armoury';
/**
 * The chunk's double: the module comes, and its table is read through a door that fails while the test says
 * so (the reading stands inside the asking's own promise, so the asking fails as it does on a lost file) and
 * hands the real table after. `read` counts the readings: one an asking that reached the chunk.
 */
const chunk = vi.hoisted(() => ({ comes: false, read: 0 }));
vi.mock('../../src/ui/face-table', async () => {
  const real = await vi.importActual<typeof import('../../src/ui/face-table')>('../../src/ui/face-table');
  return {
    get faces() {
      chunk.read += 1;
      if (!chunk.comes) throw new Error('the table of widths did not come');
      return real.faces;
    },
  };
});

type OwnWords = typeof import('../../src/ui/own-words');
/** The module anew, as a page loaded anew holds it: nothing asked, nothing come. */
const fresh = async (): Promise<OwnWords> => { vi.resetModules(); chunk.read = 0; return await import('../../src/ui/own-words'); };
/** A text of the Codex that takes its own words' measure. */
const measured = (own: OwnWords): { el: LayoutElement; file: LayoutFile } => {
  const { file } = everyFile(CODEX)[0]!;
  const el = [...each(file.elements)].find((t) => t.box !== undefined && t.size !== undefined && own.saidBy(t) !== '')!;
  return { el, file };
};
/** The rejections nothing listened to, gathered while a clause runs. */
const unheard: unknown[] = [];
const hear = (why: unknown): void => { unheard.push(why); };
/** A turn of the loop's own queue: a rejection nothing heard is told by then. */
const aTurn = (): Promise<void> => new Promise((done) => { setTimeout(done); });

describe('a table of widths that did not come is asked again', { timeout: LIMIT_MS }, () => {
  beforeEach(() => { chunk.comes = false; unheard.length = 0; process.on('unhandledRejection', hear); });
  afterEach(() => { process.off('unhandledRejection', hear); });

  it('an asking that fails is told to the one who asked', async () => {
    const own = await fresh();
    await expect(own.widths()).rejects.toThrow();
  });

  it('the next asking after a failed one asks the chunk anew, and ends well when the table comes', async () => {
    const own = await fresh();
    await expect(own.widths()).rejects.toThrow();
    chunk.comes = true;
    await expect(own.widths()).resolves.toBeUndefined();
    expect(chunk.read).toBeGreaterThan(1);
  });

  it('a failed asking is not handed out again: each asking after it is one of its own', async () => {
    const own = await fresh();
    const first = own.widths();
    await expect(first).rejects.toThrow();
    expect(own.widths()).not.toBe(first);
    await aTurn();
  });

  it('while an asking is on its way a second asking is the same one: the chunk is asked once', async () => {
    const own = await fresh();
    chunk.comes = true;
    const [first, second] = [own.widths(), own.widths()];
    expect(second).toBe(first);
    await first;
    expect(chunk.read).toBe(1);
  });

  it('a table that has come is not asked again', async () => {
    const own = await fresh();
    chunk.comes = true;
    await own.widths();
    await own.widths();
    expect(chunk.read).toBe(1);
  });

  it('a measure taken while the table cannot come measures nothing and leaves no rejection unheard', async () => {
    const own = await fresh();
    const { el, file } = measured(own);
    expect(own.needOf(el, file)).toBeNull();
    await aTurn();
    await aTurn();
    expect(unheard).toEqual([]);
  });

  it('a measure after a failed asking asks again, and measures once the table has come', async () => {
    const own = await fresh();
    const { el, file } = measured(own);
    expect(own.needOf(el, file)).toBeNull();
    await aTurn();
    chunk.comes = true;
    expect(own.needOf(el, file)).toBeNull();
    await own.widthsOwed();
    expect(own.needOf(el, file)).not.toBeNull();
    expect(own.widthsOwed()).toBeNull();
  });

  it('after a failed asking nothing is said to be on its way: the screen stands as composed until a measure asks again', async () => {
    const own = await fresh();
    const { el, file } = measured(own);
    expect(own.needOf(el, file)).toBeNull();
    await aTurn();
    await aTurn();
    expect(own.widthsOwed()).toBeNull();
  });
});
