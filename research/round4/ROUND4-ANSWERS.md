# Top-Down Roguelike: answers to your review of Nov 28, and what Round 4 draws

Written by Project Planner on Nov 28, 2026, about 2:44 PM Mountain Time, for Brandon's review of about 12:50 PM MT the same day. His review is quoted whole in `PLAN.md`.

Labels: MEASURED (measured or looked at; the method is in `PICTURE-CHECKS.md` beside this file), STATED (you or a named page said it), UNKNOWN (not established), PROPOSAL (mine, not yours until you say so). Text in quotation marks that is introduced as your words is yours, from about 12:50 PM MT, Nov 28, 2026, unless another speaker or date is given. Other quoted text is a label on a picture, a name, or a line from a generator prompt.

Update. At about 2:33 PM MT you picked UI9-4 for the icon and asked for a third interface kit that combines UI1-1 and UI1-2. This file is brought up to date for both. The sheet-by-sheet detail of Round 4 is section 9 of `references/SHEETS-PLAN.md`, and the prompt is `prompts/05-round-4-changes.md`.

Beside this file: `PICTURE-CHECKS.md` (the measurements), `menu_competitors.md` and `feel_and_telegraphs.md` (what other games do, with their sources), and three check sheets. The pages I opened myself are listed at the end. The other sources in the two research files were opened by the researchers, not by me.

Nothing here is a limit. You have stated no round limit, no time limit and no cap on pictures.

## Short answers to what you asked

- Interface kit: UI1-1 was my answer. At about 2:33 PM MT you asked for a third option, UI1-1's colours with UI1-2's seal and leaves. Round 4 draws it first, as UI17.
- App icon: UI9-4 was my answer under your rule, and at about 2:33 PM MT you picked it: "UI9-4 is my pick for the icon". No icon is drawn again.
- What the main menu is missing against the competitors: a line of progress under Level Select, a small "New" mark when something was earned, and your knight in his current look in the title art. The rest of what the competitors put on a home screen is there to sell things.
- A store: yes. My pick is a Store for what gold buys, with the Stable and the Codex beside it. Round 4 draws that and your one-section version side by side.

## 1. The interface kit: UI1-1

You asked: "Which one do you think would max the vibe of our game a bit more?" [max = match]

PROPOSAL: UI1-1, the dark iron and warm gold kit. Reasons, all MEASURED on the round 3 pictures:

- It keeps red for the knight and for danger. Kit 1's accent is gold, 36 to 37 steps of colour difference from both the knight's crimson and the danger colour. Kit 2's crimson seal is 8.6 steps from the knight's crimson, which is closer than the knight's crimson is to the danger marks (14.0). On screen Kit 2 would be a third strong red. (Colour difference is CIEDE2000: under about 10 looks like the same colour family, over 30 is clearly different.)
- Strongly red pixels on the kit sheet: 1.44 percent on Kit 1 (the health bar and the lance pennant only), 3.86 percent on Kit 2.
- Over the three dark lands (Blackwood Weald, Blighted Mire, Ashen Citadel) the dark outer rim of both kits melts into the ground. Kit 1 keeps its shape because of its gold inner line. Kit 2's grey frame nearly disappears on the grey Blackwood ground. Over the three bright lands both stand out, Kit 2's rim slightly more (2.6 to 4.4 to 1 against 2.3 to 3.8 to 1).
- Text is readable on both: the lowest contrast found is 9.7 to 1 on Kit 1 and 10.6 to 1 on Kit 2, against a usual minimum of 4.5 to 1. These are best-case figures, taken from the cores of the letters.
- STATED in the round 3 README: UI2 to UI8 and the finished views were drawn in Kit 1. So the HUD, the level-up screen, the loadout, the Stable and the Outfitter you liked already wear it.

Your answer of about 2:33 PM MT: "We should have him generate a new UI kit. The one on the left looks better color wise, but the one on the right has that seal with the fern leaves coming out of it and it looks really good. Maybe we can make a third option a combination of the two?" [the one on the left = UI1-1, the one on the right = UI1-2, as they sit on the check sheet]

Round 4 draws that first, as UI17: UI1-1's colours and materials, with UI1-2's round seal and the sprig of leaves to each side of it. UI17-1 has the seal as you saw it, crimson wax. UI17-2 has the seal in gold (PROPOSAL, mine), because that crimson is the 8.6 measured above. The interface screens of Round 4 are drawn in the kit you have picked by the time they start; if you have not picked, in UI17-1 as a working pick.

Check sheet: `Top-Down Roguelike - Interface kit check - 1900x2300.jpg`.

## 2. The app icon: UI9-4, your pick

Settled. Your words of about 2:33 PM MT, Nov 28: "UI9-4 is my pick for the icon". What follows is the answer I gave before you picked, kept for the record.

Your rule: "If you if you think the one that I think looks the best wouldn't be a problem at that small app size then let's go with that if you think it would be then the second candidate".

I think it would be a problem. On the home screen UI9-2 still reads as a horse and rider in front of a sun. But the knight himself is lost: his helm is one twelfth of the icon's width, and the dark horse and rider sit on a dark orange sky of nearly the same brightness. In search results and in settings it is a dark shape on orange. That was a judgement under your rule, not a measurement: UI9-2 passes on the home screen and fails at the two smaller sizes.

MEASURED, with each icon scaled to 60, 40 and 29 pixels:

| | UI9-2 (your favourite) | UI9-4 |
|---|---|---|
| What fills the icon | The whole knight and horse, side on, against a sunset | The helm, plume and shoulder, close up |
| Share of the icon that is the subject | 31 percent | 54 to 55 percent |
| Subject against background, brightness ratio at 40 pixels | 1.5 to 1 | 2.5 to 1 |
| Subject against background, distance between their average colours at 40 pixels | 11 | 73 |
| Helmet width | about one twelfth of the icon (5 of 60 pixels) | about half of the icon (29 of 60 pixels) |
| Lance thickness | under one sixtieth of the icon | not in the icon |
| What is left at 40 and 29 pixels, by my own look | A dark shape running across a sunset; the helm, plume and lance cannot be told apart | A helm with a red plume and a gold sun on the shoulder |

The numbers are the picture checker's (`PICTURE-CHECKS.md`, check 1). The helmet widths are its estimates. The last row is my own look.

About the sizes. STATED by icon size guides: an iPhone shows the icon at 60 points on the home screen, 40 in search and 29 in settings; an iPad's home screen uses 76 or 83.5 points. A real screen draws two or three pixels for each point, so on the device the icon is sharper than the enlarged strips on the check sheet, but it is no larger and its proportions are the same.

One weakness of UI9-4, MEASURED by looking: its dark field merges with a dark home screen, where only the cloak and plume give it an edge.

Not drawn: the two extra icon tries I had proposed (UI9-2 cropped close, and UI9-4 on a sunset), since you have picked.

Check sheet: `Top-Down Roguelike - App icon at phone sizes - 1520x1500.png`. The picture checker's longer sheet (14.5 MB) is kept out of the repo for its size and is sent on request.

## 3. The main menu, and where a store goes

Your words: "I like the resume button, but instead of New run I think we should have it say like level select or something, and then below that we should have upgrades, we can also just toss the setting since the setting icon is already in the top right hand corner. It would be nice if we replaced that with like a gold counter kinda like how the second UI is set up anything else you think would benefit from being on the user interface you could take a look at our competitors to see if we're missing something?" And: "Maybe we'll need a store section or something on the main menu for all of these different screens".

What the two games show on their home screens:

- Vampire Survivors, on a computer (MEASURED on the wiki's screenshot): a gold counter at the top, Quit, Options, Start, Online, Collection, Power Up, Unlocks and credits. STATED by the wiki's menu page: a Bestiary that "Lists all of the enemies encountered by the player so far", and Power Up, "A shop where players can purchase various PowerUps". The collection, the unlocks and the shop are separate buttons.
- Survivor.io (MEASURED on a guide's screenshot): the chapter's name and picture, "Longest Survived: 6m 28s", a chapter chest with a red count on it, and Start with an energy cost. STATED by guides in the research file: the rest of that home screen is shop tabs, energy, gems, daily rewards, mail and events.

PROPOSAL, the menu on UI5-1:

| Place | What | Whose |
|---|---|---|
| Top right | Gold counter, then the gear | Yours |
| Large button 1 | Resume, shown only when a run is saved, with its level and time as UI5-1 has it | Yours |
| Large button 2 | Level Select, with one small line under it: the land and level you are on, and your best time there | Yours; the line is mine, from Survivor.io |
| Large button 3 | Upgrades | Yours |
| Smaller row | Store: what gold buys. Weapons, and the Outfitter's armour, dyes, banners and card frames, each with its price in gold | Your "store section"; the split is mine |
| Smaller row | Stable: your mounts and their mutations, with how each locked one is unlocked | The screen is yours (UI8-1); its own way in is mine |
| Smaller row | Codex: Armoury, Bestiary, Achievements | Yours (UI7-1, with Deeds renamed) |
| Marks | A small "New" on Store, Stable or Codex when something was earned or can now be bought; it clears when seen | Mine |
| Title art | Your knight in the look and on the mount he currently has | Mine |
| Inside the gear | Sound, controls, language, credits, save status; Quit on a computer only | Mine |

Level Select opens on the land you are on, with the next level marked. The loadout screen you liked comes after a level is chosen.

Left out on purpose, because they exist to sell things in a game that is free with nothing to buy for real money: daily rewards, energy, ads, mail, events, a second currency.

Why a Store, and why not everything inside it.

- Gold buys more than upgrades. Your words of Nov 27, about 4:52 PM MT: "we should probably get the weapons behind a currency, unlock as well" and "I mean game currency by the way, not actual US dollars". MEASURED on the pictures you liked: the Outfitter (UI8-2) prices seven of its twelve looks at 600 gold and has a BUY 600 button, and the loadout (UI6-2) prices three starter weapons at 200.
- The menu researcher advised against a Store button, on the ground that gold would buy only upgrades. With weapons and looks for sale, a Store has real stock. Its button carries the gold coin, so nobody reads it as a real-money shop.
- But the Codex is a book of what you have found, and the lords' mounts are unlocked by beating them (your words of about 4:43 PM MT, Nov 27: "I was suggesting six different animals by a lot beating the Lords all have the same stats purely cosmetic."). Under a button called Store, players would look for prices on them. Vampire Survivors keeps its shop (Power Up) apart from its Collection, its Unlocks and its Bestiary.
- Still open from Nov 27: whether any mount can be bought. Your line of about 6:05 PM MT was "Also not opposed to having like different mounts, but obviously the ones that you will lock from the bosses can be purchased", which reads either as the lords' mounts cannot be bought or as they can. If any mount is sold, the Store gains a Mounts tab and the menu stays as it is.

Round 4 draws both, so you choose by looking:

- Layout A, my closest reading of your sentence: four buttons (Resume, Level Select, Upgrades, Store), and the Store is one screen with four large entries: Outfitter, Stable, Codex, Achievements.
- Layout B, my pick: the table above.

Both layouts are my designs. They carry the same main buttons and the same extras of mine (the progress line, the "New" mark, the knight in his current look), and they differ in how the Store, the Outfitter, the Stable, the Codex and the Achievements are grouped. Strike any extra you do not want.

"I feel like we should probably regenerate the menu. It definitely doesn't look as good as the main menu screen." I read this as UI5-4, the picture that showed the pause menu, the results and the upgrades as three plain panels. Round 4 draws each as a whole screen in the main menu's quality: pause, victory and upgrades, and a defeat screen, which is my addition (UI5-4 did not have one). If you meant UI5-2, the war camp, the new main menu takes its place.

## 4. Your picks

These are locks for drawing: each is passed into the later pictures that show it. None is in `references/approved/` yet. That folder changes only when you say a picture is a final reference.

| What | Pick |
|---|---|
| Knight | KN1, the knight of the approved clips (your KN1-1 is its game view) |
| Mounts | MO1-1 Destrier (bay horse), MO4-1 Dire Wolf (silver-grey), MO5-3 War Bear (ivory white), MO7-1 Giant Boar (copper brown), MO1-6 Wingless Drake (slate green as drawn; to be seen in red), MO9-3 Sabre Cat (dark and spotted), MO2-2 Aurochs (black-brown), MO12-3 Gryphon (pale grey) |
| Enemies | EN1 to EN27 as drawn |
| Lands | LA1 to LA6 as drawn |
| Weapons in play | The evolved and fused weapons' in-play pictures as drawn |
| Armour | All nine sets (CO1, CO2) |
| Dyes | All ten (CO3, CO4) |
| HUD | UI2-1 |
| Level-up screen | UI3-1 |
| Loadout | UI6-2 |
| Stable and Outfitter | UI8-1 and UI8-2 |
| Main menu | UI5-1, with your changes |
| App icon | UI9-4 (your words of about 2:33 PM MT) |
| Finished views | SC1 to SC6 |

Two readings to confirm:

- "MO1" with no number is read as MO1-1, the horse. Your list runs in the order of the animals on the sheets, and at about 6:05 PM MT on Nov 27 you said "I think to start off with, the horse is definitely the way to go."
- UI2-1, UI2-2 and UI2-3 were one HUD on a computer, an iPad and an upright phone, not three options. Your pick is read as: this HUD, as the wide screen shows it. Round 4 draws the iPad and phone versions again to match it.

Not picked: Great Stag, War Ram, Nightmare.

## 5. What is drawn again, and why the first try fell short

### Evolved weapon icons

Your words: "the icons for some of them are a bit bland like the sword for example, it hardly even changes it doesn't feel like some super powerful evolved weapon when you look at the icon."

MEASURED: each evolved icon was compared with its base icon for outline and colour (0 = identical). The sword you named, Greatsword to Crimson Oath, scores 0.25: the same outline and the same steel, with a gold guard and a red grip added, drawn smaller, with next to no glow. Eight more are as close or nearly so: Pyre of Kings 0.23, Hellfire Barrage 0.28, Wildfire Volley 0.29, Aegis of the Last Keep 0.29, Doom Bell 0.30, Eye of Dawn 0.30, Horn of the Long Winter 0.30, Thurible of Judgement 0.32. Most evolved icons have no more glow than their base, and some have less. Three fused icons hide a parent: Stormward Snares (the bell is tiny), The Wild Hunt (a plain bow) and Cathedral of Dawn (a second Censer). The clear successes are Wyrd Stones, Bow of the Long Winter, Morning Star of Ruin and Drowned Fen.

PROPOSAL: all 18 evolved and all 6 fused icons are drawn again under one rule, so that the evolved weapons read as one family. The page shows base, round 3 and round 4 side by side for every weapon, and you keep the round 3 icon wherever you prefer it. The rule:

- The same weapon, recognisable at a glance, changed in at least three ways at once: a bolder outline with new parts (a second blade, wings, a crown, chains), a richer material (gilded, runed, set with gems), and its element alive inside the icon (flame, frost crystals, arcs, light, rot) with a bright core.
- A fused icon shows both parents plainly.
- The test: base and evolved can be told apart at 40 pixels with the colour taken out.

Only the icons are drawn again. The pictures of the weapons in play stay.

Check sheet: `Top-Down Roguelike - Base and evolved icon pairs - 1220x2154.jpg`.

### Effects

Your words: "they're all pretty much lackluster. They need to look a lot better."

Why they are weak. They were asked to be small. MEASURED: the prompt of every one of the 18 effect pictures of round 3, in both of its takes, says "Keep the effect crisp, small and local" and "nothing fills the picture with glow, smoke or flame". The sheet plan I wrote gave those sheets goals about readability only (never hide the gems, let the danger colour cut through) and none about power, and the prompts followed it. Also MEASURED:

- The painted effect covers under 1.5 percent of each picture, often no more than one enemy.
- It is only 1.0 to 2.0 times as bright as the ground, and the ground is itself bright and strongly coloured.
- Mostly one shape and a few sparks: no bright core, no mark left on the ground, no flying pieces, no light thrown on the ground or the enemies.
- The crescent, the ray, the chain and the bolts are a few pixels thick.
- Compared with the knight, the effects in the weapon pictures you liked are about 5 to 20 times larger than the effects on the effect sheets.

STATED by Blizzard's Diablo IV team (Dec 2021): "we reserve visually loud FX for powerful skills, like ultimate abilities, while weaker skills meld into the background", and "many VFX have emissivity to cast light onto the environment" so that a hit reads in a dark place.

PROPOSAL: all twelve attack and death pictures are drawn again at the size and strength of the weapon pictures you liked, each built in layers: a bright core at the point of the hit, the element's own shape, flying pieces, a mark left on the ground, light thrown on the ground and on nearby enemies, and a wisp that fades. Each element is told apart by shape and not only by colour (STATED in the research file, from an effect artists' guide by Azur Games):

| Element | Attack shape | Death |
|---|---|---|
| Steel | A razor crescent with a spray of hot sparks along the swing | Cut down in a flash of steel; drawn with blood on and with blood off |
| Fire | Rolling tongues of flame and rising embers | Burns to a burst of ash and embers |
| Frost | Faceted crystal spikes growing outward | Freezes solid and shatters into shards, leaving a ring of rime |
| Storm | Forked bolts that snap and strike again | Locks rigid in arcs, then drops, leaving a scorch outline |
| Holy | A pillar of light with a four-point gleam inside a clean ring | Cracks with light and rises as gold motes |
| Blight | Thorned chains, bursting bubbles and heavy drips | Melts down into a small fading stain |

Blood: round 3 drew the Steel death with blood off only. Your words of about 4:30 PM MT, Nov 27: "as long as the deaths look cool they don't have to be super gory". My proposal on the table since then: a short fading spray, no pools, no dismemberment, and a setting to turn it off. Round 4 draws both.

Stronger effects could bury the knight and the danger marks. So Round 4 ends the effects with two crowded test views, one on a bright land (Borderland Keep) and one on a dark land (Ashen Citadel), with several weapons going off at once. If the knight or a danger mark is hard to find there, the effects come down until they are not.

### Enemy danger marks

Your words: "I kinda wish they were like filled in though maybe not the same color as the border but a lighter transparency color think like Diablo handles this it's like the border is like really dark, kinda like it is now, but the inner is also filled in but more transparent, and then we could have like an animated arrow like pointing direction the attacks gonna go or like an animated cylinder or something that moves for the circle we could have it kinda like spinning in a circle indicating that this is how he's going to attack."

MEASURED on round 3: all five marks are outlines with nothing inside. The bolt and the charge line are 2 to 3 pixels thick; the ring is about 9. The danger colour is only 14 steps from the knight's crimson, so a dark border also helps keep the two apart.

What other games do. STATED by GreenyNeko, writing on WildStar: a telegraph is built from a border that "cuts off the dangerous area", a see-through background "in case the border drowns in visual noise", and a fill that is "the warning on when" the hit lands. STATED by Blizzard's Diablo IV team (Dec 2021), of monster telegraphs, traps and damage areas: "The visual effects for each of these components must be readable in all areas and lighting conditions". How see-through Blizzard's fill is, in numbers, is UNKNOWN.

PROPOSAL, what Round 4 draws. Each mark as three moments (just appeared, halfway, the instant before the hit), because a still cannot show movement:

- Every mark: a dark border as now, a lighter see-through fill inside so the ground and the pickups still show, and the pale edge detail kept where round 3 has one.
- Charge line and stampede, two ways: A, arrowheads that travel along the lane in the direction of the attack; B, a bright band that sweeps down the lane (my reading of your "animated cylinder or something that moves"; those words can also be read as belonging to the circle).
- Airdrop ring and boss shockwave, two ways: A, the ring turns, as you described (the few bright marks on its border, so that the turn shows in a still, are mine); B, the fill grows from the centre and the hit lands when it reaches the border (mine).
- The enemy bolt keeps its ground shadow and gets a thicker outline.
- Shape or movement always says what the colour says, so the marks still work for a player who cannot tell red from green.

### Mount mutations

Your words: "They all seem to be related to the mount's feet. This should not be the case mutations will stack. They all can't be happening on the feet for example, lightning can change the color of the hair of the horse on its main tail to white or yellow with like blue lightning coming around it. I do like the idea of fire being on the feet though, and leaving like a trail behind them when they run" and "It's OK if like the amount still doesn't look like it's normal self by the end maybe one thing puts on armor maybe another thing changes the skin color of it".

Why they all ended up low. My round 2 proposal gave four of the six lines a home on or near the ground (Fire the trail, Frost the hoofprints, Storm sparks round the legs, Holy a ring on the ground). The sheet plan I wrote asked that Frost and Holy stay dimmer than the danger marks and that Blight and Storm not turn the horse into a glowing blob. MEASURED in the round 3 prompts: all six lines were told to stay dimmer than the danger marks, and each step was drawn as something tiny ("a few detached blue white sparks", "two thin chartreuse veins"). The result was small changes, most of them at or near the feet.

PROPOSAL, the brainstorm, with your four ideas as given and two of mine. Each line owns a different part of the animal, so that all six can show at once and the animal changes more with every line. The three steps in every row are my working-out.

| Line | Where it shows | Step 1 | Step 2 | Step 3 | Whose |
|---|---|---|---|---|---|
| Fire | The hooves and the ground behind | Embers at the hooves, a short trail of flame | Burning hooves, a longer trail | The legs wreathed in flame to the knee, a wide trail that leaves scorched ground | Yours |
| Storm | The mane and the tail | Streaks of white-gold through the hair, small blue sparks | The whole mane and tail white-gold and standing as if charged, blue arcs along the neck | Mane and tail become blue-white lightning, arcs jumping from them | Yours |
| Steel | Armour over the body | A chest plate | Flank and rump plates added | Heavier, crested plates on the chest, the flanks and the rump, with mail hanging below them; the head, the neck, the legs, the mane and the tail stay bare | Yours ("puts on armor"); matched to Steel by me |
| Blight | The skin and coat | Patches of the coat darken, faint green veins | The whole coat turns ashen grey-green, the veins glow | A changed hide, cracked like bark with green light in the cracks, and green eyes | Yours ("changes the skin color"); matched to Blight by me |
| Frost | The head and the breath | A frosted muzzle and cold breath | Ice horns on the brow, an icicle beard | A crown of ice and a long freezing breath | Mine |
| Holy | Above and beside the animal | A thin halo of gold light above the head | A brighter halo, and small wings of light folded along the shoulders | A halo with rays, and wide wings of light raised clear of the rider | Mine |

On an animal with no mane (the drake, the gryphon, the boar) the Storm line takes what that animal has: the back ridge, the crest feathers, the bristles. On a pale animal (the white bear) the hair turns yellow-gold, not white; you gave both colours.

Kept from before (PROPOSAL, round 2): nothing is added to the rider and his colours stay his own, so every armour look still reads (light from a mutation may fall on him, but his cloak stays crimson); no line uses the danger colour.

Three places where lines meet, which the stacked pictures test: Blight's coat under Steel's plates (the green shows in the gaps between them); Holy's wings beside the rider; and the gryphon, which has wings of its own (Holy lights those, and adds no second pair).

Round 4 draws: the three steps of every line on the horse; then stacks on the horse (Fire with Storm, your two examples; your four ideas at mixed steps; all six at their first step; all six at their last); then all six at their last step on four of your other picks (white bear, drake, gryphon, boar); and one sheet of second ideas for Frost and Holy, the two lines where you gave no example (working subjects: Frost as a collar of ice spikes round the base of the neck; Holy as small suns that circle the animal).

Two things this touches, for later and not decided here. In round 2 I proposed that at most three lines show at once; your "mutations will stack" points to showing every line, and the stacked pictures will show whether six at once still reads. And each line also does something in play (the fire trail burns, Frost chills); where a line's look has moved, its effect should move with it, for example Frost chilling what is in front of the mount in place of icy hoofprints.

### Chest opening and evolution

Your words: "Vampire survivors is a great job at this. Their chest opening is like super nice feeling in the animation." and "what's going to make it as you really feel like these two objects are forming together and you get this new and maybe the frame of the car should be animated on the evolution to make it feel special" [is a great job = does a great job; car = card].

What Vampire Survivors does:

- STATED by its wiki: a chest most often holds one item, with a chance of three or five; a jingle plays when it is found and a different one for each size; the first six chests of a save always hold 1, 1, 3, 1, 1 and 5 items and their animations cannot be skipped, so every player sees all three sizes early; the gold is 100 to 200, 300 to 600 and 500 to 1,000 before bonuses.
- STATED by The Verge: "pixelated weapons stream by on ribbons of color as coins fly everywhere, all backed by a catchy jingle. (If you get lucky and find a chest with five items, there are actually fireworks.)"
- STATED by its maker, Luca Galante, to Android Police: "I put a lot of work into making a super rewarding and over-the-top treasure chest animation that matches a catchy little sound."

What round 3 drew, MEASURED by looking: UI4-1 is the finished state only, an open chest with the items already above it. UI4-2 shows one object turning into another, the Knight's Lance into the Sunderlance; the relic it joins with is not on the screen, and the new card's frame is still.

PROPOSAL, what Round 4 draws, each as a strip of moments:

- Chest opening: the chest lands with the fight frozen behind it; Open; light bursts upward while the items spin past; each item locks in with a flash while the gold counts up; then the finished screen. The peak is drawn three times, for one, three and five items, each a bigger show than the last.
- Evolution: the weapon and its relic are pulled toward each other; they meet in a flash; the new weapon's card springs out larger than the two that made it; then it rests in a frame that keeps moving (light running round the border, sparks drifting off it). The frame is shown as three frames of its loop.
- Fusion: the same, with two weapons.

A still strip shows the design. It cannot show the feel. PROPOSAL, asked of you at about 2:30 PM MT and not in the prompt until you say yes: a small moving mock of the danger marks, the chest opening and the evolution, on a throwaway page like the motion test. It is not the game and not approved art. It is silent: half of that chest's feel is its jingle, and no sound is generated while you have set no ElevenLabs number (house rule 17).

### World map

Your words: "I don't like the way it looks currently let's come up with some better ideas for that."

Why it fell short. The sheet plan I wrote asked for all 60 levels on one screen. MEASURED by looking: the result is six rectangles in a grid, each with two rows of five small seals. It reads as a table of dots, not as a place, and on a phone it is sixty small targets.

PROPOSAL: in every idea below the first view shows only the lands, each with its progress. Choosing a land shows its ten levels, with a panel for the chosen level (its bosses, its length, your best time, Start). Four ideas, each drawn as the wide view of the world and the upright phone view of one land:

- A. The painted realm: one painting of the whole realm from high above, each land a landmark, the lands not yet reached under cloud that lifts as you get there, a road joining them, the lord's banner over each.
- B. The war table: the map table in the knight's camp seen from above, a carved map with your knight as a figure on it, a piece for each lord, and flags in the levels you have cleared.
- C. The long road: one road that scrolls from the Keep to the Citadel, the levels as stops along it and a gate at each lord, the land changing as you travel. It suits an upright phone.
- D. The lands as cards: one land at a time as a large painting with its lord's shape looming behind it, swiped left and right, its ten levels in a row beneath.

### Bestiary and Achievements

Your words: "I definitely want the beast to hell every enemy in the game that's been slaying with some base information about them. That is interesting and fun to read. Not just boring game stats. Deeds is a clever name for achievements, but I really think achievements is probably more straightforward for users." [the beast to hell = the Bestiary to hold; slaying = slain]

Round 4 draws the Bestiary with every slain enemy as its painting and every enemy not yet met as a dark shape, and one entry open: the painting, the name, the land it lives in, two short sentences about it that are fun to read, how many you have slain, and its numbers last and small. The sentences in the picture are samples. Deeds becomes Achievements, each with its reward and progress on the same row.

## 6. What is added

- Armour: "double the amount of armor". Nine sets were drawn (six on CO1, three on CO2; the two rider studies on CO2 are not sets), so nine more, 18 in all. Working subjects, mine, each chosen to change the knight's outline in a different way: Tourney Champion, Winged Lancer (tall wings on the back), Lion Knight, Raven Knight (a feather mantle over the crimson cloak), Old Legion, and Fae Court (a fae-looking set, drawn whether or not the fae land comes in); and three more prestige sets, of which only Dragonslayer is named. The reference chat swaps any subject whose outline repeats a set already drawn.
- Dyes: "double the number of dies" [dies = dyes]. Ten were drawn (six on CO3, four on CO4), so ten more, 20 in all. Working subjects, mine: six two-colour dyes (azure and gold, forest green and silver, sand and turquoise, royal purple and silver, yellow and black, black and white in quarters) and four finishes (verdigris copper, patterned Damascus steel, hammered bronze, weathered stone).
- Three special dyes: "three really unique color combinations like something like galaxy or multicolored one that's like Dedric looking". Read as a galaxy one, a many-coloured one and a Daedric-looking one, the last drawn as an original design: black plate with seams that glow ember red. Each is drawn twice, once with the cloak staying crimson and once with the cloak taking the look, because every look so far kept the crimson cloak as the way to find your knight in a crowd. None of them uses pink or magenta, which is the danger colour.
- The drake in red: "(but red?)". Three reds, each also at game size under the crimson cloak, because a red animal under a red cloak may run together.
- A fae, heavenly land: "it does kinda make me wish we had another environment like one that's kind of very like Faye heavenly vibes," Three candidates for one land. Each gets a game-size test picture, made once the new danger marks and the new Holy effect exist, with the knight, a few enemies, a danger mark and that effect on its ground, because pale gold effects can vanish on a pale gold land. Only the land is drawn. Its enemies, props and lord follow once you say it is in.

## 7. The mounts and the lands, in numbers

Arithmetic only; nothing is changed until you say.

- You picked eight animals. At about 4:43 PM MT on Nov 27 you said: "I was suggesting six different animals by a lot beating the Lords all have the same stats purely cosmetic." [by a lot beating = unlocked by beating]
- The horse to start with, plus one animal from each lord: six lands give seven animals; seven lands give eight.
- So if the fae land is a seventh land, your eight picks fit exactly: the horse and one from each of seven lords.
- If the lands stay at six, one of the eight needs another way in. Your words of about 6:05 PM MT, Nov 27, leave room for that: "Also not opposed to having like different mounts". Gold in the Store, or an achievement, are the two ways already in the plan.
- A seventh land in the pattern of the other six also means ten more levels (70 in all), one more lord, and that land's own enemies and props to draw.

## 8. Round 4, the sheets

Every sheet has a new code, so that any code you quote points at one picture. Codes used before stop at KN4, MO13, EN27, LA6, PR6, WE5, WE-EV5, WE-FU2, PA4, FX3, MU4, CO8, UI9 and SC6.

| Group | Code | What it draws | Follows |
|---|---|---|---|
| 1 | UI17 | A third interface kit: UI1-1's colours with UI1-2's seal and leaves, the seal as you saw it and in gold | Your words of about 2:33 PM MT |
| 1 | MO14 | The Wingless Drake of MO1-6 in three reds | Your "(but red?)" |
| 1 | LA7, LA8, LA9 | Three candidates for one fae, heavenly land | New |
| 2 | WE-EV6 to WE-EV10 | The 18 evolved icons again, in the groups of WE-EV1 to WE-EV5 | Bland icons |
| 2 | WE-FU3, WE-FU4 | The 6 fused icons again | Bland icons |
| 3 | FX4 | Steel, Fire and Frost: the attack, and the death as three moments; the Steel death with blood off and with blood on | FX1 |
| 3 | FX5 | Storm, Holy and Blight: the same | FX2 |
| 3 | FX6 | The danger marks in three moments each, lanes two ways and rings two ways | FX3 |
| 3 | FX7 | Two crowded test views, bright land and dark land, with the new marks, hit flashes and hoof dust | New |
| 4 | MU5, MU6, MU7 | The three steps of each line on the horse: Steel and Fire, Frost and Holy, Blight and Storm | MU1 to MU3 |
| 4 | MU8 | Stacks on the horse: Fire with Storm; your four ideas at mixed steps; all six at step 1; all six at step 3 | MU4 |
| 4 | MU9 | All six lines at step 3 on the white bear, the drake, the gryphon and the boar | MU4 |
| 4 | MU10 | Second ideas for Frost and Holy | New |
| 5 | CO9, CO10 | Nine more armour sets | CO1, CO2 |
| 5 | CO11, CO12 | Ten more dyes | CO3, CO4 |
| 5 | CO13 | The three special dyes, each two ways | New |
| 6 | UI10 | The main menu, layouts A and B, each wide and on an upright phone | UI5-1 |
| 6 | UI11 | Pause, victory, upgrades and defeat as whole screens | UI5-4 |
| 6 | UI12 | Four world map ideas | UI6-1, UI5-3 |
| 6 | UI13 | The chest opening as a strip, and its peak for 1, 3 and 5 items | UI4-1 |
| 6 | UI14 | The evolution and the fusion as strips, and the moving card frame | UI4-2 |
| 6 | UI15 | The Bestiary and the Achievements | UI7 |
| 6 | UI16 | The Store, for layout A and for layout B | New |
| 6 | UI18 | The HUD on an iPad and an upright phone, matched to UI2-1 | UI2 |

The groups run in that order, the kit first, because the interface screens are drawn in the kit you pick.

MEASURED from the sheet plan's table: 35 sheets, 143 tiles on the page. A count of what is listed, not a limit.

## 9. To confirm

Three readings to confirm. None of them holds up Round 4.

1. The fae land. I read "another environment" as a seventh land beside the six, not a swap. Your sentence ends on a comma, so say if there was more. Whether it comes in can wait until you have seen the three candidates. If it does, your eight mounts fit exactly (section 7); if the lands stay at six, the eighth animal needs another way in.
2. "MO1" is the horse (MO1-1).
3. The moving mock of the danger marks, the chest and the evolution: in or out. Asked at about 2:30 PM MT; it is not in the prompt until you say yes.

## 10. Flags, not questions

- Names. The enemies Dire Wolf (EN12) and Alpha Dire Wolf (EN22) share a name with the Dire Wolf mount you picked. All names are still working names; one of the two is renamed when names are settled.
- The icon is your pick, UI9-4. The kit is not picked yet: Round 4 draws the combination you asked for first (UI17), and you choose between UI1-1, UI1-2, UI17-1 and UI17-2 by looking.
- The Stable's picture of the horse (UI8-1) shows the old mutations. It is drawn again once the new ones are settled, not in Round 4.
- The Outfitter's label DEED ONLY (UI8-2) follows the rename: in the Store sheet it reads ACHIEVEMENT.
- Nothing in Round 4 touches what you said looks right: the enemies, the six lands, the weapons in play, the loadout, the Outfitter and the finished views. The finished views show the old effects and danger marks; they are drawn again after your picks from Round 4, not in it.

## Pages I opened myself

- Vampire Survivors wiki, Main menu: https://vampire.survivors.wiki/w/Main_menu and its screenshot https://vampire.survivors.wiki/images/Main_menu_-_basic.png
- Vampire Survivors wiki, Treasure Chest: https://vampire.survivors.wiki/w/Treasure_Chest
- The Verge, Feb 19, 2022, "Slaying monsters in Vampire Survivors is like walking through a casino": https://www.theverge.com/2022/2/19/22941145/vampire-survivors-early-access-steam-pc-mac-luca-galante
- Android Police, interview with Luca Galante: https://www.androidpolice.com/vampire-survivors-developer-interview/
- Survivor.io home screen, in a guide by Medieval Fun: https://medievalfun.com/wp-content/uploads/2023/04/how-to-access-chapter-chest-survivor-io.jpg
- GreenyNeko, on WildStar's telegraphs: https://www.greenyneko.com/2019/07/wildstars-legacy-telegraph-based-combat.html
- Blizzard, Diablo IV Quarterly Update, December 2021: https://news.blizzard.com/en-gb/article/23746639/diablo-iv-quarterly-updatedecember-2021
- Kingdom Rush: Frontiers campaign map, in a walkthrough by Addicted Gamewise: https://addictedgamewise.com/wp-content/uploads/2015/01/03-Campaign-Map-500x313.png
- App Icons, iOS App Icon Sizes: https://appleicons.com/guides/ios-app-icon-sizes
