# Dusk Knight: the bosses

Written by the boss helper for Project Planner, Nov 28, 2026, Mountain Time. Part of the finalized game plan; it follows `SPINE.md`.

Read this first: everything in this file that is not Brandon's own words is Project Planner's recommendation (PROPOSAL). He can change any line. His own lines are marked HIS with the exact quote and its date. Facts about other games are marked STATED with a link opened in this job, or a pointer to the repo file that cites them. Things read off a picture or counted are MEASURED. Things nobody knows yet are UNKNOWN. Every number is a starting value for a play review and is written as a named setting (in `code` form) that the build can change in one place. The balance part owns the health and damage numbers behind the words Boss, Heavy, Hit and so on.

What Brandon asked for:

- HIS (Nov 28, 2026, about 5:20 PM MT, message 37): "we have yet to find what all the enemy attacks are going to look like that should definitely be planned for this goes into balancing, the fun level, how difficult the game is, how it scales".
- HIS (same message): "especially the animation side on what their attacks are gonna look like that way we can go ahead and have all those defined and our agent isn't just guessing".
- HIS (Nov 27, 2026, about 7:20 PM MT): "the end of each level should have a boss to it and bosses throughout just like vampire survivors, and survivors.io does".
- HIS (same message): "I say each level probably has two or three bosses".
- HIS (same message): "they're the baseline I don't wanna look at something and be like huh? Let's just do this to make it easier and simpler of a build."
- HIS (Nov 28, message 37, on the phone HUD): "on iPhone it's a bit weird that the bosses health bar isn't centered in that open space it's kind of just pushed all the way to the left touching the weapons. I think it should be centered right there in that space or just use all the available space right there."
- HIS (Nov 28): "All the enemies look really good" (quoted in the spine). So every boss already drawn keeps its look.

Words used here: L is one length of the mounted knight on screen. Speeds are shares of the knight's riding speed (Slow 0.45, Walk 0.60, Run 0.80, Sprint 1.10). Damage classes are shares of the knight's starting health (Graze 5%, Hit 10%, Heavy 20%, Crushing 35%). Tell is how long a danger mark shows before the hit lands; the boss floor is 0.9 s. A rest is a short pause between two attacks. An opening is the longer pause at the end of a loop where the boss stands still and is easy to hurt. An attack that travels (a charge, dive, lunge or leap) uses its stated length and time, not a gait: its pace is the length divided by the time, and each card gives both (the same rule as `ENEMIES-behaviours.md`). Sprint (4.4 L/s in `BALANCE.md`) is only a moving gait.

## What the two games and their kin do

These facts are the baseline the rules below build on.

Survivor.io:

- STATED: when a boss comes, every other enemy on the map dies, the battle zone shrinks, and the level cannot be finished without killing the boss. The ring is a boss arena that does not move and cannot be left. Each boss behaves in its own way, and the player is told when the fight begins ([PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)).
- STATED: Chapter 1 has bosses at 5:00, 10:00 and 15:00, and a boss comes every 5 minutes, with minibosses in some waves; both drop a chest ([Level Winner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)).
- STATED: the Mega Devourer charges at the player in a straight line several times; the Papillon boss fires shots at the player; the Spread Stinger fires shots that break apart; elite monsters and bosses drop chests when they die ([Simple Game Guide, Chapter 2](https://simplegameguide.com/how-to-beat-chapter-2-survivor-io/)).
- STATED: the plain Devourer charges only once and can spray blooms and call mobs; Queen Papillon rushes the player, sprays purple shots and calls smaller papillon mobs; against Corpsehound, the player moves at 90 degrees while it winds up its rush; the Chairman hops about with a blue explosion and throws phones between hops ([The Clashify](https://theclashify.com/survivor-io-chapter-guide)).
- STATED: the Manager boss throws phones in threes that bounce off a wall and come back, and leaves a second or two in which the player can run in and deal quick damage ([AppGamer, Chapter 11](https://www.appgamer.com/survivorio/chapter-11-armory-warning)). This is the rest window the loops below copy.
- STATED: Bouncebloom fires three shots that scatter and then bounce back ([Survivor.io APK Pro, Chapter 1](https://survivorioapkpro.com/how-to-beat-chapter-1-in-survivor-io/)).
- STATED: a boss guide says bosses become manageable once the player treats their attacks as repeatable patterns, not random bursts of damage ([Tap Guides](https://tap-guides.com/2026/09/04/survivor-io-boss-guide-read-attack-patterns-and-survive-every-phase/)).
- STATED (one player): a 15 minute run takes closer to 20 minutes, because the timer stops for every level-up, chest open and boss fight ([r/Survivorio](https://www.reddit.com/r/Survivorio/comments/y78ark/15_minutes_of_game_play_why/)).
- STATED (one player tips post, date not shown): when the boss appears it clears the mobs the way the bomb item does, and it also clears the elite zombie that gives lucky drops ([HONOR Club](https://www.honor.com/globalgm/club/topicdetail/topicid-3490734237908992/)). Whether this holds in every mode and version is UNKNOWN.
- STATED (players): in some Survivor.io challenge modes the final boss has a time limit, and when it runs out the player is struck by lightning until dead ([r/Survivorio](https://www.reddit.com/r/Survivorio/comments/1dfvp7y/whats_the_deal_with_the_regular_challenge_61424/)); players call it the most frustrating part ([r/Survivorio](https://www.reddit.com/r/Survivorio/comments/1dz7bm6/nightmare_mode_next_to_impossible/)). We do not copy this.

Vampire Survivors:

- STATED: bosses are stronger than the other enemies in their wave, with more health, more damage and often resistance to some effects; they may drop a Treasure Chest; they are not removed when the player moves away but are moved back onto the screen; the HP x Level setting multiplies an enemy's health by the player's level at the moment it spawns; many bosses resist knockback and freeze ([Vampire Survivors Wiki, Enemies](https://vampire.survivors.wiki/w/Enemies)).
- STATED: boss times are fixed in a wave table, the same on every run; early bosses' chests rarely give the best tier, while several late bosses always drop a chest that can evolve a weapon ([Game Design Lab, spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)).
- STATED: chest odds are set separately for each boss, and chests that can evolve a weapon usually drop from bosses that spawn after 10:00, with exceptions ([VS Wiki, Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)).
- STATED: Mad Forest lists boss spawns at 21 distinct times before the Reaper at 30:00 (20 without Arcana; the 11:00 Glowing Bat appears only with Arcana), from 9 designs ([VS Wiki, Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)).
- STATED: Vampire Survivors' bosses are mostly bigger regular enemies, 5 of Mad Forest's 9 boss designs carry the word Giant (`research/round3/bosses.md`, Part 1, [Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)). UNKNOWN: a standard ground-warning system in Vampire Survivors; its enemies mostly hurt by touch (`research/round4/feel_and_telegraphs.md`).

Games of the same kind, where the two are thin:

- STATED: Halls of Torment's Lord of Pain clears the map; he charges at the player, warned by purple circles; his first strike is a long one that gives time to dodge; a charge can end with him stopping and throwing purple skulls out in a circle, which the player avoids by staying between them ([Gamepressure](https://www.gamepressure.com/newsroom/halls-of-torment-how-to-beat-lord-of-pain-first-final-boss-explai/zc5acc)). The gap in our Breaker's shockwave comes from this.
- STATED: Death Must Die's boss attacks are warned beforehand, for example by a red line on the ground ([Gamepressure](https://www.gamepressure.com/newsroom/death-must-die-bosses/z2665a)); its time-based spawns pause while a boss is alive (`research/systems/enemy_spawn_researcher.md`).
- STATED: Deep Rock Galactic: Survivor's Dreadnought Twins are a melee and ranged pair that heal each other if their health bars drift apart (`research/systems/enemy_spawn_researcher.md`, [DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)).
- STATED: HoloCure's Wall formation marches a line across the screen, and its Stampede is a faster wall with an alert icon first (`research/systems/enemy_spawn_researcher.md`, [HoloCure Wiki](https://holocure.fandom.com/wiki/Enemy)). The Warlord's stronger form uses this.

## 1. The rules of a boss fight

### The 3 second warning

Decision records: D1.

- `boss_warning_s` = 3.0 s. The waves stop spawning at the first frame of the warning, and the level clock parks.
- What the rider sees: the boss's name slides in under the top of the screen in the title font, over a thin banner in the enemy danger colour, with the word that names its kind beneath (for example SIEGE-BREAKER OGRE). The screen's edges darken with a soft vignette that pulses once a second (three pulses, never faster, by the flash rule in `feel_and_telegraphs.md`). An edge marker (an arrow at the screen edge) points to where the boss will walk in.
- What the rider hears: one war horn of the land, low and long, then two drum beats at 1.0 s and 2.0 s. The horn is the boss cue; no attack uses it.
- At 0 s the arena ring appears on the ground, drawn faint, and moves with the knight (below). At 1.0 s: the field clears (below). At 3.0 s: the ring locks where the knight is, its wall rises, the boss enters from its marker, and its first attack starts from a full tell when the last entry key's 0.25 s ends (`LR108`). There is no hit on entry.
- The rider keeps full control the whole time and can collect.

### The field clearing

Decision records: D2, D3, D30.

- At 1.0 s into the warning every ordinary enemy on the screen dies at once (lead ruling LR33). They do not use their element deaths: each crumples and fades to grey ash in 0.4 s, so the clearing reads as the boss's arrival and not as a kill by the rider. Each leaves its experience gems and any coin it carried where it stood.
- The clearing is the game's act, not the knight's. It adds nothing to the kill count and sets off no weapon or mutation effect that acts on a kill (LR33). Reason: otherwise every boss warning would be a free burst of kill effects.
- Ordinary enemies off the screen are removed with no gems and no coin (LR33).
- The gems and coins the clearing leaves stay where they fall (lead ruling LR62; exact rules F2). There is no pull. The rider has the rest of the warning to gather before the ring locks at 3.0 s, and the breath after the fight to sweep the field. Gems never time out, so nothing is lost. Reason: gathering under pressure is the heart of both games, and a free pull two or three times a level would take the worth out of pickup reach, the Lodestone and the Rallying Horn. The end of a level still pulls everything in (LR26).
- Elites are not killed and give no free chest (LR4). Every living elite withdraws off the screen with an edge cue, each keeping its own health and attack timers; elites arrive on their own clock, so there may be several. After a middle boss dies they come back in the order they first arrived, one every 0.5 s (`elite_return_gap_s` = 0.5), each through the screen edge nearest where it left with an edge cue, and each waits 0.40 s before it may attack. If that edge is blocked, it enters from the next clear edge going clockwise. If the boss ends the level, every withdrawn elite and its chest are lost. If an elite falls due during a fight, the boss goes first and the elite arrives 0.50 s after the waves resume. All five elites of a level stay scheduled.
- Enemy shots and harmful ground marks still on screen vanish, and marks not yet released are dropped. Only ordinary enemies die.

### The arena ring

Decision records: D4, D5, D31.

- Where it stands (lead ruling LR29): for the 3 s of the warning the ring is drawn faint (the band at a third of its strength, no wall) and moves with the knight, centred on him. When the warning ends it locks around where he is then, in world space. If that spot would put the ring through a wall or solid edge of the map, it slides the shortest way to the nearest legal spot that keeps the knight at least 2 L inside its wall (`boss_arena_slide_keep_inside_L` = 2). The knight is never moved. So a rider who rides during the warning is never left outside the ring, and nothing teleports.
- The boss enters at the locked ring's wall on the side its edge marker showed, at least 4 L from the knight (`boss_entry_min_L` = 4); if the ring slid, the marker moves with it.
- `boss_arena_radius_L` = 6 L (12 L across), the same on a phone held upright, an iPad and a wide screen. Reason: the same fight on every device; the attack sizes below are designed for it. Lords use 8 L (`ENEMIES-lords.md`); bosses are smaller fights.
- How it sits on each screen (PROPOSAL, set in `BALANCE-feel.md`: every screen shows the same area, `view_area_L2` = 324; the camera fits the ring during the warning with `boss_camera_fit`, easing over `boss_camera_ease_s`, no further out than `boss_camera_max_zoom_out` on a wide screen or iPad, and never out at all on a phone held upright, `boss_camera_phone_portrait_max_zoom_out` = 1.00). A phone held sideways is treated as a wide screen. On a phone held upright the ring is taller than it is wide on screen, so the camera follows the knight as normal, the ring's side walls go out of view, and any boss or shot out of view shows an edge marker. On an iPad, which the visual plan proposes to give the same horizontal view as a wide screen (`visual_and_interface_bar.md`, section 2.5), and on a wide screen, the whole ring should fit in view. Check at the play review: if the ring does not fit an iPad or a wide screen, the camera eases out during the warning until it does (`boss_camera_fit` = on); on the phone the camera does not ease out, to keep the figures large.
- `boss_arena_radius_runner_L` = 9 L for the Runner, with two gates (section 2, Runner).
- What it looks like: the arena ring mark (to be drawn): on the ground, a band 0.4 L wide with the dark border on both edges and the lighter see-through fill between, with short ticks pointing inward that creep slowly round the circle. Above the band a low wall of the land's own material rises in 0.5 s at the end of the warning: Borderland Keep, sharpened stakes and torn blue banners; Blackwood Weald, a hedge of black thorn; Blighted Mire, rotten pilings in a ring of mist; Scorched Wastes, a whirling wall of sand; Frostpeak Pass, jagged ice shards; Ashen Citadel, a fence of iron spikes with embers; Gloaming Glade, a fairy ring of glowing toadstools and bluebells; Highdawn Terrace, the gold floor inlay lifting into a ring of thin light. All to be drawn.
- What touching it does (PROPOSAL): nothing that hurts. STATED: Survivor.io's ring is an arena the player cannot leave ([PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)); whether touching it hurts there is UNKNOWN, and nothing here leans on it. Ours is a solid wall. Riding into it stops the horse against it with a short scrape sound and a puff of the wall's material; the rider slides along it. Reason: a damaging wall plus a charging boss punishes the rider twice for one mistake. The boss cannot leave the ring either, and the Breaker is stunned if it charges into it.
- Called helpers enter through the wall.
- When the boss dies the wall breaks apart into experience gems that scatter inward and are pulled to the knight (the fight's one experience payment, LR1; STATED: Survivor.io's cage walls dissolve and become ability energy, source in `GAME-PLAN-systems.md`, D28), and the band fades in 0.8 s.

### What the HUD shows

Decision records: D6, D7.

- The boss's name in the title font and one large health bar, at the top. The rider's own health, the experience level of the run, the weapon and relic slots, and the parked clock stay where they are.
- On a computer (UI2-1) and an iPad (UI18-1): the bar is centred at the top, about half the screen wide.
- On a phone held upright (UI18-2): HIS (Nov 28, message 37): "I think it should be centered right there in that space or just use all the available space right there." Lead ruling LR11: the bar fills the space to the right of the slots, from 20 px past the slots to the right margin (x 389 to 927 on the 941 px picture), with the name centred above it. The redraw of UI18-2 shows this.
- On a phone held sideways (a device every screen is planned for, LR18): the bar sits as on a computer, centred at the top. The screens part owns the exact place.
- A stronger form shows its name with the word Dread in front (for example DREAD SIEGE-BREAKER OGRE) and a second thin iron band on the bar's frame. PROPOSAL, after Survivor.io's Mega Devourer.
- The Runner adds a thinner second bar under the health bar: the escape time, draining from right to left, with a small gate icon at its left end.
- Twin bosses (the Twin Forge-Wardens) share one bar with a small divider showing each one's share.
- The player never has to read the HUD to know which attack is coming; the marks and sounds say it.

### Helpers a boss may call

Decision records: D8.

- Only some roles call helpers. All helpers are the land's own regulars in their own looks, at their own strength tier for that level.
- Where a land card does not name a boss's helpers, they are the land's regulars by role, as section 2 and the land's Helpers line give them: Bombardier, the land's Swarmers; Skylord, its Fliers; Runner, its Pack Flankers; Warlord, two each of its Swarmer, Pack Flanker and Heavy. When fewer than the cap are called, one of each kind comes before a second of any, in the order Swarmer, Pack Flanker, Heavy. A strip that has room for one helper kind shows the Swarmer (`LR99`).
- Live limits (`boss_helper_cap`): Breaker 0; Marksman 0; Bombardier 3; Skylord 4; Warlord 6; Runner 2. A giant calls only if its card says so (the Giant Swarmer, cap 6). A stronger form keeps the same cap.
- Helpers enter at least 2 L from the rider through the ring wall or on an entry mark: a dashed grey circle, not the danger colour, because it does not hurt (`boss_helper_clearance_L` = 2 L).
- Helpers give no experience, no gold and no chest (lead ruling LR1, the same for bosses and lords). The fight pays its experience once: when the boss dies the ring breaks into experience gems, sized by `BALANCE.md` to cover the time the clock stood still. Reason: the clock is stopped and there is no timer, so any experience from helpers could be farmed by leaving the boss alive. A helper the rider kills still counts as a kill for weapons and mutations that act on a kill.
- Helpers use their regular moves and tells, never shorter; a helper acting on its own plain card gets a ground mark only where the regular rule gives one (LR467 (6)).
- When the boss dies its helpers fade with it, as ash. This is cleanup, not a kill: it adds nothing to the kill count and sets off no on-kill effect (as LR33's clearing; the lords file treats its resets the same way). The same holds for helpers that fade when a Runner escapes (LR32).

### The clock

Decision records: D9, D10.

- The level clock stops for the whole fight, from the warning to the boss's death, as Survivor.io's does (player report cited in `bosses.md`). The elite times are clock times, so no elite arrives during a boss.
- There is no boss timer and nothing that kills the rider for being slow. Reason: Survivor.io players name its boss timers the most frustrating thing (cited above), and Brandon set no limit.
- The Runner's escape bar is not a death timer: if it runs out, the Runner leaves and the level goes on.

### No instant kills

Decision records: D11.

- No boss attack does more than Crushing (35% of the knight's starting health), and only attacks with a tell of 1.0 s or more may be Crushing.
- After any hit the knight has the shared hit grace (the time after a hit in which he cannot be hit again; its length is the balance part's).
- No attack lands from outside the ring or from off the screen without an edge marker. Lead ruling LR83: the edge chevrons for an attack starting off screen, the marker showing where a boss, lord or Runner is, and the Runner's gate marks are always on. The setting `offscreen_arrows` hides only the arrows that inform (chests, elites). `GAME-PLAN-settings.md` owns that split.
- Contact with a boss's body hurts only during an attack's strike, never while it walks or rests. Walking into a resting boss gives a soft shove, no damage. One case gives no shove: the Herald of LA7 while its stilts are planted wide (its card; LR471 (9) point 3).

### The pattern of a fight

Decision records: D12, D13, D15, D22.

- Every boss runs a loop: a fixed order of attacks, each followed by a rest, and at the end of the loop an opening. Then the loop starts again. It is never a random pick. A few attacks are triggers (the Marksman's Fall Back when the rider comes close); a trigger takes the place of the next rest, at most once per loop.
- The rest after each attack's recovery is set by land (lead ruling LR64), in one table, `boss_rest_by_land_s`. It steps evenly from 0.80 s in land 1 to 0.55 s in land 8: the rest in land n is 0.80 s less (n minus 1) times 0.25/7 s, given to three decimals below. These three-decimal values are the owner's; any two-decimal figure elsewhere is rounded for reading only. The boss stands or walks at Walk and does not attack. Tells do not change by land (LR50). `BALANCE.md`'s model follows this table.

| Land | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Rest, s | 0.800 | 0.764 | 0.729 | 0.693 | 0.657 | 0.621 | 0.586 | 0.550 |

- Where a card or a kit line says `boss_rest_s`, it means this table's value for the card's land. No land card overrides it.
- `boss_opening_s` = 2.0 s at the end of the loop. The boss shows a winded pose (each role's is below). During an opening it takes extra damage by the opening bonus named in `BALANCE.md` (lead ruling LR44): `open_bonus_boss` for a named boss, `open_bonus_giant` for a giant, `open_bonus_lord` for a lord (`ENEMIES-lords.md`). This file states no value. A heavy hit staggers it (a short flinch) but it is never knocked back far, as bosses in Vampire Survivors resist knockback ([Vampire Survivors Wiki](https://vampire.survivors.wiki/w/Enemies)).
- Aim locks when a tell starts; a mark never follows the rider after it appears.
- Every tell leaves a way out the player can see (LR458): at least `boss_safe_gap_L` = 2.1 L wide between two danger marks, `way_out_solid_L` = 1.63 L between a danger mark and a solid, `way_out_clear_L` = 1.16 L between two solids, the same widths the lords file and the regulars use (LR471 (10) point 1). A place counts when a clear disk 1.16 L across fits there. Which shape a test uses (LR333 point 8): tests of what the game does (hits, the way-out check, `EscapeGap`, `boss_safe_gap_L`, triggers, ranges) use the card's shape and the circles, as written; tests of what the player must be able to see (the whole shape on screen and clear of the HUD before a tell starts, marks that may not overlap or hide one another, the 12 px between marks that must read apart) use the painted footprint. The way-out check (lead ruling LR29), run once at the moment the tell locks: the knight, at the no-upgrades riding speed (4.0 L/s in `BALANCE.md`), must be able to reach such a place in the tell time less 0.3 s (`boss_reach_margin_s` = 0.3), by a path clear of the ring wall, map walls, solid blocks and every mark live then. So a 1.0 s tell gives a reach of 0.7 s, or 2.8 L. If the attack's own placement rule (each card) finds no such place, the attack is swapped for its role's plain attack below, played with its own full tell; the loop then goes on as written. There is no mirrored copy and no skipping ahead.
- The plain attack of each role (always has a way out, because it aims at the knight and its safe ground is a sideways step): Breaker, Charge (B1); Marksman, Tracking Burst (M2); Bombardier, Keg Lob (Bo1); Skylord, Block Drop (S2); Warlord, Call to Arms (W1), or the rest if the guards are at the cap; Runner, Knife Flick (R2); a giant, its inherited move. If the plain attack itself would fail the check (the knight pinned against a wall by a block), the boss takes its rest instead.
- The first loop of a boss's first fight in a run plays every tell 0.2 s longer (`boss_first_loop_extra_tell_s` = 0.2 s), as Halls of Torment's first charge is a long one (cited above). Later loops get no extra time, and neither does a second fight with the same boss in the same run. A revive does not give it again: the loop restarts from its first attack (LR34) at the plain tells. A stronger form counts as the same boss, since it is the same body (PROPOSAL).

### Shared rules for every attack

These close the build questions of the review (`research/round5/DECISIONS-bosses-rosters.md`, findings 01 to 05 and its handoff table). A card says so when it differs.

- Lock: every mark locks in world space at the first moment of its tell, measured from the boss's position and facing then. Nothing moves with the boss or the knight after that.
- Origin: a lane, cone or line starts at the front edge of the boss's body (0.8 L from its centre on a 1.6 L body); a shot leaves from the weapon point the body card names (the bow, the hand, the mouth). A body that fires several lines from one point fans them from that point.
- Clipping: a mark that would pass the ring wall, a map wall or a solid block is drawn only up to it. A travelling body stops with its front edge at the first solid thing on its lane. Its travel time is the clipped length divided by the card's pace.
- Travel hurt box: a travelling body hurts only with its leading edge, a band as wide as the lane and 1 L deep at its front (`boss_leading_edge_L` = 1). Its body is harmless behind that.
- Shots: a shot covers its whole line in the card's strike time and stops at the first solid thing. A volley is one attack: it can hit the knight once, and the hit grace stops the rest.
- Rings and cones hurt on the impact moment only, unless the card gives a live time. Travelling bands are 0.6 L thick unless the card says otherwise, and hurt only where they are at that moment.
- Lingering ground (caltrops, pools, clouds): touching any number of patches of the same attack is one Graze at most once a second, on one shared clock.
- Several marks from one attack: each later mark gets its own way-out check when it shows; if it fails, it and the ones after it are cancelled and the recovery starts.
- First loop: the 0.2 s of extra tell is added to every tell of the first loop, each tell of a two-part attack included. Lead ruling LR79: the 0.2 s is a hold on the last tell pose, the wound-up one, with the small motion every hold has. It adds no key pose. LR39's count of key poses is taken from the kit's own tell, not the lengthened one; the 0.2 s hold is inside the `boss_max_still_s` limit of 0.25 s.
- Interrupts: if the boss is stunned (Wall Stun, self-blast) its marks not yet live are cleared; marks already striking finish. When a boss dies, everything it made is cleared at once.
- Triggers come before rests and never cut a tell short.
- A hit never moves the knight (lead ruling LR69). A hit takes health and shows a recoil on his picture; the horse goes on where the controls point. The one shove a card may name is riding into a resting boss (see No instant kills, above).
- Freeze, push and root on a boss or giant follow the table in `BALANCE-build.md` (lead ruling LR67): never pushed or rooted (a root becomes a short slow); a Freeze holds it only while it walks, rests or recovers, for half the time; during a tell or a strike a Freeze is a slow of its movement for that half time and the attack's timing does not change. A mark and its strike never come apart.
- Pillars on the Walled Courtyard and the Bridge (lead ruling LR71; sizes in `BALANCE-feel.md`: `courtyard_size_L`, `bridge_width_L`, `prop_small_radius_L`, `prop_medium_radius_L`, `prop_min_gap_L`, set so every ring fits with room for the slide and no two solids pinch a `boss_safe_gap_L`) stay when a ring forms. They stop bodies (the knight, ground enemies, bosses) and stop no shot, mark or weapon; fliers pass over. A Breaker whose charge meets a pillar is stunned as on the ring wall. No attack's only gap is ever behind a pillar: the way-out check treats a pillar as solid. On a walled field the Runner leaves by a gate.

### Weapons that need a crowd

Decision records: D14.

The field is empty, so weapons and relics that feed on kills or crowds would go quiet. PROPOSAL:

- Area, chain and bounce weapons hit the boss at full strength. Lead ruling LR78: a jump goes to the nearest target in reach that this cast has not hit. When there is none, each unused jump returns to a target already hit, drawn and heard, so a chain or bounce weapon never looks quiet on a lone boss, giant, elite or lord. All the returns of one cast on one target together add no more than that weapon's `lone_return_total_share` of its first hit, split evenly across the returns. A bouncing stone that passes through the same body again counts as a return. `BALANCE-weapons.md` sets the value for each chain or bounce weapon and fusion, so that its lone-boss damage stays within its kind's boss budget at every rank.
- Lead ruling LR82: no rule lowers a weapon's damage on a boss because of its kind. Chain returns are counted per first strike (one stone, one bolt, one curse cast), and each is drawn leaving and coming back. A foe takes one Greatsword side cut in an attack. The weapons file checks each weapon's damage on a boss in reach against the one-target budget. The numbers and the check are in `BALANCE-weapons.md`; this file does not restate them.
- Effects that trigger on a kill (a burst, a heal, a charge) trigger each time the boss loses another 4% of its health (`boss_kill_proc_every_share` = 0.04). Called helpers count as kills as usual.
- Effects that grow with nearby enemies count the boss as 5 enemies (`boss_crowd_count` = 5).
- Pickup magnets and orbiting weapons work as normal.
- The balance part may move any of these numbers; the rule is that no build is useless in a boss fight.

### What a boss drops

Decision records: D16.

- A boss in the middle of a level always drops a chest that pays 1, 3 or 5, with gold, on the chest screen (UI13). Any chest can evolve a weapon that is ready, since a rank 5 weapon with its relic evolves at the next chest (the spine's rule). From level 5 of a land, a middle boss's chest has better odds of 3 and 5 (`boss_chest_odds_from_level5`, the balance part's), in the spirit of Vampire Survivors, where odds are set per boss and evolving chests usually drop from bosses that spawn after 10:00 (STATED) ([VS Wiki, Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)). The Runner's war chest is the exception: always 3 or 5 (section 2.6).
- The boss that ends a level drops no chest. It pays the clear bonus, and the results screen follows.
- The Runner drops its war chest only if caught: always 3 or 5, never 1 (`runner_chest_min` = 3); the stronger Runner's is always 5 (`runner.dread_chest`). A Runner that escapes pays no chest (LR32), so the chest count of a level with a Runner is the most it can give, not a sure count.
- A giant drops the same as any middle boss.
- Every boss also drops a pile of gold at its death (the amount is the balance part's).

### If the knight dies

Decision records: D17.

- A death in a boss fight is the same as any death: the run ends, the results screen shows, 75% of the run's gold is kept, and the survival bonuses earned so far are paid.
- Lead ruling LR68: when a run ends inside a boss's ring, giants included, the Defeat screen names the boss and shows its health bar as it stood at the death (a lord's adds its phase marks, `ENEMIES-lords.md`). The readout pays nothing extra; the usual death rules above still apply. For a Runner the escape bar is not shown (PROPOSAL); a Runner that escapes ends no run. The words on that screen are keyed in `GAME-PLAN-text.md` (lead ruling LR76).
- If the rider owns the revive (a single purchase in `ROUND3-DECISIONS.md`), lead ruling LR34 applies. The knight rises where he fell with 2.0 s in which he cannot be hurt (the safety window; its length is the systems part's). At that moment every enemy attack in flight (bolts, kegs, dives, charges, travelling bands) is removed, and every mark is cleared. Lingering pools, clouds and caltrop patches stay but cannot hurt during the safety window. Near enemies, helpers and guards included, are pushed back. The boss returns to its rest pose for 2.0 s (`revive_boss_rest_s` = 2.0) and then starts its loop again from the first attack. It keeps the health it had. Helpers stay. The escape bar of a Runner does not run while the revive prompt shows (LR32). The fight continues.

### How a stronger form differs

Decision records: D18.

- From level 5 of a land on, a boss may come back in its stronger form, marked + in section 5.
- One added attack, slotted into the loop at a fixed place (it never replaces a plain attack), and one visible change on the body that reads at boss size (drawn for the Keep as EN9 and EN10).
- PROPOSAL, Round 6 art check: use the selected plain body as the base sprite. Lock its paint, body landmarks, facing, rest pose and gear outside the named edit; a stronger form inherits any later plain-body change before its named upgrade is added again. One part or assembly carries the first read; secondary details remain part of that same upgrade, not a new paint scheme, aura, size class or hitbox. If a card gives additional dimensions for wings, banners or props, keep them for both forms: do not shrink the body to fit an enlarged accessory.
- PROPOSAL, Round 6 art check: compare the two at identical scale and body anchor on their land floor, in colour and grey, at 178 px and 148 px for a 1.85 L body (upright phone and desktop). A reviewer labels four shuffled pairs, one colour and one grey per scale, without a name or boss bar; require four correct calls and the named part pointed out in each. Measure the named part or opening using its Round 6 entry (`references/ROUND6-bodies.md`), not an arbitrary whole-body difference: an outline pixel counts outside a 2 px rim of the other silhouette; an overlapping pixel counts as a grey change at CIELAB lightness difference of at least 15. Require at least one connected patch of 12 such pixels on the phone for the named cue and no clipped parts (`research/round6/tools/stronger_cue_check.py`). For danger colour use only the body test in `GAME-PLAN-settings.md` section 3: at most 0.10% of the stronger cut-out's body pixels at CIELAB dE76 under 20 from `#CD2449` or `#E63962`, excluding parts explicitly named as danger sources in the card. Recolour failures by code. Use the existing Dread name and iron band on the boss bar as redundant tells, not substitutes for the still test.
- STATED, precedent: the Colossal Bat is 1.5 times the primary Giant Bat's size ([Vampire Survivors Wiki](https://vampire.survivors.wiki/w/Giant_Bat)); Survivor.io minibosses use size and a red aura ([Level Winner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)). [Xbox Accessibility Guideline 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) calls for a non-colour signifier such as shape or pattern; here the named part and boss bar provide it without borrowing danger paint or only increasing size.
- More health and damage by the balance part's rule. Its tells are never shorter than the plain form's and never under the 0.9 s floor.
- The same helpers and cap. The name gains Dread on the HUD.

### Key poses every boss needs (lead ruling LR39)

Decision records: D29.

Fixed frame counts are gone. Each body's card in `game-plan/boss-cards/` (one file per land) lists its own key poses, its signature and its stronger form. This file keeps the numbers: tells, strikes, recoveries, sizes, classes and setting names. The rule every card follows:

- Tell: at least one key pose for every 0.35 s of tell, never fewer than 3 (`boss_tell_pose_every_s` = 0.35, `boss_tell_pose_min` = 3). So a 0.9 s or 1.0 s tell has 3, a 1.1 s or 1.2 s tell has 4, a 2.0 s tell has 6, a 2.4 s tell has 7.
- Strike: one impact pose for every damage beat, landing on the moment the damage starts. An attack that travels (a charge, dive, lunge or leap) adds one travel pose.
- Recovery: 3 or more key poses, with the opening pose held and breathing.
- Between key poses the build moves the parts painted on their own layers (weapon, arms, cloak, head, wings, carried things) with easing. Every hold has small motion (breath, cloth, glow), so no picture stands frozen longer than 0.25 s (`boss_max_still_s` = 0.25).
- Every boss is painted in one facing and mirrored, as Vampire Survivors does (LR39). Weapons and carried things (club, crossbow, block, banner) sit on their own layer, so a stronger form can change the weapon without painting the body again.
- The first loop's 0.2 s of extra tell is spent in the last tell pose, with its small motion; no pose is added, and the pose count comes from the kit's own tell (LR79).

Deaths follow the house rule: by element, a short fading blood spray, no pools, no dismemberment. A boss's death plays 0.12 s of hitstop (a tiny freeze) and a shockwave of dust, then the body falls and fades in 1.0 s.

Times for the states no card times (lead ruling `LR108`, PROPOSAL; the even spreads are rendering choices, not gameplay settings):

- Entry: each entry key is held `boss_entry_key_s` = 0.25 s, so a boss's four keys take 1.0 s and a giant's three take 0.75 s. The ring locks, the entry plays, and the first full tell starts when the last entry key's 0.25 s ends (1.0 s after the ring locks for a boss, 0.75 s for a giant). The body can be hit from its first key.
- Flinch: `boss_flinch_s` = 0.18 s over its three keys, on the body's own layer only. A flinch never moves the body and never restarts, retargets or delays a tell, a strike or a recovery.
- Rest: the three rest keys are spread evenly over the land's `boss_rest_s`.
- Opening: one held pose for `boss_opening_s`.
- Death: after the 0.12 s hitstop the four keys take 0.25 s each of the 1.0 s fall and fade.

## 2. The six boss roles

Each role's kit is written on the Borderland Keep body that was drawn (EN4, EN5), so a painter has a real figure in front of them. The body cards in `game-plan/boss-cards/` say what each attack looks like on every body, with its key poses; a card may change a kit number only as a named override that it lists. Each attack's settings are named `role.attack.setting` (for example `breaker.charge.tell_s`). Sizes assume the boss's core body is about 1.6 L to 1.85 L across (`BALANCE-feel.md` section 4, `Enemy body and hurt circles per class`, sets Boss and Giant body length at `1.85 L`, `178 px` at `96.4 px/L` on upright phone); wide wings (`2.40 L`) or a tall planted standard (`2.45 L`) extend beyond that core span as stated on the boss's card and never shrink the core body inside a fixed box (PROPOSAL). The core is one box marked on the cut-out (head to rump or tail root; no wings, tail, crest or cargo), saved beside the tile, and scaled by code to its size: `1.60 L` (`1.50 L` to `1.70 L`) for the eight Skylords. The whole figure's longest side is printed in L and written on the card as drawn; `2.40 L` is the size of a Skylord with wings swept or half folded and is not a gate, and a Skylord drawn with wings spread is not shrunk to fit it. Wingspan is never measured on a side or three-quarter picture. Marks on a Skylord's strips are laid from the core's scale (LR281). Each land's contact board at game size shows the Skylord beside its lord, and the lead looks at that board before the size is called final (LR252, PROPOSAL).

Body-separation rule (PROPOSAL): a regular grown large is a giant (section 3); a role boss is its own body. In Vampire Survivors, scaled-regular bosses such as Giant Bat (`In Mad Forest, it first appears as a boss and later reappears as a normal enemy in later waves`, STATED, [Vampire Survivors Wiki, Giant Bat](https://vampire.survivors.wiki/w/Giant_Bat)) are kept distinct from `Unique Boss` milestone threats (STATED, [Vampire Survivors Wiki, Enemies](https://vampire.survivors.wiki/w/Enemies)), and in Survivor.io confined-ring bosses each carry their own distinct appearance and behaviour (`Each boss behaves in its own way`, STATED, [PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)). Where a role boss shares an animal family with one of its land's regulars, its card names two or three silhouette parts taken from its role and signature move that the regular lacks, and the finished cut-out scaled to equal height (`178 px`) beside that regular, both as masks of alpha over 127 with feet on one line (`python3 research/round6/tools/boss_separation.py BOSS REGULAR` prints the figure and PASS at 0.45 or more), must reach at least `45%` binary silhouette non-overlap (`XOR / union >= 0.45`, minimised across horizontal alignment and mirror flip; MEASURED on Round 5: 14 of 15 giants sit at `6.8%` to `39.5%`, median `25.8%`, whereas kept same-family role bosses sit at `47.7%` to `53.6%`).

Value tests on boss cards (LR192, LR194, PROPOSAL): luminance on a boss card is the mean sRGB-encoded grey level of the pixels (0.2126 R + 0.7152 G + 0.0722 B, divided by 255), not the WCAG relative luminance of `GAME-PLAN-settings.md` section 3; on this scale the LA6 floor is 0.35, on that one 0.090. `camo_de12_pct` is the share of body pixels within CIELAB colour difference 12 of the floor under them. A carried prop that the card itself names in a dark or floor-like colour is left out of that share and of the grey level measured with it, by a marked box saved beside the tile; nothing else is left out (LR259). From the repo root, `python3 research/round6/tools/body_value.py CUTOUT FLOOR --len_px N` prints the body's grey level, the floor's, their ratio and `camo_de12_pct` (CIELAB dE76, with the cut-out scaled to N px long and set on the floor's centre). The figures in LR192 and LR194 were MEASURED with the bosses sweeper's own script, which is not kept in the repo; a body is passed on this tool's figures.

All cards apply to the boss form. What changes on a later land: the balance part raises health and damage by its rule; tells never shorten; the shape and the land's twist change as section 4 says. Elite versions do not exist for bosses.

### 2.1 Breaker

Decision records: D23.

Keep body: Siege-Breaker Ogre (EN4-1): a green-grey ogre in a horned iron helm, chains across the chest, a small iron grate strapped over the heart, carrying a banded, spiked log club on the right shoulder (MEASURED from the picture).

How it moves: Walk straight at the rider, always facing him. It does not strafe. Helpers: none.

What the fight teaches: read a lane and step out of it sideways; bait a charger into a wall; stay close to punish a heavy swing.

Loop (`breaker.loop`): Charge, rest, Overhead Smash (if the rider is within 3.5 L; otherwise a second Charge), rest, Quake Stomp, opening. A Charge that ends in the ring wall replaces the next rest with Wall Stun.

Opening pose: the club's head rests on the ground, both hands on the haft, shoulders heaving, breath steaming. 2.0 s.

**Card B1: Breaker Charge** (Breaker)

- When: the rider is 3 L or more away; first in the loop. `breaker.charge.range_min_L` = 3.
- Tell: Charge lane (FX6-2, FX6-3), as wide as the body, 1.6 L, and 8 L long or to the ring wall if that is nearer (`breaker.charge.length_L` = 8); the lighter fill sweeps from the Ogre's feet to the far end in 1.1 s with two chevrons running along it. `breaker.charge.tell_s` = 1.1. Sound: a deep snort, a boot scraping stone twice, the rattle of chain.
- Wind-up, 1.1 s: the club swings down off the shoulder and is levelled forward like a ram; the head drops behind it; the back boot scrapes twice, kicking up dust.
- Strike: the Ogre runs the lane club first at a fixed pace of 8 L/s, so the full 8 L lane takes 1.0 s and a shorter lane less (`breaker.charge.pace_L_per_s` = 8). This is a travel attack, not the Sprint gait. Only its leading edge hurts (the front 1 L of the lane at that moment). Heavy.
- Recovery, 0.7 s, if it stops short of the wall: skids to a stop, digs the club in, straightens. If it reaches the ring wall: Wall Stun instead, 1.8 s: the club hits the wall with a crack, the Ogre reels, sways with its eyes unfocused, and is open (takes the opening bonus and can be staggered). `breaker.wall_stun_s` = 1.8.
- What the rider does: ride out of the lane sideways, at right angles, as Survivor.io players do against Corpsehound, moving at 90 degrees (STATED, [The Clashify](https://theclashify.com/survivor-io-chapter-guide)); stand between the Ogre and the wall to bait the stun.
- What changes: on the first loop of a boss's first fight in a run the tell is 1.3 s (section 1). Later lands change the body and add the land's twist; the tell never shortens.

**Card B2: Overhead Smash** (Breaker)

- When: the rider is within 3.5 L at this point of the loop. `breaker.smash.range_L` = 3.5.
- Tell: Landing ring (FX6-7, way B, `LR217`) of radius 2 L centred 1.8 L in front of the Ogre, measured from the front edge of its body, so 2.6 L from its centre (`LR218`); the fill closes from the edge toward the centre in 1.0 s. `breaker.smash.tell_s` = 1.0. Sound: the creak of strained timber and a long indrawn grunt.
- Wind-up, 1.0 s: both hands take the haft; the club swings back over the shoulder; it rises high overhead with the body arched back and the chains swinging; it holds at the top for the last 0.3 s.
- Strike, 0.15 s: the club comes down; the whole ring hurts at once. Heavy. A spray of flagstone chips and dust.
- Recovery, 1.2 s: the club's head is stuck in the ground; the Ogre hauls at it with both arms, one boot braced on the haft. Open (opening bonus, can be staggered).
- What the rider does: ride out of the ring, then ride straight back in and hit the Ogre while the club is stuck.
- What changes: as B1.

**Card B3: Quake Stomp** (Breaker)

- When: last attack of the loop; any range inside the ring.
- Tell: Shockwave ring (FX6-8, way A, LR217) drawn as its full path: the band from 1 L out to the ring wall, centred on the Ogre wherever it stands, with one gap 70 degrees wide. Where the gap goes (LR29): its middle sits 90 degrees round from the line between the Ogre and the rider, on the left in odd loops and the right in even ones (`breaker.quake.gap_offset_deg` = 90). The gap counts as the way out from 1.83 L from the Ogre's centre, where it is 2.1 L wide (LR471 (6) point 1). If the way-out check finds that part of the gap off the floor or out of reach (2.8 L in 0.7 s for this 1.0 s tell), the gap turns toward the rider in 15 degree steps until it is in reach. The ground inside 1 L of the Ogre and beyond the ring wall's band is not struck, but there is no room against the Ogre for a rider to stand clear of the band; the gap is the way out (LR471 (6) point 1). Short ticks run outward along the band. `breaker.quake.tell_s` = 1.0; `breaker.quake.gap_deg` = 70. Sound: a low rumble that rises in pitch.
- Wind-up, 1.0 s: the club goes back onto the shoulder; the right foot lifts high, knee to chest; it holds; dust lifts from the ground around it.
- Strike, 1.0 s: the foot drops; a band 0.6 L thick grows from 1 L to 6 L in 1.0 s. Only the band hurts, and only where it is at that moment. Hit.
- Recovery, 0.8 s: the Ogre stands with both feet planted, then steps forward.
- What the rider does: ride round the Ogre to the gap before the band reaches him. This is the Halls of Torment lesson of staying in the gaps between skulls ([Gamepressure](https://www.gamepressure.com/newsroom/halls-of-torment-how-to-beat-lord-of-pain-first-final-boss-explai/zc5acc)), with the gap shown before it matters.
- What changes: as B1.

**Stronger form (Dread)** Visible change on the Keep body: the log club is replaced by a double-headed iron maul bound with chain (EN9-1, drawn).

**Card B4: Twin Charge** (stronger Breaker; slotted after Quake Stomp, before the opening)

- When: any range, after Quake Stomp.
- Tell: Charge lane as B1, 1.1 s (never shorter than B1). When the first run ends, a second lane appears at once from where the Ogre stopped, aimed at the rider then, and fills for 1.1 s. `breaker.twin.tell_s` = 1.1 for each. Sound: as B1, then a second, harsher snort.
- Wind-up, 1.1 s: as B1. Between the runs, 1.1 s (the second tell): it plants its feet, wheels round with the maul swinging wide, and lowers it again.
- Strike: two runs at B1's pace (8 L/s, at most 1.0 s each), leading edge only. Heavy.
- Timeline: first tell 0 to 1.1 s; first run 1.1 s to at most 2.1 s; second tell from the end of the first run for 1.1 s; second run at most 1.0 s.
- Recovery: if the first run reaches the wall, the Ogre takes Wall Stun (1.8 s, open) and the second run is cancelled before its lane shows; Twin Charge ends and the loop goes on to the opening. If the second run reaches the wall, Wall Stun replaces the skid. Otherwise a 0.9 s skid after the second run. The second lane also follows the way-out rule: if it would leave no way out, it is cancelled the same way, with the 0.9 s skid.
- What the rider does: step out of the first lane in the direction that keeps the Ogre's second lane short, toward the wall; this is Survivor.io's Mega Devourer, which charges in a straight line several times (STATED, [Simple Game Guide](https://simplegameguide.com/how-to-beat-chapter-2-survivor-io/)).
- What changes: as B1.

### 2.2 Marksman

Keep body: the hooded crossbowman (EN4-2): a masked brigand in a ragged green and gold cloak with a heavy repeating crossbow of five bolts loaded side by side, a crank handle at its back, a quiver on the hip (MEASURED from the picture).

How it moves: keeps 4 to 5 L from the rider (`marksman.keep_L` = 4.5), backing off at Run and circling sideways at Walk. Helpers: none. It is the one boss the rider has to chase.

What the fight teaches: shots show their lines first; move across a line, not along it; close in to stop the shooting.

Loop: Fan Volley, rest, Tracking Burst, rest, Fan Volley, opening. Trigger: Fall Back, once per loop, in place of the next rest, when the rider comes within 2.5 L.

Opening pose (Reload): it drops to one knee, the crossbow's foot on the ground, and cranks hard; five fresh bolts slide in one by one. 2.0 s.

**Card M1: Fan Volley** (Marksman)

- When: the rider is 2.5 L or more away.
- Tell: five Bolt lines (FX8-5 before release, FX6-1 in flight, LR214) in a fan of 40 degrees aimed at the rider, each 0.25 L wide, reaching the ring wall; each fills from the crossbow outward in 0.9 s. `marksman.fan.tell_s` = 0.9; `marksman.fan.angle_deg` = 40. Sound: the crank's ratchet, five sharp clicks, and a long creak of the bow.
- Wind-up, 0.9 s: the crossbow comes up to the shoulder; the left hand winds the crank one turn; the head bends to sight down the bolts; the cloak stops moving.
- Strike, 0.3 s: the five bolts fly together along their lines, fast. Each bolt that touches the knight is a Hit; the hit grace stops a second bolt from the same volley counting.
- Recovery, 0.6 s: the bow kicks up, the crossbowman steps back half a pace and lowers it.
- Also to be drawn: one bolt in flight, used for all five.
- What the rider does: ride out of the fan to the side before the bolts fly; the fan is narrowest near the bow. The gaps between the lines are too tight to count as a way out (LR471 (3) point 1).
- What changes: later lands change the shots and the land's twist; the tell never shortens.

**Card M2: Tracking Burst** (Marksman)

- When: any range.
- Tell: three single Bolt lines, shown one after another 0.5 s apart, each aimed where the rider is at the moment it appears and fired 0.9 s after it appears. `marksman.burst.gap_s` = 0.5; `marksman.burst.tell_s` = 0.9. Sound: one click of the crank before each line.
- Wind-up: 0.9 s for the first, with the second and third lines showing while the first is still filling: the bow turns to each new aim with a short twist of the shoulders.
- Strike: each bolt 0.25 s, one at a time, along its own locked line from where the bow was when that line appeared (each line keeps its own origin while the bow turns to the next). Lines 0.25 L wide, to the ring wall. Hit each.
- Recovery, 0.6 s: as M1.
- What the rider does: keep riding in one direction; each line lands where he was, not where he is.
- What changes: as M1.

**Card M3: Fall Back** (Marksman, trigger)

- When: the rider comes within 2.5 L; at most once per loop.
- Tell: four Landing rings (FX6-7, way B, `LR217`) of radius 0.7 L in a row, the first centred on the crossbowman's feet and the next three 1.4 L apart toward the rider, filling in 0.9 s. Its landing spot is 3 L straight away from the rider, moved along the wall to stay 1 L inside it. `marksman.fallback.tell_s` = 0.9. Sound: a rattle of iron caltrops in a bag, then a hiss of breath.
- Wind-up, 0.9 s: the left hand flings a bag of caltrops at its own feet; it crouches to spring.
- Strike: it leaps back 3 L in 0.4 s (a travel move, pace 7.5 L/s, not a gait; it does not hurt); the caltrops land in the four rings and stay as sharp ground for 3.0 s, drawn as a striped mark. Each ring touched is a Graze, at most once a second.
- Recovery, 0.4 s: lands in a crouch with the crossbow raised, then the loop continues.
- Also to be drawn: the caltrop patch, one ground tile.
- What the rider does: ride round the caltrops, not through them, and close again.
- What changes: as M1.

**Stronger form (Dread)** Visible change on the Keep body: a doubled crossbow, two stacked banks of five bolts (EN9-2, drawn).

**Card M4: Bolt Wall** (stronger Marksman; slotted between Tracking Burst and the second Fan Volley)

- When: any range.
- Tell: ten Bolt lines in a fan from the bow, all leaving the one weapon point. The fan spans 120 degrees and has 12 evenly spaced slots (`marksman.wall.fan_deg` = 120, `marksman.wall.slots` = 12). Two neighbouring slots are left empty as the one gap, so ten lines show. Counting from the end of the fan away from the gap, the line in slot 6 is aimed at the rider, slots 7 and 8 are filled, slots 9 and 10 are the gap and slots 11 and 12 are filled: the gap lies two lines over from the rider (`marksman.wall.gap_lines_over` = 2), to his left as the bow sees him in odd loops and to his right in even ones. The gap is at least 2.1 L clear at the rider's distance (`marksman.wall.gap_L` = 2.1): two slots give that from 4.17 L from the bow, and when the rider is nearer the two lines beyond the gap swing outward until it is, no farther than the fit for a rider at 2.5 L (`marksman.wall.gap_fit_min_range_L` = 2.5). If the way-out check finds no counted part of the gap in reach (3.6 L in 0.9 s for this 1.2 s tell), the gap is tried on the other side, then one line over on each side, and if none passes the attack is swapped (section 1; LR471 (4)). Each line is 0.25 L wide and reaches the ring wall; all fill from the bow outward for 1.2 s. `marksman.wall.tell_s` = 1.2. (Changed from ten parallel lines, which could not all leave one bow; review finding M4.) A body with several mouths or bows may split the ten into timed volleys, as its card says, if the gap never moves. Sound: the crank wound twice, ten clicks, a deep creak.
- Wind-up, 1.2 s: both banks swing up; it cranks twice; it braces its back foot.
- Strike, 0.4 s: ten bolts fly together. Hit.
- Recovery, 0.9 s: the doubled bow drags it a step back; it lowers it, breathing hard. Open for this recovery.
- What the rider does: ride to the gap (LR471 (4)).
- What changes: as M1.

### 2.3 Bombardier

Decision records: D24.

Keep body: the badger sapper (EN4-3): a broad badger in a leather cap and apron with a frame of three kegs on its back, a rope coil and a hooked knife on the belt, a lit match cord in the right hand, the left hand on a keg on the ground (MEASURED from the picture).

How it moves: keeps 3 to 4 L away at Walk; when the rider comes within 2 L it waddles away at Run. Helpers: up to 3 of the land's Swarmers (Keep: Boar Raiders), called at the start of each loop in through the ring wall; they walk at the rider. Its blasts hurt its own side: helpers caught in a blast die, and if a blast catches the Bombardier itself it loses a share of health (`bombardier.self_blast_share`, the balance part's) and is stunned for 1.5 s, open.

What the fight teaches: leave a circle before it fills; blasts are a tool; lead the enemy's own explosives onto it.

Loop: (helpers called), Keg Lob, rest, Fuse Roll, rest, Powder Ring, opening.

Opening pose: it sits on a keg, mops its brow, and lights a new match from the old. 2.0 s.

Supply (lead ruling `LR106`, PROPOSAL): the kegs on its back frame, its ground keg and the stronger form's great barrel are a picture of supply, not a counted store. Inside one attack they leave the body as the card's poses say and do not come back: Keg Lob shows 3, 2, 1, 0 on the frame (a keg in the paw is off the frame) and ends on the empty frame its recovery pats; Fuse Roll bowls the ground keg and leaves the frame full; Powder Ring drops the ground keg and the three from the frame. What left comes back before the next attack's tell starts, never during a tell: in the rest or the opening that follows, each missing keg rises into its slot from behind the shoulders on its own layer, one at a time, each with the keg clink. The keg it sits on in the opening pose is its next ground keg; it comes out from behind the body as it sits. Stronger form: the great barrel stands in place of the frame, so its small kegs are not carried in view; for Keg Lob, Fuse Roll and Powder Ring its paw goes behind the barrel and comes back with a keg, and the Keg Lob recovery pats the barrel. After Great Barrel bursts its back stays bare for the whole opening; its seat in that opening is a new great barrel with three unlit fuses, which it lights and heaves onto its back as the opening ends (one added key pose).

**Card Bo1: Keg Lob** (Bombardier)

- When: any range.
- Tell: three Landing rings (FX6-6, FX6-7) of radius 1.4 L, each where the rider is at the moment of its throw; throws are 0.4 s apart. Each fill closes inward as the keg's shadow grows in the ring, over 1.0 s. `bombardier.lob.tell_s` = 1.0. Sound: a fuse hiss, a grunt per throw, the whistle of each falling keg.
- Wind-up, 0.6 s before the first throw: it reaches back over its shoulder and pulls a keg from the frame; touches the match to its fuse.
- Strike: each keg lands at the end of its fill and bursts; the whole ring hurts at once, 0.15 s. Heavy. Black smoke and splinters, no fire left behind.
- Recovery, 0.6 s: it pats the empty slot on its frame.
- Also to be drawn: the keg in flight, tumbling, and the blast (with the effects).
- What the rider does: keep moving; each ring lands where he was. Ride past the Bombardier so that a keg lands on it.
- What changes: later lands change what is thrown and the land's twist; the tell never shortens.

**Card Bo2: Fuse Roll** (Bombardier)

- When: any range.
- Tell: Charge lane 1.0 L wide and 7 L long, aimed at the rider, filling along its length in 1.0 s, ending in a Landing ring of radius 2 L. `bombardier.roll.tell_s` = 1.0. Sound: a keg tipped on its side, the rumble of it rolling, a sputtering fuse.
- Wind-up, 1.0 s: it sets a keg on its side and lights it; it crouches and bowls it underarm.
- Strike: the keg rolls along the lane at Run; it hurts what it touches (Hit) and bursts at the end of the lane (Heavy in the end ring).
- Recovery, 0.6 s: it straightens up and watches the keg.
- Also to be drawn: the rolling keg.
- What the rider does: step out of the lane and away from its end; herd the Boar Raiders into the end ring.
- What changes: as Bo1.

**Card Bo3: Powder Ring** (Bombardier)

- When: last of the loop; any range.
- Tell: four Landing rings of radius 1.5 L centred 2.5 L from the Bombardier straight ahead, behind, left and right of it (a plus shape, one ring on each side), with spinning fills (a burning fuse running round each rim) for 2.0 s. The middle is the Bombardier's own: it cowers there clear of its four blasts. There is no room beside it that a rider can count on (LR471 (6) point 3). `bombardier.ring.tell_s` = 2.0. Sound: four fuses lit, one after another, and a rising hiss.
- Wind-up, 0.8 s inside the tell: it drops the ground keg and the three kegs from its frame around itself, one each side (`LR106`).
- Strike, 0.15 s: all four burst together. Heavy.
- Recovery: straight into the opening.
- What the rider does: ride out of the square before the fuses end. A bold rider rides in first, strikes the Bombardier while it cowers, and leaves in time: from its feet the way out along a diagonal is 2.2 L, a little over half a second, and the spinning fuses show the time left (LR471 (6) point 3).
- What changes: as Bo1.

**Stronger form (Dread)** Visible change on the Keep body: the frame of kegs is replaced by one great barrel with three lit fuses on its lid (EN9-3, drawn).

**Card Bo4: Great Barrel** (stronger Bombardier; slotted after Powder Ring, before the opening)

- When: any range.
- Tell: one Landing ring of radius 3.5 L around the spot where the barrel is set; three fuse marks on its rim burn down one after another, 0.8 s each, so the rider can count (`bombardier.barrel.tell_s` = 2.4). Sound: three separate fuse hisses and a deep slosh of powder.
- Wind-up, 0.8 s: it unshoulders the great barrel with both arms, sets it down and slaps the lid; then it runs away at Run.
- Strike, 0.2 s: the barrel bursts. Heavy. Any of its other kegs or ground kegs inside the ring go off with it.
- Recovery: none for the barrel; the Bombardier goes straight into the opening wherever it has run to. If it is still inside the ring when it bursts, it takes its own blast.
- Also to be drawn: the great barrel with its three fuse states.
- What the rider does: leave the ring, and if possible keep the Bombardier inside it.
- What changes: as Bo1.

### 2.4 Skylord

Keep body: the moss-stone gargoyle (EN5-1): a winged stone gargoyle with curled ram's horns and a hooked beak, a barbed tail, carrying a block of masonry in its claws with rubble falling from it (MEASURED from the picture).

How it moves: flies at Run over the arena, ignoring nothing but the ring wall (it stays inside). It has a ground shadow at all times. It can be hit whenever it is on screen. Helpers: up to 4 of the land's Fliers (Keep: Rookery Gargoyles).

What the fight teaches: watch the shadow; attacks from above come down along lines and in rings; it rests on the ground after a dive, and that is when to hit it.

Loop: Block Drop, rest (it flies to the ring wall and tears a new block from it, 1.2 s, in place of the usual 0.8 s rest; Block Drop has no other recovery), Swoop, perch, Rookery Call, rest, Swoop, perch, opening. The stronger form adds Cross Swoop and its perch after the second Swoop's perch.

Perch: after a Swoop it lands at the far end, wings half folded, 1.5 s, open. Opening pose: it lands in the middle of the ring, wings spread on the ground, chest heaving. 2.0 s.

**Card S1: Swoop** (Skylord)

- When: any range.
- Tell: Stampede lane (FX6-4, FX6-5) 1.8 L wide, from ring wall to ring wall through the rider's position when the tell starts, along the line from the Skylord's position then through the rider (it starts at the wall behind the Skylord); the fill sweeps along it in the direction of flight with large chevrons, 1.2 s. An edge marker shows where it will come from if that is off the screen. `skylord.swoop.tell_s` = 1.2. Sound: the wingbeats stop; a rising whistle of air.
- Wind-up, 1.2 s: it climbs steeply out of the view; its shadow shrinks to a spot and slides to the start of the lane.
- Strike: it dives along the lane at a fixed pace of 10 L/s (`skylord.swoop.pace_L_per_s` = 10), wings swept back, talons forward, so a lane of 12 L (wall to wall across a 6 L ring) takes 1.2 s and a shorter lane less. A travel attack, not the Sprint gait. The body hurts (the lane's leading 1.8 L). Heavy.
- Recovery: the perch (1.5 s, open), standing 1 L inside the wall at the lane's far end, so it can always be reached.
- What the rider does: leave the lane sideways; after the dive, ride to the perch and hit it.
- What changes: later lands change the body and the land's twist; the tell never shortens.

**Card S2: Block Drop** (Skylord)

- When: first of the loop; any range.
- Tell: Landing ring of radius 1.6 L at the rider's position; the block's shadow grows inside it as the fill closes, 1.0 s. `skylord.drop.tell_s` = 1.0. Sound: stone grinding in claws, then a falling whoosh.
- Wind-up, 1.0 s: it flies to above the rider, hovers with heavy wingbeats, and lifts the block in both claws.
- Strike, 0.15 s: the block lands. Heavy. The block stays where it fell as a solid obstacle 1 L across for 6.0 s (`skylord.block_life_s` = 6.0). It is solid to the knight and to helpers on the ground; Fliers pass over it. The way-out check counts it as solid.
- Recovery: none of its own. The rest that follows it in the loop is the 1.2 s flight to the ring wall to tear out a new block; it is counted once, as that rest.
- Also to be drawn: the block on the ground and the block crumbling away.
- What the rider does: keep moving out of the ring; do not get pinned between a fallen block and the ring wall when the next Swoop lane shows.
- What changes: as S1.

**Card S3: Rookery Call** (Skylord)

- When: any range, after the perch.
- Tell: Shockwave ring from the Skylord, 0 to 3 L, its band shown before it moves, filling for 0.9 s. Edge markers show where the helpers will enter. `skylord.call.tell_s` = 0.9. Sound: a cracked shriek that echoes.
- Wind-up, 0.9 s: it rears up on its hind legs on the ground, wings flung wide, beak open.
- Strike, 0.6 s: the shriek's band grows to 3 L; inside it the knight takes a Graze and is not moved (lead ruling LR69). Up to three Fliers enter at the edges (up to the cap of 4).
- Recovery, 0.6 s: it takes off again.
- What the rider does: be outside 3 L when it shrieks; turn the weapons on the Fliers as they come in, or ignore them and hit the Skylord before it lifts.
- What changes: as S1.

**Stronger form (Dread)** Visible change on the Keep body: a second, smaller pair of wings below the first (EN10-1, drawn).

**Card S4: Cross Swoop** (stronger Skylord; slotted after the second Swoop's perch, before the opening)

- When: any range.
- Tell: two Stampede lanes forming an X through the rider's position, each 1.8 L wide, crossing at right angles (`skylord.cross.angle_deg` = 90): the first along the line from the Skylord through the rider, the second turned 90 degrees from it. Both are outlined from the first moment and locked there. The second lane is a preview until its own fill starts (`mark_state` = `preview`): its outline alone, drawn in separate dashes, with no wash, no solid edge and no front (LR471 (6) point 4; LR471 (2) point 2). If the second lane would fail the way-out check when its fill starts, it is cancelled and the perch follows the first dive. The first fills in 1.2 s. The second fills only after the first dive ends, also in 1.2 s. `skylord.cross.tell_s` = 1.2. Sound: as S1, twice.
- Wind-up: as S1. Between the dives (the second tell, 1.2 s): it banks out of the view at the end of the first lane and its shadow slides to the start of the second.
- Strike: two dives at S1's pace (10 L/s, at most 1.2 s each), one after the other. Heavy each.
- Timeline: first tell 0 to 1.2 s; first dive 1.2 s to at most 2.4 s; second tell from the end of the first dive for 1.2 s; second dive at most 1.2 s. The two dives never overlap.
- Recovery: a perch of 1.5 s after the second, open.
- What the rider does: get out of both lanes; the safe floor is the four wedges between the arms of the X, from about 2.8 L from the crossing (LR471 (6) point 4).
- What changes: as S1.

### 2.5 Warlord

Keep body: the boar-headed warchief (EN5-2): a heavy boar-man in a white fur mantle over scale mail and a ragged teal cloak, carrying a tall standard with an ox skull at its top and a teal and white banner, and a curved scimitar in the other hand (MEASURED from the picture).

How it moves: hangs back at Slow, keeping 5 L away; it stays near its planted banner. Helpers: up to 6 of the land's regulars as guards (Keep: two Ogre-Knights, two Boar Raiders, two Gargoyle Hounds). Guards inside 3 L of the planted banner glow at the rim and take less damage (`warlord.banner_guard_share`, the balance part's).

What the fight teaches: kill the guards in the right order, or cut through them to the leader; hasted enemies are a reason to move, not to stand.

Loop: Call to Arms, rest, Rallying Roar, rest, Scimitar Reave (if the rider is within 2.5 L; otherwise a second Call to Arms up to the cap), opening.

Opening pose: it leans on its banner pole with both hands, head bowed, tusks dripping. 2.0 s. The guards' glow fades while it leans.

How the guards behave: they use their regular moves and tells. Only one guard attack is allowed at a time, and none may cut off the rider's way out. During the Warlord's own tells, guards keep their distance (2 L) and do not attack.

**Card W1: Call to Arms** (Warlord)

- When: first of the loop; any range; skipped if the guard cap is full.
- Tell: entry marks (dashed grey circles, not the danger colour) at four points of the ring, at least 2 L from the rider, for 1.0 s. Sound: three short horn blasts.
- Wind-up, 1.0 s: it plants the standard's foot in the ground with a heavy stamp and raises the scimitar high.
- Strike: up to four guards step in through the ring wall at the marks. No damage.
- Recovery, 0.6 s: it lowers the scimitar and points it at the rider.
- What the rider does: hit the guards as they enter, before they reach him.
- What changes: later lands use their own guards and the land's twist.

**Card W2: Rallying Roar** (Warlord)

- When: any range.
- Tell: nothing is drawn on the floor but litter stirring at the banner's foot; the body's keys and the cry carry the 0.9 s wind-up. On release a neutral gust spreads from the banner, 0 to 6 L: separated puffs of the land's own litter, thin and pale, with no ring line, no band edge, no fill, no glow and no danger colour, because it never hurts the knight (LR328). To be drawn. Sound: a long, ragged war cry.
- Wind-up, 0.9 s: it throws its head back, chest swelling, banner shaken overhead.
- Strike, 1.0 s: the gust grows from the banner to the ring wall; its front of separated puffs is 0.4 L deep and has no line and no edge. It does not hurt the knight. Every guard it passes takes a pale gold rim glow (an on-body buff cue, to be drawn; never the danger colour) and moves one speed step faster (Walk to Run, Run to Sprint) for 5.0 s (`warlord.roar_haste_s` = 5.0). It does not stack: a guard already hasted has its 5.0 s started again, and a guard already at Sprint stays at Sprint. Other buffs (the banner's glow) are separate and both apply.
- Recovery, 0.6 s: it slams the banner down again.
- What the rider does: kill the nearest guards before the gust reaches them, then keep moving for 5 s.
- What changes: as W1.

**Card W3: Scimitar Reave** (Warlord)

- When: the rider is within 2.5 L.
- Tell: Cone (to be drawn) of 130 degrees and 2.5 L reach in front of the Warlord, filling from the Warlord outward for 0.9 s. `warlord.reave.tell_s` = 0.9. Sound: a blade scraping out of a notch, a snarl.
- Wind-up, 0.9 s: it draws the scimitar back across its body to the far hip, crouching, banner held behind.
- Strike, 0.2 s: the blade sweeps across the cone. Heavy.
- Recovery, 0.8 s: the blade ends low and wide; it straightens. It then steps back 1.5 L toward the banner.
- What the rider does: ride round behind it, or out of the cone and back in after the sweep.
- What changes: as W1.

**Stronger form (Dread)** Visible change on the Keep body: the standard grows two more crossbars, three banners hanging one above the other (EN10-2, drawn).

**Card W4: Muster Line** (stronger Warlord; slotted after Rallying Roar)

- When: any range.
- Tell: Stampede band, way B (`FX6-5`), over the row's whole path (`LR105`). Six spectral guards form side by side in one straight row along the wall behind the Warlord, at right angles to the march. The row is 1.2 L deep from front to back, reaches from wall to wall of the ring wherever it stands, and has one gap 2.1 L wide. Where the gap goes (LR29): its centre lies 2.5 L along the row from the rider's ground point (`warlord.muster.gap_offset_L` = 2.5), to the left of the march in odd loops and to the right in even ones. If the way-out check finds no counted part of the aisle in reach (3.6 L in 0.9 s for this 1.2 s tell), the aisle is tried on the other side, then brought toward the rider in steps of 0.5 L, at the last through his own ground point (LR471 (5)). The mark is the ring's floor from that wall to the far wall on both sides of one clear aisle 2.1 L wide, the gap's path; the fill sweeps in the direction of the march for 1.2 s; edge markers at the start wall. `warlord.muster.tell_s` = 1.2. Sound: a marching drum, six beats.
- Wind-up, 1.2 s: it raises the standard high and swings it down to point in the direction of the march (`along the lane` in a land card means the same).
- Strike: the row of six spectral guards in the land's guard looks (pale and see-through, no rim) marches broadside across the whole ring at Run and fades at the far wall. The row hurts (Hit) along its whole length, between the guards as well as on them; the gap does not. The guards stand evenly spaced outside the gap and the pale wash joins them into one unbroken band; where the round wall cuts the row short, those beyond the wall do not show. Behind the row the mark clears as the row passes. They are a formation effect, not helpers, and they do not count toward the cap. This is HoloCure's Wall formation, with a gap shown before it moves (`enemy_spawn_researcher.md`).
- Recovery, 0.8 s: the standard is lowered and planted; poses on the body card.
- Also to be drawn: the spectral guards are the guards' own walk poses with a pale wash.
- What the rider does: ride to the gap.
- What changes: as W1.

### 2.6 Runner

Decision records: D20.

Keep body: the fox raider on a war boar (EN5-3): a fox in a teal hooded cloak over gold-trimmed armour, riding a tusked boar, a treasure chest on its back overflowing with crowns and goblets, coins spilling behind (MEASURED from the picture).

Used only in the middle of a level, never last.

How the fight is set (`runner` settings):

- The warning, the field clearing and the stopped clock are as for every boss. The ring is larger, `boss_arena_radius_runner_L` = 9 L, with two gates on opposite sides, at the top and the bottom of the ring (LR277), drawn as barred gaps in the wall.
- How it flees: it runs at Run, always away from the rider, curving along the inside of the ring wall so it never corners itself. Every 5.0 s it bursts to Sprint for 1.0 s, kicking up dust (`runner.burst_every_s` = 5.0). The knight at full speed is faster than its Run, so a straight chase gains on it; a burst throws him back.
- How long the rider has: `runner.escape_s` = 30 s, shown as the escape bar under its health bar (lead ruling LR32). The bar runs only while the fight is live: it stops during level-up cards, chests, pause and the revive prompt. It also stops while the Runner cannot be hit, under the ground or in the air out of reach (lead ruling LR63). Every Runner card states the longest time it can be out of reach in one go (`<runner>.unreachable_max_s`, 0 when it is always hittable) and how many coins of which size it spills at each spill. When it runs out, the Runner finishes the attack under way and starts no other. The gate farthest from the knight unbars, an edge marker points to it, and the Runner rides for it at Run with its usual Sprint bursts (LR32, revised about 6:45 PM MT: a fleeing body runs away from the rider, and a rider who is close gets the longest last chance). The rider can still kill it on the way. If its way to the gate is blocked by a solid block, it steers round it along the wall.
- If it gets away: it rides through the gate and is gone. Its helpers fade with no reward. The ring breaks into experience gems worth half a middle boss's payment (`runner.escape_payout_levels`, `BALANCE.md`), so one missed Runner does not spoil the rest of the run. The escape itself pays no chest and no gold pile, and nothing flies to the knight. Coins it spilled during the fight are ordinary coins: those picked up count, and those still on the ground when it leaves stay there to be picked up. The waves and clock resume, and the level goes on. The Codex marks it as escaped.
- If it is caught: it drops its war chest (3 or 5, `runner_chest_min` = 3, odds `war_chest_odds`) and its gold (`war_chest_gold`, `BALANCE.md`).
- Gold spill: each time it loses a fifth of its health its chest spills a spray of coins behind it (`runner.spill_every_share` = 0.2). This rewards hitting it during the chase. Lead ruling LR91: each Runner card names its spill with the same two settings, `<runner>.spill.pouches` and `<runner>.spill.coins` (the Fox: `fox.spill.pouches`, `fox.spill.coins`). There is no default spill; `BALANCE.md` keeps the coin and pouch sizes and the cap. All the coins one Runner fight can spill, its trail and cart included, are capped by `runner.trail_gold_cap` (`BALANCE.md`); a coin event past the cap spills nothing.
- Helpers: up to 2 of the land's Pack Flankers (Keep: Gargoyle Hounds), let loose at 15 s to run at the rider's flank.

What the fight teaches: ride hard on a line, cut corners inside its curve, and read a charge from something that is running away.

Loop: Caltrop Spill, rest, Knife Flick, rest, Wheel and Gore, opening. No opening while it is running for the gate.

Opening pose: the boar skids to a halt, blowing, and the fox looks back over its shoulder, ears flat. 1.5 s (`runner.opening_s` = 1.5).

**Card R1: Caltrop Spill** (Runner)

- When: the rider is behind it within 5 L.
- Tell: five Landing rings of radius 0.6 L in a line behind it, touching rim to rim (`runner.caltrop.spacing_L` = 1.2, centre to centre), a line 6.0 L long (LR471 (7) point 3), filling in 0.9 s. Sound: a sack torn open, iron pattering.
- Wind-up, 0.9 s inside the run: the fox reaches back and slits a sack on the boar's flank.
- Strike: the caltrops land in the rings and stay as a striped mark for 4.0 s. Graze each touch, at most once a second.
- Recovery: none; the run goes on.
- Also to be drawn: nothing new; the caltrop patch is the Marksman's tile.
- What the rider does: steer round the line, or cut across inside the Runner's curve.
- What changes: later lands change what is dropped and the land's twist.

**Card R2: Knife Flick** (Runner)

- When: the rider is behind it within 6 L.
- Tell: three Bolt lines in a fan of 30 degrees backward at the rider, each 0.25 L wide (LR471 (3) point 2), 0.9 s. Sound: three knives drawn, a sharp yip.
- Wind-up, 0.9 s: the fox twists round in the saddle, three knives fanned between its fingers.
- Strike, 0.25 s: the knives fly. Hit each.
- Recovery, 0.4 s: it turns forward again.
- What the rider does: swing wide of the three lines while keeping up the chase; the gaps between them are too tight to count as a way out (LR471 (3) point 2).
- What changes: as R1.

**Card R3: Wheel and Gore** (Runner)

- When: the rider is within 4 L.
- Tell: Charge lane 1.4 L wide and 5 L long from the boar toward the rider, 0.9 s. `runner.gore.tell_s` = 0.9. Sound: the boar's squeal, hooves skidding.
- Wind-up, 0.9 s: the boar plants its forefeet and wheels round 180 degrees; its head drops, tusks forward; the fox clings to the chest.
- Strike: the boar charges the 5 L lane in 0.6 s (pace about 8.3 L/s, a travel attack, not the Sprint gait; `runner.gore.travel_s` = 0.6). Leading edge Heavy.
- Recovery: the opening (1.5 s), then it turns and runs.
- What the rider does: step out of the lane and strike during the opening.
- What changes: as R1.

**Stronger form (Dread)** Visible change on the Keep body: the boar pulls a wheeled cart heaped with chests and sacks, and the fox wears a stolen crown (EN10-3, take 2, drawn). The escape time stays 30 s; its chest is always 5 (`runner.dread_chest` = 5).

**Card R4: Cart Fishtail** (stronger Runner; after Knife Flick). A stronger Runner with no cart swings what it tows or carries instead; its body card names it.

- When: the rider is within 3 L of the cart.
- Tell: Cone of 120 degrees and 3 L reach behind the cart, filling for 0.9 s. Sound: a wheel's iron rim grinding, a crate creaking.
- Wind-up, 0.9 s: the boar swerves hard; the cart begins to slew outward.
- Strike, 0.3 s: the cart swings through the cone. Heavy.
- Recovery, 0.5 s: the cart rights itself on two wheels then thumps down, spilling extra coins (counted in `runner.trail_gold_cap`).
- What the rider does: hang back outside 3 L, or ride on the inside of the turn.
- What changes: as R1.

## 3. The giants

Decision records: D19, D28.

Three regulars of each land appear on early levels at boss size (2.5x) as bosses, as Vampire Survivors' Giant versions do (`bosses.md`, Part 1). They run every boss rule of section 1 and keep the look the rider already knows (EN3 for the Keep).

Each land's three giants are its Swarmer, its Pack Flanker, and its Telegraphed Charger if it has one, otherwise its Heavy Shieldbearer. Their inherited moves use the giant-size rows written by the behaviours part (`ENEMIES-behaviours.md`), copied into the table below as authored. Those rows are the numbers; nothing is rescaled again, by this file or a card. A card may change one only as a named override.

| Giant | Inherited move at giant size (from the behaviours part) | Added attack |
|---|---|---|
| Giant Swarmer | Hook: Cone 1.9 L, 55 degrees, tell 0.9 s, strike 0.10 s, Hit, recovery 0.5 s | Warcry Rally (card G1) |
| Giant Pack Flanker | Cut-in: Charge lane 1.3 L wide, 2.25 L long, tell 0.9 s, strike 0.30 s (travel 2.25 L in 0.30 s, pace 7.5 L/s, not a gait), Hit, recovery 0.6 s | Pounce Chain (card G2) |
| Giant Charger | Ram: Charge lane 1.9 L wide, 4.8 L long, tell 1.0 s, strike 0.70 s, Heavy, recovery 0.9 s | Wall Breaker (card G3) |
| Giant Heavy | Shield Shove: Cone 2.25 L, 70 degrees, tell 0.9 s, strike 0.16 s, Hit, recovery 0.7 s | Bulwark Slam (card G4) |

Lead ruling LR74: a giant has no signature. It is a regular made large, so in lands 2 to 8 it also carries its land's rule wherever its regular carries it (the carriers are in `ENEMIES-behaviours.md`, the land rule table). These giants carry it: Giant Briar Thrall (Briar Snags), Giant Marsh Leech (Lingering Bile), Giant Jackal Raider and Giant Sandstone Golem (Sand Ridges), Giant Snow Stalker (Shatter Shards), Giant Hellhound and Giant Iron Juggernaut (Cinder Fall), Giant Gloam Hound (Fae Glamour), Giant Marble Acolyte and Giant Dawn Lancer (Geometric Formation). The others carry none. Its size, caps and timing are as the behaviours file's shared giant cards set them; no card rescales them.

Loop for every giant: inherited move, rest, inherited move, rest, added attack, opening (2.0 s, a winded pose of the regular's own body). Rests are the land's value in `boss_rest_by_land_s` (0.80 s in land 1); the opening is `boss_opening_s` (2.0 s); the loop then starts again.

Opening poses on the Keep's bodies (the other lands' giants dress the same idea in their own body; to be drawn):

- Giant Boar Raider: leans on its cleaver, snout down, sides heaving, shield dragging.
- Giant Gargoyle Hound: sits back on its haunches, wings drooped, tongue out, chain collar slack.
- Giant Battering Rammer: the ram dropped across its feet, hands on its knees, head hung.
- Giant Heavy (first met in the Weald as Giant Barkskin Treant, to be drawn): shield or bark arm planted in the ground, leaning on it, sap steaming from the cracks.

Key poses: every giant follows the key-pose rule of section 1 at boss size, its inherited move included, and its card in `game-plan/boss-cards/` lists them. Growing a 1x painting by 2.5 in the build would look soft, so each giant is a separate painting (EN3 did this for the Keep).

**Card G1: Warcry Rally** (Giant Swarmer; Keep: Giant Boar Raider)

- When: any range; once per loop. Helpers: calls up to 6 of its own regular kind (cap 6). These give the crowd weapons a crowd.
- Tell: Shockwave ring (FX6-9, way B, LR217) from the giant, 0 to 2.5 L, its band shown, filling 0.9 s; entry marks (dashed grey) at six points of the ring wall. Sound: a bellowed war cry answered by distant squeals.
- Wind-up, 0.9 s: it bangs its cleaver against its shield twice, then throws back its head.
- Strike, 0.5 s: the band grows to 2.5 L. Hit; the knight is not moved (LR69). Six regulars enter at the marks.
- Recovery, 0.6 s: it lowers the shield and lumbers on.
- What the rider does: be outside 2.5 L; reap the six with area weapons.
- What changes: each land's Giant Swarmer dresses the cry in its own body (a Briar Thrall's rattling groan, a Marble Acolyte's struck bell).

**Card G2: Pounce Chain** (Giant Pack Flanker; Keep: Giant Gargoyle Hound)

- When: the rider is 2 to 6 L away.
- Tell: three Charge lanes (FX6-2, way A), each 1.3 L wide and 2.25 L long, shown one after another 0.45 s apart; the first aims at the rider, each next one from the end of the last toward the rider at the moment it appears. Each runs its chevrons for 0.9 s, reaching the lane's far end at release. Sound: a snarl, then three panting breaths.
- Wind-up, 0.9 s: it drops low, hind legs bunched, chain collar swinging.
- Strike: three lunges along the lanes, each 2.25 L in 0.30 s (pace 7.5 L/s, a travel attack, not a gait; `giant.pounce.travel_s` = 0.30). Hit each.
- Timeline: lane 1 shows at 0 and runs to 0.9 s, lunge 1 runs 0.9 to 1.2 s; lane 2 shows at 0.45 s from lane 1's end, runs to 1.35 s, lunge 2 runs 1.35 to 1.65 s; lane 3 shows at 0.9 s, runs to 1.8 s, lunge 3 runs 1.8 to 2.1 s. Between lunges it lands and crouches for 0.15 s (the land frame, held). If a later lane fails the way-out check when it would show, that lane and the ones after it are cancelled and recovery starts after the last lunge.
- Recovery, 1.0 s: it skids, flanks heaving, tongue out. Open.
- What the rider does: turn hard after each lunge; a straight line away loses to three lunges.
- What changes: each land's flanker dresses the lunge in its own body.

**Card G3: Wall Breaker** (Giant Charger; Keep: Giant Battering Rammer)

- When: the rider is 3 L or more away.
- Tell: Charge lane 1.9 L wide and 4.8 L long, ending in a Landing ring (FX6-7, way B, LR217) of radius 2 L; both fill together over 1.1 s. Sound: a growl, a foot stamped three times, the ram's iron cap scraped on stone.
- Wind-up, 1.1 s: it swings the log ram off its back and levels it, stamps three times.
- Strike: it runs the 4.8 L lane in 0.7 s (pace about 6.9 L/s, a travel attack, the inherited Giant Ram's length and time), leading edge Heavy, and drives the ram into the ground at the end: the end ring hurts, Heavy, 0.15 s.
- Recovery, 1.2 s: the ram is stuck upright in the ground; it heaves it out. Open.
- What the rider does: leave the lane and its end ring; hit it while the ram is stuck.
- What changes: each land's charger dresses the ram in its own body (Glacial Ram's horns, Dawn Lancer's lance driven point down).

**Card G4: Bulwark Slam** (Giant Heavy; used where a land has no Charger: Blackwood Weald, Blighted Mire, Gloaming Glade, and Scorched Wastes by exception, see section 4)

- When: the rider is within 4 L.
- Tell: Shockwave ring (FX6-9, way B, LR217) from the giant, 1 to 4 L, its band 0.6 L thick shown, with a gap 90 degrees wide behind the giant (the shield faces the rider, so the safe side is its back), filling 1.0 s. The ground inside 1 L and beyond 4 L is not struck. Inside 1 L there is no room against the giant for a rider to stand clear of the band; beyond 4 L counts, and the gap behind the giant counts from 1.49 L from its centre (LR471 (6) point 2); for a rider in front, riding out past 4 L is the way out the check finds (2.8 L in 0.7 s). Sound: a shield or bark plate grinding, a deep grunt.
- Wind-up, 1.0 s: it lifts its shield (or its bark-plated arm) high in both hands.
- Strike, 0.8 s: it slams the edge into the ground; the band grows from 1 to 4 L. Heavy.
- Recovery, 1.0 s: the shield is down in the ground; its back is open. Open from behind only: hits from the half behind the giant take `open_bonus_giant`; hits from the front land on the planted shield at normal damage.
- What the rider does: ride round behind it before the slam.
- What changes: each land's heavy dresses the slam in its own body.

## 4. The 48 bosses

Decision records: D25, D26, D27, D28.

How to read the tables:

- Every land has one boss of each role. Its kit is the role's kit from section 2, with every number, mark and rest unless its card lists a named override. Each land's overrides are listed under its table.
- Each row keeps the body's name, role, picture code (or to be drawn), one line of look, one line of signature, and the pointer to its body card (lead ruling LR39 and the card format). The card in `game-plan/boss-cards/` holds the full signature, the key poses of every attack, and the stronger form's visible change and levels.
- A signature is the one thing this body does that no other boss in the game does; the test is in `BOSS-CARD-FORMAT.md`. It never takes away a tell, never hides a mark, and never slows or holds the knight without its own mark.
- Drawn means a picture Brandon has seen exists (sheet and tile code). Every other look is a painter's brief and is to be drawn. Names that exist are kept; every other name is a working name (marked WN), in the same style as the drawn names, for Brandon to change.
- Helpers are the land's regulars as named in `enemy_spawn_researcher.md` (lands 1 to 6) and by the roster part (lands 7 and 8).

Why each drawn boss of lands 2 to 6 takes its role:

- Hollow Sentinel (EN22-3) is a Breaker: it is the heaviest body on its sheet, a hollow tree giant with long clawed root arms made for a two-handed slam and a lurching charge; its research note in `enemy_spawn_researcher.md` (a Heavy that summons a ring) becomes its twist.
- Fen Hydra-Spawn (EN23-3) is a Marksman: six heads (MEASURED: six are drawn on EN23-3) on necks that can each aim along a line, sitting in water with no legs to charge on; its research note calls it a many-headed Skirmisher that fires fanning acid volleys.
- Giant Dune Scorpion (EN24-3) is a Breaker: a low, long body with two great pincers built for a lunge, its regular kin is the land's Telegraphed Charger, and its research note (a Charger with an acid ring that fires bolts outward all round) becomes its twist.
- Mammoth Bull (EN25-3) is a Warlord: it carries a wooden war platform with two banners on its back, so it is literally a banner bearer (two main banners on the picture); its research note says it calls a stampede in a line, which is what a Warlord's stronger form does. A Breaker was the other choice; Warlord was chosen because the banners are drawn and because Frostpeak would otherwise have a Warlord with no drawn body while having two chargers in its land already (Glacial Ram, Frost Giant Jarl).
- Twin Forge-Wardens (EN26-3) are a Bombardier: the gunner's four-barrel cannon reads as a mortar battery throwing molten shot into warned circles, and its research note, that its blasts also hurt its own side, becomes a pair that can be made to shell each other. Marksman was the other choice; Bombardier was chosen because a pair needs an attack that ties them together, and shared blasts do that.

### 4.1 Borderland Keep (land 1)

The Keep adds no twist: it is where every kit is first learned plain. Arena wall: sharpened stakes and torn blue banners.

| Role | Name | Picture | Look | Signature | Card |
|---|---|---|---|---|---|
| Breaker | Siege-Breaker Ogre | EN4-1 | a green-grey ogre in a horned iron helm with a spiked log club | Wrong Foot: a close pass that makes it turn too fast trips it open; the Wall Stun is the kit's counter (LR51) (PROPOSAL, card sets it) | `boss-cards/LA1-borderland-keep.md` |
| Marksman | Brigand Quarrelmaster (WN) | EN4-2 | a masked brigand in a ragged green and gold cloak with a five-bolt repeating crossbow | Crank Wind: a dash in past the fan as the bolts pass jams the crank (PROPOSAL, card sets it; LR471 (3) point 5) | `boss-cards/LA1-borderland-keep.md` |
| Bombardier | Powder-Badger (WN) | EN4-3 | a broad badger in cap and apron with a frame of three kegs and a lit match cord | Hold Still: stop dead through a Keg Lob tell and it loses the rider and burns its paw; the self-blast is the kit's counter (LR51) (PROPOSAL, card sets it) | `boss-cards/LA1-borderland-keep.md` |
| Skylord | Battlement Gargoyle (WN) | EN5-1 | a winged moss-stone gargoyle with ram's horns carrying a block of masonry | Stone on Stone: a fallen block stops its next dive and drops it open (PROPOSAL, card sets it) | `boss-cards/LA1-borderland-keep.md` |
| Warlord | Skull-Banner Warchief (WN) | EN5-2 | a boar-headed warchief in white fur with an ox-skull standard and a scimitar | Strike the Standard: hit the planted banner until it topples and the guards lose their glow (PROPOSAL, card sets it) | `boss-cards/LA1-borderland-keep.md` |
| Runner | Fox Plunder-Rider (WN) | EN5-3 | a fox in a teal hooded cloak on a tusked war boar with a spilling treasure chest | Head Off: cut onto the path it shows and it must turn, giving up ground (PROPOSAL, card sets it) | `boss-cards/LA1-borderland-keep.md` |

Giants: Giant Boar Raider, Giant Gargoyle Hound, Giant Battering Rammer (EN3, drawn).

### 4.2 Blackwood Weald (land 2)

Theme: roots, thorns, moonlight. Arena wall: a hedge of black thorn. Helpers: Briar Thrall (Swarmer), Dire Wolf (Pack Flanker), Barkskin Treant (Heavy), Night Owlkin (Flier).

| Role | Name | Picture | Look | Signature | Card |
|---|---|---|---|---|---|
| Breaker | Hollow Sentinel | EN22-3 | hollow, moss-grown tree giant with an ember heart in its split trunk | Crossed Graft: after the Quake, cross a hoof seam and back before the tell closes, and the roots braid and hold its heart open (PROPOSAL, card sets it) | `boss-cards/LA2-blackwood-weald.md` |
| Marksman | Briar Huntmistress (WN) | to be drawn | a tall, gaunt huntress of grey bark and moss, a hood of dead leaves | Thorn Stakes: two marked stakes form a tether; bait a Tracking Burst across it to jam the bow (PROPOSAL, card sets it) | `boss-cards/LA2-blackwood-weald.md` |
| Bombardier | Rotcap Sporemother (WN) | to be drawn | a hunched, hag-shaped mass of grey shelf fungus and rags, a sack of swollen spore bulbs on her back | Backdraft Bloom: bait the rolled puffball across the last spore cloud to collapse her sack (PROPOSAL, card sets it) | `boss-cards/LA2-blackwood-weald.md` |
| Skylord | Hollowmoon Owl (WN) | to be drawn | a vast moon-pale disc owl with broken-horn ear tufts, bark talon guards and a clutched black deadfall log (`2.40 L` wingspan, `1.60 L` body) | Bare-Wing Volley: feather darts at the second perch; hit the stripped wing (PROPOSAL, card sets it) | `boss-cards/LA2-blackwood-weald.md` |
| Warlord | Wolfmother Thane (WN) | to be drawn | a hulking wolf-headed hunter chief in bark mail and a cloak of pelts | Broken Hunt Count: hit her forearm in the first recovery to stop the wolves attacking in turn (PROPOSAL, card sets it) | `boss-cards/LA2-blackwood-weald.md` |
| Runner | Reliquary Hart (WN) | to be drawn | a gaunt great stag with a tawny fawn hide and a cream belly (`LR115`), long black moss and briar pods on wide antlers, a hinged gold reliquary chest lashed between them | Bramble Cutoff: a solid bramble trail; strike the hinge from alongside (PROPOSAL, card sets it) | `boss-cards/LA2-blackwood-weald.md` |

Giants: Giant Briar Thrall, Giant Dire Wolf, Giant Barkskin Treant (the Weald has no Charger). All to be drawn.

Kit overrides the card lists: Hollowmoon Owl S2 block 2 L long (`owl.drop.obstacle_length_L` = 2.0).

### 4.3 Blighted Mire (land 3)

Theme: black water, acid, mud and drowning. Arena wall: rotten pilings in a ring of mist. Helpers: Bog Drowned (Swarmer), Marsh Leech (Pack Flanker), Mire Troll (Heavy), Plague Mosquito (Flier).

| Role | Name | Picture | Look | Signature | Card |
|---|---|---|---|---|---|
| Marksman | Fen Hydra-Spawn | EN23-3 | a six-headed serpent with orange frills, coiled in bog water | Acid Backwash: draw the leap's wake across its own marked acid pool (PROPOSAL, card sets it) | `boss-cards/LA3-blighted-mire.md` |
| Breaker | Drowned Colossus (WN) | to be drawn | a sunken, weed-hung statue of an armoured knight, crusted with barnacles | Bellside Sinkhole: catch the bell on the marked lip and the smash recovery turns open (PROPOSAL, card sets it) | `boss-cards/LA3-blighted-mire.md` |
| Bombardier | Marsh-Gas Ferryman (WN) | to be drawn | a tall hooded ferryman with a punt-pole and a back-rack of glass jars full of glowing green marsh gas | False Moorings: bait the first of a linked pair of gas pockets so its vent kicks his jar rack open (PROPOSAL, card sets it) | `boss-cards/LA3-blighted-mire.md` |
| Skylord | Bloodfen Mosquito Queen (WN) | to be drawn | a brood-crowned queen mosquito (`2.40 L` wingspan, `1.60 L` torso) with tattered pale-grey wings, spiked thorax crest, lance-straight proboscis and swollen plum-black abdomen (zero danger crimson) | Feeding Reach: stay beyond her tasting rim through the needle pulse and she spends her blood and droops open (PROPOSAL, card sets it) | `boss-cards/LA3-blighted-mire.md` |
| Warlord | Drowned Bell-Captain (WN) | to be drawn | a drowned soldier captain in a rusted open helm, weed for hair | Empty-Bank Clapper: hit the far clapper to cancel the second move of his guards (PROPOSAL, card sets it) | `boss-cards/LA3-blighted-mire.md` |
| Runner | Toadback Smuggler (WN) | to be drawn | a hunched leech-skinned smuggler riding a huge warty toad, a sodden strongbox strapped on behind | Committed Landing: take the inside angle of its marked landing to reach the strongbox (PROPOSAL, card sets it) | `boss-cards/LA3-blighted-mire.md` |

Giants: Giant Bog Drowned, Giant Marsh Leech, Giant Mire Troll (the Mire has no Charger). All to be drawn.

Kit overrides the card lists: Fen Hydra-Spawn M3 retreat 4 L with a visible submerge (`hydra.fallback.retreat_L` = 4.0); M4 as two volleys from its six heads, 4 then 6 lines 0.2 s apart, with the gap fixed (LR471 (4); `hydra.wall.first_globs`, `hydra.wall.second_globs`, `hydra.wall.second_volley_s`).

### 4.4 Scorched Wastes (land 4)

Theme: sun, sand and old stone. Arena wall: a whirling wall of sand. Helpers: Sand Skitterer (Swarmer), Jackal Raider (Pack Flanker), Sandstone Golem (Heavy), Desert Roc-Chick (Flier).

| Role | Name | Picture | Look | Signature | Card |
|---|---|---|---|---|---|
| Breaker | Giant Dune Scorpion | EN24-3 | a giant stone-plated scorpion with a small ruined tower on its back and a dripping red stinger | Venom Spray: ride into a wedge between eight venom lines while the stinger is pinned (PROPOSAL, card sets it) | `boss-cards/LA4-scorched-wastes.md` |
| Marksman | Jackal Sun-Archer (WN) | to be drawn | a lean jackal-headed archer in gilt scale and a sun-faded blue sash | Sun-Mirror Flank: ride round a lit mirror into the Archer's shaded side to cancel the shot (PROPOSAL, card sets it) | `boss-cards/LA4-scorched-wastes.md` |
| Bombardier | Cinder Dung-Roller (WN) | to be drawn | a beetle the size of a cart, black carapace with glowing seams | Chain Blast: herd a Sand Skitterer under it so its own blast flips it over (PROPOSAL, card sets it) | `boss-cards/LA4-scorched-wastes.md` |
| Skylord | Great Roc (WN) | to be drawn | a vast sand-coloured roc with bronze talon caps, a ragged crest | Buck the Downdraft: after its Eyrie Cry ring, ride straight up the harmless gust of its takeoff to close range, so the downstroke fails and it stalls on the sand, open (PROPOSAL, rewritten under LR73, card sets it) | `boss-cards/LA4-scorched-wastes.md` |
| Warlord | Sand-Khan of the Jackals (WN) | to be drawn | a tall jackal-headed chieftain in a lion-skin mantle, a sun-disc standard on a spear, a khopesh | Outrider Fork: kill one tethered Outrider in time to snap the fork and open the Khan (PROPOSAL, card sets it) | `boss-cards/LA4-scorched-wastes.md` |
| Runner | Gold-Thief on a Sand Strider (WN) | to be drawn | a wiry masked desert thief riding a long-legged racing lizard, saddlebags bursting with gold | Sand-Plunge Collapse: ride onto its digging swirl to collapse the pit (PROPOSAL, card sets it) | `boss-cards/LA4-scorched-wastes.md` |

Giants: Giant Sand Skitterer, Giant Jackal Raider, Giant Sandstone Golem. Exception, PROPOSAL: the Wastes has a Charger (Dune Scorpion), but its boss is already named Giant Dune Scorpion and drawn as its own design; a giant regular of the same name would confuse the player and the Codex. So the third giant is the Heavy. All three to be drawn.

Kit overrides the card lists: Jackal Sun-Archer M2 third shot reflects off a mirror; Sand-Khan W1 tell 1.6 s (longer than the kit, `sandkhan.fork_trail_s`); Gold-Thief R4 swings its towed chest-sledge; Great Roc S2 drum rolls 3 L after landing; Cinder Dung-Roller self-blast opening 2.0 s (`dungroller.overturn_open_s`).

### 4.5 Frostpeak Pass (land 5)

Theme: ice, wind and frozen dead. Arena wall: jagged ice shards. Helpers: Frost Draugr (Swarmer), Snow Stalker (Pack Flanker), Icebound Huskarl (Heavy), Crag Wyvern (Flier), Rime Javelineer (Skirmisher).

| Role | Name | Picture | Look | Signature | Card |
|---|---|---|---|---|---|
| Warlord | Mammoth Bull | EN25-3 | a woolly war mammoth in iron-studded harness, a wooden war platform on its back with two large blue frost-sigil banners and a small frost-sigil pennant hanging at the left | Platform Crew: strike the flank behind the hind legs to rattle the platform and silence the crew (PROPOSAL, card sets it) | `boss-cards/LA5-frostpeak-pass.md` |
| Breaker | Avalanche Ettin (WN) | to be drawn | a two-headed frost giant in frozen furs, one head bearded and one bald and blind | Two-Head Quarrel: hold the blind head's marked flank for 1.5 s and the two heads fight over the club, open (PROPOSAL, card sets it) | `boss-cards/LA5-frostpeak-pass.md` |
| Marksman | Frostbow Draugr (WN) | to be drawn | a frozen dead jarl in rimed mail, a longbow of black ice, a quiver of blue-white arrows | Wall-Shatter Ricochet: make its shot hit the ice wall beside it so the shard strikes its bow arm (PROPOSAL, card sets it) | `boss-cards/LA5-frostpeak-pass.md` |
| Bombardier | Icebound Mortarman (WN) | to be drawn | a broad frost-giant thrall with a stone mortar strapped to his back | Ice-Spike Box-In: stay close through the lobs so all three spike clusters hem his mortar in, open (PROPOSAL, card sets it) | `boss-cards/LA5-frostpeak-pass.md` |
| Skylord | Crag Wyvern Matriarch (WN) | to be drawn | a dark slate-indigo wyvern matriarch (`2.40 L` wingspan, `1.60 L` body) with twin-horn ice crown, glowing pale-blue throat sac, deep bronze-amber inner wing membranes and spiked tail-mace | Interruptible Frost Breath: ride behind her folded wings during the inhale to break the breath (PROPOSAL, card sets it) | `boss-cards/LA5-frostpeak-pass.md` |
| Runner | Draugr Sled-Robber (WN) | to be drawn | a frozen dead raider on a sled heaped with plunder, pulled by two Snow Stalkers in traces | Cut Loose: break half its health before the bar runs low and the sled slows to Walk (PROPOSAL, card sets it) | `boss-cards/LA5-frostpeak-pass.md` |

Giants: Giant Frost Draugr, Giant Snow Stalker, Giant Glacial Ram. All to be drawn.

Kit overrides the card lists: Crag Wyvern Matriarch S3 is a 90 degree, 3.0 L Frost Breath Cone with a 1.0 s tell (`matriarch.s3_tell_s` = 1.0, longer than the kit) in place of the shriek band.

### 4.6 Ashen Citadel (land 6)

Theme: iron, basalt, fire. Arena wall: a fence of iron spikes with embers. Helpers: Ash Thrall (Swarmer), Hellhound (Pack Flanker), Obsidian Knight (Heavy), Ash Drake (Flier).

| Role | Name | Picture | Look | Signature | Card |
|---|---|---|---|---|---|
| Bombardier | Twin Forge-Wardens | EN26-3 | two hulking iron wardens with furnace grilles in their chests; one with a molten forge hammer | Crossfire: lead one warden into the other's shells to stun it open (PROPOSAL, card sets it) | `boss-cards/LA6-ashen-citadel.md` |
| Breaker | Basalt Behemoth (WN) | to be drawn | a `1.70x1.85 L` chained golem of calcified ash-pale basalt (`2.10 L` column span) with bright amber-gold molten cracks | Cracked Step Plates: ride onto a cooled step plate before the smash to break its armour and open it (PROPOSAL, card sets it) | `boss-cards/LA6-ashen-citadel.md` |
| Marksman | Ruin Arbalester (WN) | to be drawn | a `1.45x1.75 L` knight in brushed ash-steel plate and bleached cinder surcoat carrying a `2.05 L` iron arbalest with an amber-lit bolt-box | Slag-Fused Groove: dodge each Cinder Bead bolt with a tight sidestep and stay inside the first shot's bearing, so all three shots go down one bearing and the uncooled groove fuses shut, open (PROPOSAL, rewritten under LR73, card sets it) | `boss-cards/LA6-ashen-citadel.md` |
| Skylord | Ember Wyrm (WN) | to be drawn | a `1.60 L` ash-bone and pale-cinder wyrm (`2.40 L` wingspan) with bright amber-lit wing membranes and a pale iron collar | Shatter the Hot Slab: break the glowing slab with three hits to bring the Wyrm down open (PROPOSAL, card sets it) | `boss-cards/LA6-ashen-citadel.md` |
| Warlord | Marshal of Ruin (WN) | to be drawn | a `1.45x1.75 L` knight-marshal in fluted ash-steel plate with a `2.45 L` burning iron Citadel banner (eight-rayed star with plain rays, no arrowheads) and a `1.95 L` greatsword | Empty the Banner: lead his guards out of his banner's aura, keeping at least two alive, so the banner sputters out (PROPOSAL, rewritten under LR73, card sets it) | `boss-cards/LA6-ashen-citadel.md` |
| Runner | Ashen Tithe-Rider (WN) | to be drawn | a `1.95x1.70 L` collector in pale ash-parchment mantle with bright brass chests and molten-gold cauldron riding an ash-spined Hellhound | Molten Trail and Greed Turn: scoop the cooled coins in time and he turns greedy and skids open (PROPOSAL, card sets it) | `boss-cards/LA6-ashen-citadel.md` |

Giants: Giant Ash Thrall, Giant Hellhound, Giant Iron Juggernaut. All to be drawn.

Kit overrides the card lists: Ashen Tithe-Rider R1 patches last 3.0 s (`tithe_rider.r1_patch_life_s` = 3.0); the rest are in the card.

### 4.7 Gloaming Glade (land 7)

Theme (spine): a fae court turned cruel, beautiful and wrong; glamour and trickery (false copies, fairy rings, charm). Look of the land (LA7, MEASURED from the picture): teal-green moss, silver-barked roots, bluebells, glowing toadstools, spiral-carved standing stones, a vine arch, a lily pool. Arena wall: a fairy ring of glowing toadstools and bluebells. Helpers (roster part): Redcap Cutthroat (Swarmer), Gloam Hound (Pack Flanker), Blackthorn Knight (Heavy), Will-o'-Wisp (Skirmisher), Cap-Blight Toadstool (Sapper), Gorget Moth (Flier), Ring-Weaver (Summoner), Gilded Hob (Plunderer).

Rule for every trick in this land: a false copy never shows a danger mark, never hurts, has a flickering pale edge and casts no shadow. The mark is always the truth. So the land tricks the eye but never cheats the rider.

| Role | Name | Picture | Look | Signature | Card |
|---|---|---|---|---|---|
| Breaker | Briar Boggart (WN) | to be drawn | a huge hunched fae brute with mossy bark hide and long ears torn ragged | Standing Stone: bait the smash so its stone falls between you and the Boggart, then shelter behind it from the Quake (PROPOSAL, card sets it) | `boss-cards/LA7-gloaming-glade.md` |
| Marksman | Lantern Courtier (WN) | to be drawn | a tall fae noble in a moth-wing gown and a porcelain half-mask | Follow Her Through: when she slips away through an arch, follow her through it instead of riding round (PROPOSAL, card sets it) | `boss-cards/LA7-gloaming-glade.md` |
| Bombardier | Spore Duchess (WN) | to be drawn | a towering dowager whose skirts are mushroom gills, her head crowned by a split ochre toadstool cap | Trample the Buds: ride back over the buds in the rings you just left before they grow into Sappers (PROPOSAL, card sets it) | `boss-cards/LA7-gloaming-glade.md` |
| Skylord | Death's-Head Moth (WN) | to be drawn | a moth with a wingspan wider than a cart, velvety charcoal wings with cream skull markings and pale gold eye-spots | Lost in the Dust: wait inside the dust cloud while the Moth is at the wall, so it loses you (PROPOSAL, card sets it) | `boss-cards/LA7-gloaming-glade.md` |
| Warlord | Hollow Herald (WN) | to be drawn | a stilt-tall fae herald in a plum-black tabard, a face like carved bone | Between the Stilts: reach the Herald when it plants its stilts and ride straight under it (PROPOSAL, card sets it) | `boss-cards/LA7-gloaming-glade.md` |
| Runner | Hob Horse-Thief (WN) | to be drawn | a wiry silver-haired fae imp in a tarnished gold waistcoat and iron shoes | Pin the Shadow: chase it after Pin Flick and cover the head of its stretched shadow, so the horse stops dead and the Hob tugs at it, open (PROPOSAL, rewritten under LR73, card sets it) | `boss-cards/LA7-gloaming-glade.md` |

Giants: Giant Redcap Cutthroat, Giant Gloam Hound, Giant Blackthorn Knight (the Glade's roster has no Charger). All to be drawn.

Kit overrides the card lists: rests from `boss_rest_by_land_s` (0.586 s, lead ruling LR64); Lantern Courtier M2 lines drawn as arcs, M3 retreat through the vine arches; Death's-Head Moth drops no lasting block (block life 0). Tells are never shorter.

### 4.8 Highdawn Terrace (land 8)

Theme (spine): a heavenly host that has stood guard too long; marble and gold, living statues, winged sentinels, halo and sun-disc constructs, choirs; order, formation and precise geometric attacks. Look of the land (LA8, MEASURED from the picture): blue-grey marble with thin gold inlay of circles and four-pointed stars, white colonnades, gold-leaved birches, azure pools, balustrades over cloud. Arena wall: the gold floor inlay lifting into a ring of thin light. Helpers (roster part): Marble Acolyte (Swarmer), Brazen Eye-Wheel (Pack Flanker), Marble Praetor (Heavy), Choir Cantor (Skirmisher), Votive Censer (Sapper), Dawn Lancer (Charger), Winged Sentinel (Flier), Standard of Dawn (War Banner), Gate Prelate (Summoner).

Rule for this land: its attacks follow the floor's own geometry (the four compass points, circles, straight files), so a rider who learns the pattern can see the answer on the ground.

| Role | Name | Picture | Look | Signature | Card |
|---|---|---|---|---|---|
| Breaker | Gold-Seam Titan (WN) | to be drawn | a giant marble statue of a faceless warrior, gold seams in its cracks | Loose Drum: push the fallen drum along its compass line into the Titan to stagger it open (PROPOSAL, card sets it) | `boss-cards/LA8-dawnreach-terrace.md` |
| Marksman | Arbiter of Rays (WN) | to be drawn | a tall dark-bronze sentinel in navy vestments with a sun-disc halo of notched blades | Fixed Angles: stay between its compass bearings so it must sidestep twice and jams its halo (PROPOSAL, card sets it) | `boss-cards/LA8-dawnreach-terrace.md` |
| Bombardier | Smoke-Chain Bearer (WN) | to be drawn | a towering hooded prelate in midnight blue swinging a great chained censer of blackened bronze with a blazing core | Snag the Chain: cross the censer chain while the haul-back fills to yank him to his knees (PROPOSAL, card sets it) | `boss-cards/LA8-dawnreach-terrace.md` |
| Skylord | Seraph of the Long Watch (WN) | to be drawn | a faceless winged construct of dark bronze with six iron-feathered wings and a blindfold halo | Keep the Head: stand by its fallen head so it cannot lift it back and hovers open (PROPOSAL, card sets it) | `boss-cards/LA8-dawnreach-terrace.md` |
| Warlord | Hierarch of the Host (WN) | to be drawn | a robed figure in navy and gold under a towering sun-standard topped by a three-ring astrolabe | Break the Square: come in through the open side of the guard square to break it and open the Hierarch (PROPOSAL, card sets it) | `boss-cards/LA8-dawnreach-terrace.md` |
| Runner | Treasury Chariot (WN) | to be drawn | a gilded chariot drawn by a winged marble horse, a faceless statue driver | Rails: herd it onto the tight inner rail, where it tips up on one wheel, open (PROPOSAL, card sets it) | `boss-cards/LA8-dawnreach-terrace.md` |

Giants: Giant Marble Acolyte, Giant Brazen Eye-Wheel, Giant Dawn Lancer. All to be drawn.

Kit overrides the card lists: rests from `boss_rest_by_land_s` (0.55 s, lead ruling LR64); Titan B3 has four 40 degree gaps on the compass points (swapped for B1 when LR29 finds none in reach); Arbiter M1 is five lines 45 degrees apart over 180 degrees and M2 aims on the nearest compass bearing; Smoke-Chain Bearer Bo2 hauls the censer back and Bo3 sits on the compass; Seraph S1 and S4 run on the next clockwise diameters; Treasury Chariot R4 swings chest light. Tells are never shorter.

### 4.9 Every signature in six words (lead ruling LR51)

One table so a repeat shows (LR51, LR73): no two rows can be told in one sentence. A signature is judged by what the rider does to earn the opening. The test (LR73): two signatures are the same when the rider does the same thing, with the same kind of object, against the same kind of attack. A counter the whole role has is the kit's and is not a signature: the Breaker's Wall Stun, the Bombardier's self-blast. Where two share an idea, the body met first keeps it and the later card is rewritten. The gist is Project Planner's short reading of each card (PROPOSAL); the card holds the rule.

| Land | Boss | Signature | The rider's play | Status |
|---|---|---|---|---|
| 1 | Siege-Breaker Ogre | Wrong Foot | close pass, it spins and trips | Keeps (rewritten under LR51) |
| 1 | Brigand Quarrelmaster | Crank Wind | dash in past the fan, jam the crank | Keeps (reworded under LR471 (3) point 5) |
| 1 | Powder-Badger | Hold Still | stop dead, it loses your sound | Keeps (rewritten under LR51) |
| 1 | Battlement Gargoyle | Stone on Stone | bait the dive into its block | Keeps (LR51, LR73) |
| 1 | Skull-Banner Warchief | Strike the Standard | hit the banner, not the guards | Keeps |
| 1 | Fox Plunder-Rider | Head Off | cut the chord to its trail | Keeps |
| 2 | Hollow Sentinel | Crossed Graft | recross a seam to braid roots | Keeps (rewritten under LR51) |
| 2 | Briar Huntmistress | Thorn Stakes | bait a burst across the tether | Keeps |
| 2 | Rotcap Sporemother | Backdraft Bloom | roll her puffball through a cloud | Keeps |
| 2 | Hollowmoon Owl | Bare-Wing Volley | tag the stripped wing after quills | Keeps |
| 2 | Wolfmother Thane | Broken Hunt Count | hit her hand before wolf two | Keeps |
| 2 | Reliquary Hart | Bramble Cutoff | ride level, strike the chest hinge | Keeps |
| 3 | Drowned Colossus | Bellside Sinkhole | reach the bell-side lip after smash | Keeps |
| 3 | Fen Hydra-Spawn | Acid Backwash | steer its retreat wake through acid | Keeps |
| 3 | Marsh-Gas Ferryman | False Moorings | bait one linked pocket, the vent kicks | Keeps |
| 3 | Bloodfen Mosquito Queen | Feeding Reach | outrange the needle through its pulse | Keeps (rewritten under LR51; kept by LR73) |
| 3 | Drowned Bell-Captain | Empty-Bank Clapper | take the empty bank, hit clapper | Keeps |
| 3 | Toadback Smuggler | Committed Landing | meet its landing on the inside | Keeps |
| 4 | Giant Dune Scorpion | Venom Spray | ride into a wedge by its flank | Keeps |
| 4 | Jackal Sun-Archer | Sun-Mirror Flank | round the lit mirror into shade | Keeps |
| 4 | Cinder Dung-Roller | Chain Blast | herd a Skitterer under its blast | Keeps (LR73: works through a different third body) |
| 4 | Great Roc | Buck the Downdraft | charge straight up its takeoff gust | Keeps (rewritten under LR73; Wall-Plume was the Gargoyle's crash, Rolling Drum Wake the Smoke-Chain Bearer's lane crossing, Pace the Shadow the Moth's hiding and the Horse-Thief's shadow) |
| 4 | Sand-Khan of the Jackals | Outrider Fork | kill one Outrider inside the fork | Keeps |
| 4 | Gold-Thief on a Sand Strider | Sand-Plunge Collapse | spur onto its swirl as it digs | Keeps |
| 5 | Avalanche Ettin | Two-Head Quarrel | hold the blind head's flank 1.5 s | Keeps (rewritten under LR51) |
| 5 | Frostbow Draugr | Wall-Shatter Ricochet | make its shot hit the wall beside it | Keeps (LR73) |
| 5 | Icebound Mortarman | Ice-Spike Box-In | dodge close so spikes hem him | Keeps (rewritten under LR51 and LR73) |
| 5 | Crag Wyvern Matriarch | Interruptible Frost Breath | ride behind her during the inhale | Keeps |
| 5 | Mammoth Bull | Platform Crew | cut behind the hind legs, rattle | Keeps |
| 5 | Draugr Sled-Robber | Cut Loose | break half its health early | Keeps |
| 6 | Basalt Behemoth | Cracked Step Plates | make the smash break the plate | Keeps (LR73: an area strike baited onto a place in the floor) |
| 6 | Ruin Arbalester | Slag-Fused Groove | dodge tight, stack three shots one bearing | Keeps (rewritten under LR73; Burst Bolts was its own shot off a prop, as the Frostbow, and Starve the Bolt-Box steered his retreat off a floor place, as the Chariot's Rails) |
| 6 | Twin Forge-Wardens | Crossfire | lead one warden into other's shells | Keeps (LR51) |
| 6 | Ember Wyrm | Shatter the Hot Slab | break the slab, Wyrm drops open | Keeps |
| 6 | Marshal of Ruin | Empty the Banner | lure guards out of his aura | Keeps (rewritten under LR73; Banner-Linked Rifts was killing called guards in time, as the Sand-Khan) |
| 6 | Ashen Tithe-Rider | Molten Trail and Greed Turn | scoop the cooled coins in time | Keeps (LR73) |
| 7 | Briar Boggart | Standing Stone | shelter behind its fallen stone | Keeps |
| 7 | Lantern Courtier | Follow Her Through | follow her through the arch | Keeps |
| 7 | Spore Duchess | Trample the Buds | ride back over the buds | Keeps |
| 7 | Death's-Head Moth | Lost in the Dust | wait in the cloud, unseen | Keeps |
| 7 | Hollow Herald | Between the Stilts | ride under it as it plants | Keeps |
| 7 | Hob Horse-Thief | Pin the Shadow | chase down, cover its shadow's head | Keeps (rewritten under LR73; Greedy Hands needed coins left lying, and Let It Gloat rewarded falling back, as Feeding Reach) |
| 8 | Gold-Seam Titan | Loose Drum | push the drum into it | Keeps (LR73: the rider moves the prop himself) |
| 8 | Arbiter of Rays | Fixed Angles | stay between bearings, it sidesteps | Keeps |
| 8 | Smoke-Chain Bearer | Snag the Chain | cross the chain during refill | Keeps |
| 8 | Seraph of the Long Watch | Keep the Head | stand by its fallen head | Keeps |
| 8 | Hierarch of the Host | Break the Square | enter by the open side | Keeps |
| 8 | Treasury Chariot | Rails | herd it onto the inner rail | Keeps |

Giants have no signature of their own. Each uses its role's shared giant move (G1 to G4, section 3), with its land's body and its own poses. Lead ruling LR74 settles it: a giant is a regular made large, uses the shared giant moves, and has no signature. The giant card format in `BOSS-CARD-FORMAT.md` has no signature line, which matches.

Lords (from `ENEMIES-lords.md`, their signature cards; the lord cards hold the current detail):

| Land | Lord | Signature card | The rider's play |
|---|---|---|---|
| 1 | Castellan Vane | V4 Last Gate | cross, wait for skid, hit flank |
| 2 | The Horned Warden | W6 Crown in the Oak | take the widening notch of its root fork to the shorn shoulder |
| 3 | The Drowned Baron | B5 The Toll Returns | hold the dry notch between both wake beats |
| 4 | Pharaoh of Dust | D7 Pillars of the Last Door | hold the intersection, cross in the pause (pivot 90 degrees) |
| 5 | The Winter Sovereign | F7 Crown of Rime | ride the wedge into staff brace |
| 6 | The Ashen Monarch | A7 Last Draught | ride the bend between two funnel mouths to the dry hub |
| 7 | The Gloaming Queen | G8 Last Court | trust the true mark's clear seam |
| 8 | The Dawn Archon | R6 First Light | step gap to gap in order |

No lord's play repeats a boss's play above. The lords' cards are a dodge followed by a punish, not a counter that earns an opening, so they are a different kind of signature.

## 5. Which boss stands on which level

Decision records: D21.

Lead ruling LR88: the boss that ends level 1 and level 2 gets more health, by one named setting in `BALANCE.md`, so that it lives 25 s or more. This file states no kill times or health for those bosses; `BALANCE.md` owns both.

Lead ruling LR31: land 1 keeps the teaching order below; lands 2 to 8 each get their own order. The times are the spine's: levels 1 and 2 have bosses at 5:00 and 10:00, levels 3 to 9 at 3:30, 7:00 and 10:00, level 10 at 5:00 and 10:00 with the lord at 15:00. Levels 1 to 9 run 10 minutes, level 10 runs 15.

Rules every land's order keeps (LR31), checked by a script over all eight orders (MEASURED): the same counts per role as land 1; a Runner never last in a level; the first fight of a land a giant; no role in two fights running, the level 9 to level 10 seam included (two giants in a row count as one role); stronger forms only from level 5; each role met in its plain form before its stronger form; giants only on levels 1 to 4. The land's hardest fights sit on levels 8 to 10: on lands 2 to 8 every fight there is a stronger form (8 of 8).

### Order for Borderland Keep (land 1)

The Keep keeps the teaching order of `bosses.md`, Part 3, written by role. A plus sign marks the stronger form (Dread). Giant S, Giant F and Giant C are the land's Giant Swarmer, Giant Pack Flanker and its third giant (Charger, or Heavy where it has none). Elite times are the spine's and are listed for reference; the elites themselves are the roster part's.

| Level | Length | First boss | Second boss | Last boss | Elites | What it teaches |
|---|---|---|---|---|---|---|
| 1 | 10 min | 5:00 Giant S | | 10:00 Breaker | 1:30, 3:00, 6:15, 7:30, 8:45 | Bosses exist and must be killed; leave a lane |
| 2 | 10 min | 5:00 Giant F | | 10:00 Marksman | as level 1 (two-boss times) | Lines show before shots |
| 3 | 10 min | 3:30 Breaker | 7:00 Runner | 10:00 Bombardier | 1:30, 2:45, 5:00, 6:15, 8:30 | Chase on horseback; leave circles |
| 4 | 10 min | 3:30 Marksman | 7:00 Giant C | 10:00 Skylord | as level 3 | Attacks from above |
| 5 | 10 min | 3:30 Bombardier | 7:00 Skylord | 10:00 Breaker+ | as level 3 | The first stronger form |
| 6 | 10 min | 3:30 Runner | 7:00 Marksman+ | 10:00 Warlord | as level 3 | Reach a boss through its guards; the tougher regular tier starts |
| 7 | 10 min | 3:30 Skylord+ | 7:00 Runner+ | 10:00 Bombardier+ | as level 3 | Stronger forms only |
| 8 | 10 min | 3:30 Warlord | 7:00 Breaker+ | 10:00 Marksman+ | as level 3 | Mixed pressure |
| 9 | 10 min | 3:30 Bombardier+ | 7:00 Skylord+ | 10:00 Warlord+ | as level 3 | The last test before the lord |
| 10 | 15 min | 5:00 Warlord+ | 10:00 Breaker+ | 15:00 the lord | 2:00, 4:00, 7:30, 12:00, 13:30 | The lord |

The Keep's own order has the Warlord at the end of level 9 and the start of level 10; LR31 keeps it, as the seam rule is for lands 2 to 8. The lessons in the last column are the Keep's; later lands meet them in their own order.

### Order for Blackwood Weald (land 2)

| Level | Clock time | Body | Role |
|---|---|---|---|
| 1 | 5:00 | Giant Dire Wolf | Giant Pack Flanker |
| 1 | 10:00 | Briar Huntmistress | Marksman |
| 2 | 5:00 | Giant Briar Thrall | Giant Swarmer |
| 2 | 10:00 | Hollow Sentinel | Breaker |
| 3 | 3:30 | Reliquary Hart | Runner |
| 3 | 7:00 | Wolfmother Thane | Warlord |
| 3 | 10:00 | Rotcap Sporemother | Bombardier |
| 4 | 3:30 | Giant Barkskin Treant | Giant Heavy |
| 4 | 7:00 | Hollowmoon Owl | Skylord |
| 4 | 10:00 | Briar Huntmistress | Marksman |
| 5 | 3:30 | Rotcap Sporemother | Bombardier |
| 5 | 7:00 | Reliquary Hart | Runner |
| 5 | 10:00 | Dread Hollow Sentinel | Breaker, stronger form |
| 6 | 3:30 | Wolfmother Thane | Warlord |
| 6 | 7:00 | Hollowmoon Owl | Skylord |
| 6 | 10:00 | Dread Briar Huntmistress | Marksman, stronger form |
| 7 | 3:30 | Hollow Sentinel | Breaker |
| 7 | 7:00 | Dread Reliquary Hart | Runner, stronger form |
| 7 | 10:00 | Dread Hollowmoon Owl | Skylord, stronger form |
| 8 | 3:30 | Dread Briar Huntmistress | Marksman, stronger form |
| 8 | 7:00 | Dread Rotcap Sporemother | Bombardier, stronger form |
| 8 | 10:00 | Dread Wolfmother Thane | Warlord, stronger form |
| 9 | 3:30 | Dread Hollow Sentinel | Breaker, stronger form |
| 9 | 7:00 | Dread Hollowmoon Owl | Skylord, stronger form |
| 9 | 10:00 | Dread Rotcap Sporemother | Bombardier, stronger form |
| 10 | 5:00 | Dread Wolfmother Thane | Warlord, stronger form |
| 10 | 10:00 | Dread Hollow Sentinel | Breaker, stronger form |
| 10 | 15:00 | the land's lord (`ENEMIES-lords.md`) | Lord |

Why this order: The Weald is a hunting land, so it opens on the Giant Dire Wolf and the Huntmistress (flank and lines first), brings the Wolfmother Thane in on level 3 because her pack is the land's theme, and puts all eight of the fights on levels 8 to 10 in their Dread forms.

### Order for Blighted Mire (land 3)

| Level | Clock time | Body | Role |
|---|---|---|---|
| 1 | 5:00 | Giant Bog Drowned | Giant Swarmer |
| 1 | 10:00 | Marsh-Gas Ferryman | Bombardier |
| 2 | 5:00 | Giant Marsh Leech | Giant Pack Flanker |
| 2 | 10:00 | Bloodfen Mosquito Queen | Skylord |
| 3 | 3:30 | Fen Hydra-Spawn | Marksman |
| 3 | 7:00 | Toadback Smuggler | Runner |
| 3 | 10:00 | Drowned Colossus | Breaker |
| 4 | 3:30 | Giant Mire Troll | Giant Heavy |
| 4 | 7:00 | Drowned Bell-Captain | Warlord |
| 4 | 10:00 | Marsh-Gas Ferryman | Bombardier |
| 5 | 3:30 | Drowned Colossus | Breaker |
| 5 | 7:00 | Toadback Smuggler | Runner |
| 5 | 10:00 | Dread Bloodfen Mosquito Queen | Skylord, stronger form |
| 6 | 3:30 | Fen Hydra-Spawn | Marksman |
| 6 | 7:00 | Drowned Bell-Captain | Warlord |
| 6 | 10:00 | Dread Marsh-Gas Ferryman | Bombardier, stronger form |
| 7 | 3:30 | Bloodfen Mosquito Queen | Skylord |
| 7 | 7:00 | Dread Toadback Smuggler | Runner, stronger form |
| 7 | 10:00 | Dread Drowned Colossus | Breaker, stronger form |
| 8 | 3:30 | Dread Drowned Bell-Captain | Warlord, stronger form |
| 8 | 7:00 | Dread Fen Hydra-Spawn | Marksman, stronger form |
| 8 | 10:00 | Dread Drowned Colossus | Breaker, stronger form |
| 9 | 3:30 | Dread Marsh-Gas Ferryman | Bombardier, stronger form |
| 9 | 7:00 | Dread Bloodfen Mosquito Queen | Skylord, stronger form |
| 9 | 10:00 | Dread Fen Hydra-Spawn | Marksman, stronger form |
| 10 | 5:00 | Dread Drowned Colossus | Breaker, stronger form |
| 10 | 10:00 | Dread Drowned Bell-Captain | Warlord, stronger form |
| 10 | 15:00 | the land's lord (`ENEMIES-lords.md`) | Lord |

Why this order: The Mire is slow and drowning, so it opens on the shambling Giant Bog Drowned and the gas-boat Ferryman (leave circles first), saves the Hydra's Dread volleys for level 8 and later, and gives the two Runner chases to levels 3 and 5, where the mud's hops are still new.

### Order for Scorched Wastes (land 4)

| Level | Clock time | Body | Role |
|---|---|---|---|
| 1 | 5:00 | Giant Jackal Raider | Giant Pack Flanker |
| 1 | 10:00 | Giant Dune Scorpion | Breaker |
| 2 | 5:00 | Gold-Thief on a Sand Strider | Runner |
| 2 | 10:00 | Giant Sand Skitterer | Giant Swarmer |
| 3 | 3:30 | Jackal Sun-Archer | Marksman |
| 3 | 7:00 | Cinder Dung-Roller | Bombardier |
| 3 | 10:00 | Great Roc | Skylord |
| 4 | 3:30 | Giant Sandstone Golem | Giant Heavy |
| 4 | 7:00 | Sand-Khan of the Jackals | Warlord |
| 4 | 10:00 | Giant Dune Scorpion | Breaker |
| 5 | 3:30 | Gold-Thief on a Sand Strider | Runner |
| 5 | 7:00 | Jackal Sun-Archer | Marksman |
| 5 | 10:00 | Great Roc | Skylord |
| 6 | 3:30 | Cinder Dung-Roller | Bombardier |
| 6 | 7:00 | Sand-Khan of the Jackals | Warlord |
| 6 | 10:00 | Dread Giant Dune Scorpion | Breaker, stronger form |
| 7 | 3:30 | Dread Great Roc | Skylord, stronger form |
| 7 | 7:00 | Dread Gold-Thief on a Sand Strider | Runner, stronger form |
| 7 | 10:00 | Dread Jackal Sun-Archer | Marksman, stronger form |
| 8 | 3:30 | Dread Giant Dune Scorpion | Breaker, stronger form |
| 8 | 7:00 | Dread Sand-Khan of the Jackals | Warlord, stronger form |
| 8 | 10:00 | Dread Cinder Dung-Roller | Bombardier, stronger form |
| 9 | 3:30 | Dread Great Roc | Skylord, stronger form |
| 9 | 7:00 | Dread Jackal Sun-Archer | Marksman, stronger form |
| 9 | 10:00 | Dread Sand-Khan of the Jackals | Warlord, stronger form |
| 10 | 5:00 | Dread Cinder Dung-Roller | Bombardier, stronger form |
| 10 | 10:00 | Dread Giant Dune Scorpion | Breaker, stronger form |
| 10 | 15:00 | the land's lord (`ENEMIES-lords.md`) | Lord |

Why this order: The Wastes are a land of raiders and thieves, so the Dune Scorpion's charge comes first after the Giant Jackal Raider, the Gold-Thief runs early on level 2 and again on levels 5 and 7, and level 10 ends on the Dread Scorpion before the lord.

### Order for Frostpeak Pass (land 5)

| Level | Clock time | Body | Role |
|---|---|---|---|
| 1 | 5:00 | Giant Frost Draugr | Giant Swarmer |
| 1 | 10:00 | Frostbow Draugr | Marksman |
| 2 | 5:00 | Giant Snow Stalker | Giant Pack Flanker |
| 2 | 10:00 | Mammoth Bull | Warlord |
| 3 | 3:30 | Avalanche Ettin | Breaker |
| 3 | 7:00 | Draugr Sled-Robber | Runner |
| 3 | 10:00 | Icebound Mortarman | Bombardier |
| 4 | 3:30 | Giant Glacial Ram | Giant Charger |
| 4 | 7:00 | Crag Wyvern Matriarch | Skylord |
| 4 | 10:00 | Frostbow Draugr | Marksman |
| 5 | 3:30 | Mammoth Bull | Warlord |
| 5 | 7:00 | Draugr Sled-Robber | Runner |
| 5 | 10:00 | Avalanche Ettin | Breaker |
| 6 | 3:30 | Icebound Mortarman | Bombardier |
| 6 | 7:00 | Crag Wyvern Matriarch | Skylord |
| 6 | 10:00 | Dread Avalanche Ettin | Breaker, stronger form |
| 7 | 3:30 | Dread Frostbow Draugr | Marksman, stronger form |
| 7 | 7:00 | Dread Draugr Sled-Robber | Runner, stronger form |
| 7 | 10:00 | Dread Mammoth Bull | Warlord, stronger form |
| 8 | 3:30 | Dread Icebound Mortarman | Bombardier, stronger form |
| 8 | 7:00 | Dread Avalanche Ettin | Breaker, stronger form |
| 8 | 10:00 | Dread Crag Wyvern Matriarch | Skylord, stronger form |
| 9 | 3:30 | Dread Mammoth Bull | Warlord, stronger form |
| 9 | 7:00 | Dread Frostbow Draugr | Marksman, stronger form |
| 9 | 10:00 | Dread Icebound Mortarman | Bombardier, stronger form |
| 10 | 5:00 | Dread Crag Wyvern Matriarch | Skylord, stronger form |
| 10 | 10:00 | Dread Avalanche Ettin | Breaker, stronger form |
| 10 | 15:00 | the land's lord (`ENEMIES-lords.md`) | Lord |

Why this order: Frostpeak is a land of the frozen dead on a march, so the Mammoth Bull's banners appear on level 2, early, and its Dread line stampede comes on levels 7 and 9; the Ettin's avalanche charges carry the last fight before the lord.

### Order for Ashen Citadel (land 6)

| Level | Clock time | Body | Role |
|---|---|---|---|
| 1 | 5:00 | Giant Hellhound | Giant Pack Flanker |
| 1 | 10:00 | Twin Forge-Wardens | Bombardier |
| 2 | 5:00 | Giant Ash Thrall | Giant Swarmer |
| 2 | 10:00 | Ruin Arbalester | Marksman |
| 3 | 3:30 | Marshal of Ruin | Warlord |
| 3 | 7:00 | Ashen Tithe-Rider | Runner |
| 3 | 10:00 | Basalt Behemoth | Breaker |
| 4 | 3:30 | Giant Iron Juggernaut | Giant Charger |
| 4 | 7:00 | Ember Wyrm | Skylord |
| 4 | 10:00 | Twin Forge-Wardens | Bombardier |
| 5 | 3:30 | Ruin Arbalester | Marksman |
| 5 | 7:00 | Ashen Tithe-Rider | Runner |
| 5 | 10:00 | Marshal of Ruin | Warlord |
| 6 | 3:30 | Basalt Behemoth | Breaker |
| 6 | 7:00 | Ember Wyrm | Skylord |
| 6 | 10:00 | Dread Ruin Arbalester | Marksman, stronger form |
| 7 | 3:30 | Dread Twin Forge-Wardens | Bombardier, stronger form |
| 7 | 7:00 | Dread Ashen Tithe-Rider | Runner, stronger form |
| 7 | 10:00 | Dread Basalt Behemoth | Breaker, stronger form |
| 8 | 3:30 | Dread Ember Wyrm | Skylord, stronger form |
| 8 | 7:00 | Dread Marshal of Ruin | Warlord, stronger form |
| 8 | 10:00 | Dread Ruin Arbalester | Marksman, stronger form |
| 9 | 3:30 | Dread Basalt Behemoth | Breaker, stronger form |
| 9 | 7:00 | Dread Twin Forge-Wardens | Bombardier, stronger form |
| 9 | 10:00 | Dread Marshal of Ruin | Warlord, stronger form |
| 10 | 5:00 | Dread Ember Wyrm | Skylord, stronger form |
| 10 | 10:00 | Dread Basalt Behemoth | Breaker, stronger form |
| 10 | 15:00 | the land's lord (`ENEMIES-lords.md`) | Lord |

Why this order: The Citadel is a forge-fortress, so the Twin Forge-Wardens open after the Giant Hellhound, the Tithe-Rider's chase sits in the middle levels, and the Behemoth, Forge-Wardens and Marshal in their Dread forms close it on level 9.

### Order for Gloaming Glade (land 7)

| Level | Clock time | Body | Role |
|---|---|---|---|
| 1 | 5:00 | Giant Redcap Cutthroat | Giant Swarmer |
| 1 | 10:00 | Death's-Head Moth | Skylord |
| 2 | 5:00 | Giant Gloam Hound | Giant Pack Flanker |
| 2 | 10:00 | Briar Boggart | Breaker |
| 3 | 3:30 | Spore Duchess | Bombardier |
| 3 | 7:00 | Hob Horse-Thief | Runner |
| 3 | 10:00 | Lantern Courtier | Marksman |
| 4 | 3:30 | Giant Blackthorn Knight | Giant Heavy |
| 4 | 7:00 | Hollow Herald | Warlord |
| 4 | 10:00 | Death's-Head Moth | Skylord |
| 5 | 3:30 | Lantern Courtier | Marksman |
| 5 | 7:00 | Hob Horse-Thief | Runner |
| 5 | 10:00 | Spore Duchess | Bombardier |
| 6 | 3:30 | Briar Boggart | Breaker |
| 6 | 7:00 | Hollow Herald | Warlord |
| 6 | 10:00 | Dread Lantern Courtier | Marksman, stronger form |
| 7 | 3:30 | Dread Death's-Head Moth | Skylord, stronger form |
| 7 | 7:00 | Dread Hob Horse-Thief | Runner, stronger form |
| 7 | 10:00 | Dread Briar Boggart | Breaker, stronger form |
| 8 | 3:30 | Dread Spore Duchess | Bombardier, stronger form |
| 8 | 7:00 | Dread Lantern Courtier | Marksman, stronger form |
| 8 | 10:00 | Dread Hollow Herald | Warlord, stronger form |
| 9 | 3:30 | Dread Briar Boggart | Breaker, stronger form |
| 9 | 7:00 | Dread Death's-Head Moth | Skylord, stronger form |
| 9 | 10:00 | Dread Spore Duchess | Bombardier, stronger form |
| 10 | 5:00 | Dread Hollow Herald | Warlord, stronger form |
| 10 | 10:00 | Dread Briar Boggart | Breaker, stronger form |
| 10 | 15:00 | the land's lord (`ENEMIES-lords.md`) | Lord |

Why this order: The Glade is a fae court that tricks the eye, so the Moth opens after the Giant Redcap (the shadow is the truth, learned early), the Hollow Herald's court comes on level 4, and level 9 piles the Dread Boggart, Moth and Duchess together.

### Order for Highdawn Terrace (land 8)

| Level | Clock time | Body | Role |
|---|---|---|---|
| 1 | 5:00 | Giant Brazen Eye-Wheel | Giant Pack Flanker |
| 1 | 10:00 | Hierarch of the Host | Warlord |
| 2 | 5:00 | Giant Dawn Lancer | Giant Charger |
| 2 | 10:00 | Arbiter of Rays | Marksman |
| 3 | 3:30 | Seraph of the Long Watch | Skylord |
| 3 | 7:00 | Treasury Chariot | Runner |
| 3 | 10:00 | Gold-Seam Titan | Breaker |
| 4 | 3:30 | Giant Marble Acolyte | Giant Swarmer |
| 4 | 7:00 | Smoke-Chain Bearer | Bombardier |
| 4 | 10:00 | Hierarch of the Host | Warlord |
| 5 | 3:30 | Arbiter of Rays | Marksman |
| 5 | 7:00 | Treasury Chariot | Runner |
| 5 | 10:00 | Seraph of the Long Watch | Skylord |
| 6 | 3:30 | Smoke-Chain Bearer | Bombardier |
| 6 | 7:00 | Gold-Seam Titan | Breaker |
| 6 | 10:00 | Dread Arbiter of Rays | Marksman, stronger form |
| 7 | 3:30 | Dread Hierarch of the Host | Warlord, stronger form |
| 7 | 7:00 | Dread Treasury Chariot | Runner, stronger form |
| 7 | 10:00 | Dread Seraph of the Long Watch | Skylord, stronger form |
| 8 | 3:30 | Dread Gold-Seam Titan | Breaker, stronger form |
| 8 | 7:00 | Dread Smoke-Chain Bearer | Bombardier, stronger form |
| 8 | 10:00 | Dread Arbiter of Rays | Marksman, stronger form |
| 9 | 3:30 | Dread Seraph of the Long Watch | Skylord, stronger form |
| 9 | 7:00 | Dread Gold-Seam Titan | Breaker, stronger form |
| 9 | 10:00 | Dread Hierarch of the Host | Warlord, stronger form |
| 10 | 5:00 | Dread Smoke-Chain Bearer | Bombardier, stronger form |
| 10 | 10:00 | Dread Gold-Seam Titan | Breaker, stronger form |
| 10 | 15:00 | the land's lord (`ENEMIES-lords.md`) | Lord |

Why this order: The Terrace is order and formation, so the Hierarch of the Host's guards arrive on level 1 after the Giant Brazen Eye-Wheel, the Treasury Chariot's rail chase runs on levels 3, 5 and 7, and Dread forms fill all eight fights on levels 8 to 10.

Notes:

- Elite times are the spine's (corrected 5:46 PM MT): no elite is scheduled in the 30 s before a boss or the 15 s after one. If play moves a time so that an elite falls due during a fight, the boss goes first and the elite arrives 0.50 s after the waves resume (LR4).
- MEASURED from the tables: per land, Breaker 5 fights (2 plain, 3 stronger), Marksman 4 (2 and 2), Bombardier 4 (2 and 2), Skylord 4 (2 and 2), Warlord 4 (2 and 2), Runner 3 (2 and 1), giants 3, the lord 1. 28 fights per land counting the lord (27 boss fights and 1 lord fight); 224 in the game (216 boss fights and 8 lord fights).
- The Runner is never the last boss of a level, so an escape never ends a level without a kill.
- The clock shows level time; boss fights do not add to it, so a 10 minute level takes longer than 10 minutes of real time, as Survivor.io's chapters do (player report in `bosses.md`).
- A body's stronger form appears at the levels its land's table sets; the body cards point here for them.

## 6. What is to be drawn

### Counts per land

| Land | Boss designs drawn | Boss designs to be drawn | Stronger forms drawn | Stronger forms to be drawn | Giants drawn | Giants to be drawn |
|---|---|---|---|---|---|---|
| 1 Borderland Keep | 6 (EN4, EN5) | 0 | 6 (EN9, EN10) | 0 | 3 (EN3) | 0 |
| 2 Blackwood Weald | 1 (EN22-3) | 5 | 0 | 6 | 0 | 3 |
| 3 Blighted Mire | 1 (EN23-3) | 5 | 0 | 6 | 0 | 3 |
| 4 Scorched Wastes | 1 (EN24-3) | 5 | 0 | 6 | 0 | 3 |
| 5 Frostpeak Pass | 1 (EN25-3) | 5 | 0 | 6 | 0 | 3 |
| 6 Ashen Citadel | 1 (EN26-3) | 5 | 0 | 6 | 0 | 3 |
| 7 Gloaming Glade | 0 | 6 | 0 | 6 | 0 | 3 |
| 8 Highdawn Terrace | 0 | 6 | 0 | 6 | 0 | 3 |
| All eight | 11 | 37 | 6 | 42 | 3 | 21 |

MEASURED: 48 boss designs, 48 stronger forms and 24 giants; 20 pictures exist and 100 are to be drawn. On top of that every attack's key poses are to be drawn for all of them, the Keep's included, as each body card lists them (LR39): no attack pose exists yet.

Sheets proposed, in the existing pattern (codes are the sheet plan's to give; these follow `SHEETS-PLAN.md`): per land 2 to 8, one sheet of five new bosses (two for lands 7 and 8, three and three), one sheet of six stronger forms beside their plain forms (or two of three, as EN9 and EN10), and one sheet of the three giants (as EN3). Plus the attack sheets below.

### Attack sheets: the moments to show

One attack sheet per role, drawn on the Keep's body, so the painter of every land has a model. Each card's moments are drawn as wind-up, strike and recovery, side by side, with its danger mark on the ground under the figure, in the enemy danger colour, at game view from above. Then one attack sheet per boss for lands 2 to 8, showing the same moments on that body with its signature.

| Role | Moments to show (wind-up, strike, recovery, with the mark) |
|---|---|
| Breaker | Charge: club levelled and boot scraping, over the full charge lane; the run, leading edge in the lane; the Wall Stun against the ring wall. Smash: club high overhead over the landing ring; the impact; the club stuck and hauled. Quake: foot raised over the shockwave path with its gap; the stamp and the band; planted. Twin Charge: the wheel round with the second lane showing |
| Marksman | Fan Volley: sighting over five bolt lines; the release; stepping back. Tracking Burst: three lines at different fills. Fall Back: caltrops flung over four rings; the leap; landing. Reload opening. Bolt Wall: ten lines with one gap (LR471 (4)) |
| Bombardier | Keg Lob: reaching for a keg; the throw over a closing ring; the blast. Fuse Roll: bowling down the lane to its end ring. Powder Ring: four kegs dropped, the spinning fills, the cower in the safe middle. Self-blast stun. Great Barrel: the three fuse marks on the ring's rim |
| Skylord | Swoop: the climb with the shadow shrinking at the lane's start; the dive along the lane; the perch. Block Drop: hovering over the ring with the shadow; the release; tearing a new block from the wall. Rookery Call: rearing over the band, helpers' edge markers. Cross Swoop: the X of two lanes |
| Warlord | Call to Arms: banner planted, dashed entry marks; guards stepping in. Rallying Roar: the gust of separated litter puffs passing guards and their pale gold rim glow (never the danger colour). Scimitar Reave: drawn back over the cone; the sweep; recovery. Leaning opening. Muster Line: the spectral row and its gap |
| Runner | The chase: the run, the Sprint burst with dust, the escape bar and the barred gates. Caltrop Spill over its rings. Knife Flick: twisted round in the saddle over three lines. Wheel and Gore: wheeling over the lane; the charge; the skid. Escape through the gate. Cart Fishtail: the cone behind the cart |
| Giants | Warcry Rally on Giant Boar Raider, Pounce Chain on Giant Gargoyle Hound, Wall Breaker on Giant Battering Rammer (the Keep's three, EN3), and Bulwark Slam on Giant Barkskin Treant (the first Giant Heavy, Blackwood Weald; the Keep has none), each with its mark; the inherited move once at giant size beside the regular, to show the scale |

Also to be drawn for the boss fights: the Cone mark, the Arena ring mark and the eight arena walls (section 1), the dashed entry mark, the striped lingering mark (pools, clouds, caltrops), the boss name banner and the phone HUD with the bar placed by HIS rule (UI18-2 redraw), the Runner's escape bar and gates, and the ash fade of the field clearing.

## Review findings closed

The findings of `research/round5/DECISIONS-bosses-rosters.md` that concern this file, and where each is answered. MEASURED: each fix below is in this file now. What only play can prove stays UNKNOWN.

| Finding | What it asked | Where it is answered | Still UNKNOWN |
|---|---|---|---|
| 01 | A rider can leave the ring during the warning; safe wedges out of reach | Section 1: the ring follows and locks (LR29); the way-out check by reach in the tell less 0.3 s at 4.0 L/s; the plain-attack swap; B3's gap placed 90 degrees round and turned until reachable; the shared rules (lock in world space, clipping) | How the ring sits on each screen until the camera height is set |
| 02 | Lane lengths and travel speeds disagree | Every travel attack has a length and a time or pace (B1, B4, S1, S4, M3, R3, G2, G3); the shared rules clip a travel at the first solid thing | None |
| 03 | Six templates are not 48 scripts; impossible poses on some bodies | One body card per boss and giant in `game-plan/boss-cards/`, with its own key poses, signature and stronger form; section 4 points to it; overrides are named | Four pairs of signatures are close and need the lead's ruling (sent); the rest pass |
| 04 | The Runner's escape is unresolved | Section 2.6 and section 1 drops: live clock, finish the attack, far gate, helpers fade, half a middle boss's gems, no chest or gold pile, spilled coins stay, coin cap `runner.trail_gold_cap`, chest counts are maximums (LR32) | Whether 30 s feels fair: play review |
| 05 | Kill events, the clearing and the revive are underspecified | Section 1: the clearing is no kill and sets off nothing (LR33); the revive transaction (LR34); the opening bonus names (LR44); the shared rules on interrupts and death | The exact proc budget per weapon is the balance part's |
| 07 | Giants rescale moves and share Keep poses | Section 3 takes the inherited rows from the behaviours part as written; each giant's card holds its own poses and opening; G4 states its band, its safe ground and a behind-only opening | None |
| 09 | Snapshot errors (elite times, names, phone bar) | Fixed earlier; LR4 return order in section 1 | None |
| 10 | The same role in the same slot on every land; Warlord at the level 9 to 10 seam | Section 5: an order of its own for each of lands 2 to 8 under LR31, the seam included; the Keep keeps its teaching order by ruling | Whether the orders feel different enough: play review |
| 12 | Hydra heads and how M4's ten lines leave them | Six heads (MEASURED); M4 is now a fan from one weapon point; the Hydra's two timed volleys keep the gap fixed (LR471 (4)) | None |
| 13 | Frame tables and art lists | The frame table is gone; the key-pose rule (LR39) and the body cards replace it; section 6 counts looks, not frames | Pose counts per land until all cards are in |
| Handoff B1 to G4 | Origins, locks, hurt boxes, clipping, shot speed, shared Graze, X angle, band widths, cart on cartless bodies, G4 gap | Shared rules for every attack (section 1); card fixes in B3, M2, M3, M4, S1, S4, W2, W4, Bo3, R4, G4; the rest of the poses and timestamps on the body cards | Sound event keys are the sound plan's |

## Signatures that most need play review

Lead ruling LR73 accepted these four rewrites. They are the four Project Planner thinks most likely to fail in play (UNKNOWN until played):

- LA6 Ruin Arbalester, Slag-Fused Groove: dodging three tracking bolt lines while staying inside a 20 degree wedge may be too fine for a thumb on a phone, close in, and may read as standing still to be shot.
- LA6 Marshal of Ruin, Empty the Banner: the guards may not follow the knight far enough out of the 3.0 L aura, and a strong build may kill them below two before the 1.0 s is up, so the play could be out of reach for exactly the riders who are doing well.
- LA7 Hob Horse-Thief, Pin the Shadow: closing on the shadow's head at 0.8 L/s inside 3.0 s, round pillars and past its hounds, may rarely succeed, so the signature may seldom be seen.
- LA4 Great Roc, Buck the Downdraft: riders taught to avoid every cone may treat the harmless gust as a danger mark and never ride into it; or the play may be so plain (ride at it) that it teaches nothing.

## Decision records

One line per decision a player would notice. VS is Vampire Survivors; SIO is Survivor.io. A pointer to a repo file means that file holds the source link. UNKNOWN means no source was opened for it, and no decision here leans on it.

| # | Decision | Vampire Survivors | Survivor.io | Dusk Knight | Why, and what the player gains |
|---|---|---|---|---|---|
| D1 | A 3 s warning: name banner, horn, edge marker, three vignette pulses | UNKNOWN whether there is a general boss warning; one Steam thread asks for a warning by sound or by sight ([Steam](https://steamcommunity.com/app/1794680/discussions/0/4634861089657535404/)) | STATED: the player is told when the fight begins ([PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)); length UNKNOWN | 3.0 s, `boss_warning_s` | Follows SIO; the 3 s lets the rider finish a pickup and turn to face the boss, and the marker says where it comes from |
| D2 | The field clears to ash on the screen; the clearing counts as no kill; gems and coins stay where they fall | Ordinary bosses join the waves at fixed times ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)); a general field clearing was not found in an opened source (UNKNOWN) | STATED: every other enemy on the map dies ([PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)); the boss clears the mobs as the bomb item does (one player, [HONOR Club](https://www.honor.com/globalgm/club/topicdetail/topicid-3490734237908992/)); what happens to their gems and to kill effects UNKNOWN | Lead ruling LR33: on-screen enemies die leaving gems and coins, no kill count, no on-kill effects; off-screen enemies removed with no gems; lead ruling LR62: no pull, the loot stays where it fell | SIO is the floor; counting the clearing as no kill stops every warning becoming a free burst of kill effects; leaving the loot on the ground keeps gathering a choice the rider makes during the warning and after the fight, and keeps pickup reach worth buying |
| D3 | Living elites withdraw and return; no free chest | No elite tier found (`bosses.md`) | One player post says the boss also clears the elite zombie that gives lucky drops (STATED) ([HONOR Club](https://www.honor.com/globalgm/club/topicdetail/topicid-3490734237908992/)); whether that is current in every mode, and what the elite drops then, UNKNOWN | Lead ruling LR4 | Goes beyond the one SIO report: the rider keeps the elite and its chest to win after the fight, instead of rushing to kill it before the boss arrives |
| D4 | A round ring, radius 6 L, the same on every device; the camera eases out on an iPad or wide screen only if it must | No boss arena found in an opened source (UNKNOWN); a Flower Wall ring event exists (`enemy_spawn_researcher.md`) | STATED: a fixed arena the player cannot leave ([PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)); its size UNKNOWN | `boss_arena_radius_L` = 6; Runner 9; lords 8 | The same fight on every screen; 12 L across leaves room for a 1.6 L body and 8 L lanes; the phone keeps large figures |
| D5 | The ring wall is solid and does not hurt (PROPOSAL) | Flower Wall is durable flowers to break through (`enemy_spawn_researcher.md`) | STATED: an arena the player cannot leave ([PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)); whether its wall hurts UNKNOWN | Solid, a scrape and a puff, no damage | A charging boss plus a damaging wall would punish one mistake twice; 20 Minutes Till Dawn uses an electric barrier (`enemy_spawn_researcher.md`), which we judge worse for a large mount |
| D6 | Name and a large bar at the top; on the phone the bar fills the open space right of the slots | Players ask for larger boss health bars that show the name (`bosses.md`) | A red health bar at the top, from one player post about one mode ([r/Survivorio](https://www.reddit.com/r/Survivorio/comments/1j6afjf/can_someone_explain/)); other modes UNKNOWN | HIS phone rule (message 37) as set by LR11: x 389 to 927 on the 941 px picture, name centred above | His words; all the space gives the longest bar a thumb-held screen can show |
| D7 | Stronger forms add Dread to the name and an iron band on the bar | New names for giant and recoloured versions (`bosses.md`) | STATED: the stronger form carries a new name, Mega Devourer ([Simple Game Guide](https://simplegameguide.com/how-to-beat-chapter-2-survivor-io/)) | Dread prefix | The player knows before the first attack that this one has a new move |
| D8 | Helpers by role with caps (0, 0, 3, 4, 6, 2); no experience, gold or chest from helpers; the fight pays once when the ring breaks into gems (LR1) | The Giant Enemy Crab can summon Drowners (STATED) ([VS Wiki](https://vampire.survivors.wiki/w/Enemies)); what summons drop UNKNOWN | STATED: the Devourer can call mobs; Queen Papillon calls smaller papillon mobs ([The Clashify](https://theclashify.com/survivor-io-chapter-guide)); the cage walls dissolve and become ability energy (source in `GAME-PLAN-systems.md`, D28); what summoned mobs drop UNKNOWN | `boss_helper_cap`; ring-break payment sized in `BALANCE.md` | Both games use summons; caps keep the fight readable; one payment on the kill cannot be farmed (LR1) and gives the win a shower like SIO's dissolving cage |
| D9 | The clock stops from the warning to the boss's death | The wave table fires at fixed times; the clock is not stopped for bosses ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)) | STATED: the timer stops for every level-up, chest open and boss fight (one player, [r/Survivorio](https://www.reddit.com/r/Survivorio/comments/y78ark/15_minutes_of_game_play_why/)) | Clock parks | A boss fight never eats the level's time; follows SIO, whose boss rules we follow |
| D10 | No boss timer and no slow-kill | The Reaper ends the run at the time limit (`bosses.md`) | In the Regular Challenge mode the final boss has a time limit, then the player is struck by lightning until dead (STATED) ([r/Survivorio](https://www.reddit.com/r/Survivorio/comments/1dfvp7y/whats_the_deal_with_the_regular_challenge_61424/)); players call it the most frustrating part ([r/Survivorio](https://www.reddit.com/r/Survivorio/comments/1dz7bm6/nightmare_mode_next_to_impossible/)); other modes UNKNOWN | None | Brandon set no limit; players dislike it where it exists; the Runner's bar ends the chase, not the rider |
| D11 | No hit above Crushing; Crushing only with a tell of 1.0 s or more | The Reaper deals 65,535 damage (`bosses.md`) | Lightning that kills (above) | Cap at 35% of starting health | No instant kills; every big hit is earned by ignoring a long warning |
| D12 | A fixed loop with rests by land (0.80 s in land 1 to 0.55 s in land 8) and a 2.0 s opening; triggers at most once per loop | Enemies attack just by coming close (STATED) ([VS Wiki](https://vampire.survivors.wiki/w/Enemies)) | A guide treats boss attacks as repeatable patterns (STATED) ([Tap Guides](https://tap-guides.com/2026/09/04/survivor-io-boss-guide-read-attack-patterns-and-survive-every-phase/)); the Manager leaves a second or two to hit back ([AppGamer](https://www.appgamer.com/survivorio/chapter-11-armory-warning)); whether SIO bosses run one fixed loop UNKNOWN | `boss_rest_by_land_s` from 0.80 in land 1 to 0.55 in land 8 (LR64), `boss_opening_s` = 2.0 | A fixed loop goes beyond repeatable patterns: it can be learned exactly, and a rest can be used; never random soup |
| D13 | The first loop of a boss in a run plays tells 0.2 s longer | UNKNOWN | UNKNOWN | `boss_first_loop_extra_tell_s` = 0.2 | Halls of Torment's Lord of Pain opens with a long first strike that gives time to dodge (STATED) ([Gamepressure](https://www.gamepressure.com/newsroom/halls-of-torment-how-to-beat-lord-of-pain-first-final-boss-explai/zc5acc)) |
| D14 | Crowd and kill weapons keep working: unused chain jumps return to a body already hit, per first strike and capped per weapon (LR78, LR82, `lone_return_total_share` in `BALANCE-weapons.md`; no lowering of damage by kind on a boss), kill effects every 4% of boss health, the boss counts as 5 for crowd effects | UNKNOWN | UNKNOWN | `lone_return_total_share` (per weapon, in `BALANCE-weapons.md`), `boss_kill_proc_every_share`, `boss_crowd_count` | No build should go quiet in a boss fight; neither game was found to answer this, so it is our own rule, for the balance part to tune |
| D15 | Bosses resist knockback; a heavy hit in an opening staggers | STATED: bosses often resist some effects, knockback among them ([VS Wiki](https://vampire.survivors.wiki/w/Enemies)) | UNKNOWN | Stagger only in openings | Follows VS; the stagger rewards hitting at the right time |
| D16 | A middle boss always drops a chest (1, 3 or 5) and gold; the last boss pays the clear bonus; the Runner's war chest is always 3 or 5 | STATED: odds are set separately for each boss; evolving chests usually drop from bosses that spawn after 10:00 (STATED), with exceptions ([VS Wiki, Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)) | Bosses drop a chest with 1, 3 or 5 items plus gold ([Level Winner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)) | Spine rule; better odds of 3 and 5 from level 5 (`boss_chest_odds_from_level5`) | Follows SIO; every middle boss is worth killing; later levels pay more, as VS's later chests do |
| D17 | A death ends the run as any death; a revive clears every shot and mark, makes pools harmless during the safety window, pushes near enemies back, and restarts the boss's loop after 2.0 s at rest | STATED: each Revival brings the player back once with 50% health ([VS Wiki, Revival](https://vampire.survivors.wiki/w/Revival)); what happens to shots in the air UNKNOWN | Players mention a revive token ([r/Survivorio](https://www.reddit.com/r/Survivorio/comments/1n62cyo/regular_challenge/)); its rules UNKNOWN | Lead ruling LR34; `revive_boss_rest_s` = 2.0; the boss keeps its health, helpers stay | No death right after rising from a shot already in the air, no free reset of the boss, and a clean restart the rider can read from the first attack |
| D18 | From level 5 a stronger form: one added attack and one visible change | Giant and recoloured versions of the same enemies (`bosses.md`) | The Mega Devourer charges several times; the plain one only once (STATED) ([Simple Game Guide](https://simplegameguide.com/how-to-beat-chapter-2-survivor-io/), [The Clashify](https://theclashify.com/survivor-io-chapter-guide)); a general SIO rule for stronger forms UNKNOWN | Six fourth cards (B4 to R4) | Our own rule (PROPOSAL), led by the one SIO example: the rider meets an old enemy with one new thing to learn and one sign on the body that warns him |
| D19 | Three giants per land, each its own painting, with one added attack | 5 of Mad Forest's 9 boss designs are Giant regulars (`bosses.md`) | Elites are larger regulars with a red aura ([Level Winner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)) | G1 to G4 | A giant that only grows would be dull; one new attack makes it a fight. Painted, not scaled, so it stays sharp |
| D20 | The Runner: a larger ring with two gates, a 30 s live escape clock, coins spilled on hits up to a cap, a war chest of 3 or 5 only if caught; on escape it finishes its attack, leaves by the gate farthest from the knight, and the ring pays half a middle boss's experience | UNKNOWN for a fleeing boss | UNKNOWN | Lead ruling LR32 (revised about 6:45 PM MT); `runner.escape_s` = 30, `runner.escape_payout_levels`, `runner.trail_gold_cap`, `runner_chest_min` = 3 | Fleeing loot carriers exist in the genre: DRG: Survivor's Huuli Hoarders run away fast when attacked and drop a loot crate (STATED) ([DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)); the far gate gives a close rider the longest last chance, the lost chest is the price, and the experience keeps one miss from spoiling the run |
| D21 | Land 1 keeps the teaching order by role; lands 2 to 8 each have their own order under fixed rules (section 5) | Mad Forest has boss spawns at 21 distinct times before the Reaper at 30:00 (20 without Arcana), from 9 designs, in a fixed table per stage ([VS Wiki, Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)) | Chapter 1 has bosses at 5, 10 and 15 minutes ([Level Winner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)); other chapters UNKNOWN | Lead ruling LR31; 28 fights per land at the spine's times; every fight on levels 8 to 10 of lands 2 to 8 a stronger form | HIS (Nov 27, 2026): "two or three bosses"; one order for all eight lands would make later lands the Keep in new paint, so each land's order follows its theme while keeping the counts and the fairness rules |
| D22 | Every attack shows a mark; aim locks when the mark appears | No standard ground warnings found (`feel_and_telegraphs.md`) | Red arrows show a boss's charge direction ([r/Survivorio](https://www.reddit.com/r/Survivorio/comments/125zkfm/red_arrows/)); red target areas on the ground ([TalkAndroid](https://www.talkandroid.com/24372-survivor-io-ultimate-game-guide-with-tips-2023/)) | FX6 marks, Cone and Arena ring to be drawn | His rule of Nov 28 on marks; follows SIO and goes further, every attack and not only some |
| D23 | Breaker charges into the wall are stunned 1.8 s | UNKNOWN | STATED: against Corpsehound, move at 90 degrees while it winds up its rush ([The Clashify](https://theclashify.com/survivor-io-chapter-guide)); a wall stun UNKNOWN | `breaker.wall_stun_s` | A charge becomes something the rider can use, not only dodge |
| D24 | The Bombardier's blasts hurt its helpers and itself | UNKNOWN | UNKNOWN | `bombardier.self_blast_share` | The spine's role; DRG: Survivor's exploders that hurt other bugs are praised (`enemy_spawn_researcher.md`) |
| D25 | Twin Forge-Wardens share one bar and can shell each other | UNKNOWN | UNKNOWN | One bar, Crossfire twist | DRG: Survivor's twins have a bar each and heal each other when their health drifts too far apart (STATED) ([DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)); one shared bar shows the pair's state in one place, and Crossfire gives the rider a trick to find (PROPOSAL) |
| D26 | Tricks in the Glade never show a mark; the mark is always the truth | UNKNOWN | UNKNOWN | Rule of land 7 | Path of Exile 2's boss mechanics are built to be avoidable through clear warnings (STATED) (`feel_and_telegraphs.md`); trickery that hid a real attack would break that |
| D27 | Roles of the five drawn bosses (section 4) | Not a competitor question | Not a competitor question | Sentinel and Scorpion Breakers, Hydra Marksman, Mammoth Warlord, Wardens Bombardier | Each fits its drawn body and its old note; reasons in section 4 |
| D28 | Scorched Wastes' third giant is its Heavy, not its Charger | Not a competitor question | Not a competitor question | Giant Sandstone Golem | Two bosses called Giant Dune Scorpion would confuse the player and the Codex |
| D29 | Key poses sized to each clip, not fixed frame counts; one facing, mirrored | LR39 says VS paints one facing and mirrors it; no source for this was opened in this job (UNKNOWN here) | UNKNOWN | Lead ruling LR39; section 1 rule; poses on each body card in `game-plan/boss-cards/` | A two second tell gets six poses and a short one three, so long moves never play as a slide show; layered parts keep everything moving |
| D30 | Every living elite withdraws during a fight, keeping its health and timers, and returns after a middle boss in the order it first arrived, 0.5 s apart, through the nearest clear edge; lost if the boss ends the level | UNKNOWN | One player post says the boss clears the elite ([HONOR Club](https://www.honor.com/globalgm/club/topicdetail/topicid-3490734237908992/)); current behaviour in every mode UNKNOWN | `elite_return_gap_s` = 0.5; lead ruling LR4 | Elites arrive on their own clock, so several may be alive; a fixed order and gap means they never pile in at once on a rider just out of a fight, and he keeps the chests he was chasing |
| D31 | During the warning the ring is faint and follows the knight; it locks at the end, slides off map walls, and every safe gap must be reachable in the tell less 0.3 s at 4.0 L/s or the attack becomes the role's plain attack | UNKNOWN (no boss arena found in an opened source) | STATED: the ring is a boss arena that does not move ([PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)); whether it follows during a warning UNKNOWN | Lead ruling LR29; `boss_arena_slide_keep_inside_L` = 2, `boss_reach_margin_s` = 0.3, `boss_entry_min_L` = 4 | Goes beyond SIO's fixed ring: a rider who rides during the warning is never left outside, nothing teleports, and no safe wedge is drawn where he cannot get to it |
