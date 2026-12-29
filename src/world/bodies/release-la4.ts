import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { kitNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const roller = 'enemy_la4_cinder_dung_roller';
const thief = 'enemy_la4_gold_thief_on_a_sand_strider';
const roc = 'enemy_la4_great_roc';

// The Dread strike has the stone baked in behind the hind leg. Trace
// that leg in the 320 × 235 cut while the live lane owns the stone.
export const emptyRoller: PictureBend['pins'] = {
  columns: 2,
  points: ([[180, 0], [180, 90], [163, 107], [120, 141], [103, 168],
    [99, 185], [115, 186], [115, 235]] as const).flatMap(([x, y]) => [
    { u: x / 320, v: y / 235, du: 0, dv: 0 },
    { u: 1, v: y / 235, du: 0, dv: 0 },
  ]),
};

// Both 320 × 209 cuts carry a drum in the bottom rows. Finish the two
// open bronze feet at the cut, behind the feathered legs. In the strike
// the legs reach farther forward and the cap sits a little higher.
export function rocTalons(sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number, alpha: number): number {
  const strike = key.endsWith('_strike');
  const cut = strike ? 142 : 146;
  const c = Math.cos(rot), s = Math.sin(rot);
  const gold = key.startsWith('field-la4-dread/') ? 0xeb8141 : 0xe2ac60;
  for (const foot of strike ? [145, 205] : [119, 174]) {
    for (const side of [-1, 1]) {
      const u = (foot + side*8 - 160)*w/320, v = (cut - 206)*h/209;
      const px = x + c*u - s*v, py = y + s*u + c*v;
      const angle = rot - side*Math.sign(w)*.58;
      sink.add('disc', px, py, .049*h, .102*h, angle, 0x291913, alpha);
      sink.add('disc', px, py, .036*h, .081*h, angle, 0x985325, alpha);
      sink.add('disc', px, py, .017*h, .066*h, angle, gold, alpha);
    }
  }
  return 1 - cut/209;
}
const gap = kitNumber('Bo1', 'Tell', 'gap_s');
const kickTicks = ticksOf(gap) * .62;
const throws = Array.from({ length: kitNumber('Bo1', 'Tell', 'count') }, (_, i) => ticksOf(i * gap));

function ease(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

export function releaseBendLA4(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { look, state, card, stateSince, until } = item;
  if (look === roc && item.rocGust !== undefined && key.endsWith('/' + roc) &&
      !(item.flags & (FLAG.open | FLAG.stunned | FLAG.reduceMotion))) {
    // Keep the bronze feet planted. Sweep the primaries down quickly,
    // then pull them back above the shoulders for the next wingbeat.
    const beat = (2 * item.rocGust) % 1;
    const down = ease(beat / .36) - ease((beat - .36) / .64);
    const dx = w * (.082 * down - .028);
    const dy = h * (.30 * down - .094);
    return { from: -.40 * h, to: -.89 * h,
      dx: dx * Math.cos(rot) - dy * Math.sin(rot), dy: dx * Math.sin(rot) + dy * Math.cos(rot) };
  }
  if (item.form !== 'boss' || (look !== roller && look !== thief && look !== roc) ||
    item.deadAt !== undefined || item.pose === 'out' || item.pose === 'under' ||
    item.flags & (FLAG.open | FLAG.leaving | FLAG.stunned | FLAG.reduceMotion | FLAG.untargetable) ||
    stateSince === undefined || until === undefined || sink.now === undefined ||
    sink.now < stateSince || sink.now >= until) return;
  const base = (key.startsWith('field-la4-dread/') ? 'field-la4-dread/' : 'field-la4/') + look;
  const tell = state === 'tell', strike = state === 'strike';
  const recover = state === 'recovery' || state === 'recover';
  // The only pre-card windup is the Roller digging in before its first kick.
  const dig = look === roller && state === 'windup' && !card;
  const spill = look === thief && state === 'spilled' && !card;
  if (!tell && !strike && !recover && !dig && !spill) return;
  if (key !== base + (tell ? '_tell' : strike ? '_strike' : '') && !(recover && key === base + '_strike')) return;
  const t = sink.now - stateSince, p = t / (until - stateSince);
  const load = ease(p * 1.45), arc = Math.sin(Math.PI * p), settle = 1 - ease(p);
  let x: number, y: number, from: number, to: number;
  if (look === roller) {
    if (!dig && card !== 'Bo1' && card !== 'Bo2' && card !== 'Bo3' && card !== 'Bo4') return;
    // High hinge on the rear sphere, lower for a full shovel-crest shove.
    from = card === 'Bo2' ? .16 : .32;
    to = card === 'Bo2' ? .55 : .81;
    if (dig) {
      x = -.095 * load;
      y = .135 * load;
    } else if (card === 'Bo1' && tell) {
      // lob.began is tell zero. The later strike is the rings bursting,
      // not another throw. Round each cumulative gap as lobOn does.
      let i = 0;
      while (i + 1 < throws.length && t >= throws[i + 1]!) i++;
      const kick = 1 - ease((t - throws[i]!) / kickTicks);
      const cock = i + 1 < throws.length ? 1 - kick : 0;
      x = (.095 - .025 * i) * kick - .095 * cock;
      y = -(.13 + .022 * i) * kick + .135 * cock;
    } else if (card === 'Bo1' && strike) {
      return; // detached clods own their impacts
    } else if (recover) {
      x = -.055 * arc;
      y = .08 * settle;
    } else if (card === 'Bo2') {
      x = tell ? -.1 * arc + .045 * load : .135 * (1 - ease(3 * p));
      y = tell ? .11 * load : .085 * settle;
    } else if (card === 'Bo3') {
      x = tell ? .075 * Math.sin(8 * Math.PI * p) * arc : 0;
      y = tell ? .065 * load - .07 * Math.sin(4 * Math.PI * p) ** 2 : .135 * settle;
    } else if (card === 'Bo4') {
      x = tell ? .13 * arc - .1 * load : -.09 * settle;
      y = tell ? -.12 * arc + .14 * load : .13 * settle;
    } else return;
  } else if (look === thief) {
    if (recover && card !== 'R2' && card !== 'R4') return;
    // Above the saddle (row 110/218) the rider and tail turn without
    // sliding the Strider's feet. R3 brings the frill into the turn.
    from = card === 'R3' ? .13 : .43;
    to = card === 'R3' ? .47 : .76;
    if (spill || recover) {
      x = .12 * settle - .045 * arc;
      y = .085 * settle;
    } else if (card === 'R1' && tell) {
      x = -.155 * load + .065 * ease((p - .78) * 5);
      y = .12 * load;
    } else if (card === 'R2') {
      x = tell ? -.14 * load : -.19 + .29 * ease(p * 1.35);
      y = tell ? -.09 * arc : -.075 + .155 * p;
    } else if (card === 'R3') {
      x = tell ? -.14 * arc + .1 * ease((p - .4) * 2) : .145 - .095 * p;
      y = tell ? -.06 * arc + .14 * load : .09 - .14 * arc;
    } else if (card === 'R4') {
      x = tell ? .145 * load : -.175 + .28 * p;
      y = tell ? -.115 * load : .115 * arc;
    } else return;
  } else {
    // Hinge above the drum and bronze claws. A cross starts its second
    // clock only when the Roc returns from out of view on the new lane.
    from = .35;
    to = .83;
    if ((card === 'S1' || card === 'S4') && strike) {
      const flare = ease((p - .72) / .28);
      x = .115 * arc - .085 * flare;
      y = -.18 * (1 - ease(p * 2.8)) + .14 * arc - .145 * flare;
    } else if (card === 'S2' && !recover) {
      x = tell ? -.075 * arc : .105 * settle;
      y = tell ? -.17 * load + .045 * Math.sin(4 * Math.PI * p) : .145 - .235 * p;
    } else if (card === 'S3') {
      x = tell ? -.08 * load : .085 * settle;
      y = recover ? -.19 * load : tell ? .14 - .31 * load : -.125 + .065 * Math.sin(4 * Math.PI * p);
    } else return;
  }
  const dx = w * x, dy = h * y;
  return { dx: dx * Math.cos(rot) - dy * Math.sin(rot), dy: dx * Math.sin(rot) + dy * Math.cos(rot),
    from: -from * h, to: -to * h };
}
