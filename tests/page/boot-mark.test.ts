// THE BOOT MARK (the lead's ruling of Dec 5, 2026, 9:09 PM MT, a row of the first ten minutes; the apps
// builder's YES of 9:11 PM lends index.html and the boot lines of src/app/main.ts for this row alone).
// MEASURED before it (work/reports/sheets_builder.md, "THE BLACK PAGE BEFORE THE TITLE"): on a line held to
// 1.5 MB a second the page was one colour, 0,0,0, for 24.5 s while 381 files came.
//
// What is ruled, in the lead's words: "THE BOOT MARK is drawn by index.html itself, by the pages own HTML and
// CSS before any script comes: ... a thin track with a bar ... that fills as the files come, no word, no
// picture file, no font file, gone the step the Title stands; ONE look with the RIDE bar the apps builder is
// building." The colour (9:14 PM): "GOLD ...: the fill the middle row of the gold ramp, the track the grooves
// own middle colour."
//
// No number of the mark is typed here: each is read from the data the RIDE bar is drawn by (the apps
// builder's look values of 9:11 PM), and the page's CSS is held to it line by line:
//   high   the family's groove, src/data/ui/rules.json shapes.<family>.sizes.slider.groove
//   wide   as RIDE, the box of `menu.title.ride` in src/ui/layouts/title/first_ride_<family>.json
//   scale  the family's reference window (shapes.<family>.pt) laid whole in the window, a touch family's
//          capped at window_rule.s_max_touch (src/ui/window-rule.ts `layoutWindow`, `touchScale`)
//   well   where the fill lies in the track: `well` and `size` of the part bar.groove.track of the kit's
//          register (public/assets/ui/kit/register.json)
//   track  the pixel at the middle of the groove's picture; fill: the middle row of the ramp bar.fill.gold
//
// PICK (src/ui/window-rule.ts l.133, `layoutWindow`, chooses a family by sums CSS cannot do before a script:
// the system's insets, the largest laid area of three): the page's CSS chooses by three questions the rule
// itself asks. No fine pointer is touch (src/app/game.ts l.139); a touch window that stands upright is the
// upright phone's; one that lies is the iPad's, and the sideways phone's where the iPad's reference window
// would be laid under window_rule.ipad_from. In the four windows of config/showcase.json this is the rule's
// own family. Easy to undo: the four blocks of index.html.
// PICK (the ruling names where the RIDE bar stands, under RIDE's foot, and not where the boot mark stands;
// before a script the page does not know its block): the mark stands in the middle of the window.
//
// THE NAME OVER THE BAR (the lead's ruling of Dec 6, 2026, 12:49 AM MT: "The name of the game over the bar, as on
// your sheet"; pipeline/art/proof, "the boot mark bare and with the game's name over it"). The page draws the
// Title's own words (text key menu.title.logo) by the outlines of the page's own type, typed into index.html:
// no font file and no picture is asked for. The outlines are a made file, pipeline/art/boot-name.json (made by
// pipeline/art/dev/boot-name.py from public/assets/ui/fonts/); the page is held to it letter by letter.
//   wide   as the bar (so as RIDE); high as the outlines' own box makes it
//   gold   the ramp bar.fill.gold of the kit's register, its top over its bottom
//   gap    one bar's height between the name's foot and the bar
// PICK (the sheet showed three bar heights between, a number typed by me for the offer; the data holds no
// such gap. MEASURED on the press-taken sheets of this night, pipeline/art/proof/press-taken-sheet.json: the
// apps builder's bar stands ONE bar's height under RIDE's foot in each of the four windows, so the one look
// is one bar's height, and no number is typed). To undo: the last rule of `#boot svg` in index.html.
//
// What a browser alone can say (a still on a held line is not one colour before the Title stands; the mark is
// gone at the step the Title stands; the share it shows) is tests/page/boot-mark-check.mjs, run on the build.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { decodePng } from '../../tools/lib/png.mjs';
import { bootShare, watchBoot } from '../../src/app/boot-mark';
import type { BootPage } from '../../src/app/boot-mark';
import { rampRows } from '../../src/ui/kit-register';
import type { Ramp } from '../../src/ui/kit-register';
import { FAMILIES } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';

const run = promisify(execFile);

/** The time limits, in milliseconds, each named. READ_MS: a test that reads carried files. BUILD_MS: the one bundle of the real site (MEASURED alone, Dec 4, 2026: 11 seconds; tests/page/icon.test.ts). */
const READ_MS = 60_000;
const BUILD_MS = 240_000;

const ROOT = join(import.meta.dirname, '..', '..');
const PAGE = 'index.html';
const MAIN = 'src/app/main.ts';
/** The mark's element of the page, and the part of the kit it is one look with. */
const MARK = 'boot';
const TRACK = 'bar.groove.track';
const FILL = 'bar.fill.gold';
/** The text key of RIDE on the Title (src/ui/layouts/title/). */
const RIDE = 'menu.title.ride';
/** The text key of the game's name on the Title; the made file of its outlines; the name of the gold in the mark. */
const LOGO = 'menu.title.logo';
const NAME = ['pipeline', 'art', 'boot-name.json'] as const;
const GOLD = 'boot-gold';
/** The built site of this test alone: under out/work (ignored), a folder of this process. */
const BUILT = join(ROOT, 'out', 'work', 'page-boot-mark', String(process.pid));

const text = (...rel: string[]): string => readFileSync(join(ROOT, ...rel), 'utf8');
const json = <T>(...rel: string[]): T => JSON.parse(text(...rel)) as T;

interface Shape { pt: [number, number]; touch: boolean; sizes: { slider: { groove: number } } }
const rules = json<{ shapes: Record<Family, Shape>; window_rule: { s_max_touch: number; ipad_from: number } }>('src', 'data', 'ui', 'rules.json');
const register = json<{ parts: Record<string, { file: string; size: [number, number]; well: [number, number, number, number] }>; by_code: Record<string, Ramp> }>('public', 'assets', 'ui', 'kit', 'register.json');

interface Element { text_key?: string; box: [number, number, number, number]; children?: Element[] }
/** How wide RIDE is on a family's Title, in the layout's units. */
function rideWide(family: Family): number {
  const find = (list: readonly Element[] | undefined): Element | null => {
    for (const e of list ?? []) {
      if (e.text_key === RIDE) return e;
      const under = find(e.children);
      if (under) return under;
    }
    return null;
  };
  const ride = find(json<{ elements: Element[] }>('src', 'ui', 'layouts', 'title', `first_ride_${family}.json`).elements);
  if (!ride) throw new Error(`The Title of ${family} holds no ${RIDE}.`);
  return ride.box[2];
}

/** A text of the game by its key (src/data/text.json), wherever the file holds it. */
function wordsOf(key: string): string | null {
  const seek = (node: unknown): string | null => {
    if (node === null || typeof node !== 'object') return null;
    const own = (node as Record<string, unknown>)[key];
    if (typeof own === 'string') return own;
    for (const under of Object.values(node as Record<string, unknown>)) {
      const found = seek(under);
      if (found !== null) return found;
    }
    return null;
  };
  return seek(json<unknown>('src', 'data', 'text.json'));
}

const hex = (r: number, g: number, b: number): string => `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()}`;

/** The numbers of a family's mark, as the page's CSS says them: one line, the same in every block. */
function numbers(family: Family): string {
  const shape = rules.shapes[family];
  const most = shape.touch ? ` --most: ${rules.window_rule.s_max_touch};` : '';
  return `#${MARK} { --w: ${rideWide(family)}; --h: ${shape.sizes.slider.groove}; --rw: ${shape.pt[0]}; --rh: ${shape.pt[1]};${most} }`;
}

/** The page's own styles, its white space made one space. */
const styles = (page: string): string => [...page.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]!).join('\n').replace(/\s+/g, ' ');
/** The page's body. */
const body = (page: string): string => /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(page)?.[1] ?? '';
/** The mark's element with what it holds, as the page types it. */
const markOf = (page: string): string | null => new RegExp(`<div id="${MARK}"[^>]*>[\\s\\S]*?</div>\\s*</div>`).exec(body(page))?.[0] ?? null;

describe('the boot mark: the page is not one colour while its files come', () => {
  it('the page holds the mark in its own HTML, before any script of its body, with no word and no file', () => {
    const page = text(PAGE);
    const mark = markOf(page);
    expect(mark, `${PAGE} holds no <div id="${MARK}"> with a track and a fill`).not.toBeNull();
    const at = body(page).indexOf(mark!);
    const script = body(page).search(/<script\b/i);
    expect(script === -1 || at < script, 'the mark stands before the first script of the body').toBe(true);
    // no word: tags alone; no picture and no font: no address in the element and none in the page's styles
    expect(mark!.replace(/<[^>]*>/g, '').trim()).toBe('');
    // the one address the mark may hold is to a thing of its own: the gold of the name, defined inside it (no file)
    expect(mark).toContain(`id="${GOLD}"`);
    expect(mark!.split(`url(#${GOLD})`).join('')).not.toMatch(/\b(src|href|srcset|poster)\s*=|url\(/i);
    expect(styles(page)).not.toMatch(/url\(|@import|@font-face/i);
    // nothing a player presses lies under it, and a reader of the screen is told nothing of it
    expect(mark).toMatch(/aria-hidden="true"/);
    expect(styles(page)).toMatch(new RegExp(`#${MARK} \\{[^}]*pointer-events: none`));
  }, READ_MS);

  it('its sizes are the data\'s: high as the family\'s groove, wide as RIDE, by the family\'s reference window', () => {
    const css = styles(text(PAGE));
    const ipad = rules.shapes.ipad.pt;
    const from = rules.window_rule.ipad_from;
    /** The question of each family's block, as the PICK above says them; the iPad's is asked of every window and the others lie after it. */
    const blocks: Record<Family, string> = {
      ipad: '',
      upright_phone: '@media (orientation: portrait)',
      sideways_phone: `@media (orientation: landscape) and (width < ${ipad[0] * from}px), (orientation: landscape) and (height < ${ipad[1] * from}px)`,
      computer: '@media (pointer: fine)',
    };
    let last = -1;
    for (const family of ['ipad', 'upright_phone', 'sideways_phone', 'computer'] as const) {
      const line = blocks[family] === '' ? numbers(family) : `${blocks[family]} { ${numbers(family)}`;
      const at = css.indexOf(line);
      expect(at, `${PAGE} holds for ${family}: ${line}`).toBeGreaterThan(-1);
      // a later block of the page wins where two questions are true: the computer's last
      expect(at, `${family} lies after the block before it`).toBeGreaterThan(last);
      last = at;
    }
    expect(Object.keys(blocks).sort()).toEqual([...FAMILIES].sort());
    // the scale: the reference window laid whole in the window, a touch family's capped; the computer's is not
    expect(css).toContain(`#${MARK} { --k: min(1px * var(--most), 100vw / var(--rw), 100vh / var(--rh)); }`);
    expect(css).toContain(`${blocks.computer} { ${numbers('computer')} #${MARK} { --k: min(100vw / var(--rw), 100vh / var(--rh)); } }`);
    expect(css).toContain(`#${MARK} > div { box-sizing: border-box; width: calc(var(--w) * var(--k)); height: calc(var(--h) * var(--k));`);
  }, READ_MS);

  it('its look is the kit\'s: the groove\'s own middle colour, the fill the middle row of the gold ramp, laid in the groove\'s well', () => {
    const css = styles(text(PAGE));
    const part = register.parts[TRACK]!;
    const picture = decodePng(readFileSync(join(ROOT, 'public', 'assets', 'ui', part.file)));
    const [wide, high] = part.size;
    expect([picture.width, picture.height]).toEqual([wide, high]);
    const at = (Math.floor(high / 2) * picture.width + Math.floor(wide / 2)) * 4;
    expect(picture.data[at + 3], 'the middle of the groove is painted').toBe(255);
    const track = hex(picture.data[at]!, picture.data[at + 1]!, picture.data[at + 2]!);
    // the ramp at the picture's own height: its middle row
    const rows = rampRows(register.by_code[FILL]!, high);
    const middle = rows[Math.floor(high / 2)]!;
    const fill = `#${middle.toString(16).padStart(6, '0').toUpperCase()}`;
    const [left, top, right, bottom] = part.well;
    expect([right, bottom], 'the well is the same at both ends and at both sides').toEqual([left, top]);
    expect(css).toContain(`#${MARK} { --track: ${track}; --fill: ${fill}; --wx: ${left}; --wy: ${top}; --high: ${high}; }`);
    expect(css).toContain('padding: calc(var(--h) * var(--k) * var(--wy) / var(--high)) calc(var(--h) * var(--k) * var(--wx) / var(--high)); border-radius: calc(var(--h) * var(--k)); background: var(--track); }');
    expect(css).toContain(`#${MARK} i { display: block; width: 0; height: 100%; border-radius: inherit; background: var(--fill); }`);
    // the ground is the page's own, typed once (the body's): the mark's is taken from it
    expect(css).toMatch(new RegExp(`#${MARK} \\{[^}]*background: inherit`));
  }, READ_MS);

  it('the name of the game stands over the bar, drawn by the page alone: the outlines of its own type, the bar\'s gold, as wide as the bar', () => {
    const page = text(PAGE);
    const mark = markOf(page);
    expect(mark).not.toBeNull();
    const name = json<{ words: string; type: string; box: [number, number, number, number]; d: string }>(...NAME);
    // the words are the Title's own, the type a file the page ships
    expect(name.words).toBe(wordsOf(LOGO));
    expect(existsSync(join(ROOT, name.type)), name.type).toBe(true);
    // a path of lines and curves alone: nothing in it can ask for a file
    expect(name.d).toMatch(/^M[-\d. MLHVQZ]+Z$/);
    // the gold: the ramp of the bar's fill, its top over its bottom, down the name's own box
    const ramp = register.by_code[FILL]!;
    const drawn = `<svg viewBox="${name.box.join(' ')}"><linearGradient id="${GOLD}" x2="0" y2="1"><stop stop-color="${ramp.top}"/><stop offset="1" stop-color="${ramp.bottom}"/></linearGradient><path fill="url(#${GOLD})" d="${name.d}"/></svg>`;
    // the name is the mark's first thing and the track lies after it: nothing else is in the mark
    expect(mark!.replace(/^<div id="boot"[^>]*>/, '')).toBe(`${drawn}<div><i></i></div></div>`);
    // laid one over the other in the middle of the window; the name as wide as the bar, one bar's height over it
    const css = styles(page);
    expect(css).toMatch(new RegExp(`#${MARK} \\{[^}]*display: flex; flex-direction: column; align-items: center; justify-content: center;`));
    expect(css).toContain(`#${MARK} svg { display: block; width: calc(var(--w) * var(--k)); margin-bottom: calc(var(--h) * var(--k)); }`);
  }, READ_MS);

  it('no number of the mark is typed beside the data\'s', () => {
    const css = styles(text(PAGE));
    const from = css.indexOf(`#${MARK} {`);
    expect(from).toBeGreaterThan(-1);
    let rest = css.slice(from);
    const ipad = rules.shapes.ipad.pt;
    const known = [
      ...FAMILIES.map(numbers),
      `(width < ${ipad[0] * rules.window_rule.ipad_from}px)`, `(height < ${ipad[1] * rules.window_rule.ipad_from}px)`,
      /--track: #[0-9A-F]{6}; --fill: #[0-9A-F]{6}; --wx: \d+; --wy: \d+; --high: \d+;/,
      // CSS's own: the whole window, the whole of a box, one px as the unit a pt is, nothing
      '100vw', '100vh', '100%', '1px', 'inset: 0', 'width: 0',
    ];
    for (const k of known) rest = typeof k === 'string' ? rest.split(k).join('') : rest.replace(k, '');
    expect(rest.match(/\d[\d.]*[a-z%]*/g) ?? []).toEqual([]);
  }, READ_MS);
});

describe('the boot mark fills as the files come and goes when the page stands', () => {
  /** A page's double: the mark's fill, the files the page says it loads first, and the browser's telling of each file come. */
  function double(files: string | null): { page: BootPage; tell(n: number): void; widths: string[]; gone(): boolean; said(): string | undefined; stopped(): boolean } {
    const widths: string[] = [];
    let gone = false;
    let stopped = false;
    let said: string | undefined;
    let told: ((n: number) => void) | null = null;
    const page: BootPage = {
      mark: { files, fill: (share) => { widths.push(share); }, remove: () => { gone = true; } },
      watch: (each) => { told = each; return () => { stopped = true; told = null; }; },
      say: (come) => { said = come; },
    };
    return { page, tell: (n) => told?.(n), widths, gone: () => gone, said: () => said, stopped: () => stopped };
  }

  it('the share is the files come of the files the page loads first: whole files, never over the whole, never smaller', () => {
    expect(bootShare(0, 8)).toBe(0);
    expect(bootShare(2, 8)).toBe(2 / 8);
    expect(bootShare(8, 8)).toBe(1);
    expect(bootShare(11, 8)).toBe(1);
    // a page that does not say how many: nothing is claimed
    for (const none of [0, -3, Number.NaN, Number.POSITIVE_INFINITY]) expect(bootShare(5, none)).toBe(0);
    for (const none of [-1, Number.NaN]) expect(bootShare(none, 8)).toBe(0);
  });

  it('each file the browser tells of moves the fill; at the page\'s standing the mark is gone and the count is said', () => {
    const d = double('4');
    const boot = watchBoot(d.page);
    expect(d.widths).toEqual([]);
    d.tell(1);
    d.tell(2);
    expect(d.widths).toEqual(['25%', '75%']);
    d.tell(3);
    expect(d.widths.at(-1)).toBe('100%');
    expect(d.gone()).toBe(false);
    boot.stood();
    expect(d.gone()).toBe(true);
    expect(d.stopped()).toBe(true);
    expect(d.said()).toBe('6');
    // told again, and a file after it: nothing more
    boot.stood();
    d.tell(1);
    expect(d.widths.length).toBe(3);
  });

  it('a page with no mark, and a page that says no count, is left as it is and never throws', () => {
    const bare: BootPage = { mark: null, watch: () => () => undefined, say: () => undefined };
    expect(() => watchBoot(bare).stood()).not.toThrow();
    const d = double(null);
    const boot = watchBoot(d.page);
    d.tell(5);
    expect(d.widths).toEqual(['0%']);
    boot.stood();
    expect(d.gone()).toBe(true);
    expect(() => watchBoot(null).stood()).not.toThrow();
  });

  it('the page\'s entry starts the watch before the game is asked for and ends it when the page stands or fails', () => {
    const main = text(MAIN);
    const starts = main.indexOf('watchBoot(');
    expect(starts, `${MAIN} starts the watch`).toBeGreaterThan(-1);
    expect(starts).toBeLessThan(main.indexOf('startGame(canvas, address, ask)'));
    expect(main).toMatch(/ready\.then\(boot\.stood, boot\.stood\)/);
    // the mark's count is the page's own word, read by the entry: no count is typed in the code
    expect(text(PAGE)).toMatch(new RegExp(`<div id="${MARK}"[^>]* data-files="\\d+"`));
  }, READ_MS);
});

describe('the built page', () => {
  let page = '';
  beforeAll(async () => {
    mkdirSync(BUILT, { recursive: true });
    // The runner's own NODE_ENV is not the build's: the bundle is the one `npm run build` makes (step 3 of tools/build.mjs).
    const env = { ...process.env };
    delete env.NODE_ENV;
    // --bypass-lock: the bundler lets one build of a project run at a time and fails the second ("Found another
    // Vite build process", MEASURED Dec 5, 2026, 11:04 PM MT, beside tests/page/icon.test.ts, which builds into a
    // folder of its own in the same minutes). This build writes its own folder alone; with the word it neither
    // looks for another build nor stands in the way of one.
    await run(process.execPath, [join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'build', '--bypass-lock', '--outDir', BUILT, '--emptyOutDir', '--logLevel', 'error'], { cwd: ROOT, env, encoding: 'utf8', maxBuffer: 1 << 26 });
    page = readFileSync(join(BUILT, PAGE), 'utf8');
  }, BUILD_MS);
  afterAll(() => rmSync(BUILT, { recursive: true, force: true }));

  it('holds the mark, drawn before any script comes: its styles lie in the page and every script of the page is a module', () => {
    const typed = markOf(text(PAGE));
    expect(typed).not.toBeNull();
    expect(markOf(page), 'the build keeps the mark as it is typed').toBe(typed);
    // the mark's styles came with the page itself: no sheet of styles is asked for
    expect(page).not.toMatch(/<link\b[^>]*rel="stylesheet"/i);
    expect(styles(page)).toMatch(new RegExp(`#${MARK}\\b`));
    expect(styles(page)).not.toMatch(/url\(|@import|@font-face/i);
    // a module is run after the page is read (HTML, the script element: a module script is deferred), so the
    // mark is drawn however long the scripts take to come; a script that is no module would hold the page back
    const scripts = [...page.matchAll(/<script\b[^>]*>/gi)].map((m) => m[0]);
    expect(scripts.length).toBeGreaterThan(0);
    for (const s of scripts) expect(s).toMatch(/type="module"/);
  }, READ_MS);
});
