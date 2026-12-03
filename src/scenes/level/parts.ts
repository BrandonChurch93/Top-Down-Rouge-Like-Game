// The part ids of the scene's stand-ins, for the register (parts/PARTS.json, made by `npm run parts`).
// A part's key there is `<kind>:<id>` (pipeline/parts.mjs, KINDS; the register's owner's word of Dec 3, 2026,
// 12:38 AM MT): a line of STAND-INS.md stands under its own id with the kind `scene_stand_in`, a land's floor
// (with its props) under the land's code with the kind `land_ground`. Every stand-in carries its own key and
// the keys of the things of the data it stands for; a stand-in that stands for no one thing of the data
// carries its own alone. The kinds and the ids are read here by name; nothing of the game's numbers is here.
import { levels } from '../../data/index';
import { FIRST_LAND, LAND_FLOORS } from './lands';
import { STAND_INS } from './standins';

/** The register's kinds the scene names today. */
export const PART_KIND = { standIn: 'scene_stand_in', landGround: 'land_ground' } as const;

export const partKey = (kind: string, id: string): string => `${kind}:${id}`;

/** The key of a stand-in's own line. */
export const standInPart = (id: string): string => partKey(PART_KIND.standIn, id);
/** The key of a land's floor. */
export const landGroundPart = (code: string): string => partKey(PART_KIND.landGround, code);

/** The id of the stand-in that draws a land's floor: the ground of Phase 1 for the first land, the land's own after it. */
export function groundStandIn(code: string): string {
  if (code === FIRST_LAND) return 'level.ground';
  const floor = LAND_FLOORS.find((f) => f.land === code);
  if (!floor) throw new Error(`No stand-in draws the floor of the land "${code}": the lands of the data are ${levels.map((l) => l.code).join(', ')}`);
  return floor.standIn;
}

/** The things of the data a stand-in stands for, by the stand-in's id: today the floors alone. */
function dataParts(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const land of levels) if (land.code) out.set(groundStandIn(land.code), [landGroundPart(land.code)]);
  return out;
}

/** Every stand-in the scene has, wired or waiting: the list `standIns()` gives and the floors of lands.ts. */
export function everyStandIn(): string[] {
  const ids = STAND_INS.map((s) => s.id);
  for (const f of LAND_FLOORS) if (!ids.includes(f.standIn)) ids.push(f.standIn);
  return ids;
}

/** The part keys a stand-in carries: its own line first, then the things of the data it stands for. Throws by name on an id the scene lacks. */
export function partsOf(standIn: string): string[] {
  if (!everyStandIn().includes(standIn)) throw new Error(`The scene has no stand-in "${standIn}": its stand-ins are ${everyStandIn().join(', ')}`);
  return [standInPart(standIn), ...(dataParts().get(standIn) ?? [])];
}

/** The part keys of the picture of a land's ground: what a still of that land draws of the register's `land_ground`. */
export function groundParts(code: string): string[] {
  return partsOf(groundStandIn(code));
}
