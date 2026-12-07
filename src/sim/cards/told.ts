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
// The pure forms stand since (recipes.ts: readyIn, mutationAfter, recipeAfter) and the chest's door of its
// places (src/sim/chests/told.ts) is made of them. This door and after.ts keep the stand-in until a row of
// their own, said to the lead on Dec 6, 2026: `copyOf` is read by tests/app/card-share.test.ts, which is not
// this file's owner's to change.
//
// The lead's two rulings of the same mail, each undone in one line here:
//   (a) a RELIC's card whose pick gives a weapon at rank_cap its partner shows ready ("a recipe ready after
//       the pick that is not ready now"): undone by asking card.kind === 'weapon' in `cardTold`.
//   (b) ready is said of EVOLUTIONS alone: a pick that makes a fusion ready shows no tag and no HUD mark:
//       undone in `evolutions`, by dropping its test of the kind.
//
// THE DOOR OF THE HAND'S FOUR TOOLS (the lead's row of Dec 6, 2026, 1:47 PM MT), `toolTold`, at the foot of
// this file: why each of Reroll, Hold, Banish and Skip stands ready or dim on the standing hand. The rules of
// section C of game-plan/GAME-PLAN-exact-rules.md are written there ONCE: the cards' four refusals
// (index.ts: skip, reroll, hold, and Banish at its ask and at its confirm) read it, and the screen binds its dim
// lines to it (game-plan/GAME-PLAN-text.md, run.card.tool_dim_reroll, _used, _hold, _banish, _skip). Read-only
// as the rest of the file: no word of the state, no event, no hashed key, no line of the contract.
//
// THE STAGE BY ITS NAME (the lead's ruling of Dec 6, 2026, 5:11 PM MT, on the mapper's row O1785: "mount also
// gives the stage's id as the table mutations names it"): `stagesTold` below is the ONE reader that turns the
// weapons' events of a stage into what a door tells, for the hand here and for the chest's places
// (src/sim/chests/told.ts). The plan's words: game-plan/GAME-PLAN-systems.md l.321 ("A new stage shows with a
// short glow on the mount and a line on the card"); game-plan/GAME-PLAN-text.md l.981 ("Each stage card shows the stage
// name and one line ... The stage word sits above the name"), l.985 on (the keys card.mutation.stage,
// card.mutation.<id>.name, card.mutation.<id>.line).
import { dataTable, dataTableHas } from '../../data/index';
import type { Ctx, DataId, HandCard, HandOverlay, SimEventBody, State } from '../contract/index';
import { readyRecipes, updateMutation } from '../weapons/recipes';
import { canReroll, place } from './hand';

/**
 * A stage of the mount's line as a door tells it: the element and the stage reached, as the rules' event
 * `mutationStage` says them, and the stage's id as the table `mutations` names it (the id its card's text
 * keys hold: card.mutation.<id>.name and card.mutation.<id>.line).
 */
export interface MountTold {
  element: string;
  stage: number;
  id: string;
}

/**
 * The id of a stage in the table `mutations`. The line of an element is the table's own id of its row ("the
 * first word of the first cell, in small letters": the table's idRule), which is the element's word of the
 * weapon table in small letters (src/sim/weapons/mutation.ts reads its lines so too). A stage the table does
 * not hold is refused aloud: the rules told a stage no card can name.
 */
function stageId(element: string, stage: number): string {
  const line = element.toLowerCase();
  const found = dataTableHas('mutations', line) ? (dataTable('mutations').rows[line].stages ?? []).find((row) => row.stage === stage) : undefined;
  if (found === undefined) throw new Error(`The table mutations holds no stage ${stage} of a line "${line}" (src/sim/cards/told.ts)`);
  return found.id;
}

/** The stages a list of the weapons' events tells, in their order: the one reader of both doors. */
export function stagesTold(events: readonly SimEventBody[]): MountTold[] {
  return events.flatMap((event) => (event.type === 'mutationStage' ? [{ element: event.element, stage: event.stage, id: stageId(event.element, event.stage) }] : []));
}

/** What a card tells of its pick beyond its rank. */
export interface CardTold {
  /** The stage of the mount's line the pick would show. Null when the pick shows no new stage. */
  mount: MountTold | null;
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
  return {
    mount: stagesTold(events)[0] ?? null,
    ready: evolutions(copy).some((weapon) => !before.includes(weapon)),
  };
}

/** True when the carried weapon stands ready to evolve now: the same word as the hand's tag, for the HUD's slot. */
export function slotReady(state: State, item: DataId): boolean {
  return evolutions(state).includes(item);
}

/**
 * Why a tool of the hand stands as it does:
 *   ready   it acts when pressed (Hold and Banish on a card of an item);
 *   used    its charge is spent (run.card.tool_dim_used);
 *   noItem  the hand holds fallbacks alone, so no tool has an item to work on (exact-rules C1; the lines
 *           run.card.tool_dim_hold, _banish, _skip, and _reroll: "No choices to redraw");
 *   fixed   Reroll alone: a Reroll would change no place (exact-rules C2: every item is pinned, or no legal
 *           item stands outside the hand), so it is dim and spends nothing;
 *   held    Hold alone: a reserve is going out already (exact-rules C3, at most one).
 */
export type ToolWord = 'ready' | 'used' | 'noItem' | 'fixed' | 'held';

/** What the four tools of a hand tell, each by the name of its input. */
export interface ToolTold {
  reroll: ToolWord;
  hold: ToolWord;
  banish: ToolWord;
  skip: ToolWord;
}

/**
 * What each tool of the standing hand tells. The reasons are tried in the order the lead ruled (Dec 6, 2026,
 * 1:47 PM MT): used, noItem, fixed, held; "a tool with no charge says used first". So at the plan's one charge
 * of Hold (starting_holds, game-plan/BALANCE.md l.1048) a reserve going out has spent it, and Hold says used,
 * never held (tests/sim/cards/tool-told.test.ts); held is told the day a Ride is given a second charge.
 *
 * The door tells the TOOL, not a place of the hand: a Hold or a Banish told ready and pressed on a fallback
 * of a mixed hand is still refused, by the one line of index.ts that reads the pressed card. The guard of the
 * input (exact-rules B5) and the standing confirm of a Banish (C6) are not told here either: they hold every
 * input alike, not a tool.
 *
 * PICK (game-plan/GAME-PLAN-exact-rules.md l.33, C1, names no reason of Reroll's own on a fallback-only
 * hand; game-plan/GAME-PLAN-text.md l.167 gives Reroll the one dim line, "All shown cards are fixed"): on a
 * hand of fallbacks alone Reroll tells noItem, not fixed, so that all four tools give one reason there.
 * Undone by dropping `bare` from the line of reroll; both words take the same line of the screen.
 * PICK (exact-rules l.33, C1: "Skip has no charge or counter"; the lead's five words name no sixth): Skip is
 * never used; it tells noItem or ready.
 */
export function toolTold(state: State, hand: HandOverlay): ToolTold {
  const bare = !hand.cards.some((card) => card.item !== null);
  const spent = (tool: 'reroll' | 'hold' | 'banish'): boolean => state.charges[tool] <= 0;
  return {
    reroll: spent('reroll') ? 'used' : bare ? 'noItem' : !canReroll(state, hand.cards, hand.handNo) ? 'fixed' : 'ready',
    hold: spent('hold') ? 'used' : bare ? 'noItem' : state.xp.held !== null ? 'held' : 'ready',
    banish: spent('banish') ? 'used' : bare ? 'noItem' : 'ready',
    skip: bare ? 'noItem' : 'ready',
  };
}
