import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Share the walk and flight supports: adding a hit must not shift the
// heels, the Warlock's torn hem, or the Drake's low jaw and claws.
type Hit = readonly [pin: number, load: number, pull: number, dip: number, heavy?: boolean];
const hits = new Map<string, Hit>([
  ['enemy_la6_ash_thrall',        [.18, .48, .066, .031]],
  ['enemy_la6_hellhound',         [.085, .42, .074, .048]],
  ['enemy_la6_obsidian_knight',   [.32, .74, .039, .053, true]],
  ['enemy_la6_cinder_acolyte',    [.29, .64, .052, .021]],
  ['enemy_la6_magma_imp',         [.26, .76, .067, .038]],
  ['enemy_la6_iron_juggernaut',   [.24, .62, .045, .068, true]],
  ['enemy_la6_ember_husk',        [.21, .52, .041, .054, true]],
  ['enemy_la6_dread_herald',      [.35, .77, .054, .024]],
  ['enemy_la6_banner_of_ruin',    [.39, .91, .062, .019]],
  ['enemy_la6_ash_drake',         [.31, .82, .088, .084]],
  ['enemy_la6_dread_champion',    [.19, .56, .059, .051, true]],
  ['enemy_la6_brimstone_warlock', [.10, .78, .049, .026]],
]);

function ease(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3 - 2*p);
}

export function hitLA6(item: WorldItem, key: string, w: number, h: number,
  rot: number, progress: number): PictureBend | undefined {
  const { form, look } = item;
  const elite = form === 'elite' || form === 'namedElite' || form === 'veteran';
  if (item.kind !== 'enemy' || (!elite && form !== 'regular' && form !== 'helper' && form !== 'event') ||
      item.state !== undefined || item.card || item.deadAt !== undefined || item.heldSince !== undefined ||
      item.glamour || item.raiseRise !== undefined || item.rallyRise !== undefined ||
      item.flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.leaving | FLAG.untargetable) ||
      !w || !(h > 0 && progress >= 0 && progress <= 1)) return;
  const hit = hits.get(look);
  const stride = key.endsWith('/' + look + '_stride');
  if (!hit || (!stride && !key.endsWith('/' + look))) return;
  const [pin, load, pull, dip, heavy] = hit;
  const wing = look === 'enemy_la6_ash_drake';
  const t = progress*(heavy || elite ? 3 : 2);
  const peak = ease(t), settle = 1 - ease(t - 1);
  // The heavy shoulder takes the blow before the breastplate catches up.
  // Elites hold the stagger through the second key before bracing.
  const brace = heavy || elite ? 1 - ease(t - 2) : settle;
  let back = (.55 + .45*peak)*brace;
  let down = (.22 + .78*peak)*brace;
  if (heavy || elite) {
    back *= .76 + .24*settle;
    down = (.27 + .73*ease(t - .55))*brace;
  }
  if (wing) {
    // Draw the long trailing membrane in toward the spine. The lowered
    // stride cut has already spent part of the tuck, unlike the high tip.
    back *= stride ? -.68 : -1;
    down *= stride ? .56 : 1;
  }
  const u = -Math.sign(w)*h*pull*back, v = h*dip*down;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -pin*h, to: -load*h, dx: u*c - v*s, dy: u*s + v*c };
}
