// THE BONE: the one warm bone of the effects' paint, in a file of its own so that a painter may take the colour
// without loading the Banner's file (which loads the danger marks, and they load in a ring: a page that loaded
// the Level Up paint before the world died with "Cannot access 'GOING_LOOK' before initialization", MEASURED on
// the dev page of Dec 6, 2026). ./banner.ts gives the same constant on under its old name.
import { settingWord } from '../../data/index';

function rgb(word: string): number { return parseInt(word.replace('#', ''), 16); }
/** `share` of the way from one colour to another, a channel at a time. */
function mix(from: number, to: number, share: number): number {
  const ch = (s: number): number => Math.round(((from >> s) & 255) + (((to >> s) & 255) - ((from >> s) & 255)) * share);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/**
 * PICK B1, the bone (l.415 "warm bone", no value; RULED "warm bone, your pick"): the plan's one bone with a
 * value is game-plan/LEAD-RULINGS.md l.259, LR202, "bone-white #F2EBDD", in the data as
 * `veteran_ring_light_rgb`; its one gold is the same line's "gold #D9A441", `elite_rim_gold_rgb`
 * (ENEMIES-elites.md l.43 words the Captain's aura "warm bone-gold"): the bone-white a third of the way to
 * the gold.
 */
export const BONE = mix(rgb(settingWord('veteran_ring_light_rgb')), rgb(settingWord('elite_rim_gold_rgb')), 1 / 3);
