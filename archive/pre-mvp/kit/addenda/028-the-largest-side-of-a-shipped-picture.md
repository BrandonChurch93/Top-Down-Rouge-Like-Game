# Addendum 028: the largest side of a shipped picture

Dec 4, 2026, 3:18 PM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: how many pixels the longer side of a picture may have that the game ships and a device loads as one picture. The plan gives a ceiling for a sprite sheet and no number for what every device is sure to take. One setting is made. No setting of the plan changes and nothing under `game-plan/` is touched. Addendum 027 is the outline's (the lead's order of Dec 4, 2026, 2:47 PM MT) and is written after this one; the numbers are given in the order of the rulings, not of the files.

## The setting

It is new and is written in the form of the plan's own cards. The number is typed in no code: the data reads it from this line by a row of `pipeline/addenda.where.tsv`.

- `shipped_picture_side_max_px` = 2048 px

## The fact

- The plan's letter. `game-plan/STORES.md`, line 175: `Sprite sheets are 4096 px a side at most, loaded per land and released.` The data holds that number under the name `sprite_sheet_side_max_px` (`pipeline/settings.prose.tsv`, line 3; the name is the data builder's pick, the plan names none). The same line draws the danger line of picture memory `at about 300 MB`.
- What a device must take. The game draws with WebGL 2. Its ground, OpenGL ES 3.0, promises a picture of 2048 px a side and no more: of `GL_MAX_TEXTURE_SIZE`, `The value must be at least 2048.` ([Khronos, OpenGL ES 3.0 Reference Pages, glGet](https://registry.khronos.org/OpenGL-Refpages/es3.0/html/glGet.xhtml)). So a sheet of 4096 px is allowed by the plan and not promised by the device.
- How many devices that is. STATED by a public survey and not measured by the build: among the reports of WebGL 2 the largest picture is 4096 px or more in 100 of 100 as the page rounds them; on Linux and in Firefox it is 4096 px or more in 99 of 100 and 2048 px or more in 100; on iOS it is 8192 px or more in 100 of 100 ([Web3D Survey, MAX_TEXTURE_SIZE](https://web3dsurvey.com/webgl2/parameters/MAX_TEXTURE_SIZE), read Dec 4, 2026). By that page the iPad and the iPhones of the showcase's windows are not among those few; of the computer nothing is known. The rule is made for the few and for the memory it gives back.
- What happened on such a device. MEASURED by the sheets' builder under Node by its own test of a pack's side (`tests/world/sheets/side.test.ts`), STATED in its mail of Dec 4, 2026, 2:31 PM MT, here as the lead's ledger holds it and not word for word: both packs are refused before a sheet is fetched, the player is told nothing, no plate is shown, and the level begins on its stand-ins. The pack of land 1 was refused first, and from this round the common pack too, its sheet being as long as land 1's. MEASURED by the screens' app builder on the built page in a headless Chrome whose largest picture was answered as 2048 px, STATED in its mail of Dec 4, 2026, 2:56 PM MT: the Title stands and a ride begins at once, with no wait and no word.
- What cutting costs and gives. STATED in the sheets' builder's same mail, a dry lay by the packer's own shelves on the round's frames, here as the lead's ledger holds it: the common pack goes from one sheet of 4096 by 1240 px to two sheets, 3,448,832 bytes less in memory; land 1 from three sheets to eight, 3,211,264 bytes less; together about 6.7 MB less on the played peak, from 288.2 MB to about 281.6 MB, a sum and not a measure. No frame is larger than 2048 px; the largest is 975 by 887 px. UNKNOWN there: the bytes of the files, and what five more sheets cost the drawing.
- The kit's single pictures. MEASURED by the screens' app builder, STATED in the same mail of 2:56 PM MT: nine single pictures under `public/assets/ui/kit/` are wider than 2048 px, from 2056 to 2083 px: `box.block`, `bar.xp.track` and its well, `stepper.plate`, `button.disabled` and its `.run970`, `section.strip.iron`, `bar.boss.track` and its well. No guard read them.
- What ships today. MEASURED by the lead on the tree of `trial/t41` (19c2c122), the header of each of the 255 pictures under `public/`: twelve are wider or taller than 2048 px, the two largest sheets of land 1 (4096 by 3984 and 4096 by 2924 px), the common sheet (4096 by 1240 px) and the kit's nine. No painting that fills a window is among them.
- The kit's measure. MEASURED by the kit's builder, STATED in its mail of Dec 4, 2026, 3:04 PM MT, here as the lead's ruling of 3:05 PM MT holds it: baked narrower to 2048 px by squeezing the run alone, the nine lose 1.86 percent of their breadth at most, and the measured difference from today's picture is at most 4 of 255 levels.

## The rules

1. No picture that the shipped game loads as one picture is wider or taller than `shipped_picture_side_max_px`. It holds for every sheet of every pack, the common one and the lands', and for every single picture under `public/assets/`.
2. The plan's ceiling stands. `sprite_sheet_side_max_px` stays 4096 as `game-plan/STORES.md`, line 175 has it, and the packer stands under it. This addendum makes a second, lower line and amends nothing of the plan.
3. The packer cuts every pack to sheets of at most this side, in one change, its test red first. The lay keeps a body's own layers on one sheet and a kind's keys together.
4. The cost of the drawing is measured before the packs ride: the draw calls a frame and the frame's time at the 95th of 100 on the iPad's window in the densest stored ride, beside today's. Worse by more than a tenth: the numbers come to the lead and no pack lands.
5. The kit's nine are baked narrower to 2048 px by squeezing the run alone, the caps untouched. A guard in the kit's build refuses a wider piece, and a test reads the header of every picture under `public/assets/ui/`.
6. No picture is shrunk at load time and none is drawn in two pieces to get under the line.
7. Until the data's row stands, the packer and the kit hold the number as a marked constant that names this addendum; once it stands they read it by name. The host check then holds every picture of the built game against it.
8. A device that refuses a pack all the same is ruled apart: no ride begins on stand-ins of a pack that exists, and the player is told (the lead's ruling of Dec 4, 2026, 2:58 PM MT, logged under Decisions made by the Builder in `kit/PROGRESS.md`).
9. A painting that fills a window is not ruled here where the window's longer side is over this line, as the phones' 2556 px is. None ships today. The first one comes to the lead with its numbers before it is baked: drawn from 2048 px and scaled up, or a larger copy beside it for the devices that take one. Until that ruling none ships over the line.
10. Brandon. This rule is the lead's, made in his place, and his word replaces it. In play it changes nothing on a device that takes 4096 px, which is nearly every one: the same pictures at the same size, drawn from more and smaller sheets. On a device that takes 2048 px and no more, the painted pictures load where today the packs are refused and the level begins on grey stand-ins without a word.

## What is UNKNOWN

- Which devices of his players take 2048 px and no more. The survey above is of visitors to its own pages.
- What a device of 2048 px draws of the nine wide pieces of the kit today.
- The bytes of the files after the cut, and the cost of the sheets more in the drawing, until rule 4 is measured.
