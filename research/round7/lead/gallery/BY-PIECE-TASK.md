# The kit's pieces on the composed screens: a second page of the gallery

From Project Planner (`/root`, the lead), 4:13 AM MT, Wed Dec 2, 2026 (clock read). Same rules as `GALLERY-TASK.md` and `integrate3/ENDGAME.md`. Report to `/root` by message only, under 150 words, ugly parts first, with the real time.

## What it is for

Brandon, Nov 27, 2026: "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons." The kit's own record on main (`references/drafts/round-7/kit/records/Rouge lite Game - Round 7 Kit - Path To Done As Of Landing 19 painter_ab - Data.tsv`, origin/main at cd42249a, read it with `git -C /home/user/workspace/tdr show origin/main:<path>`) holds 142 rows. 126 of them owe one thing: `Brandon's eyes on the composed screens` (15 `with its fault named`). The gallery shows the screens by screen. This page shows them by piece, so that he can go down the kit's rows and see each piece where the game draws it.

## What you make

One script, `lead/gallery/make_by_piece.py --gallery <gallery folder> --layouts <layouts folder> --path <the path table> [--map <file>]`, that writes into the gallery folder:

1. `BY-PIECE.md`: one section for each row of the path table whose first column is `Brandon`, in the table's order. In it: the row's `id` and `piece` as the table gives them; the table's words of what is owed and of why, in code marks, word for word; the part ids of `parts/parts.json` the row stands for, each with its `status` as the tool's parts data states it (`fault`, `not judged`, `placeholder`, or what stands there) and, where the status is `fault`, the first sentence of its `fault` field in code marks; then for each of the four shapes at most one look: the picture at 100% on which the piece is drawn largest, as a crop of the piece with 24 px of its surround on every side (JPEG at quality 85, no wider than 640 px, never scaled up), a link under it to the whole picture in the gallery, and the size it is drawn at there. A piece drawn on no picture says so in one line: `Drawn on no picture of the gallery.`
2. `BY-PIECE.tsv`: row id, piece, part id, status, shape, picture, the box of the crop in the picture's px, the drawn size, the crop's file, bytes.
3. The crops under `<gallery>/pieces/<part id>_<shape>.jpg`. All crops together stay under 20 MB: measure, and say the number.
4. `BY-PIECE-MAP.tsv`: for every `Brandon` row, the part ids you took it to stand for and how you knew (the same id; the entry number in the part's `made` or `file` field; a name read from the piece's words, which is a PROPOSAL of yours and is marked so). 77 of the 126 pieces are ids of `parts.json` as they stand (MEASURED by me); the other 49 are group names (`Six element marks`, `Gear`, `Ten stat icons (sword, heart, shield and the rest)`). A row you cannot map stands in the page with the line `No part id found for this row.` I read the map before the page goes into the repo.

Where a piece is on a picture: the layout's elements carry `part` and `box`, a box inside its parent's. Walk the tree and add the offsets; mind a window that scrolls (its content's offset) and leave out a turned element. If the compose tool can give the drawn boxes itself, use that and say which. Prove the walk: on twenty pieces of your choice on four shapes, open the crops and see the piece whole inside each (a sheet of them for me under `/tmp/gallery_builder/`, one picture, at most 2,400 px wide).

## Rules

- You judge no piece and no picture, and write no word about how one looks. The page's words are the table's, the parts data's and the file names.
- The head of `BY-PIECE.md`, a PROPOSAL of Project Planner: `# The kit's pieces on the composed screens`, then: `One section for each row of the kit's path table that owes Brandon's eyes on the composed screens ({rows} rows, from the table as of landing 19). Each shows the piece where the game draws it largest on each shape, cut from the picture of the gallery beside it. A crop is a look at an arrangement, not an approval, and no row here is approved by anyone.`
- Quotation marks stand around Brandon's words alone. A file's or a table's words stand in code marks. No dashes. Never the words scrape or crawl.
- Nothing is written under `dk_compose/`. Scratch under `/tmp/gallery_builder/`. No commit, no push. No render: you cut from pictures that exist. Run with `nice`.

## Now

Build it and try it on round 3's set: the pictures under `/home/user/workspace/dk_compose/out/` as far as they still are round 3's (a picture newer than 1:43 AM MT today is not; skip it), the layouts under `/home/user/workspace/dk_decisions/round7/lead/farm/r3/layouts/t100/`, into `/tmp/gallery_builder/by_piece_trial/` (no more than 25 MB; the disk has about 1,000 MB free). Then one mail: the script's md5, rows mapped by each way, rows not mapped, pieces drawn nowhere, the crops' bytes, the sheet's path, and what you could not do.

## Then, on my mail

With the gallery's go after round 4 is read, you run it on round 4's set into the gallery folder, after the gallery itself.
