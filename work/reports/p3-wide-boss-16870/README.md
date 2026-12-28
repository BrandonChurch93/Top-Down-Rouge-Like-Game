# Borderland Keep | Sample still2

[Open the comparison](still2.jpg) at 2976 × 1840. The top row compares the complete pinned frame with SC1 at the same display height. Below it are the warning lane, the live boss and the full EN4 sheet. The crops are details of that same instant, not other poses or times.

![Siege-Breaker Ogre warning across the rider, SC1 and EN4](still2.jpg)

## The pick and the comparison

The unmodified `config/showcase.json` entry `units.sample.views.still2` selects LA1.1, wide, seed 20261203, second 636.65 of `judged/la1-1-none-seed-20261203-wide.json`. The entry in `judged/README.md` identifies fight 2, lastBossMarks: one warning on the ground, the most in this fight. The HUD names the Siege-Breaker Ogre. The base body is **EN4-1**, at left on EN4, per `game-plan/GAME-PLAN-catalogue.md` (enemy_la1_siege_breaker_ogre) and `game-plan/ENEMIES-bosses.md` (Breaker). SC1 is a scene reference, not a target for this warning or this boss phase.

- The red-brown warning extends from the ogre at the right fence across the horse. Its dark outline and pink edge remain visible over the grass and paving. The near corner runs under the ogre's boot; the fiery arc crosses the upper edge. The arc is not a second ground lane.
- The live ogre holds its banded club low across its torso, facing left. EN4-1 carries the club above its shoulder, facing right. The horned helm, broad arms and red cloth remain visible in the live crop; the teeth, chest grate and links separate more clearly on the larger reference body. The poses and display scales differ.
- The palisade and single warning organize the live view around the central rider. SC1 has an offset rider, larger figures relative to frame height and dense ranks in front of the bridge. The live field outside the ring shows mostly grass, small stone patches and blue pickups rather than the tall ruins and stream in SC1.

## Replay and endpoint evidence

Source `1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf`, clean at capture. The full `npm run build` including TypeScript succeeded with the 64 static JSON imports added to the sparse checkout. Linux x64, Node 26.15.1, Chromium 156.0.8078.159, stock sandbox, SwiftShader. All three stills are 1920 × 1080 in the recorded computer window (24 × 13.5), interface and flashing on, diagnostics none.

The unaided first-run start has greatsword and destrier, no permanent ranks, no purchases or revive, no pool unlocks, no loan and no previous clear. The replay records build `6d2623d046`, data `0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a`. The viewer consumed the stored inputs without edits. First and last are the ride boundaries; the comparison itself is a single still, not a clip.

| Frame record | Input step / seconds | World / wave tick | Screen | State hash | Checkpoints met |
| --- | --- | --- | --- | --- | ---: |
| [Start](first.json) | 0 / 0 | 0 / 0 | hud/hud_wave | `9a58db257b69ba6b` | 1 |
| [Pinned still](still2.json) | 38199 / 636.65 | 37260 / 36000 | boss_bar/bar_giant | `6a9b4d2c9bcac525` | 118 |
| [End](last.json) | 39006 / 650.10 | 38067 / 36000 | victory/victory_first_clear | `e0e12767d94b5a8c` | 121 |

The pin counts input steps at 60 Hz. The HUD reads 10:00 because wave time is 36000 ticks. The replay's bossWarning checkpoint at step 37959 precedes the pin and bossDeath at 38934 follows it. The start and finish match the stored checkpoint hashes; the pin is a viewer state between checkpoints. The final route is clear, level 30, 5981 kills, 1147 banked gold.

## SHA-256 and paths

The [EN4 comparison record](EN4.png.json) and [SC1 comparison record](SC1.png.json) identify both inputs. Generated PNG paths below are relative to `out/work/p3-wide-boss-16870/`; the full-size intermediates are not committed.

| File | SHA-256 |
| --- | --- |
| `config/showcase.json` | `901cffeab9db144e71192de725fc9ebd4b267098c19553d9cf74f54f3d0c4ec9` |
| `judged/la1-1-none-seed-20261203-wide.json` | `0021abd30039ba392da8b3d1f1400057e215e4ed572b939a7b85daaaf7fa3d6c` |
| `0/la1-1-none-seed-20261203-wide-s0-wide.png` | `06d721e94b8c9b7daa4cea08835fbd13187cbea2f4978fef51ca0a4ec75e43bf` |
| `pin/la1-1-none-seed-20261203-wide-sec636_65-wide.png` | `25418efb68963893318b9f43c2679bd817177e10abbbcb1e65afe1fd357082ca` |
| `39006/la1-1-none-seed-20261203-wide-s39006-wide.png` | `40d76955e74865377bd0e70f3524f6e65582aebf6c52a21ef8b2c6da5f0b213d` |
| `references/approved/Dusk Knight - Approved - EN4 - Borderland Keep bosses A - 1672x941.png` | `57064aef496fa8093422be428f426960a511b5e7d23ae6bae3b2663c8eb96ab5` |
| `references/approved/Dusk Knight - Approved - SC1 - Finished game view Borderland Keep - 1672x941.png` | `ff6987221c93b34257c05a80945596e3167db226a45d7400ae613dd0bfe5bb42` |
| `EN4.png` | `5c199cd2326bf29e35bb7179d94b8393e0de071f970332162daa6585dd8c226d` |
| `SC1.png` | `f52b9bf9b422c7b75a9dca4f03b97ea72ff123d088353afbd522b893ebe95c6a` |
| `work/reports/p3-wide-boss-16870/still2.jpg` (3,176,427 bytes) | `03ebaa4daee4d8a73ce72408897c2d377ba64d1208d606bdb75962d2ddb0bb0c` |

## Reproduce on the source revision

```sh
git sparse-checkout set --cone kit config game-plan references/approved src public parts tests tools pipeline bots replays judged
patterns=$(git rev-parse --git-path info/sparse-checkout)
base=$(sed -n '1,$p' "$patterns")
{ printf '%s\n' "$base"; rg --no-filename '^import .*assets-src/' -g '*.ts' src tests | rg -o 'assets-src/[a-zA-Z0-9._/-]+\.json' | sort -u | sed 's|^|/|'; } | git sparse-checkout set --no-cone --stdin
npm ci --ignore-scripts --no-audit --no-fund
npm run build
d=out/work/p3-wide-boss-16870
r=judged/la1-1-none-seed-20261203-wide.json
npm run view -- --replay "$r" --second 636.65 --window wide --out "$d/pin"
for s in 0 39006; do npm run view -- --replay "$r" --tick "$s" --window wide --out "$d/$s"; done
for k in EN4 SC1; do npm run compare -- --frame "$d"/pin/*.png --key "$k" --out "$d/$k.png"; done
pip install --target "$d/python" Pillow==11.3.0
# Save the following block as "$d/layout.py".
PYTHONPATH="$d/python" python3 "$d/layout.py"
```

The kit pairs have equal 900 px image heights. The layout verifies identical gameplay panels, omits the duplicate and keeps the EN4 trio together. It enlarges the lane from the kit panel and the body from the native frame by nearest-neighbour replication. The JPEG is a viewing copy, not the original PNG.

```python
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont

d = Path('out/work/p3-wide-boss-16870')
sc, en = [Image.open(d / (k + '.png')).convert('RGB') for k in ('SC1','EN4')]
game = Image.open(next((d / 'pin').glob('*.png'))).convert('RGB')
left, right = (16,16,1616,916), (1632,16,3231,916)
assert not ImageChops.difference(sc.crop(left), en.crop(left)).getbbox()
ride = sc.crop(left)
sheet = Image.new('RGB',(2976,1840),'#161919')
draw = ImageDraw.Draw(sheet)
def label(x,y,s,sz=33,face='Sans-Bold',color='#f3efe3',anchor='la'):
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVu'+face+'.ttf',sz)
    draw.text((x,y),s,font=font,fill=color,anchor=anchor)
gold = '#e7bf7e'
label(36,19,'Borderland Keep   /   Siege-Breaker Ogre',57,'Serif')
label(2940,43,'SAMPLE   •   STILL 2      /      WIDE      /      1ac669f1',25,'SansMono',gold,'ra')
draw.line((36,108,2940,108),'#66695d',2)
for x,im,title,meta in [(36,ride,'LA1.1    Stored ride','SEED 20261203   /   STEP 38199'),
                       (1500,sc.crop(right),'SC1    Finished game view','COMPOSITION REFERENCE')]:
    label(x,137,title)
    label(x+1440,143,meta,24,'SansMono',gold,'ra')
    sheet.paste(im.resize((1440,810),Image.Resampling.LANCZOS),(x,197))
for x,title,meta in [(36,'One ground warning','2× kit pixels   /   Rider, lane and ring edge'),
                     (1260,'Live ogre','4× native pixels'),
                     (1788,'EN4    Borderland Keep bosses A','Body reference   /   Siege-Breaker Ogre at left (EN4-1)')]:
    label(x,1040,title)
    label(x,1090,meta,26,'Sans',gold)
sheet.paste(ride.crop((551,325,1151,649)).resize((1200,648),Image.Resampling.NEAREST),(36,1149))
sheet.paste(game.crop((1238,535,1364,697)).resize((504,648),Image.Resampling.NEAREST),(1260,1149))
sheet.paste(en.crop(right).resize((1152,648),Image.Resampling.LANCZOS),(1788,1149))
target = Path('work/reports/p3-wide-boss-16870/still2.jpg')
target.parent.mkdir(parents=True,exist_ok=True)
sheet.save(target,quality=95,subsampling=0,optimize=True)
```
