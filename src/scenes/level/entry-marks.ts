// THE ENTRY MARKS' PLACE AND TURN (the lead's rulings of Dec 5, 2026, 7:30 AM and 7:36 AM MT, on the marks'
// painter's sheet 7): where the scene draws the entry mark of a rules point on a ring's wall, the angle it
// hands the mark with, and the turn of a lord's spawn mark. Every length and share is the marks' part's own
// word (src/world/marks/numbers.ts: CUE, SPOT, paintNumbers; paint.ts: widths); no number of the game is
// typed. A file of its own: kinds.ts reads nothing of src/world/ but types.
import { SKYLORD_KEY } from '../../sim/boss/skylord';
import type { SkylordAttack, SkylordPhase } from '../../sim/boss/skylord';
import { WARLORD_KEY } from '../../sim/boss/warlord';
import type { WarlordAttack, WarlordPhase } from '../../sim/boss/warlord';
import { CUE, SPOT, paintNumbers } from '../../world/marks/numbers';
import { widths } from '../../world/marks/paint';
import type { NeutralMarkKind } from '../../sim/contract/index';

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
 * How far inward of its rules point an entry mark is drawn, in L (the lead's ruling of Dec 5, 2026, 7:36 AM
 * MT: "The RULES mark stays exactly ON the ring wall ... The DRAWING lies inward: wallMarks hands the look's
 * entry mark with its middle ONE DRAWN RADIUS inward from the rules point along the line to the ring's
 * middle (fight.ring holds the middle), whole on the floor, its outer edge at the wall point ... The drawn
 * radius comes from the marks painters part, not from the rules data"): the size the mark is handed with and
 * the width of its line, since the marks' painter lays the line outside that size (src/world/marks/paint.ts,
 * entryMark: the line's middle at the size and half its width, the line CUE.widthInDarks dark edges wide).
 * `pointL`: one point of the screen in L at the picture, nought for no screen (the painter's own floors).
 * PICK (the marks' part says the pieces, `widths`, `paintNumbers` and `CUE`, and no one word for the mark's
 * outer edge; the widths are read with the player's words as the settings start them, where the painter
 * reads the sink's: a neutral line does not widen with `Highlight enemy attacks`, paint.ts, widths): the sum
 * is made here from those pieces. To undo: this one function, the painter's own word in its place when it
 * says one (asked of the marks' painter, Dec 5, 2026).
 */
export function entryMarkDrawnL(size: number, pointL = 0): number {
  return size + widths(paintNumbers(), pointL, false).dark * CUE.widthInDarks;
}

/**
 * The bearing of the arrival notch on an entry mark that is not turned, in radians (the lead's ruling of
 * Dec 5, 2026, 7:30 AM MT: "the scene hands each entry mark's ANGLE so that its notch faces the ring's
 * middle (turned IN)"; the marks' painter turns the mark about its middle by the item's `angle`). The notch
 * is not in the game yet (the same mail: "NOTCH.inGame false, a second sheet first"), and its place is not
 * said on this tree.
 * PICK (the marks' painter's sheet 7, branch agent/world-marks-dense, src/world/marks/dev/entry-hand.ts
 * l.41, read and not landed: "the first arc's middle"): the middle of the cue's first arc, summed from CUE.
 * To undo: this one function, the painter's word in its place when the notch lands.
 */
export function entryNotchAt(): number {
  return ((CUE.firstDeg + CUE.arcDeg / 2) * Math.PI) / 180;
}

/** The angle an entry mark at a place is handed with, so that its notch faces a middle: the way to it, less the notch's own bearing. */
export function entryAngle(x: number, y: number, toX: number, toY: number): number {
  const dx = toX - x;
  const dy = toY - y;
  return (dx === 0 && dy === 0 ? 0 : Math.atan2(dy, dx)) - entryNotchAt();
}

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
