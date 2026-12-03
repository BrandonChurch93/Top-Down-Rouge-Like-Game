// Weapon 1, the Greatsword (game-plan/BALANCE-weapons.md l.144 to l.187). Aim: Facing; fires on every cooldown.
// Each attack is two side cuts, left then right, each crossing the front by half of w_greatsword_overlap_deg;
// a foe takes at most one side cut in one attack, the first that reaches it (LR82). Evolved (Crimson Oath):
// a third cut, a full circle, a hit of its own. Every cut that lands adds Bleed. Area scales the radius, not
// the arc; a crit rolls for each cut on each foe.
import type { Json } from '../contract/index';
import { addBleed, animScale, cycle, DEG, facingAngle, foes, hit, inSector, inWindow, LEFT, num, ownList, ownNumber, periodS, row, rowFlag, strikeProps, TURN } from './frame';
import type { Fire, WeaponDef } from './frame';
import { radial } from './shapes';

/**
 * The window of cut `i` (from 0) in seconds from the attack's start, at its authored length.
 * PICK (BALANCE-weapons.md l.125): the times of the second and third cut are written only in the prose of
 * the timing table (0.40 to 0.55 s; 0.70 to 0.95 s) and are no setting; no number is read out of prose
 * (ruling O9). Each cut here is the wind-up then the hit span, one after the other, from the three settings
 * w_greatsword_windup_s, _hit_s: the second cut falls on the same ticks as the prose's; the circle a little
 * earlier and shorter than the prose's.
 */
function cutWindow(i: number): [number, number] {
  const windup = num('w_greatsword_windup_s');
  const span = num('w_greatsword_hit_s');
  const from = i * (windup + span) + windup;
  return [from, from + span];
}

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  const sideCuts = num('w_greatsword_cuts');
  const circle = rowFlag(f, 'circle_cut');
  if (cycle(f, cooldown)) {
    f.own['side'] = [];
    f.own['circle'] = [];
  }
  const startAt = ownNumber(f.own, 'startAt', -1);
  if (startAt < 0) return;
  // The attack's end: the authored end for the side cuts; one more wind-up and span when the circle follows.
  const endS = num('w_greatsword_anim_s') + (circle ? num('w_greatsword_windup_s') + num('w_greatsword_hit_s') : 0);
  const scale = animScale(periodS(f, cooldown), endS);
  const at = f.state.rider.pos;
  const facing = facingAngle(f.state);
  const radius = radial(f, row(f, 'radius_L'));
  const arc = row(f, 'arc_deg') * DEG;
  const over = (num('w_greatsword_overlap_deg') * DEG) / 2;
  const damage = row(f, 'damage');
  const side = ownList<number>(f.own, 'side');
  const round = ownList<number>(f.own, 'circle');
  const cuts = sideCuts + (circle ? 1 : 0);
  for (let i = 0; i < cuts; i++) {
    const [from, to] = cutWindow(i);
    if (!inWindow(f, startAt, from * scale, to * scale)) continue;
    const isCircle = i >= sideCuts;
    // Cut 1 is the left side, cut 2 the right, and so on by turns. A side cut reaches from half the overlap
    // past the facing to (arc - half the overlap) on its own side.
    const left = (i % 2 === 0 ? 1 : -1) * LEFT > 0;
    const lo = isCircle ? facing : left ? facing - over : facing - arc + over;
    const hi = isCircle ? facing + TURN : left ? facing + arc - over : facing + over;
    const taken = isCircle ? round : side;
    strikeProps(f, (b) => inSector(b, at.x, at.y, radius, lo, hi));
    for (const e of foes(f.state)) {
      if (taken.includes(e.id) || !inSector(e, at.x, at.y, radius, lo, hi)) continue;
      taken.push(e.id);
      const result = hit(f, e, damage);
      addBleed(f, e, result.basis, row(f, 'bleed_s'), num('w_greatsword_bleed_stacks_per_hit'));
    }
  }
  f.own['side'] = side as Json;
  f.own['circle'] = round as Json;
}

export const greatsword: WeaponDef = { id: 'greatsword', key: 'greatsword', prefix: 'w', tick };
