// THE BOOT MARK'S OWN PAGE (src/app/boot-mark.ts, `bootPage`): the browser's side of the mark the page draws
// before any script comes (the lead's ruling of Dec 5, 2026, 9:09 PM MT; tests/page/boot-mark.test.ts holds the
// watch against a double of this page).
//
// WHY THIS FILE: a counted pass over the sheets' builder's files (work/reports/sheets_builder.md, "A COUNTED
// PASS", Dec 10, 2026) found that no test of the list called `bootPage` at all: the lines that read the mark
// from the page, tell of the files as the browser names them, leave the words and bring a script ahead were
// held by browser rides alone. They are held here against a page made by hand: nothing of a browser is asked.
//
// No number of the game is typed here: the bytes and the addresses below are this file's own, of files that
// are not; the names are read from the code under test.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BOOT_LIST, BOOT_MARK, bootPage } from '../../src/app/boot-mark';

/** A page of this file's own. */
const HOUSE = 'https://knight.test/play/';
/** A file under the page's own folder, and one from another house. */
const OWN = 'assets/first.js';
const OTHER = 'https://elsewhere.test/far.js';

interface Link {
  rel: string; crossOrigin: string | null; href: string;
  onload: (() => void) | null; onerror: (() => void) | null;
  relList: { supports(kind: string): boolean };
}
interface Made {
  readonly links: Link[];
  readonly hung: Link[];
  readonly words: Record<string, string>;
  readonly width: { value: string };
  readonly removed: { count: number };
}

/** A page by hand: a mark or none, a fill or none, a browser that brings a module ahead, does not, or cannot say. */
function page(o: { mark?: boolean; fill?: boolean; list?: string | null; ahead?: boolean | 'throws' } = {}): Made {
  const made: Made = { links: [], hung: [], words: {}, width: { value: '' }, removed: { count: 0 } };
  const fill = { style: { set width(v: string) { made.width.value = v; }, get width() { return made.width.value; } } };
  const element = {
    getAttribute: (name: string) => (name === BOOT_LIST ? o.list ?? null : null),
    querySelector: (what: string) => (what === 'i' && o.fill !== false ? fill : null),
    remove: () => { made.removed.count += 1; },
  };
  vi.stubGlobal('document', {
    baseURI: `${HOUSE}index.html`,
    documentElement: { dataset: made.words },
    head: { appendChild: (link: Link) => { made.hung.push(link); } },
    getElementById: (id: string) => (id === BOOT_MARK && o.mark !== false ? element : null),
    createElement: (kind: string) => {
      if (kind !== 'link') throw new Error(`the page under test makes a ${kind}`);
      if (o.ahead === 'throws') throw new Error('this browser makes no link');
      const link: Link = { rel: '', crossOrigin: null, href: '', onload: null, onerror: null, relList: { supports: (k) => k === 'modulepreload' && o.ahead === true } };
      made.links.push(link);
      return link;
    },
  });
  return made;
}

/** What the browser tells of a file that came. */
interface Told { name: string; decodedBodySize?: number; encodedBodySize?: number }
/** A teller by hand: it keeps what it was asked and tells when the test says so. */
function teller(o: { refuses?: boolean } = {}): { asked: object[]; tell(files: readonly Told[]): void; stopped: { count: number } } {
  const kept = { asked: [] as object[], each: null as ((list: { getEntries(): readonly Told[] }) => void) | null, stopped: { count: 0 } };
  class Teller {
    constructor(each: (list: { getEntries(): readonly Told[] }) => void) { kept.each = each; }
    observe(what: object): void { if (o.refuses === true) throw new Error('this browser tells of no file'); kept.asked.push(what); }
    disconnect(): void { kept.stopped.count += 1; }
  }
  vi.stubGlobal('PerformanceObserver', Teller);
  return { asked: kept.asked, stopped: kept.stopped, tell: (files) => kept.each?.({ getEntries: () => files }) };
}

afterEach(() => { vi.unstubAllGlobals(); });

describe('the boot mark\'s own page', () => {
  it('is none where there is no page (under Node)', () => {
    expect(typeof document).toBe('undefined');
    expect(bootPage()).toBeNull();
  });

  it('holds no mark where the page carries none, and still tells, says and stands', () => {
    const made = page({ mark: false });
    const p = bootPage();
    expect(p).not.toBeNull();
    expect(p!.mark).toBeNull();
    p!.say('word', 'said');
    expect(made.words.word).toBe('said');
  });

  it('reads the list the mark carries, as the page wrote it', () => {
    page({ list: '{"a":"list"}' });
    expect(bootPage()!.mark!.list).toBe('{"a":"list"}');
    vi.unstubAllGlobals();
    page({ list: null });
    expect(bootPage()!.mark!.list).toBeNull();
  });

  it('fills the mark\'s bar by the width it is told, and a mark with no bar is left alone', () => {
    const made = page();
    bootPage()!.mark!.fill('37%');
    expect(made.width.value).toBe('37%');
    vi.unstubAllGlobals();
    const bare = page({ fill: false });
    expect(() => bootPage()!.mark!.fill('37%')).not.toThrow();
    expect(bare.width.value).toBe('');
  });

  it('takes the mark away once when it is told to', () => {
    const made = page();
    bootPage()!.mark!.remove();
    expect(made.removed.count).toBe(1);
  });

  it('leaves each word on the page under its own name', () => {
    const made = page();
    const p = bootPage()!;
    p.say('one', '1');
    p.say('two', '2/3');
    expect(made.words).toEqual({ one: '1', two: '2/3' });
  });

  describe('the telling of the files', () => {
    it('asks the browser for the files, those that came before the asking too', () => {
      page();
      const t = teller();
      bootPage()!.watch(() => undefined);
      expect(t.asked).toEqual([{ type: 'resource', buffered: true }]);
    });

    it('names a file of the page\'s own folder as the list names it, and a file from elsewhere by its whole address', () => {
      page();
      const t = teller();
      const got: { address: string; bytes: number }[] = [];
      bootPage()!.watch((files) => got.push(...files));
      t.tell([{ name: `${HOUSE}${OWN}`, decodedBodySize: 11 }, { name: OTHER, decodedBodySize: 13 }]);
      expect(got.map((f) => f.address)).toEqual([OWN, OTHER]);
    });

    it('takes a file\'s bytes as it lies; where the browser does not say them, what the line carried; where it says neither, none', () => {
      page();
      const t = teller();
      const got: { address: string; bytes: number }[] = [];
      bootPage()!.watch((files) => got.push(...files));
      t.tell([
        { name: `${HOUSE}a`, decodedBodySize: 700, encodedBodySize: 200 },
        { name: `${HOUSE}b`, decodedBodySize: 0, encodedBodySize: 200 },
        { name: `${HOUSE}c`, decodedBodySize: 0, encodedBodySize: 0 },
        { name: `${HOUSE}d` },
      ]);
      expect(got).toEqual([{ address: 'a', bytes: 700 }, { address: 'b', bytes: 200 }, { address: 'c', bytes: 0 }, { address: 'd', bytes: 0 }]);
    });

    it('tells each telling with the files it is of, in the order they came', () => {
      page();
      const t = teller();
      const tellings: string[][] = [];
      bootPage()!.watch((files) => tellings.push(files.map((f) => f.address)));
      t.tell([{ name: `${HOUSE}a` }, { name: `${HOUSE}b` }]);
      t.tell([{ name: `${HOUSE}c` }]);
      expect(tellings).toEqual([['a', 'b'], ['c']]);
    });

    it('ends the telling when the answer it gave is called', () => {
      page();
      const t = teller();
      const stop = bootPage()!.watch(() => undefined);
      expect(t.stopped.count).toBe(0);
      stop();
      expect(t.stopped.count).toBe(1);
    });

    it('stands with a browser that has no teller: nothing is told and the answer still ends', () => {
      page();
      // Node has a teller of its own: it is taken away for this clause
      vi.stubGlobal('PerformanceObserver', undefined);
      expect(typeof PerformanceObserver).toBe('undefined');
      const got: unknown[] = [];
      const stop = bootPage()!.watch((files) => got.push(files));
      expect(() => stop()).not.toThrow();
      expect(got).toEqual([]);
    });

    it('stands with a browser whose teller refuses the asking', () => {
      page();
      const t = teller({ refuses: true });
      let stop: (() => void) | null = null;
      expect(() => { stop = bootPage()!.watch(() => undefined); }).not.toThrow();
      expect(() => stop!()).not.toThrow();
      expect(t.asked).toEqual([]);
    });
  });

  describe('a script brought ahead', () => {
    it('is not offered by a browser that brings no module ahead, nor by one that cannot say', () => {
      page({ ahead: false });
      expect(bootPage()!.bring).toBeNull();
      vi.unstubAllGlobals();
      page({ ahead: 'throws' });
      expect(bootPage()!.bring).toBeNull();
    });

    it('is asked for by a link of the page\'s own folder, as the build\'s own links are asked for', () => {
      const made = page({ ahead: true });
      const bring = bootPage()!.bring!;
      expect(made.hung).toEqual([]);
      void bring(OWN);
      // the first link is the one that asked the browser what it can do; the second is hung on the page
      expect(made.hung).toHaveLength(1);
      const link = made.hung[0];
      expect(link).toBe(made.links[made.links.length - 1]);
      expect(link.rel).toBe('modulepreload');
      expect(link.crossOrigin).toBe('');
      expect(link.href).toBe(`${HOUSE}${OWN}`);
    });

    it('answers when the script has come', async () => {
      const made = page({ ahead: true });
      let done = false;
      const waiting = bootPage()!.bring!(OWN).then(() => { done = true; });
      await Promise.resolve();
      expect(done).toBe(false);
      made.hung[0].onload!();
      await waiting;
      expect(done).toBe(true);
    });

    it('answers too when the script cannot come: the code that asks for it is not held', async () => {
      const made = page({ ahead: true });
      let done = false;
      const waiting = bootPage()!.bring!(OWN).then(() => { done = true; });
      await Promise.resolve();
      expect(done).toBe(false);
      made.hung[0].onerror!();
      await waiting;
      expect(done).toBe(true);
    });
  });
});
