// The Ironclad Captain, the first named elite of LA1 (game-plan/ENEMIES-elites.md l.32 to l.59; the approved
// picture is EN3-1): his clips, timed by the plan's clip table of an elite and by his two cards as the rules
// play them (src/sim/enemies/elites/cards.ts), so the picture and the rules cannot part.
import type { Card } from '../../../sim/enemies/elites/index';
import type { EliteBody } from './elite';
import { namedEliteBody } from './named';
import type { PartName } from './plan';

/** The part of assets-src/ that holds his keys. Its id, pack and form are the part's own (keys.json). */
export const CAPTAIN_PART: PartName = 'body-la1-ironclad-captain';

/**
 * The clips' name in the part for a card of the rules (src/sim/enemies/elites/cards.ts): his card that links
 * the regulars round him is the Shield-Wall Rally, his cone the Heavy Cleave.
 */
function prefixOf(card: Card): string | undefined {
  return card.rally !== null ? 'rally' : card.form === 'cone' ? 'cleave' : undefined;
}

/** His body of a part: the clips of its keys on the plan's times and his cards' (./named.ts). */
export function captainBody(part: PartName = CAPTAIN_PART): EliteBody {
  return namedEliteBody(part, prefixOf);
}
