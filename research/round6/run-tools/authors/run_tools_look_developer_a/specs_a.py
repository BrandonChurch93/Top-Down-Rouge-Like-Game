"""look_developer_a, Round 6: what each picture is (read by r6/mk6.py)."""
W = "/home/user/workspace/r6/"
R5 = W + "refs/r5/"
STRIP = W + "refs/UI47-1_slot_rank_strip.png"
KIT17 = W + "refs/UI17-1.png"
KNIGHT = ("The knight is the rider already drawn: steel plate with gold trim, a tall crimson plume, a crimson cloak with a gold sunburst, on a chestnut bay Destrier warhorse "
          "in crimson cloth with gold sunbursts; he holds a broad two-handed greatsword, not a lance.")
STALE_T = ["ROUGELITE", "DUSK NIGHT", "1,240", "6:40", "Best 8:21", "BEST TIME", "LEVEL SELECT", "UPGRADES", "STORE", "CODEX", "NEW", "LEVEL 4", "RESUME RUN", "Castellan Vane", "Phase 1 of 3", "15:00"]
STRIP_ROLE = ("the ranked build strip of the saved run, cut from the interface kit: two rows of six small square iron slots with gold diamond rank pips under each icon. Copy it exactly, icon for icon and pip for pip.")
STRIP_BODY = ("Inside the same card, under the three lines, the ranked build strip of the saved run exactly as in image {k}: a top row of six weapon slots "
              "(greatsword with 3 gold diamond pips, spiked flail with 2, fireball with 3, longbow with 1, frost horn with 1, thunder bell with 1) and under it a row of six relic slots "
              "(arrow fletching with 2 pips, horse barding with 1, grimoire book with 2, whetstone with 1, then two empty dark slots). The strip has no words and no numbers; the ranks are the pips. "
              "The card grows to hold it.")
GROUND_ROLE = ("the game's run ground and run HUD on this device, used for the sunlit Keep courtyard ground, the camera, the knight's in-game size and the HUD layout only. "
               "Not copied from it: the ring of banner posts, the boss and its name plate, the boss bar, the chest marker and every number.")
FADE = ("A still Reduce Motion cross-fade, caught two thirds of the way through: the Title painting of image 1 (the sunset sky, the ruined keep and the big galloping knight) shows faintly at about one third strength "
        "over the sunlit Borderland Keep courtyard of image 2 coming in at about two thirds strength: open green grass with patches of packed earth, no arena ring, no enemies yet. "
        "In the courtyard the knight stands small at the centre at his in-game size. The DUSK KNIGHT lettering and the RIDE button are already gone. "
        "The run HUD fades in at about two thirds strength, {hud}: the crimson wax seal with the level plate \"Level 1\" and the full health bar \"100 / 100\" top left, the empty experience bar along the top edge, "
        "under the level plate the six weapon slots and six relic slots with only the first weapon slot filled (the greatsword with one gold diamond pip), the wave clock \"00:00\" with its flourishes top centre, "
        "the gold plate \"0\" with a small coin stack and the kills plate \"0\" with a small skull at the top right, and the square iron pause button with two gold bars at the very top right corner. "
        "No zoom, no motion blur, no speed streaks, no camera move, no vignette.")
WORDS4 = ["Level 1", "100 / 100", "00:00", "0", "0"]
W4NOTE = "The two \"0\" are the gold plate and the kills plate."


def ui67():
    S = []
    S.append(dict(pic="UI67-1_m3", dev="computer", name="Title, state 3 of 4: a returning profile with a saved run, Resume card first and Main menu",
                  images=[(R5 + "UI32-1/m3_t2.jpg", "the Round 5 Title screen to edit: keep everything in it exactly (the DUSK KNIGHT lettering, the knight, the scene, the gear, the MAIN MENU button, every word and its place)."),
                          (STRIP, STRIP_ROLE)],
                  body="This picture is an edit of image 1; change only the RESUME card on the left. " + STRIP_BODY.format(k=2) +
                       " The MAIN MENU button moves down just enough to stay clear under the card; nothing else moves.",
                  words=["DUSK KNIGHT", "RESUME", "Borderland Keep", "Level 4", "Saved time 04:30", "MAIN MENU"], stale=STALE_T))
    S.append(dict(pic="UI67-1_m4", dev="computer", name="Title, state 4 of 4: RIDE pressed, the first ride of Borderland Keep Level 1 begins at 00:00 (Reduce Motion)",
                  images=[(R5 + "UI32-1/m1.jpg", "the Title screen at first launch (computer): its painting fades out."),
                          (R5 + "UI19-1/m1.jpg", GROUND_ROLE)],
                  body=FADE.format(hud="in exactly the places image 2 has its HUD"), words=WORDS4, wordsNote=W4NOTE, stale=STALE_T + ["RIDE", "DUSK KNIGHT"]))
    S.append(dict(pic="UI67-2_m3", dev="ipad", name="Title, state 3 of 4: a returning profile with a saved run, Resume card first and Main menu",
                  images=[(R5 + "UI32-2/m3.jpg", "the Round 5 iPad Title screen to edit: keep everything in it exactly (the DUSK KNIGHT lettering, the knight, the scene, the gear, the MAIN MENU button, every word and its place)."),
                          (STRIP, STRIP_ROLE)],
                  body="This picture is an edit of image 1; change only the RESUME card. The card grows wider and deeper (still centred under the title) so its words are larger and easy to read. " + STRIP_BODY.format(k=2) +
                       " The MAIN MENU button moves down just enough to stay clear under the card; nothing else moves.",
                  words=["DUSK KNIGHT", "RESUME", "Borderland Keep", "Level 4", "Saved time 04:30", "MAIN MENU"], stale=STALE_T))
    S.append(dict(pic="UI67-2_m4", dev="ipad", name="Title, state 4 of 4: RIDE pressed, the first ride of Borderland Keep Level 1 begins at 00:00 (Reduce Motion)",
                  images=[(R5 + "UI32-2/m1.jpg", "the Title screen at first launch (iPad): its painting fades out."),
                          (R5 + "UI19-2/m1.jpg", GROUND_ROLE)],
                  body=FADE.format(hud="in the places image 2 has its HUD, except that the pause button is a square 4.7 percent of the screen's width across (96 by 96 pixels at 2048 by 1536), its right edge 1 percent from the screen's right edge and its top 4.8 percent from the top"),
                  words=WORDS4, wordsNote=W4NOTE, stale=STALE_T + ["RIDE", "DUSK KNIGHT"]))
    PH = ("Draw the whole screen again inside the true tall shape of image 1 (its blurred side strips are only filler showing the shape; paint the scene right out to both edges). "
          "Layout: the painted art fills the screen edge to edge (the ruined keep at sunset and the galloping knight in the upper middle); the DUSK KNIGHT title in large gold capitals with its crimson sunburst seal and gold laurel sits high over the sky; "
          "the buttons sit low over dark misty ground, wide and tall for a thumb; the square iron gear button with a gold gear icon and no word sits in the top right corner, inset from the edges, a square about one eighth of the screen's width across. "
          "Keep everything well inside the top and bottom: nothing within 6 percent of the top or bottom edge but the painted scene.")
    S.append(dict(pic="UI67-3_m1", dev="phone", name="Title, state 1 of 4: the first launch on a fresh profile, with Ride and the gear",
                  images=[(W + "refs/frames/UI32-3_m1_1179.png", "the Round 5 upright-phone Title screen set on the true 1179 by 2556 frame by code: follow it for the look, the scene, the knight and the words.")],
                  body=PH + " Under the title, low on the screen, one large gold primary button \"RIDE\" with the gold focus ring, about two thirds of the screen's width wide. Nothing else: no second button, no coin plate, no Resume. " + KNIGHT,
                  words=["DUSK KNIGHT", "RIDE"], stale=STALE_T))
    S.append(dict(pic="UI67-3_m2", dev="phone", name="Title, state 2 of 4: a returning profile with no saved run, Main menu only",
                  images=[(W + "refs/frames/UI32-3_m2_1179.png", "the Round 5 upright-phone Title screen set on the true 1179 by 2556 frame by code: follow it for the look, the scene, the knight and the words.")],
                  body=PH + " Low on the screen one large gold primary button \"MAIN MENU\" with the gold focus ring, about two thirds of the screen's width wide. No Resume, no other button, no coin plate. " + KNIGHT,
                  words=["DUSK KNIGHT", "MAIN MENU"], stale=STALE_T))
    S.append(dict(pic="UI67-3_m3", dev="phone", name="Title, state 3 of 4: a returning profile with a saved run, Resume card first and Main menu",
                  images=[(W + "refs/frames/UI32-3_m3_1179.png", "the Round 5 upright-phone Title screen set on the true 1179 by 2556 frame by code: follow it for the look, the scene, the knight and the words."),
                          (STRIP, STRIP_ROLE)],
                  body=PH + (" In the lower part a large gold primary Resume card with the gold focus ring, nearly the full width of the screen: at its left a small painted thumbnail of a green field by a ruined stone keep wall; "
                             "at its right the heading \"RESUME\" and three lines under it in large cream type: \"Borderland Keep\", then \"Level 4\", then \"Saved time 04:30\". ") + STRIP_BODY.format(k=2) +
                       " Under the card one wide dark iron secondary button \"MAIN MENU\". No coin plate. " + KNIGHT,
                  words=["DUSK KNIGHT", "RESUME", "Borderland Keep", "Level 4", "Saved time 04:30", "MAIN MENU"], stale=STALE_T))
    SW = ("Draw the whole screen again inside the true wide shape of image 1 (its blurred side strips are only filler showing the shape; paint the scene right out to both edges). "
          "Layout: the open sunrise sky, the ruined keep on its hill and the galloping knight on the right half, as in image 1. "
          "The DUSK KNIGHT title in the gold header lettering of image 2 with its crimson sunburst seal and gold laurel floats directly over the open sky on the left; "
          "there is no iron panel, frame or box behind the title or the buttons: the sky shows all round them. The buttons sit under the title on the left. "
          "The square iron gear button with a gold gear icon and no word sits in the top right corner, inset from the edges, a square about 13 percent of the screen's height across. ")
    S.append(dict(pic="UI67-4_m1", dev="sideways", name="Title, state 1 of 4: the first launch on a fresh profile, with Ride and the gear",
                  images=[(W + "refs/frames/UI32-1_m1_2556.png", "the Round 5 computer Title screen set on the true 2556 by 1179 frame by code: follow it for the DUSK KNIGHT lettering, the knight and the scene."),
                          (KIT17, "the interface kit UI17-1: copy its gold header lettering, its gold primary button and its square gear button; its words belong to the kit and are not copied.")],
                  body=SW + "Under the title one large gold primary button \"RIDE\" with the gold focus ring. Nothing else: no second button, no coin plate, no Resume. " + KNIGHT,
                  words=["DUSK KNIGHT", "RIDE"], stale=STALE_T))
    M1 = (W + "gen/UI67-4_m1_t1.png", "state 1 of this same screen, already drawn: keep its scene, camera, knight, title, gear and type sizes exactly; change only what this state changes.")
    S.append(dict(pic="UI67-4_m2", dev="sideways", name="Title, state 2 of 4: a returning profile with no saved run, Main menu only",
                  images=[(W + "refs/frames/UI32-1_m1_2556.png", "the Round 5 computer Title screen set on the true 2556 by 1179 frame by code: follow it for the DUSK KNIGHT lettering, the knight and the scene."),
                          (KIT17, "the interface kit UI17-1: copy its gold header lettering and gold primary button; its words belong to the kit and are not copied."), M1],
                  body=SW + "Under the title one large gold primary button \"MAIN MENU\" with the gold focus ring, where RIDE is in image 3. No Resume, no other button, no coin plate. " + KNIGHT,
                  words=["DUSK KNIGHT", "MAIN MENU"], stale=STALE_T + ["RIDE"]))
    S.append(dict(pic="UI67-4_m3", dev="sideways", name="Title, state 3 of 4: a returning profile with a saved run, Resume card first and Main menu",
                  images=[(W + "refs/frames/UI32-1_m1_2556.png", "the Round 5 computer Title screen set on the true 2556 by 1179 frame by code: follow it for the DUSK KNIGHT lettering, the knight and the scene."),
                          (KIT17, "the interface kit UI17-1: copy its gold primary button, its dark iron secondary button and its type; its words belong to the kit and are not copied."), M1, (STRIP, STRIP_ROLE)],
                  body=SW + ("Under the title a gold primary Resume card with the gold focus ring: at its left a small painted thumbnail of a green field by a ruined stone keep wall; at its right the heading \"RESUME\" and three lines in cream type: "
                             "\"Borderland Keep\", then \"Level 4\", then \"Saved time 04:30\". ") + STRIP_BODY.format(k=4) +
                       " Under the card one dark iron secondary button \"MAIN MENU\". The title may sit a little higher to make room. No coin plate. " + KNIGHT,
                  words=["DUSK KNIGHT", "RESUME", "Borderland Keep", "Level 4", "Saved time 04:30", "MAIN MENU"], stale=STALE_T + ["RIDE"]))
    S.append(dict(pic="UI67-4_m4", dev="sideways", name="Title, state 4 of 4: RIDE pressed, the first ride of Borderland Keep Level 1 begins at 00:00 (Reduce Motion)",
                  images=[(W + "gen/UI67-4_m1_t1.png", "state 1 of this Title screen on the phone held sideways: its painting fades out."),
                          (R5 + "UI19-4/m1.jpg", GROUND_ROLE)],
                  body=FADE.format(hud=("in the places image 2 has its HUD, except at the top right: the gold plate spans 72.7 to 80.0 percent of the screen's width, the kills plate 81.3 to 87.9 percent, "
                                        "and the pause button is a square 12.2 percent of the screen's height across (144 by 144 pixels at 2556 by 1179), from 88.5 to 94.1 percent of the width and from 6 to 18 percent of the height")),
                  words=WORDS4, wordsNote=W4NOTE, stale=STALE_T + ["RIDE", "DUSK KNIGHT"]))
    return S


ROW = ["UPGRADES", "STORE", "NEW", "STABLE", "CODEX"]
MW = {1: ["1,997", "DUSK KNIGHT", "RESUME", "Borderland Keep", "Level 4", "Saved time 04:30", "LEVEL SELECT", "Borderland Keep \u2022 Level 4"] + ROW,
      2: ["2,263", "DUSK KNIGHT", "Run abandoned. 266 gold kept.", "LEVEL SELECT", "Borderland Keep \u2022 Level 4", "Longest survived 04:30"] + ROW,
      3: ["0", "DUSK KNIGHT", "LEVEL SELECT", "Borderland Keep \u2022 Level 1", "Longest survived \u2014"] + ROW + ["Trigger your first mutation", "Defeat your first boss"],
      4: ["6,533", "DUSK KNIGHT", "View victory", "LEVEL SELECT", "Borderland Keep \u2022 Level 10"] + ROW}
MNAME = {1: "Main menu, state 1 of 4: a saved run waiting, Resume card first",
         2: "Main menu, state 2 of 4: just after a run was abandoned from Resume",
         3: "Main menu, state 3 of 4: the early menu after the first ride ended with no gold, Stable and Codex locked",
         4: "Main menu, state 4 of 4: after the victory, with View victory"}
STALE_M = ["ROUGELITE", "DUSK NIGHT", "RESUME RUN", "LEVEL 4", "06:39", "461", "1,240", "Castellan Vane", "15:00", "Best 8:21", "BEST TIME"]
NEWB = (W + "refs/UI10-3_store_new.png", "a Round 4 STORE button carrying the small gold NEW badge: copy only the NEW badge (a little gold plaque with dark NEW capitals sitting on the top edge of the button frame); its chest icon is not copied.")
ICONS = (W + "refs/UI33-1_row_icons.png", "the bottom row of the Main menu: the STORE button with its gold coin-stack icon, STABLE with its gold horse head and CODEX with its open book. Copy these three buttons and icons.")
NEWS = "Add the gold NEW badge of image 2 on the top edge of the STORE button, at its upper right, overlapping the frame; STORE keeps its gold coin-stack icon. "
PLAIN = ("The line \"Run abandoned. 266 gold kept.\" is plain cream serif type with a soft dark shadow set straight over the painting: no plaque, no frame, no panel, no button and no box behind it. ")
FIX3 = ("This is the early menu: the coin plate reads \"0\"; there is no Resume card and no \"Run abandoned\" line; the LEVEL SELECT button's two lines read \"Borderland Keep \u2022 Level 1\" and \"Longest survived \u2014\" (a long dash, no time). "
        "STABLE and CODEX are locked: dimmed grey with a small padlock, their horse head and book icons still showing in grey. ")
TIPS = ("Under the bottom row one dark riveted iron panel as wide as the row holds the two lock tips in cream type on two lines, each line led by a small padlock: \"Trigger your first mutation\" (the STABLE tip) then \"Defeat your first boss\" (the CODEX tip); "
        "their capital letters are at least {cap} tall. ")
def ui68():
    S = []
    for k in (1, 2, 3, 4):
        b = "This picture is an edit of image 1; change only what is named here, and keep everything else exactly (the painting, the knight, the title and crest, the BACK arrow, the coin plate then the gear at top right, every button, icon, word and place). " + NEWS
        if k == 2: b += "The abandoned line loses its plaque: " + PLAIN
        if k == 3: b += ("The coin plate's number changes from 461 to \"0\", and the LEVEL SELECT button's second line changes to \"Longest survived \u2014\" (a long dash, no time). Everything else stays: \"Borderland Keep \u2022 Level 1\", the locked STABLE and CODEX and their tips. ")
        S.append(dict(pic=f"UI68-1_m{k}", dev="computer", name=MNAME[k],
                      images=[(R5 + f"UI33-1/m{k}.jpg", "the Round 5 computer Main menu screen to edit."), NEWB, ICONS],
                      body=b, words=["BACK"] + MW[k], stale=STALE_M))
    for k in (1, 2, 3, 4):
        b = ("This picture is an edit of image 1. Change these things only: remove the BACK button at the top left entirely (paint the sky there); "
             "make every button taller so each is at least 6.3 percent of the screen's height tall, the STORE, STABLE and CODEX row included, and the square gear button at least 6.3 percent of the screen's height across; "
             "the menu column may tighten its gaps and move up a little to make room, staying in the same order. " + NEWS)
        if k == 1: b += "The Resume card keeps every word, its thumbnail and its build strip. "
        if k == 2: b += PLAIN
        if k == 3: b += ("The coin plate's number changes from 461 to \"0\", and the LEVEL SELECT button's second line changes to \"Longest survived \u2014\" (a long dash, no time). "
                         + TIPS.format(cap="1.6 percent of the screen's height") + "Everything else stays. ")
        S.append(dict(pic=f"UI68-2_m{k}", dev="ipad", name=MNAME[k],
                      images=[(R5 + f"UI33-2/m{k}.jpg", "the Round 5 iPad Main menu screen to edit."), NEWB, ICONS],
                      body=b, words=MW[k], stale=STALE_M + ["BACK"]))
    PH = ("Draw the whole screen again inside the true tall shape of image 1 (its blurred side strips are only filler showing the shape; paint the scene right out to both edges), following image 1 for the look, the painting, the knight and the words. "
          "Layout, top to bottom: from 8 to 14 percent of the height, at the top right, the coin plate with a small coin stack, then the square iron gear button with a gold gear icon and no word, a square 13 percent of the screen's width across; nothing at the top left: no BACK button. "
          "From 15 to 25 percent the DUSK KNIGHT title in large gold capitals with its crimson sunburst seal and gold laurel above it, all touching as one crest. Behind and under the title the painting: the ruined keep at sunset and the galloping knight. "
          "The menu buttons fill the lower part, nearly the full width of the screen. At the bottom, from 84 to 91 percent of the height, the row of three buttons STORE, STABLE and CODEX, each about a third of the width and 6 percent of the screen's height tall, with the icons of image 3. ")
    for k in (1, 2, 3, 4):
        b = PH
        if k == 1: b += ("Above the row: a large gold primary Resume card with the gold focus ring from 44 to 66 percent of the height, one single button: at its left a painted thumbnail of a green field by a ruined keep wall, at its right the heading \"RESUME\" and \"Borderland Keep\", \"Level 4\", \"Saved time 04:30\" in large cream type; "
                         "under them the saved build as two rows of six icons sitting straight on the card's gold face with gold diamond pips under each, with no square frame or box around any icon "
                         "(greatsword 3 pips, spiked flail 2, fireball 3, longbow 1, frost horn 1, thunder bell 1; arrow fletching 2, horse barding 1, grimoire book 2, whetstone 1, then two empty places); "
                         "then the dark iron LEVEL SELECT button with its line \"Borderland Keep \u2022 Level 4\" from 68 to 75 percent, and UPGRADES from 77 to 82.5 percent. ")
        if k == 2: b += (PLAIN + "It sits at about 50 percent of the height. Then the gold LEVEL SELECT button with the gold focus ring, its lines \"Borderland Keep \u2022 Level 4\" and \"Longest survived 04:30\", from 55 to 66 percent, and the dark iron UPGRADES button from 69 to 76 percent. ")
        if k == 3: b += (FIX3 + "The gold LEVEL SELECT button with the gold focus ring from 50 to 61 percent, UPGRADES from 64 to 71 percent, the row from 74 to 80 percent instead (not 84 to 91), and from 82 to 91 percent: " + TIPS.format(cap="2.9 percent of the screen's width"))
        if k == 4: b += ("A gold \"View victory\" button with a crimson sunburst seal at its left and the gold focus ring at about 52 to 58 percent, then the dark iron LEVEL SELECT button with \"Borderland Keep \u2022 Level 10\" from 61 to 69 percent and UPGRADES from 72 to 79 percent. ")
        b += NEWS + KNIGHT
        S.append(dict(pic=f"UI68-3_m{k}", dev="phone", name=MNAME[k],
                      images=[(W + f"refs/frames/UI33-3_m{k}_1179.png", "the Round 5 upright-phone Main menu set on the true 1179 by 2556 frame by code."), NEWB, ICONS],
                      body=b.replace("of image 2 on", "of image 2 on").replace("icons of image 3", "icons of image 3"), words=MW[k], stale=STALE_M + ["BACK"]))
    SW = ("Draw the whole screen again inside the true wide shape of image 1 (its blurred side strips are only filler showing the shape; paint the scene right out to both edges). "
          "The painting of image 4 fills the screen: the sunset sky, the ruined keep on its hill and the misty green hills; the knight of image 3 gallops large on the right half. "
          "At the top right, from 5 to 18 percent of the height, the coin plate with a small coin stack and then the square iron gear button with a gold gear icon and no word, a square 13 percent of the screen's height across. Nothing at the top left: no BACK button. "
          "The menu is one column on the left from 3 to 47 percent of the width, with no panel behind it: the sky shows round it. At its top, from 3 to 19 percent of the height, one crest: the crimson sunburst wax seal over the gold laurel leaves, set directly on top of the DUSK KNIGHT title in gold capitals, all touching as one emblem. "
          "At the bottom of the column, from {r0} to {r1} percent of the height, the row STORE, STABLE and CODEX, each a third of the column wide and 12.5 percent of the screen's height tall, with the icons of image 1. ")
    for k in (1, 2, 3, 4):
        r0, r1 = (78, 91) if k != 3 else (58, 71)
        b = SW.format(r0=r0, r1=r1)
        if k == 1: b += ("Between crest and row: a gold primary Resume card with the gold focus ring from 21 to 42 percent, one single button laid out across the column: a painted thumbnail of a green field by a ruined keep wall, then the heading \"RESUME\" over \"Borderland Keep\", \"Level 4\", \"Saved time 04:30\" in cream type, "
                         "then the saved build as two rows of six icons with gold diamond pips (greatsword 3 pips, spiked flail 2, fireball 3, longbow 1, frost horn 1, thunder bell 1; arrow fletching 2, horse barding 1, grimoire book 2, whetstone 1, then two empty places); "
                         "then the dark iron LEVEL SELECT button with \"Borderland Keep \u2022 Level 4\" from 45 to 59 percent, and UPGRADES from 62 to 75 percent. ")
        if k == 2: b += (PLAIN + "It sits from 22 to 28 percent. Then the gold LEVEL SELECT button with the gold focus ring, its lines \"Borderland Keep \u2022 Level 4\" and \"Longest survived 04:30\", from 31 to 52 percent, and the dark iron UPGRADES button from 56 to 71 percent. ")
        if k == 3: b += (FIX3 + "The gold LEVEL SELECT button with the gold focus ring from 22 to 40 percent, UPGRADES from 43 to 55 percent, and from 74 to 90 percent: " + TIPS.format(cap="2.9 percent of the screen's height"))
        if k == 4: b += ("A gold \"View victory\" button with a crimson sunburst seal at its left and the gold focus ring from 23 to 35 percent, then the dark iron LEVEL SELECT button with \"Borderland Keep \u2022 Level 10\" from 39 to 55 percent and UPGRADES from 59 to 73 percent. ")
        b += "The STORE button carries the gold NEW badge of image 5 on the top edge at its upper right, overlapping the frame. " + KNIGHT
        if k == 1:
            imgs = [(W + "refs/frames/UI33-1_m1_2556.png", "the Round 5 computer Main menu set on the true 2556 by 1179 frame by code: follow it for the buttons, the icons, the words and the order."),
                    (KIT17, "the interface kit UI17-1: copy its gold header lettering, gold primary button, dark iron secondary buttons and square gear button; its words belong to the kit and are not copied."),
                    (W + "refs/KN1-1.png", "the knight on his warhorse."), (W + "refs/UI10-4.png", "the menu painting: sky, keep and hills."), NEWB]
        else:
            imgs = [(W + f"refs/frames/UI33-1_m{k}_2556.png", "the Round 5 computer Main menu of this state set on the true 2556 by 1179 frame by code: follow it for the buttons, the icons, the words and the order."),
                    (W + "gen/UI68-4_m1_t1.png", "state 1 of this same screen, already drawn: keep its painting, knight, crest, coin plate, NEW badge and type sizes; its gear button and its STORE, STABLE, CODEX row are drawn too small there, so draw them larger, at the sizes given below; change only what this state changes."),
                    (W + "refs/KN1-1.png", "the knight on his warhorse."), (W + "refs/UI10-4.png", "the menu painting: sky, keep and hills."),
                    (KIT17, "the interface kit UI17-1: its words are not copied.")]
            b = b.replace("NEW badge of image 5", "NEW badge of image 2") + " The gear button and the three bottom buttons are clearly taller than in image 2: each bottom button is one eighth of the screen's height tall (147 pixels of 1179), the gear a square of the same height."
        S.append(dict(pic=f"UI68-4_m{k}", dev="sideways", name=MNAME[k], images=imgs, body=b, words=MW[k], stale=STALE_M + ["BACK"]))
    return S



TABS = ["Sound", "Display", "Danger Marks", "Controls", "Gameplay", "Save"]
HEAD = ["BACK", "SETTINGS"]
SAVEW = HEAD + TABS + ["Save status", "Saved on this device", "Export save code", "Import save code", "Delete save", "Credits"]
TAKEW = HEAD + TABS + ["Save status", "Dusk Knight is open in another tab", "Take over", "Export save code", "Import save code", "Delete save", "Credits"]
IMPW = ["IMPORT SAVE", "Save version 1", "Lands and levels cleared", "Borderland Keep 9/10", "Gold", "4,825", "Unlocked mounts", "Destrier", "Unlocked weapons", "Greatsword",
        "This replaces this profile and any saved run. It does not combine them.", "CANCEL", "IMPORT"]
BADW = ["IMPORT SAVE", "DK1.eyJ4IjoxfR.bda3d084", "This code could not be read. Your save has not changed.", "CANCEL", "IMPORT"]
DEL1W = ["DELETE LOCAL SAVE?", "This removes progress and any saved run on this device only.", "CANCEL", "CONTINUE"]
DEL2W = ["DELETE THIS SAVE FOR GOOD?", "This cannot be undone. Exports and saves on other devices are not affected.", "CANCEL", "DELETE SAVE"]
HELP = "Arrows at the screen edge to chests, shrines and elites. Danger warnings always show."
STALE_S = ["ROUGELITE", "DUSK NIGHT", "Language", "English", "Off-screen arrows", "Colour-safe marks", "ride"]
VERM = ("The DELETE SAVE button is filled with a bright hot vermilion, an orange-red like fresh enamel (about RGB 235, 95, 35), clearly brighter and more orange than the dark crimson wax seal at the top of the dialog, "
        "keeping its gold trim; its label \"DELETE SAVE\" is in near-black dark brown capitals so it reads strongly on the bright fill. CANCEL beside it carries the glowing gold focus ring (the default focus). ")
DIS = ("\"Import save code\" and \"Delete save\" are disabled: dimmed grey iron buttons with grey type, no gold and no glow. \"Export save code\" and \"Credits\" stay bright and active, exactly as in image 1. ")
DIMBEH = "Behind the dialog the Settings screen is dimmed to about a third of its brightness and softly blurred, so none of its words can be read. "
PILLS = ("Each row's control (an On toggle pill, a slider or a stepper with two arrows) is tall and wide enough for a fingertip. ")
def ui69():
    S = []
    S.append(dict(pic="UI69-1_m8", dev="computer", name="Settings, Save opened from Pause: Import and Delete disabled",
                  images=[(R5 + "UI34-1/m1.jpg", "the Round 5 computer Settings screen (Save tab) to edit."),
                          (R5 + "UI26-1/m1.jpg", "the paused run on Borderland Keep: used only for the dim courtyard ground and frozen enemies behind the panel.")],
                  body=("This picture is an edit of image 1: keep the Settings panel exactly (the wax seal and laurel, SETTINGS, BACK, the six category tabs with Save selected, \"Save status\" and \"Saved on this device\", the four buttons, every word and its place). "
                        "Change two things only. First, Settings was opened from Pause: around the panel, instead of the sunset hills, the paused run of image 2 shows, the sunlit courtyard ground with frozen enemies, dimmed to about half brightness; "
                        "the PAUSED menu, the run HUD and every number of image 2 are not drawn. Second, " + DIS),
                  words=SAVEW, stale=STALE_S + ["PAUSED", "RESUME", "07:42", "624", "2,504"]))
    S.append(dict(pic="UI69-1_m5", dev="computer", name="Settings, delete step 2: DELETE THIS SAVE FOR GOOD?",
                  images=[(R5 + "UI34-1/m5.jpg", "the Round 5 computer delete dialog to edit.")],
                  body="This picture is an edit of image 1; keep everything exactly (the frame, the dimmed Settings behind, the dialog, its heading, body line, both buttons and their places) and change only the DELETE SAVE button's colours. " + VERM,
                  words=HEAD + TABS + DEL2W, wordsNote="The Settings words behind stay as dim as in image 1.", stale=STALE_S))
    S.append(dict(pic="UI69-2_m8", dev="ipad", name="Settings, Save opened from Pause: Import and Delete disabled",
                  images=[(R5 + "UI34-2/m1.jpg", "the Round 5 iPad Settings screen (Save tab) to edit."),
                          (R5 + "UI26-2/m1_t2.jpg", "the paused run on Borderland Keep: used only for the dim courtyard ground and frozen enemies behind the panel.")],
                  body=("This picture is an edit of image 1: keep the Settings layout exactly (header, BACK, the large two-by-three category tiles with Save selected, the Save pane, every word and its place) and every control at least as large as in image 1. "
                        "Change two things only. First, Settings was opened from Pause: around the panel, instead of the sunset hills, the paused run of image 2 shows, the sunlit courtyard ground with frozen enemies, dimmed to about half brightness; "
                        "the PAUSED menu, the run HUD and every number of image 2 are not drawn. Second, " + DIS),
                  words=SAVEW, stale=STALE_S + ["PAUSED", "RESUME", "07:42", "624", "2,504"]))
    S.append(dict(pic="UI69-2_m5", dev="ipad", name="Settings, delete step 2: DELETE THIS SAVE FOR GOOD?",
                  images=[(R5 + "UI34-2/m5.jpg", "the Round 5 iPad delete dialog to edit.")],
                  body=("This picture is an edit of image 1; keep the dimmed Settings behind, the dialog, its heading and body line. Change two things: make the CANCEL and DELETE SAVE buttons taller and wider, "
                        "each at least 6.3 percent of the screen's height tall and 4.7 percent of its width wide (the dialog grows a little to hold them), and recolour DELETE SAVE. ") + VERM,
                  words=HEAD + TABS + DEL2W, wordsNote="The Settings words behind stay as dim as in image 1.", stale=STALE_S))
    S.append(dict(pic="UI69-2_m6", dev="ipad", name="Settings, Display with the Progress cannot be saved banner and the Guide arrows help line",
                  images=[(R5 + "UI34-2/m6.jpg", "the Round 5 iPad Display settings to edit.")],
                  body=("This picture is an edit of image 1; keep the header, BACK, the \"Progress cannot be saved\" banner with its \"Retry save\" and \"Export code\" buttons, the two-by-three category tiles with Display active. "
                        "Change the right-hand Display list only: it becomes a scrolling list with a visible gold scrollbar at its right edge, its thumb near the top, so fewer rows show and each is bigger: "
                        "every row at least 6.3 percent of the screen's height tall. The rows shown, top to bottom: \"Health bar under mount\" On, \"Blood\" On, \"Effect brightness\" slider 100%, \"Screen shake\" slider 100%, \"Flashing\" On, \"Reduce motion\" Auto, "
                        "\"Damage numbers\" Big hits, then \"Guide arrows\" On with the gold focus ring and under it its help line in cream type with capitals at least 1.2 percent of the screen's height tall; the list's lower rows are cut off by the scroll. "
                        "Row labels have capitals at least 1.5 percent of the screen's height tall. Buttons Retry save and Export code are at least 6.3 percent of the screen's height tall. " + PILLS),
                  words=HEAD + TABS + ["Progress cannot be saved", "Retry save", "Export code", "Health bar under mount", "On", "Blood", "Effect brightness", "100%", "Screen shake", "Flashing", "Reduce motion", "Auto", "Damage numbers", "Big hits", "Guide arrows", HELP],
                  wordsNote="\"On\" appears on each toggle and \"100%\" on both sliders.", stale=STALE_S))
    # upright phone, drawn again
    PHS = ("Draw the whole screen again inside the true tall shape of image 1 (its blurred side strips are only filler showing the shape; paint right out to both edges), following image 1 for the look and the words. "
           "A dark riveted iron Settings screen fills the phone from 8 to 92 percent of the height over a dim sunset backdrop of ruined keep and hills. "
           "Header, from 8 to 17 percent: the crimson wax seal on gold laurel over the gold SETTINGS title, centred, and a square-ish BACK button with a gold arrow at the left, at least 13 percent of the width wide and 6 percent of the height tall. "
           "Every button, tab, row and toggle is at least 13 percent of the screen's width wide and 6 percent of its height tall (144 pixels at 1179 by 2556); setting labels have capitals at least 2.9 percent of the width tall; no line of type has capitals under 2.0 percent of the width. ")
    TABG = ("Under the header, from 18 to 31 percent, the six category tabs as a two-row grid of three, each tab a third of the width and 6 percent of the height tall: Sound, Display, Danger Marks, then Controls, Gameplay, Save; the {act} tab is the gold one. ")
    SAVEB = ("Under the tabs, from 33 to 90 percent, the Save pane, one full-width row per item, each 7 percent of the height tall with clear gaps: a status row \"Save status\" with \"{status}\" at its right{take}; "
             "then the buttons \"Export save code\", \"Import save code\", \"Delete save\" and, after a larger gap, \"Credits\". ")
    MOD = ("Over it, a full-width dialog with a crimson wax seal on gold laurel at its top, nearly the full width of the screen, centred between 22 and 80 percent of the height; its two buttons sit side by side at its bottom, each nearly half the dialog's width and 7 percent of the screen's height tall. " + DIMBEH)
    ph = []
    ph.append((1, "Settings, Save opened from Title or Main menu", SAVEW, PHS + TABG.format(act="Save") + SAVEB.format(status="Saved on this device", take="") + "All four buttons are active.", "UI34-1/m1.jpg", "the computer Settings, Save tab: its look and its words."))
    ph.append((2, "Settings, Import save: the valid code preview", HEAD + TABS + IMPW, MOD + ("The dialog: heading \"IMPORT SAVE\", the line \"Save version 1\", then four preview rows, each label at the left and value at the right in cream type: \"Lands and levels cleared\" with \"Borderland Keep 9/10\", \"Gold\" with \"4,825\", \"Unlocked mounts\" with \"Destrier\", \"Unlocked weapons\" with \"Greatsword\"; "
                "a warning row with a small gold warning triangle and \"This replaces this profile and any saved run. It does not combine them.\" on two lines; then CANCEL (dark iron) and IMPORT (gold, with the gold focus ring)."), "UI34-1/m1.jpg", "the computer Settings: its look."))
    ph.append((3, "Settings, Import save: a code that cannot be read", HEAD + TABS + BADW, MOD + ("The dialog: heading \"IMPORT SAVE\", a full-width dark code field holding \"DK1.eyJ4IjoxfR.bda3d084\", 7 percent of the screen's height tall; "
                "under it a small gold warning triangle and \"This code could not be read. Your save has not changed.\" on two lines; then CANCEL with the gold focus ring and IMPORT disabled (dimmed grey)."), "UI34-1/m1.jpg", "the computer Settings: its look."))
    ph.append((4, "Settings, delete step 1: DELETE LOCAL SAVE?", HEAD + TABS + DEL1W, MOD + "The dialog: heading \"DELETE LOCAL SAVE?\", the body \"This removes progress and any saved run on this device only.\" on two or three lines in cream type, then CANCEL with the gold focus ring and CONTINUE (dark iron).", "UI34-1/m1.jpg", "the computer Settings: its look."))
    ph.append((5, "Settings, delete step 2: DELETE THIS SAVE FOR GOOD?", HEAD + TABS + DEL2W, MOD + "The dialog: heading \"DELETE THIS SAVE FOR GOOD?\" on two lines, the body \"This cannot be undone. Exports and saves on other devices are not affected.\" in cream type, then CANCEL and DELETE SAVE. " + VERM, "UI34-1/m1.jpg", "the computer Settings: its look."))
    ph.append((6, "Settings, Display with the Progress cannot be saved banner and the Guide arrows help line",
               HEAD + TABS + ["Progress cannot be saved", "Retry save", "Export code", "Reduce motion", "Auto", "Damage numbers", "Big hits", "Guide arrows", "On", HELP, "Text size", "100%", "Graphics quality", "High", "Frame cap", "60"],
               PHS.replace("Header, from 8 to 17 percent", "Header, from 8 to 16 percent") + ("From 16 to 23 percent a full-width banner with a small gold warning triangle and \"Progress cannot be saved\", and under it in the same banner two buttons side by side, \"Retry save\" and \"Export code\". " +
               TABG.format(act="Display").replace("from 18 to 31 percent", "from 24 to 37 percent") +
               "From 38 to 91 percent the Display list scrolls, with a visible gold scrollbar at its right edge, its thumb about half way down: the rows above are scrolled out of view. Rows shown, each 7 percent of the height tall: \"Reduce motion\" with a stepper \"Auto\", \"Damage numbers\" with a stepper \"Big hits\", "
               "\"Guide arrows\" with an On toggle and the gold focus ring, its help line under it in cream type with capitals at least 2.3 percent of the screen's width tall, \"Text size\" with a stepper \"100%\", \"Graphics quality\" with a stepper \"High\", \"Frame cap\" with a stepper \"60\". " + PILLS),
               "UI34-1/m6.jpg", "the computer Display settings with the banner: its look and its words."))
    ph.append((7, "Settings, the game is open in another tab: Take over", TAKEW, PHS + TABG.format(act="Save") + SAVEB.format(status="Dusk Knight is open in another tab", take=" on two lines, and under it a full-width gold \"Take over\" button with the gold focus ring") +
               "\"Export save code\", \"Import save code\" and \"Delete save\" are disabled (dimmed grey, no gold); \"Credits\" stays active.", "UI34-1/m1.jpg", "the computer Settings, Save tab: its look and its words."))
    ph.append((8, "Settings, Save opened from Pause: Import and Delete disabled", SAVEW, PHS + TABG.format(act="Save") + SAVEB.format(status="Saved on this device", take="") + DIS.replace(", exactly as in image 1", ""), "UI34-1/m1.jpg", "the computer Settings, Save tab: its look and its words."))
    for k, nm, ws, body, ref, role in ph:
        imgs = [(W + f"refs/frames/UI34-3_m{min(k, 7) if k != 8 else 1}_1179.png", "the Round 5 upright-phone Settings set on the true 1179 by 2556 frame by code: its shape, look and words."),
                (R5 + ref, role), (KIT17, "the interface kit UI17-1: its dark iron panels, toggles, steppers, buttons and type; its words are not copied.")]
        if k > 1: imgs.append((W + "gen/UI69-3_m1_t1.png", "moment 1 of this same screen, already drawn: keep its header, backdrop, type sizes and control sizes."))
        S.append(dict(pic=f"UI69-3_m{k}", dev="phone", name=nm, images=imgs, body=body, words=ws, stale=STALE_S + (["PAUSED"] if k == 8 else []),
                      wordsNote=("Behind the dialog the dimmed Settings words are not readable." if k in (2, 3, 4, 5) else None)))
    # sideways, drawn again
    SWS = ("Draw the whole screen again inside the true wide shape of image 1 (its blurred side strips are only filler showing the shape; paint right out to both edges), following image 1 for the look and the words. "
           "A dark riveted iron Settings panel fills the screen from 3 to 97 percent of the width and 3 to 97 percent of the height over a dim sunset backdrop. "
           "Header, from 3 to 16 percent of the height: the crimson wax seal on gold laurel over the gold SETTINGS title, centred, and the BACK button with a gold arrow at the left, at least 6 percent of the width wide and 12.5 percent of the height tall. "
           "Every button, tab and row is at least 12.5 percent of the screen's height tall (144 pixels at 2556 by 1179); setting labels have capitals at least 2.9 percent of the height tall; no line of type has capitals under 2.0 percent of the height. ")
    RAIL = ("Below the header on the left, from 4 to 24 percent of the width, the category rail scrolls, with a thin gold scrollbar at its right edge: it shows five tabs, each 13 percent of the height tall, {tabs}; the {act} tab is the gold one, the sixth tab is scrolled out of view. ")
    SAVR = ("On the right, from 27 to 95 percent of the width, the Save pane, its rows each 13 percent of the height tall with small gaps: a status row \"Save status\" with \"{status}\" at its right{take}; then \"Export save code\", \"Import save code\", \"Delete save\" and \"Credits\". ")
    SMOD = ("Over it, a large centred dialog with a crimson wax seal on gold laurel at its top, from 20 to 80 percent of the width and 8 to 94 percent of the height; its two buttons sit side by side at its bottom, each about a fifth of the screen's width wide and 13 percent of the screen's height tall. " + DIMBEH)
    sw = [(1, "Settings, Save opened from Title or Main menu", SAVEW, SWS + RAIL.format(tabs="Display, Danger Marks, Controls, Gameplay and Save (Sound is scrolled out of view above)", act="Save") + SAVR.format(status="Saved on this device", take="") + "All four buttons are active.", "m1"),
          (8, "Settings, Save opened from Pause: Import and Delete disabled", SAVEW, SWS + RAIL.format(tabs="Display, Danger Marks, Controls, Gameplay and Save (Sound is scrolled out of view above)", act="Save") + SAVR.format(status="Saved on this device", take="") +
               DIS.replace("exactly as in image 1", "exactly as in image 2") + "Settings was opened from Pause: around the panel the paused run of image 4 shows, the sunlit courtyard ground with frozen enemies, dimmed to about half brightness; the PAUSED menu, the run HUD and every number of image 4 are not drawn.", "m1"),
          (2, "Settings, Import save: the valid code preview", HEAD + TABS + IMPW, SMOD + ("The dialog: heading \"IMPORT SAVE\", the line \"Save version 1\", then four preview rows, each label at the left and value at the right in cream type: \"Lands and levels cleared\" with \"Borderland Keep 9/10\", \"Gold\" with \"4,825\", \"Unlocked mounts\" with \"Destrier\", \"Unlocked weapons\" with \"Greatsword\"; "
                "a warning row with a small gold warning triangle and \"This replaces this profile and any saved run. It does not combine them.\"; then CANCEL (dark iron) and IMPORT (gold, with the gold focus ring). Every line of type has capitals at least 2.0 percent of the screen's height tall."), "m2"),
          (3, "Settings, Import save: a code that cannot be read", HEAD + TABS + BADW, SMOD + ("The dialog: heading \"IMPORT SAVE\", a wide dark code field holding \"DK1.eyJ4IjoxfR.bda3d084\", 13 percent of the screen's height tall; under it a small gold warning triangle and \"This code could not be read. Your save has not changed.\"; "
                "then CANCEL with the gold focus ring and IMPORT disabled (dimmed grey)."), "m3"),
          (4, "Settings, delete step 1: DELETE LOCAL SAVE?", HEAD + TABS + DEL1W, SMOD + "The dialog: heading \"DELETE LOCAL SAVE?\", the body \"This removes progress and any saved run on this device only.\" in cream type, then CANCEL with the gold focus ring and CONTINUE (dark iron).", "m4"),
          (5, "Settings, delete step 2: DELETE THIS SAVE FOR GOOD?", HEAD + TABS + DEL2W, SMOD + "The dialog: heading \"DELETE THIS SAVE FOR GOOD?\", the body \"This cannot be undone. Exports and saves on other devices are not affected.\" in cream type, then CANCEL and DELETE SAVE. " + VERM, "m5"),
          (6, "Settings, Display with the Progress cannot be saved banner and the Guide arrows help line",
               HEAD + TABS + ["Progress cannot be saved", "Retry save", "Export code", "Damage numbers", "Big hits", "Guide arrows", "On", HELP, "Text size", "100%"],
               SWS + ("From 17 to 30 percent of the height a full-width banner with a small gold warning triangle and \"Progress cannot be saved\" at the left and the two buttons \"Retry save\" and \"Export code\" at the right, each 12.5 percent of the height tall. " +
               RAIL.format(tabs="Sound, Display, Danger Marks, Controls and Gameplay (Save is scrolled out of view below)", act="Display").replace("Below the header", "Below the banner").replace("each 13 percent", "each 12.5 percent") +
               "On the right, from 27 to 95 percent of the width and 32 to 96 percent of the height, the Display list scrolls, with a visible gold scrollbar at its right edge, its thumb about half way down. Rows shown, each 13 percent of the height tall: \"Damage numbers\" with a stepper \"Big hits\", "
               "\"Guide arrows\" with an On toggle and the gold focus ring, its help line under it in cream type with capitals at least 2.3 percent of the screen's height tall, then \"Text size\" with a stepper \"100%\"; the other rows are scrolled out of view. " + PILLS), "m6"),
          (7, "Settings, the game is open in another tab: Take over", TAKEW, SWS + RAIL.format(tabs="Display, Danger Marks, Controls, Gameplay and Save (Sound is scrolled out of view above)", act="Save") +
               SAVR.format(status="Dusk Knight is open in another tab", take=", and a gold \"Take over\" button with the gold focus ring at the row's right end").replace("rows each 13 percent", "rows each 12.5 percent") +
               "\"Export save code\", \"Import save code\" and \"Delete save\" are disabled (dimmed grey, no gold); \"Credits\" stays active. The pane scrolls if it must, with a thin gold scrollbar.", "m7")]
    for k, nm, ws, body, ref in sw:
        imgs = [(W + f"refs/frames/UI34-4_{ref}_2556.png", "the Round 5 sideways-phone Settings of this state set on the true 2556 by 1179 frame by code: its look and its words.")]
        if k == 1: imgs += [(KIT17, "the interface kit UI17-1: its dark iron panels, buttons and type; its words are not copied.")]
        else: imgs += [(W + "gen/UI69-4_m1_t1.png", "moment 1 of this same screen, already drawn: keep its header, backdrop, type sizes and control sizes."), (KIT17, "the interface kit UI17-1: its words are not copied.")]
        if k == 8: imgs.append((R5 + "UI26-4/m1.jpg", "the paused run on Borderland Keep: used only for the dim courtyard ground and frozen enemies around the panel."))
        S.append(dict(pic=f"UI69-4_m{k}", dev="sideways", name=nm, images=imgs, body=body, words=ws, stale=STALE_S + (["PAUSED", "07:42", "624", "2,504"] if k == 8 else []),
                      wordsNote=("Behind the dialog the dimmed Settings words are not readable." if k in (2, 3, 4, 5) else None)))
    return S



def ui68_r2():
    """UI68 take 2 after painter_cd's written faults (one retake each)."""
    import copy
    d = {x["pic"]: x for x in ui68()}; S = []
    x = copy.deepcopy(d["UI68-2_m3"]); x["take"] = 2
    x["images"].append((W + "gen/UI68-2_m3_t1.png", "the earlier take of this edit: its button sizes, coin plate, tips and NEW badge are right; copy them, but its STABLE and CODEX buttons were not drawn locked."))
    x["body"] += ("STABLE and CODEX are clearly drawn locked on the buttons themselves: each of the two buttons is dimmed to dull grey iron with grey type and no gold glow, and a grey padlock is drawn on the button at its left, in place of the horse head and book icons, "
                  "exactly like the locked STABLE and CODEX of image 1. STORE stays bright and active.")
    S.append(x)
    PH_ROOM = (" Nothing of the interface is drawn in the top 9 percent or the bottom 9 percent of the height: only painted sky at the top and painted grass at the bottom, so the whole interface fits between 9 and 91 percent of the height.")
    for k in (1, 2, 3, 4):
        x = copy.deepcopy(d[f"UI68-3_m{k}"]); x["take"] = 2; b = x["body"]
        b = b.replace("from 8 to 14 percent of the height, at the top right", "from 9 to 17 percent of the height, at the top right")
        b = b.replace("a square 13 percent of the screen's width across", "a large square 18 percent of the screen's width across, clearly bigger than the gear of image 4 and at least as tall as the coin plate")
        b = b.replace("From 15 to 25 percent the DUSK KNIGHT title", "From 18 to 27 percent the DUSK KNIGHT title")
        if k == 1:
            b = b.replace("from 84 to 91 percent of the height, the row of three buttons STORE, STABLE and CODEX, each about a third of the width and 6 percent of the screen's height tall",
                          "from 81 to 90 percent of the height, the row of three buttons STORE, STABLE and CODEX, each about a third of the width and 9 percent of the screen's height tall, clearly taller than the row of image 4")
            b = b.replace("from 44 to 66 percent of the height", "from 39 to 60 percent of the height").replace("from 68 to 75 percent", "from 62 to 70 percent").replace("UPGRADES from 77 to 82.5 percent", "UPGRADES from 72 to 79 percent")
        else:
            b = b.replace("from 84 to 91 percent of the height, the row", "from 83 to 90 percent of the height, the row")
            if k == 3: b = b.replace("and from 82 to 91 percent: Under", "and from 82 to 90 percent: Under")
        x["body"] = b + PH_ROOM
        x["images"].append((W + (f"gen/UI68-3_m{k}_t1.png"), "the earlier drawn take of this screen: keep its painting, knight, crest, words and look, but its gear button and bottom buttons came out too small and it ran too near the top and bottom edges."))
        S.append(x)
    for k in (1, 2, 3):
        x = copy.deepcopy(d[f"UI68-4_m{k}"]); x["take"] = 2; b = x["body"]
        b = b.replace("a square 13 percent of the screen's height across", "a large square 16 percent of the screen's height across, clearly bigger than the gear of the earlier take")
        b = b.replace("from 5 to 18 percent of the height, the coin plate", "from 3 to 19 percent of the height, the coin plate")
        if k == 1:
            b = b.replace("from 3 to 19 percent of the height, one crest", "from 2 to 15 percent of the height, one crest")
            b = b.replace("from 78 to 91 percent of the height, the row STORE, STABLE and CODEX, each a third of the column wide and 12.5 percent of the screen's height tall",
                          "from 79 to 96 percent of the height, the row STORE, STABLE and CODEX, each a third of the column wide and 16 percent of the screen's height tall")
            b = b.replace("from 21 to 42 percent", "from 17 to 37 percent").replace("from 45 to 59 percent", "from 40 to 57 percent").replace("UPGRADES from 62 to 75 percent", "UPGRADES from 60 to 76 percent")
            b += " Every button is clearly taller than in the earlier take (image 2): LEVEL SELECT, UPGRADES, STORE, STABLE, CODEX and the gear are each at least one sixth of the screen's height tall (196 pixels of 1179)."
            x["images"][1] = (W + "gen/UI68-4_m1_t1.png", "the earlier drawn take of this screen: keep its painting, knight, crest, words, interface look and type, but its gear and buttons came out too small.")
        else:
            x["images"][1] = (W + "gen/UI68-4_m1_t2.png", "moment 1 of this same screen, already drawn: keep its painting, knight, crest, type sizes and control sizes.")
            b += " The gear button at the top right is a large square at least one sixth of the screen's height across (196 pixels of 1179), as big as in image 2."
            if k == 3:
                b = b.replace("their capital letters are at least 2.9 percent of the screen's height tall", "their capital letters are at least 3.6 percent of the screen's height tall, each tip in sentence case exactly as written (a capital first letter, the rest small letters, never all capitals)")
        x["body"] = b
        S.append(x)
    return S


SPECS = {"UI67": ui67(), "UI68": ui68(), "UI69": ui69(), "UI68R2": ui68_r2()}


# ---------------- UI71 Land view ----------------
L4W = ["BORDERLAND KEEP", "BACK", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "LEVEL 4", "FEATURED EVENT", "Ring or wall", "BOSSES", "Brigand Quarrelmaster", "3:30",
       "Giant Battering Rammer", "7:00", "Battlement Gargoyle", "10:00", "LENGTH 10:00", "FIRST CLEAR REWARD", "+200", "START"]
L3W = ["BORDERLAND KEEP", "BACK", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "LEVEL 3", "Cleared", "BOSSES", "Siege-Breaker Ogre", "3:30", "Fox Plunder-Rider", "7:00",
       "Powder-Badger", "10:00", "LENGTH 10:00", "START"]
L5W = ["BORDERLAND KEEP", "BACK", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "LEVEL 5", "Win the level before", "A weapon can be found on this level", "FEATURED EVENT", "Crow Sweep",
       "BOSSES", "Powder-Badger", "3:30", "Battlement Gargoyle", "7:00", "Dread Siege-Breaker Ogre", "10:00", "LENGTH 10:00", "FIRST CLEAR REWARD", "+200"]
L10W = ["BLACKWOOD WEALD", "BACK", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "LEVEL 10", "FEATURED EVENT", "The lord", "BOSSES", "Dread Wolfmother Thane", "5:00", "Dread Hollow Sentinel", "10:00",
        "The Horned Warden", "15:00", "LENGTH 15:00", "Longest survived 15:00", "Best lord fight", "FIRST CLEAR REWARD", "+500", "START"]
STALE_L = ["ROUGELITE", "DUSK NIGHT", "1,240", "6:40", "Best 8:21", "BEST TIME", "8:21", "SIEGE-BREAKER OGRE", "CASTELLAN VANE", "WORLD MAP", "SCORCHED WASTES", "BLIGHTED MIRE", "FROSTPEAK PASS", "ASHEN CITADEL", "0/10", "3/10"]
UI12 = (W + "refs/UI12-1_t2.png", "the Round 4 World Map UI12-1: used only for the look of its dense cool grey-blue fog rolling over the lands not yet reached; its words, plaques, flags and map are not copied.")
FOG = ("Dense cool grey-blue fog, the same thick rolling mist that lies over the unreached lands of image 2, covers all the ground around seals 5 to 10: it greys out and softens the grass, ruins, river and bridge there, "
       "so that ground is dull, pale and nearly colourless with almost no detail or texture showing through, while the ground around seals 1 to 4 stays bright sunlit green with full detail. The fog's edge runs between seal 4 and seal 5. "
       "Seals 5 to 10 stay crisp, dark and fully readable on top of the fog, each a dark iron disc with its gold number and small padlock, not fogged.")
BADGE = ("On seal 5 and on seal 8 a found-weapon badge is attached: a round badge about half the seal's width, overlapping the seal's upper right rim, a pale cream-gold enamel disc with a thin dark rim holding one solid black silhouette, "
         "on seal 5 a ring of flames (the Pyre Nova), on seal 8 three standing rune stones (the Rune Stones); the black shape on the pale disc is sharp and high in contrast. "
         "No loose dark shapes lie on the grass anywhere: the faint ring of fire and the faint stones on the ground in image 1 are gone.")
def ui71():
    S = []
    keep = {1: "the crimson rider beside seal 4, seal 4's golden glint, and the right-hand LEVEL 4 panel with every word in it",
            2: "seal 3 highlighted with its gold focus ring, the rider beside seal 4, and the right-hand LEVEL 3 panel with every word in it",
            3: "seal 5 selected with its gold focus ring, the rider beside seal 4, and the right-hand locked LEVEL 5 panel with every word in it and no START button"}
    nm = {1: "Land view, Borderland Keep, Level 4 open", 2: "Land view, Borderland Keep, Level 3 cleared", 3: "Land view, Borderland Keep, Level 5 locked"}
    ws = {1: L4W, 2: L3W, 3: L5W}
    for k in (1, 2, 3):
        S.append(dict(pic=f"UI71-1_m{k}", dev="computer", name=nm[k], images=[(R5 + f"UI36-1/m{k}.jpg", "the Round 5 computer Land view to edit."), UI12],
                      body=(f"This picture is an edit of image 1: keep everything exactly (the frame, the BORDERLAND KEEP heading plate, BACK, the route and all ten seals in their places, {keep[k]}, all sizes and places). "
                            "Change two things only. First: " + FOG + " Second: " + BADGE),
                      words=ws[k], wordsNote="\"Ring or wall\" has no full stop." if k == 1 else None, stale=STALE_L))
    for k in (1, 2, 3):
        S.append(dict(pic=f"UI71-2_m{k}", dev="ipad", name=nm[k], images=[(R5 + f"UI36-2/m{k}.jpg", "the Round 5 iPad Land view to edit."), UI12],
                      body=(f"This picture is an edit of image 1: keep the 4:3 frame, the heading plate, BACK, {keep[k]}, at their sizes and places. "
                            "Change three things only. First: " + FOG + " Second: " + BADGE +
                            " Third, the seals grow: every one of the ten numbered seals is at least 6.5 percent of the screen's width across (the rear seals 5 to 10 grow most, the route spreading a little over the map but keeping its order, shape and dashed path)."),
                      words=ws[k], wordsNote="\"Ring or wall\" has no full stop." if k == 1 else None, stale=STALE_L))
    for k in (1, 2, 3):
        extra = {1: " Third, the event line under FEATURED EVENT reads \"Ring or wall\" with no full stop after it.",
                 2: "",
                 3: (" Third, the side panel's lines grow so every line of type has capitals at least 2.4 percent of the screen's height tall; the panel may scroll, with a thin gold scrollbar at its right edge, "
                     "but every line of image 1's panel still shows: LEVEL 5 with its padlock, Win the level before, the found-weapon line, FEATURED EVENT and Crow Sweep, BOSSES and its three rows, LENGTH 10:00, FIRST CLEAR REWARD and +200; still no START button.")}[k]
        S.append(dict(pic=f"UI71-4_m{k}", dev="sideways", name=nm[k], images=[(R5 + f"UI36-4/m{k}.jpg", "the Round 5 sideways-phone Land view to edit."), UI12],
                      body=(f"This picture is an edit of image 1: keep the wide frame, the heading plate, BACK, {keep[k].replace('right-hand', 'side')}, at their sizes and places. "
                            "Change these things only. First: " + FOG + " Second: " + BADGE +
                            " Then the seals grow: every numbered seal on the route is at least 14 percent of the screen's height across; the route view may pan or crop slightly to fit them, but all ten seals still show." + extra),
                      words=ws[k], wordsNote="\"Ring or wall\" has no full stop." if k == 1 else None, stale=STALE_L + (["Ring or wall."] if k == 1 else [])))
    S.append(dict(pic="UI71-4_m4", dev="sideways", name="Land view, Blackwood Weald, Level 10, the lord", images=[(R5 + "UI36-4/m4.jpg", "the Round 5 sideways-phone Blackwood Weald Land view to edit.")],
                  body=("This picture is an edit of image 1: keep everything exactly (the wide frame, the BLACKWOOD WEALD heading plate, BACK, the dark forest, cleared seals 1 to 9 with gold ticks, open seal 10 with its lord flag, focus ring and rider, "
                        "and the right-hand LEVEL 10 panel with every word, the Best lord fight bar at 34 percent and START, all at their sizes and places). Change one thing only: the numbered seals on the route grow, "
                        "every one at least 14 percent of the screen's height across; the route view may pan or crop slightly to fit them, but all ten seals still show."),
                  words=L10W, stale=STALE_L))
    # upright phone, drawn again
    PH = ("Draw the whole screen again inside the true tall shape of image 1 (its blurred top and bottom bands are only filler showing the shape; paint right out to all edges), following image 1 for the route, the seals and the look; its words are not copied. "
          "Header, from 8 to 14 percent of the height: a dark iron heading plate with a crimson wax seal on top holding \"{land}\" in gold capitals, and at its left a BACK button with a gold left arrow and the word BACK, at least 15 percent of the width wide and 6.5 percent of the height tall. "
          "The route, from 15 to 49 percent of the height: the winding dashed path with the ten numbered seals 1 at the bottom left to 10 at the top, every seal a large disc at least 15 percent of the screen's width across, with clear ground between them. ")
    PANEL = ("The Level Panel, from 50 to 92 percent of the height: a dark riveted iron panel the full width with gold trim and a crimson wax seal on its top edge, its list scrolling, with a thin gold scrollbar at its right edge and the thumb at the top. "
             "Heading capitals at least 4 percent of the width tall; every other line in cream or gold type with capitals at least 3 percent of the width tall, on its own line, with the boss name at the left and its time at the right. ")
    STARTB = "At the panel's foot, from 85 to 91.5 percent of the height, the gold START button, at least 55 percent of the width wide and 6.5 percent of the height tall. "
    KEEPMAP = ("The Borderland Keep ground: green hills, ruined stone walls, a river and an arched stone bridge. Seals 1, 2 and 3 are crimson wax with a gold tick; seal 4 is crimson wax with a golden glint and the small crimson-plumed knight on his chestnut horse standing beside it; "
               "seals 5 to 10 are dark iron, each with its gold number and a small padlock. " + FOG.replace("of image 2", "of image 2") + " " + BADGE.replace(" the faint ring of fire and the faint stones on the ground in image 1 are gone.", " the shapes are only on the badges."))
    ph = {1: ("Land view, Borderland Keep, Level 4 open", L4W, "BORDERLAND KEEP", KEEPMAP + " Seal 4 is the selected one, with the gold focus ring. " + PANEL +
              "The panel lines, top to bottom: \"LEVEL 4\"; \"FEATURED EVENT\" with \"Ring or wall\" under it; \"BOSSES\", then three rows: \"Brigand Quarrelmaster\" \"3:30\"; \"Giant Battering Rammer\" \"7:00\"; \"Battlement Gargoyle\" \"10:00\"; then \"LENGTH 10:00\"; then \"FIRST CLEAR REWARD\" with a small stack of gold coins and \"+200\". " + STARTB),
          2: ("Land view, Borderland Keep, Level 3 cleared", L3W, "BORDERLAND KEEP", KEEPMAP + " Seal 3 is the selected one, with the gold focus ring; the knight still stands beside seal 4. " + PANEL +
              "The panel lines, top to bottom: \"LEVEL 3\"; \"Cleared\" with a small gold tick; \"BOSSES\", then three rows: \"Siege-Breaker Ogre\" \"3:30\"; \"Fox Plunder-Rider\" \"7:00\"; \"Powder-Badger\" \"10:00\"; then \"LENGTH 10:00\". No FEATURED EVENT line and no first-clear reward. " + STARTB),
          3: ("Land view, Borderland Keep, Level 5 locked", L5W, "BORDERLAND KEEP", KEEPMAP + " Seal 5 is the selected one, with the gold focus ring, still crisp above the fog; the knight still stands beside seal 4. " + PANEL +
              "The panel lines, top to bottom: \"LEVEL 5\" with a small padlock; \"Win the level before\"; a small black ring-of-flames shape on a pale cream-gold disc with \"A weapon can be found on this level\"; \"FEATURED EVENT\" with \"Crow Sweep\" under it; \"BOSSES\", then three rows: \"Powder-Badger\" \"3:30\"; \"Battlement Gargoyle\" \"7:00\"; \"Dread Siege-Breaker Ogre\" \"10:00\"; then \"LENGTH 10:00\"; then \"FIRST CLEAR REWARD\" with a small stack of gold coins and \"+200\". "
              "No START button: the panel's foot is plain dark iron."),
          4: ("Land view, Blackwood Weald, Level 10, the lord", L10W, "BLACKWOOD WEALD", "The scene is the dark old Blackwood Weald forest of image 2 (black oaks, moss, roots and a mossy stone arch), keeping the same route shape and seal positions as moment 1; no fog and no padlocks: "
              "seals 1 to 9 are crimson wax with a gold tick; seal 10 is crimson wax with a small lord flag, the gold focus ring and the small crimson-plumed knight on his chestnut horse beside it. " + PANEL +
              "The panel lines, top to bottom: \"LEVEL 10\"; \"FEATURED EVENT\" with \"The lord\" under it; \"BOSSES\", then three rows: \"Dread Wolfmother Thane\" \"5:00\"; \"Dread Hollow Sentinel\" \"10:00\"; \"The Horned Warden\" \"15:00\"; then \"LENGTH 15:00\"; \"Longest survived 15:00\"; "
              "\"Best lord fight\" with under it a long health bar with two small gold diamond phase marks dividing it into thirds, its crimson fill reaching 34 percent, just past the first mark; then \"FIRST CLEAR REWARD\" with a small stack of gold coins and \"+500\". " + STARTB)}
    for k in (1, 2, 3, 4):
        n, ws_, land, body = ph[k]
        imgs = [(W + "refs/frames/UI12-2_1179.png", "the Round 4 upright-phone Land view UI12-2 set on the true 1179 by 2556 frame by code: its shape, its route and seals and its bottom panel; its words are stale and not copied.")]
        if k == 4: imgs.append((R5 + "UI36-1/m4.jpg", "the Round 5 computer Blackwood Weald Level 10 view: its forest, its seals and its LEVEL 10 panel with the Best lord fight bar; its words are copied only as listed below."))
        else: imgs.append(UI12)
        imgs.append((KIT17, "the interface kit UI17-1: its dark iron panels, gold START button, seals and type; its words are not copied."))
        if k > 1: imgs.append((W + "refs/frames/UI71-3_m1_c_t1_1179.png", "moment 1 of this same screen, already drawn, set on the true frame by code: keep its header, route shape, seal sizes, panel, type sizes and button sizes, and keep everything a little inside the frame: the header's wax seal starts below 8 percent of the height and the panel's bottom rim ends above 92 percent."))
        S.append(dict(pic=f"UI71-3_m{k}", dev="phone", name=n, images=imgs, body=PH.format(land=land) + body, words=ws_,
                      wordsNote="\"Ring or wall\" has no full stop." if k == 1 else None, stale=STALE_L))
    return S
SPECS["UI71"] = ui71()


# ---------------- UI69 retake 1 (take 2), desk faults of 22:4x MT ----------------
VERM2 = ("The DELETE SAVE button is filled with a bright orange enamel, the colour of a ripe tangerine (about RGB 245, 125, 30), much lighter and more orange than the dark crimson wax seal at the top of the dialog, "
         "keeping its gold trim; its label \"DELETE SAVE\" is in solid black capitals so it reads very strongly on the light orange fill. CANCEL beside it carries the glowing gold focus ring (the default focus). ")
def ui69_r1():
    import inspect
    src = inspect.getsource(ui69).replace("def ui69():", "def _ui69_r1_src():")
    R = [("at least 13 percent of the width wide and 6 percent of the height tall. ", "at least 18 percent of the width wide and 8.5 percent of the height tall. "),
         ("Header, from 8 to 17 percent", "Header, from 8 to 18 percent"),
         ("Every button, tab, row and toggle is at least 13 percent of the screen's width wide and 6 percent of its height tall (144 pixels at 1179 by 2556)",
          "Every button, tab, row and toggle is at least 18 percent of the screen's width wide and 8.5 percent of its height tall (the finished picture must measure at least 144 pixels at 1179 by 2556, so draw them generously larger than that)"),
         ("from 18 to 31 percent, the six category tabs as a two-row grid of three, each tab a third of the width and 6 percent of the height tall",
          "from 19 to 38 percent, the six category tabs as a two-row grid of three with small gaps, each tab a third of the width and 9 percent of the height tall"),
         ("from 33 to 90 percent, the Save pane, one full-width row per item, each 7 percent of the height tall with clear gaps: a status row",
          "from 40 to 90 percent, the Save pane: a full-width status row 9 percent of the height tall,"),
         ("then the buttons \\\"Export save code\\\", \\\"Import save code\\\", \\\"Delete save\\\" and, after a larger gap, \\\"Credits\\\". ",
          "then the four buttons as a two-by-two grid with clear gaps, each nearly half the width wide and 9.5 percent of the height tall: \\\"Export save code\\\" and \\\"Import save code\\\" on the first row, \\\"Delete save\\\" and \\\"Credits\\\" on the second; each label may wrap onto two lines. "),
         ("each nearly half the dialog's width and 7 percent of the screen's height tall", "each nearly half the dialog's width and 9.5 percent of the screen's height tall"),
         ("7 percent of the screen's height tall; \"\n                \"under it", "9.5 percent of the screen's height tall; \"\n                \"under it"),
         ("Header, from 8 to 16 percent", "Header, from 8 to 17 percent"),
         ("From 16 to 23 percent a full-width banner with a small gold warning triangle and \\\"Progress cannot be saved\\\", and under it in the same banner two buttons side by side, \\\"Retry save\\\" and \\\"Export code\\\". ",
          "From 18 to 31 percent a full-width banner with a small gold warning triangle and \\\"Progress cannot be saved\\\", and under it in the same banner two buttons side by side, \\\"Retry save\\\" and \\\"Export code\\\", each nearly half the width wide and 8.5 percent of the height tall. "),
         ('.replace("from 18 to 31 percent", "from 24 to 37 percent")', '.replace("from 19 to 38 percent", "from 32 to 51 percent")'),
         ("From 38 to 91 percent the Display list scrolls", "From 52 to 92 percent the Display list scrolls"),
         ("Rows shown, each 7 percent of the height tall: \\\"Reduce motion\\\" with a stepper \\\"Auto\\\", \\\"Damage numbers\\\" with a stepper \\\"Big hits\\\", \"",
          "Rows shown, each 9 percent of the height tall with its control at least 9 percent tall: \\\"Damage numbers\\\" with a stepper \\\"Big hits\\\", \""),
         (", \\\"Text size\\\" with a stepper \\\"100%\\\", \\\"Graphics quality\\\" with a stepper \\\"High\\\", \\\"Frame cap\\\" with a stepper \\\"60\\\". \"", ", then \\\"Text size\\\" with a stepper \\\"100%\\\"; the rows above and below are scrolled out of view. \""),
         ("\"Reduce motion\", \"Auto\", \"Damage numbers\", \"Big hits\", \"Guide arrows\", \"On\", HELP, \"Text size\", \"100%\", \"Graphics quality\", \"High\", \"Frame cap\", \"60\"]",
          "\"Damage numbers\", \"Big hits\", \"Guide arrows\", \"On\", HELP, \"Text size\", \"100%\"]"),
         # sideways
         ("at least 6 percent of the width wide and 12.5 percent of the height tall. ", "at least 9 percent of the width wide and 17 percent of the height tall. "),
         ("Header, from 3 to 16 percent of the height", "Header, from 3 to 21 percent of the height"),
         ("Every button, tab and row is at least 12.5 percent of the screen's height tall (144 pixels at 2556 by 1179)",
          "Every button, tab and row is at least 17 percent of the screen's height tall and 9 percent of its width wide (the finished picture must measure at least 144 pixels at 2556 by 1179, so draw them generously larger than that)"),
         ("it shows five tabs, each 13 percent of the height tall, {tabs}; the {act} tab is the gold one, the sixth tab is scrolled out of view. ",
          "it shows {n} tabs, each 17 percent of the height tall with small gaps, {tabs}; the {act} tab is the gold one, the other tabs are scrolled out of view. "),
         ("the Save pane, its rows each 13 percent of the height tall with small gaps: a status row \\\"Save status\\\" with \\\"{status}\\\" at its right{take}; then \\\"Export save code\\\", \\\"Import save code\\\", \\\"Delete save\\\" and \\\"Credits\\\". ",
          "the Save pane: a full-width status row 17 percent of the height tall, \\\"Save status\\\" with \\\"{status}\\\" at its right{take}; then the four buttons as a two-by-two grid with small gaps, each nearly half the pane wide and 18 percent of the height tall: \\\"Export save code\\\" and \\\"Import save code\\\" on the first row, \\\"Delete save\\\" and \\\"Credits\\\" on the second. "),
         ("from 20 to 80 percent of the width and 8 to 94 percent of the height; its two buttons sit side by side at its bottom, each about a fifth of the screen's width wide and 13 percent of the screen's height tall",
          "from 18 to 82 percent of the width and 4 to 96 percent of the height; its two buttons sit side by side at its bottom, each about a quarter of the screen's width wide and 18 percent of the screen's height tall"),
         ("holding \\\"DK1.eyJ4IjoxfR.bda3d084\\\", 13 percent of the screen's height tall", "holding \\\"DK1.eyJ4IjoxfR.bda3d084\\\", 18 percent of the screen's height tall"),
         ("From 17 to 30 percent of the height a full-width banner", "From 22 to 41 percent of the height a full-width banner"),
         ("at the right, each 12.5 percent of the height tall. ", "at the right, each 17 percent of the height tall and 13 percent of the width wide. "),
         (".replace(\"each 13 percent\", \"each 12.5 percent\")", ""),
         ("from 27 to 95 percent of the width and 32 to 96 percent of the height, the Display list scrolls", "from 27 to 95 percent of the width and 43 to 97 percent of the height, the Display list scrolls"),
         ("Rows shown, each 13 percent of the height tall: ", "Rows shown, each 17 percent of the height tall with its control at least 17 percent tall: "),
         (".replace(\"rows each 13 percent\", \"rows each 12.5 percent\")", ""),
         ("tabs=\"Display, Danger Marks, Controls, Gameplay and Save (Sound is scrolled out of view above)\"", "n=\"four\", tabs=\"Danger Marks, Controls, Gameplay and Save (Sound and Display are scrolled out of view above)\""),
         ("tabs=\"Sound, Display, Danger Marks, Controls and Gameplay (Save is scrolled out of view below)\"", "n=\"three\", tabs=\"Sound, Display and Danger Marks (the other three are scrolled out of view below)\""),
         ("+ VERM", "+ VERM2"),
         ]
    miss = []
    for a, b in R:
        if a not in src: miss.append(a[:70])
        src = src.replace(a, b)
    assert not miss, miss
    g = dict(globals()); exec(src, g); S = g["_ui69_r1_src"]()
    want = {"UI69-1_m5"} | {"UI69-2_m6"} | {f"UI69-3_m{k}" for k in range(1, 9)} | {f"UI69-4_m{k}" for k in range(1, 9)}
    out = []
    for s in S:
        if s["pic"] not in want: continue
        s["take"] = 2
        s["images"] = [(p.replace("gen/UI69-3_m1_t1.png", "gen/UI69-3_m1_t2.png").replace("gen/UI69-4_m1_t1.png", "gen/UI69-4_m1_t2.png"), r) for p, r in s["images"]]
        if s["pic"] == "UI69-2_m6":
            s["body"] = ("This picture is an edit of image 1; keep the header, BACK, the \"Progress cannot be saved\" banner with its \"Retry save\" and \"Export code\" buttons, the two-by-three category tiles with Display active. "
                         "Change the right-hand Display list: it becomes a scrolling list with a visible gold scrollbar at its right edge, its thumb part way down, so only six rows show and each is much bigger: "
                         "every row at least 9.5 percent of the screen's height tall, and each row's control (an On toggle pill, a slider or a stepper with two arrows) at least 9.5 percent of the height tall and 7 percent of the width wide. "
                         "The rows shown, top to bottom: \"Effect brightness\" slider 100%, \"Screen shake\" slider 100%, \"Flashing\" On, \"Reduce motion\" Auto, \"Damage numbers\" Big hits, then \"Guide arrows\" On with the gold focus ring and under it its help line in cream type with capitals at least 1.3 percent of the screen's height tall; "
                         "the rows above and below are cut off by the scroll. Row labels have capitals at least 1.6 percent of the screen's height tall. "
                         "The kept banner buttons Retry save and Export code, BACK and the category tiles are each at least 9.5 percent of the screen's height tall and 7 percent of its width wide (the banner grows a little to hold them).")
            s["words"] = HEAD + TABS + ["Progress cannot be saved", "Retry save", "Export code", "Effect brightness", "100%", "Screen shake", "Flashing", "On", "Reduce motion", "Auto", "Damage numbers", "Big hits", "Guide arrows", HELP]
        out.append(s)
    assert len(out) == 18, len(out)
    return out
SPECS["UI69R1"] = ui69_r1()
