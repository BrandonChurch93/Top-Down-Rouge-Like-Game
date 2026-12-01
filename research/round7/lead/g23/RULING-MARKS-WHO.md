# Dusk Knight: which attacks get a ground mark (MW1 to MW10)

Project Planner, written Nov 30, 2026, 2:21 PM MT. Labels: HIS, MEASURED, STATED, UNKNOWN, PROPOSAL. This ruling follows Brandon's words below and replaces the plan's earlier line that "these cards also mark most close swings" (`game-plan/ENEMIES-behaviours.md`, "Show the area first", and decision record D5).

## His words

HIS (Nov 30, 2026; the first clock reading after his message was 2:17 PM MT), word for word:

> Hey, for the rogue light game, I was reviewing some of the panels were it showing the enemy attacks the ones that have the outline on the ground indicating where the attacks will end up going I just wanna make sure we're not doing that for all enemies right? Cause if so, it would be an absolute mess on screen. We should only do that for like elite and bosses or attacks aren't just a swing in front of them when it actually go across the map and aren't projectiles either things that happen fast you can't really predict

## What the plan said before (MEASURED, origin/main 26c8c884, `game-plan/ENEMIES-behaviours.md`)

- Body contact, the crowd's main way to hurt, has no mark (table "All attacks at a glance", row "Shared").
- `WarningBudget` allows 2 warnings at once in LA1 to LA3, 3 in LA4 to LA7, 4 in LA8; elites obey the same budget (line "All elite variants obey the same warning budget as regulars").
- But these regular cards each carried a ground mark: Hook (Cone), Cut-in (Charge lane), Shield Shove (Cone), Shell Snap (Clamp box), Back Kick (rear Cone), Single Bolt and Acid Glob (Bolt line), and the LA8 Cantor's cardinal bolt (Bolt line).

## The rulings

**MW1. Who gets a ground mark.** A ground mark is danger paint on the floor that shows a hit before it lands: lane, ring, cone, strip, box or line.

1. Every attack of an elite (scheduled or named), a giant, a boss or a lord keeps the mark its card names. Nothing changes on those cards. (HIS: "elite and bosses".)
2. A regular enemy's attack has a ground mark only when its body cannot show the hit:
   - it travels 2.0 L or more along the ground (`regular_mark_min_travel_L` 2.0): Ram, the Crow Sweep event (HIS: "when it actually go across the map");
   - it lands from the air or from under the ground: Dive, Erupt (HIS: "things that happen fast you can't really predict");
   - it is a blast or burst wider than a close strike: Lit Fuse, the LA7 Fairy-ring Raise;
   - it is a land's own ground effect: the LA3 bile pool and acid puddle, the LA5 Shatter Shards, the LA6 Cinder Fall.
3. A regular enemy's close strike has no ground mark. A close strike starts at the body and reaches less than 2.0 L: Hook (0.75 L), Shield Shove (0.90 L), Shell Snap (0.80 L), Back Kick (0.75 L), Cut-in (1.50 L). (HIS: "just a swing in front of them".)
4. A regular enemy's shot has no ground mark before release: Single Bolt, Acid Glob, the LA8 Cantor's cardinal bolt. The shot is seen in flight, with its dark edge and ground shadow (FX6-1 family). (HIS: "aren't projectiles either".)
5. Harmless cues are not danger marks and stay as their cards say: broken birth circles (Split, Raise), the Banner's bone outline, Briar Snags, the Sand Ridges bracket, the LA8 file bracket, the Glamour outline.

**MW2. What warns the rider instead.** For MW1 points 3 and 4 the wind-up is the warning: the same painted wind-up keys (W1 to W3), the same tell length and the same wind-up sound as the card has today. The body stays planted for the tell and the aim stays locked from its first frame, as now. No red is added to the body (the rule that no body uses the danger colour stands).

**MW3. Only the paint changes.** For the cards in MW1 points 3 and 4 nothing else moves: tell length, `TellFloor`, hit shape, damage class, cooldown, the per-behaviour caps, `StartGap`, the hit-once rules, the frames to draw, and the lesson beats' timing. An unmarked authored strike still reserves its behaviour place and one `WarningBudget` place from its first wind-up frame to its last possible hit, and its hit shape still counts in "Keep a way out". So no more attacks happen at once than before this ruling, and the balance files need no new run.

**MW4. Two calls his words left open (PROPOSAL; told to him in my reply, sent just before a clock reading of 2:19 PM MT).**

- Cut-in (the hound's pounce, 1.50 L in 0.26 s, Hit): no mark. Reason: it starts at the body and goes where the body points after a 0.72 s crouch; packs keep two Cut-ins active near the rider most of the time, which is the densest clutter of all the regular cards; the pouncing body itself is the hurt shape. The elite Crossing Pair keeps its two lanes.
- Elite and boss shots keep their lines (Fan Shot, boss and lord bolt patterns). Reason: his sentence gives elites and bosses their marks as a class; a level has five scheduled elites, under the same budget; boss patterns ask the rider to pass through a gap that has to be seen first (LR458).

Also decided here: the Shatter Shards keep their three thin lines although the shards are small shots. Reason: they burst from a point on the floor that no body is aiming, 0.75 s after the parent hit, at 4.6 L per second against the rider's 4.0; without lines they would be chip damage that cannot be read. They are capped at one burst at a time in levels 1 to 3 and two in levels 4 to 10 (D36).

**MW5. The shapes stay defined.** Each card in MW1 points 3 and 4 keeps its mark shape in the plan as "mark when an elite, a giant or a boss uses this move", because giants inherit these moves (Giant Hook, Giant Cut-in, Giant Shield Shove) and elites use their own versions. For a regular the field is `ground_mark_for_regular = none`.

**MW6. Helpers.** A regular body that acts on its own plain card inside a boss or lord fight follows the regular rule. An attack named on the boss's or lord's own card keeps its marks even when helpers carry it out (a bolt wall, a muster line).

**MW7. Pictures.** From now on a panel, strip or scene that shows one of the cards in MW1 points 3 and 4 used by a regular carries no ground mark, and its caption says in words "no ground mark in the game". A panel already made that shows a mark on one of them is repainted without it before Brandon sees it again (under RULING-M5b the mark is code paint over mark-free art, so this is leaving the paint out). The mark families themselves (cone, lane, box, bolt line) are still needed as references, shown on an elite or a giant. Crowd scenes and run screens show marks only as MW1 allows.

**MW8. Wording to change in the plan (for the integrator).**

- `ENEMIES-behaviours.md`, "Show the area first": replace the first two sentences with MW1 in short form.
- Tell lines of Hook, Cut-in, Shield Shove, Single Bolt, Acid Glob (first tell only; the puddle's ring stays), Shell Snap, Back Kick and the Geometric Formation's Cantor line: "No ground mark for a regular (MW1). The wind-up is the warning", keeping the seconds and the sound; move the old mark text under "Mark when an elite, a giant or a boss uses this move".
- "All attacks at a glance": the Danger mark column of those rows becomes "None for a regular; wind-up pose and sound".
- "What the warning tells the rider": the rows for Cut-in, the close Cone, the Bolt line and the Clamp box now describe elite, giant and boss use.
- Rider-answer lines that name chevrons, the fan, the line or the box on those regular cards: say the pose instead ("turn when it crouches").
- Lesson table, LA1: "a fixed fan" becomes "a wind-up".
- Fae Glamour: "first marked attack" and "marked carrier attacks" become "first authored attack" and "authored carrier attacks"; "parent danger mark after step only" becomes "the parent's full wind-up after the step, with a mark only where MW1 gives one".
- Decision record D5: add "Superseded for regulars' close strikes and shots by MW1 (HIS, Nov 30, 2026)".

**MW9. Checks for the first build (these stay open until played).**

1. In a crowd of thirty, is a Hook's wind-up seen before it lands.
2. Is the hound's pounce fair without a lane. If not, in this order: make the crouch clearer or longer, then add a pale glint on the body at the last wind-up key, then lower it to Graze. A ground lane comes back only on Brandon's word.
3. A bolt released from 2.5 L arrives in about 0.33 s (5.00 L in 0.65 s): is it seen in flight on a phone.
4. Do unmarked swings starve the marked attacks of `WarningBudget` places. If so, stop counting unmarked swings against the global budget and re-run the balance check.
5. Does the Banner's bone outline (radius 2.40 L) read as an attack warning. If so, shrink it to the bearer's feet.
6. Not added now, possible later without new art: because the shapes stay defined (MW5), a Settings switch could paint the close-strike marks for a player who cannot read the poses. It waits for a need shown in play and for Brandon's word.
7. From BD7 (`RULING-BOARDS-6.md`): the lit stretch of a Bolt's track now has a 2 px dark surround. In motion, on a phone, is it read as the clock. If players take it for a second attack: thin the two side lines to 1 px and keep 2 px round the tip; then the tip only. Look first at Shatter Shards on LA5, where no shooter's body covers the closed end.

**MW10. What follows for teaching and for the pictures (added 2:25 PM MT).**

- MEASURED (`ENEMIES-behaviours.md`, "First meetings in the ten levels of each land"): levels 1 and 2 of every land introduce Swarmer, Pack Flanker, Heavy Shieldbearer and Skirmisher, whose regular attacks now carry no ground mark. The first regular marks arrive in level 3 (Sapper, then Charger or Splitter).
  - Corrected 6:26 PM MT, Mon Nov 30, 2026 (clock read; found by the regulars integrator, MEASURED by me on that table): the Splitter brings no danger mark (its Shell Snap has none under MW1 point 3 and its Split shows neutral circles). Read the sentence as: the first regular marks arrive in level 3: the Sapper's Lit Fuse ring in every land, and after it the Charger's Ram lane in lands 1, 4, 5, 6 and 8. In lands 2, 3 and 7 the second body of level 3 is the Splitter, so the next regular mark there is the Flier's Dive ring in level 4. Before that, marks come only from elites, bosses and, in lands 2 to 8, the land's own rule. The first-boss caption already reads "A boss is coming. Red marks show where and when it will strike." (`GAME-PLAN-text.md`, `run.teach.first_boss`). No caption changes.
- The overlap readings used a Hook-sized cone and a single Bolt line as shapes. An elite Swarmer's cut has the same cone (0.75 L, 55 degrees) and an elite's or a boss's bolt has the same line, so the readings stand as tests of the paint. Scene S1 (five marks on land 1) is deeper than ordinary waves allow there (`WarningBudget` 2 on LA1, plus one event place); it was a stress test. Brandon's picture (b) therefore leads with scene S3 (three marks on land 6, where three are allowed) and labels S1 as a stress test.
- Brandon's picture (a) names no attack in its words and stays as it is; its cone and bolt line are shapes an elite, a giant or a boss uses.

## Every regular card, before and after

| Behaviour | Attack | Reach or size | Ground mark before | Ground mark now | Rule |
|---|---|---|---|---|---|
| Shared | Body contact | touch | None | None | unchanged |
| Swarmer | Hook | 0.75 L cone | Cone | None | MW1.3 |
| Swarmer event | Crow Sweep | crosses the screen | Stampede lane and edge cue | Same | MW1.2 |
| Pack Flanker | Cut-in | 1.50 x 0.52 L | Charge lane | None | MW1.3, MW4 |
| Heavy Shieldbearer | Shield Shove | 0.90 L cone | Cone | None | MW1.3 |
| Telegraphed Charger | Ram | 3.20 x 0.75 L (tougher 3.55) | Charge lane | Same | MW1.2 |
| Skirmisher | Single Bolt | 5.00 L flight | Bolt line | None | MW1.4 |
| Skirmisher LA3 | Acid Glob and Puddle | 5.00 L flight, pool 1.00 L across | Bolt line, then ring | No line; the pool keeps its ring | MW1.4, MW1.2 |
| Sapper | Lit Fuse | radius 1.35 L (tougher 1.50) | Landing ring | Same | MW1.2 |
| Sapper | Dead Fuse | hurts enemies only | None | None | unchanged |
| Splitter | Shell Snap | 0.80 x 0.62 L | Clamp box | None | MW1.3 |
| Splitter | Split | births | Neutral circles | Same | MW1.5 |
| Summoner | Raise | births | Neutral circles | Same | MW1.5 |
| Summoner LA7 | Fairy-ring Raise | radius 1.20 L | Landing ring | Same | MW1.2 |
| War Banner | Rally | radius 2.40 L, harmless | Neutral outline | Same | MW1.5, MW9.5 |
| Flier | Dive | radius 0.90 L (tougher 1.05) | Landing ring | Same | MW1.2 |
| Burrower | Erupt | 1.90 x 0.65 L (tougher 2.20 x 0.72) | Fissure strip | Same | MW1.2 |
| Plunderer | Back Kick | 0.75 L rear cone | Rear cone | None | MW1.3 |
| LA2 | Briar Snags | slow patch | Neutral circle | Same | MW1.5 |
| LA3 | Lingering Bile | pool 1.00 L across | Landing ring | Same | MW1.2 |
| LA4 | Sand Ridges | solid ridge | Neutral bracket | Same | MW1.5 |
| LA5 | Shatter Shards | three shards, 2.30 L | Three thin lines | Same | MW4 |
| LA6 | Cinder Fall | radius 0.70 L | Landing ring | Same | MW1.2 |
| LA7 | Fae Glamour | copy | No mark for the copy | Same; the parent follows its own row | MW8 |
| LA8 | Geometric Formation | file, bolt, Ram | Bracket; Bolt line; Charge lane | Bracket; no line for the Cantor's bolt; the Lancer's lane stays | MW1.4, MW1.2 |

Elite, giant, boss and lord rows are unchanged and not listed.

## What the other games do (STATED; search excerpts read today, the pages not opened in full)

- Vampire Survivors: "almost every one of those hundreds of enemy types runs one behavior, walk toward the player" ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/enemy-opponent-design/)).
- Survivor.io: the red arrows "usually show up on certain boss/elites" and "show the direction he'd charge in" ([player report](https://www.reddit.com/r/Survivorio/comments/125zkfm/red_arrows/)); "When you see a red line on the ground, the boss is preparing to charge" ([chapter 20 guide](https://mturbogamer.com/2026/08/survivor-io-level-20-guide/)); "Look out for red target areas on the ground while fighting the boss" ([TalkAndroid](https://www.talkandroid.com/24372-survivor-io-ultimate-game-guide-with-tips-2023/)). Regular enemies' shots are dodged by moving; players' advice is "run in circles" and "learn how to lead them then dodge" ([players on projectiles](https://www.reddit.com/r/Survivorio/comments/1j2xwrd/dealing_with_projectiles/)).
- The failure he describes has a name in the genre: a designer's review of Soulstone Survivors, headed "More like ground circle survivors", says enemies with marked heavy attacks "start appearing soon and eventually flood your game in ludicrous numbers" ([Daniel Klein](https://danielzklein.com/horde-survivor-survivor/)). A Death Must Die player reports losing the red indicators over sand and under spell effects ([Steam discussion](https://steamcommunity.com/app/2334730/discussions/0/4357871582653079986/)).
- Dark Light: Survivor: "Bosses and Elites telegraph attacks with red highlights, MMO-style" ([Lords of Gaming](https://lordsofgaming.net/2026/05/dark-light-survivor-early-access-review-in-progress-a-diamond-in-the-rough/)).
- UNKNOWN: whether any regular enemy in Survivor.io shows a ground mark; I found no report of one.

## What stands

LR333 (honest paint), LR458 (way-out widths), BD1 to BD6 and the overlap paint, RULING-M5b and the marks order M1 to M5 all stand and apply to the marks that remain. The lists of marks in M2 to M5 shrink by MW1 points 3 and 4 for regulars; the families stay.
