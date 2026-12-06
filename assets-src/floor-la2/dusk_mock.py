"""LAND 2, THE DUSK BY LAYERS AS A MOCK: ONE PAGE FOR BRANDON (the lead's mail of Dec 6, 2026, 3:04 AM MT, (3)).

  python3 assets-src/floor-la2/dusk_mock.py

One page into assets-src/floor-la2/proof/, JPEG, with dusk-mock.json beside it: the wide window at the closer
start, the approved picture and the fourth sheet's ground with the five layers of the dusk LAID BY THIS SCRIPT
AS A MOCK, the knight and the two bodies on it; under them, small, the same still without the layers. Nothing of
it is the game's, nothing is packed, nothing is in src/. No take was made for it.

THE FIVE LAYERS (fourth-sheet-dusk.txt, (a) to (e)), as this mock lays them:
  (b) the ground under the rim: the bed darker in a band at the rim;
  (a) the rim of trees and roots: THE APPROVED PICTURE'S OWN PIECES, all of it that lies outside a figure drawn
      by hand about its open ground (OPEN), laid over the bodies;
  (c) the mist, (d) the pale shafts, (e) the dark toward the window's edges: plain washes.
None of the five is laid about the bodies (CLEAR): the ground under their feet is the working ground as it is.

PROVED before the page is written: the mock is not the still without the layers, px for px; each of the five
layers alone changes the still; within a fifth of a L of every body's px the mock IS the still without the
layers, px for px (the dusk is never under the bodies' feet).

Every figure below is this mock's own (a pick of the mock, no number of the game); the game's are read from the
packer and the data.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof_fourth as p4   # noqa: E402
p1, p2, p3, g2, g3, g4, p25 = p4.p1, p4.p2, p4.p3, p4.g2, p4.g3, p4.g4, p4.p25
p7, p23 = p25.p7, p25.p23

ROOT, OUT, MODEL, MAIN = p1.ROOT, p1.OUT, p1.MODEL, p1.MAIN
WIN, CLOSER = 'wide', 0.75
# THE OPEN GROUND OF THE APPROVED PICTURE, a figure drawn by hand, in shares of the picture's width and height:
# what lies outside it is the rim.
OPEN = [(0.294, 0.149), (0.329, 0.087), (0.420, 0.087), (0.434, 0.137), (0.490, 0.155), (0.539, 0.180), (0.651, 0.193), (0.693, 0.255),
        (0.742, 0.267), (0.784, 0.311), (0.826, 0.317), (0.896, 0.330), (0.931, 0.398), (0.980, 0.410), (0.910, 0.460), (0.903, 0.547),
        (0.910, 0.597), (0.826, 0.622), (0.798, 0.697), (0.742, 0.746), (0.693, 0.765), (0.672, 0.815), (0.623, 0.846), (0.595, 0.914),
        (0.532, 0.920), (0.518, 0.983), (0.490, 0.983), (0.420, 0.945), (0.392, 0.914), (0.350, 0.889), (0.301, 0.871), (0.245, 0.808),
        (0.231, 0.759), (0.175, 0.740), (0.168, 0.672), (0.147, 0.597), (0.091, 0.585), (0.077, 0.547), (0.014, 0.529), (0.014, 0.417),
        (0.105, 0.398), (0.122, 0.311), (0.203, 0.317), (0.287, 0.305), (0.297, 0.249), (0.280, 0.199)]
RIM_SOFT_L, RIM_EDGE = 0.094, (0.35, 0.65)          # (a) the rim's edge: blurred this far, then cut between these shares
UNDER_SOFT_L, UNDER_EDGE, UNDER_DARK = 0.656, (0.05, 0.6), 0.5   # (b) the band of darker bed at the rim, and how dark at most
# (c) THE MIST: plain pale washes: middle (shares of the window), half width, half height (shares of the width), how thick at most
MIST = [(0.10, 0.55, 0.13, 0.016, 0.26), (0.27, 0.66, 0.09, 0.012, 0.20), (0.62, 0.22, 0.13, 0.014, 0.24), (0.86, 0.42, 0.11, 0.014, 0.26),
        (0.42, 0.88, 0.12, 0.015, 0.24), (0.76, 0.78, 0.09, 0.012, 0.20), (0.24, 0.27, 0.10, 0.013, 0.22), (0.52, 0.12, 0.08, 0.010, 0.18)]
MIST_RGB = (158, 176, 196)
# (d) THE PALE SHAFTS: from, to (shares of the window), half width (share of the width), how light at most; down to the left as in the approved picture
SHAFTS = [((0.31, -0.02), (0.03, 0.50), 0.016, 0.34), ((0.40, -0.02), (0.16, 0.42), 0.012, 0.26), ((0.20, -0.02), (-0.02, 0.36), 0.014, 0.30)]
SHAFT_RGB = (150, 182, 220)
# (e) THE DARK TOWARD THE EDGES: from this share of the way from the middle to a corner to that, down to this of the light, tinted so
DARK_FROM_TO, DARK_MOST, DARK_TINT = (0.72, 1.45), 0.42, (0.86, 0.93, 1.0)
# CLEAR OF THE BODIES: an oval about the three (its middle from the knight, its half axes, in L) inside which no layer is laid; soft outside it
CLEAR_AT_L, CLEAR_L, CLEAR_EDGE = (-0.1, -0.3), (3.8, 2.5), (0.8, 1.25)
NEAR_L = 0.2                                         # the proof: this far about every body's px the mock is the plain still
LAYERS = ('under', 'rim', 'mist', 'shafts', 'dark')
SMALL_W = 640                                        # the small pictures under the two
FAULT = os.path.join(HERE, 'dusk-mock-faults.txt')
NAME = "Dusk Knight - Working - Land 2 Blackwood Weald, the working ground with the dusk as a mock by script beside the approved picture, the wide window at the closer start, the bodies as on main"


def smooth(a, lo, hi):
    t = np.clip((a - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t)


def blur(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255


def ground():
    """The fourth sheet's ground, by the calls of proof_fourth.py."""
    pk = p1.packer(); cut = pk['pxPerL']
    raw = {k: Image.open(os.path.join(HERE, v)) for k, v in p4.ORIG.items()}
    overlap = json.load(open(os.path.join(ROOT, 'src/world/floors/frames.json')))['base_join']['overlap_px']
    appr, appr_sha = p1.approved()
    ap = np.asarray(appr); H, W = ap.shape[:2]; l, t, r, b = g2.OPEN_GROUND
    open_ground = ap[int(H * t):int(H * b), int(W * l):int(W * r)]
    approved_l = g2.median_luminance(open_ground)
    appr_med = np.median(ap.reshape(-1, 3), 0); open_med = np.median(open_ground.reshape(-1, 3), 0)
    la1_l = g2.median_luminance(np.asarray(Image.open(os.path.join(ROOT, 'assets-src/floor-la1/base.png')).convert('RGB')))
    target = approved_l + g3.LIFT_SHARE * (la1_l - approved_l)
    takes = [np.asarray(raw[k].convert('RGB')) for k in ('bed_upper', 'bed_lower')]
    tile3, bed3, _ = g2.bed(takes, overlap, target, open_med)
    moss_take = np.asarray(raw['moss'].convert('RGB')).astype(np.float32)
    slab_take = np.asarray(raw['slabs'].convert('RGB'))
    slab_rgb, _ = g3.slab_gain(slab_take, bed3['median_luminance_after'])
    tile, bed4, kt = g4.bed(tile3, appr_med, bed3['median_luminance_after'], CLOSER)
    moss4 = np.clip(moss_take * bed3['gain'] * np.asarray(kt, np.float32) * bed4['gain_after_the_hue'] + 0.5, 0, 255).astype(np.uint8)
    moss4 = np.asarray(Image.fromarray(moss4).resize((round(moss4.shape[1] * CLOSER), round(moss4.shape[0] * CLOSER)), Image.LANCZOS))
    earth = np.percentile(tile.reshape(-1, 3), g4.BED_DARK_AT, 0)
    figs_pic, figs, frames, sl = g4.figures(slab_take, slab_rgb, cut, g3.SLAB_SCALE * CLOSER, earth)
    growth, leaves, turned, gf = g4.growth_of(raw['growth'], raw['growth_2'], CLOSER)
    kit = {'beds': g2.moss_beds(moss4, cut), 'figures': figs_pic, 'growth': growth, 'leaves': turned, 'roots': [], 'paving': {}}
    return pk, cut, tile, kit, appr, appr_sha


def lay(bare, bodies, appr, pxl, on=LAYERS):
    """The still: the ground `bare`, the layers named in `on`, the `bodies` between (b) and (a)."""
    Wn, Hn = bare.size
    yy, xx = np.mgrid[0:Hn, 0:Wn].astype(np.float32)
    cx, cy = Wn / 2, Hn / 2
    m = Image.new('L', (Wn, Hn), 255); ImageDraw.Draw(m).polygon([(x * Wn, y * Hn) for x, y in OPEN], fill=0)
    outside = np.asarray(m).astype(np.float32) / 255
    clear = 1 - smooth(np.hypot((xx - cx - CLEAR_AT_L[0] * pxl) / (CLEAR_L[0] * pxl), (yy - cy - CLEAR_AT_L[1] * pxl) / (CLEAR_L[1] * pxl)), *CLEAR_EDGE)
    off = 1 - clear                                   # 0 about the bodies
    s = np.asarray(bare).astype(np.float32)
    if 'under' in on:
        s = s * (1 - UNDER_DARK * smooth(blur(outside, UNDER_SOFT_L * pxl), *UNDER_EDGE) * off)[..., None]
    st = Image.fromarray(np.clip(s + 0.5, 0, 255).astype(np.uint8)).convert('RGBA'); st.alpha_composite(bodies)
    s = np.asarray(st.convert('RGB')).astype(np.float32)
    if 'rim' in on:
        a = (smooth(blur(outside, RIM_SOFT_L * pxl), *RIM_EDGE) * off)[..., None]
        s = s * (1 - a) + np.asarray(appr.resize((Wn, Hn), Image.LANCZOS)).astype(np.float32) * a
    if 'mist' in on:
        ma = np.zeros((Hn, Wn), np.float32)
        for mx, my, rx, ry, a in MIST:
            ma = np.maximum(ma, a * np.exp(-1.2 * (((xx - mx * Wn) / (rx * Wn)) ** 2 + ((yy - my * Hn) / (ry * Wn)) ** 2)))
        ma = (ma * off)[..., None]
        s = s * (1 - ma) + np.array(MIST_RGB, np.float32) * ma
    if 'shafts' in on:
        sa = np.zeros((Hn, Wn), np.float32)
        for (x0, y0), (x1, y1), w, a in SHAFTS:
            p0 = np.array((x0 * Wn, y0 * Hn)); d = np.array((x1 * Wn, y1 * Hn)) - p0; ln = float(np.hypot(*d)); u = d / ln
            t = ((xx - p0[0]) * u[0] + (yy - p0[1]) * u[1]) / ln
            across = (xx - p0[0]) * (-u[1]) + (yy - p0[1]) * u[0]
            wide = w * Wn * (0.6 + 0.9 * np.clip(t, 0, 1))
            sa = np.maximum(sa, a * np.exp(-2 * (across / wide) ** 2) * np.clip(t * 6, 0, 1) * np.clip((1 - t) * 2.2, 0, 1) ** 1.3)
        s = s + np.array(SHAFT_RGB, np.float32) * (sa * off)[..., None] * (1 - s / 255)
    if 'dark' in on:
        v = smooth(np.hypot((xx - cx) / (Wn / 2), (yy - cy) / (Hn / 2)), *DARK_FROM_TO) * off
        s = s * (1 - (1 - DARK_MOST * np.array(DARK_TINT, np.float32)) * v[..., None])
    return Image.fromarray(np.clip(s + 0.5, 0, 255).astype(np.uint8))


def main():
    os.makedirs(OUT, exist_ok=True)
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0, 'the main named is not in this tree'
    choices = p25.setting('field_zoom_start_choices'); assert CLOSER in choices, choices
    pk, cut, tile, kit, appr, appr_sha = ground()
    cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows'][WIN]
    Wn, Hn = cfg['width'], cfg['height']
    pxl = pk['windows'][WIN] / CLOSER
    corner = (p4.KNIGHT_AT[0] - Wn / 2 / pxl, p4.KNIGHT_AT[1] - Hn / 2 / pxl)
    box = (corner[0], corner[1], corner[0] + Wn / pxl, corner[1] + Hn / pxl)
    bare = g4.compose(tile, box, cut, kit).resize((Wn, Hn), Image.LANCZOS)
    bodies = p1.bodies_on((Wn, Hn), pxl, (Wn / 2, Hn / 2))
    plain = lay(bare, bodies, appr, pxl, on=())
    assert np.array_equal(np.asarray(plain), np.asarray(p1.over(bare, bodies))), 'the still without the layers is not the fourth sheet\'s still'
    mock = lay(bare, bodies, appr, pxl)
    washes = lay(bare, bodies, appr, pxl, on=('mist', 'shafts', 'dark'))
    P, M = np.asarray(plain).astype(int), np.asarray(mock).astype(int)
    # PROVED: the two states differ; each layer alone changes the still; about the bodies nothing is laid.
    assert not np.array_equal(P, M), 'the mock equals the still without the layers'
    each = {}
    for name in LAYERS:
        one = np.asarray(lay(bare, bodies, appr, pxl, on=(name,))).astype(int)
        assert not np.array_equal(one, P), (name, 'this layer changes nothing')
        each[name] = round(float((np.abs(one - P).max(2) > 6).mean()), 3)
    body = np.asarray(bodies)[..., 3] > 0
    near = np.asarray(Image.fromarray((body * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * round(NEAR_L * pxl) + 1))) > 0
    assert np.array_equal(P[near], M[near]), ('a layer is laid within a fifth of a L of a body', int((np.abs(P - M).max(2)[near] > 0).sum()))
    assert near.sum() > body.sum() > 0
    lum, ratio = p2.lum, p2.ratio
    e = p1.edge_and_ground(tile)['the_outlines_luminance_median']
    gt = lum(tile)
    c_med, c_dark = round(ratio(float(np.median(gt)), e), 2), round(ratio(float(np.percentile(gt, 5)), e), 2)
    ground_near = p25.luminance(np.asarray(bare))[near & ~body]
    med = lambda im: round(float(np.median(lum(np.asarray(im)))), 4)
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    numbers = {'made': 'python3 assets-src/floor-la2/dusk_mock.py', 'tree': here, 'main_in_it': MAIN, 'takes_made_for_this_page': 0, 'model_of_the_takes_under_the_ground': MODEL,
               'window': WIN, 'the_view_drawn': CLOSER, 'the_datas_start_of_the_view': p25.setting('field_zoom_start'), 'px_to_one_L': round(pxl, 3),
               'approved': {'file': p1.APPROVED, 'sha256': appr_sha, 'px': list(appr.size)},
               'proved': {'the_mock_differs_from_the_still_without_the_layers_px_for_px': True, 'share_of_px_that_differ_by_more_than_6': round(float((np.abs(M - P).max(2) > 6).mean()), 3),
                          'each_layer_alone_changes_the_still_share_of_px_by_more_than_6': each,
                          'within_this_L_of_every_bodys_px_the_mock_is_the_plain_still_px_for_px': NEAR_L, 'px_held_equal': int(near.sum()), 'px_of_the_bodies': int(body.sum())},
               'the_outline': {'its_luminance_median': e, 'the_bed_contrast_at_its_median': c_med, 'the_bed_contrast_at_its_darkest_twentieth': c_dark,
                               'the_ground_within_a_fifth_of_a_L_of_the_bodies_on_this_still': {'contrast_at_the_median': round(ratio(float(np.median(ground_near)), e), 2), 'contrast_at_the_darkest_twentieth': round(ratio(float(np.percentile(ground_near, 5)), e), 2)}},
               'median_luminance_of_the_whole_picture': {'the_approved_picture': med(appr), 'the_mock': med(mock), 'the_still_without_the_layers': med(plain), 'the_washes_alone': med(washes)},
               'the_mocks_picks': {'OPEN_points': len(OPEN), 'RIM_SOFT_L': RIM_SOFT_L, 'UNDER_SOFT_L': UNDER_SOFT_L, 'UNDER_DARK': UNDER_DARK, 'MIST': len(MIST), 'SHAFTS': len(SHAFTS), 'DARK_MOST': DARK_MOST, 'CLEAR_L': CLEAR_L}}
    ml = numbers['median_luminance_of_the_whole_picture']
    # THE PAGE
    font, wrap, INK, DIM, RED = p25.font, p25.wrap, p25.INK, p25.DIM, p25.RED
    title = "Dusk Knight - Working - Land 2, Blackwood Weald: your approved picture, and the game's working ground with the dusk laid over it as a MOCK"
    three = ["LEFT, your approved picture. RIGHT, the game's working ground as the game's camera sees it at the closer start, the knight and two bodies on it, and the dusk laid over it AS A MOCK BY SCRIPT: "
             "the trees, roots and stones at the edge are cut from your own picture; the mist, the pale shafts and the dark toward the edges are plain washes. It is not the game and not final art.",
             f"The ground under the fighters is kept lighter than your picture so that the dark outline you chose holds on it ({c_med} to 1 against the ground's middle tone, {c_dark} to 1 against its darkest twentieth); "
             "the dusk comes back by layers above and at the edges and is never laid under their feet.",
             "The ground is soft at this closer view: it is cut no finer than land 1's ground until the pack has room for more. Under the two pictures, small: the same still without the layers."]
    legend = [('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), WORST FIRST', fault),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE was made for this page. THE APPROVED PICTURE: key LA2, {appr.width}x{appr.height}, read from git and held to references/approved/APPROVED.tsv; shown here as wide as the still. "
               f"THE GROUND: the fourth sheet's, of the takes it names (model {MODEL}; land 2 so far 11 made, 11 kept as working, 0 approved), laid by assets-src/floor-la2/ground4.py. BY THIS SCRIPT (assets-src/floor-la2/dusk_mock.py), A MOCK: "
               "(a) the rim: all of the approved picture outside a figure drawn by hand about its open ground, laid over the bodies with a soft edge; (b) the ground under the rim: the bed darker in a band at the rim; (c) the mist: eight pale ovals; "
               "(d) the shafts: three pale bars; (e) the dark toward the edges, a little blue. The three bodies as on the fourth sheet (no shadow under them). No layer is laid in an oval about the bodies."),
              ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it and the bodies are as that main holds them; the cut of T50 is not in it). The view drawn is the choice {CLOSER:.2f}, {pxl:.2f} px to one L. Nothing of this page is packed and nothing is in src/."),
              ('MEASURED BY THIS SCRIPT', f"THE MOCK IS NOT THE STILL WITHOUT THE LAYERS, px for px (asserted); of its px {100 * numbers['proved']['share_of_px_that_differ_by_more_than_6']:.0f} in a hundred differ by more than 6 of 255. EACH LAYER ALONE CHANGES THE STILL (asserted), "
               f"the share of px by more than 6: " + ', '.join(f"({'bacde'[i]}) {each[n]}" for i, n in enumerate(LAYERS)) + f". WITHIN A FIFTH OF A L OF EVERY BODY'S PX THE MOCK IS THE STILL WITHOUT THE LAYERS, px for px (asserted over {int(near.sum())} px). "
               f"The whole picture's median luminance: the approved picture {ml['the_approved_picture']}, the mock {ml['the_mock']}, the still without the layers {ml['the_still_without_the_layers']}, the washes alone {ml['the_washes_alone']}. "
               f"The outline's two figures are the bed's own (the tile, as on the fourth sheet)."),
              ('THE MARGINS', "No tick is drawn on this page."),
              ('WORKING', "WORKING pictures, not approved: what Brandon has not seen is not approved. The approved picture alone is approved, as the land's painting.")]
    pad, gap = 28, 16
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for share in (1.0, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7):
        pw, ph = round(Wn * share), round(Hn * share)
        W = 2 * pad + 2 * pw + gap; text_w = W - 2 * pad
        show = lambda im: im if im.size == (pw, ph) else im.resize((pw, ph), Image.LANCZOS)
        sh = round(SMALL_W * Hn / Wn)
        leg_w = text_w - 2 * (SMALL_W + gap)
        sheet = Image.new('RGB', (W, 9000), p25.PAPER); dr = ImageDraw.Draw(sheet); y = pad
        for ln in wrap(dr, title, font(40, True), text_w): dr.text((pad, y), ln, font=font(40, True), fill=INK); y += 52
        y += 8
        for para in three:
            for ln in wrap(dr, para, font(27), text_w): dr.text((pad, y), ln, font=font(27), fill=INK); y += 36
            y += 8
        y += 10
        labels = ("YOUR APPROVED PICTURE of land 2 (key LA2)", "THE WORKING GROUND WITH THE DUSK AS A MOCK, LAID BY SCRIPT: not the game, not final art")
        for i, (label, pic) in enumerate(zip(labels, (appr, mock))):
            x = pad + i * (pw + gap)
            dr.text((x, y), label, font=font(26, True), fill=RED if i else INK)
            sheet.paste(show(pic), (x, y + 40))
        y += 40 + ph + 22
        smalls = (("THE SAME STILL WITHOUT THE LAYERS: the working ground as it is.", plain), ("THE WASHES ALONE, no rim: a window in the middle of a field, far from any edge.", washes))
        top = y
        for i, (label, pic) in enumerate(smalls):
            x = pad + i * (SMALL_W + gap); yy = top
            for ln in wrap(dr, label, font(17, True), SMALL_W): dr.text((x, yy), ln, font=font(17, True), fill=INK); yy += 22
            sheet.paste(pic.resize((SMALL_W, sh), Image.LANCZOS), (x, top + 50))
        ly = top; lx = pad + 2 * (SMALL_W + gap)
        f, fb = font(15), font(15, True)
        for head, bodytext in legend:
            dr.text((lx, ly), head, font=fb, fill=INK); ly += 21
            for ln in wrap(dr, bodytext, f, leg_w): dr.text((lx, ly), ln, font=f, fill=DIM); ly += 19
            ly += 6
        y = max(top + 50 + sh, ly) + 18
        for ln in wrap(dr, p7.CLOSING, font(22, True), text_w): dr.text((pad, y), ln, font=font(22, True), fill=INK); y += 30
        sheet = sheet.crop((0, 0, W, y + pad))
        for old in os.listdir(OUT):
            if old.startswith(NAME): os.remove(os.path.join(OUT, old))
        full = f'{NAME} {MAIN[:8]} - {sheet.width}x{sheet.height}.jpg'
        path = os.path.join(OUT, full)
        sheet.save(path, 'JPEG', quality=p25.QUALITY)
        size = os.path.getsize(path)
        if size < p25.LIMIT_B: break
        os.remove(path)
    else:
        raise AssertionError('no size of the two pictures keeps the page under the limit of bytes')
    numbers['the_two_pictures_shown_at_this_share_of_the_window'] = share
    numbers['page'] = {'file': full, 'bytes': size, 'quality': p25.QUALITY, 'size': [sheet.width, sheet.height]}
    json.dump(numbers, open(os.path.join(OUT, 'dusk-mock.json'), 'w'), indent=1)
    print(full, size, share)
    print(json.dumps({k: numbers[k] for k in ('proved', 'the_outline', 'median_luminance_of_the_whole_picture')}, indent=1))


if __name__ == '__main__':
    main()
