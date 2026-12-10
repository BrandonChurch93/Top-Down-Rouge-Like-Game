// The Drowned Baron, the lord of Blighted Mire (game-plan/ENEMIES-lords.md l.205 to l.281): his six cards.
// B1 Anchor Fall is a stamp ahead of his boot; B2 Bog Gates a ring of muck that closes on the arena's middle
// with one wedge left dry; B3 Mire Breath two geysers, near then far; B4 Undertow Mooring two curved wakes
// from his flukes; B5 The Toll Returns a wake out from the drain seal and back, with a dry notch; B6 Empty
// Basin a T of gutters from the seal. He calls no helpers ("Helpers: None", l.213).
// His order (I: B1, B3, B1. II: B4, B3, B2. III: B6, B3, B5), his fallback (B3), his signature (B5), his mount
// and the land he opens are read from his section of the plan (numbers.ts, lordSection). At a gate he stands
// where it caught him ("sinks him to his hips; he rises dragging it", l.211).
import { atan2, cos, hypot, sin } from '../../../core/math';
import { wholeOf } from '../../contract/index';
import type { BoxShape, Ctx, Shape, Vec } from '../../contract/index';
import { classOf, nameOf, stampCard, timesOf } from './cards';
import { answerable, endHazards, frontFoot, laid, lay, layLane, moment, printLane, spend } from './frame';
import type { CardCtx, Lord, LordCard } from './frame';
import { TURN, along, bearing, boxRound, dist, gateAngle, head, lane, rad, toWall, wrap } from './geometry';
import { PLACE, measure, named } from './numbers';
import type { LordKit, LordSection } from './numbers';

export const BARON_LAND = 3;

/** How near two angles are before they count as tied: the width of the arithmetic, no measure of the game. */
const TIE = 1e-9;
/** How finely a curved wake's meeting with the wall is sought: finenesses of the search, no measures of the game. */
const WALL_STEPS = 64;
const WALL_HALVINGS = 24;

/**
 * The four causeway directions, the nearest to the rider first (B2 l.230 "the nearest of the four causeway
 * directions to the rider ... if tied, choose the gate side").
 * PICK (the plan names the four directions nowhere; the Arena, l.210, is "a submerged causeway", and l.27 has
 * the gate line run straight up and down the screen): the gate's direction and each quarter turn from it,
 * taken from the arena's middle, where B2, B5 and B6 are centred.
 */
export function causewayAxes(c: CardCtx): number[] {
  const ring = c.fight.ring!;
  const gate = gateAngle();
  const rider = c.state.rider.pos;
  const to = dist(rider, ring) > 0 ? bearing(ring, rider) : gate;
  const off = (a: number, b: number): number => Math.abs(wrap(a - b));
  return [0, 1, 2, 3]
    .map((i) => wrap(gate + (i * TURN) / 4))
    .sort((a, b) => (Math.abs(off(a, to) - off(b, to)) > TIE ? off(a, to) - off(b, to) : off(a, gate) - off(b, gate)));
}

function base(code: string, heading: string): Pick<LordCard, 'code' | 'name' | 'cls' | 'tellS' | 'recoveryS' | 'openS' | 'call'> {
  return { code, name: nameOf(heading), cls: classOf(heading), ...timesOf(heading), call: false };
}

/** A ring of floor round a point with one wedge left out: the contract's sector, turned away from the wedge. */
function gapped(at: Vec, rInner: number, rOuter: number, gapDir: number, gap: number): Shape & { kind: 'sector' } {
  return { kind: 'sector', x: at.x, y: at.y, rInner, rOuter, dir: wrap(gapDir + TURN / 2), halfAngle: TURN / 2 - gap / 2 };
}

/**
 * B2 Bog Gates (l.228 to l.237): a wall of muck closes from radius 5.5 L to 2.0 L round the arena's middle;
 * one wedge stays clear along its whole length.
 */
function bogGates(code: string, heading: string): LordCard {
  const outer = named(heading, 'Strike', 'radius_L');
  const inner = named(heading, 'Strike', 'to_L');
  const wide = named(heading, 'Strike', 'wide_L');
  const gap = rad(named(heading, 'Tell', 'angle_deg'));
  const strikeS = named(heading, 'Strike', 'duration_s');
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      // "At lock, choose the nearest of the four causeway directions to the rider as the gap bearing."
      const dir = causewayAxes(c)[0]!;
      c.own.mem['gap'] = dir;
      // "Show the complete path between radii 5.5 L and 2.0 L."
      const h = lay(c, this, gapped(c.fight.ring!, inner, outer, dir, gap), strikeAt, of);
      // The path is PRINTED, whole, from this tick to the wall's last live tick (l.28 "Marks never track after
      // lock"; l.31 "Marks that outlast the wind-up remain as an active outline until the last damaging
      // frame"; the lead's ruling of Dec 6, 2026, 10:16 AM MT): the strike rewrites the hazard's own shape into
      // the travelling wall, and a hazard with no printed footprint is drawn from the shape that hurts, so the
      // told path left the ground the tick the wall rose (LORD 59, MEASURED). The word is the contract's of a
      // fan whose front travels inside it (T53, DANGER_MARK_KINDS): the path is a sector, the wedge left out.
      h.mark = { kind: 'cone.front', shape: { ...wholeOf(h.shape) }, from: c.state.clock.tick };
      return of;
    },
    strike(c, t, of) {
      const h = laid(c)[0];
      if (!h) return;
      // PICK (l.233 "A 0.8 L wide traveling annulus of muck advances from outer radius 5.5 L to 2.0 L"; "wall
      // collapses before entering the inner circle"): its leading, inner edge travels the whole shown path in
      // the strike's time, as a lane's head does (l.28), the wall 0.8 L deep behind that edge and no part of
      // it outside the path's start.
      const front = outer - ((outer - inner) * (t + 1)) / of;
      h.phase = 'live';
      h.shape = gapped(c.fight.ring!, front, Math.min(outer, front + wide), c.own.mem['gap'] as number, gap);
    },
  };
}

/**
 * B3 Mire Breath (l.239 to l.248): a geyser at the rider's locked point and one farther along his travel
 * line; the near one hurts first, the far one after it.
 */
function mireBreath(code: string, heading: string): LordCard {
  const r = named(heading, 'Tell', 'radius_L');
  const farL = measure(heading, 'When', 'L', PLACE.FIRST);
  const strikeS = named(heading, 'Strike', 'duration_s');
  // "S1, 0.00 to 0.25 s: fist snaps up as near mud jets and hits; S2, 0.25 to 0.40 s: near mud falls
  // harmlessly ...; S3, 0.40 to 0.52 s: ... the far ring as it jets and hits; S4 ...: the far geyser stays
  // active to cutoff" (THE SEAM OF THE DATA: the near geyser's end has no name; the far one's start is the
  // Keys' named time, "At 0.00 and 0.40 s: paired geysers").
  const nearEndS = measure(heading, 'Strike', 's', PLACE.SECOND);
  const farAtS = named(heading, 'Keys', 'time_s');
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      const ring = c.fight.ring!;
      const rider = c.state.rider;
      const near = { x: rider.pos.x, y: rider.pos.y };
      lay(c, this, { kind: 'circle', x: near.x, y: near.y, r }, strikeAt, of).own['part'] = 'near';
      // "one 2.6 L farther along the rider's current travel line. If still, use the line away from the lord."
      const moving = hypot(rider.vel.x, rider.vel.y) > 0;
      const dir = moving ? atan2(rider.vel.y, rider.vel.x) : c.own.aim;
      const far = along(near, dir, farL);
      // PICK (l.241 "Drop the second if illegal" names no test): the far ring is illegal when it does not lie
      // whole inside the wall, or when with it the two leave the rider no way out (l.30).
      if (dist(far, ring) <= ring.r - r) {
        const h = lay(c, this, { kind: 'circle', x: far.x, y: far.y, r }, strikeAt, of);
        h.own['part'] = 'far';
        if (!answerable(c, this)) spend(c, h);
      }
      return of;
    },
    strike(c, t) {
      const nearEnd = c.ctx.ticks(nearEndS);
      const farAt = c.ctx.ticks(farAtS);
      for (const h of laid(c)) {
        if (h.own['part'] === 'near') {
          if (t < nearEnd) h.phase = 'live';
          else spend(c, h);
        } else if (t >= farAt) h.phase = 'live';
      }
    },
  };
}

/** A point of a wake that leaves `at` along `aim` and turns to one side by `turn` over `over` of its length, `s` along it; and its heading there. */
function onArc(at: Vec, aim: number, side: number, turn: number, over: number, s: number): { p: Vec; dir: number } {
  // Constant curvature: the arc's radius is its length over the angle it turns through.
  const R = over / turn;
  const a = s / R;
  const forth = R * sin(a);
  const aside = side * R * (1 - cos(a));
  return { p: along(along(at, aim, forth), aim + TURN / 4, aside), dir: aim + side * a };
}

/** A straight piece of a wake: its capsule, and the line it lies along, a point and a heading. */
type Piece = { shape: Shape & { kind: 'capsule' }; at: Vec; dir: number };

/**
 * B4 Undertow Mooring (l.250 to l.259): two curved wakes from his flukes that turn away from each other, a dry
 * pocket between them; only each wake's moving front hurts.
 */
function undertowMooring(code: string, heading: string): LordCard {
  // "Lock two 1.15 L constant-curvature wake lanes starting at the flukes on the locked rider bearing: the
  // left arc changes heading by 55 degrees over 5 L and the right by 35 degrees" (THE SEAM OF THE DATA: none
  // of the four has a name).
  const wide = measure(heading, 'When', 'L', PLACE.FIRST);
  const over = measure(heading, 'When', 'L', PLACE.SECOND);
  const turns = [rad(measure(heading, 'When', 'degree', PLACE.FIRST)), rad(measure(heading, 'When', 'degree', PLACE.SECOND))];
  const depth = named(heading, 'Strike', 'deep_L');
  // "both 0.65 L deep fronts break from the flukes at 5 L per 0.90 s": the Strike's second length over its
  // third time (its first time is the longest strike and its second the launch's instant).
  const pace = measure(heading, 'Strike', 'L', PLACE.SECOND) / measure(heading, 'Strike', 's', PLACE.THIRD);
  // PICK (l.252 "constant-curvature wake lanes"; the contract's shapes hold no arc): a wake's mark is laid in
  // straight pieces, none longer than its front is deep (l.255), so that the count is the plan's own two
  // measures and no number of this file. To undo: one shape a wake once the contract holds a curved lane.
  const pieces = Math.ceil(over / depth);
  /** His left is a quarter turn back from his aim on the state's ground, his right a quarter turn on. */
  const SIDES = [-1, 1] as const;
  const turnOf = (side: number, mirror: boolean): number => turns[(side < 0) !== mirror ? 0 : 1]!;
  /** "Clip each at first rim contact": how far along a wake its middle line first meets the wall. */
  const reachOf = (c: CardCtx, at: Vec, side: number, turn: number): number => {
    const ring = c.fight.ring!;
    const out = (s: number): boolean => dist(onArc(at, c.own.aim, side, turn, over, s).p, ring) > ring.r;
    let lo = 0;
    let hi = over;
    for (let i = 1; i <= WALL_STEPS; i++) {
      const s = (over * i) / WALL_STEPS;
      if (out(s)) {
        hi = s;
        break;
      }
      lo = s;
      if (i === WALL_STEPS) return over;
    }
    for (let i = 0; i < WALL_HALVINGS; i++) {
      const mid = (lo + hi) / 2;
      if (out(mid)) hi = mid;
      else lo = mid;
    }
    return lo;
  };
  /**
   * The `i`th straight piece of a wake `length` long, and the line it lies along (a point and a heading). Its
   * round ends lie inside the wake's stated length, as a lane's do (geometry.ts, lane), at every length: a
   * wake the wall cuts shorter than it is wide is one stretch across its heading, as round as it is long and
   * as wide as the wake, and each piece is that stretch (BUILD-36 and the STAND-IN, as the short lane's is).
   */
  const pieceOf = (c: CardCtx, at: Vec, side: number, turn: number, length: number, i: number): Piece => {
    if (length < wide) {
      const dir = onArc(at, c.own.aim, side, turn, over, length / 2).dir;
      return { shape: lane(at, dir, length, wide), at, dir };
    }
    const inset = wide / 2;
    const point = (k: number): Vec => onArc(at, c.own.aim, side, turn, over, inset + ((length - inset - inset) * k) / pieces).p;
    const a = point(i);
    const b = point(i + 1);
    return { shape: { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: inset }, at: a, dir: bearing(a, b) };
  };
  /**
   * PICK (l.253 "Two curved Undertow Stampede lanes"; the contract's box is straight, types.ts BoxShape): the
   * paint of a piece (the lead's rule of Dec 3, 2026, 5:27 PM MT: the card's rectangle rides in the mark
   * as a box): the rectangle along the piece, the wake's width across, that holds the piece end to end, and
   * with it the front while the piece carries it (the front is as deep as a piece is long or deeper, and lies
   * along the wake where it is, so it reaches back out of its piece): the paint at no time shows less than
   * what hurts, and the picture cuts a live Stampede behind what hurts by itself.
   */
  const printOf = (piece: Piece, crest?: Shape & { kind: 'capsule' }): BoxShape => boxRound(piece.at, piece.dir, wide, crest ? [piece.shape, crest] : [piece.shape]);
  const place = (c: CardCtx, card: LordCard, strikeAt: number, mirror: boolean): number => {
    // PICK (l.252 "starting at the flukes on the locked rider bearing" names no point for the flukes, and
    // l.254 has him set them down before him: "Sets flukes down; sinks to hips"): both wakes leave one
    // point, the front edge of his body on the locked bearing (frame.ts, frontFoot, as B1's "planted boot"
    // is taken), and part from there. To undo: a point a fluke, once the plan or the art names where they lie.
    const at = frontFoot(c, c.own.aim);
    c.own.mem['x'] = at.x;
    c.own.mem['y'] = at.y;
    c.own.mem['mirror'] = mirror;
    const reach = SIDES.map((side) => reachOf(c, at, side, turnOf(side, mirror)));
    // "its cutoff occurs at actual length divided by pace": the strike lasts as long as the longer wake.
    const of = Math.max(1, c.ctx.ticks(Math.max(...reach) / pace));
    SIDES.forEach((side, k) => {
      const length = reach[k]!;
      const turn = turnOf(side, mirror);
      // The wake's mark, laid in straight pieces (pieceOf).
      for (let i = 0; i < pieces; i++) {
        const piece = pieceOf(c, at, side, turn, length, i);
        const h = lay(c, card, piece.shape, strikeAt, of);
        // "Tell: Two curved Undertow Stampede lanes" (l.253): the piece's rectangle is its mark, a stampede's.
        printLane(c, h, 'stampede', printOf(piece));
        h.own['side'] = side;
        h.own['piece'] = i;
        h.own['travel'] = length;
      }
    });
    return of;
  };
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      // "Mirror if needed" (l.252; l.30 "Try the card's legal placement, then mirror"): the plan's own sides
      // first, then the two turns changed over; when neither leaves a way out the frame takes the fallback.
      let of = place(c, this, strikeAt, false);
      if (answerable(c, this)) return of;
      endHazards(c);
      of = place(c, this, strikeAt, true);
      if (answerable(c, this)) return of;
      endHazards(c);
      return place(c, this, strikeAt, false);
    },
    // "Wind-up: Sets flukes down; sinks to hips" and "Strike: ... Flukes rise; shoulders surface": the card's
    // two moments (contract 3, V3), the first when the tell stands, the second on the strike's first tick.
    told(c) {
      moment(c.ctx, c.body, 'bodySinks');
    },
    strike(c, t) {
      if (t === 0) moment(c.ctx, c.body, 'bodyRises');
      const at = { x: c.own.mem['x'] as number, y: c.own.mem['y'] as number };
      const mirror = c.own.mem['mirror'] === true;
      const stride = pace / c.ctx.data.stepHz;
      const front = stride * (t + 1);
      for (const h of laid(c)) {
        const side = h.own['side'] as number;
        const piece = h.own['piece'] as number;
        const travel = h.own['travel'] as number;
        // A clipped wake "ends on arrival"; a piece the front has left is spent, a piece ahead of it stays
        // a warning, and the piece it is in carries the front.
        if (front - stride >= travel || front > (travel * (piece + 1)) / pieces) {
          const last = piece === pieces - 1 && front - stride < travel;
          if (!last) {
            spend(c, h);
            continue;
          }
        } else if (front <= (travel * piece) / pieces) continue;
        const f = Math.min(front, travel);
        const deep = Math.min(depth, f);
        const turn = turnOf(side, mirror);
        const back = onArc(at, c.own.aim, side, turn, over, f - deep);
        const mid = onArc(at, c.own.aim, side, turn, over, f - deep / 2);
        h.phase = 'live';
        // The front is a straight piece of the wake where it is: its bend over 0.65 L is less than the
        // rounding of a capsule's corners.
        const crest = head(back.p, mid.dir, deep, wide, deep, deep);
        h.shape = crest;
        if (h.mark) h.mark.shape = printOf(pieceOf(c, at, side, turn, travel, piece), crest);
      }
    },
  };
}

/**
 * B5 The Toll Returns (l.261 to l.270): a wake out from the drain seal to radius 3.0 L, a harmless drop, then
 * a crest of the same depth back in; one notch stays dry both times.
 */
function tollReturns(code: string, heading: string): LordCard {
  const reach = named(heading, 'Strike', 'radius_L');
  const depth = named(heading, 'Strike', 'deep_L');
  const notch = rad(named(heading, 'When', 'angle_deg'));
  const from = named(heading, 'When', 'from_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  // "S1 at 0.00 s: ... ending at radius 3.0 L at 0.35 s. S2, 0.35 to 0.62 s: ... the surface drops harmlessly.
  // S3 at 0.62 s: ... an equally deep crest starts inward" (THE SEAM OF THE DATA: neither time has a name;
  // they are the Strike's third and fourth times in the plan's words).
  const outEndS = measure(heading, 'Strike', 's', PLACE.THIRD);
  const backAtS = measure(heading, 'Strike', 's', PLACE.FOURTH);
  const whole = (c: CardCtx, dir: number): Shape => gapped(c.fight.ring!, 0, reach, dir, notch);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      // "Keep a 75-degree notch dry from seal to outside, selecting the nearest legal axis" (l.263. PICK: the axes
      // are B2's four causeway directions, the nearest to the rider tried first; legal is l.30's way out).
      const axes = causewayAxes(c);
      for (const dir of [...axes, axes[0]!]) {
        endHazards(c);
        c.own.mem['notch'] = dir;
        // The zone is PRINTED, whole, from this tick to the crest's last live tick, as B2's path is (l.28,
        // l.31; the lead's ruling of Dec 6, 2026, 10:16 AM MT): the wake out and the crest back are the front
        // that hurts inside it, the drop between them a warning again (the strike below).
        const h = lay(c, this, whole(c, dir), strikeAt, of);
        h.mark = { kind: 'cone.front', shape: { ...wholeOf(h.shape) }, from: c.state.clock.tick };
        if (answerable(c, this)) break;
      }
      return of;
    },
    // "the notch counts as the way out only from 1.75 L from the seal outward" (LR471 (11) point 10).
    refuge: (c, p) => dist(p, c.fight.ring!) >= from,
    strike(c, t, of) {
      const h = laid(c)[0];
      if (!h) return;
      const dir = c.own.mem['notch'] as number;
      const outEnd = c.ctx.ticks(outEndS);
      const backAt = c.ctx.ticks(backAtS);
      if (t < outEnd) {
        const front = (reach * (t + 1)) / outEnd;
        h.phase = 'live';
        h.shape = gapped(c.fight.ring!, Math.max(0, front - depth), front, dir, notch);
      } else if (t < backAt) {
        // The drop between the two beats hurts nobody; the mark stands whole for the crest to come.
        h.phase = 'tell';
        h.shape = whole(c, dir);
      } else {
        const front = reach - (reach * (t - backAt + 1)) / Math.max(1, of - backAt);
        h.phase = 'live';
        h.shape = gapped(c.fight.ring!, Math.max(0, front), Math.min(reach, front + depth), dir, notch);
      }
    },
  };
}

/**
 * B6 Empty Basin (l.272 to l.281): a T of gutters from the drain seal, a stem and a crossbar at its far end;
 * the whole T upwells at once and stays live to the strike's end.
 */
function emptyBasin(code: string, heading: string): LordCard {
  // "One 1.0 L wide stem extends up to 5 L along the nearest legal floor axis; a 1.0 L crossbar, centred on
  // the stem's far end, spans up to 3 L on either side of it" (THE SEAM OF THE DATA: the stem's width alone
  // has a name).
  const stemWide = named(heading, 'When', 'wide_L');
  const stemLong = measure(heading, 'When', 'L', PLACE.SECOND);
  const barWide = measure(heading, 'When', 'L', PLACE.THIRD);
  const span = measure(heading, 'When', 'L', PLACE.FOURTH);
  const strikeS = named(heading, 'Strike', 'duration_s');
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      const ring = c.fight.ring!;
      // PICK (l.274 "the nearest legal floor axis" names neither the axes nor nearest to what): B2's four causeway
      // directions, the nearest to the rider tried first; legal is l.30's way out.
      const axes = causewayAxes(c);
      for (const dir of [...axes, axes[0]!]) {
        endHazards(c);
        // "Clip at the rim."
        const long = Math.min(stemLong, toWall(ring, ring, dir));
        const end = along(ring, dir, long);
        const across = dir + TURN / 4;
        const back = Math.min(span, toWall(ring, end, across + TURN / 2));
        const forth = Math.min(span, toWall(ring, end, across));
        // "Tell: Three joined Bolt segments forming a T" (l.275): the stem's rectangle is its mark and each
        // arm's the rectangle that holds it, a bolt line's; the two arms' together are the crossbar's own.
        layLane(c, this, 'boltLine', ring, dir, long, stemWide, strikeAt, of).own['part'] = 'stem';
        // "Three joined Bolt segments forming a T" (l.275), "then branch both ways": the crossbar is laid as
        // its two arms, parted where the stem meets it. Their two capsules share that point and the bar's
        // width, so together they cover the one crossbar of l.274 and no more.
        const bar = lane(along(end, across, -back), across, back + forth, barWide);
        const run = dist({ x: bar.x0, y: bar.y0 }, { x: bar.x1, y: bar.y1 });
        const join = along({ x: bar.x0, y: bar.y0 }, across, Math.min(run, Math.max(0, back - barWide / 2)));
        const arms = [['back', bar.x0, bar.y0, join.x, join.y], ['forth', join.x, join.y, bar.x1, bar.y1]] as const;
        for (const [name, x0, y0, x1, y1] of arms) {
          const arm: Shape & { kind: 'capsule' } = { kind: 'capsule', x0, y0, x1, y1, r: bar.r };
          const h = lay(c, this, arm, strikeAt, of);
          printLane(c, h, 'boltLine', boxRound(end, across, barWide, [arm]));
          h.own['part'] = name;
        }
        if (answerable(c, this)) break;
      }
      return of;
    },
    strike(c) {
      // "At 0.00 s the whole marked T upwells and remains live to 1.20 s."
      for (const h of laid(c)) h.phase = 'live';
    },
  };
}

export function baron(_ctx: Ctx, section: LordSection, _kit: LordKit): Lord {
  const h = section.cardHeading;
  const b1 = h['B1']!;
  const within = named(b1, 'When', 'within_L');
  // "Locks impact 1.9 L ahead of his planted boot along the rider direction" (THE SEAM OF THE DATA: the
  // length has no name; it is When's second).
  const ahead = measure(b1, 'When', 'L', PLACE.SECOND);
  return {
    section,
    helpers: null,
    cards: {
      B1: {
        // "Heavy at 0.18 s": the flukes strike at the Keys' named instant and at no other.
        ...stampCard('B1', b1, named(b1, 'Keys', 'time_s'), named(b1, 'Strike', 'duration_s'), (c) => {
          // PICK (B1 l.219 "his planted boot" names no point): his front foot, as V1's fan takes it (l.66; frame.ts,
          // frontFoot).
          const at = along(frontFoot(c, c.own.aim), c.own.aim, ahead);
          return [{ kind: 'circle', x: at.x, y: at.y, r: named(b1, 'Tell', 'radius_L') }];
        }),
        // "Rider within 3.0 L", from the middle of his body, as V1 takes its range (cards.ts, fanCard).
        ready: (c) => dist(c.state.rider.pos, c.body.pos) <= within,
      },
      B2: bogGates('B2', h['B2']!),
      B3: mireBreath('B3', h['B3']!),
      B4: undertowMooring('B4', h['B4']!),
      B5: tollReturns('B5', h['B5']!),
      B6: emptyBasin('B6', h['B6']!),
    },
  };
}
