# Reference sheets plan

Prepared Nov 27, 2026 (Mountain Time) by Project Planner for the reference chat. It lists every reference sheet the project needs so Brandon can approve the visuals before anything is built. No pictures are made here. The order, the sheet sizes and the counts are Project Planner's suggestions, not Brandon's rules or limits; anything Brandon says overrides them.

Brandon's words (about 7:20 PM MT, Nov 27, 2026, in `PLAN.md`):
- "I'd also want a rough draft of what all of these should look like we should have character sheets with multiple different enemies on them all within our art style generated so we can take a look and approve"
- "I think the same goes for the weapons and all the cosmetics going forward we need character sheets, and item sheets, so there's no guessing on what something looks like we already have the art style down so it shouldn't be a lot of work"
- "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons."
- "Darn, he sent me a couple videos. I approved the look of the videos."

No limits are set in Brandon's name: he has stated no round limit, no time limit and no picture cap. All enemy, weapon, relic and landscape names below are working names already in the repo, not final picks.

## 1. Sheet Density Rule (Subjects per Sheet)

Plain terms: a sheet is one wide 16:9 image holding several separate subjects in a clean grid on a plain background. A silhouette is the outer shape of a figure when viewed small from above.

What our repos show:
- MEASURED in `research/motion-test/prompts/ACE/items_prompt.txt` and `research/motion-test/art/ACE/`: a single 16:9 generated sheet held 6 separate game items cleanly in a 3x2 grid (axe, arrow, two gems, coin, chest) in one take.
- MEASURED in `research/motion-test/prompts/ACE/` (`knight_prompt.txt`, `raider_prompt.txt`, `hound_prompt.txt`, `ogre_prompt.txt`): a single 16:9 sheet held 6 frames of one knight in a 3x2 grid, and 4 frames per enemy in a 2x2 grid (`raider`, `hound`, `ogre`).
- MEASURED in `references/drafts/round-2/README.md`: the default image generator outputs 1672x941 pixels (~1.57 megapixels). At 1672x941, a 3x2 grid gives each subject roughly 557x470 pixels (less margins); a 2x2 grid gives roughly 836x470 pixels.
- MEASURED in `research/blender/inhouse_evidence.md`: AI review checks read images at roughly 1.15 to 1.2 megapixels at most, so crowded grids lose fine detail for both human phone review and automated checks.
- UNKNOWN: how many distinct, complex characters (different enemy bodies, bosses or mounts) the default image model can draw on a single 1672x941 sheet without style drift, proportion mismatch or merged silhouettes. We have only measured 6 frames of one character or 6 simple items, never 6 different characters.

Sheet density rule for the reference chat:
- Regular enemies, mounts, weapons and rider cosmetics: 4 to 6 subjects per sheet (3x2 grid for 5 or 6 subjects; 2x2 grid for 4 subjects or large bosses). Never exceed 6 subjects on one sheet.
- Icons, relics, pickups, props and mutation steps: 4 to 6 subjects per sheet (3x2 or 2x2 grid), staying inside the 6-item grid already measured in `research/motion-test/prompts/ACE/items_prompt.txt`.
- Landscapes, full UI screens and finished scene anchors: 1 to 4 views per sheet (1 full-width view for each landscape or scene anchor; 2 to 4 side-by-side mockups for UI comparisons or multi-device HUD layouts).
- Mandatory first-sheet test: because multi-character density is UNKNOWN, the very first enemy sheet (`EN1`, 5 regular enemies of Borderland Keep) tests whether 5 distinct characters stay sharp and on style on one 1672x941 image. If any subject looks soft, cramped or off-style, reduce character sheets (enemies, mounts, rider looks) to 4 per sheet (2x2) before generating the rest. Item, icon and prop sheets are not affected.
- Game-size check (`references/REFERENCE-PLAN.md`, Coded studies): with each character and weapon sheet, deliver the same subjects at the size they have in the game view, on the ACE2 ground, to prove they still read. It carries the sheet's code with the words Game Size.

## 2. Keeping Every Sheet in the Approved Look

The look is settled in Brandon's words: "Darn, he sent me a couple videos. I approved the look of the videos." Project Planner's reading: the videos are the motion test clips, and the look is ACE2 as in Motion Test 04 (ACE1's figures, shadows and weapon light on a brighter field), the last clip sent, which he answered with words that begin "These came out great. I love the look and feel". Do not make new exploratory styles.

He has not named a still picture as the final reference. `references/approved/` changes only when he says which picture goes in (`references/REFERENCE-PLAN.md`, Delivery).

Style references (files in this repo, unchanged). Pass in the ones that apply to the sheet, and once a design is locked, pass its locked sheet into every later sheet that shows it:
- `references/drafts/round-2/clean/Rougelite-Game - Round 2 ACE1 - Clean - 1672x941.png`: controls how figures are drawn (bold ink outlines, saturated painterly colour, metal, wood and cloth texture, the camera angle from above).
- `research/motion-test/results/Rougelite-Game - Motion Test 04 - ACE2 - Still - 1280x720.png`: controls the brightness of the world, the warm light pools, the cast shadows and the ground contrast. Pass it into landscape, effect, prop, interface and scene sheets.
- `references/drafts/round-2/Rougelite-Game - Round 2 Close Look - 1690x2470.jpg`: controls the crimson-and-steel knight's proportions and armour trim. Pass it into `KN`, `MO`, `CO` and `MU` sheets.

Prompting rules carried from `user:reference-derby`, `references/REFERENCE-PLAN.md` and `research/motion-test/prompts/ACE/`:
- State explicitly what each attached style reference controls (ink outlines, colour saturation, material texture, lighting) and what is excluded (do not copy scene backgrounds or unrelated characters onto plain-background study sheets).
- Use a plain neutral background with generous empty space around each subject on every character, mount, weapon, cosmetic, relic, pickup and prop sheet. Landscape, effect, interface and finished-view sheets show the world or the screen instead.
- Generate every clean original of isolated art with zero text, numbers, borders or grid lines. Interface sheets are the exception: they carry the words and numbers the screen itself would show. Stamp the code in the top-left corner on the delivery copy only, large enough to read on a phone, and attach a labelled contact sheet first.
- Name every file `<Project> - <Round and Code> - <Width>x<Height>.<ext>` (keep the project prefix the reference chat's files already use), push delivery copies to `references/drafts/round-<N>/` and clean originals to `clean/` with ` - Clean` before the size.

## 3. Code Prefixes

Existing prefixes kept from `references/REFERENCE-PLAN.md` (no code is reused):
- `UI`: Interface screens, HUD layouts, cards, chests and app icon.
- `LA`: Landscapes (ground texture, lighting and atmosphere seen from above).
- `KN`: Base knight and horse turnaround and layer separation.
- `EN`: Enemies (regular enemies, elites, bosses and landscape lords).
- `WE`, `WE-EV`, `WE-FU`: Base weapons, evolved weapons and fused weapons.
- `PA`: Passives (relic icons), pickups and chests.
- `MU`: Mount mutations (steps and stacked previews).
- `SC`: Finished game-view scene anchors combining all locked pieces.

These codes replace the option labels in `research/round2/visual_and_interface_bar.md` (UI1 to UI3, MO1, MO2, MU1 to MU3 there meant other things and were never drawn).

New prefixes added only where no existing prefix fits:
- `CO`: Cosmetics (rider armour shapes, dyes, heraldry banners, card frames, mount caparison cloth colours). `KN` covers the base knight only, and the round 2 cosmetics proposal includes banners, card frames and dyes.
- `MO`: Cosmetic mount animals (the 6-animal roster chosen from the 11-animal shortlist). `MU` covers elemental mutations on a mount, not the base animals themselves.
- `FX`: Visual effects, elemental deaths and reserved enemy danger telegraphs. None of the existing prefixes covers shared combat effects and danger markings.
- `PR`: Landscape props and ground decals (ruins, pillars, trees, cracks, puddles). Keeping props separate from `LA` lets each ground tile stay clean while props are reviewed as individual objects.

## 4. Master Sheet Plan

The boss sheets follow `research/round3/bosses.md` and the weapon sheets follow `research/round3/starters.md`. BASE means the base game (one landscape, ten levels); FULL means the rest of the game.

### UI

| Code | What is on the sheet | Subjects | What it must prove | Stage |
|---|---|---|---|---|
| UI1 | UI Kit candidates (3 directions from `research/round2/visual_and_interface_bar.md`: dark iron + warm gold, weathered slate + crimson seals, obsidian + parchment lines) showing panel, button, bar and icon frame | 3 | Matches mature medieval ACE look; modern AAA restraint; 4.5:1 text contrast; no glossy cartoon clutter | BASE |
| UI2 | In-run HUD layouts in the picked UI kit across 3 screens: 16:9 desktop, 4:3 iPad (uncropped horizontal width), 9:16 phone upright (lower 40% clean thumb zone) | 3 | HUD stays under 12% of screen; safe areas clear; 44x44 pt Pause target; XP bar, timer, health, slots for 6 weapons and 6 relics (the larger of the two layouts still open) and boss bar read at arm's length | BASE |
| UI3 | Level-up card screen (3 options in picked UI kit showing base weapon, evolution-ready weapon, mount-mutation cue, current-build strip above and 4 rarity borders) | 3 | Matches competitor clarity; rarity reads by corner shape as well as colour; exact numbers readable on phone | BASE |
| UI4 | Chest opening screen (1, 3 and 5-item celebration, shown with and without a redraw button) and 2-second evolution/fusion reveal screen | 2 | Polished Vampire Survivors-level chest moment; base-to-evolved weapon contrast reads immediately | BASE |
| UI5 | Base menu flow: Title (with Resume), Main Menu war camp, Landscape 1 Level Select (10 seals), and Pause/Results/Upgrades template | 4 | Cohesive dark medieval material language; readable stats and refund controls; works with touch, mouse and controller glyphs | BASE |
| UI6 | Full 60-level War Map (6 landscape tabs, 60 wax seals) and Loadout screen (rider, mount, starter selection) | 2 | All 60 levels fit cleanly on one screen; rider and mount swaps preview clearly | FULL |
| UI7 | Codex (Armoury, Bestiary, Deeds with locked silhouettes and unlock tooltips) and Deeds progress screen | 2 | Recipes for evolutions and fusions read clearly; locked vs unlocked states tell apart at a glance | FULL |
| UI8 | Stable (mount mutations tracker) and Cosmetics shop/preview screen (armour, dyes, banners, frames) | 2 | Every cosmetic previews in full before purchase; zero loot-box or real-money cues | FULL |
| UI9 | App icon candidates for iPhone, iPad, Android and browser favicon | 4 | Crimson knight / mount silhouette reads cleanly at tiny phone home-screen size; unmistakable mature medieval look | FULL |

### Landscapes

| Code | What is on the sheet | Subjects | What it must prove | Stage |
|---|---|---|---|---|
| LA1 | Landscape 1: Borderland Keep (sunlit castle ruins ground, warm stone flagstones, dry grass, stream bridge, sunlit mood; builds on ACE2 ground) | 1 | Seamless ground with zero 2x2 mirror seams; lower contrast than actors so crimson knight and enemies pop | BASE |
| LA2 | Landscape 2: Blackwood Weald (cursed forest floor, dark timber, moss shrines, shafted moonlight) | 1 | Distinct cool-moonlit mood from LA1; playable floor stays calm and readable under 300 enemies | FULL |
| LA3 | Landscape 3: Blighted Mire (sunken bog, murky shallows, rotten boardwalks, mist; builds on Round 2 Scene 3) | 1 | Distinct wet-mire palette; water and mud contrast cleanly with green Blight effects and crimson danger markers | FULL |
| LA4 | Landscape 4: Scorched Wastes (sun-bleached red-gold dunes, sandstone ruins, sunset shadows; builds on Round 2 Scene 2) | 1 | Warm desert palette that does not swallow Fire orange effects or crimson danger telegraphs | FULL |
| LA5 | Landscape 5: Frostpeak Pass (packed snow, jagged slate crags, pale winter light, frozen banners) | 1 | Bright snow floor stays toned down enough that Frost cyan/white effects and light gems still read | FULL |
| LA6 | Landscape 6: Ashen Citadel (basalt bridges, glowing lava cracks, blackened iron, ember haze) | 1 | Dark volcanic endgame floor where lava glow stays calmer than player Fire weapons and enemy magenta-crimson danger cues | FULL |

### Enemies

| Code | What is on the sheet | Subjects | What it must prove | Stage |
|---|---|---|---|---|
| EN1 | Borderland Keep regular enemies 1 to 5: Boar Raider, Gargoyle Hound, Ogre-Knight, Brigand Crossbowman, Siege Sapper (first multi-character density test) | 5 | Distinct silhouettes and size tiers at game size; fixes ogre-knight drift from ACE1; proves 5 characters hold sharp style on one sheet | BASE |
| EN2 | Borderland Keep regular enemies 6 to 10: Warhorn Herald, Battering Rammer, Rookery Gargoyle, Carrion Crow-Swarm, Camp Looter | 5 | All 10 landscape-1 regular enemies tell apart by outline alone; flier, buffer, charger and loot carrier read by role | BASE |
| EN3 | Borderland Keep elites and giants: Ironclad Captain, Houndmaster, and three regulars at boss size (Giant Boar Raider, Giant Gargoyle Hound, Giant Battering Rammer) | 5 | The 1.8x elite step and the 2.5x giant step read against the regulars; giants still read as the enemy the player already knows | BASE |
| EN4 | Borderland Keep bosses A: Siege-Breaker Ogre, the ranged boss, the sapper boss (roles in `research/round3/bosses.md`; looks are the reference chat's to draw, Brandon picks) | 3 | Each boss reads as its own design at 2.5x; its warning shapes (charge line, volley lines, blast circles) fit the design | BASE |
| EN5 | Borderland Keep bosses B: the flier boss, the banner-and-summoner boss, the chest-runner boss | 3 | Flier reads as above the walls; banner boss is told apart from its guards at a glance; chest-runner reads as fleeing with something worth chasing | BASE |
| EN6 | Borderland Keep lord: Castellan Vane, with each of its phases | 1 | Reads as the landscape's wall at 3x; each phase looks different; halberd arcs, pike walls and the dash each have their own warning shape | BASE |
| EN7 | Stronger tier of Borderland Keep regulars 1 to 5 (the recoloured, tougher version used from level 6) | 5 | Each is told apart from its first tier at phone size | BASE |
| EN8 | Stronger tier of Borderland Keep regulars 6 to 10 | 5 | Same test as EN7 | BASE |
| EN9 | Stronger forms of bosses A (Siege-Breaker Ogre, ranged boss, sapper boss), each beside its plain form | 3 | One visible change each, readable at boss size | BASE |
| EN10 | Stronger forms of bosses B (flier, banner-and-summoner, chest-runner), each beside its plain form | 3 | Same test as EN9 | BASE |
| EN11 | The elite-version rule (1.8x with a coloured rim) shown on four regulars: Ogre-Knight, Brigand Crossbowman, Siege Sapper, Battering Rammer | 4 | The rim and size say elite without hiding the design; the rim never reads as the enemy danger colour | BASE |
| EN27 | The elite-version rule on the other four regulars that can arrive as elites: Boar Raider, Gargoyle Hound, Warhorn Herald, Rookery Gargoyle | 4 | Same test as EN11 | BASE |
| EN12 | Blackwood Weald regular enemies 1 to 5: Briar Thrall, Dire Wolf, Barkskin Treant, Thorn Archer, Spore Puff | 5 | Forest theme reads instantly; silhouettes stay distinct from Borderland Keep foes | FULL |
| EN13 | Blackwood Weald regular enemies 6 to 10: Bramble Pod, Coven Hexer, Night Owlkin, Root Creeper, Relic Stag | 5 | Splitter, summoner, flier, burrower and loot stag read cleanly from above | FULL |
| EN14 | Blighted Mire regular enemies 1 to 5: Bog Drowned, Marsh Leech, Mire Troll, Venom Toad, Bloat Corpse | 5 | Bog silhouettes and wet textures stay crisp on murky ground | FULL |
| EN15 | Blighted Mire regular enemies 6 to 10: Leech Broodmother, Swamp Hag, Plague Mosquito, Mud Lurker, Sunken Peddler | 5 | Tells apart from EN14; flier and burrower roles read at game size | FULL |
| EN16 | Scorched Wastes regular enemies 1 to 5: Sand Skitterer, Jackal Raider, Sandstone Golem, Sun-Cult Archer, Cinder Scarab | 5 | Desert silhouettes pop against warm sand; scarab sapper reads as volatile | FULL |
| EN17 | Scorched Wastes regular enemies 6 to 10: Dune Scorpion, Sand Wraith, Mirage Priest, Desert Roc-Chick, Dune Wyrmling | 5 | Distinct silhouettes from EN16; charger, splitter, summoner, flier and burrower read at game size | FULL |
| EN18 | Frostpeak Pass regular enemies 1 to 5: Frost Draugr, Snow Stalker, Icebound Huskarl, Rime Javelineer, Shatter Wisp | 5 | Dark-rimmed winter foes read cleanly against snow without blending into Frost spells | FULL |
| EN19 | Frostpeak Pass regular enemies 6 to 10: Glacial Ram, Frost Revenant, Runecarver, Crag Wyvern, Ice Burrower | 5 | Charger, splitter, buffer, flier and burrower roles tell apart at game size | FULL |
| EN20 | Ashen Citadel regular enemies 1 to 5: Ash Thrall, Hellhound, Obsidian Knight, Cinder Acolyte, Magma Imp | 5 | Dark iron and ember foes stay legible on basalt ground without clashing with player Fire | FULL |
| EN21 | Ashen Citadel regular enemies 6 to 10: Iron Juggernaut, Ember Husk, Dread Herald, Banner of Ruin, Ash Drake | 5 | Endgame silhouettes feel heavier and distinct from earlier landscapes | FULL |
| EN22 | Blackwood Weald elites, mid-boss and lord: Alpha Dire Wolf, Elder Briar Witch, Hollow Sentinel, The Horned Warden (baseline 4; grows by the Borderland Keep pattern once that is approved) | 4 | Clear elite-to-lord scale jump; antlered lord silhouette reads unmistakably | FULL |
| EN23 | Blighted Mire elites, mid-boss and lord: Bile-Belly Troll, Coven Mire-Witch, Fen Hydra-Spawn, The Drowned Baron (baseline 4; grows by the Borderland Keep pattern once that is approved) | 4 | Distinct multi-head mid-boss and anchor-wielding lord silhouettes | FULL |
| EN24 | Scorched Wastes elites, mid-boss and lord: Obsidian Scarab-Guard, Sun-Priestess, Giant Dune Scorpion, Pharaoh of Dust (baseline 4; grows by the Borderland Keep pattern once that is approved) | 4 | Towering desert boss silhouettes read cleanly over sunset ground | FULL |
| EN25 | Frostpeak Pass elites, mid-boss and lord: Frost Giant Jarl, Blizzard Caller, Mammoth Bull, The Winter Sovereign (baseline 4; grows by the Borderland Keep pattern once that is approved) | 4 | Huge mammoth and sovereign shapes stand out at 2.5x to 3x scale | FULL |
| EN26 | Ashen Citadel elites, mid-boss and lord: Dread Champion, Brimstone Warlock, Twin Forge-Wardens, The Ashen Monarch (baseline 4; grows by the Borderland Keep pattern once that is approved) | 4 | Dual melee/ranged mid-bosses tell apart immediately; final monarch reads as endgame climax | FULL |

Landscapes 2 to 6 each grow by the pattern approved for Borderland Keep: five more boss designs, three giants, stronger tiers, elite versions and stronger boss forms (about 32 more picture entries per landscape; counts in `research/round3/bosses.md`, Part 4). Those sheets are listed once the base pattern is approved, so nothing is drawn to a pattern Brandon has not seen.

### Cosmetics

| Code | What is on the sheet | Subjects | What it must prove | Stage |
|---|---|---|---|---|
| CO1 | Landscape armour sets (6 rider armour silhouettes, one per landscape, changing helm crest, pauldrons and cloak cut) | 6 | Big upper shapes tell apart at 128 px game height; crimson-knight identity holds; never overlaps mount mutation zones | FULL |
| CO2 | Prestige armour sets (3 deed-only boldest silhouettes) plus 2 rider gender silhouette studies | 5 | Prestige looks feel clearly earned; gender options read cleanly from above while sharing mount fit | FULL |
| CO3 | Element armour dyes (6 mask colourways on base rider shape: Steel, Fire, Frost, Storm, Holy, Blight) | 6 | Recoloured painterly armour keeps crisp shading; never uses reserved danger colour; pops on all 6 grounds | FULL |
| CO4 | Finish armour dyes (4 metallic/surface colourways on base rider shape: tarnished, gilded, blackened, pale bone/ivory) | 4 | Tells apart from element dyes at gameplay zoom; maintains rich metal texture | FULL |
| CO5 | Heraldry banners 1 to 6 (crest and colour banners for results screen, map and lance pennant) | 6 | Bold medieval heraldry readable both large on results screen and tiny on lance pennant | FULL |
| CO6 | Heraldry banners 7 to 12 | 6 | Visually distinct from CO5; cohesive dark medieval palette | FULL |
| CO7 | Unlockable level-up card frames (6 cosmetic border designs around standard card layout) | 6 | Frames feel distinct and collectible while keeping card text, level pips and recipe seal 100% identical | FULL |
| CO8 | Mount caparison cloth colours (6 heraldic cloth colours on the horse) | 6 | Changes cloth only; never touches armour plates (Steel mutation), gold tack (Holy) or body tint (Blight) | FULL |

### Mounts

| Code | What is on the sheet | Subjects | What it must prove | Stage |
|---|---|---|---|---|
| KN1 | Base crimson knight on ordinary horse: game-camera angle (~65 deg), front view and side view (showing separate rider, weapon and mount layers) | 3 | Locks base knight and horse proportions, layer seams and crimson/gold trim for every later sheet and sprite build | BASE |
| MO1 | Mount candidates 1 to 6 (shortlist from `research/round2/weapons_relics_mutations_v2.md`: Destrier, Dire Wolf, War Bear, Great Stag, Giant Boar, Wingless Drake, each with knight seated at game angle) | 6 | Six unmistakable top-down silhouettes fitting the same collision footprint; no wings hiding enemies; clean rider seat | FULL |
| MO2 | Mount candidates 7 to 11 (remaining shortlist: Sabre Cat, Aurochs, War Ram, Gryphon, Nightmare, each with knight seated at game angle) | 5 | Gives Brandon the full 11-animal shortlist in one consistent style so he can pick his final 6 | FULL |

### Weapons

Each weapon subject shows two things: its icon, and how it looks going off in play from the game's camera. Because each subject is a pair, weapon sheets hold 3 or 4 subjects.

| Code | What is on the sheet | Subjects | What it must prove | Stage |
|---|---|---|---|---|
| WE1 | The 4 starting weapons, none of them magic: Greatsword, Knight's Lance, Spiked Flail, Longbow | 4 | Each reads at level 1; attack shapes differ; icon and in-play look agree | BASE |
| WE2 | Base weapons found in a run, A: Iron Bulwark, Censer, Blight Curse, Frost Horn | 4 | Shield, smoke, curse and cone tell apart; effects stay thin enough not to hide enemies | BASE |
| WE3 | Base weapons found in a run, B (magic): Fireball, Pyre Nova, Thunder Bell, Rune Stones | 4 | Fire and Storm read as their own colours and shapes; never mistaken for enemy danger marks | BASE |
| WE-EV1 | Evolved forms of WE1: Crimson Oath, Sunderlance, Morning Star of Ruin, Bow of the Long Winter | 4 | A clear step up in shape and layering over WE1, not only bigger or brighter | BASE |
| WE-EV2 | Evolved forms of WE2: Aegis of the Last Keep, Thurible of Judgement, Pestilence, Horn of the Long Winter | 4 | Same test against WE2 | BASE |
| WE-EV3 | Evolved forms of WE3: Hellfire Barrage, Pyre of Kings, Doom Bell, Wyrd Stones | 4 | Same test against WE3 | BASE |
| WE4 | Remaining weapons A: Cinder Hatchets, Rime Glaive, Iron Snares | 3 | Thrown and placed weapons tell apart from the base set | FULL |
| WE5 | Remaining weapons B: Storm Falcons, Saint's Ray, Plague Mire | 3 | Birds, beam and ground zone stay faint enough over gems and enemies | FULL |
| WE-EV4 | Evolved forms of WE4: Wildfire Volley, Winter's Crescent, Maw of the Pit | 3 | A clear step up over WE4 | FULL |
| WE-EV5 | Evolved forms of WE5: Storm Eagles, Eye of Dawn, Drowned Fen | 3 | A clear step up over WE5; ground zones never hide pickups | FULL |
| WE-FU1 | Fused weapons A: Unbroken Charge, Stormward Snares, Frostfire Maelstrom | 3 | Late-run spectacle that shows both parent weapons while enemies and danger marks stay visible | FULL |
| WE-FU2 | Fused weapons B: The Wild Hunt, Cathedral of Dawn, Comet Flail | 3 | Same test as WE-FU1 | FULL |

### Implied Sets (Relics, Pickups, Effects, Mutations, Props and Scene Anchors)

Brandon's message names UI, landscapes, enemies, cosmetics, mounts and weapons. Building those cleanly also requires approving the icons, pickups, effects, mutation overlays, props and final composite scenes below.

| Code | What is on the sheet | Subjects | What it must prove | Stage |
|---|---|---|---|---|
| PA1 | Relic icons 1 to 6: Whetstone, Barding, Gilded Spurs, Quiver, Hourglass, Grimoire | 6 | Unified painterly medieval icon style; crisp silhouette at tiny HUD slot size | BASE |
| PA2 | Relic icons 7 to 12: Reliquary, Fletching, Troll's Heart, Lodestone, Gambler's Bones, Scholar's Crown | 6 | All 12 relics tell apart at HUD size (included in BASE so 4 vs 6 relic slots can be tested) | BASE |
| PA3 | Core pickups: XP gem tier 1, XP gem tier 2, XP gem tier 3, gold coin/pile | 4 | Instant value hierarchy by colour and shape (colour-blind safe); pops on sunlit and dark grounds | BASE |
| PA4 | Special pickups and chests: healing item, magnet pickup, bomb/clear pickup, ordinary chest, rare/evolution chest | 5 | Rare/evolution chest tells apart immediately from ordinary chest; pickups pop over ground leftovers | BASE |
| FX1 | Elemental effects and deaths A (Steel, Fire, Frost: attack visual + death beat, including blood-off Steel variant) over ACE2 ground | 6 | Locked colour and shape per element; short fading deaths never leave gore pools or hide gems | BASE |
| FX2 | Elemental effects and deaths B (Storm, Holy, Blight: attack visual + death beat) over ACE2 ground | 6 | Confirms Storm death (rigid arcs to scorch outline) fits the approved tone alongside Holy and Blight | BASE |
| FX3 | Enemy danger telegraphs and impact feedback: magenta-crimson projectile, charge line, airdrop ring, stampede arrow, boss shockwave, hit-flash/hoof dust | 6 | Reserved enemy danger colour cuts cleanly through overlapping max-build player effects | BASE |
| MU1 | Mount mutations A on the horse: Steel (Steps 1 to 3) and Fire (Steps 1 to 3, including the fire trail, Brandon's example of a mutation) | 6 | Clear step 1 to 3 progression; sits on mount and ground only, never covering rider armour | BASE |
| MU2 | Mount mutations B on the horse: Frost (Steps 1 to 3) and Holy (Steps 1 to 3) | 6 | Distinct home layers (hoofprints vs ground halo); stays dimmer than enemy danger cues | BASE |
| MU3 | Mount mutations C on the horse: Blight (Steps 1 to 3) and Storm (Steps 1 to 3) | 6 | Body tint/veins (Blight) and leg sparks/arcs (Storm) read cleanly without turning the horse into a glowing blob | BASE |
| MU4 | Stacked mount mutations and cross-mount fitting check (3 three-line stacked combos shown on the horse and on 2 other picked mounts) | 3 | Proves 3 active mutation lines stay legible together and shared parts fit non-horse animals cleanly | FULL |
| PR1 | Landscape 1 props and decals (Borderland Keep: broken stone wall, pillar, fallen tower base, leaning banner, brush tuft, ground cracks/puddles/scorch) | 6 | Breaks up ground tiling; depth-sorted tall props read cleanly without snagging readability | BASE |
| PR2 | Landscape 2 props and decals (Blackwood Weald: gnarled tree, moss shrine, twisted roots, standing stone, fallen log, forest floor decals) | 6 | Matches LA2 moonlit forest tone | FULL |
| PR3 | Landscape 3 props and decals (Blighted Mire: sunken statue, rotten boardwalk, dead willow, reed clump, bog bubbles, mud/moss decals) | 6 | Matches LA3 sunken bog tone | FULL |
| PR4 | Landscape 4 props and decals (Scorched Wastes: fallen sandstone column, cracked obelisk, desert skull/ruin, dry scrub, sand drift, scorch decals) | 6 | Matches LA4 sunset desert tone | FULL |
| PR5 | Landscape 5 props and decals (Frostpeak Pass: jagged slate crag, frozen banner, ice spire, snowdrift boulder, pine stump, frost-crack decals) | 6 | Matches LA5 winter ridge tone | FULL |
| PR6 | Landscape 6 props and decals (Ashen Citadel: blackened iron brazier, basalt pillar, ruined bridge rail, charred banner, obsidian shard, lava-crack decals) | 6 | Matches LA6 volcanic keep tone | FULL |
| SC1 | Finished game-view anchor for Landscape 1 (Borderland Keep: locked knight, horse, enemies, weapons, pickups, ground, props and HUD together) | 1 | Master visual bar for the BASE build to be judged against | BASE |
| SC2 | Finished game-view anchor for Landscape 2 (Blackwood Weald) | 1 | Master visual bar for Landscape 2 | FULL |
| SC3 | Finished game-view anchor for Landscape 3 (Blighted Mire) | 1 | Master visual bar for Landscape 3 | FULL |
| SC4 | Finished game-view anchor for Landscape 4 (Scorched Wastes) | 1 | Master visual bar for Landscape 4 | FULL |
| SC5 | Finished game-view anchor for Landscape 5 (Frostpeak Pass) | 1 | Master visual bar for Landscape 5 | FULL |
| SC6 | Finished game-view anchor for Landscape 6 (Ashen Citadel) | 1 | Master visual bar for Landscape 6 | FULL |

## 5. Suggested order (base first, then full)

Brandon said the base comes first and that cosmetic pictures can be made while the base is being built. The rounds below follow that. Round numbers continue from the two rounds already run.

- Round 3 (base, foundation): `UI1` (interface kit candidates), `LA1` (Borderland Keep ground), `PR1` (its props), `KN1` (knight and horse), and `EN1` as the test of five characters on one sheet. `EN1` is drawn on a plain background and its game-size check uses the ACE2 ground, so it does not wait for `LA1`.
- Round 4 (base, enemies): `EN2` to `EN11` and `EN27`, at the sheet size `EN1` proved.
- Round 5 (base, weapons, relics, pickups): `WE1` to `WE3`, `WE-EV1` to `WE-EV3`, `PA1` to `PA4`.
- Round 6 (base, interface in the kit Brandon picked from `UI1`): `UI2` to `UI5`.
- Round 7 (base, effects and mutations): `FX1` to `FX3`, `MU1` to `MU3`.
- Round 8 (base, the finished view): `SC1`, made from what Brandon has locked in rounds 3 to 7. The base's visuals are then all in front of him.
- Round 9 (full, mounts and cosmetics): `MO1`, `MO2`, `CO1` to `CO8`.
- Round 10 (full, stacked mutations): `MU4`, on the mounts Brandon picked from `MO1` and `MO2`.
- Round 11 (full, landscapes 2 to 6 and props): `LA2` to `LA6`, `PR2` to `PR6`.
- Round 12 (full, enemies of landscapes 2 to 6): `EN12` to `EN26`, plus the sheets added by the approved base pattern.
- Round 13 (full, remaining weapons and fusions): `WE4`, `WE5`, `WE-EV4`, `WE-EV5`, `WE-FU1`, `WE-FU2`.
- Round 14 (full, remaining interface and app icon): `UI6` to `UI9`.
- Round 15 (full, finished views): `SC2` to `SC6`, each from what Brandon has locked for that landscape.

A round that depends on a pick starts only after that pick. Rounds 9 and later can run while the base is being built (Brandon, about 6:05 PM MT, Nov 27, 2026, on the cosmetic pictures).

## 6. Totals

Counted from the tables in section 4 (MEASURED):

| Group | BASE sheets | BASE subjects | FULL sheets | FULL subjects | Total sheets | Total subjects |
|---|---|---|---|---|---|---|
| Interface (UI) | 5 | 15 | 4 | 10 | 9 | 25 |
| Landscapes (LA) | 1 | 1 | 5 | 5 | 6 | 6 |
| Enemies (EN) | 12 | 46 | 15 | 70 | 27 | 116 |
| Cosmetics (CO) | 0 | 0 | 8 | 45 | 8 | 45 |
| Knight and mounts (KN, MO) | 1 | 3 | 2 | 11 | 3 | 14 |
| Weapons (WE, WE-EV, WE-FU) | 6 | 24 | 6 | 18 | 12 | 42 |
| Relics and pickups (PA) | 4 | 21 | 0 | 0 | 4 | 21 |
| Effects and danger marks (FX) | 3 | 18 | 0 | 0 | 3 | 18 |
| Mutations (MU) | 3 | 18 | 1 | 3 | 4 | 21 |
| Props (PR) | 1 | 6 | 5 | 30 | 6 | 36 |
| Finished views (SC) | 1 | 1 | 5 | 5 | 6 | 6 |
| Total | 37 | 153 | 51 | 197 | 88 | 350 |

- The FULL enemy count is today's baseline. It rises when landscapes 2 to 6 take the base pattern (about 32 more picture entries per landscape, from `research/round3/bosses.md`).
- These are counts of what is listed, not limits.

## 7. What Brandon is asked at each sheet

Every delivered round opens with a labelled contact sheet, followed by the single sheets with their top-left codes, and asks Brandon to answer by code (and slot number on multi-subject sheets, read left to right, top row then bottom row) with one of three calls:
- Approve: the design is locked and is passed as a reference into every later sheet that shows it. A picture goes to `references/approved/` (clean original, unchanged, with its SHA-256 hash in `MANIFEST.sha256`) when he says it is a final reference.
- Change: keep the overall design and run a surgical edit or targeted take 2 (for example, `EN1 slot 3 take 2: give the Ogre-Knight a taller tower shield`) without re-doing the approved slots.
- Redo: reject the design or layout and generate a fresh take 2 with Brandon's note (for example, `CO1 slot 4 take 2: broader shoulders, no horns`).
- On pick sheets (`UI1`, `UI3`, `UI9`, `MO1`+`MO2`): Brandon also names which candidate code(s) win before downstream sheets use them as locks.

## 8. The overnight run (added about 10:35 PM MT, Nov 27, 2026)

Brandon's words (about 10:15 PM MT, Nov 27, 2026, in `PLAN.md`):
- "Let's just go with the painted game. I think that's totally fine!"
- "Can you go ahead and give me a prompt for him to start building out the character, the mounts, with a few different options, and then all of the the enemies, and whatever else that needs to be generated? It'd be nice if he could put them all on a single page with their name so I could go through and review them and ones that I wanna update I can let him know that I don't like. You should also generate different areas as well"
- "It's just that I'm about to go to sleep and there will be about 10 hours where I will be inactive. That's plenty of time for him to keep generating and building all the assets. I'll review what needs to be changed in the morning"

What this changes for tonight. Everything in this section apart from his words is Project Planner's suggestion, not Brandon's rule or limit. The prompt is `prompts/04-overnight-reference-run.md`:

- Nothing waits for him. The whole list in section 4 runs straight through as one round, Round 3; the round numbers 3 to 15 in section 5 are not used tonight. Sections 5 and 7 and `REFERENCE-PLAN.md` say a round starts on his word and that a round depending on a pick waits for the pick; for this run the reference chat makes a working pick itself, marks it as its own and carries on. Where a sheet should be passed a locked sheet, it is passed the reference chat's own passing take instead. Working picks are not approvals or locks; his pick in the morning replaces them.
- If the `EN1` test fails (section 1), each character sheet of five or six is drawn as two sheets coded a and b (for example `EN2a`, `EN2b`) with no more than four on each. Every subject and its position number is kept.
- He reviews on one hosted page where every subject is a tile with its code and its name, not sheet by sheet in the chat. The three calls in section 7 (approve, change, redo) still apply to what he says after reading the page.
- The game is painted: every figure is a painted picture, the knight and horse included. `KN1` is unchanged.
- Project Planner reads "generating and building all the assets" as the pictures he approves, not the game itself, because of his words of about 7:20 PM MT above ("I'm just firm that we have to get reference photos on the visuals before we approve them"). The run makes pictures only.

Sheets added for "a few different options" (Project Planner's reading: a few options of the knight, and a few options of each animal on top of the eleven animals already listed). None of these codes was used before:

| Code | What is on the sheet | Subjects | What it must prove | Stage |
|---|---|---|---|---|
| KN2 | Knight and horse, option 2: the same crimson knight in the approved look with a different helm, shoulders, cloak and horse tack; the same three views as `KN1` | 3 | A real alternative to `KN1` that Brandon can pick by code | BASE |
| KN3 | Knight and horse, option 3; the same three views | 3 | Same test, clearly different from `KN1` and `KN2` | BASE |
| KN4 | Knight and horse, option 4; the same three views | 3 | Same test, clearly different from `KN1` to `KN3` | BASE |
| MO3 | Destrier: three options, each with the `KN1` knight seated, at the game angle | 3 | Brandon can pick the animal and the option he likes | FULL |
| MO4 | Dire Wolf: three options, the same way | 3 | Same test | FULL |
| MO5 | War Bear: three options | 3 | Same test | FULL |
| MO6 | Great Stag: three options | 3 | Same test | FULL |
| MO7 | Giant Boar: three options | 3 | Same test | FULL |
| MO8 | Wingless Drake: three options | 3 | Same test | FULL |
| MO9 | Sabre Cat: three options | 3 | Same test | FULL |
| MO10 | Aurochs: three options | 3 | Same test | FULL |
| MO11 | War Ram: three options | 3 | Same test | FULL |
| MO12 | Gryphon: three options | 3 | Same test | FULL |
| MO13 | Nightmare: three options | 3 | Same test | FULL |

With these 14 sheets and 42 subjects the list is 102 sheets and 392 subjects (88 and 350 in section 6, plus these). Counts of what is listed, not limits.

Tonight's order (groups 1 to 4 are what he named; the work runs in parallel where the inputs allow):

1. Knight and horse: `KN1` to `KN4`. At the same time `EN1`, the test of five different characters on one sheet (section 1).
2. Mounts: `MO1`, `MO2`, then `MO3` to `MO13`. The rider on every mount sheet is the `KN1` knight.
3. Enemies: `EN2` to `EN27`.
4. Areas: `LA1` to `LA6`, with their props, `PR1` to `PR6`.
5. Weapons: `WE1` to `WE5`, `WE-EV1` to `WE-EV5`, `WE-FU1`, `WE-FU2`. Relics and pickups: `PA1` to `PA4`. Effects: `FX1` to `FX3`.
6. Mount mutations: `MU1` to `MU4`. Cosmetics: `CO1` to `CO8`.
7. Interface: `UI1`, then `UI2` to `UI9` in the reference chat's working pick.
8. Finished views: `SC1` to `SC6`, last, from the working picks.

Not in tonight's run: the extra enemy sheets that landscapes 2 to 6 gain from the Borderland Keep pattern (section 4, under the enemy table). They wait until Brandon has approved that pattern.

## 9. Round 4: what Brandon's review of Nov 28 changes (added about 2:44 PM MT, Nov 28, 2026)

Brandon went through the whole Round 3 page and answered at about 12:50 PM MT, Nov 28, 2026. His message is in `PLAN.md` whole, under that time. Project Planner's answers to what he asked, and the reasons, are in `research/round4/ROUND4-ANSWERS.md`; the measurements are in `research/round4/PICTURE-CHECKS.md`. The prompt is `prompts/05-round-4-changes.md`; this section is the sheet-by-sheet detail it points to.

Whose words. A line introduced as his words is Brandon's, from that message unless another date is given, and [square brackets] show how his dictation is read. Everything else in this section is Project Planner's proposed way to draw what he asked: readings, designs, tests, working subjects. None of it is Brandon's rule or limit, and anything he says in the reference chat overrides it. Other text in quotation marks is a label on a picture, a name, or a line from a Round 3 generator prompt.

### His picks, used as locks for drawing

A pick is passed into every later picture that shows it. A pick is not a final reference: `references/approved/` changes only when he names a picture as final.

| What | Pick | His words (Nov 28, about 12:50 PM MT unless another time is given) |
|---|---|---|
| Knight | `KN1` (his `KN1-1` is its game view) | "For the night, my favorite is KN1-1" [night = knight] |
| Mounts | `MO1-1` Destrier, `MO4-1` Dire Wolf, `MO5-3` War Bear, `MO7-1` Giant Boar, `MO1-6` Wingless Drake (to be seen in red), `MO9-3` Sabre Cat, `MO2-2` Aurochs, `MO12-3` Gryphon | "For the mounts MO1, mO4-1, mO5-3, mO7-1 mo1-6 (but red?), MO9-3, mO2-2, mO12-3". "MO1" with no number is read as `MO1-1`; to be confirmed |
| Enemies and lands | `EN1` to `EN27` and `LA1` to `LA6` as drawn | "All the enemies look really good, as well as the land areas" |
| Weapons in play | The in-play pictures on `WE-EV1` to `WE-EV5`, `WE-FU1`, `WE-FU2` | "I don't really have an issue with like the evolved forms attack animation for the most part. A lot of them look cool" |
| Armour and dyes | `CO1` to `CO4` | "For the armor cosmetics that you picked out all of these look great" and "I really like the dice too nice touch" [dice = dyes] |
| HUD | `UI2-1` | "For the hood, my favorite is definitely UI2-1" [hood = HUD] |
| Level-up screen | `UI3-1` | "For the level up screen, I like UI3-1" |
| Loadout | `UI6-2` | "The load out screen looks great. I don't really have any complaints there." |
| Stable and Outfitter | `UI8-1`, `UI8-2` | "Stable cosmetics, and outfitter look really good." |
| Main menu, the look | `UI5-1` | "For the base menu the first option UI5-1 definitely looks the best, but it doesn't give you everything that we need here." |
| Finished views | `SC1` to `SC6` | "The first views look really good" [first views = finished views] |
| App icon | `UI9-4` | "UI9-4 is my pick for the icon" (about 2:33 PM MT) |

The interface kit is not picked yet. At about 12:50 PM MT he was tied between `UI1-1` and `UI1-2` and asked which matches the game more; Project Planner answered `UI1-1` (the reasons are in the answers file). His words of about 2:33 PM MT, Nov 28, 2026, looking at the kit check sheet, where `UI1-1` is on the left and `UI1-2` on the right: "We should have him generate a new UI kit. The one on the left looks better color wise, but the one on the right has that seal with the fern leaves coming out of it and it looks really good. Maybe we can make a third option a combination of the two?" `UI17` draws that third option.

### Codes

- A sheet drawn again because of Brandon's note gets a new code. It is not a take of the old code. Reason: Round 3 already used take numbers for fault retakes (`UI2`, `UI5` and `UI6` passed on take 2), and Round 4 often offers several answers to one note. With new codes, every code he quotes points at one picture. This replaces the wording in section 7 (`EN1 slot 3 take 2`) from Round 4 on.
- Take numbers stay for what they meant in Round 3: a retake inside a round for a fault that can be pointed at.
- Codes used before Round 4 stop at `KN4`, `MO13`, `EN27`, `LA6`, `PR6`, `WE5`, `WE-EV5`, `WE-FU2`, `PA4`, `FX3`, `MU4`, `CO8`, `UI9` and `SC6`.
- Tiles are numbered in the order this section lists them. The tile numbers are written out below so that every code points at one picture.

### Words used in this section

- Tile: one subject on the page.
- Strip: several moments of one view, side by side in one picture, read left to right. Each moment is drawn as its own picture, with the first moment passed in so that the camera, the ground and the figures hold still, and the moments are joined by code. A strip is one tile.
- By code: made with a script from pictures that already exist, not drawn again by the picture generator.
- Pass in: give a picture to the generator as a reference, with a line saying what it controls. Pass in the cut-out of the one subject (the `KN1-1` game view, the `MO1-6` tile), not the whole sheet it came from, so that its neighbours cannot leak in.
- Game-size check: the same figures at the size they have in play, placed by code on the ground named, as the Round 3 Game Size pictures were. It goes with its sheet's tiles and is not a tile of its own.
- Mutation line: one element's row of three steps on the mount (Steel, Fire, Frost, Storm, Holy, Blight). The charge line is something else, a danger mark.
- Working pick: a choice the reference chat makes where Brandon has not chosen yet, named in one line with its reason. It is not an approval.

### The Round 4 sheets at a glance

| Code | What is on the sheet | Tiles | What it must prove | Follows |
|---|---|---|---|---|
| MO14 | The Wingless Drake of `MO1-6` in three reds, the `KN1` knight seated | 3 | A red animal still reads under the crimson cloak, on bright grass and on the red-gold sand of the Scorched Wastes | `MO1-6` |
| UI17 | A third interface kit: the colours of `UI1-1` with the seal and leaves of `UI1-2`, the seal as he saw it and the seal in gold | 2 | Reads as Kit 1 with that seal; holds its edge over all six lands; shows him whether a crimson seal crowds the knight's red | `UI1` |
| LA7, LA8, LA9 | Three candidates for one fae, heavenly land, one tile each | 3 | Clearly a mood the six lands do not have; pale effects and the danger marks still read on it; no pink or magenta ground | New |
| WE-EV6 | Evolved icons: Crimson Oath, Sunderlance, Morning Star of Ruin, Bow of the Long Winter | 4 | The same weapon at a glance, changed in outline, material and element; told from its base at 40 pixels with the colour taken out | `WE-EV1` |
| WE-EV7 | Evolved icons: Aegis of the Last Keep, Thurible of Judgement, Pestilence, Horn of the Long Winter | 4 | Same test | `WE-EV2` |
| WE-EV8 | Evolved icons: Hellfire Barrage, Pyre of Kings, Doom Bell, Wyrd Stones | 4 | Same test | `WE-EV3` |
| WE-EV9 | Evolved icons: Wildfire Volley, Winter's Crescent, Maw of the Pit | 3 | Same test | `WE-EV4` |
| WE-EV10 | Evolved icons: Storm Eagles, Eye of Dawn, Drowned Fen | 3 | Same test | `WE-EV5` |
| WE-FU3 | Fused icons: Unbroken Charge, Stormward Snares, Frostfire Maelstrom | 3 | Both parents show plainly in one icon | `WE-FU1` |
| WE-FU4 | Fused icons: The Wild Hunt, Cathedral of Dawn, Comet Flail | 3 | Same test | `WE-FU2` |
| FX4 | Steel, Fire, Frost: the attack as one picture each; the death as a strip of three moments each; the Steel death twice, blood off and blood on | 7 | Effects at the size and strength of the weapon pictures he liked, each element told apart by shape | `FX1` |
| FX5 | Storm, Holy, Blight: the same | 6 | Same test | `FX2` |
| FX6 | Enemy danger marks, each as a strip of three moments: the bolt; the charge line and the stampede two ways each; the airdrop ring and the boss shockwave two ways each | 9 | Dark border, lighter see-through fill, movement that says where and when; the ground and the pickups still show through | `FX3` |
| FX7 | Two crowded test views, Borderland Keep and Ashen Citadel, several weapons going off at once, with the new danger marks, hit flashes and hoof dust | 2 | The knight and every danger mark can still be found | New |
| MU5 | Mutation steps 1 to 3 on the horse: Steel (armour on the body) and Fire (hooves and trail) | 6 | Each line owns its own part of the animal and grows clearly | `MU1` |
| MU6 | Steps 1 to 3: Frost (head and breath) and Holy (halo and wings of light) | 6 | Same test | `MU2` |
| MU7 | Steps 1 to 3: Blight (coat and skin) and Storm (mane and tail) | 6 | Same test | `MU3` |
| MU8 | Stacks on the horse: Fire with Storm; his four ideas at mixed steps; all six at step 1; all six at step 3 | 4 | Lines can be told apart when stacked; the rider still reads | `MU4` |
| MU9 | All six lines at step 3 on the War Bear `MO5-3`, the Wingless Drake `MO1-6`, the Gryphon `MO12-3` and the Giant Boar `MO7-1` | 4 | Each line finds its part on a body with no mane, with feathers, with wings of its own | `MU4` |
| MU10 | Second ideas for Frost and Holy, steps 1 to 3 each | 6 | A real alternative that keeps to a part no other line uses | New |
| CO9 | Six more armour sets | 6 | New outlines, none repeating `CO1` or `CO2`; the crimson knight still found at game size | `CO1` |
| CO10 | Three more prestige sets | 3 | The boldest outlines, clearly earned | `CO2` |
| CO11 | Six more dyes, two colours each | 6 | Told apart from `CO3` and from each other at game size; no danger colour | `CO3` |
| CO12 | Four more finishes | 4 | Told apart from `CO4`; rich surface | `CO4` |
| CO13 | Three special dyes (galaxy, many-coloured, Daedric-looking as an original design), each with the cloak crimson and with the cloak taking the look | 6 | Special at a glance; shows what is lost or kept when the cloak changes | New |
| UI10 | Main menu in the look of `UI5-1`: layout A and layout B, each wide and on an upright phone | 4 | Everything he asked for is on it; A and B have the same main buttons and extras and group the Store, the Outfitter, the Stable, the Codex and the Achievements differently | `UI5-1` |
| UI11 | Pause, victory, upgrades and defeat as whole screens | 4 | The same quality as the main menu | `UI5-4` |
| UI12 | Four ideas for the world map, each as the wide view of the realm and the upright phone view of one land | 8 | Reads as a place; never sixty seals on one screen | `UI6-1`, `UI5-3` |
| UI13 | Chest opening as a strip of five moments; its peak for one, three and five items | 4 | A bigger show at each size; the moments are enough to animate from | `UI4-1` |
| UI14 | Evolution as a strip (weapon and relic join); fusion as a strip (two weapons join); the evolved card's moving frame as a strip of three frames of its loop | 3 | Two things visibly become one; the new card feels special | `UI4-2` |
| UI15 | Bestiary: the grid of slain and unmet enemies, and one entry open. Achievements, renamed from Deeds | 3 | An entry that is fun to read, numbers last | `UI7` |
| UI16 | Store: for layout A (one screen with four large entries) and for layout B (what gold buys, in tabs) | 2 | Earned gold only; nothing reads as real money | New |
| UI18 | The HUD of `UI2-1` on an iPad and on an upright phone | 2 | The same arrangement on each device, thumbs clear | `UI2` |

MEASURED from this table: 35 sheets and 143 tiles. Counts of what is listed, not limits.

### Order

Six groups, the quick answers first. Work runs in parallel where the inputs allow; the order says what comes first if anything has to wait.

1. Three quick answers: `UI17` (first, because group 6 is drawn in the kit he picks), `MO14`, `LA7` to `LA9`.
2. Icons: `WE-EV6` to `WE-EV10`, `WE-FU3`, `WE-FU4`.
3. Effects and danger marks: `FX4` to `FX6`, then `FX7`, then the game-size checks of `LA7` to `LA9`.
4. Mutations: `MU5` to `MU7`, then `MU8` to `MU10`.
5. Armour and dyes: `CO9` to `CO13`.
6. Interface: `UI10` to `UI16`, and `UI18`.

### Group 1 in detail: three quick answers

The app icon is not in this round. He picked `UI9-4` at about 2:33 PM MT, Nov 28 ("UI9-4 is my pick for the icon"), so no icon is drawn again.

`MO14` (three tiles: `MO14-1` oxblood, `MO14-2` ember red, `MO14-3` scarlet). His words: "mo1-6 (but red?)".

- The Wingless Drake of `MO1-6` in three reds. Each is an edit of the `MO1-6` cut-out in which only the hide's colour changes; the pose and the `KN1` knight stay as drawn. If an edit changes the knight or the pose, the hide is recoloured by code instead.
- All three reds lean toward brown or orange, away from pink and from the enemy danger colour (magenta-crimson).
- Game-size check: the three on the bright grass of `LA1` and on the red-gold sand of `LA4`. A red animal under a crimson cloak on red sand is the hardest case.
- The page shows `MO1-6` beside them.

`UI17` (two tiles: `UI17-1` the seal as he saw it, `UI17-2` the seal in gold). His words of about 2:33 PM MT, Nov 28, 2026: "We should have him generate a new UI kit. The one on the left looks better color wise, but the one on the right has that seal with the fern leaves coming out of it and it looks really good. Maybe we can make a third option a combination of the two?" [the one on the left = `UI1-1`, the one on the right = `UI1-2`, as they sit on the kit check sheet he was sent]

- A third kit, drawn in the layout of the `UI1` pictures (the title panel, the land panel, the bars, the slots, the card, the relic panel, the counters), so that it sits beside `UI1-1` and `UI1-2` on the page.
- From `UI1-1`, passed in: everything about colour and material. The dark iron frames, the warm gold lettering and lines, the gold button, the parchment card.
- From `UI1-2`, passed in: only the round seal with its eight-point star and the sprig of leaves coming out to each side of it, set at the top centre of the headed panels and on the card, where `UI1-2` has it. Not the slate, not the crimson button.
- `UI17-1`: the seal as he saw it on `UI1-2`, crimson wax. `UI17-2`: the same kit with the seal in Kit 1's gold. The second is Project Planner's, for one MEASURED reason (PICTURE-CHECKS, check 2): the crimson of that seal sits 8.6 steps from the knight's crimson, closer than the knight's crimson is to the danger colour (14.0), so it may read as a third red in play. He decides by looking.
- With each, by code: its land panel laid over the six lands, as on the kit check sheet.
- The page shows `UI1-1`, `UI1-2`, `UI17-1` and `UI17-2` side by side.

`LA7`, `LA8`, `LA9` (one tile each: `LA7` leaning fae, `LA8` leaning heavenly, `LA9` mixing the two). His words: "The first views look really good, but it does kinda make me wish we had another environment like one that's kind of very like Faye heavenly vibes," [Faye = fae; his message ends there]

- Three candidates for one more land, drawn as `LA1` to `LA6` were, each clearly different. No pink or magenta ground, so that the danger marks still cut through.
- Only the land is drawn. Its enemies, its props and its lord wait until he says the land is in. The counts in `PLAN.md` are unchanged.
- A game-size check for each is made after group 3: the knight, a few enemies from another land, one of the new danger marks and the new Holy effect on that ground, because pale gold effects can vanish on a pale gold land. Until then the tile says the check is still to come.

### Group 2 in detail: evolved and fused weapon icons

His words: "After reviewing the weapons, I don't really have an issue with like the evolved forms attack animation for the most part. A lot of them look cool however, the icons for some of them are a bit bland like the sword for example, it hardly even changes it doesn't feel like some super powerful evolved weapon when you look at the icon."

- Icons only; the pictures of the weapons in play stay. All 18 evolved icons on `WE-EV6` to `WE-EV10` and all 6 fused icons on `WE-FU3` and `WE-FU4`, in the groups and the order of the table above. He said "some". Drawing all 24, so that they read as one family, is Project Planner's choice, and he keeps a Round 3 icon wherever he prefers it.
- The design rule (Project Planner's): the same weapon at a glance, pushed further than the small weapon in the knight's hand, by three changes at once: a bolder outline with new parts (a second blade, wings, a crown, chains); a richer material (gilded, runed, set with gems); and its element alive inside the icon, with a bright core. A fused icon shows both parents plainly.
- What to pass in. The Round 3 README says two things. The icon rows were drawn with the in-play sheet passed in (and `PA1` for the icon style), and those are the icons he finds bland. And in-play pictures drawn with the base sheet passed in came back as copies of the base (`WE-EV2`, `WE-EV3`, `WE-EV5`, take 1). So: write out for each icon what must be seen; pass in the in-play picture only for the element's colours and the evolved weapon's own shapes; pass in `PA1` for the icon style; pass in no base icon sheet.
- The test, by code: each new icon beside its base icon (from the icon rows of `WE1` to `WE5`) at 40 pixels with the colour taken out, enlarged four times. That check picture goes to the fresh reviewer. A pair that cannot be told apart is a fault. For a fused icon, the reviewer must be able to name both parents.
- MEASURED on Round 3 by the picture checker (PICTURE-CHECKS, check 3): the two least changed pairs are Pyre Nova to Pyre of Kings and Greatsword to Crimson Oath, the sword he names. By eye, three fused icons hide a parent: the bell in Stormward Snares, the falcons in The Wild Hunt, the ray in Cathedral of Dawn.
- The page shows, for every weapon, its base icon, its Round 3 icon and its Round 4 icon side by side.

### Group 3 in detail: effects and danger marks

His words on the effects: "Now, when we get to the effects, they're all pretty much lackluster. They need to look a lot better."

- Why Round 3's were weak: every Round 3 effect prompt says "Keep the effect crisp, small and local" and "nothing fills the picture with glow, smoke or flame". Those lines were the reference chat's, written to meet the goals in sections 4 and 8 here, which were about readability only. None of that was Brandon's. They are dropped.
- The size to aim at is the weapon pictures he liked. Measured against the knight, their effects cover roughly 5 to 20 times the area of the effects on `FX1` and `FX2` (the picture checker's rough measure, PICTURE-CHECKS check 4).
- `FX4` (seven tiles): `FX4-1` Steel attack, `FX4-2` Steel death with blood off, `FX4-3` Steel death with blood on, `FX4-4` Fire attack, `FX4-5` Fire death, `FX4-6` Frost attack, `FX4-7` Frost death.
- `FX5` (six tiles): `FX5-1` Storm attack, `FX5-2` Storm death, `FX5-3` Holy attack, `FX5-4` Holy death, `FX5-5` Blight attack, `FX5-6` Blight death.
- An attack is one picture. A death is a strip of three moments.
- Every effect is built in layers: a bright core at the point of the hit; the element's own shape; flying pieces; a mark left on the ground; light thrown on the ground and on nearby enemies; a wisp that fades.
- Each element is told apart by its shape, not only by its colour. Attacks: Steel, a razor crescent with hot sparks. Fire, rolling tongues of flame and rising embers. Frost, faceted crystal spikes growing outward. Storm, forked bolts that strike again. Holy, a pillar of light with a four-point gleam inside a clean ring. Blight, thorned chains, bursting bubbles and heavy drips.
- Deaths, in the same order: cut down in a flash of steel; burnt to a burst of ash and embers; frozen solid and shattered; locked rigid in arcs, then dropped, leaving a scorch outline; cracked with light and risen as gold motes; melted into a small fading stain.
- The Steel death with blood on is not from his review. It is Project Planner's proposal of Nov 27 (a short fading spray, no pools, no dismemberment, and a setting to turn it off), made after his words of about 4:30 PM MT that day: "as long as the deaths look cool they don't have to be super gory". Round 3 drew blood off only.
- `FX3-6`, the plain hit flash and the hoof dust, is not drawn alone again. The bright core of each hit is the new hit flash, and both appear in `FX7`.

His words on the danger marks: "The enemy danger marks are pretty cool and very helpful for a game like this. I kinda wish they were like filled in though maybe not the same color as the border but a lighter transparency color think like Diablo handles this it's like the border is like really dark, kinda like it is now, but the inner is also filled in but more transparent, and then we could have like an animated arrow like pointing direction the attacks gonna go or like an animated cylinder or something that moves for the circle we could have it kinda like spinning in a circle indicating that this is how he's going to attack."

- `FX6` (nine tiles): `FX6-1` the bolt; `FX6-2` and `FX6-3` the charge line, way A and way B; `FX6-4` and `FX6-5` the stampede lane, A and B; `FX6-6` and `FX6-7` the airdrop ring, A and B; `FX6-8` and `FX6-9` the boss shockwave, A and B. These are the five marks of `FX3-1` to `FX3-5`.
- Each tile is a strip of three moments (just appeared; halfway; the instant before the hit), because a still cannot show movement.
- Every mark has a dark border and, inside it, a lighter, see-through fill through which the ground, the pickups and the knight's feet still show. The pale edge detail of Round 3 is kept where a mark has one.
- The two lanes (charge line, stampede). Way A: arrowheads that travel along the lane in the direction of the attack (his "animated arrow"). Way B: a bright band that sweeps down the lane (Project Planner's reading of his "animated cylinder or something that moves"; those words can also be read as belonging to the circle).
- The two rings (airdrop ring, boss shockwave). Way A: the ring turns (his "spinning in a circle"); its border carries a few bright marks or a gap, which are Project Planner's, so that the turn can be seen from one moment to the next. Way B: the fill grows from the centre and the hit lands when it reaches the border (Project Planner's).
- The bolt gets a thicker outline and keeps its ground shadow.
- Shape or movement always repeats what the colour says, for a player who cannot tell the colours apart.
- To hold the three moments together, one base picture is drawn per mark (the ground and the figures, no mark) and the three moments are made from it. If the generator cannot keep the fill see-through or the ground the same, the border, the fill and the moving part are laid over the base by code, and the tile says so.
- Diablo is named for how border and fill work together, not as a look to copy.

`FX7` (two tiles: `FX7-1` Borderland Keep, bright; `FX7-2` Ashen Citadel, dark), after `FX4` to `FX6`.

- Each is a crowded test view with several weapons going off at once, the new danger marks, hit flashes and hoof dust.
- The test: the knight and every danger mark can be found at a glance.
- If not, that view is drawn once more with the effects turned down, both takes are shown, and the tile says what changed. `FX4` and `FX5` stay as drawn either way.
- Then the three game-size checks of `LA7` to `LA9` are made (group 1).

### Group 4 in detail: mount mutations

His words: "I do have some major issues with the mutations themselves. They all seem to be related to the mount's feet. This should not be the case mutations will stack. They all can't be happening on the feet for example, lightning can change the color of the hair of the horse on its main tail to white or yellow with like blue lightning coming around it. I do like the idea of fire being on the feet though, and leaving like a trail behind them when they run, we should reconsider these mutations to figure out how it changes the actual look of our amount. It's OK if like the amount still doesn't look like it's normal self by the end maybe one thing puts on armor maybe another thing changes the skin color of it there's a lot we can do here we just have to brainstorm" [main tail = mane and tail; amount = mount]

- Why Round 3 ended at the feet: Project Planner's Round 2 proposal put four of the six mutation lines on or near the ground (Fire's trail, Frost's hoofprints, Holy's ring on the ground, Storm's sparks at the lower legs), and the Round 3 prompts kept every step small and dimmer than the danger marks. Both are dropped.
- Kept, and also Project Planner's: nothing is added to the rider, and his colours stay his own (light from a mutation may fall on him, but his cloak stays crimson and his armour keeps its look); no mutation line uses the danger colour.
- He asked for a brainstorm. This is Project Planner's first pass. Each mutation line owns a different part of the animal, so that all six can show at once. Fire at the feet with a trail, lightning in the mane and tail, armour, and a change of skin colour are his ideas. Which line gets which, the places of Frost and Holy, and the three steps of every line are Project Planner's.

| Line | Part it owns | Step 1 | Step 2 | Step 3 |
|---|---|---|---|---|
| Fire | The hooves and the ground behind | Embers at the hooves and a short trail of flame | Burning hooves and a longer trail | The legs wreathed in flame to the knee, and a wide trail that leaves scorched ground |
| Storm | The mane and the tail | Streaks of white-gold through the hair, with small blue sparks | The whole mane and tail white-gold and standing as if charged, with blue arcs along the neck | A mane and tail of blue-white lightning, with arcs jumping from them |
| Steel | Armour on the body | A chest plate | Flank and rump plates added | Heavier, crested plates on the chest, the flanks and the rump, with mail hanging below them |
| Blight | The skin and the coat | Patches of the coat darken, with faint green veins | The whole coat ashen grey-green, the veins glowing | A hide cracked like bark, with green light in the cracks, and green eyes |
| Frost | The head and the breath | A frosted muzzle and cold breath | Ice horns on the brow and an icicle beard | A crown of ice and a long freezing breath |
| Holy | Above and beside the animal | A thin halo of gold light above the head | A brighter halo, and small wings of light folded along the shoulders | A halo with rays, and wide wings of light raised clear of the rider |

- Steel leaves the head, the neck, the legs, the mane and the tail bare at every step, so that the other lines still show. Under Steel's plates, Blight's green shows in the gaps between them.
- `MU5` (six tiles): `MU5-1` to `MU5-3` Steel steps 1 to 3, `MU5-4` to `MU5-6` Fire steps 1 to 3. `MU6`: Frost, then Holy, the same way. `MU7`: Blight, then Storm. All on the horse, laid out as `MU1` to `MU3` were.
- `MU8` (four tiles), stacks on the horse, each its own picture as on `MU4`, with the step pictures of `MU5` to `MU7` passed in: `MU8-1` Fire 2 with Storm 2 (his two examples); `MU8-2` his four ideas together at mixed steps (Fire 2, Storm 3, Steel 1, Blight 2); `MU8-3` all six lines at step 1; `MU8-4` all six at step 3.
- `MU9` (four tiles), all six lines at step 3 on four more of his picks, each its own picture: `MU9-1` the War Bear `MO5-3`, `MU9-2` the Wingless Drake `MO1-6` (in the colour it was drawn in; its red is not picked yet), `MU9-3` the Gryphon `MO12-3`, `MU9-4` the Giant Boar `MO7-1`. On an animal with no mane the Storm line takes what that animal has: the back ridge, the crest feathers, the bristles. On a pale animal, such as the white bear, the hair turns yellow-gold, not white. Where an animal already has the part (the gryphon's wings), the line changes that part and adds no second one.
- `MU10` (six tiles): a second idea each for Frost (`MU10-1` to `MU10-3`) and for Holy (`MU10-4` to `MU10-6`), steps 1 to 3, each on a place no other line uses and not on the horse's cloth, which is a cosmetic (`CO8`). Working subjects: Frost as a collar of ice spikes round the base of the neck; Holy as small suns that circle the animal: one, then three, then a ring of them. The reference chat may swap either for a better one of its own and say why in a line.
- Game-size check for `MU8` and `MU9`: the same figures on the ACE2 ground with a few enemies and one of the new danger marks. The rider must still be found.
- If a stack still drops a line or runs its colours together on the retake, the better take is shown with the fault written on its tile. Whether six at once still reads is the question these pictures are there to answer.

### Group 5 in detail: armour and dyes

His words: "For the armor cosmetics that you picked out all of these look great I love if we could actually double the amount of armor that you have here they came out so good, I really like the dice too nice touch. Why don't we double the number of dies we have here. Let's also add in three really unique color combinations like something like galaxy or multicolored one that's like Dedric looking." [dice, dies = dyes; Dedric = Daedric]

- Armour. Nine sets were drawn (six on `CO1`, three on `CO2`; the two rider studies on `CO2` are not sets), so nine more. `CO9` is six sets and `CO10` is three prestige sets. They are drawn as `CO1` and `CO2` were, with the `KN1-1` knight and `CO1` passed in: only the rider changes, every set keeps a large crimson cloak, and each set changes the outline in a different way.
- Working subjects, Project Planner's; the reference chat swaps any whose outline repeats a set already drawn. `CO9-1` to `CO9-6`: Tourney Champion, Winged Lancer, Lion Knight, Raven Knight, Old Legion and Fae Court (a fae-looking set, drawn whether or not the fae land comes in). `CO10-1` Dragonslayer; `CO10-2` and `CO10-3` the reference chat's own.
- Dyes. Ten were drawn (six on `CO3`, four on `CO4`), so ten more, in `CO3`'s dye zones, with `CO3` passed in.
- `CO11` is six two-colour dyes, plates in the first colour and trim in the second. Working subjects, `CO11-1` to `CO11-6`: azure and gold; forest green and silver; sand and turquoise; royal purple and silver; yellow and black; black and white in quarters.
- `CO12` is four finishes, `CO12-1` to `CO12-4`: verdigris copper; patterned Damascus steel; hammered bronze; weathered stone.
- `CO13` (six tiles): three special dyes, each drawn twice, once with the cloak staying crimson and once with the cloak taking the look. Every look so far kept the crimson cloak as the way to find the knight in a crowd, so he should see both. `CO13-1` and `CO13-2` a galaxy one; `CO13-3` and `CO13-4` a many-coloured one; `CO13-5` and `CO13-6` a Daedric-looking one, drawn as an original design (black plate with seams that glow ember red, the armour's shape unchanged, nothing copied from the game that look is known from).
- No dye uses the enemy danger colour (magenta-crimson) or a pink or magenta near it.
- Game-size check for each sheet, on the ACE2 ground. A set or dye that cannot be told at that size from one already drawn is swapped.

### Group 6 in detail: interface

For every sheet in this group:

- The kit: the one Brandon has picked by the time this group starts, with its picture passed in. If he has not picked by then, `UI17-1`, the combination as he described it, as a working pick that every tile names. Where a screen follows a Round 3 pick (`UI5-1`, `UI2-1`), the pick gives the layout and the art, and the kit gives the interface's colours, materials and parts. Round 3 drew those screens in Kit 1, its working pick.
- Every tile is one whole screen, never two screens in one picture. The strips are the one exception in form (`UI13-1`, and `UI14-1` to `UI14-3`): each moment is drawn as its own whole screen, and the moments are joined into one strip by code. Wide screens are 16:9. The upright phone and the iPad are in the proportions Round 3 used for `UI2-3` and `UI2-2`.
- Every word a screen carries is written out in its prompt, as in Round 3. The words are placeholders, not decisions.

`UI10`, main menu (four tiles: `UI10-1` layout A wide, `UI10-2` layout A on an upright phone, `UI10-3` layout B wide, `UI10-4` layout B on an upright phone). His words: "For the base menu the first option UI5-1 definitely looks the best, but it doesn't give you everything that we need here. I like the resume button, but instead of New run I think we should have it say like level select or something, and then below that we should have upgrades, we can also just toss the setting since the setting icon is already in the top right hand corner. It would be nice if we replaced that with like a gold counter kinda like how the second UI is set up" and "Maybe we'll need a store section or something on the main menu for all of these different screens".

- The title art and the placing are `UI5-1`'s. In both layouts: Resume (shown when a run is saved, with its level and time, as `UI5-1` has it), then Level Select, then Upgrades; no Settings button; at the top right a gold counter and then the gear, as `UI5-2` has them.
- He floated a store section. How it is laid out is Project Planner's, two ways. Layout A, the closest reading of his sentence: a fourth button, Store, which opens one screen with four large entries: Outfitter, Stable, Codex, Achievements. Layout B, Project Planner's pick: under the three buttons a quieter row of three: Store (what gold buys: weapons, and the Outfitter with its looks), Stable, and Codex (Armoury, Bestiary, Achievements).
- Three extras of Project Planner's, the same in both layouts, which Brandon may strike: one small line under Level Select (the land and level he is on, and his best time there); a small "New" mark on an entry when something was earned; and the knight in the title art in the look and on the mount he currently has.
- Left out on purpose, by Project Planner: daily rewards, energy, ads, mail, events, a second currency.

`UI11` (four tiles: `UI11-1` pause, `UI11-2` victory, `UI11-3` upgrades, `UI11-4` defeat). His words: "I feel like we should probably regenerate the menu. It definitely doesn't look as good as the main menu screen."

- Read as `UI5-4`, which showed pause, victory and upgrades as three plain panels. The other reading is `UI5-2`, the war camp, which `UI10` replaces.
- Each is a whole screen in the main menu's quality, holding what `UI5-4` held.
- Defeat is Project Planner's addition; `UI5-4` did not have it. It is the victory screen for a lost run: what was earned, how long he lasted, Retry, Main Menu.

`UI12`, world map (eight tiles: ideas A to D, each as the wide view of the realm and then the upright phone view of one land; `UI12-1` and `UI12-2` are A, and so on to `UI12-7` and `UI12-8` for D). His words: "The world map can definitely be better. I don't like the way it looks currently let's come up with some better ideas for that."

- Why `UI6-1` fell short: section 4 here asked for all 60 levels on one screen, and it came out as six rectangles of seals, a table and not a place.
- In all four ideas the realm view shows only the lands, each with its progress. The land view shows that land's ten levels, with one level chosen and a panel for it inside the same picture: its bosses, its length, his best time and Start. Never sixty seals on one view. Six lands, as the counts stand.
- A, the painted realm: one painting of the whole realm from high above, each land a landmark, the lands not yet reached under cloud, a road joining them, the lord's banner over each.
- B, the war table: the map table in the knight's camp seen from above, a carved map with the knight as a figure on it, a piece for each lord, flags in the levels cleared.
- C, the long road: one road from the Keep to the Citadel. The realm view shows the whole road with a gate for each land and no level stops. The land view shows that land's stretch of the road, with its ten levels as stops along it.
- D, the lands as cards: the realm view shows the six lands as cards, each with its progress. The land view shows one land as a large painting with its lord's shape behind it, and its ten levels in a row beneath.

`UI13` and `UI14`, chest opening and evolution. His words: "the opening in the chest and the evolution screens look pretty good as well. Maybe they're a bit more animated though. Vampire survivors is a great job at this. Their chest opening is like super nice feeling in the animation. Looks great. I should be the same. The evolution screen is a bit mid to be honest it doesn't look bad but really what's going to make it as you really feel like these two objects are forming together and you get this new and maybe the frame of the car should be animated on the evolution to make it feel special" [is a great job = does a great job; I should be the same = it should be the same; car = card]

- `UI13` (four tiles). `UI13-1`: the opening as a strip of five moments (the chest lands with the fight frozen behind it; Open; light bursts upward while the items stream past; each item locks in with a flash while the gold counts up; the finished screen). `UI13-2`, `UI13-3`, `UI13-4`: its peak for one, three and five items, each a bigger show than the last.
- `UI14` (three tiles). `UI14-1`: the evolution as a strip of four moments (the Knight's Lance and its relic, the Gilded Spurs, are pulled toward each other; they meet in a flash; the Sunderlance's card springs out larger than the two that made it; it rests in its frame). `UI14-2`: the fusion as the same strip with two weapons (Spiked Flail and Fireball into Comet Flail). `UI14-3`: the evolved card's frame as a strip of three frames of its loop (light running round the border, sparks drifting off it).
- The feel of that chest is the aim. Nothing from Vampire Survivors is copied.

`UI15`, Bestiary and Achievements (three tiles: `UI15-1` the Bestiary's grid, `UI15-2` one entry open, `UI15-3` the Achievements screen). His words: "I love the Kodak that we have a armory of beastiary I definitely want the beast to hell every enemy in the game that's been slaying with some base information about them. That is interesting and fun to read. Not just boring game stats. Deeds is a clever name for achievements, but I really think achievements is probably more straightforward for users." [Kodak = Codex; the beast to hell = the Bestiary to hold; slaying = slain]

- The grid: every slain enemy as its painting from `EN1` to `EN27`, every enemy not yet met as a dark shape.
- One entry open: the painting, the name, the land it lives in, two short sentences about it that are fun to read, how many he has slain, and its numbers last and small. The sentences are samples, not decisions. If the small text still comes out garbled on the retake, it is set by code on the drawn panel, and the tile says so.
- The Achievements screen: `UI7-2` with Deeds renamed.

`UI16`, Store (two tiles: `UI16-1` for layout A, one screen with four large entries; `UI16-2` for layout B, what gold buys, in tabs: weapons, armour, dyes, banners, card frames).

- Earned gold only: the button and every price carry the gold coin, and nothing reads as real money. His words of about 4:52 PM MT, Nov 27, 2026: "I mean game currency by the way, not actual US dollars".
- The Outfitter's label DEED ONLY (on `UI8-2`) reads ACHIEVEMENT.

`UI18` (two tiles: `UI18-1` iPad, `UI18-2` upright phone): the HUD of `UI2-1` in `UI2-1`'s arrangement, thumbs clear. `UI2-2` and `UI2-3` were the same HUD on those devices, so his pick is read as that arrangement.

### A moving mock (Project Planner's proposal; not in the prompt; it is made only if Brandon orders it)

- Asked of him at about 2:30 PM MT, Nov 28; not answered yet.
- Why: his words are about movement ("an animated arrow", "spinning in a circle", "Maybe they're a bit more animated", "the frame of the car should be animated"), and a still cannot show it.
- What: once groups 3 and 6 have landed, one small page at an address of its own, private to Brandon's account as the review page is. It plays, from this round's pictures: the danger marks of `FX6` looping over the ACE2 ground at game size (the bolt, and both ways of each lane and ring); the chest opening of `UI13` for one, three and five items; the evolution and the fusion of `UI14` with the moving card frame.
- How: step or cross-fade through the drawn moments, with simple movement laid over them (slide, scale, turn, glow). A replay button and the code on each. Silent.
- What it is not: it is a moving reference for looking only. It is not a build of the game, nothing in it is carried into the build, and it is not approved art.

### Not drawn again in Round 4

The enemies, `LA1` to `LA6`, `KN1`, the weapons' in-play pictures, `UI3-1`, `UI6-2`, `UI7-1`, `UI8`, `SC1` to `SC6`, `PA1` to `PA4`, `PR1` to `PR6` and `CO5` to `CO8`.

- `UI8-1` shows the old mutations and is drawn again once the new ones are settled.
- `SC1` to `SC6` show the old effects and danger marks. They are drawn again after his picks from this round, not in it.
- His words on the weapons in play were "for the most part". Any in-play picture he names is drawn again; none is named yet.

## 10. Round 5: the plan drawn (added about 6:53 PM MT, Nov 28, 2026; last amended about 8:23 PM MT)

Note added Nov 29, 2026, with section 11. This section is the record of Round 5 as it was ordered, and it is not rewritten. Where it differs from section 11 or from the live plan files in `game-plan/`, those hold. Seven rows are known to differ: the Store row of the picks table (layout B is the Store, LR118); the sheet rows `UI38`, `UI40` and `UI45` (LR119 to LR122); the strip rows `AT4-2` and `AT4-3`, whose marks are now set by LR214 and LR215; and the strip row `AT29-3`, whose card is now `#### Resonant Chime-Staff, Chime Caller` (LR221). The names in this section are the working names of Round 5; LR110 changed eight of them, and section 11 lists them under `Names that changed`.

Brandon looked at the Round 4 pictures and wrote at about 5:20 PM MT, Nov 28, 2026. His message is in `PLAN.md` whole, under the heading `Brandon's words of about 5:20 PM MT, Nov 28, 2026`. He picked a kit, a red drake and two new lands, asked for new enemies and bosses for those lands, asked for the screens to be drawn again as they will really look, and asked for the enemy attacks to be planned, the animation side above all, so that the build is not guessing. The plan files that answer him are in `game-plan/`; `game-plan/README.md` is the way in. Project Planner's decisions on what is drawn and in what order are in `research/round5/ROUND5-SCOPE.md`; this section is the sheet-by-sheet detail. The prompt is `prompts/07-round-5-the-plan-drawn.md`.

Whose words. A line introduced as his words is Brandon's, from that message unless another date is given, and [square brackets] show how his dictation is read. Everything else in this section is Project Planner's proposed way to draw what he asked: readings, designs, tests, groupings and working subjects. None of it is Brandon's rule or limit, and anything he says in the reference chat overrides it. He has stated no round limit, no time limit and no cap on pictures. Names in backticks are labels on a picture, codes or setting names, not quotations. Claims are labelled MEASURED (counted or read from a file or picture), STATED (written in a file named), UNKNOWN (no file holds it yet) or PROPOSAL (Project Planner's).

His words that set the bar for this round:

- Nov 28, about 5:20 PM MT: "we have yet to find what all the enemy attacks are going to look like that should definitely be planned for" [yet to find = yet to define] and "especially the animation side on what their attacks are gonna look like that way we can go ahead and have all those defined and our agent isn't just guessing".
- Nov 28, about 5:20 PM MT: "Then we can regenerate any of these screens that needs to change so we get finalize views of whatever everything is actually going to look like." [finalize views = finalized views]
- Nov 27, about 7:20 PM MT: "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons."
- Nov 28, about 5:42 PM MT: "I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually." [in his great = and is great]

### His picks, used as locks for drawing

A pick is passed into every later picture that shows it. A pick is not a final reference: `references/approved/` changes only when he names a picture as final.

| What | Pick | His words (Nov 28, about 5:20 PM MT) |
|---|---|---|
| Interface kit | `UI17-1`, the crimson wax seal | "UI17-1, m014-2 can we do LA7 and LA8?" |
| Red drake | `MO14-2`, ember red | "UI17-1, m014-2" [m014-2 = `MO14-2`] |
| Two more lands | `LA7` and `LA8` as drawn; `LA9` not picked | "can we do LA7 and LA8? of course we would have to make some new enemies/bosse for those areas" [bosse = bosses] |
| World map | `UI12-1`, idea A, with unopened levels in fog | "For the world map ideas UI12-1 world map idea a is my favorite. I like that the levels you haven't unlocked yet are in fog" |
| Store | Layout B, a leaning, not a final pick (lead ruling LR15 makes it the working layout; A is kept as the comparison) | "For the store, I might prefer a layout B" |
| Effects and mutations | The Round 4 effects (`FX4` to `FX7`) and mutations (`MU5` to `MU10`), with new names for the mutations | "All the new effects, mutations look great to me" and "But we gotta rename those mutations. Everything is just something step and they don't all apply to the feet anymore." |
| Treasure screens and evolve cards | `UI13` and `UI14` | "The new treasure screens look great and the evolve cards" |
| HUD heights | Both heights of `UI18` | "Both the heights look good to me, but on iPhone it's a bit weird that the bosses health bar isn't centered in that open space it's kind of just pushed all the way to the left touching the weapons. I think it should be centered right there in that space or just use all the available space right there." Lead ruling LR11 uses all the space. |

The picks of section 9 stand: `KN1`, the eight mounts, `EN1` to `EN27`, `LA1` to `LA6`, the weapons in play, `CO1` to `CO4`, `UI2-1`, `UI3-1`, `UI6-2`, `UI8-1`, `UI8-2`, `UI5-1` as the look, `SC1` to `SC6` and `UI9-4`. Nothing he picked is drawn again except where a screen must show new content or a new device shape.

The new mutation names (STATED, `game-plan/GAME-PLAN-systems.md`) are the ones every screen carries: Fire `Ember Hooves`, `Blazing Hooves`, `Scorched Earth`; Storm `Static Charge`, `Stormcrest`, `Living Lightning`; Steel `Forged Plate`, `War Barding`, `Ironclad`; Blight `Blight Veins`, `Plague Hide`, `Blightborn`; Frost `Frost Breath`, `Rime Horns`, `Winter Crown`; Holy `Halo`, `Wings of Light`, `Radiant Glory`.

His question about levels on the iPad HUD ("I'm looking at the user interface HUD on iPad and it shows our level I actually think levels are really cool but is that something we had anticipated and planned?") is answered in the plan files, not here; the HUD sheet below draws what those files settle.

### Codes

- A new prefix, `AT`, for attack strips. An `AT` tile is one attack of one body as a row of moments with its danger mark on the ground. `FX` stays for shared effects and the marks on their own; `EN` stays for how an enemy looks standing. Read with LR467 of Nov 30, 2026: the strip carries a danger mark where the attack has one; a regular enemy's close strike has none, and a regular enemy's shot has none before release (LR467 (1) points 3 and 4).
- Codes used before Round 5 stop at `KN4`, `MO14`, `EN27`, `LA9`, `PR6`, `WE5`, `WE-EV10`, `WE-FU4`, `PA4`, `FX7`, `MU10`, `CO13`, `UI18` and `SC6`. Round 5 continues them: `UI19` to `UI54`, `EN28` to `EN94`, `PR7` to `PR21`, `MO15`, `FX8` to `FX10`, `SC7` and `SC8`, and `AT1` to `AT92`. Lead ruling LR92 added `UI51`, `FX10`, `PR10` to `PR21` and `AT84` to `AT92`. The closing check of the run screens added `UI52` to `UI54`. No code is used twice (checked by script over the table below).
- As in section 9: a sheet drawn again because of his note gets a new code; take numbers stay for fault retakes inside a round; tiles are numbered in the order this section lists them.
- A code used inside a table before its sheet is drawn (for example `EN31-2` for the Ring-Weaver) is the tile number that sheet will carry.

### Words used in this section

- Tile, strip, by code, pass in, game-size check and working pick mean what section 9 says.
- Full strip: every key pose the card lists, as lead ruling LR39 sets them: at least three in the tell and at least one for every 0.35 s of it, one impact pose for every damage beat (and a travel pose where the card has a travelling strike), and three or more in the recovery.
- Short strip: three moments: the tell at its fullest with the mark, the strike, and the recovery or opening. Where a lord card has two or more beats, the lords file asks for every beat, so that strip has one more moment per extra beat. A boss signature strip of group 4 has a fourth moment, the boss's own reaction (LR92). Read with LR467 of Nov 30, 2026: `with the mark` holds where the attack has one (LR467 (1)).
- Key pose: one painted picture of the body at a moment the card names. The build moves painted parts between key poses (LR39); the strip shows only the key poses.
- Land rule: what one land adds to three of its regular roles (lead ruling LR42), written in `game-plan/ENEMIES-behaviours.md`.
- Signature: the one move a boss of land 2 or later adds to its role's kit, written in its body card.
- Phase: one of a lord's three stages of a fight (LR41); a phase change is the strip of what the lord sheds between two phases.
- Carrier body: a regular that carries its land's rule.
- Pilot: the first four full strips of group 3, drawn and checked before the rest of the group.
- Picture to draw: one call of the picture generator. A still tile is one picture; a strip is as many pictures as it has moments. Pictures joined or placed by code are not counted.

### The Round 5 sheets at a glance

| Code | What is on the sheet | Tiles | What it must prove | Follows |
|---|---|---|---|---|
| UI19 | Run HUD with the lord boss bar (parked `15:00`, phase notches, `Phase 1 of 3`), four device shapes | 4 | Same arrangement on each shape; the crimson seal is the level badge, top left, on every shape, and the boss name plate has no second seal (LR57); on the upright phone the boss bar uses all the open space beside the slots (LR11) and does not touch them | `UI2-1`, `UI18-1`, `UI18-2` |
| UI20 | Special boss bars, seven states: lord phase-break hatch (`Guarded`), the plain bar on a Giant (`Giant Battering Rammer`), `Dread {boss}` double band (key `run.boss.dread_name`, `Dread Hollow Sentinel`), Runner escape bar with gate icon, running (`Fox Plunder-Rider`), the escape bar paused while the Runner cannot be hit (LR63), the escape bar reading `Escaping` (key `run.boss.escape`), Twin Forge-Wardens divider (`One health for both`) | 4 | Each of the six special states is told apart from the plain bar and from the others without colour, by shape and label; the paused escape bar is told apart from the running one | UI19 |
| UI21 | Level-up cards (`LR9`): the hand, Banish and Hold used up, the first hand with a found weapon on loan (`Found`, key `run.card.badge_found`), the fallback-only hand (`Supplies`: `Heal` and `Gold`, tools dimmed, LR24), the Banish confirmation for a carried item (LR38) | 4 | Three columns on computer and iPad, three wide rows on the phone held sideways, three stacked rows on the upright phone; empty Banish and Hold read as empty; `1 of 3` counter shows; on the fallback-only hand all four tools read as off; the confirmation says the carried item is kept | `UI3-1` |
| UI22 | Chest opening, five moments, with the three Redraw states of moment 5 (LR21): no button when Redraw is not owned, `Redraw (1)`, `Redraw (0)` dimmed | 4 | The five moments read in order on every shape; the three Redraw states are told apart without colour | `UI13-1` |
| UI23 | Chest peaks for one, three and five items | 4 | Every item name and icon fits on every shape | `UI13-2` to `UI13-4` |
| UI24 | Evolution, four moments | 4 | Both parts and the evolved weapon are named in each moment | `UI14-1` |
| UI25 | Fusion, four moments | 4 | Both parents can be named in each moment | `UI14-2` |
| UI26 | Pause with Resume, Settings, Restart and Leave; the Leave prompt: Save and leave, or End the run (LR59); and the separate End the run confirmation (`END THE RUN?`, exact rules G6) | 4 | The four controls and the two Leave choices are present and reachable by thumb on the phones; Back cancels the prompt and the confirmation; the confirmation names the gold kept and opens with Cancel in focus | `UI11-1` |
| UI27 | Victory | 4 | Words and rewards as the run screens file writes them | `UI11-2` |
| UI28 | Defeat: standard; inside a boss ring, naming the boss with its health bar as it stood; inside a lord ring, with the phase marks (LR68); the background as he picked it (LR75) | 4 | The ring states name the boss or lord and show its bar as it stood; nothing is paid for it | `UI11-4` |
| UI29 | Run overlays, part one: first-run teaching `Hold to ride`, the found-weapon banner as the level opens (key `run.found.banner`), Boss warning with the gems and coins left where they lie (LR62), Restart confirm showing the gold kept (`gold_kept_on_death`) | 4 | Each overlay leaves the danger marks and the knight readable behind it | New |
| UI30 | Run overlays, part two: Revive prompt, the safety window after a revive (LR34), Controller lost | 4 | Same test as UI29; the safety window shows the glow on the mount, no enemy shot or mark, and the health the revive gives | New |
| UI31 | Controller focus ring across the run modals: Level-up, Chest, Pause, Victory, Defeat | 3 | The focused control is found at a glance without colour | New |
| UI32 | Title: `DUSK KNIGHT`, `RIDE` and the small gear: the first Ride, returning with Main only, returning with Resume first and Main, and the first ride starting; Reduce Motion honoured from the first frame | 4 | The title word is `DUSK KNIGHT`; nothing reads `ROUGELITE`; the gear is reachable | UI10 title art |
| UI33 | Main menu, layout B: saved, unsaved and early locked-entry states, and the deferred View victory | 4 | One gold balance; Resume card only with a saved run; locked entries visible | `UI10-3`, `UI10-4` |
| UI34 | Settings and save controls: the Save and About page with Credits and account-only export, the `offscreen_arrows` setting that hides only the chest, shrine and elite arrows (LR83), the import preview (replacement, never merging) and an invalid code, both delete steps, the unsaved-progress banner with Retry, the read-only extra tab with Take over | 4 | Opens from the Title gear, Main or Pause with the right return; browser build in English, no Language row | New |
| UI35 | World map, idea A: the realm of eight named lands, fog over what is not open, locks with the previous lord | 4 | Eight lands named; fog and locks read; counts clear | `UI12-1` |
| UI36 | Land view and level panel: actual boss names and times, first-clear reward, lock tips, dark found-weapon marks; the best lord bar kept after a defeat in the ring (LR68) | 4 | Cleared, locked, open and Level 10 read apart | `UI12-2` |
| UI37 | Upgrades and refund: ten kinds with five ranks, the three one-time purchases | 4 | Prices as `game-plan/BALANCE.md`; confirmation and refund shown | `UI11-3` |
| UI38 | Loadout: equipped weapon, four starters, mounts, outfit, and the revealed found weapon with `BUY` apart from the starter tray | 4 | `BUY` is never in the starter tray | `UI6-2` |
| UI39 | Owned-looks Outfitter: owned, equipped and locked looks; returns to Loadout | 4 | Owned, equipped and locked read apart | `UI8-2` |
| UI40 | Store, layout B: six tabs (LR7), `BUY` with coin, actual lock causes, the revealed found weapon | 4 | All six tabs reachable on every shape; prices match Loadout | `UI16-2` |
| UI41 | Stable: earned mounts with locks and the six mutation previews under their new names; the ninth mount slot unnamed, as a dark shape, until he picks from the six candidates (LR72) | 4 | The new mutation names are on the previews | `UI8-1` |
| UI42 | Armoury: four sections with recipes; early save with no found weapon revealed, then a later reveal | 4 | Early lock and later reveal read apart | `UI7-1` |
| UI43 | Bestiary of 176 entries (LR65): grid, entry, land page, land-rule entry, lord entry with three phases, named elite entry | 4 | Sample data replaced by plan data | `UI15-1`, `UI15-2` |
| UI44 | Achievements: exact task, progress and reward | 4 | Readable on every shape when the Codex opens | `UI15-3` |
| UI45 | Prompts: Abandon with Abandon and ride, Buy from Store, Upgrades or Loadout, Refund of ranks and singles, a lock tip naming what opens it | 4 | Right parent and return; amounts from checked samples | New |
| UI46 | Win and ending: Mount won with the Giant Boar after Castellan Vane, the fog lifting over the next land; after the Dawn Archon: Mount won with the Gryphon, ending, credits, the fully open map with no fog event | 4 | Follows the handoff in the exact rules | New |
| UI47 | Kit swatch: `UI17-1` materials with the second wallet removed and current card and slot examples | 1 | Same materials as `UI17-1` | `UI17-1` |
| UI48 | Resume panel: saved land, level, wave clock and the ranked weapon and relic strip; Resume, Abandon and Back; the boss-restart words only in that state | 4 | The saved values read at a glance; the boss-restart state is told apart | New |
| UI49 | Size check (`game-plan/SCREENS-run.md`, row `Size check`): the knight, a Fodder, a Heavy, an elite with its steady gold rim, a boss and a lord at the play view's true size, side by side on Borderland Keep grass | 4 | Each body is drawn at the pixels per L of its shape in `game-plan/BALANCE-feel.md` section 1 (80.0 computer, 98.5 iPad, 96.4 on both phones); the knight measures 137 by 76, 169 by 93, 165 by 91 and 165 by 91 px; the drawn lengths are 0.55 L Fodder, 1.05 L Heavy, 1.35 L elite, 1.85 L boss and 2.20 L lord (section 4 of the same file) | `KN1`, the `EN1` to `EN6` and `EN11` bodies |
| UI50 | View choice (`game-plan/SCREENS-run.md`, row `View choice`): one Borderland Keep fight at minute 07:42, about 105 enemies on screen, danger marks live, the `UI17-1` HUD with its one seal top left, at three view sizes (225, 324 and 400 square L), for Brandon to pick | 2 | The same scene, crowd and moment in all three; only the view size differs (96.0, 80.0, 72.0 px per L on the computer; 115.7, 96.4, 86.8 on the upright phone); each picture names its option | `UI49` |
| UI51 | Live lord overlays: the phase break (`Guarded`) and the level clear (`Level clear`), on three shapes (`game-plan/SCREENS-run.md`, row `Live lord overlays`; `game-plan/ENEMIES-lords.md`, `### Live lord overlays (UI51)`; keys `run.boss.phase_break` and `run.boss.stage_clear` in `game-plan/GAME-PLAN-text.md`; lead ruling LR92) | 3 | The phase break is told apart from the level clear at a glance on each shape; the caption sits under the lord bar as the lords file places it; every word fits; nothing uses the danger colour | `UI19`, `UI20` |
| UI52 | Evolve or Fuse choice in a chest (`game-plan/SCREENS-run.md`, `## Screen 21 (New): Chest Evolve or Fuse choice screen`; lead ruling LR25): one change ready (`EVOLUTION READY`, Sunderlance) and two ready (`CHOOSE ONE CHANGE`, Sunderlance or Unbroken Charge), each with `Not now` | 4 | Each card carries the lines the run screens file gives it (what it uses, what it gives, what it does to the mount, what it closes); `Not now` sits apart from the cards; every word fits | `UI22`, `UI24`, `UI25` |
| UI53 | First-run teaching, the later three moments (`game-plan/SCREENS-run.md`, `## Screen 15 (New): First-run teaching captions`): the first hand with the tools line, the first chest, the first boss warning | 4 | No caption covers the knight, a danger mark, the boss bar, a card or a button; each is spelt as its key | `UI21`, `UI22`, `UI29` |
| UI54 | Each land's rule at its first meeting, lands 2 to 8 (`game-plan/SCREENS-run.md`, `## Screen 19 (New): Lands 2 to 8 land-rule ground marks and first-meeting captions`): the rule's mark on its own land's ground with its caption (keys `run.hud.land_rule_la2` to `run.hud.land_rule_la8` in `game-plan/GAME-PLAN-text.md`) | 4 | Each caption is spelt as its key; the mark is the one its attack strip draws; the caption covers neither the knight, the mark nor the top of the HUD | `LA2` to `LA8`, `AT1`, `AT21` to `AT24` |
| EN28 | Gloaming Glade test: the twelve roster bodies (ten regulars, two named elites) at game size on `LA7` teal moss | 4 | Every body is found and named at game size; no glow lost on glow | `LA7` |
| EN29 | Dawnreach Terrace test: the twelve roster bodies at game size on `LA8` blue-grey paving | 4 | Every body is found and named at game size; no pale body lost on the pale floor | `LA8` |
| EN30 | Gloaming Glade regulars 1 to 5: Redcap Cutthroat, Gloam Hound, Blackthorn Knight, Will-o'-Wisp, Cap-Blight Toadstool | 5 | Distinct silhouettes and size tiers at game size, as `EN1` | EN28 |
| EN31 | Gloaming Glade regulars 6 to 10: Glamour Changeling, Ring-Weaver, Gloom Piper, Dusk Moth, Gilded Hob | 5 | Same test as EN30 | EN28 |
| EN32 | Gloaming Glade named elites and giants: Huntsman of the Glade, Lady of the Ring, Giant Redcap Cutthroat, Giant Gloam Hound, Giant Blackthorn Knight | 5 | The 1.8x and 2.5x steps read against the regulars, as `EN3` | EN30, EN31 |
| EN33 | Gloaming Glade bosses A: Briar Boggart, Lantern Courtier, Spore Duchess | 3 | Each reads as its own design at 2.5x and its role's marks fit it | EN30, EN31 |
| EN34 | Gloaming Glade bosses B: Death's-Head Moth, Hollow Herald, Gilded Hob-King | 3 | Same test as EN33 | EN30, EN31 |
| EN35 | The Gloaming Queen in her three phases | 3 | Reads as the land's wall at 3x; each phase looks different | EN33, EN34 |
| PR7 | Gloaming Glade props and decals, taken from the `LA7` picture | 6 | Breaks up the ground; tall props depth-sort without hiding marks | `LA7` |
| EN36 | Dawnreach Terrace regulars 1 to 5: Marble Acolyte, Sun-Wheel, Marble Praetor, Choir Cantor, Votive Censer | 5 | Same test as EN30, on `LA8` | EN29 |
| EN37 | Dawnreach Terrace regulars 6 to 10: Dawn Lancer, Shattered Idol, Gate Prelate, Standard of Dawn, Winged Sentinel | 5 | Same test as EN30, on `LA8` | EN29 |
| EN38 | Dawnreach Terrace named elites and giants: Judicator of the Gate, Seraph of the Choir, Giant Marble Acolyte, Giant Sun-Wheel, Giant Dawn Lancer | 5 | Same test as EN32 | EN36, EN37 |
| EN39 | Dawnreach Terrace bosses A: Colossus of the Gate, Arbiter of Rays, Thurifer | 3 | Same test as EN33 | EN36, EN37 |
| EN40 | Dawnreach Terrace bosses B: Seraph of the Long Watch, Hierarch of the Host, Treasury Chariot | 3 | Same test as EN33 | EN36, EN37 |
| EN41 | The Dawn Archon in its three phases | 3 | Same test as EN35; reads as the last lord of the game | EN39, EN40 |
| PR8 | Dawnreach Terrace props and decals, taken from the `LA8` picture | 6 | Same test as PR7 | `LA8` |
| PR9 | Arena walls of the two new lands | 2 | Reads as the ring wall on its floor, harmless, never the danger colour | PR7, PR8 |
| MO15 | The ninth mount: six candidates for the mount the Gloaming Queen gives (LR72, working names), each carrying the `KN1` knight at the game angle | 6 | Each reads apart from his eight mounts as a dark shape at game size; each has feet, head, hide and back for the six mutation lines to show on | `KN1` |
| SC7 | Finished game view of Gloaming Glade | 1 | Master visual bar for the land | All of group 2 for LA7 |
| SC8 | Finished game view of Dawnreach Terrace | 1 | Master visual bar for the land | All of group 2 for LA8 |
| FX8 | New danger marks, each a strip of three fills in the form of `FX6`: Cone, Clamp box, Fissure strip, striped lingering patch, narrow pre-release Bolt line, curved Bolt line | 6 | Each reads as danger at game size on `LA1` and on `LA8`; the fill shows how near the strike is | `FX6` |
| FX9 | New harmless cues, each a strip of three in the form of `FX6`: Arena ring, dashed entry mark, neutral broken bracket, neutral broken spawn circle, neutral broken aura ring, edge marker | 6 | None can be taken for a danger mark at game size; none uses the danger colour | `FX6` |
| FX10 | Lords' shared harmless art, in the form of `FX6` (`game-plan/ENEMIES-lords.md`, `## What is to be drawn`; lead ruling LR92): the ring breaking into experience gems, the harmless reset hatch, the distant source edge marker | 3 | None can be taken for a danger mark at game size; none uses the danger colour; the gems read as the experience gems of the run | `FX9` |
| AT1 | The pilot: one regular attack, one boss kit attack, one land rule, one lord attack with a phase change, all full | 4 | The five pilot tests (see Group 3 in detail) | FX8, FX9, `FX6` |
| EN42 | Vane's facing trial: back three-quarter key poses tested on Castellan Vane, with the fallback | 3 | Parts checklist matches `EN6`; height within the set percent of the front; halberd direction nameable in greyscale at upright phone size beside `KN1` | `EN6` take 2 |
| EN43 | Elite versions of four regulars that have none: Bramble Pod, Coven Hexer, Root Creeper (Blackwood Weald) and Ring-Weaver (Gloaming Glade) | 4 | Same test as `EN11`: rim and 1.8x size say elite; the rim never reads as the danger colour | `EN13-1`, `EN13-2`, `EN13-4`, EN31-2 |
| AT2 | Swarmer, Pack Flanker and Plunderer cards, full | 5 | The pilot tests | AT1 |
| AT3 | Heavy Shieldbearer and Telegraphed Charger cards, full | 4 | The pilot tests | AT1 |
| AT4 | Skirmisher and Sapper cards, full | 6 | The pilot tests | AT1 |
| AT5 | Splitter cards, full | 4 | The pilot tests | AT1, EN43 |
| AT6 | Summoner cards, full | 4 | The pilot tests | AT1, EN43, EN31 |
| AT7 | War Banner, Flier and Burrower cards, full | 6 | The pilot tests | AT1, EN43 |
| AT8 | Keep giants, part one: inherited moves and shared giant moves, full | 4 | The pilot tests at 2.5x | AT1 |
| AT9 | Keep giant, part two, and the first Heavy giant, full | 4 | The pilot tests at 2.5x | AT1, EN46 |
| AT10 | Siege-Breaker Ogre kit, full | 5 | The pilot tests at 2.5x | AT1 |
| AT11 | Brigand Quarrelmaster kit, full | 4 | The pilot tests at 2.5x | AT1 |
| PR10 | Keep fight props (lead ruling LR92; `game-plan/boss-cards/LA1-borderland-keep.md`, `## Pictures this land still needs`, row `Props and marks`) | 6 | Each reads as a prop, not a body and not a danger mark, at game size on `LA1`; no prop uses the danger colour | `EN4`, `EN5`, `EN9`, `EN10`, `LA1` |
| PR11 | Keep signature props and glints, the rest of the same row (PROPOSAL, a judgment call: the row lists them with the fight props and LR92 names only the six above) | 5 | Each is seen at game size on `LA1` and none uses the danger colour | `EN4`, `EN5` |
| AT12 | Powder-Badger kit, full | 5 | The pilot tests at 2.5x | AT1 |
| AT13 | Battlement Gargoyle kit, full | 4 | The pilot tests at 2.5x | AT1 |
| AT14 | Skull-Banner Warchief kit, full | 4 | The pilot tests at 2.5x | AT1 |
| AT15 | Fox Plunder-Rider kit, full | 4 | The pilot tests at 2.5x | AT1 |
| AT16 | Keep stronger-form cards, full | 4 | The pilot tests at 2.5x | AT1 |
| AT17 | Keep Runner: stronger card and escape, full | 2 | The pilot tests at 2.5x | AT1 |
| AT18 | Castellan Vane, part one, full | 4 | The pilot tests at 2.5x | AT1 |
| AT19 | Castellan Vane, part two, full | 2 | The pilot tests at 2.5x | AT1 |
| AT20 | Borderland Keep named elites, full | 4 | The pilot tests at 2.5x | AT1 |
| AT21 | Land rules by difference: Briar Snags (other two carriers), Lingering Bile | 5 | Each strip shows what the land rule adds to the plain card | AT1 to AT7 |
| AT22 | Land rules by difference: Sand Ridges, Shatter Shards | 6 | Same test as AT21 | AT1 to AT7 |
| AT23 | Land rules by difference: Cinder Fall, Fae Glamour | 6 | Same test as AT21 | AT1 to AT7, EN30, EN31 |
| AT24 | Land rule by difference: Geometric Formation | 3 | Same test as AT21 | AT1 to AT7, EN36, EN37 |
| AT25 | Named elite cards by difference: Blackwood Weald, and Bile-Belly Troll | 6 | The tell at its fullest names the card at a glance | AT20 |
| AT26 | Named elite cards by difference: Coven Mire-Witch, Scorched Wastes | 6 | Same test as AT25 | AT20 |
| AT27 | Named elite cards by difference: Frostpeak Pass, Dread Champion | 6 | Same test as AT25 | AT20 |
| AT28 | Named elite cards by difference: Brimstone Warlock, Gloaming Glade | 7 | Same test as AT25 | AT20, EN32 |
| AT29 | Named elite cards by difference: Dawnreach Terrace | 4 | Same test as AT25 | AT20, EN38 |
| AT84 | Keep bosses, entry, rest, opening, flinch and death, part one, full (LR92) | 3 | Same body in every moment; the opening reads as safe to hit; the death ends with nothing left that looks alive | `EN4`, AT1 |
| AT85 | Keep bosses, entry, rest, opening, flinch and death, part two, full (LR92) | 3 | Same test as AT84 | `EN5`, AT1 |
| AT86 | Keep giants, entry, rest, opening, flinch and death, full (LR92) | 3 | Same test as AT84, at 2.5x | `EN3`, AT1 |
| AT87 | Castellan Vane, march and defeat, full (LR92); his two phase-break sets are on AT1 and AT18 | 2 | Same body in every moment; the march halberd stays harmless; the defeat ends on the armour still in the dust, as the card says | `EN6` take 2, AT18 |
| EN44 | Blackwood Weald bosses without a picture, part A: Briar Huntmistress, Rotcap Sporemother, Hollowmoon Owl | 3 | Each reads as its own design at 2.5x on its land; its role's marks fit the design | its land's `EN` sheets |
| EN45 | Blackwood Weald bosses without a picture, part B: Wolfmother Thane, Reliquary Hart | 2 | Each reads as its own design at 2.5x on its land; its role's marks fit the design | its land's `EN` sheets |
| EN46 | Blackwood Weald giants: Giant Briar Thrall, Giant Dire Wolf, Giant Barkskin Treant | 3 | The 2.5x giant still reads as the regular the player already knows | its land's regular sheet |
| EN47 | Blighted Mire bosses without a picture, part A: Drowned Colossus, Marsh-Gas Ferryman, Bloodfen Mosquito Queen | 3 | Each reads as its own design at 2.5x on its land; its role's marks fit the design | its land's `EN` sheets |
| EN48 | Blighted Mire bosses without a picture, part B: Drowned Bell-Captain, Toadback Smuggler | 2 | Each reads as its own design at 2.5x on its land; its role's marks fit the design | its land's `EN` sheets |
| EN49 | Blighted Mire giants: Giant Bog Drowned, Giant Marsh Leech, Giant Mire Troll | 3 | The 2.5x giant still reads as the regular the player already knows | its land's regular sheet |
| EN50 | Scorched Wastes bosses without a picture, part A: Jackal Sun-Archer, Cinder Dung-Roller, Great Roc | 3 | Each reads as its own design at 2.5x on its land; its role's marks fit the design | its land's `EN` sheets |
| EN51 | Scorched Wastes bosses without a picture, part B: Sand-Khan of the Jackals, Gold-Thief on a Sand Strider | 2 | Each reads as its own design at 2.5x on its land; its role's marks fit the design | its land's `EN` sheets |
| EN52 | Scorched Wastes giants: Giant Sand Skitterer, Giant Jackal Raider, Giant Sandstone Golem | 3 | The 2.5x giant still reads as the regular the player already knows | its land's regular sheet |
| EN53 | Frostpeak Pass bosses without a picture, part A: Avalanche Ettin, Frostbow Draugr, Icebound Mortarman | 3 | Each reads as its own design at 2.5x on its land; its role's marks fit the design | its land's `EN` sheets |
| EN54 | Frostpeak Pass bosses without a picture, part B: Crag Wyvern Matriarch, Draugr Sled-Robber | 2 | Each reads as its own design at 2.5x on its land; its role's marks fit the design | its land's `EN` sheets |
| EN55 | Frostpeak Pass giants: Giant Frost Draugr, Giant Snow Stalker, Giant Glacial Ram | 3 | The 2.5x giant still reads as the regular the player already knows | its land's regular sheet |
| EN56 | Ashen Citadel bosses without a picture, part A: Basalt Behemoth, Ruin Arbalester, Ember Wyrm | 3 | Each reads as its own design at 2.5x on its land; its role's marks fit the design | its land's `EN` sheets |
| EN57 | Ashen Citadel bosses without a picture, part B: Marshal of Ruin, Ashen Tithe-Rider | 2 | Each reads as its own design at 2.5x on its land; its role's marks fit the design | its land's `EN` sheets |
| EN58 | Ashen Citadel giants: Giant Ash Thrall, Giant Hellhound, Giant Iron Juggernaut | 3 | The 2.5x giant still reads as the regular the player already knows | its land's regular sheet |
| AT30 | Blackwood Weald boss signatures, part A | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT31 | Blackwood Weald boss signatures, part B | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT32 | Blackwood Weald giant moves | 2 | The giant move is told apart from the inherited move | its giant bodies |
| AT33 | Blighted Mire boss signatures, part A | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT34 | Blighted Mire boss signatures, part B | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT35 | Blighted Mire giant moves | 3 | The giant move is told apart from the inherited move | its giant bodies |
| AT36 | Scorched Wastes boss signatures, part A | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT37 | Scorched Wastes boss signatures, part B | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT38 | Scorched Wastes giant moves | 3 | The giant move is told apart from the inherited move | its giant bodies |
| AT39 | Frostpeak Pass boss signatures, part A | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT40 | Frostpeak Pass boss signatures, part B | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT41 | Frostpeak Pass giant moves | 3 | The giant move is told apart from the inherited move | its giant bodies |
| AT42 | Ashen Citadel boss signatures, part A | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT43 | Ashen Citadel boss signatures, part B | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT44 | Ashen Citadel giant moves | 3 | The giant move is told apart from the inherited move | its giant bodies |
| AT45 | Gloaming Glade boss signatures, part A | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT46 | Gloaming Glade boss signatures, part B | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT47 | Gloaming Glade giant moves | 4 | The giant move is told apart from the inherited move | its giant bodies |
| AT48 | Dawnreach Terrace boss signatures, part A | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT49 | Dawnreach Terrace boss signatures, part B | 3 | The signature is told apart from the role's plain card at a glance | its bodies |
| AT50 | Dawnreach Terrace giant moves | 3 | The giant move is told apart from the inherited move | its giant bodies |
| PR12 | Arena walls of lands 1 to 6 (`game-plan/ENEMIES-bosses.md` section 1; lead ruling LR92), each standing on its land floor in the form of the Arena ring (`FX9-1`) | 6 | Reads as the ring wall on its floor, harmless, never the danger colour | `FX9`, `PR9`, `LA1` to `LA6` |
| PR13 | Blackwood Weald signature props and marks (`game-plan/boss-cards/LA2-blackwood-weald.md`, row `Black thorn hedge and shared marks`; LR92) | 3 | Each reads as a prop or a harmless mark at game size on its own land floor; no prop uses the danger colour; a mark that warns of damage keeps its `FX6` or `FX8` form | its bodies, `LA2` |
| PR14 | Blighted Mire signature props and marks (`game-plan/boss-cards/LA3-blighted-mire.md`, row `Rotten pilings and shared marks`; LR92) | 4 | Each reads as a prop or a harmless mark at game size on its own land floor; no prop uses the danger colour; a mark that warns of damage keeps its `FX6` or `FX8` form | its bodies, `LA3` |
| PR15 | Scorched Wastes signature props and marks (`game-plan/boss-cards/LA4-scorched-wastes.md`, rows `LA4 arena wall and shared props` and `Jackal Sun-Archer`; LR92) | 5 | Each reads as a prop or a harmless mark at game size on its own land floor; no prop uses the danger colour; a mark that warns of damage keeps its `FX6` or `FX8` form | its bodies, `LA4` |
| PR16 | Frostpeak Pass signature props and marks (`game-plan/boss-cards/LA5-frostpeak-pass.md`, row `LA5 signature props and mark variants`; LR92) | 5 | Each reads as a prop or a harmless mark at game size on its own land floor; no prop uses the danger colour; a mark that warns of damage keeps its `FX6` or `FX8` form | its bodies, `LA5` |
| PR17 | Ashen Citadel signature props and marks (`game-plan/boss-cards/LA6-ashen-citadel.md`, row `LA6 signature props and mark variants`; LR92) | 6 | Each reads as a prop or a harmless mark at game size on its own land floor; no prop uses the danger colour; a mark that warns of damage keeps its `FX6` or `FX8` form | its bodies, `LA6` |
| PR18 | Gloaming Glade signature props and marks, part A (`game-plan/boss-cards/LA7-gloaming-glade.md`, row `Props and marks`; LR92) | 6 | Each reads as a prop or a harmless mark at game size on its own land floor; no prop uses the danger colour; a mark that warns of damage keeps its `FX6` or `FX8` form | its bodies, `LA7`, `PR7` |
| PR19 | Gloaming Glade signature props and marks, part B (same row, and the stretched shadow from row `Signature poses`; LR92) | 4 | Each reads as a prop or a harmless mark at game size on its own land floor; no prop uses the danger colour; a mark that warns of damage keeps its `FX6` or `FX8` form | its bodies, `LA7`, `PR7` |
| PR20 | Dawnreach Terrace signature props and marks, part A (`game-plan/boss-cards/LA8-dawnreach-terrace.md`, row `Props and marks`; LR92) | 6 | Each reads as a prop or a harmless mark at game size on its own land floor; no prop uses the danger colour; a mark that warns of damage keeps its `FX6` or `FX8` form | its bodies, `LA8`, `PR8` |
| PR21 | Dawnreach Terrace signature props and marks, part B (same row; LR92) | 6 | Each reads as a prop or a harmless mark at game size on its own land floor; no prop uses the danger colour; a mark that warns of damage keeps its `FX6` or `FX8` form | its bodies, `LA8`, `PR8` |
| EN59 | The Horned Warden: phases II and III, beside the drawn phase I (`EN22-4`) | 2 | Each phase looks different; the body stays one body at 3x | `EN22-4` |
| EN60 | The Drowned Baron: phases II and III, beside the drawn phase I (`EN23-4`) | 2 | Each phase looks different; the body stays one body at 3x | `EN23-4` |
| EN61 | Pharaoh of Dust: phases II and III, beside the drawn phase I (`EN24-4`) | 2 | Each phase looks different; the body stays one body at 3x | `EN24-4` |
| EN62 | The Winter Sovereign: phases II and III, beside the drawn phase I (`EN25-4`) | 2 | Each phase looks different; the body stays one body at 3x | `EN25-4` |
| EN63 | The Ashen Monarch: phases II and III, beside the drawn phase I (`EN26-4` take 2) | 2 | Each phase looks different; the body stays one body at 3x | `EN26-4` take 2 |
| AT51 | The Horned Warden strips, part 1 of 2 | 4 | The card is named from its tell at a glance; phase changes show what is shed | `EN22-4`, EN59-1 |
| AT52 | The Horned Warden strips, part 2 of 2 | 4 | The card is named from its tell at a glance; phase changes show what is shed | `EN22-4`, EN59-1 |
| AT53 | The Drowned Baron strips, part 1 of 2 | 4 | The card is named from its tell at a glance; phase changes show what is shed | `EN23-4`, EN60-1 |
| AT54 | The Drowned Baron strips, part 2 of 2 | 4 | The card is named from its tell at a glance; phase changes show what is shed | `EN23-4`, EN60-1 |
| AT55 | Pharaoh of Dust strips, part 1 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | `EN24-4`, EN61-1 |
| AT56 | Pharaoh of Dust strips, part 2 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | `EN24-4`, EN61-1 |
| AT57 | Pharaoh of Dust strips, part 3 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | `EN24-4`, EN61-1 |
| AT58 | The Winter Sovereign strips, part 1 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | `EN25-4`, EN62-1 |
| AT59 | The Winter Sovereign strips, part 2 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | `EN25-4`, EN62-1 |
| AT60 | The Winter Sovereign strips, part 3 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | `EN25-4`, EN62-1 |
| AT61 | The Ashen Monarch strips, part 1 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | `EN26-4` take 2, EN63-1 |
| AT62 | The Ashen Monarch strips, part 2 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | `EN26-4` take 2, EN63-1 |
| AT63 | The Ashen Monarch strips, part 3 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | `EN26-4` take 2, EN63-1 |
| AT64 | The Gloaming Queen strips, part 1 of 3 | 4 | The card is named from its tell at a glance; phase changes show what is shed | EN35-1 |
| AT65 | The Gloaming Queen strips, part 2 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | EN35-1 |
| AT66 | The Gloaming Queen strips, part 3 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | EN35-1 |
| AT67 | The Dawn Archon strips, part 1 of 3 | 4 | The card is named from its tell at a glance; phase changes show what is shed | EN41-1 |
| AT68 | The Dawn Archon strips, part 2 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | EN41-1 |
| AT69 | The Dawn Archon strips, part 3 of 3 | 3 | The card is named from its tell at a glance; phase changes show what is shed | EN41-1 |
| AT88 | Lord defeats, part one: the Horned Warden, the Drowned Baron, Pharaoh of Dust, the Winter Sovereign (LR92) | 4 | Each of the six keys the lords file names is seen, named by a reviewer from the strip alone; the body stays one body | the lords' phase III looks |
| AT89 | Lord defeats, part two: the Ashen Monarch, the Gloaming Queen, the Dawn Archon (LR92) | 3 | Same test as AT88 | the lords' phase III looks |
| EN64 | Blackwood Weald stronger forms, part A: Hollow Sentinel, Briar Huntmistress, Rotcap Sporemother | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN65 | Blackwood Weald stronger forms, part B: Hollowmoon Owl, Wolfmother Thane, Reliquary Hart | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN66 | Blighted Mire stronger forms, part A: Drowned Colossus, Fen Hydra-Spawn, Marsh-Gas Ferryman | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN67 | Blighted Mire stronger forms, part B: Bloodfen Mosquito Queen, Drowned Bell-Captain, Toadback Smuggler | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN68 | Scorched Wastes stronger forms, part A: Giant Dune Scorpion, Jackal Sun-Archer, Cinder Dung-Roller | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN69 | Scorched Wastes stronger forms, part B: Great Roc, Sand-Khan of the Jackals, Gold-Thief on a Sand Strider | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN70 | Frostpeak Pass stronger forms, part A: Avalanche Ettin, Frostbow Draugr, Icebound Mortarman | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN71 | Frostpeak Pass stronger forms, part B: Crag Wyvern Matriarch, Mammoth Bull, Draugr Sled-Robber | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN72 | Ashen Citadel stronger forms, part A: Basalt Behemoth, Ruin Arbalester, Twin Forge-Wardens | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN73 | Ashen Citadel stronger forms, part B: Ember Wyrm, Marshal of Ruin, Ashen Tithe-Rider | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN74 | Gloaming Glade stronger forms, part A: Briar Boggart, Lantern Courtier, Spore Duchess | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN75 | Gloaming Glade stronger forms, part B: Death's-Head Moth, Hollow Herald, Gilded Hob-King | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN76 | Dawnreach Terrace stronger forms, part A: Colossus of the Gate, Arbiter of Rays, Thurifer | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| EN77 | Dawnreach Terrace stronger forms, part B: Seraph of the Long Watch, Hierarch of the Host, Treasury Chariot | 3 | One visible change each, readable at boss size, beside its plain form (placed by code) | its plain bosses |
| AT70 | Blackwood Weald stronger-form attacks, part A | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT71 | Blackwood Weald stronger-form attacks, part B | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT72 | Blighted Mire stronger-form attacks, part A | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT73 | Blighted Mire stronger-form attacks, part B | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT74 | Scorched Wastes stronger-form attacks, part A | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT75 | Scorched Wastes stronger-form attacks, part B | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT76 | Frostpeak Pass stronger-form attacks, part A | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT77 | Frostpeak Pass stronger-form attacks, part B | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT78 | Ashen Citadel stronger-form attacks, part A | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT79 | Ashen Citadel stronger-form attacks, part B | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT80 | Gloaming Glade stronger-form attacks, part A | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT81 | Gloaming Glade stronger-form attacks, part B | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT82 | Dawnreach Terrace stronger-form attacks, part A | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| AT83 | Dawnreach Terrace stronger-form attacks, part B | 3 | Shows what the stronger form changes in the attack | its stronger forms |
| EN78 | Blackwood Weald tougher regulars, part A (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN79 | Blackwood Weald tougher regulars, part B (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN80 | Blighted Mire tougher regulars, part A (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN81 | Blighted Mire tougher regulars, part B (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN82 | Scorched Wastes tougher regulars, part A (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN83 | Scorched Wastes tougher regulars, part B (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN84 | Frostpeak Pass tougher regulars, part A (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN85 | Frostpeak Pass tougher regulars, part B (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN86 | Ashen Citadel tougher regulars, part A (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN87 | Ashen Citadel tougher regulars, part B (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN88 | Gloaming Glade tougher regulars, part A (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN89 | Gloaming Glade tougher regulars, part B (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN90 | Dawnreach Terrace tougher regulars, part A (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN91 | Dawnreach Terrace tougher regulars, part B (met from level 6) | 5 | Each is told apart from its first form at phone size (check by code) | its first forms |
| EN92 | Named elites in veteran trim (from level 6), part A | 6 | The one readable added part shows; the trim is never the danger colour | their elite tiles |
| EN93 | Named elites in veteran trim (from level 6), part B | 6 | The one readable added part shows; the trim is never the danger colour | their elite tiles |
| EN94 | Named elites in veteran trim (from level 6), part C | 4 | The one readable added part shows; the trim is never the danger colour | their elite tiles |
| AT90 | Veteran elites' added attack beats, part A (LR92) | 6 | The added beat is told apart from the plain card at a glance | EN92, its elite card strips |
| AT91 | Veteran elites' added attack beats, part B (LR92) | 6 | The added beat is told apart from the plain card at a glance | EN93, its elite card strips |
| AT92 | Veteran elites' added attack beats, part C (LR92) | 4 | The added beat is told apart from the plain card at a glance | EN94, its elite card strips |

MEASURED from this table and the tile lists below, by a script that reads the table rows and the moments column of every strip: 216 sheets, 811 tiles and 2545 pictures to draw. A count of what is listed, not a cap. By group:

| Group | Sheets | Tiles | Pictures to draw |
|---|---|---|---|
| Group 1, screens | 36 | 137 | 476 |
| Group 2, Gloaming Glade and Dawnreach Terrace | 20 | 78 | 78 |
| Group 3, the attacks | 40 | 176 | 1102 |
| Group 4, bosses and giants of lands 2 to 6, the signatures, walls and props | 46 | 154 | 330 |
| Group 5, the lords | 26 | 80 | 257 |
| Group 6, the harder versions | 48 | 186 | 302 |

Not in these counts: the game-size checks, the beside-the-plain-form pages and the side-by-side pages, which are made by code; the retakes the reviewer asks for; and the 24 back three-quarter tiles of the lords, which are drawn only if Vane's facing trial `EN42` passes and are counted apart under Group 5 in detail.

### Order

Six groups, in the order his message gives them weight. Work runs in parallel where the inputs allow; the order says what comes first if anything has to wait. Nothing waits on Brandon: a status is not a pause.

1. Screens: `UI47` (the kit swatch) first, because every screen is drawn in it; then `UI49` (size check) and `UI50` (view choice), and he picks a view size; then the run screens `UI19` to `UI31`, `UI52` and `UI53` at the size he picked; the menus `UI32` to `UI46` and `UI48`, and the lords' phase break and level clear `UI51`, in any order (PROPOSAL, a judgment call: a run screen drawn before the pick may have to be drawn again). `UI54` comes after the land-rule strips `AT1` and `AT21` to `AT24` of group 3, because it shows their marks.
2. Gloaming Glade and Dawnreach Terrace: the tests `EN28` and `EN29` first. Then the regulars `EN30`, `EN31`, `EN36`, `EN37`; then the elites and giants `EN32`, `EN38`; then the bosses `EN33`, `EN34`, `EN39`, `EN40`; then the lords `EN35`, `EN41`; the props and walls `PR7` to `PR9` and the ninth mount `MO15` alongside; the finished views `SC7`, `SC8` last.
3. The attacks: the new marks `FX8` and `FX9` first, because every strip after them uses them, and the lords' harmless art `FX10` beside them. Then the pilot `AT1`, with Vane's facing trial `EN42` beside it. The pilot is checked by a fresh reviewer and sent in a status; the rest of the group waits for that check, not for Brandon. Then `EN43` (the four elite bodies the full strips need), then `AT2` to `AT11`, then the Keep fight props `PR10` and `PR11` before `AT12` to `AT15`, which use them, then `AT12` to `AT20`, then the by-difference strips `AT21` to `AT29`, then the Keep's entry, rest, opening, flinch and death strips `AT84` to `AT86` and Vane's march and defeat `AT87`. The Gloaming Glade and Dawnreach Terrace bodies of group 2 come before the strips that use them: `AT6` needs `EN31-2`; `AT23`, `AT24`, `AT28` and `AT29` need `EN30`, `EN31`, `EN32`, `EN36`, `EN37` and `EN38`. `AT9` needs the Giant Barkskin Treant of `EN46-3` from group 4.
4. Bosses and giants: the look sheets `EN44` to `EN58` and the arena walls and signature props `PR12` to `PR21` first, then their strips `AT30` to `AT50`. The land 7 and land 8 strips use the bodies of group 2.
5. The lords: the phase sheets `EN59` to `EN63`, then the lord strips `AT51` to `AT69` and the lord defeats `AT88` and `AT89`. Lords 7 and 8 use `EN35` and `EN41`.
6. The harder versions: stronger forms `EN64` to `EN77` before their strips `AT70` to `AT83`; tougher regulars `EN78` to `EN91` in any order; veteran trim `EN92` to `EN94` before the veteran beats `AT90` to `AT92`.

### Group 1 in detail: the screens

His words: "Then we can regenerate any of these screens that needs to change so we get finalize views of whatever everything is actually going to look like." [finalize views = finalized views] And on the HUD: "on iPhone it's a bit weird that the bosses health bar isn't centered in that open space it's kind of just pushed all the way to the left touching the weapons."

- Sources (STATED): the run screens are `game-plan/SCREENS-run.md`, its `## Redraw list for the reference chat` at the top for the rows, `## Device-shape coverage (LR18)` and `## Painter redraw briefs (ready to paste)`, briefs A to H, for what each picture must change. The menus are `game-plan/SCREENS-menus.md`, its redraw table at the top (final, its author says), and `## Brief for the painter` with its save table (`### Which save each proof uses`) for what each proof shows. The words a screen shows come from `game-plan/GAME-PLAN-text.md` (LR76); the store, mount, Achievement and Bestiary lists from `game-plan/GAME-PLAN-catalogue.md`, the settings, defaults and button legends from `game-plan/GAME-PLAN-settings.md` (LR77). Each sheet below names the drawn code it follows; its brief is the row or the lettered brief with that code in it. Every word a screen carries is copied from those files, not invented; the old sample words in the drawn pictures are not used.
- Kit: `UI17-1` on every screen. Title word `DUSK KNIGHT` in place of `ROUGELITE` everywhere it shows. Read with LR459 of Nov 30, 2026: nothing in this line is superseded; it is the rule already written (LR459 (1)). `UI17-1` stays the kit's look picture, old word and all (LR459 (2)). Wherever a picture painted before the name is shown to Brandon, in a sheet, a status, a page or a packet, its caption says: `Painted before the name. The word ROUGELITE on it is the old placeholder; the game's title is Dusk Knight.` The caption is laid by code beside the picture; the picture is not changed (LR459 (3), a PROPOSAL of Project Planner).
- Devices (PROPOSAL, a judgment call): all four shapes for every screen except the kit swatch and the controller focus ring (no ring on an upright phone, which is touch). The Round 5 scope asks for the computer and the upright phone everywhere, and the iPad and the sideways phone where the screens files say the layout changes; both screens files list every one of these screens as still to draw on the iPad and the sideways phone (LR18), so all four are listed. Sizes (STATED, `game-plan/BALANCE-feel.md` section 1, reference sizes): computer 1920 by 1080, iPad 2048 by 1536, upright phone 1179 by 2556, phone held sideways 2556 by 1179. The HUD pictures he passed are 1672 by 1054 (`UI2-1`, Round 3), 941 by 1764 (`UI18-2`) and 1448 by 1178 (`UI18-1`, both Round 4) (MEASURED from the files). `game-plan/SCREENS-run.md` now holds the same four sizes and puts every run screen at the true play-view scale.
- The play view at its true size (lead notes, round 2): in the HUD pictures he passed, the knight takes about 2.7, 2.7 and 2.5 times more of the screen's width than he will at the recommended view (`view_area_L2` 324). The view is 8.80 L wide drawn against 24.00 L planned on the computer (2.73), 7.70 L against 20.78 L on the iPad (2.70) and 4.83 L against 12.23 L on the upright phone (2.53) (MEASURED from `game-plan/BALANCE-feel.md` section 1: drawn widths 1672, 1448 and 941 px at 190, 188 and 195 px per L; planned widths at 80.0, 98.5 and 96.4 px per L). Every run screen (`UI19` to `UI31` and `UI51` to `UI54`) is drawn at the pixels per L of its shape. In the waves that is 80.0 on the computer, 98.5 on the iPad and 96.4 on both phones, with a crowd as thick as `game-plan/BALANCE.md` gives for the minute the screen shows. Inside a ring it is the eased-out scale of `game-plan/BALANCE-feel.md` section 2 (`### Boss, Lord, and Runner rings across shapes`), on the computer, the iPad, the upright phone and the phone held sideways in that order: 64.0, 81.4, 96.4 and 77.2 in a lord's 8 L ring; 74.2, 98.5, 96.4 and 79.2 in a boss's or a Giant's 6 L ring; 64.0, 78.8, 96.4 and 77.2 in a Runner's 9 L ring. Inside a ring the regulars are cleared (LR33), so only what the fight's card puts there shows. `UI49` checks the sizes and `UI50` puts three view sizes to him (225, 324 and 400 square L, the three options of the feel file).
- Edge warnings (lead ruling LR83, STATED): the chevrons for an attack starting off screen, the marker that shows where a boss, lord or Runner is, and the Runner's gate marks are drawn on every run screen that has them, whatever the settings; only the chest, shrine and elite arrows may be hidden. The Achievements screen shows Rider of Every Beast as counting the mounts ridden, nine in all, the starter horse included (LR84), in the catalogue's words.
- States: where a screen has states that its file names as proofs, they are one strip per shape (the states side by side, joined by code), so a code points at one shape of one screen.
- Duplicate counted once (judgment call): the run overlay `Mount won` in `game-plan/SCREENS-run.md` and the menus' mount reveal are the same moment in the exact rules (Victory, then the reveal on Next), so it is drawn once, on `UI46`.
- What to pass in: the cut-out of the `UI17-1` panel, bar or slot that the screen uses (for colour and material); for a redraw, the drawn picture it follows (for the layout only, with a line saying that its words and numbers are stale and only the file's are used); the `KN1-1` game view cut-out wherever the knight shows; the `MO14-2` cut-out wherever the drake shows; the `MU5` to `MU10` tiles on the Stable; the `LA7` and `LA8` pictures on the world map for the two new regions. Never a whole earlier sheet.
- The test, checkable without taste: every label on the screen is in the file's list for it, spelt as there (checked by a reviewer who reads the picture against the list); no `ROUGELITE` anywhere; on the upright phone HUD the boss bar spans `x = 389` to `927` on the 941 px picture, or the same share of the width at the size used, and clears the slots (MEASURED target in `game-plan/SCREENS-run.md`); on every run screen the knight measures, within a few pixels, the size `game-plan/BALANCE-feel.md` gives for that shape (section 1 in the waves; the ring table of section 2 inside a ring: 110 by 61, 139 by 77, 165 by 91 and 132 by 73 px in a lord's ring); every state its row names is present; no control sits in the lower 40% of an upright phone during a run; prices are the `game-plan/BALANCE.md` numbers the file quotes.

`UI19` (4 tiles, 4 pictures): Run HUD with the lord boss bar (parked `15:00`, phase notches, `Phase 1 of 3`), four device shapes.

- `UI19-1`: Computer, redraw of `UI2-1`.
- `UI19-2`: iPad, redraw of `UI18-1`.
- `UI19-3`: Upright phone, redraw of `UI18-2`, boss bar across the open space.
- `UI19-4`: Phone held sideways, new.
- Scale: the knight is inside Castellan Vane's 8 L ring, so the four tiles are drawn at 64.0, 81.4, 96.4 and 77.2 px per L and the knight measures 110 by 61, 139 by 77, 165 by 91 and 132 by 73 px (`game-plan/BALANCE-feel.md` section 2, the ring table).

`UI20` (4 tiles, 28 pictures): Special boss bars, seven states: lord phase-break hatch (`Guarded`), the plain bar on a Giant (`Giant Battering Rammer`), `Dread {boss}` double band (key `run.boss.dread_name`, `Dread Hollow Sentinel`), Runner escape bar with gate icon, running (`Fox Plunder-Rider`), the escape bar paused while the Runner cannot be hit (LR63), the escape bar reading `Escaping` (key `run.boss.escape`), Twin Forge-Wardens divider (`One health for both`).

- `UI20-1`: Computer: strip of the seven bar states (7 pictures).
- `UI20-2`: iPad: strip of the seven bar states (7 pictures).
- `UI20-3`: Upright phone: strip of the seven bar states (7 pictures).
- `UI20-4`: Phone held sideways: strip of the seven bar states (7 pictures).
- The seven, in order (`game-plan/SCREENS-run.md`, `## Screen 18 (New): Boss bar variants and Live lord overlays (UI51)`, and brief G, item 3): the lord's bar at a phase break, its held fill hatched and `Guarded` under it; the plain bar on `Giant Battering Rammer`; `Dread Hollow Sentinel` with the second iron band; `Fox Plunder-Rider` with the thin escape bar under the health bar, gate icon at its left end, draining; the same bar held still while the Runner cannot be hit (LR63); the same bar reading `Escaping` once the 30 s are spent (LR32); the Twin Forge-Wardens' shared bar with its divider and `One health for both`.
- The paused bar (PROPOSAL): the run screens file says the escape clock visibly pauses and does not fix the look. The painter draws the fill hatched and the gate icon dimmed, so that it is told apart from the running bar without colour.
- Scale: each picture is drawn at the ring scale of its fight (`game-plan/BALANCE-feel.md` section 2): the lord's 8 L ring; the 6 L ring for the Giant, the Dread boss and the Twin Forge-Wardens; the Runner's 9 L ring for the three escape bar states. No boss plate carries a seal (LR57).

`UI21` (4 tiles, 20 pictures): Level-up cards (`LR9`): the hand, Banish and Hold used up, the first hand with a found weapon on loan (`Found`, key `run.card.badge_found`), the fallback-only hand (`Supplies`: `Heal` and `Gold`, tools dimmed, LR24), the Banish confirmation for a carried item (LR38).

- `UI21-1`: Computer: strip of five: a hand with `1 of 3`; Banish and Hold used up; the first hand with the `Found` loan card; the fallback-only hand; the Banish confirmation for a carried item (5 pictures).
- `UI21-2`: iPad: strip of five: a hand with `1 of 3`; Banish and Hold used up; the first hand with the `Found` loan card; the fallback-only hand; the Banish confirmation for a carried item (5 pictures).
- `UI21-3`: Upright phone: strip of five: a hand with `1 of 3`; Banish and Hold used up; the first hand with the `Found` loan card; the fallback-only hand; the Banish confirmation for a carried item (5 pictures).
- `UI21-4`: Phone held sideways: strip of five: a hand with `1 of 3`; Banish and Hold used up; the first hand with the `Found` loan card; the fallback-only hand; the Banish confirmation for a carried item (5 pictures).
- The fallback-only hand (LR24; `game-plan/SCREENS-run.md`, `## Screen 20 (New): Short and fallback-only Level-up hand + Banish carried-item confirm`): two cards, `Heal` and `Gold`, each with the `Supplies` badge, and all four tools dimmed with their counts unchanged.
- The Banish confirmation (LR38): `BANISH?` over the hand, with the carried-item words of key `run.card.banish_carried` filled for Greatsword, and the buttons `Banish` and `Cancel`.

`UI22` (4 tiles, 28 pictures): Chest opening, five moments, with the three Redraw states of moment 5 (LR21): no button when Redraw is not owned, `Redraw (1)`, `Redraw (0)` dimmed.

- `UI22-1`: Computer: strip of seven: moments 1 to 5 with no Redraw button; moment 5 with `Redraw (1)`; moment 5 with `Redraw (0)` dimmed (7 pictures).
- `UI22-2`: iPad: strip of seven: moments 1 to 5 with no Redraw button; moment 5 with `Redraw (1)`; moment 5 with `Redraw (0)` dimmed (7 pictures).
- `UI22-3`: Upright phone: strip of seven: moments 1 to 5 with no Redraw button; moment 5 with `Redraw (1)`; moment 5 with `Redraw (0)` dimmed (7 pictures).
- `UI22-4`: Phone held sideways: strip of seven: moments 1 to 5 with no Redraw button; moment 5 with `Redraw (1)`; moment 5 with `Redraw (0)` dimmed (7 pictures).
- The Redraw states (LR21; key `run.chest.redraw`): a rider who has not bought Redraw sees no button at all, so moments 1 to 5 are drawn without one; the two further pictures are moment 5 for a rider who owns it, with the charge unspent and then spent.

`UI23` (4 tiles, 12 pictures): Chest peaks for one, three and five items.

- `UI23-1`: Computer: strip of three: one, three and five items (3 pictures).
- `UI23-2`: iPad: strip of three: one, three and five items (3 pictures).
- `UI23-3`: Upright phone: strip of three: one, three and five items (3 pictures).
- `UI23-4`: Phone held sideways: strip of three: one, three and five items (3 pictures).

`UI24` (4 tiles, 16 pictures): Evolution, four moments.

- `UI24-1`: Computer: strip of four moments (4 pictures).
- `UI24-2`: iPad: strip of four moments (4 pictures).
- `UI24-3`: Upright phone: strip of four moments (4 pictures).
- `UI24-4`: Phone held sideways: strip of four moments (4 pictures).

`UI25` (4 tiles, 16 pictures): Fusion, four moments.

- `UI25-1`: Computer: strip of four moments (4 pictures).
- `UI25-2`: iPad: strip of four moments (4 pictures).
- `UI25-3`: Upright phone: strip of four moments (4 pictures).
- `UI25-4`: Phone held sideways: strip of four moments (4 pictures).

`UI26` (4 tiles, 12 pictures): Pause with Resume, Settings, Restart and Leave; the Leave prompt: Save and leave, or End the run (LR59); and the separate End the run confirmation (`END THE RUN?`, exact rules G6).

- `UI26-1`: Computer: strip of three: Pause; the Leave prompt; the End the run confirmation (3 pictures).
- `UI26-2`: iPad: strip of three: Pause; the Leave prompt; the End the run confirmation (3 pictures).
- `UI26-3`: Upright phone: strip of three: Pause; the Leave prompt; the End the run confirmation (3 pictures).
- `UI26-4`: Phone held sideways: strip of three: Pause; the Leave prompt; the End the run confirmation (3 pictures).
- The End the run confirmation (exact rules G6: End the run and Restart each need a separate, explicit confirmation): title `END THE RUN?` (key `run.pause.end_title`), the body of key `run.pause.leave_end_desc` with the gold filled in, and the buttons `End the run` and `Cancel`, with Cancel in focus as it opens. The Restart confirmation is on `UI29`.

`UI27` (4 tiles, 4 pictures): Victory.

- `UI27-1`: Computer.
- `UI27-2`: iPad.
- `UI27-3`: Upright phone.
- `UI27-4`: Phone held sideways.

`UI28` (4 tiles, 12 pictures): Defeat: standard; inside a boss ring, naming the boss with its health bar as it stood; inside a lord ring, with the phase marks (LR68); the background as he picked it (LR75).

- `UI28-1`: Computer: strip of three: standard; in a boss ring; in a lord ring (3 pictures).
- `UI28-2`: iPad: strip of three: standard; in a boss ring; in a lord ring (3 pictures).
- `UI28-3`: Upright phone: strip of three: standard; in a boss ring; in a lord ring (3 pictures).
- `UI28-4`: Phone held sideways: strip of three: standard; in a boss ring; in a lord ring (3 pictures).

`UI29` (4 tiles, 16 pictures): Run overlays, part one: first-run teaching `Hold to ride`, the found-weapon banner as the level opens (key `run.found.banner`), Boss warning with the gems and coins left where they lie (LR62), Restart confirm showing the gold kept (`gold_kept_on_death`).

- `UI29-1`: Computer: strip of the four overlays (4 pictures).
- `UI29-2`: iPad: strip of the four overlays (4 pictures).
- `UI29-3`: Upright phone: strip of the four overlays (4 pictures).
- `UI29-4`: Phone held sideways: strip of the four overlays (4 pictures).

`UI30` (4 tiles, 12 pictures): Run overlays, part two: Revive prompt, the safety window after a revive (LR34), Controller lost.

- `UI30-1`: Computer: strip of three: the Revive prompt; the safety window after a revive; Controller lost (3 pictures).
- `UI30-2`: iPad: strip of three: the Revive prompt; the safety window after a revive; Controller lost (3 pictures).
- `UI30-3`: Upright phone: strip of three: the Revive prompt; the safety window after a revive; Controller lost (3 pictures).
- `UI30-4`: Phone held sideways: strip of three: the Revive prompt; the safety window after a revive; Controller lost (3 pictures).
- The safety window (LR34; `game-plan/SCREENS-run.md`, `## Screen 23 (New): Revive prompt and post-revive safety window`): the fight live again, the knight at the health the revive gives with the golden glow round the mount, enemy shots and marks gone, the regulars pushed back. The Resume panel is a menu screen and is on `UI48`.

`UI31` (3 tiles, 15 pictures): Controller focus ring across the run modals: Level-up, Chest, Pause, Victory, Defeat.

- `UI31-1`: Computer: strip of the five modals (5 pictures).
- `UI31-2`: iPad: strip of the five modals (5 pictures).
- `UI31-3`: Phone held sideways: strip of the five modals (5 pictures).

`UI32` (4 tiles, 16 pictures): Title: `DUSK KNIGHT`, `RIDE` and the small gear: the first Ride, returning with Main only, returning with Resume first and Main, and the first ride starting; Reduce Motion honoured from the first frame.

- `UI32-1`: Computer: strip of four: first Ride; returning with Main; returning with Resume; the first ride starting (4 pictures).
- `UI32-2`: iPad: strip of four: first Ride; returning with Main; returning with Resume; the first ride starting (4 pictures).
- `UI32-3`: Upright phone: strip of four: first Ride; returning with Main; returning with Resume; the first ride starting (4 pictures).
- `UI32-4`: Phone held sideways: strip of four: first Ride; returning with Main; returning with Resume; the first ride starting (4 pictures).

`UI33` (4 tiles, 16 pictures): Main menu, layout B: saved, unsaved and early locked-entry states, and the deferred View victory.

- `UI33-1`: Computer: strip of four: saved; unsaved; early locked entries; View victory (4 pictures).
- `UI33-2`: iPad: strip of four: saved; unsaved; early locked entries; View victory (4 pictures).
- `UI33-3`: Upright phone: strip of four: saved; unsaved; early locked entries; View victory (4 pictures).
- `UI33-4`: Phone held sideways: strip of four: saved; unsaved; early locked entries; View victory (4 pictures).

`UI34` (4 tiles, 28 pictures): Settings and save controls: the Save and About page with Credits and account-only export, the `offscreen_arrows` setting that hides only the chest, shrine and elite arrows (LR83), the import preview (replacement, never merging) and an invalid code, both delete steps, the unsaved-progress banner with Retry, the read-only extra tab with Take over.

- `UI34-1`: Computer: strip of seven: Settings and the Save and About page; import preview; invalid code; delete step one; delete step two; storage banner; extra tab (7 pictures).
- `UI34-2`: iPad: strip of seven: Settings and the Save and About page; import preview; invalid code; delete step one; delete step two; storage banner; extra tab (7 pictures).
- `UI34-3`: Upright phone: strip of seven: Settings and the Save and About page; import preview; invalid code; delete step one; delete step two; storage banner; extra tab (7 pictures).
- `UI34-4`: Phone held sideways: strip of seven: Settings and the Save and About page; import preview; invalid code; delete step one; delete step two; storage banner; extra tab (7 pictures).

`UI35` (4 tiles, 4 pictures): World map, idea A: the realm of eight named lands, fog over what is not open, locks with the previous lord.

- `UI35-1`: Computer, redraw of `UI12-1`.
- `UI35-2`: iPad, new.
- `UI35-3`: Upright phone, new.
- `UI35-4`: Phone held sideways, new.

`UI36` (4 tiles, 16 pictures): Land view and level panel: actual boss names and times, first-clear reward, lock tips, dark found-weapon marks; the best lord bar kept after a defeat in the ring (LR68).

- `UI36-1`: Computer: strip of four: open Level 4; a cleared level; a locked level; Level 10 (4 pictures).
- `UI36-2`: iPad: strip of four: open Level 4; a cleared level; a locked level; Level 10 (4 pictures).
- `UI36-3`: Upright phone: strip of four: open Level 4; a cleared level; a locked level; Level 10 (4 pictures).
- `UI36-4`: Phone held sideways: strip of four: open Level 4; a cleared level; a locked level; Level 10 (4 pictures).

`UI37` (4 tiles, 12 pictures): Upgrades and refund: ten kinds with five ranks, the three one-time purchases.

- `UI37-1`: Computer: strip of three: forge; confirmation; refund (3 pictures).
- `UI37-2`: iPad: strip of three: forge; confirmation; refund (3 pictures).
- `UI37-3`: Upright phone: strip of three: forge; confirmation; refund (3 pictures).
- `UI37-4`: Phone held sideways: strip of three: forge; confirmation; refund (3 pictures).

`UI38` (4 tiles, 8 pictures): Loadout: equipped weapon, four starters, mounts, outfit, and the revealed found weapon with `BUY` apart from the starter tray.

- `UI38-1`: Computer: strip of two: Loadout; the Buy proof (2 pictures).
- `UI38-2`: iPad: strip of two: Loadout; the Buy proof (2 pictures).
- `UI38-3`: Upright phone: strip of two: Loadout; the Buy proof (2 pictures).
- `UI38-4`: Phone held sideways: strip of two: Loadout; the Buy proof (2 pictures).

`UI39` (4 tiles, 4 pictures): Owned-looks Outfitter: owned, equipped and locked looks; returns to Loadout.

- `UI39-1`: Computer.
- `UI39-2`: iPad.
- `UI39-3`: Upright phone.
- `UI39-4`: Phone held sideways.

`UI40` (4 tiles, 24 pictures): Store, layout B: six tabs (LR7), `BUY` with coin, actual lock causes, the revealed found weapon.

- `UI40-1`: Computer: strip of six: one picture per tab (6 pictures).
- `UI40-2`: iPad: strip of six: one picture per tab (6 pictures).
- `UI40-3`: Upright phone: strip of six: one picture per tab (6 pictures).
- `UI40-4`: Phone held sideways: strip of six: one picture per tab (6 pictures).

`UI41` (4 tiles, 4 pictures): Stable: earned mounts with locks and the six mutation previews under their new names; the ninth mount slot unnamed, as a dark shape, until he picks from the six candidates (LR72).

- `UI41-1`: Computer.
- `UI41-2`: iPad.
- `UI41-3`: Upright phone.
- `UI41-4`: Phone held sideways.

`UI42` (4 tiles, 8 pictures): Armoury: four sections with recipes; early save with no found weapon revealed, then a later reveal.

- `UI42-1`: Computer: strip of two: early save; later reveal with recipe detail (2 pictures).
- `UI42-2`: iPad: strip of two: early save; later reveal with recipe detail (2 pictures).
- `UI42-3`: Upright phone: strip of two: early save; later reveal with recipe detail (2 pictures).
- `UI42-4`: Phone held sideways: strip of two: early save; later reveal with recipe detail (2 pictures).

`UI43` (4 tiles, 24 pictures): Bestiary of 176 entries (LR65): grid, entry, land page, land-rule entry, lord entry with three phases, named elite entry.

- `UI43-1`: Computer: strip of six (6 pictures).
- `UI43-2`: iPad: strip of six (6 pictures).
- `UI43-3`: Upright phone: strip of six (6 pictures).
- `UI43-4`: Phone held sideways: strip of six (6 pictures).

`UI44` (4 tiles, 4 pictures): Achievements: exact task, progress and reward.

- `UI44-1`: Computer.
- `UI44-2`: iPad.
- `UI44-3`: Upright phone.
- `UI44-4`: Phone held sideways.

`UI45` (4 tiles, 16 pictures): Prompts: Abandon with Abandon and ride, Buy from Store, Upgrades or Loadout, Refund of ranks and singles, a lock tip naming what opens it.

- `UI45-1`: Computer: strip of the four prompts (4 pictures).
- `UI45-2`: iPad: strip of the four prompts (4 pictures).
- `UI45-3`: Upright phone: strip of the four prompts (4 pictures).
- `UI45-4`: Phone held sideways: strip of the four prompts (4 pictures).

`UI46` (4 tiles, 24 pictures): Win and ending: Mount won with the Giant Boar after Castellan Vane, the fog lifting over the next land; after the Dawn Archon: Mount won with the Gryphon, ending, credits, the fully open map with no fog event.

- `UI46-1`: Computer: strip of six (6 pictures).
- `UI46-2`: iPad: strip of six (6 pictures).
- `UI46-3`: Upright phone: strip of six (6 pictures).
- `UI46-4`: Phone held sideways: strip of six (6 pictures).

`UI47` (1 tiles, 1 pictures): Kit swatch: `UI17-1` materials with the second wallet removed and current card and slot examples.

- `UI47-1`: The swatch, one picture.

`UI48` (4 tiles, 8 pictures): Resume panel: saved land, level, wave clock and the ranked weapon and relic strip; Resume, Abandon and Back; the boss-restart words only in that state.

- `UI48-1`: Computer: strip of two: Resume panel; the boss-restart state (2 pictures).
- `UI48-2`: iPad: strip of two: Resume panel; the boss-restart state (2 pictures).
- `UI48-3`: Upright phone: strip of two: Resume panel; the boss-restart state (2 pictures).
- `UI48-4`: Phone held sideways: strip of two: Resume panel; the boss-restart state (2 pictures).

`UI49` (4 tiles, 4 pictures): Size check (`game-plan/SCREENS-run.md`, row `Size check`): the knight, a Fodder, a Heavy, an elite with its steady gold rim, a boss and a lord at the play view's true size, side by side on Borderland Keep grass.

- `UI49-1`: Computer.
- `UI49-2`: iPad.
- `UI49-3`: Upright phone.
- `UI49-4`: Phone held sideways.

`UI50` (2 tiles, 6 pictures): View choice (`game-plan/SCREENS-run.md`, row `View choice`): one Borderland Keep fight at minute 07:42, about 105 enemies on screen, danger marks live, the `UI17-1` HUD with its one seal top left, at three view sizes (225, 324 and 400 square L), for Brandon to pick.

- `UI50-1`: Computer: strip of three: Close; Recommended; Wide (3 pictures).
- `UI50-2`: Upright phone: strip of three: Close; Recommended; Wide (3 pictures).

`UI51` (3 tiles, 6 pictures): Live lord overlays: the phase break (`Guarded`) and the level clear (`Level clear`), on three shapes (`game-plan/SCREENS-run.md`, row `Live lord overlays`; `game-plan/ENEMIES-lords.md`, `### Live lord overlays (UI51)`; keys `run.boss.phase_break` and `run.boss.stage_clear` in `game-plan/GAME-PLAN-text.md`; lead ruling LR92).

- `UI51-1`: iPad: strip of two: phase break (`Guarded`); level clear (`Level clear`) (2 pictures).
- `UI51-2`: Upright phone: strip of two: phase break (`Guarded`); level clear (`Level clear`) (2 pictures).
- `UI51-3`: Phone held sideways: strip of two: phase break (`Guarded`); level clear (`Level clear`) (2 pictures).

Added by lead ruling LR92, which settles the list that was headed Picture needs no sheet covers yet. His words of Nov 27, about 7:20 PM MT: "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons."

- What it shows, as `game-plan/ENEMIES-lords.md` `### Live lord overlays (UI51)` writes it: the phase break, with the next phase in the badge (`Phase 2 of 3` or `Phase 3 of 3`), the held health fill hatched without hiding either notch, and `Guarded` in the caption under the lord bar; the level clear, at the final lord hit, with all danger art gone, the empty bar frame and notches held, and `Level clear` in the same caption place. The words are the keys `run.boss.phase`, `run.boss.phase_break` and `run.boss.stage_clear` of `game-plan/GAME-PLAN-text.md`. The lords file names upright phone, sideways phone and iPad; the computer follows the iPad by code (PROPOSAL). `game-plan/SCREENS-run.md`, row `Live lord overlays`, owns the exact drawn layout: one strip of two moments per shape, Phase break then Level clear, the caption centred on the lord bar (in the right-of-slots column on the upright phone), and only the top-left level seal (LR57).
- What to pass in: the `UI17-1` panel and seal cut-outs; `UI19` and `UI20` of the same shape for the bar; the `KN1-1` game view cut-out.
- The test, checkable without taste: every word is spelt as its key gives it; a reviewer tells phase break from level clear with the words covered; no part uses the danger colour (by code).

`UI52` (4 tiles, 8 pictures): Evolve or Fuse choice in a chest (`game-plan/SCREENS-run.md`, `## Screen 21 (New): Chest Evolve or Fuse choice screen`; lead ruling LR25): one change ready (`EVOLUTION READY`, Sunderlance) and two ready (`CHOOSE ONE CHANGE`, Sunderlance or Unbroken Charge), each with `Not now`.

- `UI52-1`: Computer: strip of two: one change ready; two changes ready (2 pictures).
- `UI52-2`: iPad: strip of two: one change ready; two changes ready (2 pictures).
- `UI52-3`: Upright phone: strip of two: one change ready; two changes ready (2 pictures).
- `UI52-4`: Phone held sideways: strip of two: one change ready; two changes ready (2 pictures).

Added by the closing check of the run screens: the run screens file gives this screen its own row and no sheet drew it.

- What it shows: one card for each change that is ready, and `Not now` set apart below them (on the upright phone, the fixed button at the bottom). Each card says what it uses, what it gives, what it does to the mount and what it closes for this run (LR25; exact rules D4), in the keys `run.chest.choice_*`.
- One change ready: the heading `EVOLUTION READY`; the card `Sunderlance` with the badge `Evolution`, `Uses Knight's Lance at rank 5. Gilded Spurs stays.` and `Your mount gains Radiant Glory.`; `Not now` with its helper line `Take ranks instead. The change stays ready for a later chest.`
- Two changes ready: the heading `CHOOSE ONE CHANGE`; the Sunderlance card as above, with `Knight's Lance can no longer be fused this run.` added; the card `Unbroken Charge` with the badge `Fusion`, `Uses Knight's Lance and Iron Bulwark. One weapon slot is freed.`, `Your mount gains Radiant Glory and a second stage 3.` and `Knight's Lance can no longer evolve this run.`; `Not now` as above.
- The test, checkable without taste: every word is in the file's list for the screen, spelt as there; a reviewer finds `Not now` apart from the cards with the words covered; no card is cut off on any shape.

`UI53` (4 tiles, 12 pictures): First-run teaching, the later three moments (`game-plan/SCREENS-run.md`, `## Screen 15 (New): First-run teaching captions`): the first hand with the tools line, the first chest, the first boss warning.

- `UI53-1`: Computer: strip of three: the first hand; the first chest; the first boss warning (3 pictures).
- `UI53-2`: iPad: strip of three: the first hand; the first chest; the first boss warning (3 pictures).
- `UI53-3`: Upright phone: strip of three: the first hand; the first chest; the first boss warning (3 pictures).
- `UI53-4`: Phone held sideways: strip of three: the first hand; the first chest; the first boss warning (3 pictures).

Added by the closing check of the run screens. `Hold to ride`, the first of the four captions, is on `UI29`.

- The words, each from its key in `game-plan/GAME-PLAN-text.md`: on the first hand, `Choose a weapon or relic` and under it `Reroll, Banish, Hold and Skip are below. Each can be used once a run.` (`run.teach.first_card`, `run.teach.first_card_tools`); on the first chest, `Skip the show any time. The reward is the same. Press Collect to take it.` (`run.teach.first_chest`); on the first boss warning, `A boss is coming. Red marks show where and when it will strike.` (`run.teach.first_boss`).
- Where each sits: as the run screens file places it for each shape; a caption never takes the focus and never covers the knight, a danger mark, the boss bar, a card or a button (exact rules I2).
- The test, checkable without taste: each caption is spelt as its key; nothing in the list above is covered (checked by a reviewer against the same screen without the caption: `UI21`, `UI22`, `UI29`).

`UI54` (4 tiles, 28 pictures): Each land's rule at its first meeting, lands 2 to 8 (`game-plan/SCREENS-run.md`, `## Screen 19 (New): Lands 2 to 8 land-rule ground marks and first-meeting captions`): the rule's mark on its own land's ground with its caption (keys `run.hud.land_rule_la2` to `run.hud.land_rule_la8` in `game-plan/GAME-PLAN-text.md`).

- `UI54-1`: Computer: strip of seven, lands 2 to 8 (7 pictures).
- `UI54-2`: iPad: strip of seven, lands 2 to 8 (7 pictures).
- `UI54-3`: Upright phone: strip of seven, lands 2 to 8 (7 pictures).
- `UI54-4`: Phone held sideways: strip of seven, lands 2 to 8 (7 pictures).

Added by the closing check of the run screens: the run screens file gives the land rules their own row, on all four shapes.

Read with LR474 and LR467 of Nov 30, 2026: for Fae Glamour, `the rule's mark on the ground` in the first line below is superseded where the carrier is a regular. The picture shows the beat after the carrier's 0.22 s physical step: the copy body is gone and the real hound, on its own shadow at its new feet, is in the first key of its full 0.72 s wind-up. A regular carrier has no ground lane (LR467 (1) point 3); an elite, giant or named carrier shows its mark from this beat and never before the step. A frame with the copy still standing is the wrong beat (LR314). Step, timing and caption are unchanged (LR474 (1), a PROPOSAL of Project Planner). Of the other six, two change: Briar Snags, where the carrier's Hook shows no cone and the slow patch keeps its neutral circle (LR467 (1) points 3 and 5; LR474 (3)), and Geometric Formation, where the Cantor's bolt shows no line before release while the file's bracket and the Lancer's lane stay (LR467 (1) points 4, 5 and 2). Lingering Bile and Cinder Fall keep their rings, Sand Ridges its bracket and Shatter Shards their three thin lines (LR467 (1) points 2 and 5; LR467 (4)). Crowd scenes and run screens show marks only as LR467 (1) allows (LR467 (7)). No line below is edited by hand; the lines stand as Round 5 wrote them.

- The seven, in order: Briar Snags in Blackwood Weald, Lingering Bile in Blighted Mire, Sand Ridges in Scorched Wastes, Shatter Shards in Frostpeak Pass, Cinder Fall in Ashen Citadel, Fae Glamour in Gloaming Glade, Geometric Formation in Dawnreach Terrace. Each picture is a moment of an ordinary wave, at the wave scale, with the crowd of its minute: the rule's mark on the ground as its attack strip draws it (`AT1`, `AT21` to `AT24`), on a carrier body of that land, and the caption in the place the run screens file gives (under the clock on the computer, the iPad and the phone held sideways; under the slots on the upright phone).
- The captions: the seven keys `run.hud.land_rule_la2` to `run.hud.land_rule_la8`, word for word; each shows once, for `land_rule_caption_s`.
- What to pass in: the ground of that land (`LA2` to `LA8`), the mark cut out of its attack strip, the carrier's body tile, the `UI17-1` cut-outs and the `KN1-1` game view cut-out.
- The test, checkable without taste: each caption is spelt as its key; the mark matches its strip (a reviewer puts the two side by side); the caption covers neither the knight, the mark nor the top of the HUD.

### Group 2 in detail: Gloaming Glade and Dawnreach Terrace

The sheet titles of rounds already run are records and are not edited: the eight old names that stand in them, in this group and in the tables above (Dawnreach Terrace among them), are the names LR110 changed on Nov 29, 2026, listed under `### Names that changed`.

His words: "can we do LA7 and LA8? of course we would have to make some new enemies/bosse for those areas" [bosse = bosses]

- Sources (STATED): looks and names in `game-plan/ENEMIES-rosters.md` (each regular and elite under `#### <number>. <name>`, the look on its `- Look` line, the giants on the land's `Early giant bosses` line); elites in `game-plan/ENEMIES-elites.md` (`### 13.` to `### 16.`, which carry painter briefs); bosses and giants in `game-plan/boss-cards/LA7-gloaming-glade.md` and `game-plan/boss-cards/LA8-dawnreach-terrace.md`, each under its own `## <name> (<role>)` heading, with the stronger forms in the same cards (they and `game-plan/ENEMIES-bosses.md` sections 4.7 and 4.8 name the same bosses); lords in `game-plan/ENEMIES-lords.md` `## Gloaming Glade: The Gloaming Queen` and `## Dawnreach Terrace: The Dawn Archon`; themes in the Round 5 spine.
- The test first (`EN28`, `EN29`): the twelve roster bodies of a land drawn as rough figures from their written looks at game size on the land's own floor, six to a view so no view has more than six subjects, first as outlines and then in colour. Pale on pale is the risk on `LA8`; glow on glow on `LA7`. A body that a reviewer cannot find and name at game size has its design changed before its sheet is drawn.
- Sheets follow the pattern of land 1: two sheets of five regulars, one sheet of the two named elites and three giants, two sheets of three bosses, the lord in three phases, props, arena wall, one finished view. Never more than six subjects on a sheet, four for a large boss.
- The ninth mount (`MO15`): lead ruling LR72 names six candidates on one sheet, working names: White Hart, Moon Hare, Glade Strider (a tall running bird), Thorn Beetle (a great stag beetle), Dusk Unicorn, Gloam Fox (STATED). Each carries `KN1` at the game angle. The test (LR72): each reads apart from his eight mounts as a dark shape at game size, and each has feet, head, hide and back for the six mutation lines. The mount stays the ninth mount until Brandon picks; no mutations on it until then.
- Colour: the enemy danger colour is reserved. No body, prop, wall or mount uses it or a pink or magenta near it. The roster looks already steer away from it (the file gives the Redcap a dark brown-rust cap, never bright red).
- What to pass in: for each subject, its written look and nothing drawn except the land picture (`LA7` or `LA8`, for floor and light) and, for size, the `EN1-1` cut-out (1x) and the `EN3-3` cut-out (2.5x). For the lord, the land's bosses sheet cut-outs for scale only. For `SC7` and `SC8`, the cut-outs of the picked subjects, the `KN1-1` game view and the `UI17-1` HUD parts, as `SC1` was made.
- The test, checkable without taste: every part named in a body's look line is in the picture (a reviewer ticks the list); heights in the ratio 1x, 1.8x, 2.5x, 3x within a tenth, measured by code against `EN1-1`; no pixel of a body within the reserved colour range (by code, as Round 4 checked `MO14`); the three phases of a lord each change the outline, not only colour.

`EN28` (4 tiles, 4 pictures): Gloaming Glade test: the twelve roster bodies (ten regulars, two named elites) at game size on `LA7` teal moss.

- `EN28-1`: Outlines only, regulars 1 to 6 at game size.
- `EN28-2`: Outlines only, regulars 7 to 10 and the two named elites.
- `EN28-3`: In colour, regulars 1 to 6.
- `EN28-4`: In colour, regulars 7 to 10 and the two named elites.

`EN29` (4 tiles, 4 pictures): Dawnreach Terrace test: the twelve roster bodies at game size on `LA8` blue-grey paving.

- `EN29-1`: Outlines only, regulars 1 to 6 at game size.
- `EN29-2`: Outlines only, regulars 7 to 10 and the two named elites.
- `EN29-3`: In colour, regulars 1 to 6.
- `EN29-4`: In colour, regulars 7 to 10 and the two named elites.

`EN30` (5 tiles, 5 pictures): Gloaming Glade regulars 1 to 5: Redcap Cutthroat, Gloam Hound, Blackthorn Knight, Will-o'-Wisp, Cap-Blight Toadstool.

- `EN30-1`: Redcap Cutthroat.
- `EN30-2`: Gloam Hound.
- `EN30-3`: Blackthorn Knight.
- `EN30-4`: Will-o'-Wisp.
- `EN30-5`: Cap-Blight Toadstool.

`EN31` (5 tiles, 5 pictures): Gloaming Glade regulars 6 to 10: Glamour Changeling, Ring-Weaver, Gloom Piper, Dusk Moth, Gilded Hob.

- `EN31-1`: Glamour Changeling.
- `EN31-2`: Ring-Weaver.
- `EN31-3`: Gloom Piper.
- `EN31-4`: Dusk Moth.
- `EN31-5`: Gilded Hob.

`EN32` (5 tiles, 5 pictures): Gloaming Glade named elites and giants: Huntsman of the Glade, Lady of the Ring, Giant Redcap Cutthroat, Giant Gloam Hound, Giant Blackthorn Knight.

- `EN32-1`: Huntsman of the Glade.
- `EN32-2`: Lady of the Ring.
- `EN32-3`: Giant Redcap Cutthroat.
- `EN32-4`: Giant Gloam Hound.
- `EN32-5`: Giant Blackthorn Knight.

`EN33` (3 tiles, 3 pictures): Gloaming Glade bosses A: Briar Boggart, Lantern Courtier, Spore Duchess.

- `EN33-1`: Briar Boggart.
- `EN33-2`: Lantern Courtier.
- `EN33-3`: Spore Duchess.

`EN34` (3 tiles, 3 pictures): Gloaming Glade bosses B: Death's-Head Moth, Hollow Herald, Gilded Hob-King.

- `EN34-1`: Death's-Head Moth.
- `EN34-2`: Hollow Herald.
- `EN34-3`: Gilded Hob-King.

`EN35` (3 tiles, 3 pictures): The Gloaming Queen in her three phases.

- `EN35-1`: Phase I.
- `EN35-2`: Phase II.
- `EN35-3`: Phase III.

`PR7` (6 tiles, 6 pictures): Gloaming Glade props and decals, taken from the `LA7` picture.

- `PR7-1`: Spiral-carved standing stone.
- `PR7-2`: Glowing toadstool cluster.
- `PR7-3`: Vine arch.
- `PR7-4`: Lily pool edge.
- `PR7-5`: Silver-barked root.
- `PR7-6`: Bluebell and moss decals.

`EN36` (5 tiles, 5 pictures): Dawnreach Terrace regulars 1 to 5: Marble Acolyte, Sun-Wheel, Marble Praetor, Choir Cantor, Votive Censer.

- `EN36-1`: Marble Acolyte.
- `EN36-2`: Sun-Wheel.
- `EN36-3`: Marble Praetor.
- `EN36-4`: Choir Cantor.
- `EN36-5`: Votive Censer.

`EN37` (5 tiles, 5 pictures): Dawnreach Terrace regulars 6 to 10: Dawn Lancer, Shattered Idol, Gate Prelate, Standard of Dawn, Winged Sentinel.

- `EN37-1`: Dawn Lancer.
- `EN37-2`: Shattered Idol.
- `EN37-3`: Gate Prelate.
- `EN37-4`: Standard of Dawn.
- `EN37-5`: Winged Sentinel.

`EN38` (5 tiles, 5 pictures): Dawnreach Terrace named elites and giants: Judicator of the Gate, Seraph of the Choir, Giant Marble Acolyte, Giant Sun-Wheel, Giant Dawn Lancer.

- `EN38-1`: Judicator of the Gate.
- `EN38-2`: Seraph of the Choir.
- `EN38-3`: Giant Marble Acolyte.
- `EN38-4`: Giant Sun-Wheel.
- `EN38-5`: Giant Dawn Lancer.

`EN39` (3 tiles, 3 pictures): Dawnreach Terrace bosses A: Colossus of the Gate, Arbiter of Rays, Thurifer.

- `EN39-1`: Colossus of the Gate.
- `EN39-2`: Arbiter of Rays.
- `EN39-3`: Thurifer.

`EN40` (3 tiles, 3 pictures): Dawnreach Terrace bosses B: Seraph of the Long Watch, Hierarch of the Host, Treasury Chariot.

- `EN40-1`: Seraph of the Long Watch.
- `EN40-2`: Hierarch of the Host.
- `EN40-3`: Treasury Chariot.

`EN41` (3 tiles, 3 pictures): The Dawn Archon in its three phases.

- `EN41-1`: Phase I.
- `EN41-2`: Phase II.
- `EN41-3`: Phase III.

`PR8` (6 tiles, 6 pictures): Dawnreach Terrace props and decals, taken from the `LA8` picture.

- `PR8-1`: Colonnade column.
- `PR8-2`: Balustrade over cloud.
- `PR8-3`: Gold-leaved birch.
- `PR8-4`: Azure pool edge.
- `PR8-5`: Broken marble block.
- `PR8-6`: Gold inlay decals.

`PR9` (2 tiles, 2 pictures): Arena walls of the two new lands.

- `PR9-1`: Gloaming Glade: a fairy ring of glowing toadstools and bluebells.
- `PR9-2`: Dawnreach Terrace: the gold floor inlay lifting into a ring of thin light.

`MO15` (6 tiles, 6 pictures): The ninth mount: six candidates for the mount the Gloaming Queen gives (LR72, working names), each carrying the `KN1` knight at the game angle.

- `MO15-1`: White Hart.
- `MO15-2`: Moon Hare.
- `MO15-3`: Glade Strider, a tall running bird.
- `MO15-4`: Thorn Beetle, a great stag beetle.
- `MO15-5`: Dusk Unicorn.
- `MO15-6`: Gloam Fox.

`SC7` (1 tiles, 1 pictures): Finished game view of Gloaming Glade.

- `SC7-1`: One view.

`SC8` (1 tiles, 1 pictures): Finished game view of Dawnreach Terrace.

- `SC8-1`: One view.

### Group 3 in detail: what the attacks look like

His words: "we have yet to find what all the enemy attacks are going to look like that should definitely be planned for" [yet to find = yet to define] and "especially the animation side on what their attacks are gonna look like that way we can go ahead and have all those defined and our agent isn't just guessing".

Read with LR467 and LR473 of Nov 30, 2026 (LR467, on Brandon's words of Nov 30, 2026): the Mark column of the tables below is superseded for the regular enemies' close strikes and shots, and with it every line of this group that puts a mark under such a strip: the group's first line, and test (3) of the five pilot tests, which for them reads that no ground mark is painted (LR467 (7)). A regular enemy's close strike has no ground mark: Hook, Shield Shove, Shell Snap, Back Kick, Cut-in. A regular enemy's shot has no ground mark before release: Single Bolt, Acid Glob, the LA8 Cantor's cardinal bolt (LR467 (1) points 3 and 4). For these the wind-up is the warning (LR467 (2)), and only the paint changes: tell length, hit shape, damage class and the frames to draw stand (LR467 (3)). A panel, strip or scene that shows one of these cards used by a regular carries no ground mark, and its caption says in words `no ground mark in the game`. A panel already made that shows a mark on one of them is repainted without it before Brandon sees it again (LR467 (7)). The mark families themselves (cone, lane, box, bolt line) are still needed as references, shown on an elite, a giant, a boss or a lord (LR473). Every attack of an elite (scheduled or named), a giant, a boss or a lord keeps the mark its card names (LR467 (1) point 1). Where a row reads `the parent mark`, the parent has a mark only where LR467 (1) gives one (LR467 (8)). The Shatter Shards keep their three thin lines (LR467 (4)), and the pool of Acid Glob keeps its ring (LR467 (1) point 2). On `AT1-3` only the cone goes; the amber roots are a harmless cue and stay (LR474 (3)). A tougher regular is a regular (LR474 (5)). That Cut-in has no mark and that the Shatter Shards keep their lines (LR467 (4)), LR473 and LR474 are a PROPOSAL of Project Planner. How the marks that stay are painted is in the note under `Rules of the round` in section 11. No row below is edited by hand; the tables stand as Round 5 wrote them.

- Land 1 in full, later lands by difference (scope decision 4). Every strip is a row of the key poses its card lists, the body the same body in every moment, the camera and ground still, the mark on the ground under the body at the fill its moment has, seen from above at game view on the land's own floor. A strip of more than five moments is set in two rows, the tell above and the strike and recovery below.
- How the moments were counted (PROPOSAL, a judgment call): each distinct key pose the card lists counts once, in tell, strike and recovery. A held beat that the card writes as a repeat of an earlier one adds two (its own held tell with its mark, and its impact), unless the card lists distinct tell poses for it, in which case those are counted and one impact added. Where a card lists two sets (for example a pool or a dig drawn on the floor), both are counted. The number is in the Moments column.
- New marks first (`FX8`, `FX9`), in the form of `FX6`: three fills or three moments each, at game view on `LA1` grass. Sources: `game-plan/ENEMIES-behaviours.md` `### Marks, sound and reserved attacks` and `game-plan/ENEMIES-bosses.md` section 1. The scope lists the Cone, Arena ring, Clamp box, Fissure strip, dashed entry mark, striped lingering patch and neutral broken bracket. Five more are added (judgment call), because the cards use them and the plan files list them as still to be drawn: the narrow pre-release Bolt line (`game-plan/ENEMIES-behaviours.md` says `FX6-1` shows a shot in flight, not the line before release), the neutral broken spawn circle, the neutral broken aura ring for buffs, the edge marker (same file), and the curved Bolt line (`game-plan/boss-cards/LA7-gloaming-glade.md`, its pictures table, a new variant of `FX6`). Harmless cues are desaturated, broken-edged and never filled (STATED, same file), so they sit on their own sheet.
- Which card is the source when two disagree (judgment call): the body card in `game-plan/boss-cards/` owns the key poses of a giant; `game-plan/ENEMIES-behaviours.md` owns the regulars and elites; `game-plan/ENEMIES-lords.md` owns the lords. Giant Hook was 3, 1, 3 in the land 1 card and 3, 3, 3 in the behaviours file; the two authors settled it at 3, 3, 3 in both, so its strip has 9 moments (MEASURED, both files).
- What to pass in: the cut-out of the one body from its picked sheet by code (for example the Boar Raider cut from `EN1` take 2 as `EN1-1`), for the body; the mark tile (`FX6-n`, `FX8-n` or `FX9-n`), for the mark's shape and colour; the land floor cut from `LA1` (or the carrier's land), for the ground. For every moment after the first, the first moment as drawn, for camera, ground and body. Never a whole sheet.

`FX8` (6 tiles, 18 pictures): New danger marks, each a strip of three fills in the form of `FX6`: Cone, Clamp box, Fissure strip, striped lingering patch, narrow pre-release Bolt line, curved Bolt line.

- `FX8-1`: Cone, three fills (3 pictures).
- `FX8-2`: Clamp box, three fills (3 pictures).
- `FX8-3`: Fissure strip, three fills (3 pictures).
- `FX8-4`: Striped lingering patch, three fills (3 pictures).
- `FX8-5`: Narrow pre-release Bolt line, three fills (3 pictures).
- `FX8-6`: Curved Bolt line (the Gloaming Glade variant of `FX6-1`), three fills (3 pictures).

`FX9` (6 tiles, 18 pictures): New harmless cues, each a strip of three in the form of `FX6`: Arena ring, dashed entry mark, neutral broken bracket, neutral broken spawn circle, neutral broken aura ring, edge marker.

- `FX9-1`: Arena ring: band, rising wall, standing wall (3 pictures).
- `FX9-2`: Dashed grey entry mark, three moments (3 pictures).
- `FX9-3`: Neutral broken bracket, three moments (3 pictures).
- `FX9-4`: Neutral broken spawn circle, three moments (3 pictures).
- `FX9-5`: Neutral broken aura ring, three moments (3 pictures).
- `FX9-6`: Edge marker, three moments (3 pictures).

Lords' shared harmless art (LR92: the ring breaking into experience gems, the harmless reset hatch and the distant source edge marker, on a new sheet beside `FX9`, which already holds six). Source: `game-plan/ENEMIES-lords.md` `## What is to be drawn`.

- What to pass in: `FX9-1` (Arena ring) and `FX9-6` (edge marker) for the form; the experience gem from the drawn run screens; the `LA1` floor.
- The test, checkable without taste: in greyscale at upright phone size a reviewer sorts these three apart from every `FX6` and `FX8` danger mark; no pixel is in the danger colour range (by code). The breaking ring is drawn once on the Keep wall; the build breaks each land's wall the same way from its `PR9` or `PR12` tile (PROPOSAL).

`FX10` (3 tiles, 9 pictures): Lords' shared harmless art, in the form of `FX6` (`game-plan/ENEMIES-lords.md`, `## What is to be drawn`; lead ruling LR92): the ring breaking into experience gems, the harmless reset hatch, the distant source edge marker.

- `FX10-1`: The ring breaking into experience gems: standing wall; wall cracking; gems on the floor (3 pictures).
- `FX10-2`: Harmless reset hatch, three moments (3 pictures).
- `FX10-3`: Distant source edge marker, three moments (3 pictures).

`AT1` (4 tiles, 38 pictures): The pilot: one regular attack, one boss kit attack, one land rule, one lord attack with a phase change, all full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT1-1` | Boar Raider (`EN1-1`) | Hook | Full | 9 | Cone (`FX8-1`) | `game-plan/ENEMIES-behaviours.md`, `#### Hook, Swarmer` |
| `AT1-2` | Siege-Breaker Ogre (`EN4-1`) | B1 Breaker Charge | Full | 9 | Charge lane (`FX6-2`, `FX6-3`, as the card) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Siege-Breaker Ogre (Breaker)` |
| `AT1-3` | Briar Thrall (`EN12-1`) | Briar Snags on Hook | Full | 8 | Cone (`FX8-1`), then the broken amber root circle (harmless cue, form of `FX9-3`) | `game-plan/ENEMIES-behaviours.md`, `#### Briar Snags, LA2 Swarmer, Skirmisher and Splitter` |
| `AT1-4` | Castellan Vane, Phase I (`EN6` take 2) | V2 Gate Thrust, then the first gate phase change | Full | 12 | Charge lane (`FX6-2`) | `game-plan/ENEMIES-lords.md`, `### V2. Gate Thrust, Castellan Vane` |

Why these four (PROPOSAL, a judgment call): each is the first of its kind the rider meets and each uses a different mark family. Hook is the first attack of the game and tests the new Cone; Breaker Charge is the first boss kit attack and tests a travelling strike over a filling lane; Briar Snags on Hook is the first land rule and tests a harmless cue after a danger mark on a new floor (`LA2`); Gate Thrust is the lord's commonest attack (in every phase of the fight order in `game-plan/ENEMIES-lords.md`) and the one the facing trial also uses, and the first gate change follows it in the same strip.

- `AT1-4` moments: Gate Thrust 8 as its card lists, and the first gate phase change in 4 (PROPOSAL: before, mantle unhooked, face guard lifted, after), 12 in all, in two rows.
- The five pilot tests, each checkable without taste: (1) the body is the same body in every moment: a reviewer ticks the same parts list in every moment; (2) the camera and ground do not move: by code, the floor outside the body and mark differs by less than a set amount between moments; (3) the mark is the picked one and reads under the body: its shape matches its `FX` tile and it is not hidden by the body for more than a third of its outline; (4) each moment differs from its neighbours in outline: by code, the body's silhouette mask changes between neighbours by more than a set share; (5) the strike moment is unmistakable at game size on an upright phone: placed by code at game size in the `UI18-2` frame, a reviewer who has not seen the card picks the strike moment from the row.
- The pilot is sent in a status with the reviewer's findings. What the pilot teaches changes the method for the rest of the group; that change is written into the status.

`EN42` (3 tiles, 3 pictures): Vane's facing trial: back three-quarter key poses tested on Castellan Vane, with the fallback.

- `EN42-1`: Back three-quarter, Phase I at guard.
- `EN42-2`: Back three-quarter, V2 held wind-up over its lane.
- `EN42-3`: Fallback: front facing mirrored, weapon layer turned to point up-screen at the same moment.

Vane's facing trial sits beside the pilot (lead ruling LR39; `game-plan/ENEMIES-lords.md`, `## What is to be drawn`). It answers whether lords can be painted with a back three-quarter view as well as the front, or must fall back to one facing with a turning weapon layer.

- Before it, `EN6` take 2's phases are cut out by code as the turn references; they are passed in for the parts and proportions.
- The test, checkable without taste: every part on the `EN6` parts list shows in the back views (a reviewer ticks it); the back view's height is within a set share of the front's, by code; in greyscale at upright phone size beside `KN1-1`, a reviewer names which way the halberd points.
- If the back view passes, every lord gets back three-quarter key poses. That is 8 lords by 3 phases, 24 more tiles, listed after `AT89` and not counted here because the trial decides it (UNKNOWN until the trial). If it fails, `EN42-3` is the method and nothing more is drawn.

`EN43` (4 tiles, 4 pictures): Elite versions of four regulars that have none: Bramble Pod, Coven Hexer, Root Creeper (Blackwood Weald) and Ring-Weaver (Gloaming Glade).

- `EN43-1`: Elite Bramble Pod.
- `EN43-2`: Elite Coven Hexer.
- `EN43-3`: Elite Root Creeper.
- `EN43-4`: Elite Ring-Weaver.

Why `EN43` (PROPOSAL, a judgment call): the full strips of four elite cards need an elite body that no sheet has. `EN11` and `EN27` drew elites of eight Keep regulars only. The elite Bramble Pod, Coven Hexer, Root Creeper and Ring-Weaver are drawn here by the `EN11` rule (1.8x, the rim), so that `AT5`, `AT6` and `AT7` have a body to draw on. The rim is gold as drawn on `EN11` and `EN27`, a thin steady gold rim with a dark outer line (lead ruling LR70).

The full strips of the twelve behaviours, on the body of the land where each role is first met (land 1 for nine roles; land 2 for the Splitter, Summoner and Burrower; the Venom Toad of land 3 and the Ring-Weaver of land 7 for their own cards). Elite cards are drawn on the elite bodies of `EN11`, `EN27` and `EN43`. The `EN11` and `EN27` tile numbers are read from the order those sheets list their subjects in section 4 (Ogre-Knight, Brigand Crossbowman, Siege Sapper, Battering Rammer; Boar Raider, Gargoyle Hound, Warhorn Herald, Rookery Gargoyle); the reference chat checks them against the drawn sheets before passing a cut-out in.

`AT2` (5 tiles, 55 pictures): Swarmer, Pack Flanker and Plunderer cards, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT2-1` | Boar Raider, elite (`EN27-1`) | Raking Pair | Full | 13 | Cone (`FX8-1`) | `game-plan/ENEMIES-behaviours.md`, `#### Raking Pair, elite Swarmer` |
| `AT2-2` | Carrion Crow-Swarm (`EN2-4`) | Crow Sweep | Full | 11 | Stampede lane (`FX6-4`, `FX6-5`) and edge marker (`FX9-6`) | `game-plan/ENEMIES-behaviours.md`, `#### Crow Sweep, Carrion Crow-Swarm event only` |
| `AT2-3` | Gargoyle Hound (`EN1-2`) | Cut-in | Full | 9 | Charge lane (`FX6-2`) | `game-plan/ENEMIES-behaviours.md`, `#### Cut-in, Pack Flanker` |
| `AT2-4` | Gargoyle Hound, elite (`EN27-2`) | Crossing Pair | Full | 13 | Charge lane (`FX6-2`) | `game-plan/ENEMIES-behaviours.md`, `#### Crossing Pair, elite Pack Flanker` |
| `AT2-5` | Camp Looter (`EN2-5`) | Back Kick | Full | 9 | Cone (`FX8-1`) | `game-plan/ENEMIES-behaviours.md`, `#### Back Kick, Plunderer` |

`AT3` (4 tiles, 42 pictures): Heavy Shieldbearer and Telegraphed Charger cards, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT3-1` | Ogre-Knight (`EN1-3`) | Shield Shove | Full | 9 | Cone (`FX8-1`) | `game-plan/ENEMIES-behaviours.md`, `#### Shield Shove, Heavy Shieldbearer` |
| `AT3-2` | Ogre-Knight, elite (`EN11-1`) | Braced Shove | Full | 11 | Cone (`FX8-1`) | `game-plan/ENEMIES-behaviours.md`, `#### Braced Shove, elite Heavy Shieldbearer` |
| `AT3-3` | Battering Rammer (`EN2-2`) | Ram | Full | 9 | Charge lane (`FX6-3`) | `game-plan/ENEMIES-behaviours.md`, `#### Ram, Telegraphed Charger` |
| `AT3-4` | Battering Rammer, elite (`EN11-4`) | Turnback Ram | Full | 13 | Charge lane (`FX6-3`) | `game-plan/ENEMIES-behaviours.md`, `#### Turnback Ram, elite Telegraphed Charger` |

`AT4` (6 tiles, 58 pictures): Skirmisher and Sapper cards, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT4-1` | Brigand Crossbowman (`EN1-4`) | Single Bolt | Full | 9 | pre-release Bolt line (`FX8-5`), then Bolt line (`FX6-1`) | `game-plan/ENEMIES-behaviours.md`, `#### Single Bolt, Skirmisher` |
| `AT4-2` | Brigand Crossbowman, elite (`EN11-2`) | Fan Shot | Full | 11 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-behaviours.md`, `#### Fan Shot, elite Skirmisher` |
| `AT4-3` | Venom Toad (`EN14-4`) | Acid Glob and Puddle | Full | 12 | Bolt line (`FX6-1`), Landing ring (`FX6-7`), striped lingering patch (`FX8-4`) | `game-plan/ENEMIES-behaviours.md`, `#### Acid Glob and Puddle, LA3 Venom Toad` |
| `AT4-4` | Siege Sapper (`EN1-5` take 2) | Lit Fuse | Full | 9 | Landing ring (`FX6-7`) | `game-plan/ENEMIES-behaviours.md`, `#### Lit Fuse, Sapper` |
| `AT4-5` | Siege Sapper, elite (`EN11-3`) | Deep Fuse | Full | 11 | Landing ring (`FX6-7`) | `game-plan/ENEMIES-behaviours.md`, `#### Deep Fuse, elite Sapper` |
| `AT4-6` | Siege Sapper (`EN1-5` take 2) | Dead Fuse | Full | 6 | neutral, no danger mark | `game-plan/ENEMIES-behaviours.md`, `#### Dead Fuse, Sapper killed by the player or by another Sapper before a live blast` |

`AT5` (4 tiles, 42 pictures): Splitter cards, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT5-1` | Bramble Pod (`EN13-1`) | Shell Snap | Full | 9 | Clamp box (`FX8-2`) | `game-plan/ENEMIES-behaviours.md`, `#### Shell Snap, Splitter` |
| `AT5-2` | Bramble Pod, elite (EN43-1) | Elite Shell Snap | Full | 11 | Clamp box (`FX8-2`) | `game-plan/ENEMIES-behaviours.md`, `#### Elite Shell Snap, elite Splitter` |
| `AT5-3` | Bramble Pod (`EN13-1`) | Split | Full | 9 | neutral broken spawn circle (`FX9-4`) | `game-plan/ENEMIES-behaviours.md`, `#### Split, Splitter on death` |
| `AT5-4` | Bramble Pod, elite (EN43-1) | Backlog Brood | Full | 13 | neutral broken spawn circle (`FX9-4`) | `game-plan/ENEMIES-behaviours.md`, `#### Backlog Brood, elite Splitter on death` |

`AT6` (4 tiles, 41 pictures): Summoner cards, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT6-1` | Coven Hexer (`EN13-2`) | Raise | Full | 9 | neutral broken spawn circle (`FX9-4`) | `game-plan/ENEMIES-behaviours.md`, `#### Raise, Summoner` |
| `AT6-2` | Coven Hexer, elite (EN43-2) | Rank Raise | Full | 11 | neutral broken spawn circle (`FX9-4`) | `game-plan/ENEMIES-behaviours.md`, `#### Rank Raise, elite Summoner` |
| `AT6-3` | Ring-Weaver (EN31-2) | Fairy-ring Raise | Full | 10 | Landing ring (`FX6-7`), neutral spawn circle (`FX9-4`) | `game-plan/ENEMIES-behaviours.md`, `#### Fairy-ring Raise, LA7 Ring-Weaver` |
| `AT6-4` | Ring-Weaver, elite (EN43-4) | Fairy-ring Rank Raise | Full | 11 | Landing ring (`FX6-7`), neutral spawn circle (`FX9-4`) | `game-plan/ENEMIES-behaviours.md`, `#### Fairy-ring Rank Raise, LA7 elite Summoner` |

`AT7` (6 tiles, 70 pictures): War Banner, Flier and Burrower cards, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT7-1` | Warhorn Herald (`EN2-1`) | Rally | Full | 9 | neutral broken aura ring (`FX9-5`) | `game-plan/ENEMIES-behaviours.md`, `#### Rally, War Banner` |
| `AT7-2` | Warhorn Herald, elite (`EN27-3`) | Marching Rally | Full | 11 | neutral broken aura ring (`FX9-5`) | `game-plan/ENEMIES-behaviours.md`, `#### Marching Rally, elite War Banner` |
| `AT7-3` | Rookery Gargoyle (`EN2-3`) | Dive | Full | 9 | Landing ring (`FX6-6`) | `game-plan/ENEMIES-behaviours.md`, `#### Dive, Flier` |
| `AT7-4` | Rookery Gargoyle, elite (`EN27-4`) | Echo Dive | Full | 13 | Landing ring (`FX6-6`) | `game-plan/ENEMIES-behaviours.md`, `#### Echo Dive, elite Flier` |
| `AT7-5` | Root Creeper (`EN13-4`) | Erupt | Full | 12 | Fissure strip (`FX8-3`) | `game-plan/ENEMIES-behaviours.md`, `#### Erupt, Burrower` |
| `AT7-6` | Root Creeper, elite (EN43-3) | Double Break | Full | 16 | Fissure strip (`FX8-3`) | `game-plan/ENEMIES-behaviours.md`, `#### Double Break, elite Burrower` |

The giants: the Keep's three, in their inherited move and their shared giant move (giants have no signature, lead ruling LR74), and the first giant of a Heavy Shieldbearer (Blackwood Weald's Giant Barkskin Treant, drawn in group 4 as `EN46-3`), because the Keep has no Heavy giant.

`AT8` (4 tiles, 36 pictures): Keep giants, part one: inherited moves and shared giant moves, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT8-1` | Giant Boar Raider (`EN3-3`) | Giant Hook | Full | 9 | Cone (`FX8-1`) | `game-plan/ENEMIES-behaviours.md`, `#### Giant Hook, inherited giant Swarmer move` |
| `AT8-2` | Giant Boar Raider (`EN3-3`) | G1 Warcry Rally | Full | 7 | Shockwave ring (`FX6-8`, `FX6-9`) and dashed entry marks (`FX9-2`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Giant Boar Raider (giant of the Swarmer)` |
| `AT8-3` | Giant Gargoyle Hound (`EN3-4`) | Giant Cut-in | Full | 8 | Charge lane (`FX6-2`) | `game-plan/ENEMIES-behaviours.md`, `#### Giant Cut-in, inherited giant Pack Flanker move` |
| `AT8-4` | Giant Gargoyle Hound (`EN3-4`) | G2 Pounce Chain | Full | 12 | Charge lane (`FX6-2`), three lanes | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Giant Gargoyle Hound (giant of the Pack Flanker)` |

`AT9` (4 tiles, 35 pictures): Keep giant, part two, and the first Heavy giant, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT9-1` | Giant Battering Rammer (`EN3-5`) | Giant Ram | Full | 8 | Charge lane (`FX6-3`) | `game-plan/ENEMIES-behaviours.md`, `#### Giant Ram, inherited giant Telegraphed Charger move` |
| `AT9-2` | Giant Battering Rammer (`EN3-5`) | G3 Wall Breaker | Full | 9 | Charge lane (`FX6-3`) and end Landing ring | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Giant Battering Rammer (giant of the Telegraphed Charger)` |
| `AT9-3` | Giant Barkskin Treant (EN46-3) | Giant Shield Shove | Full | 8 | Cone (`FX8-1`) | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Giant Barkskin Treant (giant of Heavy Shieldbearer)` |
| `AT9-4` | Giant Barkskin Treant (EN46-3) | G4 Bulwark Slam | Full | 10 | Shockwave ring with rear gap (`FX6-8`, `FX6-9`) | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Giant Barkskin Treant (giant of Heavy Shieldbearer)` |

The six boss kits on the six Borderland Keep bosses: every card, the signature as rewritten under lead ruling LR73 (Wrong Foot on the Ogre and Hold Still on the Badger, five key poses each in `game-plan/boss-cards/LA1-borderland-keep.md`; the Quarrelmaster, Gargoyle, Warchief and Fox signatures four each), the two kit counters the card keeps on its body (the Ogre's Wall Stun, the Badger's self-blast; LR51) and the stronger-form card. B1 Breaker Charge is in the pilot. Including the signatures and the stronger-form cards in the full set is a judgment call (PROPOSAL): scope decision 4 says land 1 gets every key pose of every card, and the land 1 cards list them.

`AT10` (5 tiles, 37 pictures): Siege-Breaker Ogre kit, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT10-1` | Siege-Breaker Ogre (`EN4-1`) | B2 Overhead Smash | Full | 7 | Landing ring (`FX6-6`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Siege-Breaker Ogre (Breaker)` |
| `AT10-2` | Siege-Breaker Ogre (`EN4-1`) | B3 Quake Stomp | Full | 7 | Shockwave ring (`FX6-8`, `FX6-9`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Siege-Breaker Ogre (Breaker)` |
| `AT10-3` | Siege-Breaker Ogre (`EN4-1`) | Wrong Foot (signature) | Full | 5 | no danger mark (an opening) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Siege-Breaker Ogre (Breaker)` |
| `AT10-4` | Siege-Breaker Ogre (`EN4-1`) | Wall Stun (the Breaker kit's counter) | Full | 4 | Arena ring wall (`FX9-1`), no danger mark | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Siege-Breaker Ogre (Breaker)` |
| `AT10-5` | Siege-Breaker Ogre, stronger (`EN9-1`) | B4 Twin Charge | Full | 14 | Charge lane, two lanes | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Siege-Breaker Ogre (Breaker)` |

`AT11` (4 tiles, 29 pictures): Brigand Quarrelmaster kit, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT11-1` | Brigand Quarrelmaster (`EN4-2`) | M1 Fan Volley | Full | 7 | Bolt line (`FX6-1`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Brigand Quarrelmaster (Marksman)` |
| `AT11-2` | Brigand Quarrelmaster (`EN4-2`) | M2 Tracking Burst | Full | 11 | Bolt line (`FX6-1`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Brigand Quarrelmaster (Marksman)` |
| `AT11-3` | Brigand Quarrelmaster (`EN4-2`) | M3 Fall Back | Full | 7 | Landing ring (`FX6-6`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Brigand Quarrelmaster (Marksman)` |
| `AT11-4` | Brigand Quarrelmaster (`EN4-2`) | Crank Wind (signature) | Full | 4 | no danger mark (an opening) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Brigand Quarrelmaster (Marksman)` |

Keep fight props (LR92), drawn before the strips `AT12` to `AT15` that place them. Source: `game-plan/boss-cards/LA1-borderland-keep.md`, `## Pictures this land still needs`, row `Props and marks`, read item by item. His words of Nov 27, about 7:20 PM MT: "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons."

- What to pass in: the cut-out of the body that owns each prop (`EN4-3` and `EN9-3` for the kegs and barrel, `EN5-1` for the block, `EN5-2` for the standard, `EN5-3` and `EN4-2` for the trail and caltrops); the `LA1` floor.
- The test, checkable without taste: each prop matches its owner's picture (the three lit fuses of `EN9-3`, the kegs of `EN4-3`), ticked by a reviewer; at game size each is found and named; no prop uses the danger colour (by code). The danger marks under them stay the `FX6` and `FX8` tiles.

`PR10` (6 tiles, 11 pictures): Keep fight props (lead ruling LR92; `game-plan/boss-cards/LA1-borderland-keep.md`, `## Pictures this land still needs`, row `Props and marks`).

- `PR10-1`: Falling block: in the air over its shadow; landed on the flags (PROPOSAL, two states) (2 pictures).
- `PR10-2`: Rolling keg, its own three-step roll (STATED in the card) (3 pictures).
- `PR10-3`: Great barrel fuse states: three lit fuses; two; the last fuse burning (PROPOSAL; the three fuses are STATED) (3 pictures).
- `PR10-4`: Caltrop patch.
- `PR10-5`: The standard and its target bar.
- `PR10-6`: Neutral dust trail of the Runner's path.

`PR11` (5 tiles, 5 pictures): Keep signature props and glints, the rest of the same row (PROPOSAL, a judgment call: the row lists them with the fight props and LR92 names only the six above).

- `PR11-1`: Ogre shuffle dust.
- `PR11-2`: Badger hoof-dust puffs.
- `PR11-3`: Badger sputtering fuse with its puff of smoke.
- `PR11-4`: Quarrelmaster crank-spin glint.
- `PR11-5`: Gargoyle block crack glint.

`AT12` (5 tiles, 38 pictures): Powder-Badger kit, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT12-1` | Powder-Badger (`EN4-3`) | Bo1 Keg Lob | Full | 11 | Landing ring (`FX6-6`, `FX6-7`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Powder-Badger (Bombardier)` |
| `AT12-2` | Powder-Badger (`EN4-3`) | Bo2 Fuse Roll | Full | 8 | Charge lane and Landing ring | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Powder-Badger (Bombardier)` |
| `AT12-3` | Powder-Badger (`EN4-3`) | Bo3 Powder Ring | Full | 10 | Landing rings | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Powder-Badger (Bombardier)` |
| `AT12-4` | Powder-Badger (`EN4-3`) | Hold Still (signature) | Full | 5 | no danger mark (an opening) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Powder-Badger (Bombardier)` |
| `AT12-5` | Powder-Badger (`EN4-3`) | Self-blast (the Bombardier kit's counter) | Full | 4 | no danger mark (an opening) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Powder-Badger (Bombardier)` |

`AT13` (4 tiles, 27 pictures): Battlement Gargoyle kit, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT13-1` | Battlement Gargoyle (`EN5-1`) | S1 Swoop | Full | 9 | Stampede lane (`FX6-4`, `FX6-5`) and edge marker (`FX9-6`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Battlement Gargoyle (Skylord)` |
| `AT13-2` | Battlement Gargoyle (`EN5-1`) | S2 Block Drop | Full | 7 | Landing ring | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Battlement Gargoyle (Skylord)` |
| `AT13-3` | Battlement Gargoyle (`EN5-1`) | S3 Rookery Call | Full | 7 | Shockwave ring | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Battlement Gargoyle (Skylord)` |
| `AT13-4` | Battlement Gargoyle (`EN5-1`) | Stone on Stone (signature) | Full | 4 | no danger mark (an opening) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Battlement Gargoyle (Skylord)` |

`AT14` (4 tiles, 25 pictures): Skull-Banner Warchief kit, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT14-1` | Skull-Banner Warchief (`EN5-2`) | W1 Call to Arms | Full | 7 | dashed entry marks (`FX9-2`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Skull-Banner Warchief (Warlord)` |
| `AT14-2` | Skull-Banner Warchief (`EN5-2`) | W2 Rallying Roar | Full | 7 | the neutral gust of separated litter puffs (LR328; no ring and no `FX9-5` mark) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Skull-Banner Warchief (Warlord)` |
| `AT14-3` | Skull-Banner Warchief (`EN5-2`) | W3 Scimitar Reave | Full | 7 | Cone (`FX8-1`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Skull-Banner Warchief (Warlord)` |
| `AT14-4` | Skull-Banner Warchief (`EN5-2`) | Strike the Standard (signature) | Full | 4 | no danger mark (an opening) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Skull-Banner Warchief (Warlord)` |

`AT15` (4 tiles, 26 pictures): Fox Plunder-Rider kit, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT15-1` | Fox Plunder-Rider (`EN5-3`) | R1 Caltrop Spill | Full | 7 | Landing rings, then striped lingering patch (`FX8-4`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Fox Plunder-Rider (Runner)` |
| `AT15-2` | Fox Plunder-Rider (`EN5-3`) | R2 Knife Flick | Full | 7 | Bolt line (`FX6-1`), three backward | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Fox Plunder-Rider (Runner)` |
| `AT15-3` | Fox Plunder-Rider (`EN5-3`) | R3 Wheel and Gore | Full | 8 | Charge lane | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Fox Plunder-Rider (Runner)` |
| `AT15-4` | Fox Plunder-Rider (`EN5-3`) | Head Off (signature) | Full | 4 | neutral dust trail, no danger mark | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Fox Plunder-Rider (Runner)` |

`AT16` (4 tiles, 41 pictures): Keep stronger-form cards, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT16-1` | Brigand Quarrelmaster, stronger (`EN9-2`) | M4 Bolt Wall | Full | 8 | Bolt line (`FX6-1`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Brigand Quarrelmaster (Marksman)` |
| `AT16-2` | Powder-Badger, stronger (`EN9-3`) | Bo4 Great Barrel | Full | 11 | Landing ring | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Powder-Badger (Bombardier)` |
| `AT16-3` | Battlement Gargoyle, stronger (`EN10-1`) | S4 Cross Swoop | Full | 14 | Stampede lane, two passes | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Battlement Gargoyle (Skylord)` |
| `AT16-4` | Skull-Banner Warchief, stronger (`EN10-2`) | W4 Muster Line | Full | 8 | Stampede lane and edge marker (`FX9-6`) | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Skull-Banner Warchief (Warlord)` |

`AT17` (2 tiles, 10 pictures): Keep Runner: stronger card and escape, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT17-1` | Fox Plunder-Rider, stronger (`EN10-3` take 2) | R4 Cart Fishtail | Full | 7 | Cone (`FX8-1`) behind the cart | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Fox Plunder-Rider (Runner)` |
| `AT17-2` | Fox Plunder-Rider (`EN5-3`) | Escape (LR32) | Full | 3 | no danger mark; the gate | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Fox Plunder-Rider (Runner)` |

Castellan Vane: every card and both phase changes (V2 and the first change are in the pilot). The body is the `EN6` take 2 phase the card belongs to in the fight order of `game-plan/ENEMIES-lords.md` (I: V1, V1, V2; II: V3, V6, V2; III: V5, V2, V4). Marks follow lead ruling LR17 as the lords file assigns them. The second phase change is 4 moments (PROPOSAL: before, helm and banner dropped, haft butt snapped, after).

`AT18` (4 tiles, 34 pictures): Castellan Vane, part one, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT18-1` | Castellan Vane (`EN6` take 2, phase as the card) | V1 Gate Sweep | Full | 9 | Cone (`FX8-1`) | `game-plan/ENEMIES-lords.md`, `### V1. Gate Sweep, Castellan Vane` |
| `AT18-2` | Castellan Vane (`EN6` take 2, phase as the card) | V3 Pike Wall | Full | 8 | Stampede lane (`FX6-5`) | `game-plan/ENEMIES-lords.md`, `### V3. Pike Wall, Castellan Vane` |
| `AT18-3` | Castellan Vane (`EN6` take 2, phase as the card) | V4 Last Gate | Full | 9 | Charge lane (`FX6-2`) | `game-plan/ENEMIES-lords.md`, `### V4. Last Gate, Castellan Vane` |
| `AT18-4` | Castellan Vane (`EN6` take 2, phase as the card) | V5 Banner Reversal | Full | 8 | Cone (`FX8-1`) | `game-plan/ENEMIES-lords.md`, `### V5. Banner Reversal, Castellan Vane` |

`AT19` (2 tiles, 12 pictures): Castellan Vane, part two, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT19-1` | Castellan Vane (`EN6` take 2, Phase II) | V6 To the Gate | Full | 8 | dashed entry marks (`FX9-2`) | `game-plan/ENEMIES-lords.md`, `### V6. To the Gate, Castellan Vane` |
| `AT19-2` | Castellan Vane (`EN6` take 2, Phase II to III) | Second gate phase change | Full | 4 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Borderland Keep: Castellan Vane` |

The Keep's two named elites in full (PROPOSAL, a judgment call): the scope puts named elites by difference, but they are land 1, where every card is drawn in full, and `game-plan/ENEMIES-elites.md` gives each card its key poses.

`AT20` (4 tiles, 44 pictures): Borderland Keep named elites, full.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT20-1` | Ironclad Captain (`EN3-1`) | Shield-Wall Rally | Full | 11 | as the card | `game-plan/ENEMIES-elites.md`, `#### Shield-Wall Rally, Ironclad Captain` |
| `AT20-2` | Ironclad Captain (`EN3-1`) | Heavy Cleave | Full | 11 | as the card | `game-plan/ENEMIES-elites.md`, `#### Heavy Cleave, Ironclad Captain` |
| `AT20-3` | Houndmaster (`EN3-2`) | Kennel Call | Full | 11 | as the card | `game-plan/ENEMIES-elites.md`, `#### Kennel Call, Houndmaster` |
| `AT20-4` | Houndmaster (`EN3-2`) | Chain-Collar Lash | Full | 11 | as the card | `game-plan/ENEMIES-elites.md`, `#### Chain-Collar Lash, Houndmaster` |

By difference: three moments each (the tell at its fullest with the mark, the strike, the recovery or opening). Land rules on all three carriers of each land, 21 strips less the one in the pilot (judgment call: the scope names the carrier bodies, plural). The land rule shows on top of the plain card: the strip is the plain card's three moments with what the rule adds. Carriers and names are as `game-plan/ENEMIES-behaviours.md` gives them. The Fae Glamour strips have five moments (lead ruling LR55 and the Fae Glamour card in `game-plan/ENEMIES-behaviours.md`, which adds three appearance keys, three step keys and three fade keys to the parent's card; one moment for each group is a PROPOSAL): the copy fully formed beside the carrier (W3); the carrier mid-step, shoulders crossing the ribbons with its true shadow (P2); landed in the copy's footing, the full parent tell at its fullest with the mark drawn from that origin; the strike; the recovery, the copy's wisps gone (R3). The copy never has a mark or a shadow of its own. The Huntsman of the Glade (`AT28`) and the Giant Gloam Hound (`AT47`) draw their own three step keys, as the card says.

`AT21` (5 tiles, 15 pictures): Land rules by difference: Briar Snags (other two carriers), Lingering Bile.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT21-1` | Thorn Archer (`EN12-4`) | Briar Snags | Short | 3 | broken amber root circle (harmless cue, form of `FX9-3`) after the parent mark | `game-plan/ENEMIES-behaviours.md`, `#### Briar Snags, LA2 Swarmer, Skirmisher and Splitter` |
| `AT21-2` | Bramble Pod (`EN13-1`) | Briar Snags | Short | 3 | broken amber root circle (harmless cue, form of `FX9-3`) after the parent mark | `game-plan/ENEMIES-behaviours.md`, `#### Briar Snags, LA2 Swarmer, Skirmisher and Splitter` |
| `AT21-3` | Marsh Leech (`EN14-2`) | Lingering Bile | Short | 3 | striped lingering patch (`FX8-4`) after the parent mark | `game-plan/ENEMIES-behaviours.md`, `#### Lingering Bile, LA3 Flanker, Skirmisher and Sapper` |
| `AT21-4` | Venom Toad (`EN14-4`) | Lingering Bile | Short | 3 | striped lingering patch (`FX8-4`) after the parent mark | `game-plan/ENEMIES-behaviours.md`, `#### Lingering Bile, LA3 Flanker, Skirmisher and Sapper` |
| `AT21-5` | Bloat Corpse (`EN14-5`) | Lingering Bile | Short | 3 | striped lingering patch (`FX8-4`) after the parent mark | `game-plan/ENEMIES-behaviours.md`, `#### Lingering Bile, LA3 Flanker, Skirmisher and Sapper` |

`AT22` (6 tiles, 18 pictures): Land rules by difference: Sand Ridges, Shatter Shards.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT22-1` | Jackal Raider (`EN16-2`) | Sand Ridges | Short | 3 | neutral broken bracket (`FX9-3`) for the ridge | `game-plan/ENEMIES-behaviours.md`, `#### Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger` |
| `AT22-2` | Sandstone Golem (`EN16-3`) | Sand Ridges | Short | 3 | neutral broken bracket (`FX9-3`) for the ridge | `game-plan/ENEMIES-behaviours.md`, `#### Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger` |
| `AT22-3` | Dune Scorpion (`EN17-1`) | Sand Ridges | Short | 3 | neutral broken bracket (`FX9-3`) for the ridge | `game-plan/ENEMIES-behaviours.md`, `#### Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger` |
| `AT22-4` | Snow Stalker (`EN18-2`) | Shatter Shards | Short | 3 | Bolt line (`FX6-1`) for the shards | `game-plan/ENEMIES-behaviours.md`, `#### Shatter Shards, LA5 Flanker, Skirmisher and Sapper` |
| `AT22-5` | Rime Javelineer (`EN18-4`) | Shatter Shards | Short | 3 | Bolt line (`FX6-1`) for the shards | `game-plan/ENEMIES-behaviours.md`, `#### Shatter Shards, LA5 Flanker, Skirmisher and Sapper` |
| `AT22-6` | Shatter Wisp (`EN18-5`) | Shatter Shards | Short | 3 | Bolt line (`FX6-1`) for the shards | `game-plan/ENEMIES-behaviours.md`, `#### Shatter Shards, LA5 Flanker, Skirmisher and Sapper` |

`AT23` (6 tiles, 24 pictures): Land rules by difference: Cinder Fall, Fae Glamour.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT23-1` | Hellhound (`EN20-2`) | Cinder Fall | Short | 3 | Landing ring (`FX6-7`) | `game-plan/ENEMIES-behaviours.md`, `#### Cinder Fall, LA6 Flanker, Heavy Shieldbearer and Charger` |
| `AT23-2` | Obsidian Knight (`EN20-3`) | Cinder Fall | Short | 3 | Landing ring (`FX6-7`) | `game-plan/ENEMIES-behaviours.md`, `#### Cinder Fall, LA6 Flanker, Heavy Shieldbearer and Charger` |
| `AT23-3` | Iron Juggernaut (`EN21-1`) | Cinder Fall | Short | 3 | Landing ring (`FX6-7`) | `game-plan/ENEMIES-behaviours.md`, `#### Cinder Fall, LA6 Flanker, Heavy Shieldbearer and Charger` |
| `AT23-4` | Gloam Hound (EN30-2) | Fae Glamour: the copy and the step to its place (LR55) | Short, with the step | 5 | the parent mark, drawn from the place the carrier stepped to; the copy has none | `game-plan/ENEMIES-behaviours.md`, `#### Fae Glamour, LA7 Flanker, Skirmisher and Splitter` |
| `AT23-5` | Will-o'-Wisp (EN30-4) | Fae Glamour: the copy and the step to its place (LR55) | Short, with the step | 5 | the parent mark, drawn from the place the carrier stepped to; the copy has none | `game-plan/ENEMIES-behaviours.md`, `#### Fae Glamour, LA7 Flanker, Skirmisher and Splitter` |
| `AT23-6` | Glamour Changeling (EN31-1) | Fae Glamour: the copy and the step to its place (LR55) | Short, with the step | 5 | the parent mark, drawn from the place the carrier stepped to; the copy has none | `game-plan/ENEMIES-behaviours.md`, `#### Fae Glamour, LA7 Flanker, Skirmisher and Splitter` |

`AT24` (3 tiles, 9 pictures): Land rule by difference: Geometric Formation.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT24-1` | Marble Acolyte (EN36-1) | Geometric Formation | Short | 3 | the parent mark, set on the formation | `game-plan/ENEMIES-behaviours.md`, `#### Geometric Formation, LA8 Swarmer, Skirmisher and Charger` |
| `AT24-2` | Choir Cantor (EN36-4) | Geometric Formation | Short | 3 | the parent mark, set on the formation | `game-plan/ENEMIES-behaviours.md`, `#### Geometric Formation, LA8 Swarmer, Skirmisher and Charger` |
| `AT24-3` | Dawn Lancer (EN37-1) | Geometric Formation | Short | 3 | the parent mark, set on the formation | `game-plan/ENEMIES-behaviours.md`, `#### Geometric Formation, LA8 Swarmer, Skirmisher and Charger` |

Named elites of lands 2 to 8: both of each elite's cards (judgment call: the scope says the special attack, and each elite in `game-plan/ENEMIES-elites.md` has two cards; drawing both gives every elite card a picture). Body codes for lands 7 and 8 are the tiles of `EN32` and `EN38`.

`AT25` (6 tiles, 18 pictures): Named elite cards by difference: Blackwood Weald, and Bile-Belly Troll.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT25-1` | Alpha Dire Wolf (`EN22-1`) | Triple Briar Lunge | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Triple Briar Lunge, Alpha Dire Wolf` |
| `AT25-2` | Alpha Dire Wolf (`EN22-1`) | Pack Snarl | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Pack Snarl, Alpha Dire Wolf` |
| `AT25-3` | Elder Briar Witch (`EN22-2`) | Crossed Hex-Wands | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Crossed Hex-Wands, Elder Briar Witch` |
| `AT25-4` | Elder Briar Witch (`EN22-2`) | Briar Ring Call | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Briar Ring Call, Elder Briar Witch` |
| `AT25-5` | Bile-Belly Troll (`EN23-1`) | Acid Stampede | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Acid Stampede, Bile-Belly Troll` |
| `AT25-6` | Bile-Belly Troll (`EN23-1`) | Belly Belch | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Belly Belch, Bile-Belly Troll` |

`AT26` (6 tiles, 18 pictures): Named elite cards by difference: Coven Mire-Witch, Scorched Wastes.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT26-1` | Coven Mire-Witch (`EN23-2`) | Drowned Toll | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Drowned Toll, Coven Mire-Witch` |
| `AT26-2` | Coven Mire-Witch (`EN23-2`) | Mire Grasp | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Mire Grasp, Coven Mire-Witch` |
| `AT26-3` | Obsidian Scarab-Guard (`EN24-1`) | Obsidian Lance-Charge | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Obsidian Lance-Charge, Obsidian Scarab-Guard` |
| `AT26-4` | Obsidian Scarab-Guard (`EN24-1`) | Horn-Toss Fissure | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Horn-Toss Fissure, Obsidian Scarab-Guard` |
| `AT26-5` | Sun-Priestess (`EN24-2`) | Solar Standard | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Solar Standard, Sun-Priestess` |
| `AT26-6` | Sun-Priestess (`EN24-2`) | Sunburst Split-Orb | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Sunburst Split-Orb, Sun-Priestess` |

`AT27` (6 tiles, 18 pictures): Named elite cards by difference: Frostpeak Pass, Dread Champion.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT27-1` | Frost Giant Jarl (`EN25-1`) | Glacial Cleave | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Glacial Cleave, Frost Giant Jarl` |
| `AT27-2` | Frost Giant Jarl (`EN25-1`) | Frost-Wake Drag | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Frost-Wake Drag, Frost Giant Jarl` |
| `AT27-3` | Blizzard Caller (`EN25-2`) | Crystal Hail Fan | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Crystal Hail Fan, Blizzard Caller` |
| `AT27-4` | Blizzard Caller (`EN25-2`) | Drift Summon | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Drift Summon, Blizzard Caller` |
| `AT27-5` | Dread Champion (`EN26-1`) | Twin-Blade Rush | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Twin-Blade Rush, Dread Champion` |
| `AT27-6` | Dread Champion (`EN26-1`) | X-Cleave Finish | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### X-Cleave Finish, Dread Champion` |

`AT28` (7 tiles, 21 pictures): Named elite cards by difference: Brimstone Warlock, Gloaming Glade.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT28-1` | Brimstone Warlock (`EN26-2`) | Tri-Orb Barrage | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Tri-Orb Barrage, Brimstone Warlock` |
| `AT28-2` | Brimstone Warlock (`EN26-2`) | Cinder Muster | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Cinder Muster, Brimstone Warlock` |
| `AT28-3` | Huntsman of the Glade (EN32-1) | Glamour Spear-Vault | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Glamour Spear-Vault, Huntsman of the Glade` |
| `AT28-4` | Huntsman of the Glade (EN32-1) | Chain-Snare Orbit | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Chain-Snare Orbit, Huntsman of the Glade` |
| `AT28-5` | Huntsman of the Glade (EN32-1) | Fae Glamour step, its own three body keys (LR55): P1 the real lead foot planted, turned to the copy; P2 shoulders crossing the ribbons; P3 landed in the copy's footing | Short | 3 | the parent mark only, from where it lands; the copy has none | `game-plan/ENEMIES-behaviours.md`, `#### Fae Glamour, LA7 Flanker, Skirmisher and Splitter` |
| `AT28-6` | Lady of the Ring (EN32-2) | Fairy Ring Snare | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Fairy Ring Snare, Lady of the Ring` |
| `AT28-7` | Lady of the Ring (EN32-2) | Armillary Ring-Volley | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Armillary Ring-Volley, Lady of the Ring` |

`AT29` (4 tiles, 12 pictures): Named elite cards by difference: Dawnreach Terrace.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT29-1` | Judicator of the Gate (EN38-1) | Cardinal Bastion March | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Cardinal Bastion March, Judicator of the Gate` |
| `AT29-2` | Judicator of the Gate (EN38-1) | Judgment Halberd-Cross | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Judgment Halberd-Cross, Judicator of the Gate` |
| `AT29-3` | Seraph of the Choir (EN38-2) | Cardinal Choir Cross | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Cardinal Choir Cross, Seraph of the Choir` |
| `AT29-4` | Seraph of the Choir (EN38-2) | Harmonic Cadence | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Harmonic Cadence, Seraph of the Choir` |

Entry, rest, opening, flinch and death of every land 1 boss and giant, and Castellan Vane's march and defeat (LR92; land 1 is drawn in full). His words of Nov 28, about 5:20 PM MT: "we have yet to find what all the enemy attacks are going to look like that should definitely be planned for" [yet to find = yet to define].

- How counted: the key poses of each body's `Entry`, `Rest`, `Opening pose`, `Flinch` and `Death` lines in `game-plan/boss-cards/LA1-borderland-keep.md`, by a script that reads the highest number on each line (the opening pose is one held pose). Bosses 4, 3, 1, 3, 4; giants 3, 3, 1, 3, 4. The Fox's escape is already on `AT17`.
- Vane: his two phase-break sets are drawn already, the first in the pilot (`AT1-4`) and the second on `AT18`. His defeat is the six keys of `Death and reward` in `game-plan/ENEMIES-lords.md`. His march is the three keys of `March keys (AT87)` in the same file (K1 and K2 repeat while he marches; K3 at the stop).
- What to pass in: the body cut-out; the `LA1` floor; for the entry, the edge marker `FX9-6` and the arena wall of `PR12-1`.
- The test, checkable without taste: the five pilot tests of `AT1`; the opening pose is the same pose the body's attack strips end on (a reviewer ticks it); the death's last key has no part that reads as standing.

`AT84` (3 tiles, 45 pictures): Keep bosses, entry, rest, opening, flinch and death, part one, full (LR92).

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT84-1` | Siege-Breaker Ogre (`EN4-1`) | Entry 4, rest 3, opening 1, flinch 3, death 4 (LR92) | Full | 15 | no danger mark | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Siege-Breaker Ogre (Breaker)` |
| `AT84-2` | Brigand Quarrelmaster (`EN4-2`) | Entry 4, rest 3, opening 1, flinch 3, death 4 (LR92) | Full | 15 | no danger mark | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Brigand Quarrelmaster (Marksman)` |
| `AT84-3` | Powder-Badger (`EN4-3`) | Entry 4, rest 3, opening 1, flinch 3, death 4 (LR92) | Full | 15 | no danger mark | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Powder-Badger (Bombardier)` |

`AT85` (3 tiles, 45 pictures): Keep bosses, entry, rest, opening, flinch and death, part two, full (LR92).

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT85-1` | Battlement Gargoyle (`EN5-1`) | Entry 4, rest 3, opening 1, flinch 3, death 4 (LR92) | Full | 15 | no danger mark | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Battlement Gargoyle (Skylord)` |
| `AT85-2` | Skull-Banner Warchief (`EN5-2`) | Entry 4, rest 3, opening 1, flinch 3, death 4 (LR92) | Full | 15 | no danger mark | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Skull-Banner Warchief (Warlord)` |
| `AT85-3` | Fox Plunder-Rider (`EN5-3`) | Entry 4, rest 3, opening 1, flinch 3, death 4 (LR92); the escape is on AT17 | Full | 15 | no danger mark | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Fox Plunder-Rider (Runner)` |

`AT86` (3 tiles, 42 pictures): Keep giants, entry, rest, opening, flinch and death, full (LR92).

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT86-1` | Giant Boar Raider (`EN3-3`) | Entry 3, rest 3, opening 1, flinch 3, death 4 (LR92) | Full | 14 | no danger mark | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Giant Boar Raider (giant of the Swarmer)` |
| `AT86-2` | Giant Gargoyle Hound (`EN3-4`) | Entry 3, rest 3, opening 1, flinch 3, death 4 (LR92) | Full | 14 | no danger mark | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Giant Gargoyle Hound (giant of the Pack Flanker)` |
| `AT86-3` | Giant Battering Rammer (`EN3-5`) | Entry 3, rest 3, opening 1, flinch 3, death 4 (LR92) | Full | 14 | no danger mark | `game-plan/boss-cards/LA1-borderland-keep.md`, `## Giant Battering Rammer (giant of the Telegraphed Charger)` |

`AT87` (2 tiles, 9 pictures): Castellan Vane, march and defeat, full (LR92); his two phase-break sets are on AT1 and AT18.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT87-1` | Castellan Vane (`EN6` take 2, Phase I) | March, K1 to K3 (K1 and K2 repeat while he marches; K3 once at the stop) | Full | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Borderland Keep: Castellan Vane`, `March keys (AT87)` |
| `AT87-2` | Castellan Vane (`EN6` take 2, Phase III) | Defeat, K1 to K6 | Full | 6 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Borderland Keep: Castellan Vane`, `Death and reward` |

### Group 4 in detail: bosses and giants of lands 2 to 6, and every land's signatures

Why (scope decision 2): lands 2 to 6 come up to the pattern he passed for Borderland Keep. His words of Nov 28, about 12:50 PM MT: "All the enemies look really good, as well as the land areas".

- Looks: per land, the five bosses with no picture (one boss per land is already drawn on `EN22` to `EN26`: Hollow Sentinel `EN22-3`, Fen Hydra-Spawn `EN23-3`, Giant Dune Scorpion `EN24-3`, Mammoth Bull `EN25-3`, Twin Forge-Wardens `EN26-3` take 2) on two sheets (three, then two), and the three giants on one sheet. Bodies are in the land's card, `game-plan/boss-cards/LA<n>-<land>.md`, under the boss's own `###` heading; giants under `## Giants` or `## Giant cards`.
- Strips: each boss's signature and each giant's shared giant move (giants have no signature, lead ruling LR74), on that body: a signature in four moments (the tell at its fullest with the mark, the strike, the opening, and the boss's own reaction when the rider answers it, the pose each land card lists, such as Courtier caught or Hob-King shadow pinned; lead ruling LR92 adds this fourth moment), a giant move in three. The shared giant moves are `G1` to `G4` of `game-plan/ENEMIES-bosses.md` `## 3. The giants`, as each land card dresses them (land 4 names them Carapace Chitter, Dune-Pack Zigzag and Monolith Drop). Blackwood Weald's Bulwark Slam is drawn in full in group 3 (`AT9-4`), so it is not repeated here.
- Gloaming Glade and Dawnreach Terrace: their six signatures and three shared giant moves are drawn here too, on the bodies of group 2. The signature names are those of the land cards, which rewrote most of the working twists in `game-plan/ENEMIES-bosses.md` sections 4.7 and 4.8 (for example Glamour Charge became Standing Stone; the cards' decision records GG1 to GG6 and DT1 to DT6 say why). The card wins. The signatures rewritten under lead ruling LR73 are drawn under their new names: Crossed Graft (Hollow Sentinel), Feeding Reach (Bloodfen Mosquito Queen), Buck the Downdraft (Great Roc), Two-Head Quarrel (Avalanche Ettin), Ice-Spike Box-In (Icebound Mortarman), Slag-Fused Groove (Ruin Arbalester), Empty the Banner (Marshal of Ruin), Pin the Shadow (Gilded Hob-King). Their new props (the Arbalester's 20 degree heat-band wedge and its white-hot jammed groove, the Marshal's 3.0 L banner aura in separated segments, the Roc's streaming tan sand downdraft cone, the Hob-King's shadow on its own layer, stretching to 3.0 L, its last 1.0 L the shadow of the Hob's own head with three to five separated silver glints on its edge) are in each land card's pictures table and are drawn with the other signature props on `PR17` to `PR19` and `PR15` (LR92).
- A signature strip draws the prop its signature puts on the floor (a planted stone, a bud, a loose drum) inside the strip, from the card's words. Each prop and mark also has a sheet of its own, `PR13` to `PR21`, so the strip and the build copy one drawing (LR92).
- What to pass in: the boss or giant cut-out from its sheet; the signature's mark tile; the land floor cut from its `LA` picture; for a giant, the parent regular's cut-out for its identity.
- The test, checkable without taste: every part in the card's body line shows (ticked); boss height 2.5x the land's 1x regular within a tenth, by code; each signature strip shows the thing the card says the rider sees (for example the false copy with no lane for Glamour Charge), named by a reviewer from the strip alone.

`EN44` (3 tiles, 3 pictures): Blackwood Weald bosses without a picture, part A: Briar Huntmistress, Rotcap Sporemother, Hollowmoon Owl.

- `EN44-1`: Briar Huntmistress (Marksman).
- `EN44-2`: Rotcap Sporemother (Bombardier).
- `EN44-3`: Hollowmoon Owl (Skylord).

`EN45` (2 tiles, 2 pictures): Blackwood Weald bosses without a picture, part B: Wolfmother Thane, Reliquary Hart.

- `EN45-1`: Wolfmother Thane (Warlord).
- `EN45-2`: Reliquary Hart (Runner).

`EN46` (3 tiles, 3 pictures): Blackwood Weald giants: Giant Briar Thrall, Giant Dire Wolf, Giant Barkskin Treant.

- `EN46-1`: Giant Briar Thrall (giant of Swarmer).
- `EN46-2`: Giant Dire Wolf (giant of Pack Flanker).
- `EN46-3`: Giant Barkskin Treant (giant of Heavy Shieldbearer).

`EN47` (3 tiles, 3 pictures): Blighted Mire bosses without a picture, part A: Drowned Colossus, Marsh-Gas Ferryman, Bloodfen Mosquito Queen.

- `EN47-1`: Drowned Colossus (Breaker).
- `EN47-2`: Marsh-Gas Ferryman (Bombardier).
- `EN47-3`: Bloodfen Mosquito Queen (Skylord).

`EN48` (2 tiles, 2 pictures): Blighted Mire bosses without a picture, part B: Drowned Bell-Captain, Toadback Smuggler.

- `EN48-1`: Drowned Bell-Captain (Warlord).
- `EN48-2`: Toadback Smuggler (Runner).

`EN49` (3 tiles, 3 pictures): Blighted Mire giants: Giant Bog Drowned, Giant Marsh Leech, Giant Mire Troll.

- `EN49-1`: Giant Bog Drowned (giant of Swarmer).
- `EN49-2`: Giant Marsh Leech (giant of Pack Flanker).
- `EN49-3`: Giant Mire Troll (giant of Heavy Shieldbearer).

`EN50` (3 tiles, 3 pictures): Scorched Wastes bosses without a picture, part A: Jackal Sun-Archer, Cinder Dung-Roller, Great Roc.

- `EN50-1`: Jackal Sun-Archer (Marksman).
- `EN50-2`: Cinder Dung-Roller (Bombardier).
- `EN50-3`: Great Roc (Skylord).

`EN51` (2 tiles, 2 pictures): Scorched Wastes bosses without a picture, part B: Sand-Khan of the Jackals, Gold-Thief on a Sand Strider.

- `EN51-1`: Sand-Khan of the Jackals (Warlord).
- `EN51-2`: Gold-Thief on a Sand Strider (Runner).

`EN52` (3 tiles, 3 pictures): Scorched Wastes giants: Giant Sand Skitterer, Giant Jackal Raider, Giant Sandstone Golem.

- `EN52-1`: Giant Sand Skitterer (giant of Swarmer).
- `EN52-2`: Giant Jackal Raider (giant of Pack Flanker).
- `EN52-3`: Giant Sandstone Golem (giant of Heavy Shieldbearer, LR3).

`EN53` (3 tiles, 3 pictures): Frostpeak Pass bosses without a picture, part A: Avalanche Ettin, Frostbow Draugr, Icebound Mortarman.

- `EN53-1`: Avalanche Ettin (Breaker).
- `EN53-2`: Frostbow Draugr (Marksman).
- `EN53-3`: Icebound Mortarman (Bombardier).

`EN54` (2 tiles, 2 pictures): Frostpeak Pass bosses without a picture, part B: Crag Wyvern Matriarch, Draugr Sled-Robber.

- `EN54-1`: Crag Wyvern Matriarch (Skylord).
- `EN54-2`: Draugr Sled-Robber (Runner).

`EN55` (3 tiles, 3 pictures): Frostpeak Pass giants: Giant Frost Draugr, Giant Snow Stalker, Giant Glacial Ram.

- `EN55-1`: Giant Frost Draugr (giant of Swarmer).
- `EN55-2`: Giant Snow Stalker (giant of Pack Flanker).
- `EN55-3`: Giant Glacial Ram (giant of Telegraphed Charger).

`EN56` (3 tiles, 3 pictures): Ashen Citadel bosses without a picture, part A: Basalt Behemoth, Ruin Arbalester, Ember Wyrm.

- `EN56-1`: Basalt Behemoth (Breaker).
- `EN56-2`: Ruin Arbalester (Marksman).
- `EN56-3`: Ember Wyrm (Skylord).

`EN57` (2 tiles, 2 pictures): Ashen Citadel bosses without a picture, part B: Marshal of Ruin, Ashen Tithe-Rider.

- `EN57-1`: Marshal of Ruin (Warlord).
- `EN57-2`: Ashen Tithe-Rider (Runner).

`EN58` (3 tiles, 3 pictures): Ashen Citadel giants: Giant Ash Thrall, Giant Hellhound, Giant Iron Juggernaut.

- `EN58-1`: Giant Ash Thrall (giant of Swarmer).
- `EN58-2`: Giant Hellhound (giant of Pack Flanker).
- `EN58-3`: Giant Iron Juggernaut (giant of Telegraphed Charger).

`AT30` (3 tiles, 12 pictures): Blackwood Weald boss signatures, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT30-1` | Hollow Sentinel (`EN22-3`) | Crossed Graft (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Hollow Sentinel (Breaker)` |
| `AT30-2` | Briar Huntmistress (EN44-1) | Thorn Stakes (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Briar Huntmistress (Marksman)` |
| `AT30-3` | Rotcap Sporemother (EN44-2) | Backdraft Bloom (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Rotcap Sporemother (Bombardier)` |

`AT31` (3 tiles, 12 pictures): Blackwood Weald boss signatures, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT31-1` | Hollowmoon Owl (EN44-3) | Bare-Wing Volley (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Hollowmoon Owl (Skylord)` |
| `AT31-2` | Wolfmother Thane (EN45-1) | Broken Hunt Count (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Wolfmother Thane (Warlord)` |
| `AT31-3` | Reliquary Hart (EN45-2) | Bramble Cutoff (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Reliquary Hart (Runner)` |

`AT32` (2 tiles, 6 pictures): Blackwood Weald giant moves.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT32-1` | Giant Briar Thrall (EN46-1) | G1 Warcry Rally (giant move) | Short | 3 | Shockwave ring and dashed entry marks (`FX9-2`) | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Giant Briar Thrall (giant of Swarmer)` |
| `AT32-2` | Giant Dire Wolf (EN46-2) | G2 Pounce Chain (giant move) | Short | 3 | Charge lane (`FX6-2`), three lanes | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Giant Dire Wolf (giant of Pack Flanker)` |

`AT33` (3 tiles, 12 pictures): Blighted Mire boss signatures, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT33-1` | Drowned Colossus (EN47-1) | Bellside Sinkhole (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Drowned Colossus (Breaker)` |
| `AT33-2` | Fen Hydra-Spawn (`EN23-3`) | Acid Backwash (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Fen Hydra-Spawn (Marksman)` |
| `AT33-3` | Marsh-Gas Ferryman (EN47-2) | False Moorings (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Marsh-Gas Ferryman (Bombardier)` |

`AT34` (3 tiles, 12 pictures): Blighted Mire boss signatures, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT34-1` | Bloodfen Mosquito Queen (EN47-3) | Feeding Reach (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Bloodfen Mosquito Queen (Skylord)` |
| `AT34-2` | Drowned Bell-Captain (EN48-1) | Empty-Bank Clapper (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Drowned Bell-Captain (Warlord)` |
| `AT34-3` | Toadback Smuggler (EN48-2) | Committed Landing (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Toadback Smuggler (Runner)` |

`AT35` (3 tiles, 9 pictures): Blighted Mire giant moves.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT35-1` | Giant Bog Drowned (EN49-1) | G1 Warcry Rally (giant move) | Short | 3 | Shockwave ring and dashed entry marks (`FX9-2`) | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Giant Bog Drowned (giant of Swarmer)` |
| `AT35-2` | Giant Marsh Leech (EN49-2) | G2 Pounce Chain (giant move) | Short | 3 | Charge lane (`FX6-2`), three lanes | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Giant Marsh Leech (giant of Pack Flanker)` |
| `AT35-3` | Giant Mire Troll (EN49-3) | G4 Bulwark Slam (giant move) | Short | 3 | Shockwave ring with rear gap | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Giant Mire Troll (giant of Heavy Shieldbearer)` |

`AT36` (3 tiles, 12 pictures): Scorched Wastes boss signatures, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT36-1` | Giant Dune Scorpion (`EN24-3`) | Venom Spray (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Giant Dune Scorpion (Breaker)` |
| `AT36-2` | Jackal Sun-Archer (EN50-1) | Sun-Mirror Flank (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Jackal Sun-Archer (Marksman)` |
| `AT36-3` | Cinder Dung-Roller (EN50-2) | Chain Blast (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Cinder Dung-Roller (Bombardier)` |

`AT37` (3 tiles, 12 pictures): Scorched Wastes boss signatures, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT37-1` | Great Roc (EN50-3) | Buck the Downdraft (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Great Roc (Skylord)` |
| `AT37-2` | Sand-Khan of the Jackals (EN51-1) | Outrider Fork (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Sand-Khan of the Jackals (Warlord)` |
| `AT37-3` | Gold-Thief on a Sand Strider (EN51-2) | Sand-Plunge Collapse (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Gold-Thief on a Sand Strider (Runner)` |

`AT38` (3 tiles, 9 pictures): Scorched Wastes giant moves.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT38-1` | Giant Sand Skitterer (EN52-1) | G1 Carapace Chitter (giant move) | Short | 3 | Shockwave ring and dashed entry marks (`FX9-2`) | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Giant Sand Skitterer (giant of Swarmer)` |
| `AT38-2` | Giant Jackal Raider (EN52-2) | G2 Dune-Pack Zigzag (giant move) | Short | 3 | Charge lane (`FX6-2`), three lanes | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Giant Jackal Raider (giant of Pack Flanker)` |
| `AT38-3` | Giant Sandstone Golem (EN52-3) | G4 Monolith Drop (giant move) | Short | 3 | Shockwave ring with rear gap | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Giant Sandstone Golem (giant of Heavy Shieldbearer, LR3)` |

`AT39` (3 tiles, 12 pictures): Frostpeak Pass boss signatures, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT39-1` | Avalanche Ettin (EN53-1) | Two-Head Quarrel (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Avalanche Ettin (Breaker)` |
| `AT39-2` | Frostbow Draugr (EN53-2) | Wall-Shatter Ricochet (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Frostbow Draugr (Marksman)` |
| `AT39-3` | Icebound Mortarman (EN53-3) | Ice-Spike Box-In (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Icebound Mortarman (Bombardier)` |

`AT40` (3 tiles, 12 pictures): Frostpeak Pass boss signatures, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT40-1` | Crag Wyvern Matriarch (EN54-1) | Interruptible Frost Breath (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Crag Wyvern Matriarch (Skylord)` |
| `AT40-2` | Mammoth Bull (`EN25-3`) | Platform Crew (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Mammoth Bull (Warlord)` |
| `AT40-3` | Draugr Sled-Robber (EN54-2) | Cut Loose (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Draugr Sled-Robber (Runner)` |

`AT41` (3 tiles, 9 pictures): Frostpeak Pass giant moves.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT41-1` | Giant Frost Draugr (EN55-1) | G1 Warcry Rally (giant move) | Short | 3 | Shockwave ring and dashed entry marks (`FX9-2`) | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Giant Frost Draugr (giant of Swarmer)` |
| `AT41-2` | Giant Snow Stalker (EN55-2) | G2 Pounce Chain (giant move) | Short | 3 | Charge lane (`FX6-2`), three lanes | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Giant Snow Stalker (giant of Pack Flanker)` |
| `AT41-3` | Giant Glacial Ram (EN55-3) | G3 Wall Breaker (giant move) | Short | 3 | Charge lane (`FX6-3`) and end Landing ring | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Giant Glacial Ram (giant of Telegraphed Charger)` |

`AT42` (3 tiles, 12 pictures): Ashen Citadel boss signatures, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT42-1` | Basalt Behemoth (EN56-1) | Cracked Step Plates (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Basalt Behemoth (Breaker)` |
| `AT42-2` | Ruin Arbalester (EN56-2) | Slag-Fused Groove (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Ruin Arbalester (Marksman)` |
| `AT42-3` | Twin Forge-Wardens (`EN26-3` take 2) | Crossfire (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Twin Forge-Wardens (Bombardier)` |

`AT43` (3 tiles, 12 pictures): Ashen Citadel boss signatures, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT43-1` | Ember Wyrm (EN56-3) | Shatter the Hot Slab (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Ember Wyrm (Skylord)` |
| `AT43-2` | Marshal of Ruin (EN57-1) | Empty the Banner (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Marshal of Ruin (Warlord)` |
| `AT43-3` | Ashen Tithe-Rider (EN57-2) | Molten Trail and Greed Turn (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Ashen Tithe-Rider (Runner)` |

`AT44` (3 tiles, 9 pictures): Ashen Citadel giant moves.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT44-1` | Giant Ash Thrall (EN58-1) | G1 Warcry Rally (giant move) | Short | 3 | Shockwave ring and dashed entry marks (`FX9-2`) | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Giant Ash Thrall (giant of Swarmer)` |
| `AT44-2` | Giant Hellhound (EN58-2) | G2 Pounce Chain (giant move) | Short | 3 | Charge lane (`FX6-2`), three lanes | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Giant Hellhound (giant of Pack Flanker)` |
| `AT44-3` | Giant Iron Juggernaut (EN58-3) | G3 Wall Breaker (giant move) | Short | 3 | Charge lane (`FX6-3`) and end Landing ring | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Giant Iron Juggernaut (giant of Telegraphed Charger)` |

`AT45` (3 tiles, 12 pictures): Gloaming Glade boss signatures, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT45-1` | Briar Boggart (EN33-1) | Standing Stone (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Briar Boggart (Breaker)` |
| `AT45-2` | Lantern Courtier (EN33-2) | Follow Her Through (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Lantern Courtier (Marksman)` |
| `AT45-3` | Spore Duchess (EN33-3) | Trample the Buds (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Spore Duchess (Bombardier)` |

`AT46` (3 tiles, 12 pictures): Gloaming Glade boss signatures, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT46-1` | Death's-Head Moth (EN34-1) | Lost in the Dust (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Death's-Head Moth (Skylord)` |
| `AT46-2` | Hollow Herald (EN34-2) | Between the Stilts (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Hollow Herald (Warlord)` |
| `AT46-3` | Gilded Hob-King (EN34-3) | Pin the Shadow (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Gilded Hob-King (Runner)` |

`AT47` (4 tiles, 12 pictures): Gloaming Glade giant moves.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT47-1` | Giant Redcap Cutthroat (EN32-3) | G1 Warcry Rally (giant move) | Short | 3 | Shockwave ring and dashed entry marks (`FX9-2`) | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Giant Redcap Cutthroat (giant of the Swarmer)` |
| `AT47-2` | Giant Gloam Hound (EN32-4) | G2 Pounce Chain (giant move) | Short | 3 | Charge lane (`FX6-2`), three lanes | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Giant Gloam Hound (giant of the Pack Flanker)` |
| `AT47-3` | Giant Gloam Hound (EN32-4) | Fae Glamour step, its own three body keys (LR55): folding into streaks; stretched along the step ribbon; landing in the copy's place | Short | 3 | the parent mark only, from where it lands; the copy has none | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Giant Gloam Hound (giant of the Pack Flanker)` |
| `AT47-4` | Giant Blackthorn Knight (EN32-5) | G4 Bulwark Slam (giant move) | Short | 3 | Shockwave ring with rear gap | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Giant Blackthorn Knight (giant of the Heavy)` |

`AT48` (3 tiles, 13 pictures): Dawnreach Terrace boss signatures, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT48-1` | Colossus of the Gate (EN39-1) | Loose Drum (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Colossus of the Gate (Breaker)` |
| `AT48-2` | Arbiter of Rays (EN39-2) | Fixed Angles (signature), with the boss's own reaction as a fourth moment (LR92), and a fifth, the sidestep (a sideways walk with the halo grinding), from the card's `Signature poses` row | Short | 5 | as the card | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Arbiter of Rays (Marksman)` |
| `AT48-3` | Thurifer (EN39-3) | Snag the Chain (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Thurifer (Bombardier)` |

`AT49` (3 tiles, 13 pictures): Dawnreach Terrace boss signatures, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT49-1` | Seraph of the Long Watch (EN40-1) | Keep the Head (signature), with the boss's own reaction as a fourth moment (LR92), and a fifth, the headless travel pose, from the card's `Signature poses` row | Short | 5 | as the card | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Seraph of the Long Watch (Skylord)` |
| `AT49-2` | Hierarch of the Host (EN40-2) | Break the Square (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Hierarch of the Host (Warlord)` |
| `AT49-3` | Treasury Chariot (EN40-3) | Rails (signature), with the boss's own reaction as a fourth moment (LR92) | Short | 4 | as the card | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Treasury Chariot (Runner)` |

`AT50` (3 tiles, 9 pictures): Dawnreach Terrace giant moves.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT50-1` | Giant Marble Acolyte (EN38-3) | G1 Warcry Rally (giant move) | Short | 3 | Shockwave ring and dashed entry marks (`FX9-2`) | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Giant Marble Acolyte (giant of the Swarmer)` |
| `AT50-2` | Giant Sun-Wheel (EN38-4) | G2 Pounce Chain (giant move) | Short | 3 | Charge lane (`FX6-2`), three lanes | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Giant Sun-Wheel (giant of the Pack Flanker)` |
| `AT50-3` | Giant Dawn Lancer (EN38-5) | G3 Wall Breaker (giant move) | Short | 3 | Charge lane (`FX6-3`) and end Landing ring | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Giant Dawn Lancer (giant of the Telegraphed Charger)` |

Arena walls and signature props (LR92). His words of Nov 27, about 7:20 PM MT: "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons."

- Walls: lands 1 to 6, as `game-plan/ENEMIES-bosses.md` section 1 writes them; lands 7 and 8 are on `PR9`.
- Signature props and marks: each land card's pictures table read item by item (rows named on each sheet). Left out because drawn already: the Cone (`FX8-1`), the Arena ring (`FX9-1`) and the curved Bolt line (`FX8-6`), which LA2, LA3, LA5, LA6 and LA7 list as shared marks; the arena walls, on `PR12`; each land's wall breaking into gems, from `FX10-1`.
- Two-state tiles follow the card's own words (basalt plates hot to cooled, the vine arch and its wilt, the bud and its crush puff, the drum and its break into gold dust, the censer chain and its haul-back refill, the statue head and the new head forming); the split into two pictures is a PROPOSAL. The land 7 table no longer lists a coin pile glint; spilled coins are the game's ordinary pickups.
- What to pass in: the owning boss's cut-out; the land floor from its `LA` picture; the land's `PR` prop sheet for material.
- The test, checkable without taste: at upright phone game size each is found and named by a reviewer; harmless ones sort apart from every danger mark in greyscale; no prop uses the danger colour (by code).

`PR12` (6 tiles, 6 pictures): Arena walls of lands 1 to 6 (`game-plan/ENEMIES-bosses.md` section 1; lead ruling LR92), each standing on its land floor in the form of the Arena ring (`FX9-1`).

- `PR12-1`: Borderland Keep: sharpened stakes and torn blue banners.
- `PR12-2`: Blackwood Weald: black thorn hedge.
- `PR12-3`: Blighted Mire: rotten pilings in a ring of mist.
- `PR12-4`: Scorched Wastes: whirling sand wall.
- `PR12-5`: Frostpeak Pass: jagged ice shards.
- `PR12-6`: Ashen Citadel: a fence of iron spikes with embers.

`PR13` (3 tiles, 3 pictures): Blackwood Weald signature props and marks (`game-plan/boss-cards/LA2-blackwood-weald.md`, row `Black thorn hedge and shared marks`; LR92).

- `PR13-1`: Neutral graft seam.
- `PR13-2`: Split reserve icons.
- `PR13-3`: Striped patches, the Weald variant of `FX8-4`.

`PR14` (4 tiles, 4 pictures): Blighted Mire signature props and marks (`game-plan/boss-cards/LA3-blighted-mire.md`, row `Rotten pilings and shared marks`; LR92).

- `PR14-1`: Neutral hole.
- `PR14-2`: Feeding rim and bank marks.
- `PR14-3`: Submerged wake.
- `PR14-4`: Stripe variants, the Mire variant of `FX8-4`.

`PR15` (5 tiles, 5 pictures): Scorched Wastes signature props and marks (`game-plan/boss-cards/LA4-scorched-wastes.md`, rows `LA4 arena wall and shared props` and `Jackal Sun-Archer`; LR92).

- `PR15-1`: Two bronze sun-mirror arena props.
- `PR15-2`: Linked Outrider gold pennant and tether-ribbon.
- `PR15-3`: Ignited Cinder Husk state.
- `PR15-4`: Neutral burrow-dig swirl.
- `PR15-5`: Streaming tan sand downdraft cone.

`PR16` (5 tiles, 5 pictures): Frostpeak Pass signature props and marks (`game-plan/boss-cards/LA5-frostpeak-pass.md`, row `LA5 signature props and mark variants`; LR92).

- `PR16-1`: Ettin 120 degree blind-side segments.
- `PR16-2`: Wall-rebound shard Bolt line glow.
- `PR16-3`: 1.0 L solid ice-spike clusters.
- `PR16-4`: Mortarman frost lock shards.
- `PR16-5`: Sled-Robber neutral broken trace-release ring.

`PR17` (6 tiles, 7 pictures): Ashen Citadel signature props and marks (`game-plan/boss-cards/LA6-ashen-citadel.md`, row `LA6 signature props and mark variants`; LR92).

- `PR17-1`: Basalt step plates: hot; cooled grey (two states, as the card names them) (2 pictures).
- `PR17-2`: 20 degree M2 heat-band wedge and white-hot jammed groove glow.
- `PR17-3`: Crossfire pale-gold broken foot rim.
- `PR17-4`: Cracked molten slab with smoke vent.
- `PR17-5`: 3.0 L Marshal banner aura in separated segments and 0.9 L ember rifts.
- `PR17-6`: Cooling molten-gold puddles.

`PR18` (6 tiles, 8 pictures): Gloaming Glade signature props and marks, part A (`game-plan/boss-cards/LA7-gloaming-glade.md`, row `Props and marks`; LR92).

- `PR18-1`: Planted spiral stone and its ivory-edged lee strip, the strip laid 2.1 L wide (LR471 (9) point 1).
- `PR18-2`: Vine arch pair with silver thread; its 0.25 s wilt (two states) (2 pictures).
- `PR18-3`: Bud with dotted growth circle; its crush puff (two states) (2 pictures).
- `PR18-4`: Harmless dust cloud haze.
- `PR18-5`: Stilt silk arch.
- `PR18-6`: Tiny toadstool entry rings.

`PR19` (4 tiles, 4 pictures): Gloaming Glade signature props and marks, part B (same row, and the stretched shadow from row `Signature poses`; LR92).

- `PR19-1`: The Courtier's exit hoof-mark, a small silver hoof-mark on the moss 1.0 L behind her.
- `PR19-2`: Burr patch.
- `PR19-3`: Blackthorn patch.
- `PR19-4`: The Hob-King's stretched shadow, an effect.

`PR20` (6 tiles, 8 pictures): Dawnreach Terrace signature props and marks, part A (`game-plan/boss-cards/LA8-dawnreach-terrace.md`, row `Props and marks`; LR92).

- `PR20-1`: Dawn Compass floor inlay.
- `PR20-2`: Loose drum and its neutral roll line; its break into gold dust (two states) (2 pictures).
- `PR20-3`: Four-gap Quake band.
- `PR20-4`: Compass bearing glints on the halo.
- `PR20-5`: Censer chain line; its haul-back refill (two states) (2 pictures).
- `PR20-6`: Watch hand line.

`PR21` (6 tiles, 7 pictures): Dawnreach Terrace signature props and marks, part B (same row; LR92).

- `PR21-1`: Statue head on the floor; the new head forming in the Seraph's arms from gold light (two states) (2 pictures).
- `PR21-2`: Guard square posts and shield gap.
- `PR21-3`: Astrolabe alignment.
- `PR21-4`: Rail network and junction glint.
- `PR21-5`: Gilt nail patch.
- `PR21-6`: The Arbiter's gold spark patch.

### Group 5 in detail: the lords

- Looks: for lands 2 to 6, phases II and III of each lord, beside the drawn phase I (`EN22-4` to `EN26-4`) on the page by code. The phase looks to show are listed per lord in `game-plan/ENEMIES-lords.md` `## What is to be drawn`. Lords 7 and 8 have their three phases from group 2 (`EN35`, `EN41`).
- Strips: every card of lords 2 to 8 and each of their two phase changes. The scope says three moments each; `game-plan/ENEMIES-lords.md` asks for every beat of a multi-beat strike. Where the card has two or three beats, the strip has one more moment per extra beat (judgment call, following the owner file): 4 moments for B3, B5, D5, D6, D7, F7, A1, A3, A5, A6, A7, G8, R4, R6 and 5 for R5 (PROPOSAL reading of the cards: one moment per separate live area in the strike, as the lords file now writes each card; B5 is the outward wake and the return to the drain seal, A1 the lance front and the rear spark arc at the stop; the reference chat checks the count against each card before drawing). Cards whose two fronts go live together (W6, B4, R8) stay at 3; the extra strike body keys some cards list (D7 has five) are the build's, not extra strip moments.
- Marks follow lead ruling LR17 as the lords file assigns them per card.
- What to pass in: the lord cut-out of the phase the card belongs to; the card's mark tile; the land floor. For a phase change, the cut-outs of both phases.
- The test, checkable without taste: each strip shows the moment the lords file names for that card (for example V2's narrow thrust; R5's numbered sides), named by a reviewer from the strip alone; a phase change ends on the next phase's look, parts ticked.

`EN59` (2 tiles, 2 pictures): The Horned Warden: phases II and III, beside the drawn phase I (`EN22-4`).

- `EN59-1`: Phase II.
- `EN59-2`: Phase III.

`EN60` (2 tiles, 2 pictures): The Drowned Baron: phases II and III, beside the drawn phase I (`EN23-4`).

- `EN60-1`: Phase II.
- `EN60-2`: Phase III.

`EN61` (2 tiles, 2 pictures): Pharaoh of Dust: phases II and III, beside the drawn phase I (`EN24-4`).

- `EN61-1`: Phase II.
- `EN61-2`: Phase III.

`EN62` (2 tiles, 2 pictures): The Winter Sovereign: phases II and III, beside the drawn phase I (`EN25-4`).

- `EN62-1`: Phase II.
- `EN62-2`: Phase III.

`EN63` (2 tiles, 2 pictures): The Ashen Monarch: phases II and III, beside the drawn phase I (`EN26-4` take 2).

- `EN63-1`: Phase II.
- `EN63-2`: Phase III.

`AT51` (4 tiles, 12 pictures): The Horned Warden strips, part 1 of 2.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT51-1` | The Horned Warden (phase as the card: `EN22-4`, EN59-1, EN59-2) | W1 Antler Rush | Short | 3 | Charge lane (`FX6-2`) | `game-plan/ENEMIES-lords.md`, `### W1. Antler Rush, The Horned Warden` |
| `AT51-2` | The Horned Warden (phase as the card: `EN22-4`, EN59-1, EN59-2) | W2 Crooked Axe | Short | 3 | Cone (`FX8-1`) | `game-plan/ENEMIES-lords.md`, `### W2. Crooked Axe, The Horned Warden` |
| `AT51-3` | The Horned Warden (phase as the card: `EN22-4`, EN59-1, EN59-2) | W3 Root Snare | Short | 3 | Landing ring (`FX6-6`) | `game-plan/ENEMIES-lords.md`, `### W3. Root Snare, The Horned Warden` |
| `AT51-4` | The Horned Warden (phase as the card: `EN22-4`, EN59-1, EN59-2) | W4 Call the Hunt | Short | 3 | dashed entry marks (`FX9-2`) | `game-plan/ENEMIES-lords.md`, `### W4. Call the Hunt, The Horned Warden` |

`AT52` (4 tiles, 12 pictures): The Horned Warden strips, part 2 of 2.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT52-1` | The Horned Warden (phase as the card: `EN22-4`, EN59-1, EN59-2) | W5 Cut Down the Trail | Short | 3 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### W5. Cut Down the Trail, The Horned Warden` |
| `AT52-2` | The Horned Warden (phase as the card: `EN22-4`, EN59-1, EN59-2) | W6 Crown in the Oak | Short | 3 | Charge lane (`FX6-2`) | `game-plan/ENEMIES-lords.md`, `### W6. Crown in the Oak, The Horned Warden` |
| `AT52-3` | The Horned Warden (`EN22-4` to EN59-1) | First phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Blackwood Weald: The Horned Warden` |
| `AT52-4` | The Horned Warden (EN59-1 to EN59-2) | Second phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Blackwood Weald: The Horned Warden` |

`AT53` (4 tiles, 13 pictures): The Drowned Baron strips, part 1 of 2.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT53-1` | The Drowned Baron (phase as the card: `EN23-4`, EN60-1, EN60-2) | B1 Anchor Fall | Short | 3 | Landing ring (`FX6-7`) | `game-plan/ENEMIES-lords.md`, `### B1. Anchor Fall, The Drowned Baron` |
| `AT53-2` | The Drowned Baron (phase as the card: `EN23-4`, EN60-1, EN60-2) | B2 Bog Gates | Short | 3 | Shockwave ring (`FX6-8`) | `game-plan/ENEMIES-lords.md`, `### B2. Bog Gates, The Drowned Baron` |
| `AT53-3` | The Drowned Baron (phase as the card: `EN23-4`, EN60-1, EN60-2) | B3 Mire Breath | Short, every beat | 4 | Landing ring (`FX6-6`) | `game-plan/ENEMIES-lords.md`, `### B3. Mire Breath, The Drowned Baron` |
| `AT53-4` | The Drowned Baron (phase as the card: `EN23-4`, EN60-1, EN60-2) | B4 Undertow Mooring | Short | 3 | Stampede lane (`FX6-4`) | `game-plan/ENEMIES-lords.md`, `### B4. Undertow Mooring, The Drowned Baron` |

`AT54` (4 tiles, 13 pictures): The Drowned Baron strips, part 2 of 2.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT54-1` | The Drowned Baron (phase as the card: `EN23-4`, EN60-1, EN60-2) | B5 The Toll Returns | Short, every beat | 4 | Shockwave ring (`FX6-8`) | `game-plan/ENEMIES-lords.md`, `### B5. The Toll Returns, The Drowned Baron` |
| `AT54-2` | The Drowned Baron (phase as the card: `EN23-4`, EN60-1, EN60-2) | B6 Empty Basin | Short | 3 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### B6. Empty Basin, The Drowned Baron` |
| `AT54-3` | The Drowned Baron (`EN23-4` to EN60-1) | First phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Blighted Mire: The Drowned Baron` |
| `AT54-4` | The Drowned Baron (EN60-1 to EN60-2) | Second phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Blighted Mire: The Drowned Baron` |

`AT55` (3 tiles, 9 pictures): Pharaoh of Dust strips, part 1 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT55-1` | Pharaoh of Dust (phase as the card: `EN24-4`, EN61-1, EN61-2) | D1 Twin Pillar Sight | Short | 3 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### D1. Twin Pillar Sight, Pharaoh of Dust` |
| `AT55-2` | Pharaoh of Dust (phase as the card: `EN24-4`, EN61-1, EN61-2) | D2 Sandstorm Wall | Short | 3 | Stampede lane (`FX6-4`) | `game-plan/ENEMIES-lords.md`, `### D2. Sandstorm Wall, Pharaoh of Dust` |
| `AT55-3` | Pharaoh of Dust (phase as the card: `EN24-4`, EN61-1, EN61-2) | D3 Beneath the Crown | Short | 3 | Landing ring (`FX6-6`) | `game-plan/ENEMIES-lords.md`, `### D3. Beneath the Crown, Pharaoh of Dust` |

`AT56` (3 tiles, 11 pictures): Pharaoh of Dust strips, part 2 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT56-1` | Pharaoh of Dust (phase as the card: `EN24-4`, EN61-1, EN61-2) | D4 Sarcophagus Mouth | Short | 3 | Landing ring (`FX6-7`) | `game-plan/ENEMIES-lords.md`, `### D4. Sarcophagus Mouth, Pharaoh of Dust` |
| `AT56-2` | Pharaoh of Dust (phase as the card: `EN24-4`, EN61-1, EN61-2) | D5 Crossed Horizons | Short, every beat | 4 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### D5. Crossed Horizons, Pharaoh of Dust` |
| `AT56-3` | Pharaoh of Dust (phase as the card: `EN24-4`, EN61-1, EN61-2) | D6 The Two Sand Glasses | Short, every beat | 4 | Landing ring (`FX6-7`) | `game-plan/ENEMIES-lords.md`, `### D6. The Two Sand Glasses, Pharaoh of Dust` |

`AT57` (3 tiles, 10 pictures): Pharaoh of Dust strips, part 3 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT57-1` | Pharaoh of Dust (phase as the card: `EN24-4`, EN61-1, EN61-2) | D7 Pillars of the Last Door | Short, every beat | 4 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### D7. Pillars of the Last Door, Pharaoh of Dust` |
| `AT57-2` | Pharaoh of Dust (`EN24-4` to EN61-1) | First phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Scorched Wastes: Pharaoh of Dust` |
| `AT57-3` | Pharaoh of Dust (EN61-1 to EN61-2) | Second phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Scorched Wastes: Pharaoh of Dust` |

`AT58` (3 tiles, 9 pictures): The Winter Sovereign strips, part 1 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT58-1` | The Winter Sovereign (phase as the card: `EN25-4`, EN62-1, EN62-2) | F1 Boreal Sweep | Short | 3 | Cone (`FX8-1`) | `game-plan/ENEMIES-lords.md`, `### F1. Boreal Sweep, The Winter Sovereign` |
| `AT58-2` | The Winter Sovereign (phase as the card: `EN25-4`, EN62-1, EN62-2) | F2 Needles in the Snow | Short | 3 | Landing ring (`FX6-7`) | `game-plan/ENEMIES-lords.md`, `### F2. Needles in the Snow, The Winter Sovereign` |
| `AT58-3` | The Winter Sovereign (phase as the card: `EN25-4`, EN62-1, EN62-2) | F3 Glacier Draws In | Short | 3 | neutral broken bracket (`FX9-3`) | `game-plan/ENEMIES-lords.md`, `### F3. Glacier Draws In, The Winter Sovereign` |

`AT59` (3 tiles, 9 pictures): The Winter Sovereign strips, part 2 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT59-1` | The Winter Sovereign (phase as the card: `EN25-4`, EN62-1, EN62-2) | F4 Low Diamonds | Short | 3 | Charge lane (`FX6-2`) | `game-plan/ENEMIES-lords.md`, `### F4. Low Diamonds, The Winter Sovereign` |
| `AT59-2` | The Winter Sovereign (phase as the card: `EN25-4`, EN62-1, EN62-2) | F5 Glass Faults | Short | 3 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### F5. Glass Faults, The Winter Sovereign` |
| `AT59-3` | The Winter Sovereign (phase as the card: `EN25-4`, EN62-1, EN62-2) | F6 Avalanche Gate | Short | 3 | Shockwave ring (`FX6-8`) | `game-plan/ENEMIES-lords.md`, `### F6. Avalanche Gate, The Winter Sovereign` |

`AT60` (3 tiles, 10 pictures): The Winter Sovereign strips, part 3 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT60-1` | The Winter Sovereign (phase as the card: `EN25-4`, EN62-1, EN62-2) | F7 Crown of Rime | Short, every beat | 4 | Shockwave ring (`FX6-8`) | `game-plan/ENEMIES-lords.md`, `### F7. Crown of Rime, The Winter Sovereign` |
| `AT60-2` | The Winter Sovereign (`EN25-4` to EN62-1) | First phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Frostpeak Pass: The Winter Sovereign` |
| `AT60-3` | The Winter Sovereign (EN62-1 to EN62-2) | Second phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Frostpeak Pass: The Winter Sovereign` |

`AT61` (3 tiles, 11 pictures): The Ashen Monarch strips, part 1 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT61-1` | The Ashen Monarch (phase as the card: `EN26-4` take 2, EN63-1, EN63-2) | A1 Furnace Lance | Short, every beat | 4 | Charge lane (`FX6-2`) and the rear spark Cone (`FX8-1`), marked before the stop | `game-plan/ENEMIES-lords.md`, `### A1. Furnace Lance, The Ashen Monarch` |
| `AT61-2` | The Ashen Monarch (phase as the card: `EN26-4` take 2, EN63-1, EN63-2) | A2 Iron Thurible | Short | 3 | Cone (`FX8-1`) | `game-plan/ENEMIES-lords.md`, `### A2. Iron Thurible, The Ashen Monarch` |
| `AT61-3` | The Ashen Monarch (phase as the card: `EN26-4` take 2, EN63-1, EN63-2) | A3 Bellows Close | Short, every beat | 4 | Shockwave ring (`FX6-8`) | `game-plan/ENEMIES-lords.md`, `### A3. Bellows Close, The Ashen Monarch` |

`AT62` (3 tiles, 11 pictures): The Ashen Monarch strips, part 2 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT62-1` | The Ashen Monarch (phase as the card: `EN26-4` take 2, EN63-1, EN63-2) | A4 Rake the Furnace | Short | 3 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### A4. Rake the Furnace, The Ashen Monarch` |
| `AT62-2` | The Ashen Monarch (phase as the card: `EN26-4` take 2, EN63-1, EN63-2) | A5 Ember Litany | Short, every beat | 4 | Landing ring (`FX6-7`) | `game-plan/ENEMIES-lords.md`, `### A5. Ember Litany, The Ashen Monarch` |
| `AT62-3` | The Ashen Monarch (phase as the card: `EN26-4` take 2, EN63-1, EN63-2) | A6 Hung Chain | Short, every beat | 4 | Landing ring disk (`FX6-7`) and Cone (`FX8-1`) | `game-plan/ENEMIES-lords.md`, `### A6. Hung Chain, The Ashen Monarch` |

`AT63` (3 tiles, 10 pictures): The Ashen Monarch strips, part 3 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT63-1` | The Ashen Monarch (phase as the card: `EN26-4` take 2, EN63-1, EN63-2) | A7 Last Draught | Short, every beat | 4 | Stampede lane (`FX6-5`) | `game-plan/ENEMIES-lords.md`, `### A7. Last Draught, The Ashen Monarch` |
| `AT63-2` | The Ashen Monarch (`EN26-4` take 2 to EN63-1) | First phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Ashen Citadel: The Ashen Monarch` |
| `AT63-3` | The Ashen Monarch (EN63-1 to EN63-2) | Second phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Ashen Citadel: The Ashen Monarch` |

`AT64` (4 tiles, 12 pictures): The Gloaming Queen strips, part 1 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT64-1` | The Gloaming Queen (phase as the card: EN35-1, EN35-2, EN35-3) | G1 Thorn Courtesy | Short | 3 | Cone (`FX8-1`) | `game-plan/ENEMIES-lords.md`, `### G1. Thorn Courtesy, The Gloaming Queen` |
| `AT64-2` | The Gloaming Queen (phase as the card: EN35-1, EN35-2, EN35-3) | G2 Mirror Court | Short | 3 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### G2. Mirror Court, The Gloaming Queen` |
| `AT64-3` | The Gloaming Queen (phase as the card: EN35-1, EN35-2, EN35-3) | G3 Bad Ground for Dancing | Short | 3 | Landing ring (`FX6-6`) | `game-plan/ENEMIES-lords.md`, `### G3. Bad Ground for Dancing, The Gloaming Queen` |
| `AT64-4` | The Gloaming Queen (phase as the card: EN35-1, EN35-2, EN35-3) | G4 Loose the Pale Hunt | Short | 3 | dashed entry marks (`FX9-2`) | `game-plan/ENEMIES-lords.md`, `### G4. Loose the Pale Hunt, The Gloaming Queen` |

`AT65` (3 tiles, 9 pictures): The Gloaming Queen strips, part 2 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT65-1` | The Gloaming Queen (phase as the card: EN35-1, EN35-2, EN35-3) | G5 Kindly Lie | Short | 3 | Landing ring (`FX6-6`) | `game-plan/ENEMIES-lords.md`, `### G5. Kindly Lie, The Gloaming Queen` |
| `AT65-2` | The Gloaming Queen (phase as the card: EN35-1, EN35-2, EN35-3) | G6 Thorn Through Glass | Short | 3 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### G6. Thorn Through Glass, The Gloaming Queen` |
| `AT65-3` | The Gloaming Queen (phase as the card: EN35-1, EN35-2, EN35-3) | G7 Silver Footfall | Short | 3 | Landing ring (`FX6-6`) | `game-plan/ENEMIES-lords.md`, `### G7. Silver Footfall, The Gloaming Queen` |

`AT66` (3 tiles, 10 pictures): The Gloaming Queen strips, part 3 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT66-1` | The Gloaming Queen (phase as the card: EN35-1, EN35-2, EN35-3) | G8 Last Court | Short, every beat | 4 | Cone (`FX8-1`) | `game-plan/ENEMIES-lords.md`, `### G8. Last Court, The Gloaming Queen` |
| `AT66-2` | The Gloaming Queen (EN35-1 to EN35-2) | First phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Gloaming Glade: The Gloaming Queen` |
| `AT66-3` | The Gloaming Queen (EN35-2 to EN35-3) | Second phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Gloaming Glade: The Gloaming Queen` |

`AT67` (4 tiles, 13 pictures): The Dawn Archon strips, part 1 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT67-1` | The Dawn Archon (phase as the card: EN41-1, EN41-2, EN41-3) | R1 Justiciar Point | Short | 3 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### R1. Justiciar Point, The Dawn Archon` |
| `AT67-2` | The Dawn Archon (phase as the card: EN41-1, EN41-2, EN41-3) | R2 Divide the Terrace | Short | 3 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### R2. Divide the Terrace, The Dawn Archon` |
| `AT67-3` | The Dawn Archon (phase as the card: EN41-1, EN41-2, EN41-3) | R3 Procession of Blades | Short | 3 | Stampede lane (`FX6-5`) | `game-plan/ENEMIES-lords.md`, `### R3. Procession of Blades, The Dawn Archon` |
| `AT67-4` | The Dawn Archon (phase as the card: EN41-1, EN41-2, EN41-3) | R4 Marble Sentence | Short, every beat | 4 | Stampede lane (`FX6-5`) | `game-plan/ENEMIES-lords.md`, `### R4. Marble Sentence, The Dawn Archon` |

`AT68` (3 tiles, 12 pictures): The Dawn Archon strips, part 2 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT68-1` | The Dawn Archon (phase as the card: EN41-1, EN41-2, EN41-3) | R5 The Three Edicts | Short, every beat | 5 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### R5. The Three Edicts, The Dawn Archon` |
| `AT68-2` | The Dawn Archon (phase as the card: EN41-1, EN41-2, EN41-3) | R6 First Light | Short, every beat | 4 | Cone (`FX8-1`) | `game-plan/ENEMIES-lords.md`, `### R6. First Light, The Dawn Archon` |
| `AT68-3` | The Dawn Archon (phase as the card: EN41-1, EN41-2, EN41-3) | R7 Hinge Line | Short | 3 | Bolt line (`FX6-1`) | `game-plan/ENEMIES-lords.md`, `### R7. Hinge Line, The Dawn Archon` |

`AT69` (3 tiles, 9 pictures): The Dawn Archon strips, part 3 of 3.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT69-1` | The Dawn Archon (phase as the card: EN41-1, EN41-2, EN41-3) | R8 A Terrace Apart | Short | 3 | Cone (`FX8-1`) | `game-plan/ENEMIES-lords.md`, `### R8. A Terrace Apart, The Dawn Archon` |
| `AT69-2` | The Dawn Archon (EN41-1 to EN41-2) | First phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Dawnreach Terrace: The Dawn Archon` |
| `AT69-3` | The Dawn Archon (EN41-2 to EN41-3) | Second phase change | Short | 3 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Dawnreach Terrace: The Dawn Archon` |

The defeat of each lord of lands 2 to 8 (LR92), one strip a lord, the six keys K1 to K6 of each lord's `Death and reward` line in `game-plan/ENEMIES-lords.md` (counted by script: six for every lord). His words of Nov 28, about 5:20 PM MT: "we have yet to find what all the enemy attacks are going to look like that should definitely be planned for" [yet to find = yet to define].

- What to pass in: the lord's phase III cut-out; the land floor.
- The test, checkable without taste: a reviewer names each key from the strip against the line; the body stays one body; nothing in the last key reads as standing or as a danger mark.

`AT88` (4 tiles, 24 pictures): Lord defeats, part one: the Horned Warden, the Drowned Baron, Pharaoh of Dust, the Winter Sovereign (LR92).

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT88-1` | The Horned Warden (EN59-2, phase III) | Defeat, K1 to K6 (LR92) | Full | 6 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Blackwood Weald: The Horned Warden`, `Death and reward` |
| `AT88-2` | The Drowned Baron (EN60-2, phase III) | Defeat, K1 to K6 (LR92) | Full | 6 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Blighted Mire: The Drowned Baron`, `Death and reward` |
| `AT88-3` | Pharaoh of Dust (EN61-2, phase III) | Defeat, K1 to K6 (LR92) | Full | 6 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Scorched Wastes: Pharaoh of Dust`, `Death and reward` |
| `AT88-4` | The Winter Sovereign (EN62-2, phase III) | Defeat, K1 to K6 (LR92) | Full | 6 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Frostpeak Pass: The Winter Sovereign`, `Death and reward` |

`AT89` (3 tiles, 18 pictures): Lord defeats, part two: the Ashen Monarch, the Gloaming Queen, the Dawn Archon (LR92).

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT89-1` | The Ashen Monarch (EN63-2, phase III) | Defeat, K1 to K6 (LR92) | Full | 6 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Ashen Citadel: The Ashen Monarch`, `Death and reward` |
| `AT89-2` | The Gloaming Queen (EN35-3, phase III) | Defeat, K1 to K6 (LR92) | Full | 6 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Gloaming Glade: The Gloaming Queen`, `Death and reward` |
| `AT89-3` | The Dawn Archon (EN41-3, phase III) | Defeat, K1 to K6 (LR92) | Full | 6 | no danger mark | `game-plan/ENEMIES-lords.md`, `## Dawnreach Terrace: The Dawn Archon`, `Death and reward` |

Conditional, not in any count above: the back three-quarter views of the lords (LR92), drawn only if Vane's facing trial `EN42` passes its test. One tile for each phase of each lord, 24 tiles and 24 pictures (MEASURED from this list), group 5, after `AT88` and `AT89`. If the trial fails, none is drawn.

- Castellan Vane, from `EN6` take 2: phases I, II and III, 3 tiles.
- The Horned Warden, from `EN22-4` and its group 5 phase sheet: phases I, II and III, 3 tiles.
- The Drowned Baron, from `EN23-4` and its phase sheet: phases I, II and III, 3 tiles.
- Pharaoh of Dust, from `EN24-4` and its phase sheet: phases I, II and III, 3 tiles.
- The Winter Sovereign, from `EN25-4` and its phase sheet: phases I, II and III, 3 tiles.
- The Ashen Monarch, from `EN26-4` take 2 and its phase sheet: phases I, II and III, 3 tiles.
- The Gloaming Queen, from `EN35`: phases I, II and III, 3 tiles.
- The Dawn Archon, from `EN41`: phases I, II and III, 3 tiles.

### Group 6 in detail: the harder versions

- Stronger forms of the bosses of lands 2 to 8 (42), two sheets of three per land as `game-plan/ENEMIES-bosses.md` `## 6. What is to be drawn` proposes, each set beside its plain form on the page by code (judgment call: beside by code, so the plain form is not drawn again). Each changed attack as a strip of three moments. The changed attack is the role's stronger-form card (B4, M4, Bo4, S4, W4, R4) as the land's card dresses it; where a land card names a different one, the land card wins.
- Tougher regulars of lands 2 to 8 (70, `game-plan/ENEMIES-rosters.md` art count table), two sheets of five per land; each tougher form's look is on its regular's `Tougher tier` line. Tested beside its first form at phone size by code.
- Veteran trim of the 16 named elites (`game-plan/ENEMIES-rosters.md` art count notes; the trim rule in `game-plan/ENEMIES-elites.md` `## Shared rules for all 16 named elites`): one readable added part each, not colour alone.
- What to pass in: the plain form's cut-out (for identity); the written change.
- The test, checkable without taste: at upright phone game size, a reviewer tells the harder form from the plain one for every pair, by code-placed pairs shown without labels; no added part or trim uses the reserved colour (by code).

`EN64` (3 tiles, 3 pictures): Blackwood Weald stronger forms, part A: Hollow Sentinel, Briar Huntmistress, Rotcap Sporemother.

- `EN64-1`: Hollow Sentinel, stronger form.
- `EN64-2`: Briar Huntmistress, stronger form.
- `EN64-3`: Rotcap Sporemother, stronger form.

`EN65` (3 tiles, 3 pictures): Blackwood Weald stronger forms, part B: Hollowmoon Owl, Wolfmother Thane, Reliquary Hart.

- `EN65-1`: Hollowmoon Owl, stronger form.
- `EN65-2`: Wolfmother Thane, stronger form.
- `EN65-3`: Reliquary Hart, stronger form.

`EN66` (3 tiles, 3 pictures): Blighted Mire stronger forms, part A: Drowned Colossus, Fen Hydra-Spawn, Marsh-Gas Ferryman.

- `EN66-1`: Drowned Colossus, stronger form.
- `EN66-2`: Fen Hydra-Spawn, stronger form.
- `EN66-3`: Marsh-Gas Ferryman, stronger form.

`EN67` (3 tiles, 3 pictures): Blighted Mire stronger forms, part B: Bloodfen Mosquito Queen, Drowned Bell-Captain, Toadback Smuggler.

- `EN67-1`: Bloodfen Mosquito Queen, stronger form.
- `EN67-2`: Drowned Bell-Captain, stronger form.
- `EN67-3`: Toadback Smuggler, stronger form.

`EN68` (3 tiles, 3 pictures): Scorched Wastes stronger forms, part A: Giant Dune Scorpion, Jackal Sun-Archer, Cinder Dung-Roller.

- `EN68-1`: Giant Dune Scorpion, stronger form.
- `EN68-2`: Jackal Sun-Archer, stronger form.
- `EN68-3`: Cinder Dung-Roller, stronger form.

`EN69` (3 tiles, 3 pictures): Scorched Wastes stronger forms, part B: Great Roc, Sand-Khan of the Jackals, Gold-Thief on a Sand Strider.

- `EN69-1`: Great Roc, stronger form.
- `EN69-2`: Sand-Khan of the Jackals, stronger form.
- `EN69-3`: Gold-Thief on a Sand Strider, stronger form.

`EN70` (3 tiles, 3 pictures): Frostpeak Pass stronger forms, part A: Avalanche Ettin, Frostbow Draugr, Icebound Mortarman.

- `EN70-1`: Avalanche Ettin, stronger form.
- `EN70-2`: Frostbow Draugr, stronger form.
- `EN70-3`: Icebound Mortarman, stronger form.

`EN71` (3 tiles, 3 pictures): Frostpeak Pass stronger forms, part B: Crag Wyvern Matriarch, Mammoth Bull, Draugr Sled-Robber.

- `EN71-1`: Crag Wyvern Matriarch, stronger form.
- `EN71-2`: Mammoth Bull, stronger form.
- `EN71-3`: Draugr Sled-Robber, stronger form.

`EN72` (3 tiles, 3 pictures): Ashen Citadel stronger forms, part A: Basalt Behemoth, Ruin Arbalester, Twin Forge-Wardens.

- `EN72-1`: Basalt Behemoth, stronger form.
- `EN72-2`: Ruin Arbalester, stronger form.
- `EN72-3`: Twin Forge-Wardens, stronger form.

`EN73` (3 tiles, 3 pictures): Ashen Citadel stronger forms, part B: Ember Wyrm, Marshal of Ruin, Ashen Tithe-Rider.

- `EN73-1`: Ember Wyrm, stronger form.
- `EN73-2`: Marshal of Ruin, stronger form.
- `EN73-3`: Ashen Tithe-Rider, stronger form.

`EN74` (3 tiles, 3 pictures): Gloaming Glade stronger forms, part A: Briar Boggart, Lantern Courtier, Spore Duchess.

- `EN74-1`: Briar Boggart, stronger form.
- `EN74-2`: Lantern Courtier, stronger form.
- `EN74-3`: Spore Duchess, stronger form.

`EN75` (3 tiles, 3 pictures): Gloaming Glade stronger forms, part B: Death's-Head Moth, Hollow Herald, Gilded Hob-King.

- `EN75-1`: Death's-Head Moth, stronger form.
- `EN75-2`: Hollow Herald, stronger form.
- `EN75-3`: Gilded Hob-King, stronger form.

`EN76` (3 tiles, 3 pictures): Dawnreach Terrace stronger forms, part A: Colossus of the Gate, Arbiter of Rays, Thurifer.

- `EN76-1`: Colossus of the Gate, stronger form.
- `EN76-2`: Arbiter of Rays, stronger form.
- `EN76-3`: Thurifer, stronger form.

`EN77` (3 tiles, 3 pictures): Dawnreach Terrace stronger forms, part B: Seraph of the Long Watch, Hierarch of the Host, Treasury Chariot.

- `EN77-1`: Seraph of the Long Watch, stronger form.
- `EN77-2`: Hierarch of the Host, stronger form.
- `EN77-3`: Treasury Chariot, stronger form.

`AT70` (3 tiles, 9 pictures): Blackwood Weald stronger-form attacks, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT70-1` | Hollow Sentinel, stronger (EN64-1) | B4 Twin Charge, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Hollow Sentinel (Breaker)` |
| `AT70-2` | Briar Huntmistress, stronger (EN64-2) | M4 Bolt Wall, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Briar Huntmistress (Marksman)` |
| `AT70-3` | Rotcap Sporemother, stronger (EN64-3) | Bo4 Great Barrel, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Rotcap Sporemother (Bombardier)` |

`AT71` (3 tiles, 9 pictures): Blackwood Weald stronger-form attacks, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT71-1` | Hollowmoon Owl, stronger (EN65-1) | S4 Cross Swoop, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Hollowmoon Owl (Skylord)` |
| `AT71-2` | Wolfmother Thane, stronger (EN65-2) | W4 Muster Line, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Wolfmother Thane (Warlord)` |
| `AT71-3` | Reliquary Hart, stronger (EN65-3) | R4 Cart Fishtail, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA2-blackwood-weald.md`, `### Reliquary Hart (Runner)` |

`AT72` (3 tiles, 9 pictures): Blighted Mire stronger-form attacks, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT72-1` | Drowned Colossus, stronger (EN66-1) | B4 Twin Charge, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Drowned Colossus (Breaker)` |
| `AT72-2` | Fen Hydra-Spawn, stronger (EN66-2) | M4 Bolt Wall, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Fen Hydra-Spawn (Marksman)` |
| `AT72-3` | Marsh-Gas Ferryman, stronger (EN66-3) | Bo4 Great Barrel, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Marsh-Gas Ferryman (Bombardier)` |

`AT73` (3 tiles, 9 pictures): Blighted Mire stronger-form attacks, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT73-1` | Bloodfen Mosquito Queen, stronger (EN67-1) | S4 Cross Swoop, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Bloodfen Mosquito Queen (Skylord)` |
| `AT73-2` | Drowned Bell-Captain, stronger (EN67-2) | W4 Muster Line, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Drowned Bell-Captain (Warlord)` |
| `AT73-3` | Toadback Smuggler, stronger (EN67-3) | R4 Cart Fishtail, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA3-blighted-mire.md`, `### Toadback Smuggler (Runner)` |

`AT74` (3 tiles, 9 pictures): Scorched Wastes stronger-form attacks, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT74-1` | Giant Dune Scorpion, stronger (EN68-1) | B4 Twin Charge, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Giant Dune Scorpion (Breaker)` |
| `AT74-2` | Jackal Sun-Archer, stronger (EN68-2) | M4 Bolt Wall, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Jackal Sun-Archer (Marksman)` |
| `AT74-3` | Cinder Dung-Roller, stronger (EN68-3) | Bo4 Great Barrel, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Cinder Dung-Roller (Bombardier)` |

`AT75` (3 tiles, 9 pictures): Scorched Wastes stronger-form attacks, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT75-1` | Great Roc, stronger (EN69-1) | S4 Cross Swoop, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Great Roc (Skylord)` |
| `AT75-2` | Sand-Khan of the Jackals, stronger (EN69-2) | W4 Muster Line, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Sand-Khan of the Jackals (Warlord)` |
| `AT75-3` | Gold-Thief on a Sand Strider, stronger (EN69-3) | R4 Cart Fishtail, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA4-scorched-wastes.md`, `### Gold-Thief on a Sand Strider (Runner)` |

`AT76` (3 tiles, 9 pictures): Frostpeak Pass stronger-form attacks, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT76-1` | Avalanche Ettin, stronger (EN70-1) | B4 Twin Charge, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Avalanche Ettin (Breaker)` |
| `AT76-2` | Frostbow Draugr, stronger (EN70-2) | M4 Bolt Wall, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Frostbow Draugr (Marksman)` |
| `AT76-3` | Icebound Mortarman, stronger (EN70-3) | Bo4 Great Barrel, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Icebound Mortarman (Bombardier)` |

`AT77` (3 tiles, 9 pictures): Frostpeak Pass stronger-form attacks, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT77-1` | Crag Wyvern Matriarch, stronger (EN71-1) | S4 Cross Swoop, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Crag Wyvern Matriarch (Skylord)` |
| `AT77-2` | Mammoth Bull, stronger (EN71-2) | W4 Muster Line, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Mammoth Bull (Warlord)` |
| `AT77-3` | Draugr Sled-Robber, stronger (EN71-3) | R4 Cart Fishtail, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA5-frostpeak-pass.md`, `### Draugr Sled-Robber (Runner)` |

`AT78` (3 tiles, 9 pictures): Ashen Citadel stronger-form attacks, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT78-1` | Basalt Behemoth, stronger (EN72-1) | B4 Twin Charge, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Basalt Behemoth (Breaker)` |
| `AT78-2` | Ruin Arbalester, stronger (EN72-2) | M4 Bolt Wall, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Ruin Arbalester (Marksman)` |
| `AT78-3` | Twin Forge-Wardens, stronger (EN72-3) | Bo4 Great Barrel, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Twin Forge-Wardens (Bombardier)` |

`AT79` (3 tiles, 9 pictures): Ashen Citadel stronger-form attacks, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT79-1` | Ember Wyrm, stronger (EN73-1) | S4 Cross Swoop, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Ember Wyrm (Skylord)` |
| `AT79-2` | Marshal of Ruin, stronger (EN73-2) | W4 Muster Line, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Marshal of Ruin (Warlord)` |
| `AT79-3` | Ashen Tithe-Rider, stronger (EN73-3) | R4 Cart Fishtail, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA6-ashen-citadel.md`, `### Ashen Tithe-Rider (Runner)` |

`AT80` (3 tiles, 9 pictures): Gloaming Glade stronger-form attacks, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT80-1` | Briar Boggart, stronger (EN74-1) | B4 Twin Charge, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Briar Boggart (Breaker)` |
| `AT80-2` | Lantern Courtier, stronger (EN74-2) | M4 Bolt Wall, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Lantern Courtier (Marksman)` |
| `AT80-3` | Spore Duchess, stronger (EN74-3) | Bo4 Great Barrel, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Spore Duchess (Bombardier)` |

`AT81` (3 tiles, 9 pictures): Gloaming Glade stronger-form attacks, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT81-1` | Death's-Head Moth, stronger (EN75-1) | S4 Cross Swoop, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Death's-Head Moth (Skylord)` |
| `AT81-2` | Hollow Herald, stronger (EN75-2) | W4 Muster Line, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Hollow Herald (Warlord)` |
| `AT81-3` | Gilded Hob-King, stronger (EN75-3) | R4 Cart Fishtail, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA7-gloaming-glade.md`, `## Gilded Hob-King (Runner)` |

`AT82` (3 tiles, 9 pictures): Dawnreach Terrace stronger-form attacks, part A.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT82-1` | Colossus of the Gate, stronger (EN76-1) | B4 Twin Charge, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Colossus of the Gate (Breaker)` |
| `AT82-2` | Arbiter of Rays, stronger (EN76-2) | M4 Bolt Wall, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Arbiter of Rays (Marksman)` |
| `AT82-3` | Thurifer, stronger (EN76-3) | Bo4 Great Barrel, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Thurifer (Bombardier)` |

`AT83` (3 tiles, 9 pictures): Dawnreach Terrace stronger-form attacks, part B.

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT83-1` | Seraph of the Long Watch, stronger (EN77-1) | S4 Cross Swoop, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Seraph of the Long Watch (Skylord)` |
| `AT83-2` | Hierarch of the Host, stronger (EN77-2) | W4 Muster Line, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Hierarch of the Host (Warlord)` |
| `AT83-3` | Treasury Chariot, stronger (EN77-3) | R4 Cart Fishtail, as the land dresses it | Short | 3 | as the card | `game-plan/boss-cards/LA8-dawnreach-terrace.md`, `## Treasury Chariot (Runner)` |

`EN78` (5 tiles, 5 pictures): Blackwood Weald tougher regulars, part A (met from level 6).

- `EN78-1`: Briar Thrall, tougher.
- `EN78-2`: Dire Wolf, tougher.
- `EN78-3`: Barkskin Treant, tougher.
- `EN78-4`: Thorn Archer, tougher.
- `EN78-5`: Spore Puff, tougher.

`EN79` (5 tiles, 5 pictures): Blackwood Weald tougher regulars, part B (met from level 6).

- `EN79-1`: Bramble Pod, tougher.
- `EN79-2`: Coven Hexer, tougher.
- `EN79-3`: Night Owlkin, tougher.
- `EN79-4`: Root Creeper, tougher.
- `EN79-5`: Relic Stag, tougher.

`EN80` (5 tiles, 5 pictures): Blighted Mire tougher regulars, part A (met from level 6).

- `EN80-1`: Bog Drowned, tougher.
- `EN80-2`: Marsh Leech, tougher.
- `EN80-3`: Mire Troll, tougher.
- `EN80-4`: Venom Toad, tougher.
- `EN80-5`: Bloat Corpse, tougher.

`EN81` (5 tiles, 5 pictures): Blighted Mire tougher regulars, part B (met from level 6).

- `EN81-1`: Leech Broodmother, tougher.
- `EN81-2`: Swamp Hag, tougher.
- `EN81-3`: Plague Mosquito, tougher.
- `EN81-4`: Mud Lurker, tougher.
- `EN81-5`: Sunken Peddler, tougher.

`EN82` (5 tiles, 5 pictures): Scorched Wastes tougher regulars, part A (met from level 6).

- `EN82-1`: Sand Skitterer, tougher.
- `EN82-2`: Jackal Raider, tougher.
- `EN82-3`: Sandstone Golem, tougher.
- `EN82-4`: Sun-Cult Archer, tougher.
- `EN82-5`: Cinder Scarab, tougher.

`EN83` (5 tiles, 5 pictures): Scorched Wastes tougher regulars, part B (met from level 6).

- `EN83-1`: Dune Scorpion, tougher.
- `EN83-2`: Sand Wraith, tougher.
- `EN83-3`: Mirage Priest, tougher.
- `EN83-4`: Desert Roc-Chick, tougher.
- `EN83-5`: Dune Wyrmling, tougher.

`EN84` (5 tiles, 5 pictures): Frostpeak Pass tougher regulars, part A (met from level 6).

- `EN84-1`: Frost Draugr, tougher.
- `EN84-2`: Snow Stalker, tougher.
- `EN84-3`: Icebound Huskarl, tougher.
- `EN84-4`: Rime Javelineer, tougher.
- `EN84-5`: Shatter Wisp, tougher.

`EN85` (5 tiles, 5 pictures): Frostpeak Pass tougher regulars, part B (met from level 6).

- `EN85-1`: Glacial Ram, tougher.
- `EN85-2`: Frost Revenant, tougher.
- `EN85-3`: Runecarver, tougher.
- `EN85-4`: Crag Wyvern, tougher.
- `EN85-5`: Ice Burrower, tougher.

`EN86` (5 tiles, 5 pictures): Ashen Citadel tougher regulars, part A (met from level 6).

- `EN86-1`: Ash Thrall, tougher.
- `EN86-2`: Hellhound, tougher.
- `EN86-3`: Obsidian Knight, tougher.
- `EN86-4`: Cinder Acolyte, tougher.
- `EN86-5`: Magma Imp, tougher.

`EN87` (5 tiles, 5 pictures): Ashen Citadel tougher regulars, part B (met from level 6).

- `EN87-1`: Iron Juggernaut, tougher.
- `EN87-2`: Ember Husk, tougher.
- `EN87-3`: Dread Herald, tougher.
- `EN87-4`: Banner of Ruin, tougher.
- `EN87-5`: Ash Drake, tougher.

`EN88` (5 tiles, 5 pictures): Gloaming Glade tougher regulars, part A (met from level 6).

- `EN88-1`: Redcap Cutthroat, tougher.
- `EN88-2`: Gloam Hound, tougher.
- `EN88-3`: Blackthorn Knight, tougher.
- `EN88-4`: Will-o'-Wisp, tougher.
- `EN88-5`: Cap-Blight Toadstool, tougher.

`EN89` (5 tiles, 5 pictures): Gloaming Glade tougher regulars, part B (met from level 6).

- `EN89-1`: Glamour Changeling, tougher.
- `EN89-2`: Ring-Weaver, tougher.
- `EN89-3`: Gloom Piper, tougher.
- `EN89-4`: Dusk Moth, tougher.
- `EN89-5`: Gilded Hob, tougher.

`EN90` (5 tiles, 5 pictures): Dawnreach Terrace tougher regulars, part A (met from level 6).

- `EN90-1`: Marble Acolyte, tougher.
- `EN90-2`: Sun-Wheel, tougher.
- `EN90-3`: Marble Praetor, tougher.
- `EN90-4`: Choir Cantor, tougher.
- `EN90-5`: Votive Censer, tougher.

`EN91` (5 tiles, 5 pictures): Dawnreach Terrace tougher regulars, part B (met from level 6).

- `EN91-1`: Dawn Lancer, tougher.
- `EN91-2`: Shattered Idol, tougher.
- `EN91-3`: Gate Prelate, tougher.
- `EN91-4`: Standard of Dawn, tougher.
- `EN91-5`: Winged Sentinel, tougher.

`EN92` (6 tiles, 6 pictures): Named elites in veteran trim (from level 6), part A.

- `EN92-1`: Ironclad Captain, veteran trim.
- `EN92-2`: Houndmaster, veteran trim.
- `EN92-3`: Alpha Dire Wolf, veteran trim.
- `EN92-4`: Elder Briar Witch, veteran trim.
- `EN92-5`: Bile-Belly Troll, veteran trim.
- `EN92-6`: Coven Mire-Witch, veteran trim.

`EN93` (6 tiles, 6 pictures): Named elites in veteran trim (from level 6), part B.

- `EN93-1`: Obsidian Scarab-Guard, veteran trim.
- `EN93-2`: Sun-Priestess, veteran trim.
- `EN93-3`: Frost Giant Jarl, veteran trim.
- `EN93-4`: Blizzard Caller, veteran trim.
- `EN93-5`: Dread Champion, veteran trim.
- `EN93-6`: Brimstone Warlock, veteran trim.

`EN94` (4 tiles, 4 pictures): Named elites in veteran trim (from level 6), part C.

- `EN94-1`: Huntsman of the Glade, veteran trim.
- `EN94-2`: Lady of the Ring, veteran trim.
- `EN94-3`: Judicator of the Gate, veteran trim.
- `EN94-4`: Seraph of the Choir, veteran trim.

The added attack beat of each veteran elite (LR92; the beat is each elite card's `Changes` line under LR54 in `game-plan/ENEMIES-elites.md`; all 16 have one, checked by script), short strips of three moments on the veteran trim body. His words of Nov 28, about 5:20 PM MT: "we have yet to find what all the enemy attacks are going to look like that should definitely be planned for" [yet to find = yet to define].

- What to pass in: the veteran trim cut-out from `EN92` to `EN94`; the plain card's strip from group 3 for the pose; the card's mark tile; the land floor.
- The test, checkable without taste: a reviewer tells the added beat from the plain card at a glance, by code-placed pairs shown without labels; the mark is the card's.

`AT90` (6 tiles, 18 pictures): Veteran elites' added attack beats, part A (LR92).

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT90-1` | Ironclad Captain, veteran trim (EN92-1) | Backhand Follow-Through, the added beat of Heavy Cleave (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Heavy Cleave, Ironclad Captain` |
| `AT90-2` | Houndmaster, veteran trim (EN92-2) | Cross-Snap, the added beat of Chain-Collar Lash (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Chain-Collar Lash, Houndmaster` |
| `AT90-3` | Alpha Dire Wolf, veteran trim (EN92-3) | Fourth Snapping Lunge, the added beat of Triple Briar Lunge (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Triple Briar Lunge, Alpha Dire Wolf` |
| `AT90-4` | Elder Briar Witch, veteran trim (EN92-4) | Double-X Volley, the added beat of Crossed Hex-Wands (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Crossed Hex-Wands, Elder Briar Witch` |
| `AT90-5` | Bile-Belly Troll, veteran trim (EN92-5) | Flank Bile Spill, the added beat of Belly Belch (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Belly Belch, Bile-Belly Troll` |
| `AT90-6` | Coven Mire-Witch, veteran trim (EN92-6) | Three-Ring Snare, the added beat of Mire Grasp (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Mire Grasp, Coven Mire-Witch` |

`AT91` (6 tiles, 18 pictures): Veteran elites' added attack beats, part B (LR92).

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT91-1` | Obsidian Scarab-Guard, veteran trim (EN93-1) | Turnback Lance, the added beat of Obsidian Lance-Charge (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Obsidian Lance-Charge, Obsidian Scarab-Guard` |
| `AT91-2` | Sun-Priestess, veteran trim (EN93-2) | Four-Way Solar Cross, the added beat of Sunburst Split-Orb (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Sunburst Split-Orb, Sun-Priestess` |
| `AT91-3` | Frost Giant Jarl, veteran trim (EN93-3) | Jarl Frost-Splinters, five rays, the added beat of Glacial Cleave (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Glacial Cleave, Frost Giant Jarl` |
| `AT91-4` | Blizzard Caller, veteran trim (EN93-4) | Staggered Twin-Wave, the added beat of Crystal Hail Fan (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Crystal Hail Fan, Blizzard Caller` |
| `AT91-5` | Dread Champion, veteran trim (EN93-5) | Ashen Finality, the added beat of X-Cleave Finish (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### X-Cleave Finish, Dread Champion` |
| `AT91-6` | Brimstone Warlock, veteran trim (EN93-6) | Cinder Burst, the added beat of Tri-Orb Barrage (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Tri-Orb Barrage, Brimstone Warlock` |

`AT92` (4 tiles, 12 pictures): Veteran elites' added attack beats, part C (LR92).

| Code and tile | Body | Card | Full or short | Moments | Mark | Card source |
|---|---|---|---|---|---|---|
| `AT92-1` | Huntsman of the Glade, veteran trim (EN94-1) | Inward Chain Snap, the added beat of Chain-Snare Orbit (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Chain-Snare Orbit, Huntsman of the Glade` |
| `AT92-2` | Lady of the Ring, veteran trim (EN94-2) | Closing Rim Echo, the added beat of Fairy Ring Snare (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Fairy Ring Snare, Lady of the Ring` |
| `AT92-3` | Judicator of the Gate, veteran trim (EN94-3) | 45-Degree Star-Turn, the added beat of Judgment Halberd-Cross (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Judgment Halberd-Cross, Judicator of the Gate` |
| `AT92-4` | Seraph of the Choir, veteran trim (EN94-4) | Harmonic Echo-Ring, the added beat of Resonant Chime-Staff (LR54, LR92) | Short | 3 | as the card | `game-plan/ENEMIES-elites.md`, `#### Resonant Chime-Staff, Seraph of the Choir` |

### Picture needs no sheet covers yet

Lead ruling LR92 settled this list, so nothing is left for Project Planner to decide: the lords' phase break and level clear (`Guarded`, `Level clear`) went to `UI51` (group 1); the ring breaking into gems, the reset hatch and the distant source edge marker to `FX10`, the Keep fight props to `PR10` and `PR11`, and land 1's entry, rest, opening, flinch and death with Vane's march and defeat to `AT84` to `AT87` (group 3); the arena walls of lands 1 to 6 to `PR12`, the signature props and marks of lands 2 to 8 to `PR13` to `PR21`, and each boss's own reaction to a fourth moment on every signature strip (group 4); the lord defeats of lands 2 to 8 to `AT88` and `AT89`, with the lords' back views listed apart as conditional (group 5); the veteran elites' added beats to `AT90` to `AT92` (group 6); the rest is under Not drawn in Round 5.

### A moving preview of the pilot (Project Planner's proposal; not in the scope's drawing list; it is made only if Brandon orders it)

- Why: his words are about movement ("especially the animation side on what their attacks are gonna look like"), and a still row of key poses cannot show timing.
- What: once the pilot passes its check, one small page private to his account, as the review page is, that plays the four pilot strips at game size on their floors, stepping or cross-fading through the drawn key poses at the times their cards give, with the mark filling under the body. A replay button and the code on each. Silent.
- What it is not: a build of the game, or approved art. Nothing in it is carried into the build.

### Not drawn in Round 5

- The entry, rest, opening, flinch and death poses of the bosses and giants of lands 2 to 8, and the plain and open recovery sets of the lords' cards (lead ruling LR92): the cards hold them, and the build paints them from the card, the body's picture and land 1's strips.
- The key poses of every attack on every body of lands 2 to 8. They are written in the cards; the build paints them from the card, the body's picture and land 1's full strips.
- Weapons, relics, armour, dyes and mutations, which he passed, except where a screen shows them.
- Mutations on the ninth mount, until he has picked it.
- Any moving picture, except the preview above if he orders it.
- Sound. No ElevenLabs call: no budget has been stated.
- `LA7` and `LA8` themselves, which are his picks as drawn; `LA9`, which was not picked; the Store and menu layout A (`UI10-1`, `UI10-2`, `UI16-1`), kept as the comparison; the app icon `UI9-4`, checked as exports only; `UI14-3`, kept as drawn with its text brought in line.

## 11. Round 6: the fixes (added about 8:22 PM MT, Nov 29, 2026)

Round 5 drew the plan: 216 sheets, 811 tiles and 2,545 pictures, with the lords seen from behind counted apart (8 sheets, 24 tiles, 24 pictures). MEASURED by the reference chat, `references/drafts/round-5/README.md`, Counts; the first three figures are reproduced from section 10 by `research/round5/audit-scripts/count10.py`. The reference chat's closing message of Nov 29, 2026 says that 2,509 of the 2,545 pictures passed its review, that 36 are shown with a written fault after a retake, and that the round left 179 plan gaps on 107 sheets (STATED by the reference chat; its file `Rouge lite Game - Round 5 Working Picks and Plan Gaps.md` is not in this repo; the 179 gaps are in the Round 5 README, where they were counted by code, MEASURED).

Project Planner went through the round with helpers and wrote nine recommendations for Brandon, `research/round6/ROUND5-DECISIONS.md`, finished at about 3:40 PM MT, Nov 29, 2026. His four messages of that day are in `PLAN.md` whole, under the headings `Brandon's words of about 12:24 PM MT, Nov 29, 2026`, `Brandon's words of about 1:55 PM MT, Nov 29, 2026`, `Brandon's words of about 3:48 PM MT, Nov 29, 2026` and `Brandon's words of about 5:41 PM MT, Nov 29, 2026`. The rulings that carry the recommendations out are LR95 to LR221 in `game-plan/LEAD-RULINGS.md`. What became of each of the 179 gaps is in `research/round6/GAPS.md`. This section is the list of what goes back to the reference chat, sheet by sheet; the changes themselves are in the detail files named under `Where the detail is`. The prompt is `prompts/08-round-6-the-fixes.md`.

Whose words. A line introduced as his words is Brandon's, with its date, and [square brackets] show how his dictation is read. His sentence of about 3:48 PM MT approved the nine recommendations as a whole. He chose no detail of them. Everything else in this section and in the detail files is Project Planner's proposed way to carry them out: which pictures go back, the changes, the tests, the codes and the order. None of it is Brandon's rule or limit, and anything he says overrides it. He has stated no round limit, no time limit and no cap on pictures. Quotation marks are kept for his words; names in backticks are labels on a picture, codes, file names or setting names. Claims are labelled MEASURED, STATED, UNKNOWN or PROPOSAL as in section 10. In an entry, MEASURED is the measurement of the helper who wrote the entry; Project Planner did not run it again unless the line says so.

His words that set the bar for this round:

- Nov 29, about 3:48 PM MT: "Looks great to me! Let's get to work on this"
- Nov 29, about 5:41 PM MT: "Once you finished with what you’re currently working on. Please get our rogue light game back to work. There is so much for him to do. He should never not be working, unless he’s waiting on direction from you" [rogue light = roguelite]
- Nov 28, about 5:42 PM MT: "I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually." [in his great = and is great]
- Nov 28, about 5:20 PM MT: "especially the animation side on what their attacks are gonna look like that way we can go ahead and have all those defined and our agent isn't just guessing".

### What his one sentence approved

The nine recommendations, each a PROPOSAL of Project Planner, in the order of `research/round6/ROUND5-DECISIONS.md`, with what Round 6 does about each. The entry and picture figures are MEASURED by code from the list (`references/ROUND6-ENTRIES.json`).

| No. | Recommendation | What Round 6 does | Rulings | Entries | Pictures to draw |
|---|---|---|---|---|---|
| 1 | Ninth mount: the White Hart, `MO15-1`, with one second take | One second take of the White Hart, an edit (`MO16-1`), with its game-size proof by code. The Relic Stag changes coat (`EN95-1`) so that white stays the mount's. The Reliquary Hart is drawn again in the same new coat (`EN107-1`, counted in row 6) | LR111 to LR117 | 3 | 2 |
| 2 | Store layout: B, `UI40`; its two phone shapes drawn again | `UI75` follows `UI40` on all four shapes | LR118 to LR122 | 24 | 24 |
| 3 | Main menu layout: B, `UI33`; it goes with Store B, and the phone row grows | `UI68` follows `UI33` on all four shapes | LR123 to LR125 | 4 | 16 |
| 4 | Screens `UI19` to `UI54`: cut none | 31 of the 36 sheets go back with named fixes, rows 2 and 3 among them. `UI22`, `UI23`, `UI47`, `UI49` and `UI50` have no entry and stand as drawn | LR126 to LR158 | 250 beside rows 2 and 3 | 218 |
| 5 | Working names: both lords, Gloaming Glade and 29 of the 36 new names kept; Dawnreach Terrace and seven enemy names change | The eight new names are in every live plan file. A screen or a caption that goes back carries the new name. 8 of the screen entries of row 4 repaint the land's plaque on the World Map of `UI46` for the name alone | LR110 | 8, counted in row 4 | 8, counted in row 4 |
| 6 | Bodies: the tiles with a fault go back for a redraw or a named edit; the rest are kept | 116 body tiles of the two new lands, the lords, the bosses and giants and the harder versions go back (the report counted 90 before the reviews) | LR170 to LR184, LR190 to LR203 | 116 | 111 |
| 7 | Danger marks and harmless cues: shapes and meanings kept; the paint changes so that they show on pale floors; two cues split | All by code: the marks of `FX6`, `FX8`, `FX9` and `FX10` are laid again with a dark and a pale edge, and `FX9-3` and `FX9-6` are each split in two (`FX15`) | LR160 to LR164 | 26 | 0 |
| 8 | Attack strips: stills alone are not enough; not all 334 are animated. A rule, then a moving preview of four, then one per attack family | The rule is `game-plan/ENEMIES-animation.md`. The strips with a fault go back by its three classes (LR95). The four pilot strips of `AT1` come first and are made to move; six family previews follow | LR95 to LR97, LR165 to LR169, LR210 to LR221 | 390 | 230 |
| 9 | Lords from behind: the bodies are kept; no attack is drawn from behind until Castellan Vane is playable | The 24 back views stand as bodies. Of them 3 are drawn again and 2 get a named edit; ten grey plates at phone size and one record line are made by code; no attack is drawn from behind (LR188) | LR185 to LR189 | 16 | 5 |

Outside the nine, and also in the list:

- The app icon. `UI9-4` stays his pick; only its export changes, so that the painting fills the square the stores ask for (LR159). 1 entry, 1 picture: `UI55-1`. It was not one of the nine and he has not seen it; it is shown beside his pick, and his pick stands until he says otherwise.
- The prop boards. The reference chat's closing message says that sizes in L were missing for most props and that 47 prop cut-outs had no check at game size (STATED). The sizes are now in `game-plan/BALANCE-feel.md`, section 6 (LR204 to LR209), and 12 boards made by code show the props on their floors at game size; they are in `references/ROUND6-plates.md`.
- The plan gaps. `research/round6/GAPS.md` says what became of each of the 179. Most were answered in the plan files. A picture goes back for a gap only where the answer changes the picture; those entries have `plan gap` as their cause.

### Rules of the round

Read with LR333, LR464, LR465 and LR477 of Nov 30, 2026: where the rules below, the plates or the moving preview lay a danger mark `at the card's numbers` or `from the card's numbers`, the size of the paint is superseded. The hit rule does not change, and no card's own sizes change (LR333 point 2; LR465). Every floor mark that can hurt the rider is painted as the card's shape grown outward by `mark_paint_outset_L` = 0.47 L on every side, a true offset with round corners. The dark outer line and the pale inner line are painted inward from that outline. Holes and safe wedges shrink by the same amount. Clipping at walls comes after growing (LR333 point 3; LR465 (1)). Fronts are drawn on the footprint, to its rim; no card-size shape is left inside (LR333 point 5). Bolt lines: the footprint is the path swept by the shot's disk, grown (a 0.22 L line becomes a band 1.16 L across). The card's narrow beam stays inside it as the shot's track, in the paint's pale colour. The whole track is shown from the first frame of the tell, the stretch not yet lit drawn faint, and lit at full strength from the shooter to the travelling tip (LR333 point 6; LR464 (1)). The faint stretch's strength is the setting `bolt_track_ghost_strength`, one start value per land (LR464 (9)). The lit stretch carries a dark surround in the palette's rim colour, on both sides and round the tip, `bolt_lit_surround_L` wide (0.025 L; 2 px at 80 px per L); the faint stretch has no dark edge (LR464 (7); LR477 (1)). A track that ends at a wall has no surround round a tip the wall cuts off (LR477 (4)). Where marks overlap, every mark is painted whole, exactly as it is painted alone, one over another, the one that lands soonest last, on top. The wash stacks once: floor under two marks carries it twice, floor under three or more also twice (LR464 (4)). The one exception: the surround of a Bolt's lit stretch is not laid on the lit stretch of a track that lands on the same frame (LR477 (3)). Areas that slow and do not hurt, and harmless cues, are painted at the card's size (LR333 point 9). A shot in flight is drawn lifted `shot_flight_height_L` = 0.38 L above its ground shadow (LR333 point 7). In any picture, preview or lesson, a hit moment shows the ground pivot at least 0.15 L inside the painted footprint; a dodge moment shows it at least 0.40 L outside (LR333 point 10). Tests of what the game does use the card's shape; tests of what the player must be able to see use the painted footprint (LR333 point 8). No shown take carries a danger mark painted by the picture model; a kept Round 5 moment has its floor painted back (LR226) and its marks laid by code under LR465 (1) (LR466 (2) a). Which attacks carry a mark at all is ruled in LR467: a regular enemy's close strike has no ground mark, and a regular enemy's shot has no ground mark before release (LR467 (1) points 3 and 4). LR333, LR464, LR465, LR466 and LR477 are a PROPOSAL of Project Planner. No rule below is edited by hand; the rules stand as Round 6 wrote them.

- Four ways (LR104). A picture goes back in one of four ways: `draw again` (a new picture from the pass-ins), `edit` (the old picture is passed in and one named thing changes), `add moment` (a moment is added to a strip), or `by code` (no call to the picture generator). A change to a picture's shape, size or framing is always drawn again, never edited. An edit that moves, resizes or aligns the same control on more than one picture of a tile is drawn again: one picture is drawn first and the others are anchored to it (LR228). Where an entry's Change names a thing to remove or replace, the Change wins over a general Keep line; the ways of removing it, in order, are in LR228, and a picture that has failed twice by one way is not sent that way again (LR229).
- Bodies first (LR104). Everything with a fault of its own is drawn in Round 6. Where it shows a body that Round 6 also draws again, it uses the Round 6 take of that body that passed the reference chat's check, and the entry says which tile it is drawn after.
- What waits (LR104). A strip or a screen with no fault of its own that only shows such a body is not drawn in Round 6. It waits for Brandon's pick of the body. The list is under `Not drawn in Round 6`.
- Attack strips (LR95). A strip is a pose reference; its card is the authority for every size, place and time. A fault is one of three classes. Class 1, the body misleads: the moment is drawn again. Class 2, a mark is out by more than a third or differs from its card while the body is right: the mark is laid again by code at the card's numbers, as an overlay or on a plate beside the strip. Class 3, the floor or the view drifts: nothing is drawn, and it is listed. Code lays marks, never bodies.
- Bolt lines (LR96). A Bolt line is as wide as the thing that hurts: 0.22 L for the regular Single Bolt, Fan Shot and Acid Glob, and the card's own width where it gives one. It is laid by code. Read with LR333 and LR467 of Nov 30, 2026: the width given here is now the width of the shot's track, which stays inside the paint; a 0.22 L line becomes a band 1.16 L across (LR333 point 6). A regular enemy's shot has no ground mark before release: Single Bolt, Acid Glob, the LA8 Cantor's cardinal bolt (LR467 (1) point 4). Elite and boss shots keep their lines, the Fan Shot among them (LR467 (4), a PROPOSAL of Project Planner).
- Attack strips, added on Nov 30, 2026 (LR272, LR280, LR281, LR284, LR287, LR295, LR296). Every mark on a strip's ground is laid by code at the card's numbers, from the painted start along the painted bearing; the generator paints no mark. A strip's px per L comes from its body. A body's place is tested in L against the laid marks (0.5 L, or 0.25 L where the card gives two decimals); a body outside that is drawn again, onto a picture that already carries the marks. No picture carries the words `not to scale`, but for the seven tiles of LR326 (1), which keep them until the second pass makes them again. A strip has no shape rule; its size is written on the tile. A helper the card names is drawn from its own cut-out, passed in.
- Caption times (LR97, LR108). Every time under a strip comes from its card or from a setting key the card names. `Time not supplied` stays only where the card, its kit card and the helper's card all give none. The times are in `research/round6/caption-times.md`; the two working tables beside it, `caption-times-pack7.md` and `caption-times-rest.md`, are the record, and `caption-times.md` is right where they differ. Where `caption-times.md` and a card differ, the card is right and its time is printed (LR271): line 74, AT41-1 m3, printed `Recovery 0.50 s` where card G1 gives `Recovery, 0.6 s`; the two caption tables are inputs, and a wrong line is corrected in place with the correction marked in the line. The captions are set by code.
- Where a lord's fight is drawn (LR101). On the land's own floor inside the Arena ring. Castellan Vane's strips stay on the LA1 courtyard. No separate arena floor is drawn.
- Screens whose state has no checked sample (LR102). The picture keeps the nearest checked sample's values, or a dash, and its tile is labelled by code `Layout fixture: values not modelled`.
- The ending and the credits (LR103). Their words and names are Brandon's and are not written. Neither is drawn again for its words.
- Words on screens. Every word on a screen comes from `game-plan/GAME-PLAN-text.md`, with the eight new names (LR110).
- The record. The Round 5 pictures stay where they are as the record of that round. A Round 6 picture never replaces a Round 5 file; it gets its own code and its own file.
- Picks. `references/approved/` changes only when Brandon names a picture as final. A Round 6 take that passes the reference chat's check is a working take, not his pick.

### Codes

- As in sections 9 and 10: a sheet that goes back gets a new code, and take numbers stay for retakes inside a round. Codes used before Round 6 stop at `UI54`, `EN94`, `PR21`, `MO15`, `FX10`, `SC8`, `AT92` and `LB8`. `LB1` to `LB8` are the reference chat's working codes for the lords from behind, kept.
- Round 6 continues them: `UI55` to `UI86`, `FX11` to `FX15`, `EN95` to `EN146`, `MO16`, `LB9` to `LB12`, `SC9` and `AT93` to `AT182`. No code is used twice and none was used before (checked by `research/round6/tools/count11.py`). Read with LR329 of Nov 30, 2026: three more sheets follow, `AT183` to `AT185`, the tell keys of three short strips (`references/ROUND6-tell-keys.md`); they are not among the entries counted in this section.
- A Round 6 sheet holds only the tiles of its Round 5 sheet that go back, numbered from 1 in the old order. So `AT93-4` follows `AT1-4`, but a sheet whose first tile stands starts later: `EN98-2` follows `EN32-3`. Every heading and every row gives both codes. `python3 research/round6/tools/entry.py <code>` prints the entries of a code, old or new.
- `UI55` follows `UI9` (the app icon, Round 3), `EN95` follows `EN13` (Round 3) and `FX11` follows `FX6` (Round 4): three sheets from before Round 5 that Round 6 touches.
- `FX15` is new: the two cues split from `FX9-3` and `FX9-6` (LR162, LR163).
- A plate made by code that follows a whole sheet, or that its writer filed apart, takes no code: 23 entries, in `references/ROUND6-plates.md`. `PR` gets no new code in Round 6.
- A moment keeps its number: `m3` of a Round 6 tile follows `m3` of the Round 5 tile. An added moment is named by the moment it comes after (`new after m11`).

### Words used in this section

- Tile, strip, by code, pass in, game-size check, full strip, short strip, key pose, land rule, signature, phase and picture to draw mean what sections 9 and 10 say.
- Entry: one change to one Round 5 tile, or to named moments of it, with what is passed in, what changes, what is kept, the test, the source in the plan, the cause and the evidence.
- Cause: one of four. `picture fault`: the picture does not show what the plan asked. `plan gap`: the plan did not say, and now does. `plan change`: the plan was changed on Nov 29, 2026. `shape or size`: the picture's shape, size or framing is wrong for its device or its card.
- Clean: the picture as the generator gave it, with no stamp, band or label, kept in `references/drafts/round-5/clean/`. `python3 research/round6/tools/clean_copy.py <tile>` writes a tile's clean moments out of git. `AT79-3/m1.jpg` in an entry is moment 1 of `AT79-3` as that script writes it; `m2_t2` is take 2 of moment 2; a measurement `at 1100 px` was taken on those copies, which are 1,100 px wide.
- Plate: a picture made by code, never by the picture generator: a game-size plate, an arena plate, a grey plate at phone size, a prop board. Most plates are an entry on the tile they follow. The 23 that take no code are in `references/ROUND6-plates.md`.
- Picked, the pick, in an entry: the take that passed the reference chat's check. It never means a choice of Brandon's. Where his pick is meant, the line names him.
- Passed: passed the entry's test in the reference chat's review.
- A CIEDE2000 or dE figure in an entry's evidence that names no tool is from the entry writer's own script, which is not kept in the repo. The tests name the tools that are kept, in `research/round6/tools/`.
- L: the plan's unit of length, the mounted knight's length. On the upright phone 1 L is 96.4 px; on the computer 80.0 px (MEASURED by the reference chat, Round 5 README).

### Round 6 in numbers

MEASURED by code from the list; `python3 research/round6/tools/count11.py` counts them again and checks this table, the table below and the detail files against the list. A sheet or a tile is counted under the group most of its entries belong to. The plates add to Entries and By code only.

| Group | Sheets | Tiles | Entries | Pictures to draw | Draw again | Edit | Add moment | By code |
|---|---|---|---|---|---|---|---|---|
| Screens | 31 | 104 | 278 | 258 | 114 | 105 | 0 | 59 |
| Danger marks and harmless cues | 5 | 26 | 26 | 0 | 0 | 0 | 0 | 26 |
| The ninth mount and the Relic Stag | 2 | 2 | 3 | 2 | 0 | 2 | 0 | 1 |
| Gloaming Glade bodies | 5 | 7 | 7 | 5 | 3 | 2 | 0 | 2 |
| Highdawn Terrace bodies | 5 | 6 | 6 | 3 | 0 | 3 | 0 | 3 |
| Lords | 2 | 2 | 2 | 2 | 1 | 1 | 0 | 0 |
| Lords from behind | 4 | 5 | 16 | 5 | 3 | 2 | 0 | 11 |
| Bosses and giants | 11 | 18 | 18 | 18 | 14 | 4 | 0 | 0 |
| Stronger forms | 13 | 27 | 27 | 27 | 2 | 25 | 0 | 0 |
| Tougher regulars | 13 | 42 | 42 | 42 | 33 | 9 | 0 | 0 |
| Veteran elites | 3 | 14 | 14 | 14 | 0 | 14 | 0 | 0 |
| Props (size plates) | 0 | 0 | 12 | 0 | 0 | 0 | 0 | 12 |
| Attack strips | 90 | 259 | 390 | 230 | 105 | 15 | 24 | 246 |
| App icon | 1 | 1 | 1 | 1 | 0 | 1 | 0 | 0 |
| Total | 185 | 513 | 842 | 607 | 275 | 183 | 24 | 360 |

By cause: picture fault 497, plan gap 200, shape or size 89, plan change 56. The four ways count entries, and one entry can cover several pictures.
Screen entries by device: computer 64, iPad 65, upright phone 76, sideways phone 73.
Of Round 5's 835 tiles (811 and the 24 back views), 506 on 186 sheets have at least one entry, plate entries included. The other 329 stand as drawn. 11 tiles from before Round 5 have an entry: `UI9-4`, `FX6-1`, `FX6-2`, `FX6-3`, `FX6-4`, `FX6-5`, `FX6-6`, `FX6-7`, `FX6-8`, `FX6-9` and `EN13-5`.

### The Round 6 sheets at a glance

One row for every Round 6 sheet, in the order of the codes. Tiles and Pictures count what goes back, not the whole Round 5 sheet. How and Why count entries.

Read with LR466 of Nov 30, 2026: `FX3`, `FX6` and `FX8` are records for the look of marks. Nothing on them is painted and nothing is laid. `FX6` replaced the five marks of `FX3` in Round 4 (section 9), and `FX11` and `FX12`, by code, replaced `FX6` and `FX8` in Round 6 (their two rows below; LR160 to LR164). The look of a mark is shown by `FX11` and `FX12` as laid again by code (LR465 (5)). For every record that keeps a painted mark, one line goes in the index of each round and in each sheet's read-me: `Danger marks in this picture were painted by the picture model before Nov 30, 2026. They show the look of a warning, not its size or its edge. The game's floor shows each card's shape grown by 0.47 L (LR333).` This line is for records only; it never excuses a shown take (LR466 (2)).

Read with LR473 of Nov 30, 2026: the rule of who gets a mark (LR467) changes no sheet with no enemy on it (`FX8`, `FX11`, `FX12`), and none is laid again for it; `FX11` and `FX12` are laid again only for the size of the paint (LR465 (5), above). Each gets one line of words, not a new picture: `These are the shapes of the marks. Who gets one is in LR467: a regular's close strike and a regular's shot before release get none.` (LR473; LR474 (4)).

Read with LR474 of Nov 30, 2026: `FX6-1` stays as the painted first picture of the shot in flight (the missile and where its shadow sits). It was painted pink outside black; that order is not the game's. Round every enemy missile that can hurt while it flies, two lines are laid by code, never painted: outside, a dark rim; just inside it, a bright line. A shot in flight is drawn lifted above its ground shadow by `shot_flight_height_L`, start value 0.38 L (LR333 point 7). The clip made by code is the picture of record for the lines (LR474 (8)). `FX11-1` (Released Bolt, by code) shows its missile as a flat pill on the ground; once the shot's start values are confirmed it is laid again with the missile drawn by them (LR474 (8); PROPOSAL of Project Planner, Nov 30, 2026).

Read with LR474 of Nov 30, 2026: on `UI86`, moment 6 (Fae Glamour, carried by a regular) shows no lane on all four shapes. It shows the beat after the carrier's 0.22 s physical step: the copy body is gone and the real hound, on its own shadow at its new feet, is in the first key of its full 0.72 s wind-up. A frame with the copy still standing is the wrong beat (LR314). Step, timing and caption are unchanged (LR474 (1)).

LR465, LR466, LR473 and LR474 are a PROPOSAL of Project Planner. The counts of this section are Round 6's as it was ordered; what the rulings of Nov 30, 2026 add or lay again is listed in section 12. No row below is edited by hand; the table stands as Round 6 wrote it.

| Code | Follows | What is on the sheet | Tiles | Pictures | How | Why it goes back |
|---|---|---|---|---|---|---|
| UI55 | `UI9` | App icon candidates for iPhone, iPad, Android and browser favicon. Goes back: `UI9-4`, the icon he picked, for its export only | 1 | 1 | edit 1 | plan gap 1 |
| UI56 | `UI19` | Run HUD with the lord boss bar (parked `15:00`, phase notches, `Phase 1 of 3`), four device shapes. Goes back: upright phone | 1 | 1 | edit 1 | plan gap 1 |
| UI57 | `UI20` | Special boss bars, seven states. Goes back: all four device shapes | 4 | 25 | draw again 24, edit 1 | picture fault 24, plan gap 1 |
| UI58 | `UI21` | Level-up cards (`LR9`). Goes back: all four device shapes | 4 | 20 | draw again 20 | picture fault 20 |
| UI59 | `UI24` | Evolution, four moments. Goes back: all four device shapes | 4 | 16 | edit 16, by code 1 | picture fault 16, shape or size 1 |
| UI60 | `UI25` | Fusion, four moments. Goes back: upright phone | 1 | 0 | by code 1 | shape or size 1 |
| UI61 | `UI26` | Pause with Resume, Settings, Restart and Leave. Goes back: all four device shapes | 4 | 4 | edit 4, by code 4 | plan gap 4, picture fault 4 |
| UI62 | `UI27` | Victory. Goes back: upright phone | 1 | 1 | draw again 1 | picture fault 1 |
| UI63 | `UI28` | Defeat. Goes back: all four device shapes | 4 | 1 | by code 8, draw again 1 | plan gap 4, picture fault 4, shape or size 1 |
| UI64 | `UI29` | Run overlays, part one. Goes back: upright phone | 1 | 1 | by code 1, draw again 1 | picture fault 1, shape or size 1 |
| UI65 | `UI30` | Run overlays, part two. Goes back: all four device shapes | 4 | 8 | edit 8 | picture fault 8 |
| UI66 | `UI31` | Controller focus ring across the run modals. Goes back: computer, iPad, sideways phone | 3 | 0 | by code 15 | picture fault 15 |
| UI67 | `UI32` | Title. Goes back: all four device shapes | 4 | 12 | draw again 5, edit 4 | picture fault 5, shape or size 4 |
| UI68 | `UI33` | Main menu, layout B. Goes back: all four device shapes | 4 | 16 | edit 2, draw again 2 | picture fault 2, plan change 1, shape or size 1 |
| UI69 | `UI34` | Settings and save controls. Goes back: all four device shapes | 4 | 21 | draw again 8, edit 5 | shape or size 8, picture fault 5 |
| UI70 | `UI35` | World map, idea A. Goes back: all four device shapes | 4 | 4 | draw again 4 | picture fault 2, shape or size 2 |
| UI71 | `UI36` | Land view and level panel. Goes back: all four device shapes | 4 | 14 | edit 10, draw again 1 | picture fault 9, shape or size 2 |
| UI72 | `UI37` | Upgrades and refund. Goes back: all four device shapes | 4 | 13 | draw again 3, edit 1 | plan gap 2, picture fault 1, shape or size 1 |
| UI73 | `UI38` | Loadout. Goes back: all four device shapes | 4 | 8 | draw again 6, edit 2 | picture fault 5, shape or size 2, plan change 1 |
| UI74 | `UI39` | Owned-looks Outfitter. Goes back: all four device shapes | 4 | 8 | draw again 4 | picture fault 3, shape or size 1 |
| UI75 | `UI40` | Store, layout B. Goes back: all four device shapes | 4 | 24 | edit 12, draw again 12 | picture fault 12, shape or size 12 |
| UI76 | `UI41` | Stable. Goes back: all four device shapes | 4 | 4 | edit 3, draw again 1 | plan gap 2, shape or size 2 |
| UI77 | `UI42` | Armoury. Goes back: upright phone, sideways phone | 2 | 4 | edit 2, draw again 2 | shape or size 4 |
| UI78 | `UI43` | Bestiary of 176 entries (LR65). Goes back: all four device shapes | 4 | 4 | edit 4 | plan gap 4 |
| UI79 | `UI44` | Achievements. Goes back: all four device shapes | 4 | 4 | edit 4 | picture fault 4 |
| UI80 | `UI45` | Prompts. Goes back: all four device shapes | 4 | 9 | edit 6, draw again 3, by code 1 | picture fault 8, shape or size 2 |
| UI81 | `UI46` | Win and ending. Goes back: all four device shapes | 4 | 10 | edit 8, draw again 2 | plan change 8, shape or size 2 |
| UI82 | `UI48` | Resume panel. Goes back: upright phone, sideways phone | 2 | 4 | draw again 2, edit 2 | shape or size 4 |
| UI83 | `UI51` | Live lord overlays. Goes back: upright phone | 1 | 0 | by code 2 | picture fault 2 |
| UI84 | `UI52` | Evolve or Fuse choice in a chest. Goes back: all four device shapes | 4 | 4 | by code 4, edit 3, draw again 1 | plan gap 7, shape or size 1 |
| UI85 | `UI53` | First-run teaching, the later three moments (`game-plan/SCREENS-run.md`, `## Screen 15 (New): First-run teaching captions`). Goes back: all four device shapes | 4 | 8 | draw again 8 | picture fault 8 |
| UI86 | `UI54` | Each land's rule at its first meeting, lands 2 to 8 (`game-plan/SCREENS-run.md`, `## Screen 19 (New): Lands 2 to 8 land-rule ground marks and first-meeting captions`). Goes back: all four device shapes | 4 | 10 | by code 22, edit 7, draw again 3 | picture fault 18, plan gap 11, shape or size 3 |
| FX11 | `FX6` | Enemy danger marks, each as a strip of three moments. Goes back: Released Bolt; Charge lane, Way A; Charge lane, Way B; Stampede lane, Way A; Stampede lane, Way B; Airdrop ring, Way A; Airdrop ring, Way B; Shockwave path, Way A; Shockwave path, Way B | 9 | 0 | by code 9 | plan change 9 |
| FX12 | `FX8` | New danger marks, each a strip of three fills in the form of `FX6`. Goes back: Cone; Clamp box; Fissure strip; Striped lingering patch; Narrow pre-release Bolt line; Curved Bolt line | 6 | 0 | by code 6 | plan change 6 |
| FX13 | `FX9` | New harmless cues, each a strip of three in the form of `FX6`. Goes back: Arena ring, band to rising wall; Dashed grey entry mark; Sand Ridges open corner bracket; Neutral broken spawn circle; Neutral aura ring; Neutral boss, lord or Runner source marker | 6 | 0 | by code 6 | plan change 6 |
| FX14 | `FX10` | Lords' shared harmless art, in the form of `FX6`. Goes back: Wall breaking into experience gems; Harmless reset brackets; Distant lord source edge marker | 3 | 0 | by code 3 | plan change 3 |
| FX15 | New | Two cues split from `FX9-3` and `FX9-6`, new in Round 6. Goes back: Briar Snags: the broken amber root circle (split from FX9-3); Attack-entry danger chevron (split from FX9-6) | 2 | 0 | by code 2 | plan change 2 |
| EN95 | `EN13` | Blackwood Weald regular enemies 6 to 10. Goes back: Relic Stag | 1 | 1 | edit 1 | plan change 1 |
| EN96 | `EN30` | Gloaming Glade regulars 1 to 5. Goes back: Cap-Blight Toadstool | 1 | 1 | edit 1 | picture fault 1 |
| EN97 | `EN31` | Gloaming Glade regulars 6 to 10. Goes back: Gloom Piper | 1 | 1 | draw again 1 | plan gap 1 |
| EN98 | `EN32` | Gloaming Glade named elites and giants. Goes back: Huntsman of the Glade and Armillary Countess, game-size plates; Giant Redcap Cutthroat | 2 | 0 | by code 2 | shape or size 1, picture fault 1 |
| EN99 | `EN33` | Gloaming Glade bosses A. Goes back: Briar Boggart | 1 | 1 | draw again 1 | picture fault 1 |
| EN100 | `EN35` | The Gloaming Queen in her three phases. Goes back: The Gloaming Queen, Phase II; The Gloaming Queen, Phase III | 2 | 2 | draw again 1, edit 1 | picture fault 2 |
| EN101 | `EN36` | Highdawn Terrace regulars 1 to 5. Goes back: Choir Cantor | 1 | 1 | edit 1 | picture fault 1 |
| EN102 | `EN38` | Highdawn Terrace named elites and giants. Goes back: Judicator Game Size plate; Chime Caller Game Size plate; Giant Dawn Lancer | 3 | 1 | by code 2, draw again 1 | shape or size 2, plan gap 1 |
| EN103 | `EN40` | Highdawn Terrace bosses B. Goes back: Treasury Chariot | 1 | 1 | edit 1 | plan gap 1 |
| EN104 | `EN41` | The Dawn Archon in its three phases. Goes back: The Dawn Archon: Phase III | 1 | 1 | edit 1 | picture fault 1 |
| EN105 | `EN43` | Elite versions of four regulars that have none. Goes back: Elite Root Creeper; Elite Ring-Weaver | 2 | 2 | draw again 2 | shape or size 1, picture fault 1 |
| EN106 | `EN44` | Blackwood Weald bosses without a picture, part A. Goes back: Briar Huntmistress; Hollowmoon Owl | 2 | 2 | edit 1, draw again 1 | picture fault 1, shape or size 1 |
| EN107 | `EN45` | Blackwood Weald bosses without a picture, part B. Goes back: Reliquary Hart | 1 | 1 | draw again 1 | plan change 1 |
| EN108 | `EN47` | Blighted Mire bosses without a picture, part A. Goes back: Bloodfen Mosquito Queen | 1 | 1 | draw again 1 | shape or size 1 |
| EN109 | `EN48` | Blighted Mire bosses without a picture, part B. Goes back: Drowned Bell-Captain | 1 | 1 | edit 1 | picture fault 1 |
| EN110 | `EN50` | Scorched Wastes bosses without a picture, part A. Goes back: Cinder Dung-Roller; Great Roc | 2 | 2 | edit 1, draw again 1 | picture fault 1, shape or size 1 |
| EN111 | `EN52` | Scorched Wastes giants. Goes back: Giant Sandstone Golem | 1 | 1 | draw again 1 | picture fault 1 |
| EN112 | `EN53` | Frostpeak Pass bosses without a picture, part A. Goes back: Frostbow Draugr | 1 | 1 | edit 1 | picture fault 1 |
| EN113 | `EN54` | Frostpeak Pass bosses without a picture, part B. Goes back: Crag Wyvern Matriarch | 1 | 1 | draw again 1 | plan gap 1 |
| EN114 | `EN56` | Ashen Citadel bosses without a picture, part A. Goes back: Basalt Behemoth; Ruin Arbalester; Ember Wyrm | 3 | 3 | draw again 3 | plan gap 3 |
| EN115 | `EN57` | Ashen Citadel bosses without a picture, part B. Goes back: Marshal of Ruin; Ashen Tithe-Rider | 2 | 2 | draw again 2 | plan gap 2 |
| EN116 | `EN62` | The Winter Sovereign. Goes back: The Winter Sovereign: Phase III | 1 | 1 | draw again 1 | picture fault 1 |
| EN117 | `EN64` | Blackwood Weald stronger forms, part A. Goes back: Briar Huntmistress | 1 | 1 | edit 1 | picture fault 1 |
| EN118 | `EN65` | Blackwood Weald stronger forms, part B. Goes back: Hollowmoon Owl; Reliquary Hart | 2 | 2 | edit 2 | picture fault 2 |
| EN119 | `EN67` | Blighted Mire stronger forms, part B. Goes back: Bloodfen Mosquito Queen; Drowned Bell-Captain | 2 | 2 | edit 2 | picture fault 2 |
| EN120 | `EN68` | Scorched Wastes stronger forms, part A. Goes back: Giant Dune Scorpion; Cinder Dung-Roller | 2 | 2 | draw again 1, edit 1 | picture fault 2 |
| EN121 | `EN69` | Scorched Wastes stronger forms, part B. Goes back: Great Roc; Gold-Thief on a Sand Strider | 2 | 2 | edit 2 | picture fault 2 |
| EN122 | `EN70` | Frostpeak Pass stronger forms, part A. Goes back: Avalanche Ettin; Frostbow Draugr; Icebound Mortarman | 3 | 3 | edit 3 | picture fault 3 |
| EN123 | `EN71` | Frostpeak Pass stronger forms, part B. Goes back: Crag Wyvern Matriarch | 1 | 1 | edit 1 | picture fault 1 |
| EN124 | `EN72` | Ashen Citadel stronger forms, part A. Goes back: Basalt Behemoth; Ruin Arbalester | 2 | 2 | edit 2 | picture fault 2 |
| EN125 | `EN73` | Ashen Citadel stronger forms, part B. Goes back: Ember Wyrm; Marshal of Ruin; Ashen Tithe-Rider | 3 | 3 | edit 3 | picture fault 3 |
| EN126 | `EN74` | Gloaming Glade stronger forms, part A. Goes back: Briar Boggart; Lantern Courtier | 2 | 2 | edit 2 | plan change 1, picture fault 1 |
| EN127 | `EN75` | Gloaming Glade stronger forms, part B. Goes back: Death's-Head Moth; Hob Horse-Thief | 2 | 2 | edit 2 | picture fault 2 |
| EN128 | `EN76` | Highdawn Terrace stronger forms, part A. Goes back: Gold-Seam Titan; Arbiter of Rays; Smoke-Chain Bearer | 3 | 3 | edit 2, draw again 1 | picture fault 3 |
| EN129 | `EN77` | Highdawn Terrace stronger forms, part B. Goes back: Hierarch of the Host; Treasury Chariot | 2 | 2 | edit 2 | picture fault 1, plan change 1 |
| EN130 | `EN78` | Blackwood Weald tougher regulars, part A (met from level 6). Goes back: Briar Thrall, tougher; Barkskin Treant, tougher; Thorn Archer, tougher | 3 | 3 | draw again 3 | plan gap 3 |
| EN131 | `EN79` | Blackwood Weald tougher regulars, part B (met from level 6). Goes back: Coven Hexer, tougher; Root Creeper, tougher; Relic Stag, tougher | 3 | 3 | edit 2, draw again 1 | plan gap 2, plan change 1 |
| EN132 | `EN80` | Blighted Mire tougher regulars, part A (met from level 6). Goes back: Bog Drowned, tougher; Bloat Corpse, tougher | 2 | 2 | draw again 2 | plan gap 2 |
| EN133 | `EN81` | Blighted Mire tougher regulars, part B (met from level 6). Goes back: Swamp Hag, tougher; Plague Mosquito, tougher; Mud Lurker, tougher; Sunken Peddler, tougher | 4 | 4 | draw again 3, edit 1 | plan gap 4 |
| EN134 | `EN82` | Scorched Wastes tougher regulars, part A (met from level 6). Goes back: Sand Skitterer, tougher; Jackal Raider, tougher; Sun-Cult Archer, tougher; Cinder Scarab, tougher | 4 | 4 | draw again 4 | plan gap 4 |
| EN135 | `EN83` | Scorched Wastes tougher regulars, part B (met from level 6). Goes back: Dune Scorpion, tougher; Sand Wraith, tougher; Dune Wyrmling, tougher | 3 | 3 | draw again 2, edit 1 | plan gap 3 |
| EN136 | `EN84` | Frostpeak Pass tougher regulars, part A (met from level 6). Goes back: Frost Draugr, tougher; Rime Javelineer, tougher | 2 | 2 | draw again 1, edit 1 | plan gap 1, picture fault 1 |
| EN137 | `EN85` | Frostpeak Pass tougher regulars, part B (met from level 6). Goes back: Frost Revenant, tougher; Runecarver, tougher; Ice Burrower, tougher | 3 | 3 | draw again 3 | plan gap 2, picture fault 1 |
| EN138 | `EN86` | Ashen Citadel tougher regulars, part A (met from level 6). Goes back: Ash Thrall, tougher; Hellhound, tougher; Obsidian Knight, tougher; Cinder Acolyte, tougher; Magma Imp, tougher | 5 | 5 | draw again 4, edit 1 | plan gap 5 |
| EN139 | `EN87` | Ashen Citadel tougher regulars, part B (met from level 6). Goes back: Iron Juggernaut, tougher; Dread Herald, tougher; Ash Drake, tougher | 3 | 3 | draw again 2, edit 1 | plan gap 2, picture fault 1 |
| EN140 | `EN88` | Gloaming Glade tougher regulars, part A (met from level 6). Goes back: Redcap Cutthroat, tougher; Blackthorn Knight, tougher; Will-o'-Wisp, tougher; Cap-Blight Toadstool, tougher tier | 4 | 4 | draw again 3, edit 1 | plan gap 3, plan change 1 |
| EN141 | `EN89` | Gloaming Glade tougher regulars, part B (met from level 6). Goes back: Glamour Changeling, tougher; Ring-Weaver, tougher; Gloom Piper, tougher; Gorget Moth, tougher; Gilded Hob, tougher | 5 | 5 | draw again 4, edit 1 | plan gap 5 |
| EN142 | `EN90` | Highdawn Terrace tougher regulars, part A (met from level 6). Goes back: Choir Cantor, tougher | 1 | 1 | edit 1 | plan change 1 |
| EN143 | `EN91` | Highdawn Terrace tougher regulars, part B (met from level 6). Goes back: Winged Sentinel, tougher | 1 | 1 | draw again 1 | plan gap 1 |
| EN144 | `EN92` | Named elites in veteran trim (from level 6), part A. Goes back: Houndmaster, veteran trim; Alpha Dire Wolf, veteran trim; Elder Briar Witch, veteran trim; Coven Mire-Witch, veteran trim | 4 | 4 | edit 4 | plan gap 4 |
| EN145 | `EN93` | Named elites in veteran trim (from level 6), part B. Goes back: Obsidian Scarab-Guard, veteran trim; Sun-Priestess, veteran trim; Frost Giant Jarl, veteran trim; Blizzard Caller, veteran trim; Dread Champion, veteran trim; Brimstone Warlock, veteran trim | 6 | 6 | edit 6 | plan gap 6 |
| EN146 | `EN94` | Named elites in veteran trim (from level 6), part C. Goes back: Huntsman of the Glade, veteran trim; Armillary Countess, veteran trim; Judicator of the Gate, veteran trim; Chime Caller, veteran trim | 4 | 4 | edit 4 | plan gap 4 |
| MO16 | `MO15` | The ninth mount. Goes back: White Hart | 1 | 1 | edit 1, by code 1 | plan gap 1, plan change 1 |
| LB9 | `LB1` | Castellan Vane from behind. Goes back: Phase III | 1 | 1 | edit 1 | picture fault 1 |
| LB10 | `LB2` | The Horned Warden from behind. Goes back: Phase II, Phase III | 2 | 2 | draw again 2 | picture fault 2 |
| LB11 | `LB6` | The Ashen Monarch from behind. Goes back: Phase III | 1 | 1 | edit 1 | picture fault 1 |
| LB12 | `LB8` | The Dawn Archon from behind. Goes back: Phase I | 1 | 1 | draw again 1 | picture fault 1 |
| SC9 | `SC8` | Finished game view of Highdawn Terrace. Goes back: Gem dark edge proof on the LA8 floor | 1 | 0 | by code 1 | plan gap 1 |
| AT93 | `AT1` | The pilot. Goes back: Boar Raider: Hook; Siege-Breaker Ogre: B1 Breaker Charge; Briar Thrall: Briar Snags on Hook; Castellan Vane, Phase I: V2 Gate Thrust, then the first gate phase change | 4 | 12 | draw again 4, by code 3, edit 1 | picture fault 5, shape or size 2, plan gap 1 |
| AT94 | `AT2` | Swarmer, Pack Flanker and Plunderer cards, full. Goes back: Boar Raider, elite: Raking Pair; Carrion Crow-Swarm: Crow Sweep; Gargoyle Hound, elite: Crossing Pair; Camp Looter: Back Kick | 4 | 5 | by code 4, draw again 3 | picture fault 7 |
| AT95 | `AT3` | Heavy Shieldbearer and Telegraphed Charger cards, full. Goes back: Ogre-Knight: Shield Shove; Ogre-Knight, elite: Braced Shove; Battering Rammer: Ram; Battering Rammer, elite: Turnback Ram | 4 | 0 | by code 4 | picture fault 4 |
| AT96 | `AT4` | Skirmisher and Sapper cards, full. Goes back: Brigand Crossbowman: Single Bolt; Brigand Crossbowman, elite: Fan Shot; Venom Toad: Acid Glob and Puddle; Siege Sapper: Lit Fuse; Siege Sapper, elite: Deep Fuse | 5 | 2 | by code 5, draw again 1 | picture fault 6 |
| AT97 | `AT5` | Splitter cards, full. Goes back: Bramble Pod: Shell Snap; Bramble Pod, elite: Elite Shell Snap; Bramble Pod: Split; Bramble Pod, elite: Backlog Brood | 4 | 7 | draw again 4, by code 2 | picture fault 4, shape or size 2 |
| AT98 | `AT6` | Summoner cards, full. Goes back: Coven Hexer, elite: Rank Raise; Ring-Weaver: Fairy-ring Raise; Ring-Weaver, elite: Fairy-ring Rank Raise | 3 | 4 | draw again 2, by code 2 | picture fault 4 |
| AT99 | `AT7` | War Banner, Flier and Burrower cards, full. Goes back: Warhorn Herald: Rally; Warhorn Herald, elite: Marching Rally; Root Creeper: Erupt; Root Creeper, elite: Double Break | 4 | 8 | by code 4, draw again 4 | picture fault 5, shape or size 3 |
| AT100 | `AT8` | Keep giants, part one. Goes back: Giant Boar Raider: Giant Hook; Giant Boar Raider: G1 Warcry Rally; Giant Gargoyle Hound: Giant Cut-in; Giant Gargoyle Hound: G2 Pounce Chain | 4 | 3 | by code 4, draw again 2 | picture fault 6 |
| AT101 | `AT9` | Keep giant, part two, and the first Heavy giant, full. Goes back: Giant Battering Rammer: Giant Ram; Giant Battering Rammer: G3 Wall Breaker; Giant Barkskin Treant: G4 Bulwark Slam | 3 | 1 | by code 3, draw again 1 | picture fault 4 |
| AT102 | `AT10` | Siege-Breaker Ogre kit, full. Goes back: Siege-Breaker Ogre: B2 Overhead Smash; Siege-Breaker Ogre: B3 Quake Stomp; Siege-Breaker Ogre, stronger: B4 Twin Charge | 3 | 3 | by code 3, draw again 2 | picture fault 3, plan gap 2 |
| AT103 | `AT11` | Brigand Quarrelmaster kit, full. Goes back: Brigand Quarrelmaster: M2 Tracking Burst; Brigand Quarrelmaster: M3 Fall Back | 2 | 3 | by code 3, draw again 1 | picture fault 3, plan gap 1 |
| AT104 | `AT12` | Powder-Badger kit, full. Goes back: Powder-Badger: Bo1 Keg Lob; Powder-Badger: Bo2 Fuse Roll; Powder-Badger: Bo3 Powder Ring | 3 | 4 | by code 3, draw again 2 | picture fault 5 |
| AT105 | `AT13` | Battlement Gargoyle kit, full. Goes back: Battlement Gargoyle: S1 Swoop; Battlement Gargoyle: S2 Block Drop; Battlement Gargoyle: S3 Rookery Call; Battlement Gargoyle: Stone on Stone (signature) | 4 | 5 | by code 3, edit 2 | picture fault 5 |
| AT106 | `AT14` | Skull-Banner Warchief kit, full. Goes back: Skull-Banner Warchief: W1 Call to Arms; Skull-Banner Warchief: W2 Rallying Roar; Skull-Banner Warchief: W3 Scimitar Reave; Skull-Banner Warchief: Strike the Standard (signature) | 4 | 1 | by code 3, edit 1 | picture fault 3, plan gap 1 |
| AT107 | `AT15` | Fox Plunder-Rider kit, full. Goes back: Fox Plunder-Rider: R1 Caltrop Spill; Fox Plunder-Rider: R2 Knife Flick; Fox Plunder-Rider: R3 Wheel and Gore | 3 | 3 | by code 3, draw again 1 | picture fault 4 |
| AT108 | `AT16` | Keep stronger-form cards, full. Goes back: Brigand Quarrelmaster, stronger: M4 Bolt Wall; Powder-Badger, stronger: Bo4 Great Barrel; Battlement Gargoyle, stronger: S4 Cross Swoop; Skull-Banner Warchief, stronger: W4 Muster Line | 4 | 10 | by code 4, draw again 2, add moment 1, edit 1 | picture fault 5, plan gap 3 |
| AT109 | `AT17` | Keep Runner. Goes back: Fox Plunder-Rider, stronger: R4 Cart Fishtail; Fox Plunder-Rider: Escape (LR32) | 2 | 1 | by code 1, draw again 1 | picture fault 2 |
| AT110 | `AT18` | Castellan Vane, part one, full. Goes back: Castellan Vane: V1 Gate Sweep; Castellan Vane: V3 Pike Wall; Castellan Vane: V4 Last Gate; Castellan Vane: V5 Banner Reversal | 4 | 5 | by code 4, draw again 4, edit 1 | picture fault 9 |
| AT111 | `AT19` | Castellan Vane, part two, full. Goes back: Castellan Vane: V6 To the Gate; Castellan Vane: Second gate phase change | 2 | 4 | draw again 2, edit 1 | picture fault 3 |
| AT112 | `AT20` | Borderland Keep named elites, full. Goes back: Ironclad Captain: Shield-Wall Rally; Ironclad Captain: Heavy Cleave; Houndmaster: Kennel Call; Houndmaster: Chain-Collar Lash | 4 | 5 | by code 4, draw again 3 | picture fault 7 |
| AT113 | `AT21` | Land rules by difference. Goes back: Thorn Archer: Briar Snags; Marsh Leech: Lingering Bile; Venom Toad: Lingering Bile | 3 | 0 | by code 3 | picture fault 3 |
| AT114 | `AT22` | Land rules by difference. Goes back: Dune Scorpion: Sand Ridges; Snow Stalker: Shatter Shards; Rime Javelineer: Shatter Shards | 3 | 2 | by code 3, draw again 2 | picture fault 5 |
| AT115 | `AT23` | Land rules by difference. Goes back: Will-o'-Wisp: Fae Glamour: the copy and the step to its place (LR55); Glamour Changeling: Fae Glamour: the copy and the step to its place (LR55) | 2 | 2 | draw again 2, by code 1 | picture fault 3 |
| AT116 | `AT25` | Named elite cards by difference. Goes back: Alpha Dire Wolf: Triple Briar Lunge; Alpha Dire Wolf: Pack Snarl; Elder Briar Witch: Crossed Hex-Wands; Bile-Belly Troll: Acid Stampede | 4 | 3 | draw again 2, by code 2 | picture fault 4 |
| AT117 | `AT26` | Named elite cards by difference. Goes back: Coven Mire-Witch: Drowned Toll; Coven Mire-Witch: Mire Grasp; Obsidian Scarab-Guard: Obsidian Lance-Charge; Obsidian Scarab-Guard: Horn-Toss Fissure; Sun-Priestess: Sunburst Split-Orb | 5 | 0 | by code 5 | picture fault 5 |
| AT118 | `AT27` | Named elite cards by difference. Goes back: Frost Giant Jarl: Glacial Cleave; Frost Giant Jarl: Frost-Wake Drag; Blizzard Caller: Crystal Hail Fan; Dread Champion: Twin-Blade Rush; Dread Champion: X-Cleave Finish | 5 | 1 | by code 4, draw again 1 | picture fault 5 |
| AT119 | `AT28` | Named elite cards by difference. Goes back: Huntsman of the Glade: Glamour Spear-Vault; Huntsman of the Glade: Fae Glamour step, its own three body keys (LR55): P1 the real lead foot planted, turned to the copy; P2 shoulders crossing the ribbons; P3 landed in the copy's footing; Armillary Countess: Armillary Ring-Volley | 3 | 0 | by code 4 | picture fault 3, plan gap 1 |
| AT120 | `AT29` | Named elite cards by difference. Goes back: Judicator of the Gate: Cardinal Bastion March; Judicator of the Gate: Judgment Halberd-Cross; Chime Caller: Resonant Chime-Staff (LR221) | 3 | 1 | by code 2, draw again 1 | picture fault 3 |
| AT121 | `AT30` | Blackwood Weald boss signatures, part A. Goes back: Briar Huntmistress: Thorn Stakes (signature) | 1 | 1 | edit 1 | picture fault 1 |
| AT122 | `AT31` | Blackwood Weald boss signatures, part B. Goes back: Hollowmoon Owl: Bare-Wing Volley (signature); Wolfmother Thane: Broken Hunt Count (signature) | 2 | 0 | by code 2 | picture fault 2 |
| AT123 | `AT32` | Blackwood Weald giant moves. Goes back: Giant Dire Wolf: G2 Pounce Chain (giant move) | 1 | 2 | by code 1, add moment 1 | picture fault 1, plan gap 1 |
| AT124 | `AT33` | Blighted Mire boss signatures, part A. Goes back: Drowned Colossus: Bellside Sinkhole (signature); Marsh-Gas Ferryman: False Moorings (signature) | 2 | 0 | by code 2 | picture fault 2 |
| AT125 | `AT34` | Blighted Mire boss signatures, part B. Goes back: Bloodfen Mosquito Queen: Feeding Reach (signature); Drowned Bell-Captain: Empty-Bank Clapper (signature); Toadback Smuggler: Committed Landing (signature) | 3 | 2 | by code 3, draw again 1 | picture fault 4 |
| AT126 | `AT35` | Blighted Mire giant moves. Goes back: Giant Marsh Leech: G2 Pounce Chain (giant move); Giant Mire Troll: G4 Bulwark Slam (giant move) | 2 | 3 | by code 2, add moment 1, draw again 1 | picture fault 3, plan gap 1 |
| AT127 | `AT36` | Scorched Wastes boss signatures, part A. Goes back: Giant Dune Scorpion: Venom Spray (signature); Jackal Sun-Archer: Sun-Mirror Flank (signature); Cinder Dung-Roller: Chain Blast (signature) | 3 | 0 | by code 5 | plan gap 3, picture fault 1, shape or size 1 |
| AT128 | `AT37` | Scorched Wastes boss signatures, part B. Goes back: Great Roc: Buck the Downdraft (signature); Sand-Khan of the Jackals: Outrider Fork (signature); Gold-Thief on a Sand Strider: Sand-Plunge Collapse (signature) | 3 | 0 | by code 3 | plan gap 3 |
| AT129 | `AT38` | Scorched Wastes giant moves. Goes back: Giant Sand Skitterer: G1 Carapace Chitter (giant move); Giant Jackal Raider: G2 Dune-Pack Zigzag (giant move); Giant Sandstone Golem: G4 Monolith Drop (giant move) | 3 | 2 | by code 4, add moment 1 | plan gap 4, picture fault 1 |
| AT130 | `AT39` | Frostpeak Pass boss signatures, part A. Goes back: Avalanche Ettin: Two-Head Quarrel (signature); Frostbow Draugr: Wall-Shatter Ricochet (signature); Icebound Mortarman: Ice-Spike Box-In (signature) | 3 | 0 | by code 5 | plan gap 3, picture fault 2 |
| AT131 | `AT40` | Frostpeak Pass boss signatures, part B. Goes back: Crag Wyvern Matriarch: Interruptible Frost Breath (signature); Mammoth Bull: Platform Crew (signature); Draugr Sled-Robber: Cut Loose (signature) | 3 | 0 | by code 4 | plan gap 3, picture fault 1 |
| AT132 | `AT41` | Frostpeak Pass giant moves. Goes back: Giant Frost Draugr: G1 Warcry Rally (giant move); Giant Snow Stalker: G2 Pounce Chain (giant move); Giant Glacial Ram: G3 Wall Breaker (giant move) | 3 | 2 | by code 5, add moment 1 | plan gap 4, picture fault 2 |
| AT133 | `AT42` | Ashen Citadel boss signatures, part A. Goes back: Basalt Behemoth: Cracked Step Plates (signature) | 1 | 1 | draw again 1 | picture fault 1 |
| AT134 | `AT43` | Ashen Citadel boss signatures, part B. Goes back: Marshal of Ruin: Empty the Banner (signature) | 1 | 0 | by code 1 | picture fault 1 |
| AT135 | `AT44` | Ashen Citadel giant moves. Goes back: Giant Hellhound: G2 Pounce Chain (giant move); Giant Iron Juggernaut: G3 Wall Breaker (giant move) | 2 | 2 | by code 2, add moment 1 | picture fault 3 |
| AT136 | `AT45` | Gloaming Glade boss signatures, part A. Goes back: Briar Boggart: Standing Stone (signature); Lantern Courtier: Follow Her Through (signature); Spore Duchess: Trample the Buds (signature) | 3 | 4 | by code 3, draw again 1 | plan gap 3, plan change 1 |
| AT137 | `AT46` | Gloaming Glade boss signatures, part B. Goes back: Death's-Head Moth: Lost in the Dust (signature); Hollow Herald: Between the Stilts (signature); Hob Horse-Thief: Pin the Shadow (signature) | 3 | 0 | by code 3 | plan gap 3 |
| AT138 | `AT47` | Gloaming Glade giant moves. Goes back: Giant Redcap Cutthroat: G1 Warcry Rally (giant move); Giant Gloam Hound: G2 Pounce Chain (giant move); Giant Gloam Hound: Fae Glamour step, its own three body keys (LR55): folding into streaks; stretched along the step ribbon; landing in the copy's place; Giant Blackthorn Knight: G4 Bulwark Slam (giant move) | 4 | 0 | by code 6 | plan gap 4, picture fault 2 |
| AT139 | `AT49` | Highdawn Terrace boss signatures, part B. Goes back: Treasury Chariot: Rails (signature) | 1 | 1 | draw again 1 | picture fault 1 |
| AT140 | `AT50` | Highdawn Terrace giant moves. Goes back: Giant Brazen Eye-Wheel: G2 Pounce Chain (giant move); Giant Dawn Lancer: G3 Wall Breaker (giant move) | 2 | 2 | by code 2, add moment 1 | picture fault 3 |
| AT141 | `AT51` | The Horned Warden strips, part 1 of 2. Goes back: The Horned Warden: W1 Antler Rush | 1 | 2 | add moment 1, draw again 1 | picture fault 2 |
| AT142 | `AT52` | The Horned Warden strips, part 2 of 2. Goes back: The Horned Warden: W5 Cut Down the Trail; The Horned Warden: W6 Crown in the Oak | 2 | 1 | draw again 1, by code 1 | picture fault 2 |
| AT143 | `AT53` | The Drowned Baron strips, part 1 of 2. Goes back: The Drowned Baron: B2 Bog Gates; The Drowned Baron: B3 Mire Breath; The Drowned Baron: B4 Undertow Mooring | 3 | 2 | by code 2, draw again 2 | picture fault 4 |
| AT144 | `AT54` | The Drowned Baron strips, part 2 of 2. Goes back: The Drowned Baron: B5 The Toll Returns | 1 | 1 | by code 1, draw again 1 | picture fault 2 |
| AT145 | `AT55` | Pharaoh of Dust strips, part 1 of 3. Goes back: Pharaoh of Dust: D1 Twin Pillar Sight; Pharaoh of Dust: D2 Sandstorm Wall | 2 | 0 | by code 2 | picture fault 2 |
| AT146 | `AT56` | Pharaoh of Dust strips, part 2 of 3. Goes back: Pharaoh of Dust: D5 Crossed Horizons; Pharaoh of Dust: D6 The Two Sand Glasses | 2 | 0 | by code 2 | picture fault 2 |
| AT147 | `AT57` | Pharaoh of Dust strips, part 3 of 3. Goes back: Pharaoh of Dust: D7 Pillars of the Last Door; Pharaoh of Dust: First phase change; Pharaoh of Dust: Second phase change | 3 | 4 | draw again 3, by code 2 | picture fault 5 |
| AT148 | `AT58` | The Winter Sovereign strips, part 1 of 3. Goes back: The Winter Sovereign: F1 Boreal Sweep; The Winter Sovereign: F3 Glacier Draws In | 2 | 0 | by code 2 | picture fault 2 |
| AT149 | `AT59` | The Winter Sovereign strips, part 2 of 3. Goes back: The Winter Sovereign: F5 Glass Faults; The Winter Sovereign: F6 Avalanche Gate | 2 | 0 | by code 2 | picture fault 2 |
| AT150 | `AT60` | The Winter Sovereign strips, part 3 of 3. Goes back: The Winter Sovereign: F7 Crown of Rime | 1 | 0 | by code 1 | picture fault 1 |
| AT151 | `AT61` | The Ashen Monarch strips, part 1 of 3. Goes back: The Ashen Monarch: A1 Furnace Lance; The Ashen Monarch: A2 Iron Thurible; The Ashen Monarch: A3 Bellows Close | 3 | 1 | by code 4, draw again 1 | picture fault 4, shape or size 1 |
| AT152 | `AT62` | The Ashen Monarch strips, part 2 of 3. Goes back: The Ashen Monarch: A4 Rake the Furnace; The Ashen Monarch: A5 Ember Litany; The Ashen Monarch: A6 Hung Chain | 3 | 1 | by code 5, draw again 1 | picture fault 4, shape or size 2 |
| AT153 | `AT63` | The Ashen Monarch strips, part 3 of 3. Goes back: The Ashen Monarch: A7 Last Draught | 1 | 0 | by code 1 | picture fault 1 |
| AT154 | `AT64` | The Gloaming Queen strips, part 1 of 3. Goes back: The Gloaming Queen: G1 Thorn Courtesy; The Gloaming Queen: G2 Mirror Court; The Gloaming Queen: G3 Bad Ground for Dancing; The Gloaming Queen: G4 Loose the Pale Hunt | 4 | 0 | by code 7 | plan gap 4, picture fault 3 |
| AT155 | `AT65` | The Gloaming Queen strips, part 2 of 3. Goes back: The Gloaming Queen: G5 Kindly Lie; The Gloaming Queen: G6 Thorn Through Glass; The Gloaming Queen: G7 Silver Footfall | 3 | 2 | by code 5, draw again 2 | picture fault 4, plan gap 3 |
| AT156 | `AT66` | The Gloaming Queen strips, part 3 of 3. Goes back: The Gloaming Queen: G8 Last Court; The Gloaming Queen: First phase change; The Gloaming Queen: Second phase change | 3 | 3 | by code 4, draw again 3 | picture fault 4, plan gap 3 |
| AT157 | `AT67` | The Dawn Archon strips, part 1 of 3. Goes back: The Dawn Archon: R1 Justiciar Point; The Dawn Archon: R2 Divide the Terrace; The Dawn Archon: R3 Procession of Blades; The Dawn Archon: R4 Marble Sentence | 4 | 2 | by code 5, draw again 1 | picture fault 5, shape or size 1 |
| AT158 | `AT68` | The Dawn Archon strips, part 2 of 3. Goes back: The Dawn Archon: R5 The Three Edicts; The Dawn Archon: R6 First Light; The Dawn Archon: R7 Hinge Line | 3 | 0 | by code 3 | picture fault 3 |
| AT159 | `AT69` | The Dawn Archon strips, part 3 of 3. Goes back: The Dawn Archon: R8 A Terrace Apart; The Dawn Archon: Second phase change | 2 | 3 | draw again 2, by code 1, add moment 1 | picture fault 3, plan change 1 |
| AT160 | `AT70` | Blackwood Weald stronger-form attacks, part A. Goes back: Hollow Sentinel, stronger: B4 Twin Charge; Briar Huntmistress, stronger: M4 Bolt Wall; Rotcap Sporemother, stronger: Bo4 Great Barrel | 3 | 3 | by code 2, add moment 1, draw again 1 | picture fault 3, plan change 1 |
| AT161 | `AT71` | Blackwood Weald stronger-form attacks, part B. Goes back: Hollowmoon Owl, stronger: S4 Cross Swoop; Wolfmother Thane, stronger: W4 Muster Line; Reliquary Hart, stronger: R4 Cart Fishtail | 3 | 7 | by code 3, draw again 2, add moment 1, edit 1 | picture fault 4, plan gap 2, plan change 1 |
| AT162 | `AT72` | Blighted Mire stronger-form attacks, part A. Goes back: Drowned Colossus, stronger: B4 Twin Charge; Fen Hydra-Spawn, stronger: M4 Bolt Wall; Marsh-Gas Ferryman, stronger: Bo4 Great Barrel | 3 | 6 | by code 2, add moment 2, draw again 2 | picture fault 4, plan change 2 |
| AT163 | `AT73` | Blighted Mire stronger-form attacks, part B. Goes back: Bloodfen Mosquito Queen, stronger: S4 Cross Swoop; Drowned Bell-Captain, stronger: W4 Muster Line; Toadback Smuggler, stronger: R4 Cart Fishtail | 3 | 5 | by code 2, add moment 1, edit 1, draw again 1 | picture fault 2, plan gap 2, plan change 1 |
| AT164 | `AT74` | Scorched Wastes stronger-form attacks, part A. Goes back: Giant Dune Scorpion, stronger: B4 Twin Charge; Jackal Sun-Archer, stronger: M4 Bolt Wall | 2 | 2 | by code 2, add moment 1, draw again 1 | picture fault 3, plan change 1 |
| AT165 | `AT75` | Scorched Wastes stronger-form attacks, part B. Goes back: Great Roc, stronger: S4 Cross Swoop; Sand-Khan of the Jackals, stronger: W4 Muster Line | 2 | 4 | by code 2, add moment 1, edit 1 | plan gap 2, plan change 1, picture fault 1 |
| AT166 | `AT76` | Frostpeak Pass stronger-form attacks, part A. Goes back: Avalanche Ettin, stronger: B4 Twin Charge; Frostbow Draugr, stronger: M4 Bolt Wall | 2 | 2 | by code 2, add moment 1, draw again 1 | picture fault 3, plan change 1 |
| AT167 | `AT77` | Frostpeak Pass stronger-form attacks, part B. Goes back: Crag Wyvern Matriarch, stronger: S4 Cross Swoop; Mammoth Bull, stronger: W4 Muster Line; Draugr Sled-Robber, stronger: R4 Cart Fishtail | 3 | 6 | by code 2, add moment 1, edit 1, draw again 1 | picture fault 2, plan gap 2, plan change 1 |
| AT168 | `AT78` | Ashen Citadel stronger-form attacks, part A. Goes back: Basalt Behemoth, stronger: B4 Twin Charge; Ruin Arbalester, stronger: M4 Bolt Wall; Twin Forge-Wardens, stronger: Bo4 Great Barrel | 3 | 2 | by code 2, add moment 1, draw again 1 | picture fault 3, plan gap 1 |
| AT169 | `AT79` | Ashen Citadel stronger-form attacks, part B. Goes back: Ember Wyrm, stronger: S4 Cross Swoop; Marshal of Ruin, stronger: W4 Muster Line; Ashen Tithe-Rider, stronger: R4 Cart Fishtail | 3 | 8 | draw again 3, add moment 1, edit 1, by code 1 | picture fault 3, plan gap 3 |
| AT170 | `AT80` | Gloaming Glade stronger-form attacks, part A. Goes back: Briar Boggart, stronger: B4 Twin Charge; Lantern Courtier, stronger: M4 Bolt Wall; Spore Duchess, stronger: Bo4 Great Barrel | 3 | 5 | by code 5, draw again 2, add moment 1 | picture fault 4, plan gap 4 |
| AT171 | `AT81` | Gloaming Glade stronger-form attacks, part B. Goes back: Death's-Head Moth, stronger: S4 Cross Swoop; Hollow Herald, stronger: W4 Muster Line; Hob Horse-Thief, stronger: R4 Cart Fishtail | 3 | 5 | by code 5, draw again 2, add moment 1, edit 1 | plan gap 6, picture fault 3 |
| AT172 | `AT82` | Highdawn Terrace stronger-form attacks, part A. Goes back: Gold-Seam Titan, stronger: B4 Twin Charge; Arbiter of Rays, stronger: M4 Bolt Wall | 2 | 2 | by code 1, add moment 1, draw again 1 | picture fault 2, plan gap 1 |
| AT173 | `AT83` | Highdawn Terrace stronger-form attacks, part B. Goes back: Seraph of the Long Watch, stronger: S4 Cross Swoop; Hierarch of the Host, stronger: W4 Muster Line | 2 | 3 | add moment 1, edit 1, draw again 1, by code 1 | plan gap 3, picture fault 1 |
| AT174 | `AT84` | Keep bosses, entry, rest, opening, flinch and death, part one, full (LR92). Goes back: Siege-Breaker Ogre: Entry 4, rest 3, opening 1, flinch 3, death 4 (LR92); Brigand Quarrelmaster: Entry 4, rest 3, opening 1, flinch 3, death 4 (LR92); Powder-Badger: Entry 4, rest 3, opening 1, flinch 3, death 4 (LR92) | 3 | 1 | by code 3, draw again 1 | plan gap 3, picture fault 1 |
| AT175 | `AT85` | Keep bosses, entry, rest, opening, flinch and death, part two, full (LR92). Goes back: Battlement Gargoyle: Entry 4, rest 3, opening 1, flinch 3, death 4 (LR92); Skull-Banner Warchief: Entry 4, rest 3, opening 1, flinch 3, death 4 (LR92); Fox Plunder-Rider: Entry 4, rest 3, opening 1, flinch 3, death 4 (LR92); the escape is on AT17 | 3 | 5 | by code 3, draw again 1 | plan gap 3, picture fault 1 |
| AT176 | `AT86` | Keep giants, entry, rest, opening, flinch and death, full (LR92). Goes back: Giant Boar Raider: Entry 3, rest 3, opening 1, flinch 3, death 4 (LR92); Giant Gargoyle Hound: Entry 3, rest 3, opening 1, flinch 3, death 4 (LR92); Giant Battering Rammer: Entry 3, rest 3, opening 1, flinch 3, death 4 (LR92) | 3 | 0 | by code 3 | plan gap 3 |
| AT177 | `AT87` | Castellan Vane, march and defeat, full (LR92). Goes back: Castellan Vane: March, K1 to K3 (K1 and K2 repeat while he marches; K3 once at the stop); Castellan Vane: Defeat, K1 to K6 | 2 | 2 | by code 1, draw again 1 | plan gap 1, picture fault 1 |
| AT178 | `AT88` | Lord defeats, part one. Goes back: The Horned Warden: Defeat, K1 to K6 (LR92); The Drowned Baron: Defeat, K1 to K6 (LR92); Pharaoh of Dust: Defeat, K1 to K6 (LR92); The Winter Sovereign: Defeat, K1 to K6 (LR92) | 4 | 5 | draw again 4 | picture fault 4 |
| AT179 | `AT89` | Lord defeats, part two. Goes back: The Ashen Monarch: Defeat, K1 to K6 (LR92); The Gloaming Queen: Defeat, K1 to K6 (LR92); The Dawn Archon: Defeat, K1 to K6 (LR92) | 3 | 6 | draw again 3 | picture fault 3 |
| AT180 | `AT90` | Veteran elites' added attack beats, part A (LR92). Goes back: Ironclad Captain, veteran trim: Backhand Follow-Through, the added beat of Heavy Cleave (LR54, LR92); Houndmaster, veteran trim: Cross-Snap, the added beat of Chain-Collar Lash (LR54, LR92); Alpha Dire Wolf, veteran trim: Fourth Snapping Lunge, the added beat of Triple Briar Lunge (LR54, LR92); Elder Briar Witch, veteran trim: Double-X Volley, the added beat of Crossed Hex-Wands (LR54, LR92); Bile-Belly Troll, veteran trim: Flank Bile Spill, the added beat of Belly Belch (LR54, LR92); Coven Mire-Witch, veteran trim: Three-Ring Snare, the added beat of Mire Grasp (LR54, LR92) | 6 | 6 | by code 6, draw again 3 | picture fault 7, shape or size 2 |
| AT181 | `AT91` | Veteran elites' added attack beats, part B (LR92). Goes back: Obsidian Scarab-Guard, veteran trim: Turnback Lance, the added beat of Obsidian Lance-Charge (LR54, LR92); Sun-Priestess, veteran trim: Four-Way Solar Cross, the added beat of Sunburst Split-Orb (LR54, LR92); Frost Giant Jarl, veteran trim: Jarl Frost-Splinters, five rays, the added beat of Glacial Cleave (LR54, LR92); Blizzard Caller, veteran trim: Staggered Twin-Wave, the added beat of Crystal Hail Fan (LR54, LR92); Dread Champion, veteran trim: Ashen Finality, the added beat of X-Cleave Finish (LR54, LR92); Brimstone Warlock, veteran trim: Cinder Burst, the added beat of Tri-Orb Barrage (LR54, LR92) | 6 | 1 | by code 6, draw again 1 | picture fault 4, shape or size 3 |
| AT182 | `AT92` | Veteran elites' added attack beats, part C (LR92). Goes back: Armillary Countess, veteran trim: Closing Rim Echo, the added beat of Fairy Ring Snare (LR54, LR92); Judicator of the Gate, veteran trim: 45-Degree Star-Turn, the added beat of Judgment Halberd-Cross (LR54, LR92); Chime Caller, veteran trim: Harmonic Echo-Ring, the added beat of Resonant Chime-Staff (LR54, LR92) | 3 | 5 | by code 3, draw again 2 | shape or size 3, picture fault 2 |

### Names that changed

LR110 changed eight working names on Nov 29, 2026. Each is a PROPOSAL of Project Planner, part of recommendation 5; the reasons and the name checks are in `research/round6/ROUND5-DECISIONS.md`, Working names.

| Round 5 name | Name from Round 6 on |
|---|---|
| Dawnreach Terrace (land 8) | Highdawn Terrace |
| Sun-Wheel, and Giant Sun-Wheel | Brazen Eye-Wheel, and Giant Brazen Eye-Wheel |
| Lady of the Ring | Armillary Countess |
| Gilded Hob-King | Hob Horse-Thief |
| Dusk Moth | Gorget Moth |
| Seraph of the Choir | Chime Caller |
| Colossus of the Gate | Gold-Seam Titan |
| Thurifer | Smoke-Chain Bearer |

- The Seraph of the Long Watch and the Drowned Colossus keep their names.
- The entries and this section use the new names. A file name, a label painted on a Round 5 picture or a caption the reference chat stamped may still carry the old one; an entry that names such a label gives it as drawn.
- The old names stay, on purpose, in the file name `game-plan/boss-cards/LA8-dawnreach-terrace.md`, in rulings LR1 to LR94, in `game-plan/SPINE.md`, in `game-plan/LEAD-NOTES-ROUND2.md`, in section 10 above, in `research/` and in `prompts/07-round-5-the-plan-drawn.md`. They are records of what was written then.

### Order, and what is drawn after what

MEASURED by code from the list: 184 entries name a Round 6 tile they are drawn after (`after` in the list; `Drawn after` in the detail): 175 entries on 144 tiles, and 9 of the plates. 369 tiles wait for nothing; 127 wait only for those; 15 wait for one of the 127; 2 (`AT161-3` and `AT170-1`) wait for one of the 15. No tile waits for itself. `python3 research/round6/tools/entry.py --after <code>` lists what is drawn after a tile.

The order is a PROPOSAL of Project Planner. Brandon has set none.

- At once, and beside everything else: the work by code. The marks and cues, the captions and labels, the overlays, and every plate that needs no Round 6 body.
- First of the drawn work: the bodies. A plain body before its stronger form, its tougher form and its veteran trim (a tile whose `Drawn after` tile is shown with a fault is not drawn: it reads `waits on` that tile and carries no fault of its own, LR256); a lord before its back view; the White Hart's second take and the Relic Stag with the first bodies.
- With the first bodies: the pilot, `AT93`, and its moving preview, so that the animation rule is judged early.
- Then the other attack strips and the screens, each after the tiles its entries name. A strip or a screen whose entries name no tile does not wait.
- Then the six family previews. They do not wait for Brandon's answer on the pilot preview.
- A tile that fails its test after its retake is shown with the fault written on it, as in Round 5, and what is drawn after it uses the better take, named as such. The better take, for every kind of picture (LR258): first, a take that changes something the Keep line names and the Change did not ask for is not shown while another take keeps it; then the take nearest the line on the entry's first numeric test; inside the tool's tie band, the later take. A part that code lays afterwards (ground shadow, string, rim) never counts against a take.

### Plates

The 23 entries of `references/ROUND6-plates.md` take no code and no picture call (MEASURED from the list): 12 prop boards at game size (`PR7`, `PR8`, `PR10`, `PR11`, `PR13` and `PR15` to `PR21`; LR204 to LR209), and 11 for the lords: ten grey plates at upright-phone size that set a lord or its back view beside the knight (LR185 to LR187), and one record line that makes take 2 the picture of `LB7-2`.

Plates that are an entry on a coded tile are in that tile's file: the lords' arena plates at 16 L (LR164), the game-size plates of the two new lands' elites, the gem edge proof on the LA8 floor (`SC9-1`) and the White Hart's game-size proof (`MO16-1`). Added on Nov 30, 2026: `AT141-1_plate1`, a by-code test companion made in Round 6 for a Test that named a plate no entry ordered (LR289), and `AT140-2_plate1`, the Giant Dawn Lancer's lane and Landing ring at the card's numbers, to be made by code (LR272).

Read with LR333, LR466 and LR467 of Nov 30, 2026: a plate lays a danger mark as the note under `Rules of the round` says: the card's shape grown outward by `mark_paint_outset_L` = 0.47 L on every side (LR333 point 3). So `at the card's numbers` above gives the card's shape, not the edge of the paint. Where a moment's frame cuts the painted footprint, the tile gets a by-code plate if it has none (LR164). No caption stands in for it (LR272; LR466 (2) a). A plate that shows a regular enemy's close strike, or a regular enemy's shot before release, carries no ground mark, and its caption says in words `no ground mark in the game` (LR467 (7)). LR333 and LR466 are a PROPOSAL of Project Planner.

### Attack strips in three steps, and the moving preview

Recommendation 8, a PROPOSAL of Project Planner. `game-plan/ENEMIES-animation.md` is the rule; where it and this section differ, it holds, and where a card and the rule differ, the card holds (LR165). The whole spec of the preview is `research/round6/PREVIEW-SPEC.md`; what follows is its outline.

Read with LR467, LR473 and LR466 of Nov 30, 2026 (LR467, on Brandon's words of Nov 30, 2026): what follows is superseded where it lays a ground mark under a regular enemy's close strike or shot. A regular enemy's close strike has no ground mark: Hook, Shield Shove, Shell Snap, Back Kick, Cut-in. A regular enemy's shot has no ground mark before release: Single Bolt, Acid Glob, the LA8 Cantor's cardinal bolt (LR467 (1) points 3 and 4). A panel, strip or scene that shows one of these cards used by a regular carries no ground mark, and its caption says in words `no ground mark in the game`. A panel already made that shows a mark on one of them is repainted without it before Brandon sees it again (LR467 (7)). In the moving preview, on `AT2-3`, `AT3-1` and `AT22-5` (before release; its three Shatter Shard lines stay) the paint is left out by code, as it already is on `AT1-1` and `AT1-3`. Hit shape, tell, damage, frames and the rider's place are unchanged (LR473). In the row of `AT1-1` below, `Cone` is what Round 6 ordered; the clip paints no cone now, and its times stand (LR467 (3)). The mark families themselves (cone, lane, box, bolt line) are still needed as references, shown on an elite, a giant, a boss or a lord. Moving today: the lane on `AT8-4` (giant), `AT28-5` (named elite), `AT1-2` (boss) and `AT1-4` (lord); the cone on `AT18-4` (the lord Vane); three Bolt lines on `AT22-5`'s shards (LR473). Three more clips are ordered, cut from strips that exist (section 12): the Bolt line on the Fan Shot of the elite Brigand Crossbowman, the clamp box on the Elite Shell Snap of the elite Bramble Pod, and the cone on the Braced Shove of the elite Ogre-Knight (LR473). The preview's marks are by code (LR212), so it takes the painter's rule whole: the grown footprint, fronts on the footprint, the Bolt's track, marks one over another (LR466 (4); the note under `Rules of the round`). LR473 and LR466 are a PROPOSAL of Project Planner. No line below is edited by hand; the steps, the table and the lines stand as Round 6 wrote them.

- Step 1, the rule and the fixes. The strips with a fault go back by the three classes of LR95: 390 entries, 230 pictures to draw.
- Step 2, the pilot moving. The four strips of `AT1` (`AT93-1` to `AT93-4`) are fixed first and made into four clips. They are a check of the animation rule on four attacks. They are not a build of the game, not Unity and not approved art.
- Step 3, six family previews (LR213): charge, `AT2-3`; standing cone with a reverse cone, `AT3-1` with `AT18-4`; chained travel, `AT8-4`; moving ring, `AT10-2`; follow-on at the end, `AT22-5`; fake that turns real, `AT28-5`. Each uses the Round 6 moments of its strip where Round 6 changes them.

The four pilot clips (STATED: the cards named; the crowd of clip 3 is a PROPOSAL):

| Clip | Card | Times and reach | Floor | Crowd for that minute |
|---|---|---|---|---|
| `AT1-1` Hook, Boar Raider | `game-plan/ENEMIES-behaviours.md`, `#### Hook, Swarmer` | Tell 0.70 s, Cone; strike 0.10 s; recovery 0.32 s; reach 0.75 L, 55 degrees | LA1 | 15 Swarmers (`alive_min_start`, `game-plan/BALANCE.md`) |
| `AT1-2` Breaker Charge, Siege-Breaker Ogre | `game-plan/ENEMIES-bosses.md`, `**Card B1: Breaker Charge** (Breaker)` | Tell 1.1 s, lane 1.6 L by 8 L; run 1.0 s at 8 L/s; recovery 0.7 s | LA1 | No wave: the waves stop spawning at the boss warning (`game-plan/ENEMIES-bosses.md`, `### The 3 second warning`). How many helpers is UNKNOWN; PROPOSAL none |
| `AT1-3` Briar Snags, Briar Thrall | `game-plan/ENEMIES-behaviours.md`, `#### Briar Snags, LA2 Swarmer, Skirmisher and Splitter` | The Hook's times, then the harmless root circle | LA2 | 38 alive, a PROPOSAL for minute 2 (the lesson's minute is UNKNOWN) |
| `AT1-4` V2 Gate Thrust, Castellan Vane | `game-plan/ENEMIES-lords.md`, `### V2. Gate Thrust, Castellan Vane` | Tell 1.05 s, lane 1.0 L by 3.5 L; strike 0.30 s in four keys of 0.075 s (LR210); plain recovery 0.92 s | LA1 courtyard (LR101) | As `AT1-2` |

- Screen. The upright phone, 1179 by 2556 px, 96.4 px per L, 60 frames a second, shown scaled to fit with the scale written in a corner. Camera, zoom and floor hold still.
- Copies of each clip: alone; in the card's crowd; in a stress crowd of 200 bodies with gems and weapon effects; one grey copy; one Reduce Motion copy; and one run with every fourth frame skipped.
- By code (LR212): the floor, every danger mark and harmless cue from the card's numbers, the crowd, all timing and travel, the captions and the export. Bodies are cut from the strip's moments in the parts LR212 names: weapon with the hands holding it, arms, cloak or mantle, head, and wings where a body has them. None of the four pilot bodies has wings, so a pilot key is at most four parts. Torso and legs stay one piece. Where a part cannot be cut clean the key is one piece with a cross-fade of 2 frames, and the caption says so.
- Controls: replay, half speed, one frame forward and back, pause, and a switch for each copy. Under each clip: the card's name and heading, its times, the key now shown, and whether the bodies are from before or after the Round 6 fixes.
- Export: for each clip a CSV of frame, phase, key shown, mark progress from 0 to 1 and the offset of each layer. The eight lines of `game-plan/ENEMIES-animation.md`, section 11, are ticked from it.
- Silent. Brandon has stated no ElevenLabs budget for this project, so no sound is generated.
- The one question for Brandon after watching: can he tell when each attack will hit and where to ride, without reading the captions.
- UNKNOWN until the build is measured: what a regular may drop in a crowd of 200 (LR169). The preview shows the question; it does not answer for the build.

### Where the detail is

| File | What it holds | Sheets | Tiles | Entries | Pictures to draw |
|---|---|---|---|---|---|
| `references/ROUND6-screens-run.md` | The run screens: the Round 5 sheets `UI19` to `UI31` and `UI51` to `UI54` | 15 | 44 | 157 | 99 |
| `references/ROUND6-screens-menus.md` | The menus: the Round 5 sheets `UI32` to `UI48`, and the app icon `UI9-4` | 17 | 61 | 122 | 160 |
| `references/ROUND6-marks.md` | The danger marks and harmless cues: the sheets `FX6`, `FX8`, `FX9` and `FX10`, and the two cues split from `FX9-3` and `FX9-6` | 5 | 26 | 26 | 0 |
| `references/ROUND6-bodies.md` | The bodies: enemies, bosses, giants, lords, harder versions (`EN`), the ninth mount (`MO`), the lords from behind (`LB`) and the finished view (`SC`) | 58 | 123 | 124 | 118 |
| `references/ROUND6-strips-AT1-AT29.md` | The attack strips that follow the Round 5 sheets `AT1` to `AT29` | 28 | 98 | 141 | 95 |
| `references/ROUND6-strips-AT30-AT69.md` | The attack strips that follow the Round 5 sheets `AT30` to `AT69` | 39 | 91 | 135 | 44 |
| `references/ROUND6-strips-AT70-AT92.md` | The attack strips that follow the Round 5 sheets `AT70` to `AT92` | 23 | 70 | 114 | 91 |
| `references/ROUND6-plates.md` | The plates: pictures made by code that take no code of their own | 0 | 0 | 23 | 0 |

- `references/ROUND6-ENTRIES.json` is the same list as data, one object for an entry: `new` (the Round 6 tile), `sheet`, `file`, `follows`, `name`, `group`, `action`, `pictures`, `device`, `pass_in`, `change`, `keep`, `test`, `source`, `cause`, `evidence`, `plate` and `after`. A plate has no `new` and no `sheet`.
- Tools, run from the repo's root: `research/round6/tools/entry.py` (the entries of a code), `research/round6/tools/count11.py` (the counts, and that the three places agree), `research/round6/tools/clean_copy.py` (a tile's clean moments out of git), `research/round6/tools/waits.py` (the pictures that wait). The tests of the entries name the others.
- The reports the entries came from are in `research/round6/reports/`.

### Not drawn in Round 6

- Waiting for Brandon's pick of a body (LR104), 18 tiles. They are sound Round 5 pictures that only show a body Round 6 draws again or edits. Attack strips, each with its body: `AT24-2` (`EN36-4`, now `EN101-1`), `AT31-3` (`EN45-2`, now `EN107-1`), `AT42-2` (`EN56-2`, now `EN114-2`), `AT43-1` (`EN56-3`, now `EN114-3`), `AT43-3` (`EN57-2`, now `EN115-2`), `AT60-3` (`EN62-2`, now `EN116-1`), `AT74-3` (`EN68-3`, now `EN120-2`), `AT75-3` (`EN69-3`, now `EN121-2`), `AT76-3` (`EN70-3`, now `EN122-3`), `AT82-3` (`EN76-3`, now `EN128-3`), `AT83-3` (`EN77-3`, now `EN129-2`), `AT92-1` (`EN94-1`, now `EN146-1`). Lords from behind: `LB5-3` (cut from `EN62-2`, now `EN116-1`), `LB7-2` (cut from `EN35-2`, now `EN100-1`), `LB7-3` (cut from `EN35-3`, now `EN100-2`), `LB8-3` (cut from `EN41-3`, now `EN104-1`). Finished views: `SC7-1` and `SC8-1`, which show bodies of lands 7 and 8 that go back. Two of the 18 still get work by code that does not redraw them: `SC8-1` its gem edge proof, and `LB7-2` its record line and its grey plate. `research/round6/tools/waits.py` finds the twelve strips and `LB5-3` from the list and the Round 5 README. It names `LB7` and `LB8` by sheet only and cannot see `SC7-1` or `SC8-1`, so those five were found by reading each sheet's record. The reference chat completes the list from its own call records and says so if it finds another.
- The five screen sheets with no entry: `UI22`, `UI23`, `UI47`, `UI49` and `UI50`. They stand as drawn.
- Every Round 5 tile with no entry. It stands as drawn and stays the reference.
- Attacks seen from behind (LR188). None is drawn until Castellan Vane is playable and the play review of LR189 has been run.
- The ending's words and the credits' names (LR103). They are Brandon's to give.
- A separate arena floor for any lord (LR101). The six places the cards of lands 1 to 6 describe have no picture of their own; that is listed for Brandon in `PLAN.md`, `Open, for Brandon`.
- The nine look-only mounts, the four starters, the title lettering and the other items of `PLAN.md`, `Open, for Brandon`. Nothing is drawn for them until he speaks.
- Sound. No sound is made in Round 6.
- No kit is written and no build chat is started. His words of about 6:13 PM MT, Nov 27, 2026 stand (`PLAN.md`).

## 12. What the rulings of Nov 30, 2026 add or lay again (added about 10:24 AM MT, Dec 1, 2026)

Section 11 is the record of Round 6 as it was ordered, and its counts stand. What the rulings of Nov 30, 2026 add to it or lay again is listed here, one line each: new pictures, clips and lays. None of it is counted in section 11. The rulings named are in `game-plan/LEAD-RULINGS.md`; all but LR467 are a PROPOSAL of Project Planner, and LR467 rests on Brandon's words of about 2:15 PM MT, Nov 30, 2026 (`PLAN.md`).

1. LR473: a moving clip of the Bolt line, Fan Shot, elite Brigand Crossbowman (EN11-2; strip AT4-2 / AT96-2). First of three.
2. LR473: a moving clip of the Clamp box, Elite Shell Snap, elite Bramble Pod (EN43-1; strip AT5-2 / AT97-2). Second.
3. LR473: a moving clip of the cone, Braced Shove, elite Ogre-Knight (EN11-1; strip AT3-2 / AT95-2). Third. Each clip's keys are cut only from bodies free of painted marks; where the strip's takes carry one, the clip waits for that strip's painting back.
4. LR473: the clips AT2-3, AT3-1 and AT22-5 (before release) made again by code with the paint left out, caption `no ground mark in the game`; AT3-1's title Ogre-Knight, EN1-3, with the next preview deploy (LR474 (6)).
5. LR473: one line of words on FX8, FX11, FX12 and the nine C1 sheets, letter for letter: `These are the shapes of the marks. Who gets one is in LR467: a regular's close strike and a regular's shot before release get none.` No sheet is laid again for it. (The form of the lead's answer A18, point 2, and its small ruling N7.)
6. LR474 (1): UI86 moment 6 on all four shapes with no lane; plate 1 take 2, panel 3, cut again by code from the take without the lane, its words `Full warning` become `Full wind-up, no ground mark`. No generator call.
7. LR474 (8): the preview's shots built by the shot-in-flight values (AT22-5 first, then the Fan Shot clip); stills at 96.4 px per L, one to one: a bolt over open floor and one over a crowd on LA4, LA5, LA8, LA1, LA2 and LA6 in the default palette, and the two other palettes on LA5 and LA6.
8. LR463: AT93-1 moment 7 drawn again, 1 picture (follows AT1-1 m7); by code after it passes, the caption `R1 0.80 s`, and the preview of AT1-1 takes the new moment. The row of `AT93` in section 11 (line 2909) does not count it.
9. LR462: one narrow edit of AT185-1 W1 take 2, the two chains only; a blind size reading with a control at 112% for the keys of AT185-1 whose pose differs from the pass-in's.
10. LR461: the packets of the new sorting line (LR461 c) for the keys that were not three of three.
11. LR465 (2): C1 take 4 by code (sheet QV). LR475: its line (a), the measure's reading for this take (the lowest cell and the count under 3.0), is owed; with it the sheet is passed.
12. LR465 (5) c: every picture whose marks were laid by code and do not overlap is laid again by code, as one landing, each beside its old picture; overlapping lays by LR464 (4). `FX11` and `FX12` are among them (LR466 (2) b). `FX11-1` then once more with the shot by LR474 (8), after the lead confirms the start values (N8).
13. LR466 (2) a: every shown strip moment whose mark the picture model painted has its floor painted back (LR226) and its marks laid by code; the bare-floor picture is kept under its own name. LR476 (5): order, the rows that end with no mark at all first; on the review page each tile still showing its old mark carries the label `Ground mark being removed (Brandon, Nov 30)`, and the top of the page one line with the count done and the count left.
14. LR466 (3) and (5): after the lays, the list of kept moments whose rider stands between the two lines (0.15 L inside, 0.40 L outside); in the clips AT1-1 and AT1-3 the rider staged at a lawful distance (for a hit, the ground pivot at most 1.07 L from the apex on the axis, 0.90 L suggested; for a dodge at least 1.62 L away when the strike begins).
15. LR477 (3): the rows with crossing tracks laid with the grouped tool; proof AT122-1 plate 1 and AT168-2 plate 1, the per-mark take and the grouped take side by side at game size and at 200%.
16. LR464 (2) and (8), LR467 (10): Brandon's two pictures of the paint (the bolt pair in wide cells; the overlap picture led by scene S3, S1 labelled a stress test).
17. LR465 (4): no new picture of a `ride through` attack is laid until the lead's list of changed gaps reaches the reference chat (2.1 L, 1.63 L, 1.16 L).
