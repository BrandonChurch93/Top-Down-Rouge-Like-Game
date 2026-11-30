"""Round 6 strip pictures by the generator (draw again / add moment / the AT173-2 m1 edit), after the 0750e05 and 8b0fd5d landings."""
import json, sys, os
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import ref, W
END = "No text, no letters, no numbers, no interface, no health bars, no border, no frame. No attack marks, no lanes, rings, cones, tiles or zones painted on the floor: the floor is bare. Nothing in the picture is magenta, pink, rose or crimson. No gore, no blood, no other figures."
LD = "r6/landed/Rouge lite Game - Round 6 "
def job(pic, take, text, imgs, ar):
    paths = [ref(n) for n in imgs]; assert len(paths) <= 5
    pf = f"r6/prompts/{pic}_t{take}.txt"; assert not os.path.exists(f"{W}/{pf}"), pf
    open(f"{W}/{pf}", "w").write(text + "\n")
    return {"pic": pic, "take": take, "prompt_file": pf, "filename": f"r6/gen/{pic}_t{take}", "aspect_ratio": ar, "images": paths, "background": "opaque", "passedIn": imgs}
def S(pic, title, roles, moment, imgs, ar="16:9", extra=()):
    return job(pic, 1, "\n\n".join([f"A frame of a boss attack strip for a 2D top-down action video game: {title}. {'Wide 16:9' if ar == '16:9' else '4:3'} picture, the game's camera seen slightly from above.", roles, moment] + list(extra) + [END]), imgs, ar)
