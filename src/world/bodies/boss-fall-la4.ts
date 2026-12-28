import type { PictureBend, WorldItem } from '../../contracts/world';

function ease(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p * p * (3 - 2 * p);
}

export function bossFallLA4(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss') return;
  const dread = key.startsWith('field-la4-dread/');
  const base = (dread ? 'field-la4-dread/' : 'field-la4/') + item.look;
  const tell = key === base + '_tell', strike = key === base + '_strike', open = key === base + '_open';
  if (!tell && !strike && !open && key !== base) return;

  const give = ease(progress / .48);
  const follow = ease((progress - .28) / .72);
  const sink = ease(progress);
  let pin: number, full: number, x: number, y: number;
  switch (item.look) {
    case 'enemy_la4_giant_dune_scorpion':
      // The Breaker's raised sting drops behind the parapet. In the open
      // cut it is already down: just let the tower settle between the claws.
      pin = open ? .16 : .32;
      full = open ? .51 : .88;
      x = open ? -.035 * sink : .036 * give - .17 * follow;
      y = open ? .062 * sink : .038 * give + (strike ? .23 : tell ? .32 : .37) * follow;
      break;
    case 'enemy_la4_jackal_sun_archer':
      // Knee gives before the bow arm rolls across it to the sand.
      pin = open ? .12 : .17;
      full = open ? .59 : .77;
      x = (strike ? -.068 : -.028) * give + (open ? .072 : .158) * follow;
      y = (open ? .075 : .155) * give + (open ? .123 : .254) * follow;
      break;
    case 'enemy_la4_cinder_dung_roller':
      // Fold the forelegs, not the rear sphere. Dread's tall split ball
      // stays nearly round in the fall, even after its shell has opened.
      pin = .085;
      full = .46;
      x = (open ? -.024 : -.063) * give + .022 * follow;
      y = (dread ? .052 : .096) * (open ? .36 : strike ? 1.16 : 1) * sink;
      break;
    case 'enemy_la4_great_roc':
      // Primaries close over the drum. The exposed bird already grips it
      // with lowered wings; the strike has swept the beak out ahead.
      pin = .26;
      full = open ? .67 : .91;
      x = (strike ? -.085 : -.034) * give + (open ? .051 : .123) * follow;
      y = (open ? .072 : strike ? .19 : tell ? .354 : .318) * follow;
      break;
    case 'enemy_la4_sand_khan_of_the_jackals':
      // Buckle at the belt, then pitch the standard's sun over the blade.
      pin = .13;
      full = .86;
      x = (strike ? -.065 : -.036) * give + (open ? .142 : .221) * follow;
      y = (open ? .083 : .14) * give + (open ? .195 : .303) * follow;
      break;
    case 'enemy_la4_gold_thief_on_a_sand_strider':
      // Saddle tips first. The strider folds under the rider without
      // dragging the chest along the floor a second time.
      pin = .235;
      full = open ? .64 : .79;
      x = (tell ? -.075 : -.046) * give + (open ? .081 : .146) * follow;
      y = (open ? .032 : .077) * give + (open ? .066 : strike ? .118 : .19) * follow;
      break;
    default: return;
  }
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -pin * h, to: -full * h, dx: x * w * c - y * h * s, dy: x * w * s + y * h * c };
}
