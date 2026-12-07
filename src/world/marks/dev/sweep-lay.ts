// Castellan Vane's two swept cones, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'sweep'`): the
// sheet of a swept cone's edge (the mapper's row O1474; the lead's ruling of Dec 5, 2026, 3:56 AM MT: "red
// first on a dev lay that hands the word by hand, a sheet each ... TO ME FIRST").
//
// The cone is the rules' own, by the rules' own tools and the cards' own measures: nothing of the lay is
// written again but the few lines of src/sim/boss/lords/cards.ts (fanCard: `arc`, the tell's whole fan and the
// strike's fan that grows from the edge the blade entered at) and of vane.ts (which way each card's blade
// crosses: V1 with the state's growing angle, V5 against it), mirrored here line for line. Should those
// change, this page shows the old lay. It types no number of the game: the angle, the reach, the class and
// the two times are read from the card by name (game-plan/ENEMIES-lords.md l.61 to l.66 and l.105 to l.110,
// through src/data). No lord stands here (ownerId -1) and no strength is written: the page runs no rules
// and hurts nobody. The tell is `share` run at the still (the tick its tell began is written:
// Hazard.tellAt, which the scene reads the share from).
//
// THE CONE WITH A HOLE (the lead's ruling of Dec 6, 2026, 4:36 AM MT: "W2 Crooked Axe: SWEPT, a build of its
// own for the cone with the hole ... a sheet first"): the Horned Warden's W2, by the same tools, its measures
// the reads of src/sim/boss/lords/warden.ts (the card W2: the angle, the reach and the near edge of its
// Tell, its blade with the state's growing angle), mirrored here line for line.
//
// THE CONE OF A BEAM (the same ruling: "F1 Boreal Sweep: SWEPT, a stripe 0.75 L broad in the thin edge's place
// and NO fill behind it: only the beam hurts"): the Winter Sovereign's F1, by the same tools, its measures the
// reads of src/sim/boss/lords/sovereign.ts (borealSweep: the angle and the reach of its Tell, the breadth and
// the seconds of its Strike; the fan of the beam's whole sweep from a point behind his front foot; in the
// strike the beam alone, a lane from the foot, with the state's growing angle), mirrored here line for line.
//
// THE REVERSE CONE WITH ITS DISK (the same ruling: "A6 Hung Chain's cone: SWEPT, the strike's blade decides,
// the card's two notches kept on it"): the Ashen Monarch's A6, by the same tools, its measures the reads of
// src/sim/boss/lords/monarch.ts (hungChain: the disk's radius, the cone's angle and reach of its When, the
// strike's seconds, the keys the disk clears at and the head enters at, the head's angle; the disk at the
// rider, the cone from the middle of his body straight away from the rider; in the strike the disk live
// until it clears, the cone in its tell until the head enters and then the head's wedge alone, crossing
// with the state's growing angle), mirrored here line for line.
//
// A dev tool: no file of the game reads it.
import { levels, settingNumber } from '../../../data/index';
import { addEnemy, addHazard, parseLevelId, shapeBox, shapeHoled } from '../../../sim/contract/index';
import type { DamageClass, Enemy, Hazard, Shape, SimData, State, Vec } from '../../../sim/contract/index';
import { bodyIdOf } from '../../../sim/boss/kit';
import { classOf, nameOf, timesOf } from '../../../sim/boss/lords/cards';
import { along, fan, lane, rad } from '../../../sim/boss/lords/geometry';
import { crossing } from '../../../sim/boss/lords/late';
import { PLACE, lordHealth, lordKit, lordSection, measure, named } from '../../../sim/boss/lords/numbers';

export type SweepWhich = 'V1' | 'V5' | 'W2' | 'F1' | 'A6';

/** vane.ts, the cards V1 and V5, warden.ts, the card W2, and sovereign.ts, the card F1: the way each blade crosses. */
const TURN_OF: Readonly<Record<SweepWhich, 1 | -1>> = { V1: 1, V5: -1, W2: 1, F1: 1, A6: 1 };

export interface SweepCard {
  code: SweepWhich;
  name: string;
  cls: DamageClass;
  /** The fan's whole angle in radians, its reach in L, the tell's and the strike's seconds. */
  full: number;
  reach: number;
  /** The fan's near edge in L: 0 where it has no hole. */
  inner: number;
  /** The beam's breadth in L, of a cone only a beam hurts in; else 0. `reach` is then the beam's length from the foot. */
  wide: number;
  /**
   * Of a reverse cone with a disk at the rider (A6), else 0 each: the disk's radius in L, the head's angle in
   * radians, and the seconds of the strike the disk clears at and the head enters the fan at.
   */
  disk: number;
  wedge: number;
  diskOffS: number;
  headOnS: number;
  tellS: number;
  strikeS: number;
  turn: 1 | -1;
}

/**
 * Of a beam's cone: how far behind the foot its fan is drawn from. Nought: the fan is the plan's cone from
 * the foot itself, and the mark's print is widened by the painter (sweep.ts, THE FAN; the lead's order of
 * Dec 6, 2026, 11:59 AM MT). Before that the rules' wider cone about the whole sweep was laid from behind
 * the foot (LORD 59: half the breadth over the sine of the half angle).
 */
export const backOf = (_card: SweepCard): number => 0;

/** The card as the data holds it. Throws where the data names no such card or no class for it. */
export function sweepCardOf(which: SweepWhich): SweepCard {
  for (const row of levels) {
    const attack = row.lord?.attacks.find((a) => a.code === which);
    if (!attack) continue;
    const heading = `${attack.code}. ${attack.heading}`;
    const cls = classOf(heading);
    if (cls === null) throw new Error(`The card "${heading}" names no class of damage`);
    // warden.ts, the card W2: the same reads of the card's Tell ("the outer 1.05 L to 2.5 L of a 100-degree
    // sweep": the near edge has no name, it is the Tell's first measure in L).
    if (which === 'W2') return {
      code: which, name: nameOf(heading), cls,
      full: rad(named(heading, 'Tell', 'angle_deg')),
      reach: named(heading, 'Tell', 'to_L'),
      inner: measure(heading, 'Tell', 'L', PLACE.FIRST),
      wide: 0, disk: 0, wedge: 0, diskOffS: 0, headOnS: 0,
      tellS: named(heading, 'Tell', 'time_s'),
      strikeS: named(heading, 'Strike', 'duration_s'),
      turn: TURN_OF[which],
    };
    // sovereign.ts, borealSweep: the same reads of the card's Tell and of its Strike; cards.ts, timesOf: of its Tell's time.
    if (which === 'F1') return {
      code: which, name: nameOf(heading), cls,
      full: rad(measure(heading, 'Tell', 'degree', PLACE.FIRST)),
      reach: measure(heading, 'Tell', 'L', PLACE.FIRST),
      inner: 0,
      wide: measure(heading, 'Strike', 'L', PLACE.FIRST), disk: 0, wedge: 0, diskOffS: 0, headOnS: 0,
      tellS: named(heading, 'Tell', 'time_s'),
      strikeS: measure(heading, 'Strike', 's', PLACE.FIRST),
      turn: TURN_OF[which],
    };
    // monarch.ts, hungChain: the same reads of the card's When, Strike and Keys; cards.ts, timesOf: of its Tell's time.
    if (which === 'A6') return {
      code: which, name: nameOf(heading), cls,
      full: rad(measure(heading, 'When', 'degree', PLACE.FIRST)),
      reach: measure(heading, 'When', 'L', PLACE.SECOND),
      inner: 0, wide: 0,
      disk: measure(heading, 'When', 'L', PLACE.FIRST),
      wedge: rad(measure(heading, 'Strike', 'degree', PLACE.FIRST)),
      diskOffS: measure(heading, 'Keys', 's', PLACE.SECOND),
      headOnS: measure(heading, 'Keys', 's', PLACE.THIRD),
      tellS: timesOf(heading).tellS,
      strikeS: measure(heading, 'Strike', 's', PLACE.FIRST),
      turn: TURN_OF[which],
    };
    return {
      code: which, name: nameOf(heading), cls,
      // cards.ts, sweepCard: the same reads of the card's Strike; timesOf: of its Tell.
      full: rad(named(heading, 'Strike', 'angle_deg')),
      reach: named(heading, 'Strike', 'to_L'),
      inner: 0,
      wide: 0, disk: 0, wedge: 0, diskOffS: 0, headOnS: 0,
      tellS: named(heading, 'Tell', 'time_s'),
      strikeS: named(heading, 'Strike', 'duration_s'),
      turn: TURN_OF[which],
    };
  }
  throw new Error(`No lord of the levels has a card of the code ${which}`);
}

export interface SweepAsk {
  /**
   * True: a stand-in stone's strip is cut out of the cone along its middle way (`STONE`); not of a beam's cone
   * nor of one with a disk. 'through': the strip as the plan's one holed mark lays it, from a stone inside the
   * cone on out past the cone's paint (`STONE_THROUGH`; LA7-gloaming-glade.md l.53).
   */
  stone?: boolean | 'through';
  /** The apex: the lord's front foot. */
  at: Vec;
  /** The locked aim, in radians. */
  aim: number;
  /** The tick of the still. */
  tick: number;
  /** In its strike, `spent` of the strike's time run; else in its tell, `share` of it run (0 to 1 each). */
  live: boolean;
  share: number;
  spent: number;
  /**
   * Of a beam's cone in its strike: true, the hazard stays the WHOLE fan (what the request asks of the rules,
   * for the painter with the word); else it is the beam alone, as the rules hold it today.
   */
  whole?: boolean;
  /** Of a reverse cone with a disk (A6): the rider's place, where the disk is laid. `at` is then the middle of the lord's body and `aim` the cone's own way, straight away from the rider. */
  rider?: Vec;
}

/** The tick of a strike of `of` ticks at `spent` of its time run. */
const tickOf = (of: number, spent: number): number => Math.min(of - 1, Math.round((of - 1) * (spent > 0 ? (spent < 1 ? spent : 1) : 0)));

/** Of a beam's cone in its strike at `spent` of its time: the beam's middle line about the aim (sovereign.ts, borealSweep, strike: `dir`). */
export function beamLine(card: SweepCard, aim: number, spent: number): number {
  const of = Math.max(1, Math.round(card.strikeS * settingNumber('sim_step_hz')));
  const share = of > 1 ? tickOf(of, spent) / (of - 1) : 1;
  return aim - (card.turn * card.full) / 2 + card.turn * card.full * Math.min(1, share);
}

/**
 * Of a reverse cone with a disk (A6) in its strike at `spent` of its time (monarch.ts, hungChain, strike):
 * whether the disk is still live, and the head's wedge as the rules hold it then, or null before it enters.
 */
export function headAt(card: SweepCard, at: Vec, aim: number, spent: number): { disk: boolean; head: (Shape & { kind: 'sector' }) | null } {
  const hz = settingNumber('sim_step_hz');
  const of = Math.max(1, Math.round(card.strikeS * hz));
  const t = tickOf(of, spent);
  const on = Math.round(card.headOnS * hz);
  const disk = t < Math.round(card.diskOffS * hz);
  if (t < on) return { disk, head: null };
  const share = of - 1 > on ? (t - on) / (of - 1 - on) : 1;
  return { disk, head: crossing(at, aim, card.full, card.wedge, card.reach, share, card.turn) };
}

/** Lay the cone into a state, in its tell at the share asked or in its strike. */
export function laySweep(state: State, card: SweepCard, ask: SweepAsk): Hazard {
  const hz = settingNumber('sim_step_hz');
  const run = Math.max(1, Math.round(card.tellS * hz));
  const of = Math.max(1, Math.round(card.strikeS * hz));
  const held = (v: number): number => (v > 0 ? (v < 1 ? v : 1) : 0);
  // cards.ts, fanCard: `arc`.
  const arc = (dir: number, half: number): Shape => ({ ...fan(ask.at, dir, half, card.reach), rInner: card.inner });
  let shape = arc(ask.aim, card.full / 2);
  let liveAt = ask.tick + run - Math.round(run * held(ask.share));
  if (card.disk > 0) {
    // monarch.ts, hungChain: the disk at the rider and the cone, one tell; in the strike the disk live until
    // it clears (then spent: not laid), the cone in its tell until the head enters, then the head alone.
    const t = ask.live ? tickOf(of, ask.spent) : 0;
    if (ask.live) liveAt = ask.tick - t;
    const now = ask.live ? headAt(card, ask.at, ask.aim, ask.spent) : { disk: true, head: null };
    const more = { ownerId: -1, owner: 'boss' as const, attack: card.name, class: card.cls, tellAt: liveAt - run, liveAt, endAt: liveAt + of, once: true };
    if (ask.rider && now.disk) addHazard(state, { ...more, phase: ask.live ? 'live' : 'tell', shape: { kind: 'circle', x: ask.rider.x, y: ask.rider.y, r: card.disk }, own: { card: card.code, part: 'disk' } });
    return addHazard(state, { ...more, phase: now.head ? 'live' : 'tell', shape: now.head && ask.whole !== true ? now.head : shape, own: { card: card.code, part: 'sweep' } });
  }
  if (card.wide > 0) {
    // The plan's cone from the foot (backOf); in the strike the beam alone, a lane from the foot.
    const back = backOf(card);
    const from = along(ask.at, ask.aim, -back);
    shape = { kind: 'sector', x: from.x, y: from.y, rInner: 0, rOuter: card.reach + back, dir: ask.aim, halfAngle: card.full / 2 };
    if (ask.live) {
      liveAt = ask.tick - tickOf(of, ask.spent);
      if (ask.whole !== true) shape = lane(ask.at, beamLine(card, ask.aim, ask.spent), card.reach, card.wide);
    }
  } else if (ask.live) {
    // cards.ts, fanCard, strike: at the strike's tick `t` the fan is live from the edge the blade entered at
    // to its leading edge.
    const t = Math.min(of - 1, Math.round((of - 1) * held(ask.spent)));
    const swept = (card.full * (t + 1)) / of;
    shape = arc(ask.aim + card.turn * (swept / 2 - card.full / 2), swept / 2);
    liveAt = ask.tick - t;
  }
  // A stone on the cone's middle way (the cut cone's stills): the strip behind it is cut out of the cone, as
  // the rules' shape with a hole. No card of a lord lays one: a stand-in of this page, hand-set.
  const through = ask.stone === 'through';
  const near = along(ask.at, ask.aim, card.inner + (card.reach - card.inner) * (through ? STONE_THROUGH.from : STONE.from));
  const far = along(ask.at, ask.aim, through ? card.reach + settingNumber('mark_paint_outset_L') * STONE_THROUGH.past : card.inner + (card.reach - card.inner) * STONE.to);
  return addHazard(state, {
    ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: ask.live ? 'live' : 'tell',
    // The rules' Hazard holds no shape with a hole yet (types.ts, Hazard.shape: AnyShape); the scene's model
    // reads one all the same (model.ts, wholeOf and holeOf of `h.shape`), as dev/pack-state.ts lays its holed ring.
    shape: ask.stone === true || through ? (shapeHoled(shape, shapeBox(near.x, near.y, far.x, far.y, settingNumber('boggart.lee_width_L') / 2)) as unknown as Shape) : shape,
    tellAt: liveAt - run, liveAt, endAt: liveAt + of, once: true, own: { card: card.code },
  });
}

/**
 * The page's own (no size of the game): where the strip behind a stand-in stone begins and ends on the
 * cone's middle way, as shares of the way from the cone's near end to its reach: it crosses the reach, so
 * the cut meets the circle where the fill's pieces meet. Its width is the plan's `boggart.lee_width_L`.
 */
export const STONE = { from: 0.6, to: 1.15 } as const;

/**
 * The page's own (no size of the game): the strip that runs THROUGH the cone's far edge, as the strip behind
 * a stone of the plan does (LA7-gloaming-glade.md l.53): it begins at `from`, a share of the way from the
 * cone's near end to its reach, and ends `past` times the paint's growth beyond the reach, so that the hole
 * as it is seen (hole.ts, seenHole: drawn in by the growth) still ends beyond the paint.
 */
export const STONE_THROUGH = { from: 0.3, past: 3 } as const;

/**
 * The lord whose cone it is, standing with his front foot at the apex (the lead, Dec 6, 2026, 3:15 AM MT:
 * "with the lord's body (stand-in or painted) at the apex"): the body the rules bring to the gate
 * (src/sim/boss/lords/frame.ts, lordWarning, mirrored here line for line: his id by the catalogue, his two
 * radii and his health by the data), set where frame.ts frontFoot puts the foot of a body that aims so: his
 * hurt radius back down the aim. He runs no rules here, aims at nobody and hurts nobody.
 */
export function layLord(state: State, data: SimData, foot: Vec, aim: number, middle = false): Enemy {
  const { land, level } = parseLevelId(state.meta.start.level);
  const kit = lordKit(data, land);
  // `middle`: `foot` is the middle of his body (A6's cone is drawn from there, monarch.ts) and `aim` the way he faces.
  const pos = middle ? { x: foot.x, y: foot.y } : { x: foot.x - Math.cos(aim) * kit.hurtR, y: foot.y - Math.sin(aim) * kit.hurtR };
  const hp = lordHealth(data, land, level);
  return addEnemy(state, {
    body: bodyIdOf(data, land, lordSection(data, land).name), role: 'the lord', hpClass: 'Lord', form: 'boss', owner: 'boss',
    pos, prev: { ...pos }, vel: { x: 0, y: 0 }, radius: kit.bodyR, hurtRadius: kit.hurtR, hp, maxHp: hp,
    spawnTick: 0, onScreenTick: 0, targetable: false, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
    facing: { x: Math.cos(aim), y: Math.sin(aim) },
  });
}
