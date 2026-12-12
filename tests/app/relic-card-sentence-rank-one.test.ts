// A relic's card of a live hand: the relic's sentence stands on the card of rank 1 alone, its stat lines on
// the card of every rank.
//
// THE PLAN: game-plan/GAME-PLAN-text.md l.946 (13. Relic cards): "A relic card shows its name (catalogue), the
// sentence on rank 1 only, and its stat lines on every rank. The fill is what this rank adds ... Every relic
// rank shows at least one line."
//
// THE FAULT (read on main c8fa7029, Dec 11, 2026): src/ui/card-lines.ts `bodyLines` gives a relic its
// description first AT EVERY RANK, and the hand's binder (src/ui/binders/level_up.ts) lays what it is given: a
// relic's card of rank 2 to the cap shows the sentence over its stat lines. A clause of main asks that very
// thing of `bodyLines` (tests/ui/card-lines.test.ts, "a relic shows its description, then tags ..."), so a cure
// turns that clause too.
//
// HOW IT IS HELD: a live hand of a first ride in each window of the data; its cards are set to the relics of
// the data's order at one rank, as tests/app/card-fit.test.ts sets a hand, and the page as composed is read.
// The sentence and the stat lines are the data's own words (`relicCardDescKey`, `relicTags`). The controls:
// the card of rank 1 shows the sentence, and the card of every rank shows each of its stat lines.
// No number of the game is typed: the ranks are one to the data's `rank_cap`, the places the hand's own.
// PICK: the page is read whole. Where a window lays a choice a second time as a pane beside its list
// (src/ui/binders/hand-detail.ts), the pane is the same card and is held to the same line. To undo: read the
// rows of the cards alone.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { relicCardDescKey, relics, settingNumber } from '../../src/data/index';
import type { RelicId } from '../../src/data/index';
import type { HandCard } from '../../src/sim/contract/index';
import { relicTags } from '../../src/ui/card-lines';
import { words } from '../../src/ui/words';
import { WINDOW_NAMES, composed, makeCore, toHand } from './helpers';

/** A rank counts from one: a count, not a value of the game. */
const FIRST_RANK = 1;
const cap = settingNumber('rank_cap');
const ranks = Array.from({ length: cap }, (_, i) => i + FIRST_RANK);
const relicIds = relics.order as readonly RelicId[];
/** The windows of the showcase that are windows (its list holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

/** The words as the page shows them, a space that does not break read as a space. */
const plain = (text: string): string => text.replace(/\u00a0/g, ' ').trim();

/** What a live hand shows of each relic at a rank: the relics are laid in the hand's own places, hand after hand. */
function shownAt(window: string, rank: number): Map<RelicId, string[]> {
  const core = makeCore(window);
  toHand(core);
  const overlay = core.state()!.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  const base = overlay.cards[0]!;
  const places = overlay.cards.length;
  const out = new Map<RelicId, string[]>();
  for (const id of relicIds) {
    // One relic in every place of the hand: what the page then shows is that relic's card alone.
    const card: HandCard = { ...base, kind: 'relic', item: id, rank, isNew: rank === FIRST_RANK, held: false };
    overlay.cards = Array.from({ length: places }, () => card);
    out.set(id, composed(core).items.flatMap((i) => (i.kind === 'text' ? [plain(i.text)] : [])));
  }
  return out;
}

describe('a relic\'s card of a live hand: the sentence on rank 1 only, the stat lines on every rank (GAME-PLAN-text.md l.946)', () => {
  for (const window of WINDOWS) for (const rank of ranks) {
    const shown = shownAt(window, rank);

    it(`${window}, rank ${rank}: the control, every relic's card shows each stat line of that rank`, () => {
      const missing: string[] = [];
      for (const id of relicIds) {
        const tags = relicTags(id, rank).map((l) => plain(words(l.key, l.vars)));
        expect(tags.length).toBeGreaterThan(0);
        for (const tag of tags) if (!shown.get(id)!.includes(tag)) missing.push(`${id}: "${tag}"`);
      }
      expect(missing).toEqual([]);
    });

    if (rank === FIRST_RANK) {
      it(`${window}, rank ${rank}: the control, every relic's card shows the relic's sentence`, () => {
        const missing = relicIds.filter((id) => !shown.get(id)!.includes(plain(words(relicCardDescKey(id), {}))));
        expect(missing).toEqual([]);
      });
    } else {
      it(`${window}, rank ${rank}: no relic's card shows the relic's sentence`, () => {
        const sentenced = relicIds.filter((id) => shown.get(id)!.includes(plain(words(relicCardDescKey(id), {}))));
        expect(sentenced).toEqual([]);
      });
    }
  }
});
