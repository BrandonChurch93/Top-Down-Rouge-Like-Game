import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// EN20–21 and EN26, measured from the bottom of the common foot canvas.
// Lower support, working row, trailing reach, plant depth, follow-through.
type Entry = readonly [number, number, number, number, number];
const arrivals = new Map<string, Entry>([
  ['enemy_la6_ash_thrall',       [.18, .48, .105, .074, .063]], // low cleaver
  ['enemy_la6_hellhound',        [.08, .42, .153, .128, .106]], // foreclaws, then muzzle
  ['enemy_la6_obsidian_knight',  [.32, .74, .074, .087, .039]], // slab over the boot
  ['enemy_la6_cinder_acolyte',   [.29, .64, .065, .037, .026]], // palm stays level
  ['enemy_la6_magma_imp',        [.26, .76, .119, .081, .079]], // boiler tips over the belly
  ['enemy_la6_iron_juggernaut',  [.24, .62, .107, .121, .082]], // furnace and fists
  ['enemy_la6_ember_husk',       [.21, .52, .086, .113, .047]], // split chest settles whole
  ['enemy_la6_dread_herald',     [.35, .77, .075, .056, .042]], // brace the fork
  ['enemy_la6_banner_of_ruin',   [.39, .91, .113, .032, .068]], // brazier trails the grip
  ['enemy_la6_dread_champion',   [.19, .56, .139, .096, .091]], // swords over the lead knee
  ['enemy_la6_brimstone_warlock',[.10, .78, .093, .027, .034]], // hem first, crown glides in
]);

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3 - 2*p);
}

export function arriveLA6(item: WorldItem, key: string, w: number, h: number,
  rot: number, progress: number): PictureBend | undefined {
  const { look, form } = item;
  const elite = form === 'elite' || form === 'namedElite' || form === 'veteran';
  const recruit = item.fieldRecruit === true && (form === 'helper' || form === 'event');
  if (item.kind !== 'enemy' || (!elite && form !== 'regular' && !recruit) ||
      item.huntEntry !== undefined ||
      item.state !== undefined || item.card || item.pose === 'air' || item.glamour ||
      item.splitterAge !== undefined || item.raiseRise !== undefined || item.rallyRise !== undefined ||
      item.heldSince !== undefined || item.deadAt !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      !(progress >= 0 && progress < 1) || !w || !(h > 0)) return;
  const profile = arrivals.get(look);
  if (!profile || !(key.endsWith('/' + look) || key.endsWith('/' + look + '_stride'))) return;
  const [pin, row, lag, weight, lead] = profile;

  // The ground step belongs to the scene. Let the heel catch before the
  // upper load swings forward. Elites check that swing before opening up.
  const beat = progress*(elite ? 4 : 3);
  const plant = ease(beat), follow = ease(beat - 1), brace = ease(beat - 2);
  const check = elite ? brace - ease(beat - 3) : 0;
  const along = Math.sign(w)*h*(lag*(-1 + .62*plant + .38*follow) + lead*(follow - brace - .32*check));
  const down = h*weight*(plant - .54*follow - .46*brace + .19*check);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -pin*h, to: -row*h, dx: along*c - down*s, dy: along*s + down*c };
}
