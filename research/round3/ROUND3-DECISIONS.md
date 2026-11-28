# Top-Down Roguelike: round 3 decisions

Written by Project Planner, about 7:35 PM MT, Nov 27, 2026, after Brandon's answers of about 7:20 PM MT (quoted in full in `PLAN.md`).

How to read this: lines marked STATED are Brandon's words. Everything else is a PROPOSAL made under his rule: "Let's take a look at what our competitors does and do something similar", "they're the baseline", "I'll go with your recommendations on pretty much everything here". He can change any line. Facts about the two games are in the three reports beside this file, each with its sources. The cited pages were opened a second time by two checkers; three lines of the boss report were wrong and are corrected. Where a report differs from this file, this file is the newer proposal.

No names here are final. Every amount of gold, time or strength is a starting setting for a play review, not a decision.

Words used:

- Relic: an item carried in a run that improves the rider (more damage, more speed) and that a weapon needs in order to evolve. The two games call it a passive.
- Rank: the level of a weapon or relic inside one run.
- Evolve: a full-rank weapon turns into its stronger form.
- Elite, boss, lord: defined below.
- Reroll: draw the cards again. Banish: remove a card from this run. Skip: take no card. Hold: keep one card for the next level-up.
- Arcana: in Vampire Survivors, a special card that changes the rules of a run.
- ACE2: the look of the last motion test clip.

## What Brandon settled (STATED, Nov 27, 2026)

- More bosses: "the end of each level should have a boss to it and bosses throughout".
- "each level probably has two or three bosses".
- "The horse should stop when you're no longer moving."
- "I like the chest screen on vampire Survivor it's super polished." [Vampire Survivors]
- "I think gold is collected as you play the game similar to our competitors. You can also get it out of chest and then you're awarded bonuses at the end of various things? And if you die, you lose a portion of your gold." The question mark is his; the list of bonuses below is a proposal.
- "I actually don't think we should have a magic weapon to start with. I think all magic item should be weapons that you pick up"
- "I approved the look of the videos."
- "Yes, control controller is definitely supported!" [a controller]
- "I think for the cards we should copy the form of our competitors"
- "I think we should copy our competitors on how weapons evolve"
- "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons."

## Bosses, elites and how a level ends

What the two games do:

- Vampire Survivors (first stage, counted from its wave table): 22 boss moments in 30 minutes (2 of them only with Arcanas turned on) from 9 designs, each named after a regular enemy of the stage, 5 of them Giant versions; the clock ends the stage, not a boss ([Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest), [The Reaper](https://vampire.survivors.wiki/w/The_Reaper)).
- Survivor.io: 15-minute chapters have bosses at 5, 10 and 15 minutes and elites at 2, 9, 11, 12 and 13; 8-minute chapters have five of each ([Phasecast, 15-minute chapters](https://www.youtube.com/watch?v=CLXNNX_Vkys), [Phasecast, 8-minute chapters](https://www.youtube.com/watch?v=kK1oXKAUcGE)). Elites are larger regular enemies with a red aura that drop a chest ([Level Winner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)). Before a boss the other enemies die and the zone closes, and "killing the boss is a necessary step for completing the level" ([PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)).

Ours (PROPOSAL), following Survivor.io because it matches "the end of each level should have a boss":

- Elite: a larger regular enemy with a coloured rim, or one of the two named elites. It arrives inside a wave, the waves keep coming, and it drops a chest. Five per level, as Survivor.io has, placed between the bosses. (`bosses.md` lists three per level; five replaces that so the count is not below Survivor.io's.)
- Boss: its own fight. A warning, the field clears, a ring closes, the waves and the clock stop, and its name and a large health bar show at the top. It drops a chest, except the boss that ends the level: that one pays the clear bonus instead, because a chest could no longer be used.
- Lord: the last boss of a landscape, on level 10, with more than one phase. It ends the level, so it drops no chest; it pays the clear bonus and the mount.
- Count: levels 1 and 2 have two bosses, levels 3 to 9 have three, level 10 has two bosses and then the lord. Every level is won by killing its last boss.
- Timing: bosses at thirds of the level. In an 8-minute level about 3:00, 6:00 and 8:00; in 10 minutes 3:30, 7:00 and 10:00; in 12 minutes 4:00, 8:00 and 12:00; in 15 minutes 5:00, 10:00 and 15:00 as Survivor.io does.
- Designs per landscape: six boss designs, three regular enemies shown at boss size as early bosses, and the lord. A boss returns later in the landscape in a stronger form, as Survivor.io's bosses do.
- Better than the two games: bosses about three minutes apart (a Survivor.io player review complains of circling for five minutes between bosses, [App Store](https://apps.apple.com/sg/app/survivor-io/id1528941310)), and a name and a large health bar on every boss (a Vampire Survivors player asks for larger boss bars with names, [Steam](https://steamcommunity.com/app/1794680/discussions/0/4634860720019804478/)).

Enemy variants (PROPOSAL), all four kinds taken from the two games: a tougher recolour of each regular enemy from level 6; elite versions; giant regulars as early bosses; stronger boss forms. No element versions, because neither game was found to use them.

The ten base levels, boss by boss, are in `bosses.md`, Part 3.

## Cards

- The two games: three cards at each level-up; Vampire Survivors can show a fourth with Luck ([Level up](https://vampire.survivors.wiki/w/Level_up), [One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). Vampire Survivors has Reroll, Skip and Banish, with more uses bought with gold ([PowerUps](https://vampire.survivors.wiki/w/PowerUps)). Survivor.io has one refresh per run from a perk ([Apple's guide](https://apps.apple.com/us/mac/story/id1641743438)).
- Ours (PROPOSAL): three different cards. Each card shows the rank change, the exact benefit and what the item evolves with.
- Tools (PROPOSAL): every run starts with one Reroll, one Banish and one Hold. The single purchase he agreed to at about 6:23 PM adds a second Reroll. Skip is free and gives some experience. Reroll, Banish and Skip come from Vampire Survivors; Hold is an addition.
- Better than the two games (PROPOSAL): the first two hands always include a new weapon while a slot is free, so no run opens badly; and Hold, so taking the upgrade in front of you does not cost the next step of a planned build.
- When nothing is left to offer: gold or a heal, as both games do.

## Chests

- The two games: elites and bosses drop the chest; it pays 1, 3 or 5 upgrades to things already carried, plus gold, with no choice ([Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest), [Lucky Train](https://mturbogamer.com/2022/11/survivor-io-lucky-train/)).
- The reroll Brandon remembers: ordinary Vampire Survivors chests have no reroll. Its Arcana chests give one free reroll once 23 Arcanas and Darkanas in total are unlocked, and that reroll redraws the Arcana cards on offer, not an ordinary chest's prizes ([Arcanas](https://vampire.survivors.wiki/w/Arcanas)).
- Ours (PROPOSAL): the same 1, 3 or 5 with gold, on a screen modelled on Vampire Survivors' staged reveal with its sound; the first chest of a first run always pays three.
- His "maybe that's a perk you can add in" (PROPOSAL): one redraw per chest, as a perk bought once with gold, a third single purchase beside the extra Reroll and the revive. The chest screen is drawn with and without the button. (`rules.md` proposed no chest reroll; this line replaces that, because he raised it.)
- Better than Vampire Survivors (PROPOSAL): the reveal can be skipped from the first chest; Vampire Survivors makes the first six unskippable ([Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)). The summary always shows everything won.

## Levels of weapons and relics, and evolutions

- The two games: Vampire Survivors weapons usually go to level 8 and passives to 5 ([Weapons](https://vampire.survivors.wiki/w/Weapon), [Passive items](https://vampire.survivors.wiki/w/Passive_item)); Survivor.io uses five and five, then the evolution ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). Both evolve a full-level weapon that has its matching passive ([Evolution](https://vampire.survivors.wiki/w/Evolution), [AppGamer](https://www.appgamer.com/survivorio/evolution-skills)).
- Ours (PROPOSAL): five ranks for weapons and five for relics. This ends the earlier 5-against-7 and 3-against-5 conflict. Reason: with levels of 8 to 15 minutes, five ranks leave time to use the evolved weapon.
- Evolution (PROPOSAL): a rank-5 weapon and its matching relic at any rank evolve at the next chest. The evolved weapon takes the same slot and the relic stays. If two are ready, the player picks.
- Better than Vampire Survivors (PROPOSAL): no hidden time gate, and the weapon and the chest both show Ready.

## Gold

- The two games: gold lies on the ground and comes from chests; both keep all collected gold on a death according to the sources found ([Steam, player report](https://steamcommunity.com/app/1794680/discussions/0/4131556827218069245/), [BlueStacks](https://www.bluestacks.com/blog/game-guides/survivor-io/sio-tips-tricks-en.html)); Vampire Survivors pays 500 for reaching the time limit ([Stages](https://vampire.survivors.wiki/w/Stages)) and Survivor.io pays for progress marks and a clear ([Pocket Gamer](https://pocketgamer.io/best-ways-to-get-gold-all-methods-and-tips/)).
- Ours (STATED by Brandon, sizes PROPOSED): gold is picked up from the ground and from chests. On a death the run keeps three quarters of what it collected and loses a quarter. Gold already banked is never touched.
- End bonuses (PROPOSAL): a bonus for each quarter of the level survived, a bonus for the clear, and a larger one for the first clear of a level. A death still pays the survival bonuses, which keeps his earlier "you're still making progress even though you die" (about 6:13 PM).
- The results screen shows each line separately: collected, lost, bonuses.
- Where this differs from the two games: the loss on death. That is his rule, not theirs.

## Starting weapons

- The two games do start with magic in places (Vampire Survivors' [Imelda](https://vampire.survivors.wiki/w/Imelda_Belpaese) starts with the Magic Wand). Keeping magic out of the start is Brandon's own rule.
- Ours: four starting weapons, the four he named: the giant sword, the lance, the spiked flail, the bow. None is a spell. He said "four or five" (about 4:43 PM) and the fifth was the spell, so the count is read as four unless he names a fifth.
- Magic weapons are found during a run. Of the 18 proposed weapons, 10 are spells and 8 are not (`starters.md`).
- The four starters keep their elements (steel, holy, blight, frost) as a blessed lance, rime-tipped arrows and rusted spikes rather than spells. Fire and storm come only from weapons found in a run.

## What changes in the base game

The base he agreed to at about 6:23 PM had five weapons, 14 enemy designs and one lesser boss. Under his new answers (PROPOSAL):

- Weapons: 12, two per element. Four starters and eight found in a run, seven of them magic. Reason: with no magic at the start, magic has to be findable in the base, and a 6-weapon run needs more than six weapons to choose from. An 8-weapon set is possible and is the smaller build; it is not recommended, by his "easier and simpler" line.
- Evolved forms: 12. Relics: the same 12.
- Enemies: 19 designs (the 14 in the base plan, whose names and looks are not yet approved, plus five more bosses) and 27 variants: 46 picture entries.
- Bosses: 28 boss fights across the ten levels, one of them the lord.
- Mutations: a weapon's own rank sets the mount's step in that element (rank 1, rank 3, evolved), so all three steps of all six elements can be seen in the base.
- The horse stops with no input. Touch, keyboard and controller all play.

## Still switches for the play review

- How many weapons and relics are carried (6 and 4 against 6 and 6).
- The run length (8, 10, 12 or 15 minutes; boss times scale with it). His words of about 4:30 PM were 8 to 10 minutes, with 15 for the final level; he reopened it later.
- Every amount: gold, prices, strength, the share lost on death.

## Reference sheets

- The list of every sheet is `references/SHEETS-PLAN.md`: 37 sheets for the base and 51 for the rest (MEASURED from its tables), base first.
- The prompt for the reference chat is `prompts/03-reference-sheets.md`.
- The look passed into every sheet is ACE2, the look of the last motion test clip. That is Project Planner's reading of "I approved the look of the videos"; if he meant another, one word changes it.
