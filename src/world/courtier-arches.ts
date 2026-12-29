import type { WorldPainter } from '../contracts/world';
import { buildData, buildModules, ticksOf } from '../sim/index';
import type { BossFight, Ctx, State } from '../sim/contract/index';
import { archesOf, FOLLOW_KEY } from '../sim/boss/marksman-la7';
import { frameInfo } from './sheets/pack';

export const COURTIER_ARCHES_LOOK = 'courtierArches';

// archesOf needs the actual rider.carryFree and field geometry to find a
// legal hoofprint near the wall. Never create a run, replay RNG or carry the
// rider from a picture. This read context deliberately rejects writes.
let reader: Ctx | undefined;
function readOnly(): Ctx {
  const reject = (): never => { throw new Error('Courtier arch preview must be read-only'); };
  return reader ??= {
    data: buildData(), modules: buildModules(), ticks: ticksOf,
    emit: reject, draw: reject, stream: reject, checkpoint: reject,
  };
}

export function courtierArchesOf(state: State, fight: BossFight) {
  if (fight.stage !== 'fight' || !fight.own[FOLLOW_KEY]) return null;
  const body = state.enemies.find(e => e.id === fight.enemyId);
  if (!body || body.gone || body.hp <= 0) return null;
  const ctx = readOnly();
  const arch = archesOf(state, ctx, fight, body);
  if (!arch) return null;
  const { near, far, exit, until } = arch;
  const duration = arch.state === 'stands' ? ctx.data.number('courtier.arch_open_s')
    : arch.state === 'wilts' ? ctx.data.number('courtier.arch_wilt_s')
    : arch.state === 'passes' ? ctx.data.number('courtier.arch_pass_s') : 0;
  return {
    look: COURTIER_ARCHES_LOOK, x: near.x, y: near.y, x2: far.x, y2: far.y,
    size: ctx.data.number('courtier.arch_mouth_L'), state: arch.state, until,
    t: duration ? Math.min(1, Math.max(0, (until - state.clock.tick) / ctx.ticks(duration))) : 1,
    path: exit ? [exit] : [],
  };
}

const INK = 0x14131c;
const SILVER = 0xd6e5df;
const VINE = 0x647446;

/** Neutral floor layer. The two feet straddle the mouth, never the hoof.
 * Only a standing arch offers passage; a spent one folds to the ground. */
export const courtierArches: WorldPainter = (it, sink) => {
  if (it.kind !== 'warning' || it.look !== COURTIER_ARCHES_LOOK || it.line || it.edges || !(it.size > 0)) return;
  const wilt = it.state === 'wilts';
  const alpha = wilt ? it.t : 1;
  const r = it.size;
  const hoof = it.path?.[0];
  const open = it.state === 'stands' && !!hoof && it.t > 0;
  const braid = 'walls-la7/braid';
  const woven = frameInfo(braid);
  const stroke = (x: number, y: number, u: number, v: number, width: number, colour: number) => {
    const length = Math.hypot(u-x, v-y);
    const a = Math.atan2(v-y, u-x);
    for (const edge of [true, false]) {
      const w = width + (edge ? .055*r : 0);
      sink.add('box', (x+u)/2, (y+v)/2, length+w*.38, w, a, edge ? INK : colour, alpha);
    }
  };
  if (it.form === 'hoof') {
    // Before entry this follows the Courtier; in transit it is the fixed
    // destination of the accepted carry. Never invent a blocked landing.
    if (!hoof || wilt) return;
    const a = Math.atan2(it.y2-it.y, it.x2-it.x);
    for (let i = -5; i < 5; i++) {
      const u = a + i*Math.PI/7, v = u + Math.PI/7;
      stroke(hoof.x+.34*r*Math.cos(u), hoof.y+.34*r*Math.sin(u),
        hoof.x+.34*r*Math.cos(v), hoof.y+.34*r*Math.sin(v), .105*r, SILVER);
    }
    return;
  }
  if (open || it.state === 'passes') {
    // A single slack thread, not a hazard lane or a promise of arrival here.
    let x = it.x, y = it.y-r;
    for (let i = 1; i <= 6; i++) {
      const t = i/6;
      const u = it.x + (it.x2-it.x)*t;
      const v = it.y + (it.y2-it.y)*t - r + 1.6*r*t*(1-t);
      stroke(x,y,u,v,.043*r,SILVER);
      x = u; y = v;
    }
  }
  for (const near of [false, true]) {
    const x = near ? it.x : it.x2, y = near ? it.y : it.y2;
    const height = (wilt ? it.t : 1) * r;
    const tint = near ? VINE : SILVER;
    const width = (near ? .14 : .06)*r;
    for (const sign of [-1, 1]) {
      let u = x + sign*r, v = y;
      if (near && woven) {
        // Fold the two jambs and the crown with the mouth. No timber
        // across the rider's route, and no vines on the silver exit.
        for (let i = 0; i <= 2; i++) {
          const a = i * Math.PI / 4;
          const px = x + sign*r*Math.cos(a), py = y-height*(1+Math.sin(a));
          const length = Math.hypot(px-u, py-v);
          if (length > 0) sink.picture(braid, (u+px)/2, (v+py)/2, length+.14*r, sign*.26*r,
            Math.atan2(py-v, px-u), open ? 0xffffff : 0xb0b593, alpha, .5, .5);
          u = px; v = py;
        }
        u = x + sign*r;
      }
      if (!near || !woven) stroke(u,v,u,y-height,width,tint);
      v = y-height;
      for (let i = 1; i <= 6; i++) {
        const a = Math.PI*i/12;
        const px = x + sign*r*Math.cos(a), py = y-height*(1+Math.sin(a));
        if (!near || !woven) stroke(u,v,px,py,width,tint);
        if (near && (i === 1 || i === 4)) {
          sink.add('tri', px+sign*.16*r, py, .43*r, .23*r, -Math.PI/2+sign*.88, INK, alpha);
          sink.add('tri', px+sign*.16*r, py, .32*r, .14*r, -Math.PI/2+sign*.88, 0x9bac68, alpha);
          if (open) {
            const bud = r*(.09+.075*it.t);
            sink.add('disc', px, py, bud+.04*r, bud+.04*r, 0, INK, 1);
            sink.add('diamond', px, py, 2*bud, 2.5*bud, a, SILVER, 1);
          }
        }
        u = px; v = py;
      }
    }
  }
};
