"""Blackwood openings. Move the packed art, including any Dread gear."""

from PIL import Image, ImageChops, ImageDraw, ImageFilter


def _bend(image, joints):
    """Inverse mesh from (rest x, y, opening x, y) in the 320px cuts.

    Fit a local affine map through the nearby joints. The slope penalty
    favours a simple translation where only one joint guides the mesh.
    """
    scale = max(image.size) / 320
    w, h = image.size
    xs = [*range(0, w, 5), w]
    ys = [*range(0, h, 5), h]

    def source(px, py):
        x, y = px / scale, py / scale
        total = ax = ay = xx = xy = yy = 0
        sx = sy = ux = uy = vx = vy = 0
        for u, v, a, b in joints:
            dx, dy = a-x, b-y
            weight = (100 + dx*dx + dy*dy) ** -1.25
            du, dv = weight * (u-a), weight * (v-b)
            sx += du
            sy += dv
            ux += du*dx
            uy += du*dy
            vx += dv*dx
            vy += dv*dy
            ax += weight*dx
            ay += weight*dy
            xx += weight*dx*dx
            xy += weight*dx*dy
            yy += weight*dy*dy
            total += weight
        xx += 300*total
        yy += 300*total
        det = xx*yy - xy*xy
        mx = (yy*ax - xy*ay) / det
        my = (xx*ay - xy*ax) / det
        factor = scale / (total - ax*mx - ay*my)
        return px + factor*(sx - ux*mx - uy*my), py + factor*(sy - vx*mx - vy*my)

    grid = {(x, y): source(x, y) for x in xs for y in ys}
    mesh = [((x, y, u, v), grid[x, y] + grid[x, v] + grid[u, v] + grid[u, y])
            for x, u in zip(xs, xs[1:]) for y, v in zip(ys, ys[1:])]
    return image.transform(image.size, Image.Transform.MESH, mesh, Image.Resampling.BICUBIC)


def _sentinel(im):
    # Wide planted wrists, with the fork sinking over the luminous cleft.
    return _bend(im, [
        (134, 6, 163, 52), (214, 24, 242, 81), (181, 72, 211, 123),
        (100, 67, 91, 97), (164, 128, 173, 158), (125, 155, 115, 173),
        (179, 103, 190, 141), (159, 107, 167, 139),
        (57, 151, 46, 166), (255, 158, 269, 178), (12, 213, 12, 230),
        (48, 236, 46, 254), (305, 228, 305, 249), (249, 211, 249, 231),
        (90, 245, 90, 245), (142, 255, 142, 255), (199, 246, 199, 246),
    ])


def _huntress(im):
    # Buckle the trailing knee under the skirt; let the bow bend over
    # the hood while the drawing hand drops below the slackened string.
    return _bend(im, [
        (84, 24, 95, 105), (102, 75, 121, 164), (40, 91, 38, 157),
        (46, 186, 42, 246), (86, 144, 83, 210), (89, 232, 82, 277),
        (143, 3, 110, 67), (180, 66, 167, 112), (177, 130, 175, 158),
        (158, 231, 158, 267), (130, 194, 139, 232),
        (60, 238, 68, 291), (20, 298, 25, 300), (32, 310, 37, 311), (133, 249, 145, 258),
        (154, 304, 154, 304), (177, 312, 177, 312),
    ])


def _sporemother(im):
    # Slump into the sack. Tip the cap and let the two long hands dangle.
    return _bend(im, [
        (74, 12, 58, 88), (31, 82, 17, 129), (134, 42, 114, 94),
        (136, 101, 136, 146), (195, 142, 202, 205), (239, 148, 245, 218),
        (88, 190, 78, 209), (107, 270, 92, 304), (149, 250, 134, 292),
        (210, 188, 226, 226), (270, 234, 263, 293), (216, 255, 223, 302),
        (49, 254, 45, 270), (34, 307, 34, 307), (174, 309, 174, 309),
    ])


def _owl(im):
    # Ease both wings down and inward. Splay the tail over the perch.
    return _bend(im, [
        (38, 3, 64, 73), (9, 70, 32, 148), (95, 51, 104, 83),
        (115, 129, 118, 167), (179, 117, 175, 131), (204, 88, 210, 114),
        (229, 108, 237, 143), (236, 132, 241, 154), (310, 91, 298, 141),
        (279, 142, 269, 169), (76, 156, 41, 177), (108, 216, 85, 219),
        (153, 191, 153, 196), (193, 192, 193, 192), (240, 186, 240, 186),
    ])


def _thane(im):
    # Keep the standard planted. Let the muzzle sink onto the gripping
    # wrist and the far shoulder and pelt roll towards the shaft.
    return _bend(im, [
        (150, 24, 138, 28), (231, 32, 221, 35), (253, 86, 244, 89),
        (130, 94, 155, 137), (183, 110, 198, 151), (159, 139, 172, 173),
        (93, 128, 106, 158), (220, 148, 209, 166), (207, 215, 202, 220),
        (231, 96, 221, 105), (197, 268, 196, 268),
        (84, 213, 98, 243), (149, 193, 159, 213), (23, 238, 17, 264),
        (71, 308, 71, 308), (181, 300, 181, 300), (207, 311, 207, 311),
    ])


def _hart(im):
    # The chest is lashed to the antlers. Pivot the whole rack and face
    # together, rather than stretching the goldwork across the neck.
    scale = max(im.size) / 320
    mask = Image.new("L", im.size)
    ImageDraw.Draw(mask).polygon([(round(x*scale), round(y*scale)) for x, y in
                                  [(125, 0), (125, 87), (223, 92), (254, 123),
                                   (320, 119), (320, 0)]], 255)
    rack = im.copy()
    rack.putalpha(ImageChops.multiply(mask, im.getchannel("A")))
    body = im.copy()
    body.putalpha(ImageChops.subtract(im.getchannel("A"), mask))
    body = _bend(body, [
        (45, 142, 45, 148), (5, 223, 5, 223), (40, 229, 40, 229),
        (113, 123, 107, 112), (180, 126, 156, 126), (237, 107, 204, 128),
        (212, 163, 179, 166), (259, 166, 203, 183), (273, 171, 229, 173),
        (223, 203, 157, 227), (250, 223, 232, 229),
    ])
    rack = rack.rotate(-49, center=(255*scale, 91*scale), translate=(-54*scale, 48*scale),
                       resample=Image.Resampling.BICUBIC)
    edge = Image.new("RGBA", im.size, "#100b0d")
    edge.putalpha(rack.getchannel("A").filter(ImageFilter.MaxFilter(3)))
    return Image.alpha_composite(Image.alpha_composite(body, edge), rack)


_OPEN = {
    "enemy_la2_hollow_sentinel": _sentinel,
    "enemy_la2_briar_huntmistress": _huntress,
    "enemy_la2_rotcap_sporemother": _sporemother,
    "enemy_la2_hollowmoon_owl": _owl,
    "enemy_la2_wolfmother_thane": _thane,
    "enemy_la2_reliquary_hart": _hart,
}


def paint(enemy, image):
    """Return a new opening on the standing canvas for either tier."""
    pose = _OPEN.get(enemy)
    base = image.convert("RGBA")
    return pose(base) if pose else base
