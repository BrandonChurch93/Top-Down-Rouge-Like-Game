import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const beat = ticksOf(settingNumber('boss_entry_key_s'));
function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3-2*p);
}

/** Three authored arrivals, then ease into the standing cut on the fourth
 * key. Only the fight's entry clock matters, never first sight or gait. */
export function entryBendLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'boss' || item.state !== 'entry' || item.deadAt !== undefined ||
      item.pale !== undefined || item.glamour || item.pose === 'out' || item.pose === 'under' ||
      item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.reduceMotion | FLAG.untargetable)) return;
  const { stateSince: start, until: end } = item, now = sink.now;
  if (start === undefined || end === undefined || now === undefined || now < start || now >= end) return;
  if (key !== (item.picture === 2 ? 'field-la5-dread/' : 'field-la5/') + item.look) return;

  const age = now-start;
  const lift = ease(age/beat), plant = ease(age/beat-1);
  const rest = ease((age-2*beat)/Math.max(1, end-start-2*beat-1));
  const pose = (first: number, second: number, third: number) =>
    first*(1-lift) + second*(lift-plant) + third*(plant-rest);
  const c = Math.cos(rot), s = Math.sin(rot);
  function bend(from: number, to: number, across: number, down: number): PictureBend {
    const u = Math.sign(w)*h*across, v = h*down;
    return { from: -from*h, to: -to*h, dx: u*c-v*s, dy: u*s+v*c };
  }
  switch (item.look) {
    case 'enemy_la5_avalanche_ettin':
      // The trunk lies across the two heads; haul it up, then brace low.
      return bend(.26, .8, pose(-.085, .045, .09), pose(.09, -.085, .105));
    case 'enemy_la5_frostbow_draugr':
      // Bow hand at the belt: lift to the chest, test the half-draw.
      return bend(.24, .56, pose(.025, .09, -.095), pose(.08, -.085, -.035));
    case 'enemy_la5_icebound_mortarman':
      // Set the tube low against the hip, then pat the stone lip.
      return bend(.22, .51, pose(-.085, .075, .025), pose(-.03, .11, -.045));
    case 'enemy_la5_crag_wyvern_matriarch':
      // Brake with the wing roots. Leave the talons and gripped ice fixed.
      return bend(.34, .8, pose(-.07, .105, -.035), pose(-.145, .135, -.09));
    case 'enemy_la5_mammoth_bull':
      // Banner snap only above the rail. The separate crew seats start at
      // row 51 of 247, so neither seat nor the greaves inherit the bend.
      return bend(.80, .99, pose(.045, -.105, .04), pose(.025, -.03, .02));
    case 'enemy_la5_draugr_sled_robber':
      // Whip the traces from the waist above the chests, not the runners.
      return bend(.58, .87, pose(.095, -.13, .045), pose(.085, -.065, .015));
  }
}
