// THE STANDARD'S TARGET BAR (kit/REQUESTS.md R141: "A health item is listed for the standard"; the marks'
// painter's sixth ask of Dec 5, 2026, 3:56 AM MT: "A `health` item for the standard (a part with a bar), and
// for no other part"). The card: game-plan/boss-cards/LA1-borderland-keep.md l.148, "the planted standard is
// a target with its own small bar under the skull"; l.149, "Then the standard stands again with a full bar".
//
// The standard is a boss's part (src/sim/boss/role.ts, addPart: the form `part`), told from every other part
// by the rules' own name of it (src/sim/boss/warlord.ts, STANDARD, read by role.ts, partName). The scene reads
// the two names and writes nothing there.
//
// PICKS (Rule 24; each inside this file):
//  1. THE BAR IS THE STANDING STANDARD'S: listed while the part is a target (Enemy.targetable), and not while
//     it lies toppled. Reason: l.148 gives the bar to "the planted standard", "a target", and l.149 says the
//     bar comes back with the standing ("stands again with a full bar"). To undo: drop `e.targetable` from
//     isStandingStandard; the lying standard then keeps its bar with FLAG.untargetable, as a body does.
//  2. NO OTHER PART HAS A BAR (the ask's own words): the Clapper, a Skylord's block and a Bombardier's twin
//     are made with their boss's health (addPart's last word is `body.maxHp` there) and the boss's bar says
//     it. To undo: name the part in BARRED_PARTS.
import type { Enemy, EnemyForm } from '../../sim/contract/index';
import { partName } from '../../sim/boss/role';
import { STANDARD } from '../../sim/boss/warlord';
import { FORMS_WITH_HEALTH } from './kinds';

/** The form of a boss's part, the rules' word. */
const PART: EnemyForm = 'part';

/** The parts that have a bar of their own, by the rules' names of them. */
export const BARRED_PARTS: readonly string[] = [STANDARD];

/** True for the Warlord's standard while it stands, a target (PICK 1). */
export function isStandingStandard(e: Enemy): boolean {
  if (e.form !== PART || e.gone || !e.targetable) return false;
  const name = partName(e);
  return name !== null && BARRED_PARTS.includes(name);
}

/** True for a body the scene lists a health item for: a form with a bar, or the standing standard. */
export function hasBar(e: Enemy): boolean {
  return FORMS_WITH_HEALTH.includes(e.form) || isStandingStandard(e);
}
