import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

export type SmashArtist = (sink: WorldSink, x: number, y: number, r: number, t: number) => void;
export const smashArtists: Record<string, SmashArtist | undefined> = {};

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
