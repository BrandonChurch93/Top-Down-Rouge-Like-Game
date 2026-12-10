// The Ashen Monarch, the lord of the Ashen Citadel (game-plan/ENEMIES-lords.md l.461 to l.548): his seven
// cards.
// A1 Furnace Lance is a run of his own body down a lane with a fan of sparks behind his stop, A2 Iron
// Thurible a wedge that crosses a fan, A3 Bellows Close two rings that close inward one after the other round
// a clear belt, A4 Rake the Furnace a short gash with a moving head along the rider's line, A5 Ember Litany
// four landing rings in two groups, A6 Hung Chain a disk on the rider and then a wedge across a fan behind
// the lord, A7 Last Draught two tapered funnels that run inward one after the other round a dry hub.
// His order (I: A1, A2, A4. II: A6, A4, A2, A3. III: A5, A4, A6, A7), his fallback (A4), his signature (A7),
// his mount and the land he opens are read from his section of the plan (numbers.ts, lordSection). He calls
// no helpers (l.469 "Helpers: None").
// No number of the game is typed here: every time, reach, width and angle is the card's own measure in the
// data, read by its place in the plan's words (THE SEAM OF THE DATA: the data names none of them).
import { atan2 } from '../../../core/math';
import { wholeOf } from '../../contract/index';
import type { Ctx, Hazard, Shape, Vec } from '../../contract/index';
import { FIRST_BEAT, SECOND_BEAT, followedBy, frontFoot, hold, holdInRing, laid, lay, layLane, spend } from './frame';
import type { CardCtx, Lord, LordCard } from './frame';
import { TURN, along, bearing, dist, fan, gateAngle, head, rad, toWall, unitOf } from './geometry';
import { QUARTER, base, crossing, firstLegal, steerOf } from './late';
import { PLACE, measure, words } from './numbers';
import type { LordKit, LordSection } from './numbers';

export const MONARCH_LAND = 6;

/** The fineness of the search for a legal fit of A7's pair: a fineness of the search, no number of the game. */
const PAIR_STEPS = 32;

/** The marks of the card under way that bear a name. */
function parts(c: CardCtx, name: string): Hazard[] {
  return laid(c).filter((h) => h.own['part'] === name);
}

/**
 * A1 Furnace Lance (l.475 to l.482): "Lock toward the rider and set the end to 5 L or the first rim stop.
 * Mark a 110-degree rear cone at the predicted stop, radius 1.65 L, pointing directly back along the lane ...
 * front knee drives the 1.6 L wide lance front (0.7 L deep, ...) at 5 L per 0.60 s; shorten only its travel at the
 * rim. At the locked stop ... its rear spark fan goes live within the marked cone for 0.22 s".
 */
function furnaceLance(code: string, heading: string): LordCard {
  const far = measure(heading, 'When', 'L', PLACE.FIRST);
  const cone = rad(measure(heading, 'When', 'degree', PLACE.FIRST));
  const coneR = measure(heading, 'When', 'L', PLACE.SECOND);
  const wide = measure(heading, 'Strike', 'L', PLACE.FIRST);
  // "at 5 L per 0.60 s": the Strike's third length in its third time (its first length is the front's width
  // and its second the head's depth; its first time is the longest strike and its second the onset).
  const paceL = measure(heading, 'Strike', 'L', PLACE.THIRD);
  const paceS = measure(heading, 'Strike', 's', PLACE.THIRD);
  const sparksS = measure(heading, 'Strike', 's', PLACE.FOURTH);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      // "the end to 5 L or the first rim stop": his body runs the lane and stops inside the wall, as V4's
      // run does (cards.ts, runCard).
      const travel = Math.max(0, Math.min(far, toWall({ x: ring.x, y: ring.y, r: ring.r - c.body.radius }, c.body.pos, c.own.aim)));
      const at = frontFoot(c, c.own.aim);
      const run = Math.max(1, c.ctx.ticks((travel * paceS) / paceL));
      const of = run + c.ctx.ticks(sparksS);
      c.own.mem['x'] = at.x;
      c.own.mem['y'] = at.y;
      c.own.mem['travel'] = travel;
      c.own.mem['run'] = run;
      // "Tell: Charge lane and endpoint rear Cone" (l.476): the lane's rectangle is its mark (frame.ts, layLane).
      layLane(c, this, 'lane', at, c.own.aim, travel, wide, strikeAt, of).own['part'] = 'lane';
      // PICK (l.475 "a 110-degree rear cone at the predicted stop" names no point of him the cone is drawn
      // from): the middle of his body where it will stop, the cone pointing back the way he came.
      const stop = along(c.body.pos, c.own.aim, travel);
      lay(c, this, fan(stop, c.own.aim + TURN / 2, cone / 2, coneR), strikeAt, of).own['part'] = 'sparks';
      return of;
    },
    strike(c, t) {
      const travel = c.own.mem['travel'] as number;
      const run = c.own.mem['run'] as number;
      if (t < run) {
        const u = unitOf(c.own.aim);
        c.body.pos.x += (u.x * travel) / run;
        c.body.pos.y += (u.y * travel) / run;
        holdInRing(c.fight, c.body);
      }
      for (const h of parts(c, 'lane')) {
        // The lance's front has reached the stop: "No hit outside either mark" and no hit of the lane after it.
        if (t >= run) {
          spend(c, h);
          continue;
        }
        h.phase = 'live';
        h.shape = head({ x: c.own.mem['x'] as number, y: c.own.mem['y'] as number }, c.own.aim, travel, wide, c.kit.headDepthL, (travel * (t + 1)) / run);
      }
      // "At the locked stop ... its rear spark fan goes live within the marked cone for 0.22 s".
      if (t >= run) for (const h of parts(c, 'sparks')) h.phase = 'live';
    },
  };
}

/**
 * A2 Iron Thurible (l.486 to l.493): "Within 3.0 L ... Lock the censer-side arc so its center faces the rider
 * ... 120-degree Cone out to 3.0 L ... A 0.6 L diameter hit area follows the censer ball across the fan,
 * clipped to its borders."
 */
function ironThurible(code: string, heading: string): LordCard {
  const within = measure(heading, 'When', 'L', PLACE.FIRST);
  const full = rad(measure(heading, 'Tell', 'degree', PLACE.FIRST));
  const reach = measure(heading, 'Tell', 'L', PLACE.FIRST);
  const strikeS = measure(heading, 'Strike', 's', PLACE.FIRST);
  const ball = measure(heading, 'Strike', 'L', PLACE.FIRST);
  return {
    ...base(code, heading),
    // PICK ("Within 3.0 L" names no point to measure from): from the middle of his body, as V1's range is
    // taken (cards.ts, fanCard).
    ready: (c) => dist(c.state.rider.pos, c.body.pos) <= within,
    tell(c, strikeAt) {
      // PICK (A2 names no point the fan is drawn from): his front foot, as V1's fan is (l.66).
      const at = frontFoot(c, c.own.aim);
      c.own.mem['x'] = at.x;
      c.own.mem['y'] = at.y;
      const of = c.ctx.ticks(strikeS);
      const h = lay(c, this, fan(at, c.own.aim, full / 2, reach), strikeAt, of);
      // The fan is PRINTED, whole, from this tick to the ball's last live tick (l.28 "Marks never track after
      // lock"; l.31 "Marks that outlast the wind-up remain as an active outline until the last damaging
      // frame"; l.492 "keep out of the filled fan until the ball hits floor"; the lead's ruling of Dec 6, 2026,
      // 10:16 AM MT): the strike rewrites the hazard's own shape into the ball's wedge, and a hazard with no
      // printed footprint is drawn from the shape that hurts, so the told fan left the ground the tick the
      // censer swung (LORD 59, MEASURED). The word is the contract's of a fan whose front travels inside it
      // (T53, DANGER_MARK_KINDS: "a wedge that crosses" is such a front).
      h.mark = { kind: 'cone.front', shape: { ...wholeOf(h.shape) }, from: c.state.clock.tick };
      return of;
    },
    strike(c, t, of) {
      const h = laid(c)[0];
      if (!h) return;
      h.phase = 'live';
      // PICK (l.489 "A 0.6 L diameter hit area follows the censer ball across the fan" names no path of the
      // ball inside the fan; l.31 "Every card marks its exact reachable danger", and the mark is the whole
      // fan; l.492 "keep out of the filled fan"): the hit area is a wedge of the fan from his foot to its
      // reach, 0.6 L of arc at the fan's rim (as A6's own head is written, l.533 "a 13 degree wedge (0.7 L
      // of arc at the 3.1 L rim ...)"), which crosses the fan from edge to edge at a steady pace.
      // PICK (l.491 "censer contact at near edge" names no side): from his left to his right as he faces the
      // locked rider, which is with the state's growing angle, as W2's hook and F1's beam cross.
      const share = of > 1 ? t / (of - 1) : 1;
      h.shape = crossing({ x: c.own.mem['x'] as number, y: c.own.mem['y'] as number }, c.own.aim, full, ball / reach, reach, share, 1);
    },
  };
}

/**
 * A3 Bellows Close (l.497 to l.504): "Use arena center and the gate axis ... The first ... from radius 6.0 L
 * to 4.5 L. The second ... from 2.2 L to 1.0 L ... Each moving front is 0.6 L wide. S1, 0.00 to 0.22 s ...
 * the outer front starts; S2, 0.22 to 0.45 s: outer front folds inward to its cutoff; S3, 0.45 to 0.65 s ...
 * the harmless gap; S4, 0.65 to 1.10 s ... the inner front travels to cutoff. Neither front reaches the clear
 * middle band."
 */
function bellowsClose(code: string, heading: string): LordCard {
  const outerFrom = measure(heading, 'Tell', 'L', PLACE.FIRST);
  const outerTo = measure(heading, 'Tell', 'L', PLACE.SECOND);
  const innerFrom = measure(heading, 'Tell', 'L', PLACE.THIRD);
  const innerTo = measure(heading, 'Tell', 'L', PLACE.FOURTH);
  const strikeS = measure(heading, 'Strike', 's', PLACE.FIRST);
  const front = measure(heading, 'Strike', 'L', PLACE.FIRST);
  // The Strike's times in their order: the strike, S1's end, S2's end (the outer cutoff), S3's end (the inner
  // onset), S4's end.
  const outerOff = measure(heading, 'Strike', 's', PLACE.THIRD);
  const innerOn = measure(heading, 'Strike', 's', PLACE.FOURTH);
  /** A front that closes from one radius to another in a span of the strike; gone after it. */
  const close = (c: CardCtx, h: Hazard, t: number, on: number, off: number, from: number, to: number): void => {
    if (t >= off) {
      spend(c, h);
      return;
    }
    if (t < on) return;
    const ring = c.fight.ring!;
    const lead = from - ((from - to) * (t - on + 1)) / (off - on);
    h.phase = 'live';
    h.shape = { kind: 'ring', x: ring.x, y: ring.y, rInner: lead, rOuter: Math.min(from, lead + front) };
  };
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const of = c.ctx.ticks(strikeS);
      // PICK (l.497 "Use arena center and the gate axis" gives the rings no gap and no side): two whole rings
      // about the arena's middle; the gate axis turns his picture and no shape.
      const outer = lay(c, this, { kind: 'ring', x: ring.x, y: ring.y, rInner: outerTo, rOuter: outerFrom }, strikeAt, of);
      outer.own['part'] = 'outer';
      // "The first is an outer dashed stripe ... The second is striped twice" (l.498): the beat each ring
      // strikes on, for the picture (the contract's Hazard.strikeBeat), written once, here.
      outer.strikeBeat = FIRST_BEAT;
      const inner = lay(c, this, { kind: 'ring', x: ring.x, y: ring.y, rInner: innerTo, rOuter: innerFrom }, strikeAt, of);
      inner.own['part'] = 'inner';
      inner.strikeBeat = SECOND_BEAT;
      // Each band is PRINTED, whole, from this tick to its front's last live tick (l.28 "Marks never track
      // after lock"; l.31 "Marks that outlast the wind-up remain as an active outline until the last damaging
      // frame"; l.498 "the unfilled middle band is visible"; the lead's ruling of Dec 6, 2026, 10:16 AM MT):
      // the strike rewrites each hazard's own shape into its closing front (close, above), and a hazard with
      // no printed footprint is drawn from the shape that hurts, so the told bands left the ground the tick
      // their fronts began (LORD 59, MEASURED). The word is the contract's of a ring whose front travels
      // inside it (T53, DANGER_MARK_KINDS).
      for (const h of [outer, inner]) h.mark = { kind: 'ring.front', shape: { ...wholeOf(h.shape) }, from: c.state.clock.tick };
      return of;
    },
    strike(c, t, of) {
      for (const h of parts(c, 'outer')) close(c, h, t, 0, c.ctx.ticks(outerOff), outerFrom, outerTo);
      for (const h of parts(c, 'inner')) close(c, h, t, c.ctx.ticks(innerOn), of, innerFrom, innerTo);
    },
  };
}

/**
 * A4 Rake the Furnace (l.508 to l.515): "Lock a 2 L long by 0.70 L gash along the rider's last tangent,
 * centered at the locked point and clipped to legal basalt ... The ball contacts at 0.00 s and drags a
 * 0.65 L deep active head down the gash."
 */
function rake(code: string, heading: string): LordCard {
  const long = measure(heading, 'When', 'L', PLACE.FIRST);
  const wide = measure(heading, 'When', 'L', PLACE.SECOND);
  const strikeS = measure(heading, 'Strike', 's', PLACE.FIRST);
  const depth = measure(heading, 'Strike', 'L', PLACE.FIRST);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const p = c.state.rider.pos;
      // "along the rider's last tangent": the line he steers.
      // PICK (a rider who is still has no tangent, and A4 names no other line): square to the line from the
      // lord to him, the tangent of a ride round the lord, toward the state's growing angle.
      const dir = steerOf(c) ?? c.own.aim + QUARTER;
      // "clipped to legal basalt": each half ends at the wall. The head is dragged the way he rides.
      const back = Math.max(0, Math.min(long / 2, toWall(ring, p, dir + TURN / 2)));
      const fore = Math.max(0, Math.min(long / 2, toWall(ring, p, dir)));
      const from = along(p, dir, -back);
      const of = c.ctx.ticks(strikeS);
      // "Tell: ... Bolt line with a running tip" (l.509): the line's rectangle is its mark (frame.ts, layLane).
      const h = layLane(c, this, 'boltLine', from, dir, back + fore, wide, strikeAt, of);
      h.own['x'] = from.x;
      h.own['y'] = from.y;
      h.own['dir'] = dir;
      h.own['travel'] = back + fore;
      return of;
    },
    strike(c, t, of) {
      for (const h of laid(c)) {
        const travel = h.own['travel'] as number;
        h.phase = 'live';
        h.shape = head({ x: h.own['x'] as number, y: h.own['y'] as number }, h.own['dir'] as number, travel, wide, depth, (travel * (t + 1)) / of);
      }
    },
  };
}

/**
 * A5 Ember Litany (l.519 to l.526): "First group is two radius 0.95 L rings, one on the locked rider and one
 * 2.85 L along their travel line. Second group is two matching rings 2.85 L at right angles to that line, one
 * each side of the locked point ... If still, use the gate line; drop illegal points ... first embers touch
 * and stay live to 0.30 s ... at 0.75 s to drop the second embers. At 1.05 s ... the second set cuts off,
 * except the dotted ring if A4 follows ... the dotted ring stays live until 1.32 s after strike end".
 */
function emberLitany(code: string, heading: string): LordCard {
  // "If followed by A4 the dotted ring stays live until 1.32 s after strike end" (l.523): the follow-up's code
  // is the Recovery's own word.
  const followUp = /If followed by (\w+) /.exec(words(heading, 'Recovery'))?.[1];
  if (!followUp) throw new Error(`${code}'s Recovery names no follow-up for its ring that lingers`);
  const r = measure(heading, 'When', 'L', PLACE.FIRST);
  const step = measure(heading, 'When', 'L', PLACE.SECOND);
  const strikeS = measure(heading, 'Strike', 's', PLACE.FIRST);
  // The Strike's times in their order: the strike, the first fall, the first cutoff, the second fall, the end.
  const firstOff = measure(heading, 'Strike', 's', PLACE.THIRD);
  const secondOn = measure(heading, 'Strike', 's', PLACE.FOURTH);
  const holdS = measure(heading, 'Recovery', 's', PLACE.SECOND);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const p = c.state.rider.pos;
      // PICK (l.519 "If still, use the gate line" names no sense along it): toward the gate.
      const line = steerOf(c) ?? gateAngle();
      const of = c.ctx.ticks(strikeS);
      // PICK (l.519 "drop illegal points" does not say what makes a point illegal): a point outside the
      // ring's wall, as F2's is taken.
      const ringAt = (q: Vec, group: 'first' | 'second'): Hazard | null => {
        if (dist(q, ring) > ring.r) return null;
        const h = lay(c, this, { kind: 'circle', x: q.x, y: q.y, r }, strikeAt, of);
        h.own['part'] = group;
        // "Four Landing rings in two groups ... Falling dashes count beats" (l.520): the beat the ring's
        // group strikes on, for the picture (the contract's Hazard.strikeBeat), written once, here.
        // PICK (l.520 says the dashes count and not how many a group): one on the first group, two on the
        // second, as every other card of the plan counts its two beats. To undo: this line.
        h.strikeBeat = group === 'first' ? FIRST_BEAT : SECOND_BEAT;
        return h;
      };
      ringAt(p, 'first');
      ringAt(along(p, line, step), 'first');
      // PICK (l.520 "the first legal ring of group two" names no order of the two sides): the side against
      // the state's growing angle first, as F2's two sides are tried.
      const second = [ringAt(along(p, line - QUARTER, step), 'second'), ringAt(along(p, line + QUARTER, step), 'second')];
      const dotted = second.find((h) => h !== null);
      if (dotted) dotted.own['dotted'] = true;
      return of;
    },
    strike(c, t, of) {
      for (const h of parts(c, 'first')) {
        if (t >= c.ctx.ticks(firstOff)) spend(c, h);
        else h.phase = 'live';
      }
      if (t < c.ctx.ticks(secondOn)) return;
      for (const h of parts(c, 'second')) h.phase = 'live';
      // "the only one that lingers if A4 follows" (l.520): kept on the strike's last tick, live, under the
      // card's one hit (the frame's hold).
      if (t !== of - 1 || followedBy(c) !== followUp) return;
      const until = c.state.clock.tick + 1 + c.ctx.ticks(holdS);
      for (const h of parts(c, 'second')) if (h.own['dotted'] === true) hold(c, h, until);
    },
  };
}

/**
 * A6 Hung Chain (l.530 to l.537): "Put a radius 1.4 L disk at the rider and a 100-degree cone to 3.1 L on the
 * opposite side of his facing ... At 0.00 s ... the disk goes live. At 0.40 s ... the disk clears ... At
 * 0.85 s he swings the lance from the hip and its leading head, a 13 degree wedge ..., enters the marked fan.
 * At 1.35 s the opposite elbow catches the shaft at the far edge, ending damage."
 */
function hungChain(code: string, heading: string): LordCard {
  const diskR = measure(heading, 'When', 'L', PLACE.FIRST);
  const full = rad(measure(heading, 'When', 'degree', PLACE.FIRST));
  const reach = measure(heading, 'When', 'L', PLACE.SECOND);
  const strikeS = measure(heading, 'Strike', 's', PLACE.FIRST);
  // "Four strike body keys: censer drop at 0.00 s, recoil at 0.40 s, lance entry at 0.85 s and elbow catch at 1.35 s".
  const diskOff = measure(heading, 'Keys', 's', PLACE.SECOND);
  const sweepOn = measure(heading, 'Keys', 's', PLACE.THIRD);
  const wedge = rad(measure(heading, 'Strike', 'degree', PLACE.FIRST));
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const p = c.state.rider.pos;
      const of = c.ctx.ticks(strikeS);
      const disk = lay(c, this, { kind: 'circle', x: p.x, y: p.y, r: diskR }, strikeAt, of);
      disk.own['part'] = 'disk';
      // "One notch marks the disk, two the sweep" (l.531): the beat each strikes on, for the picture (the
      // contract's Hazard.strikeBeat), written once, here.
      disk.strikeBeat = FIRST_BEAT;
      // PICK (l.530 "a 100-degree cone to 3.1 L on the opposite side of his facing" names no point the cone
      // is drawn from; l.29 "a card shape placed behind him or opposite his facing (A1, A6) uses that
      // bearing"): the middle of his body, the cone pointing straight away from the locked rider, as A1's
      // rear cone is drawn.
      c.own.mem['x'] = c.body.pos.x;
      c.own.mem['y'] = c.body.pos.y;
      const sweep = lay(c, this, fan(c.body.pos, c.own.aim + TURN / 2, full / 2, reach), strikeAt, of);
      sweep.own['part'] = 'sweep';
      sweep.strikeBeat = SECOND_BEAT;
      // The fan's mark (the contract's T53, DANGER_MARK_KINDS; the lead's order of Dec 6, 2026, 10:42 AM
      // MT): the WHOLE fan as laid at this lock, from this tick, kept to the hazard's last tick (l.31 "Marks
      // that outlast the wind-up remain as an active outline until the last damaging frame"). The strike
      // rewrites `shape`, the head that hurts, and never this.
      // PICK (l.533 names the far edge and no side; the strike's PICK below): the head turns with the
      // state's growing angle, so the word is the head's of that turn; the word of a head that turns
      // against it is written by no card of this file. To undo: the word, with the strike's turn.
      sweep.mark = { kind: 'sweep.head', shape: { ...wholeOf(sweep.shape) }, from: c.state.clock.tick };
      return of;
    },
    strike(c, t, of) {
      for (const h of parts(c, 'disk')) {
        if (t >= c.ctx.ticks(diskOff)) spend(c, h);
        else h.phase = 'live';
      }
      const on = c.ctx.ticks(sweepOn);
      if (t < on) return;
      // PICK (l.533 names the far edge and no side): with the state's growing angle, as A2's swing crosses.
      const share = of - 1 > on ? (t - on) / (of - 1 - on) : 1;
      for (const h of parts(c, 'sweep')) {
        h.phase = 'live';
        h.shape = crossing({ x: c.own.mem['x'] as number, y: c.own.mem['y'] as number }, c.own.aim + TURN / 2, full, wedge, reach, share, 1);
      }
    },
  };
}

/**
 * A7 Last Draught (l.541 to l.548): "Lock two inward Stampede funnels on outward axes separated by 125
 * degrees around arena center. Each starts at the 8 L rim, 2.4 L across, and tapers to 0.9 L across at radius
 * 2.8 L ... Rotate as one pair to a legal fit ... first 0.8 L deep front runs inward at 5.2 L per 0.85 s,
 * narrowing with the funnel. At 0.85 s ... its stop vents harmlessly. At 0.95 s ... sparks rush down the
 * other funnel at the same fixed pace. At 1.80 s ... the second front cuts off."
 */
function lastDraught(code: string, heading: string): LordCard {
  const apart = rad(measure(heading, 'When', 'degree', PLACE.FIRST));
  const rim = measure(heading, 'When', 'L', PLACE.FIRST);
  const mouth = measure(heading, 'When', 'L', PLACE.SECOND);
  const throat = measure(heading, 'When', 'L', PLACE.THIRD);
  const hub = measure(heading, 'When', 'L', PLACE.FOURTH);
  const strikeS = measure(heading, 'Strike', 's', PLACE.FIRST);
  const depth = measure(heading, 'Strike', 'L', PLACE.FIRST);
  // "Four body keys: left heave at 0.00 s, left slump at 0.85 s, right heave at 0.95 s and knee drop at 1.80 s".
  const firstOff = measure(heading, 'Keys', 's', PLACE.SECOND);
  const secondOn = measure(heading, 'Keys', 's', PLACE.THIRD);
  // A funnel's two straight sides meet at a point on its axis: the funnel is the part of a fan from that
  // point between the hub's radius and the rim's. The point lies short of the hub by the throat's half width
  // over the taper, and the fan's half angle is the taper's.
  const run = rim - hub;
  const halfAngle = atan2((mouth - throat) / 2, run);
  const tip = hub - (throat / 2) * (run / ((mouth - throat) / 2));
  /** The part of a funnel between two radii from the arena's middle. */
  const funnel = (c: CardCtx, axis: number, from: number, to: number): Shape => {
    const at = along(c.fight.ring!, axis, tip);
    return { kind: 'sector', x: at.x, y: at.y, rInner: from - tip, rOuter: to - tip, dir: axis, halfAngle };
  };
  /** A front that runs a funnel inward in a span of the strike; gone after it. */
  const rush = (c: CardCtx, h: Hazard, t: number, on: number, off: number): void => {
    if (t >= off) {
      spend(c, h);
      return;
    }
    if (t < on) return;
    const lead = rim - (run * (t - on + 1)) / (off - on);
    h.phase = 'live';
    h.shape = funnel(c, h.own['axis'] as number, lead, Math.min(rim, lead + depth));
  };
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const p = c.state.rider.pos;
      // PICK (l.541 names the angle between the two axes and not where they point; l.28 "Sample the rider's
      // ground point"): the first funnel's axis is the rider's bearing from the arena's middle (the lord's
      // locked aim turned about when he stands on it), the second lies 125 degrees on with the state's
      // growing angle; "Rotate as one pair to a legal fit": the second to the other side next, then the pair turned
      // by 32nds of a turn, the nearer turn first.
      const first = dist(p, ring) > 0 ? bearing(ring, p) : c.own.aim + TURN / 2;
      const pairs: [number, number][] = [[first, first + apart], [first, first - apart]];
      for (let i = 1; i <= PAIR_STEPS / 2; i++) {
        for (const s of [1, -1]) {
          const a = first + (s * TURN * i) / PAIR_STEPS;
          pairs.push([a, a + apart]);
        }
      }
      const of = c.ctx.ticks(strikeS);
      const picked = pairs[firstLegal(c, strikeAt, pairs.map((pair) => pair.map((axis) => funnel(c, axis, hub, rim))))]!;
      picked.forEach((axis, i) => {
        const h = lay(c, this, funnel(c, axis, hub, rim), strikeAt, of);
        h.own['part'] = i === 0 ? 'first' : 'second';
        h.own['axis'] = axis;
        // "one notch on the first and two on the second" (l.542): the beat the funnel strikes on, for the
        // picture (the contract's Hazard.strikeBeat), written once, here.
        h.strikeBeat = i === 0 ? FIRST_BEAT : SECOND_BEAT;
        // Each funnel is PRINTED, whole, from this tick to its front's last live tick, as A2's fan is (l.28,
        // l.31; the lead's ruling of Dec 6, 2026, 10:16 AM MT): the front that hurts runs inside it (rush,
        // above). The word is the contract's of a fan whose front travels inside it: a funnel is a sector.
        h.mark = { kind: 'cone.front', shape: { ...wholeOf(h.shape) }, from: c.state.clock.tick };
      });
      return of;
    },
    strike(c, t, of) {
      for (const h of parts(c, 'first')) rush(c, h, t, 0, c.ctx.ticks(firstOff));
      for (const h of parts(c, 'second')) rush(c, h, t, c.ctx.ticks(secondOn), of);
    },
  };
}

export function monarch(_ctx: Ctx, section: LordSection, _kit: LordKit): Lord {
  const h = section.cardHeading;
  return {
    section,
    helpers: null,
    cards: {
      A1: furnaceLance('A1', h['A1']!),
      A2: ironThurible('A2', h['A2']!),
      A3: bellowsClose('A3', h['A3']!),
      A4: rake('A4', h['A4']!),
      A5: emberLitany('A5', h['A5']!),
      A6: hungChain('A6', h['A6']!),
      A7: lastDraught('A7', h['A7']!),
    },
  };
}
