import type { PictureBend, WorldItem } from '../../contracts/world';
import { mireRecruit } from './arrive-la3';

// Heights above the foot anchor. The upper landmark travels in cut space
// while the lower one stays put until the painted _fall replaces the pose.
type Fold = readonly [pivot: number, top: number, across: number, down: number, arc: number];
const folds = new Map<string, Fold>([
  // Hook and shield settle across the knees; the Peddler sinks under his pack.
  ['enemy_la3_bog_drowned', [.16, .69, .19, .32, -.046]],
  ['enemy_la3_mire_troll', [.21, .72, .115, .29, .046]],
  ['enemy_la3_sunken_peddler', [.14, .65, -.092, .24, .065]],
  // The exposed mouth drops past the tail; the mother doubles back over her rings.
  ['enemy_la3_marsh_leech', [.12, .69, .064, .33, .055]],
  ['enemy_la3_leech_broodmother', [.32, .88, .105, .37, -.087]],
  // Fold the throat between the wrists, or pull the shell back over the claws.
  ['enemy_la3_venom_toad', [.14, .57, .068, .21, -.037]],
  ['enemy_la3_mud_lurker', [.2, .69, -.097, .24, .058]],
  ['enemy_la3_bloat_corpse', [.17, .64, -.164, .265, .039]],
  ['enemy_la3_swamp_hag', [.16, .76, .156, .33, .048]],
  ['enemy_la3_bile_belly_troll', [.14, .59, -.106, .25, -.064]],
  ['enemy_la3_coven_mire_witch', [.2, .84, .225, .41, -.052]],
]);

// The plunging needle carries the wing root down to row 92 (174px high).
const dive: Fold = [82/174, 144/174, -.086, .194, -.034];
const open: Fold = [115/174, 171/174, -.12, .22, -.041];
const tucked: Fold = [115/174, 149/174, -.094, .118, -.034];

export function fallLA3(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || !(progress >= 0 && progress <= 1) || !w || !(h > 0)) return;
  if (item.form !== 'regular' && item.form !== 'elite' && item.form !== 'namedElite' &&
      item.form !== 'veteran' && !mireRecruit(item)) return;
  const cut = '/' + item.look;
  if (!/^field-la3(?:-tough|-veteran)?\//.test(key)) return;
  const strike = key.endsWith(cut + '_strike'), stride = key.endsWith(cut + '_stride');
  if (!strike && !stride && !key.endsWith(cut) && !key.endsWith(cut + '_tell')) return;
  const wing = item.look === 'enemy_la3_plague_mosquito';
  const fold = wing ? (strike ? dive : stride ? tucked : open) : folds.get(item.look);
  if (!fold) return;

  // Wings crumple first. Ground bodies give at the joint before their
  // weight pulls them down; neither springs back on the handoff.
  const [pivot, top, across, down, arc] = fold;
  const t = wing ? 1 - (1 - progress)**2 : progress;
  const u = w * (across*t + arc*4*t*(1 - t));
  const v = h * down * t*t;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -pivot*h, to: -top*h, dx: u*c - v*s, dy: u*s + v*c };
}
