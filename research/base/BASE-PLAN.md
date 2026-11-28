# Top-Down Roguelike: base game working plan

Prepared Nov 27, 2026, Mountain Time, by Project Planner. This is a working plan on paper. It is not a build kit, and no build chat is started from it.

Labels: MEASURED (counted or worked out here), STATED (Brandon or a named source says it), UNKNOWN (not established). Anything marked PROPOSAL is mine and can change. All names are working names, not picks.

## Changed by Brandon's answers of about 7:20 PM MT, Nov 27, 2026

Read `research/round3/ROUND3-DECISIONS.md` first; where it differs from the text below, it is the newer proposal. In short: no starting weapon is magic, so the base has four starters and eight weapons found in a run (12, not five); every level ends with a boss and has two or three, so the base landscape has six boss designs, three giants and the lord (not one lesser boss); the horse stops with no input; gold is picked up in play and a death loses a portion; a controller is supported.

## Why there is a base

STATED by Brandon, Nov 27, 2026:

- "Let's get him working and then we can build into the plan all the extra stuff that we plan on adding." (him = it, the base game)
- "we can figure out like the weapons, the cosmetics, the different mounts, and so on. Once we have a base understanding of what the base actually looks like"
- "I'm not saying let's go ahead and make the build plan now and pass it over. I was just saying we should get the base figured out with a known in working progress, cosmetic and additional features"
- On my proposals for the base and for permanent upgrades: "I agree with your recommendations. Sounds great"

## What the base contains

| Part | In the base | Where it comes from |
|---|---|---|
| Rider and mount | The crimson knight on the horse, in the approved look | STATED: "the horse is definitely the way to go" |
| Ground | One landscape, the sunlit castle ruins, from its first level through its lord | Agreed proposal |
| Weapons | The five starting weapons, each with its evolved form | STATED: giant sword, lance, spiked flail, bow, a spell |
| Relics | The relics that evolve those weapons, and enough others to make the slot count a real choice | PROPOSAL, see "Two catches" |
| Mutations | The mount changes as the weapons grow; five elements | STATED idea; rule is a PROPOSAL, see "Two catches" |
| Enemies | Ten regular enemies, two elites, a lesser boss and the lord of that landscape | Agreed proposal (round 1) |
| Permanent upgrades | About 10 kinds of 5 ranks, plus two single purchases; a death pays gold | Agreed proposal |
| Screens | Title, menu, level select, starting weapon choice, card screen, pause, results, upgrades, settings | PROPOSAL |
| Devices | Phone upright and sideways, iPad as its own layout, computer | STATED: iPad "a custom experience from the start" |
| Switches | Run length, weapon slots, relic slots, upgrade strength | Agreed proposal |
| Sound | Free-library sounds only; no ElevenLabs credits | Agreed proposal; no number is set |
| Testing | Automated riders, plus play reviews in the browser | STATED: "multiple review steps" and "the model itself should be able to do a lot of this testing" |
| What Brandon receives | A playable link in the browser | Agreed proposal; no film at this stage |

## The five starting weapons

PROPOSAL, from the round 2 weapons document. Each is in a different element, so each starts a different mutation.

| Weapon | How it attacks | Element | Evolved form | Relic that evolves it |
|---|---|---|---|---|
| Greatsword | A huge cut to the left, then the right of the horse | Steel | Crimson Oath: every third cut is a full circle | Whetstone |
| Knight's Lance | A jab ahead; after straight riding it lowers and pierces a line | Holy | Sunderlance: pierces the whole line, bursts with light | Gilded Spurs |
| Spiked Flail | The spiked ball whirls around the rider on its chain | Blight | Morning Star of Ruin: two balls on a longer chain | Whetstone |
| Longbow | An arrow at the closest enemy, piercing one | Frost | Bow of the Long Winter: three arrows, extra boss damage | Fletching |
| Fireball | Hurled at the densest group, with a blast and knockback | Fire | Hellfire Barrage: a cluster of five | Grimoire |

- In the base all five can be chosen at the start, so each can be tested. Whether some are bought with gold is on the later list with the rest of the shop.
- No fusions in the base. They are on the later list with the other 13 weapons.
- Storm has no weapon in the base, so its mutation and its death are not seen until later.

## Two catches the base exposes

These come from putting only five weapons in, and both change what I told you earlier.

Catch 1, mutations. My round 2 rule counted weapons of one element: one gives step 1, two give step 2, three give step 3. MEASURED: with five weapons in five elements, no element can ever have two, so the base would only ever show step 1.

- PROPOSAL: in the base, a weapon's own level drives its mutation. Level 1 gives step 1, level 3 gives step 2, and the evolved form gives step 3.
- Reason: it matches your sentence more closely than my rule did: "so while you're upgrading your weapons, you're also upgrading your mouth" (mouth = mount). It also lets you see all three steps in the base.
- Whether this replaces the counting rule for the full 18 weapons, or the two combine, is for the later planning.

Catch 2, slots. MEASURED: the five weapons need only four relics (Whetstone serves two). With four relics in the game, a switch between 4 and 6 relic slots changes nothing. With five weapons, a switch between 6 weapon slots and anything above 5 changes nothing either.

- PROPOSAL: put all 12 relics in the base. Each is one stat and one icon, so they are the cheapest content to add, and then 4 against 6 relic slots is a real test.
- Weapon slots can be tested as 4 against 5 in the base. 6 weapon slots cannot be tested until there are more than six weapons. UNKNOWN until then.

## Mutations in the base

Update of Nov 28, 2026, about 2:39 PM MT. Brandon's review of the Round 3 pictures moves where the lines show. His words of about 12:50 PM MT that day: "They all seem to be related to the mount's feet. This should not be the case mutations will stack. They all can't be happening on the feet", with fire kept there ("I do like the idea of fire being on the feet though, and leaving like a trail behind them when they run"). The looks in the table below are the round 2 proposal and are out of date: it puts Fire in the mane and tail, Frost in the hoofprints and Holy in a ring on the ground. The new places are proposed in `research/round4/ROUND4-ANSWERS.md`, section 5, and drawn in Round 4 (`MU5` to `MU10`). This table is rewritten once he has picked from those pictures. A change to what a line does in play, so that it matches its new look, would be proposed then; none is decided. Nothing else in this file is changed by that review.

PROPOSAL. Each element owns one place on the horse, so several can show at once. Effects are small helpers, never stronger than a weapon. Nothing is drawn on the knight.

| Element (weapon) | Step 1 | Step 2 | Step 3 |
|---|---|---|---|
| Steel (Greatsword) | Iron face plate; small foes the horse runs into bleed | Spiked chest plate; foes that touch the horse take light damage | Full plate barding; a knockback pulse when the horse is hit |
| Fire (Fireball) | Embers in mane and tail; a small stream of fire behind the horse that enemies walk through and take damage | Burning hooves; the stream is longer and wider | Mane and tail of flame; the stream lasts twice as long |
| Frost (Longbow) | Frosted muzzle; icy hoofprints that slow foes | Icicle fringe; prints become small ice patches | Ice crystal crown; each patch freezes the first small foe on it |
| Holy (Knight's Lance) | Gilded tack and a faint ring of light under the horse | Gold wing ornaments; a small heal per kill inside the ring | A radiant plume; the ring flashes and strikes the strongest foe inside |
| Blight (Spiked Flail) | Green-black veins; foes that touch the horse are weakened | Bone spurs; a puff of rot when the horse is hit | A horned skull mask; weakened foes that die nearby spread it |

The stream of fire in the Fire line's first step is your example (about 4:43 PM MT, Nov 27, 2026). The embers in the mane and tail are mine.

## The landscape, its enemies and its wall

PROPOSAL, from round 1. The ground is the sunlit castle ruins already in the approved look.

- Ten regular enemies: Boar Raider, Gargoyle Hound, Ogre-Knight, Brigand Crossbowman, Siege Sapper, Warhorn Herald, Battering Rammer, Rookery Gargoyle, Carrion Crow-Swarm, Camp Looter. MEASURED: a raider, a hound and an ogre already walk in the repo's motion test.
- Two elites: Ironclad Captain, Houndmaster. Lesser boss: Siege-Breaker Ogre. Lord: Castellan Vane.
- Ten levels, which differ by enemy mix, length and boss, not by new ground art. The lesser boss is on level 5 and the lord on level 10.
- The lord is the wall. STATED by Brandon: "some levels you just can't beat, but you're still making progress even though you die". The lord is tuned for a knight with the upgrades a player would have by then.
- Every enemy attack shows a warning in one reserved danger look before it lands.

A leaner base, if you want it sooner: levels 1, 5 and 10 only. Same enemies and bosses, fewer mixes to tune.

## Permanent upgrades

Agreed proposal. STATED by Brandon: "small, but over time they stack up and really make a difference", and "some of it's luck are in G and the other part is strategically upgrading your character" (luck are in G = luck, RNG).

| Upgrade | Per rank, to try | At 5 ranks |
|---|---|---|
| Damage | 8 percent | 40 percent |
| Health | 10 percent | 50 percent |
| Armour | 1 point off each hit | 5 points |
| Healing | A little health back each second | Five times that |
| Attack speed | 3 percent | 15 percent |
| Area | 5 percent | 25 percent |
| Mount speed | 3 percent | 15 percent |
| Pickup range | 10 percent | 50 percent |
| Experience gain | 4 percent | 20 percent |
| Gold gain | 6 percent | 30 percent |

- Two single purchases: one extra reroll of the cards per run, and one revive per run.
- MEASURED: 10 upgrades of 5 ranks plus 2 singles is 52 purchases.
- Every number in the table is a starting point to tune, not a result. The damage and health rows are the "40 to 50 percent" you agreed to. For scale, STATED: Vampire Survivors gives 25 percent damage over 5 ranks and Halls of Torment 50 percent ([Vampire Survivors wiki](https://vampire.survivors.wiki/w/PowerUps), [Halls of Torment wiki](https://hot.fandom.com/wiki/Blessing)).
- A death pays gold, scaled by how far the run got. A clear pays more, and a first clear more again.
- Refunds are free, so the player can respend to suit a weapon.
- Prices are UNKNOWN. PROPOSAL for how they are set: the test riders find the upgrade level at which a middle rider beats the lord about half the time, and prices are set so a player reaches that level by the time they arrive at the lord. Every price is shown before buying.
- The strength of a rank is one of the switches, so you can feel 25 percent against 50 percent with your hands.

## Screens

PROPOSAL. One interface, held to your bar: "super tasteful and Modern and feel like a AAA video game".

- Title, then a menu with Ride, Upgrades and Settings.
- Level select: the landscape's ten levels, each showing its boss and length.
- Starting weapon choice before a ride.
- In the run: experience bar and timer at the top, health under the horse, weapon and relic icons with their levels, a boss bar only while a boss lives. Nothing to tap in combat but Pause.
- Card screen: three cards, your current build shown above them, a clear mark when a card completes an evolution, and what the mount will gain.
- Pause with the build and its damage so far. Results with time, kills, gold earned and damage per weapon.
- Upgrades: every upgrade, its rank, its price, its next value, and refund.
- On iPad, the same battlefield width as a phone held sideways with more shown above and below, and controls placed for an iPad's grip. STATED: iPad players of Diablo Immortal complain that the squarer screen crops the sides and that buttons sit too high ([r/DiabloImmortal on the iPad interface](https://www.reddit.com/r/DiabloImmortal/comments/10rdf7w/ipad_ui_rework_needed/)).

Not in the base: the collection screen with how-to-unlock tooltips. It needs the things it lists, so it comes with them.

## Switches

Agreed proposal. A panel for your reviews, not a player setting.

| Switch | Values to try |
|---|---|
| Run length | 8 to 10 minutes; 15; 20 |
| Weapon slots | 4; 5 |
| Relic slots | 4; 6 |
| Upgrade strength | Full set worth about 25 percent; about 50 percent |

Reason: you are torn on slots and reopened run length, and these are felt, not argued. MEASURED arithmetic from the earlier message: 60 levels is about 10 hours at the current lengths, 20 hours at 20 minutes each and 30 hours at 30.

## How it is tested

PROPOSAL, from the balance and testing document.

- Automated riders of five kinds (stands still, circles, flees, greedy for pickups, strong kiter) play every level in seeded runs that can be replayed.
- Each level is run three ways: no upgrades, expected upgrades, all upgrades.
- Each report shows who clears, when deaths happen, picks reached, time to the first evolution, damage share per weapon, enemies alive, frame time and gold earned.
- A program cannot say whether it is fun. That part is yours, in the browser, with a short question sheet.
- UNKNOWN until tried on real devices: frame rate, heat and memory on an iPhone, an iPad and an Android phone.

## Known list for later, in progress

Not in the base. Each item is recorded so it is not lost; none is designed in detail yet beyond the round 2 proposals.

- The other 13 weapons, their evolutions and the six fusions.
- The shop: weapons and looks bought with earned gold, never real money.
- About 20 rider looks, including ideas such as different genders for the rider. STATED: "I would love to do another round of image generation. This can be done while we're building the base game".
- More mounts. STATED: six animals with the same stats, won from lords (about 4:43 PM MT, Nov 27, 2026); "not opposed to having like different mounts" (about 6:05 PM MT, Nov 27, 2026). Update of Nov 28, 2026: he picked eight animals from the Round 3 sheets (the list is in `PLAN.md` under about 12:50 PM MT, Nov 28). How eight fit with six lords is open; the arithmetic is in `research/round4/ROUND4-ANSWERS.md`, section 7.
- Unlocks earned by challenges as well as bought.
- The collection screen: everything that can be had, with a tooltip on each saying how it is unlocked.
- The other five landscapes and their lords.
- Play after level 60.
- Generated sounds, once you set a credit number.
- The showcase film.
- The store release.

One line of yours is still unclear as dictated and waits for that planning: "the ones that you will lock from the bosses can be purchased". It reads either as mounts won from lords cannot be bought, or as they can also be bought.

## How the knight and horse art is made (settled about 10:15 PM MT, Nov 27, 2026: painted)

Added about 6:45 PM MT, Nov 27, 2026, after your question: "One thing I need you to look into if creating blender assets for this project makes sense?" The full answer is in `research/blender/BLENDER-ANSWER.md`.

- Nothing in the base changes. It stays on painted frames in the current engine.
- PROPOSAL: the knight and horse are loaded as one swappable sheet (frames, directions, where parts attach), so a Blender-made version could replace the pictures later without touching the game.
- A third catch. MEASURED (arithmetic): the mutation table above puts 15 attached parts on the horse. Painted, with six gallop frames and one facing direction, that is 90 overlay pictures that must each line up with the body, which is what our painted frames do worst (the motion test's frames drift by 8 to 13 percent in drawn area). PROPOSAL: in the base, mutations can start as effects and simple overlays, and gain their attached parts once the art route is decided.
- Update, about 10:15 PM MT, Nov 27, 2026: the Blender test ran (`research/blender-test/`). Your words on it, about 9:50 PM MT, Nov 27, 2026: "comparing the two side-by-side, painted does look better. Although blender did seem to run smoother". MEASURED on a cloud machine: no difference in speed between the Blender knight and the painted one. Arithmetic from measured picture sizes: one eight-direction gallop set takes 28.6 MB against about 5 MB for the painted knight's six frames, because it has 64 frames. MEASURED by the test chat: a second edit took 2 minutes 16 seconds. The full answer is in `research/blender/AFTER-THE-TEST.md`. PROPOSAL: the knight and horse route stays open, with the painted look and the smoother motion together as the target; they stay one swappable sheet; the route is picked on a side by side after the knight's reference sheet is approved. Everything else stays painted.
- Settled, about 10:15 PM MT, Nov 27, 2026, in your words: "Let's just go with the painted game. I think that's totally fine!" The knight and horse are painted, like everything else. The side by side proposed in the update above is dropped. Still open, and mine to raise later, not yours to answer now: how many pictures per stride and how many directions the painted knight gets.

## What this leaves open

For the base itself:

1. Mutation steps driven by a weapon's own level in the base (my proposal), or left at step 1 only until more weapons exist.
2. All ten levels of the landscape, or the leaner three.

3. Blender: run the knight and horse test now, wait for the weapons pack, or leave it out. Closed: the test ran, and the game is painted (your words of about 10:15 PM MT, Nov 27, 2026).

Not asked now, because you said this is not yet the build plan: the name, the quality clock, the review stops and the ElevenLabs number.
