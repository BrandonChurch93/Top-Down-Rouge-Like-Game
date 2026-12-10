// A SLOT OF THE HUD THAT HOLDS A FINAL FORM IS THE KIT'S GOLD-RIMMED SLOT (game-plan/LEAD-RULINGS.md, LR492 (10):
// "A slot holding a final form (evolved or fused) shows its own icon, no rank marks, never the `READY` frame, and
// a gold rim, the kit's `slot.hud.final`"; the cure the screens and app builder ordered of the weapons helper on
// Dec 9, 2026, 3:25 PM MT, before the look sample's line level_up.132: "ONE function in src/ui/bind.ts lays a slot
// by the held thing's form (base: slot.hud with its rank places; evolved or fusion: slot.hud.final, its own
// picture, no rank place, never the READY frame), called by bindHud and by the strip").
// A WORKING PICTURE: the kit's rows `slot.hud` and `slot.hud.final` are not judged, and this is called no more.
//
// READ before this test: the HUD's binder (src/ui/bind.ts `bindHud`) had no rule of a slot's part. A slot kept
// the part its file wrote, so an evolved or a fused weapon stood in the plain slot with five rank places; and the
// four carried files of the hand that write the gold-rimmed slot on a place (level_up, where the HUD's rows stand
// for the strip) drew that place gold-rimmed and without rank places whatever the ride held there.
//
// Held here, over every carried file of the HUD, bound as the page binds it (src/ui/bound.ts) with a ride's
// state whose build holds a weapon on every place, the first of them evolved and the last a fusion:
//   1. A FINAL FORM'S SLOT IS THE GOLD-RIMMED SLOT in the slot's own box, with its own picture and no rank place;
//   2. NEVER THE READY FRAME: no piece that tells a slot ready stands shown on a final form's slot;
//   3. A BASE THING'S SLOT IS TODAY'S: it is the plain slot with its rank places, as many filled as its rank,
//      and outside the final forms' slots the tree is the very tree of the same things held all base;
//   4. THE RIDE DECIDES, NOT THE FILE: a carried file of the hand that writes the gold-rimmed slot on a place
//      draws there a base thing in the plain slot with the rank places of the file's other slots, and a final
//      form gold-rimmed.
// No number of the game is typed here: the things are the data's, the places and the boxes the files' own, the
// rank the ride's.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { fusions, weapons } from '../../src/data/index';
import type { Slot, State } from '../../src/sim/contract/index';
import { bindHud, each, kids } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import type { RunUi } from '../../src/ui/flow';
import { itemOf, shownItem } from '../../src/ui/item-art';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { SLOT_PART } from '../../src/ui/strip-words';
import { makeCore, toHand } from '../app/helpers';
import { RIDES_LOOP_MS } from './fit/patience';
import { layoutsOf } from './fit/walk';
import type { Held } from './fit/walk';

/**
 * This file's own time limit, in ms, for its tests and for the ride before them: it reads the carried files and
 * rides the real loop to an open hand for a ride's state (tests/ui/fit/patience.ts: `RIDES_LOOP_MS` for a test
 * that rides the loop, the greater of the two the rule names). A number of the tests' own patience, none of the game's.
 */
const HUD_SLOT_MS = RIDES_LOOP_MS;
vi.setConfig({ testTimeout: HUD_SLOT_MS, hookTimeout: HUD_SLOT_MS });

/** The HUD's own screen and the hand's, by their folders. */
const HUD = 'hud';
const HAND = 'level_up';
/** The kit's slot of a final form (LR492 (10)); the plain slot of the HUD is src/ui/strip-words.ts `SLOT_PART`. */
const SLOT_FINAL = 'slot.hud.final';
/** The heading of a weapon's own sheet that names its evolved form (src/data/weapons.json, `armoury`; src/ui/item-art.ts). */
const EVOLVED_ID = 'Evolved ID';
/** The forms of a carried thing (src/sim/contract/types.ts `Slot.form`). */
const BASE: Slot['form'] = 'base';
const EVOLVED: Slot['form'] = 'evolved';
const FUSION: Slot['form'] = 'fusion';
/** A weapon's slot of the HUD by its name alone, and the pieces of a slot by what follows its name (src/ui/bind.ts). */
const WEAPON_SLOT = /^weapon slot (\d+)$/;
const RANK_PLACE = / rank pip /;
const READY = / ready /;
const FILLED = /filled/;
/** How many faults a red test shows of all it found. */
const SHOWN = 12;

const weaponSlots = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => WEAPON_SLOT.test(el.name));
const placeOf = (el: LayoutElement): number => Number(el.name.match(WEAPON_SLOT)![1]) - 1;
const rankPlaces = (el: LayoutElement): LayoutElement[] => kids(el).filter((k) => RANK_PLACE.test(k.name));
const pictures = (el: LayoutElement): string[] => kids(el).flatMap((k) => (k.picture !== undefined ? [k.picture] : []));
const isFinal = (slot: Slot): boolean => slot.form !== BASE;
/** A tree with the weapon's slots of the named places emptied of all but their names: what stands outside them. A copy. */
function without(elements: LayoutElement[], places: readonly number[]): LayoutElement[] {
  const copy = structuredClone(elements);
  for (const el of weaponSlots(copy)) if (places.includes(placeOf(el))) { for (const key of Object.keys(el)) if (key !== 'name') delete (el as unknown as Record<string, unknown>)[key]; }
  return copy;
}

describe('a slot of the HUD that holds a final form is the kit\'s gold-rimmed slot, and a base thing\'s slot is as it was', () => {
  let ui: RunUi;
  let huds: Held[];
  let written: Held[];
  /** The ride with a weapon on every place, all base; and the same with the first evolved and the last a fusion. */
  let plain: State;
  let mixed: State;
  let finals: number[];
  /** The dealt ride with the build's weapons replaced. */
  let withWeapons: (held: Slot[]) => State;
  /** A weapon of the data on each of `places` places, as the ride's first weapon is held (its rank, its tick). */
  let baseRow: (places: number) => Slot[];
  const boundHud = (held: Held, state: State): LayoutElement[] => bound(held.screen, held.file, state, ui, true).elements;

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    const dealt = structuredClone(core.state()!);
    ui = core.ui();
    huds = layoutsOf(HUD).filter((held) => weaponSlots(held.file.elements).length > 0);
    written = layoutsOf(HAND).filter((held) => weaponSlots(held.file.elements).some((el) => el.part === SLOT_FINAL));
    const first = dealt.build.weapons[0]!;
    const evolving = Object.keys(weapons).filter((id) => weapons[id]!.armoury[EVOLVED_ID] !== undefined);
    baseRow = (places) => evolving.slice(0, places).map((item) => ({ ...structuredClone(first), item, form: BASE }));
    withWeapons = (held) => { const state = structuredClone(dealt); state.build.weapons = held; return state; };
    const places = weaponSlots(huds[0]!.file.elements).length;
    const row = baseRow(places);
    plain = withWeapons(row);
    const last = row.length - 1;
    finals = [0, last];
    mixed = withWeapons(row.map((slot, at) => (at === 0 ? { ...slot, form: EVOLVED } : at === last ? { ...slot, item: Object.keys(fusions)[0]!, form: FUSION } : slot)));
  });

  it('stands on what it reads: the kit holds the plain slot and the gold-rimmed one, the data an evolved form and a fusion, every file of the HUD the same count of weapon slots and a weapon for each, and files of the hand write the gold-rimmed slot', () => {
    expect(COMMITTED.parts[SLOT_PART]).toBeDefined();
    expect(COMMITTED.parts[SLOT_FINAL]).toBeDefined();
    expect(huds.length).toBeGreaterThan(0);
    expect(written.length).toBeGreaterThan(0);
    const places = weaponSlots(huds[0]!.file.elements).length;
    expect(new Set(huds.map((held) => weaponSlots(held.file.elements).length))).toEqual(new Set([places]));
    expect(plain.build.weapons.length).toBe(places);
    expect(finals[0]).not.toBe(finals[1]);
    expect(mixed.build.weapons.map((slot) => slot.form)).toEqual(plain.build.weapons.map((_, at) => (at === finals[0] ? EVOLVED : at === finals[1] ? FUSION : BASE)));
    // The evolved weapon is shown by another picture than its base, the fusion by its own.
    expect(shownItem(mixed.build.weapons[finals[0]!]!)).not.toBe(mixed.build.weapons[finals[0]!]!.item);
    expect(Object.keys(fusions)).toContain(shownItem(mixed.build.weapons[finals[1]!]!));
    // No file of the HUD writes the gold-rimmed slot itself: the ride alone can ask for it there.
    expect(huds.filter((held) => weaponSlots(held.file.elements).some((el) => el.part === SLOT_FINAL)).map((held) => held.name)).toEqual([]);
    console.log(`the HUD's final slot: ${huds.length} files of the HUD hold ${places} weapon slots each; ${written.length} files of the hand write the gold-rimmed slot`);
  });

  it('1. A FINAL FORM\'S SLOT IS THE GOLD-RIMMED SLOT in the slot\'s own box, with its own picture and no rank place', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const held of huds) {
      const own = weaponSlots(held.file.elements);
      for (const el of weaponSlots(boundHud(held, mixed))) {
        const slot = mixed.build.weapons[placeOf(el)]!;
        if (!isFinal(slot)) continue;
        seen += 1;
        const got = [el.part, el.box, pictures(el).map(itemOf), rankPlaces(el).length];
        const want = [SLOT_FINAL, own.find((o) => o.name === el.name)?.box, [shownItem(slot)], 0];
        if (JSON.stringify(got) !== JSON.stringify(want)) faults.push(`${held.name}, ${el.name} (${slot.form}): ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
      }
    }
    console.log(`the HUD's final slot: ${seen} slots of a final form read, ${faults.length} not the gold-rimmed slot with its picture alone`);
    expect(seen).toBe(huds.length * finals.length);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('2. NEVER THE READY FRAME: no piece that tells a slot ready stands shown on a final form\'s slot', () => {
    const faults: string[] = [];
    for (const held of huds) {
      const laid = boundHud(held, mixed);
      const names = weaponSlots(laid).filter((el) => isFinal(mixed.build.weapons[placeOf(el)]!)).map((el) => el.name);
      for (const el of each(laid)) if (el.hidden !== true && names.some((name) => el.name.startsWith(`${name}${READY.source}`))) faults.push(`${held.name}: ${el.name}`);
    }
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('3. A BASE THING\'S SLOT IS TODAY\'S: the plain slot with its rank places, as many filled as its rank, and outside the final forms\' slots the tree is that of the same things held all base', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const held of huds) {
      const laid = boundHud(held, mixed);
      const all = boundHud(held, plain);
      for (const el of weaponSlots(laid)) {
        const slot = mixed.build.weapons[placeOf(el)]!;
        if (isFinal(slot)) continue;
        seen += 1;
        const marks = rankPlaces(el);
        const got = [el.part, pictures(el).map(itemOf), marks.length > 0, marks.filter((k) => FILLED.test(k.state ?? '')).length];
        const want = [SLOT_PART, [slot.item], true, Math.min(slot.rank, marks.length)];
        if (JSON.stringify(got) !== JSON.stringify(want)) faults.push(`${held.name}, ${el.name}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
      }
      if (JSON.stringify(without(laid, finals)) !== JSON.stringify(without(all, finals))) faults.push(`${held.name}: the tree outside the final forms' slots is not that of the things held all base`);
      // And held all base, every slot is the file's own part: the binder gives a base thing no other slot.
      for (const el of weaponSlots(all)) if (el.part !== SLOT_PART) faults.push(`${held.name}, ${el.name}, all base: ${el.part}`);
    }
    console.log(`the HUD's final slot: ${seen} slots of a base thing read beside a final form, ${faults.length} faults`);
    expect(seen).toBe(huds.length * (plain.build.weapons.length - finals.length));
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('4. THE RIDE DECIDES, NOT THE FILE: a file of the hand that writes the gold-rimmed slot on a place draws there a base thing in the plain slot with the rank places of the file\'s other slots, and a final form gold-rimmed', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const held of written) {
      const own = weaponSlots(held.file.elements);
      const at = own.filter((el) => el.part === SLOT_FINAL).map(placeOf);
      // The rank places a filled plain slot of the file holds: every slot of a file has one size.
      const places = Math.max(...own.filter((el) => el.part === SLOT_PART).map((el) => rankPlaces(el).length));
      const row = baseRow(own.length);
      const base = structuredClone(held.file.elements);
      bindHud(base, withWeapons(row));
      const gold = structuredClone(held.file.elements);
      bindHud(gold, withWeapons(row.map((slot, i) => (at.includes(i) ? { ...slot, form: EVOLVED } : slot))));
      for (const place of at) {
        seen += 1;
        const plainSlot = weaponSlots(base).find((el) => placeOf(el) === place)!;
        const goldSlot = weaponSlots(gold).find((el) => placeOf(el) === place)!;
        const got = [plainSlot.part, rankPlaces(plainSlot).length, pictures(plainSlot).map(itemOf), goldSlot.part, rankPlaces(goldSlot).length, plainSlot.box, goldSlot.box];
        const box = own.find((el) => placeOf(el) === place)!.box;
        const want = [SLOT_PART, places, [row[place]!.item], SLOT_FINAL, 0, box, box];
        if (JSON.stringify(got) !== JSON.stringify(want)) faults.push(`${held.name}, weapon slot of place ${place}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
      }
    }
    console.log(`the HUD's final slot: ${seen} places the hand's files write gold-rimmed, ${faults.length} not decided by the ride`);
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });
});
