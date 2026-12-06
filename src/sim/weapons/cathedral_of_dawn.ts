// The fusion Cathedral of Dawn, Censer + Saint's Ray (game-plan/BALANCE-weapons.md l.1056 to l.1070, the row;
// l.1126 to l.1132, the words). It keeps the Censer's smoke circle, tighter and hotter, and the Ray's beams
// and Smite. Smoke: a circle that goes with the knight, a tick every row's tick on each foe inside. Star:
// the row's count of beams, the first on the facing and then one every row's step, flashing on its own
// cooldown for the beam's damage on each foe they cross. Smite on every hit.
// Aim: a fixed pattern, the star turned with the facing. It takes the stats as the Censer for the smoke and
// as the Saint's Ray for the beams (l.1239): attack speed shortens the tick and the flash's cooldown; Area
// scales the smoke's radius, and the beams' width and length, the length never past w_ray_length_cap_L;
// Projectile count, Duration, Projectile speed and pierce do nothing; a crit rolls for each foe of each
// tick and each flash.
import { cos, sin } from '../../core/math';
import { shapeBox } from '../contract/index';
import type { JsonObject } from '../contract/index';
import { cycle, DEG, facingAngle, flash, foes, hit, inCircle, LEFT, num, row, show, strikeProps } from './frame';
import type { Body, Fire, WeaponDef } from './frame';
import { inBeam } from './saints_ray';
import { radial, sized } from './shapes';

/** The smoke's tick: every foe inside the circle once, in stable id order, as the Censer's. */
function smoke(f: Fire): void {
  const at = f.state.rider.pos;
  // A rider-centred radial: Area scales it under the radial cap (BALANCE-build.md l.36), as shapes.ts has it.
  const radius = radial(f, row(f, 'smoke_radius_L'));
  // For the scene (contract 3, W1): the smoke stands round the knight all the time the fusion is carried.
  show(f, 'smoke', { kind: 'circle', x: at.x, y: at.y, r: radius }, { from: f.slot.since, until: f.now });
  // The smoke's tick is no named moment (game-plan/SOUND.md l.352 names the star's flash alone): no beat.
  if (!cycle(f, row(f, 'tick_s'), true, null)) return;
  const damage = row(f, 'smoke_damage');
  strikeProps(f, (b) => inCircle(b, at.x, at.y, radius));
  for (const e of foes(f.state).filter((b) => inCircle(b, at.x, at.y, radius)).sort((a, b) => a.id - b.id)) {
    // For a guard: a field, an area hit; its centre is the knight's place. "Smite on every hit" (l.1129).
    hit(f, e, damage, { smite: true, from: at, area: true });
  }
}

/** The star's flash, on its own cooldown beside the smoke's tick: its clock is kept in the slot's own `star`. */
function star(f: Fire): void {
  const own = (f.own['star'] ??= {}) as JsonObject;
  // PICK (BALANCE-weapons.md l.1129, "flash every 1.0 s", names no wind-up and no length of a flash): the
  // flash is one tick, the tick its cooldown starts; the Ray's wind-up and sweep are not kept.
  if (!cycle({ ...f, own }, row(f, 'beam_cooldown_s'))) return;
  const at = f.state.rider.pos;
  // As the Ray's beam (saints_ray.ts; l.1239, "Area up to 5.87 L"): Area scales the width and the length,
  // the length held to the Ray's own cap and never below the row's own length.
  const authored = row(f, 'beam_length_L');
  const length = Math.min(sized(f, authored), Math.max(authored, num('w_ray_length_cap_L')));
  const half = sized(f, row(f, 'beam_width_L')) / 2;
  const damage = row(f, 'beam_damage');
  const beams = row(f, 'beams');
  const step = row(f, 'beam_step_deg') * DEG;
  // "one on the facing and then every 60 deg ... turned with the facing" (l.1129, l.1130): angles are
  // measured from the facing, positive to the knight's left (l.120).
  const facing = facingAngle(f.state);
  const crossed = (body: Body) => {
    for (let b = 0; b < beams; b++) if (inBeam(body, at, facing + LEFT * b * step, length, half)) return true;
    return false;
  };
  strikeProps(f, crossed);
  // For the scene (contract 3, W1): the beams of this flash, each from the knight to its end, on its one tick.
  for (let b = 0; b < beams; b++) {
    const angle = facing + LEFT * b * step;
    flash(f, `beam${b}@${f.now}`, shapeBox(at.x, at.y, at.x + cos(angle) * length, at.y + sin(angle) * length, half));
  }
  // PICK (BALANCE-weapons.md l.1129, "for 12 damage on each foe they cross"): a foe that two beams cross,
  // near the knight where they meet, is hit once a flash.
  // Stable id order. For a guard, as the Ray's pass (saints_ray.ts): a direct hit from the beams' root, the
  // knight's place; no pierce.
  for (const e of foes(f.state)) if (crossed(e)) hit(f, e, damage, { smite: true, from: at });
}

function tick(f: Fire): void {
  smoke(f);
  star(f);
}

export const cathedralOfDawn: WeaponDef = {
  id: 'cathedral_of_dawn', key: 'cathedral', prefix: 'f', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult'],
};
