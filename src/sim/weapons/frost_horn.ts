// Weapon 8, the Frost Horn (game-plan/BALANCE-weapons.md l.467 to l.509; timing l.131). Aim: Facing; fires on
// every cooldown. One gust an attack: a cone on the facing, half its angle each side, live from the wind-up
// for the hit span; each foe in it once a gust. A hit lays the row's Chill stacks; the evolved form (Horn of
// the Long Winter) Freezes outright by the class rules of the frame. Area scales the cone's length, not its
// angle; a crit rolls for each foe.
import type { AnyShape, Json } from '../contract/index';
import {
  addChill, animScale, cycle, DEG, facingAngle, foes, freeze, hit, inSector, inWindow, num, ownList, ownNumber,
  periodS, row, rowFlag, show, strikeProps,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { radial } from './shapes';

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  if (cycle(f, cooldown)) f.own['gust'] = [];
  finishGust(f, cooldown);
}

/** Advance the current gust without recasting. Return whether it has another tick left. */
export function finishGust(f: Fire, cooldown = row(f, 'cooldown_s')): boolean {
  const startAt = ownNumber(f.own, 'startAt', -1);
  if (startAt < 0) return false;
  const scale = animScale(periodS(f, cooldown), num('w_horn_anim_s'));
  const from = num('w_horn_windup_s') * scale;
  const hitFrom = startAt + f.ctx.ticks(from);
  const live = inWindow(f, startAt, from, from + num('w_horn_hit_s') * scale);
  if (!live && f.now >= hitFrom) return false;
  const at = f.state.rider.pos;
  const facing = facingAngle(f.state);
  // The cone is a rider-centred shape: its length takes the Area and the local cap (BALANCE-build.md l.36).
  const length = radial(f, row(f, 'length_L'));
  const half = (row(f, 'angle_deg') * DEG) / 2;
  const cone: AnyShape = { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: length, dir: facing, halfAngle: half };
  if (!live) {
    // THE TELL (the lead's ruling of Dec 6, 2026, 5:41 PM MT: "one show ... as the Lance has it, in the place
    // and shape the strike takes, from the first tick of the wind-up; where the place can still move in the
    // wind-up the show goes with it"; BALANCE-weapons.md l.131 names the wind-up's time): the cone the gust
    // will be, as it lies from the knight on his facing on this tick, from the attack's start to the tick
    // before the hit span opens. A shape of its own beside the gust's (`tell@`, phase `tell` for its whole
    // life): no rule reads it and the gust keeps its start. To undo: this one `show`.
    show(f, `tell@${startAt}`, cone, { from: startAt, until: hitFrom - 1, phase: 'tell' });
    return true;
  }
  const damage = row(f, 'damage');
  const stacks = row(f, 'chill_stacks');
  const outright = rowFlag(f, 'freeze');
  const taken = ownList<number>(f.own, 'gust');
  strikeProps(f, (b) => inSector(b, at.x, at.y, length, facing - half, facing + half));
  // For the scene (contract 3, W1): the cone for its window.
  const until = startAt + f.ctx.ticks(from + num('w_horn_hit_s') * scale) - 1;
  show(f, `gust@${startAt}`, cone, { from: hitFrom, until });
  for (const e of foes(f.state)) {
    if (taken.includes(e.id) || !inSector(e, at.x, at.y, length, facing - half, facing + half)) continue;
    taken.push(e.id);
    // For a guard: a gust made from the knight's place, direct, no pierce.
    hit(f, e, damage, { from: at });
    // After the damage, on the survivor (BALANCE-build.md l.45): the frame's statuses refuse a dead body.
    if (outright) freeze(f, e);
    else if (stacks > 0) addChill(f, e, stacks);
  }
  f.own['gust'] = taken as Json;
  return f.now < until;
}

export const frostHorn: WeaponDef = {
  id: 'frost_horn', key: 'horn', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult'],
};
