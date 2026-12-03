// Platform Crew: the signature of the Frost-Skull War Mammoth, the Warlord of Frostpeak Pass (land 5).
// Its card: game-plan/boss-cards/LA5-frostpeak-pass.md l.131 to l.137.
//
//   Sees    (l.132) "Two Rime Javelineers ride inside the Mammoth's slatted timber war platform (counted in
//                    the Warlord's cap of 6 helpers). On a dedicated crew beat (`mammoth.crew_window_s` =
//                    1.5, a separate crew timer inserted after W1 and W2 rather than a change to the
//                    Mammoth's `boss_rest_by_land_s` rest), each Javelineer leans over the timber rail and
//                    projects a 0.90 s Bolt line (5.0 L range, 0.25 L wide, Hit) across a 240 deg
//                    forward-and-side arc, leaving a 120 deg blind spot directly behind the Mammoth's rump."
//   Happens (l.133) "The Javelineers throw along their locked Bolt lines (Hit, no Shatter Shards). While
//                    they recover for 0.60 s after throwing (the rest of the 1.50 s crew beat), the platform
//                    is leaned forward; if the rider crosses the Bolt line or circles into the rear blind
//                    spot and lands a hit on the Mammoth's flank or rump during that 0.60 s window, the blow
//                    rattles the timber howdah, making the banners dip, forcing the crew to drop their
//                    shafts and miss their next crew beat, and throwing the Mammoth into a 1.5 s open
//                    steadying stagger (`mammoth.platform_stagger_s` = 1.5, `open_bonus_boss`, at most once
//                    per loop)."
//   Can do  (l.134) "Read the platform crew's Bolt lines during the crew beat, cut inside or behind the
//                    Mammoth's hind legs, and strike its flank before the crew recovers to rattle the
//                    platform and earn a 1.5 s open window while silencing the crew for the next beat."
//   Never   (l.135) "Never lets the platform crew throw during a Mammoth attack tell; never overrides
//                    `boss_rest_by_land_s`; never fires a javelin without a full 0.90 s Bolt line; never
//                    exceeds the Warlord's cap of 6 helpers (2 on platform plus up to 4 on the ground)."
//   The stronger form (l.136): "adds Shieldwall March (W4) to the loop" (the role's loop of the stronger form).
//   Loop    (l.137) "a separate Platform Crew beat (`mammoth.crew_window_s` = 1.5: 0.90 s Bolt line tell
//                    plus 0.60 s crew recovery) runs after W1 and W2 so the crew never overlaps a Mammoth
//                    tell."
//
// What it gives the role: a beat of its own after each Call to Arms and each Rallying Roar (`beat` at the
// first joint after either, not `instead`: the loop goes on after it, its rest untouched): two Bolt lines,
// one from each rail of the platform, locked on the beat's first tick, the Bolt line's time as the tell, the
// throw, and the rest of `mammoth.crew_window_s` as the recovery; and the word that a hit from its flank or
// its rump in that recovery rattles the platform (`hit`: the beat ends, the Mammoth stands open
// `mammoth.platform_stagger_s`, at most once a loop, and the crew misses its next beat).
// And the crew's places of the Warlord's cap (`riders`: l.132 "counted in the Warlord's cap of 6 helpers",
// l.135 "2 on platform plus up to 4 on the ground"): a place a rail, kept out of what the role calls.
// Its state: the joint it last answered, the two lines' ways (for the scene), the loop of its last stagger,
// whether the crew is silenced.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - Four numbers the card writes with no name (asked of the data agent): the Bolt line's time, "0.90 s",
//   its range, "5.0 L", its width, "0.25 L", and the arc, "240 deg" (l.132). The "0.60 s" of l.133 is what
//   `mammoth.crew_window_s` leaves of the Bolt line's time, and the "120 deg" what the arc leaves of a whole
//   turn: neither is read. Until the four are named they are handed in (`given`); with any missing the
//   signature is off whole and the Mammoth plays the Warlord's own loop.
// - The two Javelineers as bodies: the card counts them in the Warlord's cap (l.132, l.135) and gives them
//   no card of their own, no health and no way to fall but the rattle. Here they are no body among the
//   enemies: their two places are kept out of the role's cap (`riders`), and the lines belong to the Mammoth.
// - The place of a hit (the role's `hit` is told the damage, not where the blow fell): see the PICK at `hit`.
import { PI, atan2, cos, sin } from '../../core/math';
import type { BossFight, Json, Shape, Vec } from '../contract/index';
import { rad } from './kit';
import { angleTo, laySignOwn, signOwn, unitOf } from './role';
import type { Signature } from './role';
import { warlordOwn } from './warlord';
import type { WarlordSeams } from './warlord';

/** The key of fight.own this signature keeps its state under. */
export const PLATFORM_CREW_KEY = 'warlord.la5';

/** The name on the land card (l.131). */
export const PLATFORM_CREW = 'Platform Crew';

const LAND = 5;

/** The Warlord's own words for W1 and W2 (warlord.ts, WarlordAttack): the crew's beat follows these. */
const AFTER: readonly string[] = ['call', 'roar'];

/** The platform's two rails (l.132 "each Javelineer leans over the timber rail"): a side of the facing each. */
const RAILS = [-1, 1] as const;

export type CrewOwn = {
  /** The joint last answered, as its loop, its last attack and that attack's count; '' before the first. */
  served: string;
  /** The ways of the Bolt lines of the last crew beat, in radians, a rail each. */
  lines: number[];
  /** The loop the platform was last rattled in; -1 before the first. */
  rattled: number;
  /** True from a rattle to the crew beat it makes the crew miss. */
  silenced: boolean;
};

export function crewOwn(fight: BossFight): CrewOwn {
  return signOwn<CrewOwn>(fight, PLATFORM_CREW_KEY);
}

/** What the card writes with no name, handed in until the data names it (see WAITS). */
export type CrewGiven = {
  /** The Bolt line's time, in seconds (l.132). */
  boltTellS?: number;
  /** The Bolt line's range, in L (l.132). */
  boltLenL?: number;
  /** The Bolt line's width, in L (l.132). */
  boltWideL?: number;
  /** The whole arc the crew can throw across, in degrees, about the Mammoth's facing (l.132). */
  arcDeg?: number;
};

/** The turn from one way to another, the short way round. */
function turnOf(from: number, to: number): number {
  return atan2(sin(to - from), cos(to - from));
}

/** Platform Crew, for the Warlord's role: `warlord(frame, [platformCrew(given)])`. */
export function platformCrew(given: CrewGiven = {}): Signature<WarlordSeams> {
  const boltTellS = given.boltTellS ?? null;
  const boltLenL = given.boltLenL ?? null;
  const boltWideL = given.boltWideL ?? null;
  const arcDeg = given.arcDeg ?? null;
  return {
    land: LAND,
    role: 'Warlord',
    name: PLATFORM_CREW,
    key: PLATFORM_CREW_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: CrewOwn & Record<string, Json> = { served: '', lines: [], rattled: -1, silenced: false };
        laySignOwn(fight, PLATFORM_CREW_KEY, own);
      },

      /**
       * Sees (l.132 "counted in the Warlord's cap of 6 helpers"), Never (l.135 "never exceeds the Warlord's
       * cap of 6 helpers (2 on platform plus up to 4 on the ground)"): the Javelineers hold a place of the
       * cap each, a Javelineer a rail, and the role calls no guard into those places.
       * PICK (l.132, l.135 write of the crew as there; the signature is off whole while its four numbers
       * have no name, see WAITS): while it is off there is no crew, and the cap is the role's whole cap.
       */
      riders() {
        if (boltTellS === null || boltLenL === null || boltWideL === null || arcDeg === null) return 0;
        return RAILS.length;
      },

      /**
       * Sees (l.132), Happens (l.133, the throw), Loop (l.137): the crew's beat, once after each W1 and each
       * W2, at the first joint the role asks at after it; a silenced crew misses that one beat.
       * PICK (l.132 "leans over the timber rail" names no place): a Javelineer at each side of the
       * platform, on the rim of the Mammoth's body a quarter turn to either side of its facing.
       * PICK (l.132 "projects a ... Bolt line ... across a 240 deg forward-and-side arc" names no aim):
       * each line runs from its rail toward the rider on the beat's first tick, locked; a way that falls in
       * the blind spot is turned to the arc's nearer edge, so no line is ever laid behind the rump.
       * PICK (l.133 gives the throw no time of its own: the tell and the recovery fill the window): the
       * throw is the role's least strike, one tick, each line spent by its first hit (a bolt); the 0.60 s
       * of the card stands whole after it.
       * The Mammoth does not turn in the beat (`face` null): the rider can ride round it.
       */
      beat(state, ctx, fight, body, joint) {
        if (boltTellS === null || boltLenL === null || boltWideL === null || arcDeg === null) return null;
        if (!AFTER.includes(joint.last)) return null;
        const own = crewOwn(fight);
        const served = `${joint.loop}:${joint.last}:${joint.nth}`;
        if (own.served === served) return null;
        own.served = served;
        if (own.silenced) {
          own.silenced = false;
          return null;
        }
        const facing = warlordOwn(fight).aim;
        const half = rad(arcDeg) / 2;
        const rider = state.rider.pos;
        const marks: { shape: Shape; class: 'Hit'; once: true }[] = [];
        own.lines = [];
        for (const side of RAILS) {
          const out = unitOf(facing + (side * PI) / 2);
          const rail: Vec = { x: body.pos.x + out.x * body.radius, y: body.pos.y + out.y * body.radius };
          const turn = turnOf(facing, angleTo(rail, rider, facing));
          const way = facing + Math.max(-half, Math.min(half, turn));
          const u = unitOf(way);
          own.lines.push(way);
          marks.push({
            shape: { kind: 'capsule', x0: rail.x, y0: rail.y, x1: rail.x + u.x * boltLenL, y1: rail.y + u.y * boltLenL, r: boltWideL / 2 },
            class: 'Hit',
            once: true,
          });
        }
        return {
          name: PLATFORM_CREW,
          marks,
          clearOf: null,
          tellS: boltTellS,
          strikeS: 0,
          recoveryS: ctx.data.number('mammoth.crew_window_s') - boltTellS,
          openS: 0,
          instead: false,
          by: body.id,
          face: null,
          helpers: null,
        };
      },

      /**
       * Happens (l.133), Can do (l.134): a hit on its flank or its rump while the crew recovers rattles the
       * platform: the beat ends, the Mammoth stands open `mammoth.platform_stagger_s`, at most once a loop,
       * and the crew misses its next beat.
       * PICK (the role's `hit` tells no place of the blow, WAITS): the blow comes from where the rider is.
       * PICK (l.133 "the Mammoth's flank or rump" names no angle): he is at its flank or its rump when he
       * is no further ahead of its middle, along its facing, than he is to its side: all of it but the
       * quarter before its tusks.
       */
      hit(state, ctx, fight, body, _dealt, now) {
        if (!now || now.name !== PLATFORM_CREW || now.phase !== 'recovery') return null;
        const own = crewOwn(fight);
        const bag = warlordOwn(fight);
        if (own.rattled === bag.loop) return null;
        const u = unitOf(bag.aim);
        const dx = state.rider.pos.x - body.pos.x;
        const dy = state.rider.pos.y - body.pos.y;
        const ahead = dx * u.x + dy * u.y;
        const aside = Math.abs(dy * u.x - dx * u.y);
        if (ahead > aside) return null;
        own.rattled = bag.loop;
        own.silenced = true;
        return { openS: ctx.data.number('mammoth.platform_stagger_s'), coins: 0, skip: 0, slowTo: null };
      },
    },
  };
}
