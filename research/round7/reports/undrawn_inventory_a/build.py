import json, collections
R=[]
def add(kind,thing,src,state,code,enough,note): R.append(dict(kind=kind,thing=thing,plan_file_and_heading=src,state=state,code_if_drawn=code,enough_to_draw=enough,note=note))
SP="references/SHEETS-PLAN.md"; PL="PLAN.md"; SY="game-plan/GAME-PLAN-systems.md"; CA="game-plan/GAME-PLAN-catalogue.md"; BW="game-plan/BALANCE-weapons.md"; BB="game-plan/BALANCE-build.md"
t1250='about 12:50 PM MT, Nov 28, 2026'; t520='about 5:20 PM MT, Nov 28, 2026'
# knight
add("knight","Crimson knight on the horse (base look, default armour)",SP+" sec 1 KN1; "+PL+" line 273","P","KN1-1","yes",'PLAN.md, '+t1250+': "For the night, my favorite is KN1-1" [night = knight].')
for k in ("KN2","KN3","KN4"): add("knight","Knight option "+k,SP+" Round 3 table "+k,"D",k,"yes","Drawn in Round 3; not picked (he picked KN1-1).")
add("knight","Other playable characters",PL+" Open for Brandon","W","","no","Waits on his word; nothing drawn (SHEETS-PLAN sec 11, Not drawn in Round 6).")
add("knight","Knight death moment (knight falls, mount rears)",SY+" sec 3 Death and the revive","N","","no","Named as a moment; no sheet found by grep in SHEETS-PLAN or round READMEs. Not fully checked: SCREENS-run.md mentions 'the death moment' before Defeat UI11-4. Look given in one phrase only.")
add("knight","Knight hit flash, outline pulse, recoil",SY+" sec 3","N","","no","UNKNOWN whether shown inside a run screen; no own sheet found by grep. Only words, no size or colour read by me.")
# cosmetics
add("cosmetics","Armour sets, first nine (6 land sets CO1, 3 prestige sets CO2)",CA+" Armour; "+SP+" CO1, CO2","P","CO1-1..6, CO2-1..3","yes",'PLAN.md line 289, '+t1250+': "For the armor cosmetics that you picked out all of these look great ..." General words, no code named by him. Set names not listed here (not read out one by one).')
add("cosmetics","Rider gender silhouette studies (2)",SP+" CO2","D","CO2-4, CO2-5","yes","Drawn in Round 2 on CO2. UNKNOWN whether the plan still names them; not checked.")
add("cosmetics","Armour sets, second nine (6 sets CO9, 3 prestige CO10)",CA+" Armour; "+SP+" CO9, CO10","D","CO9-1..6, CO10-1..3","yes","Round 4, complete; CO9-1 uses take 2. He has not spoken on them by code. Round 5 README calls CO9 to CO13 working picks.")
add("cosmetics","Element dyes (6) and finish dyes (4)",CA+" Dyes; "+SP+" CO3, CO4","P","CO3-1..6, CO4-1..4","yes",'PLAN.md line 289, '+t1250+': "... I really like the dice too nice touch." [dice = dyes]. General words.')
add("cosmetics","Ten more dyes (6 two-colour CO11, 4 finishes CO12)",CA+" Dyes; "+SP+" CO11, CO12","D","CO11-1..6, CO12-1..4","yes","Round 4, complete. No words of his on them.")
add("cosmetics","Three special dyes (galaxy, many-coloured, Daedric-looking)",CA+" Dyes; "+SP+" CO13","W","CO13-1..6","yes","Both cloak ways are drawn (crimson cloak, matching cloak). Which cloak ships waits on his pick after he sees both.")
add("cosmetics","Dyes shown on the 18 armour sets other than the base rider",CA+" Dyes (dye applies to the selected armour)","N","","yes","Class of pictures, not counted one by one. Dyes are drawn on the base rider shape only. The plan names sets and dyes; a combination has no picture.")
add("cosmetics","Heraldry banners (12)",CA+" Banners; "+SP+" CO5, CO6","D","CO5-1..6, CO6-1..6","yes",'PLAN.md line 342: not said in his message, "left as they are".')
add("cosmetics","Default banner, Crimson Standard",CA+" Banners ('stock banner tile to draw')","N","","yes","Look given: gold sunburst on crimson, shallow swallowtail. Appears only as a name inside Store screens UI75 m4. No tile of its own.")
add("cosmetics","Unlockable card frames (6)",CA+" Card Frames; "+SP+" CO7","D","CO7-1..6","yes","Drawn in Round 2/3 before any card kit was picked. PLAN.md line 342: left as they are.")
add("cosmetics","Card frames matched to the picked card kit UI17-1",CA+" Card Frames ('Adapt the drawn borders to the approved card kit')","N","","yes","CO7 was drawn before the kit. No redraw ordered in Rounds 4 to 6 (grep, 0 hits).")
add("cosmetics","Default card frame, Standard Frame",CA+" Card Frames ('updated card border to draw')","N","","yes","Appears only as a name inside Store screens UI75 m5. No tile of its own. Look follows kit UI17-1.")
add("cosmetics","Horse cloth colours (6) on the horse",CA+" Horse Cloth; "+SP+" CO8","D","CO8-1..6","yes","PLAN.md line 342: left as they are. On the horse only.")
add("cosmetics","Horse cloth on the eight other mounts",CA+" Horse Cloth ('follows the selected mount's fitted cloth')","N","","no","Named as a rule; no fitted cloth is drawn or described for any other mount.")
# mounts
M=[("Destrier","MO1-1","'MO1' read as MO1-1; to confirm"),("War Wolf","MO4-1","sheets say Dire Wolf; War Wolf is the working name (LR16)"),("War Bear","MO5-3",""),("Giant Boar","MO7-1",""),("Sabre Cat","MO9-3",""),("Aurochs","MO2-2",""),("Gryphon","MO12-3","")]
for n,c,x in M: add("mount",n,CA+" Stable; "+PL+" line 274","P",c,"yes",'PLAN.md, '+t1250+': "For the mounts MO1, mO4-1, mO5-3, mO7-1 mo1-6 (but red?), MO9-3, mO2-2, mO12-3". '+x)
add("mount","Wingless Drake (ember red)",CA+" Stable; "+PL+" lines 274, 420","P","MO14-2","yes",'PLAN.md, '+t1250+': "... mo1-6 (but red?) ..." and '+t520+': "UI17-1, m014-2 ..." [m014-2 = MO14-2].')
add("mount","White Hart (ninth mount, mount_ninth)",CA+" Stable line 152; "+PL+" Counts line 85","F","MO15-1 (stands); MO16-1 (second take, fault)","yes","PROPOSAL of Project Planner's (LR111 to LR117); PLAN.md: 'He chose no detail of it'. Round 6 MO16-1 missed its shape test (0.3995 at 76 px against MO4-1, limit 0.400) and is not used; MO15-1 stays. Also waits on him.")
for n,c in (("Great Stag","MO1-4, MO6"),("War Ram","MO2-3, MO11"),("Nightmare","MO2-5, MO13")): add("mount",n+" (candidate, not picked)",SP+" MO1, MO2, Round 3","D",c,"yes","Drawn, not picked. Not one of the nine.")
add("mount","MO15 other candidates (5)",SP+" sec 10 MO15","D","MO15-2..6","yes","MO15-5 take 1 had a fault (horn merges with lance). Not chosen by Project Planner.")
add("mount","Mount reveal paintings: Giant Boar, Gryphon",SY+" sec 8; "+CA+" line 466","D","UI46 (Round 5), UI81 (Round 6)","yes","Shown inside the Mount won screen only.")
add("mount","Mount reveal paintings: War Wolf, Aurochs, Sabre Cat, War Bear, Wingless Drake, White Hart",CA+" line 466 ('remain to draw'); "+SY+" sec 8","N","","yes","Six reveals. The mount pictures exist to draw from; the reveal layout exists on UI46.")
add("mount","Whether a lord's mount can also be bought",PL+" Open for Brandon","W","","no","His to decide. No picture needed until he speaks.")
# weapons
W={"WE1":["Greatsword","Knight's Lance","Spiked Flail","Longbow"],"WE2":["Iron Bulwark","Censer","Blight Curse","Frost Horn"],"WE3":["Fireball","Pyre Nova","Thunder Bell","Rune Stones"],"WE4":["Cinder Hatchets","Rime Glaive","Iron Snares"],"WE5":["Storm Falcons","Saint's Ray","Plague Mire"]}
dep={"Iron Snares":"Round 3 note: snares lie ahead of the horse; plan says behind the knight.","Thunder Bell":"Round 3 note: forks leave the bell; plan says bolts drop on foes.","Pyre Nova":"Round 3 note: ring ahead of the horse; plan says around the knight.","Censer":"Round 3 note: smoke ahead; plan says around the knight.","Knight's Lance":"Icon carries a crimson pennant with a gold lion.","Iron Bulwark":"Shield carries a gold cross."}
for s,ns in W.items():
    for i,n in enumerate(ns,1):
        st="D"
        add("starting weapon" if s=="WE1" else "weapon",n+" (icon and in play)",BW+" Weapon sections; "+SP+" "+s,st,f"{s}-{i}","yes","Round 3, passed; no words of his by code. "+(("DIFFERS FROM PLAN. "+dep[n]) if n in dep else ""))
add("starting weapon","Fifth starting weapon",PL+" Open for Brandon line 614","W","","no","Whether there is one is his to decide. Not a spell (his words of about 7:20 PM MT, Nov 27, as PLAN.md states). Nothing drawn.")
E1={"WE-EV1":("WE-EV6",["Crimson Oath","Sunderlance","Morning Star of Ruin","Bow of the Long Winter"]),"WE-EV2":("WE-EV7",["Aegis of the Last Keep","Thurible of Judgement","Pestilence","Horn of the Long Winter"]),"WE-EV3":("WE-EV8",["Hellfire Barrage","Pyre of Kings","Doom Bell","Wyrd Stones"]),"WE-EV4":("WE-EV9",["Wildfire Volley","Winter's Crescent","Maw of the Pit"]),"WE-EV5":("WE-EV10",["Storm Eagles","Eye of Dawn","Drowned Fen"]),"WE-FU1":("WE-FU3",["Unbroken Charge","Stormward Snares","Frostfire Maelstrom"]),"WE-FU2":("WE-FU4",["The Wild Hunt","Cathedral of Dawn","Comet Flail"])}
q='PLAN.md line 279, '+t1250+': "I don\'t really have an issue with like the evolved forms attack animation for the most part." General words; no code named.'
for s,(ic,ns) in E1.items():
    k="fused weapon" if "FU" in s else "evolved weapon"
    for i,n in enumerate(ns,1):
        x=""
        if n=="Winter's Crescent": x=" Round 3 note: second glaive follows the forward arc; plan says the opposite way."
        add(k+", in play",n,BW+"; "+SP+" "+s,"P",f"{s}-{i}","yes",q+x)
        if n=="Morning Star of Ruin":
            add(k+", icon",n,BW+" line 242; "+SY+" sec 4","F",f"{ic}-{i}","yes","Icon shows three balls; the plan rules two and says 'the icon is redrawn to two'. No redraw ordered in Round 5 or 6 (grep). The two-ball icon is not drawn.")
        else:
            add(k+", icon",n,BW+"; "+SP+" sec 9 "+ic,"D",f"{ic}-{i}","yes","Redrawn in Round 4 after his words that icons were bland. He has not spoken on the new icon. Round 5 README lists it as a working pick."+(" Shield carries a gold cross." if n in("Aegis of the Last Keep","Unbroken Charge") else ""))
# relics
for s,ns in (("PA1",["Whetstone","Barding","Gilded Spurs","Quiver","Hourglass","Grimoire"]),("PA2",["Reliquary","Fletching","Troll's Heart","Lodestone","Gambler's Bones","Scholar's Crown"])):
    for i,n in enumerate(ns,1): add("relic",n+" (icon)",SY+" Relics; "+SP+" "+s,"D",f"{s}-{i}","yes","PLAN.md line 342: not said in his message, left as they are.")
# mutations
MU={"Steel":("MU5",["Forged Plate","War Barding","Ironclad"]),"Fire":("MU5",["Ember Hooves","Blazing Hooves","Scorched Earth"]),"Frost":("MU6",["Frost Breath","Rime Horns","Winter Crown"]),"Holy":("MU6",["Halo","Wings of Light","Radiant Glory"]),"Blight":("MU7",["Blight Veins","Plague Hide","Blightborn"]),"Storm":("MU7",["Static Charge","Stormcrest","Living Lightning"])}
qm='PLAN.md line 424, '+t520+': "All the new effects, mutations look great to me! But we gotta rename those mutations." Names are Project Planner\'s (PLAN.md line 476).'
for l,(s,ns) in MU.items():
    off=0 if l in("Steel","Frost","Blight") else 3
    for i,n in enumerate(ns,1): add("mutation stage",f"{l} {i}: {n} (on the horse)",SY+" Mutations; "+PL+" line 476","P",f"{s}-{off+i}","yes",qm+" Tile number is by sheet order; not opened to confirm.")
add("mutation","Stacks on the horse (Fire with Storm; mixed stages; all six at 1; all six at 3)",SP+" MU8","P","MU8-1..4","yes",qm)
add("mutation","All six lines at stage 3 on War Bear, Wingless Drake, Gryphon, Giant Boar",SP+" MU9","P","MU9-1..4","yes",qm+" The Drake on MU9-2 is MO1-6, not the ember red MO14-2.")
add("mutation","Second ideas for Frost and Holy",SP+" MU10","D","MU10-1..6","yes","Noted, not used (PLAN.md).")
add("mutation","Mutations on War Wolf, Aurochs, Sabre Cat",SY+" Mutations (every mount carries all six lines)","N","","yes","Not on MU9. War Wolf appears only on old MU4 with the old mutations. Line looks exist on the horse to draw from.")
add("mutation","Mutations on the Wingless Drake in ember red (MO14-2)",SP+" MU9","N","","yes","MU9-2 was drawn on MO1-6 before the red was picked.")
add("mutation","Mutations on the White Hart",PL+" Open / SHEETS-PLAN sec 11","W","","yes","Waits until the ninth mount is settled.")
add("mutation","Stages 1 and 2, and single lines, on any mount other than the horse",SY+" Mutations","N","","yes","MU9 shows only all six at stage 3. Class of pictures, not counted one by one.")
add("mutation","New-stage glow on the mount",SY+" sec 3","N","","no","One phrase ('short glow'). No sheet found by grep. UNKNOWN whether shown in a run screen.")
# pickups
for i,(n,x) in enumerate((("XP gem tier 1","cyan shard"),("XP gem tier 2","violet diamond"),("XP gem tier 3","emerald cluster"),("Gold coin","drawn as a coin pile")),1): add("pickup",n,SY+" sec 3 Pickups; "+SP+" PA3","D",f"PA3-{i}","yes","Drawn as: "+x+". PLAN.md line 342: left as they are.")
add("pickup","Roast Haunch (healing)",SY+" sec 3 Pickups (says picture PA4)","N","PA4-1 (a different object)","no","My reading: the named object has no picture. Contradiction: PA4-1 is a peach-red glass vial, not a haunch (round-3/prompts/PA4_t1.txt). No haunch picture.")
add("pickup","Rallying Horn (magnet)",SY+" sec 3 Pickups (says picture PA4)","N","PA4-2 (a different object)","no","My reading: the named object has no picture. Contradiction: PA4-2 is a cobalt horseshoe magnet, not a horn.")
add("pickup","Powder Keg (bomb)",SY+" sec 3 Pickups (says picture PA4)","N","PA4-3 (a different object)","no","My reading: the named object has no picture. Contradiction: PA4-3 is a charcoal ceramic orb, not a keg.")
add("pickup","Chest (ordinary)",SY+" sec 3, sec 6; "+SP+" PA4","D","PA4-4","yes","Oak chest.")
add("pickup","Rare evolution chest",SP+" PA4 (not in systems)","D","PA4-5","yes","Drawn, but systems sec 6 says every chest can evolve and names only Chest and War chest. The picture has no plan item.")
add("pickup","War chest",SY+" sec 3 Pickups ('to be drawn')","N","","no","'Rich in gold'; no look, size or colour. The stronger Runner's chest of 5 (runner.dread_chest, BALANCE.md line 1068) is the same chest with more items, not another object.")
add("pickup","Stillwater Phial",SY+" sec 3 Pickups ('to be drawn')","N","","no","Effect only; no look.")
add("pickup","Gold pouch",SY+" sec 3 (says PA4); "+BB+" Pickups (pouch 10)","N","","no","Name and value only. No pouch on PA3 or PA4.")
add("pickup","Gold purse",BB+" Pickups (purse 50)","N","","no","Name and value only. Systems sec 3 does not name it.")
add("pickup","Shrine","game-plan settings offscreen_arrows; BALANCE-feel props","N","","no","Name only; no function found in systems. May belong to the world half.")
# currency
add("currency","Gold (the only currency)",SY+" sec 10 Store","D","PA3-4","yes","Coin drawn on PA3; gold counter is shown inside screens. The plan names no second currency and no bundles.")
# icons
for n,sh in (("Bleed","falling drop"),("Burn","flame"),("Chill","snowflake with stack pips"),("Freeze","ice block over the body"),("Shock","spark"),("Smite","burst of rays"),("Rot","cracked spore")):
    add("icon",n+" status icon",SY+" sec 4 Status effects ('To be drawn')","N","","no","Shape given ("+sh+"); no size or colour. Systems: 'MEASURED: no status icon is drawn on any sheet so far'.")
add("icon","Upgrade icons (ten kinds and three singles: Extra Reroll, Revive, Chest redraw)",SY+" sec 9; SCREENS-menus","D","UI37 (Round 5), UI72 (Round 6 entry)","yes","Only inside the Upgrades screen. No own icon sheet. LANDED.json has no UI72 tile (Round 6 screens group is 43 of 104 tiles).")
add("icon","Level-up card tools (Reroll, Banish, Hold, Skip) and Supplies cards (Heal, Gold)",SY+" sec 5","D","UI21 (Round 5), UI58 (Round 6)","yes","Only inside level-up screens. UI58-3 and UI58-4 have faults in LANDED.json.")
add("icon","App icon",PL+" line 348","P","UI9-4; UI55-1 (plain-square edit, pass)","yes",'PLAN.md, about 2:33 PM MT, Nov 28, 2026: "UI9-4 is my pick for the icon". He has not seen the UI55-1 edit (LR159).')
# store
add("store","Store screen, six tabs (Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth)",CA+" Store; "+SY+" sec 10","F","UI40 (Round 5), UI75 (Round 6)","yes","UI75-1 and UI75-2 pass; UI75-3_m3 has a fault in LANDED.json. Systems sec 10 still says 'Horse Cloth is to be drawn' (stale).")
add("store","Store weapons (12: four starters and eight found)",CA+" Store, Weapons","D","WE1-1..4, WE3-2, WE3-4, WE4-1..3, WE5-1..3","yes","Uses the weapon icons already drawn.")
add("store","Outfitter, Loadout, Stable, Armoury screens","game-plan/SCREENS-menus.md","F","UI38, UI39, UI41, UI42 (Round 5); UI73, UI74, UI76, UI77 (Round 6)","yes",'PLAN.md line 299-300, '+t1250+': "The load out screen looks great..." and "Stable cosmetics, and outfitter look really good." (said of UI6-2, UI8-1, UI8-2). Round 6: UI76-1, 76-2 pass, UI76-4 fault; UI77 m2 faults; no UI73 or UI74 tile in LANDED.json.')
# achievements
A=["Forge Master","Bound in Union","Unscathed","All Six Ablaze","Rider of Every Beast","Dawnbringer","Slayer of Hosts","Keeper of the Bestiary","Unbroken Oath"]
add("achievement","Achievements screen with nine achievements: "+", ".join(A),CA+" Achievements","F","UI44 (Round 5), UI79 (Round 6)","yes","UI79-1, 79-2 pass; UI79-3, 79-4 fault (LANDED.json). Rewards are armour sets and dyes already drawn.")
# chest opening / evolution
qc='PLAN.md line 432, '+t520+': "The new treasure screens look great and the evolve cards".'
add("chest opening","Treasure screens (Round 4)",SP+" sec 9 UI13","P","UI13","yes",qc)
add("evolution moment","Evolve cards (Round 4)",SP+" sec 9 UI14","P","UI14","yes",qc)
add("chest opening","Chest opening, five moments, and peaks",SP+" sec 10 UI22, UI23","D","UI22, UI23","yes","Round 5. UI23-3_m3 take 1 had a device-shape fault. No Round 6 entry; they stand as drawn.")
add("evolution moment","Evolution moment",SP+" sec 10 UI24; sec 11 UI59","F","UI24 (Round 5), UI59 (Round 6)","yes","UI24-3 shown with a device-shape fault. Round 6 UI59: 59-1 and 59-2 mostly pass, 59-3 and 59-4 fault (LANDED.json).")
add("evolution moment","Fusion moment",SP+" sec 10 UI25; sec 11 UI60","F","UI25 (Round 5), UI60-1 (Round 6 crop, pass)","yes","UI25-3_m1 shown with a device-shape fault after one retake.")
add("evolution moment","Evolve or Fuse choice",SP+" sec 10 UI52; sec 11 UI84","F","UI52 (Round 5), UI84 (Round 6)","yes","UI52-3_m2 shown with a device-shape fault. UI84-1..3 pass; UI84-4_m2 has one fault take and one pass.")
add("chest opening","Moving preview of the chest opening and the evolution",PL+" Open for Brandon","W","","no","His to decide whether a moving preview is made.")
add("chest opening","Revive prompt and safety glow",SY+" sec 3 Death and the revive","D","UI30 (Round 5)","yes","Systems sec 11 still says 'no picture yet' (stale).")
json_lines=[json.dumps(r,ensure_ascii=False) for r in R]
open("inventory.jsonl","w").write("\n".join(json_lines)+"\n")
def g(k): return k.split(",")[0]
c=collections.defaultdict(collections.Counter)
for r in R: c[r["kind"]][r["state"]]+=1
tot=collections.Counter()
out=["| Kind | P | D | F | W | N | Rows |","|---|---:|---:|---:|---:|---:|---:|"]
for k in c:
    out.append(f"| {k} | "+" | ".join(str(c[k][s]) for s in "PDFWN")+f" | {sum(c[k].values())} |"); tot.update(c[k])
out.append("| **All** | "+" | ".join(str(tot[s]) for s in "PDFWN")+f" | {len(R)} |")
open("counts.md","w").write("\n".join(out)+"\n"); print("\n".join(out))
