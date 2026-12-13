// THE WAVES OF A LEVEL OF LAND 2 AND ITS GOLD RUNNER, READ ON A RIDE (the keeper's row O2397: "the wave table
// itself is held by a probe alone, a test is owed"; "the Plunderer's place in its block of the waves and the
// Relic Stag's burst and gold spill are not read").
// THE PLAN: game-plan/ENEMIES-behaviours.md l.643 to l.668 (the minute pattern inside a level: the rows of
// blocks, their slots in order, the lessons), l.648 (the event-only lesson of the Plunderer on its first
// level), l.661 (the block of 480 s: "A permitted gold event substitutes Plunderer for the last occupied
// non-Swarmer slot"), l.486 to l.500 (the Plunderer: its burst, its rest, its escape, "One live Plunderer in a
// level at a time"; "Escape pays nothing; a kill drops its ordinary class experience gem and a gold pile");
// game-plan/BALANCE.md l.197 (the purse), l.328 (the gold runner's times), l.330 (the events' gap).
// WHAT IS READ: the bodies, the runners and the purses the watcher of the ride wrote down (ride.ts), against
// the director's own reading of the plan's rows for the level (src/sim/director/plan-of-level.ts: the rows
// resolved, the gold runner, its times and its lesson's level), whose own tests hold that reading against
// the plan's text (tests/sim/director/, STATED). What these clauses add is the ride: the bodies that came on
// the real modules, minute by minute, are the row's.
// NOT READ HERE: the purse of a killed runner (D8, relic-stag-purse.test.ts) and the runner's stay on the
// field while its escape clock runs (D9, relic-stag-left-behind.test.ts): each has a test of its own, on a
// bed that makes the thing happen, since the rides of the two riders show a kill and a chase only by chance.
// No number of the game is typed: every measure is read from the data by its name.
import { proseNumber } from '../../../src/data/index';
import { LESSON_COMPANION, goldLessonLevel, goldRunner, goldTimesS, minutePlan, taughtBodies } from '../../../src/sim/director/plan-of-level';
import { num } from '../../../src/sim/enemies/reads';
import { ticksOf } from '../../../src/sim/index';
import type { LevelData } from '../../../src/sim/index';
import { data } from '../../sim/integration/bed';
import { RUNNER_ROLE, waveS } from './ride';
import type { Seen, SeenBody } from './ride';

/** Counts of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
/** Seconds in a minute: a unit of time, not a number of the game. */
const S_PER_MIN = 60;
/** The card of the Plunderer that holds the role's own measures (src/sim/enemies/plunderer.ts, KICK). */
export const RUNNER_CARD = 'Back Kick, Plunderer';

/** What a clause of the waves reads of a ride: the level and what the watcher saw. */
export interface Waved {
  level: LevelData;
  seen: Seen;
}

/** The minute of the level a tick of the wave clock lies in, counted from nought. */
export function minuteOf(wave: number): number {
  return Math.floor(waveS(wave) / S_PER_MIN);
}

/**
 * The ordinary arrivals of a ride (l.647, "only ordinary wave arrivals earn against these shares"; "summoned
 * adds and split children do not debit these slots"): the bodies of the waves' own form that no body bore
 * and that stand in their role's own class. A split child is its Splitter's body in a lesser class and is
 * none; neither is the gold runner, an event's body, an elite, a helper of a fight or a boss.
 */
export function ordinaryOf(w: Waved): SeenBody[] {
  const classOf = new Map(taughtBodies(data, w.level).map((b) => [b.id, b.hpClass]));
  return w.seen.bodies.filter((b) => b.owner === 'enemies' && b.form === 'regular' && b.parentBody === null && b.role !== RUNNER_ROLE && classOf.get(b.body) === b.hpClass);
}

/** The bodies of the waves' own form that are neither ordinary arrivals, split children, borne bodies nor the gold runner: there are to be none. */
export function strangersOf(w: Waved): string[] {
  const taught = new Set(taughtBodies(data, w.level).map((b) => b.id));
  const runner = goldRunner(data, w.level)?.id ?? null;
  const out = new Map<string, number>();
  for (const b of w.seen.bodies) {
    if (b.owner !== 'enemies' || b.form !== 'regular' || taught.has(b.body) || b.body === runner) continue;
    const key = `${b.body} (${b.role})`;
    out.set(key, (out.get(key) ?? NONE) + ONE);
  }
  return [...out].map(([key, count]) => `${count} of ${key}, a body the level has not taught`);
}

/**
 * THE TABLE (l.645 to l.667): every ordinary arrival is the body of a slot of the row of its own minute, as
 * the rule of the slots resolves the row for the level. One line a minute and a body that is not.
 */
export function offTheRow(w: Waved): string[] {
  const out = new Map<string, number>();
  for (const b of ordinaryOf(w)) {
    const minute = minuteOf(b.wave);
    const plan = minutePlan(data, w.level, minute);
    if (plan.slots.some((s) => s.body === b.body)) continue;
    const key = `minute ${minute}: ${b.body} (${b.role}); the row's slots are ${plan.slots.map((s) => s.role).join(' + ') || 'none'}`;
    out.set(key, (out.get(key) ?? NONE) + ONE);
  }
  return [...out].map(([key, count]) => `${count} of ${key}`);
}

/** The last tick of the wave clock on which the ride saw a body come. */
export function lastWaveOf(w: Waved): number {
  return w.seen.bodies.reduce((last, b) => Math.max(last, b.wave), NONE);
}

/**
 * THE TABLE, the other way: every slot of every row whose minute the ride's arrivals ran through whole sent
 * a body, so that the level rode the roles its rows name and not fewer. One line a minute and a slot that
 * sent none. A slot the row's gold event takes while the runner lives (l.661) may send none in a minute the
 * runner stood in: it is left out there, and held by the clause of the runner's place.
 */
export function slotsUnsent(w: Waved): string[] {
  const came = new Set(ordinaryOf(w).map((b) => `${minuteOf(b.wave)} ${b.body}`));
  const whole = minuteOf(lastWaveOf(w));
  const out: string[] = [];
  for (let minute = NONE; minute < whole; minute += ONE) {
    const plan = minutePlan(data, w.level, minute);
    const taken = goldSlotOf(w.level, minute);
    const stood = w.seen.runners.some((r) => minuteOf(r.wave) <= minute && minute <= minuteOf(r.lastWave));
    for (const s of plan.slots) {
      if (came.has(`${minute} ${s.body}`) || (stood && taken === s.body)) continue;
      out.push(`minute ${minute}: no body of the slot ${s.nth}, ${s.body} (${s.role})`);
    }
  }
  return out;
}

/**
 * The body of the slot the gold event takes in a minute (l.661, "A permitted gold event substitutes Plunderer
 * for the last occupied non-Swarmer slot"), or null where the minute's row names no gold event or has no such
 * slot: the last slot of the minute's plan whose role is not the companion's.
 */
export function goldSlotOf(level: LevelData, minute: number): string | null {
  const plan = minutePlan(data, level, minute);
  if (plan.row?.event?.kind !== 'gold') return null;
  const last = [...plan.slots].reverse().find((s) => s.role !== LESSON_COMPANION);
  return last?.body ?? null;
}

/**
 * THE RUNNER'S TIMES (BALANCE.md l.328, `ev_gold_runner_times_s`; l.330, the events' gap moves an event that
 * falls beside another): before the level on which the land's roster first meets its Plunderer no runner
 * comes; from it on, the runners come in the order of the level's times, each not before its own time and
 * before the time of the next, one for every time the ride's wave clock passed before the last runner it
 * saw, and each is the land's own body. One line a fault.
 * THE FLOOR (the keeper's row O3637: until then a ride on which no runner came at all was green by every
 * clause here): a runner whose NEXT one's time the ride's wave clock reached has come, by the clause above
 * that each comes before the time of the next; so the ride saw no fewer runners than `runnersOwed`. The last
 * time of a level has no next and is asked nothing (how long after its time a runner may come the plan's
 * lines here do not say, and no size is typed for it).
 */
export function runnerTimes(w: Waved): string[] {
  const runner = goldRunner(data, w.level);
  const runners = w.seen.runners;
  if (runner === null) return runners.map((r) => `a runner ${r.body} on the wave's tick ${r.wave} of a level before the land's first meeting of it`);
  const times = goldTimesS(w.level).map((s) => ticksOf(s));
  const out: string[] = [];
  if (runners.length > times.length) out.push(`${runners.length} runners for ${times.length} times`);
  runners.forEach((r, i) => {
    const at = times[i];
    const next = times[i + ONE];
    if (r.body !== runner.id) out.push(`runner ${i + ONE} is ${r.body}, not the land's ${runner.id}`);
    if (at === undefined) return;
    if (r.wave < at) out.push(`runner ${i + ONE} came on the wave's tick ${r.wave}, before its time ${at}`);
    if (next !== undefined && r.wave >= next) out.push(`runner ${i + ONE} came on the wave's tick ${r.wave}, not before the next one's time ${next}`);
  });
  // PICK (BALANCE.md l.330, no two events within `ev_min_gap_s` of each other and none in `ev_boss_clear_s`
  // before a boss warning, and ENEMIES-behaviours.md l.648, "If the start is obstructed, wait for the next safe
  // tick in that event window", let a time wait and name no end of the wait; the director's own PICK at
  // sendGold, src/sim/director/index.ts l.1299 to l.1300, says "a time that waits has no end; the next time
  // comes after it", and none comes while the runner before it is on the field): the floor takes that a time
  // of the level does not wait past the time of the next, as the clause above takes it of a runner that came
  // (`r.wave >= next`), so the two are of one piece. Read against the plan by floor reader 9 (Dec 13, 2026,
  // 7:18 AM MT): no line stands against it. To undo: drop the two lines of `owed` here and `runnersOwed`
  // below, and the line of the log that names the floor in tests/lands/la2/level.ts.
  const owed = runnersOwed(w);
  if (runners.length < owed) out.push(`${runners.length} runners came, and the ride's wave clock (a body came on its tick ${lastWaveOf(w)}) reached the time of the one after ${owed} of the level's times`);
  return out;
}

/**
 * How many gold runners the ride owes at the least: the times of the level whose next time the ride's wave
 * clock reached (the last tick of it on which a body came). None on a level before the land's first meeting
 * of its runner.
 */
export function runnersOwed(w: Waved): number {
  if (goldRunner(data, w.level) === null) return NONE;
  const times = goldTimesS(w.level).map((s) => ticksOf(s));
  const last = lastWaveOf(w);
  return times.filter((_, i) => times[i + ONE] !== undefined && last >= times[i + ONE]!).length;
}

/** ONE AT A TIME (l.488, "One live Plunderer in a level at a time"). One line a runner that stood beside another. */
export function runnersAtOnce(w: Waved): string[] {
  return w.seen.runners.filter((r) => r.mostAtOnce > ONE).map((r) => `${r.mostAtOnce} runners stood at once while the one of the wave's tick ${r.wave} lived`);
}

/**
 * THE RUNNER'S LESSON (l.648, "Plunderer on its first levels use their first eligible ... gold-event time ...
 * At that time reserve the same isolated `lesson_beat_s` and only familiar Swarmer pressure"): on the level
 * on which the land first meets its runner, from the wave tick its first runner came for the length of a
 * lesson's beat, every ordinary arrival is the companion's. One line a role that came in the beat.
 * On another level the clause asks nothing ("Subsequent encounters use the ordinary event clock").
 */
export function lessonCompany(w: Waved): string[] {
  const first = w.seen.runners[NONE];
  if (first === undefined || goldLessonLevel(data, w.level.landCode) !== w.level.level) return [];
  const until = first.wave + ticksOf(proseNumber('lesson_beat_s'));
  const out = new Map<string, number>();
  for (const b of ordinaryOf(w)) {
    if (b.wave <= first.wave || b.wave >= until || b.role === LESSON_COMPANION) continue;
    out.set(b.role, (out.get(b.role) ?? NONE) + ONE);
  }
  return [...out].map(([role, count]) => `${count} of the role ${role} came inside the beat of the runner's lesson (the wave's ticks ${first.wave} to ${until})`);
}

/**
 * THE RUNNER'S PLACE IN ITS BLOCK (l.661; BALANCE.md l.222, "A formation or a Plunderer that takes a slot
 * suppresses that slot"): while a runner lives in a minute whose row names the gold event, no ordinary
 * arrival is the body of the slot the event takes. The watcher reads the state before a tick's step, so a
 * body first seen on a tick was sent in the step before it: the arrivals asked are those first seen after
 * the runner's first tick and not after its last, each sent in a step the runner stood at the start of.
 * One line a runner and a body that came.
 */
export function goldSlotKept(w: Waved): string[] {
  const out = new Map<string, number>();
  const ordinary = ordinaryOf(w);
  for (const r of w.seen.runners) {
    for (const b of ordinary) {
      if (b.tick <= r.tick || b.tick > r.lastTick) continue;
      if (goldSlotOf(w.level, minuteOf(b.wave)) !== b.body) continue;
      const key = `the runner of the wave's tick ${r.wave} (it stood to ${r.lastWave}): ${b.body} (${b.role}) came in minute ${minuteOf(b.wave)}, the slot the gold event takes`;
      out.set(key, (out.get(key) ?? NONE) + ONE);
    }
  }
  return [...out].map(([key, count]) => `${count} times, ${key}`);
}

/** The minutes with a gold event's slot in which a runner of the ride stood: how much of the clause above the ride asked. */
export function goldMinutes(w: Waved): number[] {
  const out = new Set<number>();
  for (const r of w.seen.runners) {
    for (let minute = minuteOf(r.wave); minute <= minuteOf(r.lastWave); minute += ONE) {
      if (goldSlotOf(w.level, minute) !== null) out.add(minute);
    }
  }
  return [...out];
}

/**
 * THE BURST (l.488, "can Sprint for `plunderer_burst_s` 0.70 s, then Run for at least
 * `plunderer_burst_rest_s` 2.80 s before bursting again"; l.500, "Tougher tier stays Light and shortens
 * `plunderer_burst_rest_s` to 2.40 s"): of every burst the watcher saw, the Sprint that was left when it was
 * first seen is no longer than the data's burst, the rest after it is no shorter than the rest of the
 * body's own tier, and the next burst of the body is first seen not before that rest's end (the hand Sprints
 * on the ticks before the burst's end and Runs on those from it to before the rest's end, so a burst begun
 * on the tick of the rest's end has had the whole rest of Run; MEASURED on the chase of
 * relic-stag-chase.test.ts, where the first form of this line asked one tick more than the plan and went
 * red on it). One line a fault.
 */
export function burstFaults(w: Waved): string[] {
  const burst = ticksOf(data.number('plunderer_burst_s'));
  const out: string[] = [];
  for (const r of w.seen.runners) {
    const rest = ticksOf(r.tougher ? num(RUNNER_CARD, 'tougher_burstRest_s') : data.number('plunderer_burst_rest_s'));
    r.bursts.forEach((b, i) => {
      const said = `the runner of the wave's tick ${r.wave}, burst ${i + ONE} seen on tick ${b.tick}`;
      if (b.until - b.tick > burst || b.until <= b.tick) out.push(`${said}: ${b.until - b.tick} ticks of Sprint left, the burst is ${burst}`);
      if (b.restUntil - b.until < rest) out.push(`${said}: a rest of ${b.restUntil - b.until} ticks, the tier's is ${rest}`);
      const next = r.bursts[i + ONE];
      if (next !== undefined && next.tick < b.restUntil) out.push(`${said}: the next burst seen on tick ${next.tick}, the rest ends on ${b.restUntil}`);
    });
  }
  return out;
}
