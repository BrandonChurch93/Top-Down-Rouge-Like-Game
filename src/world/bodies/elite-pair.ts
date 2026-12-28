import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { pickWord } from '../../data/index';
import { FLAG } from '../sheets/words';

// Distance above the planted foot, as a share of each tell and strike cut:
// the raking hand or mandible, and the split shell's closing lip.
const rakeRows = new Map([
  ['enemy_la2_briar_thrall', [.5, .55]],
  ['enemy_la3_bog_drowned', [.57, .73]],
  ['enemy_la4_sand_skitterer', [.5, .29]],
  ['enemy_la5_frost_draugr', [.59, .49]],
  ['enemy_la6_ash_thrall', [.31, .61]],
  ['enemy_la7_redcap_cutthroat', [.37, .6]],
  ['enemy_la8_marble_acolyte', [.58, .47]],
]);
const snapRows = new Map([
  ['enemy_la2_bramble_pod', [.43, .48]],
  ['enemy_la3_leech_broodmother', [.79, .62]],
  ['enemy_la4_sand_wraith', [.71, .36]],
  ['enemy_la5_frost_revenant', [.83, .49]],
  ['enemy_la6_ember_husk', [.55, .55]],
  ['enemy_la7_glamour_changeling', [.44, .64]],
  ['enemy_la8_shattered_idol', [.48, .49]],
]);

export function elitePairBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, _rot: number): PictureBend | undefined {
  if (item.form !== 'elite' || item.glamour || item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const rake = item.card === 'Raking Pair, elite Swarmer';
  if (!rake && item.card !== 'Elite Shell Snap, elite Splitter') return;
  const tell = item.state === 'tell';
  if (!tell && item.state !== 'strike') return;
  const suffix = tell ? '_tell' : '_strike';
  if (!key.endsWith(suffix)) return;
  const rows = (rake ? rakeRows : snapRows).get(key.slice(key.lastIndexOf('/') + 1, -suffix.length));
  if (!rows || item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const t = (sink.now - item.stateSince) / Math.max(1, item.until - item.stateSince);
  if (t < 0 || t >= 1) return;

  const quiet = item.flags & FLAG.reduceMotion;
  const size = h * (quiet ? .35 : 1);
  const load = Math.sin(Math.min(1, t * 1.45) * Math.PI / 2);
  const x = Math.cos(item.angle), y = Math.sin(item.angle);
  let along: number, across: number;
  if (rake) {
    // Same screen-side weapon as the sim's second-fan turn, renewed on each lock.
    const hand = pickWord('elite_boar_raider_weapon_hand') === 'right' ? 1 : -1;
    const side = (Math.abs(x) < 1e-8 ? Math.sign(w) : Math.sign(x)) * hand;
    along = tell ? -.06 * load : .1 * (1 - t * t);
    across = side * (tell ? .085 * load : .085 * Math.cos(Math.PI * Math.min(1, t * 1.4)));
  } else {
    // Load without advancing. A single tremor precedes the clamp; the lip
    // crosses the centreline, opens again and falls back under the shell.
    const quiver = !quiet && t > .75 ? .014 * Math.sin(8 * Math.PI * t) : 0;
    along = tell ? 0 : .13 * (1 - t * t);
    across = tell ? -.055 * load + quiver : -.055 * Math.cos(2 * Math.PI * t) * (1 - t);
  }
  return { from: 0, to: -h * rows[tell ? 0 : 1]!,
    dx: size * (along * x - across * y), dy: size * (along * y + across * x) };
}
