# Balance and playtesting plan

STATED (Brandon, Nov 27, 2026): "They'll probably need to be multiple review steps on this one where I actually played the game in the web browser and figure out what feels fun and what doesn't but the model itself should be able to do a lot of this testing also anyway just throwing that up there"

PROPOSAL: Let the build team test whether the game works, where it gets too easy or too hard, and which changes help. Put playable builds in front of Brandon to decide whether riding, fighting, seeing danger and trying again feel good. Neither test replaces the other.

## Findings

### What developers actually did

STATED: A playtest is a run made to answer a specific question. Telemetry means events and numbers recorded during a run, such as what choices appeared, what the player picked and what they died to. Mega Crit describes using both run records and player feedback rather than choosing changes from a formula ([Mega Crit interview](https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)).

STATED: In his GDC talk description, Anthony Giovannetti frames Slay the Spire's balance work as using data and community feedback while maintaining game feel and difficulty through a year of constant updates and changes ([Giovannetti's GDC session](https://www.gdcvault.com/play/1025731/-Slay-the-Spire-Metrics)).

| Game | What was tried and what went wrong |
|---|---|
| Vampire Survivors | STATED: Luca Galante tested extensively with just two or three weapons, then worked on combinations and making weapons feel distinct. He wanted everything viable but accepted some unusually powerful weapons in a single-player game. He regarded severe slowdown as a technical issue, not a design target ([Galante interview](https://www.pcgamer.com/vampire-survivors-creator-didnt-have-a-vision-when-he-started-making-the-game-that-allowed-him-to-quit-his-job/)). |
| Vampire Survivors, later testing | STATED: Galante took new characters, early characters, and Queen Sigma into new levels: new features, a familiar baseline and a stress case. Player feedback helped him prioritize; his intended stopping points did not work as well as he hoped ([Galante interview, Pocket Tactics](https://www.pockettactics.com/vampire-survivors/interview)). |
| Brotato | STATED: The team tried changes in a beta, a separate test version, before releasing a balance patch and still asked players for feedback. They tuned weapons and enemies, including shortening the Sticky Grenade fuse from 0.75 to 0.4 seconds and explicitly crediting fire-puddle damage to the Molotov. That last detail changes the reported weapon total, not just the attack ([Brotato balance patch](https://store.steampowered.com/news/app/1942280/view/719048067771270289)). |
| HoloCure | STATED: Lead developer Kay Yu watches older videos of people playing to find pain points. When one stamp gave an overwhelming advantage in the scored Time Mode, the team gave the stamp to every run in that mode instead of leaving its drop to chance ([HoloCure announcements](https://steamcommunity.com/app/2420510/allnews/)). |
| Halls of Torment | STATED: Chasing Carrots played its own game a lot, used spreadsheets to plan progression, and turned to community comments when it was hard to tell how something should feel. Thousands of moving sprites eventually made the early build unplayable, prompting changes to the most expensive parts of the code ([Chasing Carrots interview](https://fullcleared.com/features/inside-halls-of-torment-an-interview-with-chasing-carrots/)). |
| Deep Rock Galactic: Survivor | STATED: After feedback that the opening difficulty rose too sharply, the team cut enemy health and damage by about 10% in the easiest Hazard setting only, leaving the four higher settings unchanged ([Funday Games hotfix, via SteamDB](https://steamdb.info/patchnotes/13465857/)). |
| Death Must Die | STATED: Realm Archive weakened dominant options to make room for more builds, but high difficulties became harder than players wanted. It then made enemies easier to restore room for more skills without individually strengthening more than 60 of them ([Realm Archive patch 0.6.48](https://steamcommunity.com/app/2334730/discussions/0/4036976070302736881/)). |
| Death Must Die, Act III | STATED: Realm Archive said late enemy variants were not properly tested and that it did not track what gear most players had. Its hotfix cut enemy health by 30% and damage by 20%; it also made a wave that countered summon builds less common ([Realm Archive Act III hotfix](https://store.steampowered.com/news/app/2334730/view/502823294872846684)). |
| 20 Minutes Till Dawn | STATED: Flanne says feedback on the short demo asked for greater build variety, enemy variety and difficulty ([Flanne interview](https://howtomarketagame.com/2022/06/14/20-minutes-till-dawn/)). Adding ordinary upgrades later made desired choices harder to find, whereas combination upgrades gated behind earlier choices avoided much of that problem. Flanne also said Endless became unbalanced and players commonly hit performance problems ([Flanne's developer post](https://steamcommunity.com/app/1966900/discussions/0/3958161899230616271/?ctp=2)). |
| Hades | STATED: Greg Kasavin said Early Access let Supergiant put a small version in players' hands and build from what they learned. Studio director Amir Rao described the developers playing repeatedly and adding ways to mitigate damage and difficulty to keep the game approachable ([Supergiant interview](https://www.pcgamer.com/a-journey-through-early-access-helped-make-hades-a-masterpiece/)). |
| Slay the Spire | STATED: Mega Crit logged decisions from the prototype onward: how often a card was picked when offered, what was picked instead, whether it appeared in winning decks, and damage taken from particular enemies. A change made the rarely chosen Dual Wield so powerful it enabled unlimited card loops; for a boss that punished Power cards, the team damped that specific penalty and adjusted overall damage instead ([Mega Crit interview](https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)). |

### Automatic tests, numbers and their limits

- STATED: Bots. Ubisoft Reflections used computer-controlled players to mimic inputs, run missions, report performance and help reproduce problems. A bot is a program that plays by a written strategy, not a human stand-in ([Ubisoft's GDC talk](https://gdcvault.com/play/1026069/Automated-Testing-Using-AI-Controlled)).
- STATED: Headless batches. Headless means running the rules without drawing the game. The author of Godot AutoSim documents seed-based repeatable runs, written bot strategies, sets of 1,000 simulations and reports of wins, turn distributions and custom metrics, with sync and async runners for different game architectures. This is an illustrative tool example, not a speed promise or evidence of use by the games above ([Godot AutoSim author documentation](https://godotassetlibrary.com/asset/EpxHJP/godot-autosim)).
- STATED: Difficulty and flow. Designer Jenova Chen describes flow as staying engaged with a challenge that fits your skill; the same task can bore an expert and overwhelm a beginner. This is a reason to test distinct skill levels, not a formula for ideal difficulty ([Chen's design thesis](https://www.jenovachen.com/flowingames/designfig.htm)).
- UNKNOWN: Automation in the nine named games. The developer accounts reviewed do not establish use of headless batches or automated balance bots in those games. They also do not establish routine use of both time-of-death charts and per-weapon damage shares as balance tools. Those are proposals here, not common practices attributed to the developers.

| Published number or gap | What it does and does not tell us |
|---|---|
| Target win rate per attempt | UNKNOWN: No developer-published target verified for a comparable opening level, middle level or landscape lord. More or fewer people winning after a change is not a published goal percentage. |
| Run completion per attempt | UNKNOWN: No comparable published rate verified across all attempts for the named games. Steam achievement pages count players earning a milestone, not the number of attempts they made. |
| Player milestone, not a run rate | STATED: Steam showed 46.6% for clearing an escape attempt in Hades, 56.0% for beating Slay the Spire with the Ironclad and 22.6% for reaching minute 31 in Mad Forest in Vampire Survivors ([Hades global stats](https://steamcommunity.com/stats/1145360/achievements/?l=english), [Slay the Spire global stats](https://steamcommunity.com/stats/646570/achievements/?l=english), [Vampire Survivors global stats](https://steamcommunity.com/stats/1794680/achievements/?l=english)). These are cumulative Steam milestones; the Mad Forest one is a specific extended-run milestone, not the normal map-clear rate. |
| First-session length | UNKNOWN: No measured first-session duration verified. STATED: The reported median total playtime for the 20 Minutes Till Dawn demo was 1 hour 15 minutes, which can include several runs or sessions ([Flanne interview and demo figures](https://howtomarketagame.com/2022/06/14/20-minutes-till-dawn/)). |
| Retention, meaning the share who return later | STATED: Naavik puts early Survivor.io retention in the mid-40% range in a discussion comparing it to Archero's day-one retention. That is a third-party estimate for an adjacent mobile game, not a target. UNKNOWN: Exact cohort dates and how the estimate was made, exact Survivor.io day-30 percentage, and comparable first-party rates for the named games ([Naavik Survivor.io analysis](https://naavik.co/survivorio-archeros-footsteps/)). |

### What people see, hear and feel

- STATED: Watch before asking. Games user researcher Steve Bromley recommends observing players and asking unbiased follow-up questions. His short-test example uses think-aloud, meaning a player says what they are doing or thinking, followed by post-session questions about how they understood the game ([Bromley's playtest guide](https://gamesuserresearch.com/how-to-run-a-games-user-research-playtest/), [short-test example](https://www.stevebromley.com/blog/2010/09/01/the-thirty-minute-facebook-game-usability-test/)).
- UNKNOWN: Human reactions from a bot. No evidence in the reviewed developer accounts validates a scripted player's success as a measure of human fun, perceived fairness, whether a warning was noticed, or whether mounted controls feel right.
- STATED: Hits and movement. Vlambeer's Jan Willem Nijman demos hit pause, a tiny freeze at contact; camera kick, a short screen movement; and flashes to mark firing or damage. His walkthrough also shows knockback moving the target and recoil moving the shooter, and discusses tuning turning rates in Luftrausers ([Nijman's talk](https://www.youtube.com/watch?v=AJdEqssNZ-U), [timestamped talk notes](https://reducer.xgoose.org/items/6853)).
- STATED: Anticipation and contact. Designer Nicolas Kraj argues for a windup distinct from an attack's active moment so players can recognize which attack is coming and when it becomes dangerous. He describes a project where a tap-versus-hold input distinction delayed actions and reduced the time players had to respond ([Kraj's attack breakdown](https://gdkeys.com/keys-to-combat-design-1-anatomy-of-an-attack/)).
- STATED: The device matters. Game designer Steve Swink distinguishes natural control mapping, where physical input matches on-screen motion, from polish applied to that motion. He gives Geometry Wars' circular stick motion as an example and notes that his own prototypes felt different on a controller and keyboard ([Swink's game feel article](https://www.gamedeveloper.com/design/game-feel-the-secret-ingredient)).
- STATED: Animation and pickups. Martin Jonasson and Petri Purho demonstrate animation that stretches into movement and changes shape or flashes on contact. A separate itch.io maker's guide suggests layering pickup sounds and slightly randomizing pitch and volume to avoid repetition ([Jonasson and Purho talk notes](https://reducer.xgoose.org/items/6831), [itch.io effects guide](https://itch.io/blog/1059831/making-a-game-feel-juicy-with-simple-effects)).
- STATED: Motion and flash limits. Xbox accessibility guidance says to avoid camera shake or let the player turn it off, and to test all games for photosensitivity even when there are no intentional flashes. It flags fast, large, high-contrast flashes and saturated red changes; lower-intensity flashing over an extended period can also fail ([Xbox motion guidance](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117), [Xbox photosensitivity guidance](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118)). PROPOSAL: Keep testing the default experience even when a reduced-effects toggle exists.

## Proposed test plan for this game

### One set of rules, two ways to test it

- PROPOSAL: Same rules. Let the browser game and the no-picture runner call the same movement, enemy, hit, drop, choice, chest, mutation and boss rules. Reason: a toy version can pass while the actual game fails.
- PROPOSAL: Replay. Start from a seed, a number that makes the same random choices repeat, plus a fixed sequence of input commands, versioned rules and identical time steps. Save the last few seconds before a death and enough inputs to replay the whole run. Reason: a surprising result needs to be visible and repeatable.
- PROPOSAL: Keep random streams separate. Give enemy waves, choices and loot their own repeatable random streams; effects must not consume combat randomness. Reason: adding one spark or option should not reorder everything else in the comparison.
- PROPOSAL: Prove the runner first. Run the same seed twice and compare state summaries at every important event; then drive the actual browser with the same inputs and compare positions, damage, upgrades and the outcome. Reason: only matching runs deserve to inform difficulty changes.
- PROPOSAL: Run faster than real time. Advance game time without waiting, skipping menu idle time and drawing. Measure and report simulation speed on the actual test machine before setting batch cadence. Reason: slow tests delay feedback; no speed number is assumed.
- PROPOSAL: Include different legal start states. Test a fresh opening save, a likely unlock state for each later level, the weakest legal gear and a mature build where those states are available. Run a separate scripted campaign from a blank save. Reason: a hand-built strong loadout can hide a missing unlock or a grind wall.
- PROPOSAL: Check edge cases directly. Test exact upgrade ranks, two eligible recipes with one chest, fusion slot release, mutation stacking, saved settings, pause and resume, retry and lord unlocks. Reason: a long random run may never hit a rare but serious bug.

### Riders and build choices

PROPOSAL: Cross movement rules with build rules instead of tying a strong choice policy to a strong rider. Reason: separating them shows whether an unfair wave demands better riding or an overly specific build.

| Rider | What it does and why it exists |
|---|---|
| PROPOSAL: Still | Does not move; uses normal automatic attacks. Catches accidental idle clears, broken damage and lost failure handling. Not a stand-in for a beginner. |
| PROPOSAL: Circle | Steers in a circle at a fixed radius with limited wall avoidance. A repeatable simple movement baseline, useful for spotting waves that punish one habit. |
| PROPOSAL: Flee nearest | Steers away from the nearest visible threat at slow decision intervals. Represents reactive movement without planning; exposes needless early corner traps. |
| PROPOSAL: Greedy pickup | Favors experience drops but takes a visible detour if a route looks lethal. A provisional middle rider for testing what risky riding earns. |
| PROPOSAL: Strong kiter | Steers enemies into groups by circling and changes routes when it can see danger or a blocked lane. Uses only player-visible information, carries a reaction delay and cannot dodge a cue before it appears. Tests deliberate play without impossible reactions. |

| Build policy | What it does and why it exists |
|---|---|
| PROPOSAL: Random legal | Picks randomly among legal choices; checks that unplanned play still has a chance to learn. Log each offer and alternative. |
| PROPOSAL: One element | Favors its assigned element and related mutations; rotate all unlocked elements. Catches an element that is never worth concentrating on. |
| PROPOSAL: Chase an evolution | Favors ranks and the paired relic, then uses a suitable chest. Tests whether the intended route can be achieved in time. |
| PROPOSAL: Chase a fusion | Prioritizes one unlocked pair and a suitable chest. Tests the price of passing up immediate power and whether the result arrives soon enough to use. |
| PROPOSAL: Forced comparison | At a selected eligible offer, force either the item or a similar alternative, then return to the same normal policy. Isolates an item better than comparing only survivors' final builds. |

### Batch sizes and decision rules

- PROPOSAL: Fast check. On a rules change, replay saved failures and run 12 fixed seeds for each of six rider and policy pairs on the changed level and its neighbors. Include still, circle, reactive, greedy and kiting riders somewhere in those pairs. Reason: catch obvious regressions before broader work.
- PROPOSAL: Tuning batch. Compare 100 paired seeds per affected rider, policy and level cell; a cell is one exact combination with a stated starting save and difficulty setting. Run a fresh set of seeds before accepting a big change. Reason: repeatability helps comparison, but a change should not just fit familiar seeds.
- PROPOSAL: Campaign sweep. Run all unlocked content in order from a fresh save with several paths. Independently use 30 seeds for each of six standard pairs on every level; deepen to 150 per pair on all six lord levels and on flagged levels. Report gold earned per run and runs to afford each weapon across the campaign paths, using the proposed earned-gold purchases. Reason: breadth finds gates; extra runs help distinguish chance from a local spike.
- PROPOSAL: Rare item check. Mark fewer than 50 eligible offers or forced comparisons as a small sample. Collect at least 200 matched runs for suspected extremes where feasible; report counts and an uncertainty range rather than calling a small difference real. Reason: late drops and weapons that need a recipe can produce misleading percentages.
- PROPOSAL: Avoid misleading success. Keep crashes, soft locks and invalid replays in their own counts; report both valid-run and launched-run denominators. Reason: deleting failed launches can make the build look both easier and more stable than it is.
- PROPOSAL: A later recheck is mandatory for a reintroduced pattern. If the late game adds a variant to a wave or boss combination that passed earlier, replay its original checks against the renewed pattern. Reason: an earlier pass says nothing about the new interaction.

### What the automation proves before more content is built

| Check | What counts as a useful result |
|---|---|
| PROPOSAL: Known win | On one fixed tutorial seed, a recorded legal input path clears. If this breaks, the system or content changed; do not tune difficulty until the team knows which. |
| PROPOSAL: Known loss | One fixed input path produces a known death, the right result and a working retry. This checks fail states separately from how often they happen. |
| PROPOSAL: Two browser sizes, same rules | Feed the same inputs at a normal and tall viewport; compare the run state when no layout change is meant to affect it. If visibility differs, record it separately so it does not silently change a bot's knowledge. |
| PROPOSAL: Full legal route | A fresh save begins with the right gear, each clear unlocks only what it should, and a level can be played again after a reload. Check missing or old saves as well; passing combat tests does not prove a player can get to combat. |
| PROPOSAL: A failing replay stays useful | The report includes level, seed, input file, relevant settings and a screenshot near the failure. Reason: a second teammate should be able to see the same issue before guessing at a cause. |

### What every level report shows

PROPOSAL: For each level attach the build, seeds, start save, input style, bot and choice rule, difficulty, number launched and number valid. Summarize typical and worst cases and link replayable outliers; show the outcome at the fight clock and the elapsed real session time separately. Reason: one grand average hides specific runs and a no-picture clock ignores card-reading time.

| Number | What decision it informs |
|---|---|
| PROPOSAL: Clear rate for each rider and policy | Count completed objectives divided by valid launches; separately show reaching the lord versus beating it. Tune entry difficulty, late waves or the duel that actually failed. |
| PROPOSAL: Time-of-death chart | Count deaths per minute with the number still alive entering that minute; list last hit, recent hits and wave. Fix a spike in warning time, available space or damage before adjusting every enemy. |
| PROPOSAL: Picks reached | Count choices reached by the first elite, halfway and at the end; also show experience left on the floor and count of viable choices. Distinguish unavailable offers from dangerous pickups or an economy that's too slow. |
| PROPOSAL: First evolution and fusion | Show time of eligibility, next usable chest, claim and remaining time to enjoy it; include never reached, not offered, and eligible but not claimed. Change the offer pool, reward timing or recipe only after identifying the failed step. |
| PROPOSAL: Damage share per weapon | Credit actual health removed, excluding wasted damage beyond a kill; show base/evolved lineage, fusion, mutation and environment separately. Split crowd and boss damage, account for time held, and show control such as enemies slowed. |
| PROPOSAL: Pick rate per weapon and relic | Divide selections by offers, not total runs; separate unlock state, section of run and what else was offered. Diagnose weak presentation, confusing text, an awkward pairing or an unappealing role. |
| PROPOSAL: Win rate per weapon and relic | Show wins among runs taking it at a comparable time, then repeat with a forced matched choice. Do not credit a late item with wins merely because only strong riders lived to see it. |
| PROPOSAL: Enemy counts | Track alive on map, visible near the rider, peak and time at cap. Overlay death and warning events. Check whether pressure is a designed wave or a pileup. |
| PROPOSAL: Frame time | From actual rendered browser replays, report median, 95th and 99th percentile frame time, the times below which 50%, 95% and 99% of frames fall, plus worst spikes. Compare quiet and dense scenes. The no-picture runner only measures rule-processing cost. |
| PROPOSAL: Campaign economy | Report gold earned per run, split by first clear, replay and loss. For each weapon, show runs to afford it across spending paths, counting failed runs; mark free starters as zero and separate having enough gold from meeting any reveal requirement. Compare paths that buy weapons first with paths that also buy looks or training. Check for forced repeat play or a weapon that arrives too late to matter. |

### Starting targets, not human forecasts

PROPOSAL: Use these bands for the standard campaign, not optional challenge settings. They describe representative rider and build pairs, not movement in isolation. Cross the three moving riders with a shared choice policy and start save in separate diagnosis runs. Start with the sensible middle of the unlocked gear pool for each level. The reason for bands rather than a single number is to leave room for ranged versus close play and differences between seed sets.

| Rider and plain build policy | Level 1 | Midgame ordinary level | Landscape lord |
|---|---:|---:|---:|
| PROPOSAL: Still rider diagnostic | 0% clears | 0% clears | 0% clears |
| PROPOSAL: Weak reactive rider, random legal | 20% to 40% | 10% to 30% | 5% to 20% |
| PROPOSAL: Middle greedy rider, same ordinary choice rule across levels | 55% to 75% | 45% to 65% | 30% to 50% |
| PROPOSAL: Strong kiter, coherent legal build | 80% to 95% | 70% to 90% | 60% to 80% |

- PROPOSAL: Read the bands together. Level 1 should reward basic movement without requiring a specific recipe; later levels ask for better riding and better choices. Lords should challenge a strong rider without requiring rare gear. Reason: an average-rate pass with all weak runs failing before the first decision is not good enough.
- PROPOSAL: Failure concentration. Inspect a minute if over 35% of the riders still alive die in it, or if over 15% of moving Level 1 runs die before the first meaningful pick. A climax may justify a spike, a hidden or unreadable hit may not. Reason: the shape of failures matters more than nudging the average.
- PROPOSAL: Choice and reward pacing. Try first meaningful pick at 10 to 25 seconds; on cleared ordinary levels compare 7 to 12 picks by halfway and 16 to 24 by the end. For a taught and legal recipe, aim for a first evolution in the middle 40% to 70% of the fight clock on 65% to 85% of dedicated runs, and a first fusion at 60% to 85% on 40% to 65% of dedicated runs. Do not score fusion in a level where it is not introduced. Reason: enough time to notice power changing without forcing every rider down one route.
- PROPOSAL: Weapon and relic outliers. On comparable early offers, inspect an item below 10% or above 65% pick rate, or with over a 15-point matched win-rate difference. With at least three active damage sources, inspect an equally ranked weapon over 55% of damage in both crowds and bosses, or under 10% at its intended job. Reason: flag outliers for replay rather than make every item equally popular or ignore a support item's utility.
- PROPOSAL: Alive-count and frame targets. Start by checking a peak of 120 to 220 enemies alive on short-level rendered stress runs, with a separate 300-enemy stress case, not a new spawn rule. Investigate a plateau at the cap lasting more than 10 seconds. On the named desktop test machine, target frame intervals at or below 16.7 ms for 95% of steady play, and 33.3 ms for 99% in a dense replay. Reason: preserve headroom and find stalls; if a clear wave reads well and runs well, its enemy count need not be forced into the band.
- PROPOSAL: Differentiate settings. If an easier setting is approved, verify it separately against the same seeds. If bots and people disagree, first change the bot assumptions or picture and controls before blindly raising or lowering enemy numbers. Reason: a script cannot certify the human difficulty curve.

### How to act on the report

| Pattern | First thing to check |
|---|---|
| PROPOSAL: Many builds die at the same moment | Replay that wave with effects on and off. Check whether the warning begins early enough and a legal escape route exists before lowering enemy health. |
| PROPOSAL: Players get offered a weapon but leave it | Compare what replaced it and whether its purpose is visible in a short replay. Change its explanation or combat role first if a forced-choice test shows it already performs well. |
| PROPOSAL: An item wins only with a particular relic | Compare with and without the pair at the same offer time. Keep a rewarding combination if it has real alternatives; change the interaction if it dominates every encounter. |
| PROPOSAL: A weaker rider gets almost no picks | Compare experience left on the ground and safe routes to it. Change pickup placement or early crowd pressure if choices exist only for the strong rider. |
| PROPOSAL: Strong riders clear, but fights lose momentum | Look at late no-damage intervals, time near the enemy cap and the lord's remaining health through the duel. Ask a person where they wanted to stop before increasing enemy health. |

### Automatic picture and performance checks

- PROPOSAL: Fixed screenshot set per level. Capture the entry, first warning, first chest, busiest wave, ending or death frame and results. On each lord level include windup, hit frame and recovery. Include a clean frame, dense effects, and reduced effects for each viewport. Reason: consistent pictures make problems easier to compare.
- PROPOSAL: Fixed screenshot set per weapon. For every starting, base, evolved and fused form, capture beginning of motion, contact, fade and a dense overlap near one rider and one warning; cover mutations separately and in combinations. Add a short frame sequence when one still image hides a problem. Reason: test both signature effects and what other players must be able to see through them.
- PROPOSAL: Measure effect coverage. In a test-only view draw effect pixels on their own layer. Count the share of gameplay screen with effect opacity above 25%, excluding the menu. Inspect effects that cover over 25% of the view for more than 0.25 seconds or 40% at impact. Reason: lingering coverage and a quick burst are not the same problem.
- PROPOSAL: Measure visible threats. Count how much of the player outline, dangerous enemy outline and warning stroke survives under effects. Flag any loss of an entire lethal warning, and inspect any case where more than 20% of its outline is covered during its warning period. Capture seconds before and after the flag. Reason: total coverage can be low while effects hide the most important spot.
- PROPOSAL: Check other cues. Compare reduced shake, reduced effects, blood off and muted builds. Verify that an important warning has shape or position, not just color or sound. Run a flash check on combined attacks, death effects and menus, not only isolated weapon samples. Reason: a pile of ordinary effects can be worse than an isolated example.
- PROPOSAL: Test timing without claiming to hear it. Compare damage event, flash and sound cue timestamps, and count overlapping cues and suppressed duplicates. Try a brief anticipation pose before meaningful attacks and test that the damage, local flash and short sound cue line up at contact. Reserve any hit pause for selected impacts and compare it disabled. Reason: automation can detect misalignment but not whether timing sounds or feels good.
- PROPOSAL: Repeat on the named machine. Record hardware, browser version, viewport, display rate, quality setting and power mode. Run three warm passes for each dense scene, portrait and landscape where supported; review input delay, long frames and slow-motion caused by load. Reason: a browser screenshot and a no-picture speed test do not measure how the game plays on a device.

### Compare the feel changes before choosing a default

- PROPOSAL: Strip it back first. Try the same weapon with responsive animation and one clean contact cue, then with richer effects. Reason: if the simple version feels better, adding more impact effects is the wrong fix.
- PROPOSAL: Test layers separately. Hold the seed and inputs constant while switching local flash, knockback, camera movement and hit pause one at a time. Verify that cosmetic switches do not change actual combat timing; if hit pause affects timing by design, include it in both rules and replay tests. Reason: a dramatic effect can conceal a control problem or make a real balance change look cosmetic.
- PROPOSAL: Run a pickup burst. Check one pickup, many tiny pickups at once and a rare pickup while a warning is active. Compare sound-event counts and picture masks, then have Brandon listen. Reason: a cue that is pleasant once can swamp combat and become tiring when repeated.

### Record each change so it can be undone

PROPOSAL: One row per intentional tuning change, with an exception only when two values must move together to keep the same behavior. Reason: if a patch adjusts pressure, damage and rewards everywhere at once, it is hard to explain the result or undo the wrong part.

| Field | What to record |
|---|---|
| PROPOSAL: Before | Build ID, old value or rule, level and wave, who noticed it, replay or play-note reference. |
| PROPOSAL: Hypothesis | Change, reason, metric expected to move, and what should not move. Flag a picture or feel issue as such rather than relabeling it a damage issue. |
| PROPOSAL: After | New build ID and exact value, paired batch ID, fresh-seed batch ID, before and after counts, device if relevant. |
| PROPOSAL: Decision | Keep, revert or investigate; next check; Brandon's response when relevant; exact undo value or previous version. |

PROPOSAL example, not a result: extend a particular lord windup while leaving damage alone. Compare time-of-death clusters and browser replays with the same seeds, then ask whether Brandon saw enough to dodge it. Reason: if the new timing solves readability, a health cut may not be necessary.

### Playable browser review stops

PROPOSAL: These are review candidates, not gates already set. Brandon names the stops and the quality clock. The estimates below are what he might play at each stop, not development limits. Links are planned deliverables, not live sites; attach the verified, version-specific playable URL at each approved stop.

| Candidate stop and link | What Brandon plays and approximate time | What the team checks first | What his answer changes |
|---|---|---|---|
| PROPOSAL: **First slice**. Play link: pending build. | One short level with the five proposed starting weapons (Greatsword, Knight's Lance, Spiked Flail, Longbow, Fireball), one mount and initial mutations. A review-only loadout lets Brandon try all five without earning the purchases first. About 15 to 25 minutes: one full run, then brief swaps to compare feel. | Same-seed parity, all starters can survive with sensible play, no opening cue hidden, all mutations show and behave, dense-frame and motion settings check. | Which starting attacks earn their place, how fast the mount responds, whether hits and pickups are satisfying enough to expand. |
| PROPOSAL: **First full landscape**. Play link: pending build. | Fresh entry and menus, then saved jumps to a recipe lesson and the first lord. About 25 to 40 minutes; an uninterrupted landscape playthrough is optional, not required. | Level unlocks and retries, every regular stage and lord simulated, recipe timing checked, loss and win menus checked, two or more viable lord approaches confirmed. | Where the challenge turns unfair, whether rewards tell him what to try, and whether the lord feels like a payoff. |
| PROPOSAL: **All-landscape balance**. Play link: pending build. | Pick a midgame level and a different late lord, and revisit one early seed with a different build. About 30 to 45 minutes with shortcuts. | Campaign sweep, all six lords and all recipes, matched checks for outliers, full screenshot library and stress replays; known device gaps plainly noted. | Whether different landscapes and builds feel meaningfully different, where he would stop playing, and whether a local rebalance is enough. |
| PROPOSAL: **Final play and film plan**. Play link: pending build. | One representative level and lord, then use the same build's proposed film moments; try reduced effects if a shot is intense. About 25 to 40 minutes. | Replay checks on the film candidate, clean run starts and results, accessibility and device findings, repeatable capture seeds; no final render implied. | Whether the actual playable experience merits sign-off, what the film should show, and what still needs fixing before capture. |

PROPOSAL: Put the play link, build ID, what changed, known issues and the intended starting save in one review note. Keep a fresh-start route next to any test shortcuts, and use the same build for Brandon's play and the team's replay checks. Reason: the verdict should apply to the version the team is about to change.

PROPOSAL: After each review, write down what was observed, what Brandon wants changed, and what another play would confirm. Return a new link when a feel issue is fixed; do not silently replace the link he reviewed. Reason: a preference like less shake must be visible in the next build before the team calls it solved.

### Short play sheet for each stop

PROPOSAL: Collect the same seven answers (rough time or replay moment if known), with one example rather than a numeric score. Keep the first run natural and uninterrupted. Reason: ordinary behavior is more useful than asking Brandon to remember a checklist while dodging.

- PROPOSAL: First minute. What did you think you were supposed to do next, and when did that become clear?
- PROPOSAL: Movement. When did the mount move the way you meant, and when did it feel late, slippery or stuck?
- PROPOSAL: Impact. Which hit, pickup or mutation felt best, and which felt weak or annoying? Try the same moment with sound if available.
- PROPOSAL: Pressure. Where did you feel bored, fairly challenged or trapped? If you died, what did you think hit you and what would you try next?
- PROPOSAL: Choices. What was the most interesting decision? Did any weapon or relic feel mandatory or pointless?
- PROPOSAL: Readability and finish. What was hard to see in the fight or hard to understand in a menu, and what most kept it from feeling finished?
- PROPOSAL: Wanting another run. Would you start another run if no one asked? What would you try, or what would stop you?

PROPOSAL: With approval, ask a few unfamiliar players with different genre experience to try a short browser session at each useful milestone. Use the same neutral prompts, note what they actually did and get consent before recording. Let them narrate a retry or point out moments after the run instead of forcing nonstop talking through a hard wave. Reason: Brandon sets creative taste, but a small group can reveal onboarding problems he no longer notices. Do not generalize that group into retention or win-rate claims.

### Risks and unknowns

- UNKNOWN: Device performance. No verified phone or iPad frame-time, touch or thermal results for this build. PROPOSAL: Test iPad independently, plus portrait and sideways on representative Android and iPhone devices. Compare the same stress replays after sustained play and test thumb coverage with an actual person. Reason: a desktop viewport cannot certify sustained device performance or reach.
- UNKNOWN: Real player skill spread. The rider bands have no human calibration yet. PROPOSAL: Separate first-time and returning people, fresh and experienced saves, and touch and keyboard. Reason: an average across those groups hides who is struggling.
- UNKNOWN: Whether bots predict human fun. PROPOSAL: Treat a bot win as evidence for that policy only; use human reactions to check friction, fairness and desire for another run. Reason: a script cannot report that a weapon feels good or that an exciting fight was worth losing.
- UNKNOWN: Asset and audio feel under load. The sound cue report cannot validate the mix. PROPOSAL: Have Brandon listen to a busy human-played run and compare the same scene with effects reduced or sound off. Reason: a cue can fire at the right time yet be lost or fatiguing.
- PROPOSAL: Retention privacy. Start with local run records and optional tester notes; do not add remote player tracking without approval, clear purpose and disclosure. Reason: useful early balance work does not require collecting public identities or recording sessions without consent.

PROPOSAL: Keep a named open issue when a test cannot answer its question. Reason: the review page should say not tested rather than quietly treating untested hardware, audio, or a missing run as a pass.

## Questions only Brandon can answer

- Which of the proposed browser review stops do you want, and what quality clock should the team use?
- Do you want the opening to favor a first-run clear or a readable defeat that makes you want another try?
- Which matters more when they compete: a spectacular weapon effect or a cleaner view of danger? Which moments, if any, should be exceptions?
- Which device and controls should we treat as your personal feel check, and can you play the first touch build on your iPad?
