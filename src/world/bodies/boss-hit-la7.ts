import type { PictureBend, WorldItem } from '../../contracts/world';

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

export function bossHitLA7(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.form !== 'boss' || item.deadAt !== undefined || !(progress >= 0 && progress <= 1)) return;
  const dread = key.startsWith('field-la7-dread/');
  const base = (dread ? 'field-la7-dread/' : 'field-la7/') + item.look;
  const tell = key === base + '_tell', strike = key === base + '_strike', open = key === base + '_open';
  if (key !== base && !tell && !strike && !open) return;

  // The struck silhouette stays in its current cut. Hold the supporting
  // rows of that cut, especially on the already kneeling open paintings.
  let fixed: number, moving: number, pull: number, dip: number;
  switch (item.look) {
    case 'enemy_la7_briar_boggart':
      // Above the knuckles and the Dread wrist stones.
      fixed = dread ? .34 : .24;
      moving = open ? .65 : strike ? .69 : .78;
      pull = strike ? .021 : .031; dip = .034;
      break;
    case 'enemy_la7_lantern_courtier':
      // Catch the bow shoulder above the feathered gown.
      fixed = open ? .32 : .46;
      moving = open ? .61 : tell ? .81 : .76;
      pull = .047; dip = .019;
      break;
    case 'enemy_la7_spore_duchess':
      // Tip the upper bell without shifting the skirts beneath it.
      fixed = open ? .12 : dread ? .34 : .41;
      moving = open ? (dread ? .34 : .42) : dread ? .72 : .81;
      pull = strike ? .024 : .038; dip = .027;
      break;
    case 'enemy_la7_deaths_head_moth':
      // Tuck the near eyespot toward the skull, not the perch or shadow.
      fixed = open ? .24 : .38;
      moving = open ? .59 : .79;
      pull = -.024; dip = .042;
      break;
    case 'enemy_la7_hollow_herald':
      // The standard recoils with the shoulders above the stilts.
      fixed = open ? .20 : .40;
      moving = open ? .57 : strike ? .75 : .83;
      pull = dread ? .052 : .061; dip = .023;
      break;
    case 'enemy_la7_hob_horse_thief':
      // Keep the saddle steady even on the low galloping cut.
      fixed = dread ? .33 : .27;
      moving = strike ? .57 : tell ? .64 : .73;
      pull = strike ? .016 : .031; dip = strike ? .014 : .024;
      break;
    default: return;
  }

  // Contact, weight catching up, then a small counter-brace to neutral.
  const catchUp = ease(3 * progress), brace = ease(3 * progress - 1), rest = 1 - ease(3 * progress - 2);
  const amount = rest * (open ? .56 : 1);
  const x = w * pull * (-1 + .34 * catchUp + .84 * brace) * amount;
  const y = h * dip * (-.32 + 1.32 * catchUp - .79 * brace) * amount;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -fixed * h, to: -moving * h, dx: x * c - y * s, dy: x * s + y * c };
}
