#!/usr/bin/env python3
# Builds out/config/showcase.json. Text only. Run: python3 build_config.py
import json, os, collections
OD = collections.OrderedDict
HERE = os.path.dirname(os.path.abspath(__file__))

PROP = "working value, PROPOSAL of Project Planner, the Builder may change it and logs why"

WIN = {"wide": "wide screen", "ipad": "iPad", "phoneUpright": "upright phone", "phoneSideways": "sideways phone"}

def still(window, shows):
    return OD([("window", window), ("shows", shows), ("seed", None), ("level", None), ("second", None)])

def clip(shows):
    return OD([("window", None), ("shows", shows), ("seed", None), ("level", None),
               ("second", None), ("lengthSeconds", None), ("replay", None)])

def unit(name, covers, phase, pictures, s1, s2, s3, s4, c):
    return OD([("name", name), ("covers", covers), ("builtInPhase", phase), ("pictures", pictures),
               ("views", OD([("still1", s1), ("still2", s2), ("still3", s3), ("still4", s4), ("clip", c)]))])

LANDS = ["Borderland Keep", "Blackwood Weald", "Blighted Mire", "Scorched Wastes",
         "Frostpeak Pass", "Ashen Citadel", "Gloaming Glade", "Highdawn Terrace"]

units = OD()
units["sample"] = unit(
    "The look sample", "Borderland Keep, level 1, finished: the knight and the horse, the floor, the bodies of that level, the starting weapons and their effects, the marks, the HUD and the screens a first run meets",
    3, "the approved keys that it shows",
    still("phoneUpright", "upright phone: level 1 of Borderland Keep with its crowd at its densest"),
    still("wide", "wide screen: the level's last boss with its marks on the ground"),
    still("ipad", "iPad: the Level up hand over the field"),
    still("phoneUpright", "upright phone: a chest opening"),
    clip("the opening of the level from a committed replay"))
for i, land in enumerate(LANDS, 1):
    units["land-%d" % i] = unit(
        land, "The land whole: its floor and props, its regular enemies, named elites, giants and bosses, its lord, its levels. The counts are the plan's: game-plan/README.md, The plan in brief",
        4, "approved" if i <= 6 else "working pictures",
        still("phoneUpright", "upright phone: one of the land's levels with its crowd at its densest"),
        still("wide", "wide screen: a boss fight of the land with its marks on the ground"),
        still("ipad", "iPad: the land's lord in a later phase"),
        still("phoneUpright", "upright phone: a named elite, a chest dropping"),
        clip("a stretch of a committed replay of one of the land's middle levels"))
units["rider"] = unit(
    "The rider", "The knight, the mounts, the mutation lines and their stages, the armour looks and dyes. The counts are the plan's: game-plan/README.md, The plan in brief",
    4, "approved and working",
    still("wide", "wide screen: the knight on the first horse at a gallop in a crowd"),
    still("ipad", "iPad: the Stable with a mount shown"),
    still("phoneUpright", "upright phone: a mutation at its third stage in play"),
    still("wide", "wide screen: the drake in play in another land"),
    clip("a ride in which a mutation rises through its stages"))
units["arsenal"] = unit(
    "The arsenal", "The weapons, their evolved forms, the fusions, the relics, pickups, statuses and every effect. The counts are the plan's: game-plan/README.md, The plan in brief",
    4, "approved and working",
    still("wide", "wide screen: several evolved weapons firing in a crowd"),
    still("phoneUpright", "upright phone: a fusion firing"),
    still("ipad", "iPad: pickups and statuses in view"),
    still("phoneUpright", "upright phone: one weapon at its first level against a few enemies"),
    clip("one weapon from its first level to its evolved form across a replay"))
units["screens-run"] = unit(
    "The screens of a run", "HUD, Level up, Chest, Evolve, Boss, Lessons, Pause, Results",
    4, "approved and working; the composed layouts",
    still("wide", "wide screen: the HUD in a boss fight"),
    still("phoneUpright", "upright phone: Level up"),
    still("ipad", "iPad: Chest"),
    still("phoneSideways", "sideways phone: Results"),
    clip("a chest opening into an evolution"))
units["screens-menus"] = unit(
    "The menu screens", "Title and Main, World map, Land view, Loadout, Stable, Upgrades, Store, Codex, Settings, Saves, Ending",
    4, "approved and working; the composed layouts",
    still("wide", "wide screen: Main"),
    still("phoneUpright", "upright phone: World map"),
    still("ipad", "iPad: Loadout"),
    still("phoneSideways", "sideways phone: Store"),
    clip("from Main through the World map and the Land view into a level"))
units["game"] = unit(
    "The whole game", "The whole game in use: where the method says whole film",
    5, "all",
    still("phoneUpright", "upright phone: the first screen a new visitor sees"),
    still(None, "the first Level up of a new save"),
    still("wide", "wide screen: the first boss"),
    still("ipad", "iPad: the Results of the first run"),
    clip("the first minutes of a new save from a committed replay"))
units["film"] = OD([("name", "The showcase film"), ("covers", "The showcase film"), ("builtInPhase", 6),
                    ("pictures", "set by the film addendum"),
                    ("views", OD([("still1", None), ("still2", None), ("still3", None), ("still4", None), ("clip", None)])),
                    ("viewsNote", "set by the film addendum")])

keys = []
kp = os.path.join(HERE, "..", "approved_set_compiler", "keys.json")
keys_note = "Empty until the lead lays the list of approved pictures (references/approved/, MANIFEST.sha256). Each entry is one approved picture."
# The list is taken only after approved_set_compiler has mailed that it is ready:
# then the empty file KEYS_READY is made beside this script.
if os.path.exists(kp) and os.path.exists(os.path.join(HERE, "KEYS_READY")):
    keys = json.load(open(kp))
    import hashlib
    KEYS_SHA = "d96b870d61254ed2628ff6e591fb9f30a6baf175e3e37b5f5ff5ef6dcedd79f0"  # the final list, as approved_set_compiler mailed it
    assert hashlib.sha256(open(kp, "rb").read()).hexdigest() == KEYS_SHA, "keys.json is not the final list"
    keys_note = "The final approved set, compiled on Dec 2, 2026 (ruling APPROVED-1 of Project Planner). Each entry is one approved picture in references/approved/, pinned in MANIFEST.sha256: key, file, what, tier (named: his words name it by its id; set: one of a group his words approve). A key that ends in _m1, _m2 and so on is one moment of a strip. A picture that Brandon approves in the build chat is one more entry, added by the Builder on his word: key, file (its path where it lies, under references/working/ or references/items/), what, tier, sha256, hisWords, said, and state with the words: approved in the build chat, addendum asked. Startup checks the file of such an entry against its own sha256; the manifest covers references/approved/ alone. The addendum later lays the file in references/approved/ and changes the entry; the Builder does not."

import subprocess
PLAN_LINES = subprocess.run(["git", "-C", "/tmp/dk_integrate", "show", "5cf695e2:PLAN.md"], capture_output=True, text=True, check=True).stdout.split("\n")
def plan_line(quote):
    hits = [n + 1 for n, l in enumerate(PLAN_LINES) if quote in l]
    assert hits, "quote not in PLAN.md: " + quote
    return hits[0]

def settled(i, point, quote, said, line, applies, pictures):
    assert plan_line(quote) == line, (i, line, plan_line(quote))
    return OD([("id", i), ("point", point), ("hisWords", quote), ("said", said), ("planLine", line), ("appliesTo", applies), ("pictures", pictures)])

cfg = OD()
cfg["name"] = "Dusk Knight"
cfg["slug"] = "dusk-knight"
cfg["pageTitle"] = "Dusk Knight"
cfg["chatTitle"] = "Dusk Knight (Building)"
cfg["packageName"] = "dusk-knight"
cfg["kind"] = "game (also gets a showcase film)"
cfg["seed"] = 20261202
cfg["seedNote"] = "The root seed of the build's own streams (test scenes, fixed views until a unit sets its own). Picked by the kit's writer, a helper of Project Planner; any whole number serves. A run's seed is its own and is logged with its inputs."
cfg["repo"] = OD([
    ("url", "https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game"),
    ("branch", "main"),
    ("maxFileMb", 50),
    ("maxFileMbNote", "Every committed file is under this size. " + PROP + ". STATED, PERPLEXITY-FACTS.md: GitHub warns above 50 MiB and blocks above 100 MiB."),
    ("visibility", "public"),
    ("visibilityNote", "MEASURED, Dec 2, 2026, by Project Planner. The Builder measures it again in Phase 0."),
    ("sparse", True),
    ("cloneCommand", "git clone --filter=blob:none --sparse https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game"),
    ("neverEdit", ["PLAN.md", "game-plan/", "references/", "research/", "prompts/"]),
    ("neverEditNote", "The planning record. The Builder never changes, moves or removes a file the planning laid there. Its own pictures are new files in references/working/ and references/items/ (paths.workingKeys, paths.itemSheets), each with its recipe beside it. It never writes references/approved/: an approved picture is laid there by an addendum of Project Planner."),
])
cfg["plan"] = OD([
    ("commit", "PLAN_" + "COMMIT"),
    ("commitNote", "The commit of main that holds the whole plan, the sound list included. Project Planner fills it at the lay."),
    ("quotesCheckedAt", "5cf695e2"),
    ("quotesCheckedAtNote", "The commit at which the kit's quotes and paths were checked. Lines 1 to 1200 of PLAN.md are the same at both commits. The commit that plan.commit names adds one last section to PLAN.md: his words of the afternoon of Dec 2, 2026. Project Planner measures that at the lay."),
    ("record", "PLAN.md"),
    ("door", "game-plan/README.md"),
    ("rulings", "game-plan/LEAD-RULINGS.md"),
    ("rulingsWhole", "game-plan/rulings/"),
    ("text", "game-plan/GAME-PLAN-text.md"),
    ("sound", "game-plan/SOUND.md"),
    ("soundNote", "Laid by Project Planner on Dec 2, 2026, after commit 5cf695e2; it is in the commit that plan.commit names. It is the text for a reader."),
    ("soundData", "game-plan/sound/"),
    ("soundDataNote", "The lists that SOUND.md is made from: cues.tsv, music.tsv, coverage.tsv and the others its section 1 names."),
    ("stores", "game-plan/STORES.md"),
    ("packs", "game-plan/PACKS.md"),
    ("model", "game-plan/model/"),
    ("sheets", "references/SHEETS-PLAN.md"),
    ("interfaceKit", "references/kit/"),
    ("composed", "research/round7/compose/"),
    ("standIns", "research/round7/compose/STAND-INS.md"),
    ("knownItems", "research/round7/compose/KNOWN-ITEMS.md"),
    ("overrides", "pipeline/OVERRIDES.tsv"),
    ("lengthUnit", "L"),
    ("lengthUnitDefinedIn", "game-plan/BALANCE-feel.md, section 1, The screen in L; game-plan/BALANCE.md, the row knight_ride_speed_L_s"),
    ("simStepSetting", "sim_step_hz"),
    ("simStepSettingIn", "game-plan/BALANCE-feel.md"),
])
cfg["paths"] = OD([
    ("config", "config/showcase.json"),
    ("rules", "AGENTS.md"),
    ("kit", "kit/"),
    ("shared", "kit/shared/"),
    ("addenda", "kit/addenda/"),
    ("progress", "kit/PROGRESS.md"),
    ("clock", "kit/CLOCK.json"),
    ("faults", "kit/FAULTS.md"),
    ("requests", "kit/REQUESTS.md"),
    ("parts", "parts/PARTS.json"),
    ("approved", "references/approved/"),
    ("manifest", "references/approved/MANIFEST.sha256"),
    ("contactSheet", ["references/approved/contact-sheet-%d.jpg" % n for n in range(1, 7)]),
    ("studyCache", "references/cache/"),
    ("workingKeys", "references/working/"),
    ("itemSheets", "references/items/"),
    ("knownItemsLedger", "pipeline/KNOWN-ITEMS.tsv"),
    ("assetsLedger", "ASSETS.md"),
    ("sim", "src/sim/"),
    ("data", "src/data/"),
    ("pipeline", "pipeline/"),
    ("bots", "bots/"),
    ("review", "review/"),
    ("deliver", "deliver/"),
    ("out", "out/"),
    ("work", "out/work/"),
])
cfg["phases"] = [
    OD([("id", 0), ("name", "Ground truth")]),
    OD([("id", 1), ("name", "The first playable run")]),
    OD([("id", 2), ("name", "Engine and blockout")]),
    OD([("id", 3), ("name", "The look sample (quality team)")]),
    OD([("id", 4), ("name", "The remaining units (build team)")]),
    OD([("id", 5), ("name", "The whole product")]),
    OD([("id", 6), ("name", "Quality finish and delivery")]),
]
cfg["windows"] = OD([
    ("wide", OD([("name", WIN["wide"]), ("width", 1920), ("height", 1080)])),
    ("ipad", OD([("name", WIN["ipad"]), ("width", 2048), ("height", 1536)])),
    ("phoneUpright", OD([("name", WIN["phoneUpright"]), ("width", 1179), ("height", 2556)])),
    ("phoneSideways", OD([("name", WIN["phoneSideways"]), ("width", 2556), ("height", 1179)])),
    ("note", "The four judged windows, as game-plan/SCREENS-run.md gives them. Which layout a real window gets is the window rule, LR515 in game-plan/LEAD-RULINGS.md."),
])
cfg["units"] = units
cfg["unitsNote"] = "The text of every view is a PROPOSAL of Project Planner. The Builder sets seed, level, second, window where it is null, the clip's length and its replay in the phase that first builds the unit, commits the replay, and does not move them after the unit's first round. No clip length is given because Brandon stated none."
cfg["keys"] = keys
cfg["keysNote"] = keys_note
cfg["approved"] = OD([
    ("folder", "references/approved/"),
    ("manifest", "references/approved/MANIFEST.sha256"),
    ("contactSheet", ["references/approved/contact-sheet-%d.jpg" % n for n in range(1, 7)]),
])
cfg["export"] = OD([
    ("resolutionToken", "<Resolution>"),
    ("resolutionNote", "Not stated by Brandon. He is asked before the final render (kit/shared/HOUSE-RULES.md, rule 8). The token is replaced by the size of the file, as 1920x1080."),
    ("files", OD([
        ("filmWithPrompt", "Dusk Knight - With Prompt - <Resolution>"),
        ("filmWithoutPrompt", "Dusk Knight - Without Prompt - <Resolution>"),
        ("portfolioLoop", "Dusk Knight - Portfolio Looping Video - <Resolution>"),
        ("portfolioScreenshot", "Dusk Knight - Portfolio Screenshot - <Resolution>"),
        ("portfolioVideo", "Dusk Knight - Portfolio Video - <Resolution>"),
        ("preview", "Dusk Knight - Preview <NN> - <Description> - <Resolution>"),
        ("screenshot", "Dusk Knight - Screenshot <NN> - <Description> - <Resolution>"),
        ("storeCapture", "Dusk Knight - Store Capture <NN> - <Description> - <Resolution>"),
    ])),
    ("filesNote", "House rules 11 to 15. portfolioVideo is made only when a separate 1080p film is made for the portfolio (rule 14). preview is rule 15. screenshot and storeCapture follow the pattern of rule 12 and are names picked by the kit's writer. <NN> is a number that never repeats; <Description> is a few plain words. No two exported files share a name."),
    ("liveButtonText", "Play it"),
])
cfg["quality"] = OD([
    ("aim", 9), ("minimum", 7), ("hours", 36),
    ("pickedOn", "2026-12-02"),
    ("hisWords", "We can go for 36 hours on the quality clock. And yes, I've given you my go on the kid days ago and starting this afternoon sounds fine"),
    ("hisWordsReading", "kid = kit"),
    ("said", "Dec 2, 2026, 10:48 AM MT"),
    ("planLine", 1051),
    ("gameHours", 18),
    ("filmHours", 18),
    ("splitWhose", "kit/shared/HOUSE-RULES.md, rule 3, holds half of the quality hours back for the finished film; that the game takes the first half and the film the second is Partner's reading of Dec 2, 2026, and a different split is Brandon's to state."),
    ("splitNote", "The build team has finished when the freeze of Phase 5 is logged. The game's quality check comes when gameHours are used. The film's hours start with the film's own quality work, after Play review 3 approved is logged and the film addendum is in kit/addenda/; they are not spent on the game without his word. Hours he adds go to the work his answer was about (a reading of Project Planner)."),
])
cfg["reviews"] = OD([
    ("whose", "PROPOSAL of Project Planner, put to Brandon on Dec 2, 2026, about 10:58 AM MT. His words of Dec 2, 2026, 2:07 PM MT, name review checks and no number of them (AGENTS.md, Stop conditions, 3). The reading of Partner and of Project Planner: the review checks that need his eyes are the three play reviews. The three stay a PROPOSAL of Project Planner that he may change in the chat."),
    ("noAddressYet", "A play review whose live address does not exist yet is still delivered. The Builder publishes the private working copy for it (hosting.workingCopy) and gives its address in the block with screenshots, so that he can play. If it cannot publish one, the block carries screenshots and a short clip, says why and says that he can play when an address exists, and Partner gets one line. Partner's reading of Dec 2, 2026, 3:32 PM MT (research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt, point 6); how it works is the reading of Project Planner, which Partner let stand at 3:40 PM MT."),
    ("blockCarries", "The live address, screenshots, and the save codes that open what that review covers: at the least a new save and a save with everything of that review open, one line each saying what it opens. The codes are taken in by the game's own import (game-plan/GAME-PLAN-exact-rules.md, H8). At Play review 1 the game is one level and a new save opens all of it. If the import is not built by then, the block says in one line that a new save opens everything the review covers, and carries no code. live holds nothing a visitor cannot see."),
    ("stops", [
        OD([("id", "play-review-1"), ("shows", "The first playable run, on stand-in art"), ("at", "the end of Phase 1"),
            ("approvalLine", "Play review 1 approved"), ("waits", "nothing: the build keeps working")]),
        OD([("id", "play-review-2"), ("shows", "The first finished land, with its art, effects and sound"), ("at", "in Phase 4, when land-1 is whole"),
            ("approvalLine", "Play review 2 approved"), ("waits", "nothing: the build keeps working. It is delivered with the sound that exists then and never waits for sound")]),
        OD([("id", "play-review-3"), ("shows", "The whole game, before the showcase film is recorded"), ("at", "the end of Phase 5"),
            ("approvalLine", "Play review 3 approved"), ("waits", "only the film")]),
    ]),
])
cfg["sound"] = OD([
    ("elevenLabsCredits", 0),
    ("note", "0 means no call, not even a test (kit/shared/HOUSE-RULES.md, rule 17). He states the number in the build chat (the Builder logs his words and the date, sets this value and says so in the next status), or to Project Planner (then it arrives as an addendum). Until one of the two, no call. The list of sounds and the proposed budget are game-plan/SOUND.md."),
    ("hisWords", "Yes, there will be an 11 labs budget on this that needs to be detailed in the plan"),
    ("hisWordsReading", "11 labs = ElevenLabs"),
    ("said", "Dec 2, 2026, 10:49 AM MT"),
    ("planLine", 1052),
    ("test", OD([
        ("hisWords", "Of course I'd want to do a test first with a few tokens to get out some of the side effects to make sure they sound good before I approve the whole budget"),
        ("hisWordsReading", "tokens = credits; side effects = sound effects"),
        ("said", "Dec 2, 2026, 2:00 PM MT"),
        ("source", "research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt, message 2, its last sentence"),
        ("note", "He wants a test first and states no number. The test is the first batch of game-plan/SOUND.md (28 calls, 2,560 credits at the published rate; the first number proposed for it is 3,000 credits, a PROPOSAL of Project Planner). The first status puts the list and the proposed budget to him plainly, as what he approves and what Project Planner recommends, from game-plan/SOUND.md, sections 3 and 9.5, and asks for the number of the test. elevenLabsCredits stays 0 until he states a number."),
    ])),
    ("musicFiles", []),
    ("musicSaid", OD([
        ("hisWords", "I'll be supplying royalty, free music that is completely allowed for this product"),
        ("said", "Dec 2, 2026, 2:03 PM MT"),
        ("source", "research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt, message 3"),
    ])),
    ("musicPlan", OD([
        ("path", "game-plan/sound/MUSIC-PLAN.md"),
        ("what", "Dusk Knight - Music Plan, version 2, by Partner with Project Planner: the one list of the places and of what each should sound like. A PROPOSAL; the picks are his."),
        ("sentToBrandon", "Dec 2, 2026, 2:30 PM MT, by Partner in Partner's chat. STATED by Partner in its mail to Project Planner."),
        ("note", "The file is a copy, word for word, of what he was sent. It comes in with the commit that plan.commit names."),
    ])),
    ("musicNote", "None supplied when this kit was written. The music is supplied by Brandon; supplied music is cleared (kit/shared/HOUSE-RULES.md, rule 16). No music is generated and no credit goes to music. He picks the tracks himself. The list of the places and of what each should sound like was put to him on Dec 2, 2026 (musicPlan). The route of his files: before the build chat exists he gives them to Project Planner, who lays them in the repo and names them in musicFiles; from the start of the build chat on he gives them to the build chat, and the Builder takes each in by the rule of kit/06-ASSETS.md, Music and sounds. No addendum is needed for a music file. An entry of musicFiles holds: the row (id), the place, his file name, the path of the original, the path of the copy, the sha256 of the original, its length in seconds (MEASURED), the start, the loop points or none, when he gave it, and his words if he said any. The places are the rows of game-plan/SOUND.md, section 7, and game-plan/sound/music.tsv. The stingers are music and come with the tracks: supplied, or cut on the build machine from the head or the end of a track (game-plan/SOUND.md, 5.6). The first status tells him which places still have no file of his and asks for them once. A place with no file is silent or falls back as the rule of kit/06-ASSETS.md, Music and sounds, says, the status says which, and music never holds a gate."),
    ("plan", "game-plan/SOUND.md"),
    ("ledger", "kit/PROGRESS.md, Sound"),
])
cfg["film"] = OD([
    ("addendum", None), ("cuts", None), ("promptOpenerText", None), ("musicFile", None),
    ("finalResolution", None), ("renderHost", None), ("frameRate", None), ("lengthSeconds", None),
    ("hookSeconds", None), ("shots", None), ("card", None),
])
cfg["filmNote"] = "Not stated by Brandon. Every value stays null until Project Planner settles the film with him in a film addendum in kit/addenda/, before Phase 6 records anything."
cfg["formats"] = OD([
    ("game", ["wide", "ipad", "phoneUpright", "phoneSideways"]),
    ("gameNote", "The names are the keys of windows."),
    ("filmFinal", None), ("filmPreview", None), ("portfolioLoop", None), ("portfolioScreenshot", None), ("storeCaptures", None),
    ("filmNote", "Null until the film addendum. The store sizes are game-plan/STORES.md, section 9."),
])
cfg["tiers"] = OD([("preview", None), ("final", None),
                   ("note", "Samples for a computed frame of the film. Null until the film addendum and the Builder's Phase 0 measurements.")])
cfg["modes"] = ["live", "autopilot", "capture", "probe"]
cfg["build"] = OD([
    ("packs", False),
    ("packsNote", "The build setting packs is off in the showcase build. The proof build with the pack pages on is made by the command packs and is not the showcase build (game-plan/PACKS.md)."),
    ("showcaseHoldsNoPurchaseCode", True),
    ("showcaseHoldsNoAdCode", True),
])
cfg["commands"] = OD([
    ("template", ["build", "caps", "budget", "clock", "look", "status", "still", "crops", "compare", "sheet", "seq",
                  "measure", "pack", "gate", "determinism", "audiomap", "cut", "mix", "animatic", "film", "loop",
                  "stress", "render:local", "keep", "review", "hostcheck"]),
    ("added", OD([
        ("data", "plan to data, with its test: data equals plan plus pipeline/OVERRIDES.tsv"),
        ("bots", "the automated riders"),
        ("replay", "play a logged run again and prove it equal"),
        ("probe", "the measurement page for real phones"),
        ("packs", "the proof build with the pack pages on"),
    ])),
])
cfg["stack"] = OD([
    ("language", "TypeScript"), ("buildTool", "Vite"), ("renderer", "PixiJS 8 on WebGL 2"),
    ("rendererNote", "WebGL 2 is the one render path in every mode and on every machine. WebGPU is not built in this build. If the Builder measures that the stack must change, it changes for every mode alike, with the numbers logged, never one path for live and another for a computed frame."),
    ("also", ["a test runner", "a headless browser driver on the workspace's own browser", "ffmpeg"]),
    ("notUsed", ["a port to another engine", "a video model for any shipped frame", "anything under a GPL or AGPL licence in what ships"]),
    ("note", "The working path that the planning measured. " + PROP + ". Phase 0 pins every version and measures."),
])
cfg["working"] = OD([
    ("label", PROP + ". None is a limit of Brandon's. No gate passes and no unit counts as done because tries ran out. When a guard of working trips, the thing is logged as failed or open and shows in the next status."),
    ("tries", 3),
    ("fallbackTries", 3),
    ("fixAttempts", 3),
    ("toolRetries", 3),
    ("pushRetryMinutes", 60),
    ("pushRetryNote", "A push that fails does not stop the work: the Builder keeps working and committing on the build machine and tries the push again after every commit. When this many minutes have passed since the first failed push and no push has gone through, it sends Project Planner one line and stops with the blocker line of AGENTS.md, Stop conditions, 4. No paid call is made while a push is failing. A paid call here is an ElevenLabs call, the spend he budgets. Generated pictures and clips go on while a push fails; they are kept on the build machine and pushed when the push returns. That is a guard of Partner (Dec 2, 2026, 3:32 PM and 3:40 PM MT), not a limit of Brandon's. The minutes are a guard too, not a limit of Brandon's. Its reason: STATED by Partner, Dec 2, 2026: GitHub's sign-in has dropped for over 15 minutes twice."),
    ("overrunFactor", 2),
    ("agentMinutes", 90),
    ("agentPushMinutes", 30),
    ("statusMaxGapMinutes", 90),
    ("statusMinGapMinutes", 20),
    ("agentsAtOnce", None),
    ("agentsAtOnceNote", "No cap: Brandon stated none. The Builder records in Phase 0 how many the workspace runs well."),
    ("renderProcessesPerMachine", None),
    ("renderProcessesNote", "Measured in Phase 0."),
    ("takes", None), ("tuningLooks", None), ("studySources", None), ("rounds", None), ("qaPasses", None), ("gauntletPasses", None),
    ("noCapNote", "Null means none stated: no cap. A loop ends by kit/shared/quality-bar.md, rules 16 and 17, by the quality clock, or, for sound, by his ElevenLabs budget."),
])
cfg["hosting"] = OD([
    ("liveAddress", None), ("workingReviewPage", None), ("publicReviewPage", None),
    ("host", "Vercel: a project of Brandon's. No other host stands in for it in anything a visitor is given, and no link of the game points to an address of Perplexity. Partner's reading of his words, Dec 2, 2026, 3:32 PM MT: they are about what a visitor is pointed to. Partner tells Brandon of this reading on Dec 2, 2026, so that he can say no; his word replaces it."),
    ("hisWords", "how much rather host the review pages and things like that myself on sale that includes the interactive sites, the review pages, and so on everything should point of our sale and nothing to perplexity"),
    ("hisWordsReading", "sale = Vercel (Partner's reading); dictated"),
    ("said", "Dec 2, 2026, 1:23 PM MT, to Partner"),
    ("relayedBy", "Partner, Dec 2, 2026, 1:52 PM MT, under kit/shared/HOUSE-RULES.md, rule 23"),
    ("source", "research/round7/lead/mail/p196/PARTNER-KIT-CHECK.answer.txt, the line that begins C. The host."),
    ("deploys", "Partner's reading, Dec 2, 2026: from repo.branch only, from the built dist/, at a gate and at a status that has new play. No build for an agent's branch. A .vercelignore keeps the planning record out of every deploy. A new Vercel project, a domain or any paid extra is a question of spend. It goes to Partner in one line (AGENTS.md, Who decides and who is asked, 3), and Partner brings Brandon what is his to pay. It holds nothing, and nothing is bought meanwhile (Partner, Dec 2, 2026, 3:32 PM MT)."),
    ("deployStart", "UNKNOWN which way his account allows. The Builder chooses and proves it in Phase 0 (AGENTS.md, The live address)."),
    ("workingCopy", OD([
        ("what", "Until his Vercel project exists, the Builder may publish a working copy of the game from the build chat, private to his organization, for his own play at the play reviews. It is the built dist/ of repo.branch, as a deploy would carry it."),
        ("when", "It is published for a play review whose live address does not exist yet. It may be refreshed where a deploy would be made: at a gate and at a status that has new play."),
        ("privateTest", "After publishing, it is opened signed out and must not open: a sign-in wall is right here. If it opens signed out, it is made private or taken down at once and the fault is logged."),
        ("addressRule", "Its address is given to him in the status only. It is in nothing delivered: no page, no README, no portfolio file, no post. Because the repo is public, its address is written in no file of the repo, and never in liveAddress or README.md. No key of this config holds it. kit/PROGRESS.md says only whether a working copy is up, since when, and when it was taken down."),
        ("takenDown", "The working copy of the game is taken down when the Vercel address exists."),
        ("notAGate", "It meets no gate line and is not the live address. Every gate line and every proof stays as written: the live address opened signed out, or the question to Brandon logged under rule 22, and the proof on the build machine's own server."),
        ("whose", "Partner's reading of his words on the host, Dec 2, 2026, 3:32 PM MT; Partner tells Brandon of it on Dec 2, 2026, so that he can say no, and his word replaces it. These parts are readings of Project Planner, which Partner let stand at 3:40 PM MT: the second sentence of what; when; privateTest; in addressRule, the sentences from Because the repo is public on; notAGate."),
    ])),
    ("publicReviewPageNote", "Where the film's review page is published is under Partner's audit (Dec 2, 2026). The kit keeps its source in review/ and follows the house rule in force when the film is done."),
    ("note", "No host is linked (MEASURED, Dec 2, 2026). The Builder proves the address signed out in Phase 0 and writes it here. A gate line that names the live address is met by the address opened signed out, or by the question to Brandon logged under rule 22. The working copy (workingCopy) meets no gate line and is not the live address. Until the address exists: while a working copy is up, a status gives its address with screenshots; with none up, a status carries screenshots and a short clip and says why. workingReviewPage holds an address only when that page is on his Vercel: until his Vercel project exists the page is published privately from the build chat, as the working copy of the game is and from Phase 0 on, and it stays so if keeping it private on his Vercel would cost anything; nothing is bought."),
])
cfg["settled"] = [
    settled("title", "The title word painted on some pictures is the old placeholder. The game's title is DUSK KNIGHT, set by code.",
            "Regarding the rogue light game, I noticed that he's still looking at UI menus with the wrong game title on them. That's OK with me as long as he's aware that the game title has changed and he's accounting for that.",
            "Nov 30, 2026, about 10:10 AM MT", 677, "all", "UI5-1, UI17-1"),
    settled("phone-boss-bar", "On the phone the boss's health bar is centred in the open space, or uses all of it.",
            "on iPhone it's a bit weird that the bosses health bar isn't centered in that open space it's kind of just pushed all the way to the left touching the weapons. I think it should be centered right there in that space or just use all the available space right there.",
            "Nov 28, 2026, about 5:20 PM MT", 449, "the HUD on the upright phone", "UI18-2"),
    settled("main-menu", "The main menu: Resume stays, New Run becomes Level Select, Upgrades sits below it, the Settings button goes, a gold counter is added.",
            "I like the resume button, but instead of New run I think we should have it say like level select or something, and then below that we should have upgrades, we can also just toss the setting since the setting icon is already in the top right hand corner. It would be nice if we replaced that with like a gold counter kinda like how the second UI is set up",
            "Nov 28, 2026, about 12:50 PM MT", 305, "Main", "UI5-1"),
    settled("danger-marks-filled", "A danger mark has a dark border and a lighter, more see-through fill, and it moves to show what is coming.",
            "I kinda wish they were like filled in though maybe not the same color as the border but a lighter transparency color think like Diablo handles this it's like the border is like really dark, kinda like it is now, but the inner is also filled in but more transparent",
            "Nov 28, 2026, about 12:50 PM MT", 290, "the danger marks", "SC1 to SC6"),
    settled("which-attacks-get-a-mark", "Not every enemy's attack shows an outline on the ground. Elites and bosses do, and an attack that goes across the map. A swing in front of an enemy gets none, and a projectile gets none.",
            "We should only do that for like elite and bosses or attacks aren't just a swing in front of them when it actually go across the map and aren't projectiles either things that happen fast you can't really predict",
            "Nov 30, 2026, about 2:15 PM MT", 725, "the danger marks", "FX6-1 to FX6-9, FX7-1, FX7-2"),
    settled("achievements", "Achievements, not Deeds.",
            "Deeds is a clever name for achievements, but I really think achievements is probably more straightforward for users.",
            "Nov 28, 2026, about 12:50 PM MT", 309, "the Codex and Main", "UI8-2"),
    settled("mutation-names", "The mutation names come from the plan, not from a label on a picture. UI8-1 shows older names; they are placeholders.",
            "But we gotta rename those mutations. Everything is just something step and they don't all apply to the feet anymore.",
            "Nov 28, 2026, about 5:20 PM MT", 433, "the mutations and every screen that names one", "MU5 to MU10, UI8-1"),
    settled("round3-effects", "The finished views SC1 to SC6 show the weapon effects of Round 3. Those are not the effects of the game: the approved effects are FX4 and FX5.",
            "Now, when we get to the effects, they're all pretty much lackluster. They need to look a lot better.",
            "Nov 28, 2026, about 12:50 PM MT", 289, "the weapon effects", "SC1 to SC6"),
]
cfg["settledAll"] = ["title"]
cfg["settledNote"] = "Settled differences are Brandon's alone: only he adds a line. On a settled point the kit beats the approved picture; elsewhere the picture wins. settledAll names the ids that hold on every picture. planLine is the line of PLAN.md at commit 5cf695e2. pictures names the approved pictures the point touches, as the approved set's SETTLED-DIFFERENCES.md gives them."
cfg["workingPicks"] = OD([
    ("label", "PROPOSAL of Project Planner, each his to change. Not settled differences: a working pick never beats an approved picture."),
    ("typeface", "Every word is Vollkorn, Bold or Medium by its use, and Noto Sans only for a character Vollkorn lacks (LR232 as amended by LR487, point 6). A working pick, still his to choose."),
    ("groundView", "The ground is built flat to the screen as the working rule (LR230). Open for Brandon; not a settled difference. He had not said flat or tilted when this kit was written. The pair he is shown is the folder references/drafts/round-6/extra/ground/pair/."),
    ("groundViewPair", "references/drafts/round-6/extra/ground/pair/"),
    ("groundViewPairNote", "The Flat picture, the Tilted picture, the board of both, and NOTE.md. Attached in the first status; the ground is built flat meanwhile. What changes if he says tilted is in LR230."),
    ("whiteHartPicture", "MO15-1 (LR233)"),
    ("list", "game-plan/README.md, Working picks he can overrule; game-plan/GAME-PLAN-systems.md, section 14"),
])
cfg["contacts"] = OD([
    ("projectPlanner", "https://www.perplexity.ai/computer/tasks/145f5686-3531-413b-a454-e636ea548c81"),
    ("partner", "https://www.perplexity.ai/computer/tasks/bdbb2938-8540-483e-906c-8485c8c301e1"),
    ("note", "Who is mailed about what: AGENTS.md, Who decides and who is asked. A question about the game that the plan or the kit leaves open goes to Project Planner; a question about a house rule, another chat, an account, the host or a spend goes to Partner; a thing that would change the application itself goes to Brandon once, with a recommendation, through Partner. None stops the build and none is put to Brandon in the chat. Partner's ruling of Dec 2, 2026, 2:14 PM MT, under kit/shared/HOUSE-RULES.md, rule 23, on a proposal of Project Planner."),
])
cfg["kit"] = OD([
    ("commit", "KIT_COMMIT"),
    ("commitNote", "The first commit of the kit, written here and in kit/PROGRESS.md, Status, by Project Planner. The fixes after Partner's first check of Dec 2, 2026, are in the commit that follows the one plan.commit names, and the mends after its second check are in the commit after that."),
    ("sharedRulesCommit", "7921650"),
    ("sharedRulesNote", "kit/shared/ is the copy of studio-workflow at that commit but for one paragraph and one sentence of PERPLEXITY-FACTS.md, under Vercel plan, cut on Partner's word of Dec 2, 2026, 4:02 PM MT and 4:15 PM MT, because this repo is public. The fresh copy of Phase 0 leaves both out as well: kit/08-BUILD-ORDER.md, Phase 0, step 2."),
    ("writtenOn", "2026-12-02"),
])

out = os.path.join(HERE, "out", "config", "showcase.json")
with open(out, "w") as f:
    json.dump(cfg, f, indent=2, ensure_ascii=True)
    f.write("\n")
print("wrote", out, len(json.dumps(cfg)), "chars; keys:", len(keys))
