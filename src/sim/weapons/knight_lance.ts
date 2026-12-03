// Weapon 2, the Knight's Lance (game-plan/BALANCE-weapons.md l.189 to l.236). Aim: Facing; fires on every
// cooldown. Each attack is a Jab (the first foe in the lane and w_lance_jab_pierce more) or, when the knight
// has ridden straight for the row's couch time, a Couched Thrust (every foe in the lane; Smite from rank 3).
// Evolved (Sunderlance): the couched line is 12 L, w_lance_far_share_evolved past the old reach, and ends
// in a burst. Area scales the lanes' length and width, not Sunderlance's line.
import { atan2 } from '../../core/math';
import { stepSeconds } from '../contract/index';
import type { Json } from '../contract/index';
import { animScale, byNearThenOld, cycle, DEG, dist, foes, hit, inCapsule, inCircle, inWindow, num, nums, ownList, ownNumber, periodS, row, rowFlag, rowHas, strikeProps, wrap } from './frame';
import type { Fire, WeaponDef } from './frame';
import { sized } from './shapes';

/**
 * The couch clock (WPN l.193): riding straight is moving at w_lance_couch_min_speed_share of riding speed or
 * more with the heading inside w_lance_couch_turn_deg of the heading when the couch began.
 * PICK (WPN l.193): "riding speed" is read as the mount's speed of the build (build.derived.mountSpeed).
 */
export function couchClock(f: Fire): { from: number; heading: number } {
  const r = f.state.rider;
  const speed = dist(r.pos, r.prev) / stepSeconds();
  const heading = atan2(r.pos.y - r.prev.y, r.pos.x - r.prev.x);
  let from = ownNumber(f.own, 'couchFrom', -1);
  if (speed < num('w_lance_couch_min_speed_share') * f.d.mountSpeed) from = -1;
  else if (from < 0 || Math.abs(wrap(heading - ownNumber(f.own, 'couchHeading', 0))) > num('w_lance_couch_turn_deg') * DEG) {
    from = f.now;
    f.own['couchHeading'] = heading;
  }
  f.own['couchFrom'] = from;
  return { from, heading };
}

function tick(f: Fire): void {
  const r = f.state.rider;
  const couch = couchClock(f);
  const cooldown = row(f, 'cooldown_s');
  if (cycle(f, cooldown)) {
    const couched = couch.from >= 0 && f.now - couch.from >= f.ctx.ticks(row(f, 'couch_s'));
    f.own['couched'] = couched;
    f.own['hitIds'] = [];
    f.own['burst'] = false;
    // When a couched thrust fires, the couch clock starts again.
    if (couched) {
      f.own['couchFrom'] = f.now;
      f.own['couchHeading'] = couch.heading;
    }
  }
  const startAt = ownNumber(f.own, 'startAt', -1);
  if (startAt < 0) return;
  // PICK (WPN l.126): the couched thrust's own times (0.08 s, 0.23 s, 0.40 s) are written only in the prose
  // of the timing table; both attacks take the three settings of the lance (wind-up, hit span, end).
  const scale = animScale(periodS(f, cooldown), num('w_lance_anim_s'));
  const windup = num('w_lance_windup_s');
  if (!inWindow(f, startAt, windup * scale, (windup + num('w_lance_hit_s')) * scale)) return;

  const couched = f.own['couched'] === true;
  const sunder = couched && rowHas(f, 'burst_share');
  const half = sized(f, num('w_lance_lane_width_L')) / 2;
  let length = sized(f, row(f, couched ? 'couch_length_L' : 'jab_length_L'));
  if (sunder) {
    // Sunderlance's line is not scaled by Area; it ends where it leaves the view (w_lance_burst_at_evolved).
    const edge = (f.state.view.x + (r.facing * f.state.view.w) / 2 - r.pos.x) * r.facing;
    length = Math.max(0, Math.min(row(f, 'couch_length_L'), edge));
  }
  const endX = r.pos.x + r.facing * length;
  const taken = ownList<number>(f.own, 'hitIds');
  const inLane = foes(f.state).filter((e) => !taken.includes(e.id) && inCapsule(e, r.pos.x, r.pos.y, endX, r.pos.y, half)).sort(byNearThenOld(r.pos));
  strikeProps(f, (b) => inCapsule(b, r.pos.x, r.pos.y, endX, r.pos.y, half));
  if (couched) {
    // PICK (WPN l.208): "past 4.5 L" is written in prose; the far part starts at the last rank's couched reach,
    // which is that length (w_lance_couch_length_L).
    const near = nums('w_lance_couch_length_L').at(-1)!;
    for (const e of inLane) {
      taken.push(e.id);
      const far = sunder && dist(e.pos, r.pos) > near;
      hit(f, e, row(f, 'couch_damage'), { local: far ? num('w_lance_far_share_evolved') : 1, smite: rowFlag(f, 'couch_smite') });
    }
    if (sunder && f.own['burst'] !== true) {
      // The light burst at the far end of the line, once an attack. PICK (WPN l.221): it lands as the
      // thrust's hit span opens, and carries no Smite (the named bonus is on couched hits).
      f.own['burst'] = true;
      const radius = sized(f, row(f, 'burst_radius_L'));
      strikeProps(f, (b) => inCircle(b, endX, r.pos.y, radius));
      for (const e of foes(f.state)) {
        if (inCircle(e, endX, r.pos.y, radius)) hit(f, e, row(f, 'couch_damage'), { local: row(f, 'burst_share') });
      }
    }
  } else {
    const most = 1 + num('w_lance_jab_pierce');
    for (const e of inLane) {
      if (taken.length >= most) break;
      taken.push(e.id);
      hit(f, e, row(f, 'jab_damage'));
    }
  }
  f.own['hitIds'] = taken as Json;
}

export const knightLance: WeaponDef = { id: 'knight_lance', key: 'lance', prefix: 'w', tick };
