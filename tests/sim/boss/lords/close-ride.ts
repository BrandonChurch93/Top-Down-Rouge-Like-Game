// THE CLOSE RIDER (the lead's row of Dec 6, 2026, 5:34 AM MT: "a test rider that stays within 2.6 lengths for
// one ride of Castellan Vane, so the marks painter can film the sweep; and the same count with that rider").
//
// A rider of the tests, no line of the game: he rides a lord's fight on the REAL loop (union-ride.ts,
// lordRide) and keeps to a wanted distance from the lord's middle, inside the reach a card asks ("Rider within
// 2.6 L, when the slot comes up", game-plan/ENEMIES-lords.md l.63). When a mark of the lord lies over him he
// goes round the lord at that distance, away from the locked aim, and so stays in reach while he leaves the
// mark. What the lord plays is written down slot by slot from the lords' own of the fight.
// No number of the game is typed here: the reach is handed in by the caller from the plan's own line.
import type { Hazard, HazardShape, Vec } from '../../../../src/sim/contract/index';
import { sweepTurnOf } from '../../../../src/sim/contract/index';
import { lordSection } from '../../../../src/sim/boss/lords/index';
import { inside } from '../helpers';
import { data, lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/** The share of the way from the lord's own edge to the reach at which the rider keeps: a test's own number. */
const KEEP_SHARE = 1 / 2;
/** The slack about the wanted distance inside which he stands still, as a share of the room: a test's own number. */
const SLACK_SHARE = 1 / 8;
/** How far round the lord he steers on a tick he must leave a mark, in parts of a turn: a test's own number. */
const ROUND_STEP = 1 / 16;
const TURN = 2 * Math.PI;

/** A tell of the lord as the ride saw it begin. */
export interface ToldSlot {
  tick: number;
  phase: number;
  slot: number;
  /** The card his Fight order names for the slot; null for a tell outside the loop (a phase's entry card). */
  asked: string | null;
  /** The card he plays. */
  card: string;
  fallback: boolean;
  /** How far the rider is from the lord's middle on the tick the tell begins. */
  away: number;
  /** True when the slot began with a walk up (the step 'approach') before this tell. */
  walked: boolean;
}

export interface CloseRide {
  ride: LordRide;
  /** The distance from the lord's middle he keeps to. */
  want(): number;
  /** The rider's distance from the lord's middle now. */
  away(): number;
  /** One tick of the real loop with the close rider's hands. */
  step(): void;
  /** Every tell begun since the ride began, in order. */
  told: ToldSlot[];
  /** Every recovery begun: its card, its phase, and whether it is open. */
  recoveries: { tick: number; phase: number; card: string; fallback: boolean; open: boolean }[];
  /** The ticks on which the rider lost health (it is set back before every tick). */
  hurt: number[];
  /** The most the rider was away from the lord's middle on a tick of a fight's step that is no break. */
  farthest(): number;
}

function wrap(a: number): number {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/** What a mark warns of: the whole fan of a swept cone, the shape itself of every other. */
function warned(h: Hazard): HazardShape {
  return h.mark !== undefined && sweepTurnOf(h.mark.kind) !== 0 ? (h.mark.shape as HazardShape) : h.shape;
}

/** A lord's fight of a land at his lock on the real loop, with a rider who keeps inside `reach` of his middle. */
export function closeRide(land: number, reach: number): CloseRide {
  const ride = lordRide(land, 1);
  const { state } = ride;
  const order = lordSection(data, land).order;
  const told: ToldSlot[] = [];
  const recoveries: CloseRide['recoveries'] = [];
  const hurt: number[] = [];
  let far = 0;
  let walked = false;
  let lastStep = ride.own().step;
  const want = (): number => {
    const edge = ride.body().radius + data.number('rider_body_radius_L');
    return edge + (reach - edge) * KEEP_SHARE;
  };
  const away = (): number => {
    const b = ride.body().pos;
    return Math.hypot(state.rider.pos.x - b.x, state.rider.pos.y - b.y);
  };
  const place = (): Vec | 'still' => {
    const body = ride.body();
    const b = body.pos;
    const p = state.rider.pos;
    const bearing = Math.atan2(p.y - b.y, p.x - b.x);
    const keep = want();
    const on = (angle: number): Vec => ({ x: b.x + Math.cos(angle) * keep, y: b.y + Math.sin(angle) * keep });
    // His hurt circle, asked at its middle and at four points of its rim.
    const hurtR = data.number('rider_hurt_radius_L');
    const points: Vec[] = [p, ...[0, 1, 2, 3].map((q) => ({ x: p.x + Math.cos((q * TURN) / 4) * hurtR, y: p.y + Math.sin((q * TURN) / 4) * hurtR }))];
    const over = state.hazards.some((h) => h.owner === 'boss' && h.ownerId === body.id && h.phase !== 'spent' && h.effect === undefined && points.some((q) => inside(warned(h), q)));
    if (over) {
      const side = wrap(bearing - ride.own().aim) < 0 ? -1 : 1;
      return on(bearing + side * ROUND_STEP * TURN);
    }
    const slack = (reach - keep) * SLACK_SHARE;
    return Math.abs(away() - keep) > slack ? on(bearing) : 'still';
  };
  const step = (): void => {
    const before = ride.held();
    const after = ride.step(place());
    const tick = state.clock.tick;
    if (after < before) hurt.push(tick);
    if (state.boss === null || state.boss.stage !== 'fight') return;
    const own = ride.own();
    if (own.step !== 'break') far = Math.max(far, away());
    if (own.step === 'approach') walked = true;
    if (own.step === 'tell' && own.from === tick) {
      const loop = order[own.phase - 1] ?? [];
      told.push({ tick, phase: own.phase, slot: own.slot, asked: own.slot >= 0 ? loop[own.slot] ?? null : null, card: own.card!, fallback: own.fallback, away: away(), walked });
      walked = false;
    }
    if (own.step === 'recovery' && lastStep !== 'recovery') recoveries.push({ tick, phase: own.phase, card: own.card!, fallback: own.fallback, open: state.boss.open === true });
    lastStep = own.step;
  };
  return { ride, want, away, step, told, recoveries, hurt, farthest: () => far };
}
