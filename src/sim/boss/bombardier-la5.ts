// Ice-Spike Box-In: the signature of the Icebound Mortarman, the Bombardier of the Frostpeak Pass (land 5).
// Its card: game-plan/boss-cards/LA5-frostpeak-pass.md l.79 to l.85.
//
//   Sees    (l.80) "Every blast of Frost Shell Lob (Bo1), Glacier Bowl (Bo2) and Rime-Mine Ring (Bo3) leaves a
//                   solid cluster 1.0 L across ... of jagged pale-blue ice spikes at its ring centre for 4.0 s
//                   (`mortarman.spike_life_s` = 4.0). Each spike cluster raised within 3.0 L of the Mortarman
//                   (`mortarman.box_radius_L` = 3.0) has its spikes light bright cyan from within ...; when
//                   all three Bo1 spike clusters stand within 3.0 L of him at once, a broken ring of pale-cyan
//                   frost shards snaps up around his mortar's feet and glints once (harmless to the rider)."
//   Happens (l.81) "Hemmed in by all three fresh Bo1 ice-spike clusters ... dropping him into a 1.8 s open
//                   stagger (`mortarman.boxed_open_s` = 1.8, `open_bonus_boss`, at most once per loop,
//                   separate from the Bombardier kit's self-blast counter)."
//   Can do  (l.82) "circle tight around the Mortarman so all three aimed shells land within 3.0 L of him"
//   Never   (l.83) "Never deals self-blast damage from the box-in; never spawns an ice-spike cluster before
//                   its full 1.0 s Landing ring finishes; never triggers Shatter Shards when a spike cluster
//                   melts; never raises a cluster where it would leave the knight no counted way out (LR29);
//                   that blast then leaves none (LR471 (8) point 5)."
//   The stronger form (l.84): "adds Glacial Keg (Bo4) to the loop": the kit's own slot and barrel; its blast
//                   is none of the three the card names and leaves no cluster.
//
// What it gives the role (bombardier.ts, BombardierSeams): when the strike of a ring of the lob, the bowl or
// the mine ring is over, a cluster at its middle, a solid of the field (`burst`); when the lob's last
// cluster rises with the lob's others standing and all within the box's radius of him, the box-in; the
// stagger on the role's next asking (`staggers`). It lays no hazard: a cluster blocks and never hurts.
// Its state: the clusters that stand (each with whether it lit), the lob they belong to, whether he is boxed
// in, the loop the stagger was last given in and the tick of the glint. The painter reads it (`boxInOwn`).
//
// "never raises a cluster where it would leave the knight no counted way out (LR29); that blast then leaves
// none" (l.83): the role's two words (bombardier.ts, `raises` and `Burst.shut`, the roles' owner's door of
// Dec 4, 2026). Before a ring's burst is told, the signature names the solid the burst would raise
// (`raises`); the role asks the frame's way-out check of the marks that stand in their tell, alone and then
// with that solid counted as raised, and tells the burst `shut` where there is a way out of the marks alone
// and none with the solid: that blast leaves no cluster. THE LEAD'S RULING (mail of Dec 4, 2026, 8:19 AM
// MT, on l.80 and l.83): "A cluster is withheld only where it is the cluster that takes his way out, that
// is where there is a counted way without the solids and none with them. Where the marks alone leave the
// count none in the time that is left, the blast leaves its cluster, as l.80 says of every blast."
// A cluster that does rise rises with the field's own word that the knight passes it until he is clear of
// it (`passUntilClear`), so none holds him where it rises.
// The fight's end and a Rise again (the roles' owner's door `ended`, bombardier.ts): the clusters that stand
// are lowered on that tick and he is boxed in no more.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { hypot } from '../../core/math';
import { solidCircle } from '../contract/index';
import type { BossFight, Ctx, Enemy, Json, SolidShape, Tick, Vec } from '../contract/index';
import { sayMoment } from './beats';
import { bombardierKit, bombardierOwn } from './bombardier';
import type { Blast, BombardierAttack, BombardierSeams } from './bombardier';
import { entryKeyBegins, laySignOwn, signOwn } from './role';
import type { Signature } from './role';

/**
 * The stone mortar's thump (game-plan/sound/cues.tsv, "stone mortar thump"), as the Mortarman's entry says
 * it: the cue's id, no measure (laid by the roles' builder for the row O3532, by SIGNS A's yes by path of
 * Dec 13, 2026, 2:46 AM MT; the file stays SIGNS A's).
 */
const ENTRY_THUMP = 'B226';

/** The key of fight.own this signature keeps its state under. */
export const ICE_SPIKE_BOX_IN_KEY = 'bombardier.la5';

/** The name on the land card (l.79). */
export const ICE_SPIKE_BOX_IN = 'Ice-Spike Box-In';

/** The Frostpeak Pass. */
const LAND = 5;

/** The attacks whose blasts leave a cluster (l.80: Bo1, Bo2 and Bo3; the barrel's leaves none). */
const LEAVES: readonly BombardierAttack[] = ['lob', 'roll', 'ring'];

/** No lob: a cluster of the bowl's or the mine ring's. */
const NO_LOB = -1;

/** A cluster of ice spikes that stands. */
export type Spike = {
  x: number;
  y: number;
  /** The attack whose blast left it, and the ring's number among that attack's. */
  attack: BombardierAttack;
  nth: number;
  /** The lob it belongs to, counted from the fight's first; NO_LOB for a cluster of another attack. */
  lob: number;
  /**
   * The field's id of its solid, and the tick it melts. The key `solid` is absent where the field raised
   * none (a field with no `raise`): no number stands for "none", since the field's ids lie under zero and
   * minus one is the id of a level's first barrier (types.ts, Barrier, THE SIGN OF THE ID; the mapper's row
   * O1987, the lead's yes of Dec 8, 2026, 2:20 AM MT to "the absent key, as the five").
   */
  solid?: number;
  until: Tick;
  /** True when it rose within the box's radius of him: its spikes light from within (l.80). */
  lit: boolean;
};

export type BoxInOwn = {
  spikes: Spike[];
  /** The lobs whose first shell has burst, counted. */
  lobs: number;
  /** The blasts that left no cluster because one would have left the knight no counted way out (l.83), counted. */
  shut: number;
  /** True from the tick he is hemmed in until the stagger is given or a cluster of the three melts. */
  boxed: boolean;
  /** The loop the stagger was last given in; -1 before the first. */
  gave: number;
  /** The tick the ring of frost shards glinted round his feet; -1 before the first. */
  glint: Tick;
};

export function boxInOwn(fight: BossFight): BoxInOwn {
  return signOwn<BoxInOwn>(fight, ICE_SPIKE_BOX_IN_KEY);
}

/** The clusters of the lob under way that stand on a tick. */
function ofLob(own: BoxInOwn, tick: Tick): Spike[] {
  return own.spikes.filter((s) => s.lob === own.lobs && tick < s.until);
}

/**
 * Hemmed in (l.80 "all three Bo1 spike clusters stand within 3.0 L of him at once"): the card's count of
 * the lob's clusters stand, each within the box's radius of him.
 * PICK (l.80 "within 3.0 L of the Mortarman" names no measure): from the cluster's middle to his middle.
 */
function hemmed(ctx: Ctx, own: BoxInOwn, tick: Tick, at: Vec): boolean {
  const three = ofLob(own, tick);
  const box = ctx.data.number('mortarman.box_radius_L');
  return three.length === bombardierKit(ctx.data, LAND).lob.count && three.every((s) => hypot(s.x - at.x, s.y - at.y) <= box);
}

/** The cluster a blast leaves, as a solid (l.80 "a solid cluster 1.0 L across ... at its ring centre"). */
function clusterOf(ctx: Ctx, blast: Blast): SolidShape {
  return solidCircle(blast.x, blast.y, ctx.data.number('mortarman.spike_across_L') / 2);
}

/** Ice-Spike Box-In, for the Bombardier's role: `bombardier(frame, [iceSpikeBoxIn()])`. */
export function iceSpikeBoxIn(): Signature<BombardierSeams> {
  return {
    land: LAND,
    role: 'Bombardier',
    name: ICE_SPIKE_BOX_IN,
    key: ICE_SPIKE_BOX_IN_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: BoxInOwn & Record<string, Json> = { spikes: [], lobs: 0, shut: 0, boxed: false, gave: -1, glint: -1 };
        laySignOwn(fight, ICE_SPIKE_BOX_IN_KEY, own);
      },

      /**
       * The thump of its entry (the map of the shared entry sound, game-plan/sound/coverage.tsv: "Icebound
       * Mortarman (LA5) with stone mortar thump at entry key 2 (line 66)"; game-plan/SOUND.md l.150): said
       * once under the cue's own id for this body, on the first tick of the key its row names; both forms'.
       * No shell is thrown and no cluster raised by it.
       */
      entry(state, ctx, fight, body) {
        if (entryKeyBegins(ctx, ENTRY_THUMP, state.clock.tick, bombardierOwn(fight).from)) sayMoment(ctx, body, ENTRY_THUMP);
      },

      /**
       * Never (l.83 "never raises a cluster where it would leave the knight no counted way out (LR29)"):
       * asked just before `burst` is told of the same ring, the cluster that burst would raise, for the
       * role's way-out check (bombardier.ts, `raises`). The barrel's blast leaves none and names none.
       */
      raises(_state, ctx, _fight, _body, blast) {
        return LEAVES.includes(blast.attack) ? [clusterOf(ctx, blast)] : null;
      },

      /**
       * Sees (l.80): told of a ring whose strike is over ("never spawns an ice-spike cluster before its full
       * 1.0 s Landing ring finishes", l.83), a cluster rises at the ring's middle: a solid of the field
       * `mortarman.spike_across_L` across that stands `mortarman.spike_life_s` and never hurts; its rise is
       * said ("each time a spike cluster rises at the centre of a blast ring of Bo1, Bo2 or Bo3, right
       * after the burst", game-plan/sound/cues.tsv l.540, B228). One that rises within
       * `mortarman.box_radius_L` of him is lit. Nothing is done when it melts ("never triggers Shatter
       * Shards when a spike cluster melts", l.83): the field takes its solid off.
       * Happens (l.81): when the lob's last cluster rises and he is hemmed in, the shards glint and he is
       * boxed in, "at most once per loop".
       * PICK (l.80 "for 4.0 s" names no tick it is counted from): from the tick the cluster rises.
       * PICK (l.80 "all three Bo1 spike clusters ... at once", l.81 "all three fresh"): the three of one
       * lob, judged on the tick its last rises; a lob cut short (ENEMIES-bosses.md l.158) has fewer and
       * boxes nothing.
       * Never (l.83 "that blast then leaves none"): told `shut` (the role's check found the knight a
       * counted way out of the marks and none with this cluster raised), nothing rises and nothing is said; it is counted. The
       * lob is counted all the same, so its clusters are never taken for another lob's; with one of the
       * three left out the lob has fewer and boxes nothing.
       */
      burst(state, ctx, fight, body, blast) {
        if (!LEAVES.includes(blast.attack)) return null;
        const own = boxInOwn(fight);
        const tick = state.clock.tick;
        const lob = blast.attack === 'lob';
        if (lob && blast.nth === 0) own.lobs += 1;
        if (blast.shut) {
          own.shut += 1;
          return null;
        }
        const until = tick + ctx.ticks(ctx.data.number('mortarman.spike_life_s'));
        const solid = ctx.modules.field.raise?.(state, ctx, {
          // T49: what the solid is, by the contract's own word for this land's spikes (BARRIER_WHATS, 'cluster').
          shape: clusterOf(ctx, blast), until, owner: 'boss', ownerId: body.id, passUntilClear: true, what: 'cluster',
        });
        const lit = hypot(blast.x - body.pos.x, blast.y - body.pos.y) <= ctx.data.number('mortarman.box_radius_L');
        const of = { x: blast.x, y: blast.y, attack: blast.attack, nth: blast.nth, lob: lob ? own.lobs : NO_LOB };
        // A field that raised none: the cluster says no solid (Spike.solid; row O1987). The keys stand in
        // the order they stood in, so that a cluster with its solid is written as it was.
        own.spikes.push(solid === undefined ? { ...of, until, lit } : { ...of, solid, until, lit });
        rose(ctx, body);
        // Only a shell of the lob hems him in, and only its last can: the card's count of them must stand.
        if (!lob) return null;
        if (own.gave === bombardierOwn(fight).loop || !hemmed(ctx, own, tick, body.pos)) return null;
        own.boxed = true;
        own.glint = tick;
        return null;
      },

      /** Each tick: the clusters whose life is over are forgotten (the field took their solids off). */
      tick(state, _ctx, fight) {
        const own = boxInOwn(fight);
        const tick = state.clock.tick;
        if (own.spikes.some((s) => tick >= s.until)) own.spikes = own.spikes.filter((s) => tick < s.until);
      },

      /**
       * His death, or a Rise again (bombardier.ts, `ended`). "When a boss dies, everything it made is
       * cleared at once" (ENEMIES-bosses.md l.161): the clusters that stand are lowered (the field's own
       * word) and forgotten, and a box-in whose stagger was not yet given is none.
       * PICK (ENEMIES-bosses.md l.1263, D17: "a revive clears every shot and mark ... and restarts the
       * boss's loop", "a clean restart the rider can read from the first attack", names shots and marks
       * and no solid): at a Rise again as at his death. To undo: act on `why` 'died' alone.
       * "at most once per loop" (l.81) is kept by the role's own count of loops: the loop the stagger was
       * last given in is not forgotten.
       */
      ended(state, ctx, fight) {
        const own = boxInOwn(fight);
        // A cluster the field raised none for has no solid to lower, and the field is asked nothing of it.
        for (const s of own.spikes) if (s.solid !== undefined) ctx.modules.field.lower?.(state, ctx, s.solid);
        own.spikes = [];
        own.boxed = false;
      },

      /**
       * Happens (l.81): "the barrel jams against the ice spikes ... dropping him into a 1.8 s open stagger
       * (`mortarman.boxed_open_s` = 1.8 ..., at most once per loop, separate from the Bombardier kit's
       * self-blast counter)": he stands open; "Never deals self-blast damage from the box-in" (l.83): no
       * share of a blast is taken. "the moment it triggers (key pose 1), before the 1.8 s stagger"
       * (game-plan/sound/cues.tsv l.871, B569): said on that tick.
       * PICK (l.81 names no case of a stagger that cannot begin on the tick he is hemmed in: the role asks
       * on no tick of an opening, so not while a blast of his own has him stunned): it is given on the
       * role's next asking while the three still stand round him; once one has melted, or he is no longer
       * within the box's radius of each, it is lost.
       */
      staggers(state, ctx, fight, body) {
        const own = boxInOwn(fight);
        if (!own.boxed) return null;
        own.boxed = false;
        if (!hemmed(ctx, own, state.clock.tick, body.pos)) return null;
        own.gave = bombardierOwn(fight).loop;
        sayMoment(ctx, body, 'B569');
        return { openS: ctx.data.number('mortarman.boxed_open_s') };
      },
    },
  };
}

/** The cue of a cluster's rise, one row of the plan (game-plan/sound/cues.tsv l.540). */
function rose(ctx: Ctx, body: Enemy): void {
  sayMoment(ctx, body, 'B228');
}
