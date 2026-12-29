// Weapon 2, the Knight's Lance (game-plan/BALANCE-weapons.md l.189 to l.236). Aim: Facing; fires on every
// cooldown. Each attack is a Jab (the first foe in the lane and w_lance_jab_pierce more) or, when the knight
// has ridden straight for the row's couch time, a Couched Thrust (every foe in the lane; Smite from rank 3).
// Evolved (Sunderlance): the couched line is 12 L, w_lance_far_share_evolved past the old reach, and ends
// in a burst. Area scales the lanes' length and width, not Sunderlance's line.
import { proseNumber } from '../../data/index';
import { atan2, hypot } from '../../core/math';
import { stepSeconds } from '../contract/index';
import type { AnyShape, Json } from '../contract/index';
import {
  animScale, beat, byNearThenOld, cycle, DEG, dist, flash, wayForward, foes, hit, inCapsule, inCircle, inWindow, num, ownList,
  ownNumber, periodS, row, rowFlag, rowHas, show, strikeProps, toViewEdge, wrap,
} from './frame';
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

/**
 * The hit window and the end of an attack of the lance, in seconds from its start (BALANCE-weapons.md l.125):
 * the jab by the row's own columns (wind-up, hit span, end); the couched thrust by the words of the row,
 * "wind-up 0.08 s, hit from 0.08 to 0.23 s, end 0.40 s", read through the data's views.
 */
export function lanceTimes(couched: boolean): { from: number; to: number; end: number } {
  if (couched) {
    return { from: proseNumber('w_lance_couched_hit_from_s'), to: proseNumber('w_lance_couched_hit_to_s'), end: proseNumber('w_lance_couched_end_s') };
  }
  const windup = num('w_lance_windup_s');
  return { from: windup, to: windup + num('w_lance_hit_s'), end: num('w_lance_anim_s') };
}

function tick(f: Fire): void {
  const r = f.state.rider;
  const couch = couchClock(f);
  const cooldown = row(f, 'cooldown_s');
  // The beat `couched` (game-plan/SOUND.md l.278: "The knight has ridden straight long enough: the next
  // thrust will be a Couched Thrust"): sent on the first tick the couch clock is full.
  const ready = couch.from >= 0 && f.now - couch.from >= f.ctx.ticks(row(f, 'couch_s'));
  if (ready && f.own['couchTold'] !== true) beat(f, 'couched', r.pos);
  f.own['couchTold'] = ready;
  // PICK (game-plan/SOUND.md l.277, l.279, "A couched thrust fires"; src/sim/contract/events.ts, WEAPON_BEATS):
  // an attack that starts couched sends the beat `couchedThrust` in place of `fire`, never both.
  if (cycle(f, cooldown, true, null)) {
    delete f.own['baseThrust'];
    const couched = ready;
    beat(f, couched ? 'couchedThrust' : 'fire', r.pos);
    f.own['couched'] = couched;
    f.own['hitIds'] = [];
    f.own['burst'] = false;
    // When a couched thrust fires, the couch clock starts again.
    if (couched) {
      f.own['couchFrom'] = f.now;
      f.own['couchHeading'] = couch.heading;
    }
  }
  if (f.own['baseThrust']) {
    if (!finishThrust({ ...f, sourceForm: 'base', evolved: false })) delete f.own['baseThrust'];
  } else finishThrust(f, cooldown);
}

/** Advance only the committed thrust, never the couch clock or a fresh cast. */
export function finishThrust(f: Fire, cooldown = row(f, 'cooldown_s')): boolean {
  const r = f.state.rider;
  const startAt = ownNumber(f.own, 'startAt', -1);
  if (startAt < 0) return false;
  const couched = f.own['couched'] === true;
  const times = lanceTimes(couched);
  const scale = animScale(periodS(f, cooldown), times.end);
  const hitFrom = startAt + f.ctx.ticks(times.from * scale);
  const live = inWindow(f, startAt, times.from * scale, times.to * scale);
  if (!live && f.now >= hitFrom) return false;

  // Collect leaves the unfinished base cast on its previous bearing. Its
  // origin still rides with the mount; fresh aim belongs to Sunderlance.
  let way = wayForward(f.state);
  if (f.own['baseThrust']) {
    const lane = f.state.shapes.find(s => s.weapon === 'knight_lance' && s.shape.kind === 'capsule')?.shape;
    if (lane?.kind === 'capsule') {
      const dx = lane.x1 - lane.x0, dy = lane.y1 - lane.y0;
      const span = hypot(dx, dy);
      if (span > 0) way = { x: dx / span, y: dy / span };
    }
  }
  const sunder = couched && rowHas(f, 'burst_share');
  const half = sized(f, num('w_lance_lane_width_L')) / 2;
  let length = sized(f, row(f, couched ? 'couch_length_L' : 'jab_length_L'));
  if (sunder) {
    // Sunderlance's line is not scaled by Area; it ends where it leaves the view (w_lance_burst_at_evolved).
    const edge = toViewEdge(f.state, r.pos, way);
    length = Math.max(0, Math.min(row(f, 'couch_length_L'), edge));
  }
  const endX = r.pos.x + way.x * length;
  const endY = r.pos.y + way.y * length;
  const lane: AnyShape = { kind: 'capsule', x0: r.pos.x, y0: r.pos.y, x1: endX, y1: endY, r: half };
  if (!live) {
    // For the scene (contract 3, W1; src/sim/contract/types.ts, WeaponShape.phase: "'tell' before it can
    // hit"): the wind-up of this thrust, from the attack's start to the tick before its hit window opens.
    // PICK (game-plan/BALANCE-weapons.md l.125, "Jab: a straight lane on the facing, hit from 0.10 to 0.22 s.
    // Couched thrust: wind-up 0.08 s"; "the lane is fixed to the knight while it is live"): the plan names the
    // wind-up's time and gives it no place of its own, so the tell is the lane the thrust will be, as it lies
    // from the knight on this tick. It is a shape of its own beside the lane (`tell@`, phase `tell` for its
    // whole life), so the lane keeps its start at the window's first tick. To undo: this one `show`.
    show(f, `tell@${startAt}`, lane, { from: startAt, until: hitFrom - 1, phase: 'tell' });
    return true;
  }
  // For the scene (contract 3, W1): the lane of this thrust for its window.
  show(f, `lane@${startAt}`, lane, { from: hitFrom, until: startAt + f.ctx.ticks(times.to * scale) - 1 });
  const taken = ownList<number>(f.own, 'hitIds');
  const inLane = foes(f.state).filter((e) => !taken.includes(e.id) && inCapsule(e, r.pos.x, r.pos.y, endX, endY, half)).sort(byNearThenOld(r.pos));
  strikeProps(f, (b) => inCapsule(b, r.pos.x, r.pos.y, endX, endY, half));
  // The shaft strikes along the live lane, even on an off-centre hit.
  const arrowWay = atan2(way.y, way.x);
  // Collect can replace the slot while this lane still admits new targets.
  // Credit contact to the same form that drew the shaft and its tip.
  const castForm = f.sourceForm ?? f.slot.form;
  if (couched) {
    // The far part of Sunderlance's line starts "past 4.5 L from the knight" (WPN l.209), the data's view.
    const near = proseNumber('w_lance_far_past_L_evolved');
    for (const e of inLane) {
      taken.push(e.id);
      const far = sunder && dist(e.pos, r.pos) > near;
      // For a guard: a thrust from the knight's place, direct; a couched thrust pierces all
      // (w_lance_couch_pierce, BALANCE-weapons.md l.206).
      hit(f, e, row(f, 'couch_damage'), { local: far ? num('w_lance_far_share_evolved') : 1, smite: rowFlag(f, 'couch_smite'), from: r.pos, pierces: true, arrowWay, castForm });
    }
    if (sunder && f.own['burst'] !== true) {
      // The light burst at the far end of the line, once an attack. PICK (WPN l.221): it lands as the
      // thrust's hit span opens, and carries no Smite (the named bonus is on couched hits).
      f.own['burst'] = true;
      const radius = sized(f, row(f, 'burst_radius_L'));
      beat(f, 'burst', { x: endX, y: endY });
      flash(f, `burst@${startAt}`, { kind: 'circle', x: endX, y: endY, r: radius });
      strikeProps(f, (b) => inCircle(b, endX, endY, radius));
      for (const e of foes(f.state)) {
        // PICK (BALANCE-weapons.md l.210, "the light burst"; l.50 gives the Lance the one kind, line): for a
        // guard the burst at the line's end is an area hit from its own centre, as a burst is.
        if (!inCircle(e, endX, endY, radius)) continue;
        const dx = e.pos.x - endX, dy = e.pos.y - endY;
        hit(f, e, row(f, 'couch_damage'), { local: row(f, 'burst_share'), from: { x: endX, y: endY }, area: true,
          arrowWay: dx || dy ? atan2(dy, dx) : arrowWay, castForm });
      }
    }
  } else {
    const most = 1 + num('w_lance_jab_pierce');
    for (const e of inLane) {
      if (taken.length >= most) break;
      taken.push(e.id);
      // For a guard: a thrust from the knight's place, direct; a jab pierces by w_lance_jab_pierce (l.205).
      hit(f, e, row(f, 'jab_damage'), { from: r.pos, pierces: num('w_lance_jab_pierce') > 0, arrowWay, castForm });
    }
  }
  f.own['hitIds'] = taken as Json;
  return true;
}

export const knightLance: WeaponDef = {
  id: 'knight_lance', key: 'lance', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'mountSpeed'],
};
