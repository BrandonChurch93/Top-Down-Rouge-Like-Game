import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const queen = 'field-la7/enemy_la7_the_gloaming_queen';
const dance = 'G3. Bad Ground for Dancing, The Gloaming Queen';
const contact = ticksOf(lordNumber(dance, 'on_s'));
const wilt = ticksOf(lordNumber(dance, 'off_s'));
const ease = (v: number): number => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

export function lordBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  // Pale figures have no phase or clock. Never give the carrier a
  // private bend on a copy card, even if a particular copy was omitted.
  const hunt = item.card === 'G4';
  if ((!hunt && item.card !== 'G3') || item.form !== 'boss' || item.pale !== undefined ||
      item.deadAt !== undefined || item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const tell = item.state === 'tell';
  if (!tell && item.state !== 'strike') return;
  const phase = item.picture ?? 1;
  if (hunt && phase !== 2) return;
  if (key !== queen + (phase > 1 ? '_phase' + phase : '') + (tell ? '_tell' : '_strike')) return;
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  const p = t / span;
  const bend = (from: number, to: number, x: number, down: number): PictureBend => {
    const u = Math.sign(w) * h * x, v = h * down;
    return { from: -from * h, to: -to * h, dx: u * Math.cos(rot) - v * Math.sin(rot),
      dy: u * Math.sin(rot) + v * Math.cos(rot) };
  };
  if (hunt) {
    // Phase II: the high mirror tips toward the crown, then both sleeves
    // fly apart as the hounds arrive. The call has no damaging beat.
    if (tell) {
      const lift = ease(p / .26), dip = ease((p - .26) / .23), point = ease((p - .49) / .28);
      return bend(.48, .79, -.092 * lift + .073 * dip - .094 * point,
        -.104 * lift + .092 * dip - .048 * point);
    }
    const close = ease(p);
    return bend(.4, .73, .104 - .128 * close, -.077 + .122 * close);
  }

  // The first veil carries the wand below the waist and swaps hands
  // on release. Fallback G3 in the later phases has a raised wand.
  const low = phase === 1;
  const from = low ? .065 : .38, to = low ? .35 : .81;
  if (tell) {
    const point = ease(p / .26), turn = ease((p - .26) / .23), lower = ease((p - .49) / .3);
    return bend(from, to, -.084 * point + .121 * turn - .052 * lower,
      -.087 * point + .04 * turn + .129 * lower);
  }
  // Strike zero is still harmless. Hold the tap until the band wilts.
  const tap = ease(t / contact), spring = ease((t - contact) / (wilt - contact));
  if (t >= wilt) return;
  return bend(from, to, (low ? 1 : -1) * (.12 * tap - .076 * spring),
    -.045 + .132 * tap - .061 * spring);
}
