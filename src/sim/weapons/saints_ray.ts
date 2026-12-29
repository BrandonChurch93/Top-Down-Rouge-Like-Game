// Weapon 16, Saint's Ray (game-plan/BALANCE-weapons.md l.843 to l.886; timing l.139). Aim: Fixed pattern;
// fires on every cooldown. A beam appears on the facing at the end of the wind-up and turns one full circle
// clockwise in the row's sweep time, then rests until the cooldown ends; its start angle is fixed when it
// appears and it does not aim again; its root goes with the knight. Each foe is hit once a pass. Smite from
// the row. Evolved (Eye of Dawn): two beams opposite each other, each turning a full circle, each with its
// own pass. Area scales the width and the length, the length never past w_ray_length_cap_L. Projectile
// count, Duration, Projectile speed and pierce do nothing; a crit rolls for each foe on each pass.
import { atan2, cos, sin } from '../../core/math';
import { CLOCKWISE, shapeBox } from '../contract/index';
import type { Json, JsonObject, Slot, Tick, Vec } from '../contract/index';
import { animScale, beat, cycle, facingAngle, foes, hit, inSector, num, ownList, periodS, row, rowFlag, show, strikeProps, TURN, wrap } from './frame';
import type { Body, Fire, WeaponDef } from './frame';
import { sized } from './shapes';

/** One cast's turn: every beam of it turns by the same angle, each with its own list of bodies hit. */
interface Sweep extends JsonObject {
  /** The tick the beams appear and the ticks a full circle takes. */
  from: Tick; ticks: number;
  /** The tick the cast began: the first tick of its wind-up, for its tell. */
  cast: Tick;
  /** The tell, moving strip and hit all belong to this cast, even after a fusion. */
  form: Slot['form'];
  length: number; half: number;
  damage: number; gain: number; smite: boolean;
  /** The angle the first beam appeared on (the facing then), and the turn already made, in whole ticks. */
  angle: number; turned: number;
  /** The bodies each beam has hit on this pass, a list a beam. */
  taken: number[][];
}

/** True when a body's hurt circle touches the beam: a strip from the root along an angle, `length` long and `half` to each side. */
export function inBeam(e: Body, root: Vec, angle: number, length: number, half: number): boolean {
  const dx = e.pos.x - root.x;
  const dy = e.pos.y - root.y;
  const along = dx * cos(angle) + dy * sin(angle);
  const across = Math.abs(dy * cos(angle) - dx * sin(angle));
  const r = e.hurtRadius;
  if (along < -r || along > length + r || across > half + r) return false;
  // Beyond both edges, the hurt circle must reach the painted corner of
  // the strip, whether it's a Cathedral flash or a moving Ray.
  if (across <= half || (along >= 0 && along <= length)) return true;
  const endGap = along < 0 ? -along : along - length;
  const sideGap = across - half;
  return endGap * endGap + sideGap * sideGap <= r * r;
}

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  const sweeps = ownList<Sweep>(f.own, 'sweeps');
  if (cycle(f, cooldown)) {
    // PICK (BALANCE-weapons.md l.871, "the sweep scales only when the cooldown is shorter than it"; the
    // timing table l.139 gives the Ray no end time): the attack's end is the sweep's own length, so the
    // wind-up and the sweep are scaled by period / sweep only when the period is shorter than the sweep. To undo: the second word handed to `animScale`.
    const sweepS = row(f, 'sweep_s');
    const scale = animScale(periodS(f, cooldown), sweepS);
    const authored = row(f, 'length_L');
    sweeps.push({
      from: f.now + f.ctx.ticks(num('w_ray_windup_s') * scale), ticks: f.ctx.ticks(sweepS * scale), cast: f.now, angle: 0, turned: -1,
      form: f.slot.form,
      length: Math.min(sized(f, authored), Math.max(authored, num('w_ray_length_cap_L'))),
      half: sized(f, num('w_ray_width_L')) / 2,
      damage: row(f, 'damage'), gain: f.d.damageMult, smite: rowFlag(f, 'smite'),
      taken: Array.from({ length: row(f, 'beams') }, () => []),
    });
  }
  advance(f, sweeps);
}

/** Cathedral owns the slot, but only the original Ray row and per-pass hit lists finish this cast. */
export function finishRay(f: Fire): void {
  const pending = f.own['pendingRay'] as (JsonObject & { form: 'base' | 'evolved'; sweeps: Sweep[] }) | undefined;
  if (!pending) return;
  const ray: Fire = {
    ...f, id: saintsRay.id, key: saintsRay.key, prefix: 'w', own: pending,
    sourceForm: pending.form, evolved: pending.form === 'evolved',
  };
  advance(ray, pending.sweeps);
  if (!pending.sweeps.length) delete f.own['pendingRay'];
}

function advance(owner: Fire, sweeps: Sweep[]): void {
  const at = owner.state.rider.pos;
  const castOf = (s: Sweep): Fire => s.form === (owner.sourceForm ?? owner.slot.form) ? owner
    : { ...owner, sourceForm: s.form, evolved: s.form === 'evolved' };
  for (const s of sweeps) {
    const f = castOf(s);
    const { length, half, damage, gain, smite } = s;
    if (f.now < s.from) {
      // THE TELL (the lead's ruling of Dec 6, 2026, 5:41 PM MT: "one show ... in the place and shape the strike
      // takes, from the first tick of the wind-up; where the place can still move in the wind-up the show goes
      // with it"; BALANCE-weapons.md l.139 names the wind-up's time): each beam where it would appear on this
      // tick, from the knight, the first on his facing as it is now (the start angle is fixed only on the tick
      // the beam appears, so the tell turns with him until then). A shape of its own beside the beam's
      // (`tell<beam>@`, phase `tell` for its whole life): no rule reads it. To undo: this one `show`.
      // PICK (BALANCE-weapons.md l.139, "appears on the facing ... and turns one full circle"): the tell is the beam where it
      // appears, the place the strike starts from, and not the whole circle it then turns through. To undo: the shape of the tell shown in this loop.
      const facing = facingAngle(f.state);
      const beams = s.taken.length;
      for (let b = 0; b < beams; b++) {
        const angle = facing + (b * TURN) / beams;
        show(f, `tell${b}@${s.from}`, shapeBox(at.x, at.y, at.x + cos(angle) * length, at.y + sin(angle) * length, half), { from: s.cast, until: s.from - 1, phase: 'tell' });
      }
      continue;
    }
    // The start angle is fixed on the tick the beam appears (l.139).
    if (s.turned < 0) {
      s.angle = facingAngle(f.state);
      s.turned = 0;
    }
    // This tick's turn, clockwise as the player sees it (the contract's CLOCKWISE): the wedge the beam
    // crosses, from where it stood to where it stands.
    const before = s.angle + (CLOCKWISE * TURN * s.turned) / s.ticks;
    s.turned += 1;
    const after = s.angle + (CLOCKWISE * TURN * s.turned) / s.ticks;
    const lo = Math.min(before, after);
    const hi = Math.max(before, after);
    const beams = s.taken.length;
    for (let b = 0; b < beams; b++) {
      const turn = (b * TURN) / beams;
      // For the scene (contract 3, W1): the beam where it stands at the end of this tick's turn.
      show(f, `beam${b}@${s.from}`, shapeBox(at.x, at.y, at.x + cos(after + turn) * length, at.y + sin(after + turn) * length, half), { from: s.from, until: s.from + s.ticks - 1 });
      const reaches = (body: Body) => inSector(body, at.x, at.y, length, lo + turn, hi + turn)
        || inBeam(body, at, before + turn, length, half)
        || inBeam(body, at, after + turn, length, half);
      strikeProps(f, reaches);
      const taken = s.taken[b]!;
      // Stable id order.
      for (const e of foes(f.state)) {
        if (taken.includes(e.id) || !reaches(e)) continue;
        taken.push(e.id);
        // PICK (BALANCE-weapons.md l.845, "sweep 50 %, field 50 %"; ENEMIES-behaviours.md l.163): for a guard
        // a beam's pass is a direct hit from the beam's root, the knight's place, as a cut's is; no pierce. To undo: the `from` of this `hit`.
        // Use the first contacting strip, including the opposite Eye beam.
        // A foe missed by both strips was swept through between them.
        const arrowWay = inBeam(e, at, before + turn, length, half) ? wrap(before + turn)
          : inBeam(e, at, after + turn, length, half) ? wrap(after + turn)
          : atan2(e.pos.y - at.y, e.pos.x - at.x);
        hit(f, e, damage, { gain, smite, from: at, arrowWay, castForm: s.form });
      }
    }
  }
  const kept = sweeps.filter((s) => s.turned < s.ticks);
  // The beat `end` (game-plan/SOUND.md l.326, "The full circle is done and the beam ends"); `last` is true
  // when no sweep of this weapon is open after it (contract 3, V8).
  sweeps.filter((s) => s.turned >= s.ticks).forEach((s, i, ended) => beat(castOf(s), 'end', at, kept.length === 0 && i === ended.length - 1));
  owner.own['sweeps'] = kept as Json;
}

export const saintsRay: WeaponDef = {
  id: 'saints_ray', key: 'ray', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult'],
};
