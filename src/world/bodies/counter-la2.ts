import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { FLAG } from '../sheets/words';

const breath = settingNumber('lord_open_key_2_pct') / 100;
const guard = settingNumber('lord_open_guard_pct') / 100;

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

export function counterLA2(item: WorldItem, sink: WorldSink, key: string, _x: number, _y: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  const { flags, stateSince, until, card, look } = item;
  const now = sink.now;
  if (look !== 'enemy_la2_the_horned_warden' || item.form !== 'boss' || item.state !== 'recovery' ||
    !(flags & FLAG.open) || flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
    item.deadAt !== undefined || item.brokenAt !== undefined || item.pale !== undefined || item.glamour ||
    stateSince === undefined || until === undefined || now === undefined || now < stateSince || now >= until ||
    !w || !(h > 0)) return;
  const phase = item.picture ?? 1;
  if (key !== 'field-la2/'+look+(phase === 1 ? '' : '_phase'+phase)+'_open') return;

  // The bonus lasts through the pickup. Flinches don't restart the breath.
  const t = (now-stateSince)/(until-stateSince);
  const inhale = ease(t/breath), pickup = ease((t-breath)/(guard-breath));
  const brace = ease((t-guard)/(1-guard));
  let hinge: number, shoulder: number, lean: number, drop: number;
  if (phase === 1 && card === 'W2') {
    // Low hook catches the hip; the near shoulder rolls back as the toe clears.
    hinge = 43; shoulder = 123;
    lean = 19 - 9*inhale - 23*pickup - 3*brace;
    drop = 17 - 12*inhale - 14*pickup - 6*brace;
  } else if (phase === 2 && card === 'W5') {
    // Heave straight over the wedged edge, then haul the haft back.
    hinge = 36; shoulder = 115;
    lean = 5 + 8*inhale - 22*pickup - 5*brace;
    drop = 24 - 22*inhale - 18*pickup - 7*brace;
  } else if (phase === 3 && card === 'W6') {
    // wardenAttack levers a separate rack from brow row 158. Keep its
    // attachment still while the shorn shoulder rocks above the fork.
    hinge = 234-158; shoulder = 142;
    lean = -17 + 11*inhale + 19*pickup + 4*brace;
    drop = 16 - 14*inhale - 17*pickup - 5*brace;
  } else return;
  const dx = w*lean/320, dy = h*drop/234;
  return {
    from: -h*hinge/234, to: -h*shoulder/234,
    dx: Math.cos(rot)*dx - Math.sin(rot)*dy,
    dy: Math.sin(rot)*dx + Math.cos(rot)*dy,
  };
}
