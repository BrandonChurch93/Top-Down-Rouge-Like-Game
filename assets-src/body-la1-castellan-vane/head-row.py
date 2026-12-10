#!/usr/bin/env python3
"""THE ROWS PASSED IN TO THE RETAKES OF THE OTHER HEADS (the lead's ruling of Dec 5, 2026, 12:47 PM MT, on the sheet of
the retaken rest: `YES, the six by this same road (the keys own figure passed in, the walks head laid on a little
smaller, cut by sizeOf), p3-v2-tell-1 and -2 first, a sheet like this one before the next pair; the bound stays 19.5
to 21.5 broad. If a take comes softer in the face than this one at 300 percent, throw it`).

  python3 assets-src/body-la1-castellan-vane/head-row.py [row ...]        from the repo's root: every row, or those named

The road is rest-row.py's third row, made general: a row of HIS OWN CUT KEYS at one factor (rest-row.py's F, ground
line and sheet). Figure 1 is a key asked unchanged (the take's YARDSTICK). A figure named `laid` is a key AS IT WAS
CUT (read by its blob, so that this script makes the same row after the key is cut anew) with its own head taken off
and the walk's head laid on by code, ear on ear, a little smaller than the walk's (`at`). A figure named `key` is a
key as it lies in keys/, asked unchanged: a head of the size wanted beside the two to mend.

The outlines of the heads to take off (OLD: the head with its beard, and the middle of the ear) are read by my eye
on a grid of the key's pixels; they are PICKS and only say what is cut away. The walk's outlines are rest-row.py's.
`at` is a PICK: the third take of the rest laid the walk's head at 0.90 and the tool painted it to 1.04 of the
walk's middle, near the bound's upper edge; these rows lay it a little smaller still.

PHASE II (the lead's word of Dec 5, 2026, 1:04 PM MT: `then Phase IIs three on one row and one sheet, its bound its
OWN walks middle 21.7 (20.6 to 22.8) since it wears the open helm`). Its row holds Phase II's walk key and the three
keys; the row's factor is smaller (ROW_F) because the banner held high is taller than the row at rest-row.py's F.
The lunge's first tell key held a head too LARGE and bowed like the walk's: the walk's helmed head is laid on, as in
Phase III. The banner's two keys held heads too SMALL, one looking ahead and one thrown back in a shout: laying the
walk's bowed, shut-mouthed head on those would lose the look and the shout, so a figure named `own` is the key with
ITS OWN head cut out by its outline (OLD), made larger by code about a point at the neck (`foot`) and laid back over
the smaller one. That is my PICK of a road inside the lead's word, said in the hand-in.
"""
import hashlib, importlib.util, io, json, os, subprocess, sys
from PIL import Image, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
spec = importlib.util.spec_from_file_location('rest_row', os.path.join(HERE, 'rest-row.py'))
RR = importlib.util.module_from_spec(spec); spec.loader.exec_module(RR)

# PICKS, read by eye on a grid of the keys' pixels (the canvas of keys/)
OLD = {
    'p3-v2-tell-1': {'blob': '317dc68333fa94057558b94817de216b7f754331', 'ear': (1014, 627),
                     'outline': [(990, 642), (985, 622), (987, 600), (999, 585), (1019, 575), (1041, 577), (1059, 589), (1069, 605), (1074, 622), (1075, 637),
                                 (1072, 651), (1069, 665), (1063, 679), (1050, 684), (1036, 678), (1026, 666), (1016, 654), (1006, 648), (996, 646)]},
    'p3-v2-tell-2': {'blob': 'c8db37dcb74a34d144c728952a37d2684430acad', 'ear': (1017, 618),
                     'outline': [(1000, 634), (996, 612), (999, 591), (1009, 577), (1027, 567), (1048, 564), (1065, 572), (1076, 587), (1082, 605), (1084, 624),
                                 (1082, 641), (1076, 655), (1067, 668), (1054, 674), (1042, 670), (1032, 660), (1024, 650), (1016, 642), (1006, 640)]},
    'p3-v2-recopen-1': {'blob': 'a3d63027b1d80551d08b29e385b98303bcd71759', 'ear': (992, 577),
                        # traced a few px OUTSIDE his dark outline: the first row, traced on it, left a ring of the old head round the laid one, and the
                        # take painted the head out to that ring (original/t1_p3recopenhead.png, thrown)
                        'outline': [(969, 594), (961, 576), (961, 554), (968, 535), (982, 523), (1002, 516), (1022, 517), (1038, 526), (1050, 539), (1057, 555), (1061, 570),
                                    (1059, 582), (1062, 596), (1063, 611), (1056, 624), (1040, 626), (1028, 618), (1016, 608), (1004, 602), (990, 598), (980, 596)]},
    # Phase II, the open helm with its tuft
    'p2-v2-tell-1': {'blob': '7aa2c3f399a9beefb4ccf8a0f780e73e067dfcc7', 'ear': (1026, 539),
                     'outline': [(998, 563), (995, 535), (1000, 510), (996, 499), (978, 491), (978, 456), (990, 436), (1035, 442), (1052, 460), (1064, 478), (1076, 494),
                                 (1086, 512), (1092, 528), (1098, 542), (1094, 552), (1097, 566), (1093, 582), (1088, 596), (1076, 607), (1058, 609), (1044, 602),
                                 (1032, 589), (1022, 580), (1010, 571)]},
    'p2-v6-tell-2': {'blob': '67c1c2f134b7cfde85e46d3fd43a90ae3eddc532', 'foot': (975, 606),
                     'outline': [(938, 598), (930, 582), (919, 566), (921, 546), (930, 531), (948, 526), (962, 528), (975, 530), (990, 538), (1003, 551), (1009, 566),
                                 (1011, 580), (1009, 594), (1003, 606), (990, 614), (976, 612), (962, 608), (950, 604)]},
    'p2-v6-strike-1': {'blob': '7212d59eb278e77a71545fe0ac8abee16fd5829d', 'foot': (965, 578),
                       'outline': [(908, 572), (900, 560), (903, 538), (912, 522), (930, 514), (940, 504), (956, 496), (975, 494), (994, 498), (1004, 508), (1009, 522),
                                   (1010, 540), (1013, 558), (1011, 572), (1002, 584), (988, 590), (972, 588), (956, 582), (940, 582), (922, 580)]},
    # the banner's strike AS IT LIES MIRRORED BY THE CUT (Dec 10): the head with its beard and its tuft, traced a few px outside the dark outline; `axis` is the
    # column the head is turned about (the collar's middle), `foot` the neck's point it is made larger about, `ear` the same neck's point (a laid head sits on it)
    'p2-v6-strike-1@mirrored': {'key': 'p2-v6-strike-1', 'blob': '05f9fab2522690f7e60f7cc0753279564c4f38bf', 'axis': 1033, 'foot': (1033, 584), 'ear': (1030, 584),
                                'outline': [(968, 548), (975, 532), (982, 518), (988, 506), (1000, 496), (1018, 489), (1040, 491), (1056, 500), (1070, 510), (1088, 516),
                                            (1098, 535), (1097, 560), (1088, 580), (1070, 586), (1052, 582), (1040, 580), (1028, 584), (1010, 584), (990, 584), (976, 578),
                                            (968, 564)]},
    # the thrust's open recovery AS IT LIES SINCE ITS HEAD WAS RETAKEN (Dec 10; the horn taken out): the bowed head with its beard, traced a few px outside the
    # dark outline, to be taken off whole; `ear` is where the ear of the RAISED head (the key as it was before the retake, `p3-v2-recopen-1` above) is laid:
    # at 0.81 the back of its hair then stands where the bowed head's stands and its beard's tip a little above the bowed beard's
    'p3-v2-recopen-1@bowed': {'key': 'p3-v2-recopen-1', 'blob': '9ecae149e7b1801245bbf16fa69cadb8cf8fd866', 'ear': (992, 588),
                              'outline': [(974, 600), (968, 586), (965, 568), (968, 552), (979, 541), (994, 535), (1012, 534), (1028, 537), (1040, 545), (1047, 558),
                                          (1049, 572), (1047, 584), (1049, 596), (1046, 606), (1042, 618), (1038, 630), (1030, 634), (1020, 630), (1012, 622),
                                          (1004, 616), (994, 610), (984, 606)]},
}
# the keys a row asks UNCHANGED as they were cut (`was`), by their blobs: the row is made the same after a key is cut anew
WAS = {'p2-v6-tell-1': '9372ec39c2d4d1eb6210451437e5bb58b10b7733', 'p2-v6-tell-2': 'e0c50d5238bbec28948b44457fbdc54191967994',
       'p2-v6-strike-1': '05f9fab2522690f7e60f7cc0753279564c4f38bf', 'p2-v6-tell-4': 'bba37801df826adf95c7492d44b9513c02eca04a'}
# PICKS, read by eye on the same grid: Phase II's walk heads (the helm, its tuft, the face and the beard) and the middle of the helm's ear ring
HEADS = dict(RR.HEADS, **{
    'p2-move-1': {'ear': (1085, 633), 'outline': [(1063, 652), (1061, 626), (1066, 605), (1073, 597), (1057, 590), (1060, 570), (1078, 559), (1099, 562), (1110, 573),
                                                  (1122, 588), (1130, 604), (1138, 622), (1147, 640), (1143, 648), (1146, 658), (1141, 670), (1137, 682), (1130, 694),
                                                  (1118, 700), (1108, 694), (1098, 684), (1092, 676), (1080, 666), (1068, 658)]},
    'p2-move-2': {'ear': (1054, 622), 'outline': [(1033, 644), (1030, 620), (1034, 600), (1041, 589), (1027, 580), (1030, 561), (1046, 551), (1067, 553), (1078, 565),
                                                  (1090, 578), (1098, 592), (1106, 608), (1112, 622), (1116, 630), (1111, 638), (1113, 648), (1109, 662), (1105, 674),
                                                  (1099, 686), (1088, 693), (1074, 686), (1066, 676), (1058, 666), (1046, 658), (1038, 650)]},
    # the Banner's fourth tell key (Dec 10): the shouting head that looks to our right, with its tuft and its beard; `ear` here is the neck's point under the jaw
    'p2-v6-tell-4': {'ear': (1000, 598), 'outline': [(952, 500), (958, 484), (972, 474), (990, 474), (1004, 482), (1010, 496), (1026, 504), (1040, 518), (1048, 534),
                                                     (1054, 548), (1052, 560), (1056, 574), (1056, 590), (1046, 604), (1030, 608), (1012, 602), (1000, 592), (992, 580),
                                                     (978, 576), (962, 570), (954, 552), (956, 530), (950, 514)]},
})
ROW_F = {'p2-heads': 0.68, 'p2-strike-2nd': 0.68, 'p2-banner-side': 0.68, 'p2-strike-turned': 0.68}                              # PICK: the keys' factor on a row that rest-row.py's F does not fit
# the old head is taken off WHOLE, also under the laid one: a helm's outline is looser than hair's, and the old helm showed through inside it
WHOLE_OFF = {'p2-heads', 'p2-tell-2nd', 'p2-strike-turned', 'p3-recopen-gasp'}
ROW_LIKE = {'p2-heads': 'passed-in/p2-four.json', 'p2-tell-2nd': 'passed-in/p2-four.json', 'p2-strike-2nd': 'passed-in/p2-four.json', 'p2-banner-side': 'passed-in/p2-four.json', 'p2-strike-turned': 'passed-in/p2-four.json'}       # Phase II's row of rows.py: the approved picture and his box in it
ROWS = {        # PICK: `at`, the laid head's size over the walk's; of an `own` head, its size over what it was
    'p3-thrust-tell': [('key', 'p3-move-1'), ('laid', 'p3-v2-tell-1', 'p3-move-1', 0.87), ('laid', 'p3-v2-tell-2', 'p3-move-2', 0.87), ('key', 'p3-v2-tell-3')],
    # the thrust's open recovery, asked twice in one take (the head of each walk key laid on), as the rest's third row did: the better of the two is the key
    'p3-thrust-recopen': [('key', 'p3-move-1'), ('laid', 'p3-v2-recopen-1', 'p3-move-1', 0.87), ('laid', 'p3-v2-recopen-1', 'p3-move-2', 0.87), ('key', 'p3-move-2')],
    'p3-thrust-recopen-2': [('key', 'p3-move-1'), ('laid', 'p3-v2-recopen-1', 'p3-move-1', 0.87), ('laid', 'p3-v2-recopen-1', 'p3-move-2', 0.87), ('key', 'p3-move-2')],
    # the second take came a hair over the bound from 0.87 (the tool broadens a laid head by a share that changes from take to take): two smaller sizes in one row
    'p3-thrust-recopen-3': [('key', 'p3-move-1'), ('laid', 'p3-v2-recopen-1', 'p3-move-1', 0.83), ('laid', 'p3-v2-recopen-1', 'p3-move-2', 0.80), ('key', 'p3-move-2')],
    # Phase II's three: the walk's head laid on the lunge's first tell key; the banner's two keys with their own heads made larger (0.97 of the walk's middle
    # by the boxes of heads.json: 17.6 px and 19.1 px of the game against 21.7)
    'p2-heads': [('key', 'p2-move-1'), ('laid', 'p2-v2-tell-1', 'p2-move-1', 0.85), ('own', 'p2-v6-tell-2', 1.19), ('own', 'p2-v6-strike-1', 1.10)],
    # the first take KEPT the size of each laid head (with the old head taken off whole there is no ring to paint out to), so the lunge's tell came 0.85 of the
    # walk's: it is asked again alone, twice in one take, the walk's head laid on at the walk's own size and a hair under
    'p2-tell-2nd': [('key', 'p2-move-1'), ('laid', 'p2-v2-tell-1', 'p2-move-1', 1.0), ('laid', 'p2-v2-tell-1', 'p2-move-2', 0.97), ('key', 'p2-move-2')],
    # the banner's strike came from the first take at the bound's lower edge (its own head made 1.10 times larger and kept so: 20.8 px by the old box carried,
    # under 20.6 by my eye on the new key): asked again alone, twice in one take, its own head made larger toward the walk's middle
    'p2-strike-2nd': [('key', 'p2-move-1'), ('own', 'p2-v6-strike-1', 1.15), ('own', 'p2-v6-strike-1', 1.12), ('key', 'p2-move-2')],
    # THE BANNER'S TWO MIRRORED KEYS ASKED ANEW WITH THEIR FACE AND THEIR LIGHT TURNED BACK (rows O1670, O1702 and O1653 (2) of the list; the lead's kp21 of Dec 10,
    # 2026, 4:45 AM MT; the cure this recipe named on Dec 5: `tell 2 and the strike asked anew with tell 4 passed in beside them, the halberd on our right`). The
    # two keys go in AS THEY LIE, mirrored by the cut (the halberd on our right, the banner on our left, as the tool is to keep them), between the clip's tell 1
    # and tell 4, which the mirror did not touch: the two yardsticks, and the face and the light the two in the middle are asked to take. No head is laid by code.
    'p2-banner-side': [('was', 'p2-v6-tell-1'), ('was', 'p2-v6-tell-2'), ('was', 'p2-v6-strike-1'), ('was', 'p2-v6-tell-4')],
    # the first take turned tell 2's head and left the strike's as it was (thrown back, looking to our left): the strike is asked again alone, twice in one take,
    # its head TURNED BY CODE. Figure 2: its OWN head cut out, turned left for right about the collar's middle (the head as it was painted before the cut's mirror,
    # its light its own again) and made larger to the clip's tells (its helm 73 px broad by heads.json against tell 4's 83). Figure 3: tell 4's head laid on, the
    # head of the key that plays before it. The yardsticks are tell 4 and tell 1.
    'p2-strike-turned': [('was', 'p2-v6-tell-4'), ('turned', 'p2-v6-strike-1@mirrored', 1.14), ('laid', 'p2-v6-strike-1@mirrored', 'p2-v6-tell-4', 1.0), ('was', 'p2-v6-tell-1')],
    # THE OPEN RECOVERY'S GASP (row O1650 (1) of the list; the lead's kp21 of Dec 10, 2026, 4:45 AM MT): the head was raised with the mouth open, too large; the
    # retake of Dec 5 laid the walk's head on, bowed and shut. Here the key's OWN RAISED HEAD, as it was painted before the retake, is laid back SMALLER BY CODE on
    # the key as it lies, the bowed head taken off whole: the old head's box was 88 px of the key broad and the bound is 67.5 to 74.4 (19.5 to 21.5 px of the
    # game), so it is laid at 0.81 and at 0.79 in one take (the tool has kept the size of a head laid where the old one was taken off whole). The yardsticks are
    # the walk's two keys, as in the rows of Dec 5.
    'p3-recopen-gasp': [('key', 'p3-move-1'), ('raised', 'p3-v2-recopen-1@bowed', 'p3-v2-recopen-1', 0.81), ('raised', 'p3-v2-recopen-1@bowed', 'p3-v2-recopen-1', 0.79), ('key', 'p3-move-2')],
}
LIKE = RR.LIKE


def laid(body, old, walk, head, f, whole=False):
    """The key `body` with its own head (`old`) taken off and the walk key's head laid on, ear on ear, f times its size."""
    dx, dy = old['ear'][0] - head['ear'][0], old['ear'][1] - head['ear'][1]
    ex, ey = head['ear'][0], max(y for _, y in head['outline'])        # held still: the ear across, the beard's tip up and down
    small = Image.new('RGBA', walk.size, (0, 0, 0, 0))
    small.paste(walk.resize((round(walk.width * f), round(walk.height * f)), Image.LANCZOS), (round(ex - ex * f), round(ey - ey * f)))
    pts = [(ex + (x - ex) * f, ey + (y - ey) * f) for x, y in head['outline']]
    new = RR.outline_mask(body.size, pts, (dx, dy))
    off = RR.outline_mask(body.size, old['outline'])
    if not whole:
        off = ImageChops.subtract(off, new)       # the old head where the new one does not lie
    out = body.copy()
    out.putalpha(ImageChops.multiply(body.getchannel('A'), ImageChops.invert(off)))
    moved = Image.new('RGBA', body.size, (0, 0, 0, 0)); moved.paste(small, (dx, dy))
    moved.putalpha(ImageChops.multiply(moved.getchannel('A'), new))
    out.alpha_composite(moved)
    return out


def grown(body, old, f):
    """The key `body` with its own head (inside `old`'s outline) made f times its size about `old`'s foot and laid back over the smaller one."""
    fx, fy = old['foot']
    head = body.copy()
    head.putalpha(ImageChops.multiply(body.getchannel('A'), RR.outline_mask(body.size, old['outline'])))
    big = Image.new('RGBA', body.size, (0, 0, 0, 0))
    big.paste(head.resize((round(body.width * f), round(body.height * f)), Image.LANCZOS), (round(fx - fx * f), round(fy - fy * f)))
    out = body.copy()
    out.alpha_composite(big)
    return out


def turned(body, old, f):
    """The key `body` with its own head (inside `old`'s outline) taken off WHOLE, turned left for right about `old`'s axis, made f times its size about
    `old`'s foot and laid back."""
    fx, fy = old['foot']
    mask = RR.outline_mask(body.size, old['outline'])
    head = body.copy(); head.putalpha(ImageChops.multiply(body.getchannel('A'), mask))
    flipped = Image.new('RGBA', body.size, (0, 0, 0, 0))
    flipped.paste(head.transpose(Image.FLIP_LEFT_RIGHT), (2 * old['axis'] - body.width + 1, 0))
    big = Image.new('RGBA', body.size, (0, 0, 0, 0))
    big.paste(flipped.resize((round(body.width * f), round(body.height * f)), Image.LANCZOS), (round(fx - fx * f), round(fy - fy * f)))
    out = body.copy()
    out.putalpha(ImageChops.multiply(body.getchannel('A'), ImageChops.invert(mask)))
    out.alpha_composite(big)
    return out


def main(name):
    spec_k = json.load(open(os.path.join(HERE, 'keys.json')))
    body = spec_k['reference']['approvedBody']
    k = spec_k['reference']['heightPx'] / (body['bottom'] - body['top'])
    like = json.load(open(os.path.join(HERE, ROW_LIKE.get(name, LIKE))))
    F = ROW_F.get(name, RR.F)
    key = lambda n: Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA')
    sha = lambda raw: hashlib.sha256(raw).hexdigest()
    pics, src = [], []
    for fig in ROWS[name]:
        if fig[0] == 'key':
            raw = open(os.path.join(HERE, 'keys', fig[1] + '.png'), 'rb').read()
            pics.append(Image.open(io.BytesIO(raw)).convert('RGBA')); src.append({'key': fig[1], 'sha256': sha(raw)})
        elif fig[0] == 'was':
            raw = subprocess.run(['git', 'cat-file', 'blob', WAS[fig[1]]], cwd=ROOT, capture_output=True, check=True).stdout
            pics.append(Image.open(io.BytesIO(raw)).convert('RGBA')); src.append({'key': fig[1], 'blob': WAS[fig[1]], 'sha256': sha(raw)})
        elif fig[0] == 'turned':
            _, n, at = fig
            raw = subprocess.run(['git', 'cat-file', 'blob', OLD[n]['blob']], cwd=ROOT, capture_output=True, check=True).stdout
            pics.append(turned(Image.open(io.BytesIO(raw)).convert('RGBA'), OLD[n], at))
            src.append({'key': OLD[n]['key'], 'blob': OLD[n]['blob'], 'sha256': sha(raw), 'ownHeadTurnedAbout': OLD[n]['axis'], 'ownHeadGrownTo': at})
        elif fig[0] == 'raised':
            _, n, head, at = fig
            raw = subprocess.run(['git', 'cat-file', 'blob', OLD[n]['blob']], cwd=ROOT, capture_output=True, check=True).stdout
            raw_head = subprocess.run(['git', 'cat-file', 'blob', OLD[head]['blob']], cwd=ROOT, capture_output=True, check=True).stdout
            pics.append(laid(Image.open(io.BytesIO(raw)).convert('RGBA'), OLD[n], Image.open(io.BytesIO(raw_head)).convert('RGBA'), OLD[head], at, name in WHOLE_OFF))
            src.append({'key': OLD[n]['key'], 'blob': OLD[n]['blob'], 'sha256': sha(raw), 'headLaidFromBlob': OLD[head]['blob'], 'headLaidFromSha256': sha(raw_head),
                        'headLaidAt': at})
        elif fig[0] == 'own':
            _, n, at = fig
            raw = subprocess.run(['git', 'cat-file', 'blob', OLD[n]['blob']], cwd=ROOT, capture_output=True, check=True).stdout
            pics.append(grown(Image.open(io.BytesIO(raw)).convert('RGBA'), OLD[n], at))
            src.append({'key': n, 'blob': OLD[n]['blob'], 'sha256': sha(raw), 'ownHeadGrownTo': at})
        else:
            _, n, walk, at = fig
            raw = subprocess.run(['git', 'cat-file', 'blob', OLD[n]['blob']], cwd=ROOT, capture_output=True, check=True).stdout
            pics.append(laid(Image.open(io.BytesIO(raw)).convert('RGBA'), OLD[n], key(walk), HEADS[walk], at, name in WHOLE_OFF))
            src.append({'key': OLD[n].get('key', n), 'blob': OLD[n]['blob'], 'sha256': sha(raw), 'headLaidFrom': walk, 'headLaidAt': at})
    figs = []
    for p in pics:
        t = RR.trimmed(p)
        figs.append(t.resize((round(t.width * F), round(t.height * F)), Image.LANCZOS))
    gap = (RR.SHEET[0] - sum(f.width for f in figs)) / (len(figs) + 1)
    ground = round(RR.SHEET[1] * RR.GROUND)
    if gap < 40 or max(f.height for f in figs) > ground - 20:
        raise SystemExit(f'{name}: the keys do not fit the row at F (gap {gap:.0f})')
    sheet = Image.new('RGBA', RR.SHEET, (0, 0, 0, 0)); boxes, x = [], gap
    for f in figs:
        box = [round(x), ground - f.height, f.width, f.height]
        sheet.alpha_composite(f, (box[0], box[1])); boxes.append(box); x += f.width + gap
    path = os.path.join(HERE, 'passed-in', name + '.png')
    sheet.save(path, optimize=True)
    json.dump({'file': f'passed-in/{name}.png', 'from': like['from'], 'figure': like['figure'], 'approvedBox': like['approvedBox'],
               'scale': k * F, 'boxes': boxes, 'keysFactor': F, 'figures': src, 'sha256': sha(open(path, 'rb').read()),
               'say': 'made by head-row.py from his cut keys; `scale` is the canvas\'s factor over the approved picture times keysFactor'},
              open(os.path.join(HERE, 'passed-in', name + '.json'), 'w'), indent=1)
    print('written', path, boxes, 'gap', round(gap, 1), 'scale', round(k * F, 5))


if __name__ == '__main__':
    for n in (sys.argv[1:] or list(ROWS)):
        main(n)
