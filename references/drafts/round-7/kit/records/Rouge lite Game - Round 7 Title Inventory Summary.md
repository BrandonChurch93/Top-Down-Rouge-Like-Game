# PCD13: Title inventory, Rounds 3 to 7

STATED: The game title is Dusk Knight. ROUGELITE in Rounds 3 and 4 is the old placeholder. The same word in Round 7 is a fault, not a second title or a standing kit part.

MEASURED: The inventory keeps the painted words separate from filenames, stamps, captions and diagnostic OCR labels. Counts are by distinct file SHA-256, not by painted take or path. The file table records byte-identical copies under identical_files and keeps non-identical candidates as their own rows. A sheet and the take pictured in it are distinct files.

| Round | Confirmed authored or coded pictures | Confirmed sheets or proofs | UNKNOWN candidates | Confirmed wording |
|---|---:|---:|---:|---|
| 3 | 5 | 6 | 18 | ROUGELITE |
| 4 | 6 | 11 | 5 | ROUGELITE |
| 5 | 37 | 17 | 41 | DUSK KNIGHT |
| 6 | 53 | 2 | 99 | DUSK KNIGHT |
| 7 | 1 | 9 | 50 | ROUGELITE |
| Total | 102 | 45 | 213 | 109 DUSK KNIGHT; 38 ROUGELITE |

## What was handed to the picture model

- **Round 4 UI17-1 take 1:** MEASURED: The clean 1671x941 PNG reads ROUGELITE on the upper-left title plaque. Its SHA-256 is d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af. That exact hash is in the kit orders and briefs, including K07 and K14, which specify the dark iron and gold treatment and say to ignore the words. STATED: TITLE-AUDIT revision 2 lists 56 takes across 20 orders; its list includes an edit draft. The inventory preserves the audit's list as stated, not as 56 independently verified executed calls. The Round 5 README cites both a 1672x941 filename and a 1671x941 filename for this reference. The Round 4 working tree, order attachments and matching hash establish the latter; do not treat the former as an observed second hand-in.
- **Round 6 UI68-3_m1_c take 4:** MEASURED: The 794x1722 clean WebP reads DUSK KNIGHT beneath the red wax seal. Its SHA-256 is 0fe62bde1914cfa1d860feb5bca13317283c506c0396ecfb87e92e8529640029. That exact hash is in the K07_t1 and K14_t1 hand-in lists and the K14_t2 brief; the listed purpose is the plate or border, not the lettering. The LANDED file identifies this as crop revision 4 with shown=true; the uncropped frame and other crop revisions are not that hand-in.
- **Other hand-ins:** An unmatched hand-in is UNKNOWN, not proof it was never sent. Round 6 UI69-3_m7_c take 2 was handed in for K14 according to the order records, but its words occur in the dialog sentence “Dusk Knight is open in another tab,” not in a wordmark or the title position. That file is not a qualifying title. A brief that names a file without evidence of an executed call is not a call receipt.

## Corrections and delivery

- **Round 5 ending and Credits:** MEASURED: UI46-1, UI46-2, UI46-3 and UI46-4 m4 carry DUSK KNIGHT on the campaign-ending screen. The Credits m5 is a different screen; CREDITS is its own heading. STATED: The earlier TITLE-AUDIT revision 2 says “UI46 4/4” and has been relayed as four Credits titles. The native m4 crops and the labeled presentation identify them as four campaign-ending titles.
- **Round 6 transition:** MEASURED: UI67-3_m4 t1, t2 and UI67-3_m4_c t2 show a fading DUSK KNIGHT during the transition. STATED: Look B says all three were delivered; LANDED records shown=false and evidence-only for the two uncropped files, shown=true for the crop. These describe different things: maker handoff versus selected picture. The earlier reading lists no title for UI67-1_m4, UI67-2_m4 and UI67-4_m4, not for the three upright variants above. Look A's broader no-title m4 wording and Look B's specific three-file reading remain separate in the maker list.
- **Round 6 status sheets:** MEASURED: the Status 4 Group 4 share receipt names the UI67 and UI68 sheets. The receipt is for the named sheets, not a receipt for each clean original. The inventory distinguishes maker handoff, LANDED selection, share receipt and unknown delivery. Round 5's README describes its clean WebP as delivered; this does not establish a separate share receipt for each file.
- **Round 7 wrong title:** MEASURED: the rejected K13b take 1 raw reads ROUGELITE in its copied upper-left gold plaque. The same painting appears in three cutter/proof files and six distinct pilot-sheet files. Those are copies of one wrong-title take, not nine other model returns. STATED: TITLE-AUDIT revision 2 says K13b take 1 was shown on a sent Monday sheet; exact raw send to Brandon and exact pilot-sheet hash sent are UNKNOWN. The landed Revision 5 verdict sheet is byte-identical to a local Revision 4 file under drafts_not_sent. Stage Plan 3B establishes the Revision 5 filename and hash, not the send. K13 take 2 is a separate candidate: the audit quotes Blackwood Weald and Greatsword, which are not a game title, and the checked upper-left area does not show the K13b plaque. The whole-file title status remains UNKNOWN.

## What the sweep proves

MEASURED: The first code pass enumerated 34,882 still-image paths in the named working folders after exclusions. It selected 238 primary candidate groups by title-bearing round/screen ID, positive prompt lines and review records. Supplemental selection covered exact external kit references, legacy comparison sheets and the K13b diagnostic derivatives. Text recognition located candidate pixels; the confirmed label comes from independent native-pixel crops, including overlapping crops when a word was wider than the viewer. Byte identity was checked by SHA-256 or shared inode; later compressed or recropped files do not inherit an eye reading merely because they share an ID.

STATED: The maker reports add useful context. Horse B reports 14 UI74 screens headed OUTFITTER, a menu name, and no title. Look A lists 36 Round 6 wordmarks and four UI69 dialog sentences; its independent file list is in the inbox. An incidental mention of the game name is not a wordmark. No menu heading was promoted to game title without evidence that it occupied the title position.

UNKNOWN: This is not a guarantee of exhaustive title coverage. The 213 unresolved rows are explicitly retained; other images were not all OCR-scanned or visually opened. Small composite art, untracked encodes and pictures without a text-record lead can conceal additional readings. Tars, blind cards and keys were not opened, and no archive was extracted. No source picture, kit record or file under game/ was changed.
