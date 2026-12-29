import type { WorldItem, WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { settingNumber } from '../data/settings';
import { SNAG_KEY } from '../sim/boss/bombardier-la8';
import type { State } from '../sim/contract/index';
import { KEGS, kegLobAt } from './effects/kegs';
import { fuseCard } from './marks/numbers';
import { frameInfo } from './sheets/pack';

type Bomb = Pick<WorldItem, 'look' | 'form' | 'id' | 'x' | 'y' | 'x2' | 'y2' | 't' | 'size' | 'angle' | 'flown' | 'until'> & { readonly kind: string };
const ink = 0x160f0c, bronze = 0x805332, brass = 0xc28b48, amber = 0xffab26;

function coal(sink: WorldSink, x: number, y: number, r: number, angle: number, alpha = 1) {
  const key = 'fx-cinder/cinder';
  const cut = frameInfo(key);
  if (cut) {
    // The rock, not the middle of its long flame, lands on the ring centre.
    sink.picture(key, x, y, 2*r*cut.w/cut.h, 2*r, angle, 0xffffff, alpha, .8, .5);
  } else {
    sink.add('disc', x, y, r, r*.93, angle, ink, alpha);
    sink.add('diamond', x, y, r*1.5, r*.85, angle, amber, alpha);
  }
}

function plainBowl(sink: WorldSink, x: number, y: number, r: number) {
  sink.add('disc', x, y, r, r, 0, ink, 1);
  sink.add('disc', x, y, r*.91, r*.91, 0, bronze, 1);
  sink.add('disc', x, y, r*.81, r*.84, 0, 0x34231c, 1);
  for (const side of [-1, 1]) {
    sink.add('disc', x, y+side*r*.68, r*.78, r*.14, 0, ink, 1);
    sink.add('disc', x, y+side*r*.68, r*.72, r*.075, 0, brass, 1);
  }
  sink.add('annulus', x, y-r, r*.22, r*.24, 0, bronze, 1, .5);
}

// Bo4 leaves the second bowl standing free. The Dread tell has the same
// bronze shell as the chained one, with the hanging links below row 69.
const bowl = 'field-la8-dread/enemy_la8_smoke_chain_bearer_tell';
const holes = [[-8, -3], [7, -8], [13, 5]] as const;
function censer(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number, until?: number) {
  const scale = r / 25;
  const cut = sink.part && frameInfo(bowl);
  if (cut && sink.part) {
    sink.part(bowl, x, y, cut.w*scale, cut.h*scale, 0, 0xffffff, 1, 164/cut.w, 40/cut.h, false,
      x-30*scale, y-35*scale, x+30*scale, y+29*scale);
  } else plainBowl(sink, x, y, r);
  // The first loop adds a hold before the fuses burn. Count back from
  // impact like the rim and the three sounds, not in thirds of that longer tell.
  const fuse = fuseCard();
  const left = fuse && until !== undefined && sink.now !== undefined
    ? (until - sink.now) / fuse.ticks : 3 * (1 - t);
  for (let i = 0; i < 3; i++) {
    const [u, v] = holes[i]!;
    const cx = x + (cut ? u*scale : (i-1)*r*.5), cy = y + (cut ? v*scale : (i === 1 ? .18 : -.13)*r);
    const lit = left <= 3 - i;
    // Cover the painted coals before lighting each hole on its actual beat.
    if (cut) sink.add('disc', cx, cy, .21*r, .21*r, 0, 0x34231c, 1);
    for (const rot of [0, Math.PI/4]) {
      sink.add('diamond', cx, cy, .57*r, .57*r, rot, ink, 1);
    }
    if (lit) {
      for (const rot of [0, Math.PI/4]) sink.add('diamond', cx, cy, .44*r, .44*r, rot, amber, 1);
      sink.add('disc', cx, cy, .105*r, .105*r, 0, 0xffec9f, 1);
    }
  }
}

export function highdawnBomb(state: State, it: Bomb, sink: WorldSink): boolean {
  const fight = state.boss;
  if (it.kind !== 'burst' || fight?.stage !== 'fight' || !fight.own[SNAG_KEY]) return false;
  const { x, y, size, look } = it;
  const still = state.options?.reduceMotion;
  const t = Math.max(0, Math.min(1, it.t));
  if (look === 'keg_lob' && it.form !== 'shadow') {
    const up = KEGS.pawRadii * settingNumber('enemy_boss_body_radius_L');
    const at = kegLobAt({ id: it.id, from: { x: it.x2, y: it.y2, up }, to: { x, y }, ringL: size, share: t });
    const dy = y-it.y2 + up - 4*KEGS.peakOfRing*size*(1-2*t);
    coal(sink, at.x, at.y, size*.155*at.scale, still ? Math.PI/2 : Math.atan2(dy, x-it.x2));
  } else if (look === 'keg_set' || look === 'great_barrel') {
    const great = look === 'great_barrel';
    const r = size*(great ? .245 : .165);
    sink.add('disc', x, y, r*1.2, r*.42, 0, ink, .46);
    if (great) censer(sink, x, y-.86*r, r, t, it.until);
    else coal(sink, x, y-.58*r, r, Math.PI/2);
  } else if (look === 'keg_blast' || look === 'great_burst') {
    const count = look === 'great_burst' ? 8 : 5;
    const d = size*(still ? .55 : .18 + .59*Math.sqrt(t));
    for (let i = 0; i < count; i++) {
      const a = (i + it.id*.127)*2*Math.PI/count;
      coal(sink, x+d*Math.cos(a), y+d*Math.sin(a), size*(i%2 ? .07 : .095), a, 1-t);
    }
  } else return false;
  return true;
}
