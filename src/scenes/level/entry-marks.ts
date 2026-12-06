// THE ENTRY MARKS OF THE ROLES' CALLS AND THE LORDS' SPAWN MARKS (the lead's rulings of Dec 5, 2026, 7:30 AM
// and 8:19 AM MT, on the marks' painter's sheets 7 and 9): which roles' calls lay entry marks and what their
// bags say while the call is told, and the turn of a lord's spawn mark. Where an entry mark of a ring is
// drawn and how it faces is the marks' painter's (the scene hands the rules' point, the ring and the turning
// alone: model.ts, entryMarks). The turn's share is the marks' part's own word (src/world/marks/numbers.ts,
// SPOT); no number of the game is typed. A file of its own: kinds.ts reads nothing of src/world/ but types.
import { SKYLORD_KEY } from '../../sim/boss/skylord';
import type { SkylordAttack, SkylordPhase } from '../../sim/boss/skylord';
import { WARLORD_KEY } from '../../sim/boss/warlord';
import type { WarlordAttack, WarlordPhase } from '../../sim/boss/warlord';
import { SPOT } from '../../world/marks/numbers';
import type { Hazard, NeutralMarkKind } from '../../sim/contract/index';

/**
 * The roles whose call lays entry marks, by the key each keeps its bag under in BossFight.own (the lead's
 * order of Dec 5, 2026, 7:30 AM MT names the two: own.warlord.marks, the Call to Arms, and
 * own.skylord.marks, the Rookery Call). The keys are the roles' own words.
 */
export const ROLE_CALL_KEYS: readonly string[] = [WARLORD_KEY, SKYLORD_KEY];

/**
 * What a role's bag says while its call is told (src/sim/boss/role.ts, LoopOwn: `phase`, `attack`): the
 * words of the two roles, typed by both so that neither can move alone.
 */
export const ROLE_CALL: { readonly phase: WarlordPhase & SkylordPhase; readonly attack: WarlordAttack & SkylordAttack } = { phase: 'tell', attack: 'call' };

/**
 * The two forms of an entry mark read from the contract's own word (T49, BossFight.entryMarks; model.ts,
 * wallMarks): a hazard's phases, as a giant's call says them, typed by the contract so that neither moves alone.
 */
export const ENTRY_TELL: Hazard['phase'] = 'tell';
export const ENTRY_LIVE: Hazard['phase'] = 'live';

/** The rules' word of a spawn mark (src/sim/contract/types.ts, NEUTRAL_MARK_KINDS: "a neutral broken circle where a body will stand"). */
export const SPAWN_MARK: NeutralMarkKind = 'spot';

/**
 * How far a lord's spawn mark has turned, in radians (game-plan/ENEMIES-lords.md l.116, card V6: "Two
 * neutral spawn marks ... The arcs turn slowly in place"; the lead's ruling of Dec 5, 2026, 7:30 AM MT: "the
 * lords spawn marks (O1475) arrive as look entry with a turning angle, yours"). `t`: the share of the tell
 * gone, the whole of it in the strike.
 * PICK (the plan names no speed of the turn): the turn the marks' painter gave the same mark while it was
 * drawn as his `spot` (src/world/marks/numbers.ts, SPOT.turn, his PICK 23: that share of a whole turn over
 * the tell), so the mark turns as it turned before this rev and no number is new. To undo: this one function.
 */
export function spawnMarkTurn(t: number): number {
  return Math.PI * 2 * SPOT.turn * (t < 0 ? 0 : t > 1 ? 1 : t);
}
