// One run of a rider, headless: the rider reads the state and gives inputs; the loop of the rules plays them.
// What the table needs is read from the state's own counts (state.stats, state.gold, state.run.end) and from
// the events; the rider's memory is outside the rules. No clock of the machine is read here.
import type { InputBody, ReplayFile, SimData, SimEvent, State } from '../src/sim/contract/index';
import { ATTACK_KINDS, decide } from './policy';
import type { AttackKind, Mind } from './policy';
import type { Teller } from './bar-view';
import { S_PER_MIN } from './plan';

/** What the riders need of the loop's sim (src/sim/loop/: createSim gives one). */
export interface SimLike {
  readonly state: State;
  step(inputs?: readonly InputBody[]): { worldTick: boolean; events: SimEvent[] };
  replay(): ReplayFile;
  /** The hash of the state as it stands; the loop's sim has it. */
  hash?(): string;
}

/**
 * PICK (no line of the plan; a guard of the command): how many calls of step() a run may take, as a multiple of the level's length in ticks, before the command
 * says it did not reach an end. A guard of the command against a run that hangs, not a number of the game:
 * fights and settling stand outside the wave clock, and every hand and chest takes calls of its own.
 */
export const STEP_GUARD = 8;
/** The words the guard throws with: a reader tells a ride that reached no end from a throw of the game by them. */
export const NO_END_WORDS = 'the run reached no end in';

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
  /** In fight order: true for a fight the boss got away from (the Runner through its gate). Such a fight is not won. */
  bossGotAway: boolean[];
  rankPoints: number;
  fullBuild: boolean;
  goldBanked: number;
  runLevel: number;
  kills: number;
  /** The rider's level at each whole minute of the wave clock from 0:00 (0 once the run has ended, as the model counts). */
  levelByMinute: number[];
  /** Kills counted by each whole minute from 1:00. */
  killsByMinute: number[];
  /**
   * At each whole minute of the wave clock from 0:00: the gems lying on the ground, and the share of the XP the
   * kills left that the rider had gathered by then (gathered, over gathered and lying). Null for a minute the run
   * did not reach, and for a share with nothing left yet.
   */
  gemsLyingByMinute: (number | null)[];
  /** The XP those gems hold. */
  xpLyingByMinute: (number | null)[];
  xpGatheredShareByMinute: (number | null)[];
  /** Bodies alive at each of the opening clocks asked for; null when the run ended before it. */
  aliveAt: (number | null)[];
  /** The most bodies alive and the most on screen at any tick. */
  maxAlive: number;
  /**
   * The director's count, the most at any tick: the bodies alive that are not a boss's own and no part, the
   * count the director stops its arrivals by (src/sim/director/index.ts, `bodies`). It is the count judged
   * beside the cap (the manager's BUILD-41B, 2 (b)); `maxAlive` is printed beside it.
   */
  maxLaid: number;
  maxOnScreen: number;
  events: Record<string, number>;
  attacks: Record<AttackKind, AttackCount>;
  /** The wave clock, in seconds, at which each elite came (the event eliteArrived), in the order they came. */
  eliteCameS: number[];
  /** The wave clock, in seconds, at which each elite was killed, in the order they fell: `eliteKilled` of this file. */
  eliteKilledS: number[];
  /** Every hit that took health: the slot it landed in (a minute of the wave clock, or a fight), what gave it, how many and the health taken. */
  harm: { slot: string; what: string; hits: number; taken: number }[];
  /** The slot the run ended in. */
  endSlot: string;
  replay: ReplayFile;
}

/** The forms of a body that is an elite (EnemyForm of the contract). */
const ELITE_FORMS: readonly string[] = ['elite', 'namedElite'];

/**
 * True for the event of an elite killed.
 * PICK (the manager's mail of Dec 2, 2026, 10:43 PM MT, part 3, asks for "elites killed and when" and names no
 * event): a kill with credit (enemyKilled.credit) of a body of the form elite or namedElite. An elite that
 * withdraws at a boss warning or is taken off the field is no kill.
 */
export function eliteKilled(event: SimEvent): boolean {
  return event.type === 'enemyKilled' && event.credit && ELITE_FORMS.includes(event.form);
}

/** The source word the field gives the cards when a gem is gathered (src/sim/field/index.ts, the calls of cards.gainXp). */
export const GEM_SOURCE = 'gem';
/** The owner of a boss's own bodies (Enemy.owner of the contract), and the form of a part (EnemyForm of the contract): a thing a body planted. Neither stands in a cap of the director. */
export const BOSS_OWNER = 'boss';
export const PART_FORM = 'part';

export interface PlayOptions {
  data: SimData;
  /** The opening clocks, in seconds of the wave clock, at which the bodies alive are counted. */
  aliveAtS: readonly number[];
  /**
   * The app's telling of the view (bots/bar-view.ts; the rule is src/ui/hud-top.ts's, the one the app's step()
   * calls): asked once a step, before the step's inputs, on the state as it stands. What it gives goes to the
   * rules after the rider's own inputs of that step, as the app sends what it holds after the steering.
   */
  tell?: Teller;
}

/** What the riders read of a run's fights, in fight order. */
export interface FightTimes {
  /** The seconds a fight took; null for a fight not won (not begun, not ended, or the boss got away). */
  killS: (number | null)[];
  /** True for a fight that ended with its boss gone and no kill. */
  gotAway: boolean[];
}

/**
 * The fights of a run, read from the rules' two lists (State.stats: "the tick each boss's fight began and the
 * tick it died, in fight order"). A fight is won when its kill tick stands after its start.
 * PICK (src/sim/boss/index.ts, `leave`: a fight whose boss got away writes its own word, a private -1, where
 * the death would stand; the contract names no word for it; the lead's ruling of Dec 6, 2026, 2:27 AM MT):
 * a fight that has a start and an entry in the kills' list that is NOT AFTER that start is read as got away:
 * no kill, no time. It needs no name of the boss module's; to undo, read an exported word of the rules here.
 */
export function fightSeconds(stats: { bossStartTicks: readonly number[]; bossKillTicks: readonly number[] }, fights: number, hz: number): FightTimes {
  const killS: (number | null)[] = [];
  const gotAway: boolean[] = [];
  for (let i = 0; i < fights; i++) {
    const start = stats.bossStartTicks[i];
    const kill = stats.bossKillTicks[i];
    const ended = start !== undefined && kill !== undefined;
    const won = ended && kill > start;
    killS.push(won ? (kill - start) / hz : null);
    gotAway.push(ended && !won);
  }
  return { killS, gotAway };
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
  const bodyOf = new Map<number, string>();
  const harm = new Map<string, { slot: string; what: string; hits: number; taken: number }>();
  /** The slot of this moment: the minute of the wave clock, or the fight the clock holds for. */
  const slotNow = (): string => {
    const m = Math.floor(state.clock.wave / (S_PER_MIN * hz));
    return state.clock.held === 'none' ? `${m}:00 to ${m + 1}:00` : `${m}:00, the boss warning and fight`;
  };
  const bossAttacks = new Set<string>();
  const eliteCameS: number[] = [];
  const eliteKilledS: number[] = [];
  let maxAlive = 0;
  let maxLaid = 0;
  let maxOnScreen = 0;
  let steps = 0;
  // PICK (the plan's rows do not say at which clock; research/round8/model/balance_model.py l.609 to 611 does):
  // the model's lines read the level and the kills when the wave clock shows each whole minute; they are read here from the state at the same clocks, whoever writes the lists of stats.
  const minuteTicks = S_PER_MIN * hz;
  const wholeMinutes = Math.floor(level.lengthS / S_PER_MIN);
  const levelAt: number[] = [state.xp.level];
  const killsAt: number[] = [state.stats.kills];
  // PICK (the plan gives the model's pickup share and no way to measure it in a run): the share gathered is the
  // XP of gems gathered over that and the XP still lying. The XP of gems gathered, as the gems held it (the rider's gain multiple taken off again), and the ground at each whole minute.
  let gathered = 0;
  const lyingXp = (): number => state.field.gems.reduce((a, g) => a + g.xp, 0);
  const shareNow = (): number | null => {
    const lying = lyingXp();
    return gathered + lying > 0 ? gathered / (gathered + lying) : null;
  };
  const gemsAt: (number | null)[] = [state.field.gems.length];
  const shareAt: (number | null)[] = [shareNow()];
  const lyingAt: (number | null)[] = [lyingXp()];
  // The first hand, chest and evolution on the wave clock, which holds in a boss fight as the model's clock does.
  const firstWave = { card: -1, chest: -1, evolution: -1 };

  while (state.run.end === null) {
    if (steps >= guard) throw new Error(`Seed ${state.meta.seed}: ${NO_END_WORDS} ${guard} calls of step() (wave clock ${state.clock.wave / hz} s, phase ${state.run.phase})`);
    const told = options.tell?.(state) ?? null;
    const inputs = decide(state, mind);
    const report = sim.step(told === null ? inputs : [...inputs, told]);
    steps++;
    for (const event of report.events) {
      events[event.type] = (events[event.type] ?? 0) + 1;
      if (event.type === 'eliteArrived') eliteCameS.push(state.clock.wave / hz);
      if (eliteKilled(event)) eliteKilledS.push(state.clock.wave / hz);
      if (event.type === 'xpGained' && event.source === GEM_SOURCE) gathered += event.amount / state.build.derived.xpMult;
      if (event.type === 'riderHit' && event.taken > 0) {
        // PICK (ruling O10 names the three kinds and not how a landed hit is told apart): a touch is contact; a
        // hit from a boss's body or by a boss's attack is boss; every other is a tell.
        const kind: AttackKind = event.attack === 'contact' ? 'contact' : bossIds.has(event.from) || bossAttacks.has(event.attack) ? 'boss' : 'tell';
        landed[kind]++;
        const body = bodyOf.get(event.from) ?? state.enemies.find((e) => e.id === event.from)?.body ?? 'a body not seen';
        const what = event.attack === 'contact' ? `the touch of ${body}` : `${event.attack} of ${body}`;
        const slot = slotNow();
        const sum = harm.get(`${slot}|${what}`) ?? { slot, what, hits: 0, taken: 0 };
        sum.hits++;
        sum.taken += event.taken;
        harm.set(`${slot}|${what}`, sum);
      }
    }
    const st = state.stats;
    // The rules keep these on the world's tick; the ticks gone by since are taken off the wave clock just read.
    if (firstWave.card < 0 && st.firstCardTick >= 0) firstWave.card = state.clock.wave - (state.clock.tick - st.firstCardTick);
    if (firstWave.chest < 0 && st.firstChestTick >= 0) firstWave.chest = state.clock.wave - (state.clock.tick - st.firstChestTick);
    if (firstWave.evolution < 0 && st.firstEvolutionTick >= 0) firstWave.evolution = state.clock.wave - (state.clock.tick - st.firstEvolutionTick);
    if (!report.worldTick) continue;
    while (levelAt.length <= wholeMinutes && state.clock.wave >= levelAt.length * minuteTicks) {
      levelAt.push(state.xp.level);
      killsAt.push(st.kills);
      gemsAt.push(state.field.gems.length);
      shareAt.push(shareNow());
      lyingAt.push(lyingXp());
    }
    let alive = 0;
    let laid = 0;
    let onScreen = 0;
    const halfW = state.view.w / 2;
    const halfH = state.view.h / 2;
    for (const e of state.enemies) {
      if (e.gone) continue;
      alive++;
      if (e.owner !== BOSS_OWNER && e.form !== PART_FORM) laid++;
      if (Math.abs(e.pos.x - state.view.x) <= halfW + e.radius && Math.abs(e.pos.y - state.view.y) <= halfH + e.radius) onScreen++;
      if (e.owner === BOSS_OWNER) bossIds.add(e.id);
      if (!bodyOf.has(e.id)) bodyOf.set(e.id, e.body);
    }
    for (const h of state.hazards) if (h.owner === 'boss') bossAttacks.add(h.attack);
    if (alive > maxAlive) maxAlive = alive;
    if (laid > maxLaid) maxLaid = laid;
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
  // PICK (the target row "Health lost per minute" names no clock): the minutes are the wave clock's, with no
  // floor of half a minute as the model has.
  const minutes = Math.max(waveS, 1 / hz) / S_PER_MIN;
  const seconds = (tick: number) => (tick < 0 ? null : tick / hz);
  const cleared = end.route === 'clear';
  // PICK (as the model counts, no line of the plan): the level at each whole minute; a run that has ended counts as 0 from then on; a clear holds its last level at the level's end.
  const levelByMinute = Array.from({ length: wholeMinutes + 1 }, (_, m) => (m === wholeMinutes && cleared ? state.xp.level : (levelAt[m] ?? 0)));
  // Kills by the end of each minute; the model prints this line for clearing runs only.
  const killsByMinute = Array.from({ length: wholeMinutes }, (_, m) => (m === wholeMinutes - 1 && cleared ? stats.kills : (killsAt[m + 1] ?? stats.kills)));
  const slots = data.numbers('slot_counts');
  const cap = data.number('rank_cap');
  const build = state.build;
  const attacks = Object.fromEntries(ATTACK_KINDS.map((k) => [k, { ...mind.tally[k], landed: landed[k] }])) as Record<AttackKind, AttackCount>;
  const fights = fightSeconds(stats, level.fights.length, hz);
  const firstEvolution = seconds(firstWave.evolution);
  return {
    seed: state.meta.seed,
    route: end.route,
    cleared,
    waveS,
    steps,
    lostPerMinPct: (lost / minutes / maxHp) * 100,
    worstMinutePct: (Math.max(0, ...stats.lostByMinute) / maxHp) * 100,
    firstEvolutionMin: firstEvolution === null ? null : firstEvolution / S_PER_MIN,
    firstCardS: seconds(firstWave.card),
    firstChestS: seconds(firstWave.chest),
    cards: stats.cards,
    chests: stats.chests,
    bossKillS: fights.killS,
    bossGotAway: fights.gotAway,
    rankPoints: [...build.weapons, ...build.relics].reduce((a, s) => a + s.rank, 0),
    fullBuild: build.weapons.length >= slots[0]! && build.relics.length >= slots[1]! && [...build.weapons, ...build.relics].every((s) => s.rank >= cap),
    goldBanked: end.bankedGold,
    runLevel: end.runLevel,
    kills: end.kills,
    levelByMinute,
    killsByMinute,
    gemsLyingByMinute: Array.from({ length: wholeMinutes + 1 }, (_, m) => gemsAt[m] ?? null),
    xpLyingByMinute: Array.from({ length: wholeMinutes + 1 }, (_, m) => lyingAt[m] ?? null),
    xpGatheredShareByMinute: Array.from({ length: wholeMinutes + 1 }, (_, m) => shareAt[m] ?? null),
    aliveAt,
    maxAlive,
    maxLaid,
    maxOnScreen,
    events,
    attacks,
    eliteCameS,
    eliteKilledS,
    harm: [...harm.values()],
    endSlot: slotNow(),
    replay: sim.replay(),
  };
}
