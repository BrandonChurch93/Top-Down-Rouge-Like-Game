# How to write a send-ready take 1 order (root's method; a working pick, not Brandon's or Project Planner's rule)

Read first, whole: r6/kit/briefs/LESSONS-TAKE1.md. Then the model order r6/kit/briefs/LDA_K03A_t1.txt, the picture's order r6/kit/orders/<K>/ORDER.md with its review if there is one, the part's lines in game/references/kit/KIT-PARTS.md (revision 3.2) and kit_parts.json, and r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt. Where the order and the lessons differ, follow the lessons and list the line you changed.

You send nothing to a look developer. Root reads each order and sends it.

What to write for each sheet: r6/kit/briefs/SEND_<K>_t1.txt, in the form of LDA_K03A_t1.txt from "Pictures to hand in" down to the end of the send-back paragraph:
- the pictures in order, each with its full path and sha256 and what it controls (style first, guide last);
- the settings;
- the words between two lines of ---, exact and complete;
- the three rules for the picture (one call is the take; any size returned is still the take; no edit, crop or resize);
- the send-back list, with the readings that fit this sheet's pieces.
No time stamps in it, no "sent" line, no greeting.

Sheets:
- A long plate goes alone on its own 3:1 sheet (guide 2172 x 724, as K03A's). Small fixed pieces go together on one 16:9 sheet (guide 1672 x 941; expect 1602 x 981 back; lessons 3 to 6).
- If a picture's pieces cannot all hold the 180 px floor with 100 px of key between them on one sheet, split it. Name the sheets <K>A, <K>B and so on in the order's part order, and write one SEND file each.
- A second look of the same outline (selected, gold-faced and the like) is not on the sheet: it is an edit in place of the first raw picture, ordered after the first take is read (lessons 24 and 25). Write its words now as SEND_<K>_edit.txt if the order has such a pair.

Guides: only with r6/kit/tools/layout_guide.py, from a spec file in r6/kit/guides/. Never overwrite a spec or a guide that exists; no two files share a name. A redrawn guide of an existing sheet is "<K>_t1_rev2.json" and "Rouge lite Game - Round 7 Kit <K> Take 1 Layout Guide Revision 2 - <W>x<H>.png"; a new sheet code is "<K>A_t1.json" and "Rouge lite Game - Round 7 Kit <K>A Take 1 Layout Guide - <W>x<H>.png".

Under the words, write the sum for each piece: its guide px, the px expected back by the lessons, and the floor or ratio it must clear (180 px short side; the plain run over height the spec asks).

Rivets: none on chips, badges or pills. On a plate only where the reference shows one, named by place and size.

Where a choice is not made by the order, the spec or root's picks, make it, write it in one line under the heading "<your name>'s proposals" at the top of the SEND file, and go on. Ask root nothing you can settle that way.

Report by message to /root after each SEND file, without waiting for the rest: its path, the guide's path and sha256, the sentences you changed from the order with one line of why each, and anything UNKNOWN. Label lines MEASURED, STATED or UNKNOWN. Read the clock (TZ=America/Boise date) only where you state a time.

Do not open r6/kit/blind/, r6/tmp/fkey/ or r6/state/keys/. Write nothing under game/.
