// OWED (floor reader 7, Dec 11, 2026): A KEY CAP DRAWN ON A SCREEN SHOWS THE KEY THE PLAYER SET.
//
// The plan (game-plan/GAME-PLAN-settings.md l.308, the rules of Remap keys): "Every on-screen prompt, tooltip
// and teaching caption updates immediately to show the bound key."
//
// ROW O3174 of the keeper (Dec 11, 2026, 2:12 PM MT): "the caps of a set key on the other screens (the quick
// picks, the first ride's caption, the rails of the Settings and the Pause; settings l.308), beside O3081".
// THE FOUR TOOLS OF THE HAND (Reroll, Banish, Hold, Skip) ARE ROW O3081'S, floor reader 3's red
// tests/app/hand-cap-bound-key.test.ts: no key is set on them here, and their caps stay true.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He opens Remap keys and sets the first quick pick on another key.
// The view shows his key on the row. He rides, a hand opens, and the first card still bears `1`: he presses
// the key he set and the card is taken, he presses the `1` the card shows and nothing happens. The same on
// the first ride's caption, which still says `W` `A` `S` `D` after he set the Move rows; and on the rails of
// the Settings and of the Pause, whose caps of the tabs stay as they were. Where two rows swapped their keys
// (l.307) the caps say the one and the keys do the other.
//
// READ: no binder but the Remap view's (src/ui/binders/remap_keys.ts) is handed what the app holds of the keys
// the player set; the page (src/app/game.ts) asks `core.bindings()` for the keys and the controller it reads
// and for nothing it draws. The caps are the composed files' own words.
//
// WHAT IS HELD HERE, under Node, with no page, as the page composes a screen (./helpers `composed`), on every
// window of the showcase whose files bear key caps with nothing told of a device (found, not typed): the rail
// of the Settings from the Title, the first ride's caption, the Pause, and the first hand at rest.
//   OWED: with a key set through Remap keys, as a player sets it, on every row but the four tools whose own
//     key one of those screens draws on a cap (found, not typed), each cap of those screens names a key that plays there what
//     the cap's key played with nothing set (the word of ./keyboard `keyIntent` on the screen's ground, or
//     the way the key steers on a ride). RED TODAY: the caps name the plan's keys, which play nothing now.
//   CONTROL: with nothing set every cap of the four screens names a key that plays there; each screen bears
//     a cap; the keys set are the keys the app holds and the Remap view lists; and the Remap view bears the
//     key set on the cap of each slot it draws (so the reading of a cap here sees a cap that changed); and
//     where a cap's own key plays no more what it played, the key set on its row plays it (a cure is there
//     to write: the key set, on the cap).
// NOT HELD HERE: the windows whose files bear no cap under Node (game-plan/LEAD-RULINGS.md LR402: caps show
// "whenever a keyboard or a controller is the device last used, on every shape", which the page tells); the
// controller's caps after a button is set; the caps of the turn on a plinth and of Open Settings; a tooltip;
// the legend's fixed caps (l.309); the picture; a page.
// No key of the game is typed: the rows are the keys' file's own, the keys set are letters and digits no row
// holds, the caps are read from the composed screens. What is typed is the names of controls and of screens.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { KeySteer, ROW, capCode, codeCap, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { slotControl } from '../../src/ui/binders/remap_keys';
import type { RemapView } from '../../src/ui/binders/remap_keys';
import { RIDE, screens as titleScreens } from '../../src/ui/binders/title';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { LIVE_SCREENS } from '../../src/ui/flow';
import type { Rect } from '../../src/ui/window-rule';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, stepTo } from './helpers';
import { PAUSE, WINDOWS } from './pause-page';

/** The limit of a test that rides to the first hand, twice. */
const RIDES_MS = RIDES_LOOP_MS;
/** The limit of the test that opens the Settings of each window and rides nothing. */
const PAGES_MS = READS_FILES_MS;
const TITLE = titleScreens[[].length]!;
const REMAP = 'remap_keys';
const HAND = 'level_up';
const CAPTIONS = 'teach_captions';
const CONTROLS = 'menu.settings.group_controls';
const RESUME = 'run.pause.resume';
const REMAP_ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const OWN = ownKeys();
/** The four tools of the hand: row O3081's, no key set on them here. */
const TOOLS: readonly string[] = [ROW.reroll, ROW.banish, ROW.hold, ROW.skip];
/** The cap of Esc: the fixed key of Pause's row, no slot a player sets (the lead's fr7zh (c) of Dec 11, 2026, 8:07 AM MT). */
const FIXED = codeCap('Escape');
/** The first slot of a row that a player sets. */
const slotOf = (action: string): number => OWN[action]!.findIndex((cap) => cap !== FIXED);
/** The letters and the digits no row holds: the keys a player sets here. Found, not typed. */
const FREE = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l) => `Key${l}`).concat([...'0123456789'].map((d) => `Digit${d}`))
  .filter((code) => codeCap(code) !== null && !Object.values(OWN).flat().includes(codeCap(code)));

interface Cap { on: string; word: string }
interface Reading { screen: string; ground: KeyGround; caps: Cap[] }
const inside = (r: Rect, x: number, y: number): boolean => x >= r.x && y >= r.y && x < r.x + r.width && y < r.y + r.height;
const mid = (r: Rect): [number, number] => [r.x + r.width / [0, 0].length, r.y + r.height / [0, 0].length];
/** The key caps drawn on the screen that stands (src/ui/tail-plates.json `caps`, the keyboard's: a cap that bears a word), each with the control it lies on and the word on it. */
function capsOf(core: Core): Cap[] {
  const now = composed(core);
  return now.items.flatMap((item, i): Cap[] => {
    if (item.kind === 'text' || item.piece === undefined || item.alpha <= 0 || !KEY_CAPS.some((cap) => item.piece!.part.startsWith(cap))) return [];
    const words = now.items.flatMap((word, j) => (j > i && word.kind === 'text' && inside(item.rect, ...mid(word.rect)) ? [word.text] : []));
    const on = [...now.controls].reverse().find((c) => !c.unseen && inside(c.drawn, ...mid(item.rect)));
    return words.length === [0].length ? [{ on: on?.id ?? '', word: words[0]! }] : [];
  });
}
/** What a key plays on a ground with the keys the app holds: the word the keys' file gives it, or the way it steers on a ride; null where it plays nothing. */
function played(word: string, ground: KeyGround, bindings: ReturnType<Core['bindings']> | undefined): string | null {
  const code = capCode(word);
  if (code === null) return null;
  const intent = keyIntent(code, ground, false, bindings);
  if (intent !== null) return JSON.stringify(intent);
  if (ground !== 'ride') return null;
  const steer = new KeySteer();
  return steer.press(code, bindings) ? JSON.stringify(steer.steer()) : null;
}
const reading = (core: Core, ground: KeyGround): Reading => ({ screen: `${core.screen().id}/${core.screen().moment ?? ''}`, ground, caps: capsOf(core) });
/** A page with a keyboard, on the Title. */
function page(window: string): Core {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  expect(core.screen().id, `${window}: the first screen`).toBe(TITLE);
  return core;
}
/** The four screens read: the rail of the Settings, the first ride's caption, the Pause, the first hand at rest. */
function fourScreens(core: Core, window: string): Reading[] {
  const out: Reading[] = [];
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  out.push(reading(core, 'page'));
  expect(core.act(BACK), `${window}: Back from the Settings`).toBe('screen');
  expect(core.act(RIDE), `${window}: the ride`).not.toBe('none');
  core.step();
  expect(core.screen().id, `${window}: the first ride opens on its caption`).toBe(CAPTIONS);
  expect(LIVE_SCREENS, 'the caption stands over live play').toContain(CAPTIONS);
  out.push(reading(core, 'ride'));
  expect(core.act(PAUSE), `${window}: the Pause`).not.toBe('none');
  core.step();
  expect(core.screen().id, `${window}: the Pause stands`).toBe(PAUSE);
  out.push(reading(core, 'page'));
  expect(core.act(RESUME), `${window}: RESUME`).not.toBe('none');
  stepTo(core, HAND);
  while (core.state()!.run.gateTick < core.state()!.run.overlay!.inputFrom) core.step();
  out.push(reading(core, 'hand'));
  return out;
}
interface Walk { own: Reading[]; set: Reading[]; rows: { action: string; code: string }[]; held: (string | null | undefined)[]; listed: (string | null | undefined)[]; onRemap: [string, string][]; bindings: ReturnType<Core['bindings']> }
const walks = new Map<string, Walk>();
/** One walk of a window, shared by its OWED test and its CONTROL: the four screens with nothing set, then with a key set on each row they draw. */
function walk(window: string): Walk {
  const done = walks.get(window);
  if (done !== undefined) return done;
  const own = fourScreens(page(window), window);
  const drawn = new Set(own.flatMap((r) => r.caps.map((cap) => cap.word)));
  // The rows whose key a player sets is drawn on a cap of one of the four screens.
  const rows = Object.keys(OWN).filter((action) => !TOOLS.includes(action) && slotOf(action) >= [].length && drawn.has(OWN[action]![slotOf(action)] ?? '')).map((action, i) => ({ action, code: FREE[i]! }));
  expect(rows.length, `${window}: a free key for every row drawn`).toBeLessThanOrEqual(FREE.length);
  const core = page(window);
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
  expect(core.act(REMAP_ROW), `${window}: the row REMAP KEYS`).toBe('screen');
  for (const { action, code } of rows) {
    expect(core.act(slotControl(action, slotOf(action))), `${window}: the slot of ${action}`).toBe('screen');
    expect(listens(core), `${window}: the prompt of ${action} is up`).toBe(true);
    takeIntent(core, new Focus(), composed(core).controls, keyIntent(code, 'listen')!);
    expect(listens(core), `${window}: the prompt after ${code}`).toBe(false);
  }
  const held = rows.map(({ action }) => core.bindings().keyboard?.[action]?.[slotOf(action)]);
  const listed = rows.map(({ action }) => (core.view() as RemapView).keys.keyboard?.[action]?.[slotOf(action)]);
  // The slots set that the view draws where its list stands (the rest lie under its fold): the word on the cap of each, beside the key set.
  const remap = capsOf(core);
  const onRemap = rows.flatMap(({ action, code }): [string, string][] => remap.filter((cap) => cap.on === slotControl(action, slotOf(action))).map((cap) => [cap.word, codeCap(code)!]));
  for (const _ of [REMAP, SETTINGS]) if (core.screen().id !== TITLE) core.act(BACK);
  expect(core.screen().id, `${window}: back on the Title`).toBe(TITLE);
  const made: Walk = { own, set: fourScreens(core, window), rows, held, listed, onRemap, bindings: core.bindings() };
  walks.set(window, made);
  return made;
}
/** The windows whose Settings bear a key cap with nothing told of a device. */
const capped = (): string[] => WINDOWS.filter((window) => { const core = page(window); core.act(SETTINGS); return capsOf(core).length > [].length; });
const CAPPED = capped();

describe('a key cap drawn on a screen shows the key the player set (GAME-PLAN-settings.md l.308)', () => {
  it('CONTROL: a window of the showcase bears key caps on its Settings', { timeout: PAGES_MS }, () => {
    expect(CAPPED.length).toBeGreaterThan([].length);
  });

  for (const window of CAPPED) {
    it(`OWED, ${window}: with a key set on every row the screens draw, each cap names a key that plays what its cap's key played`, { timeout: RIDES_MS }, () => {
      const { own, set, bindings } = walk(window);
      const lies: string[] = [];
      let asked = [].length;
      own.forEach((before, i) => before.caps.forEach((cap, j) => {
        const after = set[i]!.caps[j];
        const was = played(cap.word, before.ground, undefined);
        const now = after === undefined ? null : played(after.word, set[i]!.ground, bindings);
        asked += [0].length;
        if (now !== was) lies.push(`${before.screen}, on ${cap.on === '' ? 'no control' : cap.on}: the cap "${after?.word ?? 'none'}" plays ${now ?? 'nothing'}, where "${cap.word}" played ${was ?? 'nothing'}`);
      }));
      expect(asked, 'caps asked').toBeGreaterThan([].length);
      expect(lies, `${lies.length} of ${asked} caps`).toEqual([]);
    });

    it(`CONTROL, ${window}: with nothing set every cap plays; each of the four screens bears a cap; the keys set are held, listed, and on the caps of the Remap view`, { timeout: RIDES_MS }, () => {
      const { own, set, rows, held, listed, onRemap, bindings } = walk(window);
      expect(own.map((r) => r.caps.length > [].length), 'each screen bears a cap').toEqual(own.map(() => true));
      expect(set.map((r) => [r.screen, r.caps.length]), 'the same screens with the keys set').toEqual(own.map((r) => [r.screen, r.caps.length]));
      const dumb = own.flatMap((r) => r.caps.filter((cap) => played(cap.word, r.ground, undefined) === null).map((cap) => `${r.screen}: "${cap.word}"`));
      expect(dumb, 'caps that play nothing with nothing set').toEqual([]);
      expect(rows.length, 'rows set').toBeGreaterThan([].length);
      expect(held, 'the keys the app holds').toEqual(rows.map(({ code }) => codeCap(code)));
      expect(listed, 'the keys the Remap view lists').toEqual(rows.map(({ code }) => codeCap(code)));
      // A cure is there to write: where a cap's own key plays no more what it played, the key set on its row plays it.
      const stale = own.flatMap((r) => r.caps.filter((cap) => played(cap.word, r.ground, bindings) !== played(cap.word, r.ground, undefined)).map((cap) => ({ r, cap })));
      expect(stale.length, 'caps whose own key plays no more what it played').toBeGreaterThan([].length);
      const uncured = stale.filter(({ r, cap }) => {
        const row = rows.find(({ action }) => OWN[action]![slotOf(action)] === cap.word);
        return row === undefined || played(codeCap(row.code)!, r.ground, bindings) !== played(cap.word, r.ground, undefined);
      }).map(({ r, cap }) => `${r.screen}: "${cap.word}"`);
      expect(uncured, 'caps whose row\'s key set does not play what the cap\'s own key played').toEqual([]);
      expect(onRemap.length, 'slots set that the Remap view draws').toBeGreaterThan([].length);
      expect(onRemap.map(([word]) => word), 'the caps of those slots').toEqual(onRemap.map(([, set]) => set));
    });
  }
});
