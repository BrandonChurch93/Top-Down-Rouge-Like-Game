"""Scorched Wastes second-tier material passes in occupied sprite space."""

from PIL import ImageFilter


def paint(enemy, pose, image):
    body = enemy.removeprefix("enemy_la4_")
    fall = pose == "fall"
    key = ("base", "stride", "tell", "strike", "fall").index(pose)
    out = image.copy()
    alpha = image.getchannel("A")
    bounds = alpha.point(lambda a: 255 if a > 100 else 0).getbbox()
    if not bounds:
        return out
    left, top, right, bottom = bounds
    width, height = right - left, bottom - top
    rim = alpha.filter(ImageFilter.MinFilter(5 if max(width, height) >= 110 else 3)).load()
    pixels = out.load()
    for j in range(top, bottom):
        y = (j - top + .5) / height
        for i in range(left, right):
            r, g, b, a = pixels[i, j]
            if a < 110:
                continue
            x = (i - left + .5) / width
            value = (r * 3 + g * 6 + b) // 10
            if value < 20:
                continue
            # Preserve active red tips, mouths, and luminous eye slits.
            if r > 88 and r > g * 1.6 and b > g * 1.05:
                continue
            if g > 116 and g > r * 1.45 and b > r * 1.3:
                continue
            gold = r > b * 1.23 and r > g * 1.06
            pale = False
            steel = False
            if body == "cinder_scarab":
                # Smoke above the crust stays translucent. The glowing cracks
                # run through both the cap and the scorched lower lip.
                if a < 225 and y < .38:
                    continue
                cx, cy = ((.36, .40) if fall else (.50, (.47,.47,.53,.46)[key]))
                cap = ((x-cx)/.355)**2 + ((y-cy)/.31)**2
                pale = cap < .94 and (not gold or value > 90)
                if gold and r > 202 and g > 85:
                    pale = True
                    value = max(145, value)
            elif body == "desert_roc_chick":
                # Fanned primary tips follow the two wing angles.
                if fall:
                    tips = x + .38*y < .52 or (y < .22 and x < .71)
                    beak = x > .77 and y > .54
                else:
                    tips = (x < .42 and y < .57 and x-.63*y < (.015,-.065,.015,-.05)[key])
                    tips |= x > .59 and y < .42 and x-.58*y > .68
                    beak = x > .80 and y > .33
                pale = tips or (beak and gold) or (value > 157 and not gold)
            elif body == "dune_scorpion":
                if fall:
                    pale = x < .53 and y < .64 or (x < .24 and y < .76)
                else:
                    arch = y < .45 and x < .715
                    back = abs(x - (.37 + .78*(y-.43))) < .161 and .34 < y < .73
                    pale = arch or back
            elif body == "dune_wyrmling":
                if r > 160 and g < 118 and x > .55:
                    continue
                if fall:
                    pale = x > .14 and y < .69 and (gold or b > r)
                else:
                    jaw = y < .31 and x > .43
                    chest = .27 < y < .77 and .31 < x < .76 and (gold or x > .49)
                    scales = x < .55 and .46 < y < .77 and b > r and g > r
                    pale = jaw or chest or scales
                    if y < .20 and b > r and x < .74:
                        pale = False
            elif body == "jackal_raider":
                if fall:
                    pale = .32 < x < .66 and .18 < y < .75 and gold
                    steel = x < .27 or x > .79
                else:
                    chest = ((x-.465)/.167)**2 + ((y-.25)/.224)**2 < 1
                    thigh = .52 < y < .79 and .16 < x < .72 and b <= r
                    pale = chest or thigh
                    steel = (x < .265 and y > .485 or x > .78 and y > .35) and gold
                    if x > .65 and y < .44 and value > 122:
                        continue
            elif body == "mirage_priest":
                if fall:
                    pale = .27 < x < .8 and (x + .23*y) % .235 < .118
                    steel = x > .85 and y > .53
                else:
                    if x < .49 and gold and y < .72 - x:
                        continue
                    hem = y > .29 and x < .67 and y < .91
                    pale = hem and (y + .45*abs(x-.45)) % .217 < .111
                    steel = x > .74 and y < .18
            elif body == "sand_skitterer":
                cx, cy = ((.36,.39) if fall else (.44,.26))
                pale = ((x-cx)/(.25 if fall else .223))**2 + ((y-cy)/(.36 if fall else .269))**2 < 1
                if gold and value > 98:
                    pale = False
                steel = x > .60 and y > .47 and value > 110
            elif body == "sand_wraith":
                if fall:
                    pale = .22 < x < .69 and y < .79 and b >= r
                    steel = x > .59 and y > .7 and gold
                else:
                    cloak = .22 < x < .595 and .08 < y < .69
                    face = x > .45 and .09 < y < .204 and value < 55
                    pale = cloak and not face and (b >= r or value > 100)
                    steel = x > (.70,.70,.57,.56)[key] and gold and y < .72
            elif body == "sandstone_golem":
                # Rock planes go basalt; catch only the chipped high edges.
                shield = x > (.61 if fall else .54)
                hoop = shield and abs(r-b) < 48
                pale = gold and value > 144 and not hoop
                if not pale and not hoop:
                    value = int(value * 1.32)
            elif body == "sun_cult_archer":
                if fall:
                    pale = b > r and (.11 < x < .52 or y < .35)
                    steel = .32 < x < .49 and y > .6
                else:
                    cloth = b > r and .15 < x < .65
                    hood = .32 < x < .56 and .14 < y < .30
                    pale = cloth or hood or (.27 < x < .50 and .32 < y < .55 and gold)
                    steel = hood and value > 80
                    if x > .58 and gold:
                        continue
            else:
                return out

            # Preserve deep engraved lines, compress highlights into chalk.
            if rim[i, j] < 90 and value < 110:
                pale = steel = False
            if pale or steel:
                light = min(255, int(42 + .88*value + min(86, (value-20)*2)))
                rgb = (light-17, light-5, light) if steel else (light, light-6, light-22)
            else:
                dark = min(125, int(value*.38 + max(0, value-128)*.31))
                rgb = (dark, dark+1, dark+6)
            pixels[i, j] = (*rgb, a)
    return out
