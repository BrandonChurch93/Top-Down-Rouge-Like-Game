import type { PictureBend, WorldItem, WorldSink } from '../contracts/world';
import { bendWeight } from '../scenes/level/bend';
import { kitCardNumber } from '../data/index';
import type { PictureSink } from '../scenes/level/table';
import type { BossFight, State } from '../sim/contract';
import { stepHz } from '../sim/contract/ticks';
import { bombardierOwn } from '../sim/boss/bombardier';
import { chainOf, snagOwn, SNAG_KEY } from '../sim/boss/bombardier-la8';
import { censerCentre, haulChain } from './effects/haulchain';
import { FLAG } from './sheets/words';

const BEARER = 'enemy_la8_smoke_chain_bearer';
const links = haulChain();

// Hold only the caught length through the first pitch. The spent lane
// stays gone and the free rider cannot drag the line sideways.
export function caughtChainOf(state: State, now: number) {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.open || !fight.own[SNAG_KEY]) return null;
  const { snagged, snagAt } = snagOwn(fight);
  if (snagAt === undefined || now < snagged || now - snagged >= .18 * stepHz()) return null;
  const body = state.enemies.find(e => e.id === fight.enemyId && !e.gone);
  if (!body) return null;
  const { x0, y0, x1, y1 } = bombardierOwn(fight).roll;
  return { id: body.id, x: x0 + (x1 - x0) * snagAt, y: y0 + (y1 - y0) * snagAt,
    x2: x0, y2: y0, half: kitCardNumber('Bo2', 'Tell', 'wide_L') / 2 };
}

// The Bearer can step away during refill. Keep the floor run fixed and
// take just the last links to the grounded censer on both 198 x 320 cuts.
export function snagLink(root: { x: number; y: number }, sink: WorldSink,
  x: number, y: number, w: number, h: number, rot: number): void {
  const u = (138 / 198 - .5) * w, v = (282 / 320 - 1) * h;
  links({ ...root, x2: x + u*Math.cos(rot) - v*Math.sin(rot),
    y2: y + u*Math.sin(rot) + v*Math.cos(rot) }, sink);
}

// A hit spends the once-only hazard, not the pull. Follow the surviving
// travel clock without restoring its danger paint. A snag or revive clears it.
export function spentHaulOf(state: State, now: number, alpha: number) {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.own[SNAG_KEY]) return null;
  const haul = snagOwn(fight).haul;
  if (!haul || haul.id < 0 || now < haul.liveAt || now >= haul.endAt ||
      state.hazards.some(h => h.id === haul.id && h.phase !== 'spent')) return null;
  const travel = bombardierOwn(fight).ground.find(g => g.id === haul.id)?.travel;
  if (!travel || !state.enemies.some(e => e.id === fight.enemyId && !e.gone)) return null;
  const t = (now + alpha - haul.liveAt) / (haul.endAt - haul.liveAt);
  const dx = haul.x0 - haul.x1, dy = haul.y0 - haul.y1;
  return { id: haul.id, x: haul.x1 + dx * t, y: haul.y1 + dy * t, x2: haul.x0, y2: haul.y0,
    half: travel.wideL / 2, heading: Math.atan2(dy, dx), flown: haul.length * t,
    from: haul.liveAt, until: haul.endAt };
}

// The lane retires one tick before the haul. Its scheduled end alone
// doesn't prove a landing: an interrupt clears the fuse but keeps the clock.
export function censerImpactOf(fight: BossFight | null, now: number) {
  if (fight?.stage !== 'fight' || fight.own[SNAG_KEY] === undefined) return null;
  const { roll, blasts } = bombardierOwn(fight);
  if (now !== roll.endAt || !(roll.length > 0)) return null;
  const hit = blasts.find(b => b.attack === 'roll' && b.lit && b.liveAt <= now && now < b.endAt);
  return hit ? { id: hit.id, x: hit.x, y: hit.y, half: kitCardNumber('Bo2', 'Tell', 'wide_L') / 2,
    heading: Math.atan2(roll.y0 - roll.y1, roll.x0 - roll.x1) } : null;
}

export function chainSnagOf(fight: BossFight | null, now: number) {
  if (fight?.stage !== 'fight' || fight.own[SNAG_KEY] === undefined) return null;
  const { roll, strong } = bombardierOwn(fight);
  const haul = chainOf(fight);
  const out = roll.length > 0 && now >= roll.liveAt && now <= roll.endAt &&
    (roll.id >= 0 || censerImpactOf(fight, now) !== null);
  if (!out && !haul) return null;
  const root = haul ?? roll;
  return { x2: root.x0, y2: root.y0, picture: strong ? 2 : 1,
    form: out ? 'censer-out' : 'censer-haul' } as const;
}

// The normal and Dread tell cuts have the same 198 x 320 canvas. Their
// censer sits alone above the hand in the top right, clear of the hood.
function tell(dread: boolean): string {
  return (dread ? 'field-la8-dread/' : 'field-la8/') + BEARER + '_tell';
}

type CutSink = WorldSink & Pick<PictureSink, 'part'>;

// Both the thrown and carried bowls leave the same bare fist on the tell cut.
function bareFist(sink: CutSink, key: string, x: number, y: number, w: number, h: number,
  rot: number, tint: number, alpha: number, bend?: PictureBend) {
  const split = x + w * (132 / 198 - 0.5);
  const top = y + h * (96 / 320 - 1);
  const left = x - w / 2, right = x + w / 2;
  sink.part!(key, x, y, w, h, rot, tint, alpha, 0.5, 1, false,
    Math.min(left, split), y - h, Math.max(left, split), y, undefined, bend);
  sink.part!(key, x, y, w, h, rot, tint, alpha, 0.5, 1, false,
    Math.min(split, right), top, Math.max(split, right), y, undefined, bend);
  const u = w * (157 / 198 - .5), v = h * (106 / 320 - 1);
  const k = bend ? bendWeight(bend, v) : 0;
  return { x: x + u*Math.cos(rot) - v*Math.sin(rot) + k*(bend?.dx ?? 0),
    y: y + u*Math.sin(rot) + v*Math.cos(rot) + k*(bend?.dy ?? 0) };
}

/** Lattice swings on the four fuse ticks of jarsOfTell, not the rider bearing.
 * The ground coals already occupy all four rings; the swing is not a fifth mark. */
export function latticeSwing(it: WorldItem, sink: CutSink, key: string, x: number, y: number,
  w: number, h: number, rot: number, tint: number, alpha: number, bend?: PictureBend): boolean {
  if (it.look !== BEARER || it.card !== 'Bo3' || it.state !== 'tell' || !key.endsWith('_tell') ||
      !sink.part || it.flags & FLAG.reduceMotion || sink.now === undefined ||
      it.stateSince === undefined || it.until === undefined || sink.now < it.stateSince || sink.now >= it.until) return false;
  const span = it.until - it.stateSince, age = sink.now - it.stateSince;
  const beat = Math.ceil(4*(Math.floor(age)+1)/span)-1;
  const from = Math.floor(beat*span/4), to = Math.floor((beat+1)*span/4);
  const t = (age-from)/(to-from);
  const p = Math.max(0, (t-.24)/.76);
  const swing = p*p*(3-2*p);
  const angle = (beat-1 + swing)*Math.PI/2;
  // Wind back in above the hand as the hood bows. Only the grip mirrors.
  const grip = bareFist(sink, key, x, y, w, h, rot, tint, alpha, bend);
  const length = h*(.33 - (beat === 3 ? .13*swing : 0));
  const cx = grip.x + length*Math.cos(angle), cy = grip.y + length*Math.sin(angle);
  links({ x: cx, y: cy, x2: grip.x, y2: grip.y }, sink);
  const scale = h/320;
  sink.part(key, cx, cy, 198*scale, h, angle+Math.PI/2, tint, alpha,
    165/198, 40/320, false, cx-33*scale, cy-34*scale, cx+33*scale, cy+31*scale);
  return true;
}

// Use the same signed field transform for both halves; the robe and feet
// stay on their normal anchors. The opening has its own grounded censer.
export function unburdened(item: WorldItem, sink: CutSink, x: number, y: number,
  w: number, h: number, rot: number, tint: number, alpha: number): boolean {
  if (item.look !== BEARER || item.deadAt !== undefined || !('censerOut' in item && item.censerOut) || !sink.part) return false;
  const key = tell(item.picture === 2);
  // Brace only while crossing can cancel the haul. Bend both pieces above
  // the planted hem; the wrist and the top of the chain move together.
  const refill = item.snagWindow;
  const pull = refill === undefined ? 0 : item.flags & FLAG.reduceMotion ? 1 :
    1 - .72 * Math.max(0, 1 - 2 * refill) ** 2;
  const bend = pull ? { from: -.12*h, to: -.6*h, dx: -.16*w*pull, dy: -.025*h*pull } : undefined;
  // The chain runs into the fist at row 96; remove the loose length too.
  const grip = bareFist(sink, key, x, y, w, h, rot, tint, alpha, bend);
  // The fist can move during rest. Lift only the end above the locked
  // floor run; bronze catches distinguish it from the dark snag line.
  if (Number.isFinite(item.x2) && Number.isFinite(item.y2)) {
    links({ ...grip, x2: item.x2, y2: item.y2 }, sink);
    if (bend) {
      // Wind the same blackened links across the gold cuff, behind the fist.
      const cuff = (px: number, py: number) => ({
        x: grip.x + px*w/198*Math.cos(rot) - py*h/320*Math.sin(rot),
        y: grip.y + px*w/198*Math.sin(rot) + py*h/320*Math.cos(rot),
      });
      for (const offset of [0, 7, 14]) {
        const end = cuff(-4 - offset, 13 + offset*.4);
        links({ ...cuff(-13 - offset, -8 + offset*.4), x2: end.x, y2: end.y }, sink);
      }
    }
    const dx = item.x2 - grip.x, dy = item.y2 - grip.y;
    const count = Math.ceil(Math.hypot(dx, dy) / .14);
    for (let k = 0; k < count; k++) {
      const t = (k + .5) / count;
      sink.add('box', grip.x + dx*t, grip.y + dy*t, .062, .016, Math.atan2(dy, dx), 0xbf8a45, alpha);
    }
  }
  return true;
}

// The scene supplies the actual interpolated leading point, including the
// stationary refill and the single impact tick. The existing floor painter
// already lays the haul links; the outgoing bowl alone needs its tether.
export function snagCenser(it: WorldItem, sink: CutSink): boolean {
  if (it.look !== 'keg_roll' || (it.form !== 'censer-out' && it.form !== 'censer-haul')) return false;
  if (!sink.part || !(it.size > 0)) return false;
  const { x, y, scale } = censerCentre(it, it.form === 'censer-haul');
  if (it.form === 'censer-out') links({ x, y, x2: it.x2, y2: it.y2 }, sink);
  const turn = it.flags & FLAG.reduceMotion ? 0 : (it.flown ?? 0) / (25 * scale) * (Math.cos(it.angle) < 0 ? -1 : 1);
  // Keep the coal trail inside the outgoing leading band. No sparks
  // on the burst, the safe refill or the return.
  if (it.form === 'censer-out' && (it.flown ?? 0) > .36 && !(it.flags & FLAG.reduceMotion)) {
    const c = Math.cos(it.angle), s = Math.sin(it.angle);
    for (let i = 0; i < 6; i++) {
      const t = ((it.flown ?? 0) * 2 + i / 6) % 1;
      const back = .31 + .55*t, side = (i % 2 ? 1 : -1) * (.07 + .18*t);
      if (back > (it.flown ?? 0)) continue;
      sink.add('diamond', it.x - back*c - side*s, it.y - back*s + side*c, .16*(1-t), .045,
        it.angle, i % 2 ? 0xffb13b : 0xffeb91, 1-t);
    }
  }
  sink.add('disc', x, y + 19 * scale, 24 * scale, 8 * scale, 0, 0x201817, 0.35);
  sink.part(tell(it.picture === 2), x, y, 198 * scale, 320 * scale, turn, 0xffffff, 1,
    165 / 198, 40 / 320, false, x - 33 * scale, y - 34 * scale, x + 33 * scale, y + 31 * scale);
  return true;
}
