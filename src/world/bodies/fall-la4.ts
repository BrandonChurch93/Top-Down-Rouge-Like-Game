import type { PictureBend, WorldItem } from '../../contracts/world';

// The standing and action cuts share a foot anchor. Pin the lower rows
// there and close the silhouette towards the mass left in the fallen cut.
interface Fold {
  pin: number;
  full: number;
  across: number;
  down: number;
  heavy?: true;
}

const folds: Record<string, Fold | undefined> = {
  // Tuck the scarab legs under the dome; leave room for the taller smoke plume.
  enemy_la4_sand_skitterer: { pin: .12, full: .61, across: -.064, down: .26 },
  enemy_la4_cinder_scarab: { pin: .09, full: .48, across: -.042, down: .21 },
  // The trophy and blades tumble towards the leading paw.
  enemy_la4_jackal_raider: { pin: .14, full: .68, across: .117, down: .34 },
  // The brow sinks between the fist and the shield as both knees give.
  enemy_la4_sandstone_golem: { pin: .13, full: .75, across: .063, down: .42, heavy: true },
  enemy_la4_sun_cult_archer: { pin: .13, full: .76, across: .144, down: .44 },
  // Curl the raised stinger back over the shell, keeping both pincers down.
  enemy_la4_dune_scorpion: { pin: .31, full: .86, across: -.136, down: .35, heavy: true },
  // The hood falls into its funnel; the tall crown tips onto the staff side.
  enemy_la4_sand_wraith: { pin: .09, full: .73, across: -.094, down: .43 },
  enemy_la4_mirage_priest: { pin: .12, full: .84, across: .174, down: .49 },
  enemy_la4_dune_wyrmling: { pin: .21, full: .82, across: -.123, down: .39 },
  // Close the primaries onto the back. The field owns the descent itself.
  enemy_la4_desert_roc_chick: { pin: .36, full: .94, across: .132, down: .34 },
  enemy_la4_obsidian_scarab_guard: { pin: .13, full: .64, across: -.078, down: .29, heavy: true },
  enemy_la4_sun_priestess: { pin: .11, full: .86, across: .204, down: .54 },
};

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

export function fallLA4(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const { look, form } = item;
  const fold = folds[look];
  if (item.kind !== 'enemy' || form === 'boss' || form === 'lord' || !fold || !Object.hasOwn(folds, look)) return;
  const base = key.startsWith('field-la4-tough/') ? 'field-la4-tough/' + look
    : key.startsWith('field-la4-veteran/') ? 'field-la4-veteran/' + look : 'field-la4/' + look;
  const stride = key === base + '_stride', strike = key === base + '_strike';
  if (key !== base && !strike && !stride && key !== base + '_tell') return;

  const elite = form === 'elite' || form === 'namedElite' || form === 'veteran';
  const bird = look === 'enemy_la4_desert_roc_chick';
  const lock = fold.heavy || elite ? .31 : .21;
  const recoil = ease(progress / lock) * (1 - ease((progress - lock) / .36));
  const tip = ease((progress - lock) / (fold.heavy || elite ? .42 : .72));
  const drop = ease((progress - (fold.heavy ? .44 : lock)) / (fold.heavy ? .56 : 1 - lock));
  // The low wing and the lunging jaws are already closer to the floor.
  const lowWing = bird && (stride || strike);
  const lowJaw = strike && look === 'enemy_la4_sand_skitterer';
  const pin = lowWing ? .29 : fold.pin;
  const x = w * (fold.across * tip - (bird ? .022 : strike ? .076 : .045) * recoil);
  const y = h * (fold.down * drop * (lowWing || lowJaw ? .7 : 1) - (fold.heavy ? .012 : .042) * recoil);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { dx: x * c - y * s, dy: x * s + y * c, from: -pin * h, to: -fold.full * h };
}
