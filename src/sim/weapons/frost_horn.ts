// Weapon 8, the Frost Horn (game-plan/BALANCE-weapons.md l.467 to l.509; timing l.131). Aim: Facing; fires on
// every cooldown. One gust an attack: a cone on the facing, half its angle each side, live from the wind-up
// for the hit span; each foe in it once a gust. A hit lays the row's Chill stacks; the evolved form (Horn of
// the Long Winter) Freezes outright by the class rules of the frame. Area scales the cone's length, not its
// angle; a crit rolls for each foe.
import type { AnyShape, Json } from '../contract/index';
import {
  addChill, animScale, cycle, DEG, facingAngle, foes, freeze, hit, inSector, num, ownList, ownNumber,
  periodS, row, rowFlag, show, strikeProps,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { radial } from './shapes';

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  if (cycle(f, cooldown)) {
    f.own['gust'] = [];
    f.own['gustCast'] = cast(f, f.now, cooldown);
  }
  finishGust(f);
}

// The rider can turn and travel, but upgrades only change the next cone (BALANCE-build.md l.30).
function cast(f: Fire, startAt: number, cooldown: number) {
  const scale = animScale(periodS(f, cooldown), num('w_horn_anim_s'));
  const from = num('w_horn_windup_s') * scale;
  return {
    form: f.sourceForm ?? f.slot.form,
    hitFrom: startAt + f.ctx.ticks(from),
    until: startAt + f.ctx.ticks(from + num('w_horn_hit_s') * scale) - 1,
    length: radial(f, row(f, 'length_L')), half: row(f, 'angle_deg') * DEG / 2,
    damage: row(f, 'damage'), gain: f.d.damageMult,
    stacks: row(f, 'chill_stacks'), outright: rowFlag(f, 'freeze'),
  };
}

/** Advance the current gust without recasting. Return whether it has another tick left. */
export function finishGust(f: Fire): boolean {
  const startAt = ownNumber(f.own, 'startAt', -1);
  if (startAt < 0) return false;
  // Older runs may have only the start and the list of foes already touched.
  const gust = (f.own['gustCast'] ??= cast(f, startAt, row(f, 'cooldown_s'))) as ReturnType<typeof cast>;
  const { hitFrom, until, length, half, damage, gain, stacks, outright } = gust;
  if (f.now > until) return false;
  f = { ...f, sourceForm: gust.form, evolved: gust.form === 'evolved' };
  const at = f.state.rider.pos;
  const facing = facingAngle(f.state);
  const cone: AnyShape = { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: length, dir: facing, halfAngle: half };
  if (f.now < hitFrom) {
    // THE TELL (the lead's ruling of Dec 6, 2026, 5:41 PM MT: "one show ... as the Lance has it, in the place
    // and shape the strike takes, from the first tick of the wind-up; where the place can still move in the
    // wind-up the show goes with it"; BALANCE-weapons.md l.131 names the wind-up's time): the cone the gust
    // will be, as it lies from the knight on his facing on this tick, from the attack's start to the tick
    // before the hit span opens. A shape of its own beside the gust's (`tell@`, phase `tell` for its whole
    // life): no rule reads it and the gust keeps its start. To undo: this one `show`.
    show(f, `tell@${startAt}`, cone, { from: startAt, until: hitFrom - 1, phase: 'tell' });
    return true;
  }
  const taken = ownList<number>(f.own, 'gust');
  strikeProps(f, (b) => inSector(b, at.x, at.y, length, facing - half, facing + half));
  // For the scene (contract 3, W1): the cone for its window.
  show(f, `gust@${startAt}`, cone, { from: hitFrom, until });
  for (const e of foes(f.state)) {
    if (taken.includes(e.id) || !inSector(e, at.x, at.y, length, facing - half, facing + half)) continue;
    taken.push(e.id);
    // For a guard: a gust made from the knight's place, direct, no pierce.
    hit(f, e, damage, { from: at, gain, castForm: gust.form });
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
