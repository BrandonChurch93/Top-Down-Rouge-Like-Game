import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Same lower pins as the pursuit cuts. Pull the painted working row
// away from the hit without dragging the planted boot, paw or pillar.
type Hit = readonly [pin: number, row: number, pull: number, dip: number];
const hits: Record<string, Hit> = {
  enemy_la5_frost_draugr: [.19, .77, .09, -.023],
  enemy_la5_snow_stalker: [.25, .56, .105, .042],
  enemy_la5_icebound_huskarl: [.17, .54, .063, .054],
  enemy_la5_rime_javelineer: [.26, .69, .08, -.036],
  enemy_la5_shatter_wisp: [.11, .29, .056, -.025],
  enemy_la5_glacial_ram: [.19, .51, .075, .062],
  enemy_la5_frost_revenant: [.13, .65, .095, -.043],
  enemy_la5_runecarver: [.2, .71, .061, .037],
  enemy_la5_ice_burrower: [.23, .63, .079, .067],
  enemy_la5_frost_giant_jarl: [.24, .87, .093, .056],
  enemy_la5_blizzard_caller: [.21, .7, .083, -.033],
};
// EN19-4: only the near spar rises above the far wing (rows 38 / 25).
const lowWing: Hit = [1 - 38/108, 1 - 16/108, .083, .065];
const highWing: Hit = [1 - 25/108, 1 - 5/108, .105, .077];

export function hitLA5(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const { look, form } = item;
  const elite = form === 'elite' || form === 'namedElite' || form === 'veteran';
  if (item.kind !== 'enemy' || (!elite && form !== 'regular' && form !== 'event' && form !== 'helper') ||
      item.deadAt !== undefined || item.state !== undefined || item.card || item.glamour || item.pale !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      item.pose === 'under' || item.pose === 'out' || !(progress >= 0 && progress <= 1) || !w || h <= 0) return;
  const pack = key.startsWith('field-la5-tough/') ? 'field-la5-tough/' :
    key.startsWith('field-la5-veteran/') ? 'field-la5-veteran/' : 'field-la5/';
  const base = pack + look, stride = key === base + '_stride';
  if (!stride && key !== base) return;
  const wing = look === 'enemy_la5_crag_wyvern';
  if (!wing && (!Object.hasOwn(hits, look) || item.pose === 'air')) return;
  const [pin, row, pull, dip] = wing ? (stride ? lowWing : highWing) : hits[look]!;
  const heavy = look === 'enemy_la5_icebound_huskarl' || look === 'enemy_la5_glacial_ram';
  // Immediate recoil. Shield and horn mass follows the initial dip;
  // elites finish a wider stagger before the brace.
  const lag = !wing && (heavy || elite);
  const phase = lag ? .42 : .22;
  const t = Math.min(1, progress/phase);
  const load = t*t*(3 - 2*t);
  const r = Math.max(0, (progress - phase)/(1 - phase));
  const release = 1 - r*r*(3 - 2*r);
  const u = -Math.sign(w)*h*pull*release*(lag ? .42 + .58*load : 1);
  const v = h*dip*release*(lag && !heavy ? .45 + .55*load : 1 - .36*load);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -pin*h, to: -row*h, dx: u*c - v*s, dy: u*s + v*c };
}
