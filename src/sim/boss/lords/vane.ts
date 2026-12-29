// Castellan Vane, the lord of Borderland Keep (game-plan/ENEMIES-lords.md l.48 to l.125): his six cards.
// V1 Gate Sweep and V5 Banner Reversal are swept fans, V2 Gate Thrust a thrust, V4 Last Gate his own run,
// V6 To the Gate a call of two Battering Rammers; V3 Pike Wall is his alone and is written here.
// His order (I: V1, V1, V2. II: V3, V6, V2. III: V5, V2, V4), his fallback (V2), his signature (V4), his mount
// and the land he opens are read from his section of the plan (numbers.ts, lordSection).
import { attackCard } from '../../../data/index';
import type { Ctx, Vec } from '../../contract/index';
import { classOf, gateCallCard, nameOf, runCard, sweepCard, thrustCard, timesOf } from './cards';
import { laid, layLane, moment, sinkProps, spend, standProp } from './frame';
import type { Lord, LordCard } from './frame';
import { TURN, along, gateAngle, lane, ownShape } from './geometry';
import { keyed, lordHelpers, named } from './numbers';
import type { LordKit, LordSection } from './numbers';

export const VANE_LAND = 1;

/**
 * V3 Pike Wall (l.83 to l.92): two pike rows on one broken diameter, a gap at the ring's middle. The tips
 * hurt once, at the card's named instant; then the pikes stand until the recovery ends.
 */
function pikeWall(code: string, heading: string): LordCard {
  // "leaving a 2.1 L gap at the center" (the card's key `gap_L`).
  const gap = keyed(heading, 'gap_L');
  const wide = named(heading, 'Strike', 'wide_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  // "Heavy once at 0.18 s when the pike tips breach" (Keys: "At 0.18 s: first pike tip").
  const stampS = named(heading, 'Keys', 'time_s');
  const cls = classOf(heading);
  const { tellS, recoveryS, openS } = timesOf(heading);
  /**
   * The card's two segments in a ring, in the order they are laid: where each begins, its aim and its length.
   * PICK (l.85 "Draw a broken diameter across the gate-to-back axis, leaving a 2.1 L gap at the center";
   * l.91 "use the clean middle if crossing the yard to punish Vane"): the diameter crosses the gate line
   * at right angles at the ring's middle, so that the wall parts the gate's half, where he resets, from
   * the back's, and its gap lies on the gate line. Each row runs from half the gap out to the rim.
   */
  const rows = (ring: Vec & { r: number }): { from: Vec; dir: number; length: number }[] =>
    [-1, 1].map((side) => {
      const dir = gateAngle() + (side * TURN) / 4;
      return { from: along(ring, dir, gap / 2), dir, length: ring.r - gap / 2 };
    });
  return {
    code,
    name: nameOf(heading),
    cls,
    tellS,
    recoveryS,
    openS,
    call: false,
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const of = c.ctx.ticks(strikeS);
      // "Tell: Stampede lane silhouette in two segments ... with short iron teeth ticking upward inside it"
      // (l.86): each row's rectangle is its mark (frame.ts, layLane), and its word is the contract's 'teeth'
      // in place of the lane's own 'stampede' (types.ts, DANGER_MARK_KINDS, T52; the lead's row of Dec 6,
      // 2026, 5:23 AM MT, for the Pike Wall alone). Each box's first end is the gap's, its far end the rim's.
      for (const row of rows(ring)) layLane(c, this, 'teeth', row.from, row.dir, row.length, wide, strikeAt, of);
      return of;
    },
    strike(c, t) {
      const stamp = c.ctx.ticks(stampS);
      if (t < stamp) return;
      if (t === stamp) {
        // "For fixed stamps ... keep the floor warning fully visible until the named contact key" (l.46): the
        // rows hurt on this one tick.
        for (const h of laid(c)) h.phase = 'live';
        return;
      }
      if (c.own.props.some((p) => p.card === code)) return;
      // "Upright pikes block but do not hurt" and "the pikes sink before the next tell" (l.88, l.89): the
      // rows stand as props to the recovery's end, laid with the field as barriers (frame.ts, standProp;
      // contract 3, S1), and say their two moments (V3: 'propsRise' here; 'propsSink' wherever they are taken
      // off, at the recovery's end or by a gate, a death or a Rise again: frame.ts, sinkProps).
      // The rows stand whether or not the tips landed (the lead's rule of Dec 5, 2026, 9:42 AM MT): they are
      // laid from the card's two segments, the lanes the tell drew (frame.ts, layLane), and not from the marks
      // that are left unspent. A solid of the field is a circle or a capsule and no box (types.ts, SolidShape):
      // a row that blocks is the capsule that lies in its lane's rectangle (geometry.ts, lane), as it was
      // before the lane itself was laid as the box (the keeper's row O823). A tip that landed spent its mark, and the frame its fellow, a tick before this
      // one (frame.ts, noteLanded; l.34 "one damage event a card"): no mark stands then, and both rows do.
      const until = c.own.until + c.ctx.ticks(recoveryS);
      for (const row of rows(c.fight.ring!)) {
        standProp(c, { card: code, kind: 'pikes', shape: ownShape(lane(row.from, row.dir, row.length, wide)), from: c.state.clock.tick, until, solid: true, sinks: 'propsSink' });
      }
      // The tips hurt on their one tick: a mark that still stands is ended here.
      for (const h of laid(c)) spend(c, h);
      moment(c.ctx, c.body, 'propsRise');
    },
    done(c) {
      sinkProps(c, (p) => p.card === code);
    },
  };
}

export function vane(ctx: Ctx, section: LordSection, _kit: LordKit): Lord {
  const h = section.cardHeading;
  const ram = attackCard('behaviours', 'Ram, Telegraphed Charger');
  return {
    section,
    // "Two base Battering Rammers, cap two ... Post-call rest" (l.57), from the data's view of his fight.
    helpers: lordHelpers(ctx.data, section.land),
    // V6 must leave room for the brake as well as the lane and charge.
    // A late tell would be cut off and the Rammer frozen as Vane takes over.
    helperAttackTicks: ctx.ticks(ram.tell_s!) + ctx.ticks(ram.strike_s!) + ctx.ticks(ram.recovery_s!),
    cards: {
      // PICK (V1 l.64 "A bright edge sweeps through the fill in the blade's direction" names no direction;
      // V5 l.108 "sweeps in the opposite direction to V1"): V1's blade crosses with the state's growing
      // angle, clockwise on the screen, and V5's against it.
      V1: sweepCard('V1', h['V1']!, 1),
      V2: thrustCard('V2', h['V2']!),
      V3: pikeWall('V3', h['V3']!),
      V4: runCard('V4', h['V4']!),
      V5: sweepCard('V5', h['V5']!, -1),
      // "Call at the two arena points 3 L left and right of the gate-side entry point" (the card's key
      // `aside_L`).
      V6: gateCallCard('V6', h['V6']!, keyed(h['V6']!, 'aside_L')),
    },
  };
}
