import type { WorldItem, WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import { BACKDRAFT_BLOOM_KEY } from '../sim/boss/bombardier-la2';
import type { State } from '../sim/contract/index';
import { kegLobAt, KEGS } from './effects/kegs';

type Bomb = Pick<WorldItem, 'look' | 'form' | 'id' | 'x' | 'y' | 'x2' | 'y2' | 't' | 'size' | 'angle' | 'flown'> & { readonly kind: string };
const bark = 0x351d11, rind = 0xcf5417, flesh = 0xffce73, moss = 0x737127;

// The Rotcap's held bulb has two ochre cheeks divided by a bark seam.
// Rotate the seam and freckles with the skin, not the light on the cap.
function bulb(s: WorldSink, x: number, y: number, r: number, turn: number) {
  const a = turn - .75, c = Math.cos(a), d = Math.sin(a);
  s.add('disc', x, y, r, r, 0, bark, 1);
  s.add('disc', x, y, r*.89, r*.89, 0, rind, 1);
  for (const side of [-1, 1]) {
    const u = x - side*d*r*.34, v = y + side*c*r*.34;
    s.add('disc', u, v, r*.72, r*.42, a, flesh, 1);
    s.add('disc', u + side*c*r*.16, v + side*d*r*.16, r*.41, r*.25, a, rind, 1);
    s.add('disc', u - side*c*r*.39, v - side*d*r*.39, r*.11, r*.11, 0, moss, 1);
  }
  s.add('disc', x, y, r, r*.15, a, bark, 1);
  s.add('disc', x, y - r*.04, r*.85, r*.064, a, 0xa57633, 1);
  s.add('disc', x - r*.29, y - r*.54, r*.2, r*.09, -.43, 0xffedaf, .9);
}

export function blackwoodBomb(state: State, it: Bomb, sink: WorldSink): boolean {
  const fight = state.boss;
  if (it.kind !== 'burst' || it.form === 'shadow' || fight?.stage !== 'fight' || !fight.own[BACKDRAFT_BLOOM_KEY]) return false;
  const { x, y, size, angle } = it;
  const still = state.options?.reduceMotion;
  if (it.look === 'keg_lob') {
    const up = KEGS.pawRadii * settingNumber('enemy_boss_body_radius_L');
    const at = kegLobAt({ id: it.id, from: { x: it.x2, y: it.y2, up }, to: { x, y }, ringL: size, share: it.t });
    bulb(sink, at.x, at.y, size*.22*at.scale, still ? 0 : at.rot);
  } else if (it.look === 'keg_roll' && size > 0) {
    const cx = x - Math.cos(angle)*size, cy = y - Math.sin(angle)*size;
    const turn = still ? 0 : (it.flown ?? 0)/size;
    sink.add('disc', cx, cy, size, size*.42, 0, bark, .42);
    bulb(sink, cx, cy - size*(2*KEGS.rollLift + .065*Math.sin(2*turn)), size, turn);
  } else if (it.look === 'keg_set') {
    const r = size*.21;
    sink.add('disc', x, y, r*1.32, r*.48, 0, bark, .48);
    for (const side of [-1, 1]) {
      sink.add('disc', x + side*r*.79, y, r*.72, r*.24, side*.28, bark, 1);
      sink.add('disc', x + side*r*.79, y, r*.58, r*.14, side*.28, moss, 1);
    }
    bulb(sink, x, y - r*.62, r, 0);
  } else if (it.look === 'keg_blast') {
    // No lingering haze or rim: the independent Bloom hazard owns both.
    const t = Math.max(0, Math.min(1, it.t));
    if (t === 1) return true;
    for (let i = 0; i < 6; i++) {
      const a = (i + it.id*.17)*Math.PI/3;
      const d = size*(still ? .5 : .12 + .56*Math.sqrt(t));
      const u = x + Math.cos(a)*d, v = y + Math.sin(a)*d;
      sink.add('tri', u, v, size*.33, size*.16, a, bark, 1-t);
      sink.add('tri', u, v, size*.24, size*.09, a, i%2 ? rind : flesh, 1-t);
      const r = size*(i%2 ? .049 : .077);
      sink.add('disc', x + Math.cos(a+.45)*d*.79, y + Math.sin(a+.45)*d*.79, r, r, 0, 0xc18bd9, 1-t);
    }
  } else return false;
  return true;
}
