// THE CAPS OF THE BANISH PROMPT'S TWO BUTTONS, BY THE DEVICE AND THE RING (the lead's order of Dec 7, 2026,
// 9:45 PM MT: "the Banish panels caps binder over the landed pieces, as ruled before (Esc on CANCEL and Enter on
// BANISH with keys; with a controller the buttons the game binds for Back and for confirm)"; his ruling of Dec 6,
// 10:23 PM MT: "CANCEL the cap of Back always, BANISH the cap of the confirm key only in focus"; game-plan/
// SCREENS-run.md l.1050 to l.1051; "by the finger no cap is drawn").
//
// The pieces are the second screens helper's (rev 85adbeb7): each button of a built file of the prompt, on the
// shapes with keys, holds a cap of the keyboard and a cap of the controller. The app says which device leads
// and where its ring stands (`RunFacts.promptCaps`); the binder shows of each pair the one cap the ruling asks.
// Held here, on every built file of the prompt:
//  - no fact, or a finger: no cap, and the word in the middle of the whole plate (no room kept for a cap);
//  - keys: Back's cap on CANCEL wherever the ring stands; the confirm's cap on BANISH only with the ring on it;
//  - a controller: the same, by the controller's caps;
//  - a mouse (the keyboard's caps, no ring): Back's cap on CANCEL alone;
//  - the state a file's own sample shows binds to the file's own buttons;
//  - composed, each cap shown stands on its button's plate and the button's word does not meet it;
//  - a shape whose file holds no caps (the two phones) is bound alike whatever the fact says.
// No number of the game is typed here.
import { beforeAll, describe, expect, it } from 'vitest';
import type { HandOverlay, State } from '../../src/sim/contract/index';
import { each } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/level_up';
import { BUILT } from '../../src/ui/binders/remap_keys';
import type { RunUi } from '../../src/ui/flow';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement } from '../../src/ui/layouts';
import type { RunFacts } from '../../src/ui/run-moments';
import tailPlates from '../../src/ui/tail-plates.json';
import { words } from '../../src/ui/words';
import { makeCore, toHand } from '../app/helpers';
import { carried } from './binders/g2-kit';
import type { Carried } from './binders/g2-kit';
import { blockOf, composed, holds, linesOf, meetsBy, ready, within } from './warning-walk';
import type { Word } from './warning-walk';

/** This test reads the carried files of the prompt and composes them: its own limit, in ms. */
const READS_FILES_MS = 60_000;
const PROMPT = 'banish_confirm';
const NONE = 0;
/** The two buttons of the prompt, by their words' keys: Back's (game-plan/SCREENS-run.md l.1051: Back "activates `Cancel`") and the confirm's. */
const BACK = 'run.card.cancel';
const CONFIRM = 'run.card.banish_confirm';
const DEVICES = ['keys', 'pad'] as const;
type Device = (typeof DEVICES)[number];
type Caps = NonNullable<RunFacts['promptCaps']>;
/** The kit's key caps, by the beginnings of their parts' names (src/ui/tail-plates.json `caps`). */
const KEY_CAPS = (tailPlates as unknown as { caps: string[] }).caps;
/** A cap of a button, as the built files name it (pipeline/compose/moments/banish_confirm.py). */
const capName = (button: LayoutElement, by: Device): string => `${button.name} cap ${by}`;
const capsOf = (button: LayoutElement): LayoutElement[] => (button.children ?? []).filter((kid) => DEVICES.some((by) => kid.name === capName(button, by)));
const shown = (el: LayoutElement): boolean => el.hidden !== true;
/** The kit's part a composed thing is drawn by; null for a word and for a thing of no part. */
const partOf = (it: Item): string | null => (it.kind === 'text' || it.piece === undefined ? null : it.piece.part);
const button = (elements: LayoutElement[], key: string): LayoutElement => {
  const found = [...each(elements)].filter((el) => el.text_key === key).pop();
  if (found === undefined) throw new Error(`no button of ${key}`);
  return found;
};
/** What stands on the two buttons: the names of the caps shown, Back's button first. */
const standing = (elements: LayoutElement[]): string[][] => [BACK, CONFIRM].map((key) => capsOf(button(elements, key)).filter(shown).map((cap) => cap.name));

describe('the caps of the Banish prompt, by the device and the ring', () => {
  let dealt: State;
  let ui: RunUi;
  const built = carried(PROMPT).filter((of) => of.moment.endsWith(BUILT));
  const capped = built.filter((of) => capsOf(button(of.file.elements, BACK)).length > NONE);
  const bare = built.filter((of) => !capped.includes(of));
  const bound = (of: Carried, caps: RunFacts['promptCaps'] | undefined): LayoutElement[] => {
    const state = structuredClone(dealt);
    (state.run.overlay as HandOverlay).banishAsk = NONE;
    const elements = structuredClone(of.file.elements);
    bind(elements, { screen: PROMPT, state, ui: { ...ui, ...(caps === undefined ? {} : { promptCaps: caps }) }, file: of.file });
    return elements;
  };
  /** Every saying of the fact: each device, the ring on each button, on something else, and nowhere. */
  const facts: Caps[] = DEVICES.flatMap((by) => [BACK, CONFIRM, 'card:0', null].map((on) => ({ by, on })));
  /** What the ruling asks to stand, as `standing` reads it. */
  const asked = (of: Carried, caps: Caps): string[][] => [
    [capName(button(of.file.elements, BACK), caps.by)],
    caps.on === CONFIRM ? [capName(button(of.file.elements, CONFIRM), caps.by)] : [],
  ];

  beforeAll(async () => {
    await ready();
    const core = makeCore();
    toHand(core);
    dealt = core.state()!;
    ui = core.ui();
  }, READS_FILES_MS);

  it('stands on built files of both kinds: with a cap of each device on each button, and with none', () => {
    expect(capped.length).toBeGreaterThan(NONE);
    expect(bare.length).toBeGreaterThan(NONE);
    for (const of of capped) for (const key of [BACK, CONFIRM]) expect([of.name, key, capsOf(button(of.file.elements, key)).map((cap) => cap.name)]).toEqual([of.name, key, DEVICES.map((by) => capName(button(of.file.elements, key), by))]);
  }, READS_FILES_MS);

  it('with no fact, or by a finger, no cap stands and no button keeps a room for one', () => {
    for (const of of capped) for (const caps of [undefined, null]) {
      const elements = bound(of, caps);
      expect([of.name, standing(elements)]).toEqual([of.name, [[], []]]);
      expect([of.name, [BACK, CONFIRM].map((key) => button(elements, key).pad)]).toEqual([of.name, [undefined, undefined]]);
    }
  }, READS_FILES_MS);

  it('Back\'s cap stands on CANCEL always, the confirm\'s on BANISH only under the ring, by the device that leads', () => {
    for (const of of capped) for (const caps of facts) {
      const elements = bound(of, caps);
      expect([of.name, caps, standing(elements)]).toEqual([of.name, caps, asked(of, caps)]);
      // A button with no cap keeps no room for one.
      if (caps.on !== CONFIRM) expect([of.name, caps, button(elements, CONFIRM).pad]).toEqual([of.name, caps, undefined]);
    }
  }, READS_FILES_MS);

  it('the state a file\'s own sample shows binds to the file\'s own two buttons', () => {
    let samples = NONE;
    for (const of of capped) {
      const own = standing(of.file.elements);
      const by = DEVICES.find((device) => own.flat().some((name) => name.endsWith(` ${device}`)));
      const ring = [BACK, CONFIRM].find((key) => (button(of.file.elements, key) as { focus?: boolean }).focus === true) ?? null;
      const caps = by === undefined ? null : { by, on: ring };
      if (caps !== null) samples += [NONE].length;
      const elements = bound(of, caps);
      for (const key of [BACK, CONFIRM]) expect([of.name, key, button(elements, key)]).toEqual([of.name, key, button(of.file.elements, key)]);
    }
    // A sample of the files shows a cap: the binder is held to the composer's own picture, not to itself alone.
    expect(samples).toBeGreaterThan(NONE);
  }, READS_FILES_MS);

  it('composed, each cap shown stands on its button\'s plate and the button\'s word does not meet it', () => {
    for (const of of capped) for (const caps of facts) {
      const elements = bound(of, caps);
      const items = composed({ ...of.file, elements });
      for (const key of [BACK, CONFIRM]) {
        const el = button(elements, key);
        const word = items.filter((it): it is Word => it.kind === 'text' && it.alpha > NONE && it.text.toUpperCase() === words(key).toUpperCase()).pop();
        expect([of.name, caps, key, word !== undefined]).toEqual([of.name, caps, key, true]);
        const plate = items.filter((it) => partOf(it) === el.part && holds(it.rect, word!.rect)).pop();
        expect([of.name, caps, key, plate !== undefined]).toEqual([of.name, caps, key, true]);
        const drawn = items.filter((it) => partOf(it) !== null && it.alpha > NONE && KEY_CAPS.some((cap) => partOf(it)!.startsWith(cap)) && holds(plate!.rect, it.rect));
        expect([of.name, caps, key, drawn.map(partOf)]).toEqual([of.name, caps, key, capsOf(el).filter(shown).map((cap) => cap.part)]);
        const block = blockOf(word!, el, linesOf(word!, el, of.file)).rect;
        expect([of.name, caps, key, within(block, plate!.rect)]).toEqual([of.name, caps, key, true]);
        for (const cap of drawn) {
          expect([of.name, caps, key, within(cap.rect, plate!.rect)]).toEqual([of.name, caps, key, true]);
          expect([of.name, caps, key, meetsBy(block, cap.rect)]).toEqual([of.name, caps, key, false]);
        }
      }
    }
  }, READS_FILES_MS);

  it('a shape whose file holds no caps is bound alike whatever the fact says', () => {
    for (const of of bare) {
      const plain = bound(of, null);
      for (const caps of facts) expect([of.name, caps, bound(of, caps)]).toEqual([of.name, caps, plain]);
    }
  }, READS_FILES_MS);
});
