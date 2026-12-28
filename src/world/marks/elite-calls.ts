import type { WorldItem, WorldSink } from '../../contracts/world';
import { callLA1 } from './call-la1';
import { callLA2 } from './call-la2';
import { callLA3 } from './call-la3';
import { callLA5 } from './call-la5';
import { callLA6 } from './call-la6';
import { callLA7 } from './call-la7';
import { REDUCE_MOTION_BIT } from './numbers';

const calls = new Map<string, typeof callLA1>([
  ['Kennel Call, Houndmaster', callLA1],
  ['Briar Ring Call, Elder Briar Witch', callLA2],
  ['Drowned Toll, Coven Mire-Witch', callLA3],
  ['Drift Summon, Blizzard Caller', callLA5],
  ['Cinder Muster, Brimstone Warlock', callLA6],
  ['Fairy Ring Snare, Armillary Countess', callLA7],
]);

/** Each spot is a separate accepted landing, not the caster's area of effect. */
export function eliteCall(it: WorldItem, sink: WorldSink): void {
  if (it.card && it.form === 'tell' && it.mark === 'spot')
    calls.get(it.card)?.(sink, it.x, it.y, it.size, it.flags & REDUCE_MOTION_BIT ? .5 : it.t);
}
