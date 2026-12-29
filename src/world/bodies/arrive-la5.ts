import type { PictureBend, WorldItem } from '../../contracts/world';
import { paceLA5 } from './pace-la5';

// Plant, take the load, open. Offsets from the first pursuit contact in
// hundredths of height; elites have time to show the open pose separately.
type Offset = readonly [reach: number, drop: number];
type Arrival = readonly [Offset, Offset, Offset];
const arrivals: Record<string, Arrival> = {
  // Sword and ruff trail the leading boot and paws respectively.
  enemy_la5_frost_draugr: [[-9, -4], [12, 6], [4, -3]],
  enemy_la5_snow_stalker: [[-18, -8], [-5, 7], [3, -6]],
  // The shield comes across late; the javelin stays high over the grip.
  enemy_la5_icebound_huskarl: [[-10, -3], [8, 8], [6, 1]],
  enemy_la5_rime_javelineer: [[-6, -6], [8, 3], [3, -5]],
  enemy_la5_shatter_wisp: [[-11, -8], [2, 6], [-3, -4]],
  // Catch the horn weight on the front hooves before levelling the neck.
  enemy_la5_glacial_ram: [[-13, -6], [6, 10], [-4, 2]],
  enemy_la5_frost_revenant: [[-16, 8], [-5, -6], [1, 3]],
  enemy_la5_runecarver: [[9, -3], [-5, 6], [4, 2]],
  enemy_la5_ice_burrower: [[-14, 10], [-9, -9], [3, -3]],
  // EN25: shoulder the axe on entry; lift the orb above the hood.
  enemy_la5_frost_giant_jarl: [[-7, 8], [9, 10], [6, -2]],
  enemy_la5_blizzard_caller: [[-10, 4], [-6, -6], [3, -9]],
};

export function arriveLA5(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const elite = item.form === 'elite' || item.form === 'namedElite' || item.form === 'veteran';
  if (!(progress >= 0 && progress < 1) || item.pose === 'out' || item.glamour || !Object.hasOwn(arrivals, item.look) ||
      (!elite && item.form !== 'regular' && item.form !== 'helper' && item.form !== 'event')) return;
  // Cut Loose grants safety, not a stop. Once the traces part the helpers
  // chase during grace, so let the pursuit clock alternate their paws.
  if (item.look === 'enemy_la5_snow_stalker' && item.form === 'helper' && (item.speed ?? 0) > 0) return;
  // Use the actual packed cut's foot pin and working row. This also keeps
  // the same exclusions as pursuit (air, underground, attacks and holds).
  const contact = paceLA5(item, key, w, h, rot, key.endsWith('_stride') ? 0 : .5);
  if (!contact) return;
  const [plant, brace, open] = arrivals[item.look]!;
  const beat = progress * (elite ? 3 : 2);
  const start = beat < 1 ? plant : beat < 2 ? brace : open;
  const end = beat < 1 ? brace : elite && beat < 2 ? open : undefined;
  const t = beat % 1, mix = t*t*(3 - 2*t);
  const u = .01*h*Math.sign(w)*(start[0]*(1-mix) + (end?.[0] ?? 0)*mix);
  const v = .01*h*(start[1]*(1-mix) + (end?.[1] ?? 0)*mix);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: contact.from, to: contact.to,
    dx: contact.dx + u*c - v*s, dy: contact.dy + u*s + v*c };
}
