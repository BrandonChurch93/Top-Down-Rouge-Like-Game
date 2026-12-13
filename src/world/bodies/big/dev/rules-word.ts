// The dev page's `rules` word, as a reckoning a test can read (tests/world/bodies/big/rules-word.test.ts): the page
// itself (./dev.ts) opens a canvas and a game and is asked by no test, so what it hands its painter under `rules`
// stands here, of plain data in and plain data out. The page reads the rules (the fight's bag, ./dev.ts `own`)
// and the scene's item (../big.ts, bigMomentOf) and asks this file what the painter is handed.
import { CRANK_WIND_KEY, crankSpins, crankWindOwn } from '../../../../sim/boss/marksman-la1';
import type { BossFight } from '../../../../sim/contract/index';
import type { BigMoment } from '../big';
import type { EliteMoment } from '../elite';

/** The fight's own state of the rules, as plain data (./dev.ts, `own`). */
export interface FightSaid {
  readonly enemyId: number;
  readonly stage: string;
  readonly phase: string;
  readonly until: number;
  readonly attack: string;
  readonly loop: number;
  readonly step: number;
  readonly rose: boolean;
}

/**
 * The moment of the fight's body as the rules say it. The scene's item carries its state, the tick it ends, its
 * card and the tick it began: where the item says a word, that word is handed on as the game's own painter reads
 * it; the fight's own bag says a word only where the item says none. MEASURED before this (Dec 6, 2026, the
 * Ogre's keys record against dev/flinch-count.mjs): the page handed the bag's `earned` where the scene's item
 * says `wrongFoot`, and 108 steps of that state showed another key on the page than in the game. `first` (the
 * first loop's longer tell) is said only where the item says no first tick of its state: the scene says none,
 * "the painter's to reckon" (src/contracts/world.ts).
 *
 * `at`: the item's own moment (its id and its death among its words). `f`: the fight's bag, null where no fight
 * stands. `layeredBody`: a body in layers reads the scene's own item (state, since, until, card) and the page
 * adds the aim alone (./dev.ts, aimFromRules), so its moment is handed on as it stands.
 */
export function momentFromRules(at: BigMoment, f: FightSaid | null, layeredBody: boolean): BigMoment {
  if (layeredBody) return at;
  if (f === null || f.stage !== 'fight' || f.enemyId !== at.id || at.deadAt !== undefined) return at;
  return { ...at, state: at.state ?? f.phase, until: at.until ?? f.until, card: at.card ?? (f.attack === '' ? undefined : f.attack), first: at.stateSince === undefined && f.loop === 0 && !f.rose };
}

/**
 * The rules' own word of an elite's attack (src/sim/enemies/elites/play.ts, the hand's bag `ai.elite`): its
 * state, the tick it ends, its card's place. The bag's pause after a strike (`pivot`, `chain`) is a recovery to
 * the eye, as the hand itself says it to the module; `idle` is the walk. Null where the body holds no such bag
 * (an elite that has played no card yet, a body no hand plays).
 */
export interface EliteSaid {
  readonly st: string;
  readonly until: number;
  readonly card: number;
}

/** The hand's bag as the page reads it: whatever lies under `ai.elite`, read by its three words and by nothing else. */
export function eliteSaidOf(bag: unknown): EliteSaid | null {
  const b = bag as { st?: unknown; until?: unknown; card?: unknown } | null | undefined;
  if (!b || typeof b.st !== 'string' || typeof b.until !== 'number' || typeof b.card !== 'number') return null;
  const st = b.st === 'idle' ? 'move' : b.st === 'pivot' || b.st === 'chain' ? 'recover' : b.st;
  return { st, until: b.until, card: b.card };
}

/**
 * The moment of an elite as the rules say it: what the scene's item is asked to carry (R19). `at`: the item's own
 * moment; `ai`: the hand's word (eliteSaidOf). A dead elite and one whose hand says no word are handed on as the
 * item says them; a card's place under 0 (none under way) says no card. HELD on a ride of the real loop against
 * the item's own word, key by key (tests/world/bodies/big/rules-word-ride.test.ts).
 */
export function eliteMomentFromRules(at: EliteMoment, ai: EliteSaid | null): EliteMoment {
  if (ai === null || at.deadAt !== undefined) return at;
  return { ...at, state: ai.st, until: ai.until, card: ai.card < 0 ? undefined : ai.card };
}

/** The frame's phase while a role fights (the probe of Dec 5, 2026 on LA1.4: `fight role` from the entry's end on). */
export const ROLE_PHASE = 'role';

/**
 * The fight's own state of the rules, as plain data: the fight as the state holds it and the act of its body
 * (`Enemy.act`; undefined where the body says none). A fight of a role (src/sim/boss/role.ts: the frame's phase
 * is then this one word and the role's bag lies under its own key) is said in the words the scene's item carries,
 * the fight's pose (B11) and the body's own act (E15): its end and its card are the act's, and `rose` is never
 * said of it.
 */
export function fightSaidOf(fight: { readonly enemyId: number; readonly stage: string; readonly pose?: string | undefined; readonly own: unknown }, act: { readonly until: number; readonly card: string } | undefined): FightSaid {
  const o = fight.own as { phase?: string; until?: number; attack?: string; loop?: number; step?: number; rose?: boolean };
  if (o.phase === ROLE_PHASE) {
    return { enemyId: fight.enemyId, stage: fight.stage, phase: fight.pose ?? '', until: act?.until ?? 0, attack: act?.card ?? '', loop: o.loop ?? 0, step: o.step ?? 0, rose: false };
  }
  return { enemyId: fight.enemyId, stage: fight.stage, phase: o.phase ?? '', until: o.until ?? 0, attack: o.attack ?? '', loop: o.loop ?? 0, step: o.step ?? 0, rose: o.rose === true };
}

/**
 * The way a body moves as the rules say it, in the word the scene's item is to carry (`moveAngle`, ../way.ts:
 * the scene builder's head f0f09717e4cf76df1a84a5121887577da8f49dbb writes it as atan2 of the body's velocity,
 * absent while it stands and on a dead body). `at`: the moment as the item says it; `vel`: the body's velocity
 * in the rules' state; `dead`: the item says a death. Where the item says a way, the scene's own word stands.
 */
export function wayOfRules<M extends { way?: number | undefined }>(at: M, vel: { readonly x: number; readonly y: number } | undefined, dead: boolean): M {
  if (at.way !== undefined || dead) return at;
  return vel && (vel.x !== 0 || vel.y !== 0) ? { ...at, way: Math.atan2(vel.y, vel.x) } : at;
}

/**
 * The aim of a body as the rules say it, in the word the scene's item is to carry (`angle` of an enemy =
 * atan2(act.dir.y, act.dir.x), 0 to the right, clockwise with y down, not mirrored by `facing`). `dir`: the
 * locked bearing of the body's act. Undefined where the body says no act or no bearing: the item's own word stands.
 */
export function aimOfRules(dir: { readonly x: number; readonly y: number } | undefined): number | undefined {
  return dir && (dir.x !== 0 || dir.y !== 0) ? Math.atan2(dir.y, dir.x) : undefined;
}

/**
 * The count of the Quarrelmaster's Crank Wind as the rules say it, in the word the scene's item is to carry
 * (`spin`): the ticks the rules still count, `crankWindOwn(fight).left`, on every tick `crankSpins(fight)` is
 * true (src/sim/boss/marksman-la1.ts, read and never written). `said`: the item's own `spin`; `id`: the item's
 * body. Undefined (the page lays no count) where the item already says one, where no fight stands, where the
 * body is not the fight's, where the fight keeps no Crank Wind and where the crank does not spin.
 */
export function spinOfRules(said: unknown, fight: BossFight | null, id: number): number | undefined {
  if (said !== undefined || fight === null || fight.enemyId !== id || fight.own[CRANK_WIND_KEY] === undefined || !crankSpins(fight)) return undefined;
  return crankWindOwn(fight).left;
}
