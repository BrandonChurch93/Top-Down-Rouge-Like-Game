// AN ARROW THAT A ROW HOLDS PLAYS THAT ROW, BEFORE THE FOCUS: THE KEYS' HALF (floor reader 7's fault 43 of
// Dec 11, 2026, the keeper's row O3135; the lead's ruling fr7zf of Dec 11, 2026, 7:33 AM MT: "ONE RULE FOR
// EVERY KEY A SLOT MAY TAKE: a key that a row holds plays that row on the screens where that row is read,
// before the screens own use of that key, be it Confirm for Space or the focus for an arrow. Elsewhere the key
// does what it did. Tab and Shift+Tab always move the focus and Enter always confirms, so no player is shut
// out. The lenders pick of Dec 10 falls for the arrows and holds for Enter and Tab").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On Remap keys he picks the slot of Reroll and presses the Up
// arrow: the prompt takes it and the slot's cap shows the arrow. On the next hand he presses Up: the focus
// moves and nothing is rerolled. MEASURED Dec 11, 2026, 7:30 AM MT under Node, the window wide, on 9f8f9618
// (a scratch walk in no sha): the row reads the arrow, the Rerolls stay as they were after Up and after Right;
// PageDown and Space set there do reroll.
//
// THE PLAN. game-plan/LEAD-RULINGS.md LR485 (8): "A tool's key can be set to any key ... and the cap shows the
// bound key"; game-plan/GAME-PLAN-settings.md l.308: "Every on-screen prompt, tooltip and teaching caption
// updates immediately to show the bound key"; l.281 gives the arrows, Tab and Shift+Tab the focus on a hand.
//
// WHY, by reading: src/app/inputs/keyboard.ts `keyIntent` says the focus for an arrow off a ride before it
// asks any row but Pause's.
//
// THE TWO HALVES, as with Space (tests/app/space-is-open-to-a-slot.test.ts). The keys' file knows a GROUND (a
// ride, a hand, a page), not a screen. So for an arrow a row holds it says the row's intent and MARKS it with
// the way the arrow moves the focus (`moves`), and the taker moves the focus that way on a screen that does
// not read the row: the taker's half is the app builder's, behind tests/app/arrow-row-or-focus.test.ts.
// AN ARROW ON THE MOVE ROW OF ITS OWN WAY (every arrow, with nothing set) says the plain focus, as before: the
// stops of the World Map and the focus of every other page move the same way by it, and no mark is needed.
//
// WHAT IS HELD HERE, the keys' half, under Node:
//   1. with nothing set, each arrow is the plain focus on a hand and on a page and nothing on a ride (the
//      control), and each arrow is heard at the prompt with a cap of its own;
//   2. with an arrow set on a row, on each ground: where another key set on that row gives an intent, the
//      arrow gives that same intent, with the mark off the ride (a Move row of the arrow's own way: the plain
//      focus); where it gives none, the arrow is the plain focus off the ride and gives no intent on it;
//   3. Tab moves the focus and the two Enters confirm on a hand and on a page whatever row holds an arrow, and
//      no key but an arrow bears the mark;
//   4. on every window, on the hand at rest: with an arrow on Reroll, that arrow spends a Reroll and the focus
//      stays; an arrow that no row of the hand holds still moves the focus (the lead's term (2));
//   5. on every window, with all four arrows given to rows of the hand: every card and every tool of the hand
//      is reached by Tab, and Enter takes the one in focus (the lead's term (1)).
// NOT HELD HERE: the lead's term (3), a key held down from the ride when the hand opens: that is the page's
// (src/app/game.ts drops a repeated key), and no page stands under Node.
// No key of the game is typed: the rows and their keys are the keys' file's own (`ownKeys`). What is typed is
// the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { KeySteer, ROW, bound, capCode, codeCap, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { slotControl } from '../../src/ui/binders/remap_keys';
import { RIDE as RIDE_OUT, screens as titleScreens } from '../../src/ui/binders/title';
import { READS_FILES_MS } from '../ui/fit/patience';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, stepTo, windowOf } from './helpers';

/** The limit of a test of this file that rides nothing: it reads carried files. */
const ARROWS_MS = READS_FILES_MS;
/** The limit of a test of the hand: it begins rides to the first hand, a few on one window (tests/app/hand-head.ts). */
const HAND_MS = RIDES_REAL_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const REMAP_ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const TITLE = titleScreens[[].length]!;
const HAND = 'level_up';
const CARD = /^card:/;
const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] as const;
const ENTERS = ['Enter', 'NumpadEnter'];
const TAB = 'Tab';
const LISTEN: KeyGround = 'listen';
const RIDE: KeyGround = 'ride';
const ON_HAND: KeyGround = 'hand';
/** The grounds off the prompt (src/app/inputs/keyboard.ts, `KeyGround`): the record makes a ground left out a type error. */
const GROUNDS = (Object.keys({ ride: 0, hand: 0, page: 0, listen: 0 } satisfies Record<KeyGround, number>) as KeyGround[]).filter((ground) => ground !== LISTEN);
const OFF_THE_RIDE = GROUNDS.filter((ground) => ground !== RIDE);
const CONFIRM = { kind: 'confirm' };
/** The keys that are a screen's own off a ride, and Esc: no row's own key is asked by one of them here. */
const FIXED = ['Escape', ...ENTERS, 'Space', TAB, ...ARROWS];

const OWN = ownKeys();
/** The cap of Esc: the fixed binding of Pause's row, which is no slot a player sets (the lead's fr7zh (c) of Dec 11, 2026, 8:07 AM MT). */
const ESC_CAP = codeCap('Escape');
/** The first slot of a row that a player sets: the first but on Pause's row, where the first cap is Esc's. */
const slotOf = (action: string): number => OWN[action]!.findIndex((cap) => cap !== ESC_CAP);
const ROWS = Object.keys(OWN);
/** Every key a row holds as its own, by the keyboard's name of it. */
const HELD = Object.values(OWN).flat().flatMap((cap) => (cap === null || capCode(cap) === null ? [] : [capCode(cap)!]));
/**
 * A key no row holds and no screen takes of itself: the first letter of the alphabet that is no row's. Set on a
 * row it says what that row gives on a ground, with no other row's key mixed in (`S` is Skip's and a Move row's).
 */
const FREE = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter) => `Key${letter}`).find((code) => !HELD.includes(code) && !FIXED.includes(code) && codeCap(code) !== null);
/** The keys with a key set on a row, on the first slot of it that a player sets, as the save sets it (`bound`). */
const withKey = (action: string, code: string) => ({ keyboard: bound(OWN, action, slotOf(action), codeCap(code)!) });
/** What an arrow says with nothing set: the plain focus of its way off a ride. */
const plain = (arrow: string, ground: KeyGround): Intent | null => keyIntent(arrow, ground, false, { keyboard: OWN });
/** The way a plain focus moves, as the mark bears it: its step, and `across` where it goes across. */
function wayOf(focus: Intent): { step: number; across?: true } {
  if (focus.kind !== 'focus') throw new Error(`No focus: ${JSON.stringify(focus)}`);
  return focus.across === true ? { step: focus.step, across: true } : { step: focus.step };
}
/** True where an intent is a Move row's over the stops and goes the way a plain focus goes. */
const sameWay = (row: Intent, focus: Intent): boolean =>
  row.kind === 'focus' && focus.kind === 'focus' && row.stops === true && row.step === focus.step && (row.across === true) === (focus.across === true);

describe('an arrow that a row holds plays that row, before the focus: the keys\' half (fault 43, O3135; the lead\'s fr7zf)', () => {
  it('each arrow has a cap of its own and is heard at the prompt; a letter no row holds is there to tell a row by', { timeout: ARROWS_MS }, () => {
    expect(FREE, 'a letter no row holds').toBeDefined();
    expect(ROWS.length).toBeGreaterThan([].length);
    for (const arrow of ARROWS) {
      expect(codeCap(arrow), arrow).not.toBeNull();
      expect(capCode(codeCap(arrow)!), arrow).toBe(arrow);
      expect(keyIntent(arrow, LISTEN), `${arrow} at the prompt`).toEqual({ kind: 'heard', key: codeCap(arrow) });
    }
    expect(new Set(ARROWS.map((arrow) => codeCap(arrow))).size).toBe(ARROWS.length);
  });

  it('with nothing set each arrow is the plain focus on a hand and on a page, each its own way, and nothing on a ride (the control)', { timeout: ARROWS_MS }, () => {
    for (const ground of OFF_THE_RIDE) {
      const ways = ARROWS.map((arrow) => {
        const said = plain(arrow, ground);
        expect(said?.kind, `${arrow} on ${ground}`).toBe('focus');
        expect(said === null ? [] : Object.keys(said).filter((word) => word === 'moves' || word === 'stops'), `${arrow} on ${ground}: no mark`).toEqual([]);
        expect(keyIntent(arrow, ground), `${arrow} on ${ground}, no keys handed`).toEqual(said);
        return JSON.stringify(wayOf(said!));
      });
      expect(new Set(ways).size, `${ground}: four ways`).toBe(ARROWS.length);
    }
    for (const arrow of ARROWS) expect(plain(arrow, RIDE), `${arrow} on the ride`).toBeNull();
  });

  it('with an arrow set on a row, the arrow gives what any other key set on that row gives on each ground, marked with its way off the ride; where the row is not read it is the plain focus', { timeout: ARROWS_MS }, () => {
    const wrong: string[] = [], played: string[] = [];
    for (const action of ROWS) for (const ground of GROUNDS) for (const arrow of ARROWS) {
      const own = keyIntent(FREE!, ground, false, withKey(action, FREE!));
      const focus = plain(arrow, ground);
      const wanted = ground === RIDE ? own : own === null || sameWay(own, focus!) ? focus : { ...own, moves: wayOf(focus!) };
      const got = keyIntent(arrow, ground, false, withKey(action, arrow));
      if (JSON.stringify(got) !== JSON.stringify(wanted)) wrong.push(`${arrow} on ${action}, on ${ground}: ${JSON.stringify(got)}, not ${JSON.stringify(wanted)}`);
      if (own !== null && arrow === ARROWS[[].length]) played.push(`${action} on ${ground} ${own.kind}`);
    }
    console.log(`arrow-on-a-row-plays-it: the rows a ground reads: ${played.join('; ')}`);
    expect(played.length).toBeGreaterThan([].length);
    expect(wrong, 'an arrow set on a row').toEqual([]);
  });

  it('Tab moves the focus and the two Enters confirm whatever row holds an arrow, and no key but an arrow bears the mark', { timeout: ARROWS_MS }, () => {
    for (const action of ROWS) for (const ground of OFF_THE_RIDE) for (const arrow of ARROWS) {
      const keys = withKey(action, arrow);
      for (const code of ENTERS) expect(keyIntent(code, ground, false, keys), `${code} on ${ground}, ${arrow} on ${action}`).toEqual(CONFIRM);
      for (const shift of [false, true]) expect(keyIntent(TAB, ground, shift, keys), `Tab on ${ground}, ${arrow} on ${action}`).toEqual(keyIntent(TAB, ground, shift));
      expect(keyIntent(TAB, ground, false, keys)?.kind, `Tab on ${ground}`).toBe('focus');
      for (const code of [...new Set([...HELD, ...FIXED])].filter((held) => !ARROWS.some((a) => a === held))) {
        const said = keyIntent(code, ground, false, keys);
        expect(said === null ? false : 'moves' in said, `${code} on ${ground}, ${arrow} on ${action}`).toBe(false);
      }
    }
  });

  it('an arrow set on a Move row steers on the ride and gives no intent there', { timeout: ARROWS_MS }, () => {
    const moves = ROWS.filter((action) => new KeySteer().press(FREE!, withKey(action, FREE!)));
    expect(moves.length, 'the rows whose key steers').toBe(ARROWS.length);
    for (const move of moves) for (const arrow of ARROWS) {
      expect(keyIntent(arrow, RIDE, false, withKey(move, arrow)), `${arrow} on ${move}, on the ride`).toBeNull();
      expect(new KeySteer().press(arrow, withKey(move, arrow)), `${arrow} on ${move}`).toBe(true);
    }
  });
});

/** The four tools of the hand a row plays (l.282 to l.285), in the order the keys' file names them. */
const TOOL_ROWS = [ROW.reroll, ROW.banish, ROW.hold, ROW.skip];

interface Hand { core: Core; focus: Focus; on(): string | null; press(code: string, shift?: boolean): string; rerolls(): number }
/** A first launch with keys set on rows, each on the first slot a player sets (through Remap keys, as a player sets them), ridden to the hand at rest. */
function handPage(window: string, set: readonly { action: string; code: string }[]): Hand {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
  core.setAttached({ keyboard: true });
  expect(core.screen().id, `${window}: the first screen`).toBe(TITLE);
  if (set.length > [].length) {
    expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
    expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
    expect(core.act(REMAP_ROW), `${window}: the row REMAP KEYS`).toBe('screen');
    for (const { action, code } of set) {
      expect(core.act(slotControl(action, slotOf(action))), `${window}: the slot of ${action}`).toBe('screen');
      expect(listens(core), `${window}: the prompt is up`).toBe(true);
      takeIntent(core, new Focus(), composed(core).controls, keyIntent(code, LISTEN)!);
      expect(listens(core), `${window}: the prompt after ${code}`).toBe(false);
    }
    for (const { action, code } of set) expect(core.bindings().keyboard?.[action]?.[slotOf(action)], `${window}: ${action} holds ${code}`).toBe(codeCap(code));
    for (const _ of [REMAP, SETTINGS, TITLE]) if (core.screen().id !== TITLE) core.act(BACK);
    expect(core.screen().id, `${window}: back on the Title`).toBe(TITLE);
  }
  core.act(RIDE_OUT);
  stepTo(core, HAND);
  while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
  const focus = new Focus();
  const on = (): string | null => focus.on(core.screen(), composed(core).controls);
  const rerolls = (): number => core.state()!.charges.reroll;
  /** A fresh press as the page takes it on the hand's ground: what was taken. */
  const press = (code: string, shift = false): string => {
    const controls = composed(core).controls;
    focus.on(core.screen(), controls);
    const intent = keyIntent(code, ON_HAND, shift, core.bindings());
    const taken = intent === null ? 'none' : takeIntent(core, focus, controls, intent);
    expect(core.step()).toBe(true);
    return taken;
  };
  return { core, focus, on, press, rerolls };
}

describe('an arrow that a row holds, on the hand (fault 43, O3135; the lead\'s fr7zf, his terms (1) and (2))', () => {
  for (const window of WINDOWS) {
    it(`${window}: with an arrow on Reroll, that arrow spends a Reroll and the focus stays; each other arrow still moves the focus`, { timeout: HAND_MS }, () => {
      const wrong: string[] = [];
      for (const arrow of ARROWS) {
        const page = handPage(window, [{ action: ROW.reroll, code: arrow }]);
        const before = page.rerolls();
        expect(before, `${window}: a Reroll to spend`).toBeGreaterThan([].length);
        const stood = page.on();
        page.press(arrow);
        if (!(page.rerolls() < before)) wrong.push(`${arrow} on Reroll: the Rerolls ${before} then ${page.rerolls()}`);
        if (page.on() !== stood) wrong.push(`${arrow} on Reroll: the focus went from ${stood} to ${page.on()}`);
        expect(page.core.screen().id, `${window}: the hand stands`).toBe(HAND);
        // The lead's term (2): an arrow that no row of the hand holds moves the focus as it does with nothing set.
        for (const other of ARROWS.filter((a) => a !== arrow)) {
          const set = handPage(window, [{ action: ROW.reroll, code: arrow }]);
          const unset = handPage(window, []);
          const [a, b] = [set, unset].map((hand) => { hand.on(); const taken = hand.press(other); return `${taken}, then ${hand.on()}, the Rerolls ${hand.rerolls()}`; });
          if (a !== b) wrong.push(`${arrow} on Reroll, ${other} pressed: ${a}; with nothing set: ${b}`);
        }
      }
      expect(wrong, `${window}: the arrows on the hand`).toEqual([]);
    });

    it(`${window}: with nothing set an arrow moves the focus on the hand and spends nothing (the control)`, { timeout: HAND_MS }, () => {
      const moved = ARROWS.filter((arrow) => {
        const page = handPage(window, []);
        const [stood, before] = [page.on(), page.rerolls()];
        page.press(arrow);
        expect(page.rerolls(), `${window}: ${arrow}`).toBe(before);
        return page.on() !== stood;
      });
      expect(moved.length, `${window}: the arrows that move the focus from the hand's first stop`).toBeGreaterThan([].length);
    });

    it(`${window}: with all four arrows given to the tools of the hand, every card and every tool is reached by Tab and by Shift+Tab, and Enter takes the one in focus`, { timeout: HAND_MS }, () => {
      const set = TOOL_ROWS.map((action, i) => ({ action, code: ARROWS[i]! }));
      expect(set.length).toBe(ARROWS.length);
      const open = (): Hand => handPage(window, set);
      const first = open();
      const stops = [...new Set(composed(first.core).controls.filter((c) => c.enabled).map((c) => c.id))];
      expect(stops.filter((id) => CARD.test(id)).length, `${window}: the cards of the hand`).toBeGreaterThan([].length);
      expect(stops.filter((id) => !CARD.test(id)).length, `${window}: the tools of the hand`).toBeGreaterThan([].length);
      for (const shift of [false, true]) {
        const page = open();
        const reached = [page.on()];
        for (const _ of stops) { expect(page.press(TAB, shift), `${window}: Tab`).toBe('screen'); reached.push(page.on()); }
        expect([...new Set(reached)].sort(), `${window}: reached by ${shift ? 'Shift+Tab' : 'Tab'}`).toEqual([...stops].sort());
        expect(page.rerolls(), `${window}: Tab spends nothing`).toBe(first.rerolls());
      }
      const dead: string[] = [];
      for (const [i, id] of stops.entries()) {
        const page = open();
        for (let n = [].length; n < stops.length && page.on() !== id; n++) page.press(TAB);
        expect(page.on(), `${window}: Tab to ${id} (stop ${i})`).toBe(id);
        const taken = page.press(ENTERS[[].length]!);
        if (taken === 'none') dead.push(id);
      }
      expect(dead, `${window}: Enter takes nothing on`).toEqual([]);
    });
  }
});
