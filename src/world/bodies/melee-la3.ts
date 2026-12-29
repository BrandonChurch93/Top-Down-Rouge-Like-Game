import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// EN14-1 standing cut: pivot the iron beyond the front glove (110,88).
// The crook at (174,74) sits much lower than on the separate strike cut.
function standingHook(item: WorldItem, p: number, w: number, h: number, rot: number): PictureBend {
  const load = Math.min(1, p*1.5), settle = (1-p)**2;
  const local = Math.atan2(Math.sin(item.angle-rot), Math.sign(w)*Math.cos(item.angle-rot));
  const regular = item.form === 'regular';
  const aim = regular ? local : Math.max(-1.12, Math.min(1.12, local));
  const halfSwing = regular ? .24 : .4;
  const rest = Math.atan2(14*h/190, 64*Math.abs(w)/192);
  const tell = item.state === 'tell', strike = item.state === 'strike';
  const turn = tell ? (rest + aim - .48)*load
    : strike ? rest + aim + halfSwing*(2*p-1) : (rest + aim + halfSwing)*settle;
  const c = Math.cos(turn), s = Math.sin(turn);
  // Split above the shaft in clear air. The crown, shackle and planted
  // greaves stay off its hinge while both hands follow the shoulder pull.
  const points = [];
  for (const y of [0, 66, 70, 74, 88, 106, 126, 164, 190]) {
    for (const x of [0, 110, 132, 174, 192]) {
      const iron = x > 110 && y >= 70 && y <= 106;
      const u = iron ? (x-110)*Math.abs(w)/192 : 0, v = iron ? (y-88)*h/190 : 0;
      points.push({ u: x/192, v: y/190, du: ((c-1)*u-s*v)/Math.abs(w), dv: (s*u+(c-1)*v)/h });
    }
  }
  const reach = h*(tell ? -.12*load : strike ? .08 + .08*Math.sin(Math.PI*p) : .08*settle);
  return { from: -26*h/190, to: -84*h/190, dx: reach*Math.cos(item.angle),
    dy: reach*Math.sin(item.angle) + h*(tell ? -.055*load : strike ? .08*p : .08*settle),
    pins: { columns: 5, points } };
}

export function meleeBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const hook = item.card === 'Hook, Swarmer';
  const reinforcement = item.form === 'helper' || item.form === 'event';
  if (item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.leaving) ||
    item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const span = item.until - item.stateSince, t = sink.now - item.stateSince;
  if (t < 0 || t >= span) return;
  const regularHook = hook && item.form === 'regular' && item.look === 'enemy_la3_bog_drowned' &&
    item.pale === undefined && !(item.flags & FLAG.untargetable);
  // These two unmarked tells need a readable windup even before the pose sheet arrives.
  const quiet = item.flags & FLAG.reduceMotion;
  if (quiet && (item.state !== 'tell' || item.heldSince !== undefined || item.glamour ||
      item.pale !== undefined || item.flags & FLAG.untargetable || key !== 'field-la3/' + item.look ||
      !(regularHook || (item.form === 'regular' && item.look === 'enemy_la3_marsh_leech' &&
        item.card === 'Cut-in, Pack Flanker')))) return;
  const p = quiet ? 1 : t / span;
  const giantHook = item.form === 'giant' && item.look === 'enemy_la3_giant_bog_drowned' &&
    item.card === 'Giant Hook, inherited giant Swarmer move';
  if ((regularHook || giantHook) && key === 'field-la3/enemy_la3_bog_drowned' && w && h > 0 &&
      (item.state === 'tell' || item.state === 'strike' || item.state === (regularHook ? 'recover' : 'recovery')))
    return standingHook(item, p, w, h, rot);
  const giantBite = item.form === 'giant' && item.look === 'enemy_la3_giant_marsh_leech' &&
    item.card === 'Giant Cut-in, inherited giant Pack Flanker move' && key === 'field-la3/enemy_la3_marsh_leech';
  const smallAttack = (item.form === 'regular' || reinforcement) && (hook || item.card === 'Cut-in, Pack Flanker');
  if (!giantBite && !smallAttack) return;
  const cut = hook ? '/enemy_la3_bog_drowned' : '/enemy_la3_marsh_leech';
  // Both sizes share EN14-2's raised mouth while the action sheets stream.
  const primaryBite = giantBite || (!hook && item.form === 'regular' && key.endsWith(cut));
  let reach: number, drop: number;
  // Reinforcements can keep the standing cut during a tell. Only a real
  // Hook or Cut-in loads it; a touch-only brood leech has neither card.
  if (item.state === 'tell' && (primaryBite || key.endsWith(cut + '_tell') || (reinforcement && key.endsWith(cut)))) {
    const plant = Math.min(1, 3 * p);
    const load = Math.max(0, Math.min(1, 3 * p - 1));
    // Draw the crook up behind the shoulder; gather the leech low against its tail.
    reach = hook ? -0.17 * load : 0.06 * plant - 0.25 * load;
    drop = hook ? 0.07 * plant - 0.13 * load : 0.07 * plant;
  } else if (item.state === 'strike' && (primaryBite || key.endsWith(cut + '_strike'))) {
    // The Hook passes through centre and down. Cut-in travel belongs to the
    // simulation: straighten along the lane, then tuck before the skid.
    const extension = 4 * p * (1 - p);
    reach = hook ? 0.06 + 0.13 * extension : 0.04 + 0.21 * extension;
    drop = hook ? 0.19 * p - 0.04 : 0.04 - 0.08 * extension;
  } else if ((giantBite && item.state === 'recovery') ||
      (item.state === 'recover' && (key.endsWith(cut + '_strike') || key.endsWith(cut)))) {
    reach = hook ? 0.08 * (1 - p) : 0.04 * (1 - p) - 0.11 * Math.sin(Math.PI * p);
    drop = (hook ? 0.14 : 0.06) * (1 - p);
  } else return;

  // Cancel field lean at the painted grip (192x190) or jaw (192x105)
  // so the locked bearing, not the mirrored tilt, directs the release.
  // The standing mouth is raised at (174,27), above the attack jaw.
  const u = w * (hook ? 12 : primaryBite ? 78 : 70) / 192;
  const v = -h * (hook ? 87 / 190 : primaryBite ? 78 / 105 : 39 / 105);
  const c = Math.cos(rot), s = Math.sin(rot);
  // A steep lock plus a backwards flinch must not fold the jaw under the tail.
  const dy = h * (drop + reach * Math.sin(item.angle)) + v * (1 - c) - u * s;
  const bend = {
    from: -h * (hook ? 0.14 : 0.06), to: v,
    dx: h * reach * Math.cos(item.angle) + u * (1 - c) + v * s,
    dy: Math.min(0.22 * h, dy),
  };
  if (!hook || item.form !== 'regular' || !key.endsWith(cut + '_strike') || !w || !h) return bend;

  // EN14-1: the packed shaft climbs from the forward glove (116,66)
  // across the face to the crook (168,36). Swing the iron, not the head.
  const local = Math.atan2(Math.sin(item.angle - rot), Math.sign(w) * Math.cos(item.angle - rot));
  const sweep = item.state === 'strike' ? (p - .5) * .54 : .27;
  const turn = Math.atan2(30*h/190, 52*Math.abs(w)/192) + Math.max(-.52, Math.min(.52, local)) + sweep;
  const cos = Math.cos(turn), sin = Math.sin(turn);
  // Split along the upper edge of the pole, then through empty pixels
  // beyond the hood. Keep the boots and shackle on the ordinary row bend.
  const xs = [0, 116, 145, 151, 192];
  const seam = [60, 60, 42, 0, 0];
  const points = [0, seam, seam, 78, 103, 163.4, 190].flatMap((line, row) => xs.map((x, i) => {
    const y = typeof line === 'number' ? line : line[i]!;
    const u = x/192, v = y/190;
    if (x <= 116 || row < 2 || row > 3) return { u, v, du: 0, dv: 0 };
    const dx = (x-116)*Math.abs(w)/192, dy = (y-66)*h/190;
    return { u, v, du: ((cos-1)*dx - sin*dy)/Math.abs(w), dv: (sin*dx + (cos-1)*dy)/h };
  }));
  return { ...bend, pins: { columns: xs.length, points } };
}
