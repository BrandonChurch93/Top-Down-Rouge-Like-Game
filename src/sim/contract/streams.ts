// The named random streams (work/PHASE-1-MAP.md, 3.5; rulings O12 and O17). The generator is src/core/rng.ts.
// A draw in one stream never moves another.

/**
 * The four draws the plan names (exact-rules H3). They are not kept streams: each draw is made from the run
 * seed, a stable object id and its operation index, and its outcome and index are stored in state.draws.
 * Ask for them through ctx.draw, never through ctx.stream.
 */
export const PLAN_DRAWS = ['levelUp', 'chestDrop', 'rankAssign', 'redraw'] as const;
export type PlanDraw = (typeof PLAN_DRAWS)[number];

/**
 * The stream of the riders' "model's way" (ruling O10): the draw that waives a hit when RunStart.modelWay is
 * on. PICK: the ruling asks for the switch and names no stream; a waived hit is decided inside the rules, so
 * it needs a stream of the rules. It is never drawn in a run started from a screen.
 */
export const MODEL_WAY_STREAM = 'rider.waive' as const;

/** The Builder's streams of the rules (map 3.5), and the stream of ruling O10: one each, kept from draw to draw. */
export const RULE_STREAMS = ['spawn.place', 'spawn.event', 'gold.carrier', 'prop.drop', 'crit', 'enemy.pick', 'boss.loop', MODEL_WAY_STREAM] as const;
export type RuleStream = (typeof RULE_STREAMS)[number];

/** For drawing only. The rules never read it; ctx.stream refuses it. */
export const DRAW_STREAM = 'draw.fx' as const;

/** Every stream name, as one list. */
export const STREAM_NAMES = [...PLAN_DRAWS, ...RULE_STREAMS, DRAW_STREAM] as const;
export type StreamName = (typeof STREAM_NAMES)[number];

/** The name of the stream of one plan draw: the kind, the stable object id and the operation index. */
export function planDrawName(kind: PlanDraw, object: number, op: number): string {
  return `${kind}/${object}/${op}`;
}
