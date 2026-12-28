import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

/** Foot exchange is in the packed cuts. Bend only above their supports. */
export function paceLA6(item: WorldItem, key: string, w: number, h: number,
  rot: number, cycle: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.state !== undefined || item.card || item.pose === 'air' ||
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
