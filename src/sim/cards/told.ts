// THE DOOR OF THE HAND AND OF THE HUD'S SLOT (the lead's ruling of Dec 5, 2026, 9:46 AM MT): what a card of
// the standing hand tells of its pick, and whether a carried weapon stands ready to evolve. Read-only: no
// word on the card (src/sim/contract/types.ts, HandCard, is not touched), no field of the state, no event, no
// hashed key, so no stored ride moves. The binders read it as they read isRankTarget (hand.ts) and
// partnerRelic (pool.ts): "the screen works out no rule" (the same ruling).
//
// The plan's words it serves: game-plan/GAME-PLAN-text.md l.143 (the tag Evolve Ready), l.144 (the tag
// Mutation: "Card that will show a new mount stage"), l.151 ("Your mount gains {stage}.": "Stage this card's
// pick would show"); game-plan/SOUND.md l.1524 (R006, the ready mark of the HUD's slot).
//
// No rule is written here. The pick is placed by the cards' own `place` (hand.ts: what grant does); the stage
// is the weapons' own event of it (updateMutation, src/sim/weapons/recipes.ts) and the readiness the weapons'
// own list (readyRecipes, the same file), so a change of either rule changes the door with it.
//
// STAND-IN, until the weapons' builder gives pure forms of his functions (asked of him by the lead, Dec 5,
// 2026, 9:46 AM MT): updateMutation and applyRecipe write a state and send events, so the door calls them on
// a COPY of the build, with a context that only collects what they send and refuses everything else. When
// the pure forms stand, `copyOf` and `collecting` go and the three functions read them; no caller changes.
//
// The lead's two rulings of the same mail, each undone in one line here:
//   (a) a RELIC's card whose pick gives a weapon at rank_cap its partner shows ready ("a recipe ready after
//       the pick that is not ready now"): undone by asking card.kind === 'weapon' in `cardTold`.
//   (b) ready is said of EVOLUTIONS alone: a pick that makes a fusion ready shows no tag and no HUD mark:
//       undone in `evolutions`, by dropping its test of the kind.
import type { Ctx, DataId, HandCard, SimEventBody, State } from '../contract/index';
import { readyRecipes, updateMutation } from '../weapons/recipes';
import { place } from './hand';

/** What a card tells of its pick beyond its rank. */
export interface CardTold {
  /**
   * The stage of the mount's line the pick would show, as the rules' event `mutationStage` says it: the
   * element (a line of the table `mutations`) and the stage reached. Null when the pick shows no new stage.
   */
  mount: { element: string; stage: number } | null;
  /** True when the pick leaves a weapon ready to evolve that is not ready now. */
  ready: boolean;
}

const refuse = (what: string): never => {
  throw new Error(`The door's context only collects events: ${what} was asked of it (src/sim/cards/told.ts)`);
};

/** A context that only collects: `emit` keeps the event, every other ask throws. The stand-in's half. */
export function collecting(): { ctx: Ctx; events: SimEventBody[] } {
  const events: SimEventBody[] = [];
  const ctx: Ctx = {
    get data() { return refuse('the data'); },
    get modules() { return refuse('a module'); },
    stream: () => refuse('a stream'),
    draw: () => refuse('a draw'),
    emit: (event) => { events.push(event); },
    ticks: () => refuse('a length in ticks'),
    checkpoint: () => refuse('a checkpoint'),
  };
  return { ctx, events };
}

/**
 * A copy of the state whose build and stats may be written: what updateMutation (build.mutation) and
 * applyRecipe (build.weapons, build.closed, stats.firstEvolutionTick) write. The rest is the run's own, read only.
 */
export function copyOf(state: State): State {
  return { ...state, build: structuredClone(state.build), stats: structuredClone(state.stats) };
}

/** The evolutions ready on a state, each by the base weapon it evolves (ruling (b): fusions are not said ready). */
function evolutions(state: State): DataId[] {
  return readyRecipes(state, collecting().ctx).filter((recipe) => recipe.kind === 'evolve').map((recipe) => recipe.from[0]!);
}

/**
 * What the card's pick would show. The build is copied and its stages settled (so that a stage the build
 * shows already is never said the pick's); the pick is placed; the stage is the event the weapons then send,
 * and ready is an evolution on the weapons' list after the pick that is not on it now. A fallback tells nothing.
 * One pick places one item, of one element: there is at most one stage event, and the first is taken.
 */
export function cardTold(state: State, card: HandCard): CardTold {
  if (card.item === null) return { mount: null, ready: false };
  const copy = copyOf(state);
  updateMutation(copy, collecting().ctx);
  const before = evolutions(copy);
  place(copy, card.item);
  const { ctx, events } = collecting();
  updateMutation(copy, ctx);
  const stage = events.find((event) => event.type === 'mutationStage');
  return {
    mount: stage !== undefined && stage.type === 'mutationStage' ? { element: stage.element, stage: stage.stage } : null,
    ready: evolutions(copy).some((weapon) => !before.includes(weapon)),
  };
}

/** True when the carried weapon stands ready to evolve now: the same word as the hand's tag, for the HUD's slot. */
export function slotReady(state: State, item: DataId): boolean {
  return evolutions(state).includes(item);
}
