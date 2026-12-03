# PAB82 loader: later pass of rows 33 and 34 (AT4-3_m2_t1 / m3_t1): parent, first-pass take, second and third files, raw call take, three keys, two r2 masks, five r1 masks, m7.
# painter_ab. Reads only; sha and size asserted. Parents and _r1 masks as in PAB81 (pab81/load81.py, not edited).
import hashlib, io, numpy as np, cv2
from PIL import Image
W = '/home/user/workspace/'; I = W + 'r6/marks/inbox/'; RM = W + 'r6/marks/out/root_masks/farend_r2/'
M7 = ('/dev/shm/attach_hbap2414/AT96-3_m7_t1.webp', 539526, '14785da26b527f8703e1a38585e41f870ae5a643086e2cdedfaa487ed3c765fb')
JOBS = {
 'ROW33': dict(still='AT4-3_m2_t1', P=('/dev/shm/attach_hbap2410/AT4-3_m2_t1.webp', 558958, '6d1fd8ed07f52dcf27b1ae71b8d2cf73e4a1bf2b87266caaebaa142f6f5c0180'),
   T1=(I + 'x_hbb_P24_6_row33/AT4-3_m2_t1_bare_r1_t1.webp', 2132902, '8ae7c34e4e1e15edca334caabcacd383fc12ac346227d1a3630a11c240b250cf'),
   T2=(I + 'x_hbb_P24_7_row33_partA/AT4-3_m2_t1_bare_r2_t1.webp', 2132862, '3b32162d59bac847d23e3db75a96dbb60e18feedb5e932c461cf117e554e4f20'),
   T3=(I + 'x_hbb_P24_7_row33_partB/AT4-3_m2_t1_bare_r3_t1.webp', 2132618, 'ec128bdba045dba0538db3381aae03c652295565e6f062da73a0af7fb9310e32'),
   R=(I + 'x_hbb_P24_7_row33_partB/AT4-3_m2_t1_call1_raw.png', 3038726, '867ebe9d7a3a819ef3eddf51019e7747fe430c567551d64b2c66ce54587ce5ec'),
   K7=(I + 'x_hbb_P24_7_row33_partA/AT4-3_m2_t1_from_m7_key_r2.png', 1929, '5d075d9832b304f8adcd6a8f3416428d4b5c3eea5006a20fa3dbff129eee5571'),
   KC=(I + 'x_hbb_P24_7_row33_partB/AT4-3_m2_t1_from_call_key_r3.png', 1815, '431ecd280b66a83ef3480abf9c87c1a2c39faeb7deda7bd147abe0c14bcfe367'),
   KL=(I + 'x_hbb_P24_7_row33_partB/AT4-3_m2_t1_left_key_r3.png', 1707, 'e4d5fa10ac603f306601820b9be20d96202578135884d002b93c686dcf247e51'),
   FAR=(RM + 'AT4-3_m2_t1_paint_fp_far_r2.png', 1929, '5d075d9832b304f8adcd6a8f3416428d4b5c3eea5006a20fa3dbff129eee5571'),
   REST=(RM + 'AT4-3_m2_t1_paint_fp_rest_r2.png', 1829, 'f6a4f529655fe88a403f7428ba514879b6e75cc17aa892bcc797671f298ff72e'),
   MD=I + 'x_hba_P24_11_row33/AT4-3_m2_t1_%s_r1.png'),
 'ROW34': dict(still='AT4-3_m3_t1', P=('/dev/shm/attach_hbap2410/AT4-3_m3_t1.webp', 501830, 'ea3f11e950262dbc442dda913f78c9eae9b4af91a61aab9d1d049ec02f981f5d'),
   T1=(I + 'x_kbb_P24_12_row34/AT4-3_m3_t1_bare_r1_t1.webp', 2056046, '9e3f89d879456f371bfa95893dec27551a4d531eeb9dc41ab4f7d9630afd0172'),
   T2=(I + 'x_kbb_P24_13_row34_partA/AT4-3_m3_t1_bare_r2_t1.webp', 2056522, '31b30ca30260ef68628813cee6d888ffb874486af088f31b6e370264ba567d3a'),
   T3=(I + 'x_kbb_P24_13_row34_partB/AT4-3_m3_t1_bare_r3_t1.webp', 2056714, '5a15d7d918a4d66db71f8a220a2499eb37cc7e2974ad0d470db20fbcd47aa18d'),
   R=(I + 'x_kbb_P24_13_row34_partB/AT4-3_m3_t1_call_r3_take1_raw.png', 2924725, 'c57611ecd179e61ea91998379b64e9310c4b0e87c5f378c7a97818d6be858d94'),
   K7=(I + 'x_kbb_P24_13_row34_partB/AT4-3_m3_t1_from_m7_key_r2.png', 2052, '5f65f9a9005e65923cbedc052b8f629e599c9b6f80d48c38bde806304bcc70cd'),
   KC=(I + 'x_kbb_P24_13_row34_partB/AT4-3_m3_t1_from_call_key_r3.png', 1764, '82dcd74d6c9ae9a259092413a53f7221473c467f8e4e5ffcc9545a9af0484829'),
   KL=(I + 'x_kbb_P24_13_row34_partB/AT4-3_m3_t1_left_key_r3.png', 1604, '7fd4659591b3510db3f32431d5f8a8f5bbabff5eaeb39a01eb3f2ae5b5ef4f25'),
   FAR=(RM + 'AT4-3_m3_t1_paint_fp_far_r2.png', 1903, '249e2fe8ae664f2eb5ff2fb7b6083e7cdaf7f380dd06516b753feda76bbcc0e1'),
   REST=(RM + 'AT4-3_m3_t1_paint_fp_rest_r2.png', 1732, 'a72bb8d77e8104f86e2fc820d29d3d07a520cee935dd3b1a1d7caa6c95d63649'),
   MD=I + 'x_hba_P24_11_row34/AT4-3_m3_t1_%s_r1.png'),
}
R1 = ('body_matte', 'old_mark', 'paint_fp', 'unresolved', 'unsupported_floor')
def sha(b): return hashlib.sha256(b).hexdigest()
def load(J):
    info = []; out = {}; modes = {}
    def rd(n, spec):
        p, nb, s = spec; b = open(p, 'rb').read(); assert (len(b), sha(b)) == (nb, s), (n, len(b), sha(b)); info.append((n, p.split('/')[-1], len(b), s, b[12:16].decode('latin1'))); return b
    for k in ('P', 'T1', 'T2', 'T3', 'R'): out[k] = np.asarray(Image.open(io.BytesIO(rd(k, J[k]))).convert('RGB')).astype(np.int16)
    out['M7'] = np.asarray(Image.open(io.BytesIO(rd('M7', M7))).convert('RGB')).astype(np.int16)
    def mk(b, n):
        im = Image.open(io.BytesIO(b)); modes[n] = im.mode; a = np.asarray(im.convert('L')); assert set(np.unique(a)) <= {0, 255} and a.shape == out['P'].shape[:2]; return a > 127
    for k in ('K7', 'KC', 'KL', 'FAR', 'REST'): out[k] = mk(rd(k, J[k]), k)
    for k in R1:
        b = open(J['MD'] % k, 'rb').read(); info.append((k, (J['MD'] % k).split('/')[-1], len(b), sha(b), 'PNG')); out[k] = mk(b, k)
    for k in ('P', 'T1', 'T2', 'T3', 'R', 'M7'): assert out[k].shape == out['P'].shape
    return out, info, modes
def lab(A): return cv2.cvtColor(np.clip(A, 0, 255).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32) * [100 / 255, 1, 1] - [0, 128, 128]
