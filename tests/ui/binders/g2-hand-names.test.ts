// THE NAMES OF A HAND STEP DOWN THEIR LADDER TOGETHER, AND NO FURTHER THAN THE CARD'S OWN WORDS (the keeper's row
// O2754; the lead's cm178 and cm179 of Dec 10, 2026: "(d), the ladder ... build (d) in the lent file as the second
// screens helper picked"; the file lent to the sound's builder by the second screens helper, whose it is).
//
// THE RULE, research/round7/compose/look/level_up/RULES.md l.27: "every name of that hand steps down its ladder
// together (`name_l` to `name`) ...; where no rung is left, the names go down together ..., to the size of the
// card's own words and no further. The picture, the kind's chip, the rank's words and the pips keep their sizes,
// and the card does not grow."
// THE FAULT: the carried files lay a hand's rows for one sample hand and the game binds every card into them; a
// name told on more lines than its room holds stands on its own tags and rank words (the two failing tests of the
// row, tests/lands/look/hand-name-on-two-lines.test.ts and hand-names-of-the-data.test.ts, on another line).
//
// WHAT IS HELD of src/ui/binders/g2/hand-names.ts:
//   1. THE LIST AS READ: on every shape the sizes a name may wear are the table's rungs and then its floor
//      (src/ui/binders/g2/hand-names.json, made by pipeline/compose/hand_names.py), largest first, the floor last;
//      a shape the table does not name has none; and no name of a card in any carried file of the hand wears a
//      size under its shape's floor (a file may give its sample a size over the list's first, as the files of a
//      hand of no item do, or one of the list's lower sizes, as the iPad's at Text 125 do: the composer's own
//      step for its sample hand).
//   2. A HAND WHOSE NAMES ALL HOLD IS NOT TOUCHED.
//   3. WHERE A NAME IS TOLD ON MORE LINES THAN ITS ROOM HOLDS, EVERY NAME OF THE HAND WEARS ONE SIZE OF THE LIST:
//      the first of it at which every name holds, the last where none does, and no name grows over the size its
//      file gives it; nothing but the names' sizes moves (no box, no line, no word); what the walk says it did is
//      what was done.
//   4. OVER EVERY CARD THE HAND CAN DEAL, IN EVERY PLACE, IN EVERY CARRIED FILE OF THE HAND, no name is left over
//      its room. Where one is, this clause names each: the file, the place, the name, the size.
//   5. LAID TWICE IS LAID ONCE; and the list walked is the list given: with the last size alone the names wear
//      it, with no size nothing moves and the names over their room are told, and with one size over every
//      name's own no name grows.
// What is NOT held here: the air of a quarter of the rung's size between the tags' foot and the name (the same
// line of the rule; the row is the name on more lines than its room); the look; the call of the walk from the
// hand's binder (src/ui/binders/level_up.ts, the app builder's: the two failing tests of the row are its judges).
//
// THE HANDS: the first hand of a first ride by the app's own road (tests/app/helpers.ts `toHand`), then every
// card the hand can deal laid in every place of it (every weapon and relic of the pool by its id, each new to the
// build, and the two fallbacks), the list's next cards in the other places, bound into every carried file of the
// hand's screen by the binder's own door (`handFits`). The names are then set back to the sizes their file gives
// them: so the walk is asked on a hand as bound whether or not the binder has called it already. MORE HANDS THAN
// THE GAME LAYS: src/ui/flow.ts lays a hand of no item into `hand_fallback_only` alone and names no file of a
// short hand; every card is bound into those files all the same, and the clauses hold of them as of the others.
// HOLDS, the test's own measure: the lines the name's words take in its room's width at a size (src/ui/own-words.ts
// `needOf`: the faces' widths), each as tall as the drawn size times the name's line height, are no taller than
// its room. No number of the game is typed: sizes, shapes, ids and boxes are read by name.
import { beforeAll, describe, expect, it } from 'vitest';
import { fallbackCard } from '../../../src/sim/cards/hand';
import { RELIC_IDS, WEAPON_IDS, kindOf } from '../../../src/sim/cards/pool';
import type { HandCard, State } from '../../../src/sim/contract/index';
import { each, kids } from '../../../src/ui/bind';
import { handNames, nameSizes } from '../../../src/ui/binders/g2/hand-names';
import table from '../../../src/ui/binders/g2/hand-names.json';
import { handFits } from '../../../src/ui/binders/level_up';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { LINE_HEIGHT, needOf, saidBy, widths } from '../../../src/ui/own-words';
import { sizeAt } from '../../../src/ui/text-size';
import { FAMILIES } from '../../../src/ui/window-rule';
import { makeCore, toHand } from '../../app/helpers';
import { carried } from './g2-kit';

/** The time the road to the first hand and every card of the data bound into every file of the hand may take, in ms: a real ride, then the binds. A test's patience, not a number of the game. */
const HAND_NAMES_WALK_MS = 240_000;
/** The keeper's row. */
const ROW = 'O2754';
/** The screen of the hand, by its folder. */
const HAND = 'level_up';
/** A card's row in a carried file, by its name's head; a card's name in it, by its name's tail. */
const CARD_ROW = 'card ';
const NAME_TAIL = ' name';
/** The pane beside the rows where one choice is open in it, by its name in the carried files (RULES.md l.23: the sideways phone at Text 125 and 150). */
const PANE = 'card pane';
/** The place of a box's height among its four numbers. */
const H = 3;
/** One; and nothing. Counts of the test's own. */
const ONE = 1;
const NONE = 0;
/** Less than this of a unit of the layout is the same height: a sum's rounding. */
const HAIR = 1e-3;

type Shape = { rungs: number[]; floor: number };
const SHAPES = table.shapes as Record<string, Shape | undefined>;

/** Every card the hand can deal, each new to the build: the weapons and relics of the pool, then the fallbacks. */
const CARDS: readonly HandCard[] = [
  ...[...WEAPON_IDS, ...RELIC_IDS].map((item): HandCard => ({ kind: kindOf(item), item, rank: ONE, isNew: true, held: false, guaranteed: false })),
  fallbackCard('heal'),
  fallbackCard('gold'),
];

/**
 * The rows of cards of a file and the pane beside them, shown or not, in the file's order, each with its name.
 * The pane's press is none of them (src/ui/binders/hand-detail.ts `handPane`, PICK P5: one clear thing the
 * binder lays after the pane, of the pane's name, with no words; the keeper's row O2923): it is the one thing
 * of the name that says its own control, which no file gives a row or a pane, so a hand bound has the rows its
 * file carries. MEASURED Dec 10, 2026, 10:41 PM MT without this line, tests/ui whole on 03be2b22: this file
 * alone red ("hand_fallback_only_sideways_phone_t125.json: 3 rows carried, 4 bound").
 */
function rowsOf(elements: readonly LayoutElement[]): { row: LayoutElement; name: LayoutElement | undefined }[] {
  return [...each(elements as LayoutElement[])]
    .filter((el) => (el.role === 'row' && el.name.startsWith(CARD_ROW)) || (el.name === PANE && el.control === undefined))
    .map((row) => ({ row, name: kids(row).find((kid) => kid.name.endsWith(NAME_TAIL) && kid.size !== undefined) }));
}
/** The names a hand shows. */
const namesOf = (elements: readonly LayoutElement[]): LayoutElement[] =>
  rowsOf(elements).flatMap(({ row, name }) => (row.hidden !== true && name !== undefined && name.hidden !== true ? [name] : []));

/** Whether a name's lines at a size are no taller than its room: the test's own measure. */
function holds(name: LayoutElement, file: LayoutFile, size: number): boolean {
  const need = needOf({ ...name, size }, file);
  if (need === null) throw new Error(`no measure of "${saidBy(name)}" (${name.name})`);
  return need.lines * sizeAt(name, file, size) * (name.line_height ?? LINE_HEIGHT) <= name.box![H]! + HAIR;
}

interface Hand {
  /** Where: the file, the place, the card laid there. */
  at: string;
  /** The moment its file is carried for. */
  moment: string;
  file: LayoutFile;
  elements: LayoutElement[];
  names: LayoutElement[];
  /** The size each name wears as its file gives it. */
  own: number[];
}
/** The size the walk should end on, by the test's own measure: the first of the list at which every name holds, else the last; null where every name holds as it stands. */
function due(hand: Hand, sizes: readonly number[]): number | null {
  if (hand.names.every((name, i) => holds(name, hand.file, hand.own[i]!))) return null;
  return sizes.find((size) => hand.names.every((name, i) => holds(name, hand.file, Math.min(hand.own[i]!, size)))) ?? sizes[sizes.length - ONE] ?? null;
}
/** A hand again, as bound, for one walk: nothing of the kept one moves. */
function again(hand: Hand): Hand {
  const elements = structuredClone(hand.elements);
  return { ...hand, elements, names: namesOf(elements) };
}
const worn = (hand: Hand): number[] => hand.names.map((name) => name.size!);
const told = (hand: Hand, name: LayoutElement): string => `${hand.at}: "${saidBy(name)}" at ${name.size}`;

describe(`the names of a hand step down their ladder together (the keeper's row ${ROW})`, () => {
  const hands: Hand[] = [];

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    const state: State = core.state()!;
    const ui: RunUi = core.ui();
    const overlay = state.run.overlay;
    if (overlay === null || overlay === undefined || overlay.kind !== 'hand') throw new Error('the road does not end at the hand');
    const size = overlay.cards.length;
    for (const of of carried(HAND)) {
      const given = rowsOf(of.file.elements);
      const places = Math.min(size, given.filter(({ row }) => row.name !== PANE).length);
      for (let place = NONE; place < places; place += ONE) for (let index = NONE; index < CARDS.length; index += ONE) {
        // The card in its place, the list's next cards in the other places: a hand the rules could deal, no card twice.
        const dealt = Array.from({ length: size }, (_, at) => CARDS[(index + (at - place + size) % size) % CARDS.length]!);
        overlay.cards = dealt.map((one) => ({ ...one }));
        const file: LayoutFile = { ...of.file, elements: structuredClone(of.file.elements) };
        handFits(file.elements, { screen: HAND, state, ui, file });
        // Each name back at the size its file gives it: the hand as bound, before any walk.
        const bound = rowsOf(file.elements);
        if (bound.length !== given.length) throw new Error(`${of.name}: ${given.length} rows carried, ${bound.length} bound`);
        bound.forEach(({ name }, i) => { const first = given[i]!.name; if (name !== undefined && first !== undefined) name.size = first.size!; });
        const names = namesOf(file.elements);
        hands.push({ at: `${of.name}, place ${place}, ${dealt[place]!.item ?? dealt[place]!.kind}`, moment: of.moment, file, elements: file.elements, names, own: names.map((name) => name.size!) });
      }
    }
  }, HAND_NAMES_WALK_MS);

  it('1. THE LIST AS READ: the table\'s rungs and then its floor, largest first, on every shape; none on a shape it does not name; no carried name wears a size under the floor', () => {
    for (const family of FAMILIES) {
      const row = SHAPES[family];
      expect(row, family).toBeDefined();
      const sizes = nameSizes(family);
      expect([family, sizes]).toEqual([family, [...row!.rungs, row!.floor]]);
      expect([family, sizes.every((size, i) => i === NONE || size <= sizes[i - ONE]!)]).toEqual([family, true]);
      expect([family, sizes[sizes.length - ONE]]).toEqual([family, row!.floor]);
    }
    expect(nameSizes(ROW)).toEqual([]);
    const files = carried(HAND);
    expect(files.length).toBeGreaterThan(NONE);
    for (const of of files) {
      const names = rowsOf(of.file.elements).flatMap(({ name }) => (name === undefined ? [] : [name]));
      expect([of.name, names.length > NONE]).toEqual([of.name, true]);
      const floor = nameSizes(of.file.shape).slice(-ONE)[NONE]!;
      expect([of.name, names.filter((name) => name.size! < floor).map((name) => name.name)]).toEqual([of.name, []]);
    }
  }, HAND_NAMES_WALK_MS);

  it('2. A HAND WHOSE NAMES ALL HOLD IS NOT TOUCHED', () => {
    const still = hands.filter((hand) => due(hand, nameSizes(hand.file.shape)) === null);
    expect(still.length).toBeGreaterThan(NONE);
    expect(still.length).toBeLessThan(hands.length);
    for (const kept of still) {
      const hand = again(kept);
      const said = handNames(hand.elements, hand.file);
      expect([hand.at, said.size, said.over.length]).toEqual([hand.at, null, NONE]);
      expect(hand.elements, hand.at).toEqual(kept.elements);
    }
  }, HAND_NAMES_WALK_MS);

  it('3. WHERE A NAME IS TOLD ON MORE LINES THAN ITS ROOM HOLDS, EVERY NAME OF THE HAND WEARS ONE SIZE OF THE LIST: the first at which every name holds, the last where none does; nothing but the sizes moves', () => {
    const stepped = hands.filter((hand) => due(hand, nameSizes(hand.file.shape)) !== null);
    expect(stepped.length).toBeGreaterThan(NONE);
    const reached = new Map<string, number>();
    for (const kept of stepped) {
      const sizes = nameSizes(kept.file.shape);
      const size = due(kept, sizes)!;
      const hand = again(kept);
      const said = handNames(hand.elements, hand.file);
      // One size of the list for every name, never under the floor (the list's last), never over a name's own.
      expect([hand.at, sizes.includes(size), size >= sizes[sizes.length - ONE]!]).toEqual([hand.at, true, true]);
      expect([hand.at, worn(hand)]).toEqual([hand.at, kept.own.map((own) => Math.min(own, size))]);
      // What the walk says: the size it set them by, and the names still over their room.
      expect([hand.at, said.size]).toEqual([hand.at, size]);
      expect([hand.at, said.over]).toEqual([hand.at, hand.names.filter((name) => !holds(name, hand.file, name.size!))]);
      // Nothing but the sizes: with each name's own size back, the hand is the hand as bound.
      hand.names.forEach((name, i) => { name.size = kept.own[i]!; });
      expect(hand.elements, hand.at).toEqual(kept.elements);
      const key = `${kept.moment}, ${kept.file.shape} at Text ${kept.file.text_scale}: to the list's size ${sizes.indexOf(size) + ONE} of ${sizes.length} (${size})`;
      reached.set(key, (reached.get(key) ?? NONE) + ONE);
    }
    // RED CONTROL: the walk goes on down the list. Some hand ends past the list's first size, and some past its second.
    expect(stepped.some((hand) => nameSizes(hand.file.shape).indexOf(due(hand, nameSizes(hand.file.shape))!) === ONE)).toBe(true);
    expect(stepped.some((hand) => nameSizes(hand.file.shape).indexOf(due(hand, nameSizes(hand.file.shape))!) > ONE)).toBe(true);
    // Printed, not held: how many hands end on which size of the list, by the file's moment, shape and Text size.
    console.log(`${ROW}: ${hands.length} hands bound, ${stepped.length} with a name over its room.\n${[...reached].sort().map(([key, count]) => `${key}: ${count}`).join('\n')}`);
  }, HAND_NAMES_WALK_MS);

  it('4. OVER EVERY CARD THE HAND CAN DEAL, IN EVERY PLACE, IN EVERY CARRIED FILE OF THE HAND: no name is left over its room', () => {
    expect(hands.length).toBeGreaterThan(NONE);
    for (const card of CARDS) expect(hands.some((hand) => hand.at.endsWith(`, ${card.item ?? card.kind}`)), card.item ?? card.kind).toBe(true);
    const left = hands.flatMap((kept) => {
      const hand = again(kept);
      handNames(hand.elements, hand.file);
      return hand.names.filter((name) => !holds(name, hand.file, name.size!)).map((name) => told(hand, name));
    });
    expect(left).toEqual([]);
  }, HAND_NAMES_WALK_MS);

  it('5. LAID TWICE IS LAID ONCE; and the list walked is the list given: with the last size alone the names wear it, with no size nothing moves and the names over their room are told, with one size over every name\'s own no name grows', () => {
    const stepped = hands.filter((hand) => due(hand, nameSizes(hand.file.shape)) !== null);
    expect(stepped.length).toBeGreaterThan(NONE);
    for (const kept of stepped) {
      const sizes = nameSizes(kept.file.shape);
      const twice = again(kept);
      handNames(twice.elements, twice.file);
      const once = structuredClone(twice.elements);
      handNames(twice.elements, twice.file);
      expect(twice.elements, kept.at).toEqual(once);
      const last = sizes.slice(-ONE);
      const low = again(kept);
      expect([kept.at, handNames(low.elements, low.file, last).size, worn(low)]).toEqual([kept.at, last[NONE], kept.own.map((own) => Math.min(own, last[NONE]!))]);
      const bare = again(kept);
      const said = handNames(bare.elements, bare.file, []);
      expect(bare.elements, kept.at).toEqual(kept.elements);
      expect([kept.at, said.size, said.over]).toEqual([kept.at, null, bare.names.filter((name) => !holds(name, bare.file, name.size!))]);
      // A size over every name's own (the largest own, twice: the test's own sum, no size of the game): the walk sets them by it and no name grows.
      const tall = Math.max(...kept.own) + Math.max(...kept.own);
      const grown = again(kept);
      expect([kept.at, handNames(grown.elements, grown.file, [tall]).size]).toEqual([kept.at, tall]);
      expect(grown.elements, kept.at).toEqual(kept.elements);
    }
  }, HAND_NAMES_WALK_MS);
});
