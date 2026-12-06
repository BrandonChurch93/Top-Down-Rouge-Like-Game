// The two lanes of land 1 that the plan gives way A, for the marks' dev page of a pack (dev/pack-state.ts,
// `lay: 'lane'`): the sheet of the lane's travelling chevrons (the mapper's row O1630; the lead's order of
// Dec 5, 2026, 11:58 AM MT: "the lanes travelling chevrons as a SHEET FIRST (way A ...), wide and upright
// phone, on a Charge lane and a Stampede lane, at the game size and 300 percent").
//
// IN THE ORDER A PLAYER MEETS THEM (game-plan/ENEMIES-behaviours.md l.48: "Quick Cut-in when an elite, a
// giant, a boss or a lord uses it ..., and Crow Sweep: Charge or Stampede lane | A: travelling chevrons"):
//   'charge': an elite Pack Flanker's Cut-in (l.131: "Charge lane FX6-2, 0.72 s; two chevrons slide down
//     the line and stop at the far rim"; l.132: "1.50 L long by 0.52 L wide, Hit"), laid as the enemies'
//     module lays it (src/sim/enemies/index.ts, strikeHazard): from its maker's feet along the locked
//     bearing, its mark the card's rectangle (the kind `lane`), its maker the body.
//   'stampede': the Crow Sweep (l.115: "Stampede lane for ev_stampede_warn_s ...; moving chevrons cover the
//     crossing"; l.117: "1.40 L wide, straight from entry edge to the opposite camera boundary"), laid as
//     the crows' hand lays it (src/sim/enemies/crow.ts, lockSweep): no body's, its mark the card's
//     rectangle (the kind `stampede`), from one edge of the window to the other and beyond both.
//   'breaker': the Siege-Breaker Ogre's Breaker Charge (game-plan/ENEMIES-bosses.md l.260: "Charge lane
//     (FX6-2, FX6-3), as wide as the body, 1.6 L, and 8 L long or to the ring wall if that is nearer ...; the
//     lighter fill sweeps from the Ogre's feet to the far end in 1.1 s with two chevrons running along it";
//     the lead's row of Dec 5, 2026, 8:05 PM MT), laid as the fight's frame lays it (src/sim/boss/index.ts,
//     runLane and layTell): from the body's front along the locked aim, as wide as the body's hurt radius
//     twice, the Charge's length long (no ring wall and no solid stands here), the hazard the capsule that
//     lies in the lane and its mark the card's rectangle (the kind `lane`), its maker the body.
// Every size and time is the data's, by the names those read them by. No strength is written and no
// hand's own bag: the page runs no rules and hurts nobody. The tell is `share` run at the still (the tick
// its tell began is written: Hazard.tellAt, which the scene reads the share from).
//
// A dev tool: no file of the game reads it. It types no number of the game.
import { settingNumber } from '../../../data/index';
import { addHazard, shapeBox } from '../../../sim/contract/index';
import type { DamageClass, Hazard, State, Vec } from '../../../sim/contract/index';
import { laneBox, laneTold } from '../../../sim/boss/lane';
import { classOf, num } from '../../../sim/enemies/reads';

const CUT_IN = 'Cut-in, Pack Flanker';
const SWEEP = 'Crow Sweep, Carrion Crow-Swarm event only';

export type LaneWhich = 'charge' | 'stampede' | 'breaker';

/** The Breaker Charge as the fight's kit names it (src/sim/boss/kit.ts, breaker.charge: its name, its code and its class). */
const BREAKER = { name: 'Breaker Charge', code: 'B1', cls: 'Heavy' as DamageClass } as const;

export interface LaneCard { name: string; cls: DamageClass; wideL: number; tellS: number; strikeS: number; kind: 'lane' | 'stampede' }

/** The card of a lane, as the data holds it; a Cut-in's and a Breaker Charge's length besides (a crossing's is the window's). */
export function laneCardOf(which: LaneWhich): LaneCard & { reachL: number } {
  if (which === 'charge') {
    return { name: CUT_IN.split(',')[0]!.trim(), cls: classOf(CUT_IN), wideL: num(CUT_IN, 'laneWidth_L'), tellS: num(CUT_IN, 'tell_s'), strikeS: num(CUT_IN, 'strike_s'), reachL: num(CUT_IN, 'reach_L'), kind: 'lane' };
  }
  if (which === 'breaker') {
    const long = settingNumber('breaker.charge.length_L');
    return { name: BREAKER.name, cls: BREAKER.cls, wideL: settingNumber('enemy_boss_hurt_radius_L') * 2, tellS: settingNumber('breaker.charge.tell_s'), strikeS: long / settingNumber('breaker.charge.pace_L_per_s'), reachL: long, kind: 'lane' };
  }
  return { name: SWEEP.split(',')[0]!.trim(), cls: classOf(SWEEP), wideL: num(SWEEP, 'laneWidth_L'), tellS: settingNumber('ev_stampede_warn_s'), strikeS: 0, reachL: 0, kind: 'stampede' };
}

export interface LaneAsk {
  which: LaneWhich;
  /** The lane's first end: a Cut-in's maker's feet; a crossing's entry end. */
  from: Vec;
  /** The way of its length, in radians. */
  way: number;
  /** A crossing's length (a Cut-in's is its card's). */
  long?: number;
  /** The tick of the still. */
  tick: number;
  /** In its strike's first tick; else in its tell. */
  live: boolean;
  /** The share of the tell that is run at the still (0 to 1). */
  share: number;
  /** The body that made it, by its id (a Cut-in's); -1 for none. */
  maker: number;
}

export interface LaneLaid { from: Vec; to: Vec; half: number; hazard: Hazard }

/** Lay the lane into a state, in its tell at the share asked or in its strike's first tick. */
export function layLane(state: State, ask: LaneAsk): LaneLaid {
  const card = laneCardOf(ask.which);
  const hz = settingNumber('sim_step_hz');
  const run = Math.max(1, Math.round(card.tellS * hz));
  const share = ask.share > 0 ? (ask.share < 1 ? ask.share : 1) : 0;
  const began = ask.live ? ask.tick - run : ask.tick - Math.round(run * share);
  const liveAt = began + run;
  const long = ask.which === 'stampede' ? Math.max(0, ask.long ?? 0) : card.reachL;
  const to = { x: ask.from.x + Math.cos(ask.way) * long, y: ask.from.y + Math.sin(ask.way) * long };
  if (ask.which === 'breaker') {
    const lane = { x0: ask.from.x, y0: ask.from.y, x1: to.x, y1: to.y, r: card.wideL / 2 };
    const hazard = addHazard(state, {
      ownerId: ask.maker, owner: 'boss', attack: card.name, card: BREAKER.code, class: card.cls, phase: ask.live ? 'live' : 'tell',
      shape: laneTold(lane), tellAt: began, liveAt, endAt: liveAt + Math.max(1, Math.round(card.strikeS * hz)), once: false, own: {},
      mark: { kind: 'lane', shape: laneBox(lane), from: began },
    });
    return { from: { ...ask.from }, to, half: card.wideL / 2, hazard };
  }
  const shape = shapeBox(ask.from.x, ask.from.y, to.x, to.y, card.wideL / 2);
  const hazard = addHazard(state, {
    ownerId: ask.maker, owner: 'enemies', attack: card.name, class: card.cls, phase: ask.live ? 'live' : 'tell',
    shape, tellAt: began, liveAt, endAt: liveAt + Math.max(1, Math.round(card.strikeS * hz)), once: true, own: {},
    mark: { kind: card.kind, shape, from: began },
  });
  return { from: { ...ask.from }, to, half: card.wideL / 2, hazard };
}
