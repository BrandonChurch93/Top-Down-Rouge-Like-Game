# Round 6, the M5 c folder: pictures laid again by code, and pictures that lose their ground mark

Written by root, 2:46 PM MT, Mon Nov 30, 2026 (clock read). Every count below is MEASURED unless it says otherwise.

## Why this folder exists

- STATED, Brandon's words, relayed by Project Planner at 2:22 PM MT, Nov 30, 2026 (first clock reading after his message 2:17 PM MT): "Hey, for the rogue light game, I was reviewing some of the panels were it showing the enemy attacks the ones that have the outline on the ground indicating where the attacks will end up going I just wanna make sure we're not doing that for all enemies right? Cause if so, it would be an absolute mess on screen. We should only do that for like elite and bosses or attacks aren't just a swing in front of them when it actually go across the map and aren't projectiles either things that happen fast you can't really predict"
- STATED, Project Planner's ruling on those words (research/round7/lead/g23/RULING-MARKS-WHO.md, MW1 to MW10; its calls are the lead's proposal, Brandon's to overturn): a regular gets no ground mark for a close strike (Hook, Cut-in, Shield Shove, Shell Snap, Back Kick) or for a shot before release (Single Bolt, Acid Glob, the LA8 Cantor's bolt). A panel that shows one of those cards used by a regular carries no ground mark and its caption says "no ground mark in the game".
- STATED, the marks order (research/round7/lead/g23/MARKS-ORDER-ref-chat.md, M5 c) and RULING-M5b: pictures whose marks were laid by code are laid again by code, each beside its old picture. This folder is where they land. A take is never overwritten; the old pictures stay where they are.

## What is here now (landing 22): the first 14, kind b, "no ground mark"

- 14 pictures under 14 names, lossless WebP, the same size as the old picture; 10 of them are different pictures, because four pairs differ only in the mark's state and are the same bytes once the mark is out (AT183-1 W3 and W3 hold; AT183-1 W3 reviewed and W3 hold reviewed; AT184-1 W1 and W1 reviewed; AT184-1 W3 and W3 hold). The 14: 9 of AT183-1 (a regular's Hook: S2, S3, W1, W2, W2 reviewed, W3, W3 reviewed, W3 hold, W3 hold reviewed) and 5 of AT184-1 (a regular's Single Bolt before release: W1, W1 reviewed, W2, W3, W3 hold). Name: "Rouge lite Game - Round 6 <id> M5c no ground mark - By Code - <WxH>.webp".
- 14 side by side proofs (old on the left, new on the right) and one sheet of all 14.
- Made by painter_ef by code: the same body on the same floor with the old mark's pixels left out. Nothing was drawn by the picture model and no body, floor or neutral cue was changed. The hand-in and the recipe are beside the pictures; the script is research/round6/run-tools/m5c/m5c_lay_m0_regulars.py.
- Checked by horse_builder_a with its own code (research/round6/run-tools/m5c/M0_check_horse_builder_a.py), 14 of 14 pass: the new picture equals the old one at every pixel outside the old mark's footprint widened 8 px; it equals its mark-free base at every pixel; no pixel of the old mark's edge colours (#240812 within 6, #FF9EB5 within 10) is left inside the footprint. The old pictures fail that last line (28,313 to 31,268 px on AT183-1, 20,062 to 20,523 px on AT184-1), which proves the line can fail. The older danger window (danger_check) reads 0 on the old pictures too, so it proves nothing on these cards and is not used.
- Six of the nine AT183-1 pictures equal horse_builder_a's own body takes at every pixel, and it said so. Root, who made none of the 14, ran its own count on all 14 (research/round6/run-tools/m5c/M0_check_root.py): 97,769 changed pixels on each AT183-1 row and 29,700 on each AT184-1 row, the same boxes as horse_builder_a's, and no edge-colour pixel of the new picture in the changed set. On the nine AT183-1 rows root also finds the new picture equal to its base file at every pixel; on the five AT184-1 rows the base is a composite that root did not rebuild, so that line is horse_builder_a's alone there. Two pixels in the wider rectangle of AT184-1 W1 are scenery, equal in old and new; the note is on those rows.
- AT183-1 S2 and S3 never carried the Briar Snags circle (both checkers), so no neutral cue was lost.

## What is not here yet

- Kind a, the mark stays (elites, giants, bosses, lords; a regular's Ram, Crow Sweep, Dive, Erupt, Lit Fuse, the LA7 Fairy-ring Raise; the lands' ground effects): the lays exist on root's disk and are being checked. They are held for two things: a placement audit (one lay failed the independent check today because a fan was anchored at its card's centre), and Project Planner's ruling BD7 of 2:43 PM MT (the lit stretch of a Bolt's track gains a dark surround), which needs a tool change and a new lay of every Bolt line that stays.
- Kind c, marks painted by the picture model on a regular's close strike or shot: the floor has to be painted back first (RULING-M5b, R2 a). A pilot is running. The list desk counts 105 painted rows and 24 coded rows among the stills Brandon may have been shown (MW-WHO-LIST-B.tsv in ../marks-M5/, 141 rows with the 12 moving-preview rows).
- The review page and the moving preview still show the old pictures on these cards. They change in the next step; the round's LANDED.json is not changed by this landing.

## Not an approval

A count is not an approval. Nothing here is Brandon's approval of a picture.
