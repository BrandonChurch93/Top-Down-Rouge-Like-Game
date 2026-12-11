// THE STANDARD'S TARGET BAR (kit/REQUESTS.md R141). RED: the names alone; nothing is told yet.
import type { Enemy } from '../../sim/contract/index';
import { FORMS_WITH_HEALTH } from './kinds';

/** True for the Warlord's standard while it stands, a target. RED: never. */
export function isStandingStandard(_e: Enemy): boolean {
  return false;
}

/** True for a body the scene lists a health item for. RED: the forms with a bar alone. */
export function hasBar(e: Enemy): boolean {
  return FORMS_WITH_HEALTH.includes(e.form);
}
