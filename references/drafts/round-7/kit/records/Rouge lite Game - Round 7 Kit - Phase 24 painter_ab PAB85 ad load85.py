# PAB85 job 2 loader: rows 38 and 39 (AT21-4_m1_t1, AT22-4_m1_t1 first-pass takes bare_r1_t1), parents, witnesses, keys and five _r1 masks.
# painter_ab. Reads only; size and sha256 asserted. Opens in the painters' folders only the take and its key.
import hashlib, io, numpy as np, cv2
from PIL import Image
W = '/home/user/workspace/'; I = W + 'r6/marks/inbox/'; C5 = W + 'r5/clean/'
JOBS = {
 'ROW38': dict(still='AT21-4_m1_t1', painter='look_developer_b',
   T=(I + 'x_ldb_P24_10_row38/AT21-4_m1_t1_bare_r1_t1.webp', 2290816, 'ae6f95cae0656bec12633edcc32a2b3bed10326d39d075e04abc37dc600dac8c'),
   K=(I + 'x_ldb_P24_10_row38/AT21-4_m1_t1_bare_r1_t1_key.png', 1633, 'f1566a56e6845da13535e4e7ec3374a4a62d915e88f0079ade52b1e281e143db'),
   P=(C5 + 'AT21-4_m1_t1.webp', 668152, 'b7885fcad42a39f8de3481cf1d7c3fabaa270b4c79e7d5c8e341d13ac3e91373'),
   MOM={'m3_t1': (C5 + 'AT21-4_m3_t1.webp', 605024, '191d8a8e77f16c6da3a90bc37ab5d13b885ddefdf284b320876d7551006f6124')},
   MD=I + 'x_hba_P24_13_row38/AT21-4_m1_t1_%s_r1.png',
   MS={'body_matte': '2ac7bd90f862274bea0cee0a6df4d37243541df00cd44afab601506f8af11cbe', 'old_mark': 'e417d13eb7fbd6f86638ec9e8f10c85ba4fbed010bc48ba0ab07c6582fe8fca4',
       'paint_fp': '709515b7b62eb7d388db34350ddf43d94c0353ef79b92566f1daae955f9f9c79', 'unresolved': '569ba3d8ed74f413a1133be80f714058147e41c64c145aecba6b6a2ecd12f859',
       'unsupported_floor': 'f3e6d2582418bf0a00f1f5628ad4514c8ef55fc78c0cf98d1c6555fd6a8c71a1'}),
 'ROW39': dict(still='AT22-4_m1_t1', painter='horse_builder_b',
   T=(I + 'x_hbb_P24_8_row39/AT22-4_m1_t1_bare_r1_t1.webp', 2213448, 'e86fe10d6f4279c01d488a236af4c2c387737543608a8601cd3abb0b2be2afa2'),
   K=(I + 'x_hbb_P24_8_row39/AT22-4_m1_t1_bare_r1_t1_key.png', 2223, 'ba796b11d8faaf334afc1e367918cc1d5482eb5f32f70d401ab1672ecc662878'),
   P=(C5 + 'AT22-4_m1_t1.webp', 678308, 'fade2f9aae896a24753f3ec3ec2f88e08a7d46f9db55401d6b76f20adc6b09b2'),
   MOM={'m3_t2': (C5 + 'AT22-4_m3_t2.webp', 623084, 'd0636d05c4d39bf0c51b13abf0604f76b017788217eb6d8b371c44c702c26976'),
        'm3_t1': (C5 + 'AT22-4_m3_t1.webp', 635130, '7821e6a60564a171503ed6cf9e954c266829ad7dcaf232f27d7906fb846e72e2')},
   MD=I + 'x_hba_P24_13_row39/AT22-4_m1_t1_%s_r1.png',
   MS={'body_matte': '318d50dbfc2ce8b2c8fedaf896077fdf44843a11b56f87fae67740ad3370e61e', 'old_mark': '46ea14ed2739321bf75ca17fdd4146dfb165b678759a6c6bcecba1310e502c89',
       'paint_fp': '327bd56f8aefebcf17a342c225b822d108e9380ddd081e519a18e4cadb529363', 'unresolved': '10ff95ca985090334f8c571f60a13ceab1f6f564db484f1198b87f01ca334801',
       'unsupported_floor': '4cd9cf6cfafd4cc6cb2c133761682d2ec63b96e15824fb4218051920f259c57e'}),
}
MASKS = ('body_matte', 'old_mark', 'paint_fp', 'unresolved', 'unsupported_floor')
def sha(b): return hashlib.sha256(b).hexdigest()
def load(J):
    info = []; modes = {}
    def rd(n, p, nb=None, s=None):
        b = open(p, 'rb').read(); assert (nb is None or len(b) == nb) and (s is None or sha(b) == s), (n, len(b), sha(b)); info.append((n, p[len(W):], len(b), sha(b), b[12:16].decode('latin1') if b[:4] == b'RIFF' else 'PNG')); return b
    rgb = lambda b: np.asarray(Image.open(io.BytesIO(b)).convert('RGB')).astype(np.int16)
    TA = rgb(rd('take', *J['T'])); P = rgb(rd('parent', *J['P'])); assert TA.shape == P.shape
    def mk(b, n):
        im = Image.open(io.BytesIO(b)); modes[n] = im.mode; a = np.asarray(im.convert('L')); assert set(np.unique(a)) <= {0, 255} and a.shape == P.shape[:2], (n, np.unique(a)); return a > 127
    M = {k: mk(rd(k, J['MD'] % k, None, J['MS'][k]), k) for k in MASKS}
    M['key'] = mk(rd('key', *J['K']), 'key')
    MO = {}
    for k, (p, nb, s) in J['MOM'].items():
        a = rgb(rd('witness ' + k, p, nb, s)); MO[k] = a
    return TA, P, M, MO, info, modes
def lab(A): return cv2.cvtColor(np.clip(A, 0, 255).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32) * [100 / 255, 1, 1] - [0, 128, 128]
