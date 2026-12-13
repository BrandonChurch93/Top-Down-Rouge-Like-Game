// THE MOTH'S DUST CLOUD IN THE PICTURE: what the scene keeps of the clouds from tick to tick (the keeper's
// row O338; the effects' painter's ask of Dec 12, 2026, 11:56 PM MT, row O3531; the card,
// game-plan/boss-cards/LA7-gloaming-glade.md l.137, "a soft grey dust cloud hangs where the ring was for
// `deathshead.cloud_life_s`", l.138, "Then it fans the cloud away with its wings", l.140, "the cloud never
// moves ... and never hides a mark"). The item itself is worded at kinds.ts, RING_DUST_CLOUD.
//
// The rules keep the clouds that hang (src/sim/boss/skylord-la7.ts, DustOwn.clouds) and the cloud the Moth is
// lost at (DustOwn.lost); a cloud that is gone is in no list of theirs. The scene is told every tick, so it
// keeps here what it saw on the tick before: each cloud's place, its size, its end, the id its item carries,
// and which cloud the Moth was lost at. From the two ticks it reads the one thing the rules' state does not
// hold: that a cloud was FANNED away, and which.
//
// The state is read through the reader of its owner, `dustKept` (null of a fight that keeps none), never the
// bag by its key (the lead's order for the hoof dust, Dec 7, 2026, 2:41 PM MT).
//
// THE PICKS OF THIS FILE (each with its undo, each marked here):
//  PICK 1. WHICH CLOUD WAS FANNED (the rules say the moment of the cue `moth_wings_fan` and name no cloud in it):
//     the cloud the Moth was lost at on the tick before and that the rules hold no more; and any cloud the
//     rules hold no more BEFORE its time has run, since by skylord-la7.ts a cloud leaves by its time or by
//     the fan alone. To undo: `fannedNow` asks the first half alone.
//  PICK 2. THE ID OF A CLOUD'S ITEM (the painter asks "its id held"; the rules number a cloud by its Dust Ball,
//     a count that the scene's other rings may carry too): one number of the scene's own count of marks,
//     taken when the cloud is first seen and kept for the hanging item and the fanned one. To undo: the
//     rules' own number, `id`.
//  PICK 3. THE TICK A SEARCH BEGAN AT (the card's l.138 gives a search its length; the rules keep the cloud
//     of a search and no tick of it, DustOwn.lost): the tick the scene was first told the Moth is
//     lost at that cloud, kept here; 0 where the scene was told of no search. The item says it in `value`,
//     the field the effects' painter picked (his word of Dec 13, 2026, 1:26 AM MT). To undo: `lostSinceOf`
//     gives 0.
import { dustKept } from '../../sim/boss/skylord-la7';
import type { BossFight } from '../../sim/contract';

/** A cloud as the scene saw it on the last tick it was told. */
export interface CloudSeen {
  /** The rules' number of it (Cloud.id). */
  readonly id: number;
  /** The id its item carries (PICK 2). */
  readonly item: number;
  readonly x: number;
  readonly y: number;
  readonly r: number;
  /** The tick it drifts away at (Cloud.until). */
  readonly until: number;
}

/** What the scene keeps of the Moth's clouds between two ticks. */
export class DustClouds {
  private readonly seen = new Map<number, CloudSeen>();
  /** The rules' number of the cloud the Moth was lost at on the last tick told; -1 where none. */
  private lost = -1;
  /** The tick the scene first saw the Moth lost at that cloud (PICK 3); 0 where none. */
  private lostSince = 0;

  /** A new ride: nothing is kept. */
  reset(): void {
    this.seen.clear();
    this.lost = -1;
    this.lostSince = 0;
  }

  /**
   * Told once a tick of the rules, with the fight as it stands after the tick (null: no fight) and the hand
   * that gives the next id of the scene's marks. Gives the cloud fanned away on this tick (PICK 1), or null.
   */
  tick(fight: BossFight | null, now: number, nextItem: () => number): CloudSeen | null {
    const kept = fight === null ? null : dustKept(fight);
    if (kept === null) {
      this.reset();
      return null;
    }
    let fanned: CloudSeen | null = null;
    for (const [id, c] of this.seen) {
      if (kept.clouds.some((k) => k.id === id)) continue;
      this.seen.delete(id);
      if (fannedNow(c, this.lost, now)) fanned = c;
    }
    for (const k of kept.clouds) {
      if (!this.seen.has(k.id)) this.seen.set(k.id, { id: k.id, item: nextItem(), x: k.x, y: k.y, r: k.r, until: k.until });
    }
    const lost = kept.lost === null ? -1 : kept.lost.cloud;
    if (lost !== this.lost) this.lostSince = lost < 0 ? 0 : now;
    this.lost = lost;
    return fanned;
  }

  /** The id the item of a cloud carries; null of a cloud the scene was not told of yet. */
  itemOf(id: number): number | null {
    return this.seen.get(id)?.item ?? null;
  }

  /** The tick the search at the cloud began, as the scene saw it (PICK 3); 0 of a cloud the Moth is not lost at. */
  lostSinceOf(id: number): number {
    return id === this.lost ? this.lostSince : 0;
  }
}

/** True of a cloud the rules hold no more on the tick `now` that was fanned away (PICK 1). */
export function fannedNow(c: CloudSeen, lostBefore: number, now: number): boolean {
  return c.id === lostBefore || now < c.until;
}
