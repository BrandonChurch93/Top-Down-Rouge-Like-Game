// ROW O3401, ONE RULE ON EVERY ROAD: A LEVEL UP HAND AT REST SHOWS NO PIECE PINNED TO THE CENTRE OF THE TOP STRIP.
// THE RULING (the lead's cap97 of Dec 12, 2026, 8:46 PM MT): "ONE RULE ON EVERY ROAD: a Level Up hand at rest
// shows no piece pinned to the centre of the top strip. kit/addenda/037 rule 7 (l.133): while a hand is open,
// the centre of the top strip (the timer, and a boss's name plate, bar and phase pill when one is up) fades out
// under the heading and returns as the dim lifts. A hand at rest is a hand open. So the driven page, the tool
// that walks the screens, a core of a test and a hand opened from outside show what the live hand shows at
// rest: no timer." The keeper's row (7:50 PM MT): "a driven hand (the tool that walks every screen) draws a
// timer that the game does not."
//
// THE ROADS, READ on main 02dfdff0 (floor reader 3's reading of 8:42 PM MT): every road passes `bound`
// (src/ui/bound.ts; the page calls it at src/app/game.ts with `!core.fixed()`).
//  - THE LIVE HAND: the app says the moment's frame, and the hand's drawer takes the centre away by the frame's
//    light (src/ui/binders/hand-parts.ts, PICK W4): no timer at rest.
//  - A CORE THAT SAYS NO FRAME (the driven page's, `handMoment: false`; a core of a test, told nothing): the
//    drawer gave the hand "at rest as laid", with the clock its file holds.
//    tests/capture/driven-hand-strip.test.ts holds the driven page's; this file holds the core told nothing.
//  - A HAND OPENED FROM OUTSIDE at a fixed moment (window.showcase.openScreen, as tools/walk.mjs opens every
//    still): no ride, no binder; `bound` gave the file as it stands, with the clock.
//
// THE SCREENS HELD on the outside road are the screens of the hand's own binder (src/ui/binders/level_up.ts
// `screens`): the hand, and the Banish prompt, which "stands over the hand the player holds"
// (tests/ui/level-banish-hand.test.ts).
//
// HELD HERE, on the page's core, at each window of config/showcase.json:
//  - OUTSIDE: for every moment of those screens the window's family has a layout of, at every Text size that
//    has a file, laid as the page lays it: no piece of the centre is drawn; every other pinned piece is drawn as
//    its file has it (Health, gold, kills and Pause stay); the carried file is not changed;
//  - OUTSIDE, THE REST IS THE LIVE HAND'S: the words LEVEL UP and the pinned pieces of the hand opened from
//    outside are those the hand's drawer makes of the same file by the frame the live page's core says at its
//    hand's rest;
//  - A CORE TOLD NOTHING, ridden by the rules to its first hand: no piece of the centre is drawn, and what stays
//    is what stays under the live hand at rest;
//  - the test is no empty one: the moments are found, and the files of at least one window hold a centre;
//  - NO ROAD THAT DRAWS GOES AROUND `bound` (the lead's cap98 of Dec 12, 2026, 8:58 PM MT: "the rule lives in
//    src/ui/bound.ts, where every road that draws goes through. ONE TERM, in the same head: one clause in one
//    of your two files that fails if a road that draws calls handParts around bound (a read of the sources for
//    a bare call outside bound.ts and the tests is enough)"). READ of every source of src/, its comments taken
//    out: `handParts` is called by the hand's binder alone (and stands in its own file); the binders' list is
//    read by src/ui/bound.ts alone; and no source takes the hand's binder by name (`bind`, or `handFits`, its
//    door "for the tests and the measures") from the binder's file. SEEN FAILING ONCE, each of the three, on a
//    scratch file of src/capture/ laid and taken out again (said in the commit of the cure).
// No number of the game is typed: the windows are the showcase's, the screens the binder's, the moments and the
// Text sizes the layouts', the hands of the rides are reached by the rules.
import '../ui/fit/limit-loop';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { handHeading, handParts } from '../../src/ui/binders/hand-parts';
import { screens as HAND_SCREENS } from '../../src/ui/binders/level_up';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { HAND_STANDARD } from '../../src/ui/flow';
import { layoutMoments } from '../../src/ui/layouts';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { SEED, WINDOW_NAMES, layoutFile, stepTo, windowOf } from '../app/helpers';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop, none
 * on the runner's own limit; tests/capture/time-limits.test.ts holds the folder to this one form). The first
 * import (tests/ui/fit/limit-loop) gave the tests the same least and the hooks none.
 */
const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

const RIDE = 'menu.title.ride';
/** The pin of a piece of the top strip's centre (src/ui/window-rule.ts `PINS`; src/ui/binders/hand-parts.ts `CENTRE_PIN`). */
const CENTRE_PIN = 'top';
/** The windows of the showcase: its entries that are windows (the list holds a note beside them; tests/app/banner-grounds.test.ts). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

const names = (elements: readonly LayoutElement[]): string[] => elements.map((el) => el.name ?? '');
const pinned = (elements: readonly LayoutElement[]): LayoutElement[] => elements.filter((el) => el.pin !== undefined);
const centre = (elements: readonly LayoutElement[]): LayoutElement[] => elements.filter((el) => el.hidden !== true && el.pin === CENTRE_PIN);
const stays = (elements: readonly LayoutElement[]): LayoutElement[] => elements.filter((el) => el.hidden !== true && el.pin !== undefined && el.pin !== CENTRE_PIN);
/** The file of a moment at a Text size, or null where the family has none at that size. */
const fileOf = (id: string, moment: string, family: string, scale: number): LayoutFile | null => { try { return layoutFile(id, moment, family, scale); } catch { return null; } };
/** The moments of a screen the family has a layout of (src/ui/layouts.ts `layoutMoments`: "<screen>/<moment>"). */
const momentsOf = (id: string, family: string): string[] => layoutMoments(family as Family).filter((m) => m.startsWith(`${id}/`)).map((m) => m.slice(id.length + 1));
/** A fixed moment of a core as the page lays it (src/app/game.ts: `bound(screen.id, whole, state, facts, !core.fixed(), sibling, core.view(), ...)`). */
function laidFixed(core: Core, id: string, moment: string, file: LayoutFile, family: string, scale: number): LayoutElement[] {
  expect(core.fixed(), `${id} ${moment}: opened from outside`).toBe(true);
  return bound(id, file, core.state(), core.ui(), !core.fixed(), (other) => fileOf(id, other, family, scale), core.view()).elements;
}
/** The screen of a core on a ride as its binder lays it, from the carried file of its window and Text size (tests/capture/driven-hand-strip.test.ts `laid`). */
function laidRide(core: Core): LayoutElement[] {
  const screen = core.screen();
  const family = core.layout().family;
  const scale = textScales().find((s) => pctOf(s) === core.store.textSizePct()) ?? textScales()[0]!;
  const file = layoutFile(screen.id, screen.moment ?? screen.id, family, scale);
  return bound(screen.id, file, core.state(), core.ui(), !core.fixed(), (moment) => fileOf(screen.id, moment, family, scale), core.view()).elements;
}
/** The live page's core (`handMoment: true`, src/app/game.ts), ridden to its first hand and stepped to the hand's rest. */
function liveAtRest(window: string): Core {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
  core.act(RIDE);
  stepTo(core, HAND_STANDARD.id);
  while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
  return core;
}

describe('one rule on every road: a Level Up hand at rest shows no piece pinned to the centre of the top strip (row O3401; kit/addenda/037, rule 7)', () => {
  /** The pieces of the centre the files hold, over all the windows: the last cell reads that the test was of something. */
  let held = 0;
  for (const window of WINDOWS) {
    it(`${window}, opened from outside: no moment of the hand or of its Banish prompt draws a piece of the centre of the top strip; what else is pinned stays as its file has it`, () => {
      const core = createCore({ window: windowOf(window), seed: SEED, handMoment: false });
      const family = core.layout().family;
      const drawn: string[] = [];
      for (const id of HAND_SCREENS) {
        const moments = momentsOf(id, family);
        expect(moments.length, `${id}: the family has moments of it: the test is no empty one`).toBeGreaterThan(0);
        let read = 0;
        for (const moment of moments) {
          core.openScreen(id, moment);
          expect(core.screen(), moment).toMatchObject({ id, moment });
          for (const scale of textScales()) {
            const file = fileOf(id, moment, family, scale);
            if (file === null) continue;
            read += 1;
            held += file.elements.filter((el) => el.pin === CENTRE_PIN).length;
            const carried = structuredClone(file);
            const laid = laidFixed(core, id, moment, file, family, scale);
            for (const name of names(centre(laid))) drawn.push(`${id} ${moment} at ${scale}: ${name}`);
            expect(stays(laid), `${id} ${moment} at ${scale}: what else is pinned`).toEqual(stays(file.elements));
            expect(file, `${id} ${moment} at ${scale}: the carried file is not changed`).toEqual(carried);
          }
        }
        expect(read, `${id}: files were read`).toBeGreaterThan(0);
      }
      expect(drawn, 'the pieces of the centre drawn under a hand opened from outside').toEqual([]);
    });
  }

  it('opened from outside, the rest is the live hand\'s: the words LEVEL UP and the pinned pieces are those the hand\'s drawer makes of the same file by the frame the live core says at its hand\'s rest', () => {
    for (const window of WINDOWS) {
      const rest = liveAtRest(window).ui().handMoment!;
      expect(rest.name, `${window}: the live hand at rest`).toBe('rest');
      const core = createCore({ window: windowOf(window), seed: SEED, handMoment: false });
      const family = core.layout().family;
      core.openScreen(HAND_STANDARD.id, HAND_STANDARD.moment);
      for (const scale of textScales()) {
        const file = fileOf(HAND_STANDARD.id, HAND_STANDARD.moment, family, scale);
        if (file === null) continue;
        const laid = laidFixed(core, HAND_STANDARD.id, HAND_STANDARD.moment, file, family, scale);
        const said = handParts(structuredClone(file.elements), rest.parts, false, rest);
        expect(handHeading(file.elements).length, `${window} at ${scale}: the file holds the words`).toBeGreaterThan(0);
        expect(handHeading(laid), `${window} at ${scale}: the words`).toEqual(handHeading(said));
        expect(pinned(laid), `${window} at ${scale}: the pinned pieces`).toEqual(pinned(said));
      }
    }
  });

  it('a core told nothing of the moment (a core of a test), ridden to its first hand, draws no piece of the centre, and what stays is what stays under the live hand at rest', () => {
    for (const window of WINDOWS) {
      const bare = createCore({ window: windowOf(window), seed: SEED });
      bare.act(RIDE);
      stepTo(bare, HAND_STANDARD.id);
      expect(bare.ui().handMoment ?? null, `${window}: the core says no frame of the moment`).toBeNull();
      const bareLaid = laidRide(bare);
      const liveLaid = laidRide(liveAtRest(window));
      expect(names(centre(liveLaid)), `${window}: the live hand at rest draws no piece of the centre (rule 7)`).toEqual([]);
      expect(names(centre(bareLaid)), `${window}: the hand of the core told nothing draws no piece of the centre`).toEqual([]);
      expect(stays(bareLaid), `${window}: what stays is drawn as under the live hand at rest`).toEqual(stays(liveLaid));
    }
  });

  it('the files hold a centre of the top strip in at least one window: the cells above were of something', () => {
    expect(held).toBeGreaterThan(0);
  });

  it('no road that draws goes around bound: handParts is called by the hand\'s binder alone, the binders\' list is read by bound alone, and no source takes the hand\'s binder by name', () => {
    const SRC = join(import.meta.dirname, '..', '..', 'src');
    /** The hand's drawer, the hand's binder, and the one door of every binder, as the sources name them. */
    const DRAWER = 'ui/binders/hand-parts.ts';
    const BINDER = 'ui/binders/level_up.ts';
    const DOOR = 'ui/bound.ts';
    const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).map((name) => name.split('\\').join('/')).filter((name) => name.endsWith('.ts')).sort();
    /** A source with its comments taken out (a block, then the rest of a line; a `//` after a colon is an address, kept). */
    const code = (name: string): string => readFileSync(join(SRC, name), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    const faults: string[] = [];
    let calls = 0;
    let doors = 0;
    for (const name of files) {
      const text = code(name);
      if (/\bhandParts\s*\(/.test(text)) {
        if (name === DRAWER || name === BINDER) calls += 1;
        else faults.push(`${name} calls handParts: a hand is drawn by the hand's binder alone, through bound`);
      }
      if (/\bBINDERS\b/.test(text)) {
        if (name === DOOR) doors += 1;
        else faults.push(`${name} reads the binders' list: a binder is called by bound alone`);
      }
      if (name === BINDER) continue;
      for (const taken of text.matchAll(/import\s+(?:type\s+)?(\*\s+as\s+\w+|\{[^}]*\})\s+from\s+'([^']*)'/g)) {
        const from = taken[2]!;
        if (!(from.endsWith('binders/level_up') || (name.startsWith('ui/binders/') && from.endsWith('/level_up')))) continue;
        const what = taken[1]!;
        const named = what.startsWith('*') ? ['*'] : what.slice(1, -1).split(',').map((part) => part.trim().split(/\s+as\s+/)[0]!.replace(/^type\s+/, '')).filter((part) => part !== '');
        for (const part of named) if (part === '*' || part === 'bind' || part === 'handFits') faults.push(`${name} takes ${part} of the hand's binder: the page binds by bound`);
      }
    }
    expect(faults).toEqual([]);
    // The read was of something: the drawer's own file and the binder's call were found, and the door holds the list.
    expect([calls, doors]).toEqual([[DRAWER, BINDER].length, [DOOR].length]);
  });
});
