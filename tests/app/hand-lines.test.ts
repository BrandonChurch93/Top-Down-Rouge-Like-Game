// A card of a live hand shows its own lines: what it gives at its rank and, where the plan gives one, its
// partner line (game-plan/SCREENS-run.md l.405-406, l.1321-1325). Every expectation is read from the state and the data.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { words } from '../../src/ui/words';
import { WINDOW_NAMES, composed, makeCore, toHand } from './helpers';

describe('the cards of a live hand', () => {
  // The windows of the showcase: the rows that hold a size (the file also holds a note).
  const sized = showcase.windows as unknown as Record<string, { width?: number } | string>;
  for (const window of WINDOW_NAMES.filter((name) => typeof sized[name] === 'object')) {
    it(`${window}: each card shows the lines of its item and rank, and its partner line`, () => {
      const core = makeCore(window);
      toHand(core);
      const state = core.state()!;
      const overlay = state.run.overlay!;
      if (overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
      expect(overlay.cards.length).toBeGreaterThan(0);
      const shown = composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
      for (const card of overlay.cards) {
        const lines = bodyLines(card.kind, card.item, card.rank, state.meta.level.land);
        expect(lines.length).toBeGreaterThan(0);
        for (const line of lines) expect(shown).toContain(words(line.key, line.vars));
        const partner = partnerLine(card.kind, card.item);
        if (partner !== null) expect(shown).toContain(words(partner.key, partner.vars));
      }
    });
  }
});
