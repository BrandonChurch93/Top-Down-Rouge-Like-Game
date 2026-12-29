import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber, lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { lineNumber } from './plan';
import { doorTurn, sightIgnition } from './pharaoh-attack';

const pharaoh = 'enemy_la4_pharaoh_of_dust';
const gateKey = ticksOf(lineNumber('lord_gate_key_every_s'));
const mouth = 'D4. Sarcophagus Mouth, Pharaoh of Dust';
const horizons = 'D5. Crossed Horizons, Pharaoh of Dust';
const glasses = 'D6. The Two Sand Glasses, Pharaoh of Dust';
const keyAt = (name: string) => ticksOf(enemyCardNumber(name, 'Keys', 'time_s'));
const erupt = keyAt('D3. Beneath the Crown, Pharaoh of Dust');
const cut = ticksOf(lordNumber(mouth, 'cut_s'));
const firstEnd = ticksOf(lordNumber(horizons, 'firstEnd_s')), second = keyAt(horizons);
const nearEnd = ticksOf(lordNumber(glasses, 'nearEnd_s')), far = keyAt(glasses);

function ease(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

export function lordBendLA4(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { state, card, stateSince, until } = item;
  if (item.look !== pharaoh || item.deadAt !== undefined || item.pose === 'under' || item.pose === 'out' ||
    item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) ||
    stateSince === undefined || until === undefined || sink.now === undefined ||
    sink.now < stateSince || sink.now >= until) return;
  const phase = item.picture ?? 1;
  const base = 'field-la4/' + pharaoh + (phase === 1 ? '' : '_phase' + phase);
  const tell = state === 'tell', recovery = state === 'recover' || state === 'recovery';
  const uprightSight = card === 'D1' && phase === 1 && key === base && (tell || state === 'strike');
  const protectedPose = state === 'entry' || state === 'break';
  if (protectedPose) {
    if (!(item.flags & FLAG.untargetable) || card || key !== base || item.heldSince !== undefined ||
      (state === 'entry' ? phase !== 1 : phase !== 2 && phase !== 3)) return;
  } else {
    if (item.flags & FLAG.untargetable || (!tell && !recovery && state !== 'strike')) return;
    if (!uprightSight && (recovery ? key !== base && key !== base + '_strike' : key !== base + '_' + state)) return;
  }
  const t = sink.now - stateSince, span = until - stateSince, p = t / span;
  const load = ease(p * 1.4), arc = Math.sin(Math.PI * p), settle = 1 - ease(p);
  // The three 320px strike cuts put the gold bands around rows 115,
  // 80 and 35. Hinge through the forearms, never the base of the funnel.
  let from = .37, to = tell ? .76 : phase === 1 ? .64 : phase === 2 ? .75 : .87;
  let x: number, y: number;
  if (state === 'entry') {
    // One low gust winds the round sand base up under the upright stones.
    from = .1; to = .61;
    x = -.13 * Math.sin(2 * Math.PI * p) * arc;
    y = .23 * settle - .115 * arc;
  } else if (state === 'break') {
    // The new cut is already showing at the gate. Work up from the
    // funnel point in II, then higher across the mask-height caps in III.
    const rise = ease(t / gateKey), turn = ease((t - gateKey) / gateKey);
    const rest = ease((t - 2 * gateKey) / (span - 2 * gateKey));
    if (phase === 2) {
      from = .09; to = .76;
      x = -.075 + .13 * rise - .085 * turn + .03 * rest;
      y = .14 - .29 * rise + .21 * turn - .06 * rest;
    } else {
      from = .3; to = .86;
      x = .14 - .27 * rise + .17 * turn - .04 * rest;
      y = .095 - .16 * rise + .035 * turn + .03 * rest;
    }
  } else if (uprightSight) {
    // Lift both stones together, holding the mask still through the dark
    // part of the strike. Recoil starts on the beam key, not the pose swap.
    const fire = tell ? 0 : ease((t - sightIgnition) / (span - sightIgnition));
    from = .24; to = .58;
    x = 0;
    y = -.1 * (tell ? load : 1 - fire) - .065 * Math.sin(Math.PI * fire);
  } else if (card === 'D2' && phase === 1) {
    x = tell ? -.09 * arc + .095 * ease((p - .63) * 3) : recovery ? -.07 * arc : .14 * settle;
    y = tell ? -.105 * load + .045 * p : recovery ? .08 * settle : -.055 * arc + .085 * p;
  } else if (card === 'D3' && phase === 2) {
    // Sink the crown into the moving waist without hiding the hittable
    // body. Changing to the strike painting is NOT the eruption.
    from = .13;
    to = .89;
    if (tell || (!recovery && t < erupt)) {
      x = tell ? -.07 * arc : .025 * Math.sin(Math.PI * t / erupt);
      y = tell ? .39 * load : .39;
    } else {
      const rise = recovery ? 1 : ease((t - erupt) / (span - erupt));
      x = recovery ? -.045 * arc : .095 * (1 - rise);
      y = recovery ? .095 * arc : -.15 + .19 * rise;
    }
  } else if (card === 'D4') {
    const snap = 1 - ease(t / cut);
    x = tell ? -.1 * load : recovery ? -.045 * arc : .135 * snap;
    y = tell ? .11 * load : recovery ? .065 * settle : -.095 * snap + .065 * ease((t - cut) / (span - cut));
  } else if (card === 'D5' && phase === 3) {
    if (tell) {
      x = -.13 * arc + .095 * ease((p - .62) * 3);
      y = -.135 * load;
    } else if (recovery) {
      x = -.085 * settle;
      y = .12 * arc;
    } else if (t < firstEnd) {
      x = .16 * (1 - ease(t / firstEnd));
      y = -.095 * (1 - ease(t / firstEnd));
    } else if (t < second) {
      // Turn only the mask in the dry wedge between beams.
      from = .58;
      x = -.045 * ease((t - firstEnd) / (second - firstEnd));
      y = 0;
    } else {
      x = -.16 + .075 * ease((t - second) / (span - second));
      y = -.105 * settle - .055;
    }
  } else if (card === 'D7' && phase === 3 && !recovery) {
    // Lift the mask over the first corridor. Swing the shoulders across
    // during the safe crossing, then brace under the return pair.
    const turn = tell ? 0 : doorTurn(t);
    x = tell ? -.065 * load : -.065 + .13 * turn;
    y = tell ? -.085 * load : -.04 + .11 * Math.sin(Math.PI * turn);
  } else if (card === 'D6' && (phase === 2 || phase === 3)) {
    const turn = item.sandGlasses && !item.sandGlasses.far ? 0 : 1;
    if (tell) {
      x = -.12 * load + turn * .19 * ease((p - .41) * 2);
      y = -.105 * arc + .045 * load;
    } else if (recovery) {
      x = .075 * settle;
      y = -.055 * arc;
    } else {
      x = -.13 * (1 - ease(t / nearEnd)) + turn * .075 * ease((t - nearEnd) / (far - nearEnd));
      y = .115 * (1 - ease(t / nearEnd)) - turn * .045 * ease((t - far) / (span - far));
    }
  } else return;
  const dx = x * w, dy = y * h;
  return { dx: dx * Math.cos(rot) - dy * Math.sin(rot), dy: dx * Math.sin(rot) + dy * Math.cos(rot),
    from: -from * h, to: -to * h };
}
