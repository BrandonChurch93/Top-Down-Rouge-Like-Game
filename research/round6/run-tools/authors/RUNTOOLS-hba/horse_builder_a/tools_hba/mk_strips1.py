#!/usr/bin/env python3
"""horse_builder_a, Round 6: the drawn moments of the strips that wait for nothing. Writes prompts and r6/jobs/strips1.json, strips2.json."""
import json
W = "/home/user/workspace/"; R = W + "r6/refs/r5c/"; C3 = W + "r5/refs/cut3/"
LA = {k: W + f"r3/refs/{k}_pick.jpg" for k in ("LA2", "LA4", "LA5")}
LA["LA7"] = W + "game/references/drafts/round-4/clean/Rouge lite Game - Round 4 LA7 - Clean - 1672x941.png"
END = ("No text, no letters, no numbers, no interface, no health bars, no border, no frame. "
       "Nothing in the picture is magenta, crimson, pink or rose except where a danger mark is named above.")
def hold(what, who, feet="He stands on the same spot of ground as in image 1."):
    return (f"HOLD STILL (image 1): image 1 is {what}. Keep the camera, the framing and the whole ground exactly as in image 1: every stone, tuft, crack, "
            f"ruin and shadow of the floor in the same place, the same light. The {who} is the same body as in image 1: the same design, colours and parts, "
            f"exactly the same size in the picture. {feet} Only the pose change below differs.")
def body(n, who): return f"BODY (image {n}): image {n} is the {who}'s design, given only so that its parts and colours stay exactly the same. Ignore its grey background, its pose and its size."
def other(n, what): return f"ALSO (image {n}): image {n} is {what}; given only for the body, its size and place. The camera, ground and size are the same as in image 1."
def floor(n, la): return f"FLOOR (image {n}): image {n} is the floor of this land ({la}), given only for the paint of the ground; the ground of image 1 stays exactly as it is."
jobs = {1: [], 2: []}
def job(f, pic, images, parts):
    pf = f"r6/prompts/{pic}_t1.txt"; open(W + pf, "w").write("\n\n".join(parts).strip() + "\n")
    jobs[f].append({"pic": pic, "take": 1, "prompt_file": pf, "filename": f"r6/gen/{pic}_t1", "aspect_ratio": "16:9", "images": images, "background": "opaque"})
def head(n, who, what): return f"Edit image 1 to show {what} of this {who}'s attack (moment {n}). Wide 16:9 picture."

# ---- AT97-3 m4 (AT5-3) Bramble Pod, Split
job(1, "AT97-3_m4", [R + "AT5-3/m3.jpg", C3 + "EN13-1.png"], [
 head(4, "enemy", "the next moment"),
 hold("moment 3 of this attack, the moment just before", "Bramble Pod (a big spiked chestnut husk on four thick root legs)", "It sits on the same spot of ground, the same size, as in image 1."),
 body(2, "Bramble Pod"),
 "THE POD, moment 4 (Split, strike S1): the chestnut husk is collapsing: its spiked shell sags and starts to split open along its seams. ALL FOUR thick root legs are still attached and visible, splayed out on the ground round it, exactly as in image 1 and image 2. The pod is not round and legless: its four root legs show clearly.",
 "THE CHILDREN: at each of the three small dashed rings of image 1 (the same three places on the ground, round the pod), the dashed ring is gone and in its place is a small patch of low dark shadow on the ground, and from each shadow the tips of one small Briarling are just breaking out: two small glinting amber eyes and a few small brown leaf and root tips rising out of the shadow. Only the tips show, not whole creatures. Three Briarlings, one at each of the three places. Nothing touches the picture's edges.",
 END])
# ---- AT98-1 m3, m8 (AT6-2) Coven Hexer elite
job(1, "AT98-1_m3", [R + "AT6-2/m2.jpg", R + "EN43-2/m1.png"], [
 head(3, "elite enemy", "the next moment"),
 hold("moment 2 of this attack, the moment just before", "Coven Hexer (antlered skull mask, shaggy straw-gold robes, a wooden staff ending in a ring)"),
 body(2, "elite Coven Hexer") + " The thin gold edge round his body in image 1 stays as it is.",
 "THE POSE, moment 3 (W3, the peaked hold of the tell): he holds the summoning pose at its peak, rising tall, the ring-staff raised up high in his front hand. The WHOLE staff and its ring stay well inside the picture: the top of the ring is clearly below the top edge of the picture, with a clear margin of floor above it. Raise it high but not out of frame; if needed, lean the staff a little so the ring stays low enough.",
 "THE GROUND: the same three pale circles as in image 1, on the same three places on the ground, a little brighter at this peak. No other marks.",
 END])
job(1, "AT98-1_m8", [R + "AT6-2/m7.jpg", R + "EN43-2/m1.png", C3 + "EN12-1.png"], [
 head(8, "elite enemy", "the next moment"),
 hold("moment 7 of this attack, the moment just before", "Coven Hexer"),
 body(2, "elite Coven Hexer") + " The thin gold edge round his body in image 1 stays as it is.",
 body(3, "Briar Thrall"),
 "THE POSE, moment 8 (strike S4): he KEEPS the ring-staff in his FRONT hand exactly as in image 1: the staff held out in front of him on his front, right side of the picture, the ring forward. It does not change hands and does not go behind his back. His rear arm is held back steady at his side. The staff is in the same hand and on the same side of his body as in image 1.",
 "THE THRALLS: all three Briar Thralls of image 1 are now fully unfolded and standing upright on their three places, each a whole standing figure like image 3. Same three places as in image 1.",
 END])
# ---- AT100-1 m5, m8 (AT8-1) Giant Boar Raider
job(1, "AT100-1_m5", [R + "AT8-1/m4.jpg", R + "AT8-1/m6.jpg", C3 + "EN3-3.png"], [
 head(5, "giant enemy", "the next moment"),
 hold("moment 4 of this attack (strike S1, the low cut)", "Giant Boar Raider", "His two feet stay planted on the same spot of ground as in image 1."),
 other(2, "moment 6, the settle after this moment"),
 body(3, "Giant Boar Raider"),
 "THE MARK: the same pink Cone as in image 1, the same outline in the same place on the ground, still lit. Its shape, size and place do not change.",
 "THE POSE, moment 5 (strike S2): the cleaver has swung on past the low cut of image 1 and carried ACROSS his body: his cleaver arm is across his chest and belly, and the cleaver blade is out past his FAR side, by his shield-side shoulder and hip, held at chest-to-hip height. The blade is well below the top of his head and is not behind his head. It is not raised: this is the end of a cross-body swing, between the low cut of image 1 and the settle of image 2. The shield stays on its arm.",
 END])
job(1, "AT100-1_m8", [R + "AT8-1/m9.jpg", R + "AT8-1/m6.jpg", C3 + "EN3-3.png"], [
 "Edit image 1 to show the moment just before it in this giant enemy's recovery (moment 8, recovery 2, the step forward). Wide 16:9 picture.",
 hold("moment 9 of this attack, the moment just after this one", "Giant Boar Raider", "He stands on the same spot of ground as in image 1, mid-step."),
 other(2, "moment 6, an earlier moment of the recovery with the cleaver low"),
 body(3, "Giant Boar Raider"),
 "THE GROUND: no danger mark; the ground is plain, as in image 1.",
 "THE POSE, moment 8 (recovery 2, step forward): he takes a step forward: his front foot is set forward on the ground, weight shifting onto it. The cleaver is carried LOW at his side, blade down near his knee or hip, as in images 1 and 2. The cleaver is not raised: no part of it is above his shoulders or behind his head. The shield stays on its arm in front of him.",
 END])
# ---- AT100-4 m8 (AT8-4) Giant Gargoyle Hound
job(1, "AT100-4_m8", [R + "AT8-4/m7_t2.jpg", R + "AT8-4/m9.jpg", C3 + "EN3-4.png"], [
 head(8, "giant enemy", "the next moment"),
 hold("moment 7 of this attack: the hound has landed at the bottom of the upright third lane", "Giant Gargoyle Hound", "It is the same size as in image 1."),
 other(2, "moment 9, the moment after this one: the hound arrived at the top end, near the ruins"),
 body(3, "Giant Gargoyle Hound"),
 "THE MARK: the same narrow upright pink lane as in image 1, in exactly the same place, the same length and width, running straight up from its bottom end. It does not turn and does not move.",
 "THE POSE, moment 8 (third lunge, travel): the hound is ON the lane, about halfway up it, leaping along it: body stretched out in mid-leap along the lane, travelling up the picture toward its top end, forelegs reaching up the lane and hind legs pushing off behind, wings tucked. The middle of the hound's body is over the middle of the lane, halfway between where it is in image 1 and where it is in image 2. It is not beside the lane and not level across it.",
 END])
# ---- AT101-1 m3 (AT9-1) Giant Battering Rammer
job(1, "AT101-1_m3", [R + "AT9-1/m1.jpg", R + "AT9-1/m4.jpg", C3 + "EN3-5.png"], [
 head(3, "giant enemy", "a later moment of the tell"),
 hold("moment 1 of this attack", "Giant Battering Rammer", "He stands on the same spot of ground as in image 1."),
 other(2, "moment 4, the moment after this one"),
 body(3, "Giant Battering Rammer"),
 "THE MARK: the same pink lane as in image 1, the same outline in the same place on the ground, ahead of him. Its shape, size and place do not change.",
 "THE POSE, moment 3 (the held tell, foot scrape): the log ram is LEVELLED UNDER HIS ARM, the same arm as in image 1, its iron cap forward in front of his chest pointing straight down the lane, as in images 1 and 2. His head is lowered behind it. His back foot scrapes the ground with a small kick of dust behind it. The ram is not on his back or his shoulder.",
 END])
# ---- AT102-2 m4 (AT10-2) Siege-Breaker Ogre
job(1, "AT102-2_m4", [R + "AT10-2/m3.jpg", R + "AT10-2/m5.jpg", C3 + "EN4-1.png"], [
 head(4, "boss", "the next moment"),
 hold("moment 3 of this attack, the wind-up, with his right foot lifted", "Siege-Breaker Ogre", "His left foot stays planted on the same spot as in image 1."),
 other(2, "moment 5, the moment after this one"),
 body(3, "Siege-Breaker Ogre"),
 "THE MARK: the wide pink band of image 1 has fired and gone. Left on the ground: only a narrow bright pink-crimson ring along the INNER edge of where the band was (the same inner edge, round him), and a faint thin pale line along the outer edge where the band ended. Nothing else.",
 "THE POSE, moment 4 (the strike, the stomp): his RIGHT foot has come down and is planted FLAT on the ground, both boots on the ground at the same level, the right knee bent over the right foot, his weight driven down into it. Dust bursts out from under that right foot. The right foot is not lifted.",
 END])
# ---- AT102-3 m3, m4 (AT10-5) Ogre stronger form
for k, pose, sweep in ((3, "THE POSE, moment 3 (tell, first scrape): he keeps the maul LEVELLED FORWARD at waist height like a battering ram, exactly as in image 1: both hands on the haft at his waist, the front head of the maul pointing straight down the lane, both maul heads below his chin. His back boot scrapes the ground with a puff of dust behind it. The maul is not lifted to his shoulder.",
                        "THE MARK: the same pink lane as in image 1, in the same place on the ground; its bright sweep band is now about two thirds of the way along the lane, with two small pale chevrons a little behind it."),
                       (4, "THE POSE, moment 4 (tell, second scrape): his body is coiled LOW, knees deeply bent, shoulders down, ready to charge; the maul is still LEVELLED FORWARD at waist height as in image 1, the front head pointing straight down the lane, both maul heads below his chin. A second scrape of his back boot kicks up dust. The maul is not across his shoulders and not raised.",
                        "THE MARK: the same pink lane as in image 1, in the same place on the ground; its bright sweep band is now near the far end of the lane.")):
    job(1, f"AT102-3_m{k}", [R + "AT10-5/m2.jpg", R + "AT10-5/m5.jpg", C3 + "EN9-1.png"], [
     head(k, "boss", "a later moment of the tell"),
     hold("moment 2 of this attack", "Siege-Breaker Ogre (stronger form)", "He stands on the same spot of ground as in image 1."),
     other(2, "moment 5, the charge that follows"),
     body(3, "Siege-Breaker Ogre (stronger form)"), sweep, pose, END])
# ---- AT103-1 m4, m6, m8 (AT11-2) Brigand Quarrelmaster
LINES = {4: "THE LINES: three straight pink Bolt lines leave the bow's mouth and run to the right edge of the picture. Each line is a narrow straight band with PARALLEL sides, the same width all the way along (about as wide as his hand), not a widening wedge. The upper line rises gently to the right edge at about a third of the way down the picture, with one bolt flying on it near the right edge; the middle line runs level to the right edge; the lower line falls gently to the right edge at a little below the middle of the picture.",
         6: "THE LINES: two straight pink Bolt lines leave the bow's mouth and run to the right edge of the picture, each a narrow straight band with PARALLEL sides, the same width all the way along (about as wide as his hand), not a widening wedge. One runs level to the right edge, with one bolt flying on it about four fifths of the way across; the other falls gently to the right edge at a little below the middle of the picture.",
         8: "THE LINES: one straight pink Bolt line leaves the bow's mouth and runs to the right edge of the picture, falling gently to reach the edge at about two thirds of the way down; a narrow straight band with PARALLEL sides, the same width all the way along (about as wide as his hand), not a widening wedge. One bolt flies on it near the right edge."}
for k in (4, 6, 8):
    job(1 if k == 4 else 2, f"AT103-1_m{k}", [R + "AT11-2/m2.jpg", R + "AT11-1/m4.jpg", C3 + "EN4-2.png"], [
     head(k, "boss", "a later moment"),
     hold("moment 2 of this attack", "Brigand Quarrelmaster", "He stands on the same spot of ground as in image 1, BOTH boots planted flat on the ground."),
     "RECOIL (image 2): image 2 is another attack of the same body, given only for how the bow recoils as a bolt leaves it: the bow jumps up a little in his hands, his feet stay down.",
     body(3, "Brigand Quarrelmaster"), LINES[k],
     f"THE POSE, moment {k} (a release): one bolt has just left the bow; the bow kicks up a little in his hands with the recoil, as in image 2. BOTH of his boots stay planted flat on the ground at the same level, as in image 1; neither leg is lifted, kicked or thrown forward. His stance and aim are as in image 1.",
     END])
# ---- AT114-1 m3 (AT22-3) Dune Scorpion
job(2, "AT114-1_m3", [R + "AT22-3/m2.jpg", C3 + "EN17-1.png", LA["LA4"]], [
 head(3, "enemy", "the next moment"),
 hold("moment 2 of this attack: the scorpion's Ram has just stopped", "Dune Scorpion", "It stands on exactly the same spot of ground as in image 1, its claws where image 1 has them: it does not move back."),
 body(2, "Dune Scorpion"), floor(3, "LA4"),
 "THE MOMENT, moment 3 (the body at its stop, recovery): the scorpion stays exactly where it stopped in image 1, at rest after the Ram: plates, claws and raised tail as in image 1, legs settled. The dust trail behind it has settled down to a faint low haze on the sand. No bracket, no mark, no outline on the ground anywhere.",
 END])
# ---- AT114-3 m3 (AT22-5) Rime Javelineer
job(2, "AT114-3_m3", [R + "AT22-5/m2.jpg", C3 + "EN18-4.png", LA["LA5"]], [
 head(3, "enemy", "the next moment"),
 hold("moment 2 of this attack: he has just thrown his javelin, which has stopped on the snow", "Rime Javelineer", "He stands on the same spot of ground as in image 1."),
 body(2, "Rime Javelineer"), floor(3, "LA5"),
 "THE BODY, moment 3 (recovery): the same body and pose as in image 1: the throwing arm still forward after the throw, BOTH HANDS EMPTY, no javelin in either hand, nothing raised behind his shoulder. Furs, headband and stance as in image 1.",
 "THE ICE: the spent javelin lies on the snow exactly where it stopped in image 1, and at its tip a burst of pale blue-white ice shards breaks out of the snow, a small crystal burst with a few shards flying, all in cool white and pale blue. No pink line, no mark, no lines on the ground.",
 END])
# ---- AT115-1 m5 (AT23-5) Will-o'-Wisp
job(2, "AT115-1_m5", [R + "AT23-5/m4.jpg", R + "EN30-4/m1.png", LA["LA7"]], [
 head(5, "enemy", "the next moment"),
 hold("moment 4 of this attack: the wisp has stepped to its copy's place", "Will-o'-Wisp (a floating iron lantern with a pale-gold core and indigo tatters)", "It floats at exactly the same place in the picture as in image 1."),
 body(2, "Will-o'-Wisp"), floor(3, "LA7"),
 "THE MOMENT, moment 5 (recovery): the lantern hangs at rest at the SAME place as in image 1, its core glowing a soft pale gold, its indigo tatters drifting down. It does not move back to the lower place it came from. No mark, no line, no outline, no streaks: the pink line and the gold sparks of image 1 are gone.",
 END])
# ---- AT115-2 m5 (AT23-6) Glamour Changeling
job(2, "AT115-2_m5", [R + "AT23-6/m3.jpg", R + "AT23-6/m4.jpg", R + "EN31-1/m1_t2.png", LA["LA7"]], [
 "Edit image 1 to show this enemy's recovery (moment 5). Wide 16:9 picture.",
 hold("moment 3 of this attack: the Changeling has stepped to its copy's place at the upper left", "Glamour Changeling", "Its feet stay on exactly the same spot of ground as in image 1."),
 other(2, "moment 4, the moment before this one"),
 body(3, "Glamour Changeling"), floor(4, "LA7"),
 "THE MOMENT, moment 5 (recovery): the Changeling stands UPRIGHT at the same place as in image 1, at the upper left behind where the pink box was, feet on the same spot, its tatters settling. The bronze hand mirror is in the same hand as in image 1. It does not go back to the middle of the picture. No mark, no box, no outline and no glow on the ground: the pink box is gone.",
 END])
# ---- AT116-1 m2, m3 (AT25-1) Alpha Dire Wolf
job(2, "AT116-1_m2", [R + "AT25-1/m1.jpg", C3 + "EN22-1.png", LA["LA2"]], [
 head(2, "elite enemy", "the strike"),
 hold("moment 1 of this attack: the wolf crouches at the lower left at the start of a long pink lane that runs up and to the right", "Alpha Dire Wolf", "He has lunged along the lane to its far end."),
 body(2, "Alpha Dire Wolf"), floor(3, "LA2"),
 "THE MARK: the same lane as in image 1, in exactly the same place, the same direction (up and to the right), the same length and width, now faded: only a faint see-through pink wash and a thin faint edge, and no chevrons.",
 "THE POSE, moment 2 (strike): the wolf has lunged the full length of the lane and BRAKES at its FAR end (the upper right end): his forepaws are planted at that far tip of the lane, claws digging in, a spray of dirt kicked up in front of them. He FACES ALONG THE LANE, up and to the right, the same way the lane runs, his body lying along the lane behind his forepaws. Briar coils, yellow blossom and the broken chain on his hind leg as in image 1.",
 END])
job(2, "AT116-1_m3", [R + "AT25-1/m1.jpg", C3 + "EN22-1.png", LA["LA2"]], [
 head(3, "elite enemy", "the recovery"),
 hold("moment 1 of this attack: the wolf crouches at the lower left at the start of a long pink lane that runs up and to the right", "Alpha Dire Wolf", "He is now at the far (upper right) end of that lane."),
 body(2, "Alpha Dire Wolf"), floor(3, "LA2"),
 "THE MOMENT, moment 3 (recovery): the wolf stands where his lunge ended, at the FAR (upper right) end of where the lane of image 1 was, his forepaws on that far tip, facing up and to the right along the lane's direction, paws splayed wide, head low, panting. The lane is GONE: no pink on the ground. Under him, on the ground at that stop, is one patch of amber-gold roots and briar breaking out of the soil, about two thirds as wide as his body is long, spread under his body and paws. Briar coils, yellow blossom and the broken chain on his hind leg as in image 1.",
 END])
# ---- AT116-3 m1 (AT25-3) Elder Briar Witch
job(2, "AT116-3_m1", [R + "AT25-3/m2.jpg", C3 + "EN22-2.png", LA["LA2"]], [
 "Edit image 1 to show the moment before it in this elite enemy's attack (moment 1, the tell). Wide 16:9 picture.",
 hold("moment 2 of this attack: two bolts fly along two lines that cross, to the right of her", "Elder Briar Witch", "She stands on the same spot of ground as in image 1, facing right."),
 body(2, "Elder Briar Witch"), floor(3, "LA2"),
 "THE POSE, moment 1 (tell): she spreads her two wands to full shoulder span ACROSS her facing: one arm reaches up the picture (to her left, away from the viewer) and one reaches down the picture (to her right, toward the viewer), each wand held out about an arm's length from her torso, so one crimson wand stone is above her body and one below it in the picture. Branch crown, pale hair, bramble skirt and the two crimson wand stones as in image 1.",
 "THE LINES: two straight thin pink Bolt lines, one from EACH wand stone. The line from the upper stone runs down and to the right; the line from the lower stone runs up and to the right; they cross at exactly the place where the two bolts cross in image 1, and go on past it to about the same length as the lines in image 1. Each line starts at its own stone; no line starts on bare ground. No bolts on the lines yet.",
 END])
# ---- AT118-2 m3 (AT27-2) Frost Giant Jarl
job(2, "AT118-2_m3", [R + "AT27-2/m1.jpg", C3 + "EN25-1.png"], [
 "Edit image 1 to show this elite enemy's recovery (moment 3, R1). Wide 16:9 picture.",
 hold("moment 1 of this attack", "Frost Giant Jarl", "He stands on the same spot of ground as in image 1."),
 body(2, "Frost Giant Jarl"),
 "THE GROUND: no danger mark; the pink cone of image 1 is gone and the snow is plain, with the banner where it is.",
 "THE POSE, moment 3 (R1, recovery): the weight of the battleaxe pulls him off balance: his right shoulder is dragged LOW, the axe hanging down in his hands with the axe HEAD at or below his hip, near the snow, below his belt. His rear boot is set back, catching the stagger. The axe is not raised and not over his shoulder or head: this is a recovery, not a wind-up.",
 END])
# ---- AT120-2 m3 (AT29-2) Judicator of the Gate
job(2, "AT120-2_m3", [R + "AT29-2/m2.jpg", R + "EN38-1/m1.png"], [
 "Edit image 1 to show this elite enemy's recovery (moment 3, R1). Wide 16:9 picture.",
 hold("moment 2 of this attack: he has driven his halberd into the marble", "Judicator of the Gate", "His feet stay on exactly the same spot of the terrace as in image 1."),
 body(2, "Judicator of the Gate"),
 "THE GROUND: no cross mark: the pink cross and its sparks of image 1 are gone; the marble is plain, with a small web of cracks where the halberd's prongs are wedged.",
 "THE POSE, moment 3 (R1, the open recovery): BOTH gauntlets grip the halberd shaft, which stands down into the floor in front of him: its twin prongs are still wedged in the cracked marble at his feet, the shaft leaning toward him. His shield has dropped LOW at his left hip, its top edge below his belt. His chest is open, unguarded. The halberd is not lifted.",
 END])
# ---- AT147-2 m1, m2 (AT57-2) Pharaoh of Dust
for k, t, pose in ((1, "0.00 s", "THE POSE, moment 1 (0.00 s, the start): the two stone pillars float UPRIGHT, standing straight up and down, one on each side of his crown, SEPARATE with a clear gap between them and between each pillar and his head; they do not touch. The sand vortex under him is wide and loose."),
                   (2, "0.85 s", "THE POSE, moment 2 (0.85 s): the two stone pillars have leaned in over his crown: their upper caps TOUCH above his head and they tip together, forming a peak, their lower ends apart. The sand vortex under him has narrowed into a tight funnel.")):
    job(2, f"AT147-2_m{k}", [R + "AT57-2/m3.jpg", C3 + "EN24-4.png", R + "EN61-1/m1.png"], [
     f"Edit image 1 to show an earlier moment of this lord's phase change (moment {k}, {t}). Wide 16:9 picture.",
     hold("moment 3 of this phase change, the end of it", "Pharaoh of Dust", "He hovers over the same spot of ground as in image 1."),
     body(2, "Pharaoh of Dust") + " Image 2 also shows his two stone pillars standing upright beside him.",
     body(3, "Pharaoh of Dust") + " Image 3 also shows his two stone pillars canted.",
     pose, "The faint gold swirls round him as in image 1. No mark on the ground.", END])
# ---- AT147-3 m2 (AT57-3)
job(2, "AT147-3_m2", [R + "AT57-3/m1.jpg", R + "EN61-1/m1.png", R + "EN61-2/m1.png"], [
 "Edit image 1 to show the next moment of this lord's second phase change (moment 2, 0.85 s). Wide 16:9 picture.",
 hold("moment 1 of this phase change", "Pharaoh of Dust", "He hovers over the same spot of ground as in image 1."),
 body(2, "Pharaoh of Dust") + " Image 2 shows his two stone pillars canted.",
 body(3, "Pharaoh of Dust") + " Image 3 shows his two stone pillars both level, the end pose (which comes only later).",
 "THE POSE, moment 2 (0.85 s, midway): the pillars are not a matched pair yet. The pillar on one side has come LEVEL, lying horizontal beside his mask at mask height. The pillar on the other side is still TURNING: tilted at about 45 degrees, partway between upright and level, swinging across at the height of his mask. Only one pillar is level.",
 "THE GROUND: no gold lines and no axes on the floor yet; the floor is plain sand and stone as in image 1.",
 END])
# ---- AT174-3 m15 (AT84-3) Powder-Badger death
job(2, "AT174-3_m15", [R + "AT84-3/m14.jpg", R + "AT84-3/m5.jpg", C3 + "EN4-3.png"], [
 "Edit image 1 to show the last moment of this enemy's death (moment 15, death 4, the 1.0 s fade). Wide 16:9 picture.",
 "HOLD STILL (image 1): image 1 is moment 14, the moment just before: the Powder-Badger slumped on the ground beside his kegs. Keep the camera, the framing and the whole ground exactly as in image 1: every stone, tuft, ruin, path and shadow of the grass floor in the same place, the same light.",
 "FLOOR (image 2): image 2 is moment 5 of the same strip; its open grass floor is the same floor, given only so that the ground stays exactly as it is.",
 body(3, "Powder-Badger") + " Here he is gone; image 3 shows only what his gear is made of.",
 "THE MOMENT, moment 15 (the fade): the badger has vanished. Where he lay, all that is left is low on the ground: a short fading spray of dark brownish-red, a puff of black powder smoke thinning out, and crumbling wood splinters and a few broken barrel staves and hoops settling FLAT on the grass. Nothing stands upright: no rack, no standing barrel, no standing keg, no body part. Everything left lies flat and broken on the ground and is fading.",
 END])
for f, js in jobs.items(): json.dump(js, open(W + f"r6/jobs/strips{f}.json", "w"), indent=1); print(f, len(js), [j["pic"] for j in js])
