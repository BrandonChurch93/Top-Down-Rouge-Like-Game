"""PCD-REDRAW-30: measure existing heads and apply LR470's median-only shift."""
import argparse
from collections import deque
import hashlib
import json
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFont


RGB_XYZ = np.array([[.4124564, .3575761, .1804375],
                    [.2126729, .7151522, .0721750],
                    [.0193339, .1191920, .9503041]])
WHITE = np.array([.95047, 1., 1.08883])
XYZ_RGB = np.linalg.inv(RGB_XYZ)
D = 6. / 29.
BINS = [(i, i + 10) for i in range(0, 90, 10)] + [(90, 101)]


def to_lab(rgb):
    s = np.asarray(rgb, dtype=np.float64) / 255.
    linear = np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4)
    xyz = (linear @ RGB_XYZ.T) / WHITE
    x, y, z = np.moveaxis(np.where(xyz > D**3, np.cbrt(xyz),
                                   xyz / (3 * D**2) + 4 / 29), -1, 0)
    return np.stack((116 * y - 16, 500 * (x - y), 200 * (y - z)), -1)


def to_linear(L, C, hue):
    y = (L + 16) / 116
    f = np.stack((y + C * np.cos(hue) / 500, y, y - C * np.sin(hue) / 200), -1)
    rgb = (np.where(f > D, f**3, 3 * D**2 * (f - 4 / 29)) * WHITE) @ XYZ_RGB.T
    # D65 endpoints are exact greys; avoid sub-micro coefficient error at white.
    return np.where((C == 0)[..., None],
                    np.broadcast_to(np.where(y > D, y**3, 3 * D**2 * (y - 4 / 29))[..., None], rgb.shape),
                    rgb)


def gamut(L, C, hue):
    def inside(rgb):
        return np.all((rgb >= 0) & (rgb <= 1), axis=-1)

    limited = ~inside(to_linear(L, C, hue))
    lo, hi = np.where(limited, 0., C), C.copy()
    for _ in range(48):
        mid = (lo + hi) / 2
        ok = inside(to_linear(L, mid, hue))
        lo = np.where(ok, mid, lo)
        hi = np.where(ok, hi, mid)
    lin = to_linear(L, lo, hue)
    assert np.all(inside(lin))
    srgb = np.where(lin <= .0031308, 12.92 * lin, 1.055 * lin ** (1 / 2.4) - .055)
    return np.rint(srgb * 255).astype(np.uint8), limited


def head_mask(lab):
    L, a, b = np.moveaxis(lab, -1, 0)
    h, w = L.shape
    barrier, ext = L < 28, np.zeros_like(L, dtype=bool)
    q = deque()

    def seed(y, x):
        if not barrier[y, x] and not ext[y, x]:
            ext[y, x] = True
            q.append((y, x))

    for x in range(w):
        seed(0, x)
        seed(h - 1, x)
    for y in range(h):
        seed(y, w - 1)
        if y < 6 or y > h - 6:
            seed(y, 0)
    while q:
        y, x = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            if 0 <= y + dy < h and 0 <= x + dx < w:
                seed(y + dy, x + dx)
    return ~ext & ~((np.arange(w) < 4) & (a > 2) & (b > 4))


def med(lab, mask):
    return np.median(lab[mask], axis=0).tolist()


def evidence(path):
    with path.open('rb') as f:
        return dict(file=path.name, bytes=path.stat().st_size,
                    sha256=hashlib.file_digest(f, 'sha256').hexdigest())


def write_lossless_frame(path, rgb):
    h, w, _ = rgb.shape
    ff = ['ffmpeg', '-nostdin', '-hide_banner', '-v', 'error']
    subprocess.run([*ff, '-f', 'rawvideo', '-pixel_format', 'rgb24',
                    '-video_size', f'{w}x{h}', '-i', 'pipe:0', '-frames:v', '1',
                    '-c:v', 'libjxl', '-threads', '2', '-pix_fmt', 'rgb24',
                    '-distance', '0', '-effort', '7', str(path)],
                   input=rgb.tobytes(), check=True)
    assert path.stat().st_size < 2_000_000
    raw = subprocess.check_output([*ff, '-i', str(path), '-f', 'rawvideo',
                                   '-pix_fmt', 'rgb24', 'pipe:1'])
    return np.frombuffer(raw, dtype=np.uint8).reshape(rgb.shape)


def board(rows, out):
    canvas = Image.new('RGB', (1790, 702), '#171c24')
    draw = ImageDraw.Draw(canvas)
    def font(n, bold=False):
        suffix = '-Bold' if bold else ''
        return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + suffix + '.ttf', n)
    draw.text((24, 11), 'DUSK KNIGHT  |  AT22-5 JAVELIN HEAD', font=font(22, True), fill='#ffffff')
    labels = ('Source', 'v1 | Lightness kept', 'v2 | Quantile map',
              'v3 | Median shift', 'EN18-4 | Same head width')
    for i, label in enumerate(labels):
        draw.text((174 + i * 322 + 155, 53), label, font=font(16, True),
                  fill='#ffbdc7' if i == 3 else '#e8edf4', anchor='mt')
    for (tag, tiles), y, factor in ((rows[0], 82, 1), (rows[1], 177, 1),
                                     (rows[0], 278, 3), (rows[1], 486, 3)):
        draw.text((24, y + 25), tag, font=font(17, True), fill='#ffffff')
        draw.text((24, y + 49), 'Game size · 1×' if factor == 1 else 'Detail · 3×',
                  font=font(15), fill='#a9b7c8')
        for i, tile in enumerate(tiles):
            tile = tile.resize((tile.width * factor, tile.height * factor), Image.Resampling.NEAREST)
            x = 174 + i * 322 + (310 - tile.width) // 2
            yy = y + ((82 if factor == 1 else 192) - tile.height) // 2
            draw.rectangle((x - 1, yy - 1, x + tile.width, yy + tile.height), outline='#758296')
            canvas.paste(tile, (x, yy), tile.getchannel('A'))
    path = out / f'Rouge lite Game - Round 7 TK12 AT22-5 m1 m2 Head Recolour v1 v2 v3 Board - {canvas.width}x{canvas.height}.png'
    canvas.save(path, compress_level=9)
    assert np.array_equal(np.asarray(Image.open(path)), np.asarray(canvas))
    return evidence(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--sources', required=True, type=Path)
    parser.add_argument('--tk', required=True, type=Path)
    parser.add_argument('--out', required=True, type=Path)
    arg = parser.parse_args()
    assert arg.out.is_dir()
    for digest, filename in (line.split(maxsplit=1) for line in
                             (arg.sources / 'SHA256SUMS.txt').read_text().splitlines()):
        assert evidence(arg.sources / filename)['sha256'] == digest
    old = json.loads((arg.tk / 'recolour-v2/measurements_v2.json').read_text())
    en = Image.open(arg.sources / 'Rouge lite Game - Round 3 EN18 - Clean - 1672x941.png')
    en = en.convert('RGBA').crop((429, 484, 506, 522))
    rows, result = [], {}
    for tag, key, width, box in [('m1', 'W3', 1672, (359, 282, 446, 318)),
                                  ('m2', 'S2', 1671, (1113, 420, 1207, 454))]:
        names = (arg.sources / f'Rouge lite Game - Round 5 AT22-5_{tag} - Clean - {width}x941.webp',
                 arg.tk / 'recolour' / f'Rouge lite Game - Round 6 AT22-5 {tag} Head Recolour - {width}x941.png',
                 arg.tk / 'recolour-v2' / f'Rouge lite Game - Round 6 AT22-5 {tag} Head Recolour v2 - {width}x941.png')
        images = [Image.open(p).convert('RGB') for p in names]
        assert all(im.size == (width, 941) for im in images)
        x0, y0, x1, y1 = box
        bw = x1 - x0
        en_scaled = en.resize((bw, round(en.height * bw / en.width)), Image.Resampling.LANCZOS)
        en_arr = np.asarray(en_scaled)
        refmask, reflab = en_arr[..., 3] > 127, to_lab(en_arr[..., :3])
        labs = [to_lab(np.asarray(im.crop(box))) for im in images]
        mask = head_mask(labs[0])
        assert mask.sum() == old[tag]['v2']['mask_px']
        assert refmask.sum() == old[tag]['en18_at_same_scale']['mask_px']
        frame = np.asarray(images[0])
        area = np.s_[y0:y1, x0:x1]
        full_mask = np.zeros(frame.shape[:2], dtype=bool)
        full_mask[area] = mask
        diff_v2 = np.any(np.asarray(images[2]) != frame, axis=-1)
        assert not np.any(diff_v2 & ~full_mask)
        assert diff_v2.sum() == old[tag]['v2']['changed_inside_px']
        assert (mask & ~diff_v2[area]).sum() <= 2
        L0, a, b = np.moveaxis(labs[0], -1, 0)
        Lref, aref, bref = np.moveaxis(reflab, -1, 0)
        C0, Cref = np.hypot(a, b), np.hypot(aref, bref)
        select = refmask & (Lref >= 25) & (Lref <= 70) & (Cref > 15)
        angles = np.arctan2(bref[select], aref[select])
        hue = np.arctan2(np.sin(angles).mean(), np.cos(angles).mean())
        ref_l, ref_c, src_l, src_c = [0.], [0.], [0.], [1.]
        for lo, hi in BINS:
            r = refmask & (Lref >= lo) & (Lref < hi)
            s = mask & (L0 >= lo) & (L0 < hi)
            if r.any():
                ref_l.append((lo + hi) / 2)
                ref_c.append(np.median(Cref[r]))
            if s.sum() >= 5:
                src_l.append((lo + hi) / 2)
                src_c.append(max(4., np.median(C0[s])))
        ref_l.append(100.); ref_c.append(0.)
        src_l.append(100.); src_c.append(4.)
        median_src, median_ref = np.median(L0[mask]), np.median(Lref[refmask])
        L_shift = L0[mask] - median_src + median_ref
        L = np.clip(L_shift, 0, 100)
        C = np.where((b[mask] < 0) & (C0[mask] > 2),
                     np.interp(L, ref_l, ref_c)
                     * np.clip(C0[mask] / np.interp(L0[mask], src_l, src_c), .55, 1.30)
                     * 1.04, 0.)
        head, limited = gamut(L, C, hue)
        new = frame.copy()
        new[full_mask] = head
        output = arg.out / f'Rouge lite Game - Round 7 AT22-5 {tag} Head Recolour v3 - {width}x941.jxl'
        decoded = write_lossless_frame(output, new)
        im = Image.fromarray(decoded)
        assert np.array_equal(decoded, new)
        assert np.array_equal(decoded[~full_mask], frame[~full_mask])
        lab_new = to_lab(decoded[area])
        table = dict(zip(('source', 'v1', 'v2'), (med(lb, mask) for lb in labs)))
        table.update(v3=med(lab_new, mask), EN18_4=med(reflab, refmask))
        drift = lab_new[..., 0][mask] - L
        result[tag] = dict(key=key, head_box_half_open=box, head_mask_px=int(mask.sum()),
                           head_mask_sha256=hashlib.sha256(mask.tobytes()).hexdigest(),
                           EN18_4_px=int(refmask.sum()), EN18_4_size=en_scaled.size,
                           median_L_a_b=table, hue_degrees=float(np.degrees(hue) % 360),
                           L_offset=float(median_ref - median_src), L_clipped_px=int((L_shift != L).sum()),
                           chroma_gamut_reduced_px=int(limited.sum()), L_target_median=float(np.median(L)),
                           L_encoded_median_minus_ref=float(table['v3'][0] - median_ref),
                           L_encoded_max_abs_error=float(np.abs(drift).max()),
                           outside_box_changed_pixels=0, outside_mask_changed_pixels=0,
                           outside_box_checked_pixels=width * 941 - (x1 - x0) * (y1 - y0),
                           output_rgb_sha256=hashlib.sha256(decoded.tobytes()).hexdigest(),
                           inputs=[evidence(p) for p in names], output=evidence(output))
        crop = (x0 - 4, y0 - 6, x1 + 4, y1 + 6)
        ref_tile = Image.new('RGBA', (bw + 8, max(y1 - y0 + 12, en_scaled.height + 8)), '#303944')
        ref_tile.alpha_composite(en_scaled, (4, (ref_tile.height - en_scaled.height) // 2))
        rows.append((f'{tag} / {key}', [p.crop(crop).convert('RGBA') for p in [*images, im]] + [ref_tile]))
    result['board'] = board(rows, arg.out)
    result['script'] = evidence(Path(__file__))
    (arg.out / 'measurements_v3.json').write_text(json.dumps(result, indent=2) + '\n')


if __name__ == '__main__':
    main()
