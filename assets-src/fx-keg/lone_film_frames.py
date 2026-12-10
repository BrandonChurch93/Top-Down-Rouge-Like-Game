import os, sys, glob, hashlib
# AS IT RAN from /tmp (Dec 6, 2026, 9:01 AM MT) on the stills of src/world/effects/dev/still.mjs --lonepop, eight jobs: out/work/fl_<w|p>_<dark|pale><pop id>, agos 0 to 26. The film is not committed.
# mkfilm.py <w|p> <wide|phoneUpright> <dark|pale> : frames dir of links: bare 20, pop id 0 (0..26), bare 40, pop id 1 (0..26), bare 30
s, win, fl = sys.argv[1:4]
root = '/home/user/workspace/dusk-knight/out/work'
d0, d1 = f'{root}/fl_{s}_{fl}0', f'{root}/fl_{s}_{fl}1'
bare = f'{d0}/lone-{win}-t40-bare.png'
assert hashlib.sha256(open(bare,'rb').read()).hexdigest() == hashlib.sha256(open(f'{d1}/lone-{win}-t40-bare.png','rb').read()).hexdigest()
seq = [bare]*20 + [f'{d0}/lone-{win}-t40-p0-a{a}.png' for a in range(27)] + [bare]*40 + [f'{d1}/lone-{win}-t40-p0-a{a}.png' for a in range(27)] + [bare]*30
out = f'{root}/flf_{s}_{fl}'; os.makedirs(out, exist_ok=True)
for f in glob.glob(out+'/*.png'): os.remove(f)
for i, f in enumerate(seq):
    assert os.path.exists(f), f
    os.symlink(f, f'{out}/{i:04d}.png')
print(out, len(seq))
