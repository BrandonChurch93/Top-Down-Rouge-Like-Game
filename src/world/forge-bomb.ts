import type { WorldItem, WorldSink } from '../contracts/world';
import { kitCardNumber, settingNumber } from '../data/index';
import { bombardierOwn } from '../sim/boss/bombardier';
import { ticksOf } from '../sim/contract/ticks';
import { cannonMuzzle } from './bodies/release-la6';
import { CROSSFIRE_KEY } from '../sim/boss/bombardier-la6';
import type { State } from '../sim/contract/index';
import { KEGS, kegLobAt } from './effects/kegs';
import { frameInfo } from './sheets/pack';

type Bomb = Pick<WorldItem, 'look' | 'form' | 'id' | 'x' | 'y' | 'x2' | 'y2' | 't' | 'size' | 'angle' | 'flown' | 'stateSince' | 'until'> & { readonly kind: string };
const ink = 0x100e12, orange = 0xff7920, core = 0xffedac;
const wardens = 'field-la6/enemy_la6_twin_forge_wardens_';

// EN26, 320×247 packed cuts. Trace each row between its two painted
// edges and map it onto the prop, excluding the bearer and hammer haft.
function metal(rows: readonly [number, number, number, number, number][]) {
  const points = [];
  for (const [left, right, y, inset, depth] of rows) {
    const v = y / 247;
    points.push({ u: left/320, v, du: inset - left/320, dv: depth - v },
      { u: right/320, v, du: 1 - inset - right/320, dv: depth - v });
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 2, points } };
}

// The Cannon Warden's brass-bound chest grate keeps its three hot slots.
const grate = metal([
  [161, 185, 108, .31, 0], [155, 193, 112, .12, .13],
  [151, 193, 121, 0, .46], [150, 188, 130, .09, .79],
  [157, 180, 135, .27, .96], [164, 174, 136, .41, 1],
]);
const billet = metal([
  [242, 270, 133, .17, 0], [236, 286, 149, 0, .18],
  [225, 277, 201, 0, .85], [239, 271, 213, .15, 1],
]);

// The molten seam across the hammer's front bevel, from the upper
// flare to the lower lip. Keep the iron crust on both sides of the jet.
const slag = metal([
  [256, 264, 146, .42, 0], [249, 268, 154, .14, .2],
  [244, 266, 177, 0, .54], [243, 260, 194, .16, .83],
  [247, 256, 204, .38, 1],
]);

function shell(sink: WorldSink, x: number, y: number, r: number, a: number) {
  sink.picture(wardens + 'cannon', x, y, 2*r, 2*r, a, 0xffffff, 1, .5, .5, false, 0, grate);
}

function furnace(sink: WorldSink, x: number, y: number, r: number, t: number, lit?: number) {
  sink.add('disc', x, y, 1.14*r, .39*r, 0, ink, .66);
  if (lit === undefined) {
    // The split remains at the marked foot while its molten throat opens.
    sink.picture('floor-la6/fissure', x, y, 2.16*r, .94*r, 0, 0xffffff, 1, .5, .6);
    sink.picture(wardens + 'cannon', x, y - .14*r, 1.28*r, (.32 + .27*t)*r, 0,
      0xffffff, 1, .5, .5, false, 0, grate);
    return;
  }
  // The Citadel's three-legged iron brazier, not a loot barrel. Fit the
  // hot grate inside the bowl; keep the count visible across the apron.
  sink.picture('props-la6/small', x, y, 2*r, 1.83*r, 0, 0xffffff, 1, .5, 1);
  sink.picture(wardens + 'cannon', x, y - 1.28*r, 1.39*r, (.4 + .14*t)*r, 0,
    0xffffff, 1, .5, .5, false, 0, grate);
  for (let i = 0; i < 3; i++) {
    const px = x + (i - 1)*.44*r;
    sink.add('box', px, y - .62*r, .36*r, .55*r, 0, ink, 1);
    if (i >= 3 - lit) sink.add('box', px, y - .62*r, .21*r, .39*r, 0, core, 1);
  }
}

export function forgeBomb(state: State, it: Bomb, sink: WorldSink): boolean {
  const fight = state.boss;
  if (it.kind !== 'burst' || fight?.stage !== 'fight' || !fight.own[CROSSFIRE_KEY] || it.size <= 0) return false;
  const { x, y, size, angle, look } = it;
  const still = state.options?.reduceMotion;
  const t = Math.min(1, Math.max(0, it.t));
  if (look === 'keg_lob' && it.form !== 'shadow') {
    const first = bombardierOwn(fight).lob.began;
    const lock = it.stateSince ?? first;
    const phase = (lock - first) / Math.max(1, (it.until ?? lock) - lock);
    const { dx, up } = cannonMuzzle(x < it.x2 ? -1 : 1, phase, !!still);
    const at = kegLobAt({ id: it.id, from: { x: it.x2, y: it.y2, up }, to: { x, y }, ringL: size, share: t });
    shell(sink, at.x + dx*(1-t), at.y, size*.22*at.scale, still ? 0 : at.rot);
  } else if (look === 'keg_roll') {
    // The scene gives the leading edge and lane half-width. Tumble the
    // square billet inside that width, without rotating its flight path.
    // The live band is clipped at Hammer's front foot until it has
    // travelled its full depth. At rest the billet sits on that same root.
    const back = Math.min(it.flown ?? 0, settingNumber('boss_leading_edge_L')) / 2;
    const cx = x - Math.cos(angle)*back, gy = y - Math.sin(angle)*back;
    const cy = gy - 2*size*KEGS.rollLift;
    const a = angle + (still ? 0 : (it.flown ?? 0)/size);
    sink.add('disc', cx, gy, size, size*.4, 0, ink, .55);
    sink.picture(wardens + 'hammer', cx, cy, 1.16*size, 1.6*size, a - Math.PI/2,
      0xffffff, 1, .5, .5, false, 0, billet);
  } else if (look === 'keg_set') {
    furnace(sink, x, y, size*.28, t);
  } else if (look === 'great_barrel') {
    // The extra first-loop tell precedes the first fuse. Count backwards
    // from impact like the rim, rather than dividing that longer tell by three.
    const each = ticksOf(kitCardNumber('Bo4', 'Tell', 'time_s'));
    const left = it.until === undefined ? (1-t)*3*each : it.until - (sink.now ?? state.clock.tick);
    furnace(sink, x, y, size*.22, t, Math.ceil(left / each));
  } else if (look === 'keg_blast' || look === 'great_burst') {
    if (t === 1) return true;
    // The scene retains only the locked radius after hazard retirement.
    // Bo3's four vents throw slag vertically; other shells split radially.
    const vent = look === 'keg_blast' && size === kitCardNumber('Bo3', 'Tell', 'radius_L');
    const face = vent ? frameInfo(wardens + 'hammer') : undefined;
    const travel = still ? .56 : Math.sqrt(t);
    for (let i = 0; i < 8; i++) {
      const a = (i + (it.id % 7)/7)*Math.PI/4;
      const d = size*(.11 + .61*travel);
      const px = x + Math.cos(a)*d*(vent ? .38 : 1);
      const py = y + (vent ? -d*(.5 + (i%3)*.37) : Math.sin(a)*d);
      const tilt = vent ? -Math.PI/2 + .24*Math.cos(a) : a;
      const len = size*(vent ? .53 : .32);
      if (face?.w === 320 && face.h === 247) {
        sink.picture(wardens + 'hammer', px, py, size*.14, len, tilt + Math.PI/2,
          0xffffff, 1-t, .5, .5, false, 0, slag);
        continue;
      }
      sink.add('diamond', px, py, len, size*.15, tilt, ink, 1-t);
      sink.add('diamond', px, py, len*.8, size*.09, tilt, i%3 ? orange : core, 1-t);
    }
  } else return false;
  return true;
}
