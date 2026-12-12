// THE PARTS OF A PACK WHOSE EDGE IS BAKED IN THEIR KEYS, by the pack's own word (pack.json, parts[<part>].edge:
// src/world/sheets/pack.ts, PackPart.edge), for the dev page's stills of the outline's measure (dev.ts, load, twinOf).
// The page knew a baked part by the part.json of its OWN lines alone (the regulars, their elites and the further
// pictures); a big body of the giants' painter is no line of those. Found Dec 11, 2026, 11:37 PM MT, MEASURED:
// `python3 assets-src/body-common/outline-judge.py` stopped with "enemy_la1_ironclad_captain.namedElite, wide: the
// painter laid no frame of the outline" once the Ironclad Captain's part said "edge": "baked" (the giants' painter's
// f98d68dc): his baked key was laid as a plain one in the stills of the measure. Read, nothing written.

/** What the page reads of a pack's pack.json. */
export type PackWord = { parts?: Record<string, { edge?: string }> };

/** The parts of the pack that say their edge is baked, in the order of their names. */
export function bakedOf(pack: PackWord): string[] {
  return Object.entries(pack.parts ?? {}).filter(([, said]) => said.edge === 'baked').map(([part]) => part).sort();
}
