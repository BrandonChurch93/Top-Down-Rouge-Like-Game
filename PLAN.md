# Plan

Written by Project Planner on Nov 27, 2026 (Mountain Time). Labels: MEASURED = tested; STATED = Brandon or a source said it; UNKNOWN = not known.

Text in quotation marks is Brandon's own, from his messages of Nov 27, 2026. Nothing else is put in quotation marks. Where his words were dictated and a word came out wrong, the quote is left as he sent it and the reading is given in brackets.

## Name

Not picked. Brandon on the two names Project Planner offered (Steedshift, Hoofstorm): "I think we can do a bit better than that!"

Until he picks, the working title is Top-Down Roguelike, and exported files use it as their prefix. The title of the project's chat is the name (house rules, Project names). When the chat title changes, every name here changes to match it.

## What is built

- "a top down rogue light game tons of enemies coming at you in different waves getting harder" [rogue light = roguelite]
- "think vampire survivors or Survivor!.io"
- "time runs, chess, experience levels that give you cards that you can select new abilities, maxed out abilities, confused together" [timed runs, chests, level-up cards that give new abilities, and maxed-out abilities fused together]
- "we should take both of those games smash them together take what's best about both and improve upon everything"
- "The graphics should look better, it should have a bunch of levels, enemies should be really nice, spawning should be really good. The weapon should all look really good and actually be useful in game."
- The player: "you're like a night riding on a horse so there's like some mutations that could affect the horse maybe turning it into a different type of animal or shooting out stuff as well. I think that would be a really cool fun idea." [night = knight]
- Other characters: "playable characters I don't really have many in mind"

## Where it runs and what Brandon receives

- "I want to be played in browser, but I'm also not opposed to turning it into a mobile application"
- "This will still be a video showcase at the end where we showcasing the game."
- "I'd want it to be on both android and Apple stores."

So far that is: the game, playable in a browser; a showcase film of it; and, as something he wants, releases on the Google and Apple stores. Every film has a public review page (house rules, Portfolio Live link), so the film brings one with it. The exact list of delivered files is settled when the build kit is written.

## Counts

Project Planner proposed the levels, landscapes, weapons, passives and fusions at about 12:45 PM MT. Brandon's answer: "I like everything that you propose to your except for the name".

| What | Count | Status |
|---|---|---|
| Levels | 60 | Proposed by Project Planner; STATED approval, his sentence above |
| Landscapes | 6, with 10 levels on each | Proposed by Project Planner; STATED approval, his sentence above |
| Weapons | 18, each with one evolved form | Proposed by Project Planner; STATED approval, his sentence above |
| Passives | 12 | Proposed by Project Planner; STATED approval, his sentence above |
| Fusions of two weapons | 6 | Proposed by Project Planner; STATED approval, his sentence above |
| Weapon looks to draw | 42 (18 base, 18 evolved, 6 fused) | Project Planner's arithmetic from the rows above |
| Regular enemies per landscape | 8 to 12 | Working range. Proposed by Project Planner at about 12:30 PM MT from other games' numbers, in an earlier message than the one Brandon answered. He has not named a number |
| Bosses and elites per landscape | 3 to 6 | Working range, same as the row above |
| Mount mutations | Not set | Open |
| Playable characters | The knight on the horse. Whether there are others is open | Open |

Project Planner's reason for 10 levels per landscape, as given to Brandon: the levels on one landscape differ by enemy mix, map shape, run length and bosses, not by new ground art, and repetition is a stated criticism of Survivor.io. This is the reasoning behind the proposal, not a limit Brandon set.

Both games Brandon named use 6 weapon slots and 6 passive slots and offer 3 cards on level up (STATED by guides and wikis; sources in the research file). Whether this game keeps those numbers is not settled.

## The road to the stores

Proposed by Project Planner at about 12:30 PM MT, in an earlier message than the one Brandon answered. He has not confirmed it. Treat it as the working path until he does:

- Build the browser game with web technology, with the game logic kept separate from the drawing.
- Wrap it for Android from the cloud. MEASURED on Nov 27, 2026: a small browser game was wrapped with Capacitor 8.6.3 and a signed store bundle built on a cloud machine.
- The iPhone build runs on Brandon's MacBook. MEASURED: the project files generate in the cloud, but the build needs Xcode, which only runs on a Mac.
- Move to Unity through Claude Code only if tests on real phones show the wrapped game cannot hold up. Phone performance is UNKNOWN until then.

Steps that fall to Brandon himself (STATED by Apple's and Google's help pages; sources in the research file): paying Apple's 99 USD per year and Google's one-time 25 USD, verifying his identity, answering the store forms, holding the signing keys and submitting. If his Google account is a new personal one, Google also requires a closed test with 12 testers for 14 days first.

Whether the store release belongs to this project or to a later one is open.

## The look

Brandon has named no art style and no picture to match. His words on the bar are under "What is built". The reference rounds exist to find the look; see `references/REFERENCE-PLAN.md`.

What reviewers hold against the two games' pictures (STATED; sources in the research file), given as background and not as Brandon's rules:

- Vampire Survivors: basic art and maps, and things get hard to read when the screen is crowded.
- Survivor.io: very small enemies and projectiles that are hard to see.

## Brandon's words of about 4:07 PM MT, Nov 27, 2026

- On the look: "our rouge lite game has finished the over overall looking feel of the game and it's looking really good. I'm happy where it is." [rouge lite = roguelite; over overall looking feel = overall look and feel]
- On the tone: "The overall look and feel of our game will be like medieval fantasy. It'll be more of a mature game than for kids. kids are welcome to play it, but we're building it with a specific vision in mind that isn't this is a kids game"
- On what is still to plan: "We still need to figure out the weapons, things like what type of enemies will be in the game, what type of sound effects are needed, I can use royalty, free music, the menu system, the user experience in the interface, the different kind amounts"
- On the planning itself: "there will be a lot of planning and decision-making here before we actually make the final build."

The research and Project Planner's proposals for those systems are in `research/Top-Down Roguelike - Systems research and proposals.md`, with the seven topic reports and the source check in `research/systems/`. Every item in them is a proposal; none is decided until Brandon says so.

## Brandon's answers of about 4:30 PM MT, Nov 27, 2026

Given after he read the systems research. Each line is his sentence; readings of dictated words are in brackets.

- On the short list of proposals (18 weapons in six elements, the mount, 12 enemy behaviours with 10 regular enemies and 4 elites or bosses per landscape, run length, one earned currency, the sound plan): "I liked everything you mentioned above the decisions that shaped the most"
- The browser version and saved progress: "Regarding the Safari version, that's really just for people checking out my portfolio. It's OK if they lose their same data the whole point is you checked out the game now you can download it on your mobile device if you'd like" [same data = save data]
- Price: "Yeah, I don't plan to charge money for anything on this game. It will just be free to anyone who wants to play it." Later in the same message: "I'm not opposed to having a free trial and then selling it for like three bucks what are your honest thoughts here?" Not settled; free unless he says otherwise.
- Unlocking mounts: "you unlock a mouth after beating a certain area I actually like that idea" [mouth = mount]
- How the mount works: "What I think happens is there are six different mountains in the game like different animals maybe or something these kids just be purely cosmetic for the sake of balancing. And then throughout the run, they get different mutations based on what you choose so they're getting stronger as you get stronger maybe leaving a trail of fire behind them if you choose like the fireball spell or something for example" [mountains = mounts]
- Run length: "I agree with the run length I think 8 to 10 minutes is probably good for each level with 15 minutes being for the final level that unlocks the next portion of the game"
- Orientation and iPad: "I agree with your phone orientation. We also need to consider iPad to me being someone who owns a phone, an iPad, and a computer. I only play mobile games on iPad and I feel like a lot of people will be in the same boat." The orientation he agreed with: upright by default on a phone, with sideways available.
- Blood: "For the blood, I'm all for blood, but we don't have to have it there, especially if that changes the rating because of Gore as long as the deaths look cool they don't have to be super gory"
- Naming: "I think we should differentiate the naming conventions of them so we don't get confused." (the starting weapon against the weapons, skills or abilities picked during a run)

Still open after that message: the ElevenLabs credit budget (he asked for a recommendation; no number is set). His later words below settle the price and how mutations are chosen.

## Brandon's words of about 4:43 PM MT, Nov 27, 2026

Each line is his sentence; readings of dictated words are in brackets.

- Starting weapons: "I think we should have like four or five of those I'm thinking like a sword like a giant sword, a lance, a flail with like a ball and chain on it with spikes, a bow and arrow, and maybe something involving spells?"
- Slots: "For the weapons, I see what you mean so we have 18 in total but you can only have six at a time. Are we capping them at just six or are we not counting other things cause a lot of games like this will have things that increase your health in your speed and so on I feel like survivor I owe let you have like eight things." [survivor I owe = Survivor.io] And on six weapons with six relics: "so the 12 slots in total? That seems like a lot how much of our competitors using". He asked; he set no count.
- Mutations follow the weapons: "Mutations changes to the mount yes, infuse weapons together so while you're upgrading your weapons, you're also upgrading your mouth" [mouth = mount]
- Mounts: "I was suggesting six different animals by a lot beating the Lords all have the same stats purely cosmetic." [by a lot beating = unlocked by beating]
- What a mutation is: "if you choose like a fire spell, for example it changes the way your mouth looks, but it also could leave a small stream of fire behind your mouth that enemies can walk through and take damage. That's just an example as a lot of different things that we can do here to stack mutations on top of one another." [mouth = mount]
- iPad: "I agree on the iPad. It should be addressed as a custom experience from the start."
- Price: "I agree let's just keep it free. I don't really expect to make a lot of money on this game, but I think it will turn out really nice and premium, especially if we put in the work upfront."
- Deaths: "I like your proposal on the death scary show by element" [the proposal: deaths shown by element, with a short fading blood spray, no pools, no dismemberment, and a blood setting]
- ElevenLabs: "You're 11 lab credits is very generous. I'm not opposed to it but we need to have everything documented upfront so we can be sure that we're not wasting credits and getting the actual assets that we need." [11 lab = ElevenLabs] No number is set. No ElevenLabs call is made until he states one.
- The bar: "One thing that I am worried about this project is quality, user experience, overall fun and enjoyment of playing the game, and balancing all of these have to be done extremely well. The user experience and the user interface has to be super tasteful and Modern and feel like a AAA video game. The graphics themselves have to look amazing much better than the typical games you see in this genre think like Diablo immortal and he look really good! The balancing has to be right. The player actually has to have fun at this. The game can't feel super easy but it also can't feel like brutally hard. We need to do a lot of test testing to really dial that in while we're developing. The particle affects the animations all the weapons have to be fun and look good."
- Reviews: "They'll probably need to be multiple review steps on this one where I actually played the game in the web browser and figure out what feels fun and what doesn't but the model itself should be able to do a lot of this testing also"

Settled by these words: the game is free; iPad is a custom experience from the start; six mounts are six animals with the same stats, unlocked by beating lords; mutations follow the weapons carried, change the mount's look, add an effect and stack; deaths are shown by element.

Proposals written in answer are in `research/round2/` (SUMMARY.md first, then the five documents and the two source checks). None is decided until Brandon says so.

## Brandon's words of about 4:52 PM MT, Nov 27, 2026

- Unlocks and staying power: "one thing to keep the user on playing the game I think there should be unlocked when it comes to the currencies cosmetic different players that look different, have different armor, we should probably get the weapons behind a currency, unlock as well if anything else you can think I mean game currency by the way, not actual US dollars just wanna make sure there's enough content here to keep the game interesting level wise and purchase wise that they keep playing even after they have finished it. I'm open to maybe having like 20 different cosmetics for the player and open other types of cosmetics that we may have not considered user interfaces, and so on the user interface might be kind of weird."

Readings: unlocks are bought with the game's earned currency, never real money; player looks with different armour, about 20 ("like 20" is not a fixed count); weapons are unlocked with currency too; he asked what else could be unlocked; he doubts interface skins. This replaces the earlier proposal that weapons unlock by play and never by gold.

## Brandon's words of about 6:05 PM MT, Nov 27, 2026

Each line is his sentence; readings of dictated words are in brackets.

- Slots and run length, both reopened: "I don't know, I'm torn between six and four and six and six. I mean, we don't necessarily have to make the runs 8 to 10 minutes. What's the difference between that and 15 to 30 minutes each? Is it just having a better plan to had a balance the game throughout the duration?" Neither is settled. His earlier agreement to 8 to 10 minutes stands only until he answers.
- A later picture round for cosmetics: "when we get to the cosmetic side, I would love to do another round of image generation. This can be done while we're building the base game, but just gonna throw out our ideas there, see what they look like. Maybe we'll come up with new ones such as different genders for the rider."
- More mounts and a collection screen: "Also not opposed to having like different mounts, but obviously the ones that you will lock from the bosses can be purchased, and we would need some type of user interface to show that whole index of what's possible to get, but he's be a good user interface, so like? Then you click on it, you might get a tool tip that says unlock by doing this, and that way we can even have stuff locked behind certain challenges instead of just a currency- based system" [he's be = it has to be. "the ones that you will lock from the bosses can be purchased" is unclear as dictated: either mounts won from lords cannot be bought, or they can also be bought. To ask when the extras are planned.]
- The first mount: "I think to start off with, the horse is definitely the way to go."
- Base first, extras after: "As far as the extra stuff, I think we actually can hold off on that. Let's get him working and then we can build into the plan all the extra stuff that we plan on adding. Does that make sense? So we can figure out like the weapons, the cosmetics, the different mounts, and so on. Once we have a base understanding of what the base actually looks like" [him = it, the base game]

Settled by these words: the horse is the first mount; the base game is built first, and the full weapon list, the cosmetics and the other mounts are planned after he has seen the base; unlocks may be earned by challenges as well as bought with earned currency; a collection screen shows everything that can be had and how each thing is unlocked. The round 2 documents stay as proposals for that later planning.

## Brandon's words of about 6:13 PM MT, Nov 27, 2026

- Permanent upgrades: "One thing that these games have that ours don't have in the pipeline and that is making your character stronger, because I played those games and some levels you just can't beat, but you're still making progress even though you die because you get points or currency or whatever to buy upgrades to your character small, but over time they stack up and really make a difference. so some of it's luck are in G and the other part is strategically upgrading your character" [luck are in G = luck, RNG]
- No build plan yet: "Also, no, I'm not saying let's go ahead and make the build plan now and pass it over. I was just saying we should get the base figured out with a known in working progress, cosmetic and additional features" [a known in working progress = a known work in progress]

Readings: the game has permanent upgrades to the knight, bought with what runs earn, paid even on a death, small each and large together; some levels are meant to be too hard until the knight is upgraded. Planning continues: no kit is written and no build chat is started until he says so. The base is worked out first; cosmetics and the other additions are kept as a known list still in progress.

Note: the round 1 proposal had permanent upgrades (three training tracks of four steps, 660 gold in all) but kept them deliberately small. His words ask for more than that.

## Brandon's answer of about 6:23 PM MT, Nov 27, 2026

- "I agree with your recommendations. Sounds great"

What he was answering (Project Planner's message of about 6:15 PM MT): permanent upgrades of about 10 kinds with 5 ranks each plus two single purchases, each rank small and the full set worth roughly 40 to 50 percent more damage and health; a death always pays gold; each landscape's lord is the wall; test riders run with no, expected and all upgrades; free refunds; the size of each rank, the run length and the slot counts built as settings he judges at a play review; the base as listed there (the knight on the horse, one landscape through its lord, the five starting weapons with relics and mutations, permanent upgrades and gold, the card, upgrade and in-run screens on phone, iPad and computer); and the known list for later. The base is written out in `research/base/BASE-PLAN.md`.

## Brandon's words of about 6:25 PM MT, Nov 27, 2026

- "One thing I need you to look into if creating blender assets for this project makes sense?"

Answered about 6:36 PM MT in `research/blender/BLENDER-ANSWER.md`, with three reports beside it. PROPOSAL only: Blender as a source of flat frames for the knight, the mount, rider looks and mutation parts, after one small test; nothing else. Nothing about how the art is made is changed until Brandon says so. He chose to run the test (his words of about 6:57 PM below).

## Brandon's words of about 6:57 PM MT, Nov 27, 2026

- The Blender test: "Sure, you wanna give me a prompt to pass this to the agent for them to do this blender test?"
- The open items: "And from there, you can output a document that has everything missing that we need to figure out such as what the enemies will be, with those enemies have variance, and whatever else" [with those enemies have variance = whether those enemies have variants]

Readings: the knight and horse Blender test goes ahead, run by another chat from a prompt he pastes himself; the prompt is in `prompts/02-blender-test.md`. Project Planner's message that he answered said the test "would need an account with a picture-to-3D service and your word that the pictures may be sent to it"; his "Sure" is read as covering that, and the key he gives the test chat is his word for that one service. He has stated no time limit, round limit or spending amount for the test. The list of everything still to figure out is in `research/open-items/OPEN-ITEMS.md`.

## Brandon's answers of about 7:20 PM MT, Nov 27, 2026

Given after reading the open-items list (`research/open-items/OPEN-ITEMS.md`). Dictated; readings in square brackets.

- Enemies and bosses: "For your enemies, everything sounds great. The only thing I worry about though is maybe more bosses? Because the end of each level should have a boss to it and bosses throughout just like vampire survivors, and survivors.io does," [survivors.io = Survivor.io]
- Enemy sheets: "I'd also want a rough draft of what all of these should look like we should have character sheets with multiple different enemies on them all within our art style generated so we can take a look and approve"
- Weapon and cosmetic sheets: "I think the same goes for the weapons and all the cosmetics going forward we need character sheets, and item sheets, so there's no guessing on what something looks like we already have the art style down so it shouldn't be a lot of work"
- How a level ends: "Good ask on how the game ends. I think it just depends on the level but if you wanna keep it simple and have the final boss for each level, I'm totally open to that too. It's definitely the cleanest option."
- Bosses per level: "I say each level probably has two or three bosses but I guess it comes down to what we're calling an elite versus a boss. I'm not sure I think we should copy the formula of our competitors on that one."
- Standing still: "The horse should stop when you're no longer moving. You should be able to stand still in these games or walk around."
- Chests: "I like the chest screen on vampire Survivor it's super polished. It does give you one reroll chance I think or maybe that's a perk you can add in." [vampire Survivor = Vampire Survivors]
- Gold: "I think gold is collected as you play the game similar to our competitors. You can also get it out of chest and then you're awarded bonuses at the end of various things? And if you die, you lose a portion of your gold."
- Starting weapons: "I actually don't think we should have a magic weapon to start with. I think all magic item should be weapons that you pick up"
- The look: "Darn, he sent me a couple videos. I approved the look of the videos." [he = the reference chat, most likely; the first word is unclear]
- Controller: "Yes, control controller is definitely supported!"
- Cards: "I think for the cards we should copy the form of our competitors"
- Evolutions, and the rule for everything else: "I think we should copy our competitors on how weapons evolve pretty much all of these answers is going to be. Let's take a look at what our competitors does and do something similar."
- The bar: "What I want to convey you as I'm not trying to cheap out on this game I actually wanna make a really good quality user experience if we can come up with something better than what our competitors did. I'm totally open to that but they're the baseline I don't wanna look at something and be like huh? Let's just do this to make it easier and simpler of a build."
- Recommendations: "That being said, you can look at everything through your lenses and I'll go with your recommendations on pretty much everything here"
- Reference pictures: "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons."

Settled by these words:

- The enemy proposal stands as written, with more bosses added: every level ends with a boss, and bosses appear during a level as well. How many, and what counts as an elite against a boss, follows the two games he named.
- The horse stops when there is no input. The rider can stand still.
- Gold is picked up during a run, also comes out of chests, bonuses are paid at the end, and a death loses a portion of the gold. Read together with his words of about 6:13 PM ("you're still making progress even though you die"): a death keeps the rest.
- No starting weapon is magic. Magic weapons are found during a run. The starters he named are the giant sword, the lance, the spiked flail and the bow; a fifth is open ("four or five", about 4:43 PM).
- A controller is supported.
- Cards, chests and evolutions follow the two games he named. The chest screen follows Vampire Survivors.
- The rule for everything not answered one by one: the two games are the baseline; better is welcome; nothing is made simpler only to make the build easier. He goes with Project Planner's recommendations.
- No visual is approved without reference pictures first: the interface, the landscapes, the enemies, the cosmetics, the mounts, the weapons. Enemies, weapons and cosmetics are shown as character sheets and item sheets in the art style already chosen.

The look, Project Planner's reading: the videos are the motion test clips the reference chat sent him. MEASURED from that chat's record: the last clip it sent was Motion Test 04, the ACE2 look (ACE1's figures, shadows and weapon light on a brighter field), delivered 4:02 PM MT; his reply there was "These came out great. I love the look and feel I'm going to get with the project planner now". So the approved look is read as ACE2 as seen in motion. He has not named a still picture, and `references/approved/` is unchanged until he does.

## Brandon's words of about 9:50 PM MT, Nov 27, 2026

After the Blender test (`research/blender-test/`, finished 9:02 PM MT):

- "Alright, the rogue light game finished the blender test. So here was my thoughts with blender. I thought because they weren't actually painted or being generated by code, it would actually be a A lot lighter to run, meaning we could push other areas of the game further without having to worry as much about performance. Is that right or wrong? I also thought we could use blender to really fine tune things and make them look better than painted" [rogue light = roguelite]
- "as of right now, what he gave me a blender doesn't really look amazing. I know we haven't settled on what the look of the night should be in the enemies and so on or the areas, but just pointing that out, comparing the two side-by-side, painted does look better. Although blender did seem to run smoother, and I think the map and the enemies look better in blended, just not the main character" [a blender = in Blender; night = knight; blended = Blender]

Readings: he judged the test's knight and found the painted knight better looking, and the Blender knight smoother in motion; he decided nothing about how the art is made. Answered about 10:15 PM MT in `research/blender/AFTER-THE-TEST.md`: Blender-made frames are not lighter to run than painted ones (MEASURED there, on a cloud machine; a real phone is UNKNOWN); the map and the enemies on the Blender test page are the same painted pictures as in the motion test (MEASURED there). PROPOSAL only: the map, enemies, weapons, effects and interface stay painted; the knight and horse route stays open, with the painted look and the smoother motion together as the target; the reference sheets come next; the route is picked on a side by side after the knight's sheet is approved. Nothing about how the art is made changes until Brandon says so.

## Brandon's words of about 10:15 PM MT, Nov 27, 2026

After Project Planner's answer on the Blender test:

- "Let's just go with the painted game. I think that's totally fine! Can you go ahead and give me a prompt for him to start building out the character, the mounts, with a few different options, and then all of the the enemies, and whatever else that needs to be generated? It'd be nice if he could put them all on a single page with their name so I could go through and review them and ones that I wanna update I can let him know that I don't like. You should also generate different areas as well"
- "Honestly, you know the plan a bit better than me because you wrote it and there's so much information there. I'm gonna leave it up to you to write out that prompt. It's just that I'm about to go to sleep and there will be about 10 hours where I will be inactive. That's plenty of time for him to keep generating and building all the assets. I'll review what needs to be changed in the morning and get with you and we could write that prompt together"

Settled by these words:

- The game is painted. That closes how the knight and horse art is made: painted, like everything else. No Blender route for this game.
- The reference chat makes the pictures overnight, unattended, for about 10 hours while he is away: the character and the mounts with a few options, all the enemies, the areas, and whatever else needs generating.
- He reviews them on a single page that shows every one with its name, and says which he does not like.
- Project Planner writes the prompt. After his morning review, he and Project Planner write the next prompt together.

Readings (Project Planner's, not his words): "him" is the reference chat, Rougelite-Game (Planning). "building all the assets" is read as the pictures he approves, not the game or its moving frames, because of his words of about 7:20 PM MT ("I'm just firm that we have to get reference photos on the visuals before we approve them"). "A few different options" is read as three more options of the knight and three options of each of the eleven shortlisted animals. "About 10 hours" is how long he is away, not a deadline; he stated no limit. The prompt is `prompts/04-overnight-reference-run.md`; it replaces `prompts/03-reference-sheets.md`, which was never pasted. The added sheets and the order are in `references/SHEETS-PLAN.md`, section 8.

## Open, for Brandon

Needed during the reference rounds:

- The name.
- How many weapons and relics a rider can carry at once (torn between 6 and 4, and 6 and 6).
- The run length (reopened).
- What the base game contains.
- Whether there is a fifth starting weapon. It is not a spell (his words of about 7:20 PM).
- Which six animals the mounts are.
- Whether the knight is the only playable character.

Needed before the build kit is written:

- The quality clock: 12, 24 or 36 hours.
- His answer on the final resolution of the showcase film (house rule 8: asked before the final render).
- The ElevenLabs credit budget as a number, after he has read the documented sound list, or none.
- The review stops. He expects several where he plays the game in the browser; he has not named them.
- What is cut.
- Whether the store release is in this project.

## Not decided here

Nothing in this file sets a time limit, a round limit or a budget. Brandon has stated none for this project yet.
