// The measure of O447's limit and of its cure (work/OWED.md, O447: "a door narrower than about a step may be
// missed (errs to no way out)"; the lead's yes of Dec 5, 2026, 5:46 AM MT: "O447's last limit as a MEASURE
// held by a test"; and the lead's ruling of Dec 6, 2026, 11:54 AM MT: "a second, closer look at a third of
// the step ONLY where the squares answer none"). What the two tests of the measure share: the closer look's
// squares asked alone, and a made door.
//
// THE CLOSER LOOK'S SQUARES. The probe's square is one step of his mount (src/sim/rider/way-out.ts, look:
// `cell = g.pace * stepTicks`, with stepTicks the ticks of `route_probe_step_s` at the first look and that
// many over closerParts() at the closer one). To ask the closer look alone nothing of the probe is changed:
// the first look alone (wayOutFirstLook) is handed a ctx whose `ticks` answers as many times fewer for that
// one length of time as the closer look's parts, and every other word of the ctx is the real one's. So that
// asking rides a third as far a step, three times as often, over squares a third as wide: the closer look,
// from a ground gathered anew. It is no rule of the game and no hand of the game asks it.
//
// No number of the game is typed here: every size is a setting or is reckoned from settings.
import { settingNumber } from '../../../src/data/index';
import { makeFixture, shapeBox, solidCapsule, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Ctx, Fixture, Solid } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { closerParts, probeBearings, probeStepS } from '../../../src/sim/rider/way-out';
import type { Laid } from '../../../src/sim/rider/way-out';

export const TWO = 1 + 1;
const PAD = settingNumber('ClearancePad');
const BODY = settingNumber('rider_body_radius_L');
const GAP = settingNumber('EscapeGap');
/** His body with its pad, across: the least a door between two solids must be for his travel (ENEMIES-behaviours.md l.39). */
export const PADDED = TWO * (BODY + PAD);
/** The ticks of one step of the probe, and how many bearings it rides. */
export const STEP = ticksOf(probeStepS());
const N = probeBearings().length;
const QUARTER = Math.PI / TWO;
/** The angle between two bearings of the probe that lie side by side. */
export const PART = (Math.PI + Math.PI) / N;

/** The same ctx, but for the ticks of one step of the probe: as many times fewer as the closer look's parts (one at the least). */
export function closerSquares(ctx: Ctx): Ctx {
  const closer = Object.create(ctx) as Ctx;
  closer.ticks = (seconds: number): number => (seconds === probeStepS() ? Math.max(1, Math.round(ctx.ticks(seconds) / closerParts())) : ctx.ticks(seconds));
  return closer;
}

/** How far he rides in one step of the probe with nothing on him: the side of a square. */
export const stepOf = (f: Fixture): number => f.state.build.derived.mountSpeed * stepSeconds() * STEP;

export interface Door {
  /** How much wider the door is than his padded body, in L: under nothing, he does not fit. */
  slack: number;
  /** How far the door's middle lies to the side of the line he would ride straight at the wall, in L. */
  off: number;
  /** How long the door is, in L: nothing, the round ends of the wall's two halves alone (two pillars). */
  long: number;
  /** The angle the whole scene is turned by about him. */
  turn: number;
  /** His mount's speed, in L a second; absent, a new save's. */
  speed?: number;
}

/**
 * A made door. He stands on open ground at tick 1; a wall of two solids runs across his way two steps
 * off, far longer than any ride, its two halves ending in a door; a shape that will hurt lies over all of
 * his side of the wall up to the wall's middle line, and comes to hurt only after twice the steps a ride
 * to the far side takes. So the one way out is through the door, with time to spare: where the door is
 * wider than his padded body there is a way by the rule's words (\"by a path clear of solids\"), and where
 * it is narrower there is none.
 */
export function door(d: Door): { f: Fixture; laid: Laid[] } {
  const f = makeFixture({ modules: { rider } });
  f.state.clock.tick = 1;
  if (d.speed !== undefined) f.state.build.derived.mountSpeed = d.speed;
  const o = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
  const step = stepOf(f);
  const r = BODY;
  const wall = BODY + PAD + step * TWO + r + d.long / TWO;
  const width = PADDED + d.slack;
  const far = step * N * TWO * TWO;
  const list: Solid[] = (f.state.field.solids ??= []);
  const c = Math.cos(d.turn);
  const s = Math.sin(d.turn);
  const at = (x: number, y: number): { x: number; y: number } => ({ x: o.x + x * c - y * s, y: o.y + x * s + y * c });
  const add = (x: number, y: number, length: number, angle: number): void => {
    const p = at(x, y);
    list.push({ id: list.length, class: 'small', shape: solidCapsule(p.x, p.y, length, r + r, angle + d.turn) });
  };
  // The wall's two halves, each ending in a round end at the door's side.
  add(wall, d.off + width / TWO + far / TWO, far, QUARTER);
  add(wall, d.off - width / TWO - far / TWO, far, QUARTER);
  // A long door: its two sides, straight for its length.
  if (d.long > 0) {
    add(wall, d.off + width / TWO + r, d.long + r + r, 0);
    add(wall, d.off - width / TWO - r, d.long + r + r, 0);
  }
  const steps = Math.ceil((wall + d.long / TWO + GAP + Math.abs(d.off)) / step) * TWO;
  const p0 = at(wall - far, 0 - far);
  const p1 = at(wall - far, far);
  const laid: Laid[] = [{ shape: shapeBox(p0.x, p0.y, p1.x, p1.y, far), from: f.state.clock.tick + STEP * steps, to: f.state.clock.tick + STEP * (steps + 1) }];
  return { f, laid };
}
