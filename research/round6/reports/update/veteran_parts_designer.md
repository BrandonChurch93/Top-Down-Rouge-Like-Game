# veteran_parts_designer, report (Nov 29, 2026, about 4:55 PM MT)

## What I decided
- One added part for each of the 16, written into each `Veteran trim from Level 6` line in `game-plan/ENEMIES-elites.md` (PROPOSAL), each taken from its veteran `Changes` beat: a second chain (Houndmaster, Cross-Snap), spine thorns (Alpha, fourth lunge), forked wand tips (Briar Witch, wider X), three bells (Mire-Witch, third ring), rear horn (Scarab, Turnback), four-armed cross-star (Sun-Priestess, Solar Cross), five ice shards (Jarl, five splinters), stacked crescents (Blizzard Caller, twin wave), smoking back horns (Dread Champion, death burst), spoke halo (Warlock, spoke ring), hip chains (Huntsman, reel-in), outer hoop (Lady, outer ring), 45-degree crossbar (Judicator, Star-Turn), second bell and broad halo (Seraph, second toll). EN92-1 and EN92-5 keep as drawn and are written as the pattern.
- 14 entries, all `edit`, 1 picture each (old clean veteran passed in, one part added).
- Fixes inside those entries: EN93-2 gets its danger-colour palm orb back; EN94-3 gets the gold ground ring of EN38-1 back. EN93-3's loincloth passes the plan's danger measure, so it stays.
- Test (LR-...-1): `research/round6/tools/veteran_check.py` (PIL and numpy only). Largest connected added piece at least 0.035 of plain area, and added >= lost.
- Class cue by code (LR-...-2): 2 px bone-white plus 1 px dark ring outside the elite gold rim, upright-phone device px. `research/round6/tools/veteran_cue.py`, plates on EN92-3 (LA2 floor) and EN94-2 (LA7 floor), colour and grey.

## What I measured and how (MEASURED)
- Cut-outs: clean originals from git (alpha); plains EN3, EN22 to EN26 from the Round 3 clean sheets (top-row figures, split by connected parts), EN32-1, EN32-2, EN38-1, EN38-2 from Round 5; veterans EN92-2 and EN93-6 at take 2.
- Each scaled to 130 px long side, masks at alpha >= 128, aligned by centre (and by feet, best kept). Full table: `research/round6/veteran_outline_as_drawn.txt` is the first whole-outline pass; the part numbers are below.
- Largest added piece (share of plain area): EN92-1 0.001, EN92-2 0.004, EN92-3 0.000, EN92-4 0.001, EN92-5 0.040, EN92-6 0.001, EN93-1 0.000, EN93-2 0.002, EN93-3 0.001, EN93-4 0.007, EN93-5 0.055, EN93-6 0.033, EN94-1 0.000, EN94-2 0.000, EN94-3 0.000, EN94-4 0.000.
- Whole outline 1 - IoU ranged 0.031 to 0.421; it is moved by small pose shifts between Round 3 and Round 5 (EN93-4 0.421 while being a recolour, because the plain stands with its companions), so I did not use it as the line.
- Danger colour by the plan's one measure (`danger_check.py`, GAME-PLAN-settings.md section 3: dE76 < 20 from #CD2449 or #E63962, pass at most 0.10% of body): EN24-2 0.617%, all orb (0.000% with the orb box excluded); EN93-2 0.000% (orb lost); EN25-1 0.000%; EN93-3 0.002% (loincloth outside the window, so no change); EN38-1 and EN94-3 0.000%; EN3-1 0.264% FAIL (picked body; recolour by code brings it to 0.000%); EN92-1 0.074% PASS.

## For the lead
- EN92-1 is a stated exception: `ring_count.py` (130 px, grey, radial profile up from the ring front, light bands at least 0.08 above the dip). As drawn: 2 bands, 2.5 px apart, dip 0.21, 98% of 45 columns, PASS; plain EN3-1 counts 1. No entry. Caveat: EN94-3 (no ring) also counts 2 from its feet, so a reviewer ticks that the part is a ring.
- EN93-5 passes my line (0.055) but the report calls it colour-only; its added piece comes from a changed blade and pose, not a part. I kept its entry because the part is not there.
- EN93-6 take 2 sits at 0.033, just under the line; it has an entry.

## Pages opened
- https://hot.fandom.com/wiki/Champion (yellow outline marks the class)
- https://vampire.survivors.wiki/w/Elite_Reaper_Trainee and https://vampire.survivors.wiki/w/Deep_Green_Knight (colour variants)
- https://vampire.survivors.wiki/w/Enemies
- https://deadcells.wiki.gg/wiki/Enemies (elites `much tougher and slightly larger`)
- https://riskofrain.wiki.gg/wiki/Elite (`a different color and added abilities`)
- Survivor.io: a search found only an elite chest pointer (https://www.pocketgamer.com/survivor-io/guide/); how it marks elite bodies is UNKNOWN.

## Case against
- A part per veteran costs 14 pictures where a code cue alone might carry the class read. The cue says `veteran`, not `what is new`; only the part ties to the added beat, which is what the sheet test asks.
- The 0.035 line rests on one keeper (EN92-5); a thin part (a forked wand tip) may be real yet small. Parts are sized in L in each line so a painter can aim above it.
- The cue plates use stamped land tiles as floors (label bands show); the read of the rings is unaffected.

## UNKNOWN
- How the parts and cue read moving in a crowd; Survivor.io's elite marking; whether white #F2EBDD clashes with the ninth mount's white coat at a glance.

## Waits for his pick
- AT90 to AT92 (veteran beats) show the veteran bodies; draw after the 14 edits are picked.
