import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { kitCardNumber, kitNumber } from '../../data/index';
import { settingNumber } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const gap = ticksOf(settingNumber('marksman.burst.gap_s'));
const shots = kitNumber('M2', 'Tell', 'count');
const flight = ticksOf(kitCardNumber('M2', 'Strike', 'time_s'));
function ease(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3-2*p);
}

/** Only the kit cards. Leave the blind side, platform crew, wall shards
 * and every earned opening to their own painters. */
export function bossBendLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'boss' || item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.open | FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const { state, card, stateSince: start, until: end } = item, now = sink.now;
  const tell = state === 'tell', strike = state === 'strike';
  if (!tell && !strike && state !== 'recovery') return;
  if (start === undefined || end === undefined || now === undefined || now < start || now >= end) return;
  const base = (item.picture === 2 ? 'field-la5-dread/' : 'field-la5/') + item.look;
  const braced = item.look === 'enemy_la5_avalanche_ettin' && (card === 'B1' || card === 'B4') &&
    key === base + '_strike';
  if (tell ? !braced && key !== base + '_tell' : strike ? key !== base + '_strike' :
      key !== base && key !== base + '_strike') return;
  const age = now - start, p = age/(end - start);
  const load = ease(1.5*p), settle = 1-ease(p);
  const side = Math.sign(w);
  function bend(from: number, to: number, push: number, down: number, across = 0): PictureBend {
    return { from: -from*h, to: -to*h, dx: h*(push*Math.cos(item.angle) + side*across),
      dy: h*(push*Math.sin(item.angle) + down) };
  }

  if (item.look === 'enemy_la5_avalanche_ettin') {
    // Club spans the top of the tell, then crosses the chest at row 152/320.
    // Both B4 runs get fresh act.since values. Never count through a wall stun.
    switch (card) {
      case 'B1': case 'B4':
        if (tell) return bend(.2, .72, .085*load, .12*load, -.065*ease(4*p-2));
        if (strike) return bend(.18, .52, .095, .065 - .032*Math.sin(Math.PI*p));
        return bend(.2, .6, .055*settle, .07*settle);
      case 'B2':
        if (tell) return bend(.47, .88, -.065*load, -.11*load);
        return bend(.18, .52, .06*settle, strike ? .075 + .075*ease(3*p) : .14*settle);
      case 'B3':
        if (tell) return bend(.16, .62, 0, -.07*load, .085*load);
        return bend(.14, .56, 0, strike ? .13*(1-ease(3*p)) : 0);
    }
  }
  if (item.look === 'enemy_la5_frostbow_draugr') {
    // Bow hand above the forward knee. M3 coils backwards instead of drawing.
    if (card === 'M3') return tell ? bend(.18, .65, -.06*load, .12*load)
      : bend(.19, .58, -.08*settle, strike ? -.09*Math.sin(Math.PI*p) : .07*settle);
    if (card !== 'M1' && card !== 'M2' && card !== 'M4') return;
    if (tell) return bend(.24, .69, -.08*load, card === 'M4' ? .08*load : -.045*load,
      card === 'M1' ? .06*load : 0);
    if (!strike) return bend(.22, .6, -.045*settle, .04*settle);
    // The burst is one strike, not three. Its deadline shortens if a
    // later line fails its way-out check; don't recoil on a cancelled line.
    const n = card === 'M2' ? Math.min(shots-1, Math.floor(age/gap),
      Math.max(0, Math.floor((end-start-flight)/gap))) : 0;
    const kick = 1-ease((age-n*gap)/(.55*gap));
    return bend(.22, .56, (card === 'M4' ? .16 : .12)*kick - .045, -.045*kick);
  }
  if (item.look === 'enemy_la5_mammoth_bull') {
    // Reverse hinge: both seats (rows 51–72/247) stay registered to
    // platform-crew. Drive the tusk band below the rail, not the banners.
    const trunk = (push: number, down: number, sweep = 0) =>
      bend(.69, .36, push, down, sweep + .12*Math.sin(rot)*side);
    switch (card) {
      case 'W1': // Call has no strike ticks: the trumpet lands on recovery.
        return tell ? trunk(-.05*load, -.07*load) : trunk(.085*settle, -.065*settle);
      case 'W2':
        return tell ? trunk(0, .055*ease(4*p) - .15*load) : trunk(.045*settle, -.09*settle);
      case 'W3':
        return tell ? trunk(-.085*load, .065*load) :
          strike ? trunk(.10, -.045*ease(2*p), .09*ease(2*p)) : trunk(.065*settle, .045*settle);
      case 'W4': {
        if (!tell) return trunk(.075*settle, .055*settle);
        // Shieldwall March: scuff, raise, then point along the locked
        // march before the row moves. The Bull stays behind the guards.
        const raise = ease(4*p-1), point = ease(4*p-2);
        const pose = trunk(.05*point, .05*ease(4*p) - .10*raise + .08*point);
        // Turn the brow, curled trunk and tusks together about the neck
        // on the 320x247 Dread cut. Leave the rail and hind feet planted.
        const turn = .65*Math.sin(item.angle)*point - .14*raise*(1-point);
        const c = Math.cos(turn), s = Math.sin(turn);
        const xs = [0, 140, 190, 236, 278, 320];
        const points = [];
        for (const v of [0, 32, 82, 132, 185, 247]) for (const u of xs) {
          const share = ease((u-140)/96) * (u >= 236 ? 1 : ease(v/82));
          const dx = u-180, dy = v-106;
          points.push({ u: u/320, v: v/247,
            du: share*((c-1)*dx - s*dy)/320, dv: share*(s*dx + (c-1)*dy)/247 });
        }
        return { ...pose, pins: { columns: xs.length, points } };
      }
    }
  }
}
