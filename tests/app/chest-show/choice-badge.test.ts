// THE BADGE OF A CHANGE ON THE CHEST'S CHOICE: ONE WORD, ONE PLATE. Found on the built page by
// tests/app/chest-show/states-check.mjs (Dec 9, 2026: the ride LA1.7 seed 4, its third chest, two Evolutions
// ready): the second card's word `Evolution` stood on a plate narrower than the first card's and ran past its
// ends, in the still and after 240 steps of standing.
//
// THE PLAN: game-plan/SCREENS-run.md l.1073, l.1074: the sample's first card is an Evolution and wears the badge
// `Evolution`, its second a Fusion and wears `Fusion`; each plate of the composed sample is as wide as its own
// word asks. The game's own rule for such a plate, src/ui/own-words.ts l.294 to l.295: "a pill of one line takes
// its word's width and its padding as composed" (it cites research/round7/compose/look/codex_armoury/RULES.md
// l.119, a file this clone does not hold: STATED through the game's comment, not read by me).
// THE GAME AS FOUND: the binder of the choice set a card's badge word by the kind of its change and kept the
// plate the file laid for the sample's card of that place, so two Evolutions wore one word on plates of two
// widths. It stood here as the expected fail CP2 (the keeper's row O2535).
// CURED by the second screens' helper in 5293cdbed7e9a6d037231dff05575458553f1762 (src/ui/binders/
// evolve_fuse_choice.ts with src/ui/binders/g2/badge-plate.ts: "A badge is as wide as the file composes the
// badge of the word it now says"). The mark and its row came out over that sha (Dec 10, 2026; the lead's order
// of 1:08 AM MT), and this file now holds one word on plates of one width plainly.
//
// The choice is laid on the state by hand (two evolved forms of the first weapons a ride may be dealt, by the
// data); every expectation is read from the composed picture and the words; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import type { Core } from '../../../src/app/core';
import { weapons } from '../../../src/data/index';
import { ALWAYS_OPEN } from '../../../src/sim/cards/pool';
import type { ChestOverlay } from '../../../src/sim/contract/index';
import { words } from '../../../src/ui/words';
import { composed, makeCore } from '../helpers';
import { RIDES_REAL_LOOP_MS } from './patience';

/** The changes of the choice: two. */
const TWO = 2;
const sized = showcase.windows as unknown as Record<string, { width?: number } | string>;
const WINDOWS = Object.keys(sized).filter((name) => typeof sized[name] === 'object');
/** The evolved forms of the first weapons a ride may be dealt, by the catalogue. */
const EVOLVED = ALWAYS_OPEN.map((id) => weapons[id]?.armoury['Evolved ID']).filter((id): id is string => id !== undefined).slice(0, TWO);
const WORD = words('run.chest.choice_badge_evolve');

/** A ride with a chest open at its choice of two Evolutions. */
function choiceOfTwo(window: string): Core {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const id = state.field.chests.length;
  state.field.chests.push({ id, pos: { ...state.rider.pos }, source: 'elite', baseGold: 0, opened: true, touched: false });
  const overlay: ChestOverlay = { kind: 'chest', chestId: id, stage: 'choice', count: EVOLVED.length, choices: [...EVOLVED], places: [], redraws: 0, inputFrom: state.run.gateTick };
  state.run.overlay = overlay;
  return core;
}

/** The badge plates of the composed choice that hold the word: the plate's piece, and the word drawn on its box. */
function plates(core: Core): { width: number; height: number }[] {
  const { items } = composed(core);
  return items.flatMap((item, i) => {
    if (item.kind !== 'text' || item.text !== WORD) return [];
    const under = items[i - 1];
    if (under === undefined || under.kind !== 'rect' || under.piece?.part !== 'badge') return [];
    return under.rect.width === item.rect.width ? [{ width: under.rect.width, height: under.rect.height }] : [];
  });
}

describe('the badge of a change on the chest\'s choice', () => {
  it('two Evolutions are laid as the page lays them: the screen of the choice, each card with the word on a plate of its own, the plates of one height', () => {
    expect(EVOLVED).toHaveLength(TWO);
    for (const window of WINDOWS) {
      const core = choiceOfTwo(window);
      expect(core.screen().id, window).toBe('evolve_fuse_choice');
      const found = plates(core);
      expect(found, window).toHaveLength(TWO);
      expect(new Set(found.map((p) => p.height)).size, window).toBe(1);
    }
  }, RIDES_REAL_LOOP_MS);

  it('two cards that wear one badge word wear it on plates of one width, in every window (game-plan/SCREENS-run.md l.1073, l.1074; src/ui/own-words.ts l.294)', () => {
    for (const window of WINDOWS) {
      expect(new Set(plates(choiceOfTwo(window)).map((p) => p.width)).size, window).toBe(1);
    }
  }, RIDES_REAL_LOOP_MS);
});
