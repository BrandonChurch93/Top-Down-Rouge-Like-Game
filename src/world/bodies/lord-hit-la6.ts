import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const monarch = 'enemy_la6_the_ashen_monarch';

function ease(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3 - 2*p);
}

/** Grille and shoulder rows from the 166-high Monarch paintings. The
 * flinch rides the retained cut; it never chooses a weapon pose or aim. */
export function lordHitLA6(item: WorldItem, key: string, w: number, h: number,
  rot: number, progress: number): PictureBend | undefined {
  const { state, flags } = item, phase = item.picture ?? 1;
  if (item.kind !== 'enemy' || item.look !== monarch || (item.form !== 'boss' && item.form !== 'lord') ||
      (phase !== 1 && phase !== 2 && phase !== 3) || item.deadAt !== undefined || item.heldSince !== undefined ||
      item.pale !== undefined || item.glamour || state === 'entry' || state === 'break' || state === 'dying' ||
      flags & (FLAG.down | FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      !w || !(h > 0 && progress >= 0 && progress < 1)) return;
  const base = 'field-la6/' + monarch + (phase === 1 ? '' : '_phase' + phase);
  const tell = key === base + '_tell', strike = key === base + '_strike', open = key === base + '_open';
  if (!tell && !strike && !open && key !== base) return;

  // Catch, settle into the cuirass, replant. In Phase II the lifted
  // cage shares the shoulder row; keep its travel below the helm's kick
  // on the low-chain poses. The bowed opening has little room to dip.
  const t = 3*progress, brace = 1 - ease(t - 2);
  const recoil = (.48 + .52*ease(t) - .72*ease(t - 1))*brace;
  const dip = (.18 + .82*ease(t - .82))*brace;
  const row = open ? (phase === 2 ? 59 : 54)
    : phase === 2 ? (tell ? 34 : 47) : phase === 3 ? 39 : tell ? 51 : 38;
  const pixels = open ? 5 : strike ? 3 : phase === 2 ? 3.5 : tell ? 4 : 6;
  const u = -Math.sign(w)*pixels*h/166*recoil;
  const v = (open ? 1.8 : strike ? 2.2 : 3.6)*h/166*dip;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -(open ? 45 : 54)*h/166, to: -(166 - row)*h/166,
    dx: u*c - v*s, dy: u*s + v*c };
}
