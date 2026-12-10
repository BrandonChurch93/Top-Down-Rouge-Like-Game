// A body that passes a gate (the weapons builder's ask of Dec 6, 2026, 5:31 PM MT, by the lead's order of
// 5:29 PM MT): the ONE reading and the guard of the key `Enemy.passesGates` of types.ts, so that the body's
// owner and a module that reckons where the owner will put the body ask the gates the same question.
//
// Pure functions: they read and write nothing; no rule reads the machine.
import { GATE_PASSER } from './solids';
import type { Enemy, Solid } from './types';

/**
 * The passer to hand stopsGround on this body's behalf: the gates' one passer (GATE_PASSER) for a body that
 * says `passesGates`, none for every other. `stopsGround(solid, passerOf(enemy))` is the question the body's
 * owner asks of a solid on the step it wrote the word.
 */
export function passerOf(enemy: Enemy): Solid['passableBy'] {
  return enemy.passesGates === true ? GATE_PASSER : undefined;
}

/**
 * What a list's bodies break of the form of Enemy.passesGates, a line a fault, each naming its body; none
 * where no body says the key. A fault: a word that is not true (the key is taken off, never written false).
 * Not asked: whose body it is and whether its clock is over; that is its owner's, which alone writes the word.
 */
export function gatePassStrays(enemies: readonly Enemy[]): string[] {
  const faults: string[] = [];
  for (const enemy of enemies) {
    const said: unknown = enemy.passesGates;
    if (said === undefined || said === true) continue;
    faults.push(`enemy ${enemy.id} (${enemy.body}): its word of passing the gates is ${JSON.stringify(said)}: the word is true, or the key is taken off`);
  }
  return faults;
}
