// The land rules that live in files of their own (ENEMIES-behaviours.md l.502 to l.535), in the plan's own
// order of lands (the table of l.508 to l.515), and the three calls the module makes of them: an authored
// attack ended, a body was killed, once a tick. Briar Snags (LA2) and Cinder Fall (LA6) stand in landrule.ts
// beside what every rule shares, and Lingering Bile (LA3) with the Venom Toad's pool.
import type { Ctx, Enemy, State } from '../contract/index';
import type { Host, LandRule, RuleEnd } from './frame';
import { formation } from './formation';
import { glamour } from './glamour';
import { ridges } from './ridges';
import { shards } from './shards';

/** The rules of the list: Sand Ridges (LA4), Shatter Shards (LA5), Fae Glamour (LA7), Geometric Formation (LA8). */
export const RULES: readonly LandRule[] = [ridges, shards, glamour, formation];

/** True when a rule of the list listens for an attack's end. */
export function anyRuleEnds(): boolean {
  return RULES.some((r) => r.ended !== undefined);
}

/** A body's authored attack ended (LandRule.ended): every rule of the list, in the list's order. */
export function rulesEnded(state: State, ctx: Ctx, host: Host, e: Enemy, end: RuleEnd): void {
  for (const r of RULES) r.ended?.(state, ctx, host, e, end);
}

/** A body was killed (LandRule.died). */
export function rulesDied(state: State, ctx: Ctx, host: Host, e: Enemy): void {
  for (const r of RULES) r.died?.(state, ctx, host, e);
}

/** Once a tick (LandRule.tick). */
export function rulesTick(state: State, ctx: Ctx, host: Host): void {
  for (const r of RULES) r.tick?.(state, ctx, host);
}
