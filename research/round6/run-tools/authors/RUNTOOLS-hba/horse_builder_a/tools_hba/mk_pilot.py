#!/usr/bin/env python3
"""horse_builder_a, Round 6 pilot: prompts and jobs for the drawn entries of AT93-1, AT93-3, AT93-4.
Writes r6/prompts/<PIC>_t1.txt and r6/jobs/pilot.json. Pass-ins are only what each entry names."""
import json, os
W = "/home/user/workspace/"
R5 = W + "r6/refs/r5c/"
C3 = W + "r5/refs/cut3/"
END = ("No text, no letters, no numbers, no interface, no health bars, no border, no frame. "
       "Nothing in the picture is magenta, crimson, pink or rose except where a danger mark is named above.")

def hold(prev_desc, body_name, what_moves):
    return (f"HOLD STILL (image 1): image 1 is {prev_desc}. Keep the camera, the framing and the whole ground exactly as in image 1: "
            f"every stone, tuft, crack and shadow of the floor in the same place, the same light. The {body_name} is the same body as in image 1: "
            f"the same design, colours and parts, exactly the same size in the picture, standing on the same spot of ground. {what_moves} No other figures.")

def bodyref(n, name):
    return (f"BODY (image {n}): image {n} is the {name}'s design, given only so that its parts and colours stay exactly the same. "
            f"Ignore its grey background, its pose and its size.")

jobs = []
def job(pic, images, text):
    pf = f"r6/prompts/{pic}_t1.txt"
    open(W + pf, "w").write(text.strip() + "\n")
    jobs.append({"pic": pic, "take": 1, "prompt_file": pf, "filename": f"r6/gen/{pic}_t1", "aspect_ratio": "16:9",
                 "images": images, "background": "opaque"})

# ---- AT93-1 m6 (follows AT1-1 m6): Hook S3 follow-through
job("AT93-1_m6", [R5 + "AT1-1/m5.jpg", C3 + "EN1-1.png"], "\n\n".join([
    "Edit image 1 to show the very next moment of this enemy's attack (moment 6, the follow-through). Wide 16:9 picture.",
    hold("moment 5 of this attack, the moment just before", "Boar Raider",
         "His two feet stay planted exactly where they are in image 1. Only his arms, cleaver, shield and upper body change, as below."),
    bodyref(2, "Boar Raider"),
    "THE MARK: the same Cone as in image 1, the same outline in the same place on the ground, now fading: only a faint thin rim and a very faint see-through wash are left, fainter than in image 1. Its shape, size and place do not change.",
    "THE POSE, moment 6 (Strike 3, follow-through): the cleaver swing has finished and carried on across his body. The cleaver is carried LOW: "
    "his cleaver arm has swept across in front of his belly, and the cleaver blade sits at hip height, out past his near hip, well below his shoulders. "
    "His torso is twisted a little with the follow-through, head still facing the Cone. The cleaver is not raised: no part of the cleaver is above his shoulder line or his head. "
    "The shield stays on his other arm, held in close. This is the end of a swing, not a new wind-up.",
    END]))

# ---- AT93-3 m5..m8 (follow AT1-3 m5..m8): the Thrall at rest after the Hook; no ring drawn (the ring is laid by code)
thr = {
    5: ("Live patch", "standing at rest, upright as in image 1, head turned a little toward the right where the root patch was, claws hanging loose and low beside his hips"),
    6: ("Fade 1", "still at rest, upright as in image 1, his weight shifted a little onto his back foot, both claws hanging low beside his hips"),
    7: ("Fade 2", "at rest, upright as in image 1, his front foot lifted a little as he takes one slow walking step in place, claws swinging low beside his hips"),
    8: ("Fade 3", "standing upright again as in image 1, both feet down, shoulders up, head raised, claws lowered beside his hips"),
}
for k, (nm, pose) in thr.items():
    job(f"AT93-3_m{k}", [R5 + "AT1-3/m4.jpg", C3 + "EN12-1.png"], "\n\n".join([
        f"Edit image 1 to show moment {k} of this enemy's attack ({nm}). Wide 16:9 picture.",
        hold("moment 4 of this attack", "Briar Thrall",
             "He stays at rest in the same place; only the small change of pose below differs from image 1."),
        bodyref(2, "Briar Thrall"),
        "THE GROUND: remove the ring of roots from image 1. Where the root ring was, the ground is plain: the same flagstones, moss and dirt as around it, "
        "with no roots, no ring, no circle, no glow and no mark of any kind. (The ring is laid on later by code, so it must not be drawn here.)",
        f"THE POSE, moment {k}: {pose}. His torso is as upright as in image 1, not leaning or crouching forward. "
        "Both claws hang down with the claw tips below his hips; they are not raised, not reaching forward, not spread wide. "
        "He is calm, not lunging and not winding up an attack.",
        END]))

# ---- AT93-4 new strike keys (after m4: m4a heel pushes, m4b top hand slides; after m5: m5a tip hangs low)
vane = "Castellan Vane"
nomark = ("THE GROUND: no danger mark is drawn in this picture. Where image 1 shows the long lane on the ground, the ground is plain: "
          "the same grass and stones as around it, with no lane, no stripe, no arrow and no glow. (The lane is laid on later by code.)")
keep_kit = "His long blue mantle, plumed helm and the blue pennant on the halberd stay the same as in images 1 and 2."
strike = {
    "AT93-4_m4a": ([R5 + "AT1-4/m4.jpg", R5 + "AT1-4/m5.jpg", C3 + "EN6-1.png"], "moment 4 of this attack (W4, the hold before the thrust)",
        "Strike key 1 of 4, 'heel pushes' (the first steel advance): the thrust has just begun. His rear heel drives into the ground and his body starts forward out of the hold of image 1; "
        "both hands are still on the shaft where image 1 has them, and the halberd's steel head has moved forward to the right by only about one hand's length from where it is in image 1, still low at waist height. "
        "His stance is a little longer than in image 1, much less stretched than image 2."),
    "AT93-4_m4b": ([R5 + "AT1-4/m4.jpg", R5 + "AT1-4/m5.jpg", C3 + "EN6-1.png"], "moment 4 of this attack (W4, the hold before the thrust)",
        "Strike key 2 of 4, 'top hand slides': halfway through the thrust. His rear arm pushes the shaft and his top (front) hand slides forward along the shaft; "
        "the halberd's steel head is halfway between where it is in image 1 and its full reach in image 2, low at waist height, pointing straight right. "
        "His body leans forward halfway between image 1 and image 2, the front knee bending."),
    "AT93-4_m5a": ([R5 + "AT1-4/m5.jpg", R5 + "AT1-4/m4.jpg", C3 + "EN6-1.png"], "moment 5 of this attack (the thrust at full reach)",
        "Strike key 4 of 4, 'tip hangs low': just after the full reach of image 1. He is still in the long lunge of image 1 with his arms still out along the shaft, "
        "but the halberd's steel head has dipped down at the end of the reach and hangs low, near shin height, just above the grass, the shaft sloping down to the right. "
        "His mantle and pennant settle after the thrust."),
}
for pic, (imgs, prev, pose) in strike.items():
    other = "image 2 is moment 5, the thrust at full reach, the moment this key leads into" if pic != "AT93-4_m5a" else "image 2 is moment 4, the hold before the thrust"
    job(pic, imgs, "\n\n".join([
        "Edit image 1 to show one more key of this lord's thrust. Wide 16:9 picture.",
        hold(prev, vane, "His feet stay where they are in image 1 unless the pose below says the front foot slides; only his pose changes, as below."),
        f"IN-BETWEEN (image 2): {other}; it is given only for the pose, the body size and the place. The camera, ground and size are the same in images 1 and 2.",
        bodyref(3, vane),
        nomark,
        f"THE POSE: {pose} {keep_kit} He faces right.",
        END]))

# ---- AT93-4 m7 (R2 heel lifts)
job("AT93-4_m7", [R5 + "AT1-4/m6.jpg", R5 + "AT1-4/m8.jpg", C3 + "EN6-1.png"], "\n\n".join([
    "Edit image 1 to show the next moment of this lord's recovery (moment 7, R2). Wide 16:9 picture.",
    hold("moment 6 of this attack (R1, he has drawn the halberd in tight)", vane,
         "He stands on the same spot, his hips at the same height as in image 1; only the pose change below differs."),
    "AFTER (image 2): image 2 is moment 8, the moment after this one; given only for the body, its size and place. The camera, ground and size are the same in images 1 and 2.",
    bodyref(3, vane),
    "THE GROUND: no danger mark; the ground is plain, as in image 1.",
    "THE POSE, moment 7 (R2, 'heel lifts behind the shaft'): he stands UPRIGHT and tall, as tall as in image 1, not crouching. "
    "He holds the halberd nearly vertical in front of his body, the shaft close to straight up and down with the steel head above, both hands on it close to his chest. "
    "His rear heel lifts off the ground behind the shaft as he resets his feet. The halberd is not angled forward and not pointing at anything; this is a recovery, not a wind-up. "
    "He faces right, as in image 1. His mantle and pennant are as in image 1.",
    END]))

# ---- AT93-4 m10..m12 edits (face right, as m9)
gate = {10: "Gate 2, mantle unhooked", 11: "Gate 3, face guard lifted", 12: "Gate 4, after: Phase II"}
for k, nm in gate.items():
    job(f"AT93-4_m{k}", [R5 + f"AT1-4/m{k}.jpg", R5 + "AT1-4/m9.jpg", W + "r6/refs/EN6-2_mirror.png"], "\n\n".join([
        f"Edit image 1. Change one thing only: which way the lord faces. Wide 16:9 picture. (Moment {k}, {nm}.)",
        "THE CHANGE: in image 1 he faces LEFT. Make him face RIGHT, as he faces in image 2: the same pose as in image 1 seen in a mirror, "
        "so his halberd's steel head is on the right-hand side of his body, the side image 2 has it, and his face and chest turn to the right.",
        "KEEP (image 1): the camera, the framing and the whole ground exactly as in image 1, every stone and tuft in the same place, not mirrored. "
        "The body stays exactly the same size and stands on the same spot of ground, its centre where it is in image 1. "
        "The fallen blue mantle on the ground, if image 1 has one, stays where it lies in image 1. The same colours, armour and Phase II look as image 1. No other figures. No danger mark.",
        "FACING (image 2): image 2 is moment 9 of this lord, given only for which way he faces and where the halberd head sits; do not copy its pose or look.",
        f"BODY (image 3): image 3 is the lord's Phase II design, already turned to face right, given only for his parts and colours. Ignore its grey background, pose and size.",
        END]))

json.dump(jobs, open(W + "r6/jobs/pilot.json", "w"), indent=1)
print(len(jobs), "jobs")
