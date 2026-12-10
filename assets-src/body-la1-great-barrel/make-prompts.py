#!/usr/bin/env python3
"""Writes the prompt of the great barrel's sheet (original/prompts.json), whole, as it is passed to the picture tool.

Run: python3 assets-src/body-la1-great-barrel/make-prompts.py
The words of the character are the Powder-Badger's own (assets-src/body-la1-powder-badger/make-prompts.py), with the
load on his back as the approved EN9-3 shows it; the barrel's states are the card's (game-plan/ENEMIES-bosses.md,
card Bo4: "three fuse marks on its rim burn down one after another", "Also to be drawn: the great barrel with its
three fuse states").
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))

WHO = ("Image 1 is the character to draw, the stronger Powder-Badger: a stout, broad, heavy badger who walks upright on two short legs, "
       "hunched forward. He has grizzled grey-brown fur, a black and white striped badger face with a pink-brown nose, small orange-brown "
       "eyes and small white teeth, and he wears a brown riveted leather cap with iron bands, a dark red neckerchief, thick padded brown "
       "leather gauntlets with stitched bands on both forearms, a broad leather belt and harness, a ragged ochre-yellow leather apron that "
       "hangs from the belt to his knees, dark shaggy trousers and heavy brown leather boots. On the belt at his back hip hang a coil of pale "
       "rope and a hooked knife with a curved steel blade. Strapped upright on his back he carries ONE GREAT BARREL, as tall as his whole "
       "back and wider than his shoulders: a big bulging wooden barrel of brown staves bound by three broad riveted grey iron hoops, with one "
       "iron ring handle on its side, and a flat wooden lid from which three short twisted rope fuses stand up in a row, each in a small iron "
       "socket, each with a small orange flame at its tip. In his raised far-side paw he holds a short lit match cord, a stub of twisted rope "
       "with a small orange flame at its tip. Image 2 is the approved style sheet he comes from (he is the right-hand figure): match its "
       "hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same "
       "colours and the same soft top-left light.")

SHEET = ("Draw one wide landscape sprite sheet (16:9) holding exactly 4 figures: the character once, and then his great barrel three times, "
         "in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another "
         "and nothing touches the edge of the sheet. The boots of the character and the base of every barrel rest on the same invisible "
         "horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no smoke, no motion lines, no "
         "speed lines, no sound lines, no glow, no sparks, no explosion, no blood, no text, no letters, no numbers, no labels, no frames, no "
         "borders, no extra characters.")

FIGURES = ("The figures, left to right:\n"
           "1. The exact pose of image 1, copied unchanged (the reference pose): hunched forward in a wide stance, the great barrel upright "
           "on his back with its three lit fuses, the far-side paw holding the lit match cord up in front of his face, the near-side paw "
           "pressed down on the lid of a small keg that stands upright on the ground in front of him.\n"
           "Figures 2 to 4 show THE GREAT BARREL ALONE, set down on the ground, without him: no character, no paw, no arm, no strap, no "
           "harness and no small keg in them. It is exactly the barrel of figure 1 at exactly its size, standing upright on its flat base "
           "on the ground line, seen from the same three-quarter side view as in figure 1, its lid and the three fuse sockets in view, its "
           "iron ring handle on the same side: the same brown staves, the same three broad riveted grey iron hoops, the same lid. The "
           "three barrels are the same barrel drawn three times, identical in shape, size, staves, hoops and handle; only the fuses differ.\n"
           "2. Three fuses burning: all three rope fuses stand up from the lid at their full length, each with a small orange flame at "
           "its tip.\n"
           "3. Two fuses burning: the left fuse has burnt down to nothing but a short blackened charred stub in its socket, with no flame; "
           "the middle fuse and the right fuse still stand, a little shorter than in figure 2, each with a small orange flame at its tip.\n"
           "4. One fuse burning: the left fuse and the middle fuse are both short blackened charred stubs in their sockets, with no "
           "flame; the right fuse alone still burns, short now, less than half its first length, with one small orange flame at its tip.")

GEAR = ("The barrel, in figures 2 to 4: one barrel, one lid, three sockets, three fuses or their stubs, one iron ring handle; nothing else "
        "on it, beside it or under it. A flame is one small orange flame at a fuse's tip, as in image 1, with no smoke. Nothing carries a "
        "mark, a sign or a letter.")

SCALE = ("One scale: the barrel is exactly as tall and exactly as wide in figures 2 to 4 as the barrel on his back in figure 1; it is "
         "never drawn larger or smaller.")

PROMPTS = {'t1_barrel.png': '\n\n'.join([WHO, SHEET, FIGURES, GEAR, SCALE])}

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'original'), exist_ok=True)
    with open(os.path.join(HERE, 'original', 'prompts.json'), 'w', encoding='utf-8', newline=chr(10)) as f:
        json.dump(PROMPTS, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print({k: len(v) for k, v in PROMPTS.items()})
