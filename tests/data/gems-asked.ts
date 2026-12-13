// How a test of tests/data that rides a whole level asks the experience on the ground of it, shared by
// first-level-end-in-play.test.ts and three-fight-level-in-play.test.ts. No ride of its own: a test hands it
// the state of its ride, calls `before` ahead of each step and `after` behind it, and asks the steps kept.
//
// THE PLAN: game-plan/BALANCE.md l.947, "`xp_fodder`, `xp_light`, `xp_medium`, `xp_heavy`, `xp_elite` | 1, 2,
// 4, 8, 30 | Experience per kill"; game-plan/BALANCE-build.md l.126, "One per eligible ordinary, Plunderer or
// elite death; boss or lord pays the one ring-break reward ... no helper or no-loot child drops";
// game-plan/GAME-PLAN-exact-rules.md l.81, F2, the clearing at a warning: "leave their gems and carried coins
// where they fell ... Remove off-screen ordinary enemies without loot"; game-plan/BALANCE.md l.407, "Runner
// that escapes (LR32) | ... the ring breaks into gems worth 0.75 of a level (`runner.escape_payout_levels`";
// the cost of a level as the plan's model printed it (game-plan/model/balance_model_output.txt l.5, "XP
// needed for each level-up (level 1 to 30)"; game-plan/BALANCE.md l.354, the curve: `curveCost` gives it on
// the three settings `xp_first`, `xp_step`, `xp_curve`, for a test to ask the model's list against).
//
// A body another body called pays nothing (game-plan/ENEMIES-behaviours.md l.343, the children of a split:
// "They give no experience so the same parent does not pay twice"; l.369, a Summoner's: "give no independent
// experience or loot"): it is known here by the contract's `parent` (src/sim/contract/types.ts, Enemy: "the
// id of the body that summoned it ... absent when none did"). A body that dies with no kill of the rider's
// leaves its gem all the same (l.283, the Sapper's own blast: "Self dies at S1 and leaves its normal
// experience ... A self-detonation is not a rider kill"), and no event of a kill tells it.
//
// WHAT IS ASKED (askGems): at every step of live play the experience that lies on the ground after the step
// less before it, with what the step told collected, is the sum of the settings of the bodies the step told
// killed with the rider's credit, and nothing else, whatever the merge (`gem_merge_over`) joins. Five kinds
// of step are asked otherwise:
//   the step that tells a boss killed that is not its level's last (the event `bossKilled`, `last` false;
//     the keeper's row O2979, laid here by the bosses' builder with the cure, Dec 11, 2026; game-plan/
//     BALANCE.md l.369, "paid as one shower of gems that all fly to him"): over the kills it lays the setting
//     `boss_payout_levels` times the cost of the level the rider stood at on that step, and no more over
//     that than the settings of the bodies that left with it;
//   a step in which a body left the field by no kill of the rider's (a blast's dead and one taken off far
//     away, of which no event tells; a helper taken off with its boss, told as a kill with no credit): over
//     the kills it lays no less than nothing and no more than the settings of the bodies that so left;
//   the step that tells the field cleared (the event `fieldCleared`): it lays no less than nothing and no more
//     than the settings of the bodies that left in it;
//   the step that tells a boss escaped (the event `bossEscaped`): over the kills it lays the setting
//     `runner.escape_payout_levels` times the cost of the level the rider stood at on that step;
//   the settling after the last kill, where a gem is told collected on one step and leaves the ground on a
//     later one: over all its steps together nothing is made and nothing is lost.
// No number of the game is typed.
import { readFileSync } from 'node:fs';
import { expect } from 'vitest';
import { settings } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';
import type { EnemyForm, RunPhase, SimEvent, State } from '../../src/sim/contract/index';

const S = settings as unknown as Record<string, { value: unknown } | undefined>;
/** The plan's model as it printed its results, and how the line of the levels' costs starts. */
export const MODEL_OUTPUT = 'game-plan/model/balance_model_output.txt';
export const NEEDS_LINE = 'XP needed for each level-up';
/** The setting of the gems a Runner's ring breaks into, in level-ups (game-plan/BALANCE.md l.1069). */
const ESCAPE_PAYOUT = 'runner.escape_payout_levels';
/** The setting of the shower of gems a middle boss's death lays, in level-ups (game-plan/BALANCE.md l.369). */
const BOSS_PAYOUT = 'boss_payout_levels';
/** The contract's word for play that goes on (src/sim/contract/types.ts, RunPhase): tsc holds it to that list. */
export const LIVE: RunPhase = 'live';
/**
 * What a body leaves by its kind, in the contract's words (src/sim/contract/types.ts, EnemyForm; tsc holds
 * them to that list): an ordinary body and an event's a gem of its health class, an elite a gem of
 * `xp_elite`, a helper, a giant, a boss and a part none (BALANCE-build.md l.126). A kind not named here is
 * not asked, and the tally says how many such steps it met.
 */
const BY_CLASS: readonly EnemyForm[] = ['regular', 'event'];
const BY_ELITE: readonly EnemyForm[] = ['elite', 'namedElite'];
const NO_GEM: readonly EnemyForm[] = ['helper', 'giant', 'boss', 'part'];

/** One body as it stood before a step. */
export interface Body { form: EnemyForm; hpClass: string; called: boolean }
/** One step that moved the experience on the ground, told a gem collected, killed a body, cleared the field or let a boss escape. */
export interface GemStep {
  tick: number;
  /** The experience on the ground after the step less before it, with what the step told collected. */
  moved: number;
  /** The bodies the step told killed with the rider's credit, and without it. */
  killed: Body[];
  uncredited: Body[];
  /** A body the step told killed that did not stand before the step. */
  unknown: number;
  /** True on a step that told the field cleared. */
  cleared: boolean;
  /** Every body that stood before the step and not after it, and that no event of the step told killed. */
  left: Body[];
  /** True on a step that told a boss escaped; the rider's run level before the step and after it. */
  escaped: boolean;
  /** True on a step that told a boss killed that is not its level's last: its payment is laid as gems (row O2979). */
  showered: boolean;
  levelBefore: number;
  levelAfter: number;
  /** True when play no longer goes on after the step (the settling and the end). */
  settling: boolean;
}

/** The levels' costs as the plan's model printed them: the first level of the list, the last, and the cost of each. It stops by name where the line no longer reads so. */
export function levelCosts(): { from: number; to: number; needs: number[] } {
  const lines = readFileSync(new URL(`../../${MODEL_OUTPUT}`, import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith(NEEDS_LINE));
  if (lines.length !== 1) throw new Error(`${MODEL_OUTPUT} holds ${lines.length} lines that start "${NEEDS_LINE}"`);
  const numbers = (text: string): number[] => (text.match(/\d[\d,]*/g) ?? []).map((n) => Number(n.replace(/,/g, '')));
  const colon = lines[0]!.indexOf(':');
  const [from, to] = numbers(lines[0]!.slice(0, colon)) as [number, number];
  const needs = numbers(lines[0]!.slice(colon + 1));
  if (needs.length !== to - from + 1 || needs.length === 0) throw new Error(`${MODEL_OUTPUT}: the line "${NEEDS_LINE}" names the levels ${from} to ${to} and holds ${needs.length} costs`);
  return { from, to, needs };
}

/** The three settings of the experience curve, and the curve as the plan writes it in code marks (game-plan/BALANCE.md l.354). */
const CURVE = ['xp_first', 'xp_step', 'xp_curve'] as const;
export const CURVE_FORMULA = '`xp_first + xp_step x (n - 1) + floor(xp_curve x (n - 1)^2)`';

/**
 * The cost of the next level from level n by the plan's curve on its three settings: "XP for the next level
 * from level n: `xp_first + xp_step x (n - 1) + floor(xp_curve x (n - 1)^2)`". It stops by name where the
 * plan's file of the first of the three (src/data/provenance/settings.json) no longer writes the curve so.
 */
export function curveCost(): (n: number) => number {
  const file = (settingsProvenance as unknown as Record<string, { file: string } | undefined>)[CURVE[0]]?.file;
  if (!file) throw new Error(`src/data/provenance/settings.json holds no file for \`${CURVE[0]}\``);
  const at = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n').findIndex((l) => l.includes(CURVE_FORMULA));
  if (at < 0) throw new Error(`${file} no longer writes the experience curve as ${CURVE_FORMULA}`);
  const [first, step, curve] = CURVE.map((name) => {
    const value = S[name]?.value;
    if (typeof value !== 'number') throw new Error(`${file} l.${at + 1} writes the curve on \`${name}\` and the data holds no number of that name`);
    return value;
  }) as [number, number, number];
  return (n) => first + step * (n - 1) + Math.floor(curve * (n - 1) ** 2);
}

/** Watches the experience on the ground of one ride: `before` ahead of each step, `after` behind it with the step's events. */
export class GemWatch {
  readonly steps: GemStep[] = [];
  private lay = 0;
  private level = 0;
  private stood = new Map<number, Body>();
  constructor(private readonly state: State) {}
  private onGround(): number { return this.state.field.gems.reduce((sum, g) => sum + g.xp, 0); }
  before(): void {
    this.lay = this.onGround();
    this.level = this.state.xp.level;
    this.stood = new Map(this.state.enemies.map((e) => [e.id, { form: e.form, hpClass: e.hpClass, called: e.parent !== undefined }]));
  }
  after(events: readonly SimEvent[]): void {
    const state = this.state;
    const step: GemStep = {
      tick: state.clock.tick, moved: this.onGround() - this.lay, killed: [], uncredited: [], unknown: 0, cleared: false, left: [],
      escaped: false, showered: false, levelBefore: this.level, levelAfter: state.xp.level, settling: state.run.phase !== LIVE,
    };
    const told = new Set<number>();
    for (const e of events) {
      // The contract (events.ts, pickupCollected): `size` is a gem's tier and is absent on a thing that is no gem.
      if (e.type === 'pickupCollected' && e.size !== undefined) step.moved += e.amount;
      if (e.type === 'fieldCleared') step.cleared = true;
      if (e.type === 'bossEscaped') step.escaped = true;
      if (e.type === 'bossKilled' && !e.last) step.showered = true;
      if (e.type === 'enemyKilled') {
        const body = this.stood.get(e.id);
        told.add(e.id);
        if (!body) step.unknown += 1;
        else (e.credit ? step.killed : step.uncredited).push(body);
      }
    }
    const kept = step.moved !== 0 || step.cleared || step.escaped || step.showered || step.unknown > 0 || step.killed.length + step.uncredited.length > 0;
    if (!kept) return;
    const stands = new Set(state.enemies.map((e) => e.id));
    for (const [id, body] of this.stood) if (!stands.has(id) && !told.has(id)) step.left.push(body);
    this.steps.push(step);
  }
}

/** What askGems met, for the test to ask of use and to print. */
export interface GemTally {
  /** Steps of live play asked to the setting, and the kills of them by the setting's name. */
  exact: number;
  names: Map<string, number>;
  /** Steps of live play in which a body left by no kill of the rider's, asked between nothing and those bodies' settings; and what they laid in all. */
  between: number;
  laidWithNoKill: number;
  /** Kills of a body another body called, which pays nothing. */
  called: number;
  clearings: number;
  laidByClearings: number;
  /** Escapes asked, and what each laid. */
  escapes: number[];
  /** Deaths of a boss that is not its level's last asked, and what each laid (row O2979). */
  showers: number[];
  settlingSteps: number;
  settled: number;
  /** Steps left unasked: a kill of a body that did not stand before the step or of a kind this file does not name, or an escape at a level past the model's list. */
  notAsked: number;
}

/** Asks every kept step as the head of this file says, and gives the tally. */
export function askGems(steps: readonly GemStep[]): GemTally {
  const tally: GemTally = { exact: 0, names: new Map(), between: 0, laidWithNoKill: 0, called: 0, clearings: 0, laidByClearings: 0, escapes: [], showers: [], settlingSteps: 0, settled: 0, notAsked: 0 };
  const number = (name: string, why: string): number => {
    const value = S[name]?.value;
    if (typeof value !== 'number') throw new Error(`${why} and the data holds no number \`${name}\``);
    return value;
  };
  /** The setting a body's gem is worth, by its kind; null where the kind is not asked. */
  const worth = (body: Body, count: boolean): number | null => {
    if (body.called) { if (count) tally.called += 1; return 0; }
    if (NO_GEM.includes(body.form)) return 0;
    const name = BY_ELITE.includes(body.form) ? 'xp_elite' : BY_CLASS.includes(body.form) ? `xp_${body.hpClass.toLowerCase()}` : null;
    if (name === null) return null;
    const value = number(name, `a ${body.form} of the health class "${body.hpClass}" left the field`);
    if (count) tally.names.set(name, (tally.names.get(name) ?? 0) + 1);
    return value;
  };
  /** The sum of what the bodies are worth; null where one of them is of a kind not asked. `count` keeps the tally of the settings asked by a kill. */
  const sum = (bodies: readonly Body[], count = false): number | null => {
    let total = 0;
    for (const body of bodies) {
      const w = worth(body, count);
      if (w === null) return null;
      total += w;
    }
    return total;
  };
  let costs: ReturnType<typeof levelCosts> | null = null;
  for (const step of steps) {
    const at = `tick ${step.tick}`;
    // A body that came and was killed inside one step (a Summoner's, called into the reach of a blade) did not
    // stand before it, so its kind is not known here: such a step is not asked, and counted.
    if (step.unknown > 0) { tally.notAsked += 1; continue; }
    const due = sum(step.killed, true);
    if (due === null) { tally.notAsked += 1; continue; }
    if (step.settling) {
      // A gem is told collected on one step of the settling and leaves the ground on a later one.
      expect(step.uncredited.length, at).toBe(0);
      tally.settled += step.moved - due;
      tally.settlingSteps += 1;
    } else if (step.showered) {
      // Asked ahead of a clearing: a boss's death that clears the field lays the shower over what the cleared bodies are worth.
      // "the payment is fixed when the boss dies" (BALANCE.md l.373): the level may move inside the step (a
      // gem of another body taken on it), so the cost is the one of the level before the step or after it.
      costs ??= levelCosts();
      const { from, to, needs } = costs;
      if (step.levelBefore < from || step.levelAfter > to) { tally.notAsked += 1; continue; }
      const most = sum([...step.uncredited, ...step.left]);
      if (most === null) { tally.notAsked += 1; continue; }
      const payout = number(BOSS_PAYOUT, 'a boss that is not its level\'s last was killed');
      const laid = step.moved - due;
      const asked = [step.levelBefore, step.levelAfter].map((level) => payout * needs[level - from]!);
      expect(asked.some((a) => laid > a - 1e-6 && laid < a + most + 1e-6), `${at}: the death laid ${laid}; ${BOSS_PAYOUT} ${payout} times the cost of level ${step.levelBefore} or ${step.levelAfter} is ${asked.join(' or ')}, and the bodies that left with it are worth ${most} at the most`).toBe(true);
      tally.showers.push(laid);
    } else if (step.cleared) {
      const most = sum([...step.uncredited, ...step.left]);
      if (most === null) { tally.notAsked += 1; continue; }
      expect(step.moved - due, at).toBeGreaterThanOrEqual(-1e-6);
      expect(step.moved - due, at).toBeLessThanOrEqual(most + 1e-6);
      tally.clearings += 1;
      tally.laidByClearings += step.moved - due;
    } else if (step.escaped) {
      // "as they stand on this tick" (src/sim/boss/index.ts, leave): the level may move inside the step, so
      // the cost is the one of the level before the step or of the one after it.
      costs ??= levelCosts();
      const { from, to, needs } = costs;
      if (step.levelBefore < from || step.levelAfter > to) { tally.notAsked += 1; continue; }
      const payout = number(ESCAPE_PAYOUT, 'a boss escaped');
      const laid = step.moved - due;
      const asked = [step.levelBefore, step.levelAfter].map((level) => payout * needs[level - from]!);
      expect(asked.some((a) => Math.abs(a - laid) < 1e-6), `${at}: the escape laid ${laid}; ${ESCAPE_PAYOUT} ${payout} times the cost of level ${step.levelBefore} or ${step.levelAfter} is ${asked.join(' or ')}`).toBe(true);
      tally.escapes.push(laid);
    } else if (step.left.length + step.uncredited.length > 0) {
      // A body left by no kill of the rider's: its gem may lie where it fell (a blast's dead) or not (taken off).
      const most = sum([...step.uncredited, ...step.left]);
      if (most === null) { tally.notAsked += 1; continue; }
      expect(step.moved - due, at).toBeGreaterThanOrEqual(-1e-6);
      expect(step.moved - due, at).toBeLessThanOrEqual(most + 1e-6);
      tally.between += 1;
      tally.laidWithNoKill += step.moved - due;
    } else {
      // In live play no other body leaves a gem but by a kill the rider earned, and each stood before its step.
      expect(step.moved, `${at}: ${step.killed.map((b) => `${b.form} ${b.hpClass}${b.called ? ' (called)' : ''}`).join(', ')}`).toBeCloseTo(due, 6);
      tally.exact += 1;
    }
  }
  return tally;
}

/** The tally in words, for a test's print. */
export function gemsTold(t: GemTally): string {
  return `${t.exact} steps of live play asked to the setting (${[...t.names].map(([name, n]) => `\`${name}\` ${n}`).join(', ')}); ${t.called} kills of a called body paid nothing; ${t.between} steps with a body gone by no kill of his laid ${t.laidWithNoKill.toFixed(1)} in all; ${t.clearings} clearings of the field laid ${t.laidByClearings.toFixed(1)} in all; ${t.escapes.length} escapes laid ${t.escapes.map((e) => e.toFixed(2)).join(', ') || 'nothing'}; ${t.showers.length} deaths of a middle boss laid ${t.showers.map((e) => e.toFixed(2)).join(', ') || 'nothing'}; ${t.settlingSteps} steps of the settling, ${t.settled.toFixed(6)} made or lost in them; ${t.notAsked} steps not asked`;
}
