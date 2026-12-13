// The land rules that live in files of their own (ENEMIES-behaviours.md l.502 to l.535), in the plan's own
// order of lands (the table of l.508 to l.515), and the calls the module makes of them: an authored attack
// ended, a giant called helpers, a body was killed, once a tick; a card's aim, a step that carries a body, a start before the body's
// own, a march, a hazard of its own that leaves. Briar Snags (LA2) and Lingering Bile (LA3) are left by their
// regulars' own hands (lands/la2.ts leaveSnag, lands/la3.ts leaveBile) and stand in the list for their
// GIANT alone (ENEMIES-bosses.md l.612, LR74), whose attack's end the boss says through the module's door;
// Cinder Fall (LA6, lands/la6.ts) is played at a kill by the module itself, a giant's as a regular's (the
// boss asks the module's kill for a middle giant), and needs no place in the list.
import type { Ctx, Enemy, JsonObject, State, Vec } from '../contract/index';
import type { Host, Laid, LandRule, RuleEnd } from './frame';
import { formation } from './formation';
import { glamour } from './glamour';
import { snags } from './lands/la2';
import { bile } from './lands/la3';
import { ridges } from './ridges';
import { shards } from './shards';

/**
 * The rules of the list: Briar Snags (LA2, its giant's), Lingering Bile (LA3, its giant's), Sand Ridges
 * (LA4), Shatter Shards (LA5), Fae Glamour (LA7), Geometric Formation (LA8).
 */
export const RULES: readonly LandRule[] = [snags, bile, ridges, shards, glamour, formation];

/**
 * What a body withdrawn at a boss's warning keeps of the rules' own (LandRule.keep): each entry of its bag
 * that a rule of the list names and the body carries, under the entry's own name; null where there is none.
 */
export function rulesKeep(e: Enemy): JsonObject | null {
  let note: JsonObject | null = null;
  for (const r of RULES) {
    if (r.keep === undefined) continue;
    const entry = e.ai[r.keep];
    if (entry === undefined) continue;
    note = { ...(note ?? {}), [r.keep]: entry };
  }
  return note;
}

/**
 * A body that returned takes up what it kept (LandRule.keep): each entry of its bag's `note` goes back under
 * its own name and the note is gone. The director hands the note back as the enemies wrote it.
 */
export function rulesTakeUp(e: Enemy): void {
  const note = e.ai['note'];
  if (note === undefined) return;
  if (note !== null && typeof note === 'object' && !Array.isArray(note)) for (const key of Object.keys(note)) e.ai[key] = note[key]!;
  delete e.ai['note'];
}

/** True when a rule of the list listens for an attack's end. */
export function anyRuleEnds(): boolean {
  return RULES.some((r) => r.ended !== undefined);
}

/** A body's authored attack ended (LandRule.ended): every rule of the list, in the list's order. */
export function rulesEnded(state: State, ctx: Ctx, host: Host, e: Enemy, end: RuleEnd): void {
  for (const r of RULES) r.ended?.(state, ctx, host, e, end);
}

/** A giant called helpers (LandRule.called): every rule of the list, in the list's order. */
export function rulesCalled(state: State, ctx: Ctx, host: Host, body: Enemy, born: readonly Enemy[]): void {
  for (const r of RULES) r.called?.(state, ctx, host, body, born);
}

/**
 * A giant's arrival (LandRule.arrival): true where a rule of the list answers true, the first that does in
 * the list's order; false where none does.
 */
export function rulesArrival(state: State, ctx: Ctx, host: Host, body: Enemy): boolean {
  for (const r of RULES) if (r.arrival?.(state, ctx, host, body) === true) return true;
  return false;
}

/** A body was killed (LandRule.died). */
export function rulesDied(state: State, ctx: Ctx, host: Host, e: Enemy): void {
  for (const r of RULES) r.died?.(state, ctx, host, e);
}

/** Once a tick (LandRule.tick). */
export function rulesTick(state: State, ctx: Ctx, host: Host): void {
  for (const r of RULES) r.tick?.(state, ctx, host);
}

/**
 * The hazards of the list's rules that leave at this tick's end (LandRule.spent): each spent hazard that
 * carries a rule's name is named to that rule, once, in the hazards' own order. Called by the module's
 * clean-up before the spent leave.
 */
export function rulesSpent(state: State, ctx: Ctx, host: () => Host): void {
  if (!RULES.some((r) => r.spent !== undefined)) return;
  // The spent ones as the list stands now: a rule that lays or spends another in its answer is not asked again.
  const gone = state.hazards.filter((h) => h.phase === 'spent' && typeof h.own['rule'] === 'string');
  if (gone.length === 0) return;
  const lent = host();
  for (const h of gone) for (const r of RULES) if (r.rule === h.own['rule']) r.spent?.(state, ctx, lent, h);
}

/** True when a rule of the list has a say of a card's aim. */
export function anyRuleAims(): boolean {
  return RULES.some((r) => r.aim !== undefined);
}

/** True when a rule of the list may start before a body's own card. */
export function anyRuleStarts(): boolean {
  return RULES.some((r) => r.start !== undefined);
}

/** A card's aim (LandRule.aim): each rule with the answer of the one before it; null from any, and no start. */
export function rulesAim(state: State, ctx: Ctx, host: Host, e: Enemy, heading: string, plain: Vec): Vec | null {
  let dir = plain;
  for (const r of RULES) {
    if (!r.aim) continue;
    const next = r.aim(state, ctx, host, e, heading, dir);
    if (next === null) return null;
    dir = next;
  }
  return dir;
}

/** True while a rule's step carries the body (LandRule.step): the first rule that says so. */
export function rulesStep(state: State, ctx: Ctx, host: Host, e: Enemy): boolean {
  for (const r of RULES) if (r.step?.(state, ctx, host, e) === true) return true;
  return false;
}

/** A rule's start before the body's own card (LandRule.start): the first rule that began one. */
export function rulesStart(state: State, ctx: Ctx, host: Host, e: Enemy, ready: () => readonly Laid[] | null): boolean {
  for (const r of RULES) if (r.start?.(state, ctx, host, e, ready) === true) return true;
  return false;
}

/** A rule marched the body on this tick (LandRule.march): the first rule that did. */
export function rulesMarch(state: State, ctx: Ctx, host: Host, e: Enemy): boolean {
  for (const r of RULES) if (r.march?.(state, ctx, host, e) === true) return true;
  return false;
}
