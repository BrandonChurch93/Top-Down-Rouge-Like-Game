// ON WHICH CARDS, SHAPES AND TEXT SIZES A HAND'S LINES ARE SET SMALLER TODAY (row O291 of the keeper's list:
// BUILD-22, C.5, "`src/ui/binders/level_up.ts` l.210 to l.220 (lines set smaller until they hold) stays as a
// STAND-IN only ... Owed, one line: on which cards, shapes and Text sizes the lines are set smaller today"; the
// yes of its owner, the screens app builder, Dec 10, 2026, 6:54 AM MT: "tests alone, ONE new file under
// tests/app/ (limit named) ... The table printed and held, as you say; where the held table would be a long
// typed list, hold instead its counts by window and Text size and print the rest").
//
// WHAT THE STAND-IN IS (src/ui/binders/level_up.ts, `bindCard`): where a card's lines end under the room its
// file gives it, the foot rule first rises into the room the body leaves empty, and where that is not enough the
// card's lines are set smaller together, at the largest share of their size that holds. The plan sets no line
// smaller (game-plan/GAME-PLAN-text.md l.34); the look's rules have a hand give way first
// (research/round7/compose/look/level_up/RULES.md l.70, l.86). So every card counted here is one the composing
// of the hands still owes room.
//
// WHAT IS WALKED, the same as tests/app/card-share.test.ts walks (which holds that a share is the largest that
// holds, and holds no count): every file of the hand (each window's form at each Text size, every moment of a
// hand of items) and every card the data can put in a hand (each weapon and relic at each rank it has a card
// for, in each of the three places), with no line of the mount and with each stage's line of the weapon's
// element; and the two cards of supplies, alone and beside an item in each place. The fitting is read through
// the binder's own door (`handFits`).
//
// WHAT IS COUNTED, by window and Text size, of the cards walked (a card is an item at a rank, or a supply):
//   - `plain`: set smaller in a place of a moment with NO line of the mount;
//   - `mount`: set smaller only where a line of the mount is laid on it, in no place without one;
//   - `risen`: never set smaller, and in a place holding whole only because the foot rule rose.
// The counts are HELD (the table `HELD` below, MEASURED on agent/screens-t64-slot cddea1b7, Dec 10, 2026): a
// card that begins to be set smaller, or stops, turns its window's test red, and the test's message is the row
// to lay in the table in its place. The cards themselves, the places and the least share are PRINTED, not held.
//
// Nothing of the game is typed here but the counts: the items, ranks, stages and lines are the data's, the
// windows and Text sizes the window rule's, the files the carried ones.
import '../ui/fit/limit-loop';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { rankCards, relics, settingNumber, weapons } from '../../src/data/index';
import { fallbackCard } from '../../src/sim/cards/hand';
import type { CardTold } from '../../src/sim/cards/told';
import type { HandCard, State } from '../../src/sim/contract/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { handFits } from '../../src/ui/binders/level_up';
import { bound } from '../../src/ui/bound';
import { isFace } from '../../src/ui/hand-face';
import type { LayoutElement } from '../../src/ui/layouts';
import { LINES } from '../../src/ui/binders/stable';
import type { RunUi } from '../../src/ui/flow';
import { widths } from '../../src/ui/own-words';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { layoutFile, makeCore, toHand } from './helpers';

/** The moments a live hand of items is shown at (src/ui/flow.ts). */
const MOMENTS = ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_tools_used_up', 'hand_held_card'];
/** The moment of a hand of supplies alone. */
const SUPPLIES_MOMENT = 'hand_fallback_only';
/** The end of the name of the ONE line of a card a script has laid (src/ui/hand-face.ts). */
const LINE = / line$/;
/** The whole of a line's size; and the first of a count that begins at one (a rank, a place, a stage). */
const WHOLE = 1;
/** The time a window's walk may take, in ms: it lays every card in every place of every moment; the first rides the real loop to its hand. */
const WALK_MS = RIDES_LOOP_MS;
/** The digits a share is printed with. */
const DIGITS = 3;

/** The counts of one window at one Text size. */
interface Counts { plain: number; mount: number; risen: number }

/**
 * THE TABLE HELD: by window and Text size, how many of the cards walked are set smaller with no line of the
 * mount, how many only under one, and how many hold whole only by the foot rule's rise. MEASURED, Dec 10, 2026,
 * on agent/screens-t64-slot cddea1b7 by this file's own walk. A row that moves is laid here anew from the red
 * test's message, by whoever moved a card's words, a hand's file or the fitting, with a line of why.
 * MOVED, Dec 12, 2026 (row O3316, on agent/screens-o3316): `upright_phone at 1.5` and `sideways_phone at 1`, one
 * more card each with no line of the mount, and it is Heal in the first place beside an item (the standard
 * file's hand). WHY: the cure of row O3316 in src/ui/binders/level_up.ts (a body line is laid with the lines the
 * face's own widths break its words into, and the tag of a word the file draws nowhere is as wide as its word
 * needs); which of the two sets Heal smaller is NOT MEASURED.
 * MOVED, Dec 13, 2026 (the door's head, the lead's cm260): `sideways_phone at 1` from 47, 84 and 0 to none. WHY:
 * the hand of the phone held on its side is served from the files a script has laid (src/ui/laid/level_up/), and
 * a laid face is fitted by no share: the script lays its ONE line at its own size and nothing on it is set smaller
 * (kit/addenda/037-level-up-is-a-moment.md l.130, rule 4; the lead's sa150: nothing is shrunk under a floor). The
 * walk reads which files are laid (`isFace`), holds that the fitting's door answers nothing there, and counts no
 * card of them. The carried files of that shape are served by no page now and are no longer walked.
 */
const HELD: Record<string, Counts> = {
  'computer at 1': { plain: 0, mount: 4, risen: 56 },
  'computer at 1.25': { plain: 0, mount: 4, risen: 41 },
  'computer at 1.5': { plain: 0, mount: 27, risen: 63 },
  'ipad at 1': { plain: 0, mount: 2, risen: 0 },
  'ipad at 1.25': { plain: 0, mount: 30, risen: 60 },
  'ipad at 1.5': { plain: 0, mount: 0, risen: 0 },
  'upright_phone at 1': { plain: 20, mount: 13, risen: 93 },
  'upright_phone at 1.25': { plain: 2, mount: 0, risen: 0 },
  'upright_phone at 1.5': { plain: 1, mount: 2, risen: 0 },
  'sideways_phone at 1': { plain: 0, mount: 0, risen: 0 },
  'sideways_phone at 1.25': { plain: 0, mount: 0, risen: 0 },
  'sideways_phone at 1.5': { plain: 0, mount: 0, risen: 0 },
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

/** Every card the data can put in a hand: each weapon and each relic at each rank it has a card for. */
function everyCard(base: HandCard): HandCard[] {
  const out: HandCard[] = [];
  const cap = settingNumber('rank_cap');
  for (const id of Object.keys(weapons)) {
    for (let rank = WHOLE; rank <= cap; rank++) if (rank === WHOLE || `card.weapon.${id}.rank${rank}` in (rankCards as object)) out.push({ ...base, kind: 'weapon', item: id, rank, isNew: rank === WHOLE, held: false });
  }
  for (const id of relics.order) for (let rank = WHOLE; rank <= cap; rank++) out.push({ ...base, kind: 'relic', item: id, rank, isNew: rank === WHOLE, held: false });
  return out;
}

/** What a pick of the card may tell of the mount: nothing, and for a weapon each stage of its element's line (src/ui/binders/stable.ts `LINES`). */
function tellings(c: HandCard): CardTold[] {
  const out: CardTold[] = [{ mount: null, ready: false }];
  const element = c.kind === 'weapon' && c.item !== null ? factsOf(c.item)?.element : undefined;
  const stages = element === undefined ? [] : LINES[element.toLowerCase()] ?? [];
  stages.forEach((id, i) => out.push({ mount: { element: element!, stage: i + WHOLE, id }, ready: false }));
  return out;
}

/** A card's name in the table: its item at its rank, or the supply it is. */
const nameOf = (c: HandCard): string => (c.item === null ? c.kind : `${c.item} rank ${c.rank}`);

/** What the walk saw of one card in one window at one Text size. */
interface Seen {
  /** The least share with no line of the mount, and with one. */
  plain: number; mount: number;
  /** The places (counted from one) in which it was set smaller, and the moments; and the moments it was laid at. */
  places: Set<number>; moments: Set<string>; walked: Set<string>;
  /** It held whole in a place only because the foot rule rose. */
  risen: boolean;
}

describe('row O291: on which cards, windows and Text sizes a hand\'s lines are set smaller today', () => {
  beforeAll(() => widths());
  const { state, ui, base } = openHand();
  const every = everyCard(base);
  const supplies = [fallbackCard('heal'), fallbackCard('gold')];
  const cells = FAMILIES.flatMap((family) => textScales().map((scale) => ({ family, scale, key: `${family} at ${scale}` })));
  const printed: string[] = [];

  it('the table holds one row for each window at each Text size the window rule names, and no other', () => {
    expect(Object.keys(HELD).sort()).toEqual(cells.map((c) => c.key).sort());
  }, WALK_MS);

  it('the cards walked are more than the items, and some may bear a line of the mount', () => {
    expect(every.length).toBeGreaterThan(Object.keys(weapons).length + relics.order.length - WHOLE);
    expect(every.some((c) => tellings(c).length > WHOLE)).toBe(true);
  }, WALK_MS);

  for (const { family, scale, key } of cells) {
    it(`${key}: the cards set smaller with no line of the mount, only under one, and held whole only by the foot rule's rise are as many as the table holds`, () => {
      const seen = new Map<string, Seen>();
      let laid = 0;
      /** The cards walked on files a script has laid. */
      let faces = 0;
      /** A hand laid on a moment's file, each of its cards read through the fitting's door. */
      const walk = (moment: string, hand: HandCard[], told: CardTold): void => {
        const file = layoutFile('level_up', moment, family, scale);
        const overlay = state.run.overlay;
        if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
        overlay.cards = hand;
        const copy = { ...file, elements: structuredClone(file.elements) };
        const fits = handFits(copy.elements, { screen: 'level_up', state, ui, file: copy }, () => told);
        // A file a script has laid: no card of it is fitted, so none is set smaller and none is counted.
        if (file.elements.some(isFace)) {
          expect(fits, `${moment}: a laid face is fitted by no share`).toEqual([]);
          // THE ONE LINE AT THE SCRIPT'S SIZE: as the page binds the file, the line of every card stands at a size
          // the script laid a line of that file at, and at no other.
          const lineSizes = (elements: readonly LayoutElement[]): (number | undefined)[] => elements.filter(isFace).flatMap((card) => (card.children ?? []).filter((kid) => LINE.test(kid.name)).map((kid) => kid.size));
          const own = lineSizes(file.elements);
          const drawn = lineSizes(bound('level_up', file, state, ui, true).elements);
          expect(drawn, `${moment}: the lines of the laid cards as bound`).not.toEqual([]);
          for (const size of drawn) expect(own, `${moment}: a laid card's line stands at ${size}, the script lays ${[...new Set(own)].join(', ')}`).toContain(size);
          faces += hand.length;
          return;
        }
        expect(fits.length).toBe(hand.length);
        fits.forEach((fit, at) => {
          const c = hand[at]!;
          laid += 1;
          const name = nameOf(c);
          const s = seen.get(name) ?? { plain: WHOLE, mount: WHOLE, places: new Set<number>(), moments: new Set<string>(), walked: new Set<string>(), risen: false };
          seen.set(name, s);
          s.walked.add(moment);
          // The telling is laid on a weapon's card alone: a supply and a relic bear no line of the mount.
          const withMount = told.mount !== null && c.kind === 'weapon';
          if (fit.share < WHOLE) {
            if (withMount) s.mount = Math.min(s.mount, fit.share); else s.plain = Math.min(s.plain, fit.share);
            s.places.add(at + WHOLE);
            s.moments.add(moment);
          } else if (!fit.holds(WHOLE)) s.risen = true;
        });
      };
      for (const moment of MOMENTS) for (const c of every) for (const told of tellings(c)) walk(moment, [c, c, c], told);
      // The supplies, which bear no partner's line: alone, and beside an item in each place.
      const none = tellings(supplies[0]!)[0]!;
      walk(SUPPLIES_MOMENT, supplies, none);
      for (const c of every) for (const hand of [[c, ...supplies], [supplies[0]!, c, supplies[1]!], [...supplies, c]]) walk(MOMENTS[0]!, hand, none);
      // Every card is seen where a carried file was walked; where every file walked is laid, none.
      expect(faces === 0 || laid === 0, `the files of ${key} are laid for some moments and carried for others: ${faces} cards on laid files, ${laid} on carried`).toBe(true);
      expect(seen.size).toBe(faces > 0 ? 0 : every.length + supplies.length);

      const plain = [...seen].filter(([, s]) => s.plain < WHOLE);
      const mount = [...seen].filter(([, s]) => s.plain >= WHOLE && s.mount < WHOLE);
      const risen = [...seen].filter(([, s]) => s.plain >= WHOLE && s.mount >= WHOLE && s.risen);
      const tell = ([name, s]: [string, Seen]): string => {
        const least = Math.min(s.plain, s.mount);
        return `${name}${least < WHOLE ? ` (${least.toFixed(DIGITS)}; place ${[...s.places].sort().join(', ')}; ${s.moments.size} of the ${s.walked.size} moments it is laid at)` : ''}`;
      };
      const list = (rows: [string, Seen][]): string => (rows.length === 0 ? 'none' : rows.map(tell).join('; '));
      const now: Counts = { plain: plain.length, mount: mount.length, risen: risen.length };
      const row = `'${key}': { plain: ${now.plain}, mount: ${now.mount}, risen: ${now.risen} },`;
      printed.push([
        `card-lines-smaller: ${key}: of ${seen.size} cards (${laid} laid), ${now.plain} are set smaller with no line of the mount, ${now.mount} more only under one, ${now.risen} more hold whole only by the foot rule's rise.`,
        `  SET SMALLER, NO LINE OF THE MOUNT: ${list(plain)}`,
        `  SET SMALLER ONLY UNDER A LINE OF THE MOUNT: ${list(mount)}`,
        `  WHOLE ONLY BY THE FOOT RULE'S RISE: ${list(risen)}`,
        `  THE TABLE'S ROW: ${row}`,
      ].join('\n'));
      expect(now, `the cards set smaller moved in this window at this Text size; the row as measured now, to lay in HELD with a line of why: ${row}`).toEqual(HELD[key]);
    }, WALK_MS);
  }

  afterAll(() => {
    for (const block of printed) console.log(block);
  });
});
