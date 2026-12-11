// THE TWO ATTACKS OF THE PLAN THAT SHOW A MARK AS A PREVIEW, HAND-SET for the marks' dev page of a pack
// (dev/pack-state.ts, `lay: 'preview'`): the sheet of the look of a preview (the keeper's rows O1476 and
// O1910, one row by the lead's ruling of Dec 10, 2026, 3:24 PM MT: "Make that sheet first, in the four
// windows, on the palest and the darkest floor"; game-plan/GAME-PLAN-settings.md l.173 to l.180: "to be
// judged before the build on the sheet of R6 First Light ... and on the second lane of S4 Cross Swoop").
//
//   'cross': the stronger Sky-lord's S4 Cross Swoop (game-plan/ENEMIES-bosses.md l.465: "two Stampede lanes
//     forming an X through the rider's position, each 1.8 L wide, crossing at right angles ... The second
//     lane is a preview until its own fill starts"), laid as src/sim/boss/skylord.ts lays the two: the first
//     in its tell, the second a hazard in its tell whose printed footprint says `preview: true` and whose
//     own tell begins when the first dive ends.
//   'light': the Dawn Archon's R6 First Light (game-plan/ENEMIES-lords.md l.719: "Four alternating sectors,
//     each 90 degrees from center to rim. Mark the first opposite pair and outline the later opposite pair
//     with separate dashes ... Leave a refuge of radius 1.5 L at the center"), laid as
//     src/sim/boss/lords/archon.ts lays the four: the first pair in its tell, the later pair with the
//     footprint's kind `cone` and `preview: true`.
// Every size and time of a card is the data's, by the names those two files read them by. HAND-SET, and said
// so on the sheet: where the X stands and how long its lanes are, the ring's radius under First Light and the
// axis of its first pair are the page's own (the rules take them from a fight this page does not run). No
// strength is written: the page runs no rules and hurts nobody.
//
// A dev tool: no file of the game reads it. It types no number of the game.
import { kitCard, kitCardNumber, settingNumber } from '../../../data/index';
import { addHazard, shapeBox } from '../../../sim/contract/index';
import type { DamageClass, AnyShape, Hazard, Shape, State, Vec } from '../../../sim/contract/index';
import { classOf, nameOf, timesOf } from '../../../sim/boss/lords/cards';
import { PLACE, measure, named } from '../../../sim/boss/lords/numbers';

const TURN = Math.PI * 2;

/** The card of First Light in the lords' plan, as the lords' data names it (numbers.ts of the lords, lordSection: the code, a stop, the heading). */
const LIGHT = 'R6. First Light, The Dawn Archon';

/**
 * The lay's own, no number of the game: the way of the first lane and of the first pair's axis, in turns;
 * how far the outlines keep from the window's edge, in L; where the rider stands under First Light, in the
 * ring's radius from the middle.
 */
export const PREVIEW_LAY = { turn: 0.07, edge: 0.3, rider: 0.6 } as const;

export type PreviewWhich = 'cross' | 'light';

export interface CrossCard { name: string; cls: DamageClass; wideL: number; tellS: number; turn: number }
export interface LightCard { name: string; cls: DamageClass; full: number; refugeR: number; tellS: number; handS: number }

/** Card S4 as the data holds it (skylord.ts, the kit's `cross`: the same reads; "Heavy each", l.467). */
export function crossCardOf(): CrossCard {
  return { name: kitCard('S4').name, cls: 'Heavy', wideL: kitCardNumber('S4', 'Tell', 'wide_L'), tellS: settingNumber('skylord.cross.tell_s'), turn: (settingNumber('skylord.cross.angle_deg') * TURN) / 360 };
}

/** Card R6 as the data holds it (archon.ts, firstLight: the same reads). Throws where the data names no class for it. */
export function lightCardOf(): LightCard {
  const cls = classOf(LIGHT);
  if (cls === null) throw new Error(`The card "${LIGHT}" names no class of damage`);
  return {
    name: nameOf(LIGHT), cls,
    full: (measure(LIGHT, 'When', 'degree', PLACE.FIRST) * TURN) / 360,
    refugeR: named(LIGHT, 'When', 'radius_L'),
    tellS: timesOf(LIGHT).tellS,
    handS: named(LIGHT, 'Strike', 'duration_s'),
  };
}

export interface PreviewAsk {
  which: PreviewWhich;
  /** The crossing of the X; the arena's middle under First Light. */
  middle: Vec;
  /** The way of the first lane's length; the axis of the first pair. In radians. */
  way: number;
  /** A lane's length; the ring's radius under First Light. In L. */
  reach: number;
  /** The tick of the still. */
  tick: number;
  /** The share of the first beat's tell that is run at the still (0 to 1). */
  share: number;
  /**
   * The share of the later mark's own tell that is run (0 to 1): the first beat has struck and is laid no
   * more, the later mark is no preview any longer. Left out: the first beat in its tell, the later a preview.
   */
  later?: number;
}

export interface PreviewLaid { first: Hazard[]; later: Hazard[] }

/**
 * Lay the attack into a state at the moment asked. The first beat's marks carry the tick their tell began
 * (`tellAt`), which the game's makers leave to the scene's first sight of them: the page has no earlier
 * picture, and so no first sight, to reckon the share from.
 */
export function layPreview(state: State, ask: PreviewAsk): PreviewLaid {
  const hz = settingNumber('sim_step_hz');
  const share = ask.share > 0 ? (ask.share < 1 ? ask.share : 1) : 0;
  const turned = ask.later !== undefined;
  const laterShare = turned ? (ask.later! > 0 ? (ask.later! < 1 ? ask.later! : 1) : 0) : 0;
  const first: Hazard[] = [];
  const later: Hazard[] = [];
  if (ask.which === 'cross') {
    const card = crossCardOf();
    const run = Math.max(1, Math.round(card.tellS * hz));
    const lane = (way: number): AnyShape => {
      const u = { x: Math.cos(way) * ask.reach / 2, y: Math.sin(way) * ask.reach / 2 };
      return shapeBox(ask.middle.x - u.x, ask.middle.y - u.y, ask.middle.x + u.x, ask.middle.y + u.y, card.wideL / 2);
    };
    if (!turned) {
      const began = ask.tick - Math.round(run * share);
      const liveAt = began + run;
      const endAt = liveAt + run;
      const shape = lane(ask.way);
      first.push(addHazard(state, { ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: 'tell', shape, liveAt, endAt, once: false, own: {}, tellAt: began, mark: { kind: 'stampede', shape, from: began } }));
      const second = lane(ask.way + card.turn);
      later.push(addHazard(state, { ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: 'tell', shape: second, liveAt: endAt + run, endAt: endAt + run * 2, once: false, own: { mark_state: 'preview' }, tellAt: endAt, mark: { kind: 'stampede', shape: second, from: began, preview: true } }));
    } else {
      const began = ask.tick - Math.round(run * laterShare);
      const second = lane(ask.way + card.turn);
      later.push(addHazard(state, { ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: 'tell', shape: second, liveAt: began + run, endAt: began + run * 2, once: false, own: {}, tellAt: began, mark: { kind: 'stampede', shape: second, from: began - run * 2 } }));
    }
    return { first, later };
  }
  const card = lightCardOf();
  const run = Math.max(1, Math.round(card.tellS * hz));
  const hand = Math.max(1, Math.round(card.handS * hz));
  const sector = (axis: number): Shape => ({ kind: 'sector', x: ask.middle.x, y: ask.middle.y, rInner: card.refugeR, rOuter: ask.reach, dir: axis, halfAngle: card.full / 2 });
  if (!turned) {
    const began = ask.tick - Math.round(run * share);
    const liveAt = began + run;
    for (const a of [ask.way, ask.way + TURN / 2]) {
      const shape = sector(a);
      first.push(addHazard(state, { ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: 'tell', shape, liveAt, endAt: liveAt + hand, once: true, own: { card: 'R6', part: 'first' }, tellAt: began }));
    }
    for (const a of [ask.way + TURN / 4, ask.way - TURN / 4]) {
      const shape = sector(a);
      later.push(addHazard(state, { ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: 'tell', shape, liveAt: liveAt + hand, endAt: liveAt + hand * 2, once: true, own: { card: 'R6', part: 'second' }, tellAt: liveAt, mark: { kind: 'cone', shape: { ...shape }, from: began, preview: true } }));
    }
  } else {
    const began = ask.tick - Math.round(hand * laterShare);
    for (const a of [ask.way + TURN / 4, ask.way - TURN / 4]) {
      const shape = sector(a);
      later.push(addHazard(state, { ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: 'tell', shape, liveAt: began + hand, endAt: began + hand * 2, once: true, own: { card: 'R6', part: 'second' }, tellAt: began, mark: { kind: 'cone', shape: { ...shape }, from: began - run } }));
    }
  }
  return { first, later };
}
