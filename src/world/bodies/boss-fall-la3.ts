import type { PictureBend, WorldItem } from '../../contracts/world';

export function bossFallLA3(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss' || !w || !(h > 0) ||
      !(progress >= 0 && progress <= 1)) return;
  const base = (key.startsWith('field-la3-dread/') ? 'field-la3-dread/' : 'field-la3/') + item.look;
  const open = key === base + '_open', strike = key === base + '_strike', tell = key === base + '_tell';
  if (!open && !strike && !tell && key !== base) return;

  // Work from the retained cut, not the last simulation state. In particular
  // the open paintings have already spent some of the distance to the floor.
  const p = progress, arc = 4*p*(1 - p), sink = p*p;
  let foot: number, shoulder: number, across: number, down: number;
  switch (item.look) {
    case 'enemy_la3_drowned_bell_captain':
      // The hook swings out past the forward boot before the coat folds over it.
      foot = .14;
      shoulder = open ? .63 : .81;
      across = (open ? .075 : .18)*p + (strike ? .025 : .071)*arc;
      down = (open ? .145 : strike ? .265 : .34)*sink;
      break;
    case 'enemy_la3_drowned_colossus':
      // The raised bell pulls the gauntlet forward, then the plate rolls back.
      foot = .13;
      shoulder = open || strike ? .62 : .8;
      across = -.195*sink + (tell ? .095 : .034)*arc;
      down = (open ? .19 : strike ? .255 : .415)*p*sink;
      break;
    case 'enemy_la3_marsh_gas_ferryman':
      // Tip the loaded cage into the pole, keeping its ferrule on the bank.
      foot = .11;
      shoulder = open ? .7 : .84;
      across = (strike ? .115 : .21)*sink - .054*arc;
      down = (open ? .28 : .445)*sink;
      break;
    case 'enemy_la3_toadback_smuggler':
      // The rider slips back to the chest as the mount gives at the wrists.
      foot = .19;
      shoulder = open ? .66 : .77;
      across = (strike ? -.185 : -.104)*p - .046*arc;
      down = (open ? .085 : tell ? .148 : .214)*p*(.6 + .4*p);
      break;
    case 'enemy_la3_bloodfen_mosquito_queen': {
      // Fold the raised abdomen on the dive, or lay the fans down against
      // the thorax. The trailing legs and the proboscis fall with the body.
      const close = p*(2 - p);
      foot = strike ? .45 : .5;
      shoulder = open ? .83 : .94;
      across = (strike ? -.08 : -.16)*close;
      down = (open ? .115 : strike ? .285 : .235)*close;
      break;
    }
    case 'enemy_la3_fen_hydra_spawn':
      // Let the extended heads curl back first, then pile onto the lower coil.
      foot = .24;
      shoulder = open ? .7 : .84;
      across = (strike ? -.107 : .072)*p - .083*arc;
      down = (open ? .095 : tell ? .225 : .178)*sink*(2 - p);
      break;
    default: return;
  }
  const u = w*across, v = h*down, c = Math.cos(rot), s = Math.sin(rot);
  return { from: -foot*h, to: -shoulder*h, dx: u*c - v*s, dy: u*s + v*c };
}
