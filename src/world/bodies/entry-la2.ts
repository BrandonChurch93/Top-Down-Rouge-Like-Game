import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

export function entryBendLA2(item: WorldItem, sink: WorldSink, key: string, _x: number, _y: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  if (item.state !== 'entry' || item.form !== 'boss' || item.card || item.deadAt !== undefined ||
    item.brokenAt !== undefined || item.pale !== undefined || item.glamour ||
    item.pose === 'out' || item.pose === 'under' ||
    item.flags & (FLAG.stunned | FLAG.open | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion)) return;
  const { stateSince, until, look } = item, now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined ||
    !(now >= stateSince && now < until) || !Number.isFinite(until-stateSince)) return;
  if (key !== 'field-la2/'+look && key !== 'field-la2-dread/'+look) return;

  // Key off the ring lock, not the first frame the camera sees. Normal
  // and Dread share the same toe, grip and shoulder rows in each pair.
  const t = (now-stateSince)/(until-stateSince);
  const fold = 1-ease(t/.65), settle = 1-ease((t-.58)/.42);
  const lift = settle-fold;
  let from: number, to: number, lean: number, drop: number;
  switch (look) {
    case 'enemy_la2_hollow_sentinel':
      // Rooted knees, knuckles peeling apart, then the ember cavity lifts.
      from = 42/260; to = 142/260;
      lean = .115*fold-.045*lift;
      drop = .18*fold+.045*settle;
      break;
    case 'enemy_la2_briar_huntmistress':
      // Slide the low bow in before the hood rises over the grip.
      from = 58/320; to = 190/320;
      lean = -.19*fold+.06*lift;
      drop = .115*(1-ease((t-.32)/.68));
      break;
    case 'enemy_la2_rotcap_sporemother':
      // Cap clears the mould; the sack rolls back, then the brim nods.
      from = 44/320; to = 167/320;
      lean = -.085*fold+.09*Math.sin(3*Math.PI*t)*lift;
      drop = .22*fold-.065*lift+.065*Math.sin(Math.PI*settle);
      break;
    case 'enemy_la2_hollowmoon_owl':
      // Descend into the existing air pose. The trailing talons stay
      // under the belly as the loose forewing dips and recovers.
      from = 16/223; to = 96/223;
      lean = -.085*fold+.055*lift;
      drop = -.245*fold+.085*lift;
      break;
    case 'enemy_la2_wolfmother_thane':
      // The standard heel plants before the pelt settles over the wrist.
      from = 48/320; to = 151/320;
      lean = .15*fold-.055*lift;
      drop = .135*fold-.055*lift+.055*Math.sin(Math.PI*settle);
      break;
    case 'enemy_la2_reliquary_hart':
      // Crown clears the hedge, shrine swings aft, rear hoof stamps.
      from = 60/238; to = 142/238;
      lean = .125*fold-.105*lift;
      drop = -.11*fold+.095*Math.sin(Math.PI*settle);
      break;
    default: return;
  }
  const dx = w*lean, dy = h*drop;
  return {
    from: -h*from, to: -h*to,
    dx: Math.cos(rot)*dx - Math.sin(rot)*dy,
    dy: Math.sin(rot)*dx + Math.cos(rot)*dy,
  };
}
