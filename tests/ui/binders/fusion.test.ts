// The binder of a fusion's reveal: the two weapons used, the weapon made, what it does and the slot that comes
// free, on the four moments; the reveal's own two buttons; when it shows. The fusion is chosen from a chest
// through the rules. Every expectation is read from the data, the state or the file as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { fusions, weapons } from '../../../src/data/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import type { DataId, Recipe } from '../../../src/sim/index';
import { each } from '../../../src/ui/bind';
import { chestOf } from '../../../src/ui/binders/chest';
import { changeOf } from '../../../src/ui/binders/evolve_fuse_choice';
import { CONTINUE, KEY_RECIPE, MOMENTS, SKIP, atRest, bind, fusionOf, momentOf, onward, press, revealOf, screens, weaponsAfter } from '../../../src/ui/binders/fusion';
import { BINDERS } from '../../../src/ui/bound';
import type { LayoutElement } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import { FUSE, FUSION, PARENT_A, PARENT_B, chestWith, rideOn, uiWith } from './run_screens_helpers';
import { ROAD_BACK, WINDOWS, boundBy, everyFile, inWindow, momentsOf, said, showing, wordFaults } from './screens3_helpers';
import { ruled } from './g3-rules';

const SCREEN = screens[0];
const files = everyFile(SCREEN);
const REST = MOMENTS[MOMENTS.length - 1]!;
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const EVOLVE: Recipe = { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] };
const MADE = fusions[FUSION]!.armoury['Shown name']!;
const fileId = (el: LayoutElement): string => el.picture!.split('/').pop()!.split('.')[0]!;
const pictures = (elements: LayoutElement[]): string[] => [...showing(elements)].filter((el) => el.picture !== undefined).map(fileId);
const sayings = (elements: LayoutElement[]): string[] => [...showing(elements)].filter((el) => el.text_key !== undefined || el.name_id !== undefined || el.text !== undefined).map(said);
/** The strip of slots on a card: its slots in order, each with the picture it holds or null. */
const strips = (elements: LayoutElement[]): { part: string; art: string | null; name: string }[] =>
  [...showing(elements)].filter((el) => el.name.startsWith('card ')).flatMap((card) => [...showing([card])]).flatMap((group) => (group.children ?? []).filter((k) => k.part?.startsWith('slot.') === true))
    .map((slot) => ({ part: slot.part!, name: slot.name, art: (slot.children ?? []).find((k) => k.picture !== undefined)?.picture?.split('/').pop()!.split('.')[0] ?? null }));

describe('the binder of a fusion\'s reveal', () => {
  it('is found by its file; its moments are the folder\'s, in the reveal\'s order', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect([...MOMENTS].sort()).toEqual(momentsOf(SCREEN).sort());
    expect(files.length).toBeGreaterThan(0);
  });

  it('the reveal is the app\'s: with none given the screen does not show; with one it runs moment by moment to the card at rest', () => {
    const { state } = chestWith([FUSE]);
    expect(fusionOf(state)).toEqual(changeOf(FUSION));
    expect(chestOf(state)!.stage).toBe('summary');
    // No field of the state says how far a reveal has come (exact-rules D7: the reveal is visual only).
    expect(momentOf(state, uiWith())).toBeNull();
    let reveal = revealOf(state)!;
    expect(reveal.chestId).toBe(chestOf(state)!.chestId);
    for (const moment of MOMENTS) {
      expect(momentOf(state, uiWith({ reveal }))).toBe(moment);
      expect(atRest(reveal)).toBe(moment === REST);
      reveal = onward(reveal);
    }
    expect(momentOf(state, uiWith({ reveal }))).toBe(REST);
    // Another chest's reveal, a lost controller, an evolution, a chest with no change, no chest: not this screen.
    expect(momentOf(state, uiWith({ reveal: { ...reveal, chestId: reveal.chestId + 1 } }))).toBeNull();
    expect(momentOf(state, { ...uiWith({ reveal }), controllerLost: true })).toBeNull();
    const evolved = chestWith([EVOLVE]).state;
    expect(fusionOf(evolved)).toBeNull();
    expect(revealOf(evolved)).toBeNull();
    // The premise of the line below: the evolution's chest stands on its summary too, so its null is the kind's.
    expect(chestOf(evolved)!.stage).toBe('summary');
    expect(momentOf(evolved, uiWith({ reveal: { chestId: chestOf(evolved)!.chestId, step: 0 } }))).toBeNull();
    expect(revealOf(chestWith([]).state)).toBeNull();
    expect(revealOf(rideOn().state)).toBeNull();
  });

  it('Skip lands on the card at rest, CONTINUE there leaves the reveal, Back and every other press do nothing', () => {
    const first = revealOf(chestWith([FUSE]).state)!;
    const rest = press(first, SKIP)!;
    expect(atRest(first)).toBe(false);
    expect(atRest(rest)).toBe(true);
    expect(press(onward(first), SKIP)).toEqual(rest);
    expect(press(rest, SKIP)).toEqual(rest);
    expect(press(first, CONTINUE)).toEqual(first);
    expect(press(rest, CONTINUE)).toBeNull();
    for (const reveal of [first, rest]) expect(press(reveal, ROAD_BACK)).toEqual(reveal);
    // The controls the files leave live are these two and no other: Skip before the rest, CONTINUE on it.
    const { state } = chestWith([FUSE]);
    for (const moment of MOMENTS) {
      for (const window of WINDOWS) {
        const made = inWindow(bind, SCREEN, moment, window, state);
        expect(made).not.toBeNull();
        expect(made!.controls.filter((k) => k.enabled).map((k) => k.id)).toEqual([moment === REST ? CONTINUE : SKIP]);
      }
    }
  });

  it('every moment names the weapon made and shows its two parents or the card of what is made, in every file', () => {
    const { state } = chestWith([FUSE]);
    const parents = [PARENT_A, PARENT_B].map(nameOf);
    expect(new Set([MADE, ...parents]).size).toBe(parents.length + 1);
    for (const { moment, file } of files) {
      const before = JSON.stringify(file);
      const elements = boundBy(bind, SCREEN, file, state);
      expect(JSON.stringify(file)).toBe(before);
      const says = sayings(elements);
      expect(says).toContain(words('run.fuse.title'));
      expect(says).toContain(MADE);
      expect(wordFaults(elements)).toEqual([]);
      const cards = [...showing(elements)].filter((el) => el.name.startsWith('card ') && (el.children ?? []).some((k) => k.picture !== undefined));
      const made = cards.filter((card) => pictures(card.children ?? []).includes(FUSION));
      const used = cards.filter((card) => !made.includes(card));
      if (used.length > 0) {
        // The two weapons used, each by its picture and its name, in the data's order; no card of the weapon made yet.
        expect(made).toEqual([]);
        expect(used.map((card) => pictures(card.children ?? []))).toEqual([[PARENT_A], [PARENT_B]]);
        expect(used.map((card) => sayings(card.children ?? []))).toEqual(parents.map((name) => [name]));
      } else {
        expect(made.length).toBe(1);
        const card = sayings(made[0]!.children ?? []);
        expect(card).toContain(MADE);
        const recipe = words(KEY_RECIPE, { weapon_a: parents[0]!, weapon_b: parents[1]! });
        if (moment === REST) {
          expect(card).toContain(words(`card.fusion.${FUSION}.desc`));
          expect(card).toContain(words('run.fuse.slot_freed'));
          // STAND-IN ui.mount-cue: the sample's cue is not shown as this change's.
          expect([...showing(elements)].filter((el) => el.name.startsWith('mount cue'))).toEqual([]);
        } else expect(card).toContain(recipe);
      }
    }
  });

  it('what it lays is the run\'s and not the file\'s: a file whose sample is turned about is bound to the same as the file as carried', () => {
    const { state } = chestWith([FUSE]);
    const other = (id: string): DataId => (id === PARENT_A ? PARENT_B : PARENT_A);
    // The sample turned by the file's own values and the stage's two parents, none typed: every name takes a
    // parent's id that is not its own, a parent's picture beside a name takes the other parent's, the recipe's
    // blanks change places, and the key that bears the made one's id bears a parent's.
    const turn = (elements: LayoutElement[]): LayoutElement[] => {
      const copy = structuredClone(elements);
      for (const el of each(copy)) {
        if (el.name_id !== undefined) el.name_id = other(el.name_id);
        if (el.text_key?.includes(FUSION) === true) el.text_key = el.text_key.replace(FUSION, other(FUSION));
        if (el.text_key === KEY_RECIPE && el.vars !== undefined) {
          const values = Object.values(el.vars).reverse();
          el.vars = Object.fromEntries(Object.keys(el.vars).map((blank, i) => [blank, values[i]!]));
        }
        if (!(el.children ?? []).some((k) => k.name_id !== undefined)) continue;
        for (const k of el.children ?? []) if (k.picture !== undefined && [PARENT_A, PARENT_B].includes(fileId(k))) k.picture = k.picture.replace(fileId(k), other(fileId(k)));
      }
      return copy;
    };
    for (const { file } of files) {
      const turned = { ...file, elements: turn(file.elements) };
      // The stage's own guard: the turn changed the file's sample.
      expect(turned.elements).not.toEqual(file.elements);
      expect(boundBy(bind, SCREEN, turned, state)).toEqual(boundBy(bind, SCREEN, file, state));
    }
  });

  it('the card at rest shows the weapons as the fusion leaves them: the fusion in the earlier parent\'s slot, the other gone, the next slot freed', () => {
    const { state } = chestWith([FUSE]);
    const change = fusionOf(state)!;
    const carried = state.build.weapons.map((slot) => slot.item);
    const after = weaponsAfter(state, change);
    // exact-rules D4, as the rules make it at Collect: one weapon fewer, the fusion where the earlier parent stood.
    expect(after.length).toBe(carried.length - 1);
    expect(after.findIndex((slot) => slot.item === FUSION)).toBe(Math.min(carried.indexOf(PARENT_A), carried.indexOf(PARENT_B)));
    expect(after.filter((slot) => slot.fused).map((slot) => slot.item)).toEqual([FUSION]);
    expect(after.map((slot) => slot.item).filter((item) => item === PARENT_A || item === PARENT_B)).toEqual([]);
    const collected = chestWith([FUSE]);
    for (let overlay = collected.state.run.overlay; overlay !== null && collected.state.run.gateTick < overlay.inputFrom; overlay = collected.state.run.overlay) collected.step([]);
    collected.step([{ type: 'prompt', prompt: 'chestCollect' }]);
    expect(chestOf(collected.state)).toBeNull();
    expect(collected.state.build.weapons.map((slot) => slot.item)).toEqual(after.map((slot) => slot.item));
    // Once made, the build is shown as it stands.
    expect(weaponsAfter(collected.state, change)).toEqual(after);
    for (const { file } of files.filter((f) => f.moment === REST)) {
      const composed = strips(file.elements);
      const strip = strips(boundBy(bind, SCREEN, file, state));
      expect(composed.length).toBeGreaterThan(0);
      expect(strip.length).toBe(composed.length);
      expect(strip.length).toBeGreaterThan(after.length);
      expect(strip.map((slot) => slot.art)).toEqual(composed.map((_, i) => after[i]?.item ?? null));
      // The fusion's slot wears the part the file gives the sample's fusion; the freed slot's name follows the weapons.
      const final = composed.find((slot) => slot.art !== null && slot.part !== composed[0]!.part)!.part;
      expect(strip.map((slot) => slot.part === final)).toEqual(composed.map((_, i) => after[i]?.fused === true));
      const freed = composed.filter((slot) => slot.art === null)[0]!.name;
      expect(strip.findIndex((slot) => slot.name === freed)).toBe(after.length);
      expect(new Set(strip.map((slot) => slot.name)).size).toBe(strip.length);
    }
  });

  it('leaves a file as it stands with no run, no chest or a chest that made no fusion', () => {
    const others = [chestWith([EVOLVE]).state, chestWith([]).state, rideOn().state];
    const own = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => el.name_id !== undefined || /^(part \d+|card .*|new card.*)$/.test(el.name));
    for (const { file } of files) {
      expect(boundBy(bind, SCREEN, file)).toEqual(ruled(file.elements));
      expect(own(file.elements).length).toBeGreaterThan(0);
      for (const state of others) expect(own(boundBy(bind, SCREEN, file, state))).toEqual(own(ruled(file.elements)));
    }
  });
});
