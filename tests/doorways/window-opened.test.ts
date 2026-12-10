// A PLAYED CHECK OF THIS FOLDER OPENS A JUDGED WINDOW AS ITS DEVICE OPENS IT (row O2087 of the keeper's list;
// the lead's pr17 of Dec 9, 2026, 10:00 PM MT, RULE 24: my file, my pick).
// WHY: the page lays a family by the window rule (game-plan/LEAD-RULINGS.md LR515), which reads the window in
// POINTS and whether it is touched. A check that opens a phone's window by its pixels, one px a point and no
// touch, at the address alone, is given the computer's family in a window of that size (MEASURED: the header
// of tests/doorways/window-opened.mjs), and its rows for the iPad and the phones prove nothing of them.
// HELD HERE: `openedAs` opens every judged window at its own px and by its own family's shape; each played
// check of this folder that opens the judged windows AT THE ADDRESS ALONE takes its context from `openedAs` and
// types no context of the window's px itself; every one of them, and every one that rides the DRIVEN drive
// (which lays the window by its name: its family, its px a point and its touch are the reference window's,
// src/capture/frame-interface.ts `namedWindow`, whatever the browser's window is), says the family the page
// lays; and no check of this folder that rides the judged windows is left off the list below. No number of
// the game is typed here.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { familyLine, openedAs } from './window-opened.mjs';

const HERE = __dirname;
const read = (file: string): string => readFileSync(resolve(HERE, file), 'utf8');
const json = <T>(path: string): T => JSON.parse(readFileSync(resolve(HERE, '../..', path), 'utf8')) as T;

interface Win { width: number; height: number }
interface Shape { pt?: number[]; px_per_pt?: number; touch?: boolean }

/** The judged windows, by the window rule's own file. */
const WINDOWS = Object.entries(json<{ windows: Record<string, Win | string> }>('config/showcase.json').windows)
  .filter((entry): entry is [string, Win] => typeof entry[1] === 'object');
const SHAPES = json<{ shapes: Record<string, Shape> }>('src/data/ui/rules.json').shapes;

/**
 * The played checks of this folder that open the judged windows of the window rule, a window at a time.
 * `alone`: the page at its address alone, as a person opens it (the family is the window rule's own reading).
 * `driven`: the driven drive, which lays the family by the window's name.
 */
const CHECKS: Record<string, 'alone' | 'driven'> = {
  'stand-in-check.mjs': 'alone',
  'ride-first-measure.mjs': 'alone',
  'self-pause-probe.mjs': 'alone',
  'hand-paint-check.mjs': 'driven',
  'picture-memory-check.mjs': 'driven',
};

/** A context typed from a window's px: `viewport: { width: win.width, height: win.height }`, whatever the window is called. */
const BY_PIXELS = /viewport:\s*\{\s*width:\s*\w+\.width,\s*height:\s*\w+\.height\s*\}/;
/** Reads the judged windows of the window rule, to ride them a window at a time. */
const RIDES_THE_WINDOWS = /Object\.entries\(\s*(?:cfg|config\(\))\.windows\s*\)\s*\.filter\(/;

describe('a judged window is opened as its device opens it', () => {
  it('opens every judged window at the window\'s own px, by the shape of its own family', () => {
    expect(WINDOWS.length).toBeGreaterThan(1);
    const families = new Set<string>();
    for (const [name, win] of WINDOWS) {
      const { family, context } = openedAs(name);
      const shape = SHAPES[family];
      expect(shape, `${name}: the family ${family} is a shape of the rules`).toBeDefined();
      expect(context.viewport.width * context.deviceScaleFactor, `${name}: its width in px`).toBe(win.width);
      expect(context.viewport.height * context.deviceScaleFactor, `${name}: its height in px`).toBe(win.height);
      expect([context.viewport.width, context.viewport.height], `${name}: its points`).toEqual(shape.pt);
      expect(context.deviceScaleFactor, `${name}: its px a point`).toBe(shape.px_per_pt);
      expect(context.hasTouch, `${name}: whether it is touched`).toBe(shape.touch === true);
      families.add(family);
    }
    expect(families.size, 'no two judged windows are one family').toBe(WINDOWS.length);
  });

  it('says the family the page lays beside the window\'s own, and is red where they differ', () => {
    for (const [name] of WINDOWS) {
      const { family } = openedAs(name);
      const other = WINDOWS.map(([n]) => openedAs(n).family).find((f) => f !== family)!;
      expect(familyLine(name, family).ok, name).toBe(true);
      expect(familyLine(name, other).ok, `${name}, laid as ${other}`).toBe(false);
      expect(familyLine(name, null).ok, `${name}, nothing laid`).toBe(false);
      expect(familyLine(name, other).text).toContain(family);
      expect(familyLine(name, other).text).toContain(other);
    }
  });

  for (const [file, drive] of Object.entries(CHECKS)) {
    if (drive === 'alone') it(`${file} (${drive}) takes its context from openedAs and types none from a window's px`, () => {
      const text = read(file);
      expect(text, 'it takes the opening from this folder\'s one place').toMatch(/import \{[^}]*\bopenedAs\b[^}]*\} from '\.\/window-opened\.mjs';/);
      expect(text, 'a context is made of what openedAs answers').toMatch(/newContext\(\s*(?:\{\s*\.\.\.)?\w*(?:openedAs\(\w+\)|opened|device)\.context/);
      const typed = text.split('\n').filter((line) => BY_PIXELS.test(line) && !/\bnot a judged window\b/.test(line));
      expect(typed, 'no context of a judged window typed from its px').toEqual([]);
    });

    it(`${file} (${drive}) says the family the page lays`, () => {
      const text = read(file);
      expect(text).toMatch(/import \{[^}]*\bfamilyLine\b[^}]*\} from '\.\/window-opened\.mjs';/);
      expect(text, 'the family is read from the page').toMatch(/layout\(\)\.family/);
      expect(text, 'and said by the one line').toMatch(/familyLine\(/);
    });
  }

  it('leaves no check of this folder that rides the judged windows off the list', () => {
    const riders = readdirSync(HERE)
      .filter((file) => file.endsWith('.mjs'))
      .filter((file) => { const text = read(file); return RIDES_THE_WINDOWS.test(text) && /newContext\(/.test(text); });
    expect(riders.sort()).toEqual(Object.keys(CHECKS).sort());
  });
});
