// Pharaoh of Dust, the lord of the Scorched Wastes (game-plan/ENEMIES-lords.md l.283 to l.370): D1 to D7. He
// calls no helpers ("None. D4 is the pillars' sand jaw, not a scarab call", l.291). His two stones aim beams
// down lanes (D1, D5, D7), a sand bank crosses the court (D2), he goes under the sand and comes up beneath
// his crown (D3), and sand falls in disks (D4, D6), one of which D6 leaves live for D4 (l.33, l.356).
// No number of the game is typed here: every time, length and angle is a measure of his cards in the data,
// by its name where the data names it and by its place in the card's field where it does not (numbers.ts,
// THE SEAM OF THE DATA).
import { atan2, cos, hypot, sin } from '../../../core/math';
import { firstHit, solidGap, solidNormal, solidsOf } from '../../contract/index';
import type { BoxShape, Ctx, Hazard, Shape, Vec } from '../../contract/index';
import { classOf, nameOf, timesOf } from './cards';
import { FIRST_BEAT, SECOND_BEAT, answerable, blocks, followedBy, hold, laid, lay, layLane, moment, printLane, ridesOn, sinkProps, spend, wayOut } from './frame';
import type { CardCtx, Lord, LordCard } from './frame';
import { TURN, along, dist, gateAngle, head, lane, laneBox, rad, unitOf } from './geometry';
import { PLACE, measure, named, words } from './numbers';
import type { LordKit, LordSection } from './numbers';

export const PHARAOH_LAND = 4;

/** The width of the arithmetic: a line that only touches the wall crosses nothing. No measure of the game. */
const EDGE = 1e-9;
/** The tries of D7's search for its point, and the steps of each to a corner. A fineness of the search, no measure of the game. */
const POINT_TRIES = 8;
/** The places D7's route tries on its first corridor's middle line. A fineness of the search, no measure of the game. */
const ROUTE_TRIES = 8;

function base(code: string, heading: string): Pick<LordCard, 'code' | 'name' | 'cls' | 'tellS' | 'recoveryS' | 'openS' | 'call'> {
  return { code, name: nameOf(heading), cls: classOf(heading), ...timesOf(heading), call: false };
}

/** The mark of a card by the part its hazard was laid as. */
function part(c: CardCtx, name: string): Hazard[] {
  return laid(c).filter((h) => h.own['part'] === name);
}

/**
 * "Clip lines at the rim" (D1, D5, D7): the stretch of a line that lies inside the ring's wall, as distances
 * along `aim` from `from` (a point inside the wall or outside it), no nearer than `least` and no farther than
 * `most`; null when the line has no such stretch.
 */
function clip(ring: { x: number; y: number; r: number }, from: Vec, aim: number, least: number, most: number): { start: number; end: number } | null {
  const u = unitOf(aim);
  const ox = from.x - ring.x;
  const oy = from.y - ring.y;
  const b = ox * u.x + oy * u.y;
  const disc = b * b - (ox * ox + oy * oy - ring.r * ring.r);
  if (disc <= 0) return null;
  const root = Math.sqrt(disc);
  const start = Math.max(least, -b - root);
  const end = Math.min(most, -b + root);
  return end - start > EDGE ? { start, end } : null;
}

/**
 * A beam along a line: what is told and hurts (the STAND-IN of the lead's rule of Dec 3, 2026, 5:27 PM MT: the
 * capsule inside the beam's rectangle, geometry.ts `lane`) and the rectangle itself, the paint's.
 */
type Beam = { shape: Shape; box: BoxShape };

/** A beam's lane along a line, clipped at the rim; null when none of it is inside. */
function beam(c: CardCtx, from: Vec, aim: number, least: number, most: number, wide: number): Beam | null {
  const cut = clip(c.fight.ring!, from, aim, least, most);
  if (!cut) return null;
  const at = along(from, aim, cut.start);
  return { shape: lane(at, aim, cut.end - cut.start, wide), box: laneBox(at, aim, cut.end - cut.start, wide) };
}

/** Lay a beam as a mark of a card: "Bolt lines" in the Tell of each of his cards of beams (D1 l.298, D5 l.342, D7 l.364). */
function layBeam(c: CardCtx, card: LordCard, b: Beam, strikeAt: number, of: number): Hazard {
  const h = lay(c, card, b.shape, strikeAt, of);
  printLane(c, h, 'boltLine', b.box);
  return h;
}

/** The whole chord of the arena along a line through a point: a beam "across the arena" (D5), clipped at the rim. */
function chord(c: CardCtx, through: Vec, aim: number, wide: number): Beam | null {
  const across = c.fight.ring!.r + c.fight.ring!.r + dist(through, c.fight.ring!);
  return beam(c, through, aim, -across, across, wide);
}

/** The way the rider travels at the lock; null when he is still. */
function travel(c: CardCtx): number | null {
  const v = c.state.rider.vel;
  return hypot(v.x, v.y) > 0 ? atan2(v.y, v.x) : null;
}

/**
 * D1 Twin Pillar Sight (l.295 to l.304): two parallel beams toward the locked rider, one from each stone, a
 * clear seam between them.
 */
function twinPillarSight(code: string, heading: string): LordCard {
  // "Two 0.8 L Bolt lines, 1.40 s ... Keep 2.1 L unfilled between inner edges (LR471 (11) point 2)" (THE SEAM
  // OF THE DATA: neither length has a name; they are the Tell's first and second).
  const wide = measure(heading, 'Tell', 'L', PLACE.FIRST);
  const seam = measure(heading, 'Tell', 'L', PLACE.SECOND);
  const long = named(heading, 'Strike', 'long_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  // "At 0.22 s, two fixed parallel floor beams light and stay live to cutoff".
  const lightS = named(heading, 'Keys', 'time_s');
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      // "Anchor two parallel lines extending toward the locked rider bearing, one from each pillar."
      // PICK (the card names no place of the two stones): each line begins abreast of his body's middle, to
      // his left and his right, so far out that the stated seam lies between the two lines' inner edges, his
      // locked aim down the seam's middle.
      for (const side of [-1, 1]) {
        const from = along(c.body.pos, c.own.aim + (side * TURN) / 4, seam / 2 + wide / 2);
        // "up to 7 L long, clipped at the rim".
        const mark = beam(c, from, c.own.aim, 0, long, wide);
        if (mark) layBeam(c, this, mark, strikeAt, of);
      }
      return of;
    },
    strike(c, t) {
      if (t < c.ctx.ticks(lightS)) return;
      for (const h of laid(c)) h.phase = 'live';
    },
  };
}

/**
 * D2 Sandstorm Wall (l.306 to l.315): one bank of sand from the gate or the back rim through the middle; only
 * its moving front hurts.
 */
function sandstormWall(code: string, heading: string): LordCard {
  const wide = named(heading, 'Tell', 'wide_L');
  const beyond = named(heading, 'Tell', 'to_L');
  const thick = named(heading, 'Strike', 'thick_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      const ring = c.fight.ring!;
      // "Start at the gate or back rim, whichever is farther from the rider. The bank's face is perpendicular
      // to the gate-to-back axis; its travel runs along that axis through center."
      // PICK (a rider as far from the one as from the other): the gate.
      const gate = along(ring, gateAngle(), ring.r);
      const back = along(ring, gateAngle() + TURN / 2, ring.r);
      const rider = c.state.rider.pos;
      const fromGate = dist(rider, gate) >= dist(rider, back);
      const from = fromGate ? gate : back;
      const dir = fromGate ? gateAngle() + TURN / 2 : gateAngle();
      // "Its 2.4 L wide sweep runs from the chosen rim through center to 2 L beyond it".
      const long = ring.r + beyond;
      c.own.mem['x'] = from.x;
      c.own.mem['y'] = from.y;
      c.own.mem['dir'] = dir;
      c.own.mem['long'] = long;
      // "Tell: One broad Stampede bank" (l.309): the bank's rectangle is its mark (frame.ts, layLane).
      layLane(c, this, 'stampede', from, dir, long, wide, strikeAt, of);
      return of;
    },
    strike(c, t, of) {
      const h = laid(c)[0];
      if (!h) return;
      const from = { x: c.own.mem['x'] as number, y: c.own.mem['y'] as number };
      const long = c.own.mem['long'] as number;
      // "One 0.75 L thick moving front crosses the marked length at locked length divided by 1.35 s."
      h.phase = 'live';
      h.shape = head(from, c.own.mem['dir'] as number, long, wide, thick, (long * (t + 1)) / of);
    },
  };
}

/** The kind of the prop D3 stands for its travel seam (the fight's view, lordView's props). */
export const SEAM = 'seam';

/**
 * D3 Beneath the Crown (l.317 to l.326): he goes down into the sand, travels a straight seam to a point by the
 * rider through the whole tell, hittable all the way, and the sand erupts in the ring he comes up in. The
 * seam stands in the fight's view as a thin neutral trail from his old position (l.320), which never hurts.
 */
function beneathTheCrown(code: string, heading: string): LordCard {
  const r = named(heading, 'Tell', 'radius_L');
  // "Take a point 1.3 L ahead of the locked rider heading ... no more than 4.2 L from the Pharaoh" (THE SEAM
  // OF THE DATA: When's two lengths have no names).
  const ahead = measure(heading, 'When', 'L', PLACE.FIRST);
  const most = measure(heading, 'When', 'L', PLACE.SECOND);
  const strikeS = named(heading, 'Strike', 'duration_s');
  const eruptS = named(heading, 'Keys', 'time_s');
  /** The end of the seam at this lock. */
  const endOf = (c: CardCtx): Vec => {
    const ring = c.fight.ring!;
    const rider = c.state.rider.pos;
    // "a point 1.3 L ahead of the locked rider heading, or at the rider if still."
    const way = travel(c);
    let to = way === null ? { x: rider.x, y: rider.y } : along(rider, way, ahead);
    // "Clamp the endpoint to the nearest legal point no more than 4.2 L from the Pharaoh".
    // PICK ("legal" names no test): a point where his body stands whole inside the wall, as the frame holds
    // every body of a lord's fight (holdInRing); drawn in toward the ring's middle first, then along the
    // seam toward him, which keeps it inside.
    const room = ring.r - c.body.radius;
    const out = dist(to, ring);
    if (out > room) to = { x: ring.x + ((to.x - ring.x) / out) * room, y: ring.y + ((to.y - ring.y) / out) * room };
    const far = dist(to, c.body.pos);
    if (far > most) to = along(c.body.pos, atan2(to.y - c.body.pos.y, to.x - c.body.pos.x), most);
    return to;
  };
  return {
    ...base(code, heading),
    ready: () => true,
    // "with a straight visible floor seam ... If no visible seam fits, use D4."
    // PICK ("visible" names no test): no solid of the state stands in the straight line his body travels.
    fits(c) {
      const to = endOf(c);
      return firstHit(solidsOf(c.state), c.body.pos.x, c.body.pos.y, to.x, to.y, c.body.radius) === null;
    },
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      const to = endOf(c);
      c.own.mem['fromX'] = c.body.pos.x;
      c.own.mem['fromY'] = c.body.pos.y;
      c.own.mem['toX'] = to.x;
      c.own.mem['toY'] = to.y;
      c.own.mem['seamUntil'] = strikeAt + of;
      // "1.25 L radius Landing ring ... Spiral sand grains run inward in the fixed ring".
      lay(c, this, { kind: 'circle', x: to.x, y: to.y, r }, strikeAt, of);
      return of;
    },
    // "Wind-up: ... crown descends into a waist-high funnel" and "Strike: ... At 0.22 s the sand column erupts
    // ... crown breaks through": the card's two moments (contract 3, V3), the first when the tell stands, the
    // second at the eruption's instant.
    told(c) {
      moment(c.ctx, c.body, 'bodySinks');
      // "a thin neutral trail runs from the old position" (Tell, l.320); "pillars trail the neutral sand seam"
      // (Wind-up); "The travel seam never hurts" (Strike).
      // PICK (l.320 "a thin neutral trail runs from the old position"; the plan names no rule for it): the
      // seam is a thing for the picture and no mark of danger: a prop of the fight's view (seam.ts LordProp,
      // lordView's props), not solid, laid with no hazard, so it hurts nobody, blocks nobody and is asked no
      // way out. It stands from the tick the tell stands to the strike's end (the Strike still names it).
      // PICK ("runs from the old position" gives one end): its shape is the whole straight seam he travels,
      // from where he stood at the lock to the Landing ring's middle, fixed at the lock; the part behind his
      // body is the trail, and a reader has his body's place.
      // PICK ("thin" names no width): a capsule of no width, the line itself; its stroke is the picture's.
      const { mem } = c.own;
      c.own.props.push({
        card: code, kind: SEAM, solid: false, from: c.state.clock.tick, until: mem['seamUntil'] as number,
        shape: { kind: 'capsule', x0: mem['fromX'] as number, y0: mem['fromY'] as number, x1: mem['toX'] as number, y1: mem['toY'] as number, r: 0 },
      });
    },
    // The strike ended: the seam goes with it. A gate, the death and a Rise again take every prop (frame.ts).
    after(c) {
      sinkProps(c, (p) => p.card === code && p.kind === SEAM);
    },
    strike(c, t) {
      // "At 0.22 s the sand column erupts inside the final ring only ... The travel seam never hurts."
      // PICK (the card gives the eruption its first instant, "At 0.22 s: first column", and no last): live
      // from that instant to the strike's end, as D1's beams of the same two times "stay live to cutoff".
      if (t < c.ctx.ticks(eruptS)) return;
      if (t === c.ctx.ticks(eruptS)) moment(c.ctx, c.body, 'bodyRises');
      for (const h of laid(c)) h.phase = 'live';
    },
    tend(c) {
      const { own, body } = c;
      if (own.mem['toX'] === undefined) return;
      // "Travel exactly that seam during wind-up at locked distance divided by tell time ... Throughout the
      // tell, the hittable body follows the visible seam and never vanishes off-screen or becomes
      // invulnerable." He stands at its end through the strike.
      const share = own.step === 'tell' ? Math.min(1, (c.state.clock.tick - own.from) / Math.max(1, own.until - own.from)) : 1;
      const fromX = own.mem['fromX'] as number;
      const fromY = own.mem['fromY'] as number;
      body.pos.x = fromX + ((own.mem['toX'] as number) - fromX) * share;
      body.pos.y = fromY + ((own.mem['toY'] as number) - fromY) * share;
    },
  };
}

/** D4 Sarcophagus Mouth (l.328 to l.337): a sand jaw closes in a disk at the locked rider. His plain fallback. */
function sarcophagusMouth(code: string, heading: string): LordCard {
  const r = named(heading, 'When', 'radius_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  // "0.50 s, Hit from 0.00 to 0.38 s" (THE SEAM OF THE DATA: the cutoff has no name; it is the Strike's
  // second time).
  const cutS = measure(heading, 'Strike', 's', PLACE.SECOND);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      const rider = c.state.rider.pos;
      // "Lock a 1.1 L radius disk at the rider, clipped at the arena rim."
      lay(c, this, { kind: 'circle', x: rider.x, y: rider.y, r }, strikeAt, of);
      return of;
    },
    strike(c, t) {
      for (const h of laid(c)) {
        if (t < c.ctx.ticks(cutS)) h.phase = 'live';
        // "flat grit falls without harm at cutoff".
        else spend(c, h);
      }
    },
  };
}

/**
 * D5 Crossed Horizons (l.339 to l.348): two beams across the arena that cross ahead of him, a quarter turn
 * apart; the first fires, both rest, the second fires.
 */
function crossedHorizons(code: string, heading: string): LordCard {
  // "Center the crossing 1.5 L ahead of the Pharaoh. Each 1.0 L band extends across the arena at a different
  // diagonal, 90 degrees apart" (THE SEAM OF THE DATA: the first three measures of When have no names).
  const ahead = measure(heading, 'When', 'L', PLACE.FIRST);
  const wide = measure(heading, 'When', 'L', PLACE.SECOND);
  const apart = rad(measure(heading, 'When', 'degree', PLACE.FIRST));
  const from = named(heading, 'When', 'from_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  // "S1, 0.00 to 0.12 s: ... first stone fires; S2, 0.12 to 0.25 s: first beam stays active ...; S3, 0.25 to
  // 0.60 s: neither beam is active ...; S4, 0.60 to 0.85 s: second stone fires and its beam stays active to
  // cutoff" (THE SEAM OF THE DATA: the first beam's end is the Strike's third time; the second's start is the
  // Keys' named time, "At 0.00 and 0.60 s: first and second beams").
  const firstEndS = measure(heading, 'Strike', 's', PLACE.THIRD);
  const secondAtS = named(heading, 'Keys', 'time_s');
  /** The crossing. PICK ("ahead of the Pharaoh" names no point): along his locked aim from his body's middle. */
  const crossing = (c: CardCtx): Vec => along(c.body.pos, c.own.aim, ahead);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      const at = crossing(c);
      c.own.mem['x'] = at.x;
      c.own.mem['y'] = at.y;
      // PICK (l.341 "at a different diagonal" names no line the diagonals are diagonal to): his locked aim, half the
      // stated angle to each side of it. "left stone aims along the first diagonal ... right stone aims along
      // the other" (l.343): the first is the one to his left.
      const first = chord(c, at, c.own.aim - apart / 2, wide);
      const second = chord(c, at, c.own.aim + apart / 2, wide);
      // "the first has a single traveling stripe and the second has twin dashes" (l.342): the beat each
      // strikes on, for the picture (the contract's Hazard.strikeBeat), written once, here.
      for (const [name, mark, beat] of [['first', first, FIRST_BEAT], ['second', second, SECOND_BEAT]] as const) {
        if (!mark) continue;
        const h = layBeam(c, this, mark, strikeAt, of);
        h.own['part'] = name;
        h.strikeBeat = beat;
      }
      return of;
    },
    // "A wedge counts as the way out only from 2.2 L from the crossing outward (LR471 (11) point 13)."
    refuge: (c, p) => c.own.mem['x'] === undefined || dist(p, { x: c.own.mem['x'] as number, y: c.own.mem['y'] as number }) >= from,
    strike(c, t) {
      for (const h of part(c, 'first')) {
        if (t < c.ctx.ticks(firstEndS)) h.phase = 'live';
        else spend(c, h);
      }
      if (t >= c.ctx.ticks(secondAtS)) for (const h of part(c, 'second')) h.phase = 'live';
    },
  };
}

/**
 * D6 The Two Sand Glasses (l.350 to l.359): a disk to each side of the rider's travel line; the near one
 * falls first, the far one after it, and before D4 the far one stays live into D4's tell (l.33).
 */
function twoSandGlasses(code: string, heading: string): LordCard {
  const r = named(heading, 'When', 'radius_L');
  // "each centre 2.4 L from the locked point (LR471 (11) point 4)" (THE SEAM OF THE DATA: When's second length).
  const away = measure(heading, 'When', 'L', PLACE.SECOND);
  const strikeS = named(heading, 'Strike', 'duration_s');
  // "Near disk active 0.00 to 0.30 s; far disk 0.35 to 0.65 s" (THE SEAM OF THE DATA: the near disk's end is
  // the Strike's second time; the far disk's start is the Keys' named time, "impacts synchronize at 0.00 and
  // 0.35 s").
  const nearEndS = measure(heading, 'Strike', 's', PLACE.SECOND);
  const farAtS = named(heading, 'Keys', 'time_s');
  // "If followed by D4 the far disk remains active until 1.40 s after strike end. Otherwise it drains at
  // strike end" (THE SEAM OF THE DATA: the Recovery's second time). The follow-up's code is the plan's word.
  const lingerS = measure(heading, 'Recovery', 's', PLACE.SECOND);
  const follow = /If followed by (\w+) the far disk remains active/.exec(words(heading, 'Recovery'));
  if (!follow) throw new Error(`${heading}: the Recovery names no card its far disk stays live for`);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      const ring = c.fight.ring!;
      const at = { x: c.state.rider.pos.x, y: c.state.rider.pos.y };
      // "on a line across the rider's travel line, one each side ... If stopped use perpendicular to the gate."
      // PICK ("perpendicular to the gate" for a rider with no travel line): the disks lie on the line square
      // to the gate-to-back axis through him, one to each side of that axis.
      const across = (travel(c) ?? gateAngle()) + TURN / 4;
      const sides = [along(at, across, away), along(at, across, -away)];
      // PICK (l.352 "the nearer disk" names nothing it is nearer to): nearer to the Pharaoh, whose near stone lets
      // its grit fall first; when both are as near, the one to his left ("Left palm opens; grit falls; right
      // palm turns; right grit sustains", l.355).
      const off = (p: Vec): number => dist(p, c.body.pos);
      const left = (p: Vec): boolean => sin(atan2(p.y - c.body.pos.y, p.x - c.body.pos.x) - c.own.aim) < 0;
      const nearFirst = off(sides[0]!) < off(sides[1]!) - EDGE || (Math.abs(off(sides[0]!) - off(sides[1]!)) <= EDGE && left(sides[0]!));
      const near = nearFirst ? sides[0]! : sides[1]!;
      const far = nearFirst ? sides[1]! : sides[0]!;
      lay(c, this, { kind: 'circle', x: near.x, y: near.y, r }, strikeAt, of).own['part'] = 'near';
      // "Keep only the nearer disk if a second legal disk and forward gap cannot fit." (l.352)
      // PICK ("legal" and "forward gap" name no test): the far disk is legal when it lies whole inside the
      // wall and the two leave the rider a way out (l.30), as the Baron's far geyser (baron.ts, B3).
      if (dist(far, ring) <= ring.r - r) {
        const h = lay(c, this, { kind: 'circle', x: far.x, y: far.y, r }, strikeAt, of);
        h.own['part'] = 'far';
        if (!answerable(c, this)) spend(c, h);
      }
      return of;
    },
    strike(c, t, of) {
      for (const h of part(c, 'near')) {
        if (t < c.ctx.ticks(nearEndS)) h.phase = 'live';
        else spend(c, h);
      }
      if (t < c.ctx.ticks(farAtS)) return;
      for (const h of part(c, 'far')) {
        h.phase = 'live';
        // The strike's last tick: before the card the plan names, the far disk is kept past the strike's end.
        if (t === of - 1 && followedBy(c) === follow[1]) hold(c, h, c.state.clock.tick + 1 + c.ctx.ticks(lingerS));
      }
    },
  };
}

/**
 * D7 Pillars of the Last Door (l.361 to l.370): two pairs of beams about one point, a quarter turn apart, a
 * clear corridor in each pair; the first pair fires, the stones pivot harmlessly, the second pair fires.
 */
function pillarsOfTheLastDoor(code: string, heading: string): LordCard {
  // "lock two 1.25 L parallel Bolt lines from the two stones with a 2.1 L clear middle corridor. Lock a second
  // identical corridor at 90 degrees about the same point" (THE SEAM OF THE DATA: none of When's measures has
  // a name).
  const wide = measure(heading, 'When', 'L', PLACE.FIRST);
  const corridor = measure(heading, 'When', 'L', PLACE.SECOND);
  const turn = rad(measure(heading, 'When', 'degree', PLACE.FIRST));
  const strikeS = named(heading, 'Strike', 'duration_s');
  // "first lock at 0.00 s, wrists turning at 0.45 s, quarter-turn midpoint during the pivot, second lock at
  // 1.10 s, mask dip at 1.70 s" (THE SEAM OF THE DATA: the Keys' second and third times).
  const firstEndS = measure(heading, 'Keys', 's', PLACE.SECOND);
  const secondAtS = measure(heading, 'Keys', 's', PLACE.THIRD);
  /** Lay the set about a point, its first corridor along `dir`. */
  const set = (c: CardCtx, card: LordCard, at: Vec, dir: number, strikeAt: number, of: number): void => {
    // "One moving tile stripe identifies the first pair and two stripes the second" (l.364): the beat each
    // pair strikes on, for the picture (the contract's Hazard.strikeBeat), written once, as the line is laid.
    for (const [name, way, beat] of [['first', dir, FIRST_BEAT], ['second', dir + turn, SECOND_BEAT]] as const) {
      for (const side of [-1, 1]) {
        // "Clip lines at the rim."
        const mark = chord(c, along(at, way + TURN / 4, side * (corridor / 2 + wide / 2)), way, wide);
        if (!mark) continue;
        const h = layBeam(c, card, mark, strikeAt, of);
        h.own['part'] = name;
        h.strikeBeat = beat;
      }
    }
  };
  /**
   * "Through a legal interior point" (l.363).
   * PICK (the card names no point, and l.30 names what is legal: "A place counts when a clear disk 1.16 L across
   * fits there"): the place nearest the locked rider where that disk fits, way_out_clear_L / 2 from the ring's
   * wall, from every solid prop and from his own body (the solids of the way-out check). In the open it is the
   * rider's own place, so that he stands in the shared intersection; by the wall or a solid it is drawn off it
   * by the part of the disk's half his own circle does not cover. Null where no such place is found near him:
   * the card has no legal layout there.
   * By the wall the line of a pair that would lie beyond it is not laid ("Clip lines at the rim"), and the
   * wall stands where it would: the corridor's half and the disk's half make way_out_solid_L between the
   * other line and the wall, the least l.30 allows "between a damage shape and a solid".
   */
  const pointOf = (c: CardCtx): Vec | null => {
    const ring = c.fight.ring!;
    const half = c.kit.wayOutClearL / 2;
    const solids = blocks(c);
    // What bounds the disk: the wall, then each solid. Of each, how much room a place has over the disk's
    // half (under zero: too near by so much) and the unit vector that leads off it.
    const bounds: ((p: Vec) => { room: number; x: number; y: number })[] = [
      (p) => {
        const out = dist(p, ring);
        return out > 0 ? { room: ring.r - half - out, x: (ring.x - p.x) / out, y: (ring.y - p.y) / out } : { room: ring.r - half, x: 0, y: 0 };
      },
      ...solids.map((s) => (p: Vec) => ({ room: solidGap(s.shape, p.x, p.y) - half, ...solidNormal(s.shape, p.x, p.y) })),
    ];
    const tight = (p: Vec, but = -1): number => bounds.findIndex((b, i) => i !== but && b(p).room < 0 - EDGE);
    const off = (p: Vec, i: number): Vec => {
      const b = bounds[i]!(p);
      return { x: p.x - b.x * b.room, y: p.y - b.y * b.room };
    };
    let p: Vec = { x: c.state.rider.pos.x, y: c.state.rider.pos.y };
    for (let n = 0; n < POINT_TRIES; n++) {
      const first = tight(p);
      if (first < 0) return p;
      // Straight off the one thing it is too near, the shortest way.
      p = off(p, first);
      const second = tight(p, first);
      if (second < 0) continue;
      // Too near two things at once: the corner where the disk touches both, found by steps that close both
      // rooms together (each room is flat to the first order along its own vector).
      for (let k = 0; k < POINT_TRIES; k++) {
        const a = bounds[first]!(p);
        const b = bounds[second]!(p);
        const cross = a.x * b.y - a.y * b.x;
        // The two lead the same way or opposite ways: no corner between them.
        if (Math.abs(cross) < EDGE) return null;
        p = { x: p.x - (a.room * b.y - b.room * a.y) / cross, y: p.y - (b.room * a.x - a.room * b.x) / cross };
      }
    }
    return tight(p) < 0 ? p : null;
  };
  return {
    ...base(code, heading),
    ready: () => true,
    // "choose only a layout with a reachable shared intersection": where no legal point is, the plain fallback.
    fits: (c) => pointOf(c) !== null,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      const at = pointOf(c)!;
      c.own.mem['x'] = at.x;
      c.own.mem['y'] = at.y;
      c.own.mem['way'] = c.own.aim;
      // "Rotate the entire set together": both corridors turn as one about the point.
      // PICK (the card names no heading of the set): the first corridor along his locked aim, as D1's two
      // lines. No second heading is tried: the set turns about the point, so no turn of it moves the shared
      // intersection, and whether that is reachable is all the card asks of a layout (see `places`).
      set(c, this, at, c.own.aim, strikeAt, of);
      return of;
    },
    // l.363: "choose only a layout with a reachable shared intersection or a validated route during the
    // harmless pivot". The first: the frame's check over all four lines counts the intersection and nothing else, so
    // it is told where it is. The corridor is exactly boss_safe_gap_L wide "with no margin": the clear disk
    // of l.30 fits at the point alone.
    places: (c) => (c.own.mem['x'] === undefined ? [] : [{ x: c.own.mem['x'] as number, y: c.own.mem['y'] as number }]),
    refuge: (c, p) => c.own.mem['x'] !== undefined && dist(p, { x: c.own.mem['x'] as number, y: c.own.mem['y'] as number }) <= EDGE,
    // The second, asked where the intersection is out of his reach: "cross into the second corridor during
    // the pause" (l.369).
    // PICK (l.363 names the route and not what validates it): a place clear of the first pair that he reaches
    // in the tell (the frame's check, the first pair's lines its only marks), from which he reaches the middle
    // line of the second corridor in the pause, from the first pair's end to the second's start, at his plain
    // riding speed (the frame's ridesOn, with its own PICK of the pause's time). The second corridor is as wide
    // as the clear gap "with no margin", so a clear disk fits on its middle line alone: the place he must
    // reach is the foot of his own place on that line. A place outside all four lines counts by the same
    // measure and no other: only where he crosses from it into the second corridor in the pause. To undo:
    // drop `orElse`.
    orElse(c, tellS, held) {
      if (c.own.mem['x'] === undefined) return false;
      const at = { x: c.own.mem['x'] as number, y: c.own.mem['y'] as number };
      const way = c.own.mem['way'] as number;
      const first = [...part(c, 'first').map((h) => h.shape), ...held];
      const second = [...part(c, 'second').map((h) => h.shape), ...held];
      const pause = secondAtS - firstEndS;
      // How far a place lies along the first corridor's middle line and along the second's, from the point.
      const on = (p: Vec, dir: number): number => (p.x - at.x) * cos(dir) + (p.y - at.y) * sin(dir);
      const crosses = (p: Vec): boolean => ridesOn(c, p, along(at, way + turn, on(p, way + turn)), second, pause);
      // The first corridor's clear disk fits on its middle line alone, where the check's grid does not look:
      // the foot of the rider's own place on that line, and the places from there to the point.
      const foot = on(c.state.rider.pos, way);
      const tries: Vec[] = [];
      for (let i = ROUTE_TRIES; i >= 1; i--) tries.push(along(at, way, (foot * i) / ROUTE_TRIES));
      return wayOut(c, first, tellS, crosses, tries);
    },
    strike(c, t) {
      // "S1, 0.00 to 0.45 s: ... both first lines ignite together. S2 at 0.45 s: ... first beams extinguish.
      // S3, 0.45 to 1.10 s: ... no damage. S4 at 1.10 s: ... ignite the second pair; ... beams cut out at
      // 1.70 s."
      for (const h of part(c, 'first')) {
        if (t < c.ctx.ticks(firstEndS)) h.phase = 'live';
        else spend(c, h);
      }
      // "S2 at 0.45 s: ... first beams extinguish" and the stones turn: the card's moment (contract 3, V3).
      if (t === c.ctx.ticks(firstEndS)) moment(c.ctx, c.body, 'pivot');
      if (t >= c.ctx.ticks(secondAtS)) for (const h of part(c, 'second')) h.phase = 'live';
    },
  };
}

export function pharaoh(_ctx: Ctx, section: LordSection, _kit: LordKit): Lord {
  const h = section.cardHeading;
  return {
    section,
    helpers: null,
    cards: {
      D1: twinPillarSight('D1', h['D1']!),
      D2: sandstormWall('D2', h['D2']!),
      D3: beneathTheCrown('D3', h['D3']!),
      D4: sarcophagusMouth('D4', h['D4']!),
      D5: crossedHorizons('D5', h['D5']!),
      D6: twoSandGlasses('D6', h['D6']!),
      D7: pillarsOfTheLastDoor('D7', h['D7']!),
    },
  };
}
