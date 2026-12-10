// THE SIGHT'S GLINT OF A BODY THAT AIMS, LAID IN THE GAME BY ITS BODY'S PAINTER (the lead's ruling bod166 of Dec 10,
// 2026, 1:40 AM MT, on the knight painter's finding: "the laying is YOURS, as your Quarrelmaster lays the crank
// glint ...: at W3 of the Brigand Crossbowman your painter calls sightGlint with the sights place from
// assets-src/body-la1-brigand-crossbowman/release.json ... and the share of W3 gone").
// The plan: game-plan/ENEMIES-behaviours.md l.246, "W3 holds the straight aiming silhouette, sight glint at the
// origin"; l.244, "No ground mark for a regular before release ... The wind-up is the warning".
// WHOSE IS WHAT: the glint's look and its function are the effects' painter's (../effects/shots.ts, sightGlint, GLINT);
// the sight's place is measured on the kept keys by the part's own painter (assets-src/<part>/release.json, made by
// release.py, never typed: `sight_key`, `sight_forward_L`, `sight_up_L`, in L of the key's own space from the ground
// point, the key facing right); where and when it is laid is this file's and regular.ts's (RegularBody.over, Laid).
// A PART WITHOUT SUCH A FILE HAS NO SIGHT AND LAYS NO GLINT: each part's keys are pictures of their own, so no part
// borrows another's place (held with the list of the parts that have one by tests/world/bodies/sight-glint.test.ts).
import type { WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/index';
import type { BehaviourAttackCard } from '../../data/index';
import { sightGlint } from '../effects/shots';
import type { Laid } from './regular';

/** What a part's file says of its sight: the key it is measured on and its place in L from the ground point of that key. */
interface SightFile { readonly part?: string; readonly sight_key?: string; readonly sight_forward_L?: number; readonly sight_up_L?: number }
export interface Sight { readonly key: string; readonly forwardL: number; readonly upL: number }

const FILES = import.meta.glob<SightFile>('../../../assets-src/body-*/release.json', { eager: true, import: 'default' });

/**
 * The card whose shot the glint is sized by (sightGlint: `r` the radius of the disk of his shot; the card's
 * `shotDiameter_L`, read by name): the Skirmisher's Single Bolt, the card the plan names the glint on (l.246), as
 * the effects' proof page sizes it. A word, no number.
 */
const BOLT_CARD: BehaviourAttackCard = 'Single Bolt, Skirmisher';

const SIGHTS: ReadonlyMap<string, Sight> = new Map(Object.entries(FILES).flatMap(([path, f]): [string, Sight][] => {
  const part = /\/assets-src\/([^/]+)\/release\.json$/.exec(path)?.[1];
  if (part === undefined || typeof f.sight_key !== 'string' || typeof f.sight_forward_L !== 'number' || typeof f.sight_up_L !== 'number') return [];
  if (f.part !== undefined && f.part !== part) throw new Error(`${path} names the part ${f.part}`);
  return [[part, { key: f.sight_key, forwardL: f.sight_forward_L, upL: f.sight_up_L }]];
}));

/** The sight of a part, where its folder holds the measure; else null. */
export function sightOf(part: string): Sight | null {
  return SIGHTS.get(part) ?? null;
}

/** The parts that have a sight, sorted. */
export function sightParts(): string[] {
  return [...SIGHTS.keys()].sort();
}

/**
 * What a body of this part lays over its key (RegularBody.over): on the sight's key the effects' painter's glint at
 * the sight's place, with the share of that key's own time that is gone and the radius of the shot's disk at the
 * body's scale. On any other key nothing. Undefined for a part without a sight.
 */
export function sightOver(part: string): ((item: WorldItem, sink: WorldSink, laid: Laid) => void) | undefined {
  const sight = sightOf(part);
  if (sight === null) return undefined;
  const r = behaviourAttackNumber(BOLT_CARD, 'shotDiameter_L') / 2;
  return (_item, sink, laid) => {
    if (laid.frame !== sight.key) return;
    const [x, y] = laid.at(sight.forwardL, sight.upL);
    sightGlint(sink, x, y, laid.share, r * laid.scale);
  };
}
