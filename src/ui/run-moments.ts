// What the run's own screens of package G3 share (found_banner, land_rules, fusion, revive_prompt,
// post_revive): whether the plain HUD is what stands, and the few facts the rules' state does not hold and
// the app must (work/reports/screens_helper_3.md, CONTRACT ASKS). Pure: no page, no clock of the machine.
import type { State, Tick } from '../sim/contract/index';
import type { RunUi } from './flow';

/**
 * What a run screen needs beside the state and RunUi. Every field is optional: a call with a plain RunUi
 * compiles, and a screen whose fact is not given does not show (its momentOf answers null). None is invented
 * from the state: each is named for what the contract or the save owes.
 */
export interface RunFacts {
  /**
   * The tick the revive's own safety ends. OWED BY THE CONTRACT (rider.reviveSafetyUntil, asked of A):
   * rider.safetyUntil is one tick for three safeties (after a hit, after an overlay, after a revive), and the
   * event `revived` names no tick the safety starts from (it starts when the pending rewards are closed).
   */
  reviveSafetyUntil?: Tick | null;
  /**
   * The world tick at which the rider first met this land's rule on this run. OWED BY THE CONTRACT (an event
   * or a field `landRuleMet { land }`, asked of A): no field and no event of the contract says it.
   */
  landRuleMetAt?: Tick | null;
  /** The text keys of the lessons the save has seen (the save's, as LessonFacts.seen of teach_captions). */
  lessonsSeen?: readonly string[];
  /**
   * The reveal of the change the open chest made: the chest it is of and how far it has come, counted from
   * the first moment of the screen's own list. The app's alone (exact-rules D7: "Continue from the reveal is
   * visual only"); null or absent when no reveal stands.
   */
  reveal?: { chestId: number; step: number } | null;
}
export type RunUiFacts = RunUi & RunFacts;

/** Whether nothing stands over live play but the HUD: no end, no Pause, no overlay, no lost controller. */
export function plainHud(state: State, ui: RunUi): boolean {
  const { run } = state;
  return run.end === null && run.pause === null && run.overlay === null && !ui.controllerLost && run.phase === 'live';
}
