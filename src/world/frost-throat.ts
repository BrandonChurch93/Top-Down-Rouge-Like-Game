import type { WorldItem, WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { frameInfo } from './sheets/pack';
import type { BossFight } from '../sim/contract/index';
import { skylordOwn } from '../sim/boss/skylord';
import { breathOwn, FROST_BREATH, FROST_BREATH_KEY } from '../sim/boss/skylord-la5';
import { FLAG } from './sheets/words';

/** S3 is a signature beat, not the kit's call. Its interruptible part ends
 * on the hit itself, even before the next picture of the grounded stagger. */
export function frostBreathStage(fight: BossFight | null, id: number): 'tell' | 'strike' | undefined {
  if (!fight || fight.enemyId !== id || fight.own[FROST_BREATH_KEY] === undefined) return;
  const own = skylordOwn(fight);
  if (own?.phase !== 'beat' || own.inter?.name !== FROST_BREATH || breathOwn(fight).cut) return;
  const part = own.inter.part;
  if (part === 'tell' || part === 'strike') return part;
}

const body = 'enemy_la5_crag_wyvern_matriarch';
// The white-blue scales of the full inhale, clear of the dark neck rim.
// Taper the crop symmetrically about (201,40) for either facing.
const scales = [[4,-11,-8], [7,-8,-5], [9,-5,5], [7,5,8], [4,8,11]] as const;

/** Lay directly on the selected 320 x 179 field cut, including the mirrored
 * Dread mane. The sac moves with her head, not the cone's ground origin. */
export function frostThroat(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>, key: string, x: number, y: number,
  w: number, h: number, rot: number, ax: number, ay: number): void {
  if (it.look !== body || it.form !== 'boss' || it.card !== 'S3' || it.deadAt !== undefined
    || (it.state !== 'tell' && it.state !== 'strike') || it.flags & (FLAG.open | FLAG.leaving)) return;
  const cut = key.slice(key.lastIndexOf('/') + 1);
  if (cut !== body && cut !== body + '_tell' && cut !== body + '_strike') return;
  const inhale = it.state === 'tell';
  const span = (it.until ?? 0) - (it.stateSince ?? 0);
  const t = span > 0 && it.stateSince !== undefined && sink.now !== undefined
    ? Math.max(0, Math.min(1, (sink.now - it.stateSince) / span)) : .5;
  const swell = it.flags & FLAG.reduceMotion ? .8 : inhale ? t : 1 - .7 * t;
  const c = Math.cos(rot), s = Math.sin(rot);
  const at = (u: number, v: number) => {
    const dx = (u / 320 - ax) * w, dy = (v / 179 - ay) * h;
    return [x + dx * c - dy * s, y + dx * s + dy * c] as const;
  };
  const release = cut === body + '_strike';
  const u = release ? 211 : 197, v = release ? 69 : 43;
  const radius = (10 + 10 * swell) * Math.min(Math.abs(w) / 320, h / 179);
  const angle = rot + Math.sign(w) * .33;
  // Leave the painted scales at the edge. The cold core grows inside the sac.
  sink.add('disc', ...at(u, v), radius * .8, radius, angle, 0x5ecafa, .62);
  sink.add('disc', ...at(u + 1, v - 1), radius * .56, radius * .76, angle, 0xc1f4ff, .83);
  const [cx, cy] = at(u + 2, v - 2);
  const sac = key.slice(0, key.lastIndexOf('/') + 1) + body + '_tell';
  const art = sink.part && frameInfo(sac);
  if (sink.part && art?.w === 320 && art.h === 179) {
    const px = radius/18;
    for (const [half, top, bottom] of scales) {
      sink.part(sac, cx, cy, Math.sign(w)*art.w*px, art.h*px, angle, 0xffffff, .94,
        201/art.w, 40/art.h, false, cx-half*px, cy+top*px, cx+half*px, cy+bottom*px);
    }
  } else {
    sink.add('diamond', cx, cy, radius, radius * 1.22, angle, 0xf2ffff, .94);
  }

  // The sac shows the attack; the parted scales show when a mounted blow
  // can cut it. No rear ground mark: only the forward cone is a hazard.
  if (!it.breathFlank) return;
  for (let i = -1; i <= 1; i++) {
    const p = at((release ? 169 : 154) + i * 12, (release ? 103 : 89) - i * 4);
    const a = rot + Math.sign(w) * (.4 + i * .14);
    sink.add('diamond', ...p, Math.abs(w) * .064, h * .145, a, 0x151524, 1);
    sink.add('diamond', ...p, Math.abs(w) * .043, h * .104, a, 0xffcc81, 1);
  }
}
