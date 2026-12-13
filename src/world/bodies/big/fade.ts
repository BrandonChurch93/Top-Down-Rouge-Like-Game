// THE TICK A DYING BIG BODY BEGINS TO PALE, by look and form (asked by the scene's builder on Dec 10, 2026: what a
// dead giant leaves is listed from the fade of his last death key, and the scene need not count that tick itself).
//
// IN A FILE OF ITS OWN, NOT IN ./index.ts: the bodies' builder's measure of a boss's flash holds ./index.ts by its
// sum (assets-src/body-common/proof/boss-flash.json; tests/world/bodies/boss-flash.test.ts), so a word added there
// turns his test red until his measure is made again on a tree that holds it. This word draws nothing and changes
// no look; it stands here and that file is as it was.
//
// It reads no frame and no pack, and types no number: the times are the plan's and the count of keys the part's,
// read as each body's own maker reads them (./giant.ts and the other makers: `bigTimes` of the body's land and the
// keys of its clip `death`; ./named.ts: the elites' death clip; ./standard.ts: the standard pales with its boss).
// tests/world/bodies/big/death-fade-from.test.ts holds every answer against the painters' own laying.
import { ticksOf } from '../../../sim/contract/ticks';
import { deathFadeFrom, even } from './big';
import { eliteDeathFadeFrom } from './elite';
import { BODIES } from './index';
import keysJson from './keys.json';
import { bigTimes, eliteClipTable, landOf, partKeys } from './plan';
import type { PartName } from './plan';
import { STANDARD_PART, standardBody } from './standard';

const PARTS = Object.keys(keysJson.parts) as PartName[];
/** The clip of a part's death keys, as the parts name it (./keys.json). */
const DEATH = 'death';
/** The form of a named elite, as the parts and the scene name it. */
const ELITE_FORM = 'namedElite';

/** The ticks, not yet whole, from the death of the body of a part to the moment its fade begins; null where the part holds no death of its own and is no part of a boss this file knows. */
function fadeFromOf(part: PartName): number | null {
  const keys = partKeys(part), n = keys.clips[DEATH];
  if (n === undefined) {
    // a part with no death key of its own: the Warchief's standard, which tilts, falls and pales with its boss
    if (part !== STANDARD_PART) return null;
    const d = standardBody(part).death;
    return d.hitstop + d.fadeFrom;
  }
  if (keys.form === ELITE_FORM) return eliteDeathFadeFrom({ death: even(n, ticksOf(eliteClipTable().deathS)) });
  return deathFadeFrom({ times: bigTimes(landOf(keys.look)), deathKeys: n });
}

/**
 * The ticks from a big body's death to the first tick of its fade: a giant's and a boss's hitstop and the fall up
 * to the last key's fade (big.ts, deathFadeFrom: a body of fewer death keys than the fall holds key times fades
 * after them, one whose keys fill or overrun the fall fades through its last key's own share); an elite's last
 * death key's first tick (elite.ts, eliteDeathFadeFrom); a part that dies with its boss (the Warchief's standard),
 * its boss's.
 * A WHOLE COUNT OF TICKS, THE LAST AT WHICH THE BODY IS STILL LAID WHOLE: it is paler from the next tick and gone
 * at `bigDeathBoxL(look, form).ticks` (./index.ts). Where a key's first moment falls between two ticks (an elite's
 * clip, timed in shares of a second) it is the last tick before it, at which he is whole as well.
 * The same for every size of the item and for every pack.
 * NULL for a look and form the game names no big body by (./index.ts, BODIES: a body that waits for its pack is
 * not among them), and for a part that paints no death.
 */
export function bigDeathFadeTicks(look: string, form: string): number | null {
  if (!BODIES.some((l) => l.look === look && l.form === form)) return null;
  const part = PARTS.find((p) => partKeys(p).look === look && partKeys(p).form === form);
  const from = part === undefined ? null : fadeFromOf(part);
  return from === null ? null : Math.floor(from);
}
