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

os.makedirs(os.path.join(HERE, "original"), exist_ok=True)
path = os.path.join(HERE, "original", "prompts.json")
old = {}
if os.path.exists(path):
    old = json.load(open(path))
old.update({k + ".png": v for k, v in P.items()})
json.dump(old, open(path, "w"), indent=1, ensure_ascii=False)
print(len(old), "prompts", {k: len(v) for k, v in old.items()})
