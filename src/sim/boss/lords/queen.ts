// The Gloaming Queen, the lord of the Gloaming Glade (game-plan/ENEMIES-lords.md l.550 to l.648): her eight
// cards and her two Gloam Hounds.
// G1 Thorn Courtesy is a leading edge of thorns that runs out through a fan, G2 Mirror Court a ribbon down one
// true line whose trodden length stays live a little after the strike, G3 Bad Ground for Dancing a ring band
// with one blank gap, G4 Loose the Pale Hunt the one-time entry of Phase II that calls the hounds, G5 Kindly
// Lie a disk on the rider, G6 Thorn Through Glass a whole line live for the strike, G7 Silver Footfall a step
// of her own body toward the rider and a disk where she stops, G8 Last Court two fans about the rosette with
// a front that runs out through each, round a refuge and two seams.
// Her copies (G2, G5, G6, G7, G8) are figures and nothing else: they stand in the bag's props (seam.ts), have
// no mark, no body and no hit, and no rule reads them.
// Her order (I: G1, G2, G3. II: G4 once, then G6, G1, G5. III: G7, G1, G2, G8), her fallback (G3), her
// signature (G8), her mount and the land she opens are read from her section of the plan (numbers.ts,
// lordSection).
// No number of the game is typed here: every time, reach, width and angle is the card's own measure in the
// data, read by its name there or by its place in the plan's words (THE SEAM OF THE DATA).
import { cos } from '../../../core/math';
import { attackCard, proseNumber } from '../../../data/index';
import { wholeOf } from '../../contract/index';
import type { BossFigure, Ctx, Shape, Vec } from '../../contract/index';
import { callCard, classOf, nameOf } from './cards';
import { FIRST_BEAT, SECOND_BEAT, followedBy, frontFoot, heldMarks, hold, holdInRing, laid, lay, layLane, sinkProps, spend, wayOut } from './frame';
import type { CardCtx, Lord, LordCard } from './frame';
import type { LordProp } from './seam';
import { TURN, along, bearing, dist, fan, gateAngle, head, rad, toWall } from './geometry';
import { QUARTER, base, curveOf, say, tellSeconds } from './late';
import { PLACE, countWord, lordHelpers, measure, named, words } from './numbers';
import type { LordKit, LordSection } from './numbers';

export const QUEEN_LAND = 7;

/** The kind of a copy of hers among the bag's props. */
export const COPY = 'copy';

/** The fineness of the search for a legal turn of a pair or of a copy: a fineness of the search, no number of the game. */
const TURN_STEPS = 32;

/**
 * A copy of hers stands at a place until a tick, when the place is legal floor.
 * PICK (G2 l.575 "Omit each copy that cannot use legal floor" does not say what legal floor is for a figure
 * with no body): a place where her own body would stand inside the ring's wall.
 */
function legalFloor(c: CardCtx, at: Vec): boolean {
  const ring = c.fight.ring!;
  return dist(at, ring) <= ring.r - c.body.radius;
}
/** A copy among the bag's props carries its number among the fight's figures (contract 3, B14: "the ids are the fight's own, from 1"). */
type Copy = LordProp & { id: number };
/** The name, in the bag's lasting memory (frame.ts, `LordOwn.keep`), of the fight's last figure number: a number must not come twice in a fight. */
const FIGURE_SEQ = 'figureSeq';
function copyAt(c: CardCtx, code: string, at: Vec, until: number): boolean {
  if (!legalFloor(c, at)) return false;
  const shape: Shape = { kind: 'circle', x: at.x, y: at.y, r: c.body.radius };
  const last = c.own.keep?.[FIGURE_SEQ];
  const id = (typeof last === 'number' ? last : 0) + 1;
  c.own.keep = { ...c.own.keep, [FIGURE_SEQ]: id };
  const copy: Copy = { card: code, kind: COPY, shape, from: c.state.clock.tick, until, solid: false, id };
  c.own.props.push(copy);
  return true;
}
/**
 * The moments of her copies (contract 3, V3: bossBeat). The two of a leaving are a copy's own word of its
 * end (seam.ts, `LordProp.sinks`): the frame says it on the tick the copy is taken off, by her card's end, a
 * gate, a Rise again and her death alike.
 * PICK (V3 names three moments and no line says which leaving is which): the copy that goes because her
 * health fell is 'figureVanishes' (G6, l.626 "vanishes on the Queen's first hit"); every other leaving is
 * 'figuresFold' (l.579 "the two copies fold").
 */
const APPEAR = 'figuresAppear';
const FOLD = 'figuresFold';
const VANISH = 'figureVanishes';
/**
 * The copies standing now, written for the scene as the contract's figures (contract 3, B14). The bag's
 * props stay what the cards move; this is their picture, written where the frame writes what the fight
 * says of itself (frame.ts, the lord's `shown`: the end of each of the frame's steps), so it is true on
 * every tick, the tick of a gate, a Rise again and her death among them.
 * PICK (B14 gives a figure a `facing` and no line says which way a copy looks): the way she looks herself.
 */
function showFigures(c: CardCtx): void {
  const facing = cos(c.own.face) < 0 ? -1 : 1;
  const now: BossFigure[] = (c.own.props.filter((p) => p.kind === COPY) as Copy[])
    .map((p) => ({ id: p.id, kind: COPY, body: c.body.body, x: (p.shape as { x: number }).x, y: (p.shape as { y: number }).y, facing, since: p.from, until: p.until }) satisfies BossFigure)
    .sort((a, b) => a.id - b.id);
  if (now.length > 0) c.fight.figures = now;
  else delete c.fight.figures;
}
/**
 * The tell of a card with copies stands (frame.ts, the card's `told`: the way-out check let it through): its
 * copies are said, and carry the word of their end from here. A placement the frame gave to the fallback is
 * never said or folded, and is gone before it is shown.
 */
function copiesTold(c: CardCtx): void {
  const mine = c.own.props.filter((p) => p.kind === COPY && p.card === c.own.card);
  if (mine.length === 0) return;
  for (const p of mine) p.sinks = FOLD;
  say(c, APPEAR);
}
/** The copies for which `goes` says so are taken off, with the word each carries. */
function foldCopies(c: CardCtx, goes: (p: LordProp) => boolean): void {
  sinkProps(c, (p) => p.kind === COPY && goes(p));
}
/** The copies of a card fold. */
function fold(c: CardCtx, code: string): void {
  foldCopies(c, (p) => p.card === code);
}
/**
 * The tick a card's plain recovery ends when its strike has so many ticks: "the two copies fold" in it (l.579).
 * An open recovery is longer: the lord's own tend moves the tick to the recovery's end when it begins (below).
 */
function foldAt(c: CardCtx, card: LordCard, strikeAt: number, of: number): number {
  return strikeAt + of + c.ctx.ticks(card.recoveryS);
}

/** Ordinal words of the plan's prose ("between the second and fourth keys"): words of English, no numbers of the game. */
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
function ordinal(word: string): number {
  const at = ORDINALS.indexOf(word.toLowerCase());
  if (at < 0) throw new Error(`"${word}" is no place in a row the Queen's reader knows`);
  return at + 1;
}

/**
 * G1 Thorn Courtesy (l.564 to l.571): "Within 2.6 L on its slot. Face the rider ... the 110-degree fan ...
 * Wand flicks a moving 0.55 L deep leading edge of thorns to 2.6 L within that fan ... Spent ground
 * disappears behind the edge."
 */
function thornCourtesy(code: string, heading: string): LordCard {
  const within = measure(heading, 'When', 'L', PLACE.FIRST);
  const full = rad(named(heading, 'Tell', 'angle_deg'));
  const strikeS = named(heading, 'Strike', 'duration_s');
  const depth = named(heading, 'Strike', 'deep_L');
  const reach = measure(heading, 'Strike', 'L', PLACE.SECOND);
  return {
    ...base(code, heading),
    // PICK (l.564 "Within 2.6 L" names no point to measure from): from the middle of her body, as V1's
    // range is taken (cards.ts, fanCard).
    ready: (c) => dist(c.state.rider.pos, c.body.pos) <= within,
    tell(c, strikeAt) {
      // PICK (G1 l.565 names no point the fan is drawn from): her front foot, as V1's fan is (l.66).
      const at = frontFoot(c, c.own.aim);
      c.own.mem['x'] = at.x;
      c.own.mem['y'] = at.y;
      const of = c.ctx.ticks(strikeS);
      const h = lay(c, this, fan(at, c.own.aim, full / 2, reach), strikeAt, of);
      // The fan is PRINTED, whole, from this tick to the edge's last live tick (l.28 "Marks never track after
      // lock"; l.31 "Marks that outlast the wind-up remain as an active outline until the last damaging
      // frame"; the lead's ruling of Dec 6, 2026, 10:16 AM MT): the strike rewrites the hazard's own shape
      // into the edge of thorns, and a hazard with no printed footprint is drawn from the shape that hurts, so
      // the told fan left the ground the tick the bud broke the floor (LORD 59, MEASURED). The word is the
      // contract's of a fan whose front travels inside it (T53, DANGER_MARK_KINDS). What of the fan is shown
      // spent behind the edge (l.567 "Spent ground disappears behind the edge") is the picture's, from the
      // front the scene hands on beside the whole mark (src/contracts/world.ts, WorldItem.part).
      h.mark = { kind: 'cone.front', shape: { ...wholeOf(h.shape) }, from: c.state.clock.tick };
      return of;
    },
    strike(c, t, of) {
      const h = laid(c)[0];
      if (!h) return;
      // The edge runs from her foot to the fan's reach in the strike's time, the fan's whole width across.
      const lead = (reach * (t + 1)) / of;
      h.phase = 'live';
      h.shape = { kind: 'sector', x: c.own.mem['x'] as number, y: c.own.mem['y'] as number, rInner: Math.max(0, lead - depth), rOuter: lead, dir: c.own.aim, halfAngle: full / 2 };
    },
  };
}

/** The tell of a card by the data's attack card (DV15). */
function tellOf(heading: string): number {
  const tellS = attackCard('lords', heading).tell_s;
  if (tellS === undefined) throw new Error(`"${heading}": the data's attack card names no tell`);
  return tellS;
}

/**
 * G2 Mirror Court (l.575 to l.582): "Place one translucent copy 60 degrees to each side of the line from
 * arena center to the Queen, at radius 4.5 L. If she is centered use the gate axis. Omit each copy that cannot
 * use legal floor. Lock the true line through the rider to first rim stop ... True 0.9 L wide Bolt line from
 * the queen to the rim ... The thorn-glass ribbon runs down the one real line at 6.0 L per 0.50 s; strike
 * duration is the marked length divided by that pace ... glass points stand in the footprint traversed,
 * extending the live area only behind the front. The active line ... stays live until 0.45 s after the
 * strike ends, from the same hit budget."
 */
function mirrorCourt(code: string, heading: string): LordCard {
  const beside = rad(measure(heading, 'When', 'degree', PLACE.FIRST));
  const copyR = named(heading, 'When', 'radius_L');
  const wide = named(heading, 'Tell', 'wide_L');
  // "at 6.0 L per 0.50 s": the Strike's first length in its first time; its third time is the linger after
  // the strike (its second is the longest strike).
  const paceL = measure(heading, 'Strike', 'L', PLACE.FIRST);
  const paceS = measure(heading, 'Strike', 's', PLACE.FIRST);
  const lingerS = measure(heading, 'Strike', 's', PLACE.THIRD);
  return {
    // THE SEAM OF THE DATA: the measures' file names no time of this Tell, where two times stand ("1.55 s"
    // and the copies' "first 0.30 s"), so the frame's timesOf has none to give; the data's attack card names
    // the tell's own (DV15, tell_s) and it is read from there.
    code,
    name: nameOf(heading),
    cls: classOf(heading),
    tellS: tellOf(heading),
    recoveryS: named(heading, 'Recovery', 'duration_s'),
    openS: null,
    call: false,
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      // PICK (l.576 "from the queen to the rim" names no point of her): her front foot, as W5's line is
      // drawn (cards.ts, boltCard).
      const at = frontFoot(c, c.own.aim);
      const length = Math.max(0, toWall(ring, at, c.own.aim));
      const of = Math.max(1, c.ctx.ticks((length * paceS) / paceL));
      // "Tell: True 0.9 L wide Bolt line from the queen to the rim" (l.576): its rectangle is its mark (frame.ts, layLane).
      const h = layLane(c, this, 'boltLine', at, c.own.aim, length, wide, strikeAt, of);
      h.own['x'] = at.x;
      h.own['y'] = at.y;
      h.own['length'] = length;
      const line = dist(c.body.pos, ring) > 0 ? bearing(ring, c.body.pos) : gateAngle();
      for (const side of [-1, 1]) copyAt(c, code, along(ring, line + side * beside, copyR), foldAt(c, this, strikeAt, of));
      return of;
    },
    strike(c, t, of) {
      const h = laid(c)[0];
      if (!h) return;
      const length = h.own['length'] as number;
      const lead = (length * (t + 1)) / of;
      h.phase = 'live';
      // From her foot to the ribbon's front: what it has trodden stays live behind it.
      h.shape = head({ x: h.own['x'] as number, y: h.own['y'] as number }, c.own.aim, length, wide, lead, lead);
      // The strike's last tick: the line is kept, live, under the card's one hit (the frame's hold).
      if (t === of - 1) hold(c, h, c.state.clock.tick + 1 + c.ctx.ticks(lingerS));
    },
    told: copiesTold,
    done(c) {
      fold(c, code);
    },
  };
}

/**
 * G3 Bad Ground for Dancing (l.586 to l.593): "Center on the locked rider point within legal floor. Leave a
 * 65-degree gap aimed inward toward the arena center; if centered, aim it toward the gate ... centre-line
 * radius 2.4 L and band width 0.65 L ... Thorn stems and dark bluebells rise at 0.22 s and stand active
 * inside the ring band to 0.80 s."
 */
function badGround(code: string, heading: string): LordCard {
  const gap = rad(measure(heading, 'When', 'degree', PLACE.FIRST));
  const r = named(heading, 'Tell', 'radius_L');
  const band = measure(heading, 'Tell', 'L', PLACE.SECOND);
  const strikeS = named(heading, 'Strike', 'duration_s');
  const onS = measure(heading, 'Strike', 's', PLACE.SECOND);
  const offS = measure(heading, 'Strike', 's', PLACE.THIRD);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      // PICK (l.586 "Center on the locked rider point within legal floor"): the rider's own point, which is
      // legal floor; a part of the band beyond the wall is no floor and reaches nobody.
      const p = c.state.rider.pos;
      // The plain fallback takes the slot of a card that found no way out: that card's copies are gone.
      foldCopies(c, () => true);
      const open = dist(p, ring) > 0 ? bearing(p, ring) : gateAngle();
      const of = c.ctx.ticks(strikeS);
      // The band is all of the ring but the gap: a part of a ring about the point, its middle opposite the gap.
      lay(c, this, { kind: 'sector', x: p.x, y: p.y, rInner: r - band / 2, rOuter: r + band / 2, dir: open + TURN / 2, halfAngle: (TURN - gap) / 2 }, strikeAt, of);
      return of;
    },
    strike(c, t) {
      for (const h of laid(c)) {
        if (t >= c.ctx.ticks(offS)) spend(c, h);
        else if (t >= c.ctx.ticks(onS)) h.phase = 'live';
      }
    },
  };
}

/**
 * G5 Kindly Lie (l.608 to l.615): "First draw a harmless reflected queen 2.5 L left or right of the real one,
 * whichever side is farthest from the rider; rotate to legal fit ... Real aim goes to the rider's locked
 * point ... One real 1.15 L radius Landing ring ... thorns shutter over the disk at 0.28 s and hold there to
 * 0.93 s".
 */
function kindlyLie(code: string, heading: string): LordCard {
  const aside = measure(heading, 'When', 'L', PLACE.FIRST);
  const r = named(heading, 'Tell', 'radius_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  const onS = measure(heading, 'Strike', 's', PLACE.SECOND);
  const offS = measure(heading, 'Strike', 's', PLACE.THIRD);
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const p = c.state.rider.pos;
      const of = c.ctx.ticks(strikeS);
      lay(c, this, { kind: 'circle', x: p.x, y: p.y, r }, strikeAt, of);
      // PICK (l.608 "2.5 L left or right of the real one, whichever side is farthest from the rider": she
      // faces the locked rider, so her own left and right are as far from him as each other): the left and
      // the right of the screen, the farther of the two from the rider, the left when they are as far.
      // "rotate to legal fit": turned about her by 32nds of a turn, the nearer turn first.
      const sides = [TURN / 2, 0].map((a) => along(c.body.pos, a, aside));
      const first = dist(sides[1]!, p) > dist(sides[0]!, p) ? 0 : TURN / 2;
      const until = foldAt(c, this, strikeAt, of);
      let placed = copyAt(c, code, along(c.body.pos, first, aside), until);
      for (let i = 1; i <= TURN_STEPS / 2 && !placed; i++) {
        for (const s of [1, -1]) placed ||= copyAt(c, code, along(c.body.pos, first + (s * TURN * i) / TURN_STEPS, aside), until);
      }
      return of;
    },
    strike(c, t) {
      for (const h of laid(c)) {
        if (t >= c.ctx.ticks(offS)) spend(c, h);
        else if (t >= c.ctx.ticks(onS)) h.phase = 'live';
      }
    },
    told: copiesTold,
    done(c) {
      fold(c, code);
    },
  };
}

/**
 * G6 Thorn Through Glass (l.619 to l.626): "From the real Queen's mirror, lock a 1 L Bolt line up to 6 L
 * toward the rider or rim. Form one pale false silhouette at a legal 2.2 L offset across the line ... Heavy
 * once from 0.00 s ... the full line of thorns snaps upright ... At 1.25 s ... the line shatters to cutoff."
 * The copy "vanishes on the Queen's first hit or at recovery end" (l.626): the first hit is the lord's own
 * tend's to see (below).
 */
function thornThroughGlass(code: string, heading: string): LordCard {
  const wide = measure(heading, 'When', 'L', PLACE.FIRST);
  const far = named(heading, 'When', 'to_L');
  const aside = measure(heading, 'When', 'L', PLACE.THIRD);
  const strikeS = named(heading, 'Strike', 'duration_s');
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      // PICK (l.619 "From the real Queen's mirror" gives the mirror no place on the floor): her front foot,
      // as her other line is drawn (G2).
      const at = frontFoot(c, c.own.aim);
      const length = Math.max(0, Math.min(far, toWall(c.fight.ring!, at, c.own.aim)));
      const of = c.ctx.ticks(strikeS);
      // "Tell: One true Bolt line" (l.620): its rectangle is its mark (frame.ts, layLane).
      layLane(c, this, 'boltLine', at, c.own.aim, length, wide, strikeAt, of);
      // PICK (l.619 "at a legal 2.2 L offset across the line" names no point of the line and no side): 2.2 L
      // from her own body, square to the line, on the side of the state's growing angle; the other side when
      // that is no legal floor.
      const until = foldAt(c, this, strikeAt, of);
      if (!copyAt(c, code, along(c.body.pos, c.own.aim + QUARTER, aside), until)) copyAt(c, code, along(c.body.pos, c.own.aim - QUARTER, aside), until);
      c.own.mem['hp'] = c.body.hp;
      return of;
    },
    strike(c) {
      for (const h of laid(c)) h.phase = 'live';
    },
    told: copiesTold,
    done(c) {
      fold(c, code);
    },
  };
}

/**
 * G7 Silver Footfall (l.630 to l.637): "Choose a legal destination up to 1.8 L toward the locked rider along
 * a straight visible path; shorten to nearest legal stop. Lock a 1.1 L radius disk at the actual endpoint
 * before moving. Two harmless copies track parallel at fixed 1.65 L left and right offsets, normal to the
 * selected path. If stationary use the gate line. Omit each copy whose swept path is not entirely legal ...
 * Heavy once from 0.00 s. Her stamping heel ... drive the real disk live ... If followed by G1 the disk
 * itself remains live until 1.10 s after strike end; keep its live rim and original one-hit limit."
 */
function silverFootfall(code: string, heading: string): LordCard {
  const far = named(heading, 'When', 'to_L');
  const r = named(heading, 'When', 'radius_L');
  const aside = measure(heading, 'When', 'L', PLACE.THIRD);
  const strikeS = named(heading, 'Strike', 'duration_s');
  const holdS = measure(heading, 'Strike', 's', PLACE.THIRD);
  // "If followed by G1": the follow-up's code is the Strike's own word.
  const followUp = /If followed by (\w+) /.exec(words(heading, 'Strike'))?.[1];
  if (!followUp) throw new Error(`${code}'s Strike names no follow-up for its disk that lingers`);
  // "Ease movement between the second and fourth keys over the actual marked distance" (Wind-up) of "Five
  // wind-up keys" (Keys).
  const between = /between the (\w+) and (\w+) keys/.exec(words(heading, 'Wind-up'));
  const keys = /^(\w+) wind-up keys/.exec(words(heading, 'Keys'));
  if (!between || !keys) throw new Error(`${code} names no keys of its wind-up that her step lies between`);
  const keyCount = countWord(keys[1]!);
  // HIS RULING (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, point 7; the lead's mail of 3:45 AM MT,
  // C.7): "G7: eased, not an even pace (ENEMIES-lords.md l.632), and the disk is locked at the actual endpoint
  // before moving (l.630)". Her step is one ease in and out from the earlier key to the later one over the
  // distance marked: she starts from rest, is fastest midway and comes to rest on the disk's middle.
  // The keys' times are the plan's (game-plan/ENEMIES-animation.md l.46 to l.48, by name from the data since
  // DV16): the tell holds the card's own count of keys or the count its length asks, whichever is more; the
  // last key stands at its named share of the tell and the others evenly before it, the first at the tell's
  // start. LORD 7 rev 1 said "no line names a key's time"; that was wrong, these lines do.
  // The curve is the plan's own between keys (ENEMIES-animation.md l.49, "Between keys each moving layer
  // travels with `ease-in-out`"), its two handles by name from the data's view of the plan's words (DV17,
  // row R23). Her step ends on the fourth key of five, not on the last, so it is not l.49's other curve
  // ("the travel into the last key").
  const ease = curveOf(
    proseNumber('tell_key_curve_x1'),
    proseNumber('tell_key_curve_y1'),
    proseNumber('tell_key_curve_x2'),
    proseNumber('tell_key_curve_y2'),
  );
  /** The share of the tell at which a key of the wind-up stands, the keys counted from one. */
  const keyAt = (c: CardCtx, key: number, tellS: number): number => {
    const number = c.ctx.data.number;
    const count = Math.max(keyCount, number('tell_keys_min'), Math.ceil(tellS / number('tell_key_every_s')));
    return (number('tell_last_key_share') * (key - 1)) / (count - 1);
  };
  /** Her copies' places beside a point of her path. */
  const flanks = (at: Vec, path: number): Vec[] => [-1, 1].map((side) => along(at, path + side * QUARTER, aside));
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      // PICK (l.630 "shorten to nearest legal stop" does not say what stops her): the ring's wall, as every
      // run of a lord's body is stopped (cards.ts, runCard), and the locked rider's own body: she stops where hers
      // would meet his, as her Walk does (frame.ts, walk), so that the step never sets her on him (addendum
      // 008).
      const room = dist(c.state.rider.pos, c.body.pos) - (c.body.radius + c.kit.riderBodyR);
      const travel = Math.max(0, Math.min(far, room, toWall({ x: ring.x, y: ring.y, r: ring.r - c.body.radius }, c.body.pos, c.own.aim)));
      const stop = along(c.body.pos, c.own.aim, travel);
      const of = c.ctx.ticks(strikeS);
      lay(c, this, { kind: 'circle', x: stop.x, y: stop.y, r }, strikeAt, of);
      c.own.mem['x'] = c.body.pos.x;
      c.own.mem['y'] = c.body.pos.y;
      c.own.mem['travel'] = travel;
      c.own.mem['from'] = c.state.clock.tick;
      c.own.mem['strikeAt'] = strikeAt;
      const tellS = tellSeconds(c, strikeAt);
      c.own.mem['stepFrom'] = keyAt(c, ordinal(between[1]!), tellS);
      c.own.mem['stepTo'] = keyAt(c, ordinal(between[2]!), tellS);
      // "If stationary use the gate line": the copies stand to either side of that line.
      const path = travel > 0 ? c.own.aim : gateAngle();
      c.own.mem['path'] = path;
      const until = foldAt(c, this, strikeAt, of);
      const from = flanks(c.body.pos, path);
      const to = flanks(stop, path);
      // A straight path whose two ends are legal floor is legal floor between them (the ring is round).
      from.forEach((p, i) => {
        if (legalFloor(c, to[i]!) && copyAt(c, code, p, until)) c.own.mem[`copy${i}`] = (c.own.props[c.own.props.length - 1] as Copy).id;
      });
      return of;
    },
    tend(c) {
      // She goes the path between the two keys of the wind-up (l.632) and stands at its end from the later
      // one on: "Lock ... before moving" (l.630), "real heel reaches the endpoint; foot rises over disk"
      // (l.632), "no teleport" (l.637). Nothing stops her short of the disk: the wall and the locked rider's
      // body were counted before the disk was locked (tell), a tell holds no stun (frame.ts, frozen), and a
      // rider who rides into her path after the lock does not stop her (the soft shove that parts the two is
      // l.28's and addendum 008's, not this card's). A Rise again or her death in the step ends the card: the
      // disk goes with it and she stands where it caught her.
      const from = c.own.mem['from'] as number;
      const strikeAt = c.own.mem['strikeAt'] as number;
      const travel = c.own.mem['travel'] as number;
      const stepFrom = c.own.mem['stepFrom'] as number;
      const stepTo = c.own.mem['stepTo'] as number;
      const told = (c.state.clock.tick - from + 1) / Math.max(1, strikeAt - from);
      const share = ease(Math.max(0, Math.min(1, (told - stepFrom) / (stepTo - stepFrom))));
      const at = along({ x: c.own.mem['x'] as number, y: c.own.mem['y'] as number }, c.own.aim, travel * share);
      // Her own step begins (contract 3, V3); none where she has no way to go (l.632 "At zero distance").
      if (travel * share > 0 && c.own.mem['stepped'] !== true) {
        c.own.mem['stepped'] = true;
        say(c, 'lordSteps');
      }
      c.body.pos.x = at.x;
      c.body.pos.y = at.y;
      holdInRing(c.fight, c.body);
      // "Two harmless copies track parallel".
      flanks(at, c.own.mem['path'] as number).forEach((p, i) => {
        const id = c.own.mem[`copy${i}`];
        const prop = c.own.props.find((q) => q.card === code && q.kind === COPY && (q as Copy).id === id);
        if (prop) prop.shape = { kind: 'circle', x: p.x, y: p.y, r: c.body.radius };
      });
    },
    strike(c, t, of) {
      for (const h of laid(c)) {
        h.phase = 'live';
        if (t === of - 1 && followedBy(c) === followUp) hold(c, h, c.state.clock.tick + 1 + c.ctx.ticks(holdS));
      }
    },
    told: copiesTold,
    done(c) {
      fold(c, code);
    },
  };
}

/**
 * G8 Last Court (l.641 to l.648): "About the rosette lock two 110-degree sectors to radius 5.5 L, axes 145
 * degrees apart, with center refuge radius 1.65 L. Rotate to keep a reachable clear seam through both ... For
 * each gap use one fake torso outside both true marks if legal ... At 0.00 s ... the true wand sends a 0.7 L
 * deep front toward 5.5 L; at 0.75 s ... that front cuts out ... At 1.10 s she ... launches the other front
 * at the same pace. At 1.85 s ... the second front ends."
 */
function lastCourt(code: string, heading: string): LordCard {
  const full = rad(measure(heading, 'When', 'degree', PLACE.FIRST));
  const reach = measure(heading, 'When', 'L', PLACE.FIRST);
  const apart = rad(measure(heading, 'When', 'degree', PLACE.SECOND));
  const refuge = measure(heading, 'When', 'L', PLACE.SECOND);
  const seamFrom = measure(heading, 'When', 'L', PLACE.THIRD);
  const strikeS = named(heading, 'Strike', 'duration_s');
  const depth = named(heading, 'Strike', 'deep_L');
  // "Four strike body keys: lead bow at 0.00 s, sleeve close at 0.75 s, opposite bow at 1.10 s and elbows
  // close at 1.85 s".
  const firstOff = measure(heading, 'Keys', 's', PLACE.SECOND);
  const secondOn = measure(heading, 'Keys', 's', PLACE.THIRD);
  /** The part of a sector between two radii from the rosette. */
  const court = (c: CardCtx, axis: number, from: number, to: number): Shape => {
    const ring = c.fight.ring!;
    return { kind: 'sector', x: ring.x, y: ring.y, rInner: from, rOuter: to, dir: axis, halfAngle: full / 2 };
  };
  /**
   * "the 35-degree seam counts only from 3.5 L from the rosette outward, the 105-degree seam along its whole
   * length" (l.641): a place in the narrow seam nearer the rosette than that is no way out, though no mark
   * lies on it. The narrow seam is the gap the two axes close on; the refuge is no seam and counts.
   */
  const counts = (c: CardCtx, pair: readonly [number, number], p: Vec): boolean => {
    const ring = c.fight.ring!;
    const out = dist(p, ring);
    if (out <= refuge || out >= seamFrom) return true;
    const mid = (pair[0] + pair[1]) / 2;
    const off = Math.abs((((bearing(ring, p) - mid) % TURN) + TURN + TURN / 2) % TURN - TURN / 2);
    return off > (apart - full) / 2;
  };
  return {
    ...base(code, heading),
    ready: () => true,
    refuge(c, p) {
      const a = c.own.mem['first'];
      const b = c.own.mem['second'];
      return typeof a !== 'number' || typeof b !== 'number' || counts(c, [a, b], p);
    },
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const p = c.state.rider.pos;
      // PICK (l.641 names the angle between the two axes and not where they point; l.28 "Sample the rider's
      // ground point"): the first sector's axis is the rider's bearing from the rosette (her locked aim
      // turned about when he stands on it), the second lies 145 degrees on with the state's growing angle;
      // "Rotate to keep a reachable clear seam through both": the second to the other side next, then the
      // pair turned by 32nds of a turn, the nearer turn first: the first of them that leaves room to answer
      // (l.30), the narrow seam counted only from its named radius outward; the first when none does, and
      // the frame then takes the fallback.
      const first = dist(p, ring) > 0 ? bearing(ring, p) : c.own.aim + TURN / 2;
      const pairs: [number, number][] = [[first, first + apart], [first, first - apart]];
      for (let i = 1; i <= TURN_STEPS / 2; i++) {
        for (const s of [1, -1]) {
          const a = first + (s * TURN * i) / TURN_STEPS;
          pairs.push([a, a + apart]);
        }
      }
      const of = c.ctx.ticks(strikeS);
      const tellS = tellSeconds(c, strikeAt);
      const kept = heldMarks(c).map((h) => h.shape);
      const fit = pairs.findIndex((pair) => wayOut(c, [...pair.map((axis) => court(c, axis, refuge, reach)), ...kept], tellS, (q) => counts(c, pair, q)));
      const picked = pairs[Math.max(0, fit)]!;
      c.own.mem['first'] = picked[0];
      c.own.mem['second'] = picked[1];
      picked.forEach((axis, i) => {
        const h = lay(c, this, court(c, axis, refuge, reach), strikeAt, of);
        h.own['part'] = i === 0 ? 'first' : 'second';
        h.own['axis'] = axis;
        // "One crescent identifies the first and two the second" (l.642): the beat the sector strikes on, for
        // the picture (the contract's Hazard.strikeBeat), written once, here.
        h.strikeBeat = i === 0 ? FIRST_BEAT : SECOND_BEAT;
        // Each sector is PRINTED, whole, from this tick to its front's last live tick, as G1's fan is (l.28,
        // l.31; l.642 "Two real Cone marks ... both lock immediately"; the lead's ruling of Dec 6, 2026, 10:16
        // AM MT): the front that hurts runs out inside it (the strike below). The word is the contract's of a
        // fan whose front travels inside it.
        h.mark = { kind: 'cone.front', shape: { ...wholeOf(h.shape) }, from: c.state.clock.tick };
      });
      // PICK (l.641 "For each gap use one fake torso outside both true marks if legal" names no place in the
      // gap): on the middle bearing of each of the two seams, at the sectors' own reach from the rosette.
      const until = foldAt(c, this, strikeAt, of);
      const mid = (picked[0] + picked[1]) / 2;
      for (const a of [mid, mid + TURN / 2]) copyAt(c, code, along(ring, a, reach), until);
      return of;
    },
    strike(c, t, of) {
      const run = (name: string, on: number, off: number): void => {
        for (const h of laid(c)) {
          if (h.own['part'] !== name) continue;
          if (t >= off) {
            spend(c, h);
            continue;
          }
          if (t < on) continue;
          const lead = refuge + ((reach - refuge) * (t - on + 1)) / (off - on);
          h.phase = 'live';
          h.shape = court(c, h.own['axis'] as number, Math.max(refuge, lead - depth), lead);
        }
      };
      run('first', 0, c.ctx.ticks(firstOff));
      run('second', c.ctx.ticks(secondOn), of);
    },
    told: copiesTold,
    done(c) {
      fold(c, code);
    },
  };
}

export function queen(ctx: Ctx, section: LordSection, _kit: LordKit): Lord {
  const h = section.cardHeading;
  const g4 = h['G4']!;
  return {
    section,
    // "Two base Gloam Hounds at most. G4 calls them once. Post-call rest" (l.558), from the data's view of her
    // fight (numbers.ts, lordHelpers: the body by its id, the most alive at once, the rest after a call).
    helpers: lordHelpers(ctx.data, section.land),
    cards: {
      G1: thornCourtesy('G1', h['G1']!),
      G2: mirrorCourt('G2', h['G2']!),
      G3: badGround('G3', h['G3']!),
      // PICK (G4 l.597 "call two Gloam Hounds from legal opposite points near the stones at radius 5.5 L"
      // names no centre and no first bearing): 5.5 L from the ring's middle, the pair square to the line from
      // her to the locked rider, her left first, as W4's pair is set; each then turns clockwise to the
      // nearest place clear of the rider (cards.ts, legalEntry).
      G4: callCard('G4', g4, (c) => {
        const out = named(g4, 'When', 'radius_L');
        const across = bearing(c.body.pos, c.state.rider.pos);
        return [-1, 1].map((side) => along(c.fight.ring!, across + side * QUARTER, out));
      }),
      G5: kindlyLie('G5', h['G5']!),
      G6: thornThroughGlass('G6', h['G6']!),
      G7: silverFootfall('G7', h['G7']!),
      G8: lastCourt('G8', h['G8']!),
    },
    tend(c) {
      // "the two copies fold" in the recovery (G2 l.579; G5 l.612; G7; G8): a copy stands to its card's
      // recovery's end, the open one's when the recovery is open; a copy of a card that is not under way (a
      // placement the frame found no way out of and gave to the fallback) is gone.
      const under = c.own.step === 'tell' || c.own.step === 'strike' || c.own.step === 'recovery';
      foldCopies(c, (p) => !(under && p.card === c.own.card));
      if (c.own.step === 'recovery') {
        for (const p of c.own.props) if (p.kind === COPY) p.until = c.own.until;
      }
      // "It vanishes on the Queen's first hit" (G6, l.626): her health fell since the card locked.
      if (c.own.card === 'G6' && typeof c.own.mem['hp'] === 'number' && c.body.hp < c.own.mem['hp']) {
        for (const p of c.own.props) if (p.kind === COPY && p.card === 'G6' && p.sinks !== undefined) p.sinks = VANISH;
        fold(c, 'G6');
      }
    },
    // The picture of her copies, on every tick and at each hit and rest (contract 3, B14).
    shown: showFigures,
  };
}
