import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const queen = 'field-la7/enemy_la7_the_gloaming_queen';
const gateKey = ticksOf(settingNumber('lord_gate_key_every_s'));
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
  if (item.form !== 'boss' || item.pale !== undefined || item.glamour || item.heldSince !== undefined ||
      item.deadAt !== undefined || item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const phase = item.picture ?? 1;
  const base = queen + (phase > 1 ? '_phase' + phase : '');
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  const p = t / span;
  const bend = (from: number, to: number, x: number, down: number): PictureBend => {
    const u = Math.sign(w) * h * x, v = h * down;
    return { from: -from * h, to: -to * h, dx: u * Math.cos(rot) - v * Math.sin(rot),
      dy: u * Math.sin(rot) + v * Math.cos(rot) };
  };
  if (item.flags & FLAG.untargetable) {
    if (item.card || key !== base || item.kind !== 'enemy') return;
    if (item.state === 'entry' && phase === 1) {
      // Closed veil: two measured inclinations of the birch crown over
      // the rigid ribs. Neither hand winds up; the grounded hem stays put.
      const bow = Math.sin(2 * Math.PI * p) ** 2;
      return bend(.57, .83, .052 * bow - .038 * (1 - ease(p * 2)), .072 * bow - .017 * Math.sin(2 * Math.PI * p));
    }
    if (item.state !== 'break' || (phase !== 2 && phase !== 3)) return;
    // The scene already shows the destination cut on the gate tick.
    // Move the hinge down from the split veil into the train; keep the
    // lowest rows and the true shadow fixed through the final settle.
    const part = ease(t / gateKey), spread = ease((t - gateKey) / gateKey);
    const settle = ease((t - 2 * gateKey) / (span - 2 * gateKey));
    const a = 1 - part, b = part - spread, c = spread - settle;
    if (phase === 2) {
      // Pull the broad veil apart and lift the trailing briers at the waist.
      return bend(.52 - .38 * part, .83 - .26 * part,
        .066 * a - .104 * b + .028 * c, .089 * a - .112 * b - .029 * c);
    }
    // Peel the planes back from the mask, then drop the wider rosette.
    return bend(.58 - .51 * spread, .87 - .43 * spread,
      -.072 * a + .088 * b - .032 * c, .062 * a - .092 * b + .056 * c);
  }
  const hunt = item.card === 'G4', tell = item.state === 'tell';
  if ((!hunt && item.card !== 'G3') || (hunt && phase !== 2) || (!tell && item.state !== 'strike')) return;
  if (key !== base + (tell ? '_tell' : '_strike')) return;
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
