import { bombardierOwn } from '../../sim/boss/bombardier';
import { CROSSFIRE_KEY } from '../../sim/boss/bombardier-la6';
import { SNAG_KEY, snagOwn } from '../../sim/boss/bombardier-la8';
import { RUNNER_KEY, runnerOwn } from '../../sim/boss/runner';
import { SKYLORD_KEY, skylordOwn } from '../../sim/boss/skylord';
import { seenSpent, type BossFight, type Hazard } from '../../sim/contract/index';
import type { BoardBox } from './kinds';

/** The leading band the role moved this tick, never the remainder of its printed lane. */
export function travelContact(fight: BossFight | null, h: Hazard): BoardBox | undefined {
  const s = h.shape;
  if (!fight || fight.stage !== 'fight' || h.owner !== 'boss' || h.ownerId !== fight.enemyId ||
      h.phase !== 'live' || seenSpent(h) || h.mark?.preview || s.kind !== 'box' || s.w <= 0) return;

  if (fight.own[CROSSFIRE_KEY]) {
    // Hammer launches the ingot under Cannon's shared owner ID. Follow
    // the roll itself, not either Warden's pose or the delayed blast.
    if (h.id !== bombardierOwn(fight).roll.id) return;
  } else if (fight.own[SNAG_KEY]) {
    // Censer Bowl and its reversed haul retain the route ahead of the
    // weapon. Only the moving band hits; the landing has its own ring.
    if (h.id !== bombardierOwn(fight).roll.id && h.id !== snagOwn(fight).haul?.id) return;
  } else if (h.card === 'R3' && h.attack === 'Wheel and Gore' && fight.own[RUNNER_KEY]) {
    const role = runnerOwn(fight);
    if (role.phase !== 'strike' || role.attack !== 'gore' || role.hazards[0] !== h.id) return;
  } else if (fight.own[SKYLORD_KEY]) {
    const role = skylordOwn(fight);
    if (role.phase !== 'strike' || role.hazard !== h.id) return;
    const swoop = role.attack === 'swoop' && h.card === 'S1' && h.attack === 'Swoop';
    const cross = role.attack === 'cross' && h.card === 'S4' && h.attack === 'Cross Swoop';
    if (!swoop && !cross) return;
  } else return;

  return { x: s.x, y: s.y, hx: s.hx, hy: s.hy, w: s.w };
}
