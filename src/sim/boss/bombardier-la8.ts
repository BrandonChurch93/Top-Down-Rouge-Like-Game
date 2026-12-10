// Snag the Chain: the signature of the Smoke-Chain Bearer, the Bombardier of the Dawnreach Terrace (land 8).
// Its card: game-plan/boss-cards/LA8-dawnreach-terrace.md l.111 to l.115; the land table's row l.106.
//
//   Sees    (l.112) "after the Censer Bowl bursts at the lane's end, the chain lies along the lane's middle,
//                    a thin dark line from his hand to the censer, and the lane refills from its far end
//                    back toward him for `chainbearer.haul_tell_s` = 0.9 s. He leans back, chain wrapped
//                    round his arm."
//   Happens (l.113) "if the knight crosses the chain while the haul-back lane is filling, the chain snags on
//                    the horse's barding. The haul is cancelled before its lane goes live (cleared, no
//                    damage), and the Smoke-Chain Bearer is yanked forward onto his knees for
//                    `chainbearer.snag_open_s` = 2.0 s, open (`open_bonus_boss`). If nobody snags it, the
//                    censer is hauled back along the lane at Run and its leading edge hurts (Hit)."
//   Can do  (l.114) "dodge the bowl and its burst, then cut straight across the lane while it refills. Every
//                    crossing of the lane crosses the chain, so the play is simple: go through, not round."
//   Never   (l.115) "a snag never hurts the knight or holds him, the chain never moves sideways, and the
//                    haul-back never starts before its full 0.9 s refill."
//   Table   (l.106) the Censer Bowl's recovery: "the haul-back (signature): the lane refills from its end
//                    back toward him; he wraps the chain round his forearm; held, leaning back, the chain
//                    taut across the floor. Then the haul: travel pose, the censer dragged back along the
//                    lane"; its mark: "then the same lane refills back toward him for the haul-back, and the
//                    chain lies along its middle as a thin dark line, not the danger colour"; its
//                    overrides: "tell `chainbearer.haul_tell_s` = 0.9 s (refill from the end), censer at
//                    Run, leading edge Hit".
//
// What it gives the role (bombardier.ts, BombardierSeams): when the Censer Bowl's end ring has burst, the
// haul-back as ground laid beside the loop (`burst`); the snag's open stand (`staggers`, and `before` while
// he waits); his wait through the haul (`before`); the Lattice's rings on the compass (`rings`, below). It
// moves nobody, and writes nothing of the knight's.
//
// THE HAUL-BACK'S SHAPE is a CAPSULE, the kind the role tells the Censer Bowl's own lane as (bombardier.ts,
// startRoll; role.ts, laneTold) and every reader reads: no box (the lead's rule of Dec 3, 2026, 9:02 PM MT).
// tests/sim/boss/bombardier-la8.test.ts holds the rider's reader and the marks' painter to the same shape.
// The card's rectangle for the paint (the bowl's hazard carries it in its `mark`, role.ts laneBox) is not
// laid here, and no `mark` is asked of the role (beat.ts, Ground.mark): the haul-back is drawn from the
// capsule itself, which the marks' painter reads as a lane (the test above holds it).
//
// The sounds (l.117; game-plan/sound/cues.tsv): B376 `chain_haul_creak` ("warning (tell) of Snag the
// Chain") is asked by the tell of a mark of this name: the boss's module says it of the haul-back's hazard
// (beats.ts, sayMarks). B377 `chain_snag_clank` and B378 `chainbearer_fall_grunt` ("signature or counter
// moment: Snag the Chain") are said on the tick of the snag.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// THE LEADING EDGE (l.113 "its leading edge hurts"): the answer says where the censer travels
// (`travels`, beat.ts Ground.travels, the role's door B9): the role tells the whole lane and, live, has it
// hurt only at the censer's leading band, hauled from the lane's far end to his hand in the ground's life.
//
// THE LATTICE (l.108, the land table's row of the Powder Ring; Land 8's difference D5, the keeper's row
// O2390): "Four Landing rings in the kit's plus shape, turned to the compass points", its override
// "`bombardier.powder_ring.orientation` = compass (north, east, south, west, not his facing)". The role lays
// the kit's plus by his facing and asks the seam `rings` before they lock: where his card sets the word,
// the answer is the same rings, each as far from him and as wide, on north, east, south and west.
//
// WAITS: nothing.
import { cardOverride } from '../../data/index';
import type { BossFight, Json, Tick, Vec } from '../contract/index';
import { sayMoment } from './beats';
import type { Ground } from './beat';
import { bombardierKit, bombardierOwn } from './bombardier';
import type { BombardierSeams } from './bombardier';
import { dist, laneTold, laySignOwn, signOwn, spend } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const SNAG_KEY = 'bombardier.la8';

/** The signature's name, and the name of its mark: the sound's line reads `...|Snag the Chain|tell`. */
const NAME = 'Snag the Chain';
/** The cues of the plan's sound list (game-plan/sound/cues.tsv): ids, no measures. */
const CLANK = 'B377';
const GRUNT = 'B378';

/** The kit card of the Powder Ring, the plan's name of its orientation and the word the Bearer's card sets (l.108). */
const RING_CARD = 'Bo3';
const ORIENTATION = 'bombardier.powder_ring.orientation';
const COMPASS = 'compass';
/**
 * "north, east, south, west" (l.108), the order his censer drops its coals in (the row's wind-up), as ways
 * out from him on the state's ground, where y grows downward: directions, no measures.
 */
const POINTS: readonly Vec[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];

/**
 * The Bombardier's seam `rings` for the Lattice (l.108): the rings of a Powder Ring of a body whose card sets
 * its orientation to the compass stand north, east, south and west of him, "not his facing", each as far
 * from him and as wide as the kit's ring it takes the place of. Null for every other attack and every
 * other body, and for a plus of more rings than there are compass points.
 */
export const latticeRings: NonNullable<BombardierSeams['rings']> = (_state, _ctx, _fight, body, attack, _nth, rings) => {
  if (attack !== 'ring' || rings.length > POINTS.length) return null;
  if (cardOverride(body.body, RING_CARD, ORIENTATION)?.value.value !== COMPASS) return null;
  return {
    rings: rings.map((ring, k) => {
      const away = dist(body.pos, ring);
      const o = POINTS[k]!;
      return { x: body.pos.x + o.x * away + 0, y: body.pos.y + o.y * away + 0, r: ring.r };
    }),
  };
};

/** The haul-back as the role is asked for it: ground, and where the censer travels (beat.ts, Ground.travels). */
export type Haul = Ground & { travels: NonNullable<Ground['travels']> };

/** A haul-back under way. */
export type Hauling = {
  /** The chain: the lane's middle, from his hand (the lane's first end) to the censer (its far end). */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  length: number;
  /** Its hazard; -1 on the tick it was asked for, before the role has laid it. */
  id: number;
  /** The tick its lane goes live and the tick the censer is home (the role's own clock of the ground). */
  liveAt: Tick;
  endAt: Tick;
  /** Where the knight was at the last look. */
  px: number;
  py: number;
  /** The side of the chain he was last seen on: one, minus one, or none while he has stood on it only. */
  side: number;
};

export type SnagOwn = {
  haul: Hauling | null;
  /** True from the snag to the tick the role is given its open stand. */
  owed: boolean;
  /** The haul-backs asked for and the snags of this fight, counted, and the tick of the last snag; -1 before the first. */
  hauls: number;
  snags: number;
  snagged: Tick;
};

export function snagOwn(fight: BossFight): SnagOwn {
  return signOwn<SnagOwn>(fight, SNAG_KEY);
}

/**
 * The chain for the picture (l.112 "a thin dark line from his hand to the censer"; l.106 "not the danger
 * colour"): its two ends while a haul-back is under way, from his hand to the censer; null with none.
 */
export function chainOf(fight: BossFight): { x0: number; y0: number; x1: number; y1: number } | null {
  const haul = snagOwn(fight).haul;
  return haul ? { x0: haul.x0, y0: haul.y0, x1: haul.x1, y1: haul.y1 } : null;
}

/** Which side of the chain's line a place lies on, and how far along the chain from his hand. */
function across(haul: Hauling, x: number, y: number): { off: number; along: number } {
  const ux = (haul.x1 - haul.x0) / haul.length;
  const uy = (haul.y1 - haul.y0) / haul.length;
  const dx = x - haul.x0;
  const dy = y - haul.y0;
  return { off: ux * dy - uy * dx, along: ux * dx + uy * dy };
}

/** Snag the Chain, for the Bombardier's role: `bombardier(frame, [snagTheChain()])`. */
export function snagTheChain(): Signature<BombardierSeams> {
  /**
   * Has the knight crossed the chain since the last look? "Crosses" (l.113) is read of his middle: he was on
   * one side of the chain and is on the other, and the way between the two looks meets the chain between
   * his hand and the censer. PICK (l.113 names no part of the knight): his middle, a point; a knight who
   * stops on the chain and rides on has crossed it on the tick he leaves it, one who turns back has not.
   */
  function crossed(haul: Hauling, rider: Vec): boolean {
    const was = across(haul, haul.px, haul.py);
    const is = across(haul, rider.x, rider.y);
    const side = Math.sign(is.off);
    let hit = false;
    if (side !== 0 && haul.side !== 0 && side !== haul.side) {
      // Where the way from the last look meets the chain's line: at the last look itself if he stood on it.
      const share = was.off === 0 ? 0 : was.off / (was.off - is.off);
      const along = was.along + (is.along - was.along) * share;
      hit = along >= 0 && along <= haul.length;
    }
    if (side !== 0) haul.side = side;
    haul.px = rider.x + 0;
    haul.py = rider.y + 0;
    return hit;
  }

  return {
    land: 8,
    role: 'Bombardier',
    name: NAME,
    key: SNAG_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        laySignOwn<SnagOwn & Record<string, Json>>(fight, SNAG_KEY, { haul: null, owed: false, hauls: 0, snags: 0, snagged: -1 });
      },

      /**
       * "after the Censer Bowl bursts at the lane's end ... the lane refills from its far end back toward him
       * for `chainbearer.haul_tell_s`" (l.112); "the censer is hauled back along the lane at Run and its
       * leading edge hurts (Hit)" (l.113). The lane is the bowl's own, as the role keeps it (its two ends and
       * its length), and so is the mark: the same capsule, said from the far end toward him. The class is the
       * rolling censer's own (card Bo2: "it hurts what it touches (Hit)").
       * PICK (l.113 "its leading edge hurts (Hit)" names no count): one hit, as a thing that passes gives.
       */
      burst(state, ctx, fight, body, blast): Haul | null {
        if (blast.attack !== 'roll') return null;
        const own = snagOwn(fight);
        const lane = bombardierOwn(fight).roll;
        if (!(lane.length > 0)) return null;
        const kit = bombardierKit(ctx.data, state.meta.level.land);
        const rider = state.rider.pos;
        own.haul = {
          x0: lane.x0 + 0, y0: lane.y0 + 0, x1: lane.x1 + 0, y1: lane.y1 + 0, length: lane.length,
          id: -1, liveAt: 0, endAt: 0, px: rider.x + 0, py: rider.y + 0, side: 0,
        };
        own.haul.side = Math.sign(across(own.haul, rider.x, rider.y).off);
        own.hauls += 1;
        void body;
        return {
          name: NAME,
          class: kit.roll.class,
          tellS: ctx.data.number('chainbearer.haul_tell_s'),
          lifeS: lane.length / kit.runLs,
          once: true,
          // The bowl's lane as the role tells it (role.ts, laneTold), turned round: from its far end toward him.
          marks: [laneTold({ x0: lane.x1, y0: lane.y1, x1: lane.x0, y1: lane.y0, length: lane.length }, kit.roll.wideL)],
          travels: { from: { x: lane.x1 + 0, y: lane.y1 + 0 }, to: { x: lane.x0 + 0, y: lane.y0 + 0 }, wideL: kit.roll.wideL },
        };
      },

      /**
       * The haul-back's own look, first thing on a tick: the hazard the role laid for it is found (none: the
       * role found no way out and laid none, and there is no haul); while its lane is filling a crossing of
       * the chain snags it; when the censer is home, or the role has cleared its ground (a Rise again), the
       * haul is over.
       */
      tick(state, ctx, fight, body) {
        const own = snagOwn(fight);
        const haul = own.haul;
        if (!haul) return;
        const ground = bombardierOwn(fight).ground;
        if (haul.id < 0) {
          const laid = state.hazards.find((h) => h.ownerId === body.id && h.attack === NAME && h.phase !== 'spent' && ground.some((g) => g.id === h.id));
          const clock = laid ? ground.find((g) => g.id === laid.id) : undefined;
          if (!laid || !clock) {
            own.haul = null;
            return;
          }
          haul.id = laid.id;
          haul.liveAt = clock.liveAt;
          haul.endAt = clock.endAt;
        }
        const tick = state.clock.tick;
        if (tick >= haul.endAt || !ground.some((g) => g.id === haul.id)) {
          own.haul = null;
          return;
        }
        if (tick >= haul.liveAt) return;
        if (!crossed(haul, state.rider.pos)) return;
        // "The haul is cancelled before its lane goes live (cleared, no damage)" (l.113).
        spend(state, haul.id);
        own.haul = null;
        own.owed = true;
        own.snags += 1;
        own.snagged = tick;
        sayMoment(ctx, body, CLANK, GRUNT);
      },

      /** The Lattice (l.108): the Powder Ring's plus turned to the compass points. */
      rings: latticeRings,

      /** "yanked forward onto his knees for `chainbearer.snag_open_s` = 2.0 s, open" (l.113). */
      staggers(_state, ctx, fight) {
        const own = snagOwn(fight);
        if (!own.owed) return null;
        own.owed = false;
        return { openS: ctx.data.number('chainbearer.snag_open_s') };
      },

      /**
       * The haul is his recovery (l.106 "held, leaning back, the chain taut across the floor. Then the haul:
       * travel pose"): PICK: no attack of the loop begins while a haul-back is under way; he stands where he
       * is, not open, and is asked again on the next tick. A snag while he stands so (the role asks `staggers`
       * on no tick of a stand) is given its open stand here.
       */
      before(_state, ctx, fight) {
        const own = snagOwn(fight);
        if (own.owed) {
          own.owed = false;
          return { at: null, openS: ctx.data.number('chainbearer.snag_open_s') };
        }
        return own.haul ? { at: null, openS: 0 } : null;
      },
    },
  };
}
