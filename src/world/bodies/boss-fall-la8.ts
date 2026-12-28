import type { PictureBend, WorldItem } from '../../contracts/world';

function ease(t: number): number {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

export function bossFallLA8(item: WorldItem, key: string, w: number, h: number,
  rot: number, progress: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss' || !(progress >= 0 && progress <= 1)) return;
  const { look } = item;
  const prefix = key.startsWith('field-la8-dread/') ? 'field-la8-dread/' : 'field-la8/';
  const base = prefix + look;
  if (!key.startsWith(base)) return;
  const pose = key.slice(base.length);
  const open = pose === '_open', strike = pose === '_strike', tell = pose === '_tell';
  if (pose && !open && !strike && !tell) return;

  // Rows up from the painted foot. The upper mass turns before the support
  // gives way; rotate its displacement with the retained cut, not the sheet.
  function fold(foot: number, grip: number, reach: number, drop: number, delay: number): PictureBend {
    const x = Math.sign(w)*h*reach*ease(progress/(1-delay));
    const y = h*drop*ease((progress-delay)/(1-delay));
    const c = Math.cos(rot), s = Math.sin(rot);
    return { from: -foot*h, to: -grip*h, dx: x*c-y*s, dy: x*s+y*c };
  }

  switch (look) {
    case 'enemy_la8_gold_seam_titan':
      // Carry the horizontal drum down in both fists. The open column
      // already rests on its capital; bow the helm over it instead.
      if (open) return fold(.20, .63, .064, .14, .26);
      if (strike || tell) return fold(.10, strike ? .39 : .46, .09, strike ? .18 : .24, .22);
      return fold(.12, .57, .145, .32, .22);
    case 'enemy_la8_arbiter_of_rays':
      // Fan tips left over the lowered sceptre, clear of the ferrule.
      return fold(.14, open ? .57 : .72, open ? -.085 : -.16, open ? .20 : .38, .12);
    case 'enemy_la8_smoke_chain_bearer':
      // The raised bowl pulls the sleeve out. On release the chain is
      // already slack at the hem; leave that bowl on the ground.
      if (tell) return fold(.09, .64, .14, .37, .08);
      return fold(strike ? .22 : .13, open ? .49 : .58, -.075, open ? .13 : strike ? .19 : .29, .18);
    case 'enemy_la8_seraph_of_the_long_watch':
      // Fold the wing roots toward the mask. The exposed fan is already
      // swept down, and the released mask sits below the strike grip.
      if (open) return fold(.23, .48, -.06, .105, .09);
      return fold(strike ? .24 : .11, tell ? .67 : .56, -.15, strike ? .20 : tell ? .36 : .29, .09);
    case 'enemy_la8_hierarch_of_the_host':
      // The astrolabe comes across the hood towards the grounded mace.
      return fold(.13, open ? .51 : .71, strike ? -.22 : -.14, open ? .18 : .39, .3);
    case 'enemy_la8_treasury_chariot':
      // Seat slides back against the chest. Keep the wheel hub fixed
      // even in the reared open cut; the striking horse is already low.
      return fold(open ? .46 : .40, .77, strike ? -.08 : -.19, strike ? .10 : open ? .15 : .24, .06);
  }
}
