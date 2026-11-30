"""Round 6 strip picture AT173-2 m2 (draw again), after the m1 join (t2) and EN129-1 take 2 (better take with its fault)."""
import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from wS3_lib import S
J = [S("AT173-2_m2", "Hierarch of the Host, stronger form, Muster Line, moment 2 (the strike)",
  "IMAGE 1 is moment 1 of this strip: keep its camera, zoom, framing and whole ground (the Dawnreach Terrace marble floor with its gold ring inlays, the columns, balustrades, fountains and gold trees) exactly, and the Hierarch's size and place on the floor. IMAGE 2 is the Hierarch's body design (dark navy robes with gold trim, the gilt spiked mace, the astrolabe-ring standard on its long gold shaft), for its parts and colours only.",
  "THE MOMENT, 2: the strike of the Muster Line: the Hierarch stands where he stands in IMAGE 1, at the same size, the gilt spiked mace raised high in his right hand (the hand on the picture's left side of his body, exactly as in IMAGE 1), and with his other arm he thrusts the astrolabe-ring standard straight out to the picture's right, pointing the way the line marches (to the right, east), its rings blazing with gold light. Robes swept by the motion, both feet planted. Every carried thing of IMAGE 1 is there: the mace, the standard with its astrolabe rings, the robes. He is alone: no guards, no soldiers, no pale or see-through figures anywhere.",
  ["r6:AT173-2_m1_t2", "r6:EN129-1_t2"])]
json.dump(J, open("/home/user/workspace/r6/jobs/wS4.json", "w"), indent=1); print(len(J))
