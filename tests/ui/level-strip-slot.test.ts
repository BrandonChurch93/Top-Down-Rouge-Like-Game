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
// No number of the game is typed here: the things are the data's, the places, the boxes and the states the
// files' own, the ranks the ride's and the files' count of rank places, ready is the rules' word.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { relics, weapons } from '../../src/data/index';
import { slotReady } from '../../src/sim/cards/told';
import type { Slot, State } from '../../src/sim/contract/index';
import { each, kids } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import type { RunUi } from '../../src/ui/flow';
import { itemOf, shownItem } from '../../src/ui/item-art';
import type { LayoutElement } from '../../src/ui/layouts';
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

/** The hand's screen, by its folder. */
const HAND = 'level_up';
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

/** A ride the strip is bound with. */
interface Ride { name: string; state: State }

describe('the build strip of the hand: its places are the slots alone, and its ready pieces tell what the rules say', () => {
  let ui: RunUi;
  let strips: Held[];
  let drawing: Held[];
  let rides: Ride[];
  let readyRide: State;
  const isReady = (state: State, slot: Slot | undefined, weapon: boolean): boolean => weapon && slot !== undefined && slot.form === BASE && slotReady(state, slot.item);
  const boundStrip = (held: Held, state: State): LayoutElement => stripOf(bound(held.screen, held.file, state, ui, true).elements)!;

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    const dealt = structuredClone(core.state()!);
    ui = core.ui();
    strips = layoutsOf(HAND).filter((held) => stripOf(held.file.elements) !== undefined);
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
    rides = [{ name: 'the first hand', state: dealt }, { name: 'a ride with weapons ready', state: readyRide }];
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
});
