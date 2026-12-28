# Borderland Keep | LA1.1 at 02:00

[Open the comparison at full size](p3-comparison-16861/borderland-keep.jpg) (3616 × 1660, 3,521,258 bytes). This supplementary Phase 3 still uses the stored ride at the two-minute warning, not the fixed boss view. It does not change a judged pick or the ride.

![Stored ride at left, SC1 in the middle, LA1 at right; corresponding details below](p3-comparison-16861/borderland-keep.jpg)

## What to compare

The warning crosses the mounted rider, painted attackers, paving and a flowered rock outcrop in one live frame. No boss is visible. SC1 puts the rider and a dense advance on the land; LA1 shows the corresponding unoccupied ground. The replay is not the same camera position, pose or encounter.

- At equal frame height the live horse is more compact, with tucked legs and the weapon crossing the rocks. The red cape and bright crest stand out, but the rider, blue pickup, health bar and attacker overlap vertically. SC1 gives the horse a longer side profile, visible ground shadow and a gap to the front rank.
- In the ride the diagonal pink strip and dark edges span the field. A few figures trail up that lane, with scattered wolves and blue drops on either side. In SC1 the army fills the right half in distinct rows, with a circular sweep and a bright point at the lance tip instead of the lane.
- The live view shows broad tan and green grass, short isolated paving patches and one prominent rock cluster. Both references frame the field with sunlit masonry, purple flowers and water at the bridge. Their longer shaded paving runs are visible beneath the SC1 action in the matching LA1 crop. This describes only what is in frame, not what exists elsewhere in the level.

## Capture record

Clean source `1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf`, Linux x64, Node v26.15.1, Chromium 156.0.8078.159, kit sandbox and SwiftShader. LA1.1 all ranks, seed 0, greatsword and destrier, computer cap row, recorded field 24 × 13.5, own wide window 1920 × 1080. Interface on, flashing on, diagnostics none. At 60 Hz the wave and world ticks were 7200, replay step 7400 (123⅓ seconds of input), live and unpaused, hud/hud_wave. The viewer matched 28 checkpoints; state hash `a2017fd4c0959735`. See generated `out/work/p3-comparison-16861/view.json` and the two kit records `SC1.png.json`, `LA1.png.json` there.

SHA-256 (intermediate filenames relative to `out/work/p3-comparison-16861/`):

| Input or output | Digest |
| --- | --- |
| `replays/la1-1-all-seed-0.json` | `2f4ade79330ec4829197d1102351661f75dbe4dc175de08a9882121aa082d108` |
| `references/approved/Dusk Knight - Approved - SC1 - Finished game view Borderland Keep - 1672x941.png` | `ff6987221c93b34257c05a80945596e3167db226a45d7400ae613dd0bfe5bb42` |
| `references/approved/Dusk Knight - Approved - LA1 - Land 1 Borderland Keep - 1672x941.png` | `cf5179cb4859f71e782269ed8f6b6c1e0a7bbea61c0ea6743a26c254bc3f98a0` |
| `la1-1-all-seed-0-w7200-wide.png` | `1078f58fff6dc28b44f07d785ff74c02a19adb579a2373b2fc24fbec8e8b827b` |
| `SC1.png` | `c492b7ebcdd42d3f3ad4fb460c1480d267a976025e7498eaa912d631f000706e` |
| `LA1.png` | `63b13530608c27e443754eef5e8b9c467a6ff6730bb6140129287a2fc2d499b8` |
| `work/reports/p3-comparison-16861/borderland-keep.jpg` | `a1e44cc5dab38dd005febcae70d07f2f3ee13c90854955442cc2648b8b7e1f5c` |

## Reproduction

Run from the source revision above. In the assigned sparse tree, `npm run build` generated plan values but stopped at TypeScript because tests import omitted assets-src fixtures (including rider/rig-marks.json and fx-cathedral/part.json). The recipe below runs the plan, production Vite and replay-copy steps of tools/build.mjs directly; this is a render, not a successful full build or QA run. Vite verified all 172 manifest hashes. No game sources were altered.

```sh
git sparse-checkout set kit config game-plan references/approved src public parts tests tools pipeline bots replays judged
npm ci --ignore-scripts --no-audit --no-fund
node tools/plan-values.mjs
env -u NODE_ENV node node_modules/vite/bin/vite.js build
mkdir -p dist/replays && cp replays/*.json dist/replays/
d=out/work/p3-comparison-16861
npm run view -- --replay replays/la1-1-all-seed-0.json --clock wave --tick 7200 --window wide --out "$d"
for k in SC1 LA1; do
  npm run compare -- --frame "$d/la1-1-all-seed-0-w7200-wide.png" --key "$k" --out "$d/$k.png"
done
pip install --target "$d/python" Pillow==11.3.0
# Save the Python block below as "$d/layout.py", then:
PYTHONPATH="$d/python" python3 "$d/layout.py"
```

The layout takes the image areas from the kit's 900-pixel-high pairs, checking the repeated left panel before dropping the duplicate. The upper row fits each full panel to 1152 × 648 (one pixel of width rounding in the reference panels). The lower row takes equal 576 × 324 windows at (512,262) for gameplay and (290,262) for both references, doubled without smoothing. This gives 2.78× the upper row's vertical scale without adjusting subject sizes independently. Labels sit outside the images. The sheet is a quality-95 4:4:4 JPEG, not a lossless pixel master.

```python
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageChops

d = Path('out/work/p3-comparison-16861')
sc, la = [Image.open(d / (k + '.png')).convert('RGB') for k in ('SC1', 'LA1')]
left, right = (16,16,1616,916), (1632,16,3231,916)
assert not ImageChops.difference(sc.crop(left),la.crop(left)).getbbox()
panels = [sc.crop(left), sc.crop(right), la.crop(right)]
board = Image.new('RGB', (3616,1660), '#161919')
draw = ImageDraw.Draw(board)
def label(x,y,s,size,face='Sans',color='#f3efe3',anchor='la'):
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVu'+face+'.ttf',size)
    draw.text((x,y),s,font=font,fill=color,anchor=anchor)
gold = '#e7bf7e'
label(48,24,'Borderland Keep',64,'Serif')
label(3568,54,'DUSK KNIGHT    /    WIDE VIEW                                     1ac669f1    •    LA1.1    /    02:00',26,'SansMono',gold,'ra')
draw.line((48,123,3568,123),'#61665f',2)
for i,(im,key,title,detail,ox) in enumerate(zip(panels,
    ['LA1.1','SC1','LA1'],['Stored ride','Finished game view','Land painting'],
    ['Rider and warning lane','Rider and front rank','Same ground as SC1'],[512,290,290])):
    x = 48+1184*i
    label(x,155,key,32,'SansMono',gold)
    label(x+148,149,title,38,'Sans-Bold')
    label(x+1152,160,['SEED 0','REFERENCE','REFERENCE'][i],24,'SansMono','#c7c9c1','ra')
    board.paste(im.resize((1152,648),Image.Resampling.LANCZOS),(x,219))
    label(x,896,detail,31)
    label(x+1152,902,'DETAIL   /   2.78×',24,'SansMono',gold,'ra')
    board.paste(im.crop((ox,262,ox+576,586)).resize((1152,648),Image.Resampling.NEAREST),(x,963))
target = Path('work/reports/p3-comparison-16861/borderland-keep.jpg')
target.parent.mkdir(parents=True,exist_ok=True)
board.save(target, quality=95, subsampling=0, optimize=True)
```
