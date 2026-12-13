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
//          register (public/assets/ui/kit/register.json). The page's --wx is the well's left and its --wy the
//          well's TOP; the two ENDS are held alike (right equals left). THE ROW LEFT OPEN (the lead's ruling
//          of Dec 6, 2026, 6:10 PM MT, for round T54; the kit builder's KIT 90, d1d9dafb: "the wells of the
//          larger groove begin and end on a row", the well [22, 15, 22, 15] made [22, 15, 22, 16]): the FOOT
//          of the well may be its top or ONE row of the picture more, no further, and the page's line does
//          not carry the foot. Whether a pixel of the fill differs by it is a row of the round after.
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
// THE BAR MOVES BY BYTES (the lead's rulings of Dec 6, 2026, 5:18 and 6:26 AM MT: "the count is not typed; the
// page takes it from its own list"; "each file's size from the list made at the build; fill = bytes come /
// bytes of the list; a file in transit counted by what has come where the page can read it", "above 0 from
// the first file"). MEASURED before it (the lead's boot check on trial/t51c ebe45feb, 1,000,000 bytes a second):
// the fill stood at 24.4% at 2 s and at 35.6% at 6 s, 16 files of 45 come, while the Title stood after 12.6 to
// 15.7 s: a file counted one whatever its size. The list is made by pipeline/art/boot-list.mjs inside the build
// (the page's own bytes; the bytes of every script the entry's lines load, by the bundle's own graph and in its
// order; the face of the words, which every first screen waits for) and typed into the mark (`data-list`). A
// file the list does not name is counted when it has come, by its own bytes. The fill never runs backwards.
// No script in transit can be read by a page: nothing of a file is counted before it has come.
//
// THE SHARE HELD BACK, AND THE SCRIPTS BROUGHT A FEW AT A TIME (the lead's rulings of Dec 6, 2026, 6:58 and
// 7:05 AM MT). The fill "may NOT stand full while files still come": the list says the bytes the build foresees
// beyond its files (`beyond`, from the kit's register: the pictures the first screen's rows name), "each file
// beyond the list fills by its own bytes as it comes; under 100 until the Title stands; never backwards".
// MEASURED before the second (tests/page/boot-mark-check.mjs, 1,000,000 bytes a second): the fill stood 3.1 to
// 3.2 s at 12 in 100 in each of the four windows while the game's four large scripts came side by side. The
// list's scripts are asked for a few at a time (`first`, `AT_ONCE`), and "a browser without modulepreload must fall
// back ... with no stall".
//
// THE BUILD IS OF A SMALL MADE PAGE (the lead's YES of 7:05 AM: "your test makes no whole build"): the whole
// site's build wrote 146 MB at every run of this file. The real tree's list is held by
// tests/page/boot-mark-check.mjs on the built tree, with what a built page alone can say of its mark.
//
// What a browser alone can say (a still on a held line is not one colour before the Title stands; the mark is
// gone at the step the Title stands; the share it shows) is tests/page/boot-mark-check.mjs, run on the build.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { decodePng } from '../../tools/lib/png.mjs';
import { beyondOf, bootList, faceOf, FIRST, firstOf, listInto, LIST_WORD } from '../../pipeline/art/boot-list.mjs';
import { AT_ONCE, BOOT_BEYOND, BOOT_BYTES, BOOT_SAID, BOOT_WHOLE, bootShare, listOf, watchBoot } from '../../src/app/boot-mark';
import type { BootFile, BootPage } from '../../src/app/boot-mark';
import { rampRows } from '../../src/ui/kit-register';
import type { Ramp } from '../../src/ui/kit-register';
import { FAMILIES } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';

const run = promisify(execFile);

/** The time limits, in milliseconds, each named. READ_MS: a test that reads carried files. BUILD_MS: the bundle of the small made page (MEASURED alone, Dec 6, 2026: under 2 seconds). */
const READ_MS = 60_000;
const BUILD_MS = 120_000;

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
    expect(right, 'the well is the same at both ends').toBe(left);
    // the foot: the top, or one row of the picture more (the whole-row rule of KIT 90), no further
    const ROW = 1;
    expect([top, top + ROW], 'the foot of the well is its top or one row more, no further').toContain(bottom);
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
  /**
   * A page's double: the mark's fill, the list the page carries, and the browser's telling of each file come.
   * `ahead`: the browser brings a script ahead when asked; each asking is kept (`asked`) and answered by `land`.
   */
  function double(list: string | null, ahead = false): { page: BootPage; tell(...files: BootFile[]): void; widths: string[]; gone(): boolean; said(): Record<string, string>; stopped(): boolean; asked: string[]; inFlight(): number; land(fails?: boolean): void } {
    const widths: string[] = [];
    let gone = false;
    let stopped = false;
    const said: Record<string, string> = {};
    const asked: string[] = [];
    const flying: { done(): void; fail(): void }[] = [];
    let told: ((files: readonly BootFile[]) => void) | null = null;
    const page: BootPage = {
      mark: { list, fill: (share) => { widths.push(share); }, remove: () => { gone = true; } },
      watch: (each) => { told = each; return () => { stopped = true; told = null; }; },
      say: (word, value) => { said[word] = value; },
      bring: !ahead ? null : (address) => new Promise<void>((done, fail) => { asked.push(address); flying.push({ done, fail: () => fail(new Error('the line fell')) }); }),
    };
    return { page, tell: (...files) => told?.(files), widths, gone: () => gone, said: () => said, stopped: () => stopped, asked, inFlight: () => flying.length, land: (fails = false) => { const next = flying.shift(); if (fails) next?.fail(); else next?.done(); } };
  }
  /** A made-up list: a page of 100 bytes and three files, one of them most of the load; nothing foreseen beyond them. */
  const FIRST_FILES = { 'a.js': 100, 'big.js': 700, 'c.js': 100 };
  const LIST = JSON.stringify({ page: 100, first: FIRST_FILES, beyond: 0 });
  /** The same with 200 bytes foreseen beyond the list. */
  const HELD = JSON.stringify({ page: 100, first: FIRST_FILES, beyond: 200 });
  /** The fill as the watch writes it: the standing itself is as many bytes of the whole as the page's own (100 in each made-up list) until the page stands. */
  const pct = (come: number, whole: number): string => `${bootShare(come, whole + 100) * 100}%`;
  const shares = (widths: readonly string[]): number[] => widths.map((w) => Number.parseFloat(w));
  /** The turns of the watch's own waiting are done. */
  const settle = async (): Promise<void> => { for (let i = 0; i < 8; i += 1) await Promise.resolve(); };

  it('the share is the bytes come of the bytes of the list: never over the whole, never under nothing', () => {
    expect(bootShare(0, 8)).toBe(0);
    expect(bootShare(2, 8)).toBe(2 / 8);
    expect(bootShare(8, 8)).toBe(1);
    expect(bootShare(11, 8)).toBe(1);
    // a page that does not say how much: nothing is claimed
    for (const none of [0, -3, Number.NaN, Number.POSITIVE_INFINITY]) expect(bootShare(5, none)).toBe(0);
    for (const none of [-1, Number.NaN]) expect(bootShare(none, 8)).toBe(0);
  });

  it('the list is read as the build typed it, and a word that is no list is no list', () => {
    expect(listOf(HELD)).toEqual({ page: 100, first: FIRST_FILES, beyond: 200 });
    // a list that foresees nothing beyond its files says so, or says nothing of it
    expect(listOf(JSON.stringify({ page: 100, first: FIRST_FILES }))).toEqual({ page: 100, first: FIRST_FILES, beyond: 0 });
    for (const none of [null, '', '45', '{}', '{"page":0,"first":{}}', '{"page":10}', '{"page":10,"first":{"a.js":-1}}', '{"page":10,"first":{"a.js":"3"}}', '{"page":10,"first":[]}', '{"page":10,"first":{"a.js":3},"beyond":-1}', '{"page":10,"first":{"a.js":3},"beyond":"2"}', 'not a list']) expect(listOf(none), String(none)).toBeNull();
  });

  it('the fill is above nothing from the first file, the page itself, and each file moves it by its own bytes', () => {
    const d = double(LIST);
    const boot = watchBoot(d.page);
    // the page has come when its script runs: its bytes of the whole, before any file is told
    expect(d.widths).toEqual([pct(100, 1000)]);
    expect(shares(d.widths)[0]).toBeGreaterThan(0);
    // a small file and the large one do not move the fill alike: by count each was a third
    d.tell({ address: 'a.js', bytes: 100 });
    expect(d.widths.at(-1)).toBe(pct(200, 1000));
    d.tell({ address: 'big.js', bytes: 700 });
    expect(d.widths.at(-1)).toBe(pct(900, 1000));
    d.tell({ address: 'c.js', bytes: 100 });
    expect(d.widths.at(-1)).toBe(pct(1000, 1000));
    expect(d.gone()).toBe(false);
    boot.stood();
    expect(d.gone()).toBe(true);
    expect(d.stopped()).toBe(true);
    expect(d.said()).toEqual({ [BOOT_SAID]: '3', [BOOT_WHOLE]: '3', [BOOT_BYTES]: '1000/1000', [BOOT_BEYOND]: '0/0' });
    // told again, and a file after it: nothing more
    const n = d.widths.length;
    boot.stood();
    d.tell({ address: 'late.js', bytes: 5 });
    expect(d.widths.length).toBe(n);
  });

  it('a listed file is counted by the list\'s bytes whatever the line says of it, and once however often it is told', () => {
    const d = double(LIST);
    watchBoot(d.page);
    // a host that packs its answers tells fewer bytes on the line: the list's size is the file's
    d.tell({ address: 'big.js', bytes: 90 }, { address: 'big.js', bytes: 90 });
    expect(d.widths.at(-1)).toBe(pct(800, 1000));
    d.tell({ address: 'big.js', bytes: 700 });
    expect(d.widths.at(-1)).toBe(pct(800, 1000));
  });

  it('a share is held back for the files the build foresees beyond its list, and each of them fills it by its own bytes', () => {
    const d = double(HELD);
    const boot = watchBoot(d.page);
    // the whole is the page, the list and the bytes foreseen: the page's share is less than of the list alone
    expect(d.widths).toEqual([pct(100, 1200)]);
    d.tell({ address: 'a.js', bytes: 100 }, { address: 'big.js', bytes: 700 }, { address: 'c.js', bytes: 100 });
    // every file of the list has come and the fill is not full: the share held back is still owed
    expect(d.widths.at(-1)).toBe(pct(1000, 1200));
    expect(shares(d.widths).at(-1)).toBeLessThan(100 * (1000 / 1100));
    // a picture of the first screen: by its own bytes, of the bytes foreseen
    d.tell({ address: 'picture.webp', bytes: 50 });
    expect(d.widths.at(-1)).toBe(pct(1050, 1200));
    d.tell({ address: 'layout.js', bytes: 150 });
    expect(d.widths.at(-1)).toBe(pct(1200, 1200));
    // more came than was foreseen: the whole grows with it
    d.tell({ address: 'more.webp', bytes: 50 });
    expect(d.widths.at(-1)).toBe(pct(1250, 1250));
    boot.stood();
    // what came beyond the list beside what was foreseen is left on the page: the next reader sees the gap
    expect(d.said()).toEqual({ [BOOT_SAID]: '6', [BOOT_WHOLE]: '6', [BOOT_BYTES]: '1250/1250', [BOOT_BEYOND]: '250/200' });
  });

  it('the fill is under the whole until the page stands, whatever came, and never runs backwards', () => {
    // every order of a made-up load, the build's foresight too low, right and too high: under 100 at each telling, never less than before
    const files: BootFile[] = [{ address: 'a.js', bytes: 100 }, { address: 'big.js', bytes: 700 }, { address: 'c.js', bytes: 100 }, { address: 'x.webp', bytes: 0 }, { address: 'y.webp', bytes: 300 }, { address: 'z.js', bytes: 40 }];
    const orders = [files, [...files].reverse(), [files[4]!, files[0]!, files[5]!, files[1]!, files[3]!, files[2]!]];
    for (const beyond of [0, 100, 340, 5000]) {
      for (const order of orders) {
        const d = double(JSON.stringify({ page: 100, first: FIRST_FILES, beyond }));
        const boot = watchBoot(d.page);
        for (const file of order) d.tell(file);
        const got = shares(d.widths);
        expect(got).toHaveLength(order.length + 1);
        for (let i = 0; i < got.length; i += 1) {
          // under the whole by the page's own share at least: a width the browser does not write as 100
          expect(got[i]!, `beyond ${beyond}, telling ${i}`).toBeLessThanOrEqual(100 * (1 - 100 / (1340 + 100)));
          expect(got[i]!).toBeGreaterThan(0);
          if (i > 0) expect(got[i]!, `beyond ${beyond}, telling ${i}`).toBeGreaterThanOrEqual(got[i - 1]!);
        }
        boot.stood();
        expect(d.said()[BOOT_BEYOND]).toBe(`340/${beyond}`);
      }
    }
    // a listed file that never came is said: the bar's whole is of one file more than came
    const e = double(HELD);
    const boot = watchBoot(e.page);
    e.tell({ address: 'a.js', bytes: 100 }, { address: 'big.js', bytes: 700 }, { address: 'picture.webp', bytes: 100 });
    boot.stood();
    expect(e.said()).toEqual({ [BOOT_SAID]: '3', [BOOT_WHOLE]: '4', [BOOT_BYTES]: '1000/1100', [BOOT_BEYOND]: '100/200' });
  });

  it('the list\'s scripts are brought a few at a time, in the list\'s order, and the face of the words is not asked for', async () => {
    const list = JSON.stringify({ page: 100, first: { 'a.js': 100, 'big.js': 700, 'face.ttf': 300, 'c.js': 100 }, beyond: 0 });
    const d = double(list, true);
    const boot = watchBoot(d.page);
    let come = false;
    const first = boot.first();
    void first.then(() => { come = true; });
    // twice is once: the same waiting, nothing asked again
    expect(boot.first()).toBe(first);
    await settle();
    // no more than AT_ONCE are on the line at a time, the next asked for when one has come
    const scripts = ['a.js', 'big.js', 'c.js'];
    for (let n = 0; n < scripts.length; n += 1) {
      expect(d.inFlight()).toBe(Math.min(AT_ONCE, scripts.length - n));
      expect(d.asked).toEqual(scripts.slice(0, Math.min(scripts.length, n + AT_ONCE)));
      expect(come).toBe(false);
      // one that cannot come does not stop the rest: the fault is told by the code that asks for the script
      d.land(n === 1);
      await settle();
    }
    expect(d.asked).toEqual(scripts);
    expect(come).toBe(true);
    await expect(first).resolves.toBeUndefined();
  });

  it('a browser that brings no script ahead is asked nothing and nothing waits; so a page with no list, and one with no mark', async () => {
    // no modulepreload: the game's code is asked for as before, and the fill still moves by the list as the files come
    const d = double(LIST, false);
    const boot = watchBoot(d.page);
    await expect(boot.first()).resolves.toBeUndefined();
    expect(d.asked).toEqual([]);
    d.tell({ address: 'a.js', bytes: 100 });
    expect(d.widths.at(-1)).toBe(pct(200, 1000));
    // no list: nothing is known to bring
    const e = double('', true);
    await expect(watchBoot(e.page).first()).resolves.toBeUndefined();
    expect(e.asked).toEqual([]);
    // no mark, no page
    const bare: BootPage = { mark: null, watch: () => () => undefined, say: () => undefined, bring: () => new Promise<void>(() => undefined) };
    await expect(watchBoot(bare).first()).resolves.toBeUndefined();
    await expect(watchBoot(null).first()).resolves.toBeUndefined();
  });

  it('a page with no mark, and a page that carries no list, is left as it is and never throws', () => {
    const bare: BootPage = { mark: null, watch: () => () => undefined, say: () => undefined, bring: null };
    expect(() => watchBoot(bare).stood()).not.toThrow();
    for (const none of [null, '', '45']) {
      const d = double(none);
      const boot = watchBoot(d.page);
      d.tell({ address: 'a.js', bytes: 5 });
      // no share is claimed that is not known: the fill is never moved
      expect(d.widths).toEqual([]);
      boot.stood();
      expect(d.gone()).toBe(true);
      expect(d.said()[BOOT_SAID]).toBe('1');
    }
    expect(() => watchBoot(null).stood()).not.toThrow();
  });

  it('the page\'s entry starts the watch before the game is asked for, waits for the list\'s scripts, and ends the watch when the page stands or fails', () => {
    const main = text(MAIN);
    const starts = main.indexOf('watchBoot(');
    expect(starts, `${MAIN} starts the watch`).toBeGreaterThan(-1);
    expect(starts).toBeLessThan(main.indexOf('startGame(canvas, address, ask)'));
    expect(main).toMatch(/ready\.then\(boot\.stood, boot\.stood\)/);
    // the game's code is asked for when the list's scripts have come, a few at a time: the line before it
    const game = main.indexOf('await import(\'./game\')');
    const waits = main.indexOf('await boot.first()');
    expect(waits, `${MAIN} waits for the list's scripts`).toBeGreaterThan(-1);
    expect(waits).toBeLessThan(game);
    expect(main.slice(waits, game)).not.toMatch(/import\(/);
    // the list is the build's: the page as it is typed carries the word empty, and no count is typed anywhere
    const mark = markOf(text(PAGE))!;
    expect(mark).toMatch(new RegExp(`^<div id="${MARK}"[^>]* ${LIST_WORD}=""`));
    expect(mark).not.toMatch(/data-files/);
    expect(text('src', 'app', 'boot-mark.ts')).not.toMatch(/data-files/);
  }, READ_MS);
});

describe('the list made at the build', () => {
  /** A made-up bundle: an entry over two chunks, one of them shared; a chunk the entry asks for later, over a chunk of its own; one nobody of the entry's lines asks for. */
  const chunk = (fileName: string, code: string, imports: string[] = [], dynamicImports: string[] = []): { type: 'chunk'; fileName: string; code: string; imports: string[]; dynamicImports: string[] } => ({ type: 'chunk', fileName, code, imports, dynamicImports });
  const BUNDLE = {
    'assets/entry.js': chunk('assets/entry.js', 'e'.repeat(40), ['assets/shared.js', 'assets/leaf.js'], ['assets/game.js']),
    'assets/shared.js': chunk('assets/shared.js', 's'.repeat(30), ['assets/leaf.js']),
    'assets/leaf.js': chunk('assets/leaf.js', 'l'.repeat(7)),
    'assets/game.js': chunk('assets/game.js', 'g'.repeat(900), ['assets/data.js', 'assets/shared.js'], ['assets/layout.js']),
    'assets/data.js': chunk('assets/data.js', '\u00e9'.repeat(100)),
    'assets/layout.js': chunk('assets/layout.js', 'x'.repeat(50)),
    'index.html': { type: 'asset' as const, fileName: 'index.html', source: '<html>' },
  };

  it('names every script the entry\'s lines load, each after the ones it imports, with its bytes; nothing a later screen asks for', () => {
    const first = firstOf(BUNDLE['assets/entry.js'], BUNDLE);
    // the order is the bundle's own: a file's imports before the file; the entry's, then what it asks for later
    expect(Object.keys(first)).toEqual(['assets/leaf.js', 'assets/shared.js', 'assets/entry.js', 'assets/data.js', 'assets/game.js']);
    // bytes as the file lies on the line, not letters
    expect(first).toEqual({ 'assets/leaf.js': 7, 'assets/shared.js': 30, 'assets/entry.js': 40, 'assets/data.js': 200, 'assets/game.js': 900 });
    expect(() => firstOf(chunk('assets/entry.js', 'e', ['assets/gone.js']), BUNDLE)).toThrow(/assets\/gone\.js/);
  });

  it('types the list into the mark with the page\'s own bytes and the bytes foreseen, and the fill begins at the page\'s share', () => {
    const typed = `<body><div id="${MARK}" aria-hidden="true" ${LIST_WORD}=""><svg></svg><div><i></i></div></div><script type="module" src="./assets/entry.js"></script></body>`;
    const first = { 'assets/entry.js': 40, "it's & more.js": 60 };
    const made = listInto(typed, first, 25);
    const word = new RegExp(` ${LIST_WORD}='([^']*)'`).exec(made)?.[1];
    expect(word, 'the list is typed into the mark').toBeDefined();
    const list = listOf(word!.replace(/&#39;/g, "'").replace(/&amp;/g, '&'));
    expect(list).toEqual({ page: Buffer.byteLength(made), first, beyond: 25 });
    // the page's HTML sets the width the watch sets before any file is told: the standing owed, the share held back
    expect(made).toContain(`<i style="width:${bootShare(list!.page, list!.page + 100 + 25 + list!.page) * 100}%"></i>`);
    // nothing else of the page is touched
    expect(made.replace(/ data-list='[^']*'/, ` ${LIST_WORD}=""`).replace(/<i style="[^"]*">/, '<i>')).toBe(typed);
    // a page with no mark to type it into stops the build; a list with no file too; and bytes that are none
    expect(() => listInto('<body></body>', first, 25)).toThrow();
    expect(() => listInto(typed, {}, 25)).toThrow();
    for (const none of [-1, Number.NaN, undefined]) expect(() => listInto(typed, first, none as number)).toThrow();
  });

  // A FAULT OF THE FIRST REV, found Dec 6, 2026, 8:46 AM MT: a build stopped with "the page's own bytes did not
  // settle". The page says its own bytes and the fill's width is made of them; the width's letters are as many as
  // the number has digits, so for some lists a page of N bytes says a width that makes it N + 1 bytes, and one of
  // N + 1 bytes a width that makes it N: the two chase each other and neither is the page's own. MEASURED on the
  // page below: 607 of 3,000 lists stopped. Which build meets it depends on its files' sizes alone, so every size is asked.
  it('types the list whatever the files\' sizes: the page says its own bytes for every one of 3,000 lists', () => {
    const typed = `<body><div id="${MARK}" aria-hidden="true" ${LIST_WORD}=""><svg></svg><div><i></i></div></div><script type="module" src="./assets/entry.js"></script></body>`;
    const stopped: number[] = [];
    let padded = 0;
    for (let n = 1; n <= 3000; n += 1) {
      const first = { 'assets/entry.js': 40 + n };
      let made: string;
      try { made = listInto(typed, first, 25); } catch { stopped.push(n); continue; }
      const word = new RegExp(` ${LIST_WORD}='([^']*)'`).exec(made)![1]!;
      const list = listOf(word);
      // the page's bytes are its own, the width is the watch's own, and nothing else of the page is touched
      expect(list, `list ${n}`).toEqual({ page: Buffer.byteLength(made), first, beyond: 25 });
      expect(made, `list ${n}`).toContain(`<i style="width:${bootShare(list!.page, list!.page + 40 + n + 25 + list!.page) * 100}%"></i>`);
      expect(made.replace(/ data-list='[^']*'/, ` ${LIST_WORD}=""`).replace(/<i style="[^"]*">/, '<i>'), `list ${n}`).toBe(typed);
      if (word !== word.trimEnd()) padded += 1;
    }
    expect(stopped, 'lists that stopped the build').toEqual([]);
    // the cure is met here: some of these lists are the ones that chased, and they are typed with spaces after them
    expect(padded).toBeGreaterThan(0);
  });

  it('foresees the bytes beyond the list from the kit\'s register: the first screen\'s pictures, each once, by the window that weighs most', () => {
    // the real tree: some row is asked by the first screen as it is named here, and the bytes are the files' own
    const register = json<{ parts: Record<string, { file: string; asked_by?: string[]; window?: string | string[] }> }>('public', 'assets', 'ui', 'kit', 'register.json');
    const rows = Object.values(register.parts).filter((row) => row.asked_by?.includes(FIRST));
    expect(rows.length, `rows of the register asked by "${FIRST}"`).toBeGreaterThan(0);
    const bytes = (file: string): number => statSync(join(ROOT, 'public', 'assets', 'ui', file)).size;
    const windows = [...new Set(rows.flatMap((row) => (row.window === undefined ? [] : [row.window].flat())))];
    expect(windows.length).toBeGreaterThan(1);
    const weights = windows.map((window) => [...new Set(rows.filter((row) => row.window === undefined || [row.window].flat().includes(window)).map((row) => row.file))].reduce((n, file) => n + bytes(file), 0));
    const foreseen = beyondOf(join(ROOT, 'public'));
    expect(foreseen).toBe(Math.max(...weights));
    // a window's own picture is counted for its window alone: less than every row's picture together
    expect(foreseen).toBeLessThan([...new Set(rows.map((row) => row.file))].reduce((n, file) => n + bytes(file), 0));
    expect(foreseen).toBeGreaterThan(0);
  }, READ_MS);
});

describe('the build of a small made page', () => {
  /** The made page: a mark as index.html types it, an entry over a file it imports and one it asks for later, which asks for one more that no first line loads; a kit of one face and three pictures. */
  let MADE = '';
  let BUILT = '';
  let BUILT_TWO = '';
  let KIT = '';
  const typedMark = markOf(text(PAGE))!;
  let page = '';
  beforeAll(async () => {
    // the folder is made as the hook begins and not as the file is read (why: tests/world/sheets/tiles-words.test.ts, WORK)
    MADE = mkdtempSync(join(tmpdir(), 'dusk-knight-boot-list-'));
    BUILT = join(MADE, 'dist');
    BUILT_TWO = join(MADE, 'dist-two');
    KIT = join(MADE, 'public', 'assets', 'ui');
    mkdirSync(join(KIT, 'kit'), { recursive: true });
    mkdirSync(join(KIT, 'fonts'), { recursive: true });
    writeFileSync(join(MADE, PAGE), `<!doctype html><html><head><title>made</title></head><body>${typedMark}<script type="module" src="./main.js"></script></body></html>\n`);
    writeFileSync(join(MADE, 'main.js'), 'import { leaf } from \'./leaf.js\';\ndocument.title = leaf;\nvoid import(\'./game.js\').then((m) => m.run());\n');
    writeFileSync(join(MADE, 'leaf.js'), 'export const leaf = \'the made page\';\n');
    writeFileSync(join(MADE, 'game.js'), 'import { leaf } from \'./leaf.js\';\nexport const run = () => import(\'./layout.js\').then((m) => { document.title = leaf + m.layout; });\n');
    writeFileSync(join(MADE, 'layout.js'), 'export const layout = \'a layout no first line loads\';\n');
    writeFileSync(join(KIT, 'fonts', 'face.ttf'), 'f'.repeat(77));
    writeFileSync(join(KIT, 'kit', 'wide.webp'), 'w'.repeat(500));
    writeFileSync(join(KIT, 'kit', 'tall.webp'), 't'.repeat(300));
    writeFileSync(join(KIT, 'kit', 'both.png'), 'b'.repeat(40));
    writeFileSync(join(KIT, 'kit', 'later.png'), 'l'.repeat(9000));
    writeFileSync(join(KIT, 'kit', 'register.json'), JSON.stringify({ fonts: { display: { file: 'fonts/face.ttf' } }, parts: {
      'art.wide': { file: 'kit/wide.webp', window: 'computer', asked_by: [FIRST, 'main_menu'] },
      'art.tall': { file: 'kit/tall.webp', window: ['upright_phone'], asked_by: [FIRST] },
      'button': { file: 'kit/both.png', asked_by: ['settings', FIRST] },
      'button.down': { file: 'kit/both.png', asked_by: [FIRST] },
      'later': { file: 'kit/later.png', asked_by: ['settings'] },
    } }));
    // The build is the bundler's own, in a process of its own (the runner's NODE_ENV is not a build's), with the plugin as vite.config.ts takes it.
    const script = `const { build } = await import(${JSON.stringify(join(ROOT, 'node_modules', 'vite', 'dist', 'node', 'index.js'))}); const { bootList } = await import(${JSON.stringify(join(ROOT, 'pipeline', 'art', 'boot-list.mjs'))}); await build({ configFile: false, root: ${JSON.stringify(MADE)}, base: './', logLevel: 'error', plugins: [bootList()], build: { outDir: ${JSON.stringify(BUILT)}, emptyOutDir: true } });`;
    const env = { ...process.env };
    delete env.NODE_ENV;
    await run(process.execPath, ['--input-type=module', '-e', script], { cwd: ROOT, env, encoding: 'utf8', maxBuffer: 1 << 24 });
    page = readFileSync(join(BUILT, PAGE), 'utf8');
    // The same made page built with a second page beside it, as the proof build of `npm run packs` has the packs page (src/packs/build/build.mjs: two inputs).
    writeFileSync(join(MADE, 'packs.html'), '<!doctype html><html><head><title>packs</title></head><body><script type="module" src="./packs.js"></script></body></html>\n');
    writeFileSync(join(MADE, 'packs.js'), 'import { leaf } from \'./leaf.js\';\nimport { store } from \'./store.js\';\ndocument.title = leaf + store;\n');
    writeFileSync(join(MADE, 'store.js'), 'export const store = \'a store the packs page alone loads\';\n');
    const two = script.replace(JSON.stringify(BUILT), JSON.stringify(BUILT_TWO)).replace('emptyOutDir: true', `emptyOutDir: true, rollupOptions: { input: { index: ${JSON.stringify(join(MADE, PAGE))}, packs: ${JSON.stringify(join(MADE, 'packs.html'))} } }`);
    expect(two).toContain('rollupOptions');
    expect(two).toContain(JSON.stringify(BUILT_TWO));
    await run(process.execPath, ['--input-type=module', '-e', two], { cwd: ROOT, env, encoding: 'utf8', maxBuffer: 1 << 24 });
  }, BUILD_MS);
  afterAll(() => { if (MADE !== '') rmSync(MADE, { recursive: true, force: true }); });

  it('built with a second page beside it, the list is made for the games page\'s entry and the second page gets none', () => {
    const games = readFileSync(join(BUILT_TWO, PAGE), 'utf8');
    const other = readFileSync(join(BUILT_TWO, 'packs.html'), 'utf8');
    const word = new RegExp(`<div id="${MARK}"[^>]* ${LIST_WORD}='([^']*)'`).exec(games)?.[1];
    expect(word, 'the games page of the build of two carries the list').toBeDefined();
    const list = listOf(word!.replace(/&#39;/g, "'").replace(/&amp;/g, '&'));
    expect(list).not.toBeNull();
    expect(list!.page).toBe(statSync(join(BUILT_TWO, PAGE)).size);
    const names = Object.keys(list!.first);
    const scripts = readdirSync(join(BUILT_TWO, 'assets')).filter((f) => f.endsWith('.js')).map((f) => `assets/${f}`);
    const holding = (words: string): string[] => scripts.filter((f) => readFileSync(join(BUILT_TWO, f), 'utf8').includes(words));
    for (const name of names.filter((n) => n.endsWith('.js'))) expect(list!.first[name], name).toBe(statSync(join(BUILT_TWO, name)).size);
    // the build did hold two entries: the second page names a script of its own that the games page does not
    const scriptsOf = (html: string): string[] => [...html.matchAll(/<script\b[^>]*src="\.\/([^"]+\.js)"/gi)].map((m) => m[1]!);
    expect(scriptsOf(other)).toHaveLength(1);
    expect(scriptsOf(games)).toHaveLength(1);
    expect(scriptsOf(other)[0]).not.toBe(scriptsOf(games)[0]);
    // the games page's entry is in the list, the second page's is not, nor what the second page alone loads
    expect(names).toContain(scriptsOf(games)[0]);
    expect(names).not.toContain(scriptsOf(other)[0]);
    const store = holding('a store the packs page alone loads');
    expect(store.length).toBeGreaterThan(0);
    for (const name of store) expect(names).not.toContain(name);
    // what the games page asks for later is in it; what that one asks for when it runs is not: as in the build of one
    const layout = holding('a layout no first line loads');
    expect(layout).toHaveLength(1);
    expect(names).not.toContain(layout[0]);
    expect(names).toContain('assets/ui/fonts/face.ttf');
    expect(list!.beyond).toBe(540);
    // the second page has no mark and is given no list
    expect(other).not.toContain(LIST_WORD);
    expect(other).not.toContain(`id="${MARK}"`);
  }, READ_MS);

  it('the plugin works at the build alone, and vite.config.ts takes it', () => {
    // not in the dev server and not under the test runner: both serve
    expect(bootList().apply).toBe('build');
    expect(text('vite.config.ts')).toMatch(/plugins: \[[^\]]*\bbootList\(\)[^\]]*\]/);
  });

  it('keeps the mark as it is typed, but for the list and the width the fill begins at', () => {
    const built = markOf(page);
    expect(built).not.toBeNull();
    expect(built!.replace(new RegExp(` ${LIST_WORD}='[^']*'`), ` ${LIST_WORD}=""`).replace(/<i style="[^"]*">/, '<i>')).toBe(typedMark);
  });

  it('carries the list: the page\'s own bytes, each first file by the bytes it has in the build, the face, and the bytes foreseen', () => {
    const word = new RegExp(`<div id="${MARK}"[^>]* ${LIST_WORD}='([^']*)'`).exec(page)?.[1];
    expect(word, 'the built page carries the list').toBeDefined();
    const list = listOf(word!.replace(/&#39;/g, "'").replace(/&amp;/g, '&'));
    expect(list).not.toBeNull();
    expect(list!.page).toBe(statSync(join(BUILT, PAGE)).size);
    const names = Object.keys(list!.first);
    for (const name of names) {
      expect(existsSync(join(BUILT, name)), `${name} is a file of the build`).toBe(true);
      expect(list!.first[name], name).toBe(statSync(join(BUILT, name)).size);
    }
    // every script the page itself names is in it: the entry and each it asks the browser to bring with it
    const own = [...page.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="\.\/([^"]+\.js)"/gi)].map((m) => m[1]!);
    expect(own.length).toBeGreaterThan(0);
    for (const name of own) expect(names, `the list names ${name}`).toContain(name);
    // what the entry asks for later is in it, after the entry; what that one asks for when it runs is not
    const scripts = readdirSync(join(BUILT, 'assets')).filter((f) => f.endsWith('.js')).map((f) => `assets/${f}`);
    const holding = (words: string): string[] => scripts.filter((f) => readFileSync(join(BUILT, f), 'utf8').includes(words));
    const layout = holding('a layout no first line loads');
    expect(layout).toHaveLength(1);
    expect(names).not.toContain(layout[0]);
    expect(names.filter((n) => n.endsWith('.js')).sort()).toEqual(scripts.filter((f) => f !== layout[0]).sort());
    expect(names.filter((n) => n.endsWith('.js')).length).toBeGreaterThan(own.length);
    // the face of the words, which every first screen waits for (src/ui/paint.ts, the kit's `take`): the register's own file
    expect(faceOf(join(MADE, 'public'))).toEqual({ 'assets/ui/fonts/face.ttf': 77 });
    expect(list!.first['assets/ui/fonts/face.ttf']).toBe(77);
    // the bytes foreseen: the computer's art and the picture two rows read, once; not the other window's art, not a later screen's picture
    expect(list!.beyond).toBe(540);
    // the fill begins at the page's own share of the whole: above nothing before any script has come
    const whole = list!.page + names.reduce((n, name) => n + list!.first[name]!, 0) + list!.beyond + list!.page;
    expect(page).toContain(`<i style="width:${bootShare(list!.page, whole) * 100}%"></i>`);
    expect(bootShare(list!.page, whole)).toBeGreaterThan(0);
  }, READ_MS);
});

describe('the plugin at the end of a build of one page and of two (the proof build has the games page and the packs page)', () => {
  /**
   * The plugin's own step when every file is written, asked with a made-up bundle laid in a folder: the files as
   * a bundler writes them, the games page naming its own entry by a script, a kit of one face and one picture.
   * The lead's order of Dec 7, 2026, 4:56 AM MT: `npm run packs` builds index.html and the packs page together,
   * the plugin threw "the build has 2 entries", and the proof build had been red since the plugin came.
   */
  let DIR = '';
  let PUBLIC = '';
  const typedMark = markOf(text(PAGE))!;
  type Made = { type: 'chunk'; fileName: string; code: string; imports: string[]; dynamicImports: string[]; isEntry: boolean } | { type: 'asset'; fileName: string; source: string };
  const chunk = (fileName: string, code: string, imports: string[] = [], dynamicImports: string[] = [], isEntry = false): Made => ({ type: 'chunk', fileName, code, imports, dynamicImports, isEntry });
  const pageOf = (entry: string): string => `<!doctype html><html><head><title>made</title></head><body>${typedMark}<script type="module" crossorigin src="./${entry}"></script></body></html>\n`;
  const ONE: Record<string, Made> = {
    'assets/index.js': chunk('assets/index.js', 'e'.repeat(40), ['assets/shared.js'], ['assets/game.js'], true),
    'assets/shared.js': chunk('assets/shared.js', 's'.repeat(30)),
    'assets/game.js': chunk('assets/game.js', 'g'.repeat(900), ['assets/shared.js']),
    'index.html': { type: 'asset', fileName: 'index.html', source: pageOf('assets/index.js') },
  };
  const PACKS_PAGE = '<!doctype html><html><head><title>packs</title></head><body><script type="module" crossorigin src="./assets/packs.js"></script></body></html>\n';
  const TWO: Record<string, Made> = {
    'assets/packs.js': chunk('assets/packs.js', 'p'.repeat(60), ['assets/shared.js', 'assets/store.js'], [], true),
    ...ONE,
    'assets/store.js': chunk('assets/store.js', 'b'.repeat(700)),
    'packs.html': { type: 'asset', fileName: 'packs.html', source: PACKS_PAGE },
  };
  /** The bundle's files written into a folder of their own, as at the end of a build. */
  const lay = (name: string, bundle: Record<string, Made>): string => {
    const out = join(DIR, name);
    mkdirSync(join(out, 'assets'), { recursive: true });
    for (const file of Object.values(bundle)) writeFileSync(join(out, file.fileName), file.type === 'chunk' ? file.code : file.source);
    return out;
  };
  /** The plugin's step on that folder; gives the games page as it lies after. */
  const end = (out: string, bundle: Record<string, Made>): string => {
    const plugin = bootList() as unknown as { configResolved(config: { publicDir: string }): void; writeBundle(options: { dir?: string }, bundle: Record<string, Made>): void };
    plugin.configResolved({ publicDir: PUBLIC });
    plugin.writeBundle({ dir: out }, bundle);
    return readFileSync(join(out, PAGE), 'utf8');
  };
  /** The games page as the list's own makers make it from its entry: what the build of one page writes. */
  const byTheMakers = (bundle: Record<string, Made>): string => listInto(pageOf('assets/index.js'), { ...firstOf(bundle['assets/index.js'] as never, bundle as never), ...faceOf(PUBLIC) }, beyondOf(PUBLIC));
  const namesOf = (page: string): string[] => {
    const word = new RegExp(`<div id="${MARK}"[^>]* ${LIST_WORD}='([^']*)'`).exec(page)?.[1];
    return Object.keys(listOf(word!.replace(/&#39;/g, "'").replace(/&amp;/g, '&'))!.first);
  };
  beforeAll(() => {
    // the folder is made as the hook begins and not as the file is read (why: tests/world/sheets/tiles-words.test.ts, WORK)
    DIR = mkdtempSync(join(tmpdir(), 'dusk-knight-boot-two-'));
    PUBLIC = join(DIR, 'public');
    mkdirSync(join(PUBLIC, 'assets', 'ui', 'kit'), { recursive: true });
    mkdirSync(join(PUBLIC, 'assets', 'ui', 'fonts'), { recursive: true });
    writeFileSync(join(PUBLIC, 'assets', 'ui', 'fonts', 'face.ttf'), 'f'.repeat(77));
    writeFileSync(join(PUBLIC, 'assets', 'ui', 'kit', 'wide.webp'), 'w'.repeat(500));
    writeFileSync(join(PUBLIC, 'assets', 'ui', 'kit', 'register.json'), JSON.stringify({ fonts: { display: { file: 'fonts/face.ttf' } }, parts: { 'art.wide': { file: 'kit/wide.webp', asked_by: [FIRST] } } }));
  });
  afterAll(() => { if (DIR !== '') rmSync(DIR, { recursive: true, force: true }); });

  it('a build of one page: the page is written as the list\'s makers make it from the one entry, byte for byte', () => {
    const made = end(lay('one', ONE), ONE);
    expect(made).toBe(byTheMakers(ONE));
    expect(namesOf(made)).toEqual(['assets/shared.js', 'assets/index.js', 'assets/game.js', 'assets/ui/fonts/face.ttf']);
  });

  it('a build of two pages: the list is made for the entry index.html names, byte for byte the page of the build of one; the other page is not touched and gets no list', () => {
    const out = lay('two', TWO);
    const made = end(out, TWO);
    expect(made).toBe(byTheMakers(TWO));
    // the games page of the proof build is the games page of the showcase build where its files are the same
    expect(made).toBe(end(lay('one-again', ONE), ONE));
    // nothing of the other page's own is in the list: not its entry, not what its entry alone imports
    expect(namesOf(made)).not.toContain('assets/packs.js');
    expect(namesOf(made)).not.toContain('assets/store.js');
    // the other page lies as the bundler wrote it: it has no mark to fill, so it is given no list
    expect(readFileSync(join(out, 'packs.html'), 'utf8')).toBe(PACKS_PAGE);
  });

  it('whichever entry the bundler names first, the list is the games page\'s', () => {
    const turned = Object.fromEntries(Object.entries(TWO).reverse());
    expect(end(lay('turned', turned), turned)).toBe(byTheMakers(TWO));
  });

  it('stops the build where the page\'s entry cannot be told: no entry, or two entries of which index.html names none', () => {
    const none: Record<string, Made> = { 'assets/shared.js': ONE['assets/shared.js']!, 'index.html': ONE['index.html']! };
    expect(() => end(lay('none', none), none)).toThrow(/0 entries/);
    const lost: Record<string, Made> = { ...TWO, 'index.html': { type: 'asset', fileName: 'index.html', source: pageOf('assets/other.js') } };
    expect(() => end(lay('lost', lost), lost)).toThrow(/index\.html names 0 of/);
    expect(() => { const plugin = bootList() as unknown as { writeBundle(options: { dir?: string }, bundle: Record<string, Made>): void }; plugin.writeBundle({}, ONE); }).toThrow(/no folder/);
  });
});
