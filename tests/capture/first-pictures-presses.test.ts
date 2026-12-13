// EACH OF THE DEVICE'S OWN PRESSES OF THE FIRST-PICTURES CHECK RIDES IN A WINDOW THAT HAS ITS DEVICE, THE NAMED
// WINDOW FIRST (the keeper's row O3696 of Dec 13, 2026, 9:09 AM MT; his yes on my read and pick, 9:55 AM MT).
//
// THE FIND (floor reader 5, Dec 13, 2026, 9:06 AM MT, seen beside row O3688; MEASURED in the two prints of
// 8:58 to 9:01 AM MT): tests/capture/first-pictures-page-check.mjs pressed by the mouse in the window NAMED, a
// window of a finger too, and by a finger in the config's FIRST window that takes one whatever was named. With
// the upright phone named its print said "the mouse ... in the window phoneUpright" and "a finger ... in the
// window ipad": the leg proved the press of a device the phone does not have, and nothing of a finger on it.
//
// HELD, for EVERY window of config/showcase.json as the named one, found by the config and by no name:
//   - no press rides in a window that lacks its device: the mouse's in a window that takes no finger, the
//     finger's in a window that takes one (the plan's reference shapes, by windowsAsked of tools/lib/game-page.mjs);
//   - the named window's own device presses IN the named window;
//   - where the config holds windows of both kinds, a leg carries both presses, the mouse's first;
//   - on made lists: a list of one kind alone gives that kind's press alone, in the named window;
//   - the check asks this function and types no choice of its own (read in its text, by pattern).
// NOT HELD HERE (said): what a real browser does under either press (the check itself, ridden on the built
// page: node tests/capture/first-pictures-page-check.mjs --window <name>).
// No number of the game is typed: the limit is the test's own.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { at } from '../../tools/lib.mjs';
import { windowsAsked } from '../../tools/lib/game-page.mjs';
import { pressesOf } from './first-pictures-presses.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: it reads the config and one check's text (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000
 * for such a test, none on the runner's own limit; tests/capture/time-limits.test.ts).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

type Window = { name: string; touch?: boolean };
type Press = { device: string; window: Window };
const MOUSE = 'the mouse';
const FINGER = 'a finger';
const all = windowsAsked(null) as Window[];
const takesFinger = (w: Window): boolean => w.touch === true;
const presses = (named: Window, list: Window[] = all): Press[] => pressesOf(named, list) as Press[];

describe('the windows the device\'s own presses of the first-pictures check ride in', () => {
  it('reads a config that holds windows of both kinds, so both halves below are ridden', () => {
    expect(all.filter(takesFinger).length).toBeGreaterThan(0);
    expect(all.filter((w) => !takesFinger(w)).length).toBeGreaterThan(0);
  });

  it('lets no press ride in a window that lacks its device, whichever window of the config is named', () => {
    for (const named of all) {
      for (const press of presses(named)) {
        expect([MOUSE, FINGER], `${named.name} named`).toContain(press.device);
        expect(takesFinger(press.window), `${named.name} named: ${press.device} in the window ${press.window.name}`).toBe(press.device === FINGER);
      }
    }
  });

  it('presses in the named window by the named window\'s own device', () => {
    for (const named of all) {
      const own = takesFinger(named) ? FINGER : MOUSE;
      expect(presses(named).filter((p) => p.device === own).map((p) => p.window.name), `${named.name} named, ${own}`).toEqual([named.name]);
    }
  });

  it('carries both presses in every leg, the mouse\'s first, the other device\'s in the config\'s first window that has it', () => {
    const firstOf = (finger: boolean): string => all.find((w) => takesFinger(w) === finger)!.name;
    for (const named of all) {
      const got = presses(named);
      expect(got.map((p) => p.device), `${named.name} named`).toEqual([MOUSE, FINGER]);
      const want = takesFinger(named) ? [firstOf(false), named.name] : [named.name, firstOf(true)];
      expect(got.map((p) => p.window.name), `${named.name} named`).toEqual(want);
    }
  });

  it('gives one kind\'s press alone, in the named window, where the list holds windows of one kind alone', () => {
    const fingers = all.filter(takesFinger);
    const others = all.filter((w) => !takesFinger(w));
    for (const named of fingers) expect(presses(named, fingers)).toEqual([{ device: FINGER, window: named }]);
    for (const named of others) expect(presses(named, others)).toEqual([{ device: MOUSE, window: named }]);
  });
});

describe('the first-pictures check itself', () => {
  const text = readFileSync(at('tests/capture/first-pictures-page-check.mjs'), 'utf8');
  it('asks this function for its presses and types no choice of a window by its touch', () => {
    expect(text).toMatch(/import \{ pressesOf \} from '\.\/first-pictures-presses\.mjs';/);
    expect(text).toMatch(/pressesOf\(window, all\)/);
    expect(text).not.toMatch(/\.touch\b/);
  });
});
