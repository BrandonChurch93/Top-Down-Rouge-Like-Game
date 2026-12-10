// The Dawn Archon, the lord of Highdawn Terrace (game-plan/ENEMIES-lords.md l.650 to l.748): his eight cards.
// R1 Justiciar Point is a thrust down a lane with a short step of his own body, R2 Divide the Terrace four
// rays from the arena's middle, R3 Procession of Blades two parallel lanes whose fronts run opposite ways, R4
// Marble Sentence four slabs in a checkerboard that rise two by two, R5 The Three Edicts the three sides of a
// triangle that light one after the other, R6 First Light four sectors in two opposite pairs round a refuge
// with a harmless handover between them, R7 Hinge Line a short line from the floor's inlay, R8 A Terrace Apart
// two opposed sectors, one of which lingers into R7.
// His order (I: R1, R2, R7, R3. II: R4, R7, R3, R5. III: R8, R7, R2, R6), his fallback (R7), his signature
// (R6) and his mount are read from his section of the plan (numbers.ts, lordSection); he opens no land (l.660
// "No ninth land") and calls no helpers (l.658 "Helpers: None").
// No number of the game is typed here: every time, reach, width and angle is the card's own measure in the
// data, by its name or by its place in the plan's words (THE SEAM OF THE DATA: the data names few of them).
import type { BoxShape, Ctx, Hazard, Shape, Vec } from '../../contract/index';
import { FIRST_BEAT, SECOND_BEAT, followedBy, frontFoot, heldMarks, hold, holdInRing, laid, lay, layLane, spend, wayOut } from './frame';
import type { CardCtx, Lord, LordCard } from './frame';
import { TURN, along, bearing, dist, gateAngle, head, lane, laneBox, rad, toWall, unitOf, wrap } from './geometry';
import { QUARTER, base, firstLegal, say, tellSeconds } from './late';
import { PLACE, countWord, measure, named, words } from './numbers';
import type { LordKit, LordSection } from './numbers';

export const ARCHON_LAND = 8;

/** The place after the sixth of a list (numbers.ts names six): a place, no number of the game. */
const SEVENTH = PLACE.SIXTH + 1;
/** The width of the arithmetic: two angles this near are as far as each other. No measure of the game. */
const EDGE = 1e-9;
/** The phases as the plan writes them ("In Phase III rotate", "In II use the diagonal"): numerals, no numbers of the game. */
const ROMAN = ['', 'I', 'II', 'III'];
function phaseOf(numeral: string | undefined, what: string): number {
  const at = numeral === undefined ? -1 : ROMAN.indexOf(numeral);
  if (at < 1) throw new Error(`${what}: "${numeral}" is no phase the plan names`);
  return at;
}

/** The marks of the card under way that bear a name. */
function parts(c: CardCtx, name: string): Hazard[] {
  return laid(c).filter((h) => h.own['part'] === name);
}

/**
 * The four fixed arena axes (l.719 "the gate line, the line across it, and the two diagonals"), each a line
 * through the arena's middle, as the direction of its end that lies from the gate clockwise less than half a
 * turn on: the gate line first, then clockwise (the state's y grows down the screen, so a growing angle turns
 * clockwise on it; cards.ts, legalEntry).
 */
const AXES = ['the gate line', 'the first diagonal', 'the line across', 'the other diagonal'] as const;
function axisAt(place: number): number {
  return gateAngle() + (place * TURN) / (AXES.length + AXES.length);
}
/** True for the gate line and the line across it (the cardinals); false for the two diagonals. */
function cardinal(place: number): boolean {
  return AXES[place] === 'the gate line' || AXES[place] === 'the line across';
}
/** How far a line through the middle lies from a bearing: from nothing to a quarter of a turn. */
function offLine(axis: number, toward: number): number {
  const d = Math.abs(wrap(axis - toward));
  return Math.min(d, TURN / 2 - d);
}
/**
 * The fixed axes in the order R6 tries them (l.719): "the one nearest the bearing from the arena's centre to
 * the rider when the tell starts ...; a tie goes to the gate line, then clockwise. A rider exactly on the
 * centre counts as a tie between all four axes."
 */
function axesByRider(c: CardCtx, among: (place: number) => boolean = () => true): number[] {
  const ring = c.fight.ring!;
  const p = c.state.rider.pos;
  const places = AXES.map((_, i) => i).filter(among);
  if (dist(p, ring) <= 0) return places;
  const toward = bearing(ring, p);
  // A stable sort: the axes as near as each other keep the order of the gate line, then clockwise.
  return places.sort((a, b) => {
    const d = offLine(axisAt(a), toward) - offLine(axisAt(b), toward);
    return Math.abs(d) <= EDGE ? a - b : d;
  });
}

/**
 * R1 Justiciar Point (l.664 to l.671): "Lock the line from its front foot through the rider. The body steps
 * up to 0.65 L inside that lane if the rim permits, and never crosses it ... 1.1 L wide Bolt line to 5.2 L ...
 * Spear drives a bright straight head down the marked line, only the moving head (0.7 L deep,
 * `lord_moving_head_depth_L`) hurts. Heel moves as light leaves the tip; arm drives into line".
 */
function justiciarPoint(code: string, heading: string): LordCard {
  const long = named(heading, 'Tell', 'to_L');
  const wide = named(heading, 'Tell', 'wide_L');
  const stepL = named(heading, 'When', 'to_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const at = frontFoot(c, c.own.aim);
      c.own.mem['x'] = at.x;
      c.own.mem['y'] = at.y;
      // PICK (l.664 "steps up to 0.65 L inside that lane if the rim permits, and never crosses it" names no
      // time of the step and nothing but the rim that stops it): he steps through the strike at an even pace
      // ("Heel moves as light leaves the tip", l.667), stopped inside the wall as every run of a lord's body
      // is (cards.ts, runCard) and where his body would meet the locked rider's, as his walk is (frame.ts),
      // so that the step never sets him on the knight (addendum 008).
      const room = dist(c.state.rider.pos, c.body.pos) - (c.body.radius + c.kit.riderBodyR);
      c.own.mem['step'] = Math.max(0, Math.min(stepL, room, toWall({ x: ring.x, y: ring.y, r: ring.r - c.body.radius }, c.body.pos, c.own.aim)));
      const of = c.ctx.ticks(strikeS);
      // "Tell: 1.1 L wide Bolt line to 5.2 L" (l.665): its rectangle is its mark (frame.ts, layLane).
      layLane(c, this, 'boltLine', at, c.own.aim, long, wide, strikeAt, of);
      return of;
    },
    strike(c, t, of) {
      const stride = (c.own.mem['step'] as number) / of;
      // His own step begins (contract 3, V3); none where the wall or the rider's body leaves him no step.
      if (t === 0 && stride > 0) say(c, 'lordSteps');
      const u = unitOf(c.own.aim);
      c.body.pos.x += u.x * stride;
      c.body.pos.y += u.y * stride;
      holdInRing(c.fight, c.body);
      const h = laid(c)[0];
      if (!h) return;
      h.phase = 'live';
      // The line was locked from his front foot at the lock: the head runs from there, not from where he steps to.
      h.shape = head({ x: c.own.mem['x'] as number, y: c.own.mem['y'] as number }, c.own.aim, long, wide, c.kit.headDepthL, (long * (t + 1)) / of);
    },
  };
}

/**
 * R2 Divide the Terrace (l.675 to l.682): "Center on arena center, axes along and across the gate line. In
 * Phase III rotate the full cross 45 degrees around the same center ... A blank quadrant counts as the way
 * out only from 2.1 L from the centre outward ... Four radial 0.85 L Bolt lines ... At 0.25 s all four
 * center-to-rim rays light together and stay live within the warned lines through strike end."
 */
function divideTheTerrace(code: string, heading: string): LordCard {
  const turned = rad(measure(heading, 'When', 'degree', PLACE.FIRST));
  const turnedIn = phaseOf(/In Phase (\w+) rotate/.exec(words(heading, 'When'))?.[1], `${code}'s When`);
  const countsFrom = measure(heading, 'When', 'L', PLACE.FIRST);
  const rays = countWord(/^(\w+) radial/.exec(words(heading, 'Tell'))?.[1] ?? '');
  const wide = measure(heading, 'Tell', 'L', PLACE.FIRST);
  const strikeS = named(heading, 'Strike', 'duration_s');
  const onS = measure(heading, 'Strike', 's', PLACE.SECOND);
  return {
    ...base(code, heading),
    ready: () => true,
    // "A blank quadrant counts as the way out only from 2.1 L from the centre outward" (l.675).
    refuge: (c, p) => dist(p, c.fight.ring!) >= countsFrom,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const first = gateAngle() + (c.own.phase === turnedIn ? turned : 0);
      const of = c.ctx.ticks(strikeS);
      // "Tell: Four radial 0.85 L Bolt lines" (l.676): each ray's rectangle is its mark (frame.ts, layLane).
      for (let i = 0; i < rays; i++) layLane(c, this, 'boltLine', ring, first + (i * TURN) / rays, ring.r, wide, strikeAt, of);
      return of;
    },
    strike(c, t) {
      if (t < c.ctx.ticks(onS)) return;
      for (const h of laid(c)) h.phase = 'live';
    },
  };
}

/**
 * R3 Procession of Blades (l.686 to l.693): "Select the nearer of the fixed cardinal or diagonal arena axes
 * that gives a legal safe route. Set a pair of parallel 1.25 L strips, each with its center 2 L off that
 * axis, both traversing opposite ways across their rim-to-rim chords ... Two rows of pale stone blades advance
 * at steady pace through the lanes, from opposite ends. The moving fronts alone hurt, each 0.8 L deep ... In
 * II use the diagonal instead of the I cardinal axis when safe."
 */
function processionOfBlades(code: string, heading: string): LordCard {
  const wide = measure(heading, 'When', 'L', PLACE.FIRST);
  const off = measure(heading, 'When', 'L', PLACE.SECOND);
  const strikeS = named(heading, 'Strike', 'duration_s');
  const depth = named(heading, 'Strike', 'deep_L');
  const diagonalIn = phaseOf(/In (\w+) use the diagonal/.exec(words(heading, 'What changes'))?.[1], `${code}'s What changes`);
  /** The two strips beside an axis: each its start, its aim and its length. */
  const strips = (c: CardCtx, axis: number): { from: Vec; aim: number; length: number }[] => {
    const ring = c.fight.ring!;
    const half = Math.sqrt(Math.max(0, ring.r * ring.r - off * off));
    // PICK (l.686 "both traversing opposite ways" names no way for either): the strip on the side of the
    // state's growing angle runs with the axis (away from the gate's side last), the other against it.
    return [1, -1].map((side) => {
      const aim = side === 1 ? axis : axis + TURN / 2;
      return { from: along(along(ring, axis + side * QUARTER, off), aim, -half), aim, length: half + half };
    });
  };
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      // PICK (l.686 "the nearer of the fixed cardinal or diagonal arena axes" does not say nearer to what;
      // l.693 "In II use the diagonal instead of the I cardinal axis when safe"): nearer to the rider's
      // bearing from the arena's middle, as R6 names it (l.719), a tie to the gate line, then clockwise; in
      // Phase II the two diagonals are tried first and then the two cardinals, in every other phase the two
      // cardinals first: the first that leaves room to answer.
      const preferred = (place: number): boolean => cardinal(place) !== (c.own.phase === diagonalIn);
      const order = [...axesByRider(c, preferred), ...axesByRider(c, (place) => !preferred(place))].map(axisAt);
      const laidOut = order.map((axis) => strips(c, axis));
      const picked = laidOut[firstLegal(c, strikeAt, laidOut.map((pair) => pair.map((s) => lane(s.from, s.aim, s.length, wide))))]!;
      const of = c.ctx.ticks(strikeS);
      for (const s of picked) {
        // "Tell: Two Stampede lanes" (l.687): each strip's rectangle is its mark (frame.ts, layLane).
        const h = layLane(c, this, 'stampede', s.from, s.aim, s.length, wide, strikeAt, of);
        h.own['x'] = s.from.x;
        h.own['y'] = s.from.y;
        h.own['aim'] = s.aim;
        h.own['length'] = s.length;
      }
      return of;
    },
    strike(c, t, of) {
      for (const h of laid(c)) {
        const length = h.own['length'] as number;
        h.phase = 'live';
        h.shape = head({ x: h.own['x'] as number, y: h.own['y'] as number }, h.own['aim'] as number, length, wide, depth, (length * (t + 1)) / of);
      }
    },
  };
}

/**
 * R4 Marble Sentence (l.697 to l.704): "Lock four adjacent 2.25 L square slabs in a checkerboard around a
 * legal interior point near the locked rider bearing. Pick a legal gate-aligned or diagonal layout. Opposite
 * corners pair by beat; keep a verified exterior route as well as the marked off-beat squares. No part of a
 * slab crosses the rim ... At 0.00 s one wing stamps and the first opposite pair rises instantly, live through
 * 0.65 s ... At 0.78 s the other wing stamps, lifting the other pair through 1.45 s."
 */
function marbleSentence(code: string, heading: string): LordCard {
  const side = measure(heading, 'When', 'L', PLACE.FIRST);
  const slabs = countWord(/^(\w+) square/.exec(words(heading, 'Tell'))?.[1] ?? '');
  const strikeS = named(heading, 'Strike', 'duration_s');
  // "Four strike body keys: first stamp at 0.00 s, pivot at 0.65 s, second stamp at 0.78 s and wing
  // retraction at 1.45 s".
  const firstOff = measure(heading, 'Keys', 's', PLACE.SECOND);
  const secondOn = measure(heading, 'Keys', 's', PLACE.THIRD);
  /** The bearing, from the checkerboard's middle, of the corner between slab `i` and the one before it, turned by the layout. */
  const cornerAt = (turn: number, i: number): number => gateAngle() + turn + (i * TURN) / slabs;
  /**
   * The checkerboard's middle. PICK (l.697 "around a legal interior point near the locked rider bearing"
   * names no point): the rider's own point, drawn in along his bearing from the arena's middle as far as
   * "No part of a slab crosses the rim" asks: until the four outer corners of the board stand inside the wall.
   */
  const middle = (c: CardCtx, turn: number): Vec => {
    const ring = c.fight.ring!;
    const p = c.state.rider.pos;
    const out = dist(p, ring);
    if (out <= 0) return { x: ring.x, y: ring.y };
    const u = unitOf(bearing(ring, p));
    let most = out;
    for (let i = 0; i < slabs; i++) {
      // An outer corner of the board lies a slab's whole diagonal from its middle, on a slab's own bearing.
      const corner = along({ x: 0, y: 0 }, cornerAt(turn, i) + TURN / (slabs + slabs), Math.sqrt(side * side + side * side));
      const on = u.x * corner.x + u.y * corner.y;
      const room = ring.r * ring.r - (corner.x * corner.x + corner.y * corner.y) + on * on;
      most = Math.min(most, room > 0 ? Math.sqrt(room) - on : 0);
    }
    return along(ring, bearing(ring, p), Math.max(0, most));
  };
  /**
   * The four slabs of a layout, each the whole square the card states (l.697 "four adjacent 2.25 L square
   * slabs"), as the contract's box (CONTRACT 3, H1; a hazard's shape is any shape of the contract): from the
   * board's middle it runs a side along the line between it and the slab before it, and lies a side wide
   * on the side of the slab after it. Its four corners are the board's middle, the ends of its two edges on
   * the layout's lines and an outer corner of the board (`middle` keeps those inside the wall). The stand-in
   * it had while the contract held no rectangle, the circle inside the square, left the board's middle and
   * every slab's corners harmless (O526).
   */
  const board = (c: CardCtx, turn: number): BoxShape[] => {
    const at = middle(c, turn);
    const shapes: BoxShape[] = [];
    for (let i = 0; i < slabs; i++) {
      const edge = cornerAt(turn, i);
      shapes.push(laneBox(along(at, edge + TURN / slabs, side / 2), edge, side, side));
    }
    return shapes;
  };
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      // "Pick a legal gate-aligned or diagonal layout": the gate-aligned first, then the diagonal, the first
      // that leaves room to answer outside all four ("keep a verified exterior route").
      const turns = [0, TURN / (slabs + slabs)];
      const at = firstLegal(c, strikeAt, turns.map((turn) => board(c, turn)));
      const of = c.ctx.ticks(strikeS);
      // PICK (l.697 "Opposite corners pair by beat" names no pair as the first): the pair that holds the
      // first slab met from the gate line going clockwise, a slab that lies on the line counted first: the
      // first laid of the gate-aligned layout, the last laid of the diagonal one.
      const lead = at === 0 ? 0 : slabs - 1;
      board(c, turns[at]!).forEach((shape, i) => {
        const h = lay(c, this, shape, strikeAt, of);
        const first = (i - lead + slabs) % (slabs / 2) === 0;
        h.own['part'] = first ? 'first' : 'second';
        // "one bar for the first opposite pair, two slotted bars for the second" (l.698): the beat the slab
        // strikes on, for the picture (the contract's Hazard.strikeBeat, row O2229), written once, here.
        h.strikeBeat = first ? FIRST_BEAT : SECOND_BEAT;
      });
      return of;
    },
    strike(c, t) {
      for (const h of parts(c, 'first')) {
        if (t >= c.ctx.ticks(firstOff)) spend(c, h);
        else h.phase = 'live';
      }
      if (t >= c.ctx.ticks(secondOn)) for (const h of parts(c, 'second')) h.phase = 'live';
    },
  };
}

/**
 * R5 The Three Edicts (l.708 to l.715): "Mark three sides of an equilateral triangle centered in the arena,
 * with vertices at radius 4.8 L. Align a vertex with the locked rider bearing, or with the gate if the rider
 * is at center. Number sides clockwise from that vertex ... Three 0.85 L Bolt line segments ... S1, 0.00 to
 * 0.25 s: ... side one lights; S2, 0.25 to 0.45 s: ... no side active; S3, 0.45 to 0.90 s: ... side two
 * lights, then it goes harmless at 0.70 s; S4, 0.90 to 1.20 s: ... side three lights, harmless after 1.15 s.
 * Live sides end at their vertices, not past them."
 */
function threeEdicts(code: string, heading: string): LordCard {
  const vertexR = named(heading, 'When', 'radius_L');
  const sides = countWord(/^(\w+) /.exec(words(heading, 'Tell'))?.[1] ?? '');
  const wide = measure(heading, 'Tell', 'L', PLACE.FIRST);
  const strikeS = named(heading, 'Strike', 'duration_s');
  // The Strike's times in their order: the strike, S1's end, S2's end, S3's end, side two's cutoff, S4's end,
  // side three's cutoff. Each side lights when its beat starts and is harmless at its cutoff.
  const spans: [number, number][] = [
    [0, measure(heading, 'Strike', 's', PLACE.SECOND)],
    [measure(heading, 'Strike', 's', PLACE.THIRD), measure(heading, 'Strike', 's', PLACE.FIFTH)],
    [measure(heading, 'Strike', 's', PLACE.FOURTH), measure(heading, 'Strike', 's', SEVENTH)],
  ];
  if (spans.length !== sides) throw new Error(`${code}: ${sides} sides and ${spans.length} beats`);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const p = c.state.rider.pos;
      const first = dist(p, ring) > 0 ? bearing(ring, p) : gateAngle();
      const of = c.ctx.ticks(strikeS);
      for (let i = 0; i < sides; i++) {
        // Clockwise on the screen is the state's growing angle. A lane's round ends lie inside its length
        // (geometry.ts): a side ends at its vertices, not past them.
        const from = along(ring, first + (i * TURN) / sides, vertexR);
        const to = along(ring, first + ((i + 1) * TURN) / sides, vertexR);
        // "Tell: Three 0.85 L Bolt line segments" (l.709): each side's rectangle is its mark (frame.ts, layLane).
        layLane(c, this, 'boltLine', from, bearing(from, to), dist(from, to), wide, strikeAt, of).own['side'] = i;
      }
      return of;
    },
    strike(c, t) {
      for (const h of laid(c)) {
        const span = spans[h.own['side'] as number]!;
        if (t >= c.ctx.ticks(span[1])) spend(c, h);
        else if (t >= c.ctx.ticks(span[0])) h.phase = 'live';
      }
    },
  };
}

/** A part of a sector about the arena's middle, between two radii. */
function sectorOf(c: CardCtx, axis: number, full: number, from: number, to: number): Shape {
  const ring = c.fight.ring!;
  return { kind: 'sector', x: ring.x, y: ring.y, rInner: from, rOuter: to, dir: axis, halfAngle: full / 2 };
}

/**
 * R6 First Light (l.719 to l.726): "Use the fixed arena center and its floor inlay as the source ... Align a
 * four-sector fan along one of the four fixed arena axes ...: the one nearest the bearing from the arena's
 * centre to the rider when the tell starts that still passes the room-to-answer check ... the centre line of
 * the first pair ... Four alternating sectors, each 90 degrees from center to rim ... The later pair is a
 * preview (`mark_state` = `preview`) until the first pair has struck ... so it does not close floor on the
 * first beat ... The first gaps, the floor under that preview, are the way out of the first beat ... Leave a
 * refuge of radius 1.5 L at the center ... S1, 0.00 to 0.12 s: ... the first sectors sweep from the refuge at
 * the inlay; S2, 0.12 to 0.35 s: first fronts reach the rim and go out; S3, 0.35 to 2.35 s: ... spent sectors
 * unfill ...; S4, 2.35 to 2.70 s: opposite wing stamps and the second sectors sweep out. The 2.00 s handover
 * is fully harmless. Before locking the initial tell, take the longer of 2.00 s and the longest legal
 * side-step at starting speed plus the read margin. Check from every point in the first safe pair, including
 * the rim. If longer than 2.00 s, extend S3, delay S4".
 */
function firstLight(code: string, heading: string): LordCard {
  const full = rad(measure(heading, 'When', 'degree', PLACE.FIRST));
  const refugeR = named(heading, 'When', 'radius_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  // The Strike's times in their order: the least strike, S1's end, S2's end, S3's end, S4's end, the handover.
  const firstOff = measure(heading, 'Strike', 's', PLACE.THIRD);
  const secondOn = measure(heading, 'Strike', 's', PLACE.FOURTH);
  const handoverS = measure(heading, 'Strike', 's', PLACE.SIXTH);
  /** The two sectors of a pair on an axis, from the refuge's edge to the wall. */
  const pair = (c: CardCtx, axis: number): Shape[] => [axis, axis + TURN / 2].map((a) => sectorOf(c, a, full, refugeR, c.fight.ring!.r));
  /** A front that sweeps a sector out from the refuge in a span of the strike. */
  const sweep = (c: CardCtx, h: Hazard, done: number): void => {
    const ring = c.fight.ring!;
    h.phase = 'live';
    // PICK (l.722 "the first sectors sweep from the refuge ... first fronts reach the rim and go out ...
    // spent sectors unfill" names no depth of a front): the floor a front has swept stays live behind it
    // until the front goes out at the wall, when the whole sector is spent.
    h.shape = sectorOf(c, h.own['axis'] as number, full, refugeR, refugeR + (ring.r - refugeR) * done);
  };
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const tick = c.state.clock.tick;
      const one = c.ctx.ticks(firstOff);
      const two = c.ctx.ticks(strikeS - secondOn);
      // PICK (l.722 "the longest legal side-step at starting speed plus the read margin. Check from every
      // point in the first safe pair, including the rim" gives no way to find it): the longest is from the
      // centre line of a later sector at the wall, square to the sector's nearer edge, to boss_safe_gap_L / 2
      // past that edge (l.30), at knight_ride_speed_L_s, plus boss_reach_margin_s.
      const sideStep = (ring.r - c.kit.riderBodyR) * Math.abs(unitOf(full / 2).y) + c.kit.safeGapL / 2;
      const hand = c.ctx.ticks(Math.max(handoverS, sideStep / c.kit.rideLs + c.kit.reachMarginS));
      const of = one + hand + two;
      // The room to answer the first beat is taken against the first pair alone: the later pair is no mark
      // yet and its floor is the way out (l.719). The frame's own check after this reads the same marks.
      const order = axesByRider(c).map(axisAt);
      const tellS = tellSeconds(c, strikeAt);
      const kept = heldMarks(c).map((h) => h.shape);
      const fit = order.findIndex((axis) => wayOut(c, [...pair(c, axis), ...kept], tellS));
      const axis = order[Math.max(0, fit)]!;
      c.own.mem['axis'] = axis;
      c.own.mem['second'] = of - two;
      for (const a of [axis, axis + TURN / 2]) {
        const h = lay(c, this, sectorOf(c, a, full, refugeR, ring.r), strikeAt, one);
        h.own['part'] = 'first';
        h.own['axis'] = a;
        // "Pair one has one set of moving ticks. Pair two has two sets of hollow ticks" (l.720): the beat the
        // sector strikes on, for the picture (the contract's Hazard.strikeBeat), written once, here.
        h.strikeBeat = FIRST_BEAT;
      }
      // The later pair, shown and no mark yet: the contract's preview (contract 3, H7, `HazardMark.preview`:
      // "shown as an outline only and cannot hurt yet ...; its owner clears the key when the fill starts"),
      // as the built Sky-lord's second lane is (src/sim/boss/skylord.ts). Each stands in its tell from this
      // tick, its fill to start when the first pair has struck (`tellAt`) and its blow at the handover's end.
      // "so it does not close floor on the first beat" (l.719): the frame's way-out check leaves a preview
      // out, and its beats say 'preview' for it now and 'tell' when its fill starts (frame.ts, beats.ts).
      // PICK (l.720 "Four Cone marks in two opposite pairs"): the footprint's family is the contract's `cone`.
      // None when no axis fits: the frame takes the fallback then.
      if (fit >= 0) {
        for (const a of [axis + QUARTER, axis - QUARTER]) {
          const shape = sectorOf(c, a, full, refugeR, ring.r);
          const h = lay(c, this, shape, strikeAt + of - two, two);
          h.own['part'] = 'second';
          h.own['axis'] = a;
          h.strikeBeat = SECOND_BEAT;
          h.tellAt = strikeAt + one;
          h.mark = { kind: 'cone', shape: { ...shape }, from: tick, preview: true };
        }
      }
      return of;
    },
    strike(c, t, of) {
      const one = c.ctx.ticks(firstOff);
      const second = c.own.mem['second'] as number;
      if (t < one) {
        for (const h of parts(c, 'first')) sweep(c, h, (t + 1) / one);
        return;
      }
      if (t === one) {
        // "handover is fully harmless" (l.722): it begins (contract 3, V3).
        say(c, 'handover');
        for (const h of parts(c, 'first')) spend(c, h);
        // "the first pair has struck": the later pair's fill begins, warned through the whole handover:
        // the preview's key is cleared ("its owner clears the key when the fill starts", types.ts).
        // "Crushing once" (l.722): the frame ended it with its fellows where a first sector landed.
        // PICK (l.722 "the second sectors sweep out" names no case; l.722 "Crushing once"; l.726 "Nothing at
        // the end of the attack can hit a full-health knight twice"): after a hit of the first pair the
        // later pair is not on the floor at all: the cast is one hit (the contract's group), the frame
        // spends the later pair with the first, and the second sweep then has no mark and no fill. To undo:
        // lay the later pair under a number of its own, as a mark that harms nothing, where the first landed.
        for (const h of parts(c, 'second')) if (h.mark) delete h.mark.preview;
      }
      if (t >= second) for (const h of parts(c, 'second')) sweep(c, h, (t - second + 1) / (of - second));
    },
  };
}

/**
 * R7 Hinge Line (l.730 to l.737): "From the inlaid hinge closest to the rider lock a 0.7 L wide, 4.4 L line
 * along the nearest legal cardinal. Clip at rim; leave at least one clear side ... a 0.60 L deep front runs at
 * 4.4 L per 0.94 s. At a rim stop, end on arrival without slowing."
 */
function hingeLine(code: string, heading: string, inlayR: number): LordCard {
  const wide = measure(heading, 'When', 'L', PLACE.FIRST);
  const long = measure(heading, 'When', 'L', PLACE.SECOND);
  const depth = named(heading, 'Strike', 'deep_L');
  // "at 4.4 L per 0.94 s": the Strike's second length (its first is the front's depth) in its third time (its
  // first is the longest strike and its second the onset).
  const paceL = measure(heading, 'Strike', 'L', PLACE.SECOND);
  const paceS = measure(heading, 'Strike', 's', PLACE.THIRD);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const p = c.state.rider.pos;
      // PICK (l.730 "the inlaid hinge closest to the rider": no line of the plan says where the inlay's
      // hinges are): the eight points where the four fixed arena axes (l.719) cross the inlay's circle, the
      // radius R8 names as the inlay's ("From the inlay lock two opposing ... sectors from radius 2.1", l.741);
      // of two as near, the first from the gate going clockwise.
      let hinge = along(ring, gateAngle(), inlayR);
      for (let i = 1; i < AXES.length + AXES.length; i++) {
        const q = along(ring, axisAt(i), inlayR);
        if (dist(q, p) < dist(hinge, p) - EDGE) hinge = q;
      }
      // "along the nearest legal cardinal": the four ways of the gate line and the line across it, the
      // nearest to the way from the hinge to the rider first (his own locked aim when the rider stands on
      // the hinge), a tie to the gate's way, then clockwise; the first that leaves room to answer with the
      // mark kept from the card before (l.33).
      const toward = dist(p, hinge) > 0 ? bearing(hinge, p) : c.own.aim;
      const ways = [0, 1, 2, 3].map((i) => gateAngle() + i * QUARTER);
      ways.sort((a, b) => {
        const d = Math.abs(wrap(a - toward)) - Math.abs(wrap(b - toward));
        return Math.abs(d) <= EDGE ? 0 : d;
      });
      // "Clip at rim".
      const lines = ways.map((aim) => ({ aim, length: Math.min(long, toWall(ring, hinge, aim)) }));
      const line = lines[firstLegal(c, strikeAt, lines.map((l) => [lane(hinge, l.aim, l.length, wide)]))]!;
      c.own.mem['x'] = hinge.x;
      c.own.mem['y'] = hinge.y;
      c.own.mem['aim'] = line.aim;
      c.own.mem['length'] = line.length;
      const of = Math.max(1, c.ctx.ticks((line.length * paceS) / paceL));
      // "Tell: ... Rectangular tip runs along the Bolt line" (l.731): its rectangle is its mark (frame.ts, layLane).
      layLane(c, this, 'boltLine', hinge, line.aim, line.length, wide, strikeAt, of);
      return of;
    },
    strike(c, t, of) {
      const h = laid(c)[0];
      if (!h) return;
      const length = c.own.mem['length'] as number;
      h.phase = 'live';
      h.shape = head({ x: c.own.mem['x'] as number, y: c.own.mem['y'] as number }, c.own.mem['aim'] as number, length, wide, depth, (length * (t + 1)) / of);
    },
  };
}

/**
 * R8 A Terrace Apart (l.741 to l.748): "From the inlay lock two opposing 75-degree sectors from radius 2.1 to
 * 7.8 L, on the fixed arena axis chosen as R6 chooses it ...; the axis is the centre line of the two sectors.
 * The dotted sector, the one that lingers into R7, is the one on the rider's side at the lock; if the rider
 * stands inside 2.1 L of the centre it is the sector nearer the gate, or, on the axis across the gate line,
 * the one first met going clockwise from the gate ... At 0.00 s both wing tips hit and the full sectors go
 * live together ... At 1.45 s it lifts the undotted wing and that sector drops away. The dotted sector stays
 * live for another 1.24 s if followed by R7 ... Same one-hit cap".
 */
function terraceApart(code: string, heading: string): LordCard {
  // "stays live for another 1.24 s if followed by R7": the follow-up's code is the Strike's own word.
  const followUp = /if followed by (\w+)/.exec(words(heading, 'Strike'))?.[1];
  if (!followUp) throw new Error(`${code}'s Strike names no follow-up for its sector that lingers`);
  const full = rad(measure(heading, 'When', 'degree', PLACE.FIRST));
  const reach = named(heading, 'When', 'to_L');
  const inner = measure(heading, 'When', 'L', PLACE.SECOND);
  const strikeS = named(heading, 'Strike', 'duration_s');
  const holdS = measure(heading, 'Strike', 's', PLACE.FOURTH);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const p = c.state.rider.pos;
      const order = axesByRider(c).map(axisAt);
      const axis = order[firstLegal(c, strikeAt, order.map((a) => [a, a + TURN / 2].map((way) => sectorOf(c, way, full, inner, reach))))]!;
      const ways = [axis, axis + TURN / 2];
      let dotted: number;
      if (dist(p, ring) >= inner) {
        // "the one on the rider's side at the lock".
        const toward = bearing(ring, p);
        dotted = Math.abs(wrap(ways[0]! - toward)) <= Math.abs(wrap(ways[1]! - toward)) ? 0 : 1;
      } else {
        // "the sector nearer the gate, or, on the axis across the gate line, the one first met going
        // clockwise from the gate" (a growing angle turns clockwise on the screen).
        const off = ways.map((way) => wrap(way - gateAngle()));
        const d = Math.abs(off[0]!) - Math.abs(off[1]!);
        if (Math.abs(d) <= EDGE) dotted = off[0]! > 0 ? 0 : 1;
        else dotted = d < 0 ? 0 : 1;
      }
      const of = c.ctx.ticks(strikeS);
      ways.forEach((way, i) => {
        lay(c, this, sectorOf(c, way, full, inner, reach), strikeAt, of).own['dotted'] = i === dotted;
      });
      return of;
    },
    strike(c, t, of) {
      for (const h of laid(c)) h.phase = 'live';
      // The strike's last tick: the dotted sector is kept, live, under the card's one hit (the frame's hold).
      if (t !== of - 1 || followedBy(c) !== followUp) return;
      const until = c.state.clock.tick + 1 + c.ctx.ticks(holdS);
      for (const h of laid(c)) if (h.own['dotted'] === true) hold(c, h, until);
    },
  };
}

export function archon(_ctx: Ctx, section: LordSection, _kit: LordKit): Lord {
  const h = section.cardHeading;
  // The inlay's circle: R8's sectors start on it (l.741 "From the inlay ... from radius 2.1"), and R7's
  // hinges are picked on it.
  const inlayR = measure(h['R8']!, 'When', 'L', PLACE.SECOND);
  return {
    section,
    helpers: null,
    cards: {
      R1: justiciarPoint('R1', h['R1']!),
      R2: divideTheTerrace('R2', h['R2']!),
      R3: processionOfBlades('R3', h['R3']!),
      R4: marbleSentence('R4', h['R4']!),
      R5: threeEdicts('R5', h['R5']!),
      R6: firstLight('R6', h['R6']!),
      R7: hingeLine('R7', h['R7']!, inlayR),
      R8: terraceApart('R8', h['R8']!),
    },
  };
}
