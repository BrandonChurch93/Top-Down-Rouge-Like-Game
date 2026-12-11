// A BUTTON OF THE CONTROLLER CHOOSES A CARD AT ITS OWN LIFT, WHICHEVER BUTTON IT IS (the keeper's O2642, his mail
// of 5:25 AM MT, Dec 10, 2026: "a quick pick set on a button would choose at the press"; lent by the screens app
// builder, 5:32 AM MT: "A red each").
//
// THE RULE: kit/addenda/037-level-up-is-a-moment.md l.112, rule 10 ("A choice needs a press and a release on
// the same card"), and the lead's ruling of Dec 7, 2026, 3:33 AM MT (src/app/lift-choice.ts): "A key chooses
// at its lift, on the card that had the focus at its press ... a key already down when the gate opens is no
// press until it has lifted and is pressed anew ... The same for a controller button".
//
// WHAT STOOD, READ on 1a337548 (src/app/game.ts, `pollPad`, l.1475 to l.1478): every press of the controller
// that lands on a card waits under ONE word, Confirm's, and is lifted when the button at Confirm's place is
// up. A quick pick has no button of its own (game-plan/GAME-PLAN-settings.md l.281 names keys alone), but the
// controller's list lets one be set on it (l.309; src/app/inputs/gamepad.ts, the reader's PICK): its press
// waits under Confirm's word while Confirm's button is up, so the card is chosen in the same reading: at the
// press. The reader told the page neither which button said an intent nor which button lifted.
//
// WHAT IS HELD HERE, on the reader (src/app/inputs/gamepad.ts): each reading says, for a Confirm and for a
// quick pick, the button that said it (`by`), and the buttons that lifted since the reading before (`lifted`);
// `padSource` is the word a button's press waits under, and `PAD_SOURCES` every such word (the page drops
// them when the controller goes).
//
// THE PAGE'S OWN LINES are src/app/game.ts's (the screens app builder's) and are under no test that runs
// without a browser (no test imports that file: READ); `poll`, under, is those lines as they are mailed to
// him, over the real src/app/lift-choice.ts. No number of the game is typed here: the families and the
// buttons are the plan's as src/data carries it; the card and the hand are words of this file.
import { describe, expect, it } from 'vitest';
import * as gamepad from '../../src/app/inputs/gamepad';
import { PAD, PadReader, boundButton, fixedPlaces, heldIn, ownButtons, padCap, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike, PadRead } from '../../src/app/inputs/gamepad';
import type { Intent } from '../../src/app/inputs/intents';
import { QUICKS, ROW } from '../../src/app/inputs/keyboard';
import { LiftChoice } from '../../src/app/lift-choice';
import type { Bindings } from '../../src/ui/binders/remap_keys';
import { settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';
import { READS_FILES_MS } from '../ui/fit/patience';

/** The time one case may take, in ms: it reads the carried plan (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const QUICK_LIFT_MS = READS_FILES_MS;

const row = settingRow('gamepad_prompts') as ChoiceRow;
/** The families of caps the plan names (l.54): the setting's choices but its own first, which reads the controller. */
const FAMILIES = row.choices.filter((choice) => choice !== String(row.default));

// ---- what the reader is to give, read off it by name so that this file stands before the names do ----
type Told = PadRead & { by?: readonly (number | null)[]; lifted?: readonly number[] };
const padSource = (place: number): string => {
  const say = (gamepad as unknown as { padSource?: (place: number) => string }).padSource;
  expect(say, 'src/app/inputs/gamepad.ts gives `padSource`').toBeTypeOf('function');
  return say!(place);
};
const sources = (): readonly string[] => {
  const all = (gamepad as unknown as { PAD_SOURCES?: readonly string[] }).PAD_SOURCES;
  expect(Array.isArray(all), 'src/app/inputs/gamepad.ts gives `PAD_SOURCES`').toBe(true);
  return all!;
};
const byOf = (read: Told, at: string): readonly (number | null)[] => {
  expect(Array.isArray(read.by), `${at}: the reading says which button said each intent (\`by\`)`).toBe(true);
  expect(read.by!.length, `${at}: one for each intent`).toBe(read.intents.length);
  return read.by!;
};
const liftedOf = (read: Told, at: string): readonly number[] => {
  expect(Array.isArray(read.lifted), `${at}: the reading says which buttons lifted (\`lifted\`)`).toBe(true);
  return read.lifted!;
};

/** A controller of the standard mapping with these places down and its sticks at rest. */
const BUTTONS = Math.max(...Object.values(PAD)) + 1;
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: BUTTONS }, (_, i) => ({ pressed: down.includes(i) })) });

/** The buttons a slot of the controller's list may take in a family (l.309): the ones a cap names, but the fixed two and the D-pad. */
function free(family: string): number[] {
  const { confirm, back } = fixedPlaces(family);
  const cross: readonly number[] = [PAD.up, PAD.down, PAD.left, PAD.right];
  return Object.values(PAD).filter((place) => padCap(place, family) !== null && place !== confirm && place !== back && !cross.includes(place));
}
/**
 * What the app hands the readers once a quick pick is set on a button: the button is set by the word of its
 * cap in the family and kept by the Xbox labels (`boundButton`), and handed by the family's words again
 * (`heldIn`), as src/app/core.ts does both.
 */
const withQuick = (family: string, position: number, place: number): Bindings =>
  heldIn({ controller: boundButton(undefined, family, QUICKS[position]!, 0, padCap(place, family)!) } as Bindings, family);

// ---- the page's lines, as mailed (src/app/game.ts, `pollPad`), over the real LiftChoice ----
const HAND = 'the hand that stands';
const FOCUS_CARD = 'the card in focus';
const cardOf = (i: Intent): string | null => (i.kind === 'confirm' ? FOCUS_CARD : i.kind === 'quick' ? `the card of place ${i.position}` : null);
interface Page { reader: PadReader; lifts: LiftChoice; bindings: Bindings }
/** One reading off the ride, on a hand that takes a press: the cards chosen in it, and the reading. */
function poll(page: Page, now: PadLike, at: string, ride = false): { chosen: string[]; read: Told } {
  const read = page.reader.read(now, ride, false, page.bindings, false) as Told;
  const by = byOf(read, at);
  read.intents.forEach((i, n) => {
    const card = ride ? null : cardOf(i);
    if (card !== null) {
      expect(by[n], `${at}: the button that said ${i.kind}`).toBeTypeOf('number');
      page.lifts.press(padSource(by[n]!), card, HAND);
    }
  });
  const chosen = liftedOf(read, at).map((place) => page.lifts.lift(padSource(place), HAND)).filter((card): card is string => card !== null);
  return { chosen, read };
}
const page = (bindings: Bindings): Page => ({ reader: new PadReader(), lifts: new LiftChoice(), bindings });
/** The readings a button is held through before it lifts: more than one, so a hold is seen to choose nothing. */
const HELD = [0, 1, 2];

describe('a quick pick set on a button chooses its card at the lift of that button, not at its press (037 rule 10; the ruling of Dec 7, 3:33 AM MT)', () => {
  for (const family of FAMILIES) {
    it(`${family}: each button a slot may take, on each quick pick: the press and the hold choose nothing, the lift the card; Confirm's button is up all along`, () => {
      const places = free(family);
      expect(places.length, `${family}: buttons a slot may take`).toBeGreaterThan(0);
      for (const place of places) QUICKS.forEach((_, position) => {
        const at = `${family}, quick pick ${position + 1} on ${padCap(place, family)}`;
        const p = page(withQuick(family, position, place));
        expect(poll(p, pad(), at).chosen, `${at}: at rest`).toEqual([]);
        const press = poll(p, pad([place]), at);
        expect(press.read.intents, `${at}: the press says the quick pick`).toContainEqual({ kind: 'quick', position });
        expect(byOf(press.read, at)[press.read.intents.findIndex((i) => i.kind === 'quick')], `${at}: said by`).toBe(place);
        expect(press.chosen, `${at}: at the press`).toEqual([]);
        for (const n of HELD) expect(poll(p, pad([place]), at).chosen, `${at}: held, reading ${n}`).toEqual([]);
        expect(poll(p, pad(), at).chosen, `${at}: at the lift`).toEqual([cardOf({ kind: 'quick', position })]);
        expect(poll(p, pad(), at).chosen, `${at}: after the lift`).toEqual([]);
      });
    }, QUICK_LIFT_MS);

    it(`${family}: Confirm's button chooses the card in focus at its own lift, on the face the family gives it; the other face's lift chooses nothing`, () => {
      const { confirm, back } = fixedPlaces(family);
      const at = `${family}, Confirm on ${padCap(confirm, family)}`;
      const p = page({ prompts: family } as Bindings);
      poll(p, pad(), at);
      const press = poll(p, pad([confirm]), at);
      expect(press.read.intents, `${at}: the press`).toContainEqual({ kind: 'confirm' });
      expect(byOf(press.read, at)[press.read.intents.findIndex((i) => i.kind === 'confirm')], `${at}: said by`).toBe(confirm);
      expect(press.chosen, `${at}: at the press`).toEqual([]);
      for (const n of HELD) expect(poll(p, pad([confirm]), at).chosen, `${at}: held, reading ${n}`).toEqual([]);
      expect(liftedOf(poll(p, pad([confirm, back]), at).read, at), `${at}: Back's button goes down: nothing lifted`).toEqual([]);
      expect(poll(p, pad([confirm]), at).chosen, `${at}: Back's button lifts while Confirm's is held`).toEqual([]);
      expect(poll(p, pad(), at).chosen, `${at}: at the lift`).toEqual([FOCUS_CARD]);
    }, QUICK_LIFT_MS);

    it(`${family}: a quick pick's button and Confirm's held together: each lift chooses its own card, once`, () => {
      const { confirm } = fixedPlaces(family);
      const place = free(family)[0]!;
      const at = `${family}, quick pick 1 on ${padCap(place, family)} with Confirm`;
      const p = page(withQuick(family, 0, place));
      poll(p, pad(), at);
      expect(poll(p, pad([confirm]), at).chosen, `${at}: Confirm pressed`).toEqual([]);
      expect(poll(p, pad([confirm, place]), at).chosen, `${at}: the quick pick pressed under it`).toEqual([]);
      const first = poll(p, pad([confirm]), at);
      expect(liftedOf(first.read, at), `${at}: the quick pick's button lifts`).toEqual([place]);
      expect(first.chosen, `${at}: the quick pick's button lifts`).toEqual([cardOf({ kind: 'quick', position: 0 })]);
      expect(poll(p, pad(), at).chosen, `${at}: Confirm's lifts`).toEqual([FOCUS_CARD]);
    }, QUICK_LIFT_MS);

    it(`${family}: a button held from the ride into the hand is no press, and its lift is no card's; pressed anew it chooses at its lift`, () => {
      const place = free(family)[0]!;
      const at = `${family}, quick pick 1 on ${padCap(place, family)}, held from the ride`;
      const p = page(withQuick(family, 0, place));
      poll(p, pad(), at, true);
      expect(poll(p, pad([place]), at, true).chosen, `${at}: pressed on the ride`).toEqual([]);
      const opened = poll(p, pad([place]), at);
      expect(opened.read.intents, `${at}: the hand opens under the held button`).toEqual([]);
      expect(opened.chosen, `${at}: the hand opens under the held button`).toEqual([]);
      const up = poll(p, pad(), at);
      expect(liftedOf(up.read, at), `${at}: it lifts`).toEqual([place]);
      expect(up.chosen, `${at}: it lifts`).toEqual([]);
      expect(poll(p, pad([place]), at).chosen, `${at}: pressed anew`).toEqual([]);
      expect(poll(p, pad(), at).chosen, `${at}: lifted`).toEqual([cardOf({ kind: 'quick', position: 0 })]);
    }, QUICK_LIFT_MS);

    it(`${family}: a button that says another deed is said by no button to wait for, and every word a press may wait under is among the words the page drops`, () => {
      const at = `${family}, the rows' own buttons`;
      const p = page({ prompts: family } as Bindings);
      const reroll = padPlace(ownButtons(family)[ROW.reroll]![0]!, family)!;
      poll(p, pad(), at);
      const read = poll(p, pad([reroll, PAD.down]), at).read;
      expect(read.intents.map((i) => i.kind).sort(), `${at}: Reroll's button and the D-pad`).toEqual(['focus', 'reroll']);
      expect(byOf(read, at), `${at}: neither waits for a lift`).toEqual([null, null]);
      const all = sources();
      for (const place of [fixedPlaces(family).confirm, ...free(family)]) expect(all, `${at}: the word of ${padCap(place, family)}`).toContain(padSource(place));
      expect(new Set(all).size, `${at}: each word once`).toBe(all.length);
    }, QUICK_LIFT_MS);
  }
});
