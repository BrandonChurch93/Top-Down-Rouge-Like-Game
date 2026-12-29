import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';
import { spillLA2 } from './spill-la2';
import { spillLA3 } from './spill-la3';
import { spillLA4 } from './spill-la4';
import { spillLA5 } from './spill-la5';
import { spillLA6 } from './spill-la6';
import { spillLA7 } from './spill-la7';
import { spillLA8 } from './spill-la8';
import { backwashLA3, trapLA3 } from './trap-la3';
import { trapLA5 } from './trap-la5';
import { trapLA6 } from './trap-la6';
import { trapLA8 } from './trap-la8';

const caltrops: Record<string, typeof spillLA2 | undefined> = {
  LA2: spillLA2, LA3: spillLA3, LA4: spillLA4, LA5: spillLA5,
  LA6: spillLA6, LA7: spillLA7, LA8: spillLA8,
};
const fallBack: typeof caltrops = { ...caltrops, LA3: trapLA3, LA5: trapLA5, LA6: trapLA6, LA8: trapLA8 };

/** One small cluster per patch, through the same wall and cast cuts as the stripes. */
export function spill(it: WorldItem, card: Extract<Card, { kind: 'round' }>, sink: WorldSink, spent: number): void {
  const { spillLand, liveAt, endAt } = it;
  if (!spillLand || it.kind !== 'hazard' || it.form !== 'live' || it.seen || it.line || it.edges ||
      it.lordMark || card.hole || !(card.r > 0) || liveAt === undefined || endAt === undefined ||
      sink.now === undefined || !(sink.now >= liveAt && sink.now < endAt)) return;
  const artist = it.card === 'R1' ? caltrops[spillLand] : it.card === 'M3' ? fallBack[spillLand] :
    spillLand === 'LA3' && it.card === 'Acid Backwash' ? backwashLA3 : undefined;
  const still = (it.flags & REDUCE_MOTION_BIT) !== 0;
  artist?.(sink, card.x, card.y, card.r, still ? .5 : spent, still);
}
