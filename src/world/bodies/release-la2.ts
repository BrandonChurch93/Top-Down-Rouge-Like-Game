import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { kitNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

// Bo1's throws start at tell, its impacts at strike. The first-loop
// extension lengthens their flight, never the gap between wrists.
function lobBeat(elapsed: number, thrown: number | undefined) {
  const gap = kitNumber('Bo1', 'Tell', 'gap_s');
  const count = thrown ?? kitNumber('Bo1', 'Tell', 'count');
  for (let i = count-1; i >= 0; i--) {
    const age = elapsed - ticksOf(i*gap);
    if (age >= 0) return 1-ease(age/ticksOf(gap*.72));
  }
  return 0;
}

export function releaseBendLA2(item: WorldItem & { readonly lobThrown?: number | undefined },
  sink: WorldSink, key: string, _x: number, _y: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'boss' || item.deadAt !== undefined || item.pale !== undefined ||
    item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) || key.endsWith('_fall') ||
    item.pose === 'out' || item.pose === 'under') return;
  const { look, card, state, stateSince, until } = item;
  if (stateSince === undefined || until === undefined) return;
  const now = sink.now ?? stateSince;
  if (now < stateSince || now >= until) return;
  const tell = state === 'tell', hit = state === 'strike';
  const elapsed = now-stateSince, t = elapsed/(until-stateSince);
  const arc = Math.sin(Math.PI*t), load = ease(t*1.3), settle = 1-ease(t);
  let from: number, to: number, push: number, drop: number;
  let bank = 0;
  const aim = item.angle;
  if (look === 'enemy_la2_rotcap_sporemother') {
    // The free hand lowers from the bulb to the empty sleeve below
    // the cap. Keep the two planted feet clear of the pitching sack.
    from = 60/320; to = 148/320;
    if (state === 'windup') {
      push = -.12*load;
      drop = -.09*load;
    } else if (tell || hit || state === 'recovery') {
      switch (card) {
        case 'Bo1': {
          const beat = lobBeat(elapsed, item.lobThrown);
          push = tell ? .20*beat-.085 : hit ? -.06*beat : -.035*settle;
          drop = tell ? -.08*beat : hit ? .105*beat : .04*settle;
          break;
        }
        case 'Bo2':
          push = tell ? -.12*arc : hit ? .15*(1-ease(t*2.5)) : -.04*settle;
          drop = tell ? .13*load : hit ? .13*settle : .035*settle;
          break;
        case 'Bo3':
          bank = tell ? .115*Math.sin(2*Math.PI*t) : 0;
          push = tell ? .06*arc : hit ? -.08 : -.08*settle;
          drop = tell ? .09*load : hit ? .145 : .145*settle;
          break;
        case 'Bo4':
          push = tell ? -.145*load : hit ? -.16*settle : -.045*settle;
          drop = tell ? -.115*arc : hit ? .15*settle : .08*settle;
          break;
        default: return;
      }
    } else return;
  } else if (look === 'enemy_la2_reliquary_hart') {
    // Bend the shrine and antlers above the chest strap, not the hooves.
    from = 77/238; to = 146/238;
    if (state === 'spilled' || state === 'gored') {
      // Seeds go straight to rest, the clipped dash straight to opening.
      push = (state === 'gored' ? .09 : -.06)*settle;
      drop = (state === 'gored' ? .115 : -.065)*settle;
    } else if (tell || hit || state === 'recovery') {
      switch (card) {
        case 'R1':
          push = -.065*arc;
          drop = .08*Math.sin(3*Math.PI*t)*settle;
          break;
        case 'R2': // Brace against the rearward flint fan at release.
          push = tell ? .08*load : hit ? -.13*settle : -.04*arc;
          drop = tell ? -.08*arc : hit ? .115*settle : .055*arc;
          break;
        case 'R3':
          bank = tell ? -.13*arc : .045*settle;
          push = tell ? -.09*arc+.045*load : .135-.05*t;
          drop = tell ? -.09*arc+.09*load : .10-.05*arc;
          break;
        case 'R4':
          bank = tell ? -.10*load : hit ? .20*ease(t)-.10 : .10*settle;
          push = tell ? -.055*load : hit ? .12*arc : -.05*arc;
          drop = tell ? -.07*arc : hit ? .09*arc : .045*settle;
          break;
        default: return;
      }
    } else return;
  } else if (look === 'enemy_la2_hollowmoon_owl') {
    // Wing roots and face above the log. The out-of-sight climb belongs
    // to the shadow; only a real perch folds the wings into touchdown.
    from = 32/223; to = 98/223;
    if (card === 'Bare-Wing Volley') {
      // Brace above the talons, snap the elbows down, then lean onto
      // the stripped side only while the counter is still available.
      push = tell ? -.045*load : hit ? .055*settle : 0;
      drop = tell ? -.16*load : hit ? .08*settle : .045*arc;
      if (state === 'recovery') bank = Math.sign(w)*Math.sin(item.arc)*.085*arc;
    } else if (state === 'perch' || state === 'flight' || state === 'recovery') {
      push = 0;
      drop = state === 'perch' ? .115*(1-ease(t*3)) : -.12*arc;
    } else if (tell || hit) {
      switch (card) {
        case 'S1':
        case 'S4': {
          const second = card === 'S4' && item.run === 2;
          bank = (second ? -.085 : .055)*settle;
          push = tell ? -.065*load : .075+.045*arc;
          drop = tell ? -.15*load : -.065*settle+.09*ease((t-.72)/.28);
          break;
        }
        case 'S2':
          push = tell ? .055*load : -.055*settle;
          drop = tell ? -.12*arc+.07*load : .105*settle;
          break;
        case 'S3':
          push = tell ? -.065*load : .09*settle;
          drop = tell ? -.16*load : -.11*settle;
          break;
        default: return;
      }
    } else return;
  } else return;
  const drive = Math.abs(w)*push, roll = w*bank;
  return {
    from: -h*from, to: -h*to,
    dx: Math.cos(aim)*drive - Math.sin(aim)*roll - Math.sin(rot)*h*drop,
    dy: Math.sin(aim)*drive + Math.cos(aim)*roll + Math.cos(rot)*h*drop,
  };
}
