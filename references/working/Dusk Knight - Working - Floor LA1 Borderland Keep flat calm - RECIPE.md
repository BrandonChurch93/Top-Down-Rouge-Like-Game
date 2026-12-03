# Recipe: the floor reference of Borderland Keep (land 1), flat and calm

A working picture (kit/06-ASSETS.md; AGENTS.md, The planning record): the run floor has no approved picture (LR323, point 4), so this one is drawn first as a reference and shown to Brandon in a status. It is not a critic target until he approves it. By floors_builder (Q2), Dec 3, 2026, 12:55 to 1:00 AM MT.

## Files

- `Dusk Knight - Working - Floor LA1 Borderland Keep flat calm - take 2 - 1254x1254.png`: the kept take. It is the tool's file as it came, bytes untouched (asked of the tool as `ref_t2_default`, handed back as `ref_t2_default.png`; only the name is new). sha256 `8bf09af06a6d900375a2fb0706f63b2b483f68a6f75c8933b69486bccce84933`, 1254 x 1254, RGB, 3,277,957 bytes (MEASURED).
- `Dusk Knight - Working - Floor LA1 Borderland Keep flat calm - prompt take 1.txt`, `... prompt take 2.txt`: the two prompts, whole, as sent.

## Tool and model

The workspace's picture generation, `generate_image` (kit/PROGRESS.md, Tool records).
- Take 1: `model: nano_banana_pro`, `aspect_ratio: 1:1`, `background: opaque`.
- Take 2: `model` left unset (the default model: the tool does not say which of `gpt_image_2_6_flare` and `gpt_image_2_6_sunburst` ran: UNKNOWN), `aspect_ratio: 1:1`, `background: opaque`.

## Pictures passed in (both takes, in this order)

1. `references/approved/Dusk Knight - Approved - LA1 - Land 1 Borderland Keep - 1672x941.png` (key LA1, approved; sha256 `cf5179cb4859f71e782269ed8f6b6c1e0a7bbea61c0ea6743a26c254bc3f98a0`, equal to MANIFEST.sha256 l.89): colour, materials and finish only (LR230: it is not the floor).
2. `references/drafts/round-6/extra/ground/D1-floors/take-4/Rouge lite Game - Round 6 Ground Flat Floor take 4 - 40 px slab - 1179x2556.png` (a working picture, the flat floor of the ground view pair; sha256 `3da07f330c28685dda8864fbd46f7a038e43a4b265eddad3d9f0cf44a9f95ca3`): the view from straight above only (kit/03-METHOD.md l.79).
No rejected direction was passed in.

## Takes: 2 made, 1 kept

| Take | Way | Kept | What it lacked, or why it was kept |
|---|---|---|---|
| 1 | Nano Banana Pro, prompt take 1 (the model that read sharpest in the Round 6 record, README_take4.md) | no (not committed; 2048 x 2048, sha256 `cd82dc2ca0457592051c4780d96955e4564701ff01b8584e64dd07b43d60efda`) | It took picture 2 instead of only its view: its yellow-orange cast and one orange band down the middle (a cast light that fixes a place), a soft blurred finish, slabs about a fortieth of the width (asked: a seventy-fifth), slab groups cut by the picture's edge (a mirror line would show). |
| 2 | the default model, prompt take 2 (the same two pictures; the prompt adds: nothing of picture 2 but its view, grass as green and cool as LA1's, crisp, neutral even light with no warm bands) | yes | Seen at full size: flat from straight above, even light with no direction, LA1's greens and worn earth, five small slab groups all inside the picture, plain grass and faint earth on all four edges, no letter, no number, no body, no prop, no danger colour, no horizon. Slab side about 26 px, so the picture reads at about 96 px a L (the pair's note gives a slab 0.27 L: `references/drafts/round-6/extra/ground/pair/NOTE.md` l.8). |

What a fresh eye would fault in take 2 (kinds of kit/FAULTS.md; no number is given, the comparison sets do not exist): beside LA1 the grass is a more even yellow-green with less of LA1's dark blue-green and less brown earth; the slabs are browner and flatter than LA1's grey bevelled stone; the tiny pebbles are drawn as small cubes; the five slab groups stand in a regular five-spot, which reads as a lattice once the picture is mirrored and repeated (the build answers it with the land's decals, laid by a hash and not by the tile).

## Prompt, take 2 (whole; the kept take)

```
A ground texture for a top-down fantasy action game: one large square patch of meadow ground seen from directly overhead, flat to the screen, an orthographic map view looking straight down, with no horizon, no perspective, no vanishing point and no converging lines. Square picture, filled edge to edge.

Image 1 is the land painting and controls only colour, materials and painted finish: its green and yellow-green short meadow grass with sun-bleached tips, its brown worn earth showing through in soft irregular patches, its warm grey weathered paving stone with moss and grass in the joints, its few tiny yellow and violet wildflowers and small pale pebbles, its crisp hand-painted game-art brushwork. Do not take its tilt, its raised camera or its angle of view, and do not copy its ruins, walls, tower, arches, bridge, stream or any standing stone block.

Image 2 shows only the view to use: ground seen from straight above, every paving slab a true flat square standing on its corner with no side faces. Take from it nothing but that straight-down view and the way the slabs lie flat in the grass. Do not copy its layout, do not take its yellow-orange colour cast, its orange borders or its soft, blurred finish: the colours and the crisp finish come from image 1, with grass as green and as cool as the grass of image 1 and every blade, pebble and slab edge as sharp as in image 1.

Scale: much finer than image 2. This picture covers a wide stretch of ground: one paving slab is tiny, about one seventy-fifth of the picture's width, and a grass blade is a fine short stroke. A mounted knight would be about one thirtieth of the picture's width.

Content, calm and quiet so that small game characters and painted warning marks read clearly on top of it: about three quarters short meadow grass in gentle, low-contrast mottling of green and yellow-green; soft worn-earth patches and faint trodden paths, never dark; four or five small, worn, partly overgrown groups of sunk paving slabs (three to twelve slabs each, all on one shared diagonal square grid), placed well inside the picture and none touching the picture's edge; a light scatter of tiny pebbles; very few tiny wildflowers. No large shapes, no strong darks, no bright highlights, no saturated red, orange, pink or magenta anywhere. The outer margin of the picture on all four sides is plain grass and faint earth only.

Even, shadowless, neutral light across the whole picture: no cast shadows, no sun direction, no glow, no warm or orange streaks or bands, no haze, no darker or lighter corners, no vignette, no frame, so the picture can be mirrored and repeated as an endless floor. No people, no animals, no creatures, no buildings, no ruins, no walls, no props, no water, no objects standing up, no text, no letters, no numbers, no symbols, no circles, no marks.
```

## Prompt, take 1 (whole; not kept)

```
A ground texture for a top-down fantasy action game: one large square patch of meadow ground seen from directly overhead, flat to the screen, an orthographic map view looking straight down, with no horizon, no perspective, no vanishing point and no converging lines. Square picture, filled edge to edge.

Image 1 is the land painting and controls only colour, materials and painted finish: its green and yellow-green short meadow grass with sun-bleached tips, its brown worn earth showing through in soft irregular patches, its warm grey weathered paving stone with moss and grass in the joints, its few tiny yellow and violet wildflowers and small pale pebbles, its crisp hand-painted game-art brushwork. Do not take its tilt, its raised camera or its angle of view, and do not copy its ruins, walls, tower, arches, bridge, stream or any standing stone block.

Image 2 shows the view to use: the same kind of ground seen from straight above, every paving slab a true flat square standing on its corner with no side faces. Take from it only that straight-down view and the way the slabs lie flat in the grass. Do not take its yellow-orange colour cast or its brighter orange borders: the colours come from image 1.

Scale: much finer than image 2. This picture covers a wide stretch of ground: one paving slab is tiny, about one seventy-fifth of the picture's width, and a grass blade is a fine short stroke. A mounted knight would be about one thirtieth of the picture's width.

Content, calm and quiet so that small game characters and painted warning marks read clearly on top of it: about three quarters short meadow grass in gentle, low-contrast mottling of green and yellow-green; soft worn-earth patches and faint trodden paths, never dark; four or five small, worn, partly overgrown groups of sunk paving slabs (three to twelve slabs each, all on one shared diagonal square grid), placed well inside the picture and none touching the picture's edge; a light scatter of tiny pebbles; very few tiny wildflowers. No large shapes, no strong darks, no bright highlights, no saturated red, orange, pink or magenta anywhere. The outer margin of the picture on all four sides is plain grass and faint earth only.

Even, shadowless light across the whole picture: no cast shadows, no sun direction, no glow, no darker or lighter corners, no vignette, no frame, so the picture can be mirrored and repeated as an endless floor. No people, no animals, no creatures, no buildings, no ruins, no walls, no props, no water, no objects standing up, no text, no letters, no numbers, no symbols, no circles, no marks.
```

## Date

Dec 3, 2026, 12:55 AM MT (take 1) and 12:57 AM MT (take 2).
