# P8-D2 second-hand matte read

MEASURED freeze clock: 2026-11-30 19:04:58 MST (America/Boise). All thirteen independent masks were hashed before opening the maker's mask paths, masks, script, sheets, or manifest. Earlier unrelated work exposed an HBB Markdown summary, not the detailed first-check TSV.

1. I traced body, attached weapons and clothing from the parent stills against a numbered native-coordinate grid; effects and shadows were not intentionally traced as body.
2. I refined each traced contour with seeded GrabCut confined to a narrow strip at the trace; definite seeds came from the trace, not from ink barriers or a mark-colour rule.
3. I checked the resulting independent outline over each parent and corrected visibly missed features before freezing. For comparison I independently register the witnesses by minimizing clipped high-pass luma error over outer texture.

## Measured checkpoint

MEASURED at 19:11:33 MST: 13 fault, 0 passed, 0 not judged as a still bin. This comprises 12 queue stills and the one standalone AT61. Each still has a confirmed A or B fault; none clears paint. These are mask decisions, not picture decisions.

MEASURED 100 individually decided places, of which 20 explicitly cannot tell. The confirmed rows total 25,140 A pixels and 30,605 B pixels across separately counted stills. The AT24 B core alone is 14,275 pixels, covering x=[800,1371), y=[493,518), all outside the footprint; it excludes the soft halo and far end cap. The confirmed counts are lower bounds on the faults, not the size of all faults or all differences. Boxes are in zero-based native coordinates, right/bottom exclusive.

STATED visual diagnosis: repeated A starts at y=320, B cutoffs at y=740 on multiple Ogre-Knight cones, and the x=800 stop in AT24 look like hard region-of-interest edges, not natural boundaries. The Ogre-Knight's crimson fabric and the rusted wood under the footprint suggest a colour test taking character materials for the ground mark. This is a visual inference, not an inspection of the maker's script. Root ruled to stop the rejected-mask audit here, retain the search map, and not prescribe patches to the rejected masks.

MEASURED the largest filed evidence sheet is 321,752 B; its directory and all sheet names are in RAM-SHEETS.tsv. PLACES.tsv contains only individually decided patches. Raw unjudged candidates, including false positives, are kept separately in RAM, not promoted to places. The crop panels are held at 200% nearest-neighbour; outlined candidates are cyan, reader body green, maker body amber, footprint blue and staying cue magenta.

STATED by root: the masks are 1672 by 941. MEASURED the maker body and footprint assets for AT3-1 m2 and m4 are 1671 by 941, matching each corresponding parent width; compare their common 1671 columns, add a false last column only to the arrays, and do not infer any content for that column.

AT61 witness width MEASURED 1671. Maker shift STATED dx 0.429, dy 0.014; independently MEASURED dx 0.625, dy 0.125 (discrete 1/8-pixel search). The high-pass clipped-error objective moved from 34.42840576171875 at zero to 32.34790802001953 at the independent shift. These are different estimates; neither was silently substituted for the other. The confirmed A patch is read from armour visible in the parent and is not contingent on a one-pixel registration decision.

## What remains unknown

UNKNOWN: exhaustive place coverage, whole thin-band eye sweep, all four assigned C verdicts, unmeasured B beyond the confirmed areas, and disposition of the maker's manifest and HBB's named older places. CANDIDATES.tsv lists the 1,359 unadjudicated body XOR components and 682 other machine candidates left at stop. These 2,041 rows are a search map, not faults, not-judged stills, or adjudicated places. The band column is the measurable area in D components below the area/thickness thresholds, not a claim that the eye sweep is complete.

The local candidate finder measures witness-relative relative chroma in the vicinity of the masks as a discovery aid. It finds false positives over red cloth, drop shadows, gold/glow and palette shifts, so all confirmed B rows depend on the independent eye read of registered parent and witness, including direct geometry where the old mark extends outside the search radius. A zero in A/B is zero confirmed so far for that question, not proof of none. Direct maker cue/footprint intersection is empty in all four assigned cue cases, but does not establish that the maker's cue mask covers the actual effects.

The maker manifest and HBB first-check TSV have not been opened: the exhaustive independent place pass that should precede them is not complete. Nothing was painted, sent to blind readers, deployed, committed, or written under game/.
