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
//   'fan': an elite Skirmisher's Fan Shot (ENEMIES-behaviours.md l.255: "0.92 s for three separate Bolt lines
//     rising together: centre, 18 degrees left and 18 degrees right"; l.257: "three disks ..., 0.22 L
//     diameter each, 5.00 L maximum travel"), the first Bolt lines a player of land 1 meets (its Skirmisher
//     is the Brigand Crossbowman, l.688), for the sheet of the Bolt's track (GAME-PLAN-settings.md l.150 to
//     l.159; the lead's word of Dec 5, 2026, 1:19 PM MT: "the Bolts track red first, a sheet to me first").
//     Laid as the Skirmisher's hand lays its lines (src/sim/enemies/skirmisher.ts, startTell and rayShape:
//     a capsule a ray from its maker's place, as wide as the shot, the shot's reach long; no wall and no
//     ridge stands here), each a hazard of its own that is spent on the tick its tell ends. HAND-SET, AND
//     NOT AS THE GAME PRINTS IT TODAY: that hand writes no `mark` and no `tellAt` on its lines, so the scene
//     tells the painter no kind of them; here each line prints the kind `boltLine` with its own capsule
//     from the tick its tell began, as an elite's shot does (src/sim/enemies/elites/play.ts).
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
import { rayBearings } from '../../../sim/enemies/skirmisher';

const CUT_IN = 'Cut-in, Pack Flanker';
const SWEEP = 'Crow Sweep, Carrion Crow-Swarm event only';
const FAN = 'Fan Shot, elite Skirmisher';

export type LaneWhich = 'charge' | 'stampede' | 'breaker' | 'fan';

/** The Breaker Charge as the fight's kit names it (src/sim/boss/kit.ts, breaker.charge: its name, its code and its class). */
const BREAKER = { name: 'Breaker Charge', code: 'B1', cls: 'Heavy' as DamageClass } as const;

export interface LaneCard { name: string; cls: DamageClass; wideL: number; tellS: number; strikeS: number; kind: 'lane' | 'stampede' | 'boltLine' }

/** The card of a lane, as the data holds it; a Cut-in's and a Breaker Charge's length besides (a crossing's is the window's). */
export function laneCardOf(which: LaneWhich): LaneCard & { reachL: number } {
  if (which === 'charge') {
    return { name: CUT_IN.split(',')[0]!.trim(), cls: classOf(CUT_IN), wideL: num(CUT_IN, 'laneWidth_L'), tellS: num(CUT_IN, 'tell_s'), strikeS: num(CUT_IN, 'strike_s'), reachL: num(CUT_IN, 'reach_L'), kind: 'lane' };
  }
  if (which === 'breaker') {
    const long = settingNumber('breaker.charge.length_L');
    return { name: BREAKER.name, cls: BREAKER.cls, wideL: settingNumber('enemy_boss_hurt_radius_L') * 2, tellS: settingNumber('breaker.charge.tell_s'), strikeS: long / settingNumber('breaker.charge.pace_L_per_s'), reachL: long, kind: 'lane' };
  }
  if (which === 'fan') {
    return { name: FAN.split(',')[0]!.trim(), cls: classOf(FAN), wideL: num(FAN, 'shotDiameter_L'), tellS: num(FAN, 'tell_s'), strikeS: num(FAN, 'shotTravel_s'), reachL: num(FAN, 'shotReach_L'), kind: 'boltLine' };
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

export interface LaneLaid { from: Vec; to: Vec; half: number; hazard: Hazard; ends?: Vec[] }

/** The far ends of a fan's lines from `from` along `way`, the centre first, as the Skirmisher's hand takes its bearings. */
export function fanEnds(from: Vec, way: number): Vec[] {
  const long = num(FAN, 'shotReach_L');
  return rayBearings(FAN, { x: Math.cos(way), y: Math.sin(way) }).map((d) => ({ x: from.x + d.x * long, y: from.y + d.y * long }));
}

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
  if (ask.which === 'fan') {
    const ends = fanEnds(ask.from, ask.way);
    const lines = ends.map((end) => {
      const line = { kind: 'capsule' as const, x0: ask.from.x, y0: ask.from.y, x1: end.x, y1: end.y, r: card.wideL / 2 };
      return addHazard(state, {
        ownerId: ask.maker, owner: 'enemies', attack: card.name, class: card.cls, phase: 'tell',
        shape: line, tellAt: began, liveAt, endAt: liveAt, once: true, own: {},
        mark: { kind: 'boltLine', shape: { ...line }, from: began },
      });
    });
    return { from: { ...ask.from }, to: ends[0]!, half: card.wideL / 2, hazard: lines[0]!, ends };
  }
  const shape = shapeBox(ask.from.x, ask.from.y, to.x, to.y, card.wideL / 2);
  const hazard = addHazard(state, {
    ownerId: ask.maker, owner: 'enemies', attack: card.name, class: card.cls, phase: ask.live ? 'live' : 'tell',
    shape, tellAt: began, liveAt, endAt: liveAt + Math.max(1, Math.round(card.strikeS * hz)), once: true, own: {},
    mark: { kind: card.kind, shape, from: began },
  });
  return { from: { ...ask.from }, to, half: card.wideL / 2, hazard };
}
