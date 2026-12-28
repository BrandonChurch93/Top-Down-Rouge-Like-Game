import type { PictureBend, WorldItem } from '../../contracts/world';

function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u*u*(3-2*u);
}

export function bossHitLA8(item: WorldItem, key: string, w: number, h: number,
  rot: number, progress: number): PictureBend | undefined {
  const { look } = item;
  if (item.kind !== 'enemy' || item.form !== 'boss' || item.deadAt !== undefined ||
      item.censerOut || item.cutLoose || item.pose === 'under' || item.pose === 'out' ||
      !(progress >= 0 && progress <= 1)) return;
  const base = (key.startsWith('field-la8-dread/') ? 'field-la8-dread/' : 'field-la8/') + look;
  const tell = key === base+'_tell', strike = key === base+'_strike', open = key === base+'_open';
  if (!tell && !strike && !open && key !== base) return;

  // Contact, weight catching up, then a small forward brace. Add only
  // this displacement; the live pose owns its own lean and attack clock.
  function recoil(plant: number, shoulder: number, back: number, drop: number): PictureBend {
    const t = progress*3;
    const load = ease(t), brace = ease(t-1), release = 1-ease(t-2);
    const x = Math.sign(w)*h*back*(-.68-.32*load+1.18*brace)*release;
    const y = h*drop*(-.24+1.24*load-.72*brace)*release;
    const c = Math.cos(rot), s = Math.sin(rot);
    return { from: -plant*h, to: -shoulder*h, dx: x*c-y*s, dy: x*s+y*c };
  }

  switch (look) {
    case 'enemy_la8_gold_seam_titan':
      // The column already crosses both hands in the charge. Flinch
      // above it; in the opening leave the planted capital alone.
      return recoil(tell || strike ? .54 : .33, open ? .64 : .75, strike ? .022 : .034, .021);
    case 'enemy_la8_arbiter_of_rays':
      // Carry the fan as a unit, including the lower jammed halo.
      return recoil(.29, open ? .49 : .65, open ? .022 : .032, .016);
    case 'enemy_la8_smoke_chain_bearer':
      // The raised bowl follows the sleeve; the low bowl stays at the hem.
      return recoil(tell ? .22 : .35, open ? .55 : .64, tell ? .041 : .028, .022);
    case 'enemy_la8_seraph_of_the_long_watch':
      // Keep the loose head below the strike strip, even in a bank.
      return recoil(strike ? .28 : .21, open ? .48 : .67, open ? .023 : .043, .018);
    case 'enemy_la8_hierarch_of_the_host':
      // The mace crosses the chest; rock the hood and staff above it.
      return recoil(strike ? .49 : .36, open ? .61 : .74, .031, open ? .012 : .025);
    case 'enemy_la8_treasury_chariot':
      // Driver recoils against the reins without shifting the hub.
      return recoil(open ? .56 : .49, tell ? .76 : .82, strike ? .026 : .042, .019);
  }
}
