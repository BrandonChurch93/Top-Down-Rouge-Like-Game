import type { PictureBend, WorldItem } from '../../contracts/world';

// Bottom-anchored LA6 field cuts. Support and load are heights from the
// floor; carry is signed toward the face. Drop stays below the hinge span
// so the art never turns inside out before the painted _fall takes over.
type Fold = readonly [support: number, load: number, carry: number, drop: number, delay: number];
const folds = new Map<string, Fold>([
  ['enemy_la6_ash_thrall',      [.10, .74, .086, .45, .15]], // kettle helm onto the cleaver
  ['enemy_la6_hellhound',       [.08, .58, .103, .22, .08]], // forelegs give under the jaw
  ['enemy_la6_obsidian_knight', [.17, .81, .129, .39, .26]], // visor over the planted slab
  ['enemy_la6_cinder_acolyte',  [.10, .76, .115, .42, .12]], // hood and casting arm
  ['enemy_la6_magma_imp',       [.12, .72, .096, .35, .20]], // boiler rolls over the belly
  ['enemy_la6_iron_juggernaut', [.14, .71, .156, .32, .29]], // wedge down between the fists
  ['enemy_la6_ember_husk',      [.14, .62,-.084, .25, .27]], // chest rocks back onto the shell
  ['enemy_la6_dread_herald',    [.11, .79,-.102, .44, .17]], // halo falls behind the fork
  ['enemy_la6_banner_of_ruin',  [.12, .91, .194, .55, .23]], // pole top follows the knees
  ['enemy_la6_ash_drake',       [.29, .88,-.128, .32, .20]], // fold the spar, not the air drop
  ['enemy_la6_dread_champion',  [.12, .73, .115, .38, .25]], // buckle over the low swords
  ['enemy_la6_brimstone_warlock',[.08, .78,-.113, .43, .13]], // crown sinks into the robe
]);

export function fallLA6(item: WorldItem, key: string, w: number, h: number,
  rot: number, progress: number): PictureBend | undefined {
  const { form, look } = item;
  if (item.kind !== 'enemy' || item.deadAt === undefined || !w || !(h > 0) ||
      !(progress >= 0 && progress <= 1) ||
      (form !== 'regular' && form !== 'elite' && form !== 'namedElite' && form !== 'veteran' &&
       form !== 'helper' && form !== 'event')) return;
  const fold = folds.get(look);
  if (!fold) return;
  const cut = key.slice(key.lastIndexOf('/') + 1);
  if (cut !== look && cut !== look + '_stride' && cut !== look + '_tell' && cut !== look + '_strike') return;
  const [support, load, carry, drop, delay] = fold;
  // First the legs yield, then the load overtakes them. A retained
  // outstretched strike starts further forward than a gathered tell.
  const t = Math.max(0, (progress - delay)/(1 - delay));
  const swing = t*t*(3 - 2*t);
  const travel = cut.endsWith('_strike') ? .67 : cut.endsWith('_tell') ? 1.12 : 1;
  const u = Math.sign(w)*h*carry*travel*swing;
  const v = h*drop*(.31*progress + .69*swing);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -support*h, to: -load*h, dx: u*c - v*s, dy: u*s + v*c };
}
