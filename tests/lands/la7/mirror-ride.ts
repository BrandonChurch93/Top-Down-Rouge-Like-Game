// The ride of ./mirror-lock.test.ts and ./windup-lock.test.ts: every fight of the land's levels on the real
// loop, the knight riding a round about the fight's body, and each tick of it read after the real step and
// the scene's own tick over the real state: the side the scene shows the body to, what its act says, what
// its fight shows, and the beats the events send of it.
//
// THE HAND is ./elite-ride.ts's (the wave's clock put before the fight, the fights before it done, the
// levels given, his health and the body's filled before every tick): the bed's rider steers the knight till
// the fight's body stands in its fight; from then, on every tick, he rides A ROUND about the body, to the
// place an eighth of a round on from where he is, ROUND_L from it, so that he changes sides of it again and
// again while it tells and strikes.
// PICK (no line of the plan: the tests' own knight): ROUND_L is the length of the Horse-Thief's stretched
// shadow (`horsethief.shadow_length_L`), ./runner-loop.test.ts's distance, which lies inside the range of
// each When of the Runner's cards, so that the Horse-Thief attacks; the same for every body, one hand.
// PICK (the tests' own): SPAN_S seconds of each fight are ridden, or to the tick the body leaves.
//
// No number of the game is typed here: each is asked of the data by its name.
import { BodyMoments } from '../../../src/scenes/level/bodies';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, EnemyAct, InputBody, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { HURT, begin, hands, rideTo } from './elite-ride';
import { land } from './ride';

/** The seconds of a fight that are ridden: a span of the tests, no number of the game. */
export const SPAN_S = 60;
export const SPAN = ticksOf(SPAN_S);
/** How far from the body the knight rides his round (./runner-loop.test.ts's TAIL_L). */
export const ROUND_L = data.number('horsethief.shadow_length_L');
const SLACK_L = HURT / 4;
/** The least ticks from one turn of a body to its next (game-plan/ENEMIES-behaviours.md l.618). */
export const HOLD = ticksOf(data.number('enemy_mirror_hold_s'));

/** The act's word of a wind-up (src/sim/contract/types.ts, EnemyAct.state). */
export const TELL: EnemyAct['state'] = 'tell';

export interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  /** The role its row names; none for a giant and the lord. */
  role: string;
  name: string;
}

/** Every fight of the land's levels, each body and form once, at the first level that holds it. */
export const FIGHTS: Where[] = (() => {
  const out: Where[] = [];
  const seen = new Set<string>();
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    data.level(level).fights.forEach((f, fight) => {
      const r = f.row as { role?: string; strongerForm?: boolean };
      const role = r.role ?? '';
      const name = `${f.card}${role === '' ? '' : ` (${role})`}${r.strongerForm === true ? ', stronger form' : ''}`;
      if (seen.has(name)) return;
      seen.add(name);
      out.push({ level, fight, atS: f.atS, role, name });
    });
  }
  return out;
})();

/** A beat the events sent of the fight's body. */
export interface Beat {
  tick: number;
  attack: string;
  beat: string;
}

/** A tick of the fight, read after the step and the scene's tick. */
export interface Seen {
  tick: number;
  /** The side the scene shows the body to: -1 or 1; 0 where the scene did not see it on this tick. */
  side: number;
  /** The state its act says; none where it has no act. */
  state: EnemyAct['state'] | '';
  /** The first tick of the phase its act says (said aloud under LA7_SAY; no clause reads it). */
  since: number;
  /** The word its fight shows of what the body does (BossFight.pose). */
  pose: string;
  /** The side of the body the knight is on; 0 straight over or under it. */
  knight: number;
}

export interface Ride {
  seed: number;
  /** The tick the body stood in its fight; under 0: never. */
  fought: number;
  ended: string;
  beats: Beat[];
  seen: Seen[];
}

/** The place an eighth of a round on from where the knight is, ROUND_L from the body. */
function round(state: State, body: Enemy): Vec {
  const dx = state.rider.pos.x - body.pos.x;
  const dy = state.rider.pos.y - body.pos.y;
  const d = Math.hypot(dx, dy);
  const ux = d > 0 ? dx / d : 1;
  const uy = d > 0 ? dy / d : 0;
  return { x: body.pos.x + (ux - uy) * Math.SQRT1_2 * ROUND_L, y: body.pos.y + (ux + uy) * Math.SQRT1_2 * ROUND_L };
}

export function ride(w: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state: State = sim.state;
  const scene = new BodyMoments();
  const out: Ride = { seed, fought: -1, ended: 'the span', beats: [], seen: [] };
  let id = -1;
  for (let steps = 0; state.run.end === null && steps < cap && out.seen.length < SPAN; steps += 1) {
    hands(state, id);
    const was = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs: InputBody[] = bed.inputs(state);
    if (was !== undefined && state.boss !== null && state.run.overlay === null) inputs = rideTo(state, round(state, was), SLACK_L);
    const events: readonly SimEvent[] = sim.step(inputs).events;
    scene.tick(state);
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === w.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
    }
    if (id < 0) continue;
    const over = events.find((e) => e.type === 'bossKilled' || e.type === 'bossEscaped' || e.type === 'lordKilled');
    if (over !== undefined) {
      out.ended = over.type;
      break;
    }
    const body = state.enemies.find((e) => e.id === id && !e.gone);
    if (body === undefined) continue;
    for (const e of events) if (e.type === 'attackBeat' && e.id === id) out.beats.push({ tick, attack: e.attack, beat: e.beat });
    // A tick the clock did not move on (a hand of cards is up) is read once.
    if (out.seen[out.seen.length - 1]?.tick === tick) continue;
    out.seen.push({ tick, side: scene.facingOf(id, tick), state: body.act?.state ?? '', since: body.act?.since ?? -1, pose: fight?.pose ?? '', knight: Math.sign(state.rider.pos.x - body.pos.x) });
  }
  return out;
}

/**
 * The states of an act in which the plan locks the side: "Mirroring locks during a tell and a strike" (the
 * card, l.17). The plan's own two, typed here and not read of the scene, so that a scene that locks fewer is
 * seen.
 */
export const LOCKED: readonly EnemyAct['state'][] = [TELL, 'strike'];
/** The act says a state in which the plan locks the side. */
export const locked = (s: Seen): boolean => s.state !== '' && LOCKED.includes(s.state);

/** A tick on which the side shown is another than on the tick before, and what was read on that tick before. */
export interface Turn extends Seen {
  before: Seen;
}
export const turns = (seen: Seen[]): Turn[] => seen.flatMap((s, i) => (i > 0 && seen[i - 1]!.side !== s.side ? [{ ...s, before: seen[i - 1]! }] : []));
