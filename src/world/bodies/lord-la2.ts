import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const breach = ticksOf(enemyCardNumber('W3. Root Snare, The Horned Warden', 'Keys', 'time_s'));
const fan = enemyCardNumber('W2. Crooked Axe, The Horned Warden', 'Tell', 'angle_deg') * Math.PI/180;
const gateKey = ticksOf(settingNumber('lord_gate_key_every_s'));
const marchStep = ticksOf(settingNumber('lord_march_step_L') /
  (settingNumber('speed_walk') * settingNumber('knight_ride_speed_L_s')));

// The phase advances when the blow lands, but the coat changes on its
// painted key. Never borrow the cancelled card's tell or strike.
export function wardenGateCut(item: WorldItem, now: number, base: string): string | undefined {
  if (item.look !== 'enemy_la2_the_horned_warden' || item.state !== 'break' || item.card ||
      !(item.flags & FLAG.untargetable) || item.flags & FLAG.reduceMotion ||
      item.deadAt !== undefined || item.stateSince === undefined || item.until === undefined ||
      now < item.stateSince || now >= item.until) return;
  const elapsed = now - item.stateSince;
  // The roots take the heavy cloak on key two. At the next gate the axe
  // catches that rooted coat before the bare shoulder shows on key three.
  if (item.picture === 2 && elapsed < gateKey) return base;
  if (item.picture === 3 && elapsed < 2*gateKey) return base + '_phase2';
}

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

export function lordBendLA2(item: WorldItem, sink: WorldSink, key: string, _x: number, _y: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  if (item.look !== 'enemy_la2_the_horned_warden' || item.deadAt !== undefined || item.pale !== undefined ||
    item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) ||
    key.endsWith('_open') || key.endsWith('_fall') || key.includes('_break')) return;
  const { state, stateSince, until, card } = item;
  if (stateSince === undefined || until === undefined) return;
  const now = sink.now ?? stateSince;
  if (now < stateSince || now >= until) return;
  const elapsed = now-stateSince, duration = until-stateSince, t = elapsed/duration;
  if (state === 'approach') {
    // The walk carries no card until the axe locks. Its own start tick
    // already follows freezes; don't subtract the fight's earlier holds.
    if (sink.now === undefined || !((item.speed ?? 0) > 0) || item.heldSince !== undefined ||
        item.glamour || item.flags & FLAG.untargetable || (item.form !== 'boss' && item.form !== 'lord')) return;
    const phase = item.picture ?? 1;
    if (phase !== 1 && phase !== 2 && phase !== 3) return;
    const base = 'field-la2/' + item.look + (phase === 1 ? '' : '_phase' + phase);
    if (key !== base) return;
    // Alternate the axe shoulder over the two hooves. The mantle sinks
    // just after each plant; the shorn crown rides closer to the haft.
    const step = Math.PI*elapsed/marchStep;
    const plant = Math.cos(2*step);
    const sway = Math.sin(step);
    const lag = Math.cos(2*step - (phase === 2 ? .92 : .56));
    const u = w*(.019 + (phase === 3 ? .023 : .034)*sway - .012*plant);
    const v = h*(phase === 3 ? .023 : .033)*lag + h*.009*plant;
    const c = Math.cos(rot), s = Math.sin(rot);
    return { from: -h*50/234, to: -h*(phase === 3 ? 103 : phase === 2 ? 131 : 140)/234,
      dx: u*c - v*s, dy: u*s + v*c };
  }
  if (state === 'entry' || state === 'break') {
    if (!(item.flags & FLAG.untargetable) || card || item.glamour || sink.now === undefined) return;
    const phase = item.picture ?? 1;
    const base = 'field-la2/' + item.look;
    let lean: number, sinkBy: number;
    if (state === 'entry') {
      if (phase !== 1 || key !== base) return;
      // Rise into EN22's upright stance. The skull lifts for the answering
      // howl and the heavy mantle settles, without aiming at the rider.
      const rise = 1-ease(t*2), howl = Math.sin(Math.PI*ease((t-.2)/.65));
      lean = -.065*rise - .035*howl;
      sinkBy = .15*rise - .064*howl + .018*Math.sin(2*Math.PI*t);
    } else {
      if ((phase !== 2 && phase !== 3) ||
          (key !== base+'_phase'+phase && key !== wardenGateCut(item, now, base))) return;
      const first = ease(elapsed/gateKey), second = ease((elapsed-gateKey)/gateKey);
      const settle = 1-ease((elapsed-2*gateKey)/Math.max(1, duration-2*gateKey));
      if (phase === 2) {
        // Strain against the trailing roots, shake the crown free, then
        // let the new hunter stance take the weight over the planted hoof.
        lean = -.07*(1-first) + .067*(first-second) - .022*second*settle;
        sinkBy = -.095*(1-first) + .09*(first-second) - .035*Math.sin(2*Math.PI*second);
      } else {
        // Bare plate rolls up out of the mantle; the skull settles low
        // against the axe already braced on the ground in the third cut.
        lean = .028*(1-first) - .093*(first-second);
        sinkBy = -.045 - .12*first + .165*second + .045*second*settle;
      }
    }
    // All three cuts share hoof row 234. Keep the blade and boots below
    // the hinge, with the lower skull of III carried by the exposed shoulder.
    const dx = w*lean, dy = h*sinkBy;
    return {
      from: -h*50/234, to: -h*(key.endsWith('_phase3') ? 103 : 140)/234,
      dx: Math.cos(rot)*dx - Math.sin(rot)*dy,
      dy: Math.sin(rot)*dx + Math.cos(rot)*dy,
    };
  }
  if (item.flags & FLAG.untargetable) return;
  const tell = state === 'tell', hit = state === 'strike';
  if (!tell && !hit && state !== 'recovery') return;
  const load = ease(t*1.3), settle = 1-ease(t), arc = Math.sin(Math.PI*t);
  let aim = item.angle, push: number, drop: number;
  switch (card) {
    case 'W1': {
      if (state !== 'recovery' || item.heldSince !== undefined || item.glamour) return;
      // Hook the crown down over the stopped hooves, shake off the dirt,
      // then carry the low axe back across the chest. This is plain
      // recovery, not the shorn-shoulder bonus pose.
      const brake = 1 - ease((t - .64) / .36);
      const shake = Math.sin(4 * Math.PI * ease((t - .16) / .48));
      const skull = item.picture === 3 ? 112 : 141;
      const dx = w * ((.07 + .032 * ease(t / .16)) * brake + .04 * shake);
      const dy = h * ((.105 + .068 * ease(t / .16)) * brake + .018 * shake);
      return { from: -h * 32 / 234, to: -h * skull / 234,
        dx: dx * Math.cos(rot) - dy * Math.sin(rot), dy: dx * Math.sin(rot) + dy * Math.cos(rot) };
    }
    case 'W2':
      // fanCard advances the leading edge by one tick on entry. Its
      // turn is clockwise in the world, even on the mirrored plate.
      if (tell) {
        aim -= fan*.5*load;
        push = .145*load;
        drop = -.085*arc;
      } else if (hit) {
        aim += fan*(Math.min(1, (elapsed+1)/duration)-.5);
        push = .155;
        drop = .035*arc;
      } else {
        aim += fan*.5*settle;
        push = .13*settle;
        drop = .045*arc;
      }
      break;
    case 'W3': {
      // The hand stays pressed through the harmless lead-in. Snap up
      // exactly as the ring goes live, then unwind over the spent roots.
      const snap = elapsed < breach ? 0 : 1-ease((elapsed-breach)/(duration-breach));
      push = tell ? .065*load : hit ? .065-.14*snap : .065*settle;
      drop = tell ? -.11*arc+.095*load : hit ? .095-.18*snap : .095*settle;
      break;
    }
    case 'W4':
      // A planted shaft and lifted throat, not another weapon thrust.
      push = tell ? -.045*load : hit ? -.045+.095*ease(t*2) : .05*settle;
      drop = tell ? .06*ease(t*5)-.225*ease((t-.2)/.7)
        : hit ? -.165+.245*ease(t*1.65) : .08*settle;
      break;
    case 'W5':
      // Contact at strike entry. Catch the butt low by the actual end
      // of the clipped bolt, not the nominal full-length travel time.
      push = tell ? -.115*arc : hit ? .15-.115*ease(t) : .035*settle;
      drop = tell ? -.045*arc+.11*load : hit ? .17-.07*ease(t) : .10*settle;
      break;
    default: return;
  }
  // 320x234 plates: the tell grip lies at rows 150–163; the strike
  // grip rises to 108–115. Phase III carries its skull below the haft.
  const grip = tell ? 68 : key.includes('_phase3') ? 91 : 115;
  return {
    from: -30*h/234, to: -grip*h/234,
    dx: Math.cos(aim)*Math.abs(w)*push - Math.sin(rot)*h*drop,
    dy: Math.sin(aim)*Math.abs(w)*push + Math.cos(rot)*h*drop,
  };
}
