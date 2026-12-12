// Gems step up in pitch as they chain (game-plan/SOUND.md l.109, a PROPOSAL of the plan: "Gems step up in pitch
// in code as they chain, from the same takes, which costs no credit."; l.136: "PROPOSAL, done in code at no
// credit: ... pickups that chain step up in pitch and reset after a pause").
//
// HIS ORDER (the lead's mail cm228 of Dec 12, 2026, of a thing the plan gives no number): "the data reads its
// numbers from the plan alone; where its name holds no number nothing is dulled, and your tests carry their own."
//
// This file holds no number of the game. The plan gives the chain none: not how far a step is, not how long the
// pause, not where the pitch stops rising. Each is a thing of the budget (src/sound/budget.ts, ChainBudget) that
// the plan's budget does not hand, so nothing steps for a player until the plan names them. It reads no chance
// and no clock: the time it counts the pause on is handed to it, the audio context's own (src/sound/engine.ts).
import type { SoundBudget } from './budget';

/** No step of a chain taken yet, and the one step to the next: counts, not numbers of the game. */
const NO_STEPS = 0;
const NEXT_STEP = 1;

/**
 * The chain of one engine: for each new voice of a gem tick, the rate it is started at.
 */
// PICK (l.109 says "Gems", l.136 "pickups that chain"): what chains is the gem ticks, the rows the budget knows as
// one (src/sound/budget.ts, `factsOf`), and they step ONE chain on, the small and the large alike; a coin, a pouch
// and the flood are left as they are. The engine asks only for a gem. To undo: the engine's line of `gem`.
// PICK (the plan says "step up" and not by what): a step is a share the rate is multiplied by, the same at every
// step, so that each step is the same distance of pitch; the first gem of a chain is started at so many steps as
// none, a voice's own rate. To undo: the line of `Math.pow`.
// PICK (the plan names no top, and at the gem ticks a second it allows, l.170, a chain with none would rise
// without end): the chain steps only where a top is handed too, a count of steps, and stays there. To undo: the
// line of `Math.min`.
// PICK (l.136, "reset after a pause", says not from what the pause is counted): from the last gem that got a
// voice, on the time handed; a gap as long as the pause begins a new chain. It is asked only where a voice
// starts: a firing that starts none steps nothing. To undo: the line of `runsOn`.
// All four for the first listening stop.
export class Chain {
  private steps = NO_STEPS;
  private last: number | undefined;

  constructor(private readonly budget: SoundBudget) {}

  /**
   * The rate the next gem's voice is started at, at a time of the audio context; none where the budget hands not
   * all three of the chain or the browser tells no time: the voice is then started as every other is.
   */
  next(now: number | undefined): number | undefined {
    const { chainStepRate, chainPauseS, chainSteps } = this.budget;
    if (chainStepRate === undefined || chainPauseS === undefined || chainSteps === undefined || now === undefined) return undefined;
    const runsOn = this.last !== undefined && now - this.last < chainPauseS; // PICK
    this.steps = runsOn ? Math.min(this.steps + NEXT_STEP, chainSteps) : NO_STEPS; // PICK
    this.last = now;
    return Math.pow(chainStepRate, this.steps); // PICK
  }
}
