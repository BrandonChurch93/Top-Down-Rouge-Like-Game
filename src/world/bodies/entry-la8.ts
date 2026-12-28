import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

// Each pair is the signed reach and drop, in shares of the standing cut's
// height, at a key's onset. The last key eases back to the untouched cut.
type Pose = readonly [number, number];
type Entry = readonly [base: number, grip: number, a: Pose, b: Pose, c: Pose, d: Pose];
const arrivals: Readonly<Record<string, Entry | undefined>> = {
  // Helm rises, heel takes the weight, both grips carry the column across.
  enemy_la8_gold_seam_titan: [.13, .5, [-.065, .14], [.04, .075], [-.085, -.065], [.035, -.025]],
  // Straighten the slanted sceptre from its low ferrule, then centre the fan.
  enemy_la8_arbiter_of_rays: [.16, .79, [-.065, .12], [-.08, .015], [.108, -.065], [.025, -.04]],
  // The hanging bowl is just above the hem; swing and lift it only once.
  enemy_la8_smoke_chain_bearer: [.09, .35, [-.105, .015], [.09, .025], [.025, -.112], [-.035, -.055]],
  // Drop into hover, bank the wings back and lift the head between both arms.
  enemy_la8_seraph_of_the_long_watch: [.08, .51, [-.055, -.125], [.07, .108], [-.06, -.09], [.045, -.035]],
  // High astrolabe, upright standard, plant, then raise the low mace hand.
  enemy_la8_hierarch_of_the_host: [.15, .4, [-.08, -.04], [0, -.115], [0, .06], [-.052, -.07]],
  // Keep the rear axle still while the driver rocks against the reins.
  enemy_la8_treasury_chariot: [.4, .75, [-.125, -.05], [.115, .075], [-.075, -.025], [.025, .035]],
};
const keyS = settingNumber('boss_entry_key_s');
const second = ticksOf(keyS), third = ticksOf(2*keyS), fourth = ticksOf(3*keyS);
const rest: Pose = [0, 0];

export function entryBendLA8(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, _rot: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss' || item.state !== 'entry' || item.card ||
      item.deadAt !== undefined || item.pale !== undefined || item.censerOut ||
      item.pose === 'out' || item.pose === 'under' ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.open | FLAG.reduceMotion)) return;
  const entry = arrivals[item.look];
  if (!entry || (key !== 'field-la8/'+item.look && key !== 'field-la8-dread/'+item.look)) return;
  const { stateSince, until } = item;
  if (stateSince === undefined || until === undefined || sink.now === undefined) return;
  // Use the same absolute boundaries as entryKeyBegins. A re-listed body,
  // thaw or resumed draw cannot start a new clock or replay a finished key.
  const age = sink.now-stateSince, span = until-stateSince;
  if (!(age >= 0 && age < span && span > fourth)) return;
  const [base, grip, a, b, c, d] = entry;
  function between(start: Pose, end: Pose, u: number): PictureBend {
    const p = u*u*(3-2*u);
    return { from: -base*h, to: -grip*h,
      dx: (start[0]+(end[0]-start[0])*p)*Math.sign(w)*h,
      dy: (start[1]+(end[1]-start[1])*p)*h };
  }
  if (age < second) return between(a, b, age/second);
  if (age < third) return between(b, c, (age-second)/(third-second));
  if (age < fourth) return between(c, d, (age-third)/(fourth-third));
  return between(d, rest, (age-fourth)/(span-fourth));
}
