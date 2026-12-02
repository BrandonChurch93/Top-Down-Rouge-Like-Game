# PAB79 job 1 step 01: painter_ab's own read of the cutter's 20 KBA-REDRAW-63 takes, straight from the two stored zips,
# members read in memory once each; then each member's bytes are written once (mode 'x') under land_r25/takes/ so the
# staging tool can hard-link them (the only unpack). Main's files: r6/kit/out/root_scan3/kit_on_main/ (519f7bb), checked
# against game/ at HEAD by sha256 (read only). Writes PAB79-TAKES-READ.tsv and the 20 take files; nothing else.
import hashlib, io, os, re, zipfile, csv, json
import numpy as np
from PIL import Image
K = '/home/user/workspace/r6/kit'; O = K + '/out/pab79/land_r25'; Z = K + '/redraw/inbox/x_kba_REDRAW_63/'
M = K + '/out/root_scan3/kit_on_main/'; G = '/home/user/workspace/game/references/kit/parts/'
STOP = {'redraw/banner.red.banner.png', 'redraw/panel.parchment.ornament.corner.png'}
def sha(b): return hashlib.sha256(b).hexdigest()
def rgba(b):
    with Image.open(io.BytesIO(b)) as im: return im.mode, im.size, np.asarray(im.convert('RGBA'))
root = {}
for r in csv.DictReader(open(K + '/out/root_edge/ROOT-EDGE63-TAKES-CHECK.tsv'), delimiter='\t'):
    root.setdefault(r['picture'], {})[r['side']] = r
rows, out = [], []
os.makedirs(O + '/takes', exist_ok=True)
for zp in sorted(f for f in os.listdir(Z) if f.endswith('.zip')):
    with zipfile.ZipFile(Z + zp) as z:
        for i in z.infolist():
            m = re.match(r'Rouge lite Game - REDRAW-63 - (redraw - )?(.+) - Edge Take A\.(png|webp)$', i.filename); assert m, i.filename
            piece = ('redraw/' if m.group(1) else '') + m.group(2) + '.' + m.group(3)
            tb = z.read(i)                      # the one read of this member
            assert i.compress_type == 0 and len(tb) == i.file_size
            mb = open(M + piece, 'rb').read(); gb = open(G + piece, 'rb').read()
            tm, ts, ta = rgba(tb); mm, ms, ma = rgba(mb)
            assert ts == ms, (piece, ts, ms)
            H, W = ta.shape[:2]
            line = {'top': (slice(0, 1), slice(None)), 'bottom': (slice(H - 1, H), slice(None)), 'left': (slice(None), slice(0, 1)), 'right': (slice(None), slice(W - 1, W))}
            diff = np.any(ta != ma, axis=2)
            sides = [s for s, ix in line.items() if diff[ix].any()]
            mask = np.zeros((H, W), bool)
            for s in sides: mask[line[s]] = True
            off_differ = int((diff & ~mask).sum()); off_px = int((~mask).sum())
            zero = {s: bool((ta[line[s]] == 0).all()) for s in sides}
            dst = O + '/takes/' + i.filename
            with open(dst, 'xb') as f: f.write(tb)
            for s in ('top', 'bottom', 'left', 'right'):
                rr = root[piece][s]; mine = 'yes' if s in sides else 'no'
                agree = (rr['take_changed_this_side'] == mine and int(rr['picture_off_line_px_that_differ']) == off_differ
                         and rr['main_sha256'] == sha(mb) and rr['take_sha256'] == sha(tb)
                         and (mine == 'no' or (rr['side_wholly_zero'] == 'yes') == zero[s]))
                rows.append([piece, 'stopped' if piece in STOP else 'lands', tm, mm, '%dx%d' % ts, s, mine, ('yes' if zero.get(s) else 'no') if mine == 'yes' else '',
                             int(diff.sum()), off_px, off_differ, sha(mb), 'yes' if sha(gb) == sha(mb) else 'NO', sha(tb), len(tb), i.filename, zp, rr['take_changed_this_side'], rr['side_wholly_zero'], rr['exposed_line'], 'agree' if agree else 'DISAGREE'])
            out.append((piece, i.filename, sides, off_differ, sha(tb), len(tb)))
with open(O + '/PAB79-TAKES-READ.tsv', 'x', newline='') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n')
    w.writerow(['piece', 'pick', 'take_mode', 'main_mode', 'size', 'side', 'take_differs_on_this_side', 'side_wholly_0000', 'px_changed_in_picture', 'px_off_changed_sides', 'px_off_changed_sides_that_differ', 'main_sha256', 'game_HEAD_same_bytes', 'take_sha256', 'take_bytes', 'zip_member', 'zip', 'root_take_changed_this_side', 'root_side_wholly_zero', 'root_exposed_line', 'painter_ab_vs_root'])
    w.writerows(rows)
lands = [o for o in out if o[0] not in STOP]
print('takes', len(out), 'lands', len(lands), 'sides changed (landing takes)', sum(len(o[2]) for o in lands), 'off-side px that differ (all)', sum(o[3] for o in out))
print('rows', len(rows), 'disagree', sum(r[-1] != 'agree' for r in rows), 'game HEAD differs', sum(r[12] != 'yes' for r in rows))
for o in out: print(o[0], o[2], o[3], o[5])
