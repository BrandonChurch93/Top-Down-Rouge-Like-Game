import type { WorldPainter, WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { settingNumber } from '../data/settings';
import type { State } from '../sim/contract/index';
import type { WarlordOwn } from '../sim/boss/warlord';
import type { ClapperOwn } from '../sim/boss/warlord-la3';
import { NEUTRAL, REDUCE_MOTION_BIT } from './marks/numbers';
import { frameInfo } from './sheets/pack';

interface Bell {
  look: string; form: string; facing: 1 | -1; flags: number;
  x2: number; y2: number; t: number;
}

/** The role only spawns the left clapper. Both stands belong on the floor,
 * even when no guard survived to make the next rotation possible. */
export function listBankBells(state: State, add: (id: number, x: number, y: number, size: number) => Bell,
  reduceMotion: boolean): void {
  const fight = state.boss;
  if (state.meta.level.land !== 3 || fight?.stage !== 'fight' || !fight.ring) return;
  const sign = fight.own['warlord.la3'] as ClapperOwn | undefined;
  const bag = fight.own['warlord'] as WarlordOwn | undefined;
  if (!sign || !bag) return;
  const part = state.enemies.find(e => e.id === bag.clapper && !e.gone);
  const { x, y, r } = fight.ring;
  const reach = part ? x - part.pos.x : r - settingNumber('bellcaptain.bank.inset_L');
  const beat = bag.inter?.name === 'Empty-Bank Clapper' && !sign.rung ? bag.inter : null;
  // A wiped crossing has no destination to point at. The promised clapper
  // window on the opposite shore still runs independently of the guards.
  const crossing = beat?.guardsTo && bag.guards.some(g =>
    state.enemies.some(e => e.id === g.id && !e.gone && e.hp > 0));
  const line = beat?.part === 'tell' ? beat.neutral.find(s => s.kind === 'capsule') : null;
  // Only the first toll reserves an approach circle. Show where to ride
  // during the toll, but keep the striker bronze until a hit can count.
  const approach = beat?.part === 'tell' ? beat.neutral.find(s => s.kind === 'circle') : null;
  const tick = state.clock.tick;
  const open = part?.targetable && !sign.rung && tick < sign.window;
  // The hit stays recorded to cancel the return toll. Do not replay it
  // when the Captain later opens at the end of his ordinary attack loop.
  const counter = fight.open && bag.phase === 'beat' && bag.inter?.part === 'stand';
  for (const side of [-1, 1] as const) {
    const bell = add(-2 * fight.enemyId - (side === 1 ? 1 : 0), x + side * reach, y,
      settingNumber('bellcaptain.clapper.radius_L'));
    bell.look = 'bank-bell';
    bell.facing = side;
    bell.form = 'idle';
    bell.flags = reduceMotion ? REDUCE_MOTION_BIT : 0;
    bell.t = 0;
    if (side === -1 && open) bell.form = 'open';
    else if (approach?.kind === 'circle' && Math.sign(approach.x - x) === side) bell.form = 'approach';
    else if (side === -1 && sign.rung && (tick < sign.window || counter)) {
      // Weapon contact closes the target before the Captain enters his
      // opening next tick. Start the twist now, not on the transfer clock.
      bell.form = 'rung';
      bell.t = counter ? (tick - bag.from) / Math.max(1, bag.until - bag.from) : 0;
    } else if (crossing && beat?.guardsTo && Math.sign(beat.guardsTo.x - x) === side) {
      bell.form = 'transfer';
      if (line?.kind === 'capsule') {
        bell.form = 'toll';
        bell.x2 = line.x0;
        bell.y2 = line.y0;
        bell.t = Math.min(1, Math.max(0, (tick - bag.from) / Math.max(1, bag.until - bag.from)));
      }
    }
  }
}

const ink = 0x151311, wet = 0x484438, bronze = 0x916740, brass = 0xc09961;
const plank = 'floor-la3/boards_0';
const bell = 'field-la3/enemy_la3_drowned_colossus_strike';

// Only a confirmed inside hit releases the striker. Kick toward the
// empty bank, rebound through plumb, then hang still before play resumes.
function recoil(t: number): number {
  if (t < .08) return .18 + .51 * Math.sin(t / .08 * Math.PI / 2);
  const rest = Math.min(1, (t - .08) / .62);
  return .69 * Math.cos(rest * 3 * Math.PI) * (1 - rest) ** 2;
}

export const paintBankBell: WorldPainter = (it, sink: WorldSink & Pick<PictureSink, 'part'>) => {
  const { x, y, size, form } = it;
  const chosen = form === 'toll' || form === 'transfer';
  const pale = form === 'open';
  if (form === 'toll') {
    const dx = x - it.x2, dy = y - it.y2;
    const length = Math.hypot(dx, dy);
    // On the first toll the Captain can stand one stride from the bell.
    // A straight dash falls behind its trestle. Bow the short neutral
    // route below both sets of feet, still ending at the chosen bank.
    const bow = length < 3 * size ? size : 0;
    const count = bow ? 4 : Math.floor(length / 0.45);
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const px = it.x2 + dx*t, py = it.y2 + dy*t + 4*bow*t*(1-t);
      const a = Math.atan2(dy + 4*bow*(1-2*t), dx);
      sink.add('box', px, py, .30, .095, a, NEUTRAL.outer, 1);
      sink.add('box', px, py, .24, .043, a, NEUTRAL.inner, 1);
    }
  }
  if (pale || form === 'approach') {
    const r = settingNumber('bellcaptain.clapper.range_L');
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8;
      sink.add('sector', x, y, r+.05, r+.05, angle, NEUTRAL.outer, 1, .135, (r-.05)/(r+.05));
      sink.add('sector', x, y, r+.022, r+.022, angle, NEUTRAL.inner, 1, pale ? .11 : .065, (r-.022)/(r+.022));
    }
  }

  // Splayed timber trestle. The approach circle and hanging striker share
  // the rules' target centre, not the centre of the bell's metal shell.
  const wood = sink.part && frameInfo(plank);
  function beam(u: number, v: number, length: number, width: number, angle: number, colour: number, timber = false) {
    sink.add('box', x+u*size, y+v*size, (length+.11)*size, (width+.11)*size, angle, ink, 1);
    if (timber && sink.part && wood && wood.w === 224 && wood.h === 123) {
      // One nailed board between the original black edges, not the bridge.
      const px = x+u*size, py = y+v*size, hw = width*size/2, hh = length*size/2;
      sink.part(plank, px, py, wood.w*hw/12, wood.h*hh/52, angle-Math.PI/2,
        0xffffff, 1, 113/wood.w, 58/wood.h, false, px-hw, py-hh, px+hw, py+hh);
      return;
    }
    sink.add('box', x+u*size, y+v*size, length*size, width*size, angle, colour, 1);
  }
  sink.add('disc', x, y+.32*size, 1.13*size, .19*size, 0, ink, .44);
  for (const side of [-1, 1]) {
    beam(.81*side, -.56, 1.76, .17, Math.PI/2 - side*.14, wet, true);
    beam(.92*side, .29, .38, .14, 0, bronze);
  }
  beam(0, -1.42, 1.93, .18, 0, bronze, true);
  const still = (it.flags & REDUCE_MOTION_BIT) !== 0;
  const rung = form === 'rung';
  const angle = chosen ? -it.facing * (form === 'toll' && !still ? .28 + .34*Math.sin(Math.PI*it.t) : .38)
    : rung ? -it.facing * (still ? .29 : recoil(it.t)) : 0;
  const dx = -Math.sin(angle), dy = Math.cos(angle);
  const u = (d: number) => dx*d;
  const v = (d: number) => dy*d - 1.37;
  const metal = chosen ? brass : bronze;
  const glint = rung && !still && it.t < .08;
  beam(u(.76), v(.76), 1.24, .08, angle+Math.PI/2, ink);
  const cx = x + size*u(1.37), cy = y+size*v(1.37);
  const art = sink.part && frameInfo(bell);
  if (sink.part && art && art.w === 281 && art.h === 320) {
    // Straighten the slant of the painted rim about its own clapper.
    // Keep the hit at the target centre until the blow kicks it aside.
    const scale = size/64;
    sink.part(bell, cx, cy, art.w*scale, art.h*scale, angle+.39,
      chosen ? 0xffffff : 0xffd79d, 1, 218/art.w, 267/art.h, false,
      cx-36*scale, cy-65*scale, cx+36*scale, cy+19*scale);
    if (pale || glint) {
      sink.add('disc', cx, cy, .235*size, .235*size, 0, ink, 1);
      sink.add('disc', cx, cy, .166*size, .166*size, 0, NEUTRAL.inner, 1);
    }
    return;
  }
  sink.add('disc', cx, cy, .235*size, .235*size, 0, ink, 1);
  sink.add('disc', cx, cy, .166*size, .166*size, 0, pale || glint ? NEUTRAL.inner : metal, 1);
  for (const [radius, colour] of [[.45, ink], [.38, metal]] as const) {
    sink.add('disc', x+size*u(.57), y+size*v(.57), size*radius, size*radius*1.23, angle, colour, 1);
  }
  beam(u(.79), v(.79), .82, .37, angle, metal);
  beam(u(.99), v(.99), 1.06, .13, angle, chosen || pale ? NEUTRAL.inner : brass);
  sink.add('disc', x+size*(u(.49)-.16), y+size*v(.49), .06*size, .16*size, angle, brass, 1);
};
