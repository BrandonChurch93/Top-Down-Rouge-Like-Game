# PAB81 loader: rows 32, 33, 34 (AT4-3_m1/m2/m3_t1 bare_r1_t1), sha and size checked; the two source moments m12 and m9.
# painter_ab. Built from pab75/load75.py (unedited there). Reads only; writes nothing. Parents are read from /dev/shm (no write there).
import hashlib, io, numpy as np, cv2
from PIL import Image
W = '/home/user/workspace/'
PD = '/dev/shm/attach_hbap2410/'
JOBS = {
 'ROW32': dict(still='AT4-3_m1_t1', TK=W + 'r6/marks/inbox/x_ldb_P24_8_row32/AT4-3_m1_t1_bare_r1_t1.webp', TK_B=2238200, TK_S='208dbeedede8088ac000a6341e93ca00465d49b1e52e1086c81bff5038445819',
   PP=PD + 'AT4-3_m1_t1.webp', PP_B=648052, PP_S='814a57c75a75fc1ab61e3b5ea362e25c760f049e4582b94471283ff3eaeef2a9',
   MD=W + 'r6/marks/inbox/x_hba_P24_11_row32/AT4-3_m1_t1_%s_r1.png', KEY=W + 'r6/marks/inbox/x_ldb_P24_8_row32/AT4-3_m1_t1_unwitnessed_key_r1.png', KEY_B=270, KEY_S=None,
   WIN=(335, 411, 1222, 506), SIZE=(1672, 941), painter='look_developer_b'),
 'ROW33': dict(still='AT4-3_m2_t1', TK=W + 'r6/marks/inbox/x_hbb_P24_6_row33/AT4-3_m2_t1_bare_r1_t1.webp', TK_B=2132902, TK_S='8ae7c34e4e1e15edca334caabcacd383fc12ac346227d1a3630a11c240b250cf',
   PP=PD + 'AT4-3_m2_t1.webp', PP_B=558958, PP_S='6d1fd8ed07f52dcf27b1ae71b8d2cf73e4a1bf2b87266caaebaa142f6f5c0180',
   MD=W + 'r6/marks/inbox/x_hba_P24_11_row33/AT4-3_m2_t1_%s_r1.png', KEY=W + 'r6/marks/inbox/x_hbb_P24_6_row33/AT4-3_m2_t1_unwitnessed_key_r1.png', KEY_B=459, KEY_S='0318c15f0bce4848663ad88b05cab012ad5568cfbb972b2f0500eed57132cb0d',
   WIN=(335, 413, 1222, 504), SIZE=(1672, 941), painter='horse_builder_b'),
 'ROW34': dict(still='AT4-3_m3_t1', TK=W + 'r6/marks/inbox/x_kbb_P24_12_row34/AT4-3_m3_t1_bare_r1_t1.webp', TK_B=2056046, TK_S='9e3f89d879456f371bfa95893dec27551a4d531eeb9dc41ab4f7d9630afd0172',
   PP=PD + 'AT4-3_m3_t1.webp', PP_B=501830, PP_S='ea3f11e950262dbc442dda913f78c9eae9b4af91a61aab9d1d049ec02f981f5d',
   MD=W + 'r6/marks/inbox/x_hba_P24_11_row34/AT4-3_m3_t1_%s_r1.png', KEY=W + 'r6/marks/inbox/x_kbb_P24_12_row34/AT4-3_m3_t1_unwitnessed_key_r1.png', KEY_B=397, KEY_S=None,
   WIN=(341, 415, 1224, 502), SIZE=(1672, 941), painter='knight_builder_b'),
}
MOM = {'m12': (W + 'r5/clean/AT4-3_m12_t1.webp', 569250, '34756df04e5626479361030cd009de0d82938e9a5c3fc1456b6b0da0cb469552', (1671, 941)),
       'm9': (W + 'r5/clean/AT4-3_m9_t1.webp', 556722, '10a6974c7d1471b00f810bb7199dfca08298c7c163a2a45e22b53c086b8c4c87', (1672, 941))}
MASKS = ('body_matte', 'old_mark', 'paint_fp', 'unresolved', 'unsupported_floor')
def sha(b): return hashlib.sha256(b).hexdigest()
def binm(b, shape):
    a = np.asarray(Image.open(io.BytesIO(b)).convert('L')); assert set(np.unique(a)) <= {0, 255} and a.shape == shape, (np.unique(a), a.shape); return a > 127
def load(J):
    info = []
    def note(n, b): info.append((n, len(b), sha(b))); return b
    tb = note(J['TK'].split('/')[-1], open(J['TK'], 'rb').read())
    pb = note(J['PP'].split('/')[-1] + ' (parent)', open(J['PP'], 'rb').read())
    assert (len(tb), sha(tb)) == (J['TK_B'], J['TK_S']) and (len(pb), sha(pb)) == (J['PP_B'], J['PP_S'])
    ti = Image.open(io.BytesIO(tb)); lossless = 'VP8L' if tb[12:16] == b'VP8L' else tb[12:16].decode('latin1')
    TA = np.asarray(ti.convert('RGB')).astype(np.int16); P = np.asarray(Image.open(io.BytesIO(pb)).convert('RGB')).astype(np.int16)
    assert P.shape[1::-1] == J['SIZE'] and TA.shape == P.shape
    M = {}; modes = {}
    for k in MASKS:
        b = note((J['MD'] % k).split('/')[-1], open(J['MD'] % k, 'rb').read()); modes[k] = Image.open(io.BytesIO(b)).mode; M[k] = binm(b, P.shape[:2])
    kb = note(J['KEY'].split('/')[-1], open(J['KEY'], 'rb').read()); assert len(kb) == J['KEY_B'] and (J['KEY_S'] is None or sha(kb) == J['KEY_S'])
    M['key'] = binm(kb, P.shape[:2]); modes['key'] = Image.open(io.BytesIO(kb)).mode
    MO = {}
    for k, (p, nb, s, size) in MOM.items():
        b = note(p.split('/')[-1] + ' (moment)', open(p, 'rb').read()); assert (len(b), sha(b)) == (nb, s)
        a = np.asarray(Image.open(io.BytesIO(b)).convert('RGB')).astype(np.int16); assert a.shape[1::-1] == size; MO[k] = a
    return TA, P, M, MO, info, modes, lossless
def lab(A): return cv2.cvtColor(np.clip(A, 0, 255).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32) * [100 / 255, 1, 1] - [0, 128, 128]
