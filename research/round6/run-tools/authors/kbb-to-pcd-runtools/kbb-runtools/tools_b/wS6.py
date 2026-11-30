"""Border retakes t2 (one generator call each) on the desk's border-MAD fault, root ruling 'YES to the join' (AT172-1 m2a joined by code if m1's body stays out of the border band; AT173-1 m2a and AT172-2 m3 plain retakes, since m1's lanes/bolts reach the border band)."""
import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from wS3_lib import job, END
HEAD = "A frame of a boss attack strip for a 2D top-down action video game: {}. Wide 16:9 picture, the game's camera seen slightly from above."
KEEPF = "keep its camera, zoom, framing and whole ground exactly, pixel for pixel to all four edges of the picture: the Dawnreach Terrace marble floor with its gold inlay circles and stars, the balustrade, fountains, planters and gold trees at the edges, all in exactly the same places, nothing moved, cropped, zoomed or redrawn"
A = "\n\n".join([HEAD.format("Gold-Seam Titan, stronger form, Twin Charge, a new moment between moment 2 and moment 3 (the second run's strike)"),
 "IMAGE 1 is moment 1 of this strip, for the floor and camera: " + KEEPF + ". IMAGE 1's painted lane and the Titan standing in it are NOT in this moment: that floor is bare marble. IMAGE 2 is moment 2 and IMAGE 3 is moment 3, for the run's path. IMAGE 4 is the Titan's body design (cracked gold halo, twin broken Corinthian columns), for its parts and colours only.",
 "THE MOMENT, between IMAGE 2 and IMAGE 3: the Titan charges down and to the left across the middle of the floor, on the way from IMAGE 2's place toward IMAGE 3's bottom-left slide, body low and leaning into the run, both broken Corinthian capitals driven forward ahead of him like rams, stone dust and small gold sparks bursting from the seams, his shadow under him. The floor is bare marble: no lane is painted.",
 END])
B = "\n\n".join([HEAD.format("Seraph of the Long Watch, stronger form, Cross Swoop, a new moment between moment 2 and moment 3 (the second dive)"),
 "IMAGE 1 is moment 1 of this strip, for the floor and camera: " + KEEPF + ". IMAGE 1's two painted lanes are NOT in this moment: that floor is bare marble. IMAGE 2 and IMAGE 3 are moments 2 and 3, for the Seraph's places. IMAGE 4 is the Seraph's body design (eight iron-feather wings, gold-lit blindfolded halo, the cracked marble statue head it carries), for its parts and colours only.",
 "THE MOMENT, between IMAGE 2 and IMAGE 3: the Seraph dives low from left to right (west to east) across the middle of the floor along the horizontal centre line, heading for IMAGE 3's perch at the right, all eight iron-feather wings swept back behind it, its blindfolded halo blazing gold, the cracked marble statue head clutched to its chest. Its shadow lies on the floor beneath it. The floor is bare marble: no lanes, no chevrons are painted.",
 END])
C = "\n\n".join([HEAD.format("Arbiter of Rays, stronger form, Bolt Wall, moment 3 (0.9 s, the open recovery)"),
 "IMAGE 1 is moment 1 of this strip: " + KEEPF + ", and the Arbiter's place. IMAGE 1's fan of painted bolt lines is NOT in this moment: that floor is bare marble. IMAGE 2 is the Arbiter's body design: the two notched sun-disc halos, the sun-disc sceptre, the robes.",
 "THE MOMENT, 3: the open recovery after the bolts: he sways back, the sun-disc sceptre droops low, still held in the SAME hand as in IMAGE 1 and IMAGE 2 (his far hand, on the picture's left side of his body); his near hand is empty. Behind his head are TWO notched sun-disc halos NESTED ONE INSIDE THE OTHER: a small inner ring sitting inside a larger outer ring, both with exactly the same centre, the centre point directly behind his head, like two concentric circles on a target; never two rings side by side or overlapping off-centre. Their glow is dimmed and slowing. No bolts, no rays, no lines fly from the sceptre.",
 END])
J = [job("AT172-1_m2a", 2, A, ["r5:AT82-1_m1", "r5:AT82-1_m2", "r5:AT82-1_m3", "r6:EN128-1_t1"], "16:9"),
     job("AT173-1_m2a", 2, B, ["r5:AT83-1_m1", "r5:AT83-1_m2", "r5:AT83-1_m3", "r5:EN77-1"], "16:9"),
     job("AT172-2_m3", 2, C, ["r5:AT82-2_m1", "r6:EN128-2_t2"], "16:9")]
json.dump(J, open("/home/user/workspace/r6/jobs/wS6.json", "w"), indent=1); print(len(J))
