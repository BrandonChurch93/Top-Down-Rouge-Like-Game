// THE CHECKS OF THIS UNIT OPEN NO WINDOW BY ITS PIXELS BUT TO SET IT AGAINST THE ONE OPENER (the keeper's row
// O3688 of Dec 13, 2026, 8:48 AM MT, the sixth path of his row O3656; found by the sweep of the lead's cap103
// (2) of Dec 13, 2026, 6:48 AM MT: "every tool, test and script that opens a browser window ... how it opens
// and on which address").
//
// WHY (the lead's kp110 of Dec 12, 2026, 9:33 PM MT; tests/capture/live-window.test.ts, row O3484): on the
// PLAIN address the page drops the window's name and lays a family by the window's points and its touch alone.
// A window opened by its pixels at one px a point is laid as the COMPUTER whatever its name, so what a check so
// opened measures "in the window NAME" is the computer's lay in a window of that many pixels. The one opener
// of the plain address is openLivePage of tools/lib/game-page.mjs (the size in points, the device's scale,
// touch; it says what the page laid and stops on another family); the driven page is openGamePage's.
// THE FIND: tests/capture/first-pictures-page-check.mjs, the sight of row O3077 in a real browser, typed a
// context of its own for the plain address (its `plainPage`): the window's pixels at one px a point, no touch.
//
// HELD, by the text of every check of this folder (the files .mjs, run by hand with a real browser), found by
// pattern and by no name, so that a check that comes in later is held to it without a word taught:
//   a check whose code types a browser's context OF A WINDOW'S PIXELS AT ONE PX A POINT
//   (`viewport: { width: W.width, height: W.height }` with `deviceScaleFactor: 1`) opens by the one opener
//   too: its code calls openLivePage. So it sets the opening by pixels AGAINST the opener's, as the measure of
//   the pairs does (tests/capture/live-pairs.mjs, row O3482) and the control of
//   tests/capture/live-window-page-check.mjs. A check that only opens so is red, on the plain address and on
//   a driven one alike: a check of this folder that wants the driven page asks openGamePage for it.
// NOT HELD HERE (said): that a check which calls the opener somewhere uses its page by pixels only as the
// other side of a measure (the eye's); a context typed in a helper of another folder, or in another form than
// the one above (a size typed as numbers is a dev page's and no window's); what a real browser lays in the
// opener's context (a page's measure, ridden on the built page: node tests/capture/first-pictures-page-check.mjs
// and node tests/capture/live-window-page-check.mjs).
// No number of the game is typed: the limit is the test's own.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { at } from '../../tools/lib.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: it reads every check of its folder (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for
 * such a test, none on the runner's own limit; tests/capture/time-limits.test.ts).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

/** This folder, from the repo's root, and what ends the name of a check run by hand. */
const FOLDER = 'tests/capture';
const CHECK_FILE = '.mjs';

/** A text's code: its lines but those that are a comment whole (`//`, or a line of a block comment). */
const code = (text: string): string => text.split('\n').filter((line) => !/^\s*(\/\/|\/\*|\*)/.test(line)).join('\n');
/** A context's size typed as a window's own pixels: the width and the height of one and the same name. */
const A_WINDOWS_PIXELS = /viewport:\s*\{\s*width:\s*([A-Za-z_$][\w$]*)\.width\s*,\s*height:\s*\1\.height\s*\}/;
/** One px a point, typed: the number one and nothing after it. */
const ONE_PX_A_POINT = /deviceScaleFactor:\s*1(?![\w.])/;
/** A call of the one opener of the plain address: its name with the bracket at once after it. */
const THE_OPENER = /\bopenLivePage\(/;
/** Whether a text's code types a context of a window's pixels at one px a point. */
const byPixels = (text: string): boolean => A_WINDOWS_PIXELS.test(code(text)) && ONE_PX_A_POINT.test(code(text));
/** Whether a text's code opens by the one opener. */
const byTheOpener = (text: string): boolean => THE_OPENER.test(code(text));

/** Every check of the folder, at any depth, from the repo's root, in one order. */
function checks(): string[] {
  return (readdirSync(at(FOLDER), { recursive: true }) as string[])
    .map((f) => join(FOLDER, f).split('\\').join('/'))
    .filter((f) => f.endsWith(CHECK_FILE))
    .sort();
}
const text = (path: string): string => readFileSync(at(path), 'utf8');

describe('the checks of this unit', () => {
  /** A made line of a check, of its parts, as the folder's checks write it. */
  const context = (size: string, scale: string): string => `  const context = await browser.newContext({ viewport: ${size}, deviceScaleFactor: ${scale}, colorScheme: 'dark' });`;
  const ofAWindow = '{ width: window.width, height: window.height }';
  const opener = 'openLivePage';

  it('are read by patterns that find a context of a window\'s pixels at one px a point where one is typed, and nowhere else', () => {
    expect(byPixels(context(ofAWindow, '1'))).toBe(true);
    expect(byPixels(context('{ width: where.width, height: where.height }', '1'))).toBe(true);
    // Over two lines, as the opener of the driven page writes it.
    expect(byPixels(`const context = await browser.newContext({\n    viewport: ${ofAWindow}, deviceScaleFactor: 1, hasTouch: false,\n  });`)).toBe(true);
    // Not a window's pixels: two names, or a size the opener hands.
    expect(byPixels(context('{ width: window.width, height: other.height }', '1'))).toBe(false);
    expect(byPixels('const context = await browser.newContext({ ...own.context, colorScheme: \'dark\' });')).toBe(false);
    // Not one px a point: the device's scale by a name, or another number that begins with a one.
    expect(byPixels(context(ofAWindow, 'shape.px_per_pt'))).toBe(false);
    for (const other of ['1.5', '10', '1e1']) expect(byPixels(context(ofAWindow, other)), other).toBe(false);
    // Not in a comment.
    expect(byPixels(`// ${context(ofAWindow, '1')}`)).toBe(false);
    expect(byPixels(`/**\n * ${context(ofAWindow, '1')}\n */`)).toBe(false);
  });

  it('are read by a pattern that finds a call of the one opener in the code, and none in a comment or in a word about it', () => {
    expect(byTheOpener(`  const opened = await ${opener}(browser, baseUrl, window.name, { say });`)).toBe(true);
    expect(byTheOpener(`// ${opener}(browser, baseUrl, window.name)`)).toBe(false);
    expect(byTheOpener(`import { ${opener} } from '../../tools/lib/game-page.mjs';`)).toBe(false);
    expect(byTheOpener(`const said = 'by ${opener} (tools/lib/game-page.mjs)';`)).toBe(false);
    // Another name that ends on the opener's.
    expect(byTheOpener(`  const opened = await not_${opener}(browser);`)).toBe(false);
  });

  it('open no window by its pixels but to set it against the one opener: a check that types a context of a window\'s pixels at one px a point calls openLivePage too', () => {
    const all = checks();
    expect(all.length).toBeGreaterThan(0);
    const typed = all.filter((path) => byPixels(text(path)));
    // The measure of the pairs and the opener's control stand so: the pattern finds them.
    expect(typed.length).toBeGreaterThan(0);
    expect(typed.filter((path) => !byTheOpener(text(path)))).toEqual([]);
  });
});
