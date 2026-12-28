import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { FLAG } from '../sheets/words';

const archon = 'enemy_la8_the_dawn_archon';
const breath = settingNumber('lord_open_key_2_pct')/100;
const guard = settingNumber('lord_open_guard_pct')/100;

function ease(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u*u*(3-2*u);
}

export function counterLA8(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, _rot: number): PictureBend | undefined {
  const { look, flags, stateSince, until, card } = item;
  if (item.kind !== 'enemy' || item.form !== 'boss' || look !== archon ||
      item.state !== 'recovery' || !(flags & FLAG.open) ||
      flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      item.deadAt !== undefined || item.heldSince !== undefined || item.pale !== undefined ||
      stateSince === undefined || until === undefined || sink.now === undefined ||
      sink.now < stateSince || sink.now >= until) return;
  const phase = item.picture ?? 1;
  if (key !== 'field-la8/'+archon+(phase === 1 ? '' : '_phase'+phase)+'_open') return;

  // Freeze advances both ends of the act. Its own interval already
  // excludes held ticks; the last key is still open until the flag clears.
  const t = (sink.now-stateSince)/(until-stateSince);
  const inhale = ease(t/breath), lift = ease((t-breath)/(guard-breath));
  const settle = ease((t-guard)/(1-guard));
  function bend(base: number, grip: number, dx: number, dy: number): PictureBend {
    return { from: -base*h, to: -grip*h, dx: Math.sign(w)*h*dx, dy: h*dy };
  }
  if (phase === 1 && card === 'R3') {
    // Procession: the hanging wings swing out, then the upright spear
    // comes back through centre at the right fist (row 181 of 320).
    return bend(.14, .44, -.038+.063*inhale-.025*lift, .037-.045*inhale-.085*lift+.01*settle);
  }
  if (phase === 2 && card === 'R5') {
    // Edicts: sink into the bent knee, then bring the horizontal spear
    // up in both hands together. Leave both stone wing tips on the floor.
    return bend(.15, .40, .043-.021*inhale-.022*lift, .018+.046*inhale-.18*lift+.009*settle);
  }
  if (phase === 3 && card === 'R6') {
    // First Light: the bracing palm and low feathers stay down. Shift
    // the exposed visor over the shaft before pushing off the spear.
    return bend(.21, .5, -.05+.093*inhale-.043*lift, .041-.036*inhale-.12*lift+.012*settle);
  }
}
