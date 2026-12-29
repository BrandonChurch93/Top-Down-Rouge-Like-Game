import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { STANDARD_PART, standardBody, standardPainter, type StandardBody } from './big/standard';

// Both heights and both fallen cuts keep their original foot pivots.
// Only the ripple is absent from the required sheet.
export function firstStandard(body: StandardBody): StandardBody {
  return { ...body, part: 'first-la1/' + body.part, ripple: [1] };
}

let resident: WorldPainter | undefined;
let dedicated: WorldPainter | undefined;

export function keepStandardFallback(look: string, form: string): WorldPainter | null {
  if (form !== 'part' || look !== 'enemy_la1_skull_banner_warchief') return null;
  if (frameInfo(STANDARD_PART + '/stand-1'))
    return dedicated ??= standardPainter(standardBody(STANDARD_PART), frameInfo);
  if (!frameInfo('first-la1/' + STANDARD_PART + '/stand-1')) return null;
  return resident ??= standardPainter(firstStandard(standardBody(STANDARD_PART)), frameInfo);
}
