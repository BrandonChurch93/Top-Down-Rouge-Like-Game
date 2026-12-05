// THE RALLYING ROAR'S GUST, AS THE WARLORD'S BAG SAYS IT (the lead's ruling of Dec 5, 2026, 9:29 AM MT, (2):
// the gust's row; his order of 2:46 PM MT: "Yours: the scenes piece that hands the gust to its painter";
// card W2, game-plan/ENEMIES-bosses.md l.497 to l.504). The row is the marks' painter's: a `warning` of the
// look `gust` (src/world/marks/numbers.ts, GUST.look; gust.ts): `x`, `y` the banner's foot; in the tell
// (`form` 'tell') `t` the share of the tell run and `size` the radius of the body that stands on the foot;
// in the strike (`form` 'live') `size` how far the gust's front is from the banner, and `x2`, `y2`, `size2`
// the ring's middle and its wall.
//
// THE READINGS OF fight.own, each by name, under the role's own key (src/sim/boss/warlord.ts, WARLORD_KEY,
// WarlordOwn). No rule reads what the scene makes of them, and the scene writes nothing:
//  - `attack` 'roar' and `phase` 'tell' or 'strike', `from`, `until`: the Roar's tell and its strike;
//  - `banner`: where the banner's foot is (the gust's own middle: the rules measure a guard's distance from it);
//  - `gust`: how far the gust's front is from the banner at this tick.
// A bag of another form says nothing and stops nothing. A need of the contract stands (the report): the gust
// as a thing of the state.
import { WARLORD_KEY } from '../../sim/boss/warlord';
import type { WarlordAttack, WarlordPhase } from '../../sim/boss/warlord';
import type { BossFight, Hazard, Json } from '../../sim/contract/index';
import { GUST } from '../../world/marks/numbers';

/**
 * The look of the gust's item: the marks' part's own word. It is NOT of the scene's list of a warning's looks
 * (kinds.ts, WARNING_LOOKS): that list is held equal to the marks' cases with a card (tests/world/marks/
 * looks.test.ts, WARNING_CASES), and the gust has no card and no stand-in; it is listed only where a painter
 * answers it (model.ts, gust).
 */
export const GUST_LOOK: string = GUST.look;
/**
 * The gust's id among the warnings: one gust at a time. An entry mark's id is its place in its call (from
 * nought up) and a neutral mark's is below nought (model.ts, entryMarks; the lords' marks), and a Roar is
 * never under way with a call (one attack at a time): the first place.
 */
export const GUST_ID = 0;

/** The form of the gust's item in the Roar's tell and in its strike: the marks' painter's two words (src/world/marks/gust.ts), a mark's own phases. */
export const GUST_TELL: Hazard['phase'] = 'tell';
export const GUST_LIVE: Hazard['phase'] = 'live';

/** What the Warlord's bag says in its Roar (warlord.ts, WarlordOwn: `attack`, `phase`). */
export const ROAR: { readonly attack: WarlordAttack; readonly tell: WarlordPhase; readonly strike: WarlordPhase } = { attack: 'roar', tell: 'tell', strike: 'strike' };

/** The Roar as the bag says it at a tick: where the banner's foot is, the phase's first tick and its end, and the rules' front (nought in the tell). */
export interface RoarNow { strikes: boolean; x: number; y: number; from: number; until: number; gust: number }

type Bag = { readonly [key: string]: Json };
const bagOf = (value: Json | undefined): Bag | null => (value !== undefined && value !== null && typeof value === 'object' && !Array.isArray(value) ? value : null);

const roarNow: RoarNow = { strikes: false, x: 0, y: 0, from: 0, until: 0, gust: 0 };

/** What the fight's bag says of a Roar under way; null where it says none (another role, another attack, a bag of another form). The answer is the reader's own and is used again at its next call. */
export function roarOf(fight: BossFight | null): RoarNow | null {
  if (fight === null) return null;
  const bag = bagOf(fight.own[WARLORD_KEY]);
  if (bag === null || bag['attack'] !== ROAR.attack) return null;
  const phase = bag['phase'];
  if (phase !== ROAR.tell && phase !== ROAR.strike) return null;
  const banner = bagOf(bag['banner']);
  const from = bag['from'];
  const until = bag['until'];
  const gust = bag['gust'];
  if (banner === null || typeof from !== 'number' || typeof until !== 'number' || typeof gust !== 'number') return null;
  const x = banner['x'];
  const y = banner['y'];
  if (typeof x !== 'number' || typeof y !== 'number') return null;
  roarNow.strikes = phase === ROAR.strike;
  roarNow.x = x; roarNow.y = y; roarNow.from = from; roarNow.until = until; roarNow.gust = gust;
  return roarNow;
}

/**
 * What the scene remembers of the gust from tick to tick: the front of this tick and of the one before, so
 * that a picture between two ticks lies between the two, as every body lies between its `prev` and its `pos`
 * (never ahead of the rules' front). Told once a tick, after the rules (SceneModel.tick).
 */
export class RoarGust {
  /** The tick the memory was told at; -1: never. */
  private tick = -1;
  /** The strike this memory is of: its first tick; -1: no strike at the tick told. */
  private strike = -1;
  /** The rules' front at the tick told. */
  private front = 0;
  /** The rules' front at the tick before, of the same strike; -1: none (the strike's first tick, or a memory not told the tick before). */
  private before = -1;

  reset(): void {
    this.tick = -1;
    this.strike = -1;
    this.front = 0;
    this.before = -1;
  }

  /** Told after the rules of tick `now`: what the bag says of the Roar. */
  tell(fight: BossFight | null, now: number): void {
    const roar = roarOf(fight);
    const strikes = roar !== null && roar.strikes;
    const follows = strikes && this.strike === roar.from && this.tick === now - 1;
    if (this.tick !== now) this.before = follows ? this.front : -1;
    this.tick = now;
    this.strike = strikes ? roar.from : -1;
    this.front = strikes ? roar.gust : 0;
  }

  /**
   * How far the gust's front is from the banner in a picture `alpha` of the way from the tick before to tick
   * `now`, in a strike whose bag says `roar`. PICK (game-plan/ENEMIES-bosses.md l.502, "the gust grows from
   * the banner to the ring wall", says not where the front is between two ticks; the easiest to undo: this one
   * method): between the front of the tick before and this tick's; at the strike's first tick, and where the
   * memory was not told both ticks (a state shown by hand), the rules' front as it stands.
   */
  frontAt(roar: RoarNow, now: number, alpha: number): number {
    if (this.tick !== now || this.strike !== roar.from || this.before < 0) return roar.gust;
    return this.before + (roar.gust - this.before) * Math.min(1, Math.max(0, alpha));
  }
}
