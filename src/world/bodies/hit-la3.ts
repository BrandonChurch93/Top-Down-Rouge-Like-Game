import type { PictureBend, WorldItem } from '../../contracts/world';
import { mireRecruit } from './arrive-la3';

// Share the walk's planted landmarks; the displacement is additional to
// the gait, not a replacement stance. Pull is measured in signed widths.
type Joint = readonly [plant: number, shoulder: number, pull: number, dip: number, heavy?: boolean];
const joints = new Map<string, Joint>([
  ['enemy_la3_bog_drowned', [.17, .60, .066, .032]],
  ['enemy_la3_marsh_leech', [.12, .65, .055, .057]],
  ['enemy_la3_mire_troll', [.21, .69, .052, .054, true]],
  ['enemy_la3_venom_toad', [.13, .46, .045, .041]],
  ['enemy_la3_bloat_corpse', [.18, .52, .054, .035]],
  ['enemy_la3_leech_broodmother', [.31, .82, .073, .069, true]],
  ['enemy_la3_swamp_hag', [.16, .77, .075, .03]],
  ['enemy_la3_mud_lurker', [.22, .63, .061, .042]],
  ['enemy_la3_sunken_peddler', [.14, .65, .051, .039]],
  ['enemy_la3_bile_belly_troll', [.13, .49, .06, .052]],
  ['enemy_la3_coven_mire_witch', [.18, .86, .078, .032]],
]);

export function hitLA3(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const elite = item.form === 'elite' || item.form === 'namedElite' || item.form === 'veteran';
  if (item.kind !== 'enemy' || (!elite && item.form !== 'regular' && !mireRecruit(item)) || item.deadAt !== undefined ||
      item.card || (item.state && item.state !== 'move' && item.state !== 'idle') ||
      item.pose === 'under' || !w || !(h > 0) || !(progress >= 0 && progress <= 1)) return;
  const base = (key.startsWith('field-la3-tough/') ? 'field-la3-tough/' :
    key.startsWith('field-la3-veteran/') ? 'field-la3-veteran/' : 'field-la3/') + item.look;
  const stride = key === base + '_stride';
  if (!stride && key !== base) return;

  const p = progress, release = 1 - p, c = Math.cos(rot), s = Math.sin(rot);
  let from: number, to: number, u: number, v: number;
  if (item.look === 'enemy_la3_plague_mosquito') {
    // End the shear above the lower fan. The upper leading edge starts
    // 22px lower on stride, so it has less room to tuck toward the thorax.
    from = -(stride ? 119 : 129)/174*h;
    to = -(stride ? 149 : 171)/174*h;
    const tuck = release*(1 + p);
    u = w*(stride ? .048 : .074)*tuck;
    v = h*(stride ? .012 : .021)*tuck;
  } else {
    const joint = joints.get(item.look);
    if (!joint) return;
    const [plant, shoulder, pull, dip, heavy] = joint;
    from = -plant*h;
    to = -shoulder*h;
    // The shield or coil dips on impact before the mass follows. Elites
    // take a full stagger between first contact and the planted brace.
    const lag = 4*p*release;
    const recoil = heavy ? .26*release + .86*lag :
      elite ? .6*release + .82*lag : release*(1 - 1.48*p);
    u = -w*pull*recoil;
    v = h*dip*(heavy ? release*(1 + p) : elite ? .52*release + .72*lag : lag - .28*release);
  }
  return { from, to, dx: u*c - v*s, dy: u*s + v*c };
}
