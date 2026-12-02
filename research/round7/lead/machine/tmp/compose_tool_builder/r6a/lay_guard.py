#!/usr/bin/env python3
"""Release 6a: the ten single lays of r6/lays/ laid again by the tool in DK_NEW with its own parts into a temp folder; the RGBA SHA-256 of each against the kept file and its .lay.json, the file's SHA-256 too. No browser. Writes nothing into lays/."""
import sys, os, json, hashlib, tempfile, shutil, subprocess
from PIL import Image
R = '/tmp/compose_tool_builder/r6'; T = tempfile.mkdtemp(prefix='dkr6_guard_'); bad = 0; n = 0
import glob
rows = ['lay file\tfile sha256\tRGBA sha256 (the .lay.json of lays/)\tsize px']
for jf in sorted(glob.glob(R + '/lays/*.lay.json')):
    f = os.path.basename(jf)[:-5] + '.webp'
    J = json.load(open(os.path.join(R, 'lays', f.replace('.lay.webp', '.lay.json')))); a = J['asked']; n += 1
    cmd = [sys.executable, '-B', os.environ['DK_NEW'] + '/lay.py', J['part'], '--w', str(a['w_pt']), '--h', str(a['h_pt']), '--k', str(a['device_px_per_pt']), '--out', T, '--parts', os.environ['DK_NEW'] + '/parts']
    r = subprocess.run(cmd, capture_output=True, text=True, env=dict(os.environ, DK_REPO='/home/user/workspace/tdr_r6'))
    sha = J['lay']['sha256_of_the_rgba_bytes']; kept = hashlib.sha256(Image.open(os.path.join(R, 'lays', f)).convert('RGBA').tobytes()).hexdigest()
    p = os.path.join(T, f); got = hashlib.sha256(Image.open(p).convert('RGBA').tobytes()).hexdigest() if os.path.exists(p) else None
    fsha = hashlib.sha256(open(p, 'rb').read()).hexdigest() if os.path.exists(p) else None
    same = got == sha == kept and fsha == J['lay']['sha256']; bad += not same; rows.append(f'{f}\t{J["lay"]["sha256"]}\t{sha}\t{"x".join(str(v) for v in J["lay"]["size_px"])}')
    print(('same  ' if same else 'OTHER ') + f + f' exit {r.returncode}' + ('' if same else f' got {got} want {sha} {r.stdout[-200:]}'))
pass
shutil.rmtree(T, ignore_errors=True); print(f'{n} lays, {bad} with another RGBA SHA-256'); sys.exit(1 if bad else 0)
