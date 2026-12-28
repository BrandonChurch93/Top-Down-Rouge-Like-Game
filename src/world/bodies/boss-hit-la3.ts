import type { PictureBend, WorldItem } from '../../contracts/world';

export function bossHitLA3(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss' || item.deadAt !== undefined ||
      !w || !(h > 0) || !(progress >= 0 && progress <= 1)) return;
  const base = (key.startsWith('field-la3-dread/') ? 'field-la3-dread/' : 'field-la3/') + item.look;
  const tell = key === base + '_tell', strike = key === base + '_strike', open = key === base + '_open';
  if (key !== base && !tell && !strike && !open) return;

  // Only the body takes the blow. Read the actual cut, even when a tell
  // advances to release during the flinch. Leave the attack clock alone.
  const beat = progress*3;
  const t = beat - Math.min(2, Math.floor(beat)), ease = t*t*(3 - 2*t);
  // Contact, weight catching up, then a short opposite brace to neutral.
  const recoil = beat < 1 ? 1 - ease : 0;
  const weight = beat < 1 ? ease : beat < 2 ? 1 - ease : 0;
  const brace = beat < 1 ? 0 : beat < 2 ? ease : 1 - ease;
  let plant: number, high: number, x: number, y: number;
  switch (item.look) {
    case 'enemy_la3_drowned_bell_captain':
      // Draw the coat back above the hook hand.
      plant = open ? .2 : .29;
      high = open ? .62 : strike ? .72 : .78;
      x = -.038*recoil - .015*weight + .008*brace;
      y = -.012*recoil + .026*weight + .005*brace;
      break;
    case 'enemy_la3_drowned_colossus':
      // Shoulder plate lags the initial dip; the buried bell lip stays put.
      plant = open ? .26 : .21;
      high = open || strike ? .65 : tell ? .82 : .74;
      x = -.014*recoil - .032*weight + .004*brace;
      y = .021*recoil + .036*weight - .006*brace;
      break;
    case 'enemy_la3_marsh_gas_ferryman':
      // Cage rocks over the pole heel, not the detached jars.
      plant = .18;
      high = open ? .73 : strike ? .68 : .8;
      x = -.046*recoil - .024*weight + .012*brace;
      y = -.009*recoil + .021*weight - .004*brace;
      break;
    case 'enemy_la3_toadback_smuggler':
      // Pin the saddle above the throat even during a wheel.
      plant = .4;
      high = open ? .68 : strike ? .72 : .79;
      x = -.032*recoil - .011*weight + .008*brace;
      y = -.02*recoil + .029*weight + .006*brace;
      break;
    case 'enemy_la3_bloodfen_mosquito_queen':
      // Catch the raised abdomen on the dive, the fan roots in hover.
      plant = strike ? .43 : .51;
      high = open ? .81 : .9;
      x = (strike ? -.026 : .029)*recoil - .012*weight + .004*brace;
      y = .037*recoil + .014*weight - .011*brace;
      break;
    case 'enemy_la3_fen_hydra_spawn':
      // Pull the extended heads over the common neck, never the coil.
      plant = .24;
      high = open ? .58 : strike ? .67 : .78;
      x = -.029*recoil - .018*weight + .009*brace;
      y = -.023*recoil + .033*weight - .006*brace;
      break;
    default: return;
  }
  const gain = open ? .6 : tell || strike ? .8 : 1;
  const u = w*x*gain, v = h*y*gain, c = Math.cos(rot), s = Math.sin(rot);
  return { from: -plant*h, to: -high*h, dx: u*c - v*s, dy: u*s + v*c };
}
