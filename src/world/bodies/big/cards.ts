// What a giant's body and a boss's body build alike: the count of a clip's painted keys, read from the part, and
// the three clips of an attack on its card's own times, as the rules read them (src/sim/boss/kit.ts).
import { ticksOf } from '../../../sim/contract/ticks';
import type { BigAttack } from './big';
import { bigTell, even } from './big';
import type { BigTimes } from './plan';

/** The count of painted keys of a clip of a part; a part that lacks the clip is no body. */
export function need(clips: Readonly<Record<string, number>>, clip: string, part: string): number {
  const n = clips[clip];
  if (n === undefined || n < 1) throw new Error(`The part ${part} holds no key of the clip ${clip}`);
  return n;
}

/** The times of an attack as its card gives them. A strike whose length follows its lane has none (null). */
/**
 * `code`, where the kit's card holds one: the card's code as the rules write it on the fight's body (Enemy.act.card,
 * src/sim/boss/index.ts, showFight) and the scene on the item (WorldItem.card).
 */
export interface CardTimes { readonly name: string; readonly code?: string; readonly tellS: number; readonly strikeS: number | null; readonly recoveryS: number }

/**
 * An attack of a card: `code` is the boss module's name for it, `prefix` the clips' name in the part, `n` the
 * count of painted keys of a clip. It answers to the three names the rules have for it: the module's name, the
 * card's name and the card's code. The item of the scene says the code; an attack that did not answer to it was
 * drawn with the keys of the body's first attack.
 */
export function cardAttack(code: string, prefix: string, card: CardTimes, n: (clip: string) => number, times: BigTimes): BigAttack {
  return {
    names: card.code !== undefined && card.code !== '' ? [code, card.name, card.code] : [code, card.name],
    prefix,
    tell: bigTell(card.tellS, ticksOf(card.tellS), n(`${prefix}-tell`), times),
    // a strike is at least one tick long, as the rules have it (src/sim/boss/index.ts, startTell)
    strike: even(n(`${prefix}-strike`), Math.max(1, ticksOf(card.strikeS ?? 0))),
    recovery: even(n(`${prefix}-recovery`), ticksOf(card.recoveryS)),
  };
}
