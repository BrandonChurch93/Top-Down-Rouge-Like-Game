// One run of a rider, headless: the rider reads the state and gives inputs; the loop of the rules plays them.
// What the table needs is read from the state's own counts (state.stats, state.gold, state.run.end) and from
// the events; the rider's memory is outside the rules. No clock of the machine is read here.
import type { InputBody, ReplayFile, SimData, SimEvent, State } from '../src/sim/contract/index';
import { ATTACK_KINDS, decide } from './policy';
import type { AttackKind, Mind } from './policy';
import { S_PER_MIN } from './plan';

/** What the riders need of the loop's sim (src/sim/loop/: createSim gives one). */
export interface SimLike {
  readonly state: State;
  step(inputs?: readonly InputBody[]): { worldTick: boolean; events: SimEvent[] };
  replay(): ReplayFile;
}

/**
 * How many calls of step() a run may take, as a multiple of the level's length in ticks, before the command
 * says it did not reach an end. A guard of the command against a run that hangs, not a number of the game:
 * fights and settling stand outside the wave clock, and every hand and chest takes calls of its own.
 */
export const STEP_GUARD = 8;

export interface AttackCount {
  /** Attacks that would have landed, as the rider met them; those he reacted to; hits of the kind that landed. */
  met: number;
  reacted: number;
  landed: number;
}

/** One run, measured. Times are of the world clock unless said. */
export interface RunRecord {
  seed: number;
  route: string;
  cleared: boolean;
  /** The wave clock at the end, in seconds, and the calls of step(). */
  waveS: number;
  steps: number;
  /** Health lost a minute of the wave clock and in the worst minute, each as a share of maximum health, in %. */
  lostPerMinPct: number;
  worstMinutePct: number;
  /** Null when the run had none. */
  firstEvolutionMin: number | null;
  firstCardS: number | null;
  firstChestS: number | null;
  cards: number;
  chests: number;
  /** The seconds each fight took, in fight order; null for a fight not won. */
  bossKillS: (number | null)[];
  rankPoints: number;
  fullBuild: boolean;
  goldBanked: number;
  runLevel: number;
  kills: number;
  /** The rider's level at each whole minute of the wave clock from 0:00 (0 once the run has ended, as the model counts). */
  levelByMinute: number[];
  /** Kills counted by each whole minute from 1:00. */
  killsByMinute: number[];
  /** Bodies alive at each of the opening clocks asked for; null when the run ended before it. */
  aliveAt: (number | null)[];
  /** The most bodies alive and the most on screen at any tick. */
  maxAlive: number;
  maxOnScreen: number;
  events: Record<string, number>;
  attacks: Record<AttackKind, AttackCount>;
  replay: ReplayFile;
}

export interface PlayOptions {
  data: SimData;
  /** The opening clocks, in seconds of the wave clock, at which the bodies alive are counted. */
  aliveAtS: readonly number[];
}

/**
 * Kills counted up by each whole minute, whether the rules keep them a minute or already summed. A list kept
 * a minute adds up to no more than the run's kills; a summed list of a run of some minutes adds up to more.
 */
function summedKills(byMinute: readonly number[], total: number): number[] {
  const sum = byMinute.reduce((a, b) => a + b, 0);
  if (sum > total) return [...byMinute];
  let run = 0;
  return byMinute.map((k) => (run += k));
}

/** Play one run to its end and measure it. Throws when the run does not reach an end. */
export function playRun(sim: SimLike, mind: Mind, options: PlayOptions): RunRecord {
  const { data } = options;
  const state = sim.state;
  const hz = data.stepHz;
  const level = data.level(state.meta.start.level);
  const guard = level.lengthS * hz * STEP_GUARD;
  const aliveTicks = options.aliveAtS.map((s) => s * hz);
  const aliveAt: (number | null)[] = options.aliveAtS.map(() => null);
  const events: Record<string, number> = {};
  const landed: Record<AttackKind, number> = { contact: 0, tell: 0, boss: 0 };
  const bossIds = new Set<number>();
  const bossAttacks = new Set<string>();
  let maxAlive = 0;
  let maxOnScreen = 0;
  let steps = 0;

  while (state.run.end === null) {
    if (steps >= guard) throw new Error(`Seed ${state.meta.seed}: the run reached no end in ${guard} calls of step() (wave clock ${state.clock.wave / hz} s, phase ${state.run.phase})`);
    const report = sim.step(decide(state, mind));
    steps++;
    for (const event of report.events) {
      events[event.type] = (events[event.type] ?? 0) + 1;
      if (event.type === 'riderHit' && event.taken > 0) {
        const kind: AttackKind = event.attack === 'contact' ? 'contact' : bossIds.has(event.from) || bossAttacks.has(event.attack) ? 'boss' : 'tell';
        landed[kind]++;
      }
    }
    if (!report.worldTick) continue;
    let alive = 0;
    let onScreen = 0;
    const halfW = state.view.w / 2;
    const halfH = state.view.h / 2;
    for (const e of state.enemies) {
      if (e.gone) continue;
      alive++;
      if (Math.abs(e.pos.x - state.view.x) <= halfW + e.radius && Math.abs(e.pos.y - state.view.y) <= halfH + e.radius) onScreen++;
      if (e.owner === 'boss') bossIds.add(e.id);
    }
    for (const h of state.hazards) if (h.owner === 'boss') bossAttacks.add(h.attack);
    if (alive > maxAlive) maxAlive = alive;
    if (onScreen > maxOnScreen) maxOnScreen = onScreen;
    aliveTicks.forEach((t, i) => {
      if (aliveAt[i] === null && state.clock.held === 'none' && state.clock.wave === t) aliveAt[i] = alive;
    });
  }

  const stats = state.stats;
  const end = state.run.end;
  const waveS = state.clock.wave / hz;
  const maxHp = state.rider.maxHp;
  const lost = stats.lostByMinute.reduce((a, b) => a + b, 0);
  const minutes = Math.max(waveS, 1 / hz) / S_PER_MIN;
  const seconds = (tick: number) => (tick < 0 ? null : tick / hz);
  const wholeMinutes = Math.floor(level.lengthS / S_PER_MIN);
  const cleared = end.route === 'clear';
  const endedMinute = cleared ? wholeMinutes : Math.floor(waveS / S_PER_MIN);
  // The model's line: the level at each whole minute; a run that has ended counts as 0 from then on; a clear holds its last level at the level's end.
  const levelByMinute = Array.from({ length: wholeMinutes + 1 }, (_, m) => (m > endedMinute ? 0 : m === wholeMinutes && cleared ? state.xp.level : (stats.levelByMinute[m] ?? (m === 0 ? 1 : state.xp.level))));
  const summed = summedKills(stats.killsByMinute, stats.kills);
  const killsByMinute = Array.from({ length: wholeMinutes }, (_, m) => (m === wholeMinutes - 1 && cleared ? stats.kills : (summed[m] ?? stats.kills)));
  const slots = data.numbers('slot_counts');
  const cap = data.number('rank_cap');
  const build = state.build;
  const attacks = Object.fromEntries(ATTACK_KINDS.map((k) => [k, { ...mind.tally[k], landed: landed[k] }])) as Record<AttackKind, AttackCount>;
  const firstEvolution = seconds(stats.firstEvolutionTick);
  return {
    seed: state.meta.seed,
    route: end.route,
    cleared,
    waveS,
    steps,
    lostPerMinPct: (lost / minutes / maxHp) * 100,
    worstMinutePct: (Math.max(0, ...stats.lostByMinute) / maxHp) * 100,
    firstEvolutionMin: firstEvolution === null ? null : firstEvolution / S_PER_MIN,
    firstCardS: seconds(stats.firstCardTick),
    firstChestS: seconds(stats.firstChestTick),
    cards: stats.cards,
    chests: stats.chests,
    bossKillS: level.fights.map((_, i) => (stats.bossKillTicks[i] === undefined || stats.bossStartTicks[i] === undefined ? null : (stats.bossKillTicks[i]! - stats.bossStartTicks[i]!) / hz)),
    rankPoints: [...build.weapons, ...build.relics].reduce((a, s) => a + s.rank, 0),
    fullBuild: build.weapons.length >= slots[0]! && build.relics.length >= slots[1]! && [...build.weapons, ...build.relics].every((s) => s.rank >= cap),
    goldBanked: end.bankedGold,
    runLevel: end.runLevel,
    kills: end.kills,
    levelByMinute,
    killsByMinute,
    aliveAt,
    maxAlive,
    maxOnScreen,
    events,
    attacks,
    replay: sim.replay(),
  };
}
