// A card of a live hand shows its own lines: what it gives at its rank and, where the plan gives one, its
// partner line (game-plan/SCREENS-run.md l.405-406, l.1321-1325). Every expectation is read from the state and the data.
//
// A CLAUSE TURNED (the apps builder, Dec 13, 2026; the door of the laid hand). BEFORE: every line of a card and
// its partner line among the words of the page as the hand opens. That asked of a face a script has laid what
// no rule says: kit/addenda/037-level-up-is-a-moment.md l.130, rule 4, gives the face "ONE line" and has "every
// stat line ... the evolve line" stand "on demand and nowhere else", and on demand is "the sheet over the card,
// wherever a finger rests on a card for `level_up_long_press_s`". NOW: a page that serves a carried hand is
// asked as before; on a page that serves a laid hand the face says a line of its card's own, and with the
// sheet over the card the page is asked ALL it was asked before: every line of the card and its partner line.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import type { Core } from '../../src/app/core';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { words } from '../../src/ui/words';
import { WINDOW_NAMES, composed, makeCore, servedLaid, toHand } from './helpers';

const CARD = /^card:(\d+)$/;
/** The page steps a finger rests before the sheet stands: the setting's time in the contract's count. */
const rests = (): number => ticksOf(settingNumber('level_up_long_press_s'));
/** The lines the page says, each with its spaces made one. */
const plain = (text: string): string => text.replace(/\s+/g, ' ').trim();
const said = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [plain(item.text)] : []));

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
      const shown = said(core);
      const laid = servedLaid(core);
      for (const [at, card] of overlay.cards.entries()) {
        const lines = bodyLines(card.kind, card.item, card.rank, state.meta.level.land);
        expect(lines.length).toBeGreaterThan(0);
        const partner = partnerLine(card.kind, card.item);
        const own = lines.map((line) => plain(words(line.key, line.vars)));
        const all = [...own, ...(partner === null ? [] : [plain(words(partner.key, partner.vars))])];
        if (!laid) { for (const line of all) expect(shown, `card ${at}`).toContain(line); continue; }
        // A laid face: ONE line, and it is the card's own (rule 4 of 037).
        expect(own.filter((line) => shown.includes(line)), `card ${at}: the face says a line of its own`).not.toEqual([]);
        // ON DEMAND: the sheet over the card says every line and the partner line.
        const rested = makeCore(window);
        toHand(rested);
        const control = composed(rested).controls.find((c) => Number(CARD.exec(c.id)?.[1] ?? NaN) === at);
        expect(control, `card ${at}: the card is a control of the page`).toBeDefined();
        expect(rested.handRest({ id: control!.id, name: control!.name }), `card ${at}: the finger is held back`).toBe(true);
        for (let step = [control].length; step <= rests(); step++) expect(rested.step()).toBe(true);
        expect(rested.ui().handDetail ?? null, `card ${at}: the sheet stands`).not.toBeNull();
        const over = said(rested);
        for (const line of all) expect(over, `card ${at}: with the sheet over the card`).toContain(line);
      }
    });
  }
});
