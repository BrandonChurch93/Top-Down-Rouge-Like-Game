import type { WorldItem } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { FLAG } from '../sheets/words';
import { bodyRadiusL } from './plan';

const twins = 'field-la6/enemy_la6_twin_forge_wardens';

/** Freeze the last attack picture only. The fall and any opening belong to field-motion. */
export function bossLethalCut(item: WorldItem, base: string): string | undefined {
  const { deadAt, diedIn, stateSince, until, flags } = item;
  if (item.kind !== 'enemy' || deadAt === undefined || !diedIn || (flags & (FLAG.open | FLAG.leaving)) ||
      !/^field-la[2-8](-dread)?\//.test(base)) return;
  const plain = base.replace('-dread/', '/');
  const twin = plain === twins || plain === twins + '_cannon' || plain === twins + '_hammer';
  if (twin ? item.form !== 'boss' && item.form !== 'part'
    : item.form !== 'boss' || item.size >= bodyRadiusL('Lord')) return;

  // A death on the transition tick can still carry the preceding tick's picture.
  if ((stateSince !== undefined && deadAt < stateSince) || (until !== undefined && deadAt > until)) return;
  const release = (diedIn === 'recover' || diedIn === 'recovery') &&
    stateSince !== undefined && deadAt - stateSince < 6;
  const strike = diedIn === 'strike' || diedIn === 'charge' || diedIn === 'slam' || release;
  if (diedIn !== 'tell' && (!strike || (flags & FLAG.stunned))) return;

  // forgeStand may already have selected both the role and the tier.
  let stand = base;
  if (plain === twins) stand += item.form === 'part' ? '_hammer' : '_cannon';
  if (item.picture === 2 && base === plain) stand = stand.replace('/', '-dread/');
  const key = stand + (strike ? '_strike' : '_tell');
  const frame = frameInfo(key);
  if (frame && frame.w > 0 && frame.h > 0) return key;
}
