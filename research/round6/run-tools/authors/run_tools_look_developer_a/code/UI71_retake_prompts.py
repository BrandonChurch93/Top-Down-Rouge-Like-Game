import re, json
P = "/home/user/workspace/r6/prompts/"
def rd(p): return open(P + p + "_t1.txt").read()
def ins(s, fix):
    k = s.index("Touch and text sizes") if "Touch and text sizes" in s else s.index("Style of everything"); return s[:k] + fix + "\n\n" + s[k:]
FOG5 = ("Retake fix, the fog on Level 5: the fog is thickest of all on the ground right around seals 5 and 6, just past the fog's edge; that ground is a flat pale grey-blue mist with no green, no yellow, no gold and no warm light showing through it at all. "
        "Nothing glows on that ground: seal 5 casts no light, no halo and no rays, and no gold light spills from any seal onto the fogged ground.")
RING = (" Seal 5's gold focus ring is a thin crisp gold line on the seal's own rim only, with no glow around it.")
out = {}
out["UI71-1_m3"] = ins(rd("UI71-1_m3"), FOG5 + RING)
out["UI71-2_m2"] = ins(rd("UI71-2_m2"), FOG5)
out["UI71-2_m3"] = ins(rd("UI71-2_m3"), FOG5 + RING)
BACK4 = ("Retake fix, BACK: the BACK button (its gold left arrow and the word BACK on a dark iron plate with gold trim) is drawn much larger than in image 1: at least 19 percent of the screen's height tall and at least 12 percent of the screen's width wide, a large thumb-sized button in the top left corner; the heading plate moves right as needed to make room; nothing else changes size.")
SHAPE = ("The picture keeps exactly the shape of image 1, 1846 by 852 pixels (2.17 to 1); it is not wider and not narrower than image 1.")
for k in (1, 2, 3, 4):
    s = rd(f"UI71-4_m{k}").replace("the heading plate, BACK,", "the heading plate,").replace("BLACKWOOD WEALD heading plate, BACK,", "BLACKWOOD WEALD heading plate,")
    fx = BACK4
    out[f"UI71-4_m{k}"] = ins(s, fx + " " + SHAPE)
# UI71-3 drawn again
for k in (1, 2, 3, 4):
    s = rd(f"UI71-3_m{k}")
    s = s.replace("between 8 percent and 92 percent of the screen's height: the top 8 percent and the bottom 8 percent hold only painted background",
                  "between 9 percent and 91 percent of the screen's height, the header's crimson wax seal and the panel's bottom gold rim included: the top 9 percent and the bottom 9 percent hold only painted sky and ground, no part of any plate, seal, rim or button")
    s = s.replace("Header, from 8 to 14 percent of the height", "Header, from 9 to 17 percent of the height (the wax seal on top of the heading plate starts below 9 percent)")
    s = s.replace("at least 15 percent of the width wide and 6.5 percent of the height tall", "at least 27 percent of the width wide and 7.5 percent of the height tall, as tall as the whole heading plate, a large thumb-sized button")
    s = s.replace("The route, from 15 to 49 percent of the height", "The route, from 18 to 52 percent of the height")
    s = s.replace("every seal a large disc at least 15 percent of the screen's width across", "every seal a large disc at least 21 percent of the screen's width across (the ten seals fill the route in a tight zigzag of three or four seals per row)")
    s = s.replace("The Level Panel, from 50 to 92 percent of the height", "The Level Panel, from 53 to 91 percent of the height (its bottom gold rim ends above 91 percent)")
    s = s.replace("from 85 to 91.5 percent of the height", "from 83 to 89.5 percent of the height")
    s = s.replace("the header's wax seal starts below 8 percent of the height and the panel's bottom rim ends above 92 percent", "the header's wax seal starts below 9 percent of the height and the panel's bottom rim ends above 91 percent")
    if k < 4: s = ins(s, FOG5 + (RING if k == 3 else ""))
    out[f"UI71-3_m{k}"] = s
for p, s in out.items(): open(P + p + "_t2.txt", "w").write(s)
print(len(out))
