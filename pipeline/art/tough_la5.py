"""Frostpeak veteran materials. Coordinates are percentages of the untrimmed pose."""

_POSES = ('base', 'stride', 'tell', 'strike', 'fall')


def _soft(value):
    return min(1., max(0., value))


def _patch(x, y, cx, cy, rx, ry):
    # A soft boundary lets the source brushwork, not the mask, draw the seam.
    return _soft((1.12 - ((x-cx)/rx)**2 - ((y-cy)/ry)**2) * 2.6)


def _stroke(x, y, start, end, width):
    a, b = start
    u, v = end[0]-a, end[1]-b
    t = _soft(((x-a)*u + (y-b)*v)/(u*u+v*v))
    return _soft((1.15 - ((x-a-u*t)**2 + (y-b-v*t)**2)/(width*width))*2.8)


def _draugr(x, y, p, light, ice, warm):
    hx, hy, cx, cy, blade, hilt = (
        (78, 13, 62, 32, (1, 94), (34, 57)),
        (78, 13, 62, 32, (3, 91), (36, 53)),
        (74, 19, 60, 38, (5, 9), (34, 31)),
        (83, 28, 68, 47, (42, 1), (45, 39)),
        (78, 70, 52, 68, (13, 84), (49, 85)),
    )[p]
    if _stroke(x,y,blade,hilt,5) > .38:
        return 0.
    armor = max(_patch(x,y,hx,hy,11,15), _patch(x,y,cx,cy,14,17))
    # Keep a separate dark pauldron with a silver seam on the near arm.
    shoulder = _patch(x,y,cx-11,cy-6,9,10)
    return armor * (1-shoulder) + shoulder * _soft((light-95)/89)


def _stalker(x, y, p, light, ice, warm):
    cx,cy = ((63,28),(62,27),(59,41),(66,26),(58,69))[p]
    mane = _patch(x,y,cx,cy,16,31)
    jaw = _patch(x,y,91,80 if p == 4 else cy+23,10,11)
    return max(mane, jaw*_soft((light-70)/65))


def _huskarl(x, y, p, light, ice, warm):
    cx,cy = ((37,28),(37,28),(34,32),(40,36),(46,64))[p]
    # White guard hairs in two ridges; retain black fur between them and the helm.
    fur = _patch(x,y,cx,cy,23,17)
    border = _soft((abs(y-cy+.29*(x-cx))-3)/5)
    return max(fur*border*_soft((light-42)/36), ice*.74)


def _javelin(x, y, p, light, ice, warm):
    shaft = (((1,26),(78,6)),((0,31),(77,7)),((1,23),(63,22)),None,((4,92),(77,92)))[p]
    if shaft and _stroke(x,y,*shaft,2.4) > .28:
        return 1.
    cx, cy = ((45,48),(45,48),(37,52),(56,55),(44,74))[p]
    collar = _patch(x,y,cx,cy-14,17,9)
    skirt = _patch(x,y,cx-2,cy+11,23,9)
    return max(collar,skirt)*_soft((light-41)/42)


def _wisp(x, y, p, light, ice, warm):
    cx, cy = ((55,49),(55,49),(55,49),(50,52),(48,76))[p]
    core = _patch(x,y,cx,cy,11,9)
    cage = _patch(x,y,cx,cy,24,21)
    return max(core, (1-cage)*max(ice,_soft((light-79)/71)))


def _ram(x, y, p, light, ice, warm):
    cx,cy = ((74,49),(74,51),(73,67),(77,60),(73,74))[p]
    curl = _patch(x,y,cx,cy,26,20)
    # The spiral shadow stays dark; glints and warm ridges go to bone.
    return max(ice, curl*_soft((light-32)/32))


def _revenant(x, y, p, light, ice, warm):
    a,b = (((33,55),(99,89)),((35,54),(95,85)),((21,29),(94,6)),
           ((38,52),(99,52)),((17,83),(93,84)))[p]
    if _stroke(x,y,a,b,4.4) > .23:
        return 0.
    cx,cy = ((50,49),(51,49),(45,63),(55,50),(46,68))[p]
    return max(_patch(x,y,cx,cy,16,31),_patch(x,y,cx+5,cy-14,13,10))


def _carver(x, y, p, light, ice, warm):
    if (p == 4 and y > 77) or (p != 4 and x >= 69):
        return ice
    cx,cy = ((41,55),(42,55),(37,60),(47,58),(50,67))[p]
    return _patch(x,y,cx,cy,26,28)*_soft((light-25)/32)


def _wyvern(x, y, p, light, ice, warm):
    # Rust is confined to membranes, blue scales at the tail to the icy barb.
    return max(warm, ice if x < 28 and y > 58 else 0.)


def _burrower(x, y, p, light, ice, warm):
    jaw = _patch(x,y,76,79 if p == 4 else 39,24,27)
    shell = _soft((light-50)/36)
    return max(ice, shell*(1-jaw), jaw*_soft((light-95)/50))


_CUT = {
    'frost_draugr': _draugr, 'snow_stalker': _stalker,
    'icebound_huskarl': _huskarl, 'rime_javelineer': _javelin,
    'shatter_wisp': _wisp, 'glacial_ram': _ram,
    'frost_revenant': _revenant, 'runecarver': _carver,
    'crag_wyvern': _wyvern, 'ice_burrower': _burrower,
}


def paint(enemy, pose, image):
    """Repaint only the RGB of the supplied straight-alpha frame."""
    body = enemy.removeprefix('enemy_la5_')
    material = _CUT[body]
    phase = _POSES.index(pose)
    out = image.copy()
    pixels = out.load()
    width, height = image.size
    for row in range(height):
        y = 100*(row+.5)/height
        for col in range(width):
            r,g,b,a = pixels[col,row]
            light = (3*r + 6*g + b)/10
            if not a or light < 19:
                continue
            x = 100*(col+.5)/width
            # The projectile warning, warm eyes, and cyan eye slits are not armor.
            if body == 'rime_javelineer' and r > 96 and r > 1.47*g and b > g*1.1:
                continue
            if body in ('ice_burrower','snow_stalker','glacial_ram','icebound_huskarl') and r>150 and r>1.38*g and g>b*1.25:
                continue
            if body in ('frost_draugr','frost_revenant') and x>49 and y < (78 if phase==4 else 40) and g>105 and b-r>45 and g-r>32:
                continue
            ice = _soft((b-r-12)/32)
            warm = _soft((r-b-10)/26)
            white = material(x,y,phase,light,ice,warm)
            # A stepped specular response leaves hammered black steel readable
            # beside absorbent black fur without printing over the painted ink.
            dark = 5 + light*.23 + max(0.,light-148)*.61
            bone = min(248.,light*.66 + 123*_soft((light-18)/48))
            value = dark + white*(bone-dark)
            chroma = .18 if white > .5 else .24
            pixels[col,row] = tuple(max(0,min(255,round(value + shade + chroma*(c-light))))
                                    for c,shade in ((r,white*7-2),(g,1),(b,6-white*12))) + (a,)
    return out
