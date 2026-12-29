import type { Hazard } from '../../sim/contract/index';
import { ticksOf } from '../../sim/contract/ticks';
import { enemyCardNumber, lordNumber } from '../../data/index';
import { isWholeLine } from './footprint';
import { edictClock } from './three-edicts';
import type { DrawItem } from './kinds';

const rootBreach = ticksOf(enemyCardNumber('W3. Root Snare, The Horned Warden', 'Keys', 'time_s'));
export function rootImpact(h: Hazard): number {
  return h.liveAt + rootBreach;
}
const sight = 'D1. Twin Pillar Sight, Pharaoh of Dust';
const beneath = 'D3. Beneath the Crown, Pharaoh of Dust';
const eruption = ticksOf(enemyCardNumber(beneath, 'Keys', 'time_s'));
const beneathTell = ticksOf(enemyCardNumber(beneath, 'Tell', 'time_s'));
const horizons = 'D5. Crossed Horizons, Pharaoh of Dust';
const glasses = 'D6. The Two Sand Glasses, Pharaoh of Dust';
const glassDelay = ticksOf(enemyCardNumber(glasses, 'Keys', 'time_s'));
const glassTell = ticksOf(enemyCardNumber(glasses, 'Tell', 'time_s'));
const door = 'D7. Pillars of the Last Door, Pharaoh of Dust';
const sightAt = ticksOf(enemyCardNumber(sight, 'Keys', 'time_s'));
const horizonsAt = ticksOf(enemyCardNumber(horizons, 'Keys', 'time_s'));
const doorAt = ticksOf(lordNumber(door, 'secondAt_s'));
const horizonsEnd = ticksOf(lordNumber(horizons, 'firstEnd_s'));
const doorEnd = ticksOf(lordNumber(door, 'firstEnd_s'));
export const jawCut = ticksOf(lordNumber('D4. Sarcophagus Mouth, Pharaoh of Dust', 'cut_s'));
const needles = 'F2. Needles in the Snow, The Winter Sovereign';
const needleHit = ticksOf(lordNumber(needles, 'hit_s'));
const needleEnd = ticksOf(lordNumber(needles, 'end_s'));
const faults = 'F5. Glass Faults, The Winter Sovereign';
const faultRise = ticksOf(lordNumber(faults, 'live_s'));
const faultTell = ticksOf(enemyCardNumber(faults, 'Tell', 'time_s'));
const needleTell = ticksOf(enemyCardNumber(needles, 'Tell', 'time_s'));
const crown = 'F7. Crown of Rime, The Winter Sovereign';
const crownTell = ticksOf(enemyCardNumber(crown, 'Tell', 'time_s'));
const crownCollapse = ticksOf(lordNumber(crown, 'outerOff_s'));
const crownPlant = ticksOf(lordNumber(crown, 'innerOn_s'));
const draught = 'A7. Last Draught, The Ashen Monarch';
const firstVent = ticksOf(lordNumber(draught, 'firstOff_s'));
const secondInhale = ticksOf(lordNumber(draught, 'secondOn_s'));
const bellows = 'A3. Bellows Close, The Ashen Monarch';
const outerOff = ticksOf(lordNumber(bellows, 'outerOff_s'));
const innerOn = ticksOf(lordNumber(bellows, 'innerOn_s'));
const marble = 'R4. Marble Sentence, The Dawn Archon';
const slabDrop = ticksOf(lordNumber(marble, 'firstOff_s'));
const slabRise = ticksOf(lordNumber(marble, 'secondOn_s'));
const divide = 'R2. Divide the Terrace, The Dawn Archon';
const crossOn = ticksOf(lordNumber(divide, 'on_s'));
const crossTell = ticksOf(enemyCardNumber(divide, 'Tell', 'time_s'));
const slabTell = ticksOf(enemyCardNumber(marble, 'Tell', 'time_s'));
const breath = 'B3. Mire Breath, The Drowned Baron';
const nearEnd = ticksOf(lordNumber(breath, 'nearEnd_s'));
const farAt = ticksOf(enemyCardNumber(breath, 'Keys', 'time_s'));

export function breathImpact(h: Hazard): number {
  return h.own['part'] === 'far' ? h.liveAt + farAt : h.liveAt;
}

// Both rings lock together. Only the far one keeps filling while the near
// jet hits and drains; use the actual lock, including any extended tell.
function breathClock(it: DrawItem, h: Hazard, now?: number, from = h.tellAt): void {
  if (h.own['part'] === 'near') it.endAt = h.liveAt + nearEnd;
  if (h.own['part'] !== 'far') return;
  it.liveAt = breathImpact(h);
  if (h.phase === 'tell' && now !== undefined && from !== undefined && from < it.liveAt) {
    it.t = Math.max(0, Math.min(1, (now - from) / (it.liveAt - from)));
  }
}

// The hazard clock covers the entire cast, including the harmless pivot.
// The warning and ignition accent belong to each individual beam or glass instead.
function pharaohClock(it: DrawItem, h: Hazard, now?: number): void {
  // The crown reaches the mouth before the column breaks the surface.
  // Drain the spiral until damage, and ignite the rim on that same tick.
  if (h.card === 'D3' && h.shape.kind === 'circle') {
    it.liveAt = h.liveAt + eruption;
    if (h.phase === 'tell' && now !== undefined) {
      const from = h.tellAt ?? h.liveAt - beneathTell;
      it.t = Math.max(0, Math.min(1, (now - from) / (it.liveAt - from)));
    }
    return;
  }
  if (h.card === 'D4') {
    it.endAt = h.liveAt + jawCut;
    return;
  }
  if (h.card === 'D6' && h.own['part'] === 'far') {
    // Both disks share the cast clock. Only the notched disk waits for the second drop.
    it.liveAt = h.liveAt + glassDelay;
    if (h.phase === 'tell' && now !== undefined) {
      const from = h.tellAt ?? h.liveAt - glassTell;
      it.t = Math.max(0, Math.min(1, (now - from) / (it.liveAt - from)));
    }
    return;
  }
  if (h.mark?.kind !== 'boltLine') return;
  if (h.strikeBeat === 1) {
    if (h.card === 'D5') it.endAt = h.liveAt + horizonsEnd;
    if (h.card === 'D7') it.endAt = h.liveAt + doorEnd;
    return;
  }
  const delay = h.card === 'D1' ? sightAt :
    h.strikeBeat === 2 && h.card === 'D5' ? horizonsAt :
    h.strikeBeat === 2 && h.card === 'D7' ? doorAt : 0;
  if (!delay) return;
  it.liveAt = h.liveAt + delay;
  if (h.phase === 'tell' && now !== undefined) {
    const from = h.mark.from;
    it.t = Math.max(0, Math.min(1, (now - from) / (it.liveAt - from)));
  }
}

/** Read the same locked parts used by each strike. Never change the saved fight. */
export function setLordMark(it: DrawItem, h: Hazard, now?: number, firstSeen?: number): void {
  it.lordMark = true;
  // The wrist starts turning before the roots break the soil. Close the
  // spiral on the single damaging tick, not at the start of the twist.
  if (h.card === 'W3' && h.attack === 'Root Snare' && h.shape.kind === 'circle') {
    it.liveAt = rootImpact(h);
    it.endAt = it.liveAt + 1;
    const from = h.tellAt ?? firstSeen;
    if (h.phase === 'tell' && now !== undefined && from !== undefined && from < it.liveAt) {
      it.t = Math.max(0, Math.min(1, (now - from) / (it.liveAt - from)));
    }
  }
  if (h.card === 'B3' && h.shape.kind === 'circle') breathClock(it, h, now, h.tellAt ?? firstSeen);
  // Wrist drop and staff tap start the motions, not the damage. Finish
  // the spokes and glass seams at contact. Keep F5's extended endAt
  // through the F2 overlap; only the needles break before cast end.
  const needle = h.card === 'F2' && h.shape.kind === 'circle';
  if (needle || (h.card === 'F5' && h.shape.kind === 'box')) {
    it.liveAt = h.liveAt + (needle ? needleHit : faultRise);
    if (needle) it.endAt = h.liveAt + needleEnd;
    if (h.phase === 'tell' && now !== undefined) {
      const from = h.tellAt ?? h.mark?.from ?? h.liveAt - (needle ? needleTell : faultTell);
      it.t = Math.max(0, Math.min(1, (now - from) / (it.liveAt - from)));
    }
  }
  if (h.card === 'A5' && h.own['dotted'] === true) it.lingeringSector = true;
  // Each pair locks together, but the fronts have separate ignitions and cutoffs.
  if ((h.card === 'A7' && h.mark?.kind === 'cone.front') || (h.card === 'A3' && h.mark?.kind === 'ring.front')) {
    if (h.strikeBeat === 1) it.endAt = h.liveAt + (h.card === 'A3' ? outerOff : firstVent);
    if (h.strikeBeat === 2) {
      it.liveAt = h.liveAt + (h.card === 'A3' ? innerOn : secondInhale);
      if (h.phase === 'tell' && now !== undefined) {
        const from = h.mark.from;
        it.t = Math.max(0, Math.min(1, (now - from) / (it.liveAt - from)));
      }
    }
  }
  pharaohClock(it, h, now);
  const part = h.own['part'];
  if (h.card === 'F7') {
    if (part === 'outer') it.endAt = h.liveAt + crownCollapse;
    if (part === 'inner') {
      it.liveAt = h.liveAt + crownPlant;
      // rimeTell hands the inward run to the inner band at half tell.
      // Keep that handoff, then carry the tips to the staff plant, not the outer snap.
      const handoff = h.liveAt - crownTell / 2;
      if (h.phase === 'tell' && now !== undefined && now >= handoff) {
        it.t = Math.min(1, .5 + .5 * (now - handoff) / (it.liveAt - handoff));
      }
    }
  }
  if (h.card === 'R5') edictClock(it, h, now);
  if (it.strikeBeat === undefined) {
    switch (h.card) {
      case 'F7':
        if (part === 'outer' || part === 'inner') it.strikeBeat = part === 'outer' ? 1 : 2;
        break;
      case 'B3':
      case 'D6':
        if (part === 'near' || part === 'far') it.strikeBeat = part === 'near' ? 1 : 2;
        break;
    }
  }
  if (h.card === 'B6' && (part === 'stem' || part === 'back' || part === 'forth')) it.basinArm = part;
  if (h.card === 'B4') {
    const piece = h.own['piece'];
    if (typeof piece === 'number' && Number.isInteger(piece) && piece >= 0 && piece < 8) it.undertowPiece = piece;
  }
  const box = h.shape;
  if (box.kind !== 'box') return;
  // Both slab pairs and the four fixed rays lock at tell start. The saved
  // liveAt is the body strike, not necessarily the floor's damaging beat.
  if (h.card === 'R2' || h.card === 'R4') {
    const delay = h.card === 'R2' ? crossOn : h.strikeBeat === 2 ? slabRise : 0;
    it.liveAt = h.liveAt + delay;
    if (h.card === 'R4' && h.strikeBeat === 1) it.endAt = h.liveAt + slabDrop;
    if (h.phase === 'tell' && now !== undefined) {
      const from = h.tellAt ?? h.mark?.from ?? h.liveAt - (h.card === 'R2' ? crossTell : slabTell);
      it.t = Math.max(0, Math.min(1, (now - from) / (it.liveAt - from)));
    }
  }
  if (h.phase === 'live' && it.seen !== 'spent' && h.mark?.shape.kind === 'box' && !isWholeLine(h)) {
    const { x, y, hx, hy, w } = box;
    it.liveBox = { x, y, hx, hy, w };
  }
  // Both arms point away from the elbow. Each one's inward normal points
  // along the other, regardless of which arm was listed first.
  if (h.card === 'F5' && it.board) {
    for (const other of it.board) {
      const cross = box.hx * other.hy - box.hy * other.hx;
      if (cross === 0) continue;
      it.faultSide = cross < 0 ? -1 : 1;
      break;
    }
  }
}
