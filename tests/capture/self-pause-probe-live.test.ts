// THE PROBE OF THE SELF-PAUSES OPENS EVERY WINDOW BY THE OPENER OF A LIVE RIDE AND KEEPS ITS STAND WATCH (the
// keeper's row O3484: "a live ride of a touch window is opened as tests/doorways/window-opened.mjs opens it (the
// size in points, the device's scale, touch); the driver and the probe print in every log the family and the
// scale the page laid; a ride whose family is not the named window's own stops with a word. A failing test
// first."; the lead's cap102 (4) of Dec 13, 2026, 4:53 AM MT: the probe "opens by openLivePage and prints
// laidLine as the driver does, a failing test first"; the apps builder's YES BY PATH of 4:53 AM MT for the one
// file tests/app/self-pause-probe.mjs).
//
// WHY: the probe (written by floor reader 4, on no path of main until this head) opened each window by its
// pixels at one px a point on an address that names a mode and a window, and read no family: the live page
// drops the window's name and lays a family by the window's points and its touch alone, so its rides of Dec 12,
// 2026, under the names of an iPad and of a phone were rides of the computer's lay (the lead's kp110 (3): no
// ride of the probe is laid under a row of an iPad or a phone until its cure is main).
//
// The probe is a measuring tool: it rides the page in a browser and is run by hand, alone, at the prober's
// word. This file rides no browser and no game; the probe starts both where it is loaded, so this file never
// loads it: it reads the probe's own text. HELD:
//  1. the probe's code opens its windows by openLivePage of tools/lib/game-page.mjs, in one place, handing its
//     own `say` (so the opener's line of what the page laid stands in the probe's log under the probe's name)
//     and its readings as the script laid before the page's own; it opens no context and no address of its
//     own, names no mode in an address, and reads no window as the data opens it by another road;
//  2. where the opener stops (another family, or a page that does not open) the window is not ridden: the
//     probe goes on to the next window and ends with its own exit code 3; the opener's word is not said a
//     second time;
//  3. RIDE is pressed after the opening, never before it;
//  4. the last line of a window says the page's faults and the count of the requests that would have left
//     this machine, both the opener's own lists.
// AND, carried here from tests/app/self-pause-probe.test.ts as floor reader 4 wrote it (76 lines, md5
// 8959a12f8e7a1fe15189b476fb740d07, MEASURED Dec 13, 2026, 4:57 AM MT; that file is on no path of main and not
// in the YES, so its cases ride here until its owner lays it), of floor reader 3's reading of Dec 12, 2026,
// 8:31 PM MT, ruled by the lead's sp2 (3) of 8:37 PM MT:
//  5. a standing tick counts toward the probe's patience only while no hand, no chest and no prompt stands over
//     the ride: the line `const watch = ...` is cut out of the probe's text and tried on made-up rounds of
//     [clock ms, tick, what stands over the ride]; the patience is the probe's own STAND_MS, read from its text;
//  6. the list of screens of a window is given whole.
// NOT HELD HERE (said): what a real browser lays for the probe, and what the probe measures. That is a browser's
// measure on the built page (the record of the head names it).
// No word and no number of the game is typed here.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { at } from '../../tools/lib.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on the runner's own limit, and at least 60,000
 * for a test that reads a carried file; tests/capture/time-limits.test.ts): each case reads the probe's text.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

type Grew = { tick: number | null; at: number };
type Now = { tick: number | null; over: string | null };
type Round = [at: number, tick: number, over: string | null];

/** The probe, from the repo's top. */
const PROBE = 'tests/app/self-pause-probe.mjs';
/** The probe's text, read where a case asks it: on the head before the cure the file is not there, and the case says so. */
function probe(): { text: string; lines: string[]; code: string } {
  if (!existsSync(at(PROBE))) throw new Error(`${PROBE} is not there: the probe is on no path of this tree (row O3484, the probe's half; the lead's cap102 (4))`);
  const text = readFileSync(at(PROBE), 'utf8');
  const lines = text.split('\n');
  // The lines of code alone: a line of a comment may name what the code must not do.
  return { text, lines, code: lines.filter((line) => !/^\s*(\/\/|\/?\*)/.test(line)).join('\n') };
}
/** How often `part` stands in `whole`. */
const count = (whole: string, part: string): number => whole.split(part).length - 1;

describe('the probe of the self-pauses: every window by the opener of a live ride (row O3484, the lead\'s cap102 (4))', () => {
  it('opens its windows by openLivePage, in one place, with its own say and its readings, and by no road of its own', () => {
    const { code } = probe();
    expect(code).toMatch(/import \{[^}]*\bopenLivePage\b[^}]*\} from '\.\.\/\.\.\/tools\/lib\/game-page\.mjs';/);
    expect(count(code, 'openLivePage(')).toBe(1);
    expect(code).toContain('openLivePage(browser, site.url, name, { say, script: readings })');
    // The probe's say puts every line, the opener's too, under the probe's name.
    expect(code).toContain('const say = (s) => console.log(`self-pause-probe: ${s}`);');
    for (const never of ['newContext(', 'newPage(', '.goto(', 'addInitScript(', 'mode=', 'openedAs', 'openGamePage', 'deviceScaleFactor']) expect(code.includes(never), never).toBe(false);
  });

  it('a window the opener stops is not ridden: the probe goes on to the next and ends with its own exit code', () => {
    const { code } = probe();
    expect(code).toMatch(/import \{[^}]*\bNOT_OWN_FAMILY\b[^}]*\} from '\.\.\/\.\.\/tools\/lib\/game-page\.mjs';/);
    const from = code.indexOf('openLivePage(');
    const caught = code.slice(from, code.indexOf('const { page', from));
    expect(caught).toContain('catch (e)');
    expect(caught).toContain('process.exitCode = 3;');
    expect(caught).toContain('continue;');
    // The opener has said its line with the word: the probe says its own NOT RIDDEN only for another fault.
    expect(caught).toContain('if (!why.includes(NOT_OWN_FAMILY)) say(`${name}: NOT RIDDEN: ');
    // What the probe rides and measures is what the opener handed.
    expect(code).toContain('const { page, context, faults, outside, laid } = opened;');
  });

  it('presses RIDE after the opening, never before it', () => {
    const { code } = probe();
    const ride = code.indexOf('window.game.pressControl(\'menu.title.ride\')');
    expect(ride).toBeGreaterThan(-1);
    expect(code.indexOf('openLivePage(')).toBeGreaterThan(-1);
    expect(code.indexOf('openLivePage(')).toBeLessThan(ride);
    expect(count(code, 'pressControl(\'menu.title.ride\')')).toBe(1);
  });

  it('says in a window\'s last line the page\'s faults and the requests that would have left this machine', () => {
    const { lines } = probe();
    const last = lines.filter((line) => line.includes('the screens by the clock'));
    expect(last.length).toBe(1);
    expect(last[0]).toContain('page faults ${faults.length}');
    expect(last[0]).toContain('${outside.length}');
  });
});

describe('the probe of the self-pauses: its stand watch (floor reader 4\'s cases)', () => {
  /** The probe's one watch line and its own patience, from its text. */
  const own = (): { watchLine: string[]; patience: RegExpExecArray | null } => {
    const { text, lines } = probe();
    return { watchLine: lines.filter((line) => line.startsWith('const watch = ')), patience: /const \[STEER_MS, STAND_MS, KEYS\] = \[(\d+), (\d+), /.exec(text) };
  };
  /** The probe's own loop, with the probe's own line: the clock of the round at which the window would be given up. */
  const givenUpAt = (rounds: Round[]): number | null => {
    const { watchLine, patience } = own();
    const watch = new Function(`${watchLine[0]}; return watch;`)() as (grew: Grew, now: Now, at: number) => Grew;
    const standMs = Number(patience?.[2]);
    let grew: Grew = { tick: null, at: 0 };
    for (const [at, tick, over] of rounds) {
      grew = watch(grew, { tick, over }, at);
      if (at - grew.at >= standMs) return at;
    }
    return null;
  };
  const standMs = (): number => Number(own().patience?.[2]);

  it('holds one watch line and its own patience', () => {
    const { watchLine, patience } = own();
    expect(watchLine.length).toBe(1);
    expect(patience).not.toBeNull();
    expect(Number(patience?.[2])).toBeGreaterThan(Number(patience?.[1]));
  });

  it('reads what stands over the ride in each round of the steering, and gives up by the watch alone', () => {
    const { text } = probe();
    expect(text.includes('over: st?.run?.overlay?.kind ?? null')).toBe(true);
    expect(text.includes('grew = watch(grew, now, at);')).toBe(true);
    expect(text.includes('if (now.tick !== grew.tick) grew =')).toBe(false);
  });

  it('never gives up while the tick grows', () => {
    const s = standMs();
    expect(givenUpAt([[s, 10, null], [2 * s, 20, null], [3 * s, 30, null]])).toBeNull();
  });

  it('gives up where the tick stands and nothing stands over the ride', () => {
    const s = standMs();
    expect(givenUpAt([[1, 10, null], [s, 10, null], [s + 1, 10, null], [s + 2, 10, null]])).toBe(s + 1);
  });

  it('never gives up while a hand, a chest or a prompt stands, however long the tick stands', () => {
    const s = standMs();
    expect(givenUpAt([[1, 10, null], [s, 10, 'hand'], [3 * s, 10, 'hand'], [5 * s, 10, 'chest'], [9 * s, 10, 'revive']])).toBeNull();
  });

  it('counts the stand anew from the last round in which one of them stood', () => {
    const s = standMs();
    expect(givenUpAt([[1, 10, null], [2 * s, 10, 'hand'], [3 * s - 1, 10, null], [3 * s, 10, null], [3 * s + 1, 10, null]])).toBe(3 * s);
  });
});

describe('the probe of the self-pauses: its list of screens (floor reader 4\'s case)', () => {
  it('gives the list whole', () => {
    const { lines } = probe();
    const screens = lines.filter((line) => line.trimStart().startsWith('screens: '));
    expect(screens.length).toBe(1);
    expect(screens[0]!.includes('.slice(')).toBe(false);
  });
});
