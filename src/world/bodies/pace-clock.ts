import type { WorldItem } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { APART_SHARE } from './clip';
import { bodyOfPlan, eliteClipTable, gaitSpeedL, heavyClipTable, regularClipTable, stepHz } from './plan';

interface Pace {
  normal: number;
  burst: number;
  above: number;
}

type Gait = Pace | 'flight' | null;
const regular = new Map<string, Gait>();
const elites = new Map<string, Gait>();
const rise = ticksOf(behaviourAttackNumber('Split, Splitter on death', 'rise_s'));

// Do the roster lookup and convert poses/second to cycles/tick once per skin and tier.
function readPace(look: string, elite: boolean): Gait {
  let body;
  try {
    body = bodyOfPlan(look, elite);
  } catch {
    // Passive stand-ins have no roster gait.
    return null;
  }
  if (body.flier) return 'flight';
  // Size alone doesn't determine speed: the 1.4x Relic Stag runs and sprints.
  const table = elite ? eliteClipTable()
    : body.heavy && heavyClipTable().movePoseRate[body.gait] ? heavyClipTable() : regularClipTable();
  const rate = table.movePoseRate[body.gait];
  if (!rate) return null;
  const divisor = stepHz() * table.moveKeys;
  return {
    normal: rate / divisor,
    burst: (body.burst ? table.movePoseRate[body.burst] ?? rate : rate) / divisor,
    above: body.burst ? (gaitSpeedL(body.gait) + gaitSpeedL(body.burst)) / 2 : Infinity,
  };
}

function gaitOf(look: string, elite: boolean): Gait {
  const cache = elite ? elites : regular;
  let gait = cache.get(look);
  if (gait === undefined) {
    gait = readPace(look, elite);
    cache.set(look, gait);
  }
  return gait;
}

/** The scene supplies a pose word only for bosses. Wave fliers use their roster role. */
export function isFlier(look: string, elite: boolean): boolean {
  return gaitOf(look, elite) === 'flight';
}

/** Near plant 0, passing .25, far plant .5, passing .75. Use _stride for [0, .5). */
export function paceCycle(item: WorldItem, now: number): number | undefined {
  const speed = item.speed ?? 0;
  if (item.kind !== 'enemy' || !(speed > 0) || item.state !== undefined || item.card ||
      item.deadAt !== undefined || item.clearedAt !== undefined || item.pale !== undefined ||
      item.glamour || item.raiseRise !== undefined || item.rallyRise !== undefined ||
      (item.splitterAge !== undefined && item.splitterAge < rise) ||
      (item.pose !== undefined && item.pose !== 'ground') || item.heldSince !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.open)) return;
  const elite = item.form === 'elite' || item.form === 'namedElite' || item.form === 'veteran';
  if (!elite && item.form !== 'regular' && item.form !== 'child' && item.form !== 'helper') return;
  const pace = gaitOf(item.look, elite);
  if (!pace || pace === 'flight') return;
  const elapsed = Math.max(0, now - (item.since ?? 0) - (item.heldTicks ?? 0));
  const phase = (item.id * APART_SHARE) % 1 + elapsed * (speed > pace.above ? pace.burst : pace.normal);
  // Fractional frame times can land a few ulps before a plant (notably
  // the 11 fps Run). Select the new foot on the exact half-cycle.
  const cycle = phase - Math.floor(phase);
  if (cycle > 1 - 1e-10) return 0;
  return Math.abs(cycle - .5) < 1e-10 ? .5 : cycle;
}
