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
