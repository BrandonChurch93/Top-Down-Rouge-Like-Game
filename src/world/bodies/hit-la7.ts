import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Support and shoulder above the packed foot, then pull in signed widths.
// Keep the coffer, bells, mask and hoop intact above their respective hinges.
const joints: Record<string, readonly [number, number, number]> = {
  enemy_la7_redcap_cutthroat: [.17, .45, .063],
  enemy_la7_gloam_hound: [.09, .50, .049],
  enemy_la7_blackthorn_knight: [.16, .46, .046],
  enemy_la7_will_o_wisp: [.14, .40, .071],
  enemy_la7_cap_blight_toadstool: [.27, .51, .102],
  enemy_la7_glamour_changeling: [.20, .49, .055],
  enemy_la7_ring_weaver: [.06, .29, .068],
  enemy_la7_gloom_piper: [.15, .43, .043],
  enemy_la7_gilded_hob: [.13, .46, .059],
  enemy_la7_huntsman_of_the_glade: [.14, .41, .057],
  enemy_la7_armillary_countess: [.11, .55, .044],
};

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

export function hitLA7(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const elite = item.form === 'elite' || item.form === 'namedElite' || item.form === 'veteran';
  if (!(progress >= 0 && progress <= 1) || (!elite && item.form !== 'regular' && item.form !== 'helper' && item.form !== 'event') ||
      item.card || item.state !== undefined || item.glamour || item.pale !== undefined || item.deadAt !== undefined ||
      item.heldSince !== undefined || item.flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.leaving)) return;
  const prefix = key.startsWith('field-la7-tough/') ? 'field-la7-tough/' :
    key.startsWith('field-la7-veteran/') ? 'field-la7-veteran/' : 'field-la7/';
  const base = prefix + item.look, stride = key === base + '_stride';
  if (key !== base && !stride) return;

  let fixed: number, moving: number, x: number, y: number;
  if (item.look === 'enemy_la7_gorget_moth') {
    // Draw the near eyespot inward above the skull, never the hooks.
    // Both tiers are 192 x 121. The raised wing has the higher root.
    fixed = 1 - (stride ? 66 : 77) / 121;
    moving = 1 - (stride ? 18 : 44) / 121;
    const tuck = 1 - ease((progress - .20) / .80);
    x = w * (stride ? .041 : .055) * tuck;
    y = h * (stride ? .062 : .029) * tuck;
  } else {
    if (!Object.hasOwn(joints, item.look)) return;
    const [support, shoulder, pull] = joints[item.look]!;
    fixed = support;
    moving = shoulder;
    if (elite) {
      // First recoil, full stagger, then a forward brace under the crest.
      const stagger = ease(progress * 3), brace = ease(progress * 3 - 1), settle = 1 - ease(progress * 3 - 2);
      x = w * pull * (-.57 - .43 * stagger + 1.18 * brace) * settle;
      y = h * (-.014 + .047 * stagger - .018 * brace) * settle;
    } else if (item.look === 'enemy_la7_blackthorn_knight') {
      // The shield dips on contact; the armoured shoulder follows later.
      const weight = ease(progress * 2), recover = 1 - ease(progress * 2 - 1);
      x = -w * pull * (.26 + .74 * weight) * recover;
      y = h * (.036 + .018 * weight) * recover;
    } else {
      const plant = ease(progress * 2), rest = 1 - ease(progress * 2 - 1);
      x = w * pull * (-1 + 1.16 * plant) * rest;
      y = h * (-.017 + .038 * plant) * rest;
    }
  }
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -fixed * h, to: -moving * h, dx: x * c - y * s, dy: x * s + y * c };
}
