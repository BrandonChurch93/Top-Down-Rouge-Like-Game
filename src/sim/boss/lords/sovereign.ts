// The Winter Sovereign, the lord of Frostpeak Pass (game-plan/ENEMIES-lords.md l.372 to l.459): his seven
// cards. He never leaves his stand: every card of his is thrown from where he is planted.
// F1 Boreal Sweep is a beam swept across a fan, F2 Needles in the Snow three landing rings, F3 Glacier Draws
// In the one-time entry of Phase II that draws the ring's wall in and hurts nobody, F4 Low Diamonds two
// diverging cuts with a moving head each, F5 Glass Faults two ridges at a right angle, F6 Avalanche Gate a
// bank that rolls inward with a gate in it, F7 Crown of Rime two timed bands round a refuge and a clear wedge.
// His order (I: F1, F2, F4. II: F3 once, then F4, F2, F6. III: F5, F2, F4, F7), his fallback (F2), his
// signature (F7), his mount and the land he opens are read from his section of the plan (numbers.ts,
// lordSection). He calls no helpers (l.380 "Helpers: None").
// No number of the game is typed here: every time, reach, width and angle is the card's own measure in the
// data, asked there by its name (by-name.ts: the data's view of the lords' numbers; the map's row O375).
import { sin } from '../../../core/math';
import { wholeOf } from '../../contract/index';
import type { BoxShape, Ctx, Hazard, Shape, Vec } from '../../contract/index';
import { byName } from './by-name';
import { classOf } from './cards';
import { followedBy, frontFoot, heldMarks, hold, holdInRing, holdMend, laid, lay, layLane, printLane, seenToItsEnd, shield, spend } from './frame';
import type { CardCtx, Lord, LordCard } from './frame';
import { TURN, along, bearing, dist, gateAngle, head, lane, laneBox, rad, toWall, wrap } from './geometry';
import { QUARTER, base, firstLegal, say, steerOf } from './late';
import type { LordKit, LordSection } from './numbers';

export const SOVEREIGN_LAND = 5;

/** The fineness of the search for a legal bearing of F7's wedge: a fineness of the search, no number of the game. */
const WEDGE_STEPS = 32;

/**
 * F1 Boreal Sweep (l.386 to l.393): "Face the locked rider; lay the beam's start 40 degrees left of that
 * direction and end 40 degrees right ... A 0.75 L wide fixed-length beam sweeps the marked angle at steady
 * pace; only the beam hurts."
 */
function borealSweep(code: string, heading: string): LordCard {
  const left = rad(byName(heading, 'left_deg'));
  const right = rad(byName(heading, 'right_deg'));
  const full = rad(byName(heading, 'full_deg'));
  const reach = byName(heading, 'reach_L');
  const wide = byName(heading, 'wide_L');
  const strikeS = byName(heading, 'strike_s');
  if (Math.abs(left + right - full) > rad(1) / 2) throw new Error(`${code}: the beam's two edges do not make the Tell's cone`);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      // PICK (F1 l.387 "80-degree Cone to 6.5 L" names no point the cone is drawn from; l.391 "Aim the
      // separate staff head and beam"): his front foot, as V1's fan is (l.66; frame.ts, frontFoot).
      const at = frontFoot(c, c.own.aim);
      c.own.mem['x'] = at.x;
      c.own.mem['y'] = at.y;
      const of = c.ctx.ticks(strikeS);
      // PICK (l.386 lays the beam's start and end on the cone's two edges, so half the beam's width lies
      // outside an 80-degree cone drawn from the foot; l.31 "Every card marks its exact reachable danger"):
      // the mark is the cone of the beam's whole sweep, its two straight edges half a beam's width outside
      // the beam's first and last middle lines. That is the same cone drawn from a point behind the foot.
      const half = full / 2;
      const back = wide / 2 / sin(half);
      const mid = c.own.aim + (right - left) / 2;
      const from = along(at, mid, -back);
      const fan: Shape = { kind: 'sector', x: from.x, y: from.y, rInner: 0, rOuter: reach + back, dir: mid, halfAngle: half };
      const h = lay(c, this, fan, strikeAt, of);
      // The fan is PRINTED, whole, from this tick, and the strike leaves the print where it is (l.392 "Leave
      // the marked fan"; l.28 "Marks never track after lock"): the strike rewrites the hazard's own shape
      // into the beam, a capsule spent by its first hit, and such a hazard with no printed footprint is read
      // by the picture as a missile with nothing on the ground (the lead's ruling of Dec 3, 2026, 7:59 AM MT,
      // point 2; the marks painter's finding of Dec 6, 2026, 7:25 AM MT; the lead's rulings of 8:41 and 8:56
      // AM MT). What hurts on a live tick stays Hazard.shape, the beam alone (l.389 "only the beam hurts").
      // THE WORD (the lead's yes to R-SWEEP-3 of Dec 6, 2026, 10:16 AM MT; the contract's DANGER_MARK_KINDS,
      // src/sim/contract/types.ts): a fan a beam turns across. The contract asks of that word (frontStrays)
      // that the mark carry the beam's whole breadth from the lock (HazardMark.wide), that the fan begin at
      // its point (rInner nought), and that the live beam be the rules' lane from the fan's point, drawn in
      // at both ends (WAY A, the lead's ruling of 11:54 AM MT): geometry.ts, lane, as the strike lays it.
      // THE PRINTED FAN (the lead's ruling of 11:59 AM MT: "mark.shape is the plan's cone as its card states
      // it; the print is that cone widened by half of mark.wide a side, the painter's row, held by a test
      // against inBeamPrint"; l.387 "80-degree Cone to 6.5 L", l.389 "sweeps the marked angle"): the plan's
      // own cone from his front foot to the beam's reach. Half the beam's breadth hurts past its two sides
      // and about its point; `wide` says how far, and the painter widens the print by it.
      // PICK (the contract does not rule Hazard.shape in the tell): the hazard's own shape in the tell stays
      // the wider cone above, so what the rules call told still holds every place the beam can hurt.
      // To undo or to change the word: these lines.
      const printed: Shape = { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: reach, dir: mid, halfAngle: half };
      h.mark = { kind: 'sweep.beam', shape: printed, from: c.state.clock.tick, wide };
      // "sweeps the marked angle at steady pace; only the beam hurts" (l.389): the beam turns to the far edge
      // before the player's eyes, hit or not (frame.ts, seenToItsEnd; the lead's order of Dec 6, 2026, 3:30
      // PM MT).
      seenToItsEnd(h);
      return of;
    },
    strike(c, t, of) {
      const h = laid(c)[0];
      if (!h) return;
      h.phase = 'live';
      // "At 0.00 s: first beam at the sweep edge" (l.391); "staff stops at the far edge" (l.389). Left to
      // right as he faces the locked rider is with the state's growing angle (the state's y grows down the
      // screen), as W2's sweep is turned (warden.ts).
      const share = of > 1 ? t / (of - 1) : 1;
      const dir = c.own.aim - left + (left + right) * Math.min(1, share);
      // The beam stays the capsule drawn in at both ends, and no box: the contract's own rule of this word
      // (marks.ts, frontStrays: "a beam: the rules' lane from the fan's point, a capsule drawn in at both ends
      // by half the mark's `wide`"; the lead's ruling of Dec 6, 2026, 11:54 AM MT, WAY A), which the painter's
      // print is laid round (inBeamPrint). The keeper's row O823 is of a lane's rectangle; a beam's mark is a fan.
      h.shape = lane({ x: c.own.mem['x'] as number, y: c.own.mem['y'] as number }, dir, reach, wide);
    },
  };
}

/**
 * F2 Needles in the Snow (l.397 to l.404): "Lock three small impact points: on rider, and 2.2 L to either
 * side of the locked steer line. If still, use the line from lord to rider. Drop any illegal point ... At
 * 0.22 s icicles hit all legal rings; the rain ... within the same disks stays active to 0.76 s, still one hit."
 */
function needles(code: string, heading: string): LordCard {
  const r = byName(heading, 'radius_L');
  const aside = byName(heading, 'aside_L');
  const strikeS = byName(heading, 'strike_s');
  const hitS = byName(heading, 'hit_s');
  const endS = byName(heading, 'end_s');
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const rider = c.state.rider.pos;
      const line = steerOf(c) ?? c.own.aim;
      const of = c.ctx.ticks(strikeS);
      // PICK (l.397 "Drop any illegal point" does not say what makes a point illegal; l.404 "use legal fit
      // instead of packing the rings against the smaller wall"): a point outside the ring's wall. The
      // rider's own point never is; a ring that lies partly over the wall is cut by it (l.28 "Clip damage at
      // the actual ring").
      const disk = (p: Vec): Shape[] => (dist(p, ring) > ring.r ? [] : [{ kind: 'circle', x: p.x, y: p.y, r }]);
      const own = disk(rider);
      const sides = [disk(along(rider, line - QUARTER, aside)), disk(along(rider, line + QUARTER, aside))];
      let rings = [...own, ...sides[0]!, ...sides[1]!];
      // PICK (F5 l.437 "When followed by F2 ... Place the rings so the broad outside remains reachable" names
      // no way to place them; l.397 "Drop any illegal point"): while F5's ridges are kept, a side ring that
      // shuts the way out with them is illegal and is dropped, one side, then the other, then both.
      if (heldMarks(c).length > 0) {
        const tries = [rings, [...own, ...sides[0]!], [...own, ...sides[1]!], own];
        rings = tries[firstLegal(c, strikeAt, tries)]!;
      }
      for (const s of rings) lay(c, this, s, strikeAt, of);
      return of;
    },
    strike(c, t) {
      const from = c.ctx.ticks(hitS);
      const to = c.ctx.ticks(endS);
      for (const h of laid(c)) {
        if (t >= to) spend(c, h);
        else if (t >= from) h.phase = 'live';
      }
    },
  };
}

/**
 * F3 Glacier Draws In (l.408 to l.415): "Once at Phase II entry, after the safe phase break ... A
 * non-damaging future Arena rim of radius 6.25 L, concentric with the old 8 L rim ... Slabs rise behind the
 * rider after the warning ... If the rider is still outside, keep the closing sector harmless and passable
 * inward, not outward. No following tell until the rider stands inside". It lays no danger mark and hurts
 * nobody; the future rim stands in the bag's props through the tell and the strike (seam.ts).
 */
/**
 * Contract 3, B13 (src/sim/contract/types.ts, `ring.next`; the event ringChanged): the tick the wall stands
 * on the warned rim is written once and told once.
 * PICK (the contract: "`at` is the tick ring.r reaches it, absent while a rider still outside delays it"): it
 * is written on the tick it is reached and not ahead, since the wall follows the rider in.
 */
function arrive(c: CardCtx): void {
  const ring = c.fight.ring!;
  const next = ring.next;
  if (!next || next.at !== undefined || ring.r > next.r) return;
  next.at = c.state.clock.tick;
  c.ctx.emit({ type: 'ringChanged', fight: c.fight.fight, r: ring.r });
}

function glacierBand(c: CardCtx, rim: number): Shape {
  const ring = c.fight.ring!;
  return { kind: 'ring', x: ring.x, y: ring.y, rInner: rim, rOuter: Math.max(rim, ring.r) };
}

function glacier(code: string, heading: string): LordCard {
  const rim = byName(heading, 'rim_L');
  const strikeS = byName(heading, 'strike_s');
  if (classOf(heading) !== null) throw new Error(`${code} hurts nobody: its Strike names a damage class`);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      // "One shrink only" (l.415): a ring already drawn in is left as it is.
      const ring = c.fight.ring!;
      if (ring.r > rim) {
        c.own.props.push({ card: code, kind: 'rim', shape: glacierBand(c, rim), from: c.state.clock.tick, until: strikeAt + of, solid: false });
        // The warned rim, for the scene (contract 3, B13), and the card's own moment (V3).
        ring.next = { r: rim, from: strikeAt };
        say(c, 'rimWarned');
      }
      return of;
    },
    strike(c, t) {
      const ring = c.fight.ring!;
      // "Slabs rise behind the rider after the warning" (l.411): the moment the wall begins to come in.
      if (t === 0 && ring.next && ring.next.at === undefined) say(c, 'rimRises');
      // PICK (l.411 "passable inward, not outward" gives the wall no pace): from the strike's first tick the
      // wall stands at the rider's outer edge or at the new rim, whichever is farther out, and only ever
      // comes in. It follows him inward and never moves him.
      ring.r = Math.max(rim, Math.min(ring.r, dist(c.state.rider.pos, ring) + c.kit.riderBodyR));
      arrive(c);
      // "No following tell until the rider stands inside" (l.411): the wait after the strike's own time is the
      // lord's (sovereign, tend), where the frame reads it before it ends a step. The sign of the rim that does
      // not hurt stands for as long as he waits (the ruling: "the open sector keeps the sign", l.31).
      for (const p of c.own.props) {
        if (p.card !== code) continue;
        p.shape = glacierBand(c, rim);
        p.until = c.own.until;
      }
    },
    after(c) {
      // "Only the new non-damaging rim remains" (l.412).
      c.fight.ring!.r = Math.min(c.fight.ring!.r, rim);
      c.own.props = c.own.props.filter((p) => p.card !== code);
      // The change is done and its sign goes: no rim is warned any more.
      arrive(c);
      delete c.fight.ring!.next;
      holdInRing(c.fight, c.body);
    },
  };
}

/**
 * F4 Low Diamonds (l.419 to l.426): "Lock two 0.75 L ice cuts from separate low diamonds, each up to 5.5 L:
 * the first follows the rider's locked lateral direction and the second diverges 35 degrees from it,
 * mirrored if needed. The near points stand 1.8 L apart, centre to centre ... both 0.5 L deep diamond heads
 * glide at 5.5 L per 0.82 s. Clip each at the first rim stop and cut it off on arrival."
 */
function lowDiamonds(code: string, heading: string): LordCard {
  const wide = byName(heading, 'wide_L');
  const long = byName(heading, 'long_L');
  const spread = rad(byName(heading, 'spread_deg'));
  const apart = byName(heading, 'apart_L');
  const depth = byName(heading, 'depth_L');
  // "glide at 5.5 L per 0.82 s": the Strike's second length over its third time (its first time is the
  // longest strike and its second the onset).
  const pace = byName(heading, 'pace_L') / byName(heading, 'pace_s');
  interface Cut { from: Vec; dir: number; travel: number }
  const cuts = (c: CardCtx, side: number): Cut[] => {
    const ring = c.fight.ring!;
    const foot = frontFoot(c, c.own.aim);
    // PICK (l.419 names neither where the two diamonds hang nor what "the rider's locked lateral direction"
    // is; the checker's reading of the widths is "first cut straight", research/round7/reports/
    // gap_recheck_lords/REPORT.md l.58): the diamonds hang to either side of his front foot, square to the
    // locked aim. The first cut runs straight down the locked aim on the side of it the rider steers to; the
    // second leaves the other diamond and turns away from the first by the card's angle, so that the space
    // between them widens.
    const list = [
      { from: along(foot, c.own.aim + side * QUARTER, apart / 2), dir: c.own.aim },
      { from: along(foot, c.own.aim - side * QUARTER, apart / 2), dir: c.own.aim - side * spread },
    ];
    // A diamond that would hang outside the wall throws no cut.
    return list.filter((k) => dist(k.from, ring) < ring.r).map((k) => ({ ...k, travel: Math.min(long, toWall(ring, k.from, k.dir)) }));
  };
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const steer = steerOf(c);
      // PICK (a rider who is still, or who steers along the locked aim, has no lateral direction): his own
      // right as he faces the rider, which is with the state's growing angle.
      const across = steer === null ? 0 : sin(wrap(steer - c.own.aim));
      const side = across < 0 ? -1 : 1;
      // "mirrored if needed" (l.419).
      const tries = [side, -side].map((s) => cuts(c, s));
      const picked = tries[firstLegal(c, strikeAt, tries.map((list) => list.map((k) => laneBox(k.from, k.dir, k.travel, wide))))]!;
      let of = 1;
      for (const k of picked) of = Math.max(of, c.ctx.ticks(k.travel / pace));
      for (const k of picked) {
        // "Tell: Two diverging Charge lanes, 0.98 s. FX6-2 chevrons chase along the snow cuts." (l.420): each
        // cut's rectangle is its mark (frame.ts, layLane), and the mark carries the contract's word for a lane
        // whose tell is travelling chevrons, in place of 'lane' (types.ts, DANGER_MARK_KINDS, T50; the lead's
        // ruling of Dec 9, 2026, 5:46 AM MT, the keeper's row O2260: "the list of lanes that carry the word
        // chevrons grows by a lane whose own card words chevrons: ... l.420 (F4 Low Diamonds) YES").
        const h = layLane(c, this, 'chevrons', k.from, k.dir, k.travel, wide, strikeAt, of);
        h.own['x'] = k.from.x;
        h.own['y'] = k.from.y;
        h.own['dir'] = k.dir;
        h.own['travel'] = k.travel;
        h.own['of'] = Math.max(1, c.ctx.ticks(k.travel / pace));
      }
      return of;
    },
    strike(c, t) {
      for (const h of laid(c)) {
        const of = h.own['of'] as number;
        // "cut it off on arrival" (l.422).
        if (t >= of) {
          spend(c, h);
          continue;
        }
        const travel = h.own['travel'] as number;
        h.phase = 'live';
        h.shape = head({ x: h.own['x'] as number, y: h.own['y'] as number }, h.own['dir'] as number, travel, wide, depth, (travel * (t + 1)) / of);
      }
    },
  };
}

/**
 * F5 Glass Faults (l.430 to l.437): "Lock two 0.9 L ice ridges joining at a right angle, each up to 4.0 L
 * from the shared corner. Place the corner on legal snow near the rider's bearing and angle one arm toward
 * the gate or its nearest legal quarter-turn ... Both fixed ridges rise and turn live at 0.12 s; they remain
 * active through the strike".
 */
function glassFaults(code: string, heading: string, followUp: string): LordCard {
  // "When followed by F2, both arms stay live for 1.30 s after strike end" (l.437).
  const holdS = byName(heading, 'hold_s');
  const wide = byName(heading, 'wide_L');
  const long = byName(heading, 'long_L');
  const strikeS = byName(heading, 'strike_s');
  const liveS = byName(heading, 'live_s');
  /**
   * A ridge from the corner: a rectangle of the ridge's width, the contract's box (geometry.ts, laneBox; the
   * keeper's row O823), its far end at its length.
   * PICK (l.436, "it never becomes a gap": the joint is whole; l.430 "joining at a right angle"; no line says
   * where a ridge's own end lies at the corner): it begins half a width behind the corner, where the other
   * ridge's rectangle lies too, so the two make one square corner. It is the rectangle the arm's mark has
   * painted since Dec 3, 2026; the capsule that hurt inside it until Dec 10, 2026 was round at that corner.
   * To undo: `laneBox` from the corner itself.
   */
  const arm = (c: CardCtx, corner: Vec, dir: number): BoxShape => {
    const r = wide / 2;
    const reach = Math.min(long, toWall(c.fight.ring!, corner, dir));
    return laneBox(along(corner, dir, -r), dir, r + Math.max(0, reach), wide);
  };
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      // PICK (l.430 "Place the corner on legal snow near the rider's bearing" names no distance): the
      // rider's locked point, which is on his bearing and is legal snow.
      const corner = { x: c.state.rider.pos.x, y: c.state.rider.pos.y };
      const gate = gateAngle();
      // PICK (l.430 names one arm's direction and not the other's side): the other arm turns to the side of
      // the first that the ring's middle is on, where it runs its whole length; the other side is tried next.
      const inward = bearing(corner, ring);
      const ways: [number, number][] = [];
      // "toward the gate or its nearest legal quarter-turn": the gate's direction, a quarter-turn to either
      // side of it, then straight away from it.
      for (const turn of [0, 1, -1, 2]) {
        const first = gate + turn * QUARTER;
        const toMiddle = sin(wrap(inward - first)) < 0 ? -1 : 1;
        for (const s of [toMiddle, -toMiddle]) ways.push([first, first + s * QUARTER]);
      }
      const placements = ways.map((pair) => pair.map((dir) => arm(c, corner, dir)));
      const picked = firstLegal(c, strikeAt, placements);
      const of = c.ctx.ticks(strikeS);
      placements[picked]!.forEach((s) => {
        // "Tell: Two joined Bolt lines forming an elbow" (l.431): each arm's rectangle is its mark, a bolt
        // line's (frame.ts, printLane): the very rectangle that is told and hurts (`arm`).
        printLane(c, lay(c, this, s, strikeAt, of), 'boltLine', { ...s });
      });
      return of;
    },
    strike(c, t, of) {
      if (t < c.ctx.ticks(liveS)) return;
      for (const h of laid(c)) h.phase = 'live';
      // "they remain active through the strike and its named hold" (l.433): on the strike's last tick the
      // ridges that have hurt nobody are kept, live, for the hold's time after the strike's end.
      if (t !== of - 1 || followedBy(c) !== followUp) return;
      const until = c.state.clock.tick + 1 + c.ctx.ticks(holdS);
      for (const h of laid(c)) hold(c, h, until);
    },
  };
}

/**
 * F6 Avalanche Gate (l.441 to l.448): "Lock a 120-degree inward arc from radius 6 L to 3.2 L centered near
 * rider bearing, with a 36-degree opening along a legal exit ... the 0.70 L deep snow front moves from
 * radius 6 L to 3.2 L at 2.8 L per 1.45 s". The radii are from the ring's middle.
 */
function avalancheGate(code: string, heading: string): LordCard {
  const arc = rad(byName(heading, 'arc_deg'));
  const outer = byName(heading, 'outer_L');
  const inner = byName(heading, 'inner_L');
  const gap = rad(byName(heading, 'gap_deg'));
  const depth = byName(heading, 'depth_L');
  const strikeS = byName(heading, 'strike_s');
  /** The two banks to either side of the gate, as [direction, half angle]; a bank of no width is none. */
  const banks = (mid: number, gate: number): [number, number][] => {
    const list: [number, number][] = [];
    const lo = mid - arc / 2;
    const hi = mid + arc / 2;
    const a = gate - gap / 2;
    const b = gate + gap / 2;
    if (a - lo > 0) list.push([(lo + a) / 2, (a - lo) / 2]);
    if (hi - b > 0) list.push([(b + hi) / 2, (hi - b) / 2]);
    return list;
  };
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const rider = c.state.rider.pos;
      const mid = dist(rider, ring) > 0 ? bearing(ring, rider) : c.own.aim + TURN / 2;
      // PICK (l.441 "a 36-degree opening along a legal exit" names no place in the arc; l.447 "stay clear of
      // its edges as it narrows": the gate has a bank to either side; l.40 "Place at least one opening each
      // phase within a 2 L ride from a legal safe route", and F6 is the loop's last slot): the gate lies beside
      // the rider's bearing on the side the lord's bearing is, its near edge on the rider's bearing at the
      // most, so that the way through it leads toward the lord. "Rotate the arc if needed": the gate to the
      // other side next, then on the rider's bearing.
      const toLord = dist(c.body.pos, ring) > 0 ? wrap(bearing(ring, c.body.pos) - mid) : 0;
      const turn = Math.max(-gap / 2, Math.min(gap / 2, toLord));
      const of = c.ctx.ticks(strikeS);
      const placements = [turn, -turn, 0].map((g) =>
        banks(mid, mid + g).map(([dir, halfAngle]): Shape => ({ kind: 'sector', x: ring.x, y: ring.y, rInner: inner, rOuter: outer, dir, halfAngle })));
      // Each bank is PRINTED, whole, from this tick to the front's last live tick (l.28 "Marks never track
      // after lock"; l.31 "Marks that outlast the wind-up remain as an active outline until the last damaging
      // frame"; the lead's ruling of Dec 6, 2026, 10:16 AM MT): the strike rewrites the hazard's own shape
      // into the front, and a hazard with no printed footprint is drawn from the shape that hurts, so the told
      // banks left the ground the tick the front began (LORD 59, MEASURED). The word is the contract's of a
      // fan whose front travels inside it (T53, DANGER_MARK_KINDS).
      for (const s of placements[firstLegal(c, strikeAt, placements)]!) {
        const h = lay(c, this, s, strikeAt, of);
        h.mark = { kind: 'cone.front', shape: { ...wholeOf(h.shape) }, from: c.state.clock.tick };
      }
      return of;
    },
    strike(c, t, of) {
      // The front's leading edge goes from the outer radius to the inner one in the strike's time; it comes
      // out of the outer edge, so no part of it lies beyond that (geometry.ts, head).
      const lead = outer - ((outer - inner) * (t + 1)) / of;
      for (const h of laid(c)) {
        if (h.shape.kind !== 'sector') continue;
        h.phase = 'live';
        h.shape = { ...h.shape, rInner: lead, rOuter: Math.min(outer, lead + depth) };
      }
    },
  };
}

/**
 * F7 Crown of Rime (l.452 to l.459): "Leave a center refuge radius 1.8 L and a continuous 75-degree clear
 * wedge on the nearest legal bearing. Mark two bands outside the refuge, split at radius 4.05 L and extending
 * to the 6.25 L rim ... the outer band goes live through 0.45 s ... At 0.90 s ... the inner band stays live
 * through 1.50 s ... The wedge and refuge never fill."
 */
function crownOfRime(code: string, heading: string): LordCard {
  const refuge = byName(heading, 'refuge_L');
  const wedge = rad(byName(heading, 'wedge_deg'));
  const split = byName(heading, 'split_L');
  const strikeS = byName(heading, 'strike_s');
  // "Four body keys: outer snap at 0.00 s, hip recoil at 0.45 s, staff plant at 0.90 s, wrist release at 1.50 s".
  const outerOn = byName(heading, 'outerOn_s');
  const outerOff = byName(heading, 'outerOff_s');
  const innerOn = byName(heading, 'innerOn_s');
  const innerOff = byName(heading, 'innerOff_s');
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      // PICK (l.452 "on the nearest legal bearing" does not say nearest to what; the card's own source line,
      // l.960, "Share one wedge ... and use it to return to the planted staff"): nearest to the lord's own
      // bearing from the ring's middle, so that the wedge leads to him; toward the gate if he stands on it.
      const home = dist(c.body.pos, ring) > 0 ? bearing(ring, c.body.pos) : gateAngle();
      const bands = (dir: number): Shape[] => {
        const halfAngle = TURN / 2 - wedge / 2;
        // "extending to the 6.25 L rim" (l.452): the wall as it stands (l.28 "Clip damage at the actual ring").
        return [
          { kind: 'sector', x: ring.x, y: ring.y, rInner: split, rOuter: Math.max(split, ring.r), dir: dir + TURN / 2, halfAngle },
          { kind: 'sector', x: ring.x, y: ring.y, rInner: refuge, rOuter: split, dir: dir + TURN / 2, halfAngle },
        ];
      };
      const placements: Shape[][] = [bands(home)];
      for (let i = 1; i <= WEDGE_STEPS / 2; i++) {
        placements.push(bands(home + (TURN * i) / WEDGE_STEPS));
        placements.push(bands(home - (TURN * i) / WEDGE_STEPS));
      }
      const of = c.ctx.ticks(strikeS);
      const [outer, inner] = placements[firstLegal(c, strikeAt, placements)]!;
      lay(c, this, outer!, strikeAt, of).own['part'] = 'outer';
      lay(c, this, inner!, strikeAt, of).own['part'] = 'inner';
      return of;
    },
    strike(c, t) {
      const live = (h: Hazard, on: number, off: number): void => {
        if (t >= c.ctx.ticks(off)) spend(c, h);
        else if (t >= c.ctx.ticks(on)) h.phase = 'live';
      };
      for (const h of laid(c)) {
        if (h.own['part'] === 'outer') live(h, outerOn, outerOff);
        else live(h, innerOn, innerOff);
      }
    },
  };
}

/**
 * F3's wait. HIS RULING (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, point 3; the lead's mail of 3:45
 * AM MT, C.3): "from the end of F3's strike, for as long as the rider is outside the wall drawn in, the lord
 * is as in a phase break, unhittable and harmless (ENEMIES-lords.md l.38), shown as one (shield hatch and text
 * cue, l.42); he tells nothing (l.411); the open sector keeps the sign of a rim that does not hurt (l.31). All
 * of it ends on the tick the rider stands inside. One switch, on." Nothing is built for l.411's "harmless rim
 * reset" (the same ruling: "defined nowhere"). Off: he waits as long, tells nothing, and can be hit while he
 * waits (the build of LORD 5 rev 1).
 */
export const F3_WAIT_SHIELDS: boolean = true;

/**
 * F3's wait and the knight's health. THE RULING (the manager's mail BUILD-57, Dec 4, 2026, 12:10 PM MT, in
 * Brandon's place; the lead's mails of 12:17 and 12:24 PM MT): "IN F3'S WAIT THE KNIGHT'S HEALTH DOES NOT MEND
 * BY TIME, from the end of F3's strike until the tick he stands inside. Nothing else of his changes." "One
 * switch, on." The lords say it by the contract's word (R110, BossFight.regenHeld; frame.ts, holdMend) and the
 * rider reads it in rider.regen. It follows the wait and not the shield: with F3_WAIT_SHIELDS off he still
 * waits, and the health still does not mend. Off: the key is never written.
 * PICK (the lead's mail of 12:30 PM MT, taken there): what else grows by time in the wait goes on, a spent
 * shield charge of the Iron Bulwark, the Unbroken Charge's block clock and the armed snares; the ruling
 * names health alone. To undo: the same key read in the weapons' block clocks.
 */
export const F3_WAIT_HOLDS_MEND: boolean = true;

export function sovereign(_ctx: Ctx, section: LordSection, _kit: LordKit): Lord {
  const h = section.cardHeading;
  const rim = byName(h['F3']!, 'rim_L');
  // The phase F3 opens, from 1: the place of his one-time entry card in the plan's order.
  const rimPhase = section.entry.indexOf('F3') + 1;
  if (rimPhase < 1) throw new Error(`${section.name}: the Fight order names F3 the entry card of no phase`);
  return {
    section,
    helpers: null,
    // PICK (l.411 "or the card falls back to a harmless rim reset"; l.43 a Rise again resumes "without
    // replaying one-time phase entry cards"; l.376 Phase III keeps "the smaller ice rim already made by F3"):
    // when F3 was cut short before the wall stood (a Rise again in it, or the second gate reached in it), the
    // wall still comes in, harmless and with no card: from then on it stands at the rider's outer edge or at
    // the new rim, whichever is farther out, and only ever comes in, as in F3's own strike.
    tend(c) {
      const ring = c.fight.ring!;
      const { own } = c;
      const tick = c.state.clock.tick;
      // F3's wait (the ruling above F3_WAIT_SHIELDS). The frame calls this before it ends a step, so the wait
      // ends, and F3's recovery begins, on the very tick the rider stands inside.
      // PICK (the ruling: "What inside means (his whole circle or his pivot) is your pick, logged"): his whole
      // circle. The wall stands at his outer edge while he is outside (F3's strike), so he stands inside on
      // the tick the wall has come in to the new rim.
      const under = own.card === 'F3' && (own.step === 'tell' || own.step === 'strike');
      const past = own.card === 'F3' && own.step === 'strike' && tick >= own.from + own.strikeTicks;
      if (past) {
        ring.r = Math.max(rim, Math.min(ring.r, dist(c.state.rider.pos, ring) + c.kit.riderBodyR));
        // (The tick the wall stands on the rim is written by the card's end, on this very tick.)
        own.until = ring.r > rim ? tick + 1 : tick;
      }
      // A warned rim the wall has stood on is no rim to come: it is taken off once F3 is not under way (a
      // card cut short whose wall came in with no card, below).
      if (ring.next && ring.next.at !== undefined && !under) delete ring.next;
      // As in a phase break: the frame's shield for a card (frame.ts, shield; LordOwn.shielded) turns every hit
      // away, takes him off the weapons' targets and shows the shield hatch (seam.ts, lordView). The frame
      // drops it at a Rise again and at the next tell; here it falls on the tick the rider stands inside.
      const waits = F3_WAIT_SHIELDS && past && ring.r > rim;
      if (waits !== own.shielded) shield(c, waits);
      // The knight's health does not mend by time for as long as the wait stands (the ruling above
      // F3_WAIT_HOLDS_MEND): written from the end of F3's strike while he is outside, taken away on the tick
      // he stands inside. The frame takes it away at a gate, at the death and at a Rise again.
      holdMend(c, F3_WAIT_HOLDS_MEND && past && ring.r > rim);
      if (c.own.phase < rimPhase || ring.r <= rim || c.own.step === 'dying') return;
      // F3 has not had its turn yet in the break before it, and has it now in its own tell and strike.
      if (c.own.phase === rimPhase && (c.own.step === 'break' || under)) return;
      // The wall comes in from this tick, whatever tick the cut card had warned: slabs that had not risen
      // yet (a card cut in its tell, or one that never had its turn) rise now, and it is said (V3).
      if (!ring.next || ring.next.from > tick) {
        ring.next = { r: rim, from: tick };
        say(c, 'rimRises');
      }
      ring.r = Math.max(rim, Math.min(ring.r, dist(c.state.rider.pos, ring) + c.kit.riderBodyR));
      arrive(c);
      holdInRing(c.fight, c.body);
      // A gate can cancel F3 before its own wait starts. Hold the last
      // break pose, not a new gate or attack, until the rider fits inside.
      if (own.phase > rimPhase && own.step === 'break' && tick >= own.until && ring.r > rim) {
        own.until = tick + 1;
        holdMend(c, F3_WAIT_HOLDS_MEND);
      }
      // Cancelling the card sinks its props, not the moving wall. Keep
      // the same inward brackets until the rider's whole body is inside.
      const sign = own.props.find(p => p.card === 'F3' && p.kind === 'rim');
      if (ring.r <= rim) {
        if (sign) own.props = own.props.filter(p => p !== sign);
      } else if (sign) {
        sign.shape = glacierBand(c, rim);
        sign.until = tick + 1;
      } else {
        own.props.push({ card: 'F3', kind: 'rim', shape: glacierBand(c, rim), from: tick, until: tick + 1, solid: false });
      }
    },
    cards: {
      F1: borealSweep('F1', h['F1']!),
      F2: needles('F2', h['F2']!),
      F3: glacier('F3', h['F3']!),
      F4: lowDiamonds('F4', h['F4']!),
      // "Only the named Hit follow-up can start while a warning-marked area from the previous card remains
      // live: ... F5 to F2" (l.33).
      F5: glassFaults('F5', h['F5']!, 'F2'),
      F6: avalancheGate('F6', h['F6']!),
      F7: crownOfRime('F7', h['F7']!),
    },
  };
}
