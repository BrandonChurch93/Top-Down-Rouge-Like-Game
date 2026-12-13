// THE RANK'S WORDS OF A CARD OF THE HAND STAND ON ONE LINE IN EVERY PLACE, AND THE PIPS FOLLOW THEM (found by the
// scaffold builder's whole run of tests/app on b3eaf5ef, Dec 10, 2026, 4:25 AM MT: tests/app/hand-title-seal.test.ts
// red in the company of the folder and green alone, "blight_curse rank 2 place 3: "Rank 1 to 2" ends 4.4 px under
// the card").
// THE CAUSE, MEASURED: where a card lays its pips BESIDE its rank's words (the iPad at Text 150, the phones at
// Text 125 and 150), the file lays the words' box as wide as its sample's words and the pips after it: `Rank 2 to
// 3` 142 units and `New` 57 on the iPad at Text 150. The binder wrote the card's own words into the sample's box
// (src/ui/binders/level_up.ts `bindCard`), so `Rank 1 to 2` in a place whose sample is `New` was told on two
// lines of a box one line tall: over the name above it and, on the lowest card, 4.4 px under the card's foot. The
// other way, `New` in a place whose sample is a rank's change stood far left of its pips.
// WHY IT WAS GREEN ALONE: the composer tells a word's lines once the table of widths has come
// (src/ui/own-words.ts `widths`); a test that does not wait for it judges the boxes alone. The page waits for it.
// This file waits for it.
// THE PLAN: game-plan/SCREENS-run.md, the card's head: "its picture, name, kind pill, rank words, pips and
// badges" (the binder's own note names the line); the composed files lay the words on ONE line (`lines` absent).
// WHAT IS HELD, on the page's own composed screen, the four windows, the three Text sizes, a card that is New and
// a card whose rank rises in every place of a hand of three:
//   - the rank's words are told on one line and end at or above their card's foot;
//   - no pip stands on the words' box;
//   - where the pips stand beside the words, the same words take the same room in every place.
// No word and no length is typed: the words are the game's by their keys, the places are the composed screen's.
import { beforeAll, describe, expect, it } from 'vitest';
import { settingNumber, weapons } from '../../src/data/index';
import type { HandCard } from '../../src/sim/contract/index';
import { PANE } from '../../src/ui/binders/hand-detail';
import type { Item } from '../../src/ui/compose';
import { widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { HAIR, RIDES_REAL_LOOP_MS, WINDOWS, foot, openHand, partOf } from './hand-head';
import { composed, servedLaid } from './helpers';

/** A card's control, by the start of its id (src/ui/compose.ts `Control`). */
const CARD = 'card:';
/** The kit's name of a pip (the carried files' `pip 1` to `pip 5`). */
const PIPS = 'pips';
/** The word of the state of a pip that is filled (src/ui/hand-face.ts; as tests/app/hand-laid-says.test.ts reads it). */
const FILLED = 'filled';
const NEW_KEY = 'run.card.rank_new';
const CHANGE_KEY = 'run.card.rank_change';
const FIRST = 1; // a rank counts from one

type Word = Extract<Item, { kind: 'text' }>;
const laps = (a: Item['rect'], b: Item['rect']): boolean => a.x < b.x + b.width - HAIR && b.x < a.x + a.width - HAIR && a.y < foot(b) - HAIR && b.y < foot(a) - HAIR;

beforeAll(async () => { await widths(); });

/** The words whose lines the composer told, over the whole walk: the walk is no judge where it told none anywhere. */
let toldInAll = 0;

describe('the rank\'s words of a card of the hand stand on one line in every place, and the pips follow them', () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window} at ${scale}: New and every rise of a rank, in every place`, () => {
      const { core, state } = openHand(window, scale);
      const overlay = state.run.overlay;
      if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
      const base = overlay.cards[0]!;
      const item = Object.keys(weapons)[0]!;
      const fresh: HandCard = { ...base, kind: 'weapon', item, rank: FIRST, isNew: true, held: false };
      const rises: HandCard[] = [];
      for (let rank = FIRST + 1; rank <= settingNumber('rank_cap'); rank += 1) rises.push({ ...fresh, rank, isNew: false });
      const saidOf = (card: HandCard): string => (card.isNew ? words(NEW_KEY) : words(CHANGE_KEY, { from: card.rank - 1, to: card.rank }));
      const found: string[] = [];
      /** The room the same words take beside their pips, by the words and their size. */
      const rooms = new Map<string, Set<number>>();
      let seen = 0;
      const check = (hand: HandCard[]): void => {
        overlay.cards = hand;
        const screen = composed(core);
        // The whole choice beside the list (`PANE`, rows O2768 and O2804) is pressed as its row and is no card of the hand's count.
        const cards = screen.controls.filter((control) => control.id.startsWith(CARD) && control.name !== PANE);
        expect(cards.length).toBe(hand.length);
        // A HAND A SCRIPT HAS LAID (the phone held on its side; the lead's cm260 of Dec 13, 2026): kit/addenda/
        // 037-level-up-is-a-moment.md l.130, rule 4: "Five pips showing the rank AFTER the choice" stand on the
        // face, and "`New` or `Rank {from} to {to}`" stand "on demand and nowhere else". So there the change's
        // words are drawn on no card, and every card tells its rank in pips. (Turned under the lead's pr238:
        // before, the words were asked on one line in every place of every window.)
        if (servedLaid(core)) {
          cards.forEach((card, i) => {
            const box = card.drawn;
            const own = screen.items.filter((it) => it.rect.x < box.x + box.width && it.rect.x + it.rect.width > box.x && it.rect.y < foot(box) && foot(it.rect) > box.y);
            const who = `place ${i + 1} of ${hand.map((c) => (c.isNew ? 'new' : `rank ${c.rank}`)).join(', ')}`;
            const change = hand[i]!.isNew ? null : saidOf(hand[i]!);
            if (change !== null && own.some((it) => it.kind === 'text' && it.text === change)) found.push(`${who}: "${change}" stands on a laid face`);
            // THE FIVE AND THE RANK (rule 4: "Five pips showing the rank AFTER the choice: the ranks owned filled"):
            // as many pips as the data's rank cap, and as many of them filled as the rank the card gives.
            const pips = own.filter((it) => partOf(it) === PIPS);
            const filled = pips.filter((pip) => pip.kind !== 'text' && pip.piece?.state?.includes(FILLED) === true).length;
            if (pips.length !== settingNumber('rank_cap')) found.push(`${who}: ${pips.length} pips stand on a laid face, the rank cap is ${settingNumber('rank_cap')}`);
            if (filled !== hand[i]!.rank) found.push(`${who}: ${filled} pips are filled on a laid face, the card gives rank ${hand[i]!.rank}`);
            seen += 1;
          });
          return;
        }
        cards.forEach((card, i) => {
          const box = card.drawn;
          const own = screen.items.filter((it) => it.rect.x < box.x + box.width && it.rect.x + it.rect.width > box.x && it.rect.y >= box.y - HAIR && it.rect.y < foot(box));
          const said = saidOf(hand[i]!);
          const line = own.find((it): it is Word => it.kind === 'text' && it.text === said);
          const who = `place ${i + 1} of ${hand.map((c) => (c.isNew ? 'new' : `rank ${c.rank}`)).join(', ')}: "${said}"`;
          if (line === undefined) { found.push(`${who} is not drawn`); return; }
          seen += 1;
          if (line.told !== undefined) {
            toldInAll += 1;
            if (line.told.length !== FIRST) found.push(`${who} is told on ${line.told.length} lines: ${JSON.stringify(line.told)}`);
            const tall = line.told.length * line.lineHeight * line.sizePx;
            const end = line.valign === 'bottom' || tall <= line.rect.height ? foot(line.rect) : line.valign === 'top' ? line.rect.y + tall : line.rect.y + (line.rect.height + tall) / (FIRST + FIRST);
            if (end > foot(box) + HAIR) found.push(`${who} ends ${(end - foot(box)).toFixed(1)} px under the card`);
          }
          const pips = own.filter((it) => partOf(it) === PIPS);
          if (pips.some((pip) => laps(pip.rect, line.rect))) found.push(`${who}: a pip stands on the words`);
          // Beside: a pip stands in the rows of the words.
          if (pips.some((pip) => pip.rect.y < foot(line.rect) && foot(pip.rect) > line.rect.y)) {
            const key = `${said} at ${line.sizePx}`;
            rooms.set(key, (rooms.get(key) ?? new Set()).add(line.rect.width));
          }
        });
      };
      check([fresh, fresh, fresh]);
      for (const rise of rises) {
        check([rise, rise, rise]);
        for (let place = 0; place < overlay.cards.length; place += 1) {
          check([fresh, fresh, fresh].map((card, i) => (i === place ? rise : card)));
          check([rise, rise, rise].map((card, i) => (i === place ? fresh : card)));
        }
      }
      for (const [key, wide] of rooms) if (wide.size > FIRST) found.push(`"${key}" takes ${[...wide].sort((a, b) => a - b).join(' and ')} px beside its pips in different places`);
      expect(seen).toBeGreaterThan(rises.length);
      expect(found).toEqual([]);
    }, RIDES_REAL_LOOP_MS);
  }

  it('the composer told the lines of the rank\'s words in the walk (the table of widths had come)', () => {
    expect(toldInAll).toBeGreaterThan(0);
  }, RIDES_REAL_LOOP_MS);
});
