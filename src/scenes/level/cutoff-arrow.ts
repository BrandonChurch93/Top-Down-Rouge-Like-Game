// THE HART'S PALE ARROW AT THE INSIDE END OF BRAMBLE CUTOFF (kit/REQUESTS.md R45: "The Hart's pale arrow at the
// inside end ... is drawn by nobody: the signature keeps the inside end's middle and the clear disk's middle
// (null when none fits) in fight.own['runner.la2']; the scene lists it"; the card,
// game-plan/boss-cards/LA2-blackwood-weald.md l.167: "husks unwrap on the last beat. The inside end shows a pale
// arrow and a dry snap.").
//
// THE READINGS OF fight.own, each by name, under the signature's own key (src/sim/boss/runner-la2.ts,
// BRAMBLE_CUTOFF_KEY), with the boss roles' builder's yes of Dec 11, 2026, 1:39 AM MT (his J2): `end` (the
// middle of the disc at the wall's inside end), `gap` (the middle of the clear disk round that end; null where
// none fits), `until` (the wall's last tick). His facts are kept: the three are written when a legal link's tell
// is laid and never cleared, so the arrow begins at the Hart's own word and never at a name that is filled; the
// word is the event `bossBeat` with the moment of the snap (game-plan/sound/cues.tsv l.945), said on the tick
// the tell's last key is reached. The scene writes nothing there. tests/scenes/level/cutoff-arrow.test.ts holds
// the names against cutoffOwn and the moment against the rules' own event.
//
// WHAT THE ITEM SAYS: a burst of the look `cutoff_arrow`; id the fight's; x and y the inside end's middle; x2
// and y2 the gap's middle; size the radius of the wall's disc (the card of R1, the same number the role reads),
// so that a painter can begin the arrow at the disc's rim; t the share of its life spent, from nought on the
// tick of the snap and below one on the wall's last tick. NO STAND-IN: it is listed where a painter answers for
// the look and nowhere else (model.ts).
//
// PICKS, each a gap of the plan inside this file:
// (1) NO GAP, NO ARROW. On a legal link made with the knight already on the inside of the wall's line the
//     rules may hold no gap (runner-la2.ts, spill); the snap still sounds and nothing is listed: an arrow
//     needs a place to point at. To undo: list it with x2 and y2 the end's own and let the painter choose.
// (2) FROM THE SNAP TO THE WALL'S LAST TICK. The card names the beat it shows on and no beat it goes on; the
//     rules keep the end and the gap for the whole link, and what is left of the tell after the last key is
//     too short to read a way out by. To undo: end it at the name `from`, the tell's end.
// (3) AN ARROW ENDS EARLY with its fight, with the Hart's body, and where the wall's last tick is told anew
//     (another link). UNKNOWN, held by no test of the rules' or of mine: a tell cut after the snap.
import { kitCardNumber } from '../../data/index';
import { BRAMBLE_CUTOFF_KEY } from '../../sim/boss/runner-la2';
import type { BossFight, Json } from '../../sim/contract/index';

/** The effects' painter's kind for a burst that is no flash of a hit (src/world/effects/strays.ts, STRAY_KIND). */
export const CUTOFF_ARROW_KIND = 'burst';
export const CUTOFF_ARROW_LOOK = 'cutoff_arrow';
/** The moment of the Hart's snap (game-plan/sound/cues.tsv l.945; runner-la2.ts says it by sayMoment). */
export const CUTOFF_SNAP = 'B643';
/** The names read, each once here. */
export const CUTOFF_NAMES = { end: 'end', gap: 'gap', until: 'until', x: 'x', y: 'y' } as const;
export const CUTOFF_KEY = BRAMBLE_CUTOFF_KEY;

type Bag = { [name: string]: Json | undefined };
const bagOf = (value: Json | undefined): Bag | null => (value !== undefined && value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Bag) : null);

export interface CutoffTold { until: number; x: number; y: number; x2: number; y2: number }
export interface Arrow extends CutoffTold { fight: number; first: number }

/** What the rules hold of the link: the wall's last tick, the inside end, the gap. Null with no fight, no bag, no end or no gap. */
export function cutoffTold(fight: BossFight | null): CutoffTold | null {
  if (fight === null) return null;
  const bag = bagOf(fight.own[CUTOFF_KEY]);
  if (bag === null) return null;
  const until = bag[CUTOFF_NAMES.until];
  const end = bagOf(bag[CUTOFF_NAMES.end]);
  const gap = bagOf(bag[CUTOFF_NAMES.gap]);
  if (typeof until !== 'number' || end === null || gap === null) return null;
  const x = end[CUTOFF_NAMES.x];
  const y = end[CUTOFF_NAMES.y];
  const x2 = gap[CUTOFF_NAMES.x];
  const y2 = gap[CUTOFF_NAMES.y];
  return typeof x === 'number' && typeof y === 'number' && typeof x2 === 'number' && typeof y2 === 'number' ? { until, x, y, x2, y2 } : null;
}

/** The radius of the wall's disc: the card of R1, the number the role reads (src/sim/boss/runner.ts, caltrop.radiusL). */
export function cutoffArrowSize(): number {
  return kitCardNumber('R1', 'Tell', 'radius_L');
}

/** The arrow of the link that stands, kept from the tick of its snap. */
export class CutoffArrows {
  private arrow: Arrow | null = null;

  /** The Hart said the snap on this tick. */
  heard(fight: BossFight | null, now: number): void {
    const told = cutoffTold(fight);
    this.arrow = told === null || fight === null || now >= told.until ? null : { ...told, fight: fight.fight, first: now };
  }

  /** Each tick: the arrow ends with its fight, with the Hart's body, and where the wall's last tick is told anew. */
  tick(fight: BossFight | null, now: number, body = true): void {
    const arrow = this.arrow;
    if (arrow === null) return;
    const told = cutoffTold(fight);
    if (!body || fight === null || fight.fight !== arrow.fight || told === null || told.until !== arrow.until || now >= arrow.until) this.arrow = null;
  }

  shown(now: number): Arrow | null {
    const arrow = this.arrow;
    return arrow !== null && now >= arrow.first && now < arrow.until ? arrow : null;
  }

  reset(): void {
    this.arrow = null;
  }
}
