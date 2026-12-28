import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// A scripted crossing can wear the same field cut as an ambush or ring.
// Only the scene knows which event bodies and helpers are free fighters.
export function freeSandRecruit(item: WorldItem): boolean {
  return item.fieldRecruit === true && (item.form === 'event' || item.form === 'helper') &&
    item.heldSince === undefined && item.clearedAt === undefined && item.pale === undefined &&
    !item.glamour && item.splitterAge === undefined && item.raiseRise === undefined &&
    item.rallyRise === undefined && item.huntEntry === undefined &&
    item.pose !== 'under' && item.pose !== 'out' &&
    !(item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.open | FLAG.reduceMotion));
}

// Foot-anchored cuts. Hold everything below pin; carry rows above full
// together. Each pair moves the upper mass in signed widths and heights.
type Pose = readonly [reach: number, drop: number];
interface Landing {
  pin: number;
  full: number;
  poses: readonly [Pose, Pose, Pose];
  brace: Pose;
}

const landings: Record<string, Landing | undefined> = {
  // Front legs catch the shell; the jaws skim low before opening out.
  enemy_la4_sand_skitterer: {
    pin: .21, full: .54, poses: [[-.065, -.046], [.048, .082], [.034, -.025]], brace: [-.022, .045],
  },
  // Stop on the leading paw, fold at the belt, bring the trophy shoulder through.
  enemy_la4_jackal_raider: {
    pin: .17, full: .58, poses: [[-.088, -.048], [-.025, .104], [.061, .016]], brace: [.028, .078],
  },
  // The slab heel stops well before the weight of the shield.
  enemy_la4_sandstone_golem: {
    pin: .19, full: .62, poses: [[-.091, -.018], [.043, .088], [.023, -.021]], brace: [.065, .04],
  },
  // Keep nock and bow together over the braced front sandal.
  enemy_la4_sun_cult_archer: {
    pin: .17, full: .56, poses: [[-.048, -.034], [.039, .056], [-.028, -.012]], brace: [.017, -.029],
  },
  // Tuck the short legs under the smoking dome, not the smoke into the shell.
  enemy_la4_cinder_scarab: {
    pin: .15, full: .4, poses: [[-.057, -.024], [.061, .049], [.026, -.016]], brace: [-.015, .026],
  },
  // Set the pincers first. The tail continues over them and recoils.
  enemy_la4_dune_scorpion: {
    pin: .34, full: .77, poses: [[-.098, -.03], [.093, .063], [-.036, -.04]], brace: [.055, -.027],
  },
  // The sand funnel touches down while the hood swings across it.
  enemy_la4_sand_wraith: {
    pin: .16, full: .68, poses: [[-.105, -.044], [-.037, .055], [.056, -.022]], brace: [.026, .044],
  },
  // Settle the tall crown onto the staff side clear of the hem scarabs.
  enemy_la4_mirage_priest: {
    pin: .19, full: .78, poses: [[-.045, -.022], [.058, .047], [.018, -.023]], brace: [.042, .008],
  },
  // Foreclaws catch, neck coils back, jaw reaches out.
  enemy_la4_dune_wyrmling: {
    pin: .32, full: .78, poses: [[.046, -.052], [-.085, .079], [.065, -.034]], brace: [-.056, -.015],
  },
  // A second transfer of weight braces the horn or the sunburst before ready.
  enemy_la4_obsidian_scarab_guard: {
    pin: .18, full: .53, poses: [[-.067, -.046], [-.034, .093], [.028, -.026]], brace: [.06, .045],
  },
  enemy_la4_sun_priestess: {
    pin: .16, full: .82, poses: [[.052, -.022], [-.05, .045], [.021, -.013]], brace: [-.032, -.035],
  },
};

export function arriveLA4(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const { look, form } = item;
  const elite = form === 'elite' || form === 'namedElite' || form === 'veteran';
  if (item.kind !== 'enemy' || (!elite && form !== 'regular' && !freeSandRecruit(item)) || item.state || item.card ||
    item.pose === 'air' || item.pose === 'under' || item.pose === 'out' || item.deadAt !== undefined ||
    item.splitterAge !== undefined || item.raiseRise !== undefined || item.huntEntry !== undefined ||
    item.glamour || !(progress >= 0 && progress < 1)) return;
  const landing = landings[look];
  if (!landing || !Object.hasOwn(landings, look)) return;
  const base = elite ? 'field-la4-veteran/' : 'field-la4-tough/';
  if (key !== 'field-la4/' + look && key !== base + look) return;

  const { poses: [plant, load, ready], brace, pin, full } = landing;
  const phase = progress * (elite ? 4 : 3);
  const i = Math.floor(phase), t = phase - i;
  const a = i === 0 ? plant : i === 1 ? load : elite && i === 2 ? brace : ready;
  const b = i === 0 ? load : i === 1 ? (elite ? brace : ready) : elite && i === 2 ? ready : undefined;
  // Return to the unbent standing cut before the pursuit clock takes over.
  const ease = t * t * (3 - 2 * t);
  const x = (a[0] + ((b?.[0] ?? 0) - a[0]) * ease) * w;
  const y = (a[1] + ((b?.[1] ?? 0) - a[1]) * ease) * h;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { dx: x * c - y * s, dy: x * s + y * c, from: -pin * h, to: -full * h };
}
