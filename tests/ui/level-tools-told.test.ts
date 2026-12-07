// A TOOL OF THE HAND IS SET OFF WHERE THE RULES' DOOR TELLS ANY WORD BUT READY (the lead's yes of Dec 6, 2026,
// 6:38 PM MT, mailed by the second screens helper at 6:39 PM: "the owner of src/ui/binders/level_up.ts sets
// the tool off where toolTold tells any word but ready; Skip is never dimmed"; kit/addenda/037, rule 5: a
// dimmed tool keeps "their reason on demand"; the lead's ruling "the binder works out NO rule").
//
// Before, the binder asked the charges alone (`left <= 0`), so a tool the rules refuse for another reason
// (a hand of fallbacks alone, a reserve going out already) looked live and did nothing. Held here, on every
// carried file of the hand at rest: Reroll, Hold and Banish are off exactly where the door
// (src/sim/cards/told.ts `toolTold`) tells a word that is not `ready`, on the hand as dealt and on hands the
// rules could hold; Skip is off on none of them.
// No number of the game is typed here: the charges and the cards are the state's, moved by the state's own.
import { beforeAll, describe, expect, it } from 'vitest';
import { toolTold } from '../../src/sim/cards/told';
import type { ToolTold } from '../../src/sim/cards/told';
import type { HandCard, HandOverlay, State } from '../../src/sim/contract/index';
import { each } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/level_up';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import type { RunUi } from '../../src/ui/flow';
import { makeCore, toHand } from '../app/helpers';
import { carried, FAMILIES } from './binders/g2-kit';

/** This test reads the carried files of the hand: its own limit, in ms. */
const READS_FILES_MS = 60_000;
const HAND = 'level_up';
const MOMENT = 'hand_standard';
const NONE = 0;
const READY = 'ready';
/** The tools that may be set off, by the name of their input, and the one that never is. */
const DIMMED = ['reroll', 'hold', 'banish'] as const;
const SKIP = 'skip';
const keyOf = (tool: string): string => `run.card.tool_${tool}`;
const shown = (el: LayoutElement): boolean => el.hidden !== true;

const handOf = (state: State): HandOverlay => {
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('no hand is open');
  return overlay;
};
/** The fallback a full build is dealt in a card's place (exact-rules B3): no item, no rank, nothing new. */
const fallback = (card: HandCard, kind: 'heal' | 'gold'): HandCard => ({ ...card, kind, item: null, rank: NONE, isNew: false, held: false, guaranteed: false });

interface Case { name: string; state: State }

describe('the tools of the hand are off where the rules\' door tells any word but ready', () => {
  let ui: RunUi;
  let cases: Case[];
  const told = (c: Case): ToolTold => toolTold(c.state, handOf(c.state));
  /** The elements of a tool on a file bound to a case: the plate that carries the tool's own words, or the tool that holds them. */
  const toolsOn = (elements: LayoutElement[], tool: string): LayoutElement[] =>
    [...each(elements)].filter((el) => shown(el) && (el.text_key === keyOf(tool) || (el.kind === 'tool' && (el.children ?? []).some((kid) => kid.text_key === keyOf(tool)))));

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    ui = core.ui();
    const dealt = core.state()!;
    const moved = (name: string, move: (state: State) => void): Case => { const state = structuredClone(dealt); move(state); return { name, state }; };
    cases = [
      { name: 'the hand as dealt', state: dealt },
      moved('every charge spent', (s) => { for (const tool of DIMMED) s.charges[tool] = NONE; }),
      moved('a hand of fallbacks alone, the charges as dealt', (s) => { const hand = handOf(s); hand.cards = hand.cards.map((card, i) => fallback(card, i === NONE ? 'heal' : 'gold')); }),
      moved('a reserve going out already, a charge of Hold more than the plan gives', (s) => { s.xp.held = handOf(s).cards.find((card) => card.item !== null)!.item; s.charges.hold += s.charges.hold; }),
    ];
  }, READS_FILES_MS);

  it('the cases hold what the charges alone do not tell: a tool with a charge left that the door does not tell ready', () => {
    for (const tool of DIMMED) {
      expect([tool, cases.some((c) => told(c)[tool] === READY)]).toEqual([tool, true]);
      expect([tool, cases.some((c) => told(c)[tool] !== READY && c.state.charges[tool] > NONE)]).toEqual([tool, true]);
    }
  }, READS_FILES_MS);

  it('Reroll, Hold and Banish are off exactly where the door tells a word that is not ready, on every file of the hand', () => {
    const files = carried(HAND).filter((of) => of.moment === MOMENT);
    for (const family of FAMILIES) expect([family, files.some((of) => of.family === family)]).toEqual([family, true]);
    for (const of of files) for (const c of cases) {
      const elements = structuredClone(of.file.elements);
      bind(elements, { screen: HAND, state: c.state, ui, file: of.file });
      const word = told(c);
      for (const tool of DIMMED) {
        const on = toolsOn(elements, tool);
        expect([of.name, c.name, tool, on.length > NONE]).toEqual([of.name, c.name, tool, true]);
        expect([of.name, c.name, tool, word[tool], on.map((el) => el.off === true)]).toEqual([of.name, c.name, tool, word[tool], on.map(() => word[tool] !== READY)]);
      }
    }
  }, READS_FILES_MS);

  it('Skip is off on none of them, whatever the door tells', () => {
    for (const of of carried(HAND).filter((file) => file.moment === MOMENT)) for (const c of cases) {
      const elements = structuredClone(of.file.elements);
      bind(elements, { screen: HAND, state: c.state, ui, file: of.file });
      const on = toolsOn(elements, SKIP);
      expect([of.name, c.name, on.length > NONE, on.some((el) => el.off === true)]).toEqual([of.name, c.name, true, false]);
    }
  }, READS_FILES_MS);
});
