// THE HARMLESS FADE OF A LAND RULE'S PATCH (the mapper's row O1898, the first of its two parts; the lead's
// order of Dec 7, 2026, 12:28 AM MT: "THE SCENE IS TO HAND THE SNAGS ENDING, OR ITS endAt, TO THE PAINTER";
// the second part, the three fade keys, is the marks' painter's, row O1883).
// THE PLAN: game-plan/ENEMIES-behaviours.md l.543, the Briar Snag's card, Recovery: "0.30 s harmless fade;
// tips unhook, fold and become flat leaf scraps"; l.544, "3 / 1 / 3 overlay keys"; l.55, the striped patch:
// "At cutoff, remove the damage mark and leave only a harmless cosmetic fade if the card needs one".
// THE RULES (src/sim/enemies/landrule.ts, leaveSnag: "the fade is the picture's alone"): the snag is one
// hazard that carries the tick its live time ends from its laying (Hazard.endAt); it is spent on that tick
// and taken out in that tick's clean-up (src/sim/contract/types.ts), so the state of the tick `endAt` is the
// first without it, and NO event names its end (`hazardEnded` names an attack and a body, no hazard). The
// rest of its site counts from the same tick and is longer than the fade, so nothing is laid on the place
// while the fade is shown.
// WHAT THE SCENE DOES: it keeps a copy of such a patch while the rules list it, and from the tick the rules
// list it no more, where that tick is its `endAt` or later, lists the patch ON where and as it last stood for
// the card's Recovery, with the tick the rules ended it in `endAt` (as before) and the first tick it is
// listed no more in `keptUntil` (kinds.ts, DrawItem.keptUntil). A painter that reads `keptUntil` on a mark
// knows the fade and its length; one that does not lays the patch as it stood at its last live tick.
// WHICH PATCHES, with no word of a hazard's own bag read (Hazard.own is its maker's): a hazard of the ground
// that hurts nobody and has an effect (kinds.ts, isPlainNeutral), prints a mark of the patch's family, and
// whose `card` is a card of the land rules that names a Recovery in the data (views.landRuleAttacks, the
// number `recovery_s`). Lingering Bile instead ends a damaging disk; only the retained copy is neutral.
// PICK (game-plan/ENEMIES-behaviours.md l.517: "Drop pending or live land effects on an arena boundary or
// stage end"; no line says whether a dropped snag fades): a patch the rules take off BEFORE its `endAt` is
// listed no more from that tick, with no fade: it did not run out, it was dropped. To undo: `ranOut` below.
// The Witch's harmless glyph fade is timed by the elite card, not the land's snag.
import { markFamilyOf, ticksOf } from '../../sim/contract/index';
import type { Hazard, SimEvent, State } from '../../sim/contract/index';
import { eliteAttackNumber, enemyCardNumber, landRuleAttack, views } from '../../data/index';
import type { LandRuleAttackCard } from '../../data/index';
import { isGround, printedOf } from './footprint';
import { MARK_PATCH, isPlainNeutral } from './kinds';

/** The land rules' own cards, as the data orders them. */
const CARDS: readonly string[] = views.landRuleAttacks.order;
const bile = 'Lingering Bile, LA3 Flanker, Skirmisher and Sapper';
const drain = ticksOf(enemyCardNumber(bile, 'Recovery', 'duration_s'));

// Only the deposited patches drain, never the Toad's glob, Troll's charge
// or Belch blast. ENEMIES-elites.md specifies three fade keys but no separate
// duration: reuse the Mire's harmless drain only on the expired scene copy.
const bilePatch = (h: Hazard): boolean => h.mark?.kind === 'patch' && h.shape.kind === 'circle' &&
  (h.card === bile || h.attack === 'Acid Glob and Puddle' ||
    h.card === 'Acid Stampede, Bile-Belly Troll' || h.card === 'Belly Belch, Bile-Belly Troll');

/**
 * How many ticks a hazard's patch is listed on after its live time: its card's Recovery (above), 0 for
 * every hazard that is no such patch.
 */
export function fadeTicksOf(h: Hazard): number {
  // The Alpha's final stop keeps its lunge card, but its slow is the
  // land's Briar Snag. Only the neutral patch inherits the root release.
  const card = h.card === 'Triple Briar Lunge, Alpha Dire Wolf' &&
    h.own['rule'] === 'Briar Snags' && h.effect === 'slow' && h.mark?.kind === 'patch'
    ? 'Briar Snags, LA2 Swarmer, Skirmisher and Splitter' : h.card;
  if (card === 'Crossed Hex-Wands, Elder Briar Witch' && h.phase === 'live' &&
      h.mark?.kind === 'patch.cross' && h.shape.kind === 'circle' && isPlainNeutral(h))
    return ticksOf(eliteAttackNumber(card, 'glyphFade_s'));
  // The leech's reservation and site cooldown also name this card, but
  // only a deposited pool that ran its live interval can leave a stain.
  if (h.phase === 'live' && bilePatch(h)) return drain;
  if (card === undefined || !CARDS.includes(card) || !isPlainNeutral(h)) return 0;
  const printed = printedOf(h);
  if (printed === null || markFamilyOf(printed.kind) !== MARK_PATCH) return 0;
  const fade = landRuleAttack(card as LandRuleAttackCard).numbers.recovery_s;
  return fade === undefined ? 0 : ticksOf(fade);
}

/** A patch kept: the scene's own copy of its hazard as it last stood in the rules' list, and its fade. */
export interface PatchFade {
  /** The copy: the hazard's own fields as they stood, its shape and its printed mark copied, its bag empty. */
  readonly h: Hazard;
  /** The first tick it is listed no more: `h.endAt` and the fade's ticks. */
  until: number;
  /** The last tick the rules listed it. */
  seenAt: number;
  /** True from the tick the rules list it no more, having run out: it is listed on by the scene. */
  fading: boolean;
  /** Where the rider broke the surface; absent on an untouched drain. */
  breach?: number;
}

/** The scene's own copy of a hazard: nothing of the state is held, so a state that moves on moves nothing here. */
function copyOf(h: Hazard): Hazard {
  const kept: Hazard = { ...h, shape: { ...h.shape }, own: {} };
  if (bilePatch(h)) kept.card = bile;
  if (h.mark !== undefined) kept.mark = { ...h.mark, shape: { ...h.mark.shape } };
  return kept;
}

/** No patch in its fade. */
export const NO_FADES: readonly PatchFade[] = [];

/** The patches that fade (above): the scene's memory of them. It moves only in `see`, once a tick. */
export class PatchFades {
  private readonly kept = new Map<number, PatchFade>();
  /** The ones listed on at this tick, in the order of their ids (the array is used again). */
  private readonly now: PatchFade[] = [];
  /** The tick last seen; under nothing before the first and after reset(). */
  private tick = -1;

  reset(): void {
    this.kept.clear();
    this.now.length = 0;
    this.tick = -1;
  }

  /** After a tick of the rules: the patches the rules list are copied; one that ran out begins its fade; one whose fade is over, or that was dropped, is forgotten. */
  see(state: State, events: readonly SimEvent[] = []): void {
    const tick = state.clock.tick;
    this.tick = tick;
    for (const h of state.hazards) {
      if (h.phase === 'spent' || !isGround(h, tick)) continue;
      // A one-hit pool can disappear on its very first live tick.
      const fade = h.phase === 'tell' && h.liveAt === tick + 1 && bilePatch(h) ? drain : fadeTicksOf(h);
      if (fade <= 0) continue;
      this.kept.set(h.id, { h: copyOf(h), until: h.endAt + fade, seenAt: tick, fading: false });
    }
    const now = this.now;
    now.length = 0;
    for (const [id, k] of this.kept) {
      if (k.seenAt === tick) continue;
      const h = k.h;
      if (!k.fading && h.card === bile && h.shape.kind === 'circle' && tick >= h.liveAt && tick < h.endAt) {
        const { x, y } = h.shape;
        // A clear or interrupted tell is not a splash. The hit names the
        // deposit centre, not the rider or the Toad's earlier projectile.
        if (events.some(e => e.type === 'riderHit' && e.class === 'Graze' && e.from === h.ownerId &&
            e.attack === h.attack && e.pos?.x === x && e.pos.y === y)) {
          h.phase = 'live';
          h.endAt = tick;
          k.until = h.endAt + drain;
          k.breach = Math.atan2(state.rider.pos.y - y, state.rider.pos.x - x);
          // Fall through to the harmless copy immediately. The pool is
          // already spent; another live rim would promise another hit.
        }
      }
      // It ran out where the rules let it go on its own last tick or after it (the PICK above).
      const ranOut = tick >= k.h.endAt;
      if (!ranOut || tick >= k.until || tick < k.seenAt) this.kept.delete(id);
      else {
        // Drain below danger marks; never retain a damaging rim after contact.
        if (h.card === bile) { h.raw = 0; h.effect = 'none'; }
        k.fading = true;
        now.push(k);
      }
    }
    if (now.length > 1) now.sort((p, q) => p.h.id - q.h.id);
  }

  /** The patches listed on at a tick: those of the tick last seen, and none at any other (a state shown by hand has no fade behind it). */
  fading(tick: number): readonly PatchFade[] {
    return tick === this.tick ? this.now : NO_FADES;
  }
}
