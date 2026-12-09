// THE BUILD STRIP OF THE HAND: ITS PLACES, WHAT TELLS A PLACE READY, AND THE SLOT A PLACE IS DRAWN WITH (the look
// sample's line level_up.132, research/round7/compose/STAND-INS.md "level_up 132": "The slot with its rank places
// | The strip, where drawn | The first kit's `slot`; the five rank places drawn by code | ... It ends when the
// strip takes `slot.hud`, and `slot.hud.final` for a final form, through one slot drawing for the HUD, the strip
// and the Pause's Build rows"; the piece as the screens and app builder named it to the weapons helper on Dec 9,
// 2026, 3:22 PM MT, and his yes of 3:35 PM MT to the cure of the strip's ready pieces before it).
// A WORKING PICTURE: the kit's rows `slot.hud` and `slot.hud.final` are not judged, and this is called no more.
//
// READ before this test (MEASURED Dec 9, 2026, by binding hand_short_two_items_heal_sideways_phone with the first
// hand's state): the strip's binder (src/ui/binders/level_up.ts) took every piece whose name begins
// "build strip slot N" for a place, the pieces that tell a place ready among them ("build strip slot N ready
// frame", "... ready star"), and the first of those, having no child, for the pattern of an empty slot. On the
// carried files that draw ready pieces on the strip every empty place was drawn as the gold READY frame, the
// stars became frames, and the first weapon wore the sample's state of a ready slot whatever the rules said.
//
// Held here, over every carried file of level_up that holds the strip, bound as the page binds it
// (src/ui/bound.ts) with a ride's state: the first hand's own, and a ride that holds a weapon on every place,
// some of them ready to evolve by the rules' own door (src/sim/cards/told.ts `slotReady`):
//   R1. A PLACE OF THE STRIP IS A SLOT'S PIECE ALONE ("build strip slot N, <thing>"): the bound strip holds the
//       file's places in the file's order and boxes with the file's other pieces between them where the file
//       lays them; a held place shows the held thing's picture, an empty one nothing; no place is drawn with
//       the part of a ready piece;
//   R2. THE READY PIECES OF A PLACE SHOW WHERE THE RULES' DOOR SAYS THE WEAPON HELD THERE READY, as the file
//       lays them (on a place the file drew none on, the file's own pieces of another place, moved by as much
//       as the two places stand apart), and are hidden everywhere else; a file that draws none gets none;
//   R3. A SLOT WEARS THE FILE'S STATE OF A READY SLOT where its weapon is ready and the file's state of a
//       filled slot elsewhere.
//
// THE PIECE ITSELF (level_up.132, the screens and app builder's rule of 3:22 PM MT and his yes of 3:25 PM MT:
// "each slot of the Level Up's build strip is laid with the part the HUD lays for a slot: `slot.hud`, and
// `slot.hud.final` where the item in it is in its final form, BY THE SAME ONE FUNCTION the HUD's binder uses",
// src/ui/bind.ts `laySlot`; "The slot's box is not moved; the rank places, the ready frame, the ready star and
// the rule stay as they are"), held with a third ride, whose first weapon is evolved and whose last is a fusion:
//   S1. EVERY PLACE IS OF THE PART THE HUD'S SLOT OF THE SAME THING IS OF in the HUD's own file of the same
//       family and Text size, bound with the same ride; none is of the first kit's `slot`;
//   S2. A FINAL FORM SHOWS NO RANK PLACE; A BASE THING KEEPS THE FILE'S RANK PLACES, as many filled as its rank;
//   S3. EVERY OTHER PIECE OF THE STRIP IS THE FILE'S, and an empty place is dimmed as the file dims one (where
//       the file draws no empty place, as the standard hand's file of the same family and Text size does; where
//       that one draws no strip either, the place stands undimmed and the files are counted and told: OPEN).
// No number of the game is typed here: the things are the data's, the places, the boxes and the states the
// files' own, the ranks the ride's and the files' count of rank places, ready is the rules' word.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { fusions, relics, weapons } from '../../src/data/index';
import { slotReady } from '../../src/sim/cards/told';
import type { Slot, State } from '../../src/sim/contract/index';
import { each, kids, setPips } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import { HAND_STANDARD } from '../../src/ui/flow';
import type { RunUi } from '../../src/ui/flow';
import { itemOf, shownItem } from '../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { makeCore, toHand } from '../app/helpers';
import { RIDES_LOOP_MS } from './fit/patience';
import { layoutsOf } from './fit/walk';
import type { Held } from './fit/walk';

/**
 * This file's own time limit, in ms, for its tests and for the ride before them: it reads the carried files and
 * rides the real loop to an open hand for a ride's state (tests/ui/fit/patience.ts: `RIDES_LOOP_MS` for a test
 * that rides the loop, the greater of the two the rule names). A number of the tests' own patience, none of the game's.
 */
const STRIP_SLOT_MS = RIDES_LOOP_MS;
vi.setConfig({ testTimeout: STRIP_SLOT_MS, hookTimeout: STRIP_SLOT_MS });

/** The hand's screen and the HUD's own, by their folders. */
const HAND = 'level_up';
const HUD = 'hud';
/** A slot of the build on the HUD, by its name alone, and whether it is a weapon's (src/ui/bind.ts). */
const HUD_SLOT = /^(weapon|relic) slot \d+$/;
const HUD_WEAPON = /^weapon /;
/** The first kit's slot, which the strip was drawn with (research/round7/compose/STAND-INS.md "level_up 132"). */
const FIRST_KIT_SLOT = 'slot';
/** The strip, its rule between the weapons and the relics, and a place of it, as the carried files name them. */
const STRIP = 'build strip';
const RULE = 'build strip rule';
const PLACE = /^(build strip slot \d+), /;
/** What follows a place's number on the pieces that tell it ready. */
const READY = ' ready ';
const RANK_PLACE = / rank pip /;
/** The heading of a weapon's own sheet that names its evolved form (src/data/weapons.json, `armoury`; src/ui/item-art.ts). */
const EVOLVED_ID = 'Evolved ID';
const BASE: Slot['form'] = 'base';
const EVOLVED: Slot['form'] = 'evolved';
const FUSION: Slot['form'] = 'fusion';
/** A box begins with its left and its top. */
const [X, Y] = [0, 1] as const;
/** How many faults a red test shows of all it found. */
const SHOWN = 12;

const stripOf = (elements: LayoutElement[]): LayoutElement | undefined => [...each(elements)].find((el) => el.name === STRIP);
const placesOf = (strip: LayoutElement): LayoutElement[] => kids(strip).filter((el) => PLACE.test(el.name));
const numberOf = (place: LayoutElement): string => place.name.match(PLACE)![1]!;
/** The pieces that tell a place ready, shown or hidden. */
const readyOf = (strip: LayoutElement, place: LayoutElement): LayoutElement[] => kids(strip).filter((el) => el.name.startsWith(`${numberOf(place)}${READY}`));
const isReadyPiece = (strip: LayoutElement, el: LayoutElement): boolean => placesOf(strip).some((place) => el.name.startsWith(`${numberOf(place)}${READY}`));
const kindOf = (piece: LayoutElement): string => piece.name.slice(piece.name.indexOf(READY));
const rankPlaces = (el: LayoutElement): LayoutElement[] => kids(el).filter((k) => RANK_PLACE.test(k.name));
const pictures = (el: LayoutElement): (string | null)[] => kids(el).flatMap((k) => (k.picture !== undefined ? [itemOf(k.picture)] : []));
/** A piece's name with the thing of a place left out of it: the place by its number alone. */
const bare = (el: LayoutElement): string => (PLACE.test(el.name) ? numberOf(el) : el.name);
/** What the ride holds on each place of a strip: the weapons left of the rule in their order, the relics right of it. */
function heldOn(strip: LayoutElement, state: State): { place: LayoutElement; slot: Slot | undefined; weapon: boolean }[] {
  const rule = kids(strip).find((el) => el.name === RULE)!;
  let w = 0;
  let r = 0;
  return placesOf(strip).map((place) => {
    const weapon = place.box![X]! < rule.box![X]!;
    return { place, weapon, slot: weapon ? state.build.weapons[w++] : state.build.relics[r++] };
  });
}

/** What follows the moment in a carried file's name: its family and its Text size (src/ui/layouts.ts `layoutPath`). */
const lookOf = (held: Held): string => held.name.slice(held.name.lastIndexOf(`_${held.file.shape}`));
/** The slots of a HUD's tree, the weapons' and the relics', each in the file's order. */
function hudSlots(elements: LayoutElement[]): { weapons: LayoutElement[]; relics: LayoutElement[] } {
  const all = [...each(elements)].filter((el) => HUD_SLOT.test(el.name));
  return { weapons: all.filter((el) => HUD_WEAPON.test(el.name)), relics: all.filter((el) => !HUD_WEAPON.test(el.name)) };
}

/** A ride the strip is bound with. */
interface Ride { name: string; state: State }

describe('the build strip of the hand: its places are the slots alone, and its ready pieces tell what the rules say', () => {
  let ui: RunUi;
  let strips: Held[];
  let drawing: Held[];
  let rides: Ride[];
  let readyRide: State;
  const isReady = (state: State, slot: Slot | undefined, weapon: boolean): boolean => weapon && slot !== undefined && slot.form === BASE && slotReady(state, slot.item);
  let hands: Held[];
  let huds: Held[];
  let finalRide: State;
  /** Another moment's file of the hand in the same family and Text size, as the page gives a binder one (src/ui/bind.ts `sibling`). */
  const siblingOf = (held: Held) => (moment: string): LayoutFile | null => hands.find((other) => other.name === `${moment}${lookOf(held)}`)?.file ?? null;
  const boundStrip = (held: Held, state: State): LayoutElement => stripOf(bound(held.screen, held.file, state, ui, true, siblingOf(held)).elements)!;
  /** The HUD's own file of the same family and Text size. */
  const hudOf = (held: Held): Held | undefined => huds.find((hud) => lookOf(hud) === lookOf(held));

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    const dealt = structuredClone(core.state()!);
    ui = core.ui();
    hands = layoutsOf(HAND);
    huds = layoutsOf(HUD).filter((held) => hudSlots(held.file.elements).weapons.length > 0);
    strips = hands.filter((held) => stripOf(held.file.elements) !== undefined);
    drawing = strips.filter((held) => { const strip = stripOf(held.file.elements)!; return placesOf(strip).some((place) => readyOf(strip, place).length > 0); });
    // The ride that holds a thing on every place: the data's weapons that have an evolved form and the data's
    // relics, each as the ride's first weapon is held; every other weapon at the rank the files draw rank
    // places for (the most a slot of a file holds), so that the rules' door says some ready and some not.
    const first = dealt.build.weapons[0]!;
    const sample = stripOf(strips[0]!.file.elements)!;
    const sides = heldOn(sample, dealt);
    const top = Math.max(...strips.flatMap((held) => placesOf(stripOf(held.file.elements)!).map((place) => rankPlaces(place).length)));
    const evolving = Object.keys(weapons).filter((id) => weapons[id]!.armoury[EVOLVED_ID] !== undefined);
    readyRide = structuredClone(dealt);
    readyRide.build.weapons = evolving.slice(0, sides.filter((s) => s.weapon).length).map((item, at) => ({ ...structuredClone(first), item, form: BASE, rank: at % 2 === 0 ? top : first.rank }));
    readyRide.build.relics = relics.order.slice(0, sides.filter((s) => !s.weapon).length).map((item) => ({ ...structuredClone(first), item, form: BASE, rank: top }));
    // The same ride with its first weapon evolved and its last a fusion of the data.
    finalRide = structuredClone(readyRide);
    const last = finalRide.build.weapons.length - 1;
    finalRide.build.weapons = finalRide.build.weapons.map((slot, at) => (at === 0 ? { ...slot, form: EVOLVED } : at === last ? { ...slot, item: Object.keys(fusions)[0]!, form: FUSION } : slot));
    rides = [{ name: 'the first hand', state: dealt }, { name: 'a ride with weapons ready', state: readyRide }, { name: 'a ride with final forms', state: finalRide }];
  });

  it('stands on what it reads: files of the hand hold the strip, some of them draw ready pieces on it, and the ride that holds a weapon on every place holds one the rules\' door says ready and one it does not', () => {
    expect(strips.length).toBeGreaterThan(0);
    expect(drawing.length).toBeGreaterThan(0);
    expect(drawing.length).toBeLessThan(strips.length);
    const ready = readyRide.build.weapons.filter((slot) => slotReady(readyRide, slot.item));
    expect(ready.length).toBeGreaterThan(0);
    expect(ready.length).toBeLessThan(readyRide.build.weapons.length);
    expect(rides[0]!.state.build.weapons.filter((slot) => slotReady(rides[0]!.state, slot.item))).toEqual([]);
    for (const held of strips) {
      const strip = stripOf(held.file.elements)!;
      expect([held.name, kids(strip).some((el) => el.name === RULE), heldOn(strip, readyRide).every((s) => s.slot !== undefined)]).toEqual([held.name, true, true]);
    }
    console.log(`the build strip: ${strips.length} files of the hand hold it, ${drawing.length} of them draw ready pieces on it; the ride holds ${readyRide.build.weapons.length} weapons, ${ready.length} ready by the rules, and ${readyRide.build.relics.length} relics`);
  });

  it('R1. A PLACE OF THE STRIP IS A SLOT\'S PIECE ALONE: the bound strip holds the file\'s places in the file\'s order and boxes with the file\'s other pieces where the file lays them; a held place shows the held thing, an empty one nothing; no place is drawn with the part of a ready piece', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const held of strips) {
      const own = stripOf(held.file.elements)!;
      const readyParts = new Set(kids(own).filter((el) => isReadyPiece(own, el)).map((el) => el.part));
      for (const ride of rides) {
        const strip = boundStrip(held, ride.state);
        const who = `${held.name}, ${ride.name}`;
        // The file's pieces in their order; a ready piece the file did not draw is a copy, and R2 holds those.
        const order = kids(strip).filter((el) => kids(own).some((o) => bare(o) === bare(el))).map(bare);
        if (JSON.stringify(order) !== JSON.stringify(kids(own).map(bare))) faults.push(`${who}: the strip's pieces stand ${JSON.stringify(order)}, the file's ${JSON.stringify(kids(own).map(bare))}`);
        const ownPlaces = placesOf(own);
        for (const { place, slot } of heldOn(strip, ride.state)) {
          seen += 1;
          const got = [place.box, readyParts.has(place.part), pictures(place), kids(place).length > 0];
          const want = [ownPlaces.find((o) => numberOf(o) === numberOf(place))?.box, false, slot === undefined ? [] : [shownItem(slot)], slot !== undefined];
          if (JSON.stringify(got) !== JSON.stringify(want)) faults.push(`${who}, ${place.name}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
        }
      }
    }
    console.log(`the build strip: ${seen} places read, ${faults.length} faults of place`);
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('R2. THE READY PIECES OF A PLACE SHOW WHERE THE RULES\' DOOR SAYS THE WEAPON HELD THERE READY, as the file lays them, and are hidden everywhere else; a file that draws none gets none', () => {
    const faults: string[] = [];
    let shown = 0;
    for (const held of strips) {
      const own = stripOf(held.file.elements)!;
      // The file's pieces of a place it drew ready, and that place: the pattern of a place it drew none on.
      const from = placesOf(own).find((place) => readyOf(own, place).length > 0);
      const pattern = from === undefined ? [] : readyOf(own, from);
      for (const ride of rides) {
        const strip = boundStrip(held, ride.state);
        const who = `${held.name}, ${ride.name}`;
        for (const { place, slot, weapon } of heldOn(strip, ride.state)) {
          const pieces = readyOf(strip, place).filter((el) => el.hidden !== true);
          const ready = from !== undefined && isReady(ride.state, slot, weapon);
          if (!ready) { if (pieces.length > 0) faults.push(`${who}, ${place.name}: ${pieces.map(kindOf).join(',')} shown, and the rules do not say it ready`); continue; }
          shown += 1;
          // Each piece of the pattern, once, in the pattern's own look, as far from its place as the pattern's is from its own.
          const want = pattern.map((piece) => ({ ...piece, name: `${numberOf(place)}${kindOf(piece)}`, box: piece.box!.map((v, at) => (at === X || at === Y ? v + place.box![at]! - from!.box![at]! : v)) }));
          const drawn = readyOf(own, place);
          const expected = drawn.length > 0 ? drawn : want;
          if (JSON.stringify(pieces) !== JSON.stringify(expected)) faults.push(`${who}, ${place.name}: ready by the rules, its pieces are ${JSON.stringify(pieces.map((p) => [kindOf(p), p.part, p.box]))}, not ${JSON.stringify(expected.map((p) => [kindOf(p), p.part, p.box]))}`);
        }
      }
    }
    console.log(`the build strip: ${shown} places shown ready, ${faults.length} faults of the ready pieces`);
    expect(shown).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('R3. A SLOT WEARS THE FILE\'S STATE OF A READY SLOT where its weapon is ready and the file\'s state of a filled slot elsewhere', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const held of strips) {
      const own = stripOf(held.file.elements)!;
      const filled = placesOf(own).filter((place) => kids(place).length > 0);
      const readyState = filled.find((place) => readyOf(own, place).length > 0)?.state;
      const calm = filled.find((place) => readyOf(own, place).length === 0)?.state;
      for (const ride of rides) {
        const strip = boundStrip(held, ride.state);
        for (const { place, slot, weapon } of heldOn(strip, ride.state)) {
          if (slot === undefined) continue;
          seen += 1;
          const want = readyState !== undefined && isReady(ride.state, slot, weapon) ? readyState : calm;
          if (place.state !== want) faults.push(`${held.name}, ${ride.name}, ${place.name}: state ${place.state}, not ${want}`);
        }
      }
    }
    console.log(`the build strip: ${seen} held places read, ${faults.length} faults of the slot's state`);
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('stands on what the piece reads: every file that holds the strip has the HUD\'s own file of its family and Text size with a slot for every place, the third ride holds an evolved weapon and a fusion, and the HUD draws a final form with another part than a base thing', () => {
    const forms = finalRide.build.weapons.map((slot) => slot.form);
    expect([forms.includes(EVOLVED), forms.includes(FUSION), forms.includes(BASE)]).toEqual([true, true, true]);
    expect(shownItem(finalRide.build.weapons[0]!)).not.toBe(finalRide.build.weapons[0]!.item);
    for (const held of strips) {
      const hud = hudOf(held);
      const sides = heldOn(stripOf(held.file.elements)!, finalRide);
      const slots = hud === undefined ? { weapons: [], relics: [] } : hudSlots(hud.file.elements);
      expect([held.name, hud !== undefined, slots.weapons.length, slots.relics.length]).toEqual([held.name, true, sides.filter((s) => s.weapon).length, sides.filter((s) => !s.weapon).length]);
    }
    const sample = hudSlots(bound(HUD, hudOf(strips[0]!)!.file, finalRide, ui, true).elements).weapons;
    const parts = finalRide.build.weapons.map((slot, at) => [slot.form === BASE, sample[at]!.part] as const);
    const base = new Set(parts.filter(([plain]) => plain).map(([, part]) => part));
    const final = new Set(parts.filter(([plain]) => !plain).map(([, part]) => part));
    expect([base.size, final.size, [...final].some((part) => base.has(part)), base.has(FIRST_KIT_SLOT)]).toEqual([1, 1, false, false]);
  });

  it('S1. EVERY PLACE IS OF THE PART THE HUD\'S SLOT OF THE SAME THING IS OF in the HUD\'s own file of the same family and Text size, bound with the same ride; none is of the first kit\'s slot', () => {
    const faults: string[] = [];
    let seen = 0;
    let final = 0;
    for (const held of strips) {
      const hud = hudOf(held)!;
      for (const ride of rides) {
        const strip = boundStrip(held, ride.state);
        const slots = hudSlots(bound(HUD, hud.file, ride.state, ui, true).elements);
        let w = 0;
        let r = 0;
        for (const { place, slot, weapon } of heldOn(strip, ride.state)) {
          const twin = weapon ? slots.weapons[w++] : slots.relics[r++];
          seen += 1;
          if (slot !== undefined && slot.form !== BASE) final += 1;
          if (place.part !== twin?.part || place.part === FIRST_KIT_SLOT) faults.push(`${held.name}, ${ride.name}, ${place.name}: of ${place.part}, and ${twin?.name} of ${hud.name} is of ${twin?.part}`);
        }
      }
    }
    console.log(`the build strip: ${seen} places read against the HUD's slot of the same thing, ${final} of them a final form's, ${faults.length} faults of the slot's part`);
    expect(seen).toBeGreaterThan(0);
    expect(final).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('S2. A FINAL FORM SHOWS NO RANK PLACE; A BASE THING KEEPS THE FILE\'S RANK PLACES, as many filled as its rank', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const held of strips) {
      const own = stripOf(held.file.elements)!;
      // The file's rank places of a slot: those of the place it drew most of (a place it drew for a final form has none).
      const drawn = placesOf(own).map(rankPlaces).sort((a, b) => b.length - a.length)[0]!;
      for (const ride of rides) {
        const strip = boundStrip(held, ride.state);
        for (const { place, slot } of heldOn(strip, ride.state)) {
          if (slot === undefined) continue;
          seen += 1;
          const want = slot.form === BASE ? structuredClone(drawn) : [];
          setPips(want, slot.rank);
          const got = rankPlaces(place).map((k) => [k.part, k.state, k.box]);
          if (JSON.stringify(got) !== JSON.stringify(want.map((k) => [k.part, k.state, k.box]))) faults.push(`${held.name}, ${ride.name}, ${place.name} (${slot.form}, rank ${slot.rank}): ${got.length} rank places ${JSON.stringify(got.map((g) => g[1]))}, not ${want.length} ${JSON.stringify(want.map((k) => k.state))}`);
        }
      }
    }
    console.log(`the build strip: ${seen} held places read, ${faults.length} faults of the rank places`);
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('S3. EVERY OTHER PIECE OF THE STRIP IS THE FILE\'S, and an empty place is dimmed as the file dims one (where the file draws none, as the standard hand\'s file of the same family and Text size does; where that draws no strip, undimmed, counted and told)', () => {
    const faults: string[] = [];
    let pieces = 0;
    let empties = 0;
    const undimmed: string[] = [];
    const emptyOf = (strip: LayoutElement | undefined): LayoutElement | undefined => (strip === undefined ? undefined : placesOf(strip).find((place) => kids(place).length === 0));
    for (const held of strips) {
      const own = stripOf(held.file.elements)!;
      const others = kids(own).filter((el) => !PLACE.test(el.name) && !isReadyPiece(own, el));
      const dimmed = emptyOf(own) ?? emptyOf(stripOf(siblingOf(held)(HAND_STANDARD.moment)?.elements ?? []));
      if (dimmed === undefined) undimmed.push(held.name); else if (dimmed.opacity === undefined) faults.push(`${held.name}: the empty place at hand is not dimmed`);
      for (const ride of rides) {
        const strip = boundStrip(held, ride.state);
        const got = kids(strip).filter((el) => !PLACE.test(el.name) && !isReadyPiece(strip, el));
        pieces += got.length;
        if (JSON.stringify(got) !== JSON.stringify(others)) faults.push(`${held.name}, ${ride.name}: the strip's other pieces are ${JSON.stringify(got.map((el) => el.name))}, the file's ${JSON.stringify(others.map((el) => el.name))}, or one of them is changed`);
        for (const { place, slot } of heldOn(strip, ride.state)) {
          if (slot !== undefined) { if (place.opacity !== undefined) faults.push(`${held.name}, ${ride.name}, ${place.name}: a held place dimmed (${place.opacity})`); continue; }
          empties += 1;
          if (place.opacity !== dimmed?.opacity || place.state !== dimmed?.state) faults.push(`${held.name}, ${ride.name}, ${place.name}: dimmed ${place.opacity} in state ${place.state}, not ${dimmed?.opacity} in ${dimmed?.state}`);
        }
      }
    }
    console.log(`the build strip: ${pieces} other pieces and ${empties} empty places read, ${faults.length} faults; OPEN, no file at hand tells how an empty place is dimmed on ${undimmed.length} of ${strips.length} files: ${undimmed.join(', ')}`);
    expect(undimmed.length).toBeLessThan(strips.length);
    expect(pieces).toBeGreaterThan(0);
    expect(empties).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });
});
