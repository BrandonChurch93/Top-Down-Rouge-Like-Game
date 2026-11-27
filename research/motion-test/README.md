# Rougelite-Game: motion test (A against ACE1)

A throwaway test, not the game. It exists to answer one question from the reference rounds:
how do style A (flat inked 2D) and style ACE1 (the same kind of figures in a lit world) hold up
in motion with a few hundred enemies in a browser? Nothing here is approved art and nothing here
is game code to build on.

Brandon's order, 27 Nov 2026: "Run the motion test on A and ACE1 with a few hundred enemies".

## What it is

- One scene (sunlit castle ruins), one knight on a horse on autopilot (drag or WASD to steer),
  300 enemies by default (boar-headed raiders, gargoyle hounds, ogre-knights), three automatic
  weapons (orbiting flaming axes, fire-arrow fans, fire explosions), gem and coin pickups.
- Looks from the same engine, switched with `?style=A`, `?style=ACE` or `?style=ACE2`:
  - A: figures as drawn, soft blob shadows, modest additive glow on fire.
  - ACE1: cast silhouette shadows, a half-resolution light map multiplied over the world
    (fire lights the ground and the enemies near it, gems give small cool lights), embers, smoke.
  - ACE2 (`?style=ACE2`, added after Brandon's first look): the ACE1 figures and effects on a
    brighter field. The ground picture is brightened offline (`assets/ACE/ground_bright.jpg`,
    no runtime cost) and the ambient light is lifted from 0.84/0.78/0.69 to 0.90/0.875/0.82, so
    weapons and explosions still light the ground and the enemies near them.
- Not included: per-figure normal-map lighting (figures are lit as flat cards by the light map),
  sound, any interface beyond the test readout, any game rules.

## Run it

Serve this folder with any static server and open `index.html`.

- `?style=A|ACE|ACE2` `&n=300` (100 to 800) `&hud=1|0` `&warm=<seconds>` `&seed=1`
- `&fx=-lightmap,-shadows,-embers,-smoke` turns single effects off to see their cost.
- PixiJS 8.23.0 from jsdelivr, with the same version in `vendor/` as fallback.

Tools (Node with Playwright, Python with Pillow and scipy, ffmpeg):

- `python3 tools/slice.py SHEET.png art/<STYLE> --anim raider --grid 2x2` cuts a generated sheet into aligned frames.
- `python3 tools/pack_atlas.py A ACE` packs `art/<STYLE>/` into `assets/<STYLE>/`.
- `node tools/record.mjs <style> 18 out/<style>.mp4 300 --warm=20 --crf=19` records frame by frame at 60 fps.
- `node tools/measure.mjs --seconds=20 --configs=A:300,ACE:300,A:600,ACE:600,ACE:300:-lightmap`
- `node tools/shot.mjs <style> out.png --warm=20 [--size=844x390]`

## Results

MEASURED on a 2-core cloud machine with no graphics card (software WebGL, headless Chromium,
1280x720). The frames-per-second column is limited by software drawing and says nothing about
phones. The script cost per frame is the part that carries over. Raw file:
`results/measure-cloud-software-rendering.json`.

| Setup | fps (software) | Script ms per frame (simulation + draw submit) | Sprites | Draw calls |
|---|---|---|---|---|
| A, 300 enemies | 6.5 | 1.18 + 1.36 | 871 | 12 |
| ACE1, 300 enemies | 3.5 | 1.28 + 2.57 | 1,796 | 14 |
| A, 600 enemies | 4.8 | 2.77 + 2.02 | 1,347 | 12 |
| ACE1, 600 enemies | 2.6 | 3.22 + 6.01 | 2,544 | 14 |
| ACE1, 300, light map off | 4.6 | 1.27 + 1.87 | 1,406 | 12 |

UNKNOWN: frame rate on a real phone. Open the hosted test on the phone and read the corner readout.

## Where the art came from

Every sprite sheet was generated from the Round 2 reference pictures A1 and ACE1 as style
references (prompts in `prompts/`), one take each except the style A ground (two takes), then
cut and packed by the tools above. Frame counts: knight 6, raider 4, hound 4, ogre 4, explosion 6.
The clips are not stored in the repo (they are 50 to 95 MB each); they were delivered in the chat.
