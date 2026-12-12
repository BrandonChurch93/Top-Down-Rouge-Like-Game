// SPACE IS OPEN TO A SLOT, AND A ROW THAT HOLDS IT IS PLAYED BEFORE CONFIRM: THE KEYS' HALF (the lead's
// correction fr7zc of Dec 11, 2026, 6:33 AM MT, on floor reader 7's fault 39, O3109: "in fr7za I kept SPACE
// from every slot, on the pick of your file at l.187. That falls. LR485 (8) reads: a tools key can be set to
// any key, and it measures Rerolls key set to Space and to PageDown; l.309 fixes Esc and Enter alone; with
// Space given to a row Enter still confirms, so no player is shut out. RULED: SPACE IS OPEN TO A SLOT. What it
// then does, a working pick (floor reader 4s, by l.308: a cap may not lie): a key that a row holds plays that
// row on the screens where that row is read, before Confirm; elsewhere Space confirms as ever; Enter is the
// Confirm that stays everywhere ... TAB stays out").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On Remap keys he picks the slot of Reroll and presses Space: the
// prompt takes it as Confirm and the slot keeps its key. A save that holds Space on Reroll (the plan's own
// measure, game-plan/LEAD-RULINGS.md LR485 (8)) rerolls nothing: on a hand Space picks the card in focus.
//
// WHY, by reading: src/app/inputs/keyboard.ts `keyIntent` says Confirm for Space at the prompt that listens,
// and off the ride it says Confirm for Space before it asks any row but Pause.
//
// THE TWO HALVES. The keys' file knows a GROUND (a ride, a hand, a page), not a screen: a row is read on some
// screens of its ground and not on others (the turn where a plinth stands, Open Settings where a gear stands,
// Pause's key where a ride is held). So the keys' file says the row's intent and MARKS it as pressed on
// Confirm's own key (`confirms`; the app builder's yes of Dec 11, 2026, 6:59 AM MT for the one line of
// src/app/inputs/intents.ts), and the taker takes it as Confirm on a screen that does not read the row: the
// taker's half is the app builder's, behind tests/app/space-row-or-confirm.test.ts.
//
// WHAT IS HELD HERE, the keys' half, under Node:
//   1. at the prompt Space is heard with its cap, and on every window the slot that listens takes it; the
//      two Enters confirm there and Tab moves the focus, as before;
//   2. with nothing set, Space is the plain Confirm on a hand and on a page, and nothing on a ride;
//   3. with Space set on a row, on each ground: where another key set on that row gives an intent, Space
//      gives that same intent, with the mark off the ride; where it gives none, Space is the plain Confirm
//      off the ride and gives no intent on it;
//   4. the two Enters are the plain Confirm on a hand and on a page whatever row holds Space; no other key
//      bears the mark; and Space set on a Move row steers on the ride.
// No key of the game is typed: the rows and their keys are the keys' file's own (`ownKeys`). What is typed is
// the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { KeySteer, bound, capCode, codeCap, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { keysOn, slotControl } from '../../src/ui/binders/remap_keys';
import type { RemapView } from '../../src/ui/binders/remap_keys';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from './helpers';

/** The limit of a test of this file: it reads carried files and opens Remap keys once on a window; it rides nothing. */
const SPACE_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const SPACE = 'Space';
const ENTERS = ['Enter', 'NumpadEnter'];
const LISTEN: KeyGround = 'listen';
const RIDE: KeyGround = 'ride';
/** The grounds off the prompt (src/app/inputs/keyboard.ts, `KeyGround`): the record makes a ground left out a type error. */
const GROUNDS = (Object.keys({ ride: 0, hand: 0, page: 0, listen: 0 } satisfies Record<KeyGround, number>) as KeyGround[]).filter((ground) => ground !== LISTEN);
const CONFIRM = { kind: 'confirm' };
/** The keys that are theirs off a ride whatever row holds them, and Esc: no row's own key is asked by one of them here. */
const FIXED = ['Escape', ...ENTERS, SPACE, 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

const OWN = ownKeys();
const ROWS = Object.keys(OWN);
/** Every key a row holds as its own, by the keyboard's name of it. */
const HELD = Object.values(OWN).flat().flatMap((cap) => (cap === null || capCode(cap) === null ? [] : [capCode(cap)!]));
/**
 * A key no row holds and no screen takes of itself: the first letter of the alphabet that is no row's. Set on a
 * row it says what that row gives on a ground, with no other row's key mixed in (`S` is Skip's and a Move row's).
 */
const FREE = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter) => `Key${letter}`).find((code) => !HELD.includes(code) && !FIXED.includes(code) && codeCap(code) !== null);
/** The keys with a key set on the first slot of a row, as the save sets it (`bound`). */
const withKey = (action: string, code: string) => ({ keyboard: bound(OWN, action, [].length, codeCap(code)!) });
const withSpace = (action: string) => withKey(action, SPACE);

describe('Space is open to a slot, and a row that holds it is played before Confirm: the keys\' half (the lead\'s fr7zc; O3109)', () => {
  it('Space has a cap word, no row holds Space of its own, and a letter no row holds is there to tell a row by', { timeout: SPACE_MS }, () => {
    expect(codeCap(SPACE)).not.toBeNull();
    expect(capCode(codeCap(SPACE)!)).toBe(SPACE);
    expect(ROWS.length).toBeGreaterThan([].length);
    expect(HELD, 'the rows\' own keys').not.toContain(SPACE);
    expect(FREE, 'a letter no row holds').toBeDefined();
  });

  it('at the prompt Space is heard with its cap; the two Enters confirm and Tab moves the focus', { timeout: SPACE_MS }, () => {
    expect(keyIntent(SPACE, LISTEN)).toEqual({ kind: 'heard', key: codeCap(SPACE) });
    for (const code of ENTERS) expect(keyIntent(code, LISTEN), code).toEqual(CONFIRM);
    expect(keyIntent('Tab', LISTEN)?.kind).toBe('focus');
  });

  for (const window of WINDOWS) {
    it(`${window}: the slot that listens takes Space: the prompt closes and the slot's cap reads back to it`, { timeout: SPACE_MS }, () => {
      const core: Core = makeCore(window);
      core.setAttached({ keyboard: true });
      expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
      expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
      expect(core.act(ROW), `${window}: the row REMAP KEYS`).toBe('screen');
      const action = Object.keys(keysOn(layoutFile(REMAP, core.screen().moment!, core.layout().family).elements))[0]!;
      expect(core.act(slotControl(action, 0)), `${window}: the slot`).toBe('screen');
      const view = (): RemapView => core.view() as RemapView;
      expect(view().listening, `${window}: the prompt is up`).toEqual({ action, slot: 0 });
      const intent = keyIntent(SPACE, LISTEN);
      expect(intent, `${window}: Space at the prompt`).not.toBeNull();
      takeIntent(core, new Focus(), composed(core).controls, intent!);
      expect(view().listening, `${window}: the prompt after Space`).toBeNull();
      expect(capCode(view().keys.keyboard?.[action]?.[0] ?? ''), `${window}: the slot's cap`).toBe(SPACE);
    });
  }

  it('with nothing set Space is the plain Confirm on a hand and on a page, and nothing on a ride', { timeout: SPACE_MS }, () => {
    for (const ground of GROUNDS) {
      const plain = keyIntent(SPACE, ground, false, { keyboard: OWN });
      if (ground === RIDE) expect(plain, ground).toBeNull(); else expect(plain, ground).toEqual(CONFIRM);
      if (ground !== RIDE) expect(keyIntent(SPACE, ground), `${ground}, no keys handed`).toEqual(CONFIRM);
    }
  });

  it('with Space set on a row, Space gives what any other key set on that row gives on each ground, marked off the ride; where the row is not read it is the plain Confirm', { timeout: SPACE_MS }, () => {
    const wrong: string[] = [], played: string[] = [];
    for (const action of ROWS) for (const ground of GROUNDS) {
      const own = keyIntent(FREE!, ground, false, withKey(action, FREE!));
      const wanted = own === null ? (ground === RIDE ? null : CONFIRM) : ground === RIDE ? own : { ...own, confirms: true };
      const got = keyIntent(SPACE, ground, false, withSpace(action));
      if (JSON.stringify(got) !== JSON.stringify(wanted)) wrong.push(`${action} on ${ground}: ${JSON.stringify(got)}, not ${JSON.stringify(wanted)}`);
      if (own !== null) played.push(`${action} on ${ground} ${own.kind}`);
    }
    console.log(`space-is-open-to-a-slot: the rows a ground reads: ${played.join('; ')}`);
    expect(played.length).toBeGreaterThan([].length);
    expect(wrong, 'Space set on a row').toEqual([]);
  });

  it('the two Enters are the plain Confirm whatever row holds Space, and no key but Space bears the mark', { timeout: SPACE_MS }, () => {
    for (const action of ROWS) for (const ground of GROUNDS.filter((g) => g !== RIDE)) {
      for (const code of ENTERS) expect(keyIntent(code, ground, false, withSpace(action)), `${code} on ${ground}, Space on ${action}`).toEqual(CONFIRM);
      for (const code of [...new Set([...HELD, ...FIXED])].filter((held) => held !== SPACE)) {
        const said = keyIntent(code, ground, false, withSpace(action));
        expect(said === null ? false : 'confirms' in said, `${code} on ${ground}, Space on ${action}`).toBe(false);
      }
    }
  });

  it('Space set on a Move row steers on the ride', { timeout: SPACE_MS }, () => {
    const move = ROWS.find((action) => new KeySteer().press(FREE!, withKey(action, FREE!)));
    expect(move, 'a row whose key steers').toBeDefined();
    expect(keyIntent(SPACE, RIDE, false, withSpace(move!)), `Space on ${move}, on the ride`).toBeNull();
    expect(new KeySteer().press(SPACE, withSpace(move!)), `Space on ${move}`).toBe(true);
    expect(new KeySteer().press(SPACE, { keyboard: OWN }), 'Space with nothing set').toBe(false);
  });
});
