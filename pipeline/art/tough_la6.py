"""Ashen Citadel veteran materials, applied to the five packed body keys."""

from PIL import ImageFilter


# The keys have the same ground pivot, but the weapon and head move independently.
# Coordinates are percentages of each packed frame, not cropped alpha bounds.
_KEY = {"base": 0, "stride": 1, "tell": 2, "strike": 3, "fall": 4}
_CLEAVER = ((57, -7), (56, -7), (52, 34), (61, -43), (84, 2))
_SHIELD = ((76, 52, 13), (76, 52, 13), (64, 48, -3), (81, 45, -13), (46, 82, 0))
_GRILLE = ((76, 33), (76, 33), (73, 44), (76, 40), (77, 74))
_BELLY = ((51, 64), (51, 64), (51, 64), (51, 64), (47, 76))
_WING = ((44, 8), (49, 15), (49, 7), (47, 6), (74, 3))
_HEM = (49, 44, 54, 44, 78)


def _ramp(stops):
    values = []
    for (start, a), (end, b) in zip(stops, stops[1:]):
        for value in range(start, end):
            values.append(tuple(u + (v-u)*(value-start)//(end-start) for u, v in zip(a, b)))
    return values + [stops[-1][1]]


def _blend(a, b, amount):
    if amount <= 0:
        return a
    if amount >= 1:
        return b
    return tuple(round(u + amount*(v-u)) for u, v in zip(a, b))


def paint(enemy, pose, image):
    """Keep the original coverage, black ink and pose; replace only solid materials."""
    key = _KEY[pose]
    body = enemy.removeprefix("enemy_la6_")
    out = image.copy()
    width, height = image.size
    pixels = out.load()
    # The inner lip of the painted silhouette, never the antialiased black perimeter.
    inside = image.getchannel("A").filter(ImageFilter.MinFilter(5)).load()
    light = image.convert("L")
    shadow = light.filter(ImageFilter.MinFilter(3)).load()
    ivory = _ramp([(0, (8, 7, 10)), (26, (24, 20, 23)), (46, (103, 94, 88)),
                   (79, (199, 190, 171)), (136, (240, 233, 211)), (255, (255, 255, 248))])
    iron = _ramp([(0, (5, 5, 8)), (70, (27, 25, 29)), (144, (56, 52, 53)),
                  (205, (119, 111, 98)), (255, (225, 220, 200))])
    silver = _ramp([(0, (8, 8, 10)), (34, (43, 41, 42)), (80, (157, 157, 155)),
                    (155, (227, 230, 229)), (255, (255, 255, 255))])
    # Basalt fissures follow the high-contrast ridges already inked into the stone.
    glow = _ramp([(0, (24, 15, 16)), (60, (148, 91, 28)), (107, (255, 193, 63)),
                  (158, (255, 238, 158)), (255, (255, 255, 240))])
    for row in range(height):
        y = (row + .5) * 100 / height
        for col in range(width):
            r, g, b, alpha = pixels[col, row]
            if alpha < 128 or max(r, g, b) < 29:
                continue
            x = (col + .5) * 100 / width
            v = (r*3 + g*6 + b) // 10
            hot = r > 124 and r > 1.62*g and r-b > 76
            lip = inside[col, row] < 110
            ridge = v - shadow[col, row]
            colour = ivory[v]
            if body == "ash_thrall":
                heel, slope = _CLEAVER[key]
                if hot or (key != 4 and x > 52 and 12 < y < 27 and v < 85):
                    continue
                blade = min((x-26)/10, (11-abs(y - heel - slope*(x/100-.25)))/5)
                joints = (y-69)/13 if key != 4 else 0
                colour = _blend(colour, iron[v], max(blade, joints))
            elif body == "hellhound":
                neck = (72, 72, 72, 68, 64)[key]
                if hot:
                    continue
                if neck-6 < x + .16*(y-50) < neck+2:
                    colour = silver[v] if ridge > 95 else iron[v]
                else:
                    leg = (y - (83 if key == 4 else 66) - (8 if x > 68 else 0)) / 14
                    hide = ivory[min(255, v+15)] if x < neck and v > 35 else ivory[v]
                    colour = _blend(hide, iron[v], max(leg, (29-x)/17))
            elif body == "obsidian_knight":
                cx, cy, slope = _SHIELD[key]
                dx = abs(x - cx - slope*(y-cy)/100)
                dy = abs(y-cy)
                w, h = (36, 12) if key == 4 else (16, 35)
                if hot:
                    continue
                if dx < w and dy < h:
                    colour = ivory[v] if lip or dx > w-3 or dy > h-4 else iron[v]
                elif (key != 4 and x < 60 and abs(y-55-.36*x) < 6) or (key == 4 and y > 85):
                    colour = iron[v]
            elif body == "cinder_acolyte":
                if hot or (r > 80 and b > g and r > 1.4*g):
                    continue
                if key != 4 and 49 < x < 64 and 22 < y < 38:
                    colour = silver[v]
                elif v > 42 and not lip:
                    colour = ivory[min(255, v+15)]
                hem = (y-79)/7 if key == 4 else max((y-83)/10, (26-x-.08*y)/7)
                colour = _blend(colour, iron[v], hem)
            elif body in ("magma_imp", "iron_juggernaut"):
                imp = body == "magma_imp"
                cx, cy = (_BELLY if imp else _GRILLE)[key]
                aperture = ((x-cx)/18)**2 + ((y-cy)/17)**2 < 1
                if aperture and r > 117 and r-b > 73:
                    colour = glow[min(255, v+87)]
                elif hot or (imp and y < 18 and key != 4):
                    continue
                elif aperture and v < 73:
                    colour = iron[v]
                elif imp and key != 4 and x < 45 and 32 < y < 52 and ridge < 21:
                    colour = iron[v]
                elif not imp and key != 4:
                    colour = _blend(colour, iron[v], min((y-55)/10, (14-abs(x-51))/6))
            elif body == "ember_husk":
                if hot or (r > 168 and r-b > 89):
                    colour = glow[min(255, v+37)]
                elif v > 100 and ridge > 74 and not lip:
                    colour = ivory[v]
                else:
                    colour = iron[v]
            elif body == "dread_herald":
                split = 81 if key == 4 else 52 + .24*abs(x-46)
                if y < split and hot:
                    colour = glow[min(255, v+91)]
                else:
                    mantle = ivory[min(255, v+19)] if v > 40 else ivory[v]
                    staff = min((x-59)/12, (y-32)/12) if key != 4 else 0
                    colour = _blend(mantle, iron[v], max(staff, (y-split+5)/10))
            elif body == "banner_of_ruin":
                cloth = y < _HEM[key] and (x < 79 or key == 4)
                if hot and (x > 73 or key == 4):
                    continue
                if cloth and (lip or ridge > 41 or (v > 65 and y > _HEM[key]-15)):
                    colour = ivory[min(255, v+20)]
                elif not cloth and ridge > 64:
                    colour = ivory[v]
                else:
                    colour = iron[v]
            elif body == "ash_drake":
                edge, slope = _WING[key]
                if hot and x > 71:
                    colour = glow[min(255, v+79)]
                elif v > 34:
                    wing = min((edge + slope*(x/100-.5) - y + 4)/9, (79-x)/8)
                    membrane = silver[v] if ridge > 101 or lip else iron[v]
                    colour = _blend(ivory[min(255, v+16)], membrane, wing)
            else:
                return image.copy()
            pixels[col, row] = (*colour, alpha)
    return out
