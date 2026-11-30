"""look_developer_a, Round 6: tests and notes data per sheet (read by r6/tn_a.py)."""
R5REF = "r6/refs/r5/"
SHEETS = {}

HUD_REST = "HUD values Level 1, 100 / 100, 00:00, gold 0, kills 0: a fresh profile's first ride (knight_health 100, game-plan/BALANCE.md; run.hud.* keys, GAME-PLAN-text.md)"
SHEETS["UI67"] = dict(
    workingPicks=[],
    planGaps=[
        "UI67-3 m1 and m2: the generator returned 794x1981 and drew the gear at y 65 to 190, above the y 130 band; both are cropped by code to rows 40 to 1762 instead (the bottom 219 rows are plain grass, std 8.0 and 7.3), so the gear stays whole. Source: r6/CONTRACT.md section 6, upright phone.",
        "UI67-3 m3: the generator drew the layout 1742 px tall (seal top y 171 to MAIN MENU frame y 1913) with the gear above it, so no 1722-row band holds all of it. By code (r6/code/UI67-3_m3_c_t2.py) the crop takes rows 181 to 1903 (the seal loses 10 px of its top rim, the MAIN MENU frame 10 px of its bottom rim) and lays the gear, cut from the same picture, enlarged 1.12x, into the crop's top right at y 11 to 110; it sits inside a real phone's status-bar strip. Take 1 of this by-code picture (gear moved unscaled, frame 49.5 x 45.0 pt) failed its own touch measure before delivery and is kept (CONTRACT section 9). A retake of UI67-3_m3 is the desk's call.",
        "UI67-4 m2 to m4: the drawn UI67-4 m1 is passed in beside the entry's pictures so the four moments keep one scene; the entry does not name it. Source: r6/tools/RUNNER6.md (later moments with moment 1 passed in).",
        "UI67-2 m4 and UI67-4 m4: the Pause button is MEASURED, not placed to the pixel of the Round 6 tables (SCREENS-run.md, Pause button, corrected (Round 6)): iPad drawn x 1331 to 1422, y 50 to 144 at 1448 wide (1883 to 2011, 71 to 204 at 2048; table 1932 to 2028, 74 to 170); sideways drawn x 1660 to 1796, y 56 to 195 at 1844 wide (2301 to 2489, 78 to 270 at 2556; table 2261 to 2405, 70 to 214). Both clear 48 x 48 pt.",
        "UI67-3 m4 waits for the Round 6 upright HUD UI56-1 (root's mail); it is sent when drawn.",
    ],
    passedIn=[R5REF + "UI32-1/m3_t2.jpg", R5REF + "UI32-1/m1.jpg", R5REF + "UI32-2/m3.jpg", R5REF + "UI32-2/m1.jpg", R5REF + "UI19-1/m1.jpg", R5REF + "UI19-2/m1.jpg", R5REF + "UI19-4/m1.jpg",
              "r6/refs/UI47-1_slot_rank_strip.png (cut from r5/refs/UI47-1.png)", "r6/refs/UI17-1.png (game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png)",
              "r6/refs/frames/UI32-3_m1_1179.png, _m2_, _m3_ (UI32-3 m1 to m3 set on 1179x2556 by r6/frames6.py)", "r6/refs/frames/UI32-1_m1_2556.png (UI32-1 m1 set on 2556x1179 by r6/frames6.py)", "r6/gen/UI67-4_m1_t1.png"],
    tests={
        "UI67-1": [
            dict(n=1, follows="UI32-1 m3 take 2", way="edit", pics=["UI67-1_m3_t1"], boxes=["UI67-1_m3_t1"],
                 reviewer=["RESUME card shows Borderland Keep, Level 4, Saved time 04:30", "6 ranked weapon slots and 6 relic slots (4 filled, 2 empty) match Save A: Greatsword 3, Spiked Flail 2, Fireball 3, Longbow 1, Frost Horn 1, Thunder Bell 1; Fletching 2, Barding 1, Grimoire 2, Whetstone 1", "Keep: DUSK KNIGHT lettering, rider with Greatsword on bay Destrier, gear, MAIN MENU"],
                 note="Computer: no touch floor; controls listed only."),
            dict(n=2, follows="UI32-1 m4", way="edit", pics=["UI67-1_m4_t1"], boxes=["UI67-1_m4_t1"],
                 reviewer=["Borderland Keep Level 1 opening at 00:00, no motion blur, no zoom streaks, no idle RIDE button", "HUD values Level 1, 100 / 100, 00:00, 0, 0"],
                 build=["Reduce Motion: the still cross-fade is the runtime transition when Reduce Motion is on (build)"]),
        ],
        "UI67-2": [
            dict(n=1, follows="UI32-2 m3", way="edit", pics=["UI67-2_m3_t1"], boxes=["UI67-2_m3_t1"],
                 reviewer=["RESUME card shows Save A's 6 weapon + 6 relic slots (4 relics, 2 empty) under Borderland Keep, Level 4, Saved time 04:30", "Keep: 4:3 composition, DUSK KNIGHT lettering, rider on Destrier, gear and MAIN MENU"]),
            dict(n=2, follows="UI32-2 m4 take 2", way="edit", pics=["UI67-2_m4_t1"], boxes=["UI67-2_m4_t1"],
                 reviewer=["Keep Level 1 starting at 00:00, no zoom or pan blur, no Title RIDE button"],
                 build=["Reduce Motion cross-fade at runtime (build)"]),
        ],
        "UI67-3": [
            dict(n=1, follows="UI32-3 m1", way="draw again", pics=["UI67-3_m1_t1", "UI67-3_m1_c_t1"], boxes=["UI67-3_m1_t1"],
                 code=[dict(what="crop by code to the true shape", tool="r6/tools/crop6.py", command="python3 r6/tools/crop6.py r6/gen/UI67-3_m1_t1.png UI67-3_m1_c_t1 40 1762", value="794x1722, ratio 0.4611; cut bands std top 16.2 (sky), bottom 8.0 (grass)", limit="cut bands background only", pass_=True)],
                 reviewer=["Keep: DUSK KNIGHT lettering, sunrise Keep art, rider with Greatsword on Destrier, RIDE"]),
            dict(n=2, follows="UI32-3 m2", way="draw again", pics=["UI67-3_m2_t1", "UI67-3_m2_c_t1"], boxes=["UI67-3_m2_t1"],
                 code=[dict(what="crop by code to the true shape", tool="r6/tools/crop6.py", command="python3 r6/tools/crop6.py r6/gen/UI67-3_m2_t1.png UI67-3_m2_c_t1 40 1762", value="794x1722, ratio 0.4611; cut bands std top 20.4 (sky), bottom 7.3 (grass)", limit="cut bands background only", pass_=True)],
                 reviewer=["Keep: DUSK KNIGHT lettering, sunrise Keep art, rider with Greatsword, MAIN MENU"]),
            dict(n=3, follows="UI32-3 m3", way="draw again", pics=["UI67-3_m3_t1", "UI67-3_m3_c_t1", "UI67-3_m3_c_t2"], boxes=["UI67-3_m3_t1"],
                 code=[dict(what="crop and gear overlay by code (take 2)", tool="r6/code/UI67-3_m3_c_t2.py", command="python3 r6/code/UI67-3_m3_c_t2.py", value="794x1722, ratio 0.4611; rows 181 to 1903; gear from the same picture enlarged 1.12x to x 673 to 781, y 11 to 110", limit="the layout kept whole", pass_=True),
                       dict(what="by-code take 1 (kept): gear moved unscaled", tool="r6/code/UI67-3_m3_c.py", command="python3 r6/code/UI67-3_m3_c.py", value="gear frame 100 x 91 px = 49.5 x 45.0 pt", limit="48 x 48 pt", pass_=False)],
                 reviewer=["Save A ranked strip visible inside RESUME", "Keep: DUSK KNIGHT lettering, rider on Destrier, Borderland Keep Level 4 04:30 summary"],
                 note="The shown picture is UI67-3_m3_c_t2; seal top rim and MAIN MENU bottom rim lose 10 px each (planGaps)."),
            dict(n=4, follows="UI32-3 m4", way="draw again", pics=[], note="Waits for the Round 6 upright HUD UI56-1 (root's mail); not drawn yet."),
        ],
        "UI67-4": [
            dict(n=1, follows="UI32-4", way="draw again", pics=["UI67-4_m1_t1", "UI67-4_m2_t1", "UI67-4_m3_t1", "UI67-4_m4_t1"], boxes=["UI67-4_m1_t1", "UI67-4_m2_t1", "UI67-4_m3_t1", "UI67-4_m4_t1"],
                 reviewer=["No rectangular modal panel behind DUSK KNIGHT", "Moment 3 shows 6 weapon + 4 relic rank badges (and 2 empty relic slots)", "Moment 4 shows Keep Level 1 at 00:00, still cross-fade", "Keep: rider with Greatsword on bay Destrier at right, gold DUSK KNIGHT lettering, the four-moment sequence"],
                 build=["Reduce Motion cross-fade at runtime (build)"],
                 note="Pictures 1846x852 / 1844x853 (2.167 / 2.162). Pause on m4 measured against the table: planGaps."),
        ],
    },
    tiles={
        "UI67-1": dict(kind="strip", name="Title", follows="UI32-1", moments=[
            dict(k="1", name="First launch: RIDE", time="", show="r5:UI32-1_m1", **{"from": "kept"}),
            dict(k="2", name="Returning, no saved run: MAIN MENU", time="", show="r5:UI32-1_m2", **{"from": "kept"}),
            dict(k="3", name="Saved run: RESUME card with Save A's ranked strip, MAIN MENU", time="", show="UI67-1_m3", **{"from": "edit of UI32-1 m3 take 2"}),
            dict(k="4", name="RIDE pressed: still cross-fade into Borderland Keep Level 1 at 00:00 (Reduce Motion)", time="", show="UI67-1_m4", **{"from": "edit of UI32-1 m1 with UI19-1 m1's ground"})],
            extra=[], change="Moment 3's RESUME card gains Save A's ranked build strip; moment 4 is the still cross-fade into Keep Level 1 at 00:00 with the HUD fading in, no RIDE button.",
            restsOn=["UI32-1 m3 take 2 and m1 (Round 5)", "UI19-1 m1 (Round 5) for the Keep ground and HUD layout", HUD_REST]),
        "UI67-2": dict(kind="strip", name="Title", follows="UI32-2", moments=[
            dict(k="1", name="First launch: RIDE", time="", show="r5:UI32-2_m1", **{"from": "kept"}),
            dict(k="2", name="Returning, no saved run: MAIN MENU", time="", show="r5:UI32-2_m2", **{"from": "kept"}),
            dict(k="3", name="Saved run: RESUME card with Save A's ranked strip, MAIN MENU", time="", show="UI67-2_m3", **{"from": "edit of UI32-2 m3"}),
            dict(k="4", name="RIDE pressed: still cross-fade into Borderland Keep Level 1 at 00:00 (Reduce Motion)", time="", show="UI67-2_m4", **{"from": "edit of UI32-2 m1 with UI19-2 m1's ground"})],
            extra=[], change="Moment 3's RESUME card is larger and holds Save A's ranked build strip; moment 4 is the still cross-fade into Keep Level 1 at 00:00, no RIDE button.",
            restsOn=["UI32-2 m3 and m1 (Round 5)", "UI19-2 m1 (Round 5) for the Keep ground and HUD layout", HUD_REST]),
        "UI67-3": dict(kind="strip", name="Title", follows="UI32-3", moments=[
            dict(k="1", name="First launch: RIDE", time="", show="UI67-3_m1_c", **{"from": "drawn again at the true shape, cropped by code"}),
            dict(k="2", name="Returning, no saved run: MAIN MENU", time="", show="UI67-3_m2_c", **{"from": "drawn again at the true shape, cropped by code"}),
            dict(k="3", name="Saved run: RESUME card with Save A's ranked strip, MAIN MENU", time="", show="UI67-3_m3_c", **{"from": "drawn again, cropped by code with the gear laid back in (take 2 of the by-code picture)"}),
            dict(k="4", name="RIDE pressed: still cross-fade into Borderland Keep Level 1 at 00:00 (Reduce Motion)", time="", show="", **{"from": "waits for UI56-1"})],
            extra=[dict(pic="UI67-3_m1_t1", what="uncropped clean original, 794x1981"), dict(pic="UI67-3_m2_t1", what="uncropped clean original, 794x1981"),
                   dict(pic="UI67-3_m3_t1", what="uncropped clean original, 794x1981"), dict(pic="UI67-3_m3_c_t1", what="by-code take 1, kept: gear 49.5 x 45.0 pt, under the floor")],
            change="Drawn again inside the true 0.461 shape with a larger gear; moment 3 adds Save A's ranked strip.",
            restsOn=["UI32-3 m1 to m3 (Round 5), passed in on the true frame"]),
        "UI67-4": dict(kind="strip", name="Title", follows="UI32-4", moments=[
            dict(k="1", name="First launch: RIDE", time="", show="UI67-4_m1", **{"from": "drawn again"}),
            dict(k="2", name="Returning, no saved run: MAIN MENU", time="", show="UI67-4_m2", **{"from": "drawn again"}),
            dict(k="3", name="Saved run: RESUME card with Save A's ranked strip, MAIN MENU", time="", show="UI67-4_m3", **{"from": "drawn again"}),
            dict(k="4", name="RIDE pressed: still cross-fade into Borderland Keep Level 1 at 00:00 (Reduce Motion)", time="", show="UI67-4_m4", **{"from": "drawn again"})],
            extra=[], change="Drawn again at 2.16 with DUSK KNIGHT floating over the open sky (no iron box), a 48 pt gear, Save A's strip on moment 3 and the still cross-fade on moment 4.",
            restsOn=["UI32-1 m1 (Round 5), UI17-1 kit, UI19-4 m1 (Round 5)", "Sideways HUD table, SCREENS-run.md (Round 6 rows, PROPOSAL)", HUD_REST]),
    },
)

MW_NOTE = "Words per moment from GAME-PLAN-text.md keys menu.main.* (level_select, upgrades, store, stable, codex, new, view_victory, land_line, longest, codex_lock, stable_lock), menu.abandon.receipt, menu.common.back (computer only)"
def _m68(t):
    return [dict(k="1", name="Saved run: Resume card first (Save A, wallet 1,997)", time="", show=f"{t}_m1", **{"from": "x"}),
            dict(k="2", name="Just after Run abandoned: 266 gold kept (wallet 2,263)", time="", show=f"{t}_m2", **{"from": "x"}),
            dict(k="3", name="Early menu: first ride ended with no gold, Stable and Codex locked (wallet 0)", time="", show=f"{t}_m3", **{"from": "x"}),
            dict(k="4", name="After the victory: View victory (wallet 6,533)", time="", show=f"{t}_m4", **{"from": "x"})]
def _from(ms, txt, shows=None):
    for i, m in enumerate(ms):
        m["from"] = txt
        if shows: m["show"] = shows[i]
    return ms
SHEETS["UI68"] = dict(
    workingPicks=[
        "NEW badge on STORE in all four moments: an unseen Store item exists in each (on the early menu every item is unseen; Save A and the later saves have not opened the Store in the plan's fixtures). Source: SCREENS-menus.md Main menu rows 83 and 98 (NEW badge), rows 111 and 126.",
        "Moment 3 'Longest survived —': the early-menu fixture (LR102) ended a ride on Borderland Keep Level 1, so the plan shows the line (menu.main.longest, 'left off until a run on that level has ended'), but no checked sample gives its clock; the Round 5 06:39 belongs to seed 21329 and is not this save. A dash per LR102; the tile should carry the label 'Layout fixture: values not modelled' laid by the pipeline.",
        "Lock tips on the iPad, upright phone and sideways phone (m3) sit in one dark iron panel under the bottom row, two lines led by a padlock, Stable's tip first: at 16 pt the tips are wider than their buttons. The computer keeps its Round 5 tips under each button (its entry changes nothing there).",
    ],
    planGaps=[
        "Neither kit (UI17-1, UI47-1) has a NEW badge part; the NEW badge of UI10-3 (Round 4, r6/refs/UI10-3_store_new.png, cut from r6/refs/UI10-3.png) is passed in instead, its chest icon not copied.",
        "The entries' 'UI33-1 Store coin, Stable horse head and Codex book icons' is passed as one cut of the UI33-1 m1 bottom row (r6/refs/UI33-1_row_icons.png, x 38 to 768, y 822 to 905).",
        "UI68-1 m1 and m4: the generator returned 1717x916 (1.874), not 1672x941, and re-laid the edit (the Resume card in m1 is larger than in UI33-1 m1, the column taller); LR125 has no computer shape test, but the Keep overlay check will show the change. MEASURED, not corrected by code.",
        "UI68-3: every return was 794x1981. m2 to m4 are cropped by code (crop6.py) to 1722 rows; m1's layout is 1738 rows tall (y 80 to 1818), so take 1 (plain crop 86 to 1808) clips about 10 px of the bottom row, take 2 (top bar moved down by a pasted patch, r6/code/UI68-3_m1_c_t2.py) left visible sky seams, and take 3 (r6/code/UI68-3_m1_c.py) scales the whole picture to 0.9905 and fills 4 px each side with the mirrored edge. Takes 1 and 2 are kept, not shown.",
        "UI68-4 m2 to m4: the drawn UI68-4 m1 is passed in so the four moments keep one scene; the entry names only UI33-1 m1, so each later moment passes its own UI33-1 moment for its words. m1's measured row and gear were under the floor, so the m2 to m4 prompts ask again for the sizes (147 px of 1179).",
        "UI68-3 m1 'Build slots carry no frame of their own' is read as the icons sitting on the card's gold face with their pips, no square slot box; two empty relic places are therefore not drawn.",
    ],
    passedIn=[R5REF + "UI33-1/m1.jpg to m4.jpg", R5REF + "UI33-2/m1.jpg to m4.jpg", "r6/refs/frames/UI33-3_m1_1179.png to _m4_ (UI33-3 m1 to m4 set on 1179x2556 by r6/frames6.py)",
              "r6/refs/frames/UI33-1_m1_2556.png to _m4_ (UI33-1 m1 to m4 set on 2556x1179 by r6/frames6.py)", "r6/refs/UI10-3_store_new.png (NEW badge, cut from UI10-3, Round 4)",
              "r6/refs/UI33-1_row_icons.png (cut from UI33-1 m1)", "r6/refs/UI17-1.png", "r6/refs/KN1-1.png", "r6/refs/UI10-4.png", "r6/gen/UI68-4_m1_t1.png"],
    tests={
        "UI68-1": [dict(n=k, follows=f"UI33-1 m{k}", way="edit", pics=[f"UI68-1_m{k}_t1"], boxes=[f"UI68-1_m{k}_t1"],
                        reviewer=["NEW badge on STORE: yes", "Back arrow drawn: yes"] + (["m2 abandoned line has no frame or plaque behind it: yes (plain type over the painting)"] if k == 2 else []) +
                                 (["m3: coin balance 0, no Resume card, no Run abandoned line, Stable and Codex locked with padlock and tip: yes; 'Longest survived —' (dash, workingPicks)"] if k == 3 else []) +
                                 (["Keep overlay: picture returned 1717x916 and re-laid (planGaps); expect a difference against UI33-1"] if k in (1, 4) else ["Keep overlay: painting, title, B order, coin then gear, labels as UI33-1"]),
                        note="Computer: no touch floor; controls listed only.") for k in (1, 2, 3, 4)],
        "UI68-2": [dict(n=k, follows=f"UI33-2 m{k}", way="edit", pics=[f"UI68-2_m{k}_t1"], boxes=[f"UI68-2_m{k}_t1"],
                        reviewer=["1448x1086 (ratio 1.3333, the 2048x1536 shape)", "No Back arrow: yes", "NEW badge on STORE: yes"] + (["abandoned line out of the plaque: yes"] if k == 2 else []) +
                                 (["m3: coin 0, no Resume card, no Run abandoned line: yes; lock tips in a panel under the row with padlocks: yes; STABLE and CODEX buttons are NOT drawn dimmed or locked (full gold icons, padlocks only beside the tips): the lock on the buttons is missing, a likely fault against 'Codex and Stable both show their lock and tip'"] if k == 3 else []),
                        note="Every control at least 96x96 px at 2048 (48 pt) by boxes; lock tips p16 in m3.") for k in (1, 2, 3, 4)],
        "UI68-3": [dict(n=k, follows=f"UI33-3 m{k}", way="draw again", pics=[f"UI68-3_m{k}_t1"] + ([f"UI68-3_m1_c_t1", "UI68-3_m1_c_t2", "UI68-3_m1_c_t3"] if k == 1 else [f"UI68-3_m{k}_c_t1"]), boxes=[f"UI68-3_m{k}_t1"],
                        code=([dict(what="crop revision 3 of drawn take 1 (kept, not shown): scale 0.9905 and mirrored edges", tool="r6/code/UI68-3_m1_c.py", command="python3 r6/code/UI68-3_m1_c.py", value="794x1722, ratio 0.4611; stretched and mirrored edges (method fault, root ruling)", limit="crop removes original rows only", pass_=False),
                               dict(what="crop revision 1 of drawn take 1 (kept, not shown)", tool="r6/tools/crop6.py", command="python3 r6/tools/crop6.py r6/gen/UI68-3_m1_t1.png UI68-3_m1_c_t1 86 1808", value="bottom row frames clipped about 10 px", limit="layout kept whole", pass_=False),
                               dict(what="crop revision 2 of drawn take 1 (kept, not shown; patched sky, method fault)", tool="r6/code/UI68-3_m1_c_t2.py", command="python3 r6/code/UI68-3_m1_c_t2.py", value="sky seams visible beside the coin plate", limit="no visible seam", pass_=False)] if k == 1 else
                              [dict(what="crop by code to the true shape", tool="r6/tools/crop6.py", command=f"python3 r6/tools/crop6.py r6/gen/UI68-3_m{k}_t1.png UI68-3_m{k}_c_t1 {dict([(2, '86 1808'), (3, '98 1820'), (4, '95 1817')])[k]}",
                                    value="794x1722, ratio 0.4611; cut bands std " + {2: "top 14.7, bottom 9.3", 3: "top 15.4, bottom 10.9", 4: "top 13.5, bottom 9.3"}[k], limit="cut bands background only", pass_=True)]),
                        reviewer=["No Back arrow: yes", "Store, Stable and Codex icons: yes", "NEW badge: yes"] + (["Resume card one target, build icons unframed on the card face: yes"] if k == 1 else []) +
                                 (["abandoned line plain: yes"] if k == 2 else []) + (["m3: coin 0, no Resume, no abandoned line, Stable and Codex dimmed with padlocks, tips in a full panel: yes"] if k == 3 else []) +
                                 (["words and numbers against Round 5 m%d: reviewer" % k] if k != 3 else []),
                        note="Touch fails by boxes: the gear (all four)" + (" and the STORE, STABLE, CODEX row (37 pt tall)" if k == 1 else "") + "; MEASURED, not corrected by code.") for k in (1, 2, 3, 4)],
        "UI68-4": [dict(n=k, follows=f"UI33-4 m{k}", way="draw again", pics=[f"UI68-4_m{k}_t1"], boxes=[f"UI68-4_m{k}_t1"],
                        reviewer=["Crest drawn as one group (seal on laurel on DUSK KNIGHT): yes", "No Back arrow: yes", "NEW badge: yes"] + (["abandoned line plain: yes"] if k == 2 else []) +
                                 (["m3: coin 0, no Resume, no abandoned line, Stable and Codex dimmed with padlocks and tips: yes; the tips are drawn in capitals ('TRIGGER YOUR FIRST MUTATION', 'DEFEAT YOUR FIRST BOSS'), not the keys' case, and measure 15.8 pt type, under the 16 pt"] if k == 3 else []),
                        note={1: "Touch fails: gear, LEVEL SELECT, UPGRADES and the bottom row (36.5 to 42.5 pt tall).", 2: "Touch fails: gear 41.5 pt tall.", 3: "Touch fails: gear 43.4 pt tall; text fails: both lock tips (cap 11.1 pt of 11.2).", 4: "Passes every box."}[k]) for k in (1, 2, 3, 4)],
    },
    tiles={
        "UI68-1": dict(kind="strip", name="Main menu (Layout B)", follows="UI33-1", moments=_from(_m68("UI68-1"), "edit of the Round 5 moment"), extra=[],
                       change="NEW badge on Store; m2's abandoned line as plain type; m3 set to the early-menu fixture (wallet 0, Longest survived —); Back kept.",
                       restsOn=["UI33-1 m1 to m4 (Round 5)", "UI10-3 NEW badge (Round 4)", MW_NOTE, "Save A (wallet 1,997; Resume Borderland Keep, Level 4, 04:30)"]),
        "UI68-2": dict(kind="strip", name="Main menu (Layout B)", follows="UI33-2", moments=_from(_m68("UI68-2"), "edit of the Round 5 moment"), extra=[],
                       change="Back removed; every control at least 96 px at 2048; NEW on Store; abandoned line plain; lock tips at 16 pt in a panel.",
                       restsOn=["UI33-2 m1 to m4 (Round 5)", "UI10-3 NEW badge (Round 4)", MW_NOTE]),
        "UI68-3": dict(kind="strip", name="Main menu (Layout B)", follows="UI33-3", moments=_from(_m68("UI68-3"), "drawn again at the true shape, cropped by code", ["UI68-3_m1_c", "UI68-3_m2_c", "UI68-3_m3_c", "UI68-3_m4_c"]),
                       extra=[dict(pic=f"UI68-3_m{k}_t1", what="uncropped clean original, 794x1981") for k in (1, 2, 3, 4)] + [dict(pic="UI68-3_m1_c_t1", what="by-code take 1, kept: bottom row clipped"), dict(pic="UI68-3_m1_c_t2", what="by-code take 2, kept: sky seams")],
                       change="Drawn again at 0.461: no Back, icons on Store, Stable and Codex, NEW, plain abandoned line, lock tips in a full panel, Resume card one target with unframed build icons.",
                       restsOn=["UI33-3 m1 to m4 (Round 5), passed in on the true frame", "UI33-1 bottom-row icons", "UI10-3 NEW badge (Round 4)", MW_NOTE]),
        "UI68-4": dict(kind="strip", name="Main menu (Layout B)", follows="UI33-4", moments=_from(_m68("UI68-4"), "drawn again"), extra=[],
                       change="Drawn again at 2.167 with the crest in one piece, no Back, NEW, plain abandoned line, lock tips in a panel.",
                       restsOn=["UI33-1 m1 to m4 (Round 5) on the true frame", "UI17-1 kit, KN1-1 knight, UI10-4 painting", "UI10-3 NEW badge (Round 4)", MW_NOTE]),
    },
)
# UI68 retakes (take 2) after painter_cd's written faults, Nov 29
def _ui68_t2():
    S = SHEETS["UI68"]; T = S["tests"]
    for e in T["UI68-1"]:
        k = e["n"]; e["pics"].append(f"UI68-1_m{k}_t2"); e["boxes"].append(f"UI68-1_m{k}_t2")
        e["code"] = e.get("code", []) + [dict(what=f"take 2 by code: Round 5 UI33-1 m{k} kept pixel for pixel, only the keyed edits pasted from take 1", tool=f"r6/code/UI68-1_patch_t2.py",
                       command="python3 r6/code/UI68-1_patch_t2.py", value={1: "off-edit MAD 0.00, edit area 0.32%", 2: "off-edit MAD 0.00, edit area 5.17%", 3: "off-edit MAD 0.00, edit area 2.30%", 4: "off-edit MAD 0.00, edit area 0.32%"}[k] + ", 1672x941 as Round 5",
                       limit="outside the keyed edits identical to Round 5; frame 1672x941", pass_=True)]
        e["note"] += (" Retake (take 2, shown) answers the desk's fault 'restore exact Round 5 painting, title and layout': by code, r6/code/UI68-1_patch_t2.py. "
                      + {1: "Keyed edit: the NEW badge only (cut from take 1 of m2, masked, shifted -1,+1 to this moment's STORE).", 2: "Keyed edits: the NEW badge and the abandoned line without its plaque, from take 1.",
                         3: "Keyed edits: the NEW badge, the coin number 0 and 'Longest survived —', from take 1.", 4: "Keyed edit: the NEW badge only (cut from take 1 of m2, shifted 0,-28 to this moment's STORE, matched by template)."}[k])
    e = T["UI68-2"][2]; e["pics"].append("UI68-2_m3_t2"); e["boxes"].append("UI68-2_m3_t2")
    e["reviewer"].append("take 2 (shown): STABLE and CODEX buttons dimmed grey with a padlock on each button in place of the icon: yes; tips in the panel under the row: yes")
    e["note"] += " Retake (take 2, shown) answers the desk's fault: dimmed locks drawn on Stable and Codex; take 1 passed in as image 4 for sizes. Every box passes."
    crops = {1: ("UI68-3_m1_c_t4", "97 1819", "top 13.8, bottom 9.7"), 2: ("UI68-3_m2_c_t2", "69 1791", "top 14.5, bottom 9.9"), 3: ("UI68-3_m3_c_t2", "72 1794", "top 15.2, bottom 12.8"), 4: ("UI68-3_m4_c_t2", "67 1789", "top 13.7, bottom 12.7")}
    for e in T["UI68-3"]:
        k = e["n"]; c, rows, std = crops[k]; e["pics"] += [f"UI68-3_m{k}_t2", c]; e["boxes"].append(f"UI68-3_m{k}_t2")
        e["code"].append(dict(what=f"drawn take 2: pure crop by code to the true shape ({c}: crop revision 1 of drawn take 2)", tool="r6/tools/crop6.py", command=f"python3 r6/tools/crop6.py r6/gen/UI68-3_m{k}_t2.png {c} {rows}",
                              value=f"{'793' if k == 4 else '794'}x1722, ratio {'0.4605' if k == 4 else '0.4611'}; rows only removed; cut bands std {std}; layout whole", limit="crop removes original rows only; cut bands background only", pass_=True))
        e["note"] = ({1: "Drawn take 2 (shown, crop UI68-3_m1_c_t4) answers the fault: gear 62.9 x 58.4 pt, STORE/STABLE/CODEX 54.4 pt tall; UPGRADES 48.0 pt tall, at the floor. Every box passes. Crop revisions c_t1 to c_t3 of drawn take 1 are kept, not shown (root ruling: c_t2 and c_t3 are method faults).",
                      2: "Drawn take 2 (shown) answers the fault: gear 68.3 x 60.4 pt. Every box passes.",
                      3: "Drawn take 2 (shown) answers the fault: gear 59.4 x 58.4 pt; but its STORE, STABLE and CODEX came out 95 px (47.0 pt) tall, under 48 pt (take 1: 48.5 pt). No third take (CONTRACT section 10): fault written on the tile; take 2 is shown as the better take (one shortfall of 1.0 pt against take 1's gear at 35.6 pt).",
                      4: "Drawn take 2 (shown) answers the fault: gear 70.3 x 65.3 pt. Every box passes."}[k])
    for e in T["UI68-4"]:
        k = e["n"]
        if k == 4: continue
        e["pics"].append(f"UI68-4_m{k}_t2"); e["boxes"].append(f"UI68-4_m{k}_t2")
        e["note"] = {1: "Drawn take 2 (shown) answers the gear (57.2 pt tall) but LEVEL SELECT 43.8 pt, UPGRADES 39.7 pt and STORE/STABLE/CODEX 46.2 pt tall stay under 48 pt (take 1: gear 43.4 and the rest 36.5 to 42.5). No third take: fault written on the tile; take 2 is shown as the better take.",
                     2: "Drawn take 2 (shown, m1 take 2 passed in) answers the fault: gear 90.4 x 76.5 pt. Every box passes.",
                     3: "Drawn take 2 (shown, m1 take 2 passed in) answers the faults: gear 84.0 x 71.5 pt; lock tips in sentence case as keyed, cap 12.5 and 12.9 pt (type 17.8 and 18.5 pt, floor 16). Every box passes."}[k]
        if k == 3: e["reviewer"].append("take 2: tips read 'Trigger your first mutation' and 'Defeat your first boss' in the keys' case: yes")
    for t, x in (("UI68-3", [dict(pic=f"UI68-3_m{k}_t2", what="drawn take 2, uncropped clean original, 794x1981") for k in (1, 2, 3, 4)] + [dict(pic="UI68-3_m1_c_t3", what="crop revision 3 of drawn take 1, kept, not shown (method fault)")]),):
        S["tiles"][t]["extra"] += x
    S["tiles"]["UI68-3"]["extra"] = [d for d in S["tiles"]["UI68-3"]["extra"] if not d["pic"].endswith("_m1_c_t2") and not d["pic"].endswith("_m1_c_t1")] + [
        dict(pic="UI68-3_m1_c_t1", what="crop revision 1 of drawn take 1, kept: bottom row clipped"), dict(pic="UI68-3_m1_c_t2", what="crop revision 2 of drawn take 1, kept: patched sky (method fault)")]
    for t in ("UI68-1", "UI68-2", "UI68-3", "UI68-4"):
        S["tiles"][t]["shownTakes"] = {"UI68-1": "m1 to m4: take 2 (by code)", "UI68-2": "m1, m2, m4: take 1; m3: take 2", "UI68-3": "m1: crop UI68-3_m1_c_t4 of drawn take 2; m2 to m4: crop _c_t2 of drawn take 2", "UI68-4": "m1 to m3: take 2; m4: take 1"}[t]
    S["planGaps"].append("UI68 retakes (Nov 29, after painter_cd's faults): UI68-1 take 2 is by code (Round 5 kept, keyed edits pasted from take 1); UI68-2 m3, UI68-3 m1 to m4 and UI68-4 m1 to m3 are drawn take 2 with take 1 passed in for look and the sizes asked larger. UI68-3 m3 (row 47.0 pt) and UI68-4 m1 (LEVEL SELECT, UPGRADES, row) still fail touch: no third take.")
    S["passedIn"] += ["r6/gen/UI68-2_m3_t1.png, r6/gen/UI68-3_m1_t1.png to _m4_t1.png, r6/gen/UI68-4_m1_t1.png (take 1 passed into take 2)", "r6/gen/UI68-4_m1_t2.png (into UI68-4 m2 and m3 take 2)"]
_ui68_t2()
# UI69 Settings, take 1 (Nov 29)
MN69 = {1: "Save, opened from Title or Main menu", 2: "Import save: the valid code preview", 3: "Import save: a code that cannot be read", 4: "Delete step 1: DELETE LOCAL SAVE?",
        5: "Delete step 2: DELETE THIS SAVE FOR GOOD?", 6: "Display with the Progress cannot be saved banner and the Guide arrows help line", 7: "The game is open in another tab: Take over",
        8: "Save, opened from Pause: Import and Delete disabled"}
SW69 = "Words from GAME-PLAN-text.md keys menu.settings.*, menu.save.* and menu.common.back; save values from the Import fixture (Borderland Keep 9/10, 4,825, Destrier, Greatsword)"
CR69 = {1: "top 28.0, bottom 10.4", 2: "top 28.1, bottom 9.3", 3: "top 28.8, bottom 12.4", 4: "top 29.1, bottom 12.2", 5: "top 28.4, bottom 12.8", 6: "top 28.1, bottom 11.5", 7: "top 27.1, bottom 13.5", 8: "top 29.1, bottom 11.0"}
def _vline(pic, cmd, r, seal_note):
    return [dict(what=f"{pic}: DELETE SAVE fill against the header wax seal ({seal_note})", tool="r6/verm.py (copy in r6/code/verm.py)", command=cmd,
                 value=f"fill RGB{tuple(r['fill'])}, seal RGB{tuple(r['seal'])}, CIE76 dE {r['dE']}", limit="dE >= 28", pass_=r["dE"] >= 28),
            dict(what=f"{pic}: DELETE SAVE label contrast on the fill behind it ({seal_note} run)", tool="r6/verm.py (copy in r6/code/verm.py)", command=cmd,
                 value=f"fill RGB{tuple(r['fill'])}, label RGB{tuple(r['label'])}, contrast {r['cr']}:1", limit=">= 4.5:1", pass_=r["cr"] >= 4.5)]
V69 = {
 "UI69-1_m5": [(_vline, "python3 r6/verm.py r6/clean/UI69-1_m5_t1.webp 940 560 1198 604 940 560 1198 604 --seal 155,38,32", dict(fill=[227, 63, 3], seal=[155, 38, 32], dE=36.7, label=[48, 0, 0], cr=4.42), "the entry's measured seal RGB(155,38,32)"),
               (_vline, "python3 r6/verm.py r6/clean/UI69-1_m5_t1.webp 940 560 1198 604 940 560 1198 604 --sealbox 806 232 906 326", dict(fill=[227, 63, 3], seal=[115, 19, 15], dE=48.0, label=[48, 0, 0], cr=4.42), "this picture's seal")],
 "UI69-2_m5": [(_vline, "python3 r6/verm.py r6/clean/UI69-2_m5_t1.webp 805 655 1150 718 805 655 1150 718 --seal 154,40,29", dict(fill=[239, 62, 4], seal=[154, 40, 29], dE=40.1, label=[32, 0, 0], cr=5.05), "the Round 5 iPad seal RGB(154,40,29)"),
               (_vline, "python3 r6/verm.py r6/clean/UI69-2_m5_t1.webp 805 655 1150 718 805 655 1150 718 --sealbox 664 267 791 381", dict(fill=[239, 62, 4], seal=[112, 19, 13], dE=53.2, label=[32, 0, 0], cr=5.05), "this picture's seal")],
 "UI69-3_m5": [(_vline, "python3 r6/verm.py r6/clean/UI69-3_m5_c_t1.webp 422 1087 698 1123 422 1087 698 1123 --sealbox 350 625 440 715", dict(fill=[209, 55, 2], seal=[126, 19, 12], dE=35.6, label=[25, 0, 0], cr=4.09), "this picture's seal"),
               (_vline, "python3 r6/verm.py r6/clean/UI69-3_m5_c_t1.webp 422 1087 698 1123 422 1087 698 1123 --seal 155,38,32", dict(fill=[209, 55, 2], seal=[155, 38, 32], dE=30.6, label=[25, 0, 0], cr=4.09), "the computer entry's seal RGB(155,38,32)")],
 "UI69-4_m5": [(_vline, "python3 r6/verm.py r6/clean/UI69-4_m5_t1.webp 1015 545 1356 600 1015 545 1356 600 --seal 153,38,30", dict(fill=[211, 50, 4], seal=[153, 38, 30], dE=31.1, label=[32, 0, 0], cr=3.98), "the entry's measured seal RGB(153,38,30)"),
               (_vline, "python3 r6/verm.py r6/clean/UI69-4_m5_t1.webp 1015 545 1356 600 1015 545 1356 600 --sealbox 856 168 991 279", dict(fill=[211, 50, 4], seal=[107, 14, 9], dE=44.3, label=[32, 0, 0], cr=3.98), "this picture's seal")],
}
def _v(pic):
    L = [x for f, c, r, s in V69.get(pic, []) for x in f(pic, c, r, s)]
    return [x for i, x in enumerate(L) if not (i >= 2 and 'contrast' in x['what'])]
FN69 = {
 "UI69-1_m8": "Every text box passes (smallest type 39.4 pt; computer has no touch floor). An edit: the generator re-rendered the panel (MAD 8.4 against UI34-1 m1 inside the panel outside the two disabled buttons), the layout and words kept.",
 "UI69-1_m5": "Frame 1717x916 as passed in. Fill dE passes (36.7 against the entry's seal); label contrast 4.42:1 FAILS 4.5 (median fill behind the label RGB(227,63,3), label RGB(48,0,0)). Off-edit MAD 2.84 against UI34-1 m5 outside the DELETE SAVE box (2.47% of the picture).",
 "UI69-2_m8": "Every box passes (smallest control 50.9 pt, BACK).",
 "UI69-2_m5": "Every box passes: CANCEL 105.4 pt and DELETE SAVE 105.4 pt tall; dE 40.1, contrast 5.05:1.",
 "UI69-2_m6": "Touch FAILS: the generator kept eight rows in the pane with a scrollbar but no taller rows: row pitch 57 to 64 px (40.3 to 45.3 pt), toggles 37 to 39 pt, sliders 31 pt, steppers 38 to 39 pt, Retry save and Export code 41.0 pt. Text passes (help line type 21.2 pt against 13).",
 "UI69-3_m1": "Touch FAILS: BACK 36.6 pt and the five unselected tabs 45.5 to 46.0 pt tall; the Save tab 49.5 pt, the status row and the four buttons 51.0 pt pass. Text passes (smallest type 17.5 pt; labels at least 18.3).",
 "UI69-3_m2": "Touch FAILS: CANCEL 46.5 pt tall (IMPORT 49.0 passes). Text passes (smallest type 15.1 pt).",
 "UI69-3_m3": "Touch FAILS: CANCEL 47.5 pt tall (gold frame 96 px); code field 54.0 and disabled IMPORT 48.0 pass.",
 "UI69-3_m4": "Touch FAILS: CANCEL 47.0 and CONTINUE 44.1 pt tall.",
 "UI69-3_m5": "Touch passes (CANCEL 52.5, DELETE SAVE 51.0 pt). Fill dE passes (35.6 against this picture's seal); label contrast 4.09:1 FAILS 4.5.",
 "UI69-3_m6": "Touch FAILS on every control: BACK 35.6, banner buttons 35.6, tabs 38.1 to 44.6, rows 40.6 to 46.0, steppers and toggle 28.7 to 31.7 pt. Text passes (help type 16.3 pt against 13).",
 "UI69-3_m7": "Touch FAILS: BACK, five tabs, the three disabled buttons (44.0 to 48.5) and Credits; Take over 52.0 pt passes.",
 "UI69-3_m8": "Touch FAILS: BACK 36.6 and the five unselected tabs (45.5 to 46.0 pt); the buttons pass at 51 pt. Import and Delete drawn disabled. Backdrop: the sunset, see planGaps.",
 "UI69-4_m1": "Touch FAILS on every control: BACK 36.5, tabs 37.5 to 41.6, buttons 37.0 to 39.2 pt tall. Text passes (smallest type 19.8).",
 "UI69-4_m2": "Touch FAILS: CANCEL 39.7, IMPORT 46.2 pt tall. Text passes (smallest 14.7 pt type, Destrier).",
 "UI69-4_m3": "Touch FAILS: code field 46.2, CANCEL 45.3, IMPORT 40.6 pt tall.",
 "UI69-4_m4": "Touch FAILS: CANCEL 46.2, CONTINUE 41.1 pt tall.",
 "UI69-4_m5": "Touch passes (CANCEL 53.1, DELETE SAVE 51.2 pt). Fill dE passes (31.1 against the entry's seal); label contrast 3.98:1 FAILS 4.5.",
 "UI69-4_m6": "Touch FAILS on every control except the Guide arrows row (61.3 pt): 29.1 to 44.3 pt. Text passes (help type 16.5 pt against 13).",
 "UI69-4_m7": "Touch FAILS on every control (33.2 to 41.5 pt). Text FAILS: disabled 'Export save code' measures 13.8 pt type against 16 (faint grey letters).",
 "UI69-4_m8": "Touch FAILS on every control (30.0 to 40.2 pt). Import and Delete drawn disabled; the paused courtyard shows round the panel.",
}
def _t69():
    T = {}
    T["UI69-1"] = [dict(n=1, follows="UI34-1 m1", way="edit", pics=["UI69-1_m8_t1"], boxes=["UI69-1_m8_t1"],
                        reviewer=["Paused arena backdrop visible behind Settings (the courtyard ground and frozen enemies of UI26-1 m1, dimmed; no PAUSED menu, no HUD numbers): yes", "Export save code and Credits active, Import save code and Delete save dimmed grey: yes", "Save tab selected, words as UI34-1 m1: yes"],
                        note=FN69["UI69-1_m8"] + " Computer: no touch floor; controls listed only."),
                   dict(n=2, follows="UI34-1 m5", way="edit", pics=["UI69-1_m5_t1"], boxes=["UI69-1_m5_t1"], code=_v("UI69-1_m5"),
                        reviewer=["CANCEL carries the gold focus ring: yes", "DELETE SAVE bright vermilion with dark label: yes"], note=FN69["UI69-1_m5"])]
    T["UI69-2"] = [dict(n=1, follows="UI34-2 m1", way="edit", pics=["UI69-2_m8_t1"], boxes=["UI69-2_m8_t1"],
                        reviewer=["Import save code and Delete save dimmed, Export save code and Credits active: yes", "Paused courtyard (UI26-2 m1 take 2) shows only in the thin margin round the panel"], note=FN69["UI69-2_m8"]),
                   dict(n=2, follows="UI34-2 m5", way="edit", pics=["UI69-2_m5_t1"], boxes=["UI69-2_m5_t1"], code=_v("UI69-2_m5"), reviewer=["CANCEL carries the gold focus ring: yes"], note=FN69["UI69-2_m5"]),
                   dict(n=3, follows="UI34-2 m6", way="edit", pics=["UI69-2_m6_t1"], boxes=["UI69-2_m6_t1"],
                        reviewer=["Visible gold scrollbar at the Display pane's right edge: yes", "Guide arrows row focused with its help line under it: yes", "Banner with Retry save and Export code kept: yes"], note=FN69["UI69-2_m6"])]
    T["UI69-3"] = [dict(n=1, follows="UI34-3", way="draw again", pics=[x for k in range(1, 9) for x in (f"UI69-3_m{k}_t1", f"UI69-3_m{k}_c_t1")], boxes=[f"UI69-3_m{k}_t1" for k in range(1, 9)],
                        code=[dict(what=f"m{k}: pure crop by code to the true shape (UI69-3_m{k}_c_t1: crop revision 1 of drawn take 1)", tool="r6/tools/crop6.py",
                                   command=f"python3 r6/tools/crop6.py r6/gen/UI69-3_m{k}_t1.png UI69-3_m{k}_c_t1 130 1852", value=f"794x1722, ratio 0.4611; rows only removed; cut bands std {CR69[k]}; layout whole",
                                   limit="crop removes original rows only; cut bands background only", pass_=True) for k in range(1, 9)] + _v("UI69-3_m5"),
                        reviewer=["Eight moments in the order of the Change, the Pause caller numbered m8 (workingPicks)", "m5 CANCEL carries the gold focus ring: yes", "m7 'Dusk Knight is open in another tab' with Take over; Export, Import, Delete disabled; Credits active: yes",
                                  "m8 Import save code and Delete save disabled, Export and Credits active: yes", "m6 scrollbar visible, Guide arrows focused with its help line: yes"],
                        note=" ".join(f"m{k}: " + FN69[f"UI69-3_m{k}"] for k in range(1, 9)))]
    T["UI69-4"] = [dict(n=i + 1, follows=f"UI34-4 m{f}", way="draw again", pics=[f"UI69-4_m{k}_t1" for k in ks], boxes=[f"UI69-4_m{k}_t1" for k in ks], code=[c for k in ks for c in _v(f"UI69-4_m{k}")],
                        reviewer=(["m8 Import and Delete disabled, Export and Credits active, paused courtyard round the panel: yes", "Rail scrolls with a gold scrollbar, five of six tabs shown: yes"] if f == 1 else
                                  ["CANCEL carries the gold focus ring: yes"] if f == 5 else ["Scrollbars on the rail and the Display list: yes", "Guide arrows focused with its help line: yes"] if f == 6 else
                                  ["Take over gold with the focus ring; Export, Import, Delete disabled; Credits active: yes"] if f == 7 else []),
                        note=" ".join(f"m{k}: " + FN69[f"UI69-4_m{k}"] for k in ks) + " Pictures 1846x852 or 1844x853 (2.167 / 2.162).")
                   for i, (f, ks) in enumerate([(1, (1, 8)), (2, (2,)), (3, (3,)), (4, (4,)), (5, (5,)), (6, (6,)), (7, (7,))])]
    return T
def _r5m(t, k): return f"r5:{t}_m3_t2" if (t == "UI34-1" and k == 3) else f"r5:{t}_m{k}"
SHEETS["UI69"] = dict(
    workingPicks=[
        "The Settings moment opened from Pause is numbered m8 on every shape (the Round 5 strips run m1 to m7; the entries add it as an eighth moment).",
        "Sideways: the right Save pane needs no scroll: the status row and four buttons fit at the asked 13% of the height; only the category rail scrolls (five of six tabs shown, Sound above on the Save moments, Save below on Display).",
        "DELETE SAVE in every m5: a bright hot vermilion (asked about RGB 235,95,35) with a near-black label, so the fill parts from the dark crimson seal and the label reads; measured against both the entry's seal RGB and the picture's own seal.",
    ],
    planGaps=[
        "Beyond the named images, the Round 5 moments are passed in set on the true frame by code (r6/refs/frames/UI34-3_m*_1179.png, UI34-4_m*_2556.png) and the drawn m1 is passed into the later moments of UI69-3 and UI69-4 so each strip keeps one screen; the entries name only the Round 5 tiles.",
        "UI69-3 m8: no paused upright-phone run picture is named (UI56-1 was not yet landed when it was drawn), so its backdrop keeps the Settings sunset; the Pause caller shows only in the disabled Import and Delete. Computer, iPad and sideways m8 use UI26-1 m1, UI26-2 m1 take 2 and UI26-4 m1 for the dim paused courtyard.",
        "UI69-3: every return was 794x1981; each is cut by code (crop6.py, rows 130 to 1852) to 794x1722, rows only removed: crop revision 1 of drawn take 1.",
        "Touch boxes are the outer visible edge of each button's frame including its lower bevel lip, without the focus glow; rows without a frame (iPad m6 Display list) are measured on their row pitch.",
        "Label contrast for DELETE SAVE is taken on the fill right behind the letters (the median of the label box), the darkest 12% of its pixels as the label colour.",
    ],
    passedIn=[R5REF + "UI34-1/m1.jpg, m5.jpg", R5REF + "UI26-1/m1.jpg", R5REF + "UI34-2/m1.jpg, m5.jpg, m6.jpg", R5REF + "UI26-2/m1_t2.jpg", R5REF + "UI26-4/m1.jpg",
              "r6/refs/frames/UI34-3_m1_1179.png to _m7_ (UI34-3 set on 1179x2556 by r6/frames6.py)", "r6/refs/frames/UI34-4_m1_2556.png to _m7_ (UI34-4 set on 2556x1179 by r6/frames6.py)",
              R5REF + "UI34-1/m1.jpg and m6.jpg (look and words for the phone)", "r6/refs/UI17-1.png", "r6/gen/UI69-3_m1_t1.png (into UI69-3 m2 to m8)", "r6/gen/UI69-4_m1_t1.png (into UI69-4 m2 to m8)"],
    tests=_t69(),
    tiles={
        "UI69-1": dict(kind="strip", name="Settings", follows="UI34-1", moments=[dict(k=str(k), name=MN69[k], time="", show=("UI69-1_m5" if k == 5 else "UI69-1_m8" if k == 8 else _r5m("UI34-1", k)),
                       **{"from": ("edit of UI34-1 m5" if k == 5 else "edit of UI34-1 m1 with UI26-1 m1's paused ground" if k == 8 else "kept")}) for k in range(1, 9)], extra=[],
                       change="m5's DELETE SAVE in a bright vermilion with a dark label; a new m8, Settings opened from Pause with Import and Delete disabled over the dim paused run.",
                       restsOn=["UI34-1 m1 to m7 (Round 5; m3 take 2)", "UI26-1 m1 (Round 5) for the paused courtyard", SW69], shownTakes="m5 and m8: take 1"),
        "UI69-2": dict(kind="strip", name="Settings", follows="UI34-2", moments=[dict(k=str(k), name=MN69[k], time="", show=(f"UI69-2_m{k}" if k in (5, 6, 8) else _r5m("UI34-2", k)),
                       **{"from": ({5: "edit of UI34-2 m5", 6: "edit of UI34-2 m6", 8: "edit of UI34-2 m1 with UI26-2 m1 take 2's paused ground"}.get(k, "kept"))}) for k in range(1, 9)], extra=[],
                       change="m5's buttons at 48 pt and DELETE SAVE in vermilion; m6's Display list scrolls with a scrollbar; a new m8 opened from Pause with Import and Delete disabled.",
                       restsOn=["UI34-2 m1 to m7 (Round 5)", "UI26-2 m1 take 2 (Round 5) for the paused courtyard", SW69], shownTakes="m5, m6 and m8: take 1"),
        "UI69-3": dict(kind="strip", name="Settings", follows="UI34-3", moments=[dict(k=str(k), name=MN69[k], time="", show=f"UI69-3_m{k}_c", **{"from": "drawn again at the true shape, cropped by code"}) for k in range(1, 9)],
                       extra=[dict(pic=f"UI69-3_m{k}_t1", what="drawn take 1, uncropped clean original, 794x1981") for k in range(1, 9)],
                       change="Drawn again at 0.461 across eight moments with a two-row tab grid, full-width rows and full-width dialogs; DELETE SAVE in vermilion; m8 opened from Pause.",
                       restsOn=["UI34-3 m1 to m7 (Round 5), passed in on the true frame", "UI34-1 m1 and m6 (Round 5) for look and words", "UI17-1 kit", SW69], shownTakes="m1 to m8: crop revision 1 of drawn take 1"),
        "UI69-4": dict(kind="strip", name="Settings", follows="UI34-4", moments=[dict(k=str(k), name=MN69[k], time="", show=f"UI69-4_m{k}", **{"from": "drawn again"}) for k in range(1, 9)], extra=[],
                       change="Drawn again at 2.167 with a scrolling category rail, larger rows and dialog buttons, DELETE SAVE in vermilion and a new m8 opened from Pause.",
                       restsOn=["UI34-4 m1 to m7 (Round 5) on the true frame", "UI26-4 m1 (Round 5) for the paused courtyard", "UI17-1 kit", SW69], shownTakes="m1 to m8: take 1"),
    },
)

# the code lines above use pass_ (tn_a renames boxes lines; fix hand lines here)
for _s in SHEETS.values():
    for _T in _s["tests"].values():
        for _e in _T:
            for _c in _e.get("code", []):
                if "pass_" in _c: _c["pass"] = _c.pop("pass_")

# UI69 retake 1 (Nov 29, after painter_cd's faults): take 2 of the faulted moments
CR69T2 = {1: "top 28.1, bottom 8.7", 2: "top 28.7, bottom 9.5", 3: "top 28.8, bottom 8.5", 4: "top 28.2, bottom 9.1", 5: "top 27.6, bottom 9.5", 6: "top 27.4, bottom 8.4", 7: "top 27.5, bottom 11.3", 8: "top 28.0, bottom 9.1"}
V69T2 = {
 "UI69-1_m5": [(_vline, "python3 r6/verm.py r6/clean/UI69-1_m5_t2.webp 905 560 1215 602 905 560 1215 602 --seal 155,38,32", dict(fill=[241, 116, 3], seal=[155, 38, 32], dE=46.3, label=[12, 0, 0], cr=7.13), "take 2, the entry's measured seal RGB(155,38,32)"),
               (_vline, "python3 r6/verm.py r6/clean/UI69-1_m5_t2.webp 905 560 1215 602 905 560 1215 602 --sealbox 808 235 909 318", dict(fill=[241, 116, 3], seal=[113, 18, 14], dE=56.6, label=[12, 0, 0], cr=7.13), "take 2, this picture's seal")],
 "UI69-3_m5": [(_vline, "python3 r6/verm.py r6/clean/UI69-3_m5_c_t2.webp 410 1100 720 1148 410 1100 720 1148 --sealbox 345 650 450 740", dict(fill=[242, 109, 9], seal=[119, 16, 11], dE=51.9, label=[11, 0, 0], cr=6.87), "take 2, this picture's seal"),
               (_vline, "python3 r6/verm.py r6/clean/UI69-3_m5_c_t2.webp 410 1100 720 1148 410 1100 720 1148 --seal 155,38,32", dict(fill=[242, 109, 9], seal=[155, 38, 32], dE=44.2, label=[11, 0, 0], cr=6.87), "take 2, the computer entry's seal RGB(155,38,32)")],
 "UI69-4_m5": [(_vline, "python3 r6/verm.py r6/clean/UI69-4_m5_t2.webp 960 560 1410 630 960 560 1410 630 --seal 153,38,30", dict(fill=[228, 91, 1], seal=[153, 38, 30], dE=38.6, label=[10, 1, 0], cr=5.7), "take 2, the entry's measured seal RGB(153,38,30)"),
               (_vline, "python3 r6/verm.py r6/clean/UI69-4_m5_t2.webp 960 560 1410 630 960 560 1410 630 --sealbox 860 175 960 260", dict(fill=[228, 91, 1], seal=[110, 17, 12], dE=50.5, label=[10, 1, 0], cr=5.7), "take 2, this picture's seal")],
}
def _v2(pic):
    L = [x for f, c, r, s in V69T2.get(pic, []) for x in f(pic + " take 2", c, r, s)]
    return [x for i, x in enumerate(L) if not (i >= 2 and 'contrast' in x['what'])]
TERM = " No third take (CONTRACT section 10): the fault is written on the tile and the better take is shown."
FN69T2 = {
 "UI69-1_m5": "Retake (take 2, shown) answers the fault: DELETE SAVE in a brighter orange RGB(241,116,3) with a near-black label, contrast 7.13:1 (take 1: 4.42); dE 46.3 against the entry's seal. CANCEL and DELETE SAVE listed (computer). Text passes (smallest type 31.5 pt).",
 "UI69-2_m6": "Retake (take 2, shown) answers most of the fault: six rows at a taller pitch (81 to 89 px, 57.3 to 62.9 pt), BACK 49.5, Retry save and Export code 48.8 pt, tiles pass. Still FAILS touch on six row controls: Effect and Shake sliders 37.5 pt tall (thumb 53 px), Flashing and Guide toggles 41.0 and 41.7, Auto and Big hits steppers 44.6 pt (take 1: 18 failures)." + TERM + " Take 2 shown (6 failures against 18). Text passes (help type 20.2 pt against 13).",
 "UI69-3_m1": "Retake (take 2) FAILS the same test again: BACK 36.6 pt, the five unselected tabs 45.5 pt tall, and now the Save tab 45.5 pt (take 1 Save tab 49.5). The four buttons (2x2 grid) 78.7 to 79.2 pt and the status row 65.3 pt pass." + TERM + " Take 1 is shown (6 failures against 7).",
 "UI69-3_m2": "Retake (take 2) FAILS the same test again: CANCEL 47.5 pt tall (frame 1174 to 1270, 96 px; take 1 46.5); IMPORT 49.5 passes." + TERM + " Take 2 is shown (CANCEL 1.0 pt closer to the floor).",
 "UI69-3_m3": "Retake (take 2, shown) answers the fault: CANCEL 51.5 pt, code field 51.0 pt, disabled IMPORT 48.0 pt (at the floor). Every box passes.",
 "UI69-3_m4": "Retake (take 2) answers CANCEL (50.0 pt) but FAILS CONTINUE again at 47.0 pt tall (frame 1026 to 1121, 95 px; take 1 44.1)." + TERM + " Take 2 is shown (one failure against two).",
 "UI69-3_m5": "Retake (take 2, shown) answers the fault: DELETE SAVE orange RGB(242,109,9) with a near-black label, contrast 6.87:1 (take 1: 4.09); dE 51.9 against this picture's seal. CANCEL and DELETE SAVE pass touch. Every box passes.",
 "UI69-3_m6": "Retake (take 2) FAILS the same test again, on fewer controls: BACK 32.7, Retry save and Export code 38.1, the six tabs 44.5 to 46.5, steppers 39.6, the On toggle 38.6 pt; the three rows 54.4 to 57.4 pt pass (take 1: 21 failures)." + TERM + " Take 2 is shown (12 failures against 21). Text passes (help type above 13 pt).",
 "UI69-3_m7": "Retake (take 2) answers Import and Delete disabled (70.8 to 71.3 pt) but FAILS again on BACK 35.1 and the six tabs 39.1 to 41.1 pt tall; Take over 60.9 and Credits 70.8 pass." + TERM + " Take 2 is shown (7 failures against 8).",
 "UI69-3_m8": "Retake (take 2) FAILS the same test again: BACK 35.1 and the six tabs 39.1 to 41.1 pt tall; the four buttons (75.2 to 75.7 pt) and status row pass. Pause disabled state kept (Import, Delete dimmed); the sunset backdrop stays (planGaps)." + TERM + " Take 1 is shown (6 failures against 7).",
 "UI69-4_m1": "Retake (take 2) answers the buttons (2x2 grid, 59.1 pt tall) and the Save tab (53.5 pt) but FAILS again on BACK 37.4 and Danger Marks, Controls, Gameplay 45.2 to 46.6 pt tall." + TERM + " Take 2 is shown (4 failures against 11).",
 "UI69-4_m2": "Retake (take 2) answers IMPORT (48.0 pt) but FAILS CANCEL again at 41.5 pt tall (take 1 39.7)." + TERM + " Take 2 is shown (one failure against two). Text passes (smallest type 14.6 pt).",
 "UI69-4_m3": "Retake (take 2) answers the code field (48.0 pt) and CANCEL (48.9 pt) but FAILS disabled IMPORT again at 45.2 pt tall (take 1 40.6)." + TERM + " Take 2 is shown (one failure against three).",
 "UI69-4_m4": "Retake (take 2, shown) answers the fault: CANCEL 54.0 and CONTINUE 49.8 pt tall. Every box passes.",
 "UI69-4_m5": "Retake (take 2, shown) answers the fault: DELETE SAVE orange RGB(228,91,1) with a near-black label, contrast 5.7:1 (take 1: 3.98); dE 38.6 against the entry's seal. Every box passes.",
 "UI69-4_m6": "Retake (take 2) FAILS the same test again on fewer controls: BACK 40.2, Retry save and Export code 32.3, Danger Marks 45.7, Big hits and 100% steppers 39.7 and 40.2, the On toggle 28.2 pt; Sound 48.0, Display and the three rows pass (take 1: 13 failures)." + TERM + " Take 2 is shown (7 failures against 13). Help text passes 13 pt.",
 "UI69-4_m7": "Retake (take 2) answers the disabled rows (57.3 pt) and Credits but FAILS again on BACK 38.3, Danger Marks, Controls, Gameplay 44.3 to 46.7 and Take over 46.6 pt tall. Disabled Export save code type 20.8 pt in take 2 (16 pt label floor)." + TERM + " Take 2 is shown (5 failures against 13).",
 "UI69-4_m8": "Retake (take 2) answers the buttons (59.1 pt) and the Save tab (53.5 pt) but FAILS again on BACK 37.4 and Danger Marks, Controls, Gameplay 45.2 to 46.6 pt tall. Import and Delete drawn disabled over the paused courtyard." + TERM + " Take 2 is shown (4 failures against 11).",
}
def _ui69_t2():
    S = SHEETS["UI69"]; T = S["tests"]
    e = T["UI69-1"][1]; e["pics"].append("UI69-1_m5_t2"); e["boxes"].append("UI69-1_m5_t2"); e["code"] += _v2("UI69-1_m5"); e["note"] += " " + FN69T2["UI69-1_m5"]
    e["reviewer"].append("take 2: DELETE SAVE bright orange, distinct from the crimson seal, near-black label; CANCEL keeps the focus ring: yes")
    e = T["UI69-2"][2]; e["pics"].append("UI69-2_m6_t2"); e["boxes"].append("UI69-2_m6_t2"); e["note"] += " " + FN69T2["UI69-2_m6"]
    e["reviewer"].append("take 2: six Display rows (Effect brightness to Guide arrows) with the gold scrollbar, Guide arrows focused with its help line, banner kept: yes")
    e = T["UI69-3"][0]
    for k in range(1, 9):
        e["pics"] += [f"UI69-3_m{k}_t2", f"UI69-3_m{k}_c_t2"]; e["boxes"].append(f"UI69-3_m{k}_t2")
        e["code"].append(dict(what=f"m{k} take 2: pure crop by code to the true shape (UI69-3_m{k}_c_t2: crop revision 1 of drawn take 2)", tool="r6/tools/crop6.py",
                              command=f"python3 r6/tools/crop6.py r6/gen/UI69-3_m{k}_t2.png UI69-3_m{k}_c_t2 120 1861", value=f"794x1741, ratio 0.4561; rows only removed; cut bands std {CR69T2[k]}; layout whole",
                              limit="crop removes original rows only (at most 1741 rows at 794 wide); cut bands background only", pass_=True))
    e["code"] += _v2("UI69-3_m5")
    e["note"] += " RETAKE 1: " + " ".join(f"m{k}: " + FN69T2[f"UI69-3_m{k}"] for k in range(1, 9))
    e["reviewer"].append("take 2: same words and states per moment as take 1 (m7 Take over with Export, Import, Delete disabled; m8 Import and Delete disabled): yes")
    for i, (f, ks) in enumerate([(1, (1, 8)), (2, (2,)), (3, (3,)), (4, (4,)), (5, (5,)), (6, (6,)), (7, (7,))]):
        e = T["UI69-4"][i]
        for k in ks: e["pics"].append(f"UI69-4_m{k}_t2"); e["boxes"].append(f"UI69-4_m{k}_t2"); e["code"] += _v2(f"UI69-4_m{k}")
        e["note"] += " RETAKE 1: " + " ".join(f"m{k}: " + FN69T2[f"UI69-4_m{k}"] for k in ks)
    S["tiles"]["UI69-1"]["shownTakes"] = "m5: take 2; m8: take 1"
    S["tiles"]["UI69-2"]["shownTakes"] = "m5 and m8: take 1; m6: take 2"
    S["tiles"]["UI69-3"]["shownTakes"] = "m1 and m8: crop revision 1 of drawn take 1 (UI69-3_m1_c_t1, _m8_c_t1, better takes); m2 to m7: crop revision 1 of drawn take 2 (UI69-3_mK_c_t2)"
    S["tiles"]["UI69-3"]["extra"] += [dict(pic=f"UI69-3_m{k}_t2", what="drawn take 2, uncropped clean original, 794x1981") for k in range(1, 9)] + [dict(pic=f"UI69-3_m{k}_c_t2", what="crop revision 1 of drawn take 2, kept, not shown (take 1 is the better take)") for k in (1, 8)] + [dict(pic=f"UI69-3_m{k}_c_t1", what="crop revision 1 of drawn take 1, kept, not shown") for k in range(2, 8)]
    S["tiles"]["UI69-4"]["shownTakes"] = "m1 to m8: take 2"
    S["tiles"]["UI69-4"]["extra"] += [dict(pic=f"UI69-4_m{k}_t1", what="drawn take 1, kept, not shown") for k in range(1, 9)]
    S["tiles"]["UI69-1"]["extra"] += [dict(pic="UI69-1_m5_t1", what="take 1, kept, not shown (contrast 4.42 fault)")]
    S["tiles"]["UI69-2"]["extra"] += [dict(pic="UI69-2_m6_t1", what="take 1, kept, not shown (18 touch faults)")]
    for t in ("UI69-1", "UI69-2", "UI69-3", "UI69-4"):
        S["tiles"][t]["restsOn"] = S["tiles"][t]["restsOn"] + ["painter_cd's UI69 faults (Nov 29): one retake each; take 2 drawn with take 1 passed in for look and words, the sizes asked larger"]
    S["planGaps"].append("UI69 retake 1 (Nov 29, after painter_cd's faults): 18 pictures drawn as take 2. Terminal (fails the same test again, no third take, fault on the tile): UI69-2 m6; UI69-3 m1, m2, m4, m6, m7, m8; UI69-4 m1, m2, m3, m6, m7, m8. Passing now: UI69-1 m5, UI69-3 m3, m5, UI69-4 m4, m5. The generator keeps drawing BACK, category tabs, steppers and toggles 20 to 30 percent under the asked size.")
    S["planGaps"].append("UI69-3 take 2: every return 794x1981, cut by code to rows 120 to 1861 (794x1741, ratio 0.4561, inside 0.461 within 0.005; the crop ruling's 1741-row cap at 794 wide).")
    S["passedIn"] += ["r6/gen/UI69-3_m1_t2.png (into UI69-3 m2 to m8 take 2)", "r6/gen/UI69-4_m1_t2.png (into UI69-4 m2 to m8 take 2)", "take 1 of each faulted moment is the base the take 2 prompt rests on (r6/jobs/UI69R1_*.json)"]
_ui69_t2()
for _s in SHEETS.values():
    for _T in _s["tests"].values():
        for _e in _T:
            for _c in _e.get("code", []):
                if "pass_" in _c: _c["pass"] = _c.pop("pass_")

# ---------------- UI71 Land view (Round 6 take 1) ----------------
import json as _json
_FR = _json.load(open("/home/user/workspace/r6/fog/results_UI71.json"))
PRESET_LBL = "preset boxes do not fit the kept route; not the score"
def _fog(pic, bs, r5key=None):
    r = _FR[pic]; d = r["data"]["marked"]; L = []
    parts = "; ".join(f"{k}: sat {v['sat']:.3f} ({v['sat_ratio']:.2f}x), contrast {v['contrast_ratio']:.2f}x, edge {v['edge_ratio']:.2f}x" for k, v in d["locked"].items())
    L.append(dict(what=f"{pic}: fog on the marked boxes ({bs} set, r6/fog/boxes.json), fog_check.evaluate imported unchanged", tool="r6/fogbox.py (copy in r6/code/fogbox.py)", command=r["cmd"],
                  value=f"open sat {d['open']['sat']:.3f}; {parts}; mean contrast {d['mean_contrast_ratio']:.2f}x, mean edge {d['mean_edge_ratio']:.2f}x; failed regions {d['failed_regions'] or 'none'}",
                  limit="each locked box sat <= 0.45 x open and <= 0.24, contrast <= 0.78x, edge <= 0.75x; mean contrast <= 0.65x, mean edge <= 0.60x", pass_=bool(d["pass"])))
    p = r["data"]["preset"]
    L.append(dict(what=f"{pic}: fog_check preset keep_land as written ({PRESET_LBL})", tool="game/research/round6/tools/fog_check.py", command=f"python3 research/round6/tools/fog_check.py --preset keep_land (via r6/fogbox.py)",
                  value=f"{'PASS' if p.get('pass_') else 'FAIL'}; {PRESET_LBL}", limit="written on the tile, not the score (root's UI71 ruling)", pass_=None))
    if r5key:
        c = _FR[r5key]; cd = c["data"]["marked"]
        L.append(dict(what=f"control: the same {bs} boxes on the Round 5 original {r5key[3:]} (should FAIL)", tool="r6/fogbox.py", command=c["cmd"],
                      value=f"{'PASS' if cd['pass'] else 'FAIL'}; mean contrast {cd['mean_contrast_ratio']:.2f}x, mean edge {cd['mean_edge_ratio']:.2f}x; failed {', '.join(cd['failed_regions'])}",
                      limit="the Round 5 original must fail on the marked boxes", pass_=not cd["pass"]))
    return L
BADGE = {  # pic: [(seal, box, contrast)]  measured with r6/badge.py
 "UI71-1_m1": [(8, "545 397 614 462", 16.33), (5, "561 553 632 621", 16.66)], "UI71-1_m2": [(8, "541 391 614 462", 14.32), (5, "556 553 629 621", 14.72)],
 "UI71-1_m3": [(8, "541 394 614 462", 16.43), (5, "561 548 633 621", 16.57)], "UI71-2_m1": [(8, "456 413 535 489", 16.06), (5, "458 590 542 669", 16.35)],
 "UI71-2_m2": [(8, "449 379 539 465", 14.96), (5, "468 576 563 667", 13.95)], "UI71-2_m3": [(8, "469 428 544 503", 14.26), (5, "489 594 569 674", 14.73)],
 "UI71-3_m1_c": [(8, "402 361 460 417", 16.25), (5, "415 495 473 549", 15.61)], "UI71-3_m2_c": [(8, "405 402 465 465", 16.34), (5, "415 542 475 600", 15.65)],
 "UI71-3_m3_c": [(8, "400 368 462 430", 16.75), (5, "410 502 475 565", 16.06)], "UI71-4_m1": [(8, "549 333 627 404", 16.44), (5, "591 482 673 555", 14.82)],
 "UI71-4_m2": [(8, "549 340 627 415", 16.74), (5, "591 482 673 555", 16.81)], "UI71-4_m3": [(8, "600 313 682 385", 16.43), (5, "636 464 727 545", 17.09)],
}
def _badge(pic):
    return [dict(what=f"{pic}: found-weapon badge on seal {s} ({'Rune Stones' if s == 8 else 'Pyre Nova'}), silhouette against badge disc; badge box overlaps seal {s}", tool="r6/badge.py (copy in r6/code/badge.py)",
                 command=f"python3 r6/badge.py r6/clean/{pic}_t1.webp {b}", value=f"contrast {c}:1", limit=">= 3:1 (LR126)", pass_=c >= 3.0) for s, b, c in BADGE[pic]]
CROP71 = {1: (90, 1831, "about 21 px off the top of the panel's header wax seal and 18 px off the panel's bottom rim"), 2: (84, 1825, "nothing of the screen; background rows only"),
          3: (88, 1829, "nothing of the screen; background rows only"), 4: (90, 1831, "about 13 px off the header seal and 12 px off the bottom rim")}
def _crop71(k):
    y0, y1, cut = CROP71[k]
    return dict(what=f"m{k}: pure crop by code to the true shape (UI71-3_m{k}_c_t1: crop revision 1 of drawn take 1)", tool="r6/tools/crop6.py",
                command=f"python3 r6/tools/crop6.py r6/gen/UI71-3_m{k}_t1.png UI71-3_m{k}_c_t1 {y0} {y1}", value=f"794x1741, ratio 0.4561; rows {y0} to {y1} kept, rows only removed; the cut takes {cut}",
                limit="crop removes rows only; at 794 wide at most 1741 rows (crop ruling)", pass_=True)
MN71 = {1: "Level 4 selected (open): Ring or wall", 2: "Level 3 selected: Cleared", 3: "Level 5 selected (locked): Win the level before", 4: "Blackwood Weald, Level 10 selected: The lord"}
W71 = ("Words from GAME-PLAN-text.md keys menu.common.back, menu.land.level, menu.land.featured, menu.land.event_ring_or_wall, menu.land.event_crow_sweep, menu.land.event_lord, menu.land.bosses, "
       "menu.land.boss_row, menu.land.boss_time, menu.land.length, menu.land.first_clear, menu.land.first_clear_value, menu.land.cleared, menu.land.level_lock, menu.land.found_hint, menu.land.longest, "
       "menu.land.best_lord, menu.land.start; boss names and times as the Round 5 UI36 words in the LR110 names (Level 4: Brigand Quarrelmaster 3:30, Giant Battering Rammer 7:00, Battlement Gargoyle 10:00; "
       "Level 3: Siege-Breaker Ogre, Fox Plunder-Rider, Powder-Badger; Level 5: Powder-Badger, Battlement Gargoyle, Dread Siege-Breaker Ogre; Weald Level 10: Dread Wolfmother Thane 5:00, Dread Hollow Sentinel 10:00, The Horned Warden 15:00, +500)")
FN71 = {
 "UI71-1_m1": "Fog PASSES on the marked boxes (mean contrast 0.39x, edge 0.21x); the preset fails ({}). Badges 16.3 and 16.7:1. Text passes (smallest type 34.4 pt); computer: controls listed, no touch floor.",
 "UI71-1_m2": "Fog PASSES on the marked boxes. Badges 14.3 and 14.7:1. Text passes (smallest 37.7 pt).",
 "UI71-1_m3": "Fog FAILS on the marked boxes: Level 5 ground saturation 0.304 over 0.24, from the gold glow round the selected seal 5 spilling onto its ground; the other two locked boxes pass. Badges 16.4 and 16.6:1. No START drawn. Text passes (smallest 34.3 pt).",
 "UI71-2_m1": "Every box passes: BACK 50.2 pt tall (smallest), START and all 10 seals over 48 pt; fog PASSES on the marked boxes; badges 16.1 and 16.4:1; text smallest 22.2 pt.",
 "UI71-2_m2": "Touch passes (smallest BACK 50.2 pt); badges 15.0 and 14.0:1; text passes. Fog FAILS on the marked boxes: Level 5 ground saturation 0.269 over 0.24.",
 "UI71-2_m3": "Touch passes (smallest BACK 50.2 pt); no START drawn; badges 14.3 and 14.7:1; text passes. Fog FAILS on the marked boxes: Level 5 ground saturation 0.359 over 0.24 (the selected seal 5's glow).",
 "UI71-3_m1": "Shape passes (0.4561 after the crop). Touch FAILS: BACK 29.2 pt tall; seals 1 to 9 41 to 47 pt (seal 4, the selected, 47.0); seal 10 49.0 passes; START 71.8 passes. Text passes (smallest 17.7 pt; level lines at least 16). Fog PASSES on the boxes marked on this picture. Badges 16.3 and 15.6:1.",
 "UI71-3_m2": "Shape passes. Touch FAILS: BACK 32.2 pt; seals 1, 2, 3, 5 to 9 41.1 to 46.5 pt; seals 4 (48.5) and 10 (48.5) pass. Text passes (smallest 16.8). Fog FAILS on the marked boxes: mean contrast 0.68x over 0.65 (this moment's map sits about 40 px lower, so the Level 5 box holds part of seal 8 and the open box less grass; see planGaps). Badges 16.3 and 15.7:1.",
 "UI71-3_m3": "Shape passes. Touch FAILS: BACK 32.2 pt; seals 1 to 3 and 6 to 10 43.1 to 48.5 pt; seals 4 and 5 pass. No START drawn. Text passes (smallest 17.0). Fog FAILS on the marked boxes: Level 5 ground saturation 0.366 (the selected seal 5's glow) and mean contrast 0.71x. Badges 16.8 and 16.1:1.",
 "UI71-3_m4": "Shape passes. Touch FAILS: BACK 27.2 pt; seals 1 to 9 38.1 to 43.6 pt; seal 10 (54.4) and START (69.3) pass. Text passes (smallest 14.6 pt, BACK, against 11; level lines at least 16). No fog test on the Weald.",
 "UI71-4_m1": "Shape passes (2.1667). Touch FAILS on BACK alone: 32.3 pt tall (70 px against 104); START and all 10 seals pass (56.3 pt and up). Event reads Ring or wall, no period. Fog PASSES on the marked boxes. Badges 16.4 and 14.8:1. Text passes (smallest 13.8 pt).",
 "UI71-4_m2": "Shape passes. Touch FAILS on BACK alone (32.3 pt); START and seals pass. Fog PASSES. Badges 16.7 and 16.8:1. Text passes (smallest 15.2).",
 "UI71-4_m3": "Shape FAILS: returned 1981x794, ratio 2.495 against 2.146 to 2.193, and no crop of it fits without cutting the panel or the route. Touch FAILS on BACK (29.7 pt, scaled from its own width); seals pass. No START drawn. Fog PASSES on the marked boxes (fractions of the frame). Badges 16.4 and 17.1:1. Text passes (smallest 14.7).",
 "UI71-4_m4": "Shape passes. Touch FAILS on BACK alone (32.3 pt); START and all 10 Weald seals pass (64.6 pt and up). Text passes (smallest 13.2 pt, the time 5:00). No fog test on the Weald.",
}
FN71["UI71-1_m1"] = FN71["UI71-1_m1"].format(PRESET_LBL)
def _t71():
    T = {}
    T["UI71-1"] = [dict(n=k, follows=f"UI36-1 m{k}", way="edit", pics=[f"UI71-1_m{k}_t1"], boxes=[f"UI71-1_m{k}_t1"],
                        code=_fog(f"UI71-1_m{k}_t1", "UI36-1", f"R5:UI36-1_m{k}") + _badge(f"UI71-1_m{k}"),
                        reviewer=["Fog on Levels 5 to 10 ground matches UI12-1's cool grey-blue; seals 5 to 10 crisp above it: yes", "Badges sit on seals 5 (Pyre Nova ring) and 8 (Rune Stones shard), touching them: yes",
                                  "Overlay: boxes sit on the ground named (r6/fog/UI71-1_m%d_t1_boxes.jpg): desk to tick" % k] + (["No START on locked Level 5: yes"] if k == 3 else []),
                        note=FN71[f"UI71-1_m{k}"] + " Computer: no touch floor; controls listed only.") for k in (1, 2, 3)]
    T["UI71-2"] = [dict(n=k, follows=f"UI36-2 m{k}", way="edit", pics=[f"UI71-2_m{k}_t1"], boxes=[f"UI71-2_m{k}_t1"],
                        code=_fog(f"UI71-2_m{k}_t1", "UI36-2", f"R5:UI36-2_m{k}") + _badge(f"UI71-2_m{k}"),
                        reviewer=["Fog on Levels 5 to 10 ground, seals crisp: yes", "Badges on seals 5 and 8: yes", "Rear seals 5 to 10 enlarged to the floor: yes (measured)",
                                  "Overlay: boxes sit on the ground named (r6/fog/UI71-2_m%d_t1_boxes.jpg): desk to tick" % k] + (["No START: yes"] if k == 3 else []),
                        note=FN71[f"UI71-2_m{k}"]) for k in (1, 2, 3)]
    T["UI71-3"] = [dict(n=1, follows="UI36-3", way="draw again", pics=[x for k in range(1, 5) for x in (f"UI71-3_m{k}_t1", f"UI71-3_m{k}_c_t1")], boxes=[f"UI71-3_m{k}_t1" for k in range(1, 5)],
                        code=[_crop71(k) for k in range(1, 5)] + [c for k in (1, 2, 3) for c in _fog(f"UI71-3_m{k}_t1", "UI71-3 (marked on this picture's m1)", f"R5:UI36-3_m{k}")] + [c for k in (1, 2, 3) for c in _badge(f"UI71-3_m{k}_c")],
                        reviewer=["Bottom Level Panel with a gold scrollbar: yes", "Fog on Levels 5 to 10 ground in m1 to m3, seals crisp: yes", "Badges on seals 5 and 8: yes",
                                  "Overlays: boxes sit on the ground named (r6/fog/UI71-3_m1..m3_t1_boxes.jpg), marked on the new picture; desk to confirm the boxes", "m3 no START: yes"],
                        note=" ".join(f"m{k}: " + FN71[f"UI71-3_m{k}"] for k in range(1, 5)))]
    T["UI71-4"] = [dict(n=k, follows=f"UI36-4 m{k}", way="edit", pics=[f"UI71-4_m{k}_t1"], boxes=[f"UI71-4_m{k}_t1"],
                        code=(_fog(f"UI71-4_m{k}_t1", "UI36-4", f"R5:UI36-4_m{k}") + _badge(f"UI71-4_m{k}") if k < 4 else []),
                        reviewer=(["Fog on Levels 5 to 10 ground, seals crisp: yes", "Badges on seals 5 and 8: yes", "Overlay: boxes sit on the ground named (r6/fog/UI71-4_m%d_t1_boxes.jpg): desk to tick" % k] if k < 4 else ["Weald seals enlarged: yes (measured)"])
                                 + (["Ring or wall without a period: yes"] if k == 1 else []) + (["No START: yes"] if k == 3 else []),
                        note=FN71[f"UI71-4_m{k}"]) for k in (1, 2, 3, 4)]
    return T
def _mom(t, ks, show):
    return [dict(k=str(k), name=MN71[k], time="", show=show(k), **{"from": ("edit of %s m%d" % (t, k) if show(k).startswith("UI71") else "kept")}) for k in range(1, 5)]
SHEETS["UI71"] = dict(
    workingPicks=[
        "One take per picture; all fourteen pictures drawn once (take 1). Edits rest on the Round 5 moment named; the phone is drawn again at 0.461 and cut by code.",
        "Found-weapon badges: a pale gold disc with a near-black silhouette, the disc touching the upper right of its seal, so the silhouette parts from the disc by far more than 3:1.",
        "Fog: UI12-1 take 2's cool grey-blue bank laid over the ground beyond seal 4, with the lock seals drawn above it.",
    ],
    planGaps=[
        "research/round6/tools/fog_check.py, PRESETS keep_land; references/ROUND6-screens-menus.md, UI71: the preset's boxes do not fit the kept route on any shape, so it fails on every take and on the Round 5 originals alike. By root's ruling the score is fog_check.evaluate, imported unchanged, on boxes marked on the Round 5 picture (open boxes on Levels 1 to 4 ground only, locked boxes on Levels 5 to 10 ground only, none across the line), r6/fog/boxes.json; the preset's output is written on each tile as '" + PRESET_LBL + "'. Tiles flagged fog-boxes-marked.",
        "Control: the same marked boxes FAIL on every Round 5 original (UI36-1, UI36-2, UI36-4 m1 to m3), so the boxes are not wrong; overlays r6/fog/UI36-1_m1_R5_boxes.jpg, UI36-2_m1_R5_boxes.jpg, UI36-4_m1_R5_boxes.jpg.",
        "UI71-3 (drawn again): boxes marked on the new m1 crop and used on m1 to m3; the open box was first marked to row 853 and ran onto the Level Panel's header seal and rim, so after the first run it was re-marked to row 790 (grass only), the three locked boxes unchanged; disclosed here. The UI71-3 m2 map is drawn about 40 px lower than m1's, so on m2 the Level 5 box holds part of seal 8; the desk is asked to confirm these boxes. The Round 5 UI36-3 originals (another shape) fail on them as a control.",
        "UI71-4 m3: the generator returned 1981x794 (2.495); shape fails and is written as a fault; the fog boxes are fractions of the frame, so on m3 they land on the same named ground (checked on the overlay).",
        "The level-line floor of 16 pt on the phone is applied to every line of the Level Panel (title, event, boss rows and times, length, longest, best lord fight, reward); BACK, the land name and START at 11.",
        "Fog fails on m3 of every shape come from the gold selection glow of seal 5 spilling onto the Level 5 ground box (saturation), the box itself sitting on Level 5 ground.",
    ],
    passedIn=[R5REF + "UI36-1/m1.jpg, m2.jpg, m3.jpg", R5REF + "UI36-2/m1.jpg, m2.jpg, m3.jpg", R5REF + "UI36-4/m1.jpg to m4.jpg", "r6/refs/UI12-1_t2.png (UI12-1 fogged realm terrain)", "r6/refs/UI17-1.png (phone)",
              "r6/refs/frames/UI12-2_1179.png (phone frame)", "r6/refs/frames/UI71-3_m1_c_t1_1179.png (the drawn m1 into UI71-3 m2 to m4)", R5REF + "UI36-1/m4.jpg (Weald look for UI71-3 m4)"],
    tests=_t71(),
    tiles={
        "UI71-1": dict(kind="strip", name="Land view", follows="UI36-1", moments=_mom("UI36-1", 4, lambda k: f"UI71-1_m{k}" if k < 4 else "r5:UI36-1_m4"), extra=[], flags=["fog-boxes-marked"],
                       change="Fog over the unreached Keep ground of Levels 5 to 10; found-weapon badges on seals 5 and 8.", restsOn=["UI36-1 m1 to m4 (Round 5)", "UI12-1 take 2 fog", W71], shownTakes="m1 to m3: take 1"),
        "UI71-2": dict(kind="strip", name="Land view", follows="UI36-2", moments=_mom("UI36-2", 4, lambda k: f"UI71-2_m{k}" if k < 4 else "r5:UI36-2_m4"), extra=[], flags=["fog-boxes-marked"],
                       change="Fog over Levels 5 to 10 ground, badges on seals 5 and 8, rear seals enlarged to 48 pt.", restsOn=["UI36-2 m1 to m4 (Round 5)", "UI12-1 take 2 fog", W71], shownTakes="m1 to m3: take 1"),
        "UI71-3": dict(kind="strip", name="Land view", follows="UI36-3", moments=[dict(k=str(k), name=MN71[k], time="", show=f"UI71-3_m{k}_c", **{"from": "drawn again at the true shape, cropped by code"}) for k in range(1, 5)],
                       extra=[dict(pic=f"UI71-3_m{k}_t1", what="drawn take 1, uncropped clean original, 794x1981") for k in range(1, 5)], flags=["fog-boxes-marked"],
                       change="Drawn again at 0.461 with a scrolling bottom Level Panel; fog over Levels 5 to 10 in m1 to m3; badges on seals 5 and 8.", restsOn=["UI36-3 (Round 5) for content", "UI12-1 take 2 fog", "UI17-1 kit", W71],
                       shownTakes="m1 to m4: crop revision 1 of drawn take 1"),
        "UI71-4": dict(kind="strip", name="Land view", follows="UI36-4", moments=_mom("UI36-4", 4, lambda k: f"UI71-4_m{k}"), extra=[], flags=["fog-boxes-marked"],
                       change="Fog over Levels 5 to 10 ground, badges on seals 5 and 8, seals enlarged; Ring or wall without the period; Weald seals enlarged.", restsOn=["UI36-4 m1 to m4 (Round 5)", "UI12-1 take 2 fog", W71], shownTakes="m1 to m4: take 1"),
    },
)
for _T in SHEETS["UI71"]["tests"].values():
    for _e in _T:
        for _c in _e.get("code", []):
            if "pass_" in _c: _c["pass"] = _c.pop("pass_")

# ---------------- UI70 World Map (UI70-1 computer, UI70-2 iPad; UI70-3 and UI70-4 are look_developer_b's) ----------------
import json as _j70
def _fog70(n):
    d = _j70.load(open(f"/home/user/workspace/r6/fog/UI70-{n}_t1_wide8.json"))
    parts = "; ".join(f"{k}: sat {v['sat']:.3f} ({v['sat_ratio']:.2f}x), contrast {v['contrast_ratio']:.2f}x, edge {v['edge_ratio']:.2f}x" for k, v in d["locked"].items())
    return dict(what=f"UI70-{n}_t1: fog on the seven locked lands, preset wide_8 as written (overlay r6/fog/UI70-{n}_t1_wide8_boxes.jpg)", tool="game/research/round6/tools/fog_check.py (unchanged)",
                command=f"cd game && python3 research/round6/tools/fog_check.py --preset wide_8 ../r6/clean/UI70-{n}_t1.webp",
                value=f"open sat {d['open']['sat']:.3f}; {parts}; mean contrast {d['mean_contrast_ratio']:.2f}x, mean edge {d['mean_edge_ratio']:.2f}x; failed regions {d['failed_regions'] or 'none'}",
                limit="each locked land sat <= 0.45 x open and <= 0.24, contrast <= 0.78x, edge <= 0.75x; mean contrast <= 0.65x, mean edge <= 0.60x", pass_=bool(d["pass"]))
def _iron(n, box, plate, ref, dE):
    return dict(what=f"UI70-{n}_t1: lock plate interior against UI17-1 dark iron (median of the darker 60% of the plate box, so letters and gold rim are left out)", tool="r6/ironde.py (copy in r6/code/ironde.py)",
                command=f"python3 r6/ironde.py r6/clean/UI70-{n}_t1.webp {box}", value=f"plate RGB {plate}, UI17-1 dark iron RGB {ref} (r6/refs/UI17-1.png box 70 560 170 640, left panel margin beside Armoury); CIE76 dE {dE}",
                limit="CIE76 dE <= 15 (UI70-2 Test)" if n == 2 else "not in the UI70-1 Test; written as data", pass_=(dE <= 15) if n == 2 else None)
_W70 = ("Words copied by key from game-plan/GAME-PLAN-text.md: menu.map.title (WORLD MAP), menu.common.back (BACK), land_name (the eight names, new names LR110), land_count (3/10, 0/10), "
        "land_lock (Beat Castellan Vane), lock_place (Borderland Keep • Level 10). Checked by eye: HIGHDAWN TERRACE letter for letter; none of Dawnreach Terrace, Sun-Wheel, Lady of the Ring, Gilded Hob-King, Dusk Moth, Seraph of the Choir, Colossus of the Gate, Thurifer anywhere.")
_FL70 = "Eight lord flags, left to right, top row then bottom: white tower on blue, bone stag antlers, anchor, gold-turquoise split crown mask; halo and wing (Highdawn), crown on teal (Gloaming), censer (Ashen), ice crown (Frostpeak)"
SHEETS["UI70"] = dict(
    workingPicks=[
        "One take per picture; UI70-1 and UI70-2 drawn again once (take 1) from UI12-1 take 2 fog, the UI17-1 kit and UI12-2's rider; two rows of four lands in route order.",
        "Each land plaque is a name plate with a count plate hung under it; the joined plaque is scored as one control box (name plate top to count plate bottom).",
        "Lock plate: a dark-iron UI17-1 plate hung by chains under Blackwood Weald (the next land), two lines.",
    ],
    planGaps=[
        "Touch boxes for the land plaques are the joined name-and-count plaque. The name plate alone is 53 px tall on UI70-2 (about 37 pt at 1448 wide) and would fail 48 pt by itself; the joined plaque is 91 to 92 px (64.4 to 65.1 pt). The plan does not say which part is the touch target; the desk judges.",
        "UI70-2 BACK is 49.5 pt tall, 1.5 pt over the floor; measured on the rim (y 24 to 94).",
        "The UI70-2 Test asks for the lock plate's dE from 'UI17-1 dark iron' but names no box on UI17-1; I used the left panel's plain iron margin beside Armoury (70 560 170 640). A second UI17-1 box (the Blackwood Weald plate, 100 833 217 858) gives dE 9.8 on UI70-2; both under 15.",
        "The wide_8 preset boxes are fractions of the frame; on both pictures they land on the eight lands named (overlays r6/fog/UI70-1_t1_wide8_boxes.jpg, UI70-2_t1_wide8_boxes.jpg); the lock plate sits inside the Blackwood Weald box and is masked by the tool as a plaque (kept share 0.51 and 0.65). Desk to tick.",
        "Gloaming Glade's flag (LA7) is drawn as a cream crown on teal; the plan names a birch crown, and the birch is not plain at this size. Distinct from Frostpeak's ice crown in colour and form. Desk to judge.",
        "UI70-1 lock lines held to 16 pt (UI70-1 Test); UI70-2 Test asks 11 pt and the lines measure 17.2 and 19.7 pt.",
        "The Round 5 UI35-1 and UI35-2 pictures (r6/refs/r5/UI35/) were not passed in: the entries are drawn again and pass in UI12-1, UI17-1 and UI12-2 only.",
        "UI70-3 and UI70-4 are look_developer_b's (root's share-out); UI70-1 was sent to look_developer_b at 23:28 as the look to follow.",
    ],
    passedIn=["r6/refs/UI12-1_t2.png (UI12-1 fogged realm terrain, take 2)", "r6/refs/UI17-1.png (dark-iron plaque and header)", "r6/refs/UI12-2.png (crimson rider marker)"],
    tests={
        "UI70-1": [dict(n=1, follows="UI35-1", way="draw again", pics=["UI70-1_t1"], boxes=["UI70-1_t1"],
                        code=[_fog70(1), _iron(1, "490 405 815 470", "31, 27, 24", "33, 28, 24", 1.1)],
                        reviewer=[_FL70 + ": eight distinct: yes", "Only Borderland Keep in sunlit full colour; landmarks, roads, plaques and padlocks readable in the fog: yes",
                                  "Eighth plaque reads HIGHDAWN TERRACE letter for letter: yes", "Route order Borderland Keep to Highdawn Terrace; Keep 3/10, the others 0/10: yes",
                                  "Overlay: wide_8 boxes sit on the lands named (r6/fog/UI70-1_t1_wide8_boxes.jpg): desk to tick", _W70],
                        note="Computer: no touch floor; controls listed only. Lock tip held to 16 pt: 29.5 and 31.8 pt.")],
        "UI70-2": [dict(n=1, follows="UI35-2", way="draw again", pics=["UI70-2_t1"], boxes=["UI70-2_t1"],
                        code=[_fog70(2), _iron(2, "400 268 705 340", "57, 44, 33", "33, 28, 24", 10.5)],
                        reviewer=[_FL70 + ": eight distinct: yes", "Parchment bubble replaced by the dark-iron lock plate with the two lines: yes",
                                  "Eighth plaque reads HIGHDAWN TERRACE letter for letter: yes", "4:3 framing, route order, Keep 3/10 and 0/10 locked plaques, WORLD MAP header kept: yes",
                                  "Overlay: wide_8 boxes sit on the lands named (r6/fog/UI70-2_t1_wide8_boxes.jpg): desk to tick", _W70],
                        note="iPad floor 68 px at 1448 wide. Smallest touch BACK 49.5 pt; plaques 64.4 to 65.1 pt (joined plaque, see planGaps). Smallest type 17.2 pt.")],
    },
    tiles={
        "UI70-1": dict(kind="single", name="World Map", follows="UI35-1", show="UI70-1_t1", extra=[], flags=[], change="Drawn again: seven locked lands in UI12-1 fog, eight distinct lord flags, dark-iron lock plate, HIGHDAWN TERRACE plaque.",
                       restsOn=["UI12-1 take 2", "UI17-1", "UI12-2"], shownTakes="take 1"),
        "UI70-2": dict(kind="single", name="World Map", follows="UI35-2", show="UI70-2_t1", extra=[], flags=[], change="Drawn again at 4:3: seven locked lands in UI12-1 fog, dark-iron lock plate in place of the parchment bubble, eight distinct lord flags, HIGHDAWN TERRACE plaque.",
                       restsOn=["UI12-1 take 2", "UI17-1", "UI12-2"], shownTakes="take 1"),
    },
)
for _T in SHEETS["UI70"]["tests"].values():
    for _e in _T:
        for _c in _e.get("code", []):
            if "pass_" in _c: _c["pass"] = _c.pop("pass_")

# ---------------- UI71 retake 1 (take 2), after painter_cd's UI71 faults ----------------
BADGE2 = {k: [(int(s), b, c) for s, b, c in v] for k, v in _json.load(open("/home/user/workspace/r6/tmp/badge_t2.json")).items()}
def _badge2(pic):
    img = f"r6/clean/{pic}_c_t2.webp" if pic.startswith("UI71-3") else f"r6/clean/{pic}_t2.webp"
    return [dict(what=f"{pic} take 2: found-weapon badge on seal {s} ({'Rune Stones' if s == 8 else 'Pyre Nova'}), silhouette against badge disc (box found by r6/code/badgefind.py, checked by eye)", tool="r6/badge.py (copy in r6/code/badge.py)",
                 command=f"python3 r6/badge.py {img} {b}", value=f"contrast {c}:1", limit=">= 3:1 (LR126)", pass_=c >= 3.0) for s, b, c in BADGE2[pic]]
CROP71T2 = {1: (114, 1855), 2: (71, 1812), 3: (68, 1809), 4: (111, 1852)}
def _crop71t2(k):
    y0, y1 = CROP71T2[k]
    return dict(what=f"m{k} take 2: pure crop by code to the true shape (UI71-3_m{k}_c_t2: crop revision 1 of drawn take 2)", tool="r6/tools/crop6.py",
                command=f"python3 r6/tools/crop6.py r6/gen/UI71-3_m{k}_t2.png UI71-3_m{k}_c_t2 {y0} {y1}",
                value=f"794x1741, ratio 0.4561; rows {y0} to {y1} kept, rows only removed; the cut bands are sky above and grass below only: the header crest seal and the whole Level Panel with its rim are kept (checked on r6/tmp/cuts2.png, sent as r6/fog/UI71-3_t2_cutbands.jpg)",
                limit="crop removes rows only; at 794 wide at most 1741 rows (crop ruling); keep the entire crest and panel (desk)", pass_=True)
TERM71 = " No third take (CONTRACT section 10): the fault is written on the tile and the better take is shown."
FN71T2 = {
 "UI71-1_m3": "RETAKE 1 (take 2, shown) answers the fault: fog PASSES on the UI36-1 boxes, Level 5 ground saturation 0.155 (0.20x; take 1 0.304 to 0.336). Badges 15.0 and 15.2:1. No START drawn. Text passes (smallest 32.8 pt). Computer: controls listed only (BACK and 10 seals).",
 "UI71-2_m2": "RETAKE 1 (take 2, shown) answers the fault: fog PASSES on the UI36-2 boxes, Level 5 ground saturation 0.211 (0.26x; take 1 0.319). Touch passes: BACK 50.2 pt (gold rim 50 84 285 155, 71 px against 68), START 86.3, seals 74.3 pt and up. Badges 16.6 and 16.7:1. Text passes (smallest 19.4 pt).",
 "UI71-2_m3": "RETAKE 1 (take 2, shown) answers the fault: fog PASSES on the UI36-2 boxes, Level 5 ground saturation 0.179 (0.23x; take 1 0.360). Touch passes: BACK 50.2 pt, seals 87.7 pt and up. No START drawn. Badges 15.9 and 15.9:1. Text passes (smallest 21.2 pt).",
 "UI71-3_m1": "RETAKE 1 (take 2, shown, better take) FAILS touch again: BACK 35.1 pt tall (take 1 29.2); seals 1 to 4 and 6 to 10 41.6 to 47.5 pt; seal 5 48.0 and START 62.4 pass (10 failures, as take 1). Shape passes (0.4561, a pure crop: crest and panel whole). Fog PASSES on boxes marked on this picture (set UI71-3t2). Badges 17.0 and 15.9:1. Text passes (smallest 14.1 pt, BACK; level lines 16 and up)." + TERM71 + " Take 2 is shown: BACK 5.9 pt nearer the floor and the crop is pure (take 1's crop cut the crest seal and panel trim).",
 "UI71-3_m2": "RETAKE 1 (take 2, shown, better take) FAILS touch again: BACK 31.7 pt (take 1 32.2); seals 1 to 9 41.1 to 47.5 pt; seal 10 48.0 and START 63.9 pass (10 failures against 9). Fog now PASSES (own boxes, set UI71-3t2_m2; take 1 failed mean contrast 0.68x). Badges 17.4 and 16.6:1. Text passes (smallest 16.0 pt)." + TERM71 + " Take 2 is shown: it passes fog, which take 1 failed; one more seal under 48 pt.",
 "UI71-3_m3": "RETAKE 1 (take 2, shown, better take) FAILS touch again: BACK 32.2 pt (take 1 32.2); seals 1 to 4, 6, 7, 9 under 48 pt (41.6 to 47.5); seals 5, 8, 10 pass (8 failures against 9). No START drawn. Fog now PASSES (set UI71-3t2; Level 5 ground sat 0.212, take 1 0.366; mean contrast 0.54x, take 1 0.71x). Badges 16.6 and 16.7:1. Text passes (smallest 16.3 pt)." + TERM71 + " Take 2 is shown.",
 "UI71-3_m4": "RETAKE 1 (take 2, shown, better take) FAILS touch again: BACK 29.7 pt (take 1 27.2); all ten seals 40.1 to 47.5 pt (take 1: seals 1 to 9, seal 10 54.4 passed); START 61.9 passes (11 failures against 10). Shape passes, a pure crop with crest and panel whole. Text passes (smallest 16.1 pt). No fog test on the Weald." + TERM71 + " Take 2 is shown: take 1's crop cut the crest seal and panel trim (desk: not a pure crop), take 2's does not, and BACK is 2.5 pt nearer the floor; one more seal under 48 pt. Desk to judge.",
 "UI71-4_m1": "RETAKE 1 (take 2, shown) answers the fault: BACK 77.1 pt tall (outer steel edge of the plate, 18 25 371 192; the inner gold rim alone, y 39 to 175, also passes); START 51.7, seals 54.0 pt and up. Shape 2.1667. Fog PASSES on the UI36-4 boxes. Ring or wall with no period. Badges 15.7 and 15.9:1. Text passes (smallest 13.8 pt).",
 "UI71-4_m2": "RETAKE 1 (take 2, shown) answers the fault: BACK 71.1 pt (outer steel edge), START 57.7, seals 55.4 pt and up. Shape 2.1667. Fog PASSES. Badges 14.9 and 15.3:1. Text passes (smallest 15.8 pt).",
 "UI71-4_m3": "RETAKE 1 (take 2, shown, better take) answers both faults: shape 2.1667 (1846x852; take 1 2.495) and BACK 70.6 pt (take 1 29.7); seals 57.7 pt and up; no START drawn. NEW FAULT, measured: fog FAILS on the UI36-4 boxes at Level 5 ground, saturation 0.300 (0.38x) over 0.24, from the gold selection glow and the Pyre Nova badge of the selected seal 5 inside that box (take 1 0.216 passed); the other two locked boxes pass. Badges 15.8 and 15.6:1. Text passes (smallest 14.5 pt)." + TERM71 + " Take 2 is shown (one fog box against shape and BACK in take 1). Desk to judge.",
 "UI71-4_m4": "RETAKE 1 (take 2, shown) answers the fault: BACK 78.0 pt (outer steel edge), START 56.3, Weald seals 59.5 pt and up. Shape 2.1667. Text passes (smallest 13.1 pt). No fog test on the Weald.",
}
def _ui71_t2():
    S = SHEETS["UI71"]; T = S["tests"]
    e = T["UI71-1"][2]; e["pics"].append("UI71-1_m3_t2"); e["boxes"].append("UI71-1_m3_t2")
    e["code"] += _fog("UI71-1_m3_t2", "UI36-1", "R5:UI36-1_m3") + _badge2("UI71-1_m3"); e["note"] += " " + FN71T2["UI71-1_m3"]
    e["reviewer"].append("take 2: overlay r6/fog/UI71-1_m3_t2_boxes.jpg, boxes sit on the ground named: desk to tick; no START: yes")
    for k in (2, 3):
        e = T["UI71-2"][k - 1]; e["pics"].append(f"UI71-2_m{k}_t2"); e["boxes"].append(f"UI71-2_m{k}_t2")
        e["code"] += _fog(f"UI71-2_m{k}_t2", "UI36-2", f"R5:UI36-2_m{k}") + _badge2(f"UI71-2_m{k}"); e["note"] += " " + FN71T2[f"UI71-2_m{k}"]
        e["reviewer"].append(f"take 2: overlay r6/fog/UI71-2_m{k}_t2_boxes.jpg, boxes sit on the ground named: desk to tick" + ("; no START: yes" if k == 3 else ""))
    e = T["UI71-3"][0]
    for k in range(1, 5):
        e["pics"] += [f"UI71-3_m{k}_t2", f"UI71-3_m{k}_c_t2"]; e["boxes"].append(f"UI71-3_m{k}_t2"); e["code"].append(_crop71t2(k))
    e["code"] += _fog("UI71-3_m1_t2", "UI71-3t2 (marked on take 2 m1)", "R5:UI36-3_m1@UI71-3t2") + _fog("UI71-3_m2_t2", "UI71-3t2_m2 (marked on take 2 m2)", "R5:UI36-3_m2@UI71-3t2_m2") \
               + _fog("UI71-3_m3_t2", "UI71-3t2 (marked on take 2 m1)", "R5:UI36-3_m3@UI71-3t2") + [c for k in (1, 2, 3) for c in _badge2(f"UI71-3_m{k}")]
    e["note"] += " RETAKE 1: " + " ".join(f"m{k}: " + FN71T2[f"UI71-3_m{k}"] for k in range(1, 5))
    e["reviewer"].append("take 2: overlays r6/fog/UI71-3_m1_t2_boxes.jpg, _m2_t2_, _m3_t2_: boxes marked before any number, on the ground named (m2 on its own picture, its route about 50 px lower; no box on a seal of another level): desk to tick; m3 no START: yes; m1 Ring or wall without a period: yes")
    for k in (1, 2, 3, 4):
        e = T["UI71-4"][k - 1]; e["pics"].append(f"UI71-4_m{k}_t2"); e["boxes"].append(f"UI71-4_m{k}_t2")
        if k < 4: e["code"] += _fog(f"UI71-4_m{k}_t2", "UI36-4", f"R5:UI36-4_m{k}") + _badge2(f"UI71-4_m{k}")
        e["note"] += " " + FN71T2[f"UI71-4_m{k}"]
        e["reviewer"].append((f"take 2: overlay r6/fog/UI71-4_m{k}_t2_boxes.jpg, boxes sit on the ground named: desk to tick" if k < 4 else "take 2: Weald seals and BACK enlarged: yes (measured)")
                             + ("; Ring or wall without a period: yes" if k == 1 else "") + ("; no START: yes" if k == 3 else ""))
    tl = S["tiles"]
    tl["UI71-1"]["shownTakes"] = "m1 and m2: take 1; m3: take 2"; tl["UI71-1"]["extra"] = tl["UI71-1"]["extra"] + [dict(pic="UI71-1_m3_t1", what="take 1, kept, not shown (fog fault)")]
    tl["UI71-2"]["shownTakes"] = "m1: take 1; m2 and m3: take 2"; tl["UI71-2"]["extra"] = tl["UI71-2"]["extra"] + [dict(pic=f"UI71-2_m{k}_t1", what="take 1, kept, not shown (fog fault)") for k in (2, 3)]
    tl["UI71-3"]["shownTakes"] = "m1 to m4: crop revision 1 of drawn take 2 (UI71-3_mK_c_t2; better takes, touch fault written)"
    tl["UI71-3"]["extra"] = tl["UI71-3"]["extra"] + [dict(pic=f"UI71-3_m{k}_t2", what="drawn take 2, uncropped clean original, 794x1981") for k in range(1, 5)] + [dict(pic=f"UI71-3_m{k}_c_t1", what="crop revision 1 of drawn take 1, kept, not shown") for k in range(1, 5)]
    tl["UI71-3"]["flags"] = tl["UI71-3"]["flags"] + ["touch-fault-terminal"]
    tl["UI71-4"]["shownTakes"] = "m1 to m4: take 2 (m3 with its fog fault written)"; tl["UI71-4"]["extra"] = tl["UI71-4"]["extra"] + [dict(pic=f"UI71-4_m{k}_t1", what="take 1, kept, not shown") for k in range(1, 5)]
    tl["UI71-4"]["flags"] = tl["UI71-4"]["flags"] + ["fog-fault-terminal-m3"]
    for t in ("UI71-1", "UI71-2", "UI71-3", "UI71-4"):
        tl[t]["restsOn"] = tl[t]["restsOn"] + ["painter_cd's UI71 faults (Nov 29): one retake each; take 2 drawn with take 1 passed in, the sizes asked larger (r6/code/UI71_retake_prompts.py)"]
    S["planGaps"].append("UI71 retake 1 (Nov 29, after painter_cd's faults): 11 pictures drawn as take 2. Passing now: UI71-1 m3, UI71-2 m2 and m3, UI71-4 m1, m2, m4. Terminal: UI71-3 m1 to m4 fail touch again (BACK 29.7 to 35.1 pt, most seals 40 to 47.5 pt; the generator draws them about a fifth under the asked size); UI71-4 m3 answers shape and BACK but now fails fog at Level 5 ground (sat 0.300).")
    S["planGaps"].append("UI71-3 take 2 fog boxes: marked on the take 2 crops before any number was seen, open box on Levels 1 to 4 grass to x 500 and above the Level Panel's crest seal, locked boxes on Levels 5 to 10 ground; m1 and m3 share set UI71-3t2 (same route within about 10 px), m2 has its own set UI71-3t2_m2 because its route sits about 50 px lower (desk asked for updated overlays when routes move). The Round 5 UI36-3 originals fail on both sets as the control.")
    S["planGaps"].append("Seal boxes on take 2: crimson seals by colour mask (r6/code/seals.py), iron seals by eye on 20 to 50 px grids (about 5 px); BACK boxes are the outer steel edge of the plate on the sideways pictures (disclosed; the gold rim alone also passes on UI71-4 m1) and the bright gold rim on the iPad (vprof at x 200). Badge boxes found by r6/code/badgefind.py and checked by eye (r6/fog/UI71_t2_badges.jpg).")
    S["passedIn"] += ["r6/clean/UI71-*_t1.webp (take 1 of each faulted picture, into its take 2)", "r6/refs/frames/UI71-3_m1_c_t2_1179.png (drawn take 2 m1 into UI71-3 m2 to m4 take 2)"]
    for _T in T.values():
        for _e in _T:
            for _c in _e.get("code", []):
                if "pass_" in _c: _c["pass"] = _c.pop("pass_")
_ui71_t2()

# ---------------- UI70-2 retake 1 (take 2), after painter_cd's UI70-2 fault ----------------
def _ui70_t2():
    S = SHEETS["UI70"]; e = S["tests"]["UI70-2"][0]
    d = _j70.load(open("/home/user/workspace/r6/fog/UI70-2_t2_wide8.json"))
    parts = "; ".join(f"{k}: sat {v['sat']:.3f} ({v['sat_ratio']:.2f}x), contrast {v['contrast_ratio']:.2f}x, edge {v['edge_ratio']:.2f}x" for k, v in d["locked"].items())
    e["pics"].append("UI70-2_t2"); e["boxes"].append("UI70-2_t2")
    e["code"] += [dict(what="UI70-2_t2: fog on the seven locked lands, preset wide_8 as written (overlay r6/fog/UI70-2_t2_wide8_boxes.jpg)", tool="game/research/round6/tools/fog_check.py (unchanged)",
                       command="cd game && python3 research/round6/tools/fog_check.py --preset wide_8 ../r6/clean/UI70-2_t2.webp",
                       value=f"open sat {d['open']['sat']:.3f}; {parts}; mean contrast {d['mean_contrast_ratio']:.2f}x, mean edge {d['mean_edge_ratio']:.2f}x; failed regions {d['failed_regions'] or 'none'}",
                       limit="each locked land sat <= 0.45 x open and <= 0.24, contrast <= 0.78x, edge <= 0.75x; mean contrast <= 0.65x, mean edge <= 0.60x", pass_=bool(d["pass"])),
                  dict(what="UI70-2_t2: lock plate interior against UI17-1 dark iron (median of the darker 60% of the plate box)", tool="r6/ironde.py (copy in r6/code/ironde.py)",
                       command="python3 r6/ironde.py r6/clean/UI70-2_t2.webp 405 322 712 396", value="plate RGB 37, 32, 26, UI17-1 dark iron RGB 33, 28, 24 (box 70 560 170 640); CIE76 dE 2.4 (second UI17-1 box 100 833 217 858: dE 2.0)",
                       limit="CIE76 dE <= 15 (UI70-2 Test)", pass_=True)]
    e["reviewer"] += ["take 2: each land is now one plate with the name and its count inside (no separate name plaque), two rows of four, route and fog kept: yes",
                      "take 2: eighth plate reads HIGHDAWN TERRACE letter for letter; no old names; eight flags as take 1 (Gloaming crown on teal, birch not plain, disclosed): yes",
                      "take 2: overlay r6/fog/UI70-2_t2_wide8_boxes.jpg, wide_8 boxes sit on the lands named: desk to tick"]
    e["note"] += (" RETAKE 1 (take 2, shown) answers the fault: each of the eight land plates is one plate holding name and count, 133 to 152 px tall (94 to 107 pt against 48; edges by r6/vprof.py), so the plate alone is the touch target; "
                  "BACK 50.2 pt (rim y 26 to 97, 71 px against 68). Fog wide_8 PASSES (mean contrast 0.36x, mean edge 0.31x). Lock plate dE 2.4 against UI17-1 dark iron (take 1 10.5). Text passes (smallest 19.2 pt).")
    t = S["tiles"]["UI70-2"]; t["show"] = "UI70-2_t2"; t["shownTakes"] = "take 2"; t["extra"] = t["extra"] + [dict(pic="UI70-2_t1", what="take 1, kept, not shown (name plaques under 48 pt)")]
    t["restsOn"] = t["restsOn"] + ["painter_cd's UI70-2 fault (Nov 29): one retake on the eight plate heights; take 1 passed in for look and words (r6/jobs/UI70R1_t2.json)"]
    S["planGaps"].append("UI70-2 take 2: the generator answered the plate-height ask by joining name and count into one taller plate per land; this is the plate drawn, so it is scored alone (no joined box). The wide_8 preset boxes still land on the lands named; the plates are masked by the tool.")
    S["passedIn"].append("r6/clean/UI70-2_t1.webp (take 1, into take 2)")
    for _e in S["tests"]["UI70-2"]:
        for _c in _e["code"]:
            if "pass_" in _c: _c["pass"] = _c.pop("pass_")
_ui70_t2()
