// THE BOOT MARK (the lead's ruling of Dec 5, 2026, 9:09 PM MT; built by the sheets builder in this folder by
// the apps builder's YES of 9:11 PM): index.html draws a track by its own HTML and CSS before any script
// comes, and this file fills it as the page's files come and takes it away at the step the page stands.
// MEASURED before it: on a line held to 1.5 MB a second the page was one colour for 24.5 s while 381 files
// came (work/reports/sheets_builder.md, "THE BLACK PAGE BEFORE THE TITLE").
//
// THE BAR MOVES BY BYTES (the lead's rulings of Dec 6, 2026, 5:18 and 6:26 AM MT: "the count is not typed; the
// page takes it from its own list"; "each file's size from the list made at the build; fill = bytes come /
// bytes of the list", "above 0 from the first file"). MEASURED before it (the lead's boot check on trial/t51c
// ebe45feb at 1,000,000 bytes a second): 16 files of 45 had come at 6 s and the Title stood after 12.6 to
// 15.7 s; a file counted one whatever its size.
//
// The list is the build's (pipeline/art/boot-list.mjs, typed into the mark as `data-list`): the page's own
// bytes, and the bytes of each file the entry's lines load. What has come is the browser's own telling of each
// file (Resource Timing), so nothing of the game, of the kit or of the packs is reached into, and the entry's
// chunk imports nothing more than this file. A file the list names is counted by the list's bytes (a host that
// packs its answers tells fewer on the line).
//
// THE SHARE HELD BACK (the lead's rulings of Dec 6, 2026, 6:58 and 7:05 AM MT: the fill "may NOT stand full while
// files still come"; "the held share fills BY BYTES, the bytes foreseen from the kit's register; each file
// beyond the list fills by its own bytes as it comes; under 100 until the Title stands; never backwards"). The
// first screen's own files (its layout, its pictures of the kit) are known when the game's code has come, so
// the list cannot name them; it says how many bytes of them the build foresees (`beyond`). The whole is the
// page, the list and the larger of the bytes foreseen and the bytes that came beyond the list; a file the list
// does not name is counted when it has come, by its own bytes. So the fill never runs backwards: while less
// came than was foreseen the whole stands and what came grows; after that (c + x) / (w + x) is never under
// c / w. And THE STANDING IS OWED: until the page stands the whole is as many bytes more than every file as
// the page's own (the fill begins the page's share above nothing; it ends the same bytes under the whole), so
// the fill is under the whole while anything may still come, however low the build foresaw. MEASURED Dec 6,
// 2026, 7:22 AM MT with one byte owed: Chromium writes a width of 99.99999 in 100 as 100, the fill was full.
//
// THE LIST'S SCRIPTS ARE BROUGHT A FEW AT A TIME (`first`; the lead's ruling of 6:58 AM, B, a trial with a
// bound: the Title no more than 0.3 s later at 1,500,000 and at 500,000 bytes a second). MEASURED before it
// (tests/page/boot-mark-check.mjs, 1,000,000 bytes a second, four windows): the four large scripts of the
// game came side by side and the fill stood 3.1 to 3.2 s at 12 in 100, though it was counted by bytes. Asked
// for in the list's order, `AT_ONCE` at a time, by the browser's own bringing ahead
// (`<link rel="modulepreload">`), the next is asked for when one has come and the fill moves at each. The
// page's entry waits for it before it asks for the game. A browser that brings no module ahead is asked
// nothing: the game's code is asked for as before, side by side, and nothing waits.
// THE COUNT, by the measure the bound names (the apps builder's tests/app/title-line-measure.mjs, a round
// trip of 100 ms, three runs a window, Dec 6, 2026, 7:17 to 7:35 AM MT): ONE at a time the Title stood 0.5 to
// 0.7 s later at both rates (a round trip is paid for every script) and the fill's longest stand was 2.2 s;
// THREE at a time it stood no later in any window at either rate (within the tool's 0.1 s) and the longest
// stand was 2.3 to 2.4 s. Three stood. The stand that is left is the largest script's own bytes.
// SIX SINCE (Dec 6, 2026, 4:59 to 5:34 PM MT, main d76bc4f5, tests/page/boot-mark-check.mjs, two builds that
// differ by this word alone, run by turns, four windows). The Title: at 1,000,000 bytes a second with no
// round trip within 0.1 s of three at a time (10.4 to 10.9 s against 10.5 to 10.8 s, four runs and three);
// with 100 ms a file within 0.1 s, the wide window 0.1 s sooner in each of three runs; with 300 ms a file 0.1
// to 0.4 s sooner (12.2 to 12.7 s against 12.4 to 12.9 s, three runs); at 500,000 bytes a second and 100 ms
// within 0.1 s (two runs). The fill's longest stand: 0.8 to 1.3 s against 0.8 to 1.2 s, and 2.0 to 2.1 s
// against 2.0 to 2.3 s at the slow rate. No run later by more than the tool's 0.1 s; sooner where a round
// trip is long. Six stands.
// NOT COUNTED, and said: a file in transit. A page can read the bytes of a fetch of its own as they come; of a
// script the browser brings it is told only when the script has come.
// No clock is read here and nothing is drawn on the canvas: the mark is an element of the page.

/** The mark's element of index.html. */
export const BOOT_MARK = 'boot';
/** The mark's word that carries the list made at the build. */
export const BOOT_LIST = 'data-list';
/** The words of the page (on the document's element, for the check) that say, at the step it stood: how many files had come, */
export const BOOT_SAID = 'bootFiles';
/** how many files the bar's whole was of (the list's and every other that came), */
export const BOOT_WHOLE = 'bootWhole';
/** the bytes come of the bytes of the page, the list and every other file that came, `come/whole`, */
export const BOOT_BYTES = 'bootBytes';
/** and the bytes that came beyond the list beside the bytes the build foresaw of them, `came/foreseen`. */
export const BOOT_BEYOND = 'bootBeyond';
/** How many of the list's scripts are asked for at a time (`first`). The page's own, no number of the game. */
export const AT_ONCE = 6;

/** A file the browser tells of: its address as the list names it, and its own bytes. */
export interface BootFile { readonly address: string; readonly bytes: number }
/** The list made at the build: the page's own bytes, the bytes of each file the entry's lines load, in the order they are run in, and the bytes foreseen beyond them. */
export interface BootList { readonly page: number; readonly first: Readonly<Record<string, number>>; readonly beyond: number }

/** What the watch needs of a page: the browser's, or a test's double. */
export interface BootPage {
  /** The mark: the list as the page carries it (`data-list`), its fill's width as CSS says it, and its taking away. Null where the page holds none. */
  readonly mark: { readonly list: string | null; fill(width: string): void; remove(): void } | null;
  /** Tell of the files that come, each telling with the files it is of; answers the call that ends the telling. */
  watch(each: (files: readonly BootFile[]) => void): () => void;
  /** Leave a word on the page. */
  say(word: string, value: string): void;
  /** Bring a script ahead of the code that asks for it; answers when it has come or cannot come. Null where this browser brings none ahead. */
  readonly bring: ((address: string) => Promise<void>) | null;
}

const isBytes = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;

/** The list as the build typed it; null where the word is no list (the page as it is typed carries it empty). */
export function listOf(text: string | null): BootList | null {
  if (text === null || text === '') return null;
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return null; }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const { page, first, beyond = 0 } = raw as { page?: unknown; first?: unknown; beyond?: unknown };
  if (!isBytes(page) || page === 0 || typeof first !== 'object' || first === null || Array.isArray(first)) return null;
  if (!Object.values(first).every(isBytes) || !isBytes(beyond)) return null;
  return { page, first: first as Record<string, number>, beyond };
}

/** Whether a file of the list is a script the browser can bring ahead (the face of the words is none). */
const isScript = (address: string): boolean => address.endsWith('.js');

/**
 * The share of the list's bytes that have come: 0 to 1. Never over the whole; nothing where the page says no
 * whole (no share is claimed that is not known).
 */
export function bootShare(come: number, whole: number): number {
  if (!Number.isFinite(whole) || whole <= 0 || !Number.isFinite(come) || come <= 0) return 0;
  return Math.min(1, come / whole);
}

/**
 * Start the watch. The page itself has come: the fill begins at its share. Each file the browser tells of
 * moves the fill by its bytes. `first()` brings the list's scripts ahead, a few at a time (`AT_ONCE`), and answers when
 * they have come (at once where the browser brings none ahead; twice is once; it never fails). `stood()` ends
 * the watch: the mark is taken away and what came is left on the page. Twice is once. A page with no mark is
 * left as it is; a page with no list has its fill left alone; nothing throws.
 */
export function watchBoot(page: BootPage | null): { stood(): void; first(): Promise<void> } {
  const mark = page?.mark ?? null;
  if (page === null || mark === null) return { stood: () => undefined, first: () => Promise.resolve() };
  const list = listOf(mark.list);
  /** The files of the list that have not come yet, each with its bytes. */
  const owed = new Map(Object.entries(list?.first ?? {}));
  const came = new Set<string>();
  /** The bytes come of the page and the list, and the list's whole with the page. */
  let listed = list?.page ?? 0;
  const whole = listed + [...owed.values()].reduce((n, bytes) => n + bytes, 0);
  /** The bytes that came beyond the list, and the bytes the build foresaw of them. */
  let beyond = 0;
  const foreseen = list?.beyond ?? 0;
  /** The standing itself: as many bytes of the whole as the page's own, until the page stands. */
  const standing = list?.page ?? 0;
  let over = false;
  const fill = (): void => { if (list !== null) mark.fill(`${bootShare(listed + beyond, whole + Math.max(foreseen, beyond) + standing) * 100}%`); };
  fill();
  const stop = page.watch((files) => {
    if (over) return;
    for (const file of files) {
      if (came.has(file.address)) continue;
      came.add(file.address);
      const bytes = owed.get(file.address);
      if (bytes !== undefined) {
        owed.delete(file.address);
        listed += bytes;
      } else if (isBytes(file.bytes)) beyond += file.bytes;
    }
    fill();
  });
  let brought: Promise<void> | null = null;
  return {
    first() {
      if (brought !== null) return brought;
      const bring = page.bring;
      if (list === null || bring === null) return (brought = Promise.resolve());
      const queue = Object.keys(list.first).filter(isScript);
      const one = async (): Promise<void> => {
        for (let address = queue.shift(); address !== undefined && !over; address = queue.shift()) {
          // a script that cannot be brought is left to the code that asks for it: the fault is that code's to tell
          try { await bring(address); } catch { /* the next */ }
        }
      };
      brought = Promise.all(Array.from({ length: AT_ONCE }, one)).then(() => undefined);
      return brought;
    },
    stood() {
      if (over) return;
      over = true;
      stop();
      mark.remove();
      page.say(BOOT_SAID, String(came.size));
      page.say(BOOT_WHOLE, String(came.size + owed.size));
      page.say(BOOT_BYTES, `${listed + beyond}/${whole + beyond}`);
      page.say(BOOT_BEYOND, `${beyond}/${foreseen}`);
    },
  };
}

/** The browser's page. Null under Node. A browser that tells of no file leaves the fill at the page's share; the mark still stands and still goes. */
export function bootPage(): BootPage | null {
  if (typeof document === 'undefined') return null;
  const element = document.getElementById(BOOT_MARK);
  const fill = element?.querySelector('i') ?? null;
  // The list names a file from the page's own folder; the browser tells its whole address.
  const here = new URL('.', document.baseURI).href;
  const named = (address: string): string => (address.startsWith(here) ? address.slice(here.length) : address);
  // Whether this browser brings a module ahead when a link asks it to (HTML, the link type "modulepreload").
  let ahead = false;
  try { ahead = document.createElement('link').relList.supports('modulepreload'); } catch { ahead = false; }
  return {
    mark: element === null ? null : {
      list: element.getAttribute(BOOT_LIST),
      fill: (width) => { if (fill !== null) fill.style.width = width; },
      remove: () => element.remove(),
    },
    watch: (each) => {
      if (typeof PerformanceObserver === 'undefined') return () => undefined;
      try {
        // the file's bytes as it lies (after the line's packing is undone), as the list says its own; else what the line carried
        const seen = new PerformanceObserver((told) => each((told.getEntries() as PerformanceResourceTiming[]).map((e) => ({ address: named(e.name), bytes: e.decodedBodySize || e.encodedBodySize || 0 }))));
        // `buffered`: the files that came before this line ran are told too
        seen.observe({ type: 'resource', buffered: true });
        return () => seen.disconnect();
      } catch {
        return () => undefined;
      }
    },
    say: (word, value) => { document.documentElement.dataset[word] = value; },
    bring: !ahead ? null : (address) => new Promise<void>((done) => {
      const link = document.createElement('link');
      link.rel = 'modulepreload';
      // as the build's own links are asked for (the page's `crossorigin` on each): one answer serves both
      link.crossOrigin = '';
      link.href = new URL(address, here).href;
      link.onload = link.onerror = () => done();
      document.head.appendChild(link);
    }),
  };
}
