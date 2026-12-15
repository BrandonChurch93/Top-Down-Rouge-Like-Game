// THE PLAY PROOF'S REAL-FRAMES LEG SAYS WHAT THE PAGE LAID AND STOPS ON ANOTHER FAMILY (the keeper's row O3484,
// PICK 1676 of Dec 12, 2026, 9:24 PM MT: "a live ride of a touch window is opened as
// tests/doorways/window-opened.mjs opens it (the size in points, the device's scale, touch); the driver and the
// probe print in every log the family and the scale the page laid; a ride whose family is not the named
// window's own stops with a word. A failing test first."; the keeper's pick 2298 of Dec 13, 2026, 1:46 AM MT:
// the play proof's real-frames leg is the capture builder's own piece, outside that row's driver; numbered by him
// O3556 at 2:07 AM MT).
//
// WHY: the leg (tools/playproof.mjs, realFrames) rides the PLAIN address, where the page drops the window's
// name and lays a family by the window's points and its touch alone (the lead's kp110 of Dec 12, 2026). The leg
// has opened its window by points and scale since Dec 5, 2026 (frameWindow), but it never READ what the page
// then laid: its line and its record name the window and not the family, so a leg whose page laid another
// family reads as that window's figures. tools/lib/game-page.mjs holds the reckoning of the window's own family
// (deviceWindow), the reading (laidOf) and the word (NOT_OWN_FAMILY) since the opener's head of this row.
//
// HELD of tools/playproof.mjs:
//  1. frameTouch(window, input): whether the leg's browser gives the page a finger: where the window's device
//     has one, or the input is the finger. For the two pairs the leg rides by itself and under the gate
//     (REAL_FRAMES.pairs) the leg's whole opening (frameWindow and frameTouch) IS what
//     tests/doorways/window-opened.mjs opens (openedAs): the points, the scale, the touch.
//  2. frameLaid(window, input, laid): the words of the leg for what the page laid: how the window was opened,
//     the family and the scale the page laid, the window's own family (the data's, by openedAs). `ok` where the
//     family is the window's own; where it is not, or nothing was read, a `fault` with the word NOT_OWN_FAMILY,
//     both families, and that nothing of the leg is measured.
//  3. framesLine carries those words for every leg; for a leg whose lay was never read it says so. A leg stopped
//     by the fault is red by framesVerdict, never "the known pause", and its line holds no figure of a ride.
//  4. realFrames reads the lay AFTER the page says it is ready and BEFORE the Ride is pressed, and throws the
//     fault there: read in the tool's own text (the function rides a browser, which this list has not; what a
//     real browser lays for the leg is a browser's measure, named in the record of the head).
//  5. framesSite(words, gate): the legs alone (--frames, no --gate) may ride a built site of ANOTHER folder
//     (--site DIR), so a tree laid without a build can be measured on a page built elsewhere; the folder is
//     given back whole, to be named in the line and the record. Refused under --gate and without --frames (every
//     other run rides this tree's own build: the gate's record names the tree's own site), with --fake (that
//     run makes its own site), and for a folder that holds no index.html. With no --site: null, and the run builds and rides its own as before.
//  6. siteSaid(fake, site): the word of the run's OPENING line for the site it rides: this tree's own build,
//     the folder of --site by its whole path with the word that it is not this tree's own build, or the fake
//     page. Found by the browser's ride of Dec 13, 2026, 2:21 AM MT: with --site the opening line still said
//     "the built site (dist/)", and only the last line named the folder truly.
// PICK (the row names "the named window's own" family and no window by a finger that its device has not): the
// pair wide-touch, which no leg rides unless --pairs names it, opens the computer's window with a finger, and
// the window rule lays a touch window as no computer (src/core/window.ts). Such a leg stops with the word like
// any other: this test holds only that the stop is the SAME rule for every pair, and types no family for it.
// TO UNDO: give frameLaid an own family by window AND input, and hold it here.
// No number of the game is typed: the windows are the config's, the shapes the data's.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { openedAs } from '../doorways/window-opened.mjs';
import { NOT_OWN_FAMILY } from '../../tools/lib/game-page.mjs';
import * as playproof from '../../tools/playproof.mjs';

type Spec = { name: string; width: number; height: number; touch: boolean; deviceScale: number };
type Laid = { family: string | null; scale: number | null };
type Context = { viewport: { width: number; height: number }; deviceScaleFactor: number; hasTouch: boolean };
type Said = { own: string; ok: boolean; text: string; fault: string | null };
/** The doors this test asks of the play proof (read through a cast: on the head before the cure they are not there, and each case says so by name). */
const doors = playproof as unknown as {
  framesSite?: (words: Record<string, unknown>, gate: string | null) => string | null;
  siteSaid?: (fake: boolean, site: string | null) => string;
  frameTouch?: (window: Spec, input: string) => boolean;
  frameLaid?: (window: Spec, input: string, laid: Laid | null | undefined) => Said;
};
const door = <K extends keyof typeof doors>(name: K): NonNullable<(typeof doors)[K]> => {
  const found = doors[name];
  if (typeof found !== 'function') throw new Error(`tools/playproof.mjs has no ${name}: that door of the real-frames leg is not built (row O3556)`);
  return found as NonNullable<(typeof doors)[K]>;
};

const { INPUTS, REAL_FRAMES, frameWindow, framesLine, framesVerdict, windowSpecs } = playproof;
const SPECS = windowSpecs() as Spec[];
const own = (name: string) => openedAs(name) as { family: string; context: Context };
/** What a page lays that lays the window's own: the data's family; the scale is a number of the data to be seen in the words, none typed. */
const ownLay = (name: string): Laid => ({ family: own(name).family, scale: own(name).context.deviceScaleFactor });
/** Another window's family: the first of the data's that is not this window's own. */
const otherFamily = (name: string): string => SPECS.map((w) => own(w.name).family).find((f) => f !== own(name).family)!;
const FINGER = 'touch';
const SOURCE = readFileSync(join(import.meta.dirname, '..', '..', 'tools', 'playproof.mjs'), 'utf8');

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on the runner's own limit, and at least 60,000
 * for a test that reads a carried file; tests/capture/time-limits.test.ts): the file loads the tool and reads its text.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

describe('the finger of a leg\'s window', () => {
  it('is the device\'s own, and the input\'s where the input is the finger', () => {
    expect(INPUTS).toContain(FINGER);
    for (const window of SPECS) {
      for (const input of INPUTS) {
        expect(door('frameTouch')(window, input), `${window.name}-${input}`).toBe(own(window.name).context.hasTouch || input === FINGER);
      }
    }
  });

  it('opens the leg\'s own pairs as their devices open them: the points, the scale, the touch of openedAs', () => {
    expect(REAL_FRAMES.pairs.length).toBeGreaterThan(0);
    for (const pair of REAL_FRAMES.pairs) {
      const [name, input] = pair.split('-') as [string, string];
      const window = SPECS.find((w) => w.name === name)!;
      expect({ ...frameWindow(window), hasTouch: door('frameTouch')(window, input) }, pair).toEqual(own(name).context);
    }
  });
});

describe('what a leg says of the window the page laid', () => {
  it('says how it was opened, the family and the scale laid and the window\'s own, and is ok on its own family', () => {
    for (const window of SPECS) {
      for (const input of INPUTS) {
        const laid = ownLay(window.name);
        const said = door('frameLaid')(window, input, laid);
        const opened = frameWindow(window);
        const where = `${window.name}-${input}`;
        expect(said.ok, where).toBe(true);
        expect(said.fault, where).toBeNull();
        expect(said.own, where).toBe(own(window.name).family);
        expect(said.text, where).toContain(`${opened.viewport.width} by ${opened.viewport.height} points at ${opened.deviceScaleFactor} px a point`);
        expect(said.text, where).toContain(door('frameTouch')(window, input) ? ', touch' : ', no touch');
        expect(said.text, where).toContain(`the page laid the family ${laid.family} at scale ${laid.scale}`);
        expect(said.text, where).toContain(`the window's own family is ${own(window.name).family}`);
        expect(said.text, where).not.toContain(NOT_OWN_FAMILY);
      }
    }
  });

  it('gives a fault with the word, both families and that nothing is measured, where the page laid another family', () => {
    for (const window of SPECS) {
      for (const input of INPUTS) {
        const other = otherFamily(window.name);
        expect(other).not.toBe(own(window.name).family);
        const said = door('frameLaid')(window, input, { family: other, scale: ownLay(window.name).scale });
        const where = `${window.name}-${input}`;
        expect(said.ok, where).toBe(false);
        expect(said.text, where).toContain(`the page laid the family ${other} `);
        expect(said.fault, where).toContain(NOT_OWN_FAMILY);
        expect(said.fault, where).toContain(other);
        expect(said.fault, where).toContain(own(window.name).family);
        expect(said.fault, where).toContain('nothing of it is measured');
      }
    }
  });

  it('gives the fault where nothing was read: a page that answers no layout, or no family', () => {
    const window = SPECS[0]!;
    for (const laid of [null, undefined, { family: null, scale: null }]) {
      const said = door('frameLaid')(window, INPUTS[0]!, laid);
      expect(said.ok).toBe(false);
      expect(said.fault).toContain(NOT_OWN_FAMILY);
      expect(said.text).toContain('the page laid the family null at scale null');
    }
  });
});

describe('the leg\'s line and word with the lay', () => {
  const [pair] = REAL_FRAMES.pairs;
  const [name, input] = pair!.split('-') as [string, string];
  const window = SPECS.find((w) => w.name === name)!;
  const base = { pair, input, spanS: REAL_FRAMES.spanS, faults: [] as string[], red: false, known: false };

  it('carries the lay\'s words in the line of a leg that rode', () => {
    const said = door('frameLaid')(window, input, ownLay(name));
    const hz = 1;
    const rode = { ...base, lay: said.text, stallMs: 1, steps: hz, frames: hz, rodeMs: 1, longestMs: 1, overStall: 0, pausedMs: 0, counted: [], unsent: { focusLost: 0, pause: 0 } };
    for (const joins of [true, false]) expect(framesLine(rode, joins)).toContain(said.text);
  });

  it('says of a leg whose lay was never read that it was not read', () => {
    for (const joins of [true, false]) {
      const line = framesLine({ ...base, red: true, faults: ['the plain address did not open'] }, joins);
      expect(line).toContain('what the page laid was NOT READ');
    }
  });

  it('is red, never the known pause, and holds no figure of a ride where the leg stopped on another family', () => {
    const said = door('frameLaid')(window, input, { family: otherFamily(name), scale: ownLay(name).scale });
    const verdict = framesVerdict({ pauses: [], inputs: [], steps: 0, hz: 1, stallMs: 1, others: [said.fault!] });
    expect(verdict.red).toBe(true);
    expect(verdict.known).toBe(false);
    expect(verdict.faults).toContain(said.fault);
    // The fault once: the span's own "saw nothing" is not laid on a leg that is already stopped by a fault.
    expect(verdict.faults).toHaveLength(1);
    for (const joins of [true, false]) {
      const line = framesLine({ ...base, ...verdict, lay: said.text }, joins);
      expect(line).toContain(said.text);
      expect(line).toContain(NOT_OWN_FAMILY);
      expect(line).not.toContain(' frames over ');
      expect(line).not.toContain('GREEN');
      expect(line).not.toContain('the known pause');
    }
  });
});

describe('the built site of the legs alone (--site)', () => {
  const ROOT = join(import.meta.dirname, '..', '..');
  /** A folder of this repo that holds an index.html (the repo's own top: the page's source), and one that holds none. */
  const withIndex = ROOT;
  const without = join(ROOT, 'tests', 'capture');

  it('is none where the word is not given: the run rides its own build', () => {
    expect(door('framesSite')({ frames: true }, null)).toBeNull();
    expect(door('framesSite')({}, 'x')).toBeNull();
  });

  it('gives the folder back whole for the legs alone, a path of the tree made whole from the tree\'s top', () => {
    expect(door('framesSite')({ frames: true, site: withIndex }, null)).toBe(withIndex);
    expect(door('framesSite')({ frames: '2', site: '.' }, null)).toBe(withIndex);
  });

  it('is refused under the gate and without --frames, and for a folder with no index.html, each by name', () => {
    expect(() => door('framesSite')({ frames: true, site: withIndex }, 'x')).toThrow(/--site is for the real-frames legs alone/);
    expect(() => door('framesSite')({ site: withIndex }, null)).toThrow(/--site is for the real-frames legs alone/);
    expect(() => door('framesSite')({ frames: true, fake: true, site: withIndex }, null)).toThrow(/--site is for the real-frames legs alone/);
    expect(() => door('framesSite')({ frames: true, site: without }, null)).toThrow(/holds no index\.html/);
    expect(() => door('framesSite')({ frames: true, site: true }, null)).toThrow(/--site takes a folder/);
  });

  it('is a word the command knows, and the run says the folder in its last line and its record', () => {
    expect(Object.keys(playproof.WORDS)).toContain('site');
    const from = SOURCE.indexOf('if (a.frames && gate === null) {');
    const run = SOURCE.slice(from, SOURCE.indexOf('const results = [];', from));
    expect(from).toBeGreaterThan(-1);
    expect(run).toContain('...(otherSite === null ? {} : { site: otherSite })');
    expect(run).toContain('${otherSite === null ? \'\' : `; THE PAGE RIDDEN IS THE BUILT SITE OF ${otherSite}, not this tree\'s own build`}');
  });
});

describe('the opening line of a run names the site it rides', () => {
  const folder = join(import.meta.dirname, '..', '..');

  it('names the folder of --site whole and that it is not this tree\'s own build, and never dist/ for it', () => {
    const said = door('siteSaid')(false, folder);
    expect(said).toContain(folder);
    expect(said).toContain('not this tree\'s own build');
    expect(said).not.toContain('(dist/)');
  });

  it('names this tree\'s own build where no folder is given, and the fake page where the run makes its own', () => {
    expect(door('siteSaid')(false, null)).toContain('(dist/)');
    expect(door('siteSaid')(true, null)).toContain('FAKE PAGE');
    expect(door('siteSaid')(true, null)).not.toContain('(dist/)');
  });

  it('is the word the run prints: the opening line is made by it alone', () => {
    expect(SOURCE.includes('console.log(`playproof: ${siteSaid(fake, otherSite)}; browser ${launched.version}'), 'the opening line is made by siteSaid').toBe(true);
    expect(SOURCE.includes(": 'the built site (dist/)'}; browser"), 'the opening line still types dist/ for every site').toBe(false);
  });
});

describe('the leg itself (tools/playproof.mjs, realFrames), read in its text', () => {
  const from = SOURCE.indexOf('async function realFrames(');
  const leg = SOURCE.slice(from, SOURCE.indexOf('\nasync function ', from + 1));

  it('reads what the page laid after the page is ready and before the Ride is pressed, and throws the fault there', () => {
    expect(from).toBeGreaterThan(-1);
    const ready = leg.indexOf('window.showcase.ready');
    const read = leg.indexOf('laidOf(page)');
    const said = leg.indexOf('frameLaid(window, input,');
    const thrown = leg.indexOf('throw new Error(lay.fault)');
    const pressed = leg.indexOf('device.press(');
    expect(ready, 'the ready word').toBeGreaterThan(-1);
    expect(read, 'the reading of the lay (laidOf)').toBeGreaterThan(ready);
    expect(said, 'the words of the lay (frameLaid)').toBeGreaterThan(read);
    expect(thrown, 'the stop').toBeGreaterThan(said);
    expect(pressed, 'the press of the Ride').toBeGreaterThan(thrown);
  });

  it('opens its context by frameTouch, the one reckoning of the finger', () => {
    expect(leg).toContain('hasTouch: frameTouch(window, input)');
    expect(leg).not.toContain('hasTouch: window.touch || input === \'touch\'');
  });
});
