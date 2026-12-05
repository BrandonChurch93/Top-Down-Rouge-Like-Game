// What the lords of lands 5 to 8 share beside the frame and the first four lords' kinds (cards.ts): the times
// and the class of a card, the rider's steer, the first of a card's placements that leaves room to answer
// with the marks kept from the card before, and a wedge that crosses a fan. No number of the game is typed
// here.
import { atan2, hypot } from '../../../core/math';
import type { AnyShape, Shape, Vec } from '../../contract/index';
import { classOf, nameOf, timesOf } from './cards';
import { heldMarks, moment, wayOut } from './frame';
import type { CardCtx, LordCard } from './frame';
import { TURN } from './geometry';

/** A quarter of a turn: a right angle, no number of the game. */
export const QUARTER = TURN / 4;

/** What every card has on its heading and in its Tell, Strike and Recovery. */
export function base(code: string, heading: string): Pick<LordCard, 'code' | 'name' | 'cls' | 'tellS' | 'recoveryS' | 'openS' | 'call'> {
  return { code, name: nameOf(heading), cls: classOf(heading), ...timesOf(heading), call: false };
}

/**
 * A card's own moment that no attack's beat carries (contract 3, V3: the event bossBeat, src/sim/contract/
 * events.ts). The names of the lords of lands 5 to 8, as the contract lists them: 'rimWarned', 'rimRises'
 * (F3); 'figuresAppear', 'figureVanishes', 'figuresFold' (the Queen's copies); 'lordSteps' (G7, R1);
 * 'handover' (R6).
 */
export function say(c: CardCtx, name: string): void {
  moment(c.ctx, c.body, name);
}

/** The seconds of the tell under way, with the first loop's hold when it has one: what the frame gave the card. */
export function tellSeconds(c: CardCtx, strikeAt: number): number {
  return (strikeAt - c.state.clock.tick) / c.ctx.data.stepHz;
}

/**
 * The first of a card's placements that leaves room to answer (l.30 "Try the card's legal placement, then
 * mirror and nearest legal rotation"), by its place in the list; the first when none does, and the frame
 * then takes the fallback. A mark kept from the card before counts with each (l.33 "Recheck LR29 at the
 * follow-up lock against the full current mark").
 */
export function firstLegal(c: CardCtx, strikeAt: number, placements: AnyShape[][]): number {
  const tellS = tellSeconds(c, strikeAt);
  const kept = heldMarks(c).map((h) => h.shape);
  const at = placements.findIndex((shapes) => shapes.length + kept.length === 0 || wayOut(c, [...shapes, ...kept], tellS));
  return Math.max(0, at);
}

/** The direction the rider steers; null when he is still. */
export function steerOf(c: CardCtx): number | null {
  const s = c.state.rider.steer;
  return hypot(s.x, s.y) > 0 ? atan2(s.y, s.x) : null;
}

/**
 * A wedge of a fan that crosses it from one edge to the other at a steady pace, inside its borders (A6 l.533
 * "its leading head, a 13 degree wedge ... enters the marked fan"; A2 l.489 "clipped to its borders").
 * `share` is the part of the crossing done, from 0 to 1; `turn` is the way it crosses: +1 with the state's
 * growing angle, -1 against it.
 */
export function crossing(at: Vec, dir: number, full: number, wedge: number, reach: number, share: number, turn: 1 | -1): Shape & { kind: 'sector' } {
  const w = Math.min(wedge, full);
  const done = Math.max(0, Math.min(1, share));
  return { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: reach, dir: dir + turn * ((full - w) * done - (full - w) / 2), halfAngle: w / 2 };
}

/** How often the search of `curveOf` halves its span: each halving is one more binary digit of the answer. */
const HALVINGS = 48;
/**
 * A timing curve by its two handles, as the plan writes its eases (game-plan/ENEMIES-animation.md l.49,
 * "cubic-bezier(x1, y1, x2, y2)"): the curve from (0, 0) to (1, 1) whose handles stand at (x1, y1) and
 * (x2, y2); the function gives the share of the way done at a share `s` of the time. With both handles'
 * x inside 0 to 1 the time only grows along the curve, so the point of a time is found by halving: plain
 * arithmetic, the same on every machine.
 */
export function curveOf(x1: number, y1: number, x2: number, y2: number): (s: number) => number {
  if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1) throw new Error('a timing curve whose handles stand outside the time: its time would run back');
  const axis = (a: number, b: number, t: number): number => {
    const u = 1 - t;
    return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t;
  };
  return (s) => {
    if (s <= 0) return 0;
    if (s >= 1) return 1;
    let low = 0;
    let high = 1;
    for (let i = 0; i < HALVINGS; i++) {
      const mid = (low + high) / 2;
      if (axis(x1, x2, mid) < s) low = mid;
      else high = mid;
    }
    return axis(y1, y2, (low + high) / 2);
  };
}

