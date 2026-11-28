# Rougelite-Game: Blender test (knight and horse)

A throwaway test, like the motion test. It is not the game, not a build, and not approved art.
No quality clock and no 0 to 10 scores were set for it (Project Planner's reading; Brandon can change it).

The question (from the brief, 27 Nov 2026): can a knight and a horse made as 3D models in Blender,
photographed into flat frames, sit in the existing motion test beside the painted knight and look as
good or better, while giving what painted frames give badly: more facing directions, parts that stay
attached, and quick changes?

Brandon judges the result. Nothing here recommends a production plan.

## What it is

- `pipeline/`: everything that makes the frames. Blender 5.3.0, run headless by script only (Cycles on
  CPU, no graphics card, nobody clicking in a Blender window).
  - `bt/horse.py`, `bt/knight.py`: the two models, their skeletons, the gallop loop and the lance attack,
    built from code each run. The knight has a base and an alternate armour (`--opts '{"armour":"alt"}'`:
    great helm and layered shoulder plates on the same skeleton). The horse takes mutation parts
    (`--mut faceplate,icecrown`: iron face plate and ice crystal crown, both fixed to the head bone).
  - `bt/look.py`: the surface look, put on the models once. Flat painted tone bands from one fixed light,
    with brush break-up and hatching tied to the surface so it does not swim when the model moves.
  - `tools/post.py`: the ink outline, a fixed filter run on every frame from the normal, depth and part
    passes Blender writes. The same input always gives the same pixels. No image generator touches a frame.
  - `bt/render.py`, `tools/preview.py`: fixed camera, eight facing directions, 704x704 px frames.
  - `tools/render_set.sh <set> [args]` renders and inks one set of 64 frames into `frames/<set>/`.
    `tools/all_sets.sh` makes the four sets; `tools/second_edit.sh` is the timed second edit.
- `site/`: a copy of the motion test (same ground, same 300 enemies) that can show the painted knight, the
  Blender knight, or both. `research/motion-test/` itself is untouched.
- `results/`: the delivered pictures. `reviews/`: the two reviewers' notes, in their words.
- `tripo/`: notes and an untested client for the picture-to-3D route that was not used (see Spend).
- `working-inputs/`: contact sheets of the turnaround pictures the model builders used as guides. They are
  working inputs, not references, and not approved art.
- `blend/`: the two saved model files (plain, and armour change with both horse parts).
- The turning clip is not stored here (it was delivered in the chat).

## The reviewers' findings (theirs, in `reviews/`)

- Look reviewer, second review: at 1280x720 it "still reads as cel-shaded 3D on a painting"; at 844x390 it
  "nearly belongs at phone scale"; moderately better than the first pass; weakest directions are S and N.
- Gait and parts reviewer, second review: footfall order right; "better", with `E_04` and `SW_04` to `05`
  still stiff; no seat gap in the side views; alternate helm, both shoulder plates and the ice crown
  visible in 64 of 64 frames, the face plate in 56 of 64 (hidden from behind in the N row); after the
  second edit "moved crown floats" (7 to 22 mm off the head against 1 to 3 mm before): the edit moves a
  part by a typed offset and does not re-seat it on the surface.

## Run it

Frames (from `pipeline/`, after `bash tools/install_blender.sh`):

    bash tools/all_sets.sh          # plain, cam65, variant, attack: 4 x 64 frames
    bash tools/second_edit.sh       # the edit set

The frames land in `frames/<set>/` beside `pipeline/` and `site/` (not stored in the repo; they are
rebuilt by the commands above, and the packed pages in `site/assets/BL/` are stored).

Site (from `site/`): `python3 tools/pack_knight.py` packs every set in `../frames/`, then serve the folder
and open `index.html`.

- `?knight=painted|blender|both` `&kset=plain|cam65|variant|edit` `&path=default|turn` `&attack=1`
  `&dirmap=even|proj`, plus the motion test's own `style`, `n`, `hud`, `warm`, `seed`.
- Keys: K knight, J set, P path, T attack.
- `node tools/shot.mjs ACE2 out.png --knight=both [--kset=cam65] [--size=844x390]`
- `node tools/record.mjs ACE2 12 out/turn.mp4 300 --warm=0 --knight=blender --path=turn`
- `python3 tools/grid.py plain out/grid_plain.png --width=1800 --anchor`

## What was measured

MEASURED on a 2-core cloud machine with no graphics card, unless marked otherwise.

| Thing | Value |
|---|---|
| Render, per 704x704 frame, 16 samples | 1.63 to 1.65 s |
| Ink step, per frame (2 jobs) | 0.33 to 0.35 s |
| One set (8 directions x 8 frames), render and ink | 128 to 131 s |
| Four sets (256 frames) | 8 min 38 s |
| Clock time, brief to first full pass (four sets, in the scene) | 59 min (7:05 to 8:04 PM MT) |
| Clock time, look push after the first side-by-side | 41 min (8:07 to 8:48 PM MT) |
| Second edit, start to new frames in the scene | 2 min 16 s (8:48:36 to 8:50:52 PM MT) |
| Frames fixed by hand, any set | 0 |
| Steps done in a Blender window | 0 |
| Draw calls in the scene with the Blender knight | 14 (same as without) |
| Packed size per set | two pages up to 2048 px wide, 5.2 to 5.6 MB as PNG |

- On-screen size: one scale for every set, taken from the plain set so its east-facing gallop frames are
  121.8 px tall on screen, the same as the painted knight. At that scale the Blender knight is 206 px wide
  against the painted 194 px.
- Camera: a silhouette fit of the painted frames against renders at 0 to 40 degrees was flat from 15 to
  35 degrees (best overlap 0.585 to 0.590), so it does not pin the painted camera angle. 25 degrees was
  used. The second set is at 65 degrees and uses the same metres-to-pixels scale, so it is 78 px tall.
- The second edit was one command with two values typed by a person: the cloak colour pair and the ice
  crown offset (10 cm forward, 8 cm up). Everything after that ran without a person.

## What went wrong on the way

- The lead's first measurement of the painting was wrong (the plume was counted as rider height), so the
  rider was first built 1.13 times too large and the horse too long. It was caught in the first
  side-by-side and corrected in the look push (rider to 0.80, shorter leggier horse). A later plume size
  was also the lead's number and was corrected.
- The first look read as flat next to the painting; the look push added surface break-up, a ragged
  shorter cloak, gold trim as geometry, new horse joints and a smoothed loop seam.
- Script tuning by the builders (not frame fixes): leg reach and tuck, body height and pitch through the
  loop, neck carriage, lance grip and pitch to clear the horse's head, the caparison cut around the
  rider's feet, rein path.

## Spend

- ElevenLabs: 0 (budget 0; the test has no sound).
- Tripo (picture-to-3D): $0. Brandon was asked once for a key with a quote of at most $5; no key arrived
  during the test, so that route is untested. Nothing was uploaded to Tripo or any other outside service.
- Working-input pictures: 15, made with the built-in picture generator, as in the reference rounds.

## UNKNOWN

- Frame rate and look on a real phone (only a phone-size screenshot was taken).
- The true camera angle of the painted frames.
- Whether the picture-to-3D route would give a closer match or a faster first pass.
- How far more hand-made detail (sculpted cloth folds, painted textures) would close the remaining gap to
  the painting.
- Memory cost on a device of many such sets (each set here is two texture pages).
