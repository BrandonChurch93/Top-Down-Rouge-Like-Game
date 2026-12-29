import type { WorldItem, WorldSink } from '../../contracts/world';
import { FEEDING_REACH } from '../../sim/boss/skylord-la3';
import { feedingThrust } from './travel-la3';
import { ashenFinality } from './ashen-finality';
import { bellArc } from './bell-arc';
import { bellyBelch } from './belly-belch';
import { bracedShove } from './braced-shove';
import { captainCleave } from './captain-cleave';
import { chainOrbit } from './chain-orbit';
import { chainSnap } from './chain-snap';
import { cinderBurst } from './cinder-burst';
import { crossingPair } from './crossing-pair';
import { doubleBreak as erupt } from './double-break';
import { echoTalons as dive } from './echo-talons';
import { eliteLA1 } from './elite-la1';
import { eliteLA2 } from './elite-la2';
import { eliteLA3 } from './elite-la3';
import { eliteLA4 } from './elite-la4';
import { eliteLA5 } from './elite-la5';
import { eliteLA6 } from './elite-la6';
import { eliteLA7 } from './elite-la7';
import { eliteLA8 } from './elite-la8';
import { fairySnare } from './fairy-snare';
import { glacialCleave } from './glacial-cleave';
import { halberdCross } from './halberd-cross';
import { hornToss } from './horn-toss';
import { jarlCore } from './jarl-core';
import { lashChain } from './lash-chain';
import { mireGrasp } from './mire-grasp';
import { REDUCE_MOTION_BIT } from './numbers';
import { rakeDawn } from './rake-dawn';
import { rakeNorth } from './rake-north';
import { rakeSouth } from './rake-south';
import { rakingPair } from './raking-pair';
import { laneFrame, type Card } from './shapes';
import { snareCore } from './snare-core';
import { trollBile } from './troll-bile';
import { turnbackRam as ram } from './turnback-ram';
import { xFinish } from './x-finish';

const lash = 'Chain-Collar Lash, Houndmaster';
const stampede = 'Acid Stampede, Bile-Belly Troll';
const belch = 'Belly Belch, Bile-Belly Troll';
const orbit = 'Chain-Snare Orbit, Huntsman of the Glade';
const snare = 'Fairy Ring Snare, Armillary Countess';
const finish = 'X-Cleave Finish, Dread Champion';
const rakes: Record<string, typeof rakingPair | undefined> = {
  LA1: rakingPair, LA2: rakingPair, LA3: rakeSouth, LA4: rakeSouth,
  LA5: rakeNorth, LA6: rakeNorth, LA7: rakeDawn, LA8: rakeDawn,
};
const moving = new Map<string, typeof eliteLA1>([
  [lash, eliteLA1],
  ['Triple Briar Lunge, Alpha Dire Wolf', eliteLA2],
  [stampede, eliteLA3],
  ['Obsidian Lance-Charge, Obsidian Scarab-Guard', eliteLA4],
  ['Twin-Blade Rush, Dread Champion', eliteLA6],
  ['Glamour Spear-Vault, Huntsman of the Glade', eliteLA7],
  ['Cardinal Bastion March, Judicator of the Gate', eliteLA8],
]);

/** Draw in the same clipped pass as the hit, below the rims and bodies.
 * A single cast can produce both a moving strike and independent patches. */
export function eliteContact(it: WorldItem, card: Card, sink: WorldSink): void {
  const { card: name, liveAt, endAt, liveBox } = it;
  const now = sink.now;
  if (!name || it.kind !== 'hazard' || it.form !== 'live' || it.seen || it.line || it.edges || it.lordMark ||
      liveAt === undefined || endAt === undefined || now === undefined || !(now >= liveAt && now < endAt)) return;
  // Each lock has its own clock and clipped shape. Never forecast the second
  // cut of a pair: losing range can cancel it after the first one lands.
  switch (name) {
    case 'Raking Pair, elite Swarmer':
      if (it.contactLand) rakes[it.contactLand]?.(it, card, sink);
      return;
    case 'Crossing Pair, elite Pack Flanker': return crossingPair(it, card, sink);
    case 'Braced Shove, elite Heavy Shieldbearer': return bracedShove(it, card, sink);
    case 'Ram, Telegraphed Charger': return ram(it, card, sink);
    case 'Dive, Flier': return dive(it, card, sink);
    case 'Double Break, elite Burrower':
    case 'Erupt, Burrower': return erupt(it, card, sink);
  }
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  if (card.kind === 'lane') {
    if (it.mark === 'fissure') {
      // Every arm breaks at once, including a shortened or diagonal arm.
      const paint = name === 'Judgement Halberd-Cross, Judicator of the Gate' ? halberdCross :
        name === 'Horn-Toss Fissure, Obsidian Scarab-Guard' ? hornToss : undefined;
      if (!paint) return;
      const { len, turn, reach } = laneFrame(card);
      paint(sink, (card.x + card.x2) / 2, (card.y + card.y2) / 2, turn, len + 2*reach, 2*card.r, t);
      return;
    }
    const paint = moving.get(name);
    if (!liveBox || !paint) return;
    const { x, y, hx, hy, w } = liveBox;
    const depth = 2*Math.hypot(hx, hy);
    if (!(depth > 0 && w > 0) || !Number.isFinite(x + y + depth + w)) return;
    if (name === lash && card.square) {
      // The planted end is inset by reach. Links stop at the back of
      // the moving head, and do not add another damaging footprint.
      const { turn, reach } = laneFrame(card);
      const bx = card.x - reach*Math.cos(turn), by = card.y - reach*Math.sin(turn);
      if ((x - hx - bx)*hx + (y - hy - by)*hy > 1e-10)
        lashChain(sink, bx, by, x - hx, y - hy, 2*w);
    }
    paint(sink, x, y, Math.atan2(hy, hx), depth, 2*w, t);
    return;
  }
  const { x, y, r, hole } = card;
  if (card.kind === 'wedge') {
    if (hole > 0) return;
    if (name === FEEDING_REACH) return feedingThrust(sink, x, y, card.dir, r, card.half, t);
    if (name === 'Heavy Cleave, Ironclad Captain') captainCleave(sink, x, y, card.dir, r, card.half, t);
    else if (name === 'Resonant Chime-Staff, Chime Caller') bellArc(sink, x, y, card.dir, r, card.half, t);
    else if (name === 'Frost-Wake Drag, Frost Giant Jarl') eliteLA5(sink, x, y, card.dir, r, card.half, t);
    else if (name === finish) xFinish(sink, x, y, card.dir, r, card.half, t);
    return;
  }
  if (name === 'Glacial Cleave, Frost Giant Jarl') {
    // The printed ring is the entire forecast; its moving band leaves safe floor behind.
    if (!it.part && !hole) return jarlCore(sink, x, y, r, t);
    const inner = it.part?.inner ?? hole, outer = it.part?.outer ?? r;
    if (inner > 0 && outer <= r + 1e-8) glacialCleave(sink, x, y, inner, outer, t);
  } else if (hole > 0) {
    if (name === snare) fairySnare(sink, x, y, hole, r, t);
    else if (name === orbit) chainOrbit(sink, x, y, hole, r, t);
  } else if (it.mark === 'patch') {
    if (name === stampede || name === belch) trollBile(sink, x, y, r, t);
  } else if (name === 'Mire Grasp, Coven Mire-Witch') mireGrasp(sink, x, y, r, t);
  else if (name === belch) bellyBelch(sink, x, y, r, t);
  else if (name === orbit) chainSnap(sink, x, y, r, t);
  else if (name === finish) ashenFinality(sink, x, y, r, t);
  else if (name === snare && !it.mark && it.look.startsWith('circle.')) snareCore(sink, x, y, r, t);
  else if (name === 'Tri-Orb Barrage, Brimstone Warlock' && it.look === 'circle.Graze') cinderBurst(sink, x, y, r, t);
}
