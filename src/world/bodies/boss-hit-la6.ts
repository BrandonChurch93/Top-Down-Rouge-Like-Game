import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const twins = 'enemy_la6_twin_forge_wardens';

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3 - 2*p);
}

/** Add to the current pose, never to the attack clock or ground position.
 * The struck Warden's own row supplies the clock, not the shared bar. */
export function bossHitLA6(item: WorldItem, key: string, w: number, h: number,
  rot: number, progress: number): PictureBend | undefined {
  const { look, form } = item;
  const hammer = look === twins && form === 'part';
  if (item.kind !== 'enemy' || (!hammer && form !== 'boss') || item.deadAt !== undefined ||
      item.state === 'dying' || item.heldSince !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      !w || !(h > 0 && progress >= 0 && progress <= 1)) return;
  const role = look === twins ? (hammer ? '_hammer' : '_cannon') : '';
  const base = (key.startsWith('field-la6-dread/') ? 'field-la6-dread/' : 'field-la6/') + look + role;
  const open = key === base + '_open', strike = key === base + '_strike';
  if (!open && !strike && key !== base && key !== base + '_tell') return;

  // Catch the shoulder, let its load settle, then release the brace.
  const t = 3*progress, brace = 1 - ease(t - 2);
  const back = (.54 + .46*ease(t) - .71*ease(t - 1))*brace;
  const dip = (.18 + .82*ease(t - .75))*brace;
  function recoil(pin: number, row: number, pull: number, weight: number): PictureBend {
    const u = -Math.sign(w)*h*pull*back*(strike ? .72 : 1);
    const v = h*weight*dip*(open ? .48 : 1);
    const c = Math.cos(rot), s = Math.sin(rot);
    return { from: -pin*h, to: -row*h, dx: u*c - v*s, dy: u*s + v*c };
  }
  switch (look) {
    case 'enemy_la6_basalt_behemoth': // Column against the shoulder.
      return recoil(.21, open ? .57 : .68, .034, .036);
    case 'enemy_la6_marshal_of_ruin': // Standard above the sword hand.
      return recoil(.30, .79, .048, .024);
    case 'enemy_la6_ashen_tithe_rider': // Only the rider above the saddle.
      return recoil(.47, open ? .71 : .83, .045, .026);
    case 'enemy_la6_ruin_arbalester': // Visor over the locked stock.
      return recoil(open ? .43 : .54, .79, .037, .023);
    case twins:
      // A grounded maul and a raised breech carry the hit differently.
      return hammer ? recoil(.24, open ? .58 : .71, .046, .032)
        : recoil(.32, open ? .66 : .74, .031, .025);
    case 'enemy_la6_ember_wyrm': // Tuck the spar without losing altitude.
      return open ? recoil(.14, .40, .024, .018) : recoil(.37, .82, .051, .028);
  }
}
