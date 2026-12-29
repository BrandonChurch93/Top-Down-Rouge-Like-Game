// The Houndmaster, the second named elite of LA1 (game-plan/ENEMIES-elites.md l.64 to l.92; the approved picture
// is EN3-2): his clips, timed by the plan's clip table of an elite and by his two cards as the rules play them
// (src/sim/enemies/elites/cards.ts), as the Ironclad Captain's are (./named.ts).
// NOT painted on his keys, by the lead's word of Dec 4, 2026, 9:56 AM MT: the lash's taut chain (the rules' lane
// and its head, laid by the marks' painter) and the hounds he calls (bodies of their own).
import type { Card } from '../../../sim/enemies/elites/index';
import type { EliteBody } from './elite';
import { lashChain } from '../../marks/lash-chain';
import { eliteLA1 } from '../../marks/elite-la1';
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

// Gauntlet at the root of the three painted tethers, in each strike key's
// own frame. Mirror, squash and rotate about the same anchor as the sprite.
const grips = [[.69, .19], [.71, .21], [.76, .30], [.74, .42]] as const;
const heldDetail: NonNullable<EliteBody['heldDetail']> = (sink, item, pose, frame, scale) => {
  if (pose.clip !== 'lash-strike') return;
  const [u, v] = grips[pose.key]!;
  const x = (u - frame.ax) * frame.wL * item.facing * scale;
  const y = (v - frame.ay) * frame.hL * (1 + pose.squash) * scale;
  const a = pose.tilt * item.facing, c = Math.cos(a), s = Math.sin(a);
  const gx = item.x + x*c - y*s, gy = item.y + x*s + y*c;
  const hit = item.lashReturn;
  if (hit) {
    if (!item.windPart || item.until === undefined || sink.now === undefined || sink.now < hit.at || sink.now >= item.until) return;
    // The floor pass ends on contact. Reel the spent iron up to the
    // painted hand, not down the rest of the lane through the hounds.
    const t = (sink.now - hit.at) / (item.until - hit.at);
    const dx = hit.x - gx, dy = hit.y - gy;
    const px = hit.x - dx*t*t, py = hit.y - dy*t*t;
    lashChain(sink, gx, gy, px, py, .55 * scale);
    eliteLA1(sink, px, py, Math.atan2(dy, dx), .65 * scale, .55 * scale, t);
    return;
  }
  // Only the drop to the planted origin. The mark owns all travelling links.
  lashChain(sink, gx, gy, item.x, item.y, .55 * scale);
};

/** His body of a part: the clips of its keys on the plan's times and his cards' (./named.ts). */
export function houndmasterBody(part: PartName = HOUNDMASTER_PART): EliteBody {
  return { ...namedEliteBody(part, prefixOf), heldDetail };
}
