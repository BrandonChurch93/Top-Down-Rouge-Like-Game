import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { firstLightBend } from './archon-attack';
import { backKickBend } from './back-kick';
import { baronBend } from './baron-attack';
import { callBend } from './call-field';
import { echoDiveBend } from './echo-dive';
import { eliteCloseBend } from './elite-close';
import { graspBend, stampedeBend } from './elite-la3';
import { elitePairBend } from './elite-pair';
import { eliteVolleyBend } from './elite-volley';
import { eruptBend } from './erupt-body';
import { raiseBend } from './raise-field';
import { ramBend } from './ram-field';
import { rangedBend } from './ranged-la3';
import { shellSnapBend } from './shell-snap';
import { paceCargo } from './pace-cargo';
import { arriveLA2 } from './arrive-la2';
import { arriveLA3 } from './arrive-la3';
import { arriveLA4 } from './arrive-la4';
import { arriveLA5 } from './arrive-la5';
import { arriveLA6 } from './arrive-la6';
import { arriveLA7 } from './arrive-la7';
import { arriveLA8 } from './arrive-la8';
import { paceLA2 } from './pace-la2';
import { boltBendLA2 } from './bolt-la2';
import { paceLA3 } from './pace-la3';
import { boltBendLA3 } from './bolt-la3';
import { paceLA4 } from './pace-la4';
import { boltBendLA4 } from './bolt-la4';
import { paceLA5 } from './pace-la5';
import { boltBendLA5 } from './bolt-la5';
import { paceLA6 } from './pace-la6';
import { boltBendLA6 } from './bolt-la6';
import { paceLA7 } from './pace-la7';
import { boltBendLA7 } from './bolt-la7';
import { paceLA8 } from './pace-la8';
import { boltBendLA8 } from './bolt-la8';
import { diveBendLA2 } from './dive-la2';
import { shoveBendLA2 } from './shove-la2';
import { meleeBendLA2 } from './melee-la2';
import { bossBendLA2 } from './boss-la2';
import { entryBendLA2 } from './entry-la2';
import { releaseBendLA2 } from './release-la2';
import { travelBendLA2 } from './travel-la2';
import { lordBendLA2 } from './lord-la2';
import { vulnerableLA2 } from './vulnerable-la2';
import { counterLA2 } from './counter-la2';
import { diveBendLA3 } from './dive-la3';
import { shoveBendLA3 } from './shove-la3';
import { meleeBendLA3 } from './melee-la3';
import { bossBendLA3 } from './boss-la3';
import { entryBendLA3 } from './entry-la3';
import { releaseBendLA3 } from './release-la3';
import { travelBendLA3 } from './travel-la3';
import { lordBendLA3 } from './lord-la3';
import { vulnerableLA3 } from './vulnerable-la3';
import { counterLA3 } from './counter-la3';
import { diveBendLA4 } from './dive-la4';
import { shoveBendLA4 } from './shove-la4';
import { meleeBendLA4 } from './melee-la4';
import { bossBendLA4 } from './boss-la4';
import { entryBendLA4 } from './entry-la4';
import { releaseBendLA4 } from './release-la4';
import { travelBendLA4 } from './travel-la4';
import { lordBendLA4 } from './lord-la4';
import { vulnerableLA4 } from './vulnerable-la4';
import { counterLA4 } from './counter-la4';
import { diveBendLA5 } from './dive-la5';
import { shoveBendLA5 } from './shove-la5';
import { meleeBendLA5 } from './melee-la5';
import { bossBendLA5 } from './boss-la5';
import { entryBendLA5 } from './entry-la5';
import { releaseBendLA5 } from './release-la5';
import { travelBendLA5 } from './travel-la5';
import { lordBendLA5 } from './lord-la5';
import { vulnerableLA5 } from './vulnerable-la5';
import { counterLA5 } from './counter-la5';
import { diveBendLA6 } from './dive-la6';
import { shoveBendLA6 } from './shove-la6';
import { meleeBendLA6 } from './melee-la6';
import { bossBendLA6 } from './boss-la6';
import { entryBendLA6 } from './entry-la6';
import { releaseBendLA6 } from './release-la6';
import { travelBendLA6 } from './travel-la6';
import { lordBendLA6 } from './lord-la6';
import { vulnerableLA6 } from './vulnerable-la6';
import { counterLA6 } from './counter-la6';
import { diveBendLA7 } from './dive-la7';
import { shoveBendLA7 } from './shove-la7';
import { meleeBendLA7 } from './melee-la7';
import { bossBendLA7 } from './boss-la7';
import { entryBendLA7 } from './entry-la7';
import { releaseBendLA7 } from './release-la7';
import { travelBendLA7 } from './travel-la7';
import { lordBendLA7 } from './lord-la7';
import { vulnerableLA7 } from './vulnerable-la7';
import { counterLA7 } from './counter-la7';
import { diveBendLA8 } from './dive-la8';
import { shoveBendLA8 } from './shove-la8';
import { meleeBendLA8 } from './melee-la8';
import { bossBendLA8 } from './boss-la8';
import { entryBendLA8 } from './entry-la8';
import { releaseBendLA8 } from './release-la8';
import { travelBendLA8 } from './travel-la8';
import { lordBendLA8 } from './lord-la8';
import { vulnerableLA8 } from './vulnerable-la8';
import { counterLA8 } from './counter-la8';
import { fallLA2 } from './fall-la2';
import { bossFallLA2 } from './boss-fall-la2';
import { fallLA3 } from './fall-la3';
import { bossFallLA3 } from './boss-fall-la3';
import { fallLA4 } from './fall-la4';
import { bossFallLA4 } from './boss-fall-la4';
import { fallLA5 } from './fall-la5';
import { bossFallLA5 } from './boss-fall-la5';
import { fallLA6 } from './fall-la6';
import { bossFallLA6 } from './boss-fall-la6';
import { fallLA7 } from './fall-la7';
import { bossFallLA7 } from './boss-fall-la7';
import { fallLA8 } from './fall-la8';
import { bossFallLA8 } from './boss-fall-la8';
import { hitLA2 } from './hit-la2';
import { bossHitLA2 } from './boss-hit-la2';
import { lordHitLA2 } from './lord-hit-la2';
import { hitLA3 } from './hit-la3';
import { bossHitLA3 } from './boss-hit-la3';
import { lordHitLA3 } from './lord-hit-la3';
import { hitLA4 } from './hit-la4';
import { bossHitLA4 } from './boss-hit-la4';
import { lordHitLA4 } from './lord-hit-la4';
import { hitLA5 } from './hit-la5';
import { bossHitLA5 } from './boss-hit-la5';
import { lordHitLA5 } from './lord-hit-la5';
import { hitLA6 } from './hit-la6';
import { bossHitLA6 } from './boss-hit-la6';
import { lordHitLA6 } from './lord-hit-la6';
import { hitLA7 } from './hit-la7';
import { bossHitLA7 } from './boss-hit-la7';
import { lordHitLA7 } from './lord-hit-la7';
import { hitLA8 } from './hit-la8';
import { bossHitLA8 } from './boss-hit-la8';
import { lordHitLA8 } from './lord-hit-la8';

type Region = Readonly<Record<'dive' | 'shove' | 'melee' | 'entry' | 'boss' | 'release' | 'travel' | 'lord'
  | 'vulnerable' | 'counter' | 'bolt', typeof diveBendLA2> & {
    pace: typeof paceLA2; arrive: typeof arriveLA2; fall: typeof fallLA2; bossFall: typeof bossFallLA2;
    hit: typeof hitLA2; bossHit: typeof bossHitLA2; lordHit: typeof lordHitLA2;
  }>;
const poses: Readonly<Partial<Record<string, Region>>> = {
  '2': {
    dive: diveBendLA2, shove: shoveBendLA2, melee: meleeBendLA2,
    entry: entryBendLA2, boss: bossBendLA2, release: releaseBendLA2, travel: travelBendLA2, lord: lordBendLA2,
    vulnerable: vulnerableLA2, counter: counterLA2, bolt: boltBendLA2, pace: paceLA2, arrive: arriveLA2,
    fall: fallLA2, bossFall: bossFallLA2,
    hit: hitLA2, bossHit: bossHitLA2, lordHit: lordHitLA2,
  },
  '3': {
    dive: diveBendLA3, shove: shoveBendLA3, melee: meleeBendLA3,
    entry: entryBendLA3, boss: bossBendLA3, release: releaseBendLA3, travel: travelBendLA3, lord: lordBendLA3,
    vulnerable: vulnerableLA3, counter: counterLA3, bolt: boltBendLA3, pace: paceLA3, arrive: arriveLA3,
    fall: fallLA3, bossFall: bossFallLA3,
    hit: hitLA3, bossHit: bossHitLA3, lordHit: lordHitLA3,
  },
  '4': {
    dive: diveBendLA4, shove: shoveBendLA4, melee: meleeBendLA4,
    entry: entryBendLA4, boss: bossBendLA4, release: releaseBendLA4, travel: travelBendLA4, lord: lordBendLA4,
    vulnerable: vulnerableLA4, counter: counterLA4, bolt: boltBendLA4, pace: paceLA4, arrive: arriveLA4,
    fall: fallLA4, bossFall: bossFallLA4,
    hit: hitLA4, bossHit: bossHitLA4, lordHit: lordHitLA4,
  },
  '5': {
    dive: diveBendLA5, shove: shoveBendLA5, melee: meleeBendLA5,
    entry: entryBendLA5, boss: bossBendLA5, release: releaseBendLA5, travel: travelBendLA5, lord: lordBendLA5,
    vulnerable: vulnerableLA5, counter: counterLA5, bolt: boltBendLA5, pace: paceLA5, arrive: arriveLA5,
    fall: fallLA5, bossFall: bossFallLA5,
    hit: hitLA5, bossHit: bossHitLA5, lordHit: lordHitLA5,
  },
  '6': {
    dive: diveBendLA6, shove: shoveBendLA6, melee: meleeBendLA6,
    entry: entryBendLA6, boss: bossBendLA6, release: releaseBendLA6, travel: travelBendLA6, lord: lordBendLA6,
    vulnerable: vulnerableLA6, counter: counterLA6, bolt: boltBendLA6, pace: paceLA6, arrive: arriveLA6,
    fall: fallLA6, bossFall: bossFallLA6,
    hit: hitLA6, bossHit: bossHitLA6, lordHit: lordHitLA6,
  },
  '7': {
    dive: diveBendLA7, shove: shoveBendLA7, melee: meleeBendLA7,
    entry: entryBendLA7, boss: bossBendLA7, release: releaseBendLA7, travel: travelBendLA7, lord: lordBendLA7,
    vulnerable: vulnerableLA7, counter: counterLA7, bolt: boltBendLA7, pace: paceLA7, arrive: arriveLA7,
    fall: fallLA7, bossFall: bossFallLA7,
    hit: hitLA7, bossHit: bossHitLA7, lordHit: lordHitLA7,
  },
  '8': {
    dive: diveBendLA8, shove: shoveBendLA8, melee: meleeBendLA8,
    entry: entryBendLA8, boss: bossBendLA8, release: releaseBendLA8, travel: travelBendLA8, lord: lordBendLA8,
    vulnerable: vulnerableLA8, counter: counterLA8, bolt: boltBendLA8, pace: paceLA8, arrive: arriveLA8,
    fall: fallLA8, bossFall: bossFallLA8,
    hit: hitLA8, bossHit: bossHitLA8, lordHit: lordHitLA8,
  },
};

/** React on the actual stride, attack or opening, never a substitute standing frame. */
export function fieldHit(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number, lord: boolean): PictureBend | undefined {
  const region = poses[item.look[8]!];
  if (!region) return;
  // The scene can use form 'boss' for a Lord: use the same classification
  // as the painted phase, not the form or picture number alone.
  if (lord) return region.lordHit(item, key, w, h, rot, progress);
  const hit = item.form === 'boss' || item.form === 'part' ? region.bossHit : region.hit;
  return hit(item, key, w, h, rot, progress);
}

/** A Forge-Warden's hammer is a part in the scene, but falls like its partner. */
export function fieldFall(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const region = poses[item.look[8]!];
  if (!region) return;
  const fold = item.form === 'boss' || item.form === 'part' ? region.bossFall : region.fall;
  return fold(item, key, w, h, rot, progress);
}

/** Try the planted standing cut first. A body without an entrance keeps its ordinary gait. */
export function fieldArrival(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  return poses[item.look[8]!]?.arrive(item, key, w, h, rot, progress);
}

/** Resolve ground travel before adding any generic whole-body lift. */
export function fieldPace(item: WorldItem, key: string, w: number, h: number, rot: number,
  cycle: number): PictureBend | undefined {
  return poses[item.look[8]!]?.pace(item, key, w, h, rot, cycle)
    ?? paceCargo(item, key, w, h, rot, cycle);
}

/** Resolve one motion for the final painted cut. The outline and hit mask
 * share it with the body, while the foot shadow stays on the ground. */
export function fieldBend(item: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number, lord: boolean, boss: boolean, elite: boolean): PictureBend | undefined {
  const land = item.look[8]!;
  const region = poses[land];
  if (!region) return;
  // A missed attack can recover without exposing the attacker. Animate
  // the opening only when the fight grants it and the open cut is loaded.
  if ((lord || boss) && (item.flags & FLAG.open) && key.endsWith('_open')) {
    const opening = lord ? region.counter : region.vulnerable;
    const pose = opening(item, sink, key, x, y, w, h, rot);
    if (pose) return pose;
  }
  if (lord) return baronBend(item, sink, key, x, y, w, h, rot)
    ?? firstLightBend(item, sink, key, x, y, w, h, rot)
    ?? region.lord(item, sink, key, x, y, w, h, rot);
  if (boss && item.state === 'entry') return region.entry(item, sink, key, x, y, w, h, rot);
  // Openings, airborne poses and some windups start without an attack card.
  if (boss) return region.boss(item, sink, key, x, y, w, h, rot)
    ?? region.release(item, sink, key, x, y, w, h, rot)
    ?? region.travel(item, sink, key, x, y, w, h, rot);
  // A flier has no card during free orbit, and is still untargetable
  // for part of its descent. Its own cut decides where the wings hinge.
  const flight = region.dive(item, sink, key, x, y, w, h, rot);
  if (flight || (!item.card && !item.state)) return flight;
  const shared = eruptBend(item, sink, key, x, y, w, h, rot)
    ?? callBend(item, sink, key, x, y, w, h, rot)
    ?? raiseBend(item, sink, key, x, y, w, h, rot)
    ?? ramBend(item, sink, key, x, y, w, h, rot);
  if (shared) return shared;
  if (elite) return echoDiveBend(item, sink, key, x, y, w, h, rot)
    ?? (land === '8' && item.card === 'Braced Shove, elite Heavy Shieldbearer'
      ? shoveBendLA8(item, sink, key, x, y, w, h, rot) : undefined)
    ?? (land === '3' ? stampedeBend(item, sink, key, w, h, rot) ?? graspBend(item, sink, key, w, h, rot) : undefined)
    ?? eliteCloseBend(item, sink, key, x, y, w, h, rot)
    ?? elitePairBend(item, sink, key, x, y, w, h, rot)
    ?? eliteVolleyBend(item, sink, key, x, y, w, h, rot);
  if (item.flags & FLAG.untargetable) return;
  return region.shove(item, sink, key, x, y, w, h, rot)
    ?? region.melee(item, sink, key, x, y, w, h, rot)
    ?? shellSnapBend(item, sink, key, x, y, w, h, rot)
    ?? backKickBend(item, sink, key, x, y, w, h, rot)
    ?? region.bolt(item, sink, key, x, y, w, h, rot)
    ?? (land === '3' ? rangedBend(item, sink, key, x, y, w, h, rot) : undefined);
}
