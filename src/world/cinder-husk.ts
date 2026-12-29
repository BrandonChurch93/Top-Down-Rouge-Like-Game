import type { WorldItem, WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { settingNumber } from '../data/index';
import type { ChainOwn } from '../sim/boss/bombardier-la4';
import type { State } from '../sim/contract/index';
import { ticksOf } from '../sim/contract/ticks';
import { FLAG } from './sheets/words';
import { frameInfo } from './sheets/pack';
import { cutting } from './marks/hole';

// A stunned helper is not necessarily lit. Follow the signature's helper id,
// including the short hold while the original blast is still on the floor.
export function cinderHuskOf(state: State, id: number, alpha = 0): number | undefined {
  const chain = state.boss?.own['bombardier.la4'] as ChainOwn | undefined;
  const husk = chain?.husks.find(k => k.id === id);
  if (!husk || husk.state === 'burst') return undefined;
  if (husk.state !== 'told') return 0;
  const h = state.hazards.find(h => h.id === husk.hazard);
  if (!h || h.phase !== 'tell' || state.clock.tick >= h.liveAt) return undefined;
  // If the opening loop adds time, hold the curl before the final swell.
  const span = h.tellAt === undefined ? ticksOf(settingNumber('dungroller.chain_tell_s')) : h.liveAt - h.tellAt;
  return Math.max(0, Math.min(1, 1 - (h.liveAt - state.clock.tick - alpha) / Math.max(1, span)));
}

const INK = 0x211312, COAL = 0x702713, FIRE = 0xff771c, HOT = 0xffdc79;
const scarab = 'field-la4/enemy_la4_cinder_scarab';

const overturn = ticksOf(settingNumber('dungroller.overturn_open_s'));

/** A husk can start a stand or extend an ordinary self-blast. The short
 * self-blast alone and the end-of-loop opening both stay feet down. */
export function overturnedRoller(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>,
  key: string, x: number, y: number, w: number, h: number, tint: number, alpha: number): boolean {
  if (it.look !== 'enemy_la4_cinder_dung_roller' || !key.endsWith('_open') || !sink.part ||
      (it.state !== 'beat' && it.state !== 'blasted') || it.stateSince === undefined ||
      it.until === undefined || it.until - it.stateSince < overturn) return false;

  // Both 320 × 235 open cuts include the load. Split at the rear hip,
  // keeping the Dread boulder's flames upright. Omit the painted heat
  // wisps above the shell so they don't hang underneath the turned body.
  const dread = key.startsWith('field-la4-dread/');
  const hip = dread ? 148 : 106, rim = dread ? 107 : 78;
  const left = x - w/2, seam = left + w*hip/320;
  sink.part(key, x, y, w, h, 0, tint, alpha, .5, 1, false,
    Math.min(left, seam), y-h, Math.max(left, seam), y);

  const still = !!(it.flags & FLAG.reduceMotion) || it.heldSince !== undefined;
  const now = sink.now ?? it.stateSince;
  const age = Math.max(0, now - Math.max(it.stateSince, it.until - overturn));
  const pop = still ? 0 : Math.max(0, 1 - age / ticksOf(.24));
  const rise = still ? 0 : Math.max(0, 1 - (it.until-now) / ticksOf(.32));
  const cycle = still ? 0 : age * 2*Math.PI / ticksOf(.46);
  const rock = .32*pop + (.055 + .19*rise)*Math.sin(cycle) - .28*rise;
  const turn = Math.sign(w)*rock, c = Math.cos(turn), s = Math.sin(turn);
  const px = left + w*(hip+320)/640;
  const py = y - h*(.06 + .2*Math.sin(Math.PI*pop) + .13*rise);
  const right = x + w/2;
  const height = h*(1 - .26*pop - .32*rise);
  const kick = .055*Math.sin(2*cycle);
  sink.part(key, px, py, w, -height, turn, tint, alpha, (hip+320)/640, rim/235, false,
    Math.min(seam, right), py-height, Math.max(seam, right), py,
    undefined, { from: -.27*height, to: -.63*height, dx: kick*w, dy: 0 });

  // Exposed ventral plates bridge the rear hip and the chest. They rock
  // with the shell, not with the kicking tips of the legs.
  const size = dread ? .77 : 1;
  for (let j = 0; j < 5; j++) {
    const u = (j-3)*.072*w*size, v = -height*size*(.27 - .018*(j-2)**2);
    const cx = px + c*u - s*v, cy = py + s*u + c*v;
    const r = height*size*(.13 - .013*(j-2)**2);
    const a = turn + Math.sign(w)*.11*(j-2);
    const d = Math.abs(w)*size*.052;
    sink.add('disc', cx, cy, d, r, a, INK, alpha);
    sink.add('disc', cx, cy, d*.82, r*.88, a, COAL, alpha);
    sink.add('disc', cx, cy, d*.57, r*.76, a, FIRE, alpha);
    sink.add('disc', cx, cy, d*.27, r*.59, a, HOT, alpha);
  }
  return true;
}

/** True replaces a helper body. The pop is additive to the ordinary live Landing. */
export function paintCinderHusk(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>): boolean {
  if (it.seen === 'spent' || it.line || it.edges) return false;
  const { x, y } = it;
  const still = (it.flags & FLAG.reduceMotion) !== 0;
  if (it.kind === 'enemy' && it.form === 'helper' && it.state === 'cinderHusk') {
    // BALANCE-feel PR15-3: the curled shell grows to 0.55 L across, not
    // the 2 L of its independent warning. Tucked plates expose hot seams.
    const r = .275 * (still ? 1 : .7 + .3 * it.t);
    sink.add('disc', x, y + r * .09, r, r * .88, 0, INK, 1);
    sink.add('disc', x, y, r * .97, r * .89, 0, INK, 1);
    const art = sink.part && frameInfo(scarab);
    if (sink.part && art?.w === 192 && art.h === 174 && !cutting(sink, x, y, r)) {
      // Keep only the tucked carapace. Narrow its crown and underside
      // around the same anchor to omit the smoke, head and walking legs.
      const sx = r * .018, sy = r * .024;
      for (const [half, top, bottom] of [[30, -30, -17], [45, -17, 17], [30, 17, 30]] as const) {
        sink.part(scarab, x, y, art.w*sx, art.h*sy, 0, 0xffffff, 1, 91/art.w, 94/art.h, false,
          x-half*sx, y+top*sy, x+half*sx, y+bottom*sy);
      }
      return true;
    }
    sink.add('disc', x, y, r * .81, r * .74, 0, FIRE, 1);
    for (const side of [-1, 1]) {
      const a = side * .38;
      sink.add('disc', x + side * r * .39, y - r * .09, r * .28, r * .55, a, COAL, 1);
      sink.add('disc', x + side * r * .36, y - r * .21, r * .14, r * .32, a, FIRE, 1);
    }
    sink.add('disc', x, y + r * .43, r * .49, r * .32, 0, INK, 1);
    sink.add('disc', x, y + r * .41, r * .31, r * .16, 0, FIRE, 1);
    sink.add('disc', x, y - r * .35, r * .105, r * .28, 0, HOT, 1);
    return true;
  }
  if (it.kind === 'hazard' && it.state === 'cinderCore' && it.form === 'tell') {
    // Split shell, not a second target. These are the same fragments
    // that fly apart on impact, gathered around the exposed ember.
    const r = .275 * (still ? 1 : .7 + .3 * it.t);
    sink.add('disc', x, y, r, r * .88, 0, INK, 1);
    sink.add('disc', x, y, r * .8, r * .7, 0, FIRE, 1);
    sink.add('disc', x, y, r * .48, r * .42, 0, HOT, 1);
    const art = sink.part && frameInfo(scarab);
    for (let j = 0; j < 6; j++) {
      const a = j * Math.PI / 3 + .2;
      const px = x + r * Math.cos(a), py = y + r * .88 * Math.sin(a);
      sink.add('diamond', px, py, r * .72, r * .52, a, INK, 1);
      if (sink.part && art?.w === 192 && art.h === 174 && !cutting(sink, px, py, .26*r)) {
        // The helper is gone. Show separate chips of the same shell,
        // never another intact body over the armed ember.
        const scale = .012*r;
        sink.part(scarab, px, py, art.w*scale, art.h*scale, a, 0xffffff, 1,
          (j % 2 ? 80 : 107)/art.w, 94/art.h, false,
          px-12*scale, py-9*scale, px+12*scale, py+9*scale);
      } else {
        sink.add('diamond', px, py, r * .45, r * .29, a, COAL, 1);
      }
    }
    return false;
  }
  if (it.kind !== 'hazard' || it.state !== 'cinderBurst' || it.form !== 'live' ||
      it.liveAt === undefined || it.endAt === undefined) return false;
  const now = sink.now ?? it.liveAt;
  if (now < it.liveAt || now >= it.endAt) return false;
  const p = still ? .5 : (now - it.liveAt) / (it.endAt - it.liveAt);
  const art = sink.part && frameInfo(scarab);
  // The shell splits apart; no additional filled disk or expanding warning.
  for (let j = 0; j < 6; j++) {
    const a = j * Math.PI / 3 + .2;
    const d = it.size * (.26 + .37 * p) * (j % 2 ? .76 : 1);
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    const size = it.size * (.24 - .11 * p);
    sink.add('diamond', px, py, size, size * .68, a, INK, 1);
    if (sink.part && art?.w === 192 && art.h === 174 && !cutting(sink, px, py, size/2)) {
      // Continue the six cracked shell chips from the lit core. The
      // cropped patch stays inside the old diamond's dark silhouette.
      const scale = size / 52;
      sink.part(scarab, px, py, art.w*scale, art.h*scale, a, 0xffffff, 1,
        (j % 2 ? 80 : 107)/art.w, 94/art.h, false,
        px-12*scale, py-9*scale, px+12*scale, py+9*scale);
      continue;
    }
    sink.add('diamond', px, py, size * .7, size * .4, a, j % 2 ? FIRE : HOT, 1);
  }
  return false;
}
