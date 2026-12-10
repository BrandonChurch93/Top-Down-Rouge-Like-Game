// The Houndmaster, the second named elite of LA1 (game-plan/ENEMIES-elites.md l.64 to l.92; the approved picture
// is EN3-2): his clips, timed by the plan's clip table of an elite and by his two cards as the rules play them
// (src/sim/enemies/elites/cards.ts), as the Ironclad Captain's are (./named.ts).
// NOT painted on his keys, by the lead's word of Dec 4, 2026, 9:56 AM MT: the lash's taut chain (the rules' lane
// and its head, laid by the marks' painter) and the hounds he calls (bodies of their own).
import type { Card } from '../../../sim/enemies/elites/index';
import type { EliteBody } from './elite';
import { namedEliteBody } from './named';
import type { PartName } from './plan';

/** The part of assets-src/ that holds his keys. Its id, pack and form are the part's own (keys.json). */
export const HOUNDMASTER_PART: PartName = 'body-la1-houndmaster';

/**
 * The clips' name in the part for a card of the rules (src/sim/enemies/elites/cards.ts): his card that calls
 * the hounds is the Kennel Call, his lane with a head that sweeps the Chain-Collar Lash.
 */
function prefixOf(card: Card): string | undefined {
  return card.form === 'summon' ? 'kennel' : card.form === 'lash' ? 'lash' : undefined;
}

/** His body of a part: the clips of its keys on the plan's times and his cards' (./named.ts). */
export function houndmasterBody(part: PartName = HOUNDMASTER_PART): EliteBody {
  return namedEliteBody(part, prefixOf);
}
