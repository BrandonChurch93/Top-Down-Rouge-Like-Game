import type { WorldPainter, WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import type { PictureSink } from '../scenes/level/table';
import { unitOf } from '../sim/boss/role';
import { runnerOwn } from '../sim/boss/runner';
import { PIN_THE_SHADOW_KEY, shadowOwn } from '../sim/boss/runner-la7';
import type { BossFight, State } from '../sim/contract/index';
import { frameInfo } from './sheets/pack';

export const PIN_SHADOW_LOOK = 'pinShadow';

// The scene has no simulation Ctx. Read the same named lengths and heading as
// runner-la7.shadowOf, using the actual tick position, not the facing sprite.
// A pinned stretch survives through the opening; only the runner ends it.
export function pinShadowOf(state: State, fight: BossFight) {
  if (fight.stage !== 'fight' || !fight.own[PIN_THE_SHADOW_KEY] || !shadowOwn(fight).stretch) return null;
  const role = runnerOwn(fight);
  if (!role || role.leaving || !Number.isFinite(role.head)) return null;
  const body = state.enemies.find(e => e.id === fight.enemyId);
  if (!body || body.gone || body.hp <= 0) return null;
  const back = unitOf(role.head + Math.PI);
  const size = settingNumber('horsethief.shadow_head_L') / 2;
  const mid = settingNumber('horsethief.shadow_length_L') - size;
  return {
    look: PIN_SHADOW_LOOK, size, t: shadowOwn(fight).pinned ? 1 : 0,
    picture: role.strong ? 2 : 1,
    x: body.pos.x + back.x * mid, y: body.pos.y + back.y * mid,
    x2: body.pos.x, y2: body.pos.y,
  };
}

const PLUM = 0x352636;
const CHARCOAL = 0x190f20;
const SILVER = 0xe1e7df;
const hob = 'field-la7/enemy_la7_hob_horse_thief';
const dread = 'field-la7-dread/enemy_la7_hob_horse_thief';

/** Neutral floor, below bodies and marks. Local +x points away from the horse.
 * The head fills the last head-length of the shadow; the ear tips and flecks
 * sit to either side, never replacing the centre with a ring or a hazard. */
export const pinShadow: WorldPainter = (it, sink: WorldSink & Pick<PictureSink, 'part'>) => {
  if (it.kind !== 'warning' || it.look !== PIN_SHADOW_LOOK || it.edges || it.line) return;
  const dx = it.x - it.x2, dy = it.y - it.y2;
  const len = Math.hypot(dx, dy), r = it.size;
  if (!(len > r && r > 0 && Number.isFinite(len))) return;
  const ux = dx / len, uy = dy / len, turn = Math.atan2(dy, dx);
  const x = (a: number, b: number) => it.x + r * (a * ux - b * uy);
  const y = (a: number, b: number) => it.y + r * (a * uy + b * ux);
  // A wet, tapered body and the two shoulders of the rider's coat.
  const span = len - .55 * r;
  sink.add('disc', it.x2 + dx * .37, it.y2 + dy * .37, span * .6, .57*r, turn, PLUM, .82);
  sink.add('disc', x(-1.32,0), y(-1.32,0), .85*r, .76*r, turn, PLUM, .94);
  const key = it.picture === 2 ? dread : hob;
  const art = sink.part && frameInfo(key);
  const painted = art && art.w === 320 && art.h === 290;
  if (painted && sink.part) {
    // Mane, pointed ear and face only. Mirror the profile rather than
    // turning it upside down on the return pass. The nose points away
    // from the horse and the silver binding stays on the actual head.
    const facing = dx < 0 ? -1 : 1;
    sink.part(key, it.x, it.y, facing*art.w*r/24, art.h*r/21,
      Math.atan2(facing*dy, facing*dx), 0x684b73, 1, 156/art.w, 17.5/art.h, false,
      it.x-r, it.y-r*16.5/21, it.x+r, it.y+r*16.5/21);
  } else {
    sink.add('disc', it.x, it.y, r, .8*r, turn, CHARCOAL, .98);
  }
  for (const side of [-1, 1]) {
    const ear = turn + side * 1.19;
    if (!painted) {
      sink.add('tri', x(.1,.95*side), y(.1,.95*side), 1.06*r, .58*r, ear, CHARCOAL, 1);
      sink.add('tri', x(.16,.95*side), y(.16,.95*side), .57*r, .13*r, ear, PLUM, 1);
    }
    if (it.t === 1) {
      // The shadow still stretches during the opening, but its head
      // cannot be caught twice. Bind the two glints at the pin point.
      const tie = turn + side * .78;
      sink.add('diamond', it.x, it.y, 1.43*r, .4*r, tie, CHARCOAL, 1);
      sink.add('diamond', it.x, it.y, 1.23*r, .24*r, tie, SILVER, 1);
    } else {
      const edge = painted ? .89 : 1.33;
      sink.add('diamond', x(.37,edge*side), y(.37,edge*side), .46*r, .21*r, ear, SILVER, 1);
    }
  }
  if (it.t === 1) sink.add('diamond', it.x, it.y, .42*r, .42*r, turn, SILVER, 1);
  else sink.add('diamond', x(.96,-.12), y(.96,-.12), .46*r, .21*r, turn + Math.PI/2, SILVER, 1);
};
