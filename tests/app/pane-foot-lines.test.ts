// THE KEEPER'S ROW O3131 (Dec 11, 2026; the app's builder's finding, read on main by floor reader 8): "of the
// sixteen files of the sideways phone at Text 125 and 150 the four of a short hand lay ONE foot line in the pane
// where the twelve lay two; no test holds it; whether a card's mount line is lost there is not measured".
// A failing test alone, by the keeper's word of 7:51 AM MT; no file of src.
//
// THE RULE. research/round7/compose/look/level_up/RULES.md l.72 (as src/ui/binders/hand-detail.ts quotes it; the
// folder research/ is not read here), the sideways phone at 125%: "a list of closed rows at the left ... and one
// pane ... with the stat lines and foot lines of the choice in focus". game-plan/GAME-PLAN-text.md l.151: the key
// `run.card.mutation_line`, "Your mount gains {stage}.", "Stage this card's pick would show". The hand's binder
// lays that line over the partner's line where the rules' own door tells a stage (src/sim/cards/told.ts
// `cardTold`; src/ui/binders/level_up.ts `bindCard`), in the pane as in a card (`handPane` hands the pane to the
// same `lay`). On these two shapes the rows are closed, so the pane is the one place the line can stand.
//
// WHAT WAS FOUND (MEASURED on main 567ee9a4, Dec 11, 2026, by binding each of the sixteen files to made hands
// whose first card the door tells a stage for):
//  - the ten files of the five moments the flow names for a hand of items (src/ui/flow.ts `runScreen`) lay the
//    pane with two feet, the mount's line and the partner's: bound, the pane says the mount's line once;
//  - the four files of a short hand lay the pane with ONE foot, the partner's, and no card of such a file holds
//    a line of the mount (the rows are closed): the binder finds no pattern of the line in the file (`formOf`,
//    `mountFoot`), so the pane says the partner's line and NO line of the mount: the stage is lost there;
//  - the two files of a hand of supplies alone lay the pane with no foot: a description, as a supply says;
//  - the flow names the plain moment of the hand for a hand of one item with supplies, and no line of src names
//    a moment of a short hand: so by the flow a player is shown none of the four files today. The four are
//    carried and bound as every file is.
//
// WHAT IS HELD:
//  1. the bed: the made card is one the door tells a stage for and the plan gives a partner's line; files of the
//     hand lay a pane with a partner's foot;
//  2. THE PLAYER'S PATH (green on main): for a hand of one item with supplies, of two items with a supply, and
//     of three items, the moment the flow names is laid, on every shape and Text size that lays a pane, with the
//     mount's line said once in the pane, naming the door's stage;
//  3. EVERY CARRIED FILE (RED on main: the four files of a short hand): on every file of the hand whose pane lays
//     a partner's foot, bound to the same hands, the pane says the mount's line once, naming the door's stage.
// WHAT IS NOT HELD: where the line stands in the pane and how large; a card the plan gives no partner's line
// (the binder lays no foot for it, in a card as in a pane); the iPad at 150%, where the open choice is a row of
// its own; which of the two cures is the owner's (the four files composed with the mount's foot, or the binder
// finding the line's pattern elsewhere): a test's it is not.
// No number, name or word of the game is typed here: the cards are the rules' own of the data's weapons, the
// stage is the door's, the files are read from their folder, the moment is the flow's.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { weapons } from '../../src/data/index';
import { fallbackCard, itemCard } from '../../src/sim/cards/hand';
import { cardTold } from '../../src/sim/cards/told';
import type { HandCard, HandOverlay, State } from '../../src/sim/contract/index';
import { each } from '../../src/ui/bind';
import { PANE } from '../../src/ui/binders/hand-detail';
import { LINES } from '../../src/ui/binders/stable';
import { bound } from '../../src/ui/bound';
import { partnerLine } from '../../src/ui/card-lines';
import { runScreen } from '../../src/ui/flow';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf } from '../../src/ui/words';
import { carried } from '../ui/binders/g2-kit';
import type { Carried } from '../ui/binders/g2-kit';
import { makeCore, toHand } from './helpers';

/**
 * The time limit of every test and hook of this file, in milliseconds, named here and not left on the runner's
 * own: the hand is reached by riding the real loop (tests/app/helpers.ts `toHand`), and the files are read.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

/** The screen of the hand, as its folder of carried files is named. */
const HAND = 'level_up';
/** The keys of the text (game-plan/GAME-PLAN-text.md l.151; the partner's lines begin alike). */
const MOUNT_LINE = 'run.card.mutation_line';
const PARTNER = 'run.card.partner_';
const NONE = 0;
const ONE = 1;

const shown = (el: LayoutElement): boolean => el.hidden !== true;
const isRow = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
const paneOf = (elements: LayoutElement[]): LayoutElement | undefined => elements.find((el) => el.name === PANE);
/** A file's pane lays a partner's foot: a pane that bears feet. */
const footed = (of: Carried): boolean => {
  const pane = paneOf(of.file.elements);
  return pane !== undefined && [...each([pane])].some((el) => el.text_key?.startsWith(PARTNER) === true);
};

describe('the pane beside the rows of a hand says the mount\'s line of the choice in focus (RULES.md l.72; GAME-PLAN-text.md l.151; O3131)', () => {
  let dealt: State;
  let ui: RunUi;
  let files: Carried[];
  /** The made hands: one item with supplies, two items with a supply, three items; the first card is the told one. */
  let hands: HandCard[][];

  /** The stage the door tells for a card over a state, by its name; undefined where it tells none. */
  const stageOf = (state: State, card: HandCard): string | undefined => {
    const told = cardTold(state, card);
    const id = told.mount === null ? undefined : LINES[told.mount.element.toLowerCase()]?.[told.mount.stage - ONE];
    return id === undefined ? undefined : nameOf(id);
  };
  /** The dealt state, a copy, with a made hand in its overlay. */
  const withHand = (hand: HandCard[]): State => {
    const state = structuredClone(dealt);
    (state.run.overlay as HandOverlay).cards = structuredClone(hand);
    return state;
  };
  const called = (hand: HandCard[]): string => hand.map((card) => card.item ?? card.kind).join(', ');

  /**
   * A file bound to a hand, read at its pane: null where the pane says the mount's line as the door tells it for
   * the card of the row that wears the pane's rim (once, naming the stage; no line where the door tells none or
   * the plan gives the card no partner's line), else what was found, in words. `met` counts the panes that were
   * asked for a line.
   */
  const fault = (of: Carried, hand: HandCard[], met: { asked: number }): string | null => {
    const state = withHand(hand);
    const elements = bound(HAND, of.file, state, ui, true).elements;
    const pane = paneOf(elements);
    const where = `${of.name}, a hand of ${called(hand)}`;
    if (pane === undefined || !shown(pane)) return `${where}: no pane is shown`;
    const at = elements.filter(isRow).findIndex((row) => shown(row) && pane.state !== undefined && row.state === pane.state);
    const card = hand[at];
    if (card === undefined) return `${where}: no row with a card wears the pane's rim`;
    const stage = stageOf(state, card);
    const want = stage !== undefined && partnerLine(card.kind, card.item) !== null ? ONE : NONE;
    met.asked += want;
    const lines = [...each([pane])].filter((el) => shown(el) && el.text_key === MOUNT_LINE);
    if (lines.length !== want) return `${where}: ${lines.length} lines of the mount in the pane, ${want} told (the door's stage of ${card.item ?? card.kind}: ${stage ?? 'none'})`;
    const stray = lines.find((line) => String(line.vars?.['stage']) !== stage);
    return stray === undefined ? null : `${where}: the pane's line names "${String(stray.vars?.['stage'])}", the door's stage is "${stage ?? ''}"`;
  };

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    dealt = core.state()!;
    ui = core.ui();
    files = carried(HAND);
    // The cards: of every weapon of the data the ride does not carry, as the rules make a card of it; the told
    // one is the first the door tells a stage for and the plan gives a partner's line.
    const carriedNow = new Set(dealt.build.weapons.map((slot) => slot.item));
    const cards = Object.keys(weapons).filter((id) => !carriedNow.has(id)).map((id) => itemCard(dealt, id, false, false));
    const told = cards.find((card) => stageOf(dealt, card) !== undefined && partnerLine(card.kind, card.item) !== null);
    const [second, third] = cards.filter((card) => card !== told);
    hands = told === undefined || second === undefined || third === undefined ? [] : [
      [told, fallbackCard('heal'), fallbackCard('gold')],
      [told, second, fallbackCard('heal')],
      [told, second, third],
    ];
  });

  it('the bed: the door tells a stage for the made card and the plan gives it a partner\'s line; files of the hand lay a pane with a partner\'s foot, each with a row for every card of the made hands', () => {
    expect(hands.length).toBeGreaterThan(NONE);
    for (const hand of hands) {
      const [first] = hand;
      expect([called(hand), stageOf(withHand(hand), first!) !== undefined, partnerLine(first!.kind, first!.item) !== null]).toEqual([called(hand), true, true]);
    }
    const beds = files.filter(footed);
    expect(beds.length).toBeGreaterThan(NONE);
    const most = Math.max(...hands.map((hand) => hand.length));
    for (const of of beds) expect([of.name, of.file.elements.filter(isRow).length >= most]).toEqual([of.name, true]);
  });

  it('the player\'s path: the moment the flow names for each made hand says the mount\'s line once in the pane, naming the door\'s stage, on every shape and Text size that lays a pane', () => {
    const found: string[] = [];
    const met = { asked: NONE, files: NONE };
    for (const hand of hands) {
      const now = runScreen(withHand(hand), ui);
      expect([called(hand), now.id]).toEqual([called(hand), HAND]);
      for (const of of files.filter((file) => file.moment === now.moment && footed(file))) {
        met.files += ONE;
        const said = fault(of, hand, met);
        if (said !== null) found.push(said);
      }
    }
    // RED CONTROL: the flow's moment has files that lay a footed pane, and a line was asked of each.
    expect(met.files).toBeGreaterThan(NONE);
    expect(met.asked).toBe(met.files);
    expect(found).toEqual([]);
  });

  it('every carried file of the hand whose pane lays a partner\'s foot says the mount\'s line once in the pane, naming the door\'s stage', () => {
    const found: string[] = [];
    const met = { asked: NONE, files: NONE };
    for (const of of files.filter(footed)) for (const hand of hands) {
      met.files += ONE;
      const said = fault(of, hand, met);
      if (said !== null) found.push(said);
    }
    expect(met.files).toBeGreaterThan(NONE);
    expect(met.asked).toBe(met.files);
    expect(found).toEqual([]);
  });
});
