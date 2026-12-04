// Slag-Fused Groove: the signature of the Ruin Arbalester, the Marksman of the Ashen Citadel (land 6).
// Its card: game-plan/boss-cards/LA6-ashen-citadel.md l.53 to l.59.
//
//   Sees    (l.54) "During Cinder Bead (M2), when the first Bolt line locks, a faint neutral 20 deg band of
//                   heat shimmer and scorch flecks (`arbalester.overheat_arc_deg` = 20; no fill, no bright
//                   edge) appears centred on that shot's bearing while the arbalest's iron flight groove
//                   glows dull orange. If the second Bolt line also locks inside that 20 deg wedge, the
//                   flight groove flares white-orange with trailing sparks."
//   Happens (l.55) "If the third Cinder Bead (M2) Bolt line also locks inside that same 20 deg wedge, the
//                   third bolt fires cleanly and the uncooled flight groove immediately fuses shut ...,
//                   throwing the Arbalester into a 1.8 s open stagger (`arbalester.slag_jam_open_s` = 1.8,
//                   `open_bonus_boss`, at most once per loop)".
//   Can do  (l.56) "dodge each narrow 0.25 L Bolt line with a tight sidestep and snap right back inside the
//                   20 deg heat-band wedge before the next shot locks, stacking all three shots down one
//                   bearing".
//   Never   (l.57) "Never cancels or alters a locked Bolt line (all three M2 bolts fire as marked); never
//                   hurts the rider with the neutral 20 deg wedge or the breech spark burst".
//
// What it gives the role (marksman.ts, MarksmanSeams): at the first line of a Tracking Burst the wedge, as a
// neutral mark beside the kit's own line (`lines`: the line itself is handed back as it came); what each
// line that locked did to the groove (`locked`); and, when the recovery would begin after three lines down
// the wedge, the open stand in its place (`recovers`). It lays no hazard, moves nobody and changes no line.
// The role keeps a neutral mark to the attack's recovery (marksman.ts, `recover`), so the wedge is given
// once and stands until the third line has flown.
//
// The first part of the card's Sees ("Each bolt of Slag Fan (M1) bursts at 4.5 L (or the wall) in a 0.8 L
// Landing ring") is the kit card's own row (the land table, M1, Overrides "None."): the role's, not this
// file's.
//
// The sound: "sizzling cinder flash" (l.59; game-plan/sound/cues.tsv B254, "signature or counter moment:
// Slag-Fused Groove") is a moment of the boss, said here on the tick the groove fuses.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS: nothing of the contract.
import { atan2, cos, hypot, sin } from '../../core/math';
import type { BossFight, Json, Shape, Tick } from '../contract/index';
import { sayMoment } from './beats';
import { rad } from './kit';
import { marksmanKit, marksmanOwn } from './marksman';
import type { Bolt, MarksmanSeams } from './marksman';
import { laySignOwn, signOwn } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const SLAG_GROOVE_KEY = 'marksman.la6';

/** The cue of the flash in the plan's sound list (game-plan/sound/cues.tsv, "sizzling cinder flash"): an id, no measure. */
const FLASH = 'B254';

export type SlagGrooveOwn = {
  /**
   * The wedge of the Cinder Bead under way: where the first line left the bow, its bearing in radians
   * (atan2(y, x)) and its length; null when no first line has locked since the last recovery.
   */
  wedge: { x: number; y: number; dir: number; reach: number } | null;
  /** The lines of this Cinder Bead that locked inside the wedge one after another, the first counted. */
  inside: number;
  /** True from a jam to the next loop's start: "at most once per loop" (l.55). */
  spent: boolean;
  /** The jams of this fight, counted. */
  jams: number;
  /** The tick the last jam began; -1 before the first. */
  jammed: Tick;
};

export function slagGrooveOwn(fight: BossFight): SlagGrooveOwn {
  return signOwn<SlagGrooveOwn>(fight, SLAG_GROOVE_KEY);
}

/** A line's bearing, in radians. */
function bearingOf(l: Bolt): number {
  return atan2(l.y1 - l.y0, l.x1 - l.x0);
}

/** A turn brought into the half turn to each hand of none. */
function turn(a: number): number {
  return atan2(sin(a), cos(a));
}

/**
 * What the groove shows, for the picture (l.54, l.55): `cold`; `glow` from the first line's lock ("glows
 * dull orange"); `flare` from a second line locked inside the wedge ("flares white-orange"); `fused` through
 * the stand of the jam ("fuses shut").
 */
export function grooveOf(fight: BossFight): 'cold' | 'glow' | 'flare' | 'fused' {
  const own = slagGrooveOwn(fight);
  const bag = marksmanOwn(fight);
  if (bag.phase === 'beat') return bag.inter?.part === 'stand' && own.jammed === bag.from ? 'fused' : 'cold';
  if (bag.attack !== 'burst' || own.wedge === null || (bag.phase !== 'tell' && bag.phase !== 'strike')) return 'cold';
  return own.inside > 1 ? 'flare' : 'glow';
}

/** Slag-Fused Groove, for the Marksman's role: `marksman(frame, [slagFusedGroove()])`. */
export function slagFusedGroove(): Signature<MarksmanSeams> {
  return {
    land: 6,
    role: 'Marksman',
    name: 'Slag-Fused Groove',
    key: SLAG_GROOVE_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: SlagGrooveOwn & Record<string, Json> = { wedge: null, inside: 0, spent: false, jams: 0, jammed: -1 };
        laySignOwn(fight, SLAG_GROOVE_KEY, own);
      },

      /** "at most once per loop" (l.55): a loop's start (beat.ts, Joint: `last` is '' there) makes the groove ready again. */
      beat(_state, _ctx, fight, _body, joint) {
        if (joint.last === '') slagGrooveOwn(fight).spent = false;
        return null;
      },

      /**
       * Sees (l.54): the wedge, a neutral mark that locks with the first line of a Cinder Bead. The line is
       * handed back as the kit made it (Never, l.57: no locked line is altered).
       * PICK (l.54 "centred on that shot's bearing" names no reach and no point; BALANCE-feel.md l.371,
       * PR17-2: "20-degree wedge from first shot origin to ring wall"): the wedge starts where the first
       * line leaves the bow and reaches as far as that line does, which ends at the first wall on its
       * bearing (marksman.ts, toWall).
       */
      lines(_state, ctx, _fight, _body, attack, nth, lines) {
        const first = lines[0];
        if (attack !== 'burst' || nth > 0 || first === undefined) return null;
        const wedge: Shape = {
          kind: 'sector', x: first.x0, y: first.y0, rInner: 0, rOuter: hypot(first.x1 - first.x0, first.y1 - first.y0),
          dir: bearingOf(first), halfAngle: rad(ctx.data.number('arbalester.overheat_arc_deg')) / 2,
        };
        return { lines, also: [{ shape: wedge, class: null }] };
      },

      /**
       * A line has locked. The first sets the wedge; a later one counts when every line before it counted
       * and it lies inside ("also locks inside that 20 deg wedge", l.54, l.55).
       * PICK (the card names no measure of a line "inside" the wedge; ENEMIES-bosses.md, the roster's row:
       * "stay inside the first shot's bearing, so all three shots go down one bearing"; l.56 "stacking all
       * three shots down one bearing"): a line is inside when its bearing is no more than half the arc from
       * the first line's, the side itself counted.
       */
      locked(_state, ctx, fight, _body, attack, nth, lines) {
        const line = lines[0];
        if (attack !== 'burst' || line === undefined) return;
        const own = slagGrooveOwn(fight);
        if (nth <= 0) {
          own.wedge = { x: line.x0, y: line.y0, dir: bearingOf(line), reach: hypot(line.x1 - line.x0, line.y1 - line.y0) };
          own.inside = 1;
          return;
        }
        if (own.wedge === null || own.inside !== nth) return;
        const off = turn(bearingOf(line) - own.wedge.dir);
        if ((off < 0 ? -off : off) <= rad(ctx.data.number('arbalester.overheat_arc_deg')) / 2) own.inside = nth + 1;
      },

      /**
       * Happens (l.55): the recovery of a Cinder Bead would begin, its last line flown ("the third bolt
       * fires cleanly"). With every line of the card's count locked down the wedge, and no jam yet in this
       * loop, the groove fuses: the flash is said and he stands open for `arbalester.slag_jam_open_s` in the
       * recovery's place (the land table's row, Recovery: "0.6 s after 3rd shot; or 1.8 s open if all 3
       * shots locked inside the 20 deg band").
       */
      recovers(state, ctx, fight, body, attack) {
        if (attack !== 'burst') return null;
        const own = slagGrooveOwn(fight);
        const all = own.wedge !== null && own.inside >= marksmanKit(ctx.data, state.meta.level.land).burst.count;
        own.wedge = null;
        own.inside = 0;
        if (!all || own.spent) return null;
        own.spent = true;
        own.jams += 1;
        own.jammed = state.clock.tick;
        sayMoment(ctx, body, FLASH);
        return { openS: ctx.data.number('arbalester.slag_jam_open_s') };
      },
    },
  };
}
