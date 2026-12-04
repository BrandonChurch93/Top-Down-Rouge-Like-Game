#!/usr/bin/env python3
"""Writes original/prompts.json: every prompt of this piece whole, by the file it makes (the name asked of the
picture tool, without its extension). The recipe quotes them from there. Run: python3 make-prompts.py"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))

CLUB = ("a huge log club as long as he is tall: a thick round tree trunk with brown bark, bound with broad riveted rusty iron bands, "
        "its fat head capped with iron and set with a few short iron spikes, wrapped with a length of chain near the middle, "
        "narrowing to a thinner haft with an iron pommel cap")
WHO = ("Image 1 is the character to draw, the Siege-Breaker Ogre: a huge, hunched, muscular ogre with mottled green-grey skin, a "
       "horned iron helm with a nose guard, small glowing red eyes, two short tusks rising from the lower jaw, heavy iron chains "
       "crossing his chest and shoulders, a small square iron grate strapped over his chest, riveted rusty iron bracers on both "
       "forearms, a broad leather belt with an iron buckle, a torn red and tan loincloth, fur-topped heavy iron-shod boots, and "
       "one weapon: " + CLUB + ". Image 2 is the approved style sheet he comes from (he is the left figure): match its "
       "hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, "
       "the same colours and the same soft top-left light.")


def sheet(n):
    return (f"Draw one wide landscape sprite sheet (3:2) holding exactly {n} full-body figures of this one same character in a single "
            "horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another and "
            "nothing is cut off by the picture's edge. Every figure is the same character at the same scale, with the same horned "
            "helm, red eyes, tusks, skin, chains, chest grate, bracers, belt, loincloth, boots, club and colours as image 1, facing "
            "right in the same three-quarter side view as image 1, with the feet of every figure resting on the same invisible "
            "horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no "
            "swing trails, no sound lines, no breath cloud, no steam, no glow, no sparks, no flying chips, no blood, no text, no "
            "letters, no numbers, no labels, no frames, no borders.")


GEAR = ("The gear, in every figure: the club is exactly the club of image 1 and exactly its size, " + CLUB + "; it never grows or "
        "shrinks, never becomes a hammer, an axe or a mace with a separate head, and there is only one. The horned helm stays on his "
        "head, the chains stay across his chest, the square iron grate stays strapped on his chest, and the bracers, the belt, the "
        "red and tan loincloth and the boots do not change from figure to figure. Nothing carries a mark, a sign or a letter.")

FIRST = "1. The exact pose of image 1, copied unchanged (the reference pose): the club laid over his shoulder, held in both hands."


def make(n, poses, extra=""):
    return "\n\n".join([WHO, sheet(n) + (" " + extra if extra else ""), "The figures, left to right:\n" + FIRST + "\n" + poses, GEAR])


P = {}
P["t1_move"] = make(5,
    "Figures 2 to 5 are the four keys of his slow walk toward the right, with long heavy steps. From the belt up all four are "
    "the same: hunched, the club resting on his shoulder with both hands on the haft as in image 1, the head lowered and "
    "looking ahead. Only the legs differ, and the chains hang a little differently in each.\n"
    "2. Contact A: the leg on the viewer's side is the front leg, its boot planted far out to the right, heel down; the far-side "
    "leg trails behind to the left, its heel lifted.\n"
    "3. Passing A: he stands on the straight leg of the viewer's side, directly under the body; the far-side leg is lifted and "
    "bent, passing beside it, its boot off the ground. The feet are close together.\n"
    "4. Contact B, the opposite of figure 2: the leg on the viewer's side has stayed behind and is now the trailing leg, stretched "
    "back to the LEFT with its heel lifted, so that the big near boot stands at the far left of the figure; the far-side leg is "
    "planted in front, to the RIGHT, and of it only the shin and a smaller, darker boot show past the near thigh.\n"
    "5. Passing B: he stands on the straight far-side leg under the body; the leg of the viewer's side is lifted in front of him, "
    "the knee raised and bent, its big boot clear off the ground.\n"
    "The stride of figures 2 and 4 is equally wide.",
    "The top of the helm reaches almost the same height in all five: he never crouches.")

P["t1_entry"] = make(5,
    "Figures 2 to 5 are his entry into a ring of sharpened wooden stakes.\n"
    "2. Entry one: he shoulders through the wall, leading shoulder first and head down, the club still on his rear shoulder; two "
    "thick sharpened wooden stakes stand in front of his leading shoulder, pushed over and bending away from him toward the right. "
    "The two stakes are the only things in the whole picture that are not his body or his gear.\n"
    "3. Entry two: one stamp: the leading leg lifted and driven down hard, the knee bent, the body leaning over it, the club on the "
    "shoulder. No stakes.\n"
    "4. Entry three: he rolls his shoulders: both shoulders hunched up high and back, the chest pushed out, the head sunk between "
    "them, the club settling on the shoulder. No stakes.\n"
    "5. Entry four: the head lowered far forward toward the right, chin down, the red eyes glaring out from under the helm's rim, "
    "the shoulders dropped, feet planted wide, the club on the shoulder. No stakes.")

P["t1_rest"] = make(4,
    "Figures 2 to 4 are his resting stance; the feet stay in the same place in all three and the club stays on the shoulder with "
    "both hands on the haft.\n"
    "2. Rest one: standing, the chest swelled with a deep breath, the shoulders raised a little.\n"
    "3. Rest two: a snort: the head thrust forward and down, the jaw clenched, the shoulders dropped, the chest sunk.\n"
    "4. Rest three: the weight shifted onto the other foot: the hips swung over the rear leg, the leading leg loose with only its "
    "toe on the ground, the body leaning back a little.")

P["t1_openflinch"] = make(5,
    "2. Spent and open: the club's fat head rests on the ground in front of his feet, the haft standing up at a slant, both hands "
    "on the top of the haft; he leans on it, the back bent, the shoulders heaving, the head hanging forward and low, the jaw "
    "slack.\n"
    "The next three are a flinch from a heavy blow; the feet stay near the same place.\n"
    "3. Flinch one: the head snapped back, the helm's horns tilted up and back, the chest exposed, the club still on the shoulder.\n"
    "4. Flinch two: one step back, the weight on the rear leg, the body leaning back, the club wobbling up off the shoulder, held "
    "loosely at a slant.\n"
    "5. Flinch three: he recovers the grip: both hands tight on the haft, the club back down on the shoulder, the head lowered "
    "again, the feet planted.")

P["t1_chargetell"] = make(5,
    "Figures 2 to 5 are the wind-up of a charge toward the right with the club used as a battering ram; each is a clearly "
    "different silhouette from the one before.\n"
    "2. Wind-up one: the club swings down off the shoulder: held in both hands across the front of his body at a slant, its fat "
    "head coming down in front of him, his eyes fixed ahead to the right.\n"
    "3. Wind-up two: the club levelled forward like a ram: held horizontal at hip height in both hands, the fat iron-capped head "
    "pointing straight to the right in front of him, the haft passing back under his rear arm; his head drops low behind it.\n"
    "4. Wind-up three: as figure 3, and the rear boot scuffs the ground: the rear leg drawn back and bent with its toe scraping "
    "the ground behind him, the body leaning forward over the levelled club.\n"
    "5. Wind-up four: coiled low: both knees deeply bent, the body crouched far forward and low like a bull about to charge, "
    "the head down, the club levelled at knee height, its fat head pointing to the right.")

P["t1_chargestrike"] = make(3,
    "Figures 2 and 3 are the charge itself, toward the right.\n"
    "2. The run: a charging run at full tilt, the body pitched far forward, one leg driving off behind and the other knee "
    "raised in front, the club levelled like a ram in both hands with its fat head leading at the very front of the figure, the "
    "chains flying back behind him, the loincloth streaming back.\n"
    "3. The impact: the lunge at the end of the run: the leading leg planted far forward, both arms thrust straight out to the "
    "right, the club driven forward horizontally at chest height as far as he can reach, its fat iron-capped head at the very "
    "front, the head tucked between the arms, the rear leg stretched straight out behind.")

P["t1_chargerecovery"] = make(4,
    "Figures 2 to 4 are how he stops after a charge.\n"
    "2. The skid: the body leaning far back against the run, both heels dug into the ground in front of him, the knees braced, "
    "the club still held level in both hands.\n"
    "3. The stop: the club driven head down into the ground in front of him like a brake, the haft standing upright, both hands "
    "on the haft, the body doubled over it.\n"
    "4. He straightens: standing up to his full height, the club lifted in both hands across his chest on its way back to the "
    "shoulder, the head turned to look ahead.")

P["t1_smash"] = make(5,
    "Figures 2 to 4 are the wind-up of an overhead smash and figure 5 is the blow; the feet stay planted in the same place in all "
    "four.\n"
    "2. Wind-up one: both hands take the haft low and the club swings back over the shoulder, its fat head hanging down behind "
    "his back.\n"
    "3. Wind-up two: the club rises high overhead in both hands, the arms nearly straight up, the fat head above and behind his "
    "helm, the body arched back, the chains swinging.\n"
    "4. Wind-up three, held at the top: the club held straight up at its highest point, vertical above his head, both arms fully "
    "stretched, the body risen onto the balls of the feet, the eyes fixed on the ground ahead.\n"
    "5. The blow has landed: the body bent double far forward, both arms straight down in front of him, the club's fat head "
    "driven into the ground line in front of his feet, the haft slanting back up to his hands, the knees bent.",
    "Leave free space above the figures so that the raised club is not cut off by the picture's top edge.")

P["t1_smashrecovery"] = make(4,
    "Figures 2 to 4 are how he frees his club, which is stuck with its fat head in the ground in front of him.\n"
    "2. The haul: both hands on the haft, leaning back and pulling with both arms, the club's head still on the ground line in "
    "front of him, the shoulders heaving.\n"
    "3. One boot braced on the club: he stands on the rear leg and sets the leading boot on the lower haft near the stuck head, "
    "pulling up on the haft with both hands, the back bent.\n"
    "4. The club comes free: it swings up and back in both hands, the fat head rising past his shoulder on its way back onto the "
    "shoulder, the body rocking back.")

P["t1_quake"] = make(5,
    "Figures 2 to 4 are the wind-up of a ground stomp and figure 5 is the stomp; the club stays on the shoulder in all four.\n"
    "2. Wind-up one: the club goes back onto the shoulder, steadied there by one hand; the other arm swings out to the side for "
    "balance; the weight sinks onto the rear leg.\n"
    "3. Wind-up two: the leading foot lifts high, the knee raised to the chest, the big boot's sole hanging in the air, the body "
    "leaning back a little.\n"
    "4. Wind-up three, held on one leg: the knee at its highest, the boot drawn up beside the belt, the body risen tall on the "
    "standing leg, the free arm raised, the head tipped back.\n"
    "5. The stomp has landed: the lifted boot slammed down flat far in front, the knee deeply bent over it, the whole body "
    "dropped low and forward, the free fist punched down beside the knee, the head down.")

P["t1_quakerecovery"] = make(4,
    "Figures 2 to 4 are how he gathers himself after a ground stomp; the club stays on the shoulder.\n"
    "2. Both feet planted wide, swaying: the body tipped a little to the rear, the free arm out for balance.\n"
    "3. A step forward: the rear leg swung through and planted in front, the body upright.\n"
    "4. Settled: the club set back on the shoulder with both hands on the haft, the head lowered, the feet planted.")

P["t1_wrongfoot"] = make(4,
    "Figures 2 to 4 are how he trips over his own feet while shuffling round on the spot to turn.\n"
    "2. A fast shuffle step: the leading boot lifted a little and swung sideways across the front of him, the body twisting at "
    "the hips, the club on the shoulder, the chains swinging.\n"
    "3. A second step: the other boot shuffling after it, the knees bent, the body twisted further, the chains flung out wide "
    "from his chest, the club lifting off the shoulder.\n"
    "4. The boots cross and he lurches: one shin crossed in front of the other, the body pitching forward off balance, one arm "
    "flung out wide, the other hand barely holding the club, which swings loose off the shoulder; the head thrown up, the jaw "
    "open.")

P["t1_wrongfootdown"] = make(3,
    "Figures 2 and 3 are the end of a stumble.\n"
    "2. Down on one knee: the rear knee on the ground line, the leading foot planted, the club's fat head on the ground in front "
    "of him with the haft standing at a slant, both hands on the haft, the back bent, the head hanging low, the shoulders "
    "heaving.\n"
    "3. He pushes himself up on the club: the knee just off the ground, both legs half bent, both hands pressing down on the top "
    "of the haft, the club's fat head still on the ground, the head lifting to look ahead.")

P["t1_wallstun"] = make(5,
    "Figures 2 to 5 are how he reels after ramming a wall with his club.\n"
    "2. The recoil: the club bouncing back up and over, thrown upward out of line in both hands, the arms jarred and bent, the "
    "body knocked back onto its heels, the head jolted back.\n"
    "3. Reeling back: staggering backward on bent legs, the body leaning far back, the helm knocked askew and tilted over one "
    "eye, the club dragging low in one hand with its fat head near the ground, the other arm flailing.\n"
    "4. Dazed: swaying on the spot, the knees loose and knocked together, the head lolling to one side, the eyes dim and "
    "half shut, the jaw hanging, the helm askew, the club's head resting on the ground beside him, held by one limp hand.\n"
    "5. He shakes it off: the head lowered and steady again, the helm straight, both hands taking the haft and lifting the "
    "club up toward the shoulder, the feet planted.")

P["t1_death"] = make(4,
    "Figures 2 to 4 are his fall; no wound, no blood, no cut parts.\n"
    "2. Death one: he drops onto one knee, the body sagging, the head falling forward, the club slipping from his loosened hands "
    "and tipping forward off the shoulder, as large as in figure 1.\n"
    "3. Death two: on both knees, the arms hanging, the head down on the chest; the club has fallen and lies flat on the ground "
    "line in front of him, whole and as large as in figure 1.\n"
    "4. Death three: he has toppled forward onto his hands and chest and lies face down on the ground line, flat and limp, the "
    "horned helm still on his head, the club lying flat on the ground beside him, whole and as large as in figure 1.")

# Round 2: what take 1 lacked on three sheets: where the club stands on its head or hangs low it shrank to a short mace with a
# separate head (the opening, the Charge's stop, the dazed sway). Image 3 shows the club standing on its head at its true size,
# from this folder's own kneeling key, and the words say what must not change.
WHO3 = WHO + (" Image 3 is the same character kneeling, already painted, with the club standing on its head in front of him: it "
              "shows how long and how thick the whole club is when it stands upright or hangs down. Paint the club with exactly "
              "that length and thickness whenever its head points down: from his hands the club reaches all the way to the "
              "ground, as long as he is tall.")
STAND = (" Whenever the club stands on the ground or hangs low it is the same whole log as on the shoulder, as long as he is "
         "tall and as thick as his thigh along most of its length; it is never a short mace, never a ball on a stick.")


def make3(n, poses, extra=""):
    return "\n\n".join([WHO3, sheet(n) + (" " + extra if extra else ""), "The figures, left to right:\n" + FIRST + "\n" + poses, GEAR + STAND])


P["t2_open"] = make3(3,
    "2. Spent and open: he stands bent over his club, which stands on its fat head on the ground line in front of his feet, the "
    "haft upright; both hands rest on the top of the haft at the height of his chest and his chin sinks onto his hands; the back "
    "bent, the shoulders heaving, the knees a little bent, both boots flat on the ground.\n"
    "3. The same pose a breath later: the shoulders risen, the head lifted a hand's breadth off his hands, the jaw slack.")

P["t2_chargerecovery"] = make3(4,
    "Figures 2 to 4 are how he stops after a charge toward the right.\n"
    "2. The skid: he slides to a stop, the body leaning far BACK to the left against the run, both legs thrust out stiff in front "
    "of him to the right with the heels dug into the ground and the toes up, the club held level across his belly in both hands "
    "with its fat head pointing to the right.\n"
    "3. The stop: the club driven head down onto the ground in front of him like a brake, the whole long club standing nearly "
    "upright, both hands on the top of the haft at chest height, the body doubled over it, the head down.\n"
    "4. He straightens: standing up to his full height, the club lifted in both hands at a slant across his chest, its fat head up "
    "beside his leading shoulder, on its way back to the shoulder, the head turned to look ahead.")

P["t2_wallstun"] = make3(5,
    "Figures 2 to 5 are how he reels after ramming a wall with his club.\n"
    "2. The recoil: the club bouncing back up, thrown upward out of line in his rear hand, the arms jarred, the body knocked back "
    "onto its heels, the head jolted back with the jaw open.\n"
    "3. Reeling back: staggering backward on bent legs, the body leaning far back, the helm knocked askew and tilted down over one "
    "eye, the whole long club dragging behind his rear hand with its fat head on the ground behind him, the leading arm flailing.\n"
    "4. Dazed: swaying on the spot, the knees loose and knocked together, the head lolling to one side, the eyes dim and half shut, "
    "the jaw hanging, the helm askew; the whole long club stands on its fat head on the ground beside him, as tall as his chest, "
    "held up by one limp hand on the top of its haft.\n"
    "5. He shakes it off: the head lowered and steady, the helm straight again, both hands on the haft, the club lifted at a slant "
    "across his chest on its way up to the shoulder, the feet planted.")

# Round 3, one key: the dazed sway of take 2 lost the helm's two long horns (short stubs on a helm turned sideways). Two figures
# only, so each is larger, and the words hold the helm: tilted, never turned, both horns whole.
P["t3_wallstun"] = make3(2,
    "2. Dazed after ramming a wall: he sways on the spot, the knees loose and bent inward, the shoulders slumped, the head lolling "
    "toward his rear shoulder, the eyes dim and half shut, the jaw hanging open. The helm is the same helm as in figure 1, tilted "
    "a little to one side on his head but not turned: BOTH long curved orange horns are whole and stand up from it exactly as in "
    "figure 1, the same length and thickness. The whole long club stands on its fat head on the ground beside his leading foot, "
    "reaching as high as his chest, held up by one limp hand resting on the top of its haft; the other arm hangs slack.")

# Round 4, the Charge's run (the lead's word of Dec 3, 2026, 4:34 AM MT: the Charge's slide first). Take 1 gave one travel
# pose, held for as long as the lane: he slides. What it lacked: the steps of a run. The travel pose itself is passed in
# as image 3 for everything above the belt, and the legs are asked boot by boot, as the walk's were; the four keys are
# the Move row's own (game-plan/ENEMIES-behaviours.md l.624: "near step, rise, far step, drop"). A wider sheet, so that
# five wide figures are not small.
WHO_RUN = WHO + (" Image 3 is this same character already painted in his charging run, the club levelled like a ram in both hands "
                 "with its fat head leading: it shows his carriage in the charge and how long and thick the club is when it is "
                 "levelled.")


def make_run(n, poses, extra=""):
    wide = sheet(n).replace("(3:2)", "(16:9)")
    assert wide != sheet(n)
    return "\n\n".join([WHO_RUN, wide + (" " + extra if extra else ""), "The figures, left to right:\n" + FIRST + "\n" + poses, GEAR])


P["t2_chargestrike"] = make_run(5,
    "Figures 2 to 5 are the four keys of one stride of his charging run toward the right, in order, a loop. From the belt up all "
    "four are exactly image 3, unchanged from figure to figure: the body pitched far forward, the head low behind the club, the "
    "club levelled like a ram at belly height in both hands with its fat iron-capped head leading at the very front of the "
    "figure, the chains flying back behind his shoulders, the loincloth streaming back to the left. The club is level and at the "
    "same height and the same length in all four. Only the legs differ.\n"
    "2. Near step: the leg on the viewer's side lands in front: its big boot planted far out to the right, heel first, the knee "
    "bent to take the weight; the far-side leg is stretched far back to the left, its boot just leaving the ground, toe down.\n"
    "3. Rise: he drives up off the leg of the viewer's side, which is now straight under the body and pushing off on its toe; "
    "the far-side knee swings through and is raised high in front of him, bent, its smaller, darker boot clear off the ground "
    "below the club.\n"
    "4. Far step, the opposite of figure 2: the far-side leg lands in front, to the RIGHT, and of it only the shin and a smaller, "
    "darker boot show past the near thigh, planted heel first; the leg of the viewer's side has stayed behind and is stretched "
    "far back to the LEFT, its big boot at the far left of the figure with the heel up and the toe just leaving the ground.\n"
    "5. Drop: he drives off the straight far-side leg under the body; the leg of the viewer's side swings through in front, its "
    "knee raised high and bent, its big boot clear off the ground below the club.\n"
    "The stride of figures 2 and 4 is equally wide and very long; in figures 3 and 5 the feet are close together under the body "
    "and the whole body is a little higher than in figures 2 and 4.",
    "Figures 2 to 5 are all the same size as each other and as figure 1.")

# Take 3 of the Charge's strike. What take 2 lacked, looked at whole: one club. Its four run figures each carry TWO
# clubs: the levelled one of image 3 in the hands and a second one lying over the shoulder, copied from figure 1's
# pose; the chest grate is gone behind the arms. (Its legs do step: two long contacts and two passes.) The words
# changed: the club is said to leave the shoulder between figure 1 and figure 2, what stands above the arms in the run
# is named piece by piece (shoulder, helm, horns, chains; nothing of wood), the clubs are counted figure by figure, and
# "the head low behind the club" is gone, since it may have asked for a club above the head.
ONE_CLUB = ("He owns one club and only one. In figure 1 it lies over his shoulder. Before figure 2 he has swung that same club "
            "down off his shoulder into both hands, so in figures 2, 3, 4 and 5 his shoulder and his back are bare of it: above "
            "his arms there are only his round bare shoulder, the horned helm and the chains, and no wood, no log, no iron "
            "bands and no spikes. Count the clubs in every figure: exactly one. In figures 2 to 5 it is the one levelled in "
            "his hands, and it is the very club of figure 1, as long and as thick.")
P["t3_chargestrike"] = make_run(5,
    "Figures 2 to 5 are the four keys of one stride of his charging run toward the right, in order, a loop. " + ONE_CLUB + " "
    "From the belt up all four are exactly image 3, unchanged from figure to figure: the body pitched far forward, the helm "
    "low and thrust forward above his fists, the one club levelled like a ram at belly height in both hands with its fat "
    "iron-capped head leading at the very front of the figure, the square iron grate on his chest showing between his arms, "
    "the chains flying back behind his bare shoulders, the loincloth streaming back to the left. The club is level and at the "
    "same height and the same length in all four. Only the legs differ.\n"
    "2. Near step: the leg on the viewer's side lands in front: its big boot planted far out to the right, heel first, the knee "
    "bent to take the weight; the far-side leg is stretched far back to the left, its boot just leaving the ground, toe down.\n"
    "3. Rise: he drives up off the leg of the viewer's side, which is now straight under the body and pushing off on its toe; "
    "the far-side knee swings through and is raised high in front of him, bent, its smaller, darker boot clear off the ground "
    "below the club.\n"
    "4. Far step, the opposite of figure 2: the far-side leg lands in front, to the RIGHT, and of it only the shin and a smaller, "
    "darker boot show past the near thigh, planted heel first; the leg of the viewer's side has stayed behind and is stretched "
    "far back to the LEFT, its big boot at the far left of the figure with the heel up and the toe just leaving the ground.\n"
    "5. Drop: he drives off the straight far-side leg under the body; the leg of the viewer's side swings through in front, its "
    "knee raised high and bent, its big boot clear off the ground below the club.\n"
    "The stride of figures 2 and 4 is equally wide and very long; in figures 3 and 5 the feet are close together under the body "
    "and the whole body is a little higher than in figures 2 and 4.",
    "Figures 2 to 5 are all the same size as each other and as figure 1.")

# Take 4 of the Charge's strike. What take 3 lacked, looked at whole and at 400 percent: one haft. Take 3 holds one club
# in every figure (take 2's second club is gone), but behind his fists the club ends in TWO hafts side by side, each
# with its own iron pommel cap, in all four run figures. The words changed: the club is said as one straight pole with
# two ends (the fat head in front, one pommel behind), and what shows behind the rear fist is named: a short stub of
# the one haft and its one cap. The words on the shoulder stay, since they held.
ONE_HAFT = ("The club is one single straight pole with exactly two ends: the fat spiked head in front of his fists and one thin "
            "haft behind them. Behind his rear fist only a short stub of that one haft sticks out, ending in one iron pommel "
            "cap: one stub, one cap, never two side by side, and no second handle, rod or pole anywhere near his hands or "
            "his hip.")
P["t4_chargestrike"] = P["t3_chargestrike"].replace(ONE_CLUB, ONE_CLUB + " " + ONE_HAFT)
assert P["t4_chargestrike"] != P["t3_chargestrike"]

# Round 5, one key: the entry's first. What take 1 lacked: a first entry key that holds only his body and his gear. Its
# two stakes were asked for in the words (giants_painter's fault, not the tool's): painted into the key, they travel
# with his body for that key's time and leave with it, and they cross his leg, so no cut takes them out. The ring's
# stakes are props of the level. Two figures only, so each is larger; the wall he breaks through is not drawn, and the
# pose alone says the push: the leading shoulder down and forward, the head ducked, the rear leg driving.
P["t2_entry"] = make(2,
    "2. He shoulders his way through a wall that is NOT drawn: the leading shoulder thrust far forward and down toward the "
    "right, the head ducked low behind that shoulder, the whole body leaning hard to the right over the deeply bent leading "
    "knee, the rear leg stretched back and driving off its toe, the leading arm tucked across his chest with the bracer turned "
    "forward like a ram, the club still lying over his rear shoulder, held there by the rear hand alone. Figure 2 holds nothing "
    "but his own body and gear: no stakes, no posts, no poles, no fence, no wall, no planks, no splinters, and no wood other "
    "than his one club.")

# Round 6, two keys of the Charge's run (the map's row O393, taken on the lead's word of Dec 3, 2026, 8:41 PM MT).
# What take 4 lacked, looked at key by key at 400 percent: its two long steps are one step (in both the near leg
# lands in front), and its rise and its drop are one pose (in both the near knee is raised and the far leg is under
# the body). So the run is two keys shown twice, and reads as one leg stepping twice. Take 4's words asked the far leg
# by "far-side" and "smaller, darker boot" within five figures, three takes long, and no take painted it. Asked
# another way (LR229): the two keys that hold are passed in as pictures (the near step, image 3; the drop, image 4)
# and only the two that lack are asked, two figures beside the scale figure, so each is larger; the legs are said
# by what the eye sees (which leg is painted in front and in light, which behind and in shadow, what covers what),
# and each asked figure is said as one of the passed pictures with the legs changed places.
WHO_RUN5 = WHO + (" Image 3 and image 4 are this same character already painted in two keys of his charging run toward the "
                  "right, the club levelled like a ram in both hands with its fat head leading. Image 3 is the NEAR STEP: the "
                  "leg on the viewer's side has landed in front. Image 4 is the DROP: he stands over the far-side leg and the "
                  "knee of the viewer's side is raised in front. Both are finished: they show his carriage in the charge, how "
                  "long and thick the club is when it is levelled, how high he holds it, and how he is painted.")
ONE_CLUB5 = ("He owns one club and only one. In figure 1 it lies over his shoulder. Before figure 2 he has swung that same club "
             "down off his shoulder into both hands, so in figures 2 and 3 his shoulder and his back are bare of it: above "
             "his arms there are only his round bare shoulder, the horned helm and the chains, and no wood, no log, no iron "
             "bands and no spikes. Count the clubs in every figure: exactly one. In figures 2 and 3 it is the one levelled in "
             "his hands, and it is the very club of figure 1, as long and as thick.")
TWO_LEGS = ("His two legs are never painted alike. The NEAR leg, the one on the viewer's side, is always painted in front: "
            "large, in full light, with nothing covering it. The FAR leg, the one on the far side of his body, is always "
            "painted behind: it lies in his own shadow, clearly darker and duller than the near leg and a little smaller, and "
            "wherever the near leg or the loincloth crosses it, they cover it.")
P["t5_chargestrike"] = "\n\n".join([
    WHO_RUN5,
    sheet(3).replace("(3:2)", "(16:9)") + " Figures 2 and 3 are the same size as each other and as figure 1.",
    "The figures, left to right:\n" + FIRST + "\n"
    "Figures 2 and 3 are two more keys of the same charging run toward the right: the two that come between image 3 and "
    "image 4. " + ONE_CLUB5 + " " + ONE_HAFT + " From the belt up both are exactly image 3, unchanged: the body pitched far "
    "forward, the helm low and thrust forward above his fists, the one club levelled like a ram at belly height in both hands "
    "with its fat iron-capped head leading at the very front of the figure, the square iron grate on his chest showing "
    "between his arms, the chains flying back behind his bare shoulders, the loincloth streaming back to the left. The club "
    "is level, and as high and as long as in image 3 and image 4. Only the legs differ from image 3 and image 4: in both "
    "figures his two legs have changed places. " + TWO_LEGS + "\n"
    "2. Rise, which is image 4 with the two legs changed places: he drives up off the NEAR leg. The near leg, in front and in "
    "full light, stands almost straight under his body, slanting a little back to the left, its big boot on the ground "
    "under his hips, pushing off on its toe with the heel up. The FAR leg swings through behind it: its knee is raised high "
    "in front of him, to the right, bent; its thigh passes BEHIND the near thigh and behind the loincloth, which cover the "
    "top of it; its darker, smaller boot hangs clear off the ground below the club.\n"
    "3. Far step, which is image 3 with the two legs changed places: the FAR leg has landed in front, planted far out to the "
    "right, heel first, the knee bent to take the weight. It is the darker, smaller leg: its thigh is hidden behind the "
    "loincloth, so that only its knee, its shin and its darker boot show to the right of the loincloth. The NEAR leg has "
    "stayed behind: it is stretched far back to the LEFT, in front of everything and in full light, its big thigh crossing "
    "in front of the loincloth, its big boot at the far left of the figure with the heel up and the toe just leaving the "
    "ground.\n"
    "The stride of figure 3 is as wide and as long as that of image 3; in figure 2 the feet are close together under the "
    "body and the whole body is a little higher than in figure 3, as in image 4.",
    GEAR])

# Take 6 of the Charge's strike, one key: the far step. What take 5 lacked, looked at whole and at 400 percent: its two
# asked figures are the near step and the drop again (figure 2: the lit leg planted in front, the dark leg stretched
# back behind the loincloth; figure 3: the lit knee raised in front, the dark leg under the body); the club, the
# haft and the upper body held. So the words "near" and "far" with "changed places" did not move the legs. Asked
# another way (LR229), three things changed: the model (gpt_image_2_6_sunburst, the tool's model for a detailed
# edit of a passed picture); one asked figure a sheet, so the figure is larger and nothing else pulls at it; and the
# legs are said by his own right and left leg and by what lies over the loincloth, as a change to image 3 alone
# (image 4, the drop, is not passed: it held the lit knee in front).
WHO_RUN6 = WHO + (" Image 3 is this same character already painted in one key of his charging run toward the right, the "
                  "club levelled like a ram in both hands with its fat head leading. He faces right, so the side of him "
                  "that the viewer sees is his RIGHT side. In image 3 his RIGHT leg, the big brightly lit one, has landed in "
                  "front, and his LEFT leg, the dark one behind the loincloth, is stretched out behind him. Image 3 is "
                  "finished: it shows his carriage in the charge, how long and thick the club is when it is levelled, how "
                  "high he holds it, and how he is painted.")
P["t6_chargestrike"] = "\n\n".join([
    WHO_RUN6,
    sheet(2).replace("(3:2)", "(16:9)") + " Figure 2 is the same size as figure 1.",
    "The figures, left to right:\n" + FIRST + "\n"
    "2. The next long step of the same run: the same stride as image 3 one step later, on the OTHER foot. "
    + ONE_CLUB5.replace("figures 2 and 3", "figure 2").replace("In every figure", "In each figure") + " " + ONE_HAFT +
    " From the belt up figure 2 is exactly image 3, unchanged: the body pitched far forward, the helm low and thrust forward "
    "above his fists, the one club levelled like a ram at belly height in both hands with its fat iron-capped head leading "
    "at the very front of the figure, the square iron grate on his chest showing between his arms, the chains flying back "
    "behind his bare shoulders. The club is level, and as high and as long as in image 3. Below the belt the picture is "
    "NOT image 3: the two legs have swapped. His RIGHT leg, the big brightly lit leg on the viewer's side, is now the "
    "TRAILING leg: it reaches from his hip far back to the LEFT, fully seen from hip to boot, its bare lit thigh lying "
    "across the loincloth and covering the red cloth where they cross, its big lit boot at the far left of the figure with "
    "the heel up and the toe just leaving the ground. His LEFT leg, the leg on the far side of his body, is now the "
    "LEADING leg: it comes out from BEHIND the loincloth and behind his right thigh, and it is planted far out to the "
    "RIGHT, under the club's head, heel first, the knee bent to take the weight. The red front flap of the loincloth hangs "
    "down OVER the top of this leading thigh. This leading leg lies in the shadow of his body and of the club: its skin, "
    "its fur cuff and its boot are clearly darker and duller than the trailing leg's, and a little smaller. So the dark "
    "leg is in front, on the right, and the bright leg is behind, on the left: the reverse of image 3. The stride is as "
    "wide and as long as that of image 3, and both boots touch the same ground line.",
    GEAR])

# Take 7 of the Charge's strike, one key: the rise. Take 6 holds the far step (looked at whole and at 400 percent: the
# lit leg trails in front of the loincloth, the dark leg leads from behind the red front flap; one club, one haft).
# The rise is asked the way that held: the same model, one asked figure a sheet, his own right and left leg; and it
# is said as the moment before the far step, which is passed in as image 3 (the dark leg still in the air).
WHO_RUN7 = WHO + (" Image 3 is this same character already painted in one key of his charging run toward the right, the "
                  "club levelled like a ram in both hands with its fat head leading. He faces right, so the side of him "
                  "that the viewer sees is his RIGHT side. In image 3 his LEFT leg, the dark far-side leg that comes out "
                  "from behind the red front flap of the loincloth, has just landed in front, and his RIGHT leg, the big "
                  "brightly lit one, is stretched out behind him. Image 3 is finished: it shows his carriage in the "
                  "charge, how long and thick the club is when it is levelled, how high he holds it, and how he is "
                  "painted.")
P["t7_chargestrike"] = "\n\n".join([
    WHO_RUN7,
    sheet(2).replace("(3:2)", "(16:9)") + " Figure 2 is the same size as figure 1.",
    "The figures, left to right:\n" + FIRST + "\n"
    "2. The moment just BEFORE image 3 in the same run: he is in mid stride, standing on one leg. "
    + ONE_CLUB5.replace("figures 2 and 3", "figure 2") + " " + ONE_HAFT +
    " From the belt up figure 2 is exactly image 3, unchanged: the body pitched far forward, the helm low and thrust forward "
    "above his fists, the one club levelled like a ram at belly height in both hands with its fat iron-capped head leading "
    "at the very front of the figure, the square iron grate on his chest showing between his arms, the chains flying back "
    "behind his bare shoulders. The club is level, and as high and as long as in image 3. Below the belt the legs are "
    "close together under him instead of spread. His RIGHT leg, the big brightly lit leg on the viewer's side, is the "
    "STANDING leg: it stands almost straight under his hips, slanting a little back to the left, fully seen from hip to "
    "boot and in front of everything, its bare lit thigh lying across the loincloth, its big lit boot on the ground under "
    "the middle of his body, pushing off on its toe with the heel a little raised. It is the only boot that touches the "
    "ground. His LEFT leg, the dark leg on the far side of his body, has not landed yet: it is in the AIR, swinging "
    "forward. Its thigh comes out from BEHIND the red front flap of the loincloth and behind his right thigh and points "
    "forward to the right; its knee is bent and raised at the front of the figure, below the club; its shin hangs down "
    "from the knee, and its dark boot hangs clear of the ground, a boot's height above the ground line, to the right of "
    "the standing boot. This raised leg lies in the shadow of his body and of the club: its skin, its fur cuff and its "
    "boot are clearly darker and duller than the standing leg's, and a little smaller. So the bright leg stands and the "
    "dark leg is raised in front. The whole body is a little higher than in image 3.",
    GEAR])

# Takes 8 and 9 of the Charge's strike, one key each: the near step and the drop, asked again. Take 7 holds the rise
# (looked at whole and at 400 percent: the lit leg stands, the dark leg is raised in front from behind the red front
# flap, its boot off the ground; one club, one haft). Why the two keys of take 4 that held are asked again, MEASURED
# by the mean lightness of each figure's paint (alpha above 200; the weights 0.2126, 0.7152, 0.0722): the Ogre of
# EN4 is 71.6 and the walk's keys 71.7 to 72.4; take 4's four run keys are 61.1 to 63.0, and takes 6 and 7 give 71.2
# and 74.1. Set key beside key, take 4's two would pulse dark against the two new ones twice a cycle, and the new
# ones are the nearer to the approved picture. Take 4's keys are also drawn larger than they were painted (five
# figures a sheet, the factor 1.264) and the new ones smaller (two figures a sheet, the factor 0.586), so they are
# the softer. Asked the way that held: the same model, one asked figure a sheet, his own right and left leg, each as
# the passed key on the other leg.
P["t8_chargestrike"] = "\n\n".join([
    WHO_RUN7,
    sheet(2).replace("(3:2)", "(16:9)") + " Figure 2 is the same size as figure 1.",
    "The figures, left to right:\n" + FIRST + "\n"
    "2. The next long step of the same run: the same stride as image 3 one step later, on the OTHER foot. "
    + ONE_CLUB5.replace("figures 2 and 3", "figure 2") + " " + ONE_HAFT +
    " From the belt up figure 2 is exactly image 3, unchanged: the body pitched far forward, the helm low and thrust forward "
    "above his fists, the one club levelled like a ram at belly height in both hands with its fat iron-capped head leading "
    "at the very front of the figure, the square iron grate on his chest showing between his arms, the chains flying back "
    "behind his bare shoulders. The club is level, and as high and as long as in image 3. Below the belt the picture is "
    "NOT image 3: the two legs have swapped. His RIGHT leg, the big brightly lit leg on the viewer's side, is now the "
    "LEADING leg: it is planted far out to the RIGHT, under the club's head, heel first, the knee bent to take the "
    "weight; it is fully seen from hip to boot and in front of everything, its bare lit thigh lying across the loincloth "
    "and covering the red front flap where they cross. His LEFT leg, the dark leg on the far side of his body, is now the "
    "TRAILING leg: it reaches out from BEHIND the loincloth far back to the LEFT, the torn cloth hanging over the top of "
    "its thigh, its dark boot at the far left of the figure with the heel up and the toe just leaving the ground. This "
    "trailing leg lies in the shadow of his body: its skin, its fur cuff and its boot are clearly darker and duller than "
    "the leading leg's, and a little smaller. So the bright leg is in front, on the right, and the dark leg is behind, on "
    "the left: the reverse of image 3. The stride is as wide and as long as that of image 3, and both boots touch the "
    "same ground line.",
    GEAR])
WHO_RUN9 = WHO + (" Image 3 is this same character already painted in one key of his charging run toward the right, the "
                  "club levelled like a ram in both hands with its fat head leading. He faces right, so the side of him "
                  "that the viewer sees is his RIGHT side. In image 3 he is in mid stride, standing on his RIGHT leg, the "
                  "big brightly lit one, while his LEFT leg, the dark far-side leg that comes out from behind the red "
                  "front flap of the loincloth, is raised in front of him. Image 3 is finished: it shows his carriage in "
                  "the charge, how long and thick the club is when it is levelled, how high he holds it, and how he is "
                  "painted.")
P["t9_chargestrike"] = "\n\n".join([
    WHO_RUN9,
    sheet(2).replace("(3:2)", "(16:9)") + " Figure 2 is the same size as figure 1.",
    "The figures, left to right:\n" + FIRST + "\n"
    "2. The same moment of the same run one step later: in mid stride, standing on the OTHER leg. "
    + ONE_CLUB5.replace("figures 2 and 3", "figure 2") + " " + ONE_HAFT +
    " From the belt up figure 2 is exactly image 3, unchanged: the body pitched far forward, the helm low and thrust forward "
    "above his fists, the one club levelled like a ram at belly height in both hands with its fat iron-capped head leading "
    "at the very front of the figure, the square iron grate on his chest showing between his arms, the chains flying back "
    "behind his bare shoulders. The club is level, and as high and as long as in image 3. Below the belt the picture is "
    "NOT image 3: the two legs have swapped. His LEFT leg, the dark leg on the far side of his body, is now the STANDING "
    "leg: it stands almost straight under his hips, BEHIND the loincloth, whose red front flap hangs down over its thigh, "
    "and its dark boot is on the ground under the middle of his body, pushing off on its toe. It is the only boot that "
    "touches the ground. This standing leg lies in the shadow of his body: its skin, its fur cuff and its boot are "
    "clearly darker and duller than the other leg's, and a little smaller. His RIGHT leg, the big brightly lit leg on the "
    "viewer's side, is now in the AIR, swinging forward: its bare lit thigh points forward to the right, in front of the "
    "loincloth and in front of the standing leg; its knee is bent and raised at the front of the figure, below the club; "
    "its shin hangs down from the knee, and its big lit boot hangs clear of the ground, a boot's height above the ground "
    "line, to the right of the standing boot. So the dark leg stands and the bright leg is raised in front: the reverse "
    "of image 3. The whole body is as high as in image 3.",
    GEAR])

# Takes 10 and 11 of the Charge's strike, one key each: the rise and the drop, asked again for where the standing boot
# is. Takes 8 and 9 hold the near step and the drop as poses (looked at whole and at 400 percent: the right legs, one
# club, one haft). What takes 7 and 9 lack, MEASURED on the cut keys with the club's leading end on one column (the
# boot's middle in the lowest 30 rows, 276.76 px a L): the standing boot of the rise is 0.91 L behind where the near
# step set it down and that of the drop 0.75 L behind the far step's, where the rules cover 0.571 L a pose; the next
# two changes are then 0.28 and 0.38 L. The two long steps themselves are right (the two strides are 2.32 L, the
# rules' cycle 2.286 L). The fault is in giants_painter's words, not the tool's: they asked the standing leg "slanting
# a little back" and "pushing off on its toe", and it was painted well behind the body. Asked with the leg said as a
# pillar straight under the hips and the boot's place named between the two boots of image 3. Each is asked as the
# moment before a kept step key (the rise before the far step of take 6, the drop before the near step of take 8).
STAND = ("it stands straight up and down like a pillar directly below his hips and his belt buckle: the thigh, the knee and "
         "the shin in one upright line, not slanting back and not pushed out behind him. Its boot stands FLAT on the "
         "ground, heel and toe both down, straight below his belt buckle, at the middle of the figure: halfway between "
         "the place of the trailing boot and the place of the leading boot of image 3. It is the only boot that touches "
         "the ground.")
P["t10_chargestrike"] = P["t7_chargestrike"].replace(
    "it stands almost straight under his hips, slanting a little back to the left, fully seen from hip to "
    "boot and in front of everything, its bare lit thigh lying across the loincloth, its big lit boot on the ground under "
    "the middle of his body, pushing off on its toe with the heel a little raised. It is the only boot that touches the "
    "ground.",
    STAND + " It is fully seen from hip to boot and in front of everything, its bare lit thigh lying across the loincloth.")
assert P["t10_chargestrike"] != P["t7_chargestrike"]
WHO_RUN11 = WHO + (" Image 3 is this same character already painted in one key of his charging run toward the right, the "
                   "club levelled like a ram in both hands with its fat head leading. He faces right, so the side of him "
                   "that the viewer sees is his RIGHT side. In image 3 his RIGHT leg, the big brightly lit one, has just "
                   "landed in front, and his LEFT leg, the dark far-side leg behind the loincloth, is stretched out "
                   "behind him. Image 3 is finished: it shows his carriage in the charge, how long and thick the club is "
                   "when it is levelled, how high he holds it, and how he is painted.")
P["t11_chargestrike"] = "\n\n".join([
    WHO_RUN11,
    sheet(2).replace("(3:2)", "(16:9)") + " Figure 2 is the same size as figure 1.",
    "The figures, left to right:\n" + FIRST + "\n"
    "2. The moment just BEFORE image 3 in the same run: he is in mid stride, standing on one leg. "
    + ONE_CLUB5.replace("figures 2 and 3", "figure 2") + " " + ONE_HAFT +
    " From the belt up figure 2 is exactly image 3, unchanged: the body pitched far forward, the helm low and thrust forward "
    "above his fists, the one club levelled like a ram at belly height in both hands with its fat iron-capped head leading "
    "at the very front of the figure, the square iron grate on his chest showing between his arms, the chains flying back "
    "behind his bare shoulders. The club is level, and as high and as long as in image 3. Below the belt the legs are "
    "close together under him instead of spread. His LEFT leg, the dark leg on the far side of his body, is the STANDING "
    "leg: " + STAND + " It stands BEHIND the loincloth, whose red front flap hangs down over its thigh, and it lies in the "
    "shadow of his body: its skin, its fur cuff and its boot are clearly darker and duller than the other leg's, and a "
    "little smaller. His RIGHT leg, the big brightly lit leg on the viewer's side, has not landed yet: it is in the AIR, "
    "swinging forward. Its bare lit thigh points forward to the right, in front of the loincloth and in front of the "
    "standing leg; its knee is bent and raised at the front of the figure, below the club; its shin hangs down from the "
    "knee, and its big lit boot hangs clear of the ground, a boot's height above the ground line, to the right of the "
    "standing boot. So the dark leg stands and the bright leg is raised in front. The whole body is a little higher than "
    "in image 3.",
    GEAR])

os.makedirs(os.path.join(HERE, "original"), exist_ok=True)
path = os.path.join(HERE, "original", "prompts.json")
old = {}
if os.path.exists(path):
    old = json.load(open(path))
old.update({k + ".png": v for k, v in P.items()})
json.dump(old, open(path, "w"), indent=1, ensure_ascii=False)
print(len(old), "prompts", {k: len(v) for k, v in old.items()})
