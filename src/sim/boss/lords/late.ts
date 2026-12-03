// What the lords of lands 5 to 8 share beside the frame and the first four lords' kinds (cards.ts): the times
// and the class of a card, the rider's steer, the first of a card's placements that leaves room to answer
// with the marks kept from the card before, and a wedge that crosses a fan. No number of the game is typed
// here.
import { atan2, hypot } from '../../../core/math';
import type { Shape, Vec } from '../../contract/index';
import { classOf, nameOf, timesOf } from './cards';
import { heldMarks, wayOut } from './frame';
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
export function say(c: CardCtx, moment: string): void {
  c.ctx.emit({ type: 'bossBeat', id: c.body.id, body: c.body.body, moment });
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
export function firstLegal(c: CardCtx, strikeAt: number, placements: Shape[][]): number {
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
