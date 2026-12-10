// THE DROWNED BARON'S B5 THE TOLL RETURNS, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'toll'`):
// the sheet of its two signs (the lead's order of Dec 9, 2026, 11:53 PM MT: "one stripe for the outward wake,
// two dotted stripes for the inward surge ... A sheet at true size, computer and upright phone, palest and
// darkest floor"; numbers.ts, TOLL_SIGNS; toll.ts).
//
// The one hazard is the rules' own, by the rules' own tools and the card's own measures: nothing of the lay
// is written again but the few lines of src/sim/boss/lords/baron.ts (tollReturns: `whole`, the tell and the
// three parts of the strike; `gapped`), mirrored here line for line. Should those change, this page shows
// the old lay. It types no number of the game: the reach, the depth, the notch and the times are read from
// the card by name (game-plan/ENEMIES-lords.md l.261 to l.270, through src/data). No lord made it (ownerId
// -1) and no strength is written: the page runs no rules and hurts nobody.
//
// THE CARD: the hazard says the card's code (Hazard.card), as the lead ruled the signs are read. The lords'
// frame does not write it yet (src/sim/boss/lords/frame.ts, lay: `own: { card }` alone) and the scene hands
// no card of a hazard to a row (src/scenes/level/model.ts, hazard): the page hands it by hand
// (dev/toll-hand.ts).
//
// A dev tool: no file of the game reads it.
import { settingNumber } from '../../../data/index';
import { addHazard } from '../../../sim/contract/index';
import type { DamageClass, Hazard, Shape, State, Vec } from '../../../sim/contract/index';
import { classOf, nameOf, timesOf } from '../../../sim/boss/lords/cards';
import { PLACE, measure, named } from '../../../sim/boss/lords/numbers';
import { TOLL_SIGNS } from '../numbers';

const TURN = Math.PI * 2;

/**
 * The lay's own, no number of the game: the way of the dry notch, in turns (down the screen), and where the
 * rider stands in it, in the card's reach from the seal.
 */
export const TOLL_LAY = { notchTurn: 0.25, rider: 0.8 } as const;

export interface TollCard {
  name: string;
  cls: DamageClass;
  /** The reach and the front's depth in L, the notch in radians; the tell's and the strike's seconds; the second of the strike the wake ends at and the one the crest starts back at. */
  reach: number;
  depth: number;
  notch: number;
  tellS: number;
  strikeS: number;
  outEndS: number;
  backAtS: number;
}

/** The card as the data holds it. Throws where the data names no class for it. */
export function tollCardOf(): TollCard {
  const heading = TOLL_SIGNS.heading;
  const cls = classOf(heading);
  if (cls === null) throw new Error(`The card "${heading}" names no class of damage`);
  return {
    name: nameOf(heading), cls,
    // baron.ts, tollReturns: the same reads of the card.
    reach: named(heading, 'Strike', 'radius_L'),
    depth: named(heading, 'Strike', 'deep_L'),
    notch: (named(heading, 'When', 'angle_deg') * TURN) / 360,
    tellS: timesOf(heading).tellS,
    strikeS: named(heading, 'Strike', 'duration_s'),
    outEndS: measure(heading, 'Strike', 's', PLACE.THIRD),
    backAtS: measure(heading, 'Strike', 's', PLACE.FOURTH),
  };
}

/** The ticks of the card: of its tell, of its strike, the strike's tick the wake ends at and the one the crest starts back at. */
export function tollTicks(card: TollCard): { tell: number; strike: number; outEnd: number; backAt: number } {
  const hz = settingNumber('sim_step_hz');
  const ticks = (s: number): number => Math.max(1, Math.round(s * hz));
  return { tell: ticks(card.tellS), strike: ticks(card.strikeS), outEnd: ticks(card.outEndS), backAt: ticks(card.backAtS) };
}

export interface TollAsked {
  /** The drain seal: the ring's middle. */
  middle: Vec;
  /** The tick of the still. */
  tick: number;
  /** The beat of the still: the tell, the wake out, the harmless drop, the crest back in. */
  beat: 'tell' | 'wake' | 'drop' | 'surge';
  /** How much of that beat is run (0 to 1). */
  share: number;
}

// baron.ts, gapped.
function gapped(at: Vec, rInner: number, rOuter: number, gapDir: number, gap: number): Shape & { kind: 'sector' } {
  const dir = gapDir + TURN / 2;
  return { kind: 'sector', x: at.x, y: at.y, rInner, rOuter, dir: dir > TURN / 2 ? dir - TURN : dir, halfAngle: TURN / 2 - gap / 2 };
}

/**
 * Lay the card's one hazard into a state at the beat asked. Says the hazard, the way of its notch and the
 * strike's tick of the still (-1 in the tell).
 */
export function layToll(state: State, card: TollCard, ask: TollAsked): { hazard: Hazard; notch: number; t: number } {
  const n = tollTicks(card);
  const share = ask.share > 0 ? (ask.share < 1 ? ask.share : 1) : 0;
  const dir = TOLL_LAY.notchTurn * TURN;
  const whole = gapped(ask.middle, 0, card.reach, dir, card.notch);
  // The strike's tick of the still, by the beat: the wake's ticks, the drop's, the crest's.
  const span = ask.beat === 'wake' ? [0, n.outEnd] : ask.beat === 'drop' ? [n.outEnd, n.backAt] : [n.backAt, n.strike];
  const t = ask.beat === 'tell' ? -1 : Math.min(span[1]! - 1, span[0]! + Math.floor((span[1]! - span[0]!) * share));
  const liveAt = ask.beat === 'tell' ? ask.tick + n.tell - Math.round(n.tell * share) : ask.tick - t;
  let shape: Shape = whole;
  let phase: Hazard['phase'] = 'tell';
  // baron.ts, tollReturns, strike.
  if (t >= 0 && t < n.outEnd) {
    const front = (card.reach * (t + 1)) / n.outEnd;
    phase = 'live';
    shape = gapped(ask.middle, Math.max(0, front - card.depth), front, dir, card.notch);
  } else if (t >= n.backAt) {
    const front = card.reach - (card.reach * (t - n.backAt + 1)) / Math.max(1, n.strike - n.backAt);
    phase = 'live';
    shape = gapped(ask.middle, Math.max(0, front), Math.min(card.reach, front + card.depth), dir, card.notch);
  }
  const hazard = addHazard(state, {
    ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase,
    shape, tellAt: liveAt - n.tell, liveAt, endAt: liveAt + n.strike, once: true, own: { card: TOLL_SIGNS.card }, card: TOLL_SIGNS.card,
    // baron.ts, tollReturns, tell: the zone is printed whole from the tell's first tick to the crest's last.
    mark: { kind: 'cone.front', shape: { ...whole }, from: liveAt - n.tell },
  });
  return { hazard, notch: dir, t };
}
