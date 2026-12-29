import type { WorldItem, WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { frameInfo } from './sheets/pack';
import { kitCardNumber } from '../data/kit-cards';
import { settingNumber } from '../data/settings';
import type { BombardierOwn } from '../sim/boss/bombardier';
import { BACKDRAFT_BLOOM_KEY, bloomOwn } from '../sim/boss/bombardier-la2';
import type { State } from '../sim/contract/index';
import { ticksOf } from '../sim/contract/ticks';
import { kegLobAt, KEGS } from './effects/kegs';
import { bloomCue, bloomLob, paintBackdraftBloom } from './backdraft-bloom';

type Bomb = Pick<WorldItem, 'look' | 'form' | 'id' | 'x' | 'y' | 'x2' | 'y2' | 't' | 'size' | 'angle' | 'flown' | 'stateSince' | 'until'> & { readonly kind: string };
const bark = 0x351d11, rind = 0xcf5417, flesh = 0xffce73, moss = 0x737127;
const gold = 0xffc32e;

type SkinSink = WorldSink & Pick<PictureSink, 'part'>;
// Frame-local centres, not atlas coordinates. Bo1–3 use the loose bulb
// above her fingers; the gold Bo4 rind is the Dread's second sack.
const loose = { key: 'field-la2/enemy_la2_rotcap_sporemother_tell', u: 243, v: 106, radius: 27 };
const bellows = { key: 'field-la2-dread/enemy_la2_rotcap_sporemother', u: 78, v: 74, radius: 54 };

function skin(s: SkinSink, x: number, y: number, r: number, turn: number, cut: typeof loose) {
  const f = s.part && frameInfo(cut.key);
  if (!s.part || !f) return false;
  const scale = r / cut.radius;
  // Keep the dark round contour. Inscribed strips exclude the fingers,
  // neighbouring cap and strap no matter how the ball turns.
  for (let i = -4; i <= 4; i++) {
    const v = i*.20;
    const half = r*Math.sqrt(.96**2 - (Math.abs(v)+.10)**2);
    s.part(cut.key, x, y, f.w*scale, f.h*scale, turn, 0xffffff, 1,
      cut.u/f.w, cut.v/f.h, false, x-half, y+(v-.10)*r, x+half, y+(v+.10)*r);
  }
  return true;
}

// The Rotcap's held bulb has two ochre cheeks divided by a bark seam.
// Rotate the seam and freckles with the skin, not the light on the cap.
function bulb(s: SkinSink, x: number, y: number, r: number, turn: number, filled = false) {
  const a = turn - .75, c = Math.cos(a), d = Math.sin(a);
  s.add('disc', x, y, r, r, 0, bark, 1);
  s.add('disc', x, y, r*.89, r*.89, 0, rind, 1);
  const painted = skin(s, x, y, r, turn, loose);
  if (!painted) for (const side of [-1, 1]) {
    const u = x - side*d*r*.34, v = y + side*c*r*.34;
    s.add('disc', u, v, r*.72, r*.42, a, flesh, 1);
    s.add('disc', u + side*c*r*.16, v + side*d*r*.16, r*.41, r*.25, a, rind, 1);
    s.add('disc', u - side*c*r*.39, v - side*d*r*.39, r*.11, r*.11, 0, moss, 1);
  }
  if (!painted) s.add('disc', x, y, r, r*.15, a, bark, 1);
  if (filled) {
    // Carry the swallowed cloud in the rolling seam, never on the safe floor.
    for (const step of [-1, 0, 1]) {
      const px = x + step*c*r*.46, py = y + step*d*r*.46;
      const puff = r*(step === 0 ? .31 : .23);
      s.add('disc', px, py, puff, puff, 0, 0x292535, 1);
      s.add('disc', px, py, puff*.82, puff*.82, 0, 0xbcbcc4, 1);
    }
  } else if (!painted) s.add('disc', x, y - r*.04, r*.85, r*.064, a, 0xa57633, 1);
  s.add('disc', x - r*.29, y - r*.54, r*.2, r*.09, -.43, 0xffedaf, .9);
}

export function blackwoodBomb(state: State, it: Bomb, sink: SkinSink): boolean {
  const fight = state.boss;
  if (it.kind !== 'burst' || fight?.stage !== 'fight' || !fight.own[BACKDRAFT_BLOOM_KEY]) return false;
  const { x, y, size, angle } = it;
  if (it.form === 'shadow') {
    // Earlier lobs wash over the last lock. Restore only its striped rim
    // above those fills, below bodies, then let the ordinary shadow paint.
    if (it.look === 'keg_lob') {
      const ring = state.hazards.find(h => h.id === it.id);
      if (ring?.phase === 'tell' && bloomCue(fight, ring) === 'rim') {
        paintBackdraftBloom({ x, y, size, flags: 0, form: 'tell', backdraftBloom: 'rim' }, sink);
      }
    }
    return false;
  }
  const still = state.options?.reduceMotion;
  const great = it.look === 'great_barrel' || it.look === 'great_burst';
  if (great && !(fight.own['bombardier'] as unknown as BombardierOwn | undefined)?.strong) return false;
  if (it.look === 'keg_lob') {
    const up = KEGS.pawRadii * settingNumber('enemy_boss_body_radius_L');
    const at = kegLobAt({ id: it.id, from: { x: it.x2, y: it.y2, up }, to: { x, y }, ringL: size, share: it.t });
    bulb(sink, at.x, at.y, size*.22*at.scale, still ? 0 : at.rot);
  } else if (it.look === 'keg_roll' && size > 0) {
    const cx = x - Math.cos(angle)*size, cy = y - Math.sin(angle)*size;
    const turn = still ? 0 : (it.flown ?? 0)/size;
    sink.add('disc', cx, cy, size, size*.42, 0, bark, .42);
    bulb(sink, cx, cy - size*(2*KEGS.rollLift + .065*Math.sin(2*turn)), size, turn, bloomOwn(fight).earned);
  } else if (it.look === 'keg_set') {
    const r = size*.21;
    sink.add('disc', x, y, r*1.32, r*.48, 0, bark, .48);
    for (const side of [-1, 1]) {
      sink.add('disc', x + side*r*.79, y, r*.72, r*.24, side*.28, bark, 1);
      sink.add('disc', x + side*r*.79, y, r*.58, r*.14, side*.28, moss, 1);
    }
    bulb(sink, x, y - r*.62, r, 0);
  } else if (it.look === 'great_barrel') {
    // The full tell includes the hand-off. Count back from impact like
    // the three rim ticks; do not paint another countdown on the floor.
    if (it.t >= 1) return true;
    const each = ticksOf(kitCardNumber('Bo4', 'Tell', 'time_s'));
    const span = it.until !== undefined && it.stateSince !== undefined ? it.until - it.stateSince : each*3;
    const fill = Math.max(0, 3 - (1-it.t)*span/each);
    const r = size*(.195 + .052*(still ? 1 : Math.max(0, fill-2)));
    const cy = y - .84*r;
    sink.add('disc', x, y, 1.14*r, .36*r, 0, bark, .45);
    sink.add('disc', x, cy, r, r, 0, bark, 1);
    sink.add('disc', x, cy, .88*r, .91*r, 0, gold, 1);
    const painted = skin(sink, x, cy, r, -.35, bellows);
    const gap = still ? .21 : .07 + .16*Math.min(1, fill);
    sink.add('disc', x, cy, gap*r, .94*r, -.35, bark, 1);
    if (!painted) for (const side of [-1, 1]) {
      sink.add('disc', x + side*.49*r, cy - side*.16*r, .29*r, .62*r, -.35, 0xd78114, 1);
      sink.add('disc', x + side*.46*r, cy - (.27 + side*.16)*r, .18*r, .31*r, -.35, 0xffeda2, 1);
    }
    sink.add('disc', x, cy, gap*.57*r, .7*r, -.35, 0xfff4bb, 1);
  } else if (it.look === 'keg_blast' || it.look === 'great_burst') {
    // A hit spends the ring before Bloom takes over. Keep just its stripes
    // while the final bulb is still committed, never for the fading debris.
    const lob = !great && bloomLob(fight, it.id);
    if (lob && lob.lit && state.clock.tick < lob.endAt &&
        !state.hazards.some(h => h.id === it.id && h.phase !== 'spent')) {
      paintBackdraftBloom({ x, y, size, flags: 0, form: 'tell', backdraftBloom: 'rim' }, sink);
    }
    const t = Math.max(0, Math.min(1, it.t));
    if (t === 1) return true;
    const count = great ? 9 : 6;
    const cut = great ? bellows : loose;
    const f = sink.part && frameInfo(cut.key);
    for (let i = 0; i < count; i++) {
      const a = (i + it.id*.17)*2*Math.PI/count;
      const d = size*(still ? .5 : .12 + .56*Math.sqrt(t));
      const u = x + Math.cos(a)*d, v = y + Math.sin(a)*d;
      sink.add('tri', u, v, size*.33, size*.16, a, bark, 1-t);
      sink.add('tri', u, v, size*.24, size*.09, a, great ? gold : i%2 ? rind : flesh, 1-t);
      // The thick base of each flying splinter carries the broken skin.
      if (f && sink.part) {
        const scale = size*.11/cut.radius;
        sink.part(cut.key, u, v, f.w*scale, f.h*scale, a, 0xffffff, 1-t,
          cut.u/f.w, (cut.v + (i%3-1)*cut.radius*.35)/f.h, false,
          u-.095*size, v-.025*size, u+.02*size, v+.025*size);
      }
      const r = size*(i%2 ? .049 : .077);
      sink.add('disc', x + Math.cos(a+.45)*d*.79, y + Math.sin(a+.45)*d*.79, r, r, 0, 0xc18bd9, 1-t);
    }
  } else return false;
  return true;
}
