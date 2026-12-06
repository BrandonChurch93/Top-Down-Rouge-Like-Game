"""
THE FOUR STILLS A TICK FOR THE MARKS PAINTER'S SECOND COUNT (asked Dec 6, 2026, 8:14 AM MT: "the paths as they stand on
agent/world-effects ... four a tick, computer 6390, phone 7088"). The dev tool's own stills (src/world/effects/dev/still.mjs,
--heap 10 --heapmarkat <tick>) are 5 MB each, over the proofs' cap; this script cuts all four to ONE box round the stand-in
mark, at their own pixels, lossless, and writes the box, the mark's place and radius as the tool laid it (STATED: the
state it was laid into, not read back from the picture) and each file's sha256 beside them.
  on      the pops and the mark          off      the mark, no pop
  onBare  the pops, no mark              offBare  neither
Run from the repo's root:  python3 assets-src/fx-keg/cut_for_marks.py <dir of the computer's stills> <dir of the phone's> <main> [<the puff's words> <the build's sha>]
The first eight (Dec 6, 2026, 8:15 AM MT) are of the young puff at the peak 0.6 (790eaac6); with the last two words the cuts and their json are named for the puff they show.
No take. Nothing the game loads.
"""
import sys, json, glob, hashlib, os
from PIL import Image
OUT = 'assets-src/fx-keg/proof/for-marks'
MARGIN = 0.75  # of the mark's radius round it, each side: PICK of this script, the heap's own box lies inside it on both stills
def main(dirs, main_sha, puff='', built=''):
    os.makedirs(OUT, exist_ok=True)
    facts = {'made': 'assets-src/fx-keg/cut_for_marks.py; no take', 'main': main_sha, 'puff': f'{puff} ({built})' if puff else 'the build at peak 0.6 (790eaac6)', 'windows': []}
    for d in dirs:
        j = json.load(open(glob.glob(f'{d}/heap-*.json')[0]))
        s = j['standInUnder']; (mx, my), r = s['mark']['px'], s['mark']['rPx']
        m = r * (1 + MARGIN)
        box = (max(0, int(mx - m)), max(0, int(my - m)), min(j['width'], int(mx + m) + 1), min(j['height'], int(my + m) + 1))
        row = {'window': j['window'], 'still': [j['width'], j['height']], 'tick': s['tick'], 'pops': s['pops'], 'seed': j['seed'], 'pxPerL': j['pxPerL'],
               'box': box, 'markInTheStill': [mx, my], 'markInTheCut': [mx - box[0], my - box[1]], 'markRadiusPx': r, 'mark': s['mark'], 'readThrough': s['readThrough'], 'files': {}}
        for k in ('on', 'off', 'onBare', 'offBare'):
            src = s['files'][k]['file']
            assert hashlib.sha256(open(src, 'rb').read()).hexdigest() == s['files'][k]['sha256'], src
            im = Image.open(src).convert('RGB'); assert im.size == (j['width'], j['height'])
            cut = im.crop(box)
            name = f"Dusk Knight - Dead Fuse heap of {s['pops']} pops{', ' + puff if puff else ''}, {k}, {j['window']} tick {s['tick']}, cut at its own pixels - main {main_sha[:8]} - {cut.width}x{cut.height}.png"
            p = os.path.join(OUT, name); assert not os.path.exists(p), p
            cut.save(p, optimize=True)
            back = Image.open(p).convert('RGB'); assert back.tobytes() == cut.tobytes()
            size = os.path.getsize(p); assert size <= 3_000_000, (p, size)
            row['files'][k] = {'file': p, 'bytes': size, 'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'cutOfSha256': s['files'][k]['sha256']}
        # the four differ, pixel for pixel, measured on the cuts themselves
        px = {k: Image.open(row['files'][k]['file']).convert('RGB').tobytes() for k in row['files']}
        ks = list(px); row['differPx'] = {}
        for a in range(4):
            for b in range(a + 1, 4):
                n = sum(1 for i in range(0, len(px[ks[a]]), 3) if px[ks[a]][i:i + 3] != px[ks[b]][i:i + 3]); assert n > 0, (ks[a], ks[b])
                row['differPx'][f'{ks[a]} / {ks[b]}'] = n
        facts['windows'].append(row)
    json.dump(facts, open(os.path.join(OUT, f'for-marks{"-" + built[:8] if puff else ""}.json'), 'w'), indent=1)
    for w in facts['windows']:
        print(w['window'], w['box'], w['differPx'], [f['bytes'] for f in w['files'].values()])
if __name__ == '__main__':
    main(sys.argv[1:3], sys.argv[3], *sys.argv[4:6])
