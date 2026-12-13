// A WEAPON'S CARD SHOWS ITS ELEMENT (the lead's order of Dec 5, 2026, 9:24 AM MT, a fault of the first ten
// minutes: "A WEAPONS CARD NEVER SHOWS ITS ELEMENT ... RED FIRST, a test that every one of the 18 weapons cards
// shows the element the rules hold for it, by its key card.element.<element>, and that a relics card shows
// none"; game-plan/SCREENS-run.md l.1323 to l.1324, "Card 1 Greatsword ... element Steel"; the keys,
// game-plan/GAME-PLAN-text.md l.761 to l.770).
//
// The element is the one the rules read (src/sim/weapons/recipes.ts `factsOf`, the weapon table of the systems
// file); the test reads it there and nowhere else. Every weapon is bound in every place of every hand's file,
// since a card stands in any place: a place whose sample is a relic holds no pill of its own, and the card
// must show the word there as well. A relic's card and a Supplies card show none, and keep no room for one:
// the head's lines stand as the file's own card without a pill holds them (the pill under the name on the
// iPad and the computer, the head centred where the file centres it; beside the name on the phones, the name
// as wide as the pill leaves it). Where the pill stands under the name, the name's box holds the lines the
// card's own name takes in it (the widths' own table, src/ui/own-words.ts `needOf`), so the pill never lies on a
// name's second line (SEEN on the iPad's first hand: `Holy` on `Lance`). No item, word, size or place is typed here.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { relics, weapons } from '../../src/data/index';
import { fallbackCard } from '../../src/sim/cards/hand';
import type { HandCard, State } from '../../src/sim/contract/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { bound } from '../../src/ui/bound';
import type { RunUi } from '../../src/ui/flow';
import { isFace } from '../../src/ui/hand-face';
import type { LayoutElement } from '../../src/ui/layouts';
import { needOf, widths } from '../../src/ui/own-words';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { hasWords, words } from '../../src/ui/words';
import { layoutFile, makeCore, toHand } from './helpers';

/** The moments a live hand of items is shown at (src/ui/flow.ts). */
const MOMENTS = ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_tools_used_up', 'hand_held_card'];
/** The head of an element's key (game-plan/GAME-PLAN-text.md l.761). */
const KEY = 'card.element.';
/** The rounding of the sums of a layout's boxes, in its units. */
const HAIR = 1 / 100;
const [X, Y, WIDTH, HEIGHT] = [0, 1, 2, 3] as const;

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const shown = (el: LayoutElement): boolean => el.hidden !== true && el.box !== undefined;
/** Every piece of a card, however deep. */
const partsOf = (el: LayoutElement): LayoutElement[] => kidsOf(el).flatMap((k) => [k, ...partsOf(k)]);
const end = (el: LayoutElement): number => el.box![Y]! + el.box![HEIGHT]!;
const right = (el: LayoutElement): number => el.box![X]! + el.box![WIDTH]!;
const crosses = (a: LayoutElement, b: LayoutElement): boolean => a.box![X]! < right(b) - HAIR && b.box![X]! < right(a) - HAIR && a.box![Y]! < end(b) - HAIR && b.box![Y]! < end(a) - HAIR;

function cardsOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement): void => { if (el.role === 'row' && el.name.startsWith('card ')) out.push(el); for (const k of kidsOf(el)) walk(k); };
  for (const el of elements) walk(el);
  return out;
}

/** The lines of a card's head by what they are (the names the composed files give them). */
interface Head { name: LayoutElement | undefined; pill: LayoutElement | undefined; rankWords: LayoutElement | undefined; rank: LayoutElement | undefined }
function headOf(card: LayoutElement): Head {
  const find = (tail: RegExp): LayoutElement | undefined => kidsOf(card).find((k) => tail.test(k.name) && shown(k));
  return { name: find(/ name$/), pill: find(/ kind$/), rankWords: find(/ rank words$/), rank: find(/ rank$/) };
}
/** The pill stands under the name (the iPad, the computer), not beside it (the phones). */
const under = (head: Head): boolean => head.pill!.box![Y]! >= end(head.name!) - HAIR;
/** From the top of a head's first line to the foot of its last. */
const blockOf = (head: Head): { from: number; to: number } => {
  const lines = [head.name, head.pill, head.rankWords, head.rank].filter((el): el is LayoutElement => el !== undefined);
  return { from: Math.min(...lines.map((el) => el.box![Y]!)), to: Math.max(...lines.map(end)) };
};

/** An open hand of a first ride, and its state. */
function openHand(): { state: State; ui: RunUi; base: HandCard } {
  const core = makeCore();
  toHand(core);
  const state = core.state()!;
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  return { state, ui: core.ui(), base: overlay.cards[0]! };
}
function setHand(state: State, cards: HandCard[]): void {
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  overlay.cards = cards;
}

describe('a weapon\'s card shows the element the rules hold for it; a relic\'s card shows none', () => {
  const { state, ui, base } = openHand();
  const first = 1; // a rank counts from one
  const weaponIds = Object.keys(weapons);
  const cardOf = (kind: 'weapon' | 'relic', item: string): HandCard => ({ ...base, kind, item, rank: first, isNew: true, held: false });
  const relic = cardOf('relic', relics.order[0]!);
  // The table of the faces' widths: the lines a name takes are measured, not guessed.
  beforeAll(() => widths());
  /** The name's own lines stand in its box, where the head is the one with the pill under the name. */
  const nameHolds = (name: LayoutElement, file: Parameters<typeof needOf>[1], where: string): string[] => {
    const need = needOf(name, file);
    if (need === null) return [`${where}: the name's lines are not told (no widths of "${name.style}")`];
    return need.height > name.box![HEIGHT]! + HAIR ? [`${where}: the name takes ${need.lines} lines, ${need.height} high, in a box ${name.box![HEIGHT]} high`] : [];
  };

  it('the rules hold an element for every weapon of the data, and the text a word for each', () => {
    expect(weaponIds.length).toBeGreaterThan(0);
    for (const id of weaponIds) {
      const element = factsOf(id)?.element;
      expect(element, id).toBeDefined();
      const key = `${KEY}${element!.toLowerCase()}`;
      expect(hasWords(key), key).toBe(true);
      // The card's word is the rules' own word.
      expect(words(key)).toBe(element);
    }
  });

  for (const family of FAMILIES) for (const scale of textScales()) {
    it(`${family} at ${scale}: every weapon in every place of every hand's file shows its element; a relic and a Supplies card show none`, () => {
      const found: string[] = [];
      let seen = 0;
      for (const moment of MOMENTS) {
        const file = layoutFile('level_up', moment, family, scale);
        const samples = cardsOf(file.elements);
        const hand = (cards: HandCard[]): LayoutElement[] => { setHand(state, cards); return cardsOf(bound('level_up', file, state, ui, true).elements); };
        // A HAND A SCRIPT HAS LAID (src/ui/laid/level_up/, served by the page's door on the phone held on its side:
        // the lead's cm260 of Dec 13, 2026). A CLAUSE TURNED for such a hand alone, by the plan's later line:
        // kit/addenda/037-level-up-is-a-moment.md l.130, rule 4: the face holds "Its kind in one word", and
        // "Everything else a card says today stands on demand and nowhere else: [...] the element". BEFORE: a
        // weapon's card of every hand's file was asked a pill of its element. NOW: a card that is a laid face is
        // asked to hold NO piece of an element, a weapon's in every place as a relic's and a Supplies card's, and
        // to stay the face the script laid; every carried file is asked all it was. Where a finger finds the
        // element of such a card: tests/app/laid-hand-element-on-demand.test.ts (the sheet over the card).
        // To undo: this branch out.
        if (samples.some(isFace)) {
          expect(samples.every(isFace), `${moment}: every card of a laid hand is a face`).toBe(true);
          const asked: [string, HandCard[]][] = [
            ...weaponIds.map((id): [string, HandCard[]] => [id, samples.map(() => cardOf('weapon', id))]),
            ['relic', samples.map(() => relic)],
            ['supplies', [fallbackCard('heal'), fallbackCard('gold')]],
          ];
          for (const [what, cards] of asked) hand(cards).forEach((card, place) => {
            if (cards[place] === undefined) return;
            seen += 1;
            const where = `${moment} place ${place + 1} ${what}`;
            if (!isFace(card)) found.push(`${where}: the card is no longer the face the script laid`);
            const says = partsOf(card).filter((k) => shown(k) && (/ kind$/.test(k.name) || k.text_key?.startsWith(KEY) === true));
            if (says.length > 0) found.push(`${where}: the face holds ${says.length} pieces of an element (${says.map((k) => k.name).join(', ')})`);
          });
          continue;
        }
        const withPill = samples.map(headOf).filter((h) => h.pill !== undefined && h.name !== undefined);
        const plain = samples.map(headOf).filter((h) => h.pill === undefined && h.name !== undefined && h.rankWords !== undefined);
        // The file itself shows both heads, so the form of each is the file's own.
        expect(withPill.length, `${moment}: a card with a pill`).toBeGreaterThan(0);
        expect(plain.length, `${moment}: a card with none`).toBeGreaterThan(0);
        // The form of a place: its own card's where that holds a pill, else the form of the file's card with a pill
        // whose name is set as the place's (a file of the iPad at 150% holds rows and an open choice's pane).
        const stackedAt = (place: number): boolean => { const own = headOf(samples[place]!); return under(own.pill !== undefined ? own : withPill.find((h) => h.name!.align === own.name?.align) ?? withPill[0]!); };

        for (const id of weaponIds) {
          const key = `${KEY}${factsOf(id)!.element.toLowerCase()}`;
          hand(samples.map(() => cardOf('weapon', id))).forEach((card, place) => {
            const where = `${moment} place ${place + 1} ${id}`;
            seen += 1;
            const pills = kidsOf(card).filter((k) => / kind$/.test(k.name) && shown(k));
            if (pills.length !== 1) { found.push(`${where}: ${pills.length} pills of an element`); return; }
            const pill = pills[0]!;
            if (pill.text_key !== key) found.push(`${where}: the pill says ${pill.text_key}, the rules ${key}`);
            if (pill.text !== undefined) found.push(`${where}: the pill keeps the sample's word "${pill.text}"`);
            if (pill.box![X]! < -HAIR || pill.box![Y]! < -HAIR || right(pill) > card.box![WIDTH]! + HAIR || end(pill) > card.box![HEIGHT]! + HAIR) found.push(`${where}: the pill leaves the card`);
            const head = headOf(card);
            for (const line of [head.name, head.rankWords, head.rank]) if (line !== undefined && crosses(pill, line)) found.push(`${where}: the pill lies on "${line.name}"`);
            // The head stands where the file's own card stands in that place: centred as it was (under the name), or the pill at the end of the name's line (beside it).
            const sample = headOf(samples[place]!);
            if (stackedAt(place)) {
              found.push(...nameHolds(head.name!, file, where));
              const [was, is] = [blockOf(sample), blockOf(head)];
              if (Math.abs(was.from + was.to - is.from - is.to) > 2 * HAIR) found.push(`${where}: the head's middle moved from ${(was.from + was.to) / 2} to ${(is.from + is.to) / 2}`);
            } else if (Math.abs(right(pill) - right(sample.pill ?? sample.name!)) > HAIR) found.push(`${where}: the pill ends at ${right(pill)}, the line at ${right(sample.pill ?? sample.name!)}`);
          });
        }

        const none = (cards: HandCard[], what: string): void => hand(cards).forEach((card, place) => {
          const where = `${moment} place ${place + 1} ${what}`;
          if (cards[place] === undefined) return;
          seen += 1;
          const head = headOf(card);
          if (head.pill !== undefined) { found.push(`${where}: a pill of an element (${head.pill.text_key ?? head.pill.text})`); return; }
          if (what !== 'relic') return;
          // No room is kept for the pill: the lines stand as a card of the file without one holds them.
          const sample = headOf(samples[place]!);
          if (stackedAt(place)) {
            found.push(...nameHolds(head.name!, file, where));
            const [was, is] = [blockOf(sample), blockOf(head)];
            if (Math.abs(was.from + was.to - is.from - is.to) > 2 * HAIR) found.push(`${where}: the head's middle moved from ${(was.from + was.to) / 2} to ${(is.from + is.to) / 2}`);
            // As high as the file's card without a pill is, the name's own height apart.
            const like = plain.find((h) => h.name!.align === head.name!.align);
            if (like !== undefined) { const [a, b] = [blockOf(like), blockOf(head)]; if (Math.abs((a.to - a.from - like.name!.box![HEIGHT]!) - (b.to - b.from - head.name!.box![HEIGHT]!)) > HAIR) found.push(`${where}: under its name the head is ${b.to - b.from - head.name!.box![HEIGHT]!} high, the file's card without a pill ${a.to - a.from - like.name!.box![HEIGHT]!}`); }
          } else if (Math.abs(right(head.name!) - right(sample.pill ?? sample.name!)) > HAIR) found.push(`${where}: the name ends at ${right(head.name!)}, the line at ${right(sample.pill ?? sample.name!)}`);
        });
        none(samples.map(() => relic), 'relic');
        none([fallbackCard('heal'), fallbackCard('gold')], 'supplies');
      }
      expect(seen).toBeGreaterThan(weaponIds.length);
      expect(found.slice(0, 12)).toEqual([]);
      expect(found.length).toBe(0);
    });
  }
});
