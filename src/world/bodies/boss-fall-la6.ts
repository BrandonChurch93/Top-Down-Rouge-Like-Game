import type { PictureBend, WorldItem } from '../../contracts/world';

const twins = 'enemy_la6_twin_forge_wardens';

/** Fold the retained pose only. The grounded painting owns the landing;
 * the whole-body drop from flight belongs to the field, not the wings. */
export function bossFallLA6(item: WorldItem, key: string, w: number, h: number,
  rot: number, progress: number): PictureBend | undefined {
  const { look, form } = item;
  const hammer = look === twins && form === 'part';
  if (item.kind !== 'enemy' || (!hammer && form !== 'boss') ||
      !w || !(h > 0 && progress >= 0 && progress <= 1)) return;
  const role = look === twins ? (hammer ? '_hammer' : '_cannon') : '';
  const base = (key.startsWith('field-la6-dread/') ? 'field-la6-dread/' : 'field-la6/') + look + role;
  const open = key === base + '_open', strike = key === base + '_strike', tell = key === base + '_tell';
  if (!open && !strike && !tell && key !== base) return;

  // The weight catches on the lower support first, then carries the
  // upper rows over it. Use the loaded cut's axes, including its mirror.
  function fold(pin: number, load: number, side: number, down: number, lag: number): PictureBend {
    const t = Math.max(0, (progress - lag)/(1 - lag));
    const follow = t*t*(3 - 2*t);
    const u = w*side*follow, v = h*down*(.32*progress + .68*follow);
    const c = Math.cos(rot), s = Math.sin(rot);
    return { from: -pin*h, to: -load*h, dx: u*c - v*s, dy: u*s + v*c };
  }
  switch (look) {
    case 'enemy_la6_basalt_behemoth':
      // The raised column falls across the knees. In the opening its
      // right end is already braced on the paving.
      return open ? fold(.17, .56, .087, .105, .12)
        : fold(.14, .78, .138, strike || tell ? .225 : .316, .29);
    case 'enemy_la6_marshal_of_ruin':
      // Break at the belt, then bring the standard down over the sword.
      return fold(open ? .24 : .16, .90, open ? .057 : .154, open ? .286 : .465, .32);
    case 'enemy_la6_ashen_tithe_rider':
      // The beast sinks under the saddle; retain the forward reach of
      // the striking rider rather than shoving him past the muzzle.
      return fold(.12, open ? .62 : .74, strike ? -.046 : .055, open ? .135 : .239, .16);
    case 'enemy_la6_ruin_arbalester':
      // Keep the rear boot fixed as the visor drops onto the stock.
      return open ? fold(.19, .68, .099, .158, .08)
        : fold(.14, .79, .145, tell ? .372 : .311, .20);
    case twins:
      // The Hammer sinks onto its grounded head. The Cannon tips a
      // high muzzle down first and then rolls the breech over the hip.
      if (hammer) return open ? fold(.20, .58, .044, .069, .09)
        : fold(.12, .72, .095, strike ? .172 : tell ? .32 : .25, .28);
      return open ? fold(.16, .64, .073, .121, .15)
        : fold(.14, .76, .117, tell ? .33 : .263, .11);
    case 'enemy_la6_ember_wyrm':
      // Sweep the spars back to the tail. The grounded opening already
      // has folded wings and needs only a small tuck above the jaw.
      return open ? fold(.12, .43, -.034, .048, .06)
        : fold(.26, .81, -.122, strike ? .186 : .287, .23);
  }
}
