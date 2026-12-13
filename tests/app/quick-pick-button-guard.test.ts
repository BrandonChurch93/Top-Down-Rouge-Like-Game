// A QUICK PICK SET ON A BUTTON OF THE CONTROLLER KEEPS THE HAND'S GUARD (row O2642 of the keeper's list,
// work/OWED.md: "a quick pick set on a button would choose at the press", found by floor reader 9 at the
// building of the controller's list of Remap keys; taken by the keeper's word of Dec 10, 2026, 7:16 AM MT, with
// the yes of the screens app builder of 7:25 AM MT: "YES, the ONE GREEN file").
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.29 (B5): "A card cannot accept a held-through key, stick press,
// controller button or finger. Each new hand, reroll and refill resets the `card_input_delay_s` guard and needs
// release plus a new press. Focus can navigate during the guard, not commit."
// game-plan/GAME-PLAN-settings.md l.309 (the PROPOSAL of the controller's list: "the same actions less the four
// Move rows, one slot each", so it bears Quick-pick 1, 2 and 3); l.307 (the swap on a clash); l.281 (the plan's
// own row of the hand gives the controller no quick pick: "D-pad or Left Stick (neutral-reset) + `A`").
//
// WHAT THIS FILE HOLDS, on the real loop, in every window, for each of the three rows and each button the
// reader's own rows bear (src/app/inputs/gamepad.ts, `ownButtons`: the plan's table), the button set on the row
// and taken from every row that held it:
//   (1) a press inside the guard says the quick pick and nothing else, and no card is taken;
//   (2) the button held on through the guard, and as long again past it, says nothing and no card is taken;
//   (3) the button held from the ride into the hand says nothing through the guard and as long again past it;
//   (4) after a release, a new press takes the card at the row's place, where the hand shows one there.
//
// PICK, NOT THIS FILE'S (src/app/inputs/gamepad.ts l.130: "a button set on one says the quick pick off the ride;
// the hand alone takes it"): whether a button on a quick pick row should choose at all, l.281 against l.309, is
// the plan's question; the app's builder carries it to the lead. This file holds B5 for the thing as built.
//
// NOT HELD here: the road by which a button comes to a slot (the list, the slot that listens, the save: held by
// tests/app/remap-pad-played.test.ts; here the bindings are handed to the reader as the page hands the core's);
// a reroll and a refill (B5's other two guards); a hand that shows fewer cards than the row's place (none is
// met on this road; the count is told in the run's own line); the families of caps other than the plan's own.
//
// No number of the game is typed: the guard is the hand's own `inputFrom` against the gate, "as long again" is
// that same length, a row's place is its place in the reader's own list of the three.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core, Taken } from '../../src/app/core';
import { PAD, PAD_AXES, PadReader, ownButtons, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { QUICKS } from '../../src/app/inputs/keyboard';
import type { SimEvent } from '../../src/sim/contract/events';
import type { HandOverlay } from '../../src/sim/contract/types';
import type { Bindings, Keys } from '../../src/ui/binders/remap_keys';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, handLimit, makeCore } from './helpers';

/** This test's own time limit: each case rides the real loop from the Title to the first hand, twice for each button of each row. */
const QUICK_GUARD_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const HAND = 'level_up';

/** A controller with one button down, or none; its sticks at rest. */
const pad = (place: number | null): PadLike => ({
  connected: true,
  axes: Object.values(PAD_AXES).map(() => [].length),
  buttons: Array.from({ length: Math.max(...Object.values(PAD)) + [place].length }, (_, i) => ({ pressed: i === place })),
});
/** The buttons the reader's own rows bear, each once. */
const borne = (): string[] => [...new Set(Object.values(ownButtons()).flat().filter((cap): cap is string => cap !== null))];
/** The button set on a row, and taken from every row that held it (GAME-PLAN-settings.md l.307, the swap: the row it comes to held none). */
function setOn(row: string, cap: string): Bindings {
  const keys: Record<string, (string | null)[]> = {};
  for (const [action, caps] of Object.entries(ownButtons() as Keys)) keys[action] = caps.map((c) => (c === cap ? null : c));
  keys[row] = [cap];
  return { controller: keys } as Bindings;
}

/** The page's turn of the controller (src/app/game.ts, `pollPad`): the read, then each intent to the taker. */
interface Table { core: Core; seen: SimEvent[]; poll(down: boolean): { intent: Intent; taken: Taken }[] }
function table(window: string, place: number, bindings: Bindings): Table {
  const core = makeCore(window);
  const seen: SimEvent[] = [];
  core.onStep = (_state, events) => { seen.push(...events); };
  const reader = new PadReader(), focus = new Focus();
  const poll = (down: boolean) => {
    const riding = core.state() !== null && (LIVE_SCREENS as readonly string[]).includes(core.screen().id);
    const read = reader.read(pad(down ? place : null), riding, false, bindings, false);
    return read.intents.map((intent) => ({ intent, taken: takeIntent(core, focus, composed(core).controls, intent) }));
  };
  return { core, seen, poll };
}
function hand(core: Core): HandOverlay {
  const overlay = core.state()?.run.overlay ?? null;
  if (overlay === null || overlay.kind !== 'hand') throw new Error(`no hand stands: ${JSON.stringify(core.screen())}`);
  return overlay;
}
/** From the Title to the step the first hand opens at, the button down or up all the way; what the button said on the way. */
function toOpening(t: Table, down: boolean): { intent: Intent; taken: Taken }[] {
  const said: { intent: Intent; taken: Taken }[] = [];
  t.core.act(RIDE);
  for (let n = 0; t.core.screen().id !== HAND; n++) {
    if (n >= handLimit()) throw new Error(`no hand opened in ${n} steps`);
    said.push(...t.poll(down));
    t.core.step();
  }
  return said;
}
const picks = (seen: SimEvent[]): SimEvent[] => seen.filter((e) => e.type === 'handPicked');
const gate = (core: Core): number => core.state()!.run.gateTick;

describe('O2642: a quick pick set on a button of the controller chooses at a new press after the guard, and at no other (exact-rules B5)', () => {
  it.each(WINDOWS)('%s: each of the three rows, each button the reader\'s rows bear: nothing inside the guard, nothing held through, nothing held from the ride; the card at the row\'s place at a new press', (window) => {
    let cases = 0, taken = 0, short = 0;
    QUICKS.forEach((row, position) => {
      for (const cap of borne()) {
        const place = padPlace(cap);
        expect(place, `${cap}: a button the reader knows`).not.toBeNull();
        const bindings = setOn(row, cap);
        const quick: Intent = { kind: 'quick', position };
        const at = `${window}, ${cap} on ${row}`;

        // (1), (2) and (4): the button up on the ride, pressed as the hand opens.
        const fresh = table(window, place!, bindings);
        expect(toOpening(fresh, false), `${at}: the button up says nothing on the way`).toEqual([]);
        const opened = gate(fresh.core), from = hand(fresh.core).inputFrom, guard = from - opened;
        expect(guard, `${at}: the hand opens inside its guard (gate ${opened}, presses from ${from})`).toBeGreaterThan(0);
        expect(fresh.poll(true), `${at}: (1) a press inside the guard says the quick pick alone and is not taken`).toEqual([{ intent: quick, taken: 'none' }]);
        const held: { intent: Intent; taken: Taken }[] = [];
        while (gate(fresh.core) < from + guard) { fresh.core.step(); held.push(...fresh.poll(true)); }
        expect(held, `${at}: (2) held through the guard and ${guard} steps past it, the button says nothing`).toEqual([]);
        expect(picks(fresh.seen), `${at}: (1), (2) no card is taken`).toEqual([]);
        expect(fresh.core.screen().id, `${at}: (2) the hand stands`).toBe(HAND);

        // (3): the button down from the Title on.
        const through = table(window, place!, bindings);
        const onRide = toOpening(through, true);
        expect(onRide.map((s) => s.intent.kind), `${at}: (3) held on the ride, the button says no quick pick`).not.toContain('quick');
        const till = hand(through.core).inputFrom + guard;
        const kept: { intent: Intent; taken: Taken }[] = [];
        while (gate(through.core) < till) { kept.push(...through.poll(true)); through.core.step(); }
        expect(kept, `${at}: (3) held from the ride through the guard and ${guard} steps past it, the button says nothing`).toEqual([]);
        expect(picks(through.seen), `${at}: (3) no card is taken`).toEqual([]);
        expect(through.core.screen().id, `${at}: (3) the hand stands`).toBe(HAND);

        // (4): a release, then a new press, on each of the two tables.
        for (const [name, t] of [['pressed inside the guard and held', fresh], ['held from the ride', through]] as const) {
          const open = hand(t.core);
          const shows = position < open.cards.length;
          const card = open.cards[position];
          expect(t.poll(false), `${at}, ${name}: the release says nothing`).toEqual([]);
          t.core.step();
          expect(t.poll(true), `${at}, ${name}: (4) a new press says the quick pick alone${shows ? ' and is taken' : '; the hand shows no card there'}`).toEqual([{ intent: quick, taken: shows ? 'input' : 'none' }]);
          t.core.step();
          const got = picks(t.seen);
          if (shows) {
            expect(got.length, `${at}, ${name}: (4) one card is taken`).toBe([card].length);
            expect(got[0], `${at}, ${name}: (4) the card taken is the one at the row's place`).toMatchObject({ type: 'handPicked', handNo: open.handNo, position, card });
            taken += 1;
          } else {
            expect(got, `${at}, ${name}: (4) no card is taken where none is shown`).toEqual([]);
            short += 1;
          }
        }
        cases += 1;
      }
    });
    expect(cases, `${window}: some button was set on some row`).toBeGreaterThan(0);
    console.log(`quick-pick-button-guard: ${window}: ${cases} cases (${QUICKS.length} rows, ${borne().length} buttons: ${borne().join(', ')}), ${taken} new presses took the card at the row's place, ${short} met a hand with no card there`);
  }, QUICK_GUARD_MS);
});
