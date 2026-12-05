#!/usr/bin/env python3
"""Writes the prompts of the pike row's sheets (Castellan Vane's V3, Pike Wall) into original/prompts.json, each under
the file its take is asked as, BEFORE the take is made.

  python3 assets-src/body-la1-castellan-vane-pikes/make-prompts.py

The card (game-plan/ENEMIES-lords.md l.86 to l.95): `Paint a separate pike row rising, standing and sinking`; the
pikes are `iron props`; two segments, each as wide as the card says, along the gate-to-back axis.
NO APPROVED PICTURE STANDS FOR THE PIKES: t1_look.png is the look, ONE take, to the lead before any sheet of keys.
MY PICK, named with it: not a painted row but ONE CLUMP of pikes as wide as a segment, in four states of rising, which
the laying code plants along a segment at any angle and sorts by depth: a painted row would fit one axis alone.
Image 1 of the take is the approved picture of Vane (references/approved/, the blob of HEAD written to a scratch
file, sha256 60df8fc1a135d251d52ec361e98c67c2b45d89a41497c8b36cc512fc1cf0c6eb; no copy of it is kept here), for the
style alone.
A prompt already in prompts.json is NOT written again.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = 'gpt_image_2_6_flare'
WHOLE, TAKES = {}, {}

TAKES['t1_look.png'] = 'references/approved/Dusk Knight - Approved - EN6 - Borderland Keep lord Castellan Vane three phases - 1672x941.png'
WHOLE['t1_look.png'] = (
    "Image 1 is a style reference only: a knight in battered blue steel and brass, painted as a hand-painted medieval fantasy game sprite with a dark outline, chunky "
    "painterly brush texture and soft top-left light. Do not draw the knight. Match that style exactly.\n\n"
    "Draw one wide sprite sheet on a fully transparent background holding exactly four figures in one horizontal row, evenly spaced, with wide clear empty space between "
    "them and a wide empty margin at both edges. Each figure is the SAME small clump of FIVE IRON PIKES that rise straight up out of a stone-paved yard: plain black-grey "
    "wrought-iron war pikes, each a thick square iron shaft ending in a long narrow leaf-shaped iron spearhead with a pale worn edge, dark, pitted and old, with a few "
    "rust-brown flecks. The five stand close together in a short staggered row, three in front and two behind in the gaps, all perfectly upright and parallel, their "
    "tips at slightly different heights. Seen in a three-quarter side view from a little above, like the knight. At the foot of the clump, where the shafts come out of "
    "the ground, there is ONLY a low ragged collar of small broken grey flagstone chips and dark grit around each shaft, no wider than the clump itself.\n\n"
    "The four figures show the clump RISING, left to right, all at exactly the same scale and with their feet on one same invisible horizontal line:\n"
    "1. Breaching: only the five spearheads' tips stick up out of the collar of broken stone, each no taller than the collar is wide.\n"
    "2. Half risen: the whole spearheads and a short length of shaft are out; the clump is half as tall as in figure 4.\n"
    "3. Nearly up: the clump is three quarters as tall as in figure 4.\n"
    "4. Standing: the pikes are fully risen, a tall thin fence of iron about three times as tall as the clump is wide, and locked: one flat iron bar runs level across "
    "all five shafts at one third of their height, riveted to each.\n\n"
    "The spearheads and shafts are painted exactly alike in all four figures: only the height out of the ground changes. Nothing is cut off by the picture's edge.\n\n"
    "Fully transparent background. No ground, no floor, no paving slab beyond the small collar of chips, no cast shadow, no dust cloud, no sparks, no motion lines, no "
    "glow, no magic, no blood, no banner, no flag, no knight, no hands, no text, no letters, no numbers, no labels, no frames, no borders.\n\n"
    "COLOUR RULE: no magenta, pink, rose or crimson anywhere; the iron is black-grey with pale worn edges, the rust is brown.")


# THE BAND (the lead, Dec 5, 2026, 8:29 AM MT: yes, ONE take: `a flat band of broken paving as wide as the footprint under the pikes, the plan's own
# words (stone seams part, tips break through); it must not read as a danger mark (no red, no line of a mark)`). The solid is far wider than the clump's
# collar of chips, so a rider is stopped short of the paint; the band is the ground he is stopped by. Image 1 is the pike take itself, for its stone.
TAKES['t1_band.png'] = 'original/t1_look.png'
WHOLE['t1_band.png'] = (
    "Image 1 is a style reference: clumps of iron pikes breaking up out of stone paving, painted as a hand-painted medieval fantasy game sprite with a dark outline, "
    "chunky painterly brush texture and soft top-left light. Look only at the broken grey flagstone chips at the foot of the pikes: that stone, that style. Do not draw "
    "any pike.\n\n"
    "Draw ONE thing on a fully transparent background: a long flat BAND OF BROKEN FLAGSTONE PAVING, a ground decal for a top-down game, seen from straight above. It lies "
    "level across the middle of the picture as one straight horizontal strip that RUNS OFF THE LEFT EDGE AND OFF THE RIGHT EDGE of the picture, and it is about four "
    "tenths of the picture's height from its upper edge to its lower edge; above it and below it the picture is empty and transparent.\n\n"
    "The band is old stone paving that something has just burst through from below, all along its length: square and oblong flagstones cracked right through, slabs "
    "split into two or three pieces and heaved a little out of level, the seams between the stones parted into dark open gaps of earth, corners broken off, small chips "
    "and grit strewn in the gaps. Most pieces are as broad as a tenth of the band's breadth to a quarter of it; no slab is whole. Weathered grey and grey-brown stone "
    "with pale worn edges and dark seams, the same stone as the chips of image 1.\n\n"
    "IT IS EVEN ALONG ITS WHOLE LENGTH: the same breadth, the same closeness of broken stone and the same light everywhere from the left edge to the right edge, no "
    "hole, no heap, no crater, no middle and no end, and no row of stones that repeats: a stretch cut from anywhere along it looks like any other.\n\n"
    "ITS UPPER AND LOWER EDGES ARE RAGGED, not ruled: broken slab ends stick out, pieces lie a little apart, and the last chips thin out to nothing; there is no straight "
    "border, no kerb and no line along the band.\n\n"
    "It is FLAT GROUND: nothing stands up from it, nothing casts a long shadow, no piece is taller than a thumb's breadth of lift.\n\n"
    "No pikes, no iron, no spikes, no holes with something in them, no grass, no soil beyond the dark seams, no whole paving around the band, no cast shadow outside the "
    "band, no dust cloud, no sparks, no glow, no magic, no blood, no text, no letters, no numbers, no labels, no frames, no borders, no outline drawn round the band.\n\n"
    "COLOUR RULE: no red, no orange, no magenta, pink, rose or crimson anywhere, and nothing bright: grey and grey-brown stone and dark earth alone.")


def main():
    path = os.path.join(HERE, 'original', 'prompts.json')
    have = json.load(open(path)) if os.path.exists(path) else {}
    for name, text in WHOLE.items():
        if name in have:
            if have[name]['prompt'] != text:
                print(f'{name}: its take keeps the words that made it (make-prompts.py differs now)')
            continue
        have[name] = {'prompt': text, 'passedIn': TAKES[name], 'model': MODEL}
        print('written', name, len(text), 'chars')
    json.dump(have, open(path, 'w'), indent=1)


if __name__ == '__main__':
    main()
