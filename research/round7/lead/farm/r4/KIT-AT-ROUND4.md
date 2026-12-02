# Which kit files round 4's pictures are drawn with

Written by Project Planner (the lead) at 7:52 AM MT, Wed Dec 2, 2026 (clock read). MEASURED by me unless a line says otherwise.

- The list: `lead/farm/r4/kit_md5.tsv`, 208 lines, written at 5:49:09 AM MT with round 4's snapshot (start 5:48:58 AM MT; `SNAPSHOT.txt` says `kit list 208 files`). Each line is the md5 of one file that the compose tool's `parts/parts.json` (md5 8ada74b6805562dc0dee50dc68a34da3) names, as it stood on the tool's checkout at that minute.
- Compared at 7:52 AM MT: each of the 208 against the same path on main at commit 519f7bb1 (`git show 519f7bb1:<path>`, md5 of its bytes). 208 the same, 0 differ, 0 not on main. 204 stand under `references/kit/parts/` and 4 under `references/drafts/round-7/kit/proofs/` (the four draft takes of release 6: the gold panel, the final slot's rim, the Dread bar's floor, the wide trigger cap).
- So the pictures of round 4 are drawn with the kit's files as main holds them at 519f7bb1. A file that changes on main after that commit is not in the pictures.
- `parts/parts.json` holds 246 ids: 205 name a file under `references/kit/parts/` (204 different files), 4 name a draft take, 10 name a file of the tool's own folder (`icon.boss_skull`, `icon.quit`, `icon.restart`, `icon.resume`, `path.dash.ahead`, `stick.knob`, `stick.ring`, `tile.art.chosen`, `tile.art.locked`, `tile.art.normal`) and 27 name no file (drawn by code, or a group of other ids).
- UNKNOWN to me from these files: the landing's number each of the 204 files came with. The kit's own status file says that for each piece.
