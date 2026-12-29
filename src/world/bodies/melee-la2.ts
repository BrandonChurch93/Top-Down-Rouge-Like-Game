import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { direWolfLane } from './dire-wolf-lane';

function ease(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

// EN12-2: both wolf cuts paint the jaw hanging from (164,43).
// Snap it under the muzzle during the lunge, then release into the skid.
// The ruff and extended foreleg keep the original body bend.
function snap(t: number) {
  const bite = ease(t / .36) * (1 - ease((t - .62) / .38));
  const cols = [0, 151, 166, 192];
  const points = [0, 43, 51, 62, 66, 78, 93, 115].flatMap(y => cols.map(x => {
    const close = x < 166 || y >= 78 ? 0 : bite * Math.max(0, Math.min(1, (y - 43) / 19));
    return { u: x/192, v: y/115, du: 16*close/192, dv: -11*close/115 };
  }));
  return { columns: cols.length, points };
}

// The standing EN12-2 cut carries its nose at (185,53) and its long
// forepaw at (180,104). On steep lanes the row bend alone leaves the
// muzzle behind the hit. Follow the locked bearing, not the rider.
function standingBite(t: number, aim: number, w: number, h: number) {
  const leap = ease(t/.32)*(1-ease((t-.6)/.4));
  const c = Math.cos(aim), s = Math.sin(aim);
  const cols = [0, 95, 136, 161, 175, 185, 192];
  const points = [0, 43, 53, 67, 78, 104, 115].flatMap(y => cols.map(x => {
    const paw = ease((y-67)/37);
    const jaw = ease((x-161)/14)*ease((y-53)/14)*(1-ease((y-67)/11));
    const front = ease((x-95)/80);
    const reach = Math.abs(w)*leap*front*(.055+.1*s*s-.035*paw);
    return { u: x/192, v: y/115, du: reach*c/w + .022*jaw*leap,
      dv: reach*s/h - (.069*jaw + .035*paw*front)*leap };
  }));
  return { columns: cols.length, points };
}

// EN12-1 strike: the lower talons (row 130) sit just above the foot
// lock. Bring them through with the high hand, not back with the hips.
function rake(t: number, aim: number, w: number, h: number, travel: number) {
  const points = [];
  const c = Math.cos(aim), s = Math.sin(aim);
  const sweep = ease(t * 1.3);
  for (const row of [0, 74, 94, 110, 130, 145, 179]) {
    const carry = Math.min(1, Math.max(0, (144-row)/55));
    const hook = .031 - .086 * ease((row-94)/36);
    for (const col of [0, 102, 132, 157, 192]) {
      const grip = row <= 74 || row === 179 ? 0 : ease((col-102)/55);
      const forward = travel * (1-carry) * grip;
      // High fingers cut down; the low hand hooks in from below.
      const across = hook * (2*sweep-1) * w * grip;
      points.push({ u: col/192, v: row/179,
        du: (forward*c - across*s)/w, dv: (forward*s + across*c)/h });
    }
  }
  return { columns: 5, points };
}

// The two EN12-1 standing claws overlap in height but not in x. Fan
// the far fingertips (174,98) away from the near ones (132,127), then
// snap both inwards on the hit. The rear foot and apron never follow.
function giantClaws(state: string, t: number) {
  const spread = state === 'tell' ? ease((t-.18)*2)
    : state === 'strike' ? 1 - 1.8*ease(t*1.6) : -.8*(1-ease(t*2));
  const sag = state === 'recovery' ? .055*Math.sin(Math.PI*t) : 0;
  const points = [];
  for (const y of [0, 70, 92, 110, 130, 144, 160, 179]) {
    for (const x of [0, 101, 127, 149, 166, 192]) {
      const far = ease((x-149)/17)*ease((y-70)/22);
      const near = ease((x-101)/26)*(1-ease((x-149)/17))*ease((y-92)/18);
      const weight = 1-ease((y-130)/30);
      points.push({ u: x/192, v: y/179, du: 0,
        dv: weight*((near-far)*.052*spread + (near+far)*sag) });
    }
  }
  return { columns: 6, points };
}

// Both unmarked warnings must read on the first frame. Keep the standing
// claws splayed and pull the wrists back; coil the wolf above planted paws.
const heldClaws = giantClaws('tell', 1);
const crouch = {
  columns: 6,
  points: [0, 29, 53, 70, 84, 104, 115].flatMap(y => [0, 64, 100, 136, 185, 192].map(x => {
    const gather = ease((x - 64)/100) * (1 - ease((y - 53)/51));
    return { u: x/192, v: y/115, du: -.105*gather, dv: .18*gather };
  })),
};

export function meleeBendLA2(item: WorldItem, sink: WorldSink, key: string, _x: number, _y: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  if (item.look === 'enemy_la2_giant_dire_wolf') return direWolfLane(item, sink.now, key, _x, _y, w, h, rot);
  const wolf = item.look === 'enemy_la2_dire_wolf';
  const giant = item.form === 'giant' && item.look === 'enemy_la2_giant_briar_thrall' &&
    item.card === 'Giant Hook, inherited giant Swarmer move';
  if (!giant) {
    if (!wolf && item.look !== 'enemy_la2_briar_thrall') return;
    if (item.card !== (wolf ? 'Cut-in, Pack Flanker' : 'Hook, Swarmer') ||
      (item.form !== 'regular' && item.form !== 'helper' && item.form !== 'event')) return;
  }
  if (item.deadAt !== undefined || item.pale !== undefined || key.endsWith('_fall') ||
    item.flags & (FLAG.stunned | FLAG.leaving)) return;
  const { stateSince, until } = item;
  if (stateSince === undefined || until === undefined) return;
  const now = sink.now ?? stateSince;
  if (now < stateSince || now >= until) return;
  if (item.flags & FLAG.reduceMotion) {
    if (item.form !== 'regular' || item.state !== 'tell' || item.heldSince !== undefined ||
        item.flags & (FLAG.untargetable | FLAG.open) || key !== 'field-la2/' + item.look) return;
    if (wolf) return { from: 0, to: 0, dx: 0, dy: 0, pins: crouch };
    const width = Math.abs(w);
    return { from: -35*width/192, to: -90*width/192, dx: -.135*w, dy: -.06*width, pins: heldClaws };
  }
  const t = (now - stateSince) / (until - stateSince);
  let reach: number, drop: number;
  if (wolf) {
    // The lane already moves the paws. Gather the ruff, snap the muzzle
    // out over the forelegs, then tuck it back into the skid.
    if (item.state === 'tell') {
      reach = .04 * ease(4*t) - .125 * ease((t-.2)*2);
      drop = -.065 + .145 * ease(t*1.7);
    } else if (item.state === 'strike') {
      const land = ease((t-.48)/.52);
      reach = .025 + .095 * ease(3*t) - .15 * land;
      drop = -.04 + .14 * land;
    } else if (item.state === 'recover') {
      reach = -.03 * (1-ease(t)) - .06 * Math.sin(Math.PI*t);
      drop = .10 * (1-ease(t*1.6)) - .04 * Math.sin(Math.PI*t);
    } else return;
  } else {
    // Hold the high claw back, rake down through centre, stumble forward
    // and bring the arms back under the ribs without taking a step.
    if (item.state === 'tell') {
      const wind = ease((t-.18)*2);
      reach = -.135 * wind;
      drop = .09 * ease(4*t) - .14 * wind;
    } else if (item.state === 'strike') {
      reach = .035 + .11 * Math.sin(Math.PI*t);
      drop = -.085 + .165 * ease(t);
    } else if (item.state === 'recover' || (giant && item.state === 'recovery')) {
      reach = .085 * (1-ease(t*1.8)) - .045 * Math.sin(Math.PI*t);
      drop = .08 * (1-ease(t)) + .055 * Math.sin(2*Math.PI*t);
    } else return;
  }
  // Normal and tough share the 115-row wolf and 179-row thrall cuts.
  // Aim is world-space even on a mirrored cut; only gravity follows lean.
  const travel = Math.abs(w) * reach;
  // On vertical approaches a full downward crouch would undo the coil.
  const sinkBy = h * drop * Math.abs(Math.cos(item.angle - rot));
  return {
    from: wolf ? -22*h/115 : -35*h/179,
    to: wolf ? -64*h/115 : -90*h/179,
    dx: Math.cos(item.angle)*travel - Math.sin(rot)*sinkBy,
    dy: Math.sin(item.angle)*travel + Math.cos(rot)*sinkBy,
    ...(giant && key.endsWith('/enemy_la2_briar_thrall') ? { pins: giantClaws(item.state, t) } :
      wolf && item.form === 'regular' && item.state === 'strike' && key === 'field-la2/enemy_la2_dire_wolf' && w && h
      ? { pins: standingBite(t, item.angle-rot, w, h) } :
      (giant || item.form === 'regular') && item.state === 'strike' && key.endsWith('_strike') && w && h
      ? { pins: wolf ? snap(t) : rake(t, item.angle-rot, w, h, travel) } : {}),
  };
}
