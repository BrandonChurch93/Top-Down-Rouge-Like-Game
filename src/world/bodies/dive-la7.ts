import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { frameInfo } from '../sheets/pack';
import { echoLandingTicks } from './echo-dive';
import { wingBeat } from './wing-clock';

const card = 'Dive, Flier';
const descent = ticksOf(behaviourAttackNumber(card, 'descent_s'));
const normal = 'field-la7/enemy_la7_gorget_moth';
const tough = 'field-la7-tough/enemy_la7_gorget_moth';

// A hit spends the disk before the marks painter sees it. The feet still
// land, so let their strike clock carry the flat dust through touchdown.
export function mothDust(item: WorldItem, sink: WorldSink, elapsed: number, duration: number): void {
  if (item.state !== 'strike' || elapsed < 0 || elapsed >= duration) return;
  const echo = item.form === 'elite' && item.card === 'Echo Dive, elite Flier';
  if (!echo && item.card !== card) return;
  const touchdown = echo ? duration - echoLandingTicks : descent;
  if (elapsed < touchdown) return;
  const t = (elapsed - touchdown) / (duration - touchdown);
  const spread = item.flags & FLAG.reduceMotion ? .5 : t;
  for (const side of [-1, 1]) {
    sink.picture('fx-steel/dust-1', item.x + side * (.45 + .14 * spread), item.y,
      side * .62, .25 - .08 * spread, -.09 * side, 0xffebc6, .96 * (1 - t * t), .5, .5);
  }
}

const ease = (v: number): number => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

export function diveBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.deadAt !== undefined || item.heldSince !== undefined ||
      item.pale !== undefined || item.glamour ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving) ||
      sink.now === undefined) return;
  if (!item.card && item.state === undefined) {
    if ((item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
        item.look !== 'enemy_la7_gorget_moth' || item.flags & FLAG.untargetable ||
        (key !== normal && key !== tough && key !== normal + '_stride' && key !== tough + '_stride')) return;
    // On both 192 x 121 paintings the raised wing joins the gorget at
    // row 66. The broad wing opens down to row 77, eyespot at row 44.
    const raised = key.endsWith('_stride');
    const { cycle, arrival } = wingBeat(item, sink.now);
    const beat = 6 * cycle;
    const lift = ease(beat), reach = ease(beat - 1), press = ease(beat - 2);
    const flex = ease(beat - 3), sweep = ease(beat - 4);
    // Hold high for the sixth beat before the near wing changes cut.
    const wingX = -.045 * lift + .074 * reach + .018 * press - .095 * flex + .048 * sweep;
    const wingY = -.112 * lift + .087 * reach + .151 * press - .065 * flex - .061 * sweep;
    // Hooks follow the shadow. Sweep through the edge, then bank the
    // skull over them into orbit without restarting the wing clock.
    const cross = ease(3 * arrival - .5), turn = ease(3 * arrival - 1.5);
    const orbit = ease(3 * arrival - 2);
    const u = w * (wingX - .119 * (1 - cross) + .074 * (cross - turn) - .033 * (turn - orbit));
    const v = h * (wingY + .093 * (1 - cross) - .055 * (cross - turn));
    return { from: (raised ? 66 - 121 : 77 - 121) * h / 121, to: (raised ? 18 - 121 : 44 - 121) * h / 121,
      dx: u * Math.cos(rot) - v * Math.sin(rot), dy: u * Math.sin(rot) + v * Math.cos(rot) };
  }
  if (item.card !== card || item.stateSince === undefined || item.until === undefined) return;
  // Only the Skylord calls Gorget Moths, not the Glade's ambushes.
  if (item.form !== 'regular' && !(item.form === 'helper' && item.look === 'enemy_la7_gorget_moth' &&
      'fieldRecruit' in item && item.fieldRecruit === true)) return;
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  const base = key.startsWith(tough) ? tough : normal;
  const p = t / span, face = Math.sign(w);
  if (key === normal && item.form === 'regular' && w && h &&
      (item.state === 'tell' || item.state === 'strike' ||
       (item.state === 'recover' && !frameInfo(normal + '_strike')))) {
    // The standing hooks curl to (150,117) and (169,106), far ahead
    // of the canvas centre. Bank about their midpoint, not the belly.
    const tell = item.state === 'tell', recover = item.state === 'recover';
    const load = tell ? ease(p*1.6) : recover ? 1-ease(p*1.7) : 1;
    if (!load) return;
    const drop = tell ? 0 : recover ? 1 : Math.min(1, t/descent)**2;
    const lift = .45*(1-drop);
    const wing = tell ? -.18*Math.sin(Math.PI*p) : recover ? 0 : .16*Math.sin(Math.PI*p);
    const c = Math.cos(rot), s = Math.sin(rot);
    const cols = [0, 54, 110, 130, 150, 169, 192];
    const points = [0, 44, 77, 95, 106, 117, 121].flatMap(row => cols.map(col => {
      const u = col/192, v = row/121;
      const claw = ease((col-130)/20)*ease((row-77)/29);
      const sole = col === 150 ? 117 : 106;
      const dx = (col-159.5)*w/192;
      const dy = h*(v-1 - lift + drop*claw*(121-sole)/121 + wing*ease((130-col)/76));
      return { u, v, du: load*((dx*c+dy*s)/w-(u-.5)), dv: load*((dy*c-dx*s)/h-(v-1)) };
    }));
    return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: cols.length, points } };
  }
  // The long near wing runs back from the skull. Bank its eyespot around
  // the claws, then tuck the claws up into the hovering pose. Regular
  // enemies don't get the boss's air pose in the scene.
  if (item.state === 'tell' && key === base + '_tell') {
    const raise = ease(p * 4), bank = ease((p - .25) * 3), set = ease((p - .58) * 5);
    const u = face * h * (-.07 * raise + .21 * bank - .24 * set);
    const v = h * (-.26 * raise - .13 * bank + .04 * set);
    return { from: (.12 + .75 * bank) * h, to: -.73 * h,
      dx: u * Math.cos(rot) - v * Math.sin(rot), dy: u * Math.sin(rot) + v * Math.cos(rot) };
  }
  if (item.state === 'strike' && key === base + '_strike') {
    if (t < descent) {
      // The sim already moves the shadow horizontally. Drop the hooks
      // first, then bring the trailing wing down onto the live tick.
      const drop = Math.min(1, t / descent) ** 2;
      return { from: (.87 - .9 * drop) * h, to: -.73 * h,
        dx: face * h * (-.1 + .28 * drop), dy: h * (-.35 + .35 * drop) };
    }
    const sweep = ease((t - descent) / (span - descent));
    return { from: -.06 * h, to: -.7 * h, dx: face * h * (.18 - .24 * sweep), dy: h * (.16 - .06 * sweep) };
  }
  // The field holds the strike cut briefly even on an interrupted dive.
  // Recovery never replays the rake, regardless of which cut is visible.
  if (item.state === 'recover' && (key === base || key === base + '_strike')) {
    const spread = ease((p - .2) * 2.5), rise = ease((p - .62) / .38);
    return { from: (-.08 + .42 * rise) * h, to: -.72 * h,
      dx: -.06 * face * h * (1 - spread), dy: h * (.1 - .22 * spread + .12 * rise) };
  }
}
