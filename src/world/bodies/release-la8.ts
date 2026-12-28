import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { kitNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const gap = kitNumber('Bo1', 'Tell', 'gap_s');
const chariot = 'enemy_la8_treasury_chariot';
const bearer = 'enemy_la8_smoke_chain_bearer';
const seraph = 'enemy_la8_seraph_of_the_long_watch';

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

export function releaseBendLA8(item: WorldItem & { lobThrown?: number | undefined }, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { look, card, state, stateSince, until } = item;
  if (item.form !== 'boss' || item.deadAt !== undefined || item.censerOut ||
      item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      item.pose === 'out' || item.pose === 'under' ||
      stateSince === undefined || until === undefined || sink.now === undefined) return;
  const age = sink.now-stateSince, span = until-stateSince;
  if (age < 0 || age >= span) return;
  const tell = state === 'tell', strike = state === 'strike';
  // The pre-lob windup has no card yet. The Call folds its wings on
  // ground through both the brief strike carry and the standing cut.
  const wind = look === bearer && state === 'windup' && (!card || card === 'Bo1');
  const rise = look === seraph && state === 'recovery' && card === 'S3';
  if (!tell && !strike && !wind && !rise) return;
  const cut = look + (tell ? '_tell' : strike || (rise && age < 6) ? '_strike' : '');
  if (key !== 'field-la8/'+cut && key !== 'field-la8-dread/'+cut) return;
  const t = age/span, face = Math.sign(w);
  function rows(from: number, to: number, dx: number, dy: number): PictureBend {
    return { from: -from*h, to: -to*h, dx: dx*h, dy: dy*h };
  }

  if (look === chariot) {
    // The open hand is behind the driver, above the chest lid. Keep the
    // axle and the rear wheel out of the twist. R1 goes straight to rest.
    switch (card) {
      case 'R1':
        if (tell) return rows(.49, .73, -.08*face*ease(t/.5), .08*ease((t-.38)/.35));
        return;
      case 'R2': {
        const flick = tell ? ease(t/.68) : 1-ease(t);
        return rows(.56, .82, face*(tell ? .15 : -.13)*flick, -.045*flick);
      }
      case 'R3': {
        // Turn the horse from its rear-up into the locked lane. The role
        // moves the leading edge and clips the run; never extend its travel.
        const turn = ease((t-.25)/.5);
        const reach = tell ? -.07*face*(1-turn)+.105*turn*Math.cos(item.angle)
          : .065*Math.cos(item.angle)*(1-t);
        const drop = tell ? -.125*ease(t/.25)+.2*turn : .055*ease(t);
        return rows(.17, .55, reach-.45*Math.sin(rot), drop);
      }
      case 'R4':
        return rows(.49, .74, 0, tell ? -.105*ease(t/.55) : .082*(1-ease(t)));
    }
  }

  if (look === bearer) {
    if (wind) return rows(.15, .6, -.085*face*ease(t), -.05*ease(t));
    if (card === 'Bo1' && tell) {
      // The coal leaves at lock, not when its ring bursts. Only count
      // confirmed throws: a failed way-out check cancels all later swings.
      const nth = (item.lobThrown ?? 1)-1;
      const elapsed = age-ticksOf(nth*gap);
      if (nth < 0 || elapsed < 0) return;
      const cast = 1-ease(elapsed/ticksOf(gap));
      return rows(.18, .59, face*.145*cast, -.085*cast);
    }
    // The rolling censer, tether and haul have their own painter.
    if (card === 'Bo2' && tell) return rows(.17, .6, -.085*face*ease(t/.7), .125*ease(t/.7));
    if (card === 'Bo3' && tell) {
      const kneel = ease((t-.63)/.27);
      return rows(.2, .6, .06*face*Math.sin(2*Math.PI*t)*(1-kneel), -.09*ease(t/.2)+.22*kneel);
    }
    if (card === 'Bo4' && tell) return rows(.18, .57, -.055*face*ease(t), .095*(1-ease(t/.4)));
    return;
  }

  if (look !== seraph) return;
  // On the strike cut the detached head starts at y=396/512. Weight
  // only the wings and gauntlets, never the head or the point of the robe.
  switch (card) {
    case 'S1':
    case 'S4': {
      if (!strike || item.pose !== 'air') return;
      const bank = Math.sin(Math.PI*t);
      return rows(.24, .66, .105*Math.cos(item.angle)*bank-.45*Math.sin(rot),
        -.105*(1-ease(t/.36))+.117*ease((t-.65)/.35));
    }
    case 'S2':
      return tell ? rows(.26, .59, 0, -.14*ease((t-.19)/.56))
        : rows(.24, .43, .04*face, .072*(1-ease(t)));
    case 'S3':
      if (item.pose === 'air') return;
      if (rise) return rows(.24, .72, 0, -.145*ease(t));
      return tell ? rows(.26, .74, 0, .075*(1-ease(t/.32))-.11*ease((t-.32)/.4))
        : rows(.24, .69, 0, .105*(1-ease(t)));
  }
  return;
}
