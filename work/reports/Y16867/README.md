# Sample opening · upright phone

[Play the 20-second review copy](opening.mp4). This is normal-speed gameplay from the fixed Phase 3 view, not a film or a look approval. The only changes to the game pictures are proportional reduction to 4/9 size and H.264 encoding. There is no audio.

## Replay and picture checks

- Clean source: `1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf`, not the later branch tip. The 172 approved keys matched their manifest. The data on disk passed the stock guard; manifest and ride both name `0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a`.
- `config/showcase.json` → `units.sample.views.clip`: LA1.1, phoneUpright, seed 20261203, second 0. The replay SHA-256 is `21451c05c0a3189549d82241ebf597bb05a875ba4deae761900f0d71dd1daf7c`.
- Full headless play: 39,530 steps, 125/125 checkpoints and end equal, clear at tick 38,316 (30.812 s). Stock views: two checkpoints met, 1,200 pictures at 60 steps/s, ticks 0 through 1,199, no holds (523.022 s for the view; 574.731 s including build and startup). Node 26.15.1, Chromium 156.0.8078.159, SwiftShader.
- The 1,200 source PNGs have 1,190 distinct SHA-256 values. Ten frames repeat nonadjacent idle pictures before the first steer at tick 69. No adjacent source duplicates. Source pictures 0, 1 and 24 show the rider and HUD on the field.

## Encode checks

Both files decoded in full with FFmpeg 7.1.6 using `-xerror -f framemd5`: 1,200 successive presentation timestamps, zero adjacent identical decoded frames. FFprobe reported one H.264 yuv420p video stream, no audio, 60/1 fps and 20.000000 seconds in each. Review frames 0, 600 and 1,199 show a readable clock at 00:00, 00:10 and 00:19, the mounted rider, and then the approaching pack and sword swing.

| File | Pixels | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| opening.mp4 | 524 × 1136 | 5797615 | `afe5e39b9343064b3bcb2a9e68b29f95482e3258aaa639c49dc52f92df25bc56` |
| Stock clip (kept locally) | 1180 × 2556, padded from 1179 × 2556 | 44088742 | `1492f12139933c2ebf4bd6a542ad2837b1d7222e687f8de4f73e3c6eecf76b23` |

## Reproduce from the source revision

Use the locked dependencies and a fresh output directory. The review encode reads the original PNGs, not the padded video.

```sh
node tools/replay.mjs judged/la1-1-none-seed-20261203-phone-upright.json
node tools/views.mjs sample --only clip --keep-frames --out out/work/sample-opening
cd out/work/sample-opening
ffmpeg -v error -xerror -n -framerate 60 -start_number 0 -i clip-frames/frame-%05d.png -vf scale=524:1136:flags=lanczos -c:v libx264 -threads 5 -preset medium -crf 21 -maxrate 2300k -bufsize 2700k -pix_fmt yuv420p -fps_mode passthrough -movflags +faststart -an opening.mp4
```
