// Castellan Vane, the lord of Borderland Keep (game-plan/ENEMIES-lords.md l.48 to l.125): his six cards.
// V1 Gate Sweep and V5 Banner Reversal are swept fans, V2 Gate Thrust a thrust, V4 Last Gate his own run,
// V6 To the Gate a call of two Battering Rammers; V3 Pike Wall is his alone and is written here.
// His order (I: V1, V1, V2. II: V3, V6, V2. III: V5, V2, V4), his fallback (V2), his signature (V4), his mount
// and the land he opens are read from his section of the plan (numbers.ts, lordSection).
import type { Ctx } from '../../contract/index';
import { classOf, gateCallCard, nameOf, runCard, sweepCard, thrustCard, timesOf } from './cards';
import { laid, lay, moment, sinkProps, spend, standProp } from './frame';
import type { Lord, LordCard, LordHelpers } from './frame';
import { TURN, along, gateAngle, lane } from './geometry';
import { PLACE, countWord, measure, measureCount, named, words } from './numbers';
import type { LordKit, LordSection } from './numbers';

export const VANE_LAND = 1;

/**
 * V3 Pike Wall (l.83 to l.91): two pike rows on one broken diameter, a gap at the ring's middle. The tips
 * hurt once, at the card's named instant; then the pikes stand until the recovery ends.
 */
function pikeWall(code: string, heading: string): LordCard {
  // "leaving a 2.1 L gap at the center" (THE SEAM OF THE DATA: When's one length has no name).
  const gap = measure(heading, 'When', 'L', PLACE.FIRST);
  const wide = named(heading, 'Strike', 'wide_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  // "Heavy once at 0.18 s when the pike tips breach" (Keys: "At 0.18 s: first pike tip").
  const stampS = named(heading, 'Keys', 'time_s');
  const cls = classOf(heading);
  const { tellS, recoveryS, openS } = timesOf(heading);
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
      // PICK (l.85 "Draw a broken diameter across the gate-to-back axis, leaving a 2.1 L gap at the center";
      // l.89 "use the clean middle if crossing the yard to punish Vane"): the diameter crosses the gate line
      // at right angles at the ring's middle, so that the wall parts the gate's half, where he resets, from
      // the back's, and its gap lies on the gate line. Each row runs from half the gap out to the rim.
      for (const side of [-1, 1]) {
        const dir = gateAngle() + (side * TURN) / 4;
        lay(c, this, lane(along(ring, dir, gap / 2), dir, ring.r - gap / 2, wide), strikeAt, of);
      }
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
      // "Upright pikes block but do not hurt" and "the pikes sink before the next tell" (l.87, l.90): the
      // rows stand as props to the recovery's end, laid with the field as barriers (frame.ts, standProp;
      // contract 3, S1), and say their two moments (V3: 'propsRise' here; 'propsSink' wherever they are taken
      // off, at the recovery's end or by a gate, a death or a Rise again: frame.ts, sinkProps).
      const until = c.own.until + c.ctx.ticks(recoveryS);
      for (const h of laid(c)) {
        standProp(c, { card: code, kind: 'pikes', shape: h.shape, from: c.state.clock.tick, until, solid: true, sinks: 'propsSink' });
        spend(c, h);
      }
      moment(c.ctx, c.body, 'propsRise');
    },
    done(c) {
      sinkProps(c, (p) => p.card === code);
    },
  };
}

/** "Two base Battering Rammers, cap two ... Post-call rest: 2.25 s" (l.57). */
function vaneHelpers(section: LordSection): LordHelpers {
  const line = words(section.heading, 'Helpers');
  const found = /^\w+ base (.+?)s, cap (\w+);/.exec(line);
  if (!found) throw new Error(`${section.name}'s Helpers line names no base regular and no cap`);
  return {
    name: found[1]!,
    cap: countWord(found[2]!),
    // The post-call rest is the last time of the line (THE SEAM OF THE DATA: it has no name; the times before
    // it are the regular Ram's own).
    postCallRestS: measure(section.heading, 'Helpers', 's', measureCount(section.heading, 'Helpers', 's') - 1),
  };
}

export function vane(_ctx: Ctx, section: LordSection, _kit: LordKit): Lord {
  const h = section.cardHeading;
  return {
    section,
    helpers: vaneHelpers(section),
    cards: {
      // PICK (V1 l.65 "A bright edge sweeps through the fill in the blade's direction" names no direction;
      // V5 l.110 "sweeps in the opposite direction to V1"): V1's blade crosses with the state's growing
      // angle, clockwise on the screen, and V5's against it.
      V1: sweepCard('V1', h['V1']!, 1),
      V2: thrustCard('V2', h['V2']!),
      V3: pikeWall('V3', h['V3']!),
      V4: runCard('V4', h['V4']!),
      V5: sweepCard('V5', h['V5']!, -1),
      // "Call at the two arena points 3 L left and right of the gate-side entry point" (THE SEAM OF THE DATA:
      // When's one length has no name).
      V6: gateCallCard('V6', h['V6']!, measure(h['V6']!, 'When', 'L', PLACE.FIRST)),
    },
  };
}
