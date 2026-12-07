// THE SNAG'S FADE BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `snag`): the sheet of the
// three keys of a neutral patch's harmless fade (the mapper's row O1883; numbers.ts, FADE).
//
// NOTHING OF THE GAME IS CHANGED AND NOTHING IS WIRED: FADE.inGame is false, so the game's row lays a patch
// in its fade as it stood live. On main no scene lists a patch on after the rules ended it (the scene's row
// O1898 is not landed); so this page HANDS THE WORD BY HAND: it stands on the register's line of the neutral
// marks (the row `warning`, the look `neutral`) and, asked a tick of the fade, gives a patch's item on with
// what O1898 writes on it: `endAt`, the tick the rules ended it (here: so many ticks before the picture's),
// and `keptUntil`, the first tick it is listed no more (the card's Recovery after that). The item goes to the
// painter's door by hand (paint.ts, fadeByHand), which lays the keys; every other item goes to the game's
// painter as it came.
import type { WorldPainter } from '../../../contracts/world';
import { NEUTRAL_LOOK, fadeByHand, fadeKeyOf, patchWord } from '../paint';
import { lookFor, register } from '../../index';

let asked: { tick: number; ticks: number } | null = null;
let built: WorldPainter | null = null;
let handed = 0;
let key = -1;

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  const now = sink.now;
  if (asked === null || now === undefined || it.line || it.look !== NEUTRAL_LOOK || !patchWord(it.mark)) {
    built(it, sink);
    return;
  }
  const faded = { ...it, endAt: now - asked.tick, keptUntil: now - asked.tick + asked.ticks };
  handed++;
  key = fadeKeyOf(faded, now);
  fadeByHand(faded, sink);
};

/**
 * From now on lay every neutral patch as on the tick `tick` of a fade of `ticks` ticks (`null`: the game as
 * built). To be called once the door was.
 */
export function fadeOver(to: { tick: number; ticks: number } | null): void {
  if (to !== null && !(Number.isInteger(to.tick) && to.tick >= 0 && Number.isInteger(to.ticks) && to.ticks > to.tick)) throw new Error(`There is no tick ${String(to.tick)} in a fade of ${String(to.ticks)} ticks`);
  asked = to;
  key = -1;
  if (to === null) return;
  const stands = lookFor('warning', NEUTRAL_LOOK, 'live');
  if (stands === null || stands === over) return;
  built = stands;
  register('warning', NEUTRAL_LOOK, 'live', over);
}

/** How many patches the page laid in a fade since it began, and the key the last one wore (-1: none). */
export const fadesHanded = (): number => handed;
export const fadeKeyLaid = (): number => key;
