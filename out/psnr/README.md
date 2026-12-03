# The frame of the cross-machine test

One frame of the test scene, kept so that the same frame can be drawn on another machine and the
two compared (PSNR).

| What | Value |
| --- | --- |
| File | `out/psnr/test-scene-wide-frame-120.png` |
| Scene | the test scene of `src/scenes/test/` (stand-in art, flagged as such in code) |
| Window | `wide` of `windows` in `config/showcase.json`, 1920 x 1080 |
| Frame | 120, capture mode, no diagnostic view |
| Seed | `seed` of `config/showcase.json` |
| sha256 | `deacd5c4ba1f50dcf84c2a10bab8ecde930f5a318bfaf37ba75a4648049c47e4` |
| Size | 1,578,836 bytes |
| Drawn with | Chromium 159.0.8154.6 (Playwright cache, build 1255), in software (SwiftShader), Linux x64, device scale factor 1, colour profile sRGB |
| Drawn on | Dec 2, 2026, 5:29 PM MT (MEASURED: the command below printed this sha256) |

## The command that redraws it

On a fresh clone of the branch, after `npm ci`:

```
npm run build
npm run still -- --window wide --frame 120 --out out/work/psnr/test-scene-wide-frame-120.png
```

It prints the sha256 of what it drew. To draw over the kept file itself, give
`--out out/psnr/test-scene-wide-frame-120.png`. On a machine with a graphics card, add `--gpu` to
draw with the card and not in software.

## Reading the result

- The same sha256: the two machines drew the same bytes.
- Another sha256: measure the difference, for one with ffmpeg:

```
ffmpeg -hide_banner -i out/psnr/test-scene-wide-frame-120.png -i out/work/psnr/test-scene-wide-frame-120.png -lavfi psnr -f null -
```

What is MEASURED on the machine that drew it: frame 120 drawn after frame 37 equals frame 120 on a
fresh load, byte for byte, in all four windows (`npm run determinism`). What is UNKNOWN: the
difference to any other machine, browser build or graphics card. That is what this file is for.
