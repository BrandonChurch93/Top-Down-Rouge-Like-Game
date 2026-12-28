import type { PictureBend, WorldItem } from '../../contracts/world';

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

export function bossFallLA7(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.form !== 'boss' || !(progress >= 0 && progress <= 1)) return;
  const dread = key.startsWith('field-la7-dread/');
  const base = (dread ? 'field-la7-dread/' : 'field-la7/') + item.look;
  const tell = key === base + '_tell', strike = key === base + '_strike', open = key === base + '_open';
  if (key !== base && !tell && !strike && !open) return;

  // The packed cuts share the foot anchor, not the standing silhouette.
  // Move the upper rows across first; only then let the support give way.
  const tip = ease(progress / .72);
  const sink = ease((progress - .12) / .88);
  let support: number, top: number, across: number, down: number;
  switch (item.look) {
    case 'enemy_la7_briar_boggart':
      // Catch on the knuckles. Keep both Dread stones below the hinge.
      support = dread ? .31 : .20;
      top = open ? .65 : strike ? .71 : .83;
      across = (tell && dread ? -.15 : strike || open ? -.095 : -.046) * tip;
      down = (open ? .175 : strike ? .23 : tell ? .39 : .35) * ease((progress - .19) / .81);
      break;
    case 'enemy_la7_lantern_courtier':
      // Bow hand crosses the gown, then the mask slips. The open cut
      // already kneels, so only the last third of that bow remains.
      support = open ? .32 : .22;
      top = open ? .61 : .81;
      across = (strike ? .065 : -.091) * tip + .038 * sink;
      down = (open ? .115 : tell ? .29 : .37) * sink;
      break;
    case 'enemy_la7_spore_duchess':
      // Roll the off-centre cap back over the skirt. The taller second
      // bell stays visible in the Dread fall (.47 high versus .38).
      support = .09;
      top = open ? (dread ? .34 : .42) : dread ? .69 : .74;
      across = (strike ? .21 : open ? .082 : .114) * tip;
      down = (open ? (dread ? .074 : .124) : dread ? .28 : .36) * sink;
      break;
    case 'enemy_la7_deaths_head_moth': {
      // Stall the wings over the skull. The open perch has already
      // tucked the hooks; the field handles the actual loss of altitude.
      const close = ease((progress - .23) / .77);
      support = open ? .22 : .14;
      top = open ? .59 : .79;
      across = (strike ? -.068 : .071) * (tip - close) + .033 * close;
      down = (open ? .138 : tell || strike ? .313 : .38) * close;
      break;
    }
    case 'enemy_la7_hollow_herald':
      // Buckle the stilts onto the planted pole. On the standing cut
      // the standard starts far left; both attacks already centre it.
      support = open ? .20 : .12;
      top = open ? .61 : .85;
      across = (tell || strike ? -.085 : open ? .083 : .18) * tip;
      down = (open ? .296 : dread ? .531 : .487) * ease(progress);
      break;
    case 'enemy_la7_hob_horse_thief':
      // The gallop is only .71 high. Check the saddle over the hooves
      // instead of driving the doubled Dread coffer through the ground.
      support = dread ? .31 : .19;
      top = strike ? .60 : tell ? .68 : .78;
      across = (open ? .086 : tell || strike ? -.093 : -.043) * tip;
      down = (strike ? .161 : tell ? .218 : open ? .26 : .334) * sink;
      break;
    default: return;
  }
  const x = across * w, y = down * h, c = Math.cos(rot), s = Math.sin(rot);
  return { from: -support * h, to: -top * h, dx: x * c - y * s, dy: x * s + y * c };
}
