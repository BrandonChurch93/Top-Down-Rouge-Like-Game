import type { PictureBend, WorldItem } from '../../contracts/world';

export function bossHitLA4(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss' || !(progress >= 0 && progress < 1)) return;
  const dread = key.startsWith('field-la4-dread/');
  const base = (dread ? 'field-la4-dread/' : 'field-la4/') + item.look;
  const open = key === base + '_open', strike = key === base + '_strike', tell = key === base + '_tell';
  if (key !== base && !open && !strike && !tell) return;

  let pin: number, full: number, pull: number, dip: number;
  switch (item.look) {
    case 'enemy_la4_giant_dune_scorpion':
      // The tail recoils above the tower; when down, only the parapet rocks.
      pin = open ? .21 : .43;
      full = open ? .49 : strike ? .74 : .87;
      pull = open ? .016 : .038;
      dip = open ? .013 : .029;
      break;
    case 'enemy_la4_jackal_sun_archer':
      // Let the ears and quiver kick back above the level of the drawn shaft.
      pin = open ? .34 : tell || strike ? .63 : .49;
      full = open ? .68 : .91;
      pull = open ? .021 : .034;
      dip = .024;
      break;
    case 'enemy_la4_cinder_dung_roller':
      // Short shell shudder; keep the tall split Dread sphere nearly rigid.
      pin = .25;
      full = open ? .52 : .63;
      pull = dread ? .012 : .021;
      dip = open ? .012 : .021;
      break;
    case 'enemy_la4_great_roc':
      // Draw the raised primaries in above the drum and clutching talons.
      pin = open ? .35 : .52;
      full = open ? .65 : strike ? .79 : .91;
      pull = open ? -.018 : -.042;
      dip = open ? .017 : .034;
      break;
    case 'enemy_la4_sand_khan_of_the_jackals':
      // The mane and sun disc lag above the khopesh and standard butt.
      pin = open ? .34 : tell ? .57 : .46;
      full = .84;
      pull = strike ? .024 : .036;
      dip = open ? .019 : .028;
      break;
    case 'enemy_la4_gold_thief_on_a_sand_strider':
      // Only the rider rocks back across the saddle, never the towed chest.
      pin = open ? .35 : .46;
      full = open ? .64 : .79;
      pull = open ? .022 : .039;
      dip = .026;
      break;
    default: return;
  }

  // Contact, weight catching up, then a small counter-brace back to neutral.
  const phase = progress * 3;
  const t = phase - Math.floor(phase), blend = t * t * (3 - 2 * t);
  const recoil = phase < 1 ? 1 - .55 * blend : phase < 2 ? .45 - .68 * blend : -.23 * (1 - blend);
  const weight = phase < 1 ? -.42 + 1.42 * blend : phase < 2 ? 1 - .82 * blend : .18 * (1 - blend);
  const x = -w * pull * recoil, y = h * dip * weight;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -pin * h, to: -full * h, dx: x * c - y * s, dy: x * s + y * c };
}
