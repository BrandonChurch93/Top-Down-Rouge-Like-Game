// The Horned Warden, the lord of Blackwood Weald (game-plan/ENEMIES-lords.md l.127 to l.203): his six cards.
// W2 Crooked Axe is a swept fan with a harmless pocket, W3 Root Snare a stamp at the rider's locked point,
// W4 Call the Hunt a call of two Dire Wolves, W5 Cut Down the Trail a line with a moving front; W1 Antler
// Rush (a run that ends in two fork tips) and W6 Crown in the Oak (a fork of two branches from one root knot)
// are his alone and are written here.
// His order (I: W1, W3, W2. II: W4, W2, W5. III: W1, W5, W6), his fallback (W1), his signature (W6), his mount
// and the land he opens are read from his section of the plan (numbers.ts, lordSection).
import type { Ctx, Shape, Vec } from '../../contract/index';
import { bodyIdOf } from '../kit';
import { boltCard, callCard, classOf, fanCard, nameOf, stampCard, timesOf } from './cards';
import { frontFoot, helperBodies, holdInRing, laid, lay, moment, paceHelper, spend } from './frame';
import type { CardCtx, Lord, LordCard, LordHelpers } from './frame';
import { TURN, along, bearing, dist, head, rad, toWall, unitOf } from './geometry';
import { PLACE, countWord, measure, measureCount, named, words } from './numbers';
import type { LordKit, LordSection } from './numbers';

export const WARDEN_LAND = 2;

/** A stretch of a lane from a point along an aim, its ends square as far as the contract's shapes go (geometry.ts, head). */
function stretch(from: Vec, aim: number, length: number, wide: number): Shape {
  return head(from, aim, length, wide, length, length);
}

/**
 * W1 Antler Rush (l.139 to l.147): he runs down a strip toward the locked rider; in the last stretch the head
 * lifts and only two fork tips hurt, a notch between them.
 */
function antlerRush(code: string, heading: string): LordCard {
  const far = named(heading, 'When', 'to_L');
  // "Paired fork-shaped chevrons run inside a 1.8 L strip. In the last 1.25 L the strip flares into a fork
  // 2.4 L across: two 0.45 L tips with a 1.5 L notch between them" (THE SEAM OF THE DATA: the Tell's lengths
  // have no names; they are read by their place in the plan's words).
  const wide = measure(heading, 'Tell', 'L', PLACE.FIRST);
  const forkL = measure(heading, 'Tell', 'L', PLACE.SECOND);
  const tip = measure(heading, 'Tell', 'L', PLACE.FOURTH);
  const notch = measure(heading, 'Tell', 'L', PLACE.FIFTH);
  const depth = named(heading, 'Strike', 'deep_L');
  // "travels at 4.5 L per 0.65 s": the Strike's second length over its second time (its first length is the
  // head's depth and its first time the longest strike).
  const pace = measure(heading, 'Strike', 'L', PLACE.SECOND) / measure(heading, 'Strike', 's', PLACE.SECOND);
  /** The middle line of a tip: across from the lane's by half the notch and half the tip. */
  const tipFrom = (at: Vec, aim: number, strip: number, side: number): Vec =>
    along(along(at, aim, strip), aim + (side * TURN) / 4, notch / 2 + tip / 2);
  return {
    code,
    name: nameOf(heading),
    cls: classOf(heading),
    ...timesOf(heading),
    call: false,
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      // "Set the end to 4.5 L or the first rim stop, whichever is nearer": his body stops inside the wall.
      const travel = Math.min(far, toWall({ x: ring.x, y: ring.y, r: ring.r - c.body.radius }, c.body.pos, c.own.aim));
      // "A clipped lane ends on arrival and leaves the notch at its actual marked end": the fork is the last
      // stretch of the lane as it is, and the strip what is left before it.
      const fork = Math.min(forkL, travel);
      const strip = travel - fork;
      const at = frontFoot(c, c.own.aim);
      const of = Math.max(1, c.ctx.ticks(travel / pace));
      c.own.mem['x'] = at.x;
      c.own.mem['y'] = at.y;
      c.own.mem['travel'] = travel;
      c.own.mem['strip'] = strip;
      // The marks in their order: the strip (when the lane has one), then the left tip and the right.
      if (strip > 0) lay(c, this, stretch(at, c.own.aim, strip, wide), strikeAt, of).own['part'] = 'strip';
      for (const side of [-1, 1]) {
        if (fork > 0) lay(c, this, stretch(tipFrom(at, c.own.aim, strip, side), c.own.aim, fork, tip), strikeAt, of).own['part'] = side < 0 ? 'left' : 'right';
      }
      return of;
    },
    strike(c, t, of) {
      const travel = c.own.mem['travel'] as number;
      const strip = c.own.mem['strip'] as number;
      const at = { x: c.own.mem['x'] as number, y: c.own.mem['y'] as number };
      const aim = c.own.aim;
      const u = unitOf(aim);
      c.body.pos.x += (u.x * travel) / of;
      c.body.pos.y += (u.y * travel) / of;
      holdInRing(c.fight, c.body);
      const front = (travel * (t + 1)) / of;
      for (const h of laid(c)) {
        const part = h.own['part'];
        if (part === 'strip') {
          // "For the final 1.25 L the head lifts and only the two marked fork tips remain active."
          if (front > strip) spend(c, h);
          else {
            h.phase = 'live';
            h.shape = head(at, aim, strip, wide, depth, front);
          }
        } else if (front > strip) {
          const side = part === 'left' ? -1 : 1;
          const into = front - strip;
          h.phase = 'live';
          // The tip's front is the head's; the part of the head still in the strip has lifted.
          h.shape = head(tipFrom(at, aim, strip, side), aim, travel - strip, tip, Math.min(depth, into), into);
        }
      }
    },
  };
}

/**
 * W6 Crown in the Oak (l.189 to l.197): a root knot at his front foot that hurts on the launch alone, and two
 * branches from it whose moving fronts hurt, each ending where it arrives.
 */
function crownInTheOak(code: string, heading: string): LordCard {
  // "angle two 0.8 L ground branches 45 degrees apart, each up to 4.8 L. Their shared root knot (radius
  // 0.65 L) pulses only on launch" (THE SEAM OF THE DATA: the branch's width and the angle have no names).
  const wide = measure(heading, 'When', 'L', PLACE.FIRST);
  const apart = rad(measure(heading, 'When', 'degree', PLACE.FIRST));
  const long = named(heading, 'When', 'to_L');
  const knot = named(heading, 'When', 'radius_L');
  const depth = named(heading, 'Strike', 'deep_L');
  // "launch at 4.8 L per 0.80 s": the Strike's second length over its third time (its first length is the
  // fronts' depth; its first time is the longest strike and its second the launch's instant).
  const pace = measure(heading, 'Strike', 'L', PLACE.SECOND) / measure(heading, 'Strike', 's', PLACE.THIRD);
  const aimOf = (c: CardCtx, side: number): number => c.own.aim + (side * apart) / 2;
  return {
    code,
    name: nameOf(heading),
    cls: classOf(heading),
    ...timesOf(heading),
    call: false,
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const at = frontFoot(c, c.own.aim);
      c.own.mem['x'] = at.x;
      c.own.mem['y'] = at.y;
      // PICK (l.191 "Plant at the locked origin and angle two ... branches 45 degrees apart"; l.196 "Do not
      // stand at the fork's base. Take the open notch beyond the narrowing throat, or cross to the nearest
      // exterior"): the fork opens on the locked rider, a branch half the angle to each side of the aim, so
      // that the rider at the lock is in its throat or its notch and never under a branch.
      let longest = 0;
      const reach: number[] = [];
      for (const side of [-1, 1]) {
        // "Clip each at the rim and end it on arrival."
        const travel = Math.min(long, toWall(ring, at, aimOf(c, side)));
        reach.push(travel);
        longest = Math.max(longest, travel);
      }
      const of = Math.max(1, c.ctx.ticks(longest / pace));
      lay(c, this, { kind: 'circle', x: at.x, y: at.y, r: knot }, strikeAt, of).own['part'] = 'knot';
      [-1, 1].forEach((side, i) => {
        const h = lay(c, this, stretch(at, aimOf(c, side), reach[i]!, wide), strikeAt, of);
        h.own['part'] = side < 0 ? 'left' : 'right';
        h.own['travel'] = reach[i]!;
      });
      return of;
    },
    strike(c, t) {
      const at = { x: c.own.mem['x'] as number, y: c.own.mem['y'] as number };
      const stride = pace / c.ctx.data.stepHz;
      for (const h of laid(c)) {
        const part = h.own['part'];
        if (part === 'knot') {
          // "At 0.00 s he gouges the root knot": it hurts on the launch's tick and on no other.
          if (t === 0) h.phase = 'live';
          else spend(c, h);
          continue;
        }
        const travel = h.own['travel'] as number;
        const front = stride * (t + 1);
        if (front - stride >= travel) {
          spend(c, h);
          continue;
        }
        h.phase = 'live';
        h.shape = head(at, aimOf(c, part === 'left' ? -1 : 1), travel, wide, depth, front);
      }
    },
  };
}

/** W5's wolves (l.170): "Living wolves pace to opposite flanks harmlessly." */
function toFlanks(c: CardCtx): void {
  const wolves = helperBodies(c);
  if (wolves.length === 0) return;
  // PICK (the card names the flanks and no place): the two places lord_helper_clearance_L to either side of
  // the trail, abreast of the rider's locked point; the first-born takes the side it is on and the next the
  // other, so that no wolf crosses the trail's far end to get there.
  const at = c.body.pos;
  const out = c.own.mem['flankAt'] as number;
  const mid = along(at, c.own.aim, out);
  const places = [-1, 1].map((side) => along(mid, c.own.aim + (side * TURN) / 4, c.kit.helperClearL));
  const first = wolves[0]!;
  const near = dist(first.pos, places[0]!) <= dist(first.pos, places[1]!) ? 0 : 1;
  wolves.forEach((w, i) => {
    paceHelper(c, w, places[i % 2 === 0 ? near : 1 - near]!);
  });
}

/** "Two base Dire Wolves at once. W4 adds up to two. Post-call rest: 2.95 s." (l.135). */
function wardenHelpers(ctx: Ctx, section: LordSection): LordHelpers {
  const line = words(section.heading, 'Helpers');
  const found = /^(\w+) base (.+?) at once\./.exec(line);
  if (!found) throw new Error(`${section.name}'s Helpers line names no base regular and no count at once`);
  // The line names the pack ("Dire Wolves"); the catalogue names one of it. The land's base regular is the
  // one whose shown name the pack's begins with, letter for letter up to its plural's ending.
  const pack = found[2]!;
  const stem = (s: string): string => s.replace(/(ves|s)$/, '').replace(/f$/, '');
  const names = new Set<string>();
  for (const group of Object.values(ctx.data.tables.catalogue)) {
    for (const id of group.order) {
      const name = group.items[id]!['Shown name']?.raw;
      if (name && stem(name) === stem(pack)) names.add(name);
    }
  }
  let name: string | null = null;
  for (const n of names) {
    try {
      bodyIdOf(ctx.data, section.land, n);
      name = n;
      break;
    } catch {
      // Not a body of this land.
    }
  }
  if (name === null) throw new Error(`${section.name}'s helpers, "${pack}", are no body of land ${section.land} in the catalogue`);
  return {
    name,
    cap: countWord(found[1]!.toLowerCase()),
    postCallRestS: measure(section.heading, 'Helpers', 's', measureCount(section.heading, 'Helpers', 's') - 1),
  };
}

export function warden(ctx: Ctx, section: LordSection, kit: LordKit): Lord {
  const h = section.cardHeading;
  const w5 = h['W5']!;
  const trail = boltCard('W5', w5, {
    long: named(w5, 'Tell', 'to_L'),
    wide: named(w5, 'Tell', 'wide_L'),
    // "runs at a fixed pace of 6.0 L per 0.50 s": the Strike's one length over its second time (THE SEAM OF
    // THE DATA: neither has a name).
    pace: measure(w5, 'Strike', 'L', PLACE.FIRST) / measure(w5, 'Strike', 's', PLACE.SECOND),
    // The card gives the front no depth of its own: lord_moving_head_depth_L (l.28).
    depth: kit.headDepthL,
  });
  const trailTell = trail.tell.bind(trail);
  const w2 = h['W2']!;
  const w3 = h['W3']!;
  const w4 = h['W4']!;
  return {
    section,
    helpers: wardenHelpers(ctx, section),
    cards: {
      W1: antlerRush('W1', h['W1']!),
      // PICK (W2 l.151 "A wedge moves left to right through the edge" names no side to stand on): his own
      // left to his own right as he faces the locked rider, which is with the state's growing angle.
      // PICK (W2 names no point the fan is drawn from): his front foot, as V1's fan is (l.66), so that the
      // pocket "under the haft" is floor in front of his body and not the body itself.
      W2: fanCard('W2', w2, 1, {
        // "Within 2.5 L" and "the outer 1.05 L to 2.5 L of a 100-degree sweep" (THE SEAM OF THE DATA: the
        // range and the near edge have no names).
        within: measure(w2, 'When', 'L', PLACE.FIRST),
        full: rad(named(w2, 'Tell', 'angle_deg')),
        inner: measure(w2, 'Tell', 'L', PLACE.FIRST),
        reach: named(w2, 'Tell', 'to_L'),
        strikeS: named(w2, 'Strike', 'duration_s'),
      }),
      // "One snare lands at the locked rider point"; "Hit at 0.09 s, as roots breach the ring".
      W3: stampCard('W3', w3, named(w3, 'Keys', 'time_s'), named(w3, 'Strike', 'duration_s'), (c) => [
        { kind: 'circle', x: c.state.rider.pos.x, y: c.state.rider.pos.y, r: named(w3, 'Tell', 'radius_L') },
      ]),
      // PICK (W4 l.161 "two opposite clear entry points at radius 5 L, rotated to the nearest visible fit";
      // l.136 "leave a clear lane back to the axe wielder"; the card names no centre and no first bearing):
      // 5 L from the ring's middle, the one fixed point every such circle stays inside the wall round, the
      // pair square to the line from him to the locked rider, his left first; each then turns clockwise to
      // the nearest place clear of the rider (cards.ts, legalEntry).
      W4: callCard('W4', w4, (c) => {
        const out = named(w4, 'When', 'radius_L');
        const across = bearing(c.body.pos, c.state.rider.pos);
        return [-1, 1].map((side) => along(c.fight.ring!, across + (side * TURN) / 4, out));
      }),
      W5: {
        ...trail,
        tell(c, strikeAt) {
          // The rider's locked point along the trail, for the wolves' flanks.
          c.own.mem['flankAt'] = dist(c.body.pos, c.state.rider.pos);
          return trailTell(c, strikeAt);
        },
        // "Living wolves pace to opposite flanks harmlessly": the card's moment (contract 3, V3), said when
        // the tell stands and a wolf of his lives.
        told(c) {
          if (helperBodies(c).length > 0) moment(c.ctx, c.body, 'helpersMoved');
        },
        tend: toFlanks,
      },
      W6: crownInTheOak('W6', h['W6']!),
    },
  };
}
