import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';
import { smashLA1 } from './smash-la1';
import { smashLA2 } from './smash-la2';
import { smashLA3 } from './smash-la3';
import { smashLA4 } from './smash-la4';
import { smashLA5 } from './smash-la5';
import { smashLA6 } from './smash-la6';
import { smashLA7 } from './smash-la7';
import { smashLA8 } from './smash-la8';

export type SmashArtist = (sink: WorldSink, x: number, y: number, r: number, t: number) => void;
export const smashArtists: Record<string, SmashArtist | undefined> = {
  LA1: smashLA1, LA2: smashLA2, LA3: smashLA3, LA4: smashLA4,
  LA5: smashLA5, LA6: smashLA6, LA7: smashLA7, LA8: smashLA8,
};

/** The full disk hits immediately. Only the debris ages through the live interval. */
export function smash(it: WorldItem, card: Card, sink: WorldSink): void {
  const { smashLand, liveAt, endAt } = it, now = sink.now;
  if (!smashLand || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' ||
      it.edges || it.line || it.lordMark || it.card !== 'B2' || card.kind !== 'round' ||
      card.hole !== 0 || !(card.r > 0) || now === undefined || liveAt === undefined ||
      endAt === undefined || !(now >= liveAt && now < endAt)) return;
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  smashArtists[smashLand]?.(sink, card.x, card.y, card.r, t);
}
