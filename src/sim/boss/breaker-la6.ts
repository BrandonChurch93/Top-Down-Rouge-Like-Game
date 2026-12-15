// Cracked Step Plates: the signature of the Breaker of Ashen Citadel (land 6), the Behemoth.
// Its card: game-plan/boss-cards/LA6-ashen-citadel.md l.27 to l.31.
//
//   Sees    (l.28) "Every Magma Rush (B1) leaves its lane glowing as a striped burning magma crack for 2.0 s
//                   (`behemoth.crack_hot_s` = 2.0, Graze once per second inside), which then visibly cools
//                   for 2.0 s (`behemoth.plate_cool_s` = 2.0) into a flat grey basalt step plate rimmed in
//                   pale cracked stone (safe to ride across). When Column Crush (B2) targets over a cooled
//                   step plate, the cooled step plate under the 2 L Landing ring flashes pale stone-grey
//                   along its own cracked rim; the Landing ring keeps the danger colour everywhere."
//   Happens (l.29) "Riding onto a cooled step plate baits Column Crush (B2) onto it; when the broken column
//                   slams onto the cooled step plate, the plate shatters upward in a shower of harmless
//                   embers ... dropping the Behemoth into a 2.0 s open stagger
//                   (`behemoth.armour_break_open_s` = 2.0, `open_bonus_boss`, replacing B2's 1.2 s
//                   haul-out) while cooling any active floor cracks for the rest of that loop."
//   Never   (l.31) "Never activates an unseen floor hazard; never deals damage from a cooled grey step
//                   plate; never hurts the rider with the upward shoulder-break embers."
//
// What it gives the frame (breaker.ts, BreakerSeams): it keeps the lane of each Charge as it is locked; as the
// run ends it lays that lane as a crack, a Graze that stays for its hot time and then cools into a plate; at
// the lock of an Overhead Smash it marks the cooled plates under the ring; as that Smash's strike ends they
// shatter, every hot crack cools, and the recovery is the open stagger of the card's length.
//
// The picture reads the cracks from this signature's state (fight.own['breaker.la6'].cracks: the lane, the
// tick it stops burning, the tick it is a plate, and whether it flashes under a told Smash).
//
// PICK (game-plan/boss-cards/LA6-ashen-citadel.md l.28 "cools ... into a flat grey basalt step plate" names no
// end of a plate): a cooled plate stays until a Column Crush shatters it or the fight ends. To undo: a life
// for a plate here, by a name of the data.
//
// "Graze once per second inside" (l.28) is the clock of lingering ground (ENEMIES-bosses.md l.158 "one Graze
// at most once a second, on one shared clock"; the data's `lingering_ground_every_s`): the crack carries
// that clock as the contract's Hazard.again (types.ts, H3) and no group, so the clock is the crack's own.
// The rider keeps the clock.
// PICK (role.ts, `lingering`, gives the patches of one cast a group, and a group is a mark in pieces whose
// places its cast's tell must have shown: m9.test.ts, the floor's reading): a crack is one mark, laid live
// by the Charge whose own tell showed the lane, and is no piece of a cast; it is given the clock alone. To
// undo: `lingering(ctx, [the crack])` and a tell of the crack's own.
//
// Every number is read by its name from src/data/ or off the kit's own mark. No number of the game is typed here.
import { addHazard } from '../contract/index';
import type { BossFight, State, Tick } from '../contract/index';
import { sayMoment } from './beats';
import type { BreakerSignature } from './breaker';
import { laneAway, laneBox, laneOfMark, laneTold } from './lane';
import type { Lane } from './lane';
import { laySignOwn, signOwn } from './role';

/** The key of fight.own this signature keeps its state under. */
export const CRACKED_STEP_PLATES_KEY = 'breaker.la6';

/** The frame's code names of the Charge, card B1, and the Overhead Smash, card B2 (breaker.ts, BreakerNow.attack). */
const CHARGE = 'charge';
const SMASH = 'smash';

/** The name its hazard carries. */
const NAME = 'Cracked Step Plates';

/** A lane on the floor: the Charge's own, its card's rectangle (lane.ts: the two ends of its middle line and its half width). */
export type { Lane };

export type Crack = Lane & {
  id: number;
  /** The tick it stops burning; it hurts before it and never from it on. */
  hotUntil: Tick;
  /** The tick it is a cooled plate. */
  cooledAt: Tick;
  /** Its hazard while it burns; -1 from then on. */
  hazard: number;
  /** True from the lock of a Smash whose ring lies over it, cooled, until that Smash's strike ends. */
  flash: boolean;
};

export type PlatesOwn = {
  /** The lane of the Charge now told or run; null with none. */
  lane: Lane | null;
  cracks: Crack[];
  /** The id of the next crack. */
  next: number;
  /** True from a shatter to the end of that loop: no crack burns. */
  calm: boolean;
  /** True through the recovery of a Smash that shattered a plate. */
  broke: boolean;
};

export function platesOwn(fight: BossFight): PlatesOwn {
  return signOwn<PlatesOwn>(fight, CRACKED_STEP_PLATES_KEY);
}

/**
 * True where a ring lies over a plate at all (the pick at the Smash's lock, below): the plate is its lane's
 * rectangle, square-ended (the manager's ruling BUILD-36: the card binds), and no round end past it.
 */
export function underRing(lane: Lane, ring: { x: number; y: number; r: number }): boolean {
  return laneAway(lane, ring.x, ring.y) < ring.r;
}

/** Cracked Step Plates, for the frame of the Breaker. */
export function crackedStepPlates(): BreakerSignature {
  return {
    land: 6,
    role: 'Breaker',
    name: NAME,
    key: CRACKED_STEP_PLATES_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: PlatesOwn = { lane: null, cracks: [], next: 1, calm: false, broke: false };
        laySignOwn(fight, CRACKED_STEP_PLATES_KEY, own);
      },
      locked(state, _ctx, fight, _boss, now, mark) {
        const own = platesOwn(fight);
        own.broke = false;
        for (const c of own.cracks) c.flash = false;
        // "Every Magma Rush (B1) leaves its lane" (l.28): the lane as it is told, the card's rectangle its
        // mark carries (lane.ts). The runs of a Twin Charge are card B4's and leave none.
        own.lane = now.attack === CHARGE ? laneOfMark(mark) : null;
        if (own.lane !== null) return;
        if (now.attack !== SMASH || mark.shape.kind !== 'circle') return;
        // PICK (l.29 "Riding onto a cooled step plate baits Column Crush (B2) onto it" gives the Smash no
        // rule of choice or of aim of its own, and l.28 "the cooled step plate under the 2 L Landing ring"
        // names no measure of under): the kit alone chooses the Smash and aims it, and a plate is under the
        // ring when the ring and the plate's lane overlap at all. A rider on a plate when the Smash locks is
        // inside its ring by the kit's own measures, so the plate he rides is under it. To undo: ask that
        // the ring's middle lie on the plate.
        // PICK (l.28 "When Column Crush (B2) targets over a cooled step plate ... flashes" against l.29 "when
        // the broken column slams onto the cooled step plate"): the plates that count are those cooled at the
        // lock, which flash from it; one that cools between the lock and the strike did not flash and does
        // not shatter, so that nothing shatters unshown.
        const ring = mark.shape;
        const tick = state.clock.tick;
        for (const c of own.cracks) c.flash = tick >= c.cooledAt && underRing(c, ring);
      },
      struck(state, ctx, fight, boss, now) {
        const own = platesOwn(fight);
        const tick = state.clock.tick;
        const coolT = ctx.ticks(ctx.data.number('behemoth.plate_cool_s'));
        if (now.attack === CHARGE && own.lane !== null) {
          // The run is over: its lane burns for `behemoth.crack_hot_s`, then cools for `behemoth.plate_cool_s`.
          // After a shatter no crack burns for the rest of that loop (l.29): it is laid cooling.
          const hotUntil = own.calm ? tick : tick + ctx.ticks(ctx.data.number('behemoth.crack_hot_s'));
          const lane = own.lane;
          const hazard = own.calm ? -1 : addHazard(state, {
            ownerId: boss.id, owner: 'boss', attack: NAME, class: 'Graze', phase: 'live',
            // "nothing of a lane hurts beyond its card's rectangle" (the ruling BUILD-36, point one;
            // GAME-PLAN-settings.md l.133): the crack hurts by the lane's told shape, which is the
            // rectangle itself (lane.ts, laneTold: the box), and carries the rectangle as its mark for the paint.
            // The mark's word is patch (src/sim/contract/types.ts, DANGER_MARK_KINDS: "lingering ground ...
            // The word says the footprint and nothing of how it lands"; the lead's ruling of Dec 5, 2026,
            // 9:09 AM MT, on l.28): the crack is ground that goes on hurting after the run, no lane of a run.
            // It is its cast alone, so it has no group; its printed shape is the rectangle, as before.
            shape: laneTold(lane),
            liveAt: tick, endAt: hotUntil, once: false, raw: now.raw('Graze'), own: {},
            // "Graze once per second inside" (l.28): the clock of lingering ground, the crack's own (H3).
            again: { every: ctx.ticks(ctx.data.number('lingering_ground_every_s')) },
            mark: { kind: 'patch', shape: laneBox(lane), from: tick },
          }).id;
          own.cracks.push({ ...lane, id: own.next, hotUntil, cooledAt: hotUntil + coolT, hazard, flash: false });
          // "starts when Magma Rush (B1) has run its lane: the lane hisses hot for 2.0 s, then cools for 2.0 s
          // into the grey step plate" (the cue B251, game-plan/sound/cues.tsv).
          // PICK (the cue's words name a lane that hisses hot, and none that is laid cooling after a shatter):
          // it is said for a crack that burns. To undo: the condition.
          if (!own.calm) sayMoment(ctx, boss, 'B251');
          own.next += 1;
          own.lane = null;
          return;
        }
        if (now.attack !== SMASH || !own.cracks.some((c) => c.flash)) return;
        // The column slams onto a cooled plate: it shatters (l.29), harmless, and is no plate from now on.
        own.cracks = own.cracks.filter((c) => !c.flash);
        own.broke = true;
        // "loud stone armour crack; signature or counter moment: Cracked Step Plates" (the cue B252).
        sayMoment(ctx, boss, 'B252');
        // "while cooling any active floor cracks for the rest of that loop" (l.29).
        // PICK (the same words name no time for that cooling): a crack that burns stops hurting on this tick
        // and cools from it for `behemoth.plate_cool_s`, as one whose hot time ran out.
        own.calm = true;
        for (const c of own.cracks) {
          if (tick >= c.hotUntil) continue;
          spend(state, c);
          c.hotUntil = tick;
          c.cooledAt = tick + coolT;
        }
      },
      // "a 2.0 s open stagger (`behemoth.armour_break_open_s` = 2.0, `open_bonus_boss`, replacing B2's 1.2 s
      // haul-out)" (l.29): the Smash's recovery, open as it is, is that long in all.
      recovering(_state, ctx, fight, _boss, now) {
        if (now.attack !== SMASH || !platesOwn(fight).broke) return null;
        return { totalS: ctx.data.number('behemoth.armour_break_open_s') };
      },
      after(_state, _ctx, fight) {
        platesOwn(fight).broke = false;
        return null;
      },
      // A crack's hot time is over: its hazard is spent, and it never hurts again (l.31).
      tick(state, _ctx, fight) {
        const tick = state.clock.tick;
        for (const c of platesOwn(fight).cracks) if (c.hazard >= 0 && tick >= c.hotUntil) spend(state, c);
      },
      looped(_state, _ctx, fight) {
        platesOwn(fight).calm = false;
      },
      // RULED (the lead, Dec 11, 2026, 2:14 PM MT; the keeper's row O3173; ENEMIES-bosses.md l.196, LR34): the
      // burning cracks STAY at a Rise again, each with the hot time and the cooling it had: "A floor that burns
      // on the clock of lingering ground is lingering ground; the plan keeps it and takes only its hurt, for
      // the safety window". The frame's rest leaves their marks live (index.ts, `lingers`); the rider turns
      // their Grazes away in the window. The Smash that was told is spent, so no plate is marked by it.
      // The calm of a shatter ends too (the keeper's row O3200): it holds "for the rest of that loop" (l.29),
      // and the boss "starts its loop again from the first attack" (ENEMIES-bosses.md l.196), a new loop.
      rose(_state, _ctx, fight) {
        const own = platesOwn(fight);
        own.lane = null;
        own.broke = false;
        own.calm = false;
        for (const c of own.cracks) c.flash = false;
      },
      // What the boss made leaves the field with it (ENEMIES-bosses.md l.161, "When a boss dies, everything it
      // made is cleared at once"): the frame spends every mark;
      // the plates go with them.
      over(_state, _ctx, fight) {
        const own = platesOwn(fight);
        own.cracks = [];
        own.lane = null;
        own.broke = false;
      },
    },
  };
}

/** A crack's hazard is spent, where it has one. */
function spend(state: State, crack: Crack): void {
  const h = state.hazards.find((x) => x.id === crack.hazard);
  if (h) h.phase = 'spent';
  crack.hazard = -1;
}
