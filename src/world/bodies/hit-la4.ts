import type { PictureBend, WorldItem } from '../../contracts/world';
import { freeSandRecruit } from './arrive-la4';

// Match the planted rows of the walking cut. Pull is a share of signed
// width; dip is the weight that catches up after the shoulders recoil.
interface Hinge { pin: number; full: number; pull: number; dip: number; heavy?: true }
const hinges: Record<string, Hinge | undefined> = {
  enemy_la4_sand_skitterer: { pin: .21, full: .54, pull: .039, dip: .032 },
  enemy_la4_jackal_raider: { pin: .16, full: .59, pull: .061, dip: .043 },
  enemy_la4_sandstone_golem: { pin: .19, full: .63, pull: .046, dip: .062, heavy: true },
  enemy_la4_dune_scorpion: { pin: .32, full: .76, pull: .068, dip: .052, heavy: true },
  enemy_la4_sun_cult_archer: { pin: .17, full: .57, pull: .048, dip: .038 },
  enemy_la4_cinder_scarab: { pin: .15, full: .39, pull: .032, dip: .026 },
  enemy_la4_sand_wraith: { pin: .16, full: .68, pull: .074, dip: .036 },
  enemy_la4_mirage_priest: { pin: .19, full: .79, pull: .055, dip: .032 },
  enemy_la4_dune_wyrmling: { pin: .32, full: .78, pull: .078, dip: .048 },
  enemy_la4_obsidian_scarab_guard: { pin: .18, full: .51, pull: .044, dip: .054, heavy: true },
  enemy_la4_sun_priestess: { pin: .15, full: .83, pull: .062, dip: .039 },
};

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

export function hitLA4(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const { look, form } = item;
  const elite = form === 'elite' || form === 'namedElite' || form === 'veteran';
  if (item.kind !== 'enemy' || (form !== 'regular' && !elite && !freeSandRecruit(item)) || item.card || item.state ||
    item.deadAt !== undefined || !(progress >= 0 && progress < 1)) return;
  const base = key.startsWith('field-la4-tough/') ? 'field-la4-tough/' + look
    : key.startsWith('field-la4-veteran/') ? 'field-la4-veteran/' + look : 'field-la4/' + look;
  const stride = key === base + '_stride';
  if (!stride && key !== base) return;

  let pin: number, full: number, x: number, y: number;
  if (look === 'enemy_la4_desert_roc_chick') {
    // Only the raised primaries reach above row 27: near on base, far on
    // stride. Fold that tip inward without pulling the beak or talons down.
    pin = 1 - 27 / 123;
    full = 1 - 5 / 123;
    const tuck = 1 - ease((progress - .16) / .84);
    x = (stride ? -.071 : .085) * tuck;
    y = .049 * tuck;
  } else {
    const hinge = hinges[look];
    if (!hinge || !Object.hasOwn(hinges, look)) return;
    ({ pin, full } = hinge);
    const { pull, dip, heavy } = hinge;
    // The heavy shield and shell dip on contact, then follow the stagger.
    // Elites take a beat to reach full recoil before bracing over the feet.
    const catchUp = ease(progress / (elite ? .38 : .46));
    const brace = ease((progress - (elite || heavy ? .42 : .12)) / (elite || heavy ? .58 : .88));
    const load = ease(progress / (heavy ? .53 : .39)) * (1 - ease((progress - .53) / .47));
    const recoil = (elite ? .56 + .71 * catchUp : heavy ? .45 + .55 * catchUp : 1) * (1 - brace);
    x = -pull * recoil;
    y = dip * ((heavy ? .32 : -.62) * (1 - catchUp) + load);
  }
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -pin * h, to: -full * h, dx: x * w * c - y * h * s, dy: x * w * s + y * h * c };
}
