// THE BOOT MARK (the lead's ruling of Dec 5, 2026, 9:09 PM MT; built by the sheets builder in this folder by
// the apps builder's YES of 9:11 PM): index.html draws a track by its own HTML and CSS before any script
// comes, and this file fills it as the page's files come and takes it away at the step the page stands.
// MEASURED before it: on a line held to 1.5 MB a second the page was one colour for 24.5 s while 381 files
// came (work/reports/sheets_builder.md, "THE BLACK PAGE BEFORE THE TITLE").
//
// What is counted is the browser's own telling of each file that came (Resource Timing), so nothing of the
// game, of the kit or of the packs is reached into, and the entry's chunk imports nothing more than this
// file. How many files the page loads before it stands is the page's own word (`data-files` of the mark in
// index.html: MEASURED on the build by tests/page/boot-mark-check.mjs, which reads back what this file counted).
// No clock is read here and nothing is drawn on the canvas: the mark is an element of the page.

/** The mark's element of index.html. */
export const BOOT_MARK = 'boot';
/** The word of the page that says how many files came before it stood (on the document's element, for the check). */
export const BOOT_SAID = 'bootFiles';

/** What the watch needs of a page: the browser's, or a test's double. */
export interface BootPage {
  /** The mark: how many files the page says it loads first (`data-files`), its fill's width as CSS says it, and its taking away. Null where the page holds none. */
  readonly mark: { readonly files: string | null; fill(width: string): void; remove(): void } | null;
  /** Tell of the files that come, each telling with how many more; answers the call that ends the telling. */
  watch(each: (more: number) => void): () => void;
  /** Leave on the page how many files came before it stood. */
  say(come: string): void;
}

/**
 * The share of the page's first files that have come: 0 to 1. Never over the whole; nothing where the page
 * says no count (no share is claimed that is not known).
 */
export function bootShare(come: number, files: number): number {
  if (!Number.isFinite(files) || files <= 0 || !Number.isFinite(come) || come <= 0) return 0;
  return Math.min(1, come / files);
}

/**
 * Start the watch: each file the browser tells of moves the fill. `stood()` ends it: the mark is taken away
 * and the count is left on the page. Twice is once. A page with no mark is left as it is; nothing throws.
 */
export function watchBoot(page: BootPage | null): { stood(): void } {
  const mark = page?.mark ?? null;
  if (page === null || mark === null) return { stood: () => undefined };
  const files = Number(mark.files ?? Number.NaN);
  let come = 0;
  let over = false;
  const stop = page.watch((more) => {
    if (over) return;
    come += more;
    mark.fill(`${bootShare(come, files) * 100}%`);
  });
  return {
    stood() {
      if (over) return;
      over = true;
      stop();
      mark.remove();
      page.say(String(come));
    },
  };
}

/** The browser's page. Null under Node. A browser that tells of no file leaves the track empty; the mark still stands and still goes. */
export function bootPage(): BootPage | null {
  if (typeof document === 'undefined') return null;
  const element = document.getElementById(BOOT_MARK);
  const fill = element?.querySelector('i') ?? null;
  return {
    mark: element === null ? null : {
      files: element.getAttribute('data-files'),
      fill: (width) => { if (fill !== null) fill.style.width = width; },
      remove: () => element.remove(),
    },
    watch: (each) => {
      if (typeof PerformanceObserver === 'undefined') return () => undefined;
      try {
        const seen = new PerformanceObserver((list) => each(list.getEntries().length));
        // `buffered`: the files that came before this line ran are told too
        seen.observe({ type: 'resource', buffered: true });
        return () => seen.disconnect();
      } catch {
        return () => undefined;
      }
    },
    say: (come) => { document.documentElement.dataset[BOOT_SAID] = come; },
  };
}
