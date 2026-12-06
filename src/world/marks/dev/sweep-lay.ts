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
// A dev tool: no file of the game reads it.
import { levels, settingNumber } from '../../../data/index';
import { addEnemy, addHazard, parseLevelId } from '../../../sim/contract/index';
import type { DamageClass, Enemy, Hazard, Shape, SimData, State, Vec } from '../../../sim/contract/index';
import { bodyIdOf } from '../../../sim/boss/kit';
import { classOf, nameOf } from '../../../sim/boss/lords/cards';
import { fan, rad } from '../../../sim/boss/lords/geometry';
import { PLACE, lordHealth, lordKit, lordSection, measure, named } from '../../../sim/boss/lords/numbers';

export type SweepWhich = 'V1' | 'V5' | 'W2';

/** vane.ts, the cards V1 and V5, and warden.ts, the card W2: the way each blade crosses. */
const TURN_OF: Readonly<Record<SweepWhich, 1 | -1>> = { V1: 1, V5: -1, W2: 1 };

export interface SweepCard {
  code: SweepWhich;
  name: string;
  cls: DamageClass;
  /** The fan's whole angle in radians, its reach in L, the tell's and the strike's seconds. */
  full: number;
  reach: number;
  /** The fan's near edge in L: 0 where it has no hole. */
  inner: number;
  tellS: number;
  strikeS: number;
  turn: 1 | -1;
}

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
      tellS: named(heading, 'Tell', 'time_s'),
      strikeS: named(heading, 'Strike', 'duration_s'),
      turn: TURN_OF[which],
    };
    return {
      code: which, name: nameOf(heading), cls,
      // cards.ts, sweepCard: the same reads of the card's Strike; timesOf: of its Tell.
      full: rad(named(heading, 'Strike', 'angle_deg')),
      reach: named(heading, 'Strike', 'to_L'),
      inner: 0,
      tellS: named(heading, 'Tell', 'time_s'),
      strikeS: named(heading, 'Strike', 'duration_s'),
      turn: TURN_OF[which],
    };
  }
  throw new Error(`No lord of the levels has a card of the code ${which}`);
}

export interface SweepAsk {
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
  if (ask.live) {
    // cards.ts, fanCard, strike: at the strike's tick `t` the fan is live from the edge the blade entered at
    // to its leading edge.
    const t = Math.min(of - 1, Math.round((of - 1) * held(ask.spent)));
    const swept = (card.full * (t + 1)) / of;
    shape = arc(ask.aim + card.turn * (swept / 2 - card.full / 2), swept / 2);
    liveAt = ask.tick - t;
  }
  return addHazard(state, {
    ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: ask.live ? 'live' : 'tell',
    shape, tellAt: liveAt - run, liveAt, endAt: liveAt + of, once: true, own: { card: card.code },
  });
}

/**
 * The lord whose cone it is, standing with his front foot at the apex (the lead, Dec 6, 2026, 3:15 AM MT:
 * "with the lord's body (stand-in or painted) at the apex"): the body the rules bring to the gate
 * (src/sim/boss/lords/frame.ts, lordWarning, mirrored here line for line: his id by the catalogue, his two
 * radii and his health by the data), set where frame.ts frontFoot puts the foot of a body that aims so: his
 * hurt radius back down the aim. He runs no rules here, aims at nobody and hurts nobody.
 */
export function layLord(state: State, data: SimData, foot: Vec, aim: number): Enemy {
  const { land, level } = parseLevelId(state.meta.start.level);
  const kit = lordKit(data, land);
  const pos = { x: foot.x - Math.cos(aim) * kit.hurtR, y: foot.y - Math.sin(aim) * kit.hurtR };
  const hp = lordHealth(data, land, level);
  return addEnemy(state, {
    body: bodyIdOf(data, land, lordSection(data, land).name), role: 'the lord', hpClass: 'Lord', form: 'boss', owner: 'boss',
    pos, prev: { ...pos }, vel: { x: 0, y: 0 }, radius: kit.bodyR, hurtRadius: kit.hurtR, hp, maxHp: hp,
    spawnTick: 0, onScreenTick: 0, targetable: false, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
    facing: { x: Math.cos(aim), y: Math.sin(aim) },
  });
}
