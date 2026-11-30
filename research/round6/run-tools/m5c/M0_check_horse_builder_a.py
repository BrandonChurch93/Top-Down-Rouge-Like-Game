"""hba independent check of painter_ef's 14 M0 (no-mark) pictures. MEASURED readings.
(a) new==old outside old footprint widened 8 px; footprint is mine: filled closing of the old mark's own
    edge colours (dark #240812 +-6, pale #FF9EB5 +-10) in the old _c, cross-checked with old!=base.
(b) danger_check window (dE76<20 to #CD2449/#E63962) count inside footprint in new (also edge-colour window).
(c) new==base inside footprint; base danger-window count there.
(d) cues: old!=base must be confined to the mark; old!=new set equal to old!=base set.
(e) must-fail: old through (b)."""
import json, hashlib, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, 'at183/tools'); import danger_check as DC
EI = 'm5c_in/efin/'; M0 = 'm5c_in/m0/'
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def load(p): return np.asarray(Image.open(p).convert('RGB'))
def win(A):
    lab = DC.to_lab(A); return np.min([np.linalg.norm(lab - DC.DLAB[i], axis=-1) for i in range(len(DC.DLAB))], axis=0) < DC.DE_WINDOW
def edgewin(A):
    A = A.astype(int)
    return (np.abs(A - [0x24, 0x08, 0x12]).max(-1) <= 6) | (np.abs(A - [0xFF, 0x9E, 0xB5]).max(-1) <= 10)
def bb(m):
    ys, xs = np.nonzero(m); return None if len(ys) == 0 else [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
def footprint(old):
    e = edgewin(old); e = ndi.binary_closing(e, iterations=3)
    lab, n = ndi.label(e); s = ndi.sum(e, lab, range(1, n + 1)); keep = np.isin(lab, 1 + np.nonzero(s >= 2000)[0])
    return ndi.binary_fill_holes(keep)
# AT184 bases rebuilt by me from the recipe the hand-in names (STATED recipe, my code)
def at184_donor():
    m1 = load(EI + 'r5/clean/AT22-5_m1_t1.webp')[:, :1670].copy(); m3 = load(EI + 'r6/clean/AT114-3_m3_t1.webp')[:, :1670]
    d = m1.copy(); d[424:456, 425:775] = m3[424:456, 425:775]; d[424:456, 775:1092] = m1[458:490, 775:1092]; return d
REC = EI + 'r6/tk/recolour/Rouge lite Game - Round 6 AT22-5 m1 Head Recolour - 1672x941.png'
def at184_base(name, donor):
    if name.startswith('TK17'):
        src = name.split(' from ')[1]; key = load(EI + src)[:, :1670]; c = donor.copy(); c[240:680, 40:520] = key[240:680, 40:520]; return c, EI + src
    b = load(REC)[:, :1670].copy(); b[424:456, 425:1092] = donor[424:456, 425:1092]; return b, REC
rows = []; donor = None
for l in open(M0 + 'm5c_m0_no_mark.jsonl'):
    d = json.loads(l); rid = d['id']; newp = M0 + 'M0_no_mark_regulars/' + d['new_file'].split('/')[-1]; oldp = EI + d['old_file']
    new = load(newp); old = load(oldp); b = d['mark_free_base']
    if not (b.startswith('TK17') or b.startswith('m1_bare')):
        bp = b.replace('r6/tk/in/AT183-1/hba/at183/takes/', 'at183/takes/') if 'hba/at183' in b else EI + b
        base = load(bp); bsrc = bp
    else:
        donor = donor if donor is not None else at184_donor(); base, bsrc = at184_base(b, donor)
    r = dict(id=rid, new_file=d['new_file'], new_sha256=sha(newp), new_sha_matches=sha(newp) == d['sha256'],
             old_file=d['old_file'], old_sha256=sha(oldp), base=b, base_src_sha256=sha(bsrc), base_sha_matches=sha(bsrc) == d['mark_free_base_sha256'],
             shape_new=list(new.shape[:2]), shape_old=list(old.shape[:2]), shape_base=list(base.shape[:2]))
    if not (new.shape == old.shape == base.shape):
        r['verdict'] = 'fail'; r['why'] = 'sizes differ'; rows.append(r); continue
    F = footprint(old); F8 = ndi.binary_dilation(F, iterations=8)
    ob = np.any(old != base, -1); on = np.any(old != new, -1); nb = np.any(new != base, -1)
    r.update(fp_px=int(F.sum()), fp_bbox=bb(F), old_ne_base_px=int(ob.sum()), old_ne_base_bbox=bb(ob),
             old_ne_base_outside_fp8=int((ob & ~F8).sum()), old_ne_base_outside_fp=int((ob & ~F).sum()), fp_not_changed_px=int((F & ~ob).sum()))
    r['a_new_ne_old_outside_fp8'] = int((on & ~F8).sum())
    r['b_new_window_in_fp'] = int((win(new) & F).sum()); r['b_new_edgewin_in_fp'] = int((edgewin(new) & F).sum())
    r['c_new_ne_base_in_fp'] = int((nb & F).sum()); r['c_new_ne_base_anywhere'] = int(nb.sum())
    r['c_base_window_in_fp'] = int((win(base) & F).sum()); r['c_base_edgewin_in_fp'] = int((edgewin(base) & F).sum())
    r['d_old_ne_new_equals_old_ne_base'] = bool((on == ob).all())
    r['e_old_window_in_fp'] = int((win(old) & F).sum()); r['e_old_edgewin_in_fp'] = int((edgewin(old) & F).sum())
    hard = []
    if not r['new_sha_matches']: hard.append('new sha differs from hand-in')
    if not r['base_sha_matches']: hard.append('base source sha differs from hand-in')
    if r['a_new_ne_old_outside_fp8']: hard.append(f"(a) {r['a_new_ne_old_outside_fp8']} px")
    if r['b_new_window_in_fp'] or r['b_new_edgewin_in_fp']: hard.append('(b) danger pixels in new')
    if r['c_new_ne_base_in_fp'] or r['c_base_window_in_fp']: hard.append('(c)')
    if r['old_ne_base_outside_fp8']: hard.append(f"old differs from base outside the mark by {r['old_ne_base_outside_fp8']} px (a cue or other change)")
    notes = []
    if r['e_old_window_in_fp'] == 0: notes.append(f"(e) danger_check window reads 0 on the old mark too (mark is the dim wash with #240812/#FF9EB5 edges, nearest dE 39), so (b) by that window cannot fail; with the edge-colour window the old reads {r['e_old_edgewin_in_fp']} px and the new 0")
    r['verdict'] = 'fail' if hard else 'pass'; r['why'] = '; '.join(hard + notes)
    rows.append(r); print(rid, r['verdict'], {k: r[k] for k in r if k[:2] in ('a_', 'b_', 'c_', 'd_', 'e_') or k in ('fp_px', 'old_ne_base_px', 'old_ne_base_outside_fp8', 'fp_not_changed_px')})
keys = list(rows[0].keys()); keys = [k for k in keys if k not in ('verdict', 'why')] + ['verdict', 'why']
with open(sys.argv[1], 'w') as f:
    f.write('\t'.join(['label'] + keys) + '\n')
    for r in rows: f.write('\t'.join(['MEASURED'] + [json.dumps(r.get(k)) if not isinstance(r.get(k), str) else r[k] for k in keys]) + '\n')
