import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

/** Foot exchange is in the packed cuts. Bend only above their supports. */
export function paceLA6(item: WorldItem, key: string, w: number, h: number,
  rot: number, cycle: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || !((item.speed ?? 0) > 0) || item.state !== undefined || item.card || item.pose === 'air' ||
      item.raiseRise !== undefined || item.rallyRise !== undefined || item.huntEntry !== undefined ||
      item.deadAt !== undefined || item.heldSince !== undefined || item.glamour ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      !w || !(h > 0) || !(cycle >= 0 && cycle <= 1)) return;
  const base = '/' + item.look;
  if (!key.endsWith(base) && !key.endsWith(base + '_stride')) return;

  const a = 2*Math.PI*cycle;
  const side = Math.sin(a), foot = Math.cos(a);
  // The heel stops first; the load above it settles a little later.
  const load = Math.cos(2*a - .63);
  let pin: number, top: number, reach: number, drop: number;
  switch (item.look) {
    case 'enemy_la6_ash_thrall':
      // Lead with the low cleaver, drag the far shoulder after it.
      pin = .18; top = .48;
      reach = .058*side - .022*foot;
      drop = .036*foot - .023*side;
      break;
    case 'enemy_la6_hellhound':
      // Compress behind the front claws, then reach out through the muzzle.
      pin = .085; top = .42;
      reach = .085*side - .041*Math.sin(2*a);
      drop = .071*Math.cos(2*a) - .027*side;
      break;
    case 'enemy_la6_iron_juggernaut':
      // Carry the furnace past each boot before the gauntlets gather.
      pin = .24; top = .62;
      reach = .045*Math.sin(2*a - .85) + .024*foot;
      drop = .055*load + .014*side;
      break;
    case 'enemy_la6_obsidian_knight':
      // The tall slab checks the near step; the hammer trails the other.
      pin = .32; top = .74;
      reach = .042*foot + .026*side;
      drop = .029*load + .019*foot;
      break;
    case 'enemy_la6_cinder_acolyte':
      // The open palm and ring staff share a row. Keep it level while
      // the split robe exchanges feet beneath the sash.
      pin = .29; top = .64;
      reach = .027*side - .016*foot;
      drop = .012*load;
      break;
    case 'enemy_la6_magma_imp':
      // The belly lands first; the high boiler pitches on the run.
      pin = .26; top = .76;
      reach = .062*Math.sin(2*a - .47) + .033*side;
      drop = .054*Math.cos(2*a - .24) + .008*foot;
      break;
    case 'enemy_la6_ember_husk':
      // Keep the split chest together. The heavy far fist pulls the
      // shoulder across the planted knee before the next lift.
      pin = .21; top = .52;
      reach = -.057*foot + .021*side;
      drop = .049*Math.cos(2*a - .91) - .018*foot;
      break;
    case 'enemy_la6_dread_herald':
      // Brace the low fork against the ground and tip the iron halo
      // ahead on the unencumbered step.
      pin = .35; top = .77;
      reach = .043*side + .014*load;
      drop = .024*foot + .012*load;
      break;
    case 'enemy_la6_banner_of_ruin':
      // The two-handed grip is below mid-canvas. Only the tall pole
      // and streamers swing wide, lagging the bearer by a quarter step.
      pin = .39; top = .91;
      reach = .069*Math.sin(a - Math.PI/4);
      drop = .013*load - .009*side;
      break;
    case 'enemy_la6_dread_champion':
      // No stride cut: drive the twin sword hilts over alternating knees.
      pin = .19; top = .56;
      reach = .063*Math.sin(a - .65) + .037*load;
      drop = .044*load - .021*side;
      break;
    case 'enemy_la6_brimstone_warlock':
      // A floating robe, not a pair of boots. The torn hem trails the crown.
      pin = .10; top = .78;
      reach = .034*side;
      drop = -.033*foot;
      break;
    default: return;
  }
  const along = Math.sign(w)*h*reach, down = h*drop;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -pin*h, to: -top*h, dx: along*c - down*s, dy: along*s + down*c };
}
