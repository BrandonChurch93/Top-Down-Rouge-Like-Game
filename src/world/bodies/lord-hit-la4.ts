import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const pharaoh = 'enemy_la4_pharaoh_of_dust';

// Rows from the top of the 285 x 320 paintings. The standing mask rises
// as the funnel narrows; the open cut brings the shoulders down again.
const shoulders = [
  { stand: 139, tell: 122, strike: 101, open: 160 },
  { stand: 126, tell: 110, strike: 92, open: 146 },
  { stand: 112, tell: 101, strike: 84, open: 129 },
] as const;

export function lordHitLA4(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const { form, look, state, flags, card } = item;
  if (item.kind !== 'enemy' || look !== pharaoh || (form !== 'boss' && form !== 'lord') ||
    item.deadAt !== undefined || item.heldSince !== undefined || item.pale !== undefined || item.glamour ||
    item.pose === 'under' || item.pose === 'out' || state === 'entry' || state === 'break' ||
    state === 'dying' || state === 'death' || state === 'dead' ||
    flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
    !(progress >= 0 && progress < 1)) return;
  const phase = item.picture ?? 1;
  const rows = shoulders[phase - 1];
  if (!rows) return;
  const base = 'field-la4/' + pharaoh + (phase === 1 ? '' : '_phase' + phase);
  const open = !!(flags & FLAG.open);
  const release = (state === 'recover' || state === 'recovery') && key === base + '_strike';
  const cut = open ? 'open' : state === 'tell' ? 'tell' : state === 'strike' || release ? 'strike' : 'stand';
  if (key !== (cut === 'stand' ? base : base + '_' + cut)) return;

  let pin: number = rows[cut];
  if (cut === 'tell' || cut === 'strike') {
    // Keep the D1 and D7 signs fixed at the first ferrule row. D3's
    // cropped seam owns the sinking tell; after eruption leave row 96 fixed.
    if (card === 'D3') {
      if (cut === 'tell') return;
      pin = Math.min(pin, 92);
    } else if (card === 'D1' || card === 'D7') {
      if ((card === 'D7') !== (phase === 3)) return;
      pin = cut === 'tell' ? [43, 34, 49][phase - 1]! : [105, 70, 30][phase - 1]!;
    }
  }

  // Crown pulls back, loads the collar, then braces. Shorten the stroke
  // with the available rows so the narrowest crest never shears off.
  const t = progress * 3, u = t - Math.floor(t), a = u * u * (3 - 2 * u);
  const recoil = t < 1 ? -1 + .65 * a : t < 2 ? -.35 + .57 * a : .22 * (1 - a);
  const dip = t < 1 ? -.36 + 1.36 * a : t < 2 ? 1 - .85 * a : .15 * (1 - a);
  const amount = Math.min(1, pin / 110);
  const x = w * .026 * amount * recoil, y = h * .017 * amount * dip;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: (pin / 320 - 1) * h, to: (pin * .18 / 320 - 1) * h,
    dx: x * c - y * s, dy: x * s + y * c };
}
