import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Height from the feet to the leading landmark on the approved tell and strike cuts.
// A tier changes the pack prefix, not the row of the shield, jaws, blade or hub.
const shields = new Map([
  ['enemy_la2_barkskin_treant', [.48, .55]],
  ['enemy_la3_mire_troll', [.39, .52]],
  ['enemy_la4_sandstone_golem', [.54, .44]],
  ['enemy_la5_icebound_huskarl', [.47, .55]],
  ['enemy_la6_obsidian_knight', [.53, .52]],
  ['enemy_la7_blackthorn_knight', [.53, .54]],
  ['enemy_la8_marble_praetor', [.39, .45]],
]);
const flankers = new Map([
  ['enemy_la2_dire_wolf', [.42, .62]],
  ['enemy_la3_marsh_leech', [.38, .51]],
  ['enemy_la4_jackal_raider', [.57, .54]],
  ['enemy_la5_snow_stalker', [.33, .43]],
  ['enemy_la6_hellhound', [.34, .64]],
  ['enemy_la7_gloam_hound', [.24, .29]],
  ['enemy_la8_brazen_eye_wheel', [.48, .49]],
]);

export function eliteCloseBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, _w: number, h: number, _rot: number): PictureBend | undefined {
  if (item.form !== 'elite' || item.glamour || item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const guard = item.card === 'Braced Shove, elite Heavy Shieldbearer';
  if (!guard && item.card !== 'Crossing Pair, elite Pack Flanker') return;
  const tell = item.state === 'tell';
  if (!tell && item.state !== 'strike') return;
  const suffix = tell ? '_tell' : '_strike';
  if (!key.endsWith(suffix)) return;
  const rows = (guard ? shields : flankers).get(key.slice(key.lastIndexOf('/') + 1, -suffix.length));
  if (!rows || item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const t = (sink.now - item.stateSince) / Math.max(1, item.until - item.stateSince);
  if (t < 0 || t >= 1) return;

  // Brace behind the rim or gather at the shoulders. Punch through the fan on
  // release; the pair goes long earlier, then lands and settles on each cut.
  const size = h * (item.flags & FLAG.reduceMotion ? .35 : 1);
  const coil = Math.sin(t * Math.PI * .5);
  const drive = Math.max(0, 1 - Math.abs(t - (guard ? .5 : .25)) * 2);
  const settle = Math.max(0, 1 - t) ** 2;
  const reach = size * (tell ? -(guard ? .075 : .10) * coil
    : (guard ? .11 : .075) * settle + .085 * drive);
  const drop = tell ? (guard ? -.04 : .05) * coil * coil
    : (guard ? .04 : .025) * Math.sin(Math.PI * t) * (2 * t - 1);
  // angle is the current lock in world space, including the return cut's fresh aim.
  return { from: 0, to: -h * rows[tell ? 0 : 1]!,
    dx: Math.cos(item.angle) * reach, dy: Math.sin(item.angle) * reach + size * drop };
}
