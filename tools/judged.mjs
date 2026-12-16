// The views of the judged list, set (kit/07-QUALITY-BAR.md l.97: "The Builder sets the seed, the level, the
// second and the window of every view ... writes them under the unit in config/showcase.json
// (units.<id>.views) and commits the replay they come from"). One command a unit, so that a recording
// outgrown by the rules or the data is made again and its views are found again by the same words:
//
//   node tools/judged.mjs --set sample,game            ride, find, write: the replays into judged/, their lines
//                                                      into judged/README.md, the views into the config
//   node tools/judged.mjs --set sample --trial <dir>   the same into <dir> (the replays and a views file for
//                                                      `node tools/views.mjs <unit> --views <dir>/<unit>.json`);
//                                                      nothing of the repo is written
//   node tools/judged.mjs --set land-2 --trial <dir>   a land beyond the first, by its unit's name: the first
//                                                      land's plan ridden in the unit's own land (planOf,
//                                                      levelsOfUnit), its rider LAND_BEYOND_RIDER. `all` does
//                                                      not hold these units: each is set by its name
//   node tools/judged.mjs --check                      no ride: every view of the config that this command set
//                                                      is found again in its committed replay and held against
//                                                      the config, and every view of a screen is opened on the
//                                                      built page in its window and must stand there as the
//                                                      config names it; exit 1 names each that moved
//   node tools/judged.mjs --ride LA1.4,LA1.9 --rider all [--window wide,phoneUpright] [--seed N] [--out <dir>]
//                                                      a level OUTSIDE the judged list, ridden and KEPT: the
//                                                      replay of each level in each window (default: every
//                                                      window of the config) into <dir> (default
//                                                      out/work/rides, a folder git ignores) with rides.json
//                                                      beside them: each ride's end and every barrier that
//                                                      stands in it, with the step it first stands after.
//                                                      The rider waits through the show of the ride's first
//                                                      chest, as the judged rider does.
//                                                      Nothing of the judged list is read or written: no view
//                                                      is set, no seed is passed over, a ride is kept as it ends
//   node tools/judged.mjs --names                     no ride: every text file git holds is read for the name
//                                                      of a stored ride the tree does not hold, and what is
//                                                      found is held against tests/capture/removed-rides.list.json
//                                                      (tools/lib/judged-names.mjs); exit 1 names each file the
//                                                      list lacks and each row that stands no longer. A file a
//                                                      narrowed tree does not lay is read from git's own store,
//                                                      nothing fetched; one the store lacks is said NOT READ.
//                                                      A file that gives a ride's file name with no folder
//                                                      before it, held by no folder of stored rides, is
//                                                      printed NOT TAKEN: no row of the list and no fault
//   node tools/judged.mjs --names --write             the same reading, and the list written by it: after a set
//                                                      that stores rides under other names, and after a cure
//   --seed N        the first seed tried (default: `seed` of the config); with --ride, the one seed ridden
//   --tries N       how many seeds are tried before the command gives up (default below); a view whose line of
//                   the plan holds a count of its own (`apart`, `tries`) is tried that many seeds, whatever N
//   --jobs N        with --set: N processes of this command ride at once (tools/lib/judged-jobs.mjs). The set
//                   asks, keeps and passes over in its own order as before and only waits for a ride where it
//                   rode it itself; what a ride comes to hangs on what it is asked alone, so the set made is
//                   the set made without the word. With no word the command rides in its own process.
//
// For each window a unit's views name, a rider of bots/ rides the level in that window (tools/lib/
// judged-ride.mjs), the ride is played again from its file, and each view's moment is found in it by its
// rule (tools/lib/judged-find.mjs). The views are set by one seed, the same in every window: a seed is passed
// over, in every window at once, only when a ride of it never shows one of its views, and the command says
// so; how a ride ends is no reason (a view of a ride's end says which end it is, `end`, the screen's name).
// A view the plan lists as riding apart (PLAN, `apart`) is the one exception, each by a ruling named there: it
// is taken from the first seed after that one whose ride in the view's window shows it, with the rider said.
// The printed list is `npm run view -- --list`; the pictures are `npm run view -- --unit <id>`.
//
// No number of the game is typed here: the level is the data's first, the seed the config's, the step rate
// the data's. The length of a clip is no number of the game (kit/07 l.97: "the Builder picks it and logs it").
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { args, at, mt, readJson } from './lib.mjs';
import { ensureBuilt, launch, serveDist } from './browser.mjs';
import { call, openGamePage, windowsAsked } from './lib/game-page.mjs';
import { CLIP_ROUTES, CONFIG, configWindows, kindOf, roadLacks, ROUTE_LEVEL_SECOND, secondOfStep, stepOfSecond, viewLacks } from './lib/views-read.mjs';
import { ROUTE_PAGE_NEEDS, routeWalk, writeWindow } from './views.mjs';
import { JUDGED_DIR, REPLAY_DIRS, checkFile, differenceWords, knownWords, openRules } from './lib/replay-run.mjs';
import { refuseDataOnDisk } from './lib/judged-data.mjs';
import { NAMES_LIST, NAMES_WRITE, namesOf, namesWords, notTakenWords } from './lib/judged-names.mjs';
import { findMoment } from './lib/judged-find.mjs';
import { childHand, jobsOf, ridePool } from './lib/judged-jobs.mjs';
import { BOTS, chestShowOf, dropMeasures, endScreen, fallMeasures, firstChestFault, firstMomentOf, flashMeasures, momentsOf, keptAlive, pictureMeasures, raiseWords, raisesOf, recordRide, replayName, rideReadings, traceMeasures, traceOf, wayOutOf, wayOutWords, windowStart } from './lib/judged-ride.mjs';

/** The folder of the replays the judged views come from, and its list. */
export const FOLDER = JUDGED_DIR;
export const README = `${FOLDER}/README.md`;
/** The word that asks for every unit with a plan: `--set all`. */
export const ALL = 'all';
/** How many seeds are tried before the command gives up. A measure of this tool. */
export const TRIES = 5;
/**
 * How many seeds after the one seed are tried, a window, for the knight thrown from the saddle (PLAN, the
 * `tries` of its lines of `apart`; the lead's word of Dec 9, 2026, 9:20 PM MT: "a cap on the tries written in
 * the table, and a plain red that names the window if none holds inside it"). No number of the game: a count of
 * this command's tries, as TRIES is.
 * PICK (the word names a cap and no count): twelve. MEASURED Dec 9, 2026, 8:25 to 9:21 PM MT on the joined head
 * of round B2 (290c4dcc, data set 1a4744002388), the rider who has bought nothing on the middle level of the
 * first land: two rides of five ended by death (wide: seed 20261202 clear, 20261203 death, 20261204 clear; iPad:
 * 20261203 death; upright phone: 20261203 clear). At two in five, twelve seeds leave a window without its ride
 * about once in five hundred sets. To undo: write another count here.
 */
export const THROWN_TRIES = 12;
/** The places a second is written with: enough that it names one step and no other at any step rate a game runs at. */
const SECOND_PLACES = 3;

/** The word of a plan's `level` for the middle level of the first land. */
export const MIDDLE_OF_LAND = 'middleOfFirstLand';
/** The word of a plan's `level` for the level of the first land that ends with the land's lord. */
export const LORD_OF_LAND = 'lordOfFirstLand';
/**
 * The word of a plan's `level` for the lowest level of the first land whose first boss is the land's Warlord in
 * his plain form (the lead's ruling of Dec 7, 2026, 1:33 PM MT; game-plan/ENEMIES-bosses.md l.919 and l.921: one
 * level of the land opens with the Warlord, a later one with his stronger form).
 */
export const WARLORD_OF_LAND = 'plainWarlordFirstOfFirstLand';
/** The role of the boss the word WARLORD_OF_LAND asks for, as the data's rows of a level's fights name it (`row.role`). A name, no number. */
export const WARLORD_ROLE = 'Warlord';
/** The words a plan may name a level by. */
export const LEVEL_WORDS = [MIDDLE_OF_LAND, LORD_OF_LAND, WARLORD_OF_LAND];

/**
 * Which rider rides each unit's views, which rule finds each view, and how long each clip is.
 * PICK (kit/07-QUALITY-BAR.md l.99 to l.108 gives each view its words; l.97 leaves the seed, the level, the
 * second, a clip's length and a null window to the Builder; the lead's order of Dec 3, 2026, 1:30 AM MT sets
 * `sample` and `game` on the first level): both units ride the data's first level as the rider who has
 * bought nothing, the start of a new save; a view whose window the table leaves open (a clip, the first
 * Level up of `game`) takes the window of the unit's first still; the sample's clip is 20 seconds and the
 * game's 120, "the first minutes". A unit that is not here is set when its parts play.
 * PICK (kit/07-QUALITY-BAR.md l.97 leaves the second to the Builder; the lead's word of Dec 3, 2026, 8:01 AM MT:
 * "the 8 rows are JUDGED 5"): the eight views that wait on the capture alone are set from the same rides of the
 * first level, and a unit keeps its other views as the config holds them. The rider's start is a new save's, so
 * his horse is the first horse; "at a gallop" is the whole of the mount's speed; "its first level against a few
 * enemies" is the ride before the first card moves the build; "the HUD in a boss fight" is the middle of the
 * last fight; "Level up" of the run's screens is the ride's last hand (the first is the game's still 2); "Chest"
 * is the first chest's summary; "Results" is the end of the ride in the sideways phone. "Main" and "Loadout" are
 * each the screen at the first moment the plan's list gives it (src/data/ui/screens_menus.json).
 * PICK (kit/07-QUALITY-BAR.md l.104 and l.107 name "the Stable with a mount shown", "World map" and "Store" and
 * no moment of each; the three waited on the screens being composed, and src/ui/layouts/ holds them now): each
 * is the screen at the first moment the plan's list gives it, as "Main" and "Loadout" are; the Stable's first
 * moment names a mount and shows it (its keys menu.stable.mount_name and menu.stable.preview).
 * PICK (kit/07-QUALITY-BAR.md l.104 to l.106 name six views of the weapons' and the chests' work and l.97 leaves
 * each second and each clip's length to the Builder; the lead's word of Dec 3, 2026, 10:42 PM MT: "A and B as
 * JUDGED T38"): the six are found in the same rides of the first level (tools/lib/judged-find.mjs says each
 * rule). The three clips are 20 seconds, as the sample's is: the mutation's last rise and the chest that opens
 * into an evolution each lie in the middle of theirs, and the weapon's road "across a replay" is as long as
 * the road is, with the 20 seconds on. "Several" evolved weapons are three where a ride holds three at once,
 * else two with the count said as a limit (the same word of the lead).
 * PICK (the manager's ruling BUILD-40, point 6, Dec 4, 2026, 12:10 AM MT, by the lead's mail of 12:13 AM MT,
 * over kit/02-SUBJECT.md l.144 and l.151; no fusion comes on the config's seed, with the rider who has bought
 * nothing or the one who has bought all, and its wide ride holds two evolved weapons at once and never three):
 * two views of `arsenal` ride apart from the one seed (`apart`), each from the first seed after it whose ride
 * in the view's window shows the view. Still 2, the fusion: "seed 20261203's ride is an upright phone's and a
 * Clear: it stands. No rider made to force a fusion". Still 1 "MOVES ONCE to a ride with THREE evolved weapons
 * firing in a crowd (the first seed after 20261202 whose wide ride holds three)": it is asked whole, so that
 * a ride with two is passed over. The ruling names a seed and no rider. Both ride as every other ride of the
 * list does, the rider who has bought nothing: his rides of that seed show both views, so the list keeps one
 * rider. The ride the fusion was first measured on was the rider's who has bought all; `rider: 'all'` in the
 * fusion's line below is that reading.
 * PICK (the lead's row of Dec 6, 2026, 6:26 AM MT: "A STORED RIDE THAT ENDS IN A DEFEAT INSIDE A BOSS'S RING ...
 * Wanted: the ride, named in the judged list as a view of a screen in the four windows"; his word of 7:14 AM
 * MT: "the defeat-in-ring ride into the judged list (LA1.4 or LA1.7, the one that dies in a ring in all four
 * windows on seed 20261202), and with it one judged ride that meets a boss of land 1 painted (the Badger or
 * the Fox)"; kit/07-QUALITY-BAR.md l.102 names for a land "one of the land's middle levels" and l.97 leaves
 * the level to the Builder): the two rows ride ONE level beyond the data's first, the middle level of the
 * first land (`level`, MIDDLE_OF_LAND: of a land's levels in the data's order the middle one, the earlier of
 * the two where the count is even), as the rider who has bought nothing, on the one seed. On the data set
 * 7cfd53aeee9e that level is the Powder-Badger's, and its four rides of seed 20261202 each end in a death
 * inside his ring (MEASURED Dec 6, 2026, 7:18 AM MT, by `--ride`). So one level gives both rows with four
 * rides, where the lead's two levels would take five: `screens-run` still5 to still8 are the Defeat inside a
 * ring, one a window (a ride that ends elsewhere lacks the view, and the seed is passed over as for every
 * other view), and `land-1` still2 is the table's "a boss fight of the land with its marks on the ground", in
 * the first fight of the wide ride. The four views of `screens-run` are beyond the table's four stills and a
 * clip: kit/PROGRESS.md, Judged list, names them when the lead writes it. To undo: take the four views and
 * `land-1` out of the plan and of the config, and set again.
 * The lead's rows for T53 (Dec 6, 2026, 8:51 AM MT: "the judged list may then hold a scrolled still of a
 * ride's end on both phones"; 9:45 AM MT: "a view rule for a call of the fall, one judged still a window at
 * the moment the knight is thrown (your pick of the call, named in the report), so the fall is in the judged
 * list") ride the same four rides and take no ride more: `screens-run` still9 and still10 are the Defeat
 * inside a ring once more on the two phones, where the config asks the list turned to its end (`scroll`), and
 * still11 to still14 are the knight thrown from the saddle (`knightThrown`), one a window. PICK of the call:
 * tools/lib/judged-find.mjs, thrownCall. To undo: take the six views out of the plan and of the config, and
 * set `screens-run` again.
 * PICK (kit/07-QUALITY-BAR.md l.102, the row of a land; l.97: "The Builder sets the seed, the level, the second
 * and the window of every view in the phase that first builds the unit"; the config's `waitsOn` of each: "the
 * capture agent, before the unit's first round", the lead's ruling of Dec 4, 2026, 3:27 PM MT): three views
 * more of `land-1` from the rides the list holds, and no ride more. Still 1, "one of the land's levels with
 * its crowd at its densest", is the sample's rule on the level of the word, since the sample holds the data's
 * first level in the same window. The clip, "a stretch of a committed replay of one of the land's middle
 * levels", rides the same level in the window of the unit's first still (tools/lib/judged-find.mjs,
 * firstBossWarning, with its own PICK of the stretch). Still 4, "a named elite, a chest dropping", rides the
 * data's first level: the rider who has bought nothing dies on the level of the word before he fells an
 * elite, so no chest drops there (MEASURED Dec 6, 2026, 10:58 AM MT, on the four rides of seed 20261202), and
 * on the first level he clears it (namedEliteChestDrop, with its own PICK of the picture and the lead's
 * ruling of 12:16 PM that the chest's body is seen bare in it). To undo: take the three views out of the
 * plan, write their `waitsOn` back in the config and set `land-1` again.
 * PICK (kit/07-QUALITY-BAR.md l.102, "the land's lord in a later phase"; the config's `waitsOn` of the view
 * until this plan: "a ride by a rider of the plan that meets the land's lord in a later phase, and a rule that
 * finds that phase"): still 3 rides the level of the first land that ends with its lord (`level`,
 * LORD_OF_LAND), apart from the one seed, with the rider who has bought all (`apart`): the rider who has
 * bought nothing and the rider of the expected purchases die on that level before the lord stands (MEASURED
 * Dec 6, 2026, 1:45 PM MT, the expected on seed 20261202 in the iPad: death at step 22123, in the level's
 * first fight). The rule is tools/lib/judged-find.mjs, lordLaterPhase, with its own PICK of the picture. To
 * undo: take the view out of `views`, `level` and `apart`, write its `waitsOn` back and set `land-1` again.
 */
export const PLAN = {
  sample: {
    rider: 'none',
    views: { still1: 'densestCrowd', still2: 'lastBossMarks', still3: 'crowdedHand', still4: 'chestOpening', clip: 'opening' },
    clipSeconds: 20,
  },
  game: {
    rider: 'none',
    views: { still1: 'firstScreen', still2: 'firstHand', still3: 'firstBossMarks', still4: 'results', clip: 'opening' },
    clipSeconds: 120,
  },
  rider: { rider: 'none', views: { still1: 'gallopInCrowd', still2: 'screen:stable', still3: 'mutationFinalStage', clip: 'mutationRising' }, clipSeconds: 20 },
  arsenal: {
    rider: 'none',
    views: { still1: 'evolvedInCrowd', still2: 'fusionFiring', still3: 'pickupsAndStatuses', still4: 'oneWeaponFewEnemies', clip: 'firstWeaponEvolves' },
    clipSeconds: 20,
    apart: { still1: { rider: 'none', ask: { whole: true } }, still2: { rider: 'none' } },
    apartSaid: 'the manager\'s ruling BUILD-40, point 6 (Dec 4, 2026, 12:10 AM MT)',
  },
  'screens-run': {
    rider: 'none',
    views: {
      still1: 'lastBossMidFight', still2: 'lastHand', still3: 'chestSummary', still4: 'results', clip: 'chestIntoEvolution',
      // THE DEFEAT INSIDE A RING, BY WAY A (the lead's words of Dec 7, 2026: 2:54 AM MT, "Seed 20261202 stays in
      // every window; the four views of Defeat in a ring (screens-run still5 to still8) WAIT this round ... made
      // by your way A in the round after"; 12:39 PM MT, "the pick of the boss builder ... taken by me as the
      // working pick: level 8 of Land 1, its first boss, the Warlord at 3:30, rider none"). The six (still5 to
      // still8, one a window; still9 and still10, the same rule with the list turned, on the two phones) ride
      // APART (`apart` below), each from the first seed after the one seed whose ride of the level in its window
      // ends in a ring, as the unit's own rider; the one seed stays in every window. A turned still's ride is
      // its window's plain still's: the same level, rider, window and rule. The level is named by a word and no
      // number (`level`, WARLORD_OF_LAND, the lead's ruling of 1:33 PM MT: the lowest level of the first land
      // whose first boss is the land's Warlord in his plain form; no fall to another level where none is).
      // WHY NOT THE MIDDLE LEVEL: there the search found the wide's ride at seed 20261206 and none for the iPad
      // in the fifteen seeds 20261203 to 20261217 (eleven deaths outside a ring, four Clears; MEASURED Dec 7,
      // 2026, 9:30 to 10:42 AM MT on the joined head c7b52d26 by `--set all --tries 20`, stopped by the lead's
      // word; T57 went without the six).
      // PICK (the words name way A and no more): a seed AFTER the one seed, as for every view that rides apart,
      // also where the one seed's own ride ends in a ring; to undo, let the search begin at the one seed.
      // PICK (the lead's word of 12:39 PM names "the working pick"; kit/07-QUALITY-BAR.md gives the Defeat in a
      // ring no level): the level by the Warlord's role in the data's rows; to undo, name another word in
      // `level` below. To undo way A: take the six out of `views`, `level` and `apart`, write their `waitsOn`
      // back in the config and set `screens-run` again.
      still5: 'defeatInRing', still6: 'defeatInRing', still7: 'defeatInRing', still8: 'defeatInRing', still9: 'defeatInRing', still10: 'defeatInRing',
      // THE KNIGHT THROWN, APART (the lead's word of Dec 9, 2026, 9:20 PM MT, cap39: "The sets ONE seed STAYS
      // 20261202 ... The four stills of the knight thrown (screens-run still11 to still14) ride APART: each
      // window takes the first seed after 20261202, counted up by one, whose ride of LA1.5 with rider none ends
      // by death in that window; by the commands own rule, no seed by hand; a cap on the tries written in the
      // table, and a plain red that names the window if none holds inside it"). WHY: the view is of a ride that
      // ends by death, one a window, and until round B2 the four stood on the one seed's rides of the middle
      // level, which all ended so. On the joined head of round B2 (290c4dcc, data set 1a4744002388) that rider
      // clears the level in about every second ride (MEASURED Dec 9, 2026, 8:25 to 9:21 PM MT: seed 20261202
      // fell on the wide's Clear, 20261203 on the upright phone's, 20261204 on the wide's), so a seed whose four
      // windows all end by death is rare and the one seed would leave 20261202 for a far one or for none.
      // Whether round B2 made the level lighter is UNKNOWN here. The count of the tries is THROWN_TRIES.
      // To undo: take the four out of `apart` below and set `screens-run` again.
      still11: 'knightThrown', still12: 'knightThrown', still13: 'knightThrown', still14: 'knightThrown',
    },
    level: {
      still5: WARLORD_OF_LAND, still6: WARLORD_OF_LAND, still7: WARLORD_OF_LAND, still8: WARLORD_OF_LAND, still9: WARLORD_OF_LAND, still10: WARLORD_OF_LAND,
      still11: MIDDLE_OF_LAND, still12: MIDDLE_OF_LAND, still13: MIDDLE_OF_LAND, still14: MIDDLE_OF_LAND,
    },
    apart: {
      still5: { rider: 'none' }, still6: { rider: 'none' }, still7: { rider: 'none' }, still8: { rider: 'none' }, still9: { rider: 'none' }, still10: { rider: 'none' },
      still11: { rider: 'none', tries: THROWN_TRIES }, still12: { rider: 'none', tries: THROWN_TRIES }, still13: { rider: 'none', tries: THROWN_TRIES }, still14: { rider: 'none', tries: THROWN_TRIES },
    },
    apartSaid: 'the lead\'s words of Dec 7, 2026, 2:54 AM MT ("Seed 20261202 stays in every window": the Defeat inside a ring by way A) and 12:39 PM MT (on the level whose first boss is the Warlord) and of Dec 9, 2026, 9:20 PM MT ("The four stills of the knight thrown (screens-run still11 to still14) ride APART": each window\'s first seed whose ride of the middle level ends by death)',
    clipSeconds: 20,
    ruled: {
      clip: {
        said: 'the manager\'s ruling BUILD-41A, point 5 (b) (Dec 4, 2026, 12:42 AM MT)',
        moved: 'moved once, by its rule and by no hand: from the first chest of the ride that opens into an evolution to the one of them whose clip holds the most hands opened and closed, for the ruling\'s reason: a clip that shares its twenty seconds with the rider\'s shows the judge one thing twice',
      },
    },
  },
  // The clip is of a route and no ride (ROUTE_RULE): the built page pressed on from Main into a level. `passes`
  // are the screens the table's words name ("from Main through the World map and the Land view into a level",
  // kit/07-QUALITY-BAR.md), by their ids in the plan's lists: the check holds the page's walk against them.
  'screens-menus': {
    rider: 'none',
    views: { still1: 'screen:main_menu', still2: 'screen:world_map', still3: 'screen:loadout', still4: 'screen:store', clip: 'route:returning' },
    clipSeconds: 20,
    passes: { clip: ['main_menu', 'world_map', 'land_view'] },
  },
  'land-1': {
    rider: 'none',
    views: { still1: 'densestCrowd', still2: 'firstBossMarks', still3: 'lordLaterPhase', still4: 'namedEliteChestDrop', clip: 'firstBossWarning' },
    level: { still1: MIDDLE_OF_LAND, still2: MIDDLE_OF_LAND, still3: LORD_OF_LAND, clip: MIDDLE_OF_LAND },
    clipSeconds: 20,
    apart: { still3: { rider: 'all' } },
    apartSaid: 'the lead\'s ruling of Dec 4, 2026, 3:27 PM MT (the land\'s lord in a later phase: "a ride by a rider of the plan that meets the land\'s lord in a later phase")',
  },
};

/** The unit of the plan that stands for a land: the first land's. Every other land's unit rides its plan. */
export const LAND_PLAN = 'land-1';
/** What the name of a land's unit begins with in config/showcase.json: the plan's land unit without its count. */
const LAND_UNIT_HEAD = LAND_PLAN.slice(0, LAND_PLAN.lastIndexOf('-') + 1);
/**
 * The rider of a land beyond the first: the rider of the expected purchases (bots/plan.ts, RIDER_NAMES).
 * PICK (kit/07-QUALITY-BAR.md l.97 leaves the ride of a view to the Builder; the first land rides as the rider
 * who has bought nothing, the start of a new save, and no new save stands in a later land; the lead's word of
 * Dec 9, 2026, 1:06 AM MT: "YES as a pick, to undo in one table ... It is ruled for good when the views of land
 * 2 are set"): to undo, name another rider here. The view that rides apart keeps the rider its line names.
 */
export const LAND_BEYOND_RIDER = 'expected';
/** The plan of a land beyond the first: the first land's, view for view and word for word, with the rider above. */
const LAND_BEYOND = { ...PLAN[LAND_PLAN], rider: LAND_BEYOND_RIDER };

/**
 * The plan of a unit: its own (PLAN), or the first land's for the unit of a land beyond the first (the lead's
 * word of Dec 9, 2026, 1:06 AM MT: "the plan of a land by its unit (land-2 to land-8 as land-1 is)"), where the
 * words of a level are read in the unit's own land (levelsOfUnit). Undefined for a unit with no plan. A unit is
 * a land's here by its name's beginning; that the config holds it and that its land is in the data is asked
 * where a unit is set (unitsAsked, landOfUnit).
 * @param {string} unit
 */
export function planOf(unit) {
  if (Object.hasOwn(PLAN, unit)) return PLAN[unit];
  if (typeof unit === 'string' && unit !== LAND_PLAN && unit.startsWith(LAND_UNIT_HEAD) && unit.length > LAND_UNIT_HEAD.length) return LAND_BEYOND;
  return undefined;
}

/**
 * The land of the data a unit of the config stands for: the land whose name is the unit's name
 * (config/showcase.json, units.<id>.name; the data's lands, `tables.levels[].name`), or null for a unit of no
 * land. No count of a land is read from the unit's own name.
 * @param {string} unit
 * @param {{ units?: Record<string, { name?: string }> }} cfg config/showcase.json
 * @param {{ tables: { levels: { name: string }[] } }} data the rules' data
 */
export function landOfUnit(unit, cfg, data) {
  const name = cfg.units?.[unit]?.name;
  if (typeof name !== 'string') return null;
  return data.tables.levels.find((land) => land.name === name) ?? null;
}

/**
 * The levels of the land a unit stands for, in the data's order, by the riders' own naming of a level
 * (bots/levels-ride.ts, everyLevel, asked of one land). Throws in a plain sentence for a unit the config does
 * not hold and for a unit of no land.
 * @param {string} unit
 * @param {object} cfg config/showcase.json
 * @param {{ tables: { levels: object[] } }} data the rules' data
 * @param {(data: any) => string[]} everyLevel
 */
export function levelsOfUnit(unit, cfg, data, everyLevel) {
  if (!cfg.units?.[unit]) throw new Error(`There is no unit "${unit}" in ${CONFIG}.`);
  const land = landOfUnit(unit, cfg, data);
  if (land === null) throw new Error(`The unit ${unit} (${cfg.units[unit].name ?? 'no name'}) names no land of the data (${data.tables.levels.map((l) => l.name).join(', ')}).`);
  const levels = everyLevel({ ...data, tables: { ...data.tables, levels: [land] } });
  if (levels.length === 0) throw new Error(`The land ${land.name} of the unit ${unit} holds no level.`);
  return levels;
}

/**
 * Every unit the command can set or check: the units with a plan of their own, then the units of the config
 * that stand for a land beyond the first, in the config's order.
 * @param {object} cfg config/showcase.json
 * @param {object} data the rules' data
 */
export function plannedUnits(cfg, data) {
  return [...Object.keys(PLAN), ...Object.keys(cfg.units ?? {}).filter((u) => !Object.hasOwn(PLAN, u) && planOf(u) !== undefined && landOfUnit(u, cfg, data) !== null)];
}

/**
 * The units a word of `--set` asks for. `all` is every unit with a plan of its own, as it was before a land
 * beyond the first had one: the lands beyond are set by their names alone (the lead's ruling of Dec 4, 2026,
 * 3:27 PM MT sets a land's views before the unit's first round, not with the others). A unit with no plan is
 * refused in a plain sentence that names the units there are.
 * @param {string} word `all`, or unit names with commas between
 * @param {object} cfg config/showcase.json
 * @param {object} data the rules' data
 */
export function unitsAsked(word, cfg, data) {
  const known = plannedUnits(cfg, data);
  const units = word === ALL ? Object.keys(PLAN) : String(word).split(',').map((s) => s.trim()).filter(Boolean);
  const unknown = units.filter((u) => !known.includes(u));
  if (units.length === 0 || unknown.length) throw new Error(`This command sets ${known.join(', ')}${unknown.length ? `; it has no plan for "${unknown.join('", "')}" yet` : ''}.`);
  return units;
}

/**
 * The level a planned view rides: the data's first level, a new save's first Ride, unless the plan gives the
 * view a word (`level`). MIDDLE_OF_LAND is, of the levels of the first level's land in the data's order, the
 * middle one, the earlier of the two where the count is even. LORD_OF_LAND is the first of them that ends
 * with a lord, as `lordOf` reads a level (the riders' own reading: bots/command.ts, levelFactsOf).
 * WARLORD_OF_LAND is the first of them, the land's lowest, whose first fight is the Warlord's in his plain
 * form, as `firstBossOf` reads a level's first fight from the data's rows: its role (WARLORD_ROLE) and its
 * flag of the stronger form (`row.strongerForm`; the data gives the two forms one role and one card, and
 * tells them apart by the flag alone). A land with no such level is refused in a plain sentence, with no fall
 * to another level, and so is a Warlord's row that does not say its form. No level is typed: a word the plan
 * does not know is refused, and so is a land that does not hold the first level.
 * @param {string | undefined} word the plan's word for the view, or none
 * @param {string} first the data's first level
 * @param {string[]} land the levels of the first level's land, in the data's order
 * @param {(level: string) => boolean} [lordOf] whether a level ends with a lord; asked for LORD_OF_LAND alone
 * @param {(level: string) => { role?: string, strongerForm?: boolean } | null} [firstBossOf] the row of a level's first fight, or null where it has none; asked for WARLORD_OF_LAND alone
 */
export function levelOfWord(word, first, land, lordOf, firstBossOf) {
  if (word === undefined) return first;
  if (!LEVEL_WORDS.includes(word)) throw new Error(`The plan names a level by the word "${word}", and the words there are for a level beyond the first are ${LEVEL_WORDS.join(', ')}.`);
  if (!Array.isArray(land) || !land.includes(first)) throw new Error(`The levels of the first land (${Array.isArray(land) ? land.join(', ') : 'none'}) do not hold the data's first level ${first}.`);
  if (word === LORD_OF_LAND) {
    if (typeof lordOf !== 'function') throw new Error(`The word "${LORD_OF_LAND}" is asked with no reader of a level's lord.`);
    const lords = land.find((level) => lordOf(level) === true);
    if (lords === undefined) throw new Error(`No level of the first land (${land.join(', ')}) ends with a lord.`);
    return lords;
  }
  if (word === WARLORD_OF_LAND) {
    if (typeof firstBossOf !== 'function') throw new Error(`The word "${WARLORD_OF_LAND}" is asked with no reader of a level's first boss.`);
    const his = land.find((level) => {
      const row = firstBossOf(level);
      if (row === null || row === undefined || row.role !== WARLORD_ROLE) return false;
      if (typeof row.strongerForm !== 'boolean') throw new Error(`The first fight of the level ${level} is the ${WARLORD_ROLE}'s, and its row does not say whether he stands in his stronger form.`);
      return row.strongerForm === false;
    });
    if (his === undefined) throw new Error(`No level of the first land (${land.join(', ')}) begins its fights with the ${WARLORD_ROLE} in his plain form.`);
    return his;
  }
  return land[Math.floor((land.length - 1) / 2)];
}

/**
 * The reader of a level's first fight that WARLORD_OF_LAND is asked with: the fight's row as the data holds it
 * (its `role`, its `strongerForm`), or null for a level with no fight.
 * @param {{ level(id: string): { fights: { row: object }[] } }} data the rules' data
 */
export const firstBossRowOf = (data) => (level) => data.level(level).fights[0]?.row ?? null;

/** The plan's word for the level of a unit's view, or undefined where it rides the data's first. */
export const levelWordOf = (unit, view) => planOf(unit)?.level?.[view];

/**
 * The levels of the land that holds a level, in the data's order, by the riders' own naming of a level
 * (bots/levels-ride.ts, everyLevel, asked of one land at a time). Throws where no land holds it.
 * @param {{ tables: { levels: object[] } }} data the rules' data
 * @param {(data: any) => string[]} everyLevel
 * @param {string} level
 */
export function landOf(data, everyLevel, level) {
  for (const land of data.tables.levels) {
    const ids = everyLevel({ ...data, tables: { ...data.tables, levels: [land] } });
    if (ids.includes(level)) return ids;
  }
  throw new Error(`No land of the data holds the level ${level}.`);
}
/** The rule that is no moment of a ride: the screen the game's page opens on, read from the page itself. */
export const FIRST_SCREEN = 'firstScreen';
/** The rule of a screen by its id in the plan's lists, at the first moment the list gives it: `screen:main_menu`. */
export const SCREEN_RULE = 'screen:';
/** The id of the screen a rule names, or null for a rule of another kind. */
export const screenOfRule = (rule) => (typeof rule === 'string' && rule.startsWith(SCREEN_RULE) && rule.length > SCREEN_RULE.length ? rule.slice(SCREEN_RULE.length) : null);
/** True for a rule whose view is a screen and no moment of a ride. */
export const isScreenRule = (rule) => rule === FIRST_SCREEN || screenOfRule(rule) !== null;
/**
 * The rule of a clip of a route (tools/lib/views-read.mjs, CLIP_ROUTES): `route:returning`. Its view is no
 * moment of a ride: the built page is pressed on by a finger from the route's first screen into a level
 * (tools/views.mjs, routeClip), for the unit's clip length, from the seed of the ride a view names for the
 * level the route enters (routeSeedOf), or from the seed the set begins with where no view names one.
 */
export const ROUTE_RULE = 'route:';
/** The route a rule names, or null for a rule of another kind. */
export const routeOfRule = (rule) => (typeof rule === 'string' && rule.startsWith(ROUTE_RULE) && rule.length > ROUTE_RULE.length ? rule.slice(ROUTE_RULE.length) : null);
/** True for a rule whose view is a clip of a route. */
export const isRouteRule = (rule) => routeOfRule(rule) !== null;

const roundSecond = (step, hz) => {
  const second = Number(secondOfStep(step, hz).toFixed(SECOND_PLACES));
  if (stepOfSecond(second, hz) !== step) throw new Error(`Step ${step} has no second of ${SECOND_PLACES} places at ${hz} steps a second that names it alone.`);
  return second;
};

/** A length of steps in seconds, to the places a second is written with. */
const lengthOf = (steps, hz) => Number(secondOfStep(steps, hz).toFixed(SECOND_PLACES));

/** A view's own ride where the plan lists it as riding apart from the one seed ({ rider, ask?, tries? }), else null. */
export const apartOf = (unit, view) => planOf(unit)?.apart?.[view] ?? null;
/**
 * How many seeds after the one seed are tried for a view that rides apart: the count its line of the plan holds
 * (`tries`), else what the command was asked (`--tries`, TRIES).
 * PICK (the lead's word of Dec 9, 2026, 9:20 PM MT names "a cap on the tries written in the table" and not how
 * it stands beside `--tries`): the table's count stands for its view whatever the command is asked, so that the
 * set gives the same answer with and without the word; to undo, take the lesser of the two here.
 * @param {string} unit @param {string} view @param {number} asked
 */
export const apartTriesOf = (unit, view, asked) => apartOf(unit, view)?.tries ?? asked;
/**
 * Whether a view that rides apart tries its n-th seed after the one seed (n from 1), by the count of its tries
 * (apartTriesOf): the rule by which a set made with `--jobs` asks a seed of the pool before it comes to it (the
 * first seed of every such view, and the seed AHEAD of the one it waits for), so that no hand rides a seed the
 * view never tries. False for a view that rides on the one seed.
 * @param {string} unit @param {string} view @param {number} n @param {number} asked what the command was asked (`--tries`)
 */
export const apartTriesSeed = (unit, view, n, asked) => apartOf(unit, view) !== null && n >= 1 && n <= apartTriesOf(unit, view, asked);
/**
 * The plain sentence of a view that rides apart and found no ride inside its tries: the count tried, the seed
 * they come after, the ride asked, the view with its rule, the WINDOW by its name, and what each seed lacked.
 * @param {{ tries: number, after: number, level: string, rider: string, window: string, unit: string, view: string, rule: string, lacked: string[] }} a
 */
export const apartLackWords = (a) => `No seed of ${a.tries} after ${a.after} gives a ride of ${a.level} (rider ${a.rider}, ${a.window}) that shows ${a.unit} ${a.view} (${a.rule}) in the window ${a.window}:\n  ${a.lacked.join('\n  ')}`;

/**
 * What a unit's rules are asked with: the length of its clip in steps, where the plan gives the unit one, and
 * for a view that rides apart what its own line of the plan asks.
 */
export const askOf = (unit, hz, view) => ({
  ...(planOf(unit).clipSeconds > 0 ? { clipSteps: stepOfSecond(planOf(unit).clipSeconds, hz) } : {}),
  ...(apartOf(unit, view)?.ask ?? {}),
});

/** The window of each planned view of a unit: the config's, or the unit's first still's where the config leaves it open. */
export function windowsOfUnit(unit, cfg) {
  const views = cfg.units?.[unit]?.views;
  if (!views) throw new Error(`There is no unit "${unit}" with views in ${CONFIG}.`);
  const first = Object.entries(views).find(([name, v]) => kindOf(name) === 'still' && v && typeof v.window === 'string');
  if (!first) throw new Error(`No still of ${unit} names a window.`);
  const out = {};
  for (const name of Object.keys(planOf(unit).views)) {
    if (!views[name]) throw new Error(`units.${unit}.views holds no view "${name}".`);
    out[name] = typeof views[name].window === 'string' ? views[name].window : first[1].window;
  }
  return out;
}

/**
 * The window of a unit's clip of a route: the config's where it names one, else the window of the unit's first
 * still that takes a finger.
 * PICK (kit/07-QUALITY-BAR.md's table names no window for the menus' clip; the route is pressed on by a
 * finger, tools/views.mjs): to undo, write the window into the config's view, which is kept.
 * @param {string} unit
 * @param {object} cfg
 * @param {(window: string) => boolean} takesFinger
 */
export function routeWindowOf(unit, cfg, takesFinger) {
  const views = cfg.units?.[unit]?.views;
  if (!views) throw new Error(`There is no unit "${unit}" with views in ${CONFIG}.`);
  const planned = Object.entries(planOf(unit)?.views ?? {}).find(([, rule]) => isRouteRule(rule));
  if (!planned) throw new Error(`The plan of ${unit} holds no clip of a route.`);
  const own = views[planned[0]]?.window;
  if (typeof own === 'string') return own;
  const still = Object.entries(views).find(([name, v]) => kindOf(name) === 'still' && v && typeof v.window === 'string' && takesFinger(v.window));
  if (!still) throw new Error(`No still of ${unit} is in a window that takes a finger, and its clip of a route is pressed on by one.`);
  return still[1].window;
}

/** True for a window of the config that takes a finger, by the plan's reference shapes (tools/lib/game-page.mjs). */
const takesFingerIn = (cfg) => (name) => {
  try { return windowsAsked([name], cfg)[0].touch === true; } catch { return false; }
};

/**
 * The planned clips of a route as the check holds them: for each, what the config holds (route, window, seed,
 * the level its route enters, length, the ride of its level), the screens the plan says the route passes, and `fault`: null, or in words what the config lacks
 * or where it parts from the plan. No browser is opened here.
 * @param {object} cfg config/showcase.json
 * @param {(window: string) => boolean} takesFinger
 */
export function routeViews(cfg, takesFinger) {
  const names = Object.keys(configWindows(cfg));
  const out = [];
  for (const [unit, plan] of Object.entries(PLAN)) {
    for (const [view, rule] of Object.entries(plan.views)) {
      if (!isRouteRule(rule)) continue;
      const held = cfg.units?.[unit]?.views?.[view] ?? {};
      const row = {
        unit, view, rule,
        route: typeof held.route === 'string' ? held.route : null,
        window: typeof held.window === 'string' ? held.window : null,
        seed: Number.isInteger(held.seed) ? held.seed : null,
        level: typeof held.level === 'string' ? held.level : null,
        lengthSeconds: typeof held.lengthSeconds === 'number' ? held.lengthSeconds : null,
        ride: typeof held.ride === 'string' ? held.ride : null,
        passes: [...(plan.passes?.[view] ?? [])],
        fault: null,
      };
      try {
        if (row.route === null) throw new Error('the config holds no route for it');
        if (row.route !== routeOfRule(rule)) throw new Error(`the config holds the route ${row.route}, and the plan asks for the route ${routeOfRule(rule)}`);
        if (!CLIP_ROUTES.includes(row.route)) throw new Error(`the route ${row.route} is no route a clip rides (${CLIP_ROUTES.join(', ')})`);
        if (row.window === null || !names.includes(row.window)) throw new Error(`the config holds no window of the config for it (${held.window === undefined ? 'none' : String(held.window)})`);
        if (!takesFinger(row.window)) throw new Error(`the config holds the window ${row.window}, which takes no finger, and the route is pressed on by one`);
        if (row.seed === null) throw new Error('the config holds no seed for it');
        if (row.lengthSeconds !== plan.clipSeconds) throw new Error(`the config holds a clip of ${row.lengthSeconds === null ? 'no length' : `${row.lengthSeconds} s`}, and the plan gives ${plan.clipSeconds} s`);
        const lacks = viewLacks({ name: view, kind: kindOf(view), view: held }, names);
        if (lacks.length) throw new Error(`the view lacks ${lacks.join(', ')}`);
      } catch (e) {
        row.fault = e.message;
      }
      out.push(row);
    }
  }
  return out;
}

/**
 * The ride that steers the level of a route's clip (tools/views.mjs, routeClip, `ride`): the judged ride of the
 * level the route enters, in the clip's window, on the clip's seed, by the unit's rider, where a view of a ride
 * names it; the first of `named` wins. None where no view names one: the level is then steered by nothing.
 * PICK (kit/07-QUALITY-BAR.md's table, "from Main through the World map and the Land view into a level", names
 * no ride for the level; the lead's word of Dec 6, 2026, 3:52 PM MT: "the level part steered by the tape of the
 * judged ride"): a ride a view names is held by the check of that view, so the tape is one the list already
 * stands on. To undo: take `ride` out of the config's view and this call out of the set.
 * @param {{ unit: string, window: string, seed: number }} row
 * @param {string} level the level the route enters on the built page
 * @param {string[]} named the paths of the replays the views of a ride name, the ones of this set first
 * @returns {string | null}
 */
export function routeRideOf(row, level, named) {
  const name = replayName(level, planOf(row.unit).rider, row.seed, row.window);
  return named.find((path) => typeof path === 'string' && path.slice(path.lastIndexOf('/') + 1) === name) ?? null;
}

/**
 * The seed a route's clip enters its level on: the seed of the judged ride of that level, in the clip's window,
 * by the unit's rider, that a view of a ride names; the lowest where the views name several, whatever their
 * order; `start` where no view names one.
 * PICK (the lead's word of Dec 12, 2026, 7:38 AM MT, cap82, on the keeper's row O3312: "the clip takes the
 * upright ride of Level 1 of Land 1 that the set holds, with its tape"; the lowest of several is this tool's
 * own pick, since a set passes over seeds from its first and the lowest is the one nearest it): the clip rode
 * the seed the set begins with before, and stood unsteered once the rides of its level were stored on later
 * seeds. To undo: give `start` back in the set's rows of a route and take the seed's line out of routeFault.
 * @param {{ unit: string, window: string }} row
 * @param {string} level the level the route enters on the built page
 * @param {string[]} named the paths of the replays the views of a ride name
 * @param {number | null} start the seed where no view names a ride of the level
 * @returns {number | null}
 */
export function routeSeedOf(row, level, named, start) {
  const [head, tail] = replayName(level, planOf(row.unit).rider, '\n', row.window).split('\n');
  let lowest = null;
  for (const path of named) {
    if (typeof path !== 'string') continue;
    const name = path.slice(path.lastIndexOf('/') + 1);
    if (name.length <= head.length + tail.length || !name.startsWith(head) || !name.endsWith(tail)) continue;
    const digits = name.slice(head.length, name.length - tail.length);
    if (!/^[0-9]+$/.test(digits)) continue;
    const seed = Number(digits);
    if (replayName(level, planOf(row.unit).rider, seed, row.window) !== name) continue;
    if (lowest === null || seed < lowest) lowest = seed;
  }
  return lowest ?? start;
}

/** What the set says of the ride of a route's level: the ride by its path, or that nothing steers the level and why. */
export const routeRideWords = (f) => (typeof f.ride === 'string'
  ? `its level ${f.level} is entered on the seed ${f.seed} of the ride the views name for it in ${f.window}, and ridden by the tape of ${f.ride}`
  : `its level ${f.level} is steered by no ride: no view of a ride names one of ${f.level} in ${f.window} on the seed ${f.seed}`);

/** The paths of the replays the views of a config name (`replay`), in the config's order; `except`: units left out. */
export function ridesNamed(cfg, except = []) {
  const out = [];
  for (const [id, unit] of Object.entries(cfg.units ?? {})) {
    if (except.includes(id)) continue;
    for (const view of Object.values(unit?.views ?? {})) if (view && typeof view.replay === 'string' && !out.includes(view.replay)) out.push(view.replay);
  }
  return out;
}

/**
 * The page's walk held against a clip of a route: null where the built page passes every screen the plan names,
 * in the plan's order, enters a level on the config's seed, that level the one the config holds, that seed the
 * one the rule gives (routeSeedOf: the seed of the ride a view names for the level), and the config holds for
 * that level the ride the rule gives (routeRideOf: a ride where a view names one, else none); else the words.
 * @param {{ unit: string, window: string | null, route: string | null, seed: number | null, level?: string | null, ride?: string | null, passes: string[] }} view routeViews()
 * @param {{ walked: string[], level: string | null, seed: number | null }} stands tools/views.mjs, routeWalk
 * @param {string[]} [named] the paths of the replays the views of a ride name (ridesNamed)
 */
export function routeFault(view, stands, named = []) {
  const went = `the built page went ${stands.walked.length ? stands.walked.join(', ') : 'nowhere'}`;
  const missing = view.passes.filter((id) => !stands.walked.includes(id));
  if (missing.length) return `the route ${view.route} in ${view.window} does not pass ${missing.join(', ')}: ${went}`;
  const places = view.passes.map((id) => stands.walked.indexOf(id));
  if (places.some((at, i) => i > 0 && at < places[i - 1])) return `the route ${view.route} in ${view.window} does not pass ${view.passes.join(', ')} in that order: ${went}`;
  if (stands.level === null) return `the route ${view.route} in ${view.window} enters no level: ${went}`;
  if (stands.seed !== view.seed) return `the route ${view.route} in ${view.window} enters ${stands.level} on the seed ${stands.seed}, and the config holds the seed ${view.seed}`;
  // The level the config holds for the clip (routeViews; the set's own row holds none yet and writes the page's).
  if (view.level !== undefined && view.level !== stands.level) return `the route ${view.route} in ${view.window} enters ${stands.level}, and the config holds ${view.level === null ? 'no level' : `the level ${view.level}`} for it; set ${view.unit} again`;
  // The seed the rule gives (routeSeedOf): the seed of the ride a view names for that level in the clip's window.
  const seed = routeSeedOf(view, stands.level, named, view.seed);
  if (seed !== view.seed) return `the route ${view.route} in ${view.window} enters ${stands.level}: the views name a ride of ${stands.level} in ${view.window} on the seed ${seed}, and the config holds the seed ${view.seed} for the clip, on which no ride steers its level; set ${view.unit} again`;
  const held = view.ride ?? null;
  const ride = routeRideOf(view, stands.level, named);
  if (held !== ride) {
    const holds = held === null ? 'the config holds no ride for it' : `the config holds the ride ${held}`;
    const gives = ride === null ? `no view of a ride names a ride of ${stands.level} in ${view.window} on the seed ${view.seed}` : `the ride of ${stands.level} in ${view.window} on the seed ${view.seed} that a view names is ${ride}`;
    return `the route ${view.route} in ${view.window} enters ${stands.level}: ${gives}, and ${holds}; set ${view.unit} again`;
  }
  return null;
}

/**
 * Routes walked on the built page, each in its window, with one site and one browser for all of them
 * (tools/views.mjs, routeWalk). Each answer is { walked, level, seed }, or { error } where `soft` is asked.
 * @param {{ window: string, route: string, seed: number }[]} asks
 * @param {object} cfg
 * @param {{ soft?: boolean }} [how]
 */
async function pageRoutes(asks, cfg, how = {}) {
  if (asks.length === 0) return [];
  ensureBuilt();
  const site = await serveDist();
  const launched = await launch({});
  const out = [];
  try {
    for (const ask of asks) {
      try {
        const [window] = windowsAsked([ask.window], cfg);
        const opened = await openGamePage(launched.browser, site.url, window, { needs: ROUTE_PAGE_NEEDS });
        try {
          out.push(await routeWalk(opened, window, { route: ask.route, seed: ask.seed }));
        } finally {
          await opened.close();
        }
      } catch (e) {
        if (how.soft !== true) throw e;
        out.push({ error: e.message ?? String(e) });
      }
    }
  } finally {
    await launched.browser.close();
    await site.close();
  }
  return out;
}

const git = (...words) => {
  try { return execFileSync('git', words, { cwd: at('.'), encoding: 'utf8' }).trim(); } catch { return ''; }
};

/**
 * Screens of the built page, each in its window, with one site and one browser for all of them: with no `open`,
 * the screen the page opens on, what a new visitor sees first; with `open`, that screen at that moment, which
 * must stand once the page is asked for it. Each answer is { screen, moment }, or { error } where `soft` is asked
 * and the page refused or stood elsewhere (the check names each such view and goes on to the next).
 * @param {{ window: string, open: { id: string, moment: string } | null }[]} asks
 * @param {object} cfg
 * @param {{ soft?: boolean }} [how]
 */
async function pageScreens(asks, cfg, how = {}) {
  if (asks.length === 0) return [];
  ensureBuilt();
  const site = await serveDist();
  const launched = await launch({});
  const out = [];
  try {
    for (const { window: windowName, open } of asks) {
      try {
        const [window] = windowsAsked([windowName], cfg);
        const opened = await openGamePage(launched.browser, site.url, window, { needs: open === null ? ['screen'] : ['screen', 'openScreen'] });
        try {
          if (open !== null) await call(opened.page, 'openScreen', open.id, open.moment);
          const screen = await call(opened.page, 'screen');
          if (!screen || typeof screen.id !== 'string') throw new Error('the page names no screen as it opens');
          if (open !== null && (screen.id !== open.id || screen.moment !== open.moment)) throw new Error(`the page was asked for the screen ${open.id}/${open.moment} in ${windowName}, and ${screen.id}/${screen.moment} stands`);
          out.push({ screen: screen.id, moment: typeof screen.moment === 'string' ? screen.moment : null });
        } finally {
          await opened.close();
        }
      } catch (e) {
        if (how.soft !== true) throw e;
        out.push({ error: e.message ?? String(e) });
      }
    }
  } finally {
    await launched.browser.close();
    await site.close();
  }
  return out;
}

/**
 * A screen of the built page in a window: with no `open`, the screen the page opens on, what a new visitor sees
 * first; with `open`, that screen at that moment, which must stand once the page is asked for it.
 * @param {string} windowName
 * @param {object} cfg
 * @param {{ id: string, moment: string } | null} [open]
 */
async function pageScreen(windowName, cfg, open = null) {
  const [stands] = await pageScreens([{ window: windowName, open }], cfg);
  return stands;
}

/** Where the check's pictures of the roads are written: under a folder git ignores, and read by nothing. */
const ROADS_OUT = 'out/work/judged/check-roads';

/**
 * The views of a screen that the config holds by a road (`road`: tools/lib/views-read.mjs, roadLacks), each
 * walked on the built page by the views' own engine (tools/views.mjs, writeWindow): from the route's first
 * screen by the road's presses, and where the road names a ride, on the save that ride leaves when it is ridden
 * on the page itself (one ride for every view that names it). Each answer is { screen, moment }, the screen that
 * stood when the picture was taken, or { error } where the road could not be walked to it.
 * @param {{ unit: string, view: string, window: string, held: object }[]} asks
 * @param {object} cfg
 */
async function pageRoads(asks, cfg) {
  if (asks.length === 0) return [];
  ensureBuilt();
  const site = await serveDist();
  const launched = await launch({});
  const out = [];
  try {
    for (const ask of asks) {
      try {
        const [window] = windowsAsked([ask.window], cfg);
        const jobs = [{ entry: { name: `${ask.unit}.${ask.view}`, kind: 'still', view: ask.held }, replay: null }];
        const [drawn] = await writeWindow(launched.browser, site.url, window, jobs, null, null, ROADS_OUT, false, null, () => launch({}));
        if (drawn.fault) throw new Error(drawn.fault);
        out.push({ screen: drawn.screen.id, moment: typeof drawn.screen.moment === 'string' ? drawn.screen.moment : null });
      } catch (e) {
        out.push({ error: e.message ?? String(e) });
      }
    }
  } finally {
    await launched.browser.close();
    await site.close();
  }
  return out;
}

/**
 * The planned views of a screen as the check opens them (the lead's rule of Dec 4, 2026, 3:27 PM MT, (c): "a
 * view of a screen with no ride (window, screen, moment) is set by those three, and its proof is that the view
 * tool draws it on the built page"; his word of 3:33 PM MT: "judged.mjs --check opens the six too, one command
 * for all 28 set views"). For each, in the plan's order: the window, the screen and the moment the config holds,
 * how the page is asked for it (`open`: the screen's id at the first moment the plan's lists give it, as the
 * setter asks; null for the first screen, which is the page as it opens with nothing asked), and `fault`: null,
 * or in words what the config lacks of the three or where it parts from the rule that set it.
 * A view the config holds by a `road` is asked nothing from outside (`open` null, `road` and `held` given): it
 * is the screen as a player meets it, reached by the road's presses (tools/views.mjs), and stands on whichever
 * of the screen's moments the road reaches; the check walks the road.
 * No browser is opened here.
 * @param {object} cfg config/showcase.json
 * @param {{ read: (file: string) => string, has?: (file: string) => boolean }} io
 */
export function screenViews(cfg, io) {
  const names = Object.keys(cfg.windows ?? {});
  const out = [];
  for (const [unit, plan] of Object.entries(PLAN)) {
    for (const [view, rule] of Object.entries(plan.views)) {
      if (!isScreenRule(rule)) continue;
      const held = cfg.units?.[unit]?.views?.[view] ?? {};
      const id = screenOfRule(rule);
      const row = {
        unit, view, rule,
        window: typeof held.window === 'string' ? held.window : null,
        screen: typeof held.screen === 'string' ? held.screen : null,
        moment: typeof held.moment === 'string' ? held.moment : null,
        open: null, fault: null,
        // The view as the config holds it, where it is reached by a road: the check walks it (pageRoads).
        ...(held.road === undefined ? {} : { road: held.road, held }),
      };
      try {
        if (id !== null && held.road === undefined) row.open = { id, moment: firstMomentOf(io, id) };
        if (row.window === null || !names.includes(row.window)) throw new Error(`the config holds no window of the config for it (${held.window === undefined ? 'none' : String(held.window)})`);
        if (row.screen === null) throw new Error('the config holds no screen for it');
        if (row.moment === null) throw new Error('the config holds no moment for it');
        if (held.road !== undefined) {
          // A SCREEN AS A PLAYER MEETS IT (the mapper's row O2324): the config's road is whole, its screen is the
          // plan's, its moment one of the moments the plan's lists give that screen (the one the road reaches,
          // which the walk on the built page proves), and the ride of its save, where it names one, a file.
          const lacks = roadLacks(held.road);
          if (lacks.length) throw new Error(`the config's road lacks ${lacks.join('; ')}`);
          if (id === null) throw new Error('the config holds a road for the first screen, which is the page as it opens with nothing asked');
          if (row.screen !== id) throw new Error(`the config holds the screen ${row.screen}, and the plan asks for the screen ${id}`);
          if (!momentsOf(io, id).includes(row.moment)) throw new Error(`the config holds the moment ${row.moment}, and the plan's lists give ${id} no such moment`);
          if (typeof held.road.ridden === 'string' && typeof io.has === 'function' && !io.has(held.road.ridden)) throw new Error(`the config's road names the ride ${held.road.ridden}, and there is no such file`);
        }
        if (row.open !== null && row.screen !== row.open.id) throw new Error(`the config holds the screen ${row.screen}, and the plan asks for the screen ${row.open.id}`);
        if (row.open !== null && row.moment !== row.open.moment) throw new Error(`the config holds the moment ${row.moment}, and the first moment of ${row.open.id} in the plan's lists is ${row.open.moment}`);
      } catch (e) {
        row.fault = e.message;
      }
      out.push(row);
    }
  }
  return out;
}

/**
 * The page's answer held against a view of a screen: null where the built page stands on the screen and the
 * moment the config holds, else the words that name both.
 * @param {{ window: string | null, screen: string | null, moment: string | null }} view screenViews()
 * @param {{ screen: string | null, moment: string | null }} stands
 */
export function screenFault(view, stands) {
  if (stands.screen === view.screen && stands.moment === view.moment) return null;
  return `the config holds the screen ${view.screen}/${view.moment} in ${view.window}, and the built page stands on ${stands.screen ?? 'none'}/${stands.moment ?? 'none'}`;
}

/** What a ride's trace is made with (tools/lib/judged-ride.mjs, traceOf): the measures of the rules and the rig. */
async function measuresOf(rules) {
  return { ...(await traceMeasures(rules)), ...(await flashMeasures(rules)), picture: await pictureMeasures(rules), chestShow: await chestShowOf(rules) };
}

/** What a ride reads of the repo: a file's text, and whether a file is there. */
const repoIo = () => ({ read: (file) => readFileSync(at(file), 'utf8'), has: (file) => existsSync(at(file)) });

/**
 * One ride of a level in a window, played again from its file and read: what a view's rule is asked on. It hangs
 * on what it is asked alone (the level, the rider, the seed, the window, the build's name), on the rules and on
 * the config's windows: so it is the same made here or by another process of the command (`--jobs`, rideHand).
 * @param {{ sim: object, data: object }} rules
 * @param {object} cfg the config
 * @param {{ read: (file: string) => string, has: (file: string) => boolean }} io
 * @param {object} measures measuresOf(rules)
 * @param {{ level: string, rider: string, seed: number, window: string, buildCommit: string }} ask
 */
export async function rideWhole(rules, cfg, io, measures, ask) {
  const { level, rider, seed, window } = ask;
  const hz = rules.data.stepHz;
  const start = await windowStart(rules, cfg, window);
  const began = process.hrtime.bigint();
  // The judged rider waits through the show of the first chest of each ride (the lead's order of Dec 6, 2026,
  // 9:35 PM MT; tools/lib/judged-ride.mjs, waitingRun), and the ride played again from its file must say so.
  const replay = await recordRide(rules, io, { level, rider, seed, start, buildCommit: ask.buildCommit, waitsFirstChest: true });
  const again = checkFile(rules, replay);
  if (!again.equal) throw new Error(`The ride of ${level} (rider ${rider}, seed ${seed}, ${window}) does not play again from its file: ${differenceWords(again)}`);
  const { trace, state, firstChest } = traceOf(rules, replay, measures);
  const unwaited = firstChestFault(firstChest);
  if (unwaited !== null) throw new Error(`The ride of ${level} (rider ${rider}, seed ${seed}, ${window}): ${unwaited}`);
  const end = await endScreen(rules, io, state);
  const wayOut = await wayOutOf(rules, io, state);
  const seconds = Number(process.hrtime.bigint() - began) / 1e9;
  const how = `${replay.end.route} at step ${replay.steps} (${secondOfStep(replay.steps, hz).toFixed(1)} s), the screen ${end.title}`;
  return { level, rider, seed, window, capRow: start.capRow, replay, trace, moments: [], end, wayOut, name: replayName(level, rider, seed, window), checkpoints: again.checkpoints, how, seconds, view: start.view };
}

/**
 * A hand of a set that rides with `--jobs`: this command started by itself with `--ride-hand`. It opens the rules
 * once, rides each ride it is sent (rideWhole) and answers with what the ride made, or with its fault's words.
 */
async function rideHand() {
  if (typeof process.send !== 'function') {
    throw new Error('--ride-hand is the word this command starts its own riding processes with (`--set <units> --jobs N`): started by hand it has no one to answer.');
  }
  const cfg = readJson(CONFIG);
  const rules = await openRules();
  try {
    const io = repoIo();
    const measures = await measuresOf(rules);
    let line = Promise.resolve();
    process.on('message', (sent) => {
      line = line.then(async () => {
        try {
          process.send({ made: await rideWhole(rules, cfg, io, measures, sent.ask) });
        } catch (e) {
          process.send({ error: String(e?.message ?? e) });
        }
      });
    });
    await new Promise((gone) => process.on('disconnect', gone));
    return 0;
  } finally {
    await rules.close();
  }
}

/**
 * The rides of the units asked for, each window once, all of one seed: the first seed whose rides show every
 * view planned in their windows. Gives the rides (each with the screen its end stands on) and, for each unit,
 * its views as found.
 */
async function ride(units, cfg, rules, ask) {
  const hz = rules.data.stepHz;
  // The first level of the first land, as the data gives a new save's first Ride; a view the plan gives a
  // word of its own rides the level the word names (levelOfWord).
  const level = rules.sim.firstRideStart(rules.data).level;
  const bots = await rules.load(BOTS);
  const land = landOf(rules.data, bots.everyLevel, level);
  // A unit of a land beyond the first rides its own land: the land's first level where the plan gives the view no
  // word, and the word read in that land's levels (planOf, levelsOfUnit).
  const landsOf = new Map();
  const levelsOf = (unit) => {
    if (Object.hasOwn(PLAN, unit)) return land;
    if (!landsOf.has(unit)) landsOf.set(unit, levelsOfUnit(unit, cfg, rules.data, bots.everyLevel));
    return landsOf.get(unit);
  };
  const levelOf = (unit, view) => levelOfWord(levelWordOf(unit, view), Object.hasOwn(PLAN, unit) ? level : levelsOf(unit)[0], levelsOf(unit), (l) => bots.levelFactsOf(l, rules.data).lord, firstBossRowOf(rules.data));
  const io = repoIo();
  const measures = await measuresOf(rules);
  // What the rule of the knight thrown is asked with: the death moment and the call of his flight, of the data and the rig.
  const fall = { ...fallMeasures(rules, io), ...(await dropMeasures(rules)) };
  // What each window must show, over the units: [{ unit, view, rule }].
  const wanted = new Map();
  const windows = {};
  for (const unit of units) {
    windows[unit] = windowsOfUnit(unit, cfg);
    for (const [view, rule] of Object.entries(planOf(unit).views)) {
      if (isScreenRule(rule) || isRouteRule(rule) || apartOf(unit, view) !== null) continue;
      const key = `${planOf(unit).rider}\n${windows[unit][view]}\n${levelOf(unit, view)}`;
      if (!wanted.has(key)) wanted.set(key, []);
      wanted.get(key).push({ unit, view, rule });
    }
  }
  // One seed for every window (the lead's ruling of Dec 3, 2026, 2:37 AM MT: "the views are set by one seed,
  // the same for every window"; "no seed is ridden on until a window clears"). A seed is passed over, in
  // every window at once, only when a ride of it never shows one of the views asked of its window; how a
  // ride ends is never a reason.
  // One ride of the level in a window (rideWhole): ridden here, or, with `--jobs`, by a hand of the pool, where
  // the set waits for it at the place it rode it itself. The pool rides a ride once: a ride asked before the set
  // comes to it (below) is the ride the set then waits for.
  const pool = ask.pool ?? null;
  const askFor = (rider, window, seed, level) => ({ level, rider, seed, window, buildCommit: ask.buildCommit });
  const rideOnce = pool === null
    ? (rider, window, seed, level) => rideWhole(rules, cfg, io, measures, askFor(rider, window, seed, level))
    : (rider, window, seed, level) => pool.ask(askFor(rider, window, seed, level));
  const say = (r, tail) => console.log(`judged:   ${r.level}, ${r.window}, rider ${r.rider}, seed ${r.seed}: ${r.how}${tail}; ${r.seconds.toFixed(1)} s`);
  // A view's moment in a ride by its rule; a rule that asks a moment of the screen at the ride's end
  // (`endMoment`) is held against the screen the game's page picks there, and a ride that ends elsewhere lacks it.
  // A rule that asks how the ride ends (`endRoute`) is held against the ride's own end the same way.
  const findIn = (want, made) => {
    const m = findMoment(want.rule, made.trace, { ...askOf(want.unit, hz, want.view), ...fall });
    if (typeof m.endMoment === 'string' && made.end.moment !== m.endMoment) throw new Error(`the ride ends on the screen ${made.end.title} at the moment ${made.end.moment}, and the view is the moment ${m.endMoment}`);
    if (typeof m.endRoute === 'string' && made.replay.end.route !== m.endRoute) throw new Error(`the ride ends by ${made.replay.end.route}, and the view is of a ride that ends by ${m.endRoute}`);
    return m;
  };
  const sayKept = (r) => {
    say(r, `, ${r.checkpoints} checkpoints equal from its file, cap row ${r.capRow}, view ${r.view.w.toFixed(3)} by ${r.view.h.toFixed(3)}`);
    console.log(`judged:     ${wayOutWords(r.wayOut).replace(/^\s*- /, '')}`);
  };
  let rides = null;
  const passed = [];
  for (let n = 0; n < ask.tries && rides === null; n++) {
    const seed = ask.seed + n;
    const these = [];
    let lacks = null;
    // With `--jobs`: every ride of this seed is asked now, so that the hands ride them side by side; the loop
    // below waits for each in its own order and keeps or passes over as it did.
    if (pool !== null) for (const key of wanted.keys()) { const [rider, window, ofLevel] = key.split('\n'); void pool.ask(askFor(rider, window, seed, ofLevel)); }
    for (const [key, list] of wanted) {
      const [rider, window, ofLevel] = key.split('\n');
      const made = await rideOnce(rider, window, seed, ofLevel);
      for (const want of list) {
        try { made.moments.push({ ...want, ...findIn(want, made) }); } catch (e) { lacks = `${ofLevel}, ${window}: ${want.unit} ${want.view} (${want.rule}): ${e.message}`; break; }
      }
      if (lacks !== null) {
        say(made, `; LACKS ${lacks}`);
        break;
      }
      these.push(made);
      sayKept(made);
    }
    if (lacks !== null) {
      passed.push(`seed ${seed}: ${lacks}`);
      console.log(`judged:   seed ${seed} is passed over in every window`);
      continue;
    }
    rides = these;
  }
  if (rides === null) throw new Error(`No seed of ${ask.tries} from ${ask.seed} gives rides that show every view asked of them:\n  ${passed.join('\n  ')}`);
  for (const kept of rides) kept.passedOver = passed;
  // The views that ride apart (PLAN, `apart`): each from the first seed after the one seed whose ride in the
  // view's window, with the rider its line names, shows it. A ride two of them share is ridden once.
  const oneSeed = rides.length > 0 ? rides[0].seed : ask.seed;
  const others = [];
  // What a ride that was let go lacked, by the ride's name, the rule and what the rule was asked: a view that
  // asks the same of the same ride (a still with its list turned beside its window's plain still) is answered
  // from here, and the ride is not ridden a second time.
  const lackedBefore = new Map();
  // With `--jobs`: the first seed after the one seed is ridden for every view that rides apart (each is asked
  // it in any case), side by side.
  if (pool !== null) {
    for (const unit of units) {
      for (const view of Object.keys(planOf(unit).views)) {
        const apart = apartOf(unit, view);
        if (apartTriesSeed(unit, view, 1, ask.tries)) void pool.ask(askFor(apart.rider, windows[unit][view], oneSeed + 1, levelOf(unit, view)));
      }
    }
  }
  for (const unit of units) {
    for (const [view, rule] of Object.entries(planOf(unit).views)) {
      const apart = apartOf(unit, view);
      if (apart === null) continue;
      const window = windows[unit][view];
      const ofLevel = levelOf(unit, view);
      const lacked = [];
      let kept = null;
      const tries = apartTriesOf(unit, view, ask.tries);
      for (let n = 1; n <= tries && kept === null; n++) {
        const seed = oneSeed + n;
        const name = replayName(ofLevel, apart.rider, seed, window);
        const asked = `${name}\n${rule}\n${JSON.stringify(askOf(unit, hz, view))}`;
        if (lackedBefore.has(asked)) {
          lacked.push(`seed ${seed}: ${lackedBefore.get(asked)}`);
          continue;
        }
        const known = others.find((r) => r.name === name);
        // With `--jobs`: the seed after this one is ridden AHEAD, behind every ride asked for itself: it is the
        // ride this view asks next if this one lacks it, and no ride of the set if this one shows it.
        if (pool !== null && !known && apartTriesSeed(unit, view, n + 1, ask.tries)) void pool.ask(askFor(apart.rider, window, seed + 1, ofLevel), { ahead: true });
        const made = known ?? await rideOnce(apart.rider, window, seed, ofLevel);
        try {
          made.moments.push({ unit, view, rule, ...findIn({ unit, view, rule }, made) });
          kept = made;
        } catch (e) {
          lacked.push(`seed ${seed}: ${e.message}`);
          lackedBefore.set(asked, e.message);
          if (!known) say(made, `; LACKS ${unit} ${view} (${rule}): ${e.message}`);
        }
        if (kept !== null && !known) sayKept(made);
      }
      if (kept === null) throw new Error(apartLackWords({ tries, after: oneSeed, level: ofLevel, rider: apart.rider, window, unit, view, rule, lacked }));
      if (!others.includes(kept)) others.push(kept);
      (kept.apart ??= []).push({ unit, view, after: oneSeed, said: planOf(unit).apartSaid, lacked });
    }
  }
  rides.push(...others);
  const found = Object.fromEntries(units.map((u) => [u, {}]));
  for (const kept of rides) {
    for (const m of kept.moments) {
      const asksMoment = typeof m.endMoment === 'string';
      found[m.unit][m.view] = { window: kept.window, seed: kept.seed, level: kept.level, step: m.step, second: roundSecond(m.step, hz), ...(Number.isInteger(m.lengthSteps) ? { lengthSeconds: lengthOf(m.lengthSteps, hz) } : {}), ...(typeof m.limit === 'string' ? { limit: m.limit } : {}), ...(Number.isInteger(m.afterEnd) ? { afterEnd: m.afterEnd } : {}), words: m.atEnd ? `${m.words}: the screen ${kept.end.title}${asksMoment ? `, the moment ${kept.end.moment}` : ''}` : m.words, rule: m.rule, ride: kept, ...(m.atEnd ? { end: kept.end.title } : {}), ...(asksMoment ? { endMoment: kept.end.moment } : {}) };
    }
  }
  for (const unit of units) {
    for (const [view, rule] of Object.entries(planOf(unit).views)) {
      if (!isScreenRule(rule)) continue;
      // A view the config holds by a road is kept as it stands (viewsSet): the set opens no screen at a fixed
      // moment in its place, and the check walks its road.
      if (cfg.units?.[unit]?.views?.[view]?.road !== undefined) continue;
      const id = screenOfRule(rule);
      found[unit][view] = { window: windows[unit][view], rule, ...(await pageScreen(windows[unit][view], cfg, id === null ? null : { id, moment: firstMomentOf(io, id) })) };
    }
  }
  // The clips of a route: the window by its rule, the unit's clip length, and the route walked on the built page,
  // which must pass the screens the plan names and enter a level. Its seed is the seed of the ride a view names
  // for that level in the clip's window (routeSeedOf: of the rides of this set first, then of the replays the
  // views of the units not set now name), so the tape of that ride steers the level; where no view names one
  // it is the seed the set begins with. The level is learnt by a walk on the set's first seed; the walk is made
  // again on the ride's seed where that is another, and must enter the same level.
  for (const unit of units) {
    for (const [view, rule] of Object.entries(planOf(unit).views)) {
      if (!isRouteRule(rule)) continue;
      const row = { unit, view, rule, route: routeOfRule(rule), window: routeWindowOf(unit, cfg, takesFingerIn(cfg)), seed: ask.seed, lengthSeconds: planOf(unit).clipSeconds, passes: [...(planOf(unit).passes?.[view] ?? [])] };
      let [stands] = await pageRoutes([{ window: row.window, route: row.route, seed: row.seed }], cfg);
      let fault = routeFault(row, stands);
      if (fault !== null) throw new Error(`${unit} ${view} (${rule}): ${fault}`);
      const named = [...rides.map((r) => r.name), ...ridesNamed(cfg, units)];
      const seed = routeSeedOf(row, stands.level, named, ask.seed);
      if (seed !== row.seed) {
        const first = stands.level;
        row.seed = seed;
        [stands] = await pageRoutes([{ window: row.window, route: row.route, seed: row.seed }], cfg);
        fault = routeFault(row, stands);
        if (fault !== null) throw new Error(`${unit} ${view} (${rule}): ${fault}`);
        if (stands.level !== first) throw new Error(`${unit} ${view} (${rule}): the route enters ${first} on the seed ${ask.seed} and ${stands.level} on the seed ${seed} of the ride the views name for ${first}`);
      }
      found[unit][view] = { window: row.window, rule, route: row.route, seed: row.seed, lengthSeconds: row.lengthSeconds, walked: stands.walked, level: stands.level };
    }
  }
  return { rides, found, level, hz };
}

/** The fields of a view that a setting can move, in the order they are said. */
export const MOVING = ['window', 'seed', 'level', 'second', 'lengthSeconds', 'afterEnd', 'end', 'endMoment', 'limit', 'screen', 'moment', 'route', 'replay'];

/**
 * The views of a unit that moved between two settings, a line a view: `still1: second 1 to 2`. A view that was
 * not set before (null, or with neither a replay nor a screen) is a first value and no move.
 * @param {Record<string, object | null>} before
 * @param {Record<string, object | null>} after
 */
export function viewMoves(before, after) {
  const say = (v) => (v === undefined || v === null ? 'none' : String(v));
  const out = [];
  for (const [name, now] of Object.entries(after)) {
    const then = before[name];
    if (!then || !now || (typeof then.replay !== 'string' && typeof then.screen !== 'string')) continue;
    const parts = MOVING.filter((key) => say(then[key]) !== say(now[key])).map((key) => `${key} ${say(then[key])} to ${say(now[key])}`);
    if (parts.length) out.push(`${name}: ${parts.join(', ')}`);
  }
  return out;
}

/**
 * What moved when a unit's views are set again, as its note and the command say it: the data set and the build
 * of the replays before against this run's, then each view that moved, or that none did.
 * @param {Record<string, object | null>} before the unit's views before this run
 * @param {Record<string, object | null>} after the same once set
 * @param {{ dataHash?: string, buildCommit?: string }[]} earlier the replays the views named before
 * @param {{ dataHash: string, buildCommit: string }} now this run's data set and build
 */
export function movedWords(before, after, earlier, now) {
  const short = (hash) => String(hash).slice(0, 12);
  const of = (key, cut) => [...new Set(earlier.map((r) => (typeof r[key] === 'string' && r[key] !== '' ? cut(r[key]) : 'not said')))];
  const data = of('dataHash', short);
  const builds = of('buildCommit', String);
  const dataWords = earlier.length === 0 ? 'the replays before it are gone'
    : data.length === 1 && data[0] === short(now.dataHash) ? `the data set is the one of the replays before (${data[0]})`
      : `the data set moved from ${data.join(', ')} to ${short(now.dataHash)}`;
  const buildWords = earlier.length === 0 ? '' : builds.length === 1 && builds[0] === now.buildCommit ? `, the build too (${now.buildCommit})` : `, the build moved from ${builds.join(', ')} to ${now.buildCommit || 'not said'}`;
  const moves = viewMoves(before, after);
  return `${dataWords}${buildWords}; ${moves.length ? `views moved: ${moves.join('; ')}` : 'every view was found again by its rule where it stood'}`;
}

/**
 * What a unit's note says of its views that ride apart from the one seed: each view with its seed and rider,
 * and the ruling they are logged under; nothing for a unit with none.
 * @param {string} unit
 * @param {Record<string, { seed?: number, ride?: { rider: string } }>} found the unit's views as found
 */
export function apartWords(unit, found) {
  const names = Object.keys(planOf(unit)?.apart ?? {}).filter((name) => found[name]);
  if (names.length === 0) return '';
  return ` By ${planOf(unit).apartSaid}, ${names.map((name) => `${name} (seed ${found[name].seed}, rider ${found[name].ride.rider})`).join(' and ')} ride${names.length === 1 ? 's' : ''} apart from the one seed of the list: the first seed after it whose ride in the view's window shows the view; a move of these views is logged as that ruling's.`;
}

/**
 * What a unit's note says of its views that a ruling moved: each view, how it moved and the ruling the move is
 * logged under, at every setting after it, since the note is written anew each time; nothing for a unit with
 * none. kit/02-SUBJECT.md l.144 lets no view move after the unit's first round, and a move a ruling makes is
 * logged as that ruling's.
 * @param {string} unit
 */
export function ruledWords(unit) {
  return Object.entries(planOf(unit)?.ruled ?? {}).map(([name, r]) => ` By ${r.said}, ${name} ${r.moved}; the move is logged as that ruling's.`).join('');
}

/**
 * What a unit's note says of its views that stand by a road (tools/lib/views-read.mjs, roadLacks): the set
 * keeps each as the config holds it (viewsSet) and the check walks it, so the note, written anew at each
 * setting, says which they are: each by its screen, the ride its save is made by and how that ride is left
 * where the road names them, and the count of its presses. Nothing for a unit with no such view.
 * @param {Record<string, object | null>} views the unit's views as the config holds them once set
 */
export function roadWords(views) {
  const held = Object.entries(views ?? {}).filter(([, v]) => v && typeof v === 'object' && v.road && typeof v.road === 'object' && !Array.isArray(v.road));
  if (held.length === 0) return '';
  const one = ([name, v]) => {
    const presses = Array.isArray(v.road.presses) ? v.road.presses.length : 0;
    const save = typeof v.road.ridden === 'string' ? `on a save made by riding ${v.road.ridden} on the page${typeof v.road.left === 'string' ? `, the ride left ${v.road.left}` : ' to its end'}, ` : '';
    return `${name} on ${v.screen}${typeof v.moment === 'string' ? `/${v.moment}` : ''} (${save}${presses} press${presses === 1 ? '' : 'es'} from the Title of the route ${v.road.route})`;
  };
  return ` Met by the presses of a road, as a player meets the screen, kept by the set as the config holds ${held.length === 1 ? 'it' : 'them'} and walked by \`node tools/judged.mjs --check\`: ${held.map(one).join('; ')}.`;
}

/** A unit's views as the config holds them once set: the table's words kept, the values found, `waitsOn` gone. */
export function viewsSet(unit, cfg, found, folder) {
  const out = {};
  for (const [name, view] of Object.entries(cfg.units[unit].views)) {
    const f = found[name];
    if (!f) { out[name] = view; continue; }
    // `end`, `endMoment`, `limit` and `afterEnd` are of the ride that was: each is written anew below where this
    // ride gives it. `scroll` is the config's own word of the view and is kept as it stands.
    const { waitsOn: _gone, end: _was, endMoment: _stood, limit: _less, afterEnd: _calls, ...kept } = view;
    if (isScreenRule(f.rule)) out[name] = { ...kept, window: f.window, screen: f.screen, ...(f.moment === null ? {} : { moment: f.moment }) };
    else if (isRouteRule(f.rule)) {
      // The ride of the level is of this set alone: an earlier one goes where this set finds none.
      const { ride: _rode, ...rest } = kept;
      // The level the route enters on the built page and the second of it the clip first shows (ROUTE_LEVEL_SECOND):
      // a view with a seed names its level and its second (kit/07-QUALITY-BAR.md l.97; the gate's reader holds
      // one without them as set in part).
      out[name] = { ...rest, window: f.window, seed: f.seed, level: f.level, second: ROUTE_LEVEL_SECOND, lengthSeconds: f.lengthSeconds, route: f.route, ...(typeof f.ride === 'string' ? { ride: f.ride } : {}) };
    }
    else {
      out[name] = { ...kept, window: f.window, seed: f.seed, level: f.level, second: f.second, ...(kindOf(name) === 'clip' ? { lengthSeconds: f.lengthSeconds ?? planOf(unit).clipSeconds } : {}), ...(Number.isInteger(f.afterEnd) ? { afterEnd: f.afterEnd } : {}), ...(typeof f.end === 'string' ? { end: f.end } : {}), ...(typeof f.endMoment === 'string' ? { endMoment: f.endMoment } : {}), ...(typeof f.limit === 'string' ? { limit: f.limit } : {}), replay: `${folder}/${f.ride.name}` };
    }
  }
  return out;
}

/** The words of a replay's line after which its views stand, and the mark that parts two of them. */
const VIEWS_WORD = '. Its views: ';
const VIEWS_PART = '; ';
/** The line of a judged replay in the folder's README. */
const rideLine = (r, hz, views) => `- \`${r.name}\`: level ${r.level}, rider ${r.rider}, seed ${r.seed}, window ${r.window}, cap row ${r.capRow}, data ${r.replay.dataHash}, ${r.replay.steps} steps (${secondOfStep(r.replay.steps, hz).toFixed(1)} s), ${r.replay.checkpoints.length} checkpoints, ends in ${r.replay.end.route} at tick ${r.replay.end.tick}${r.end ? `, on the screen ${r.end.title}` : ''}${VIEWS_WORD}${views.join(VIEWS_PART)}.`;

/** The line under a replay that rides apart from the one seed: the view, the ruling, the seed it comes after and the seeds that lacked it. */
export const apartLine = (a) => `  - Rides apart from the one seed for ${a.unit} ${a.view}, by ${a.said}: the first seed after ${a.after} whose ride in this window, with this rider, shows the view. ${a.lacked.length ? `Seeds that lacked it: ${a.lacked.join(' | ')}.` : 'No seed between lacked it.'}`;

/** The lines of a README of this command by the replay each names: Map(name -> its lines, the passed-over seeds under it). */
export function readmeEntries(text) {
  const out = new Map();
  let open = null;
  for (const line of String(text).split('\n')) {
    const m = /^- `([^`]+)`: /.exec(line);
    if (m) { open = [line]; out.set(m[1], open); } else if (open !== null && line.startsWith('  - ')) open.push(line); else open = null;
  }
  return out;
}

const wordOf = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The views a replay's line of the README names, in the line's order: each with its unit, its name and its
 * words as they stand there. A view's own words may hold the mark that parts two views, so a view begins
 * only where one of `units` and a view's name stand before "at second".
 * @param {string} line  @param {string[]} units
 * @returns {{ unit: string, view: string, text: string }[]}
 */
export function viewsOfLine(line, units) {
  const from = String(line).indexOf(VIEWS_WORD);
  if (from < 0 || units.length === 0) return [];
  const head = `(${units.map(wordOf).join('|')}) ([a-z]+[0-9]*) at second `;
  const words = String(line).slice(from + VIEWS_WORD.length).replace(/\.$/, '');
  const out = [];
  for (const text of words.split(new RegExp(`${wordOf(VIEWS_PART)}(?=${head})`))) {
    const m = new RegExp(`^${head}`).exec(text);
    if (m) out.push({ unit: m[1], view: m[2], text });
  }
  return out;
}

/**
 * The views that a run carries into the line of a replay it rode again: those of the README before (`earlier`,
 * as readmeEntries gives it) whose unit the run did not set and which the config still names from that replay,
 * as its replay or as the ride of a route's level. A view of a unit the run set is found anew and not carried;
 * a replay the run did not ride keeps its whole line (`kept` of readme).
 * WHY (found Dec 11, 2026, on `node tools/judged.mjs --set arsenal`, row O2252): a run that set one unit alone
 * wrote the line of every replay it rode with that unit's views only, and the views of the other units from
 * the same replay fell out of the folder's list. The config held them all the while; `--check` holds each
 * against its replay, carried or not.
 * @param {Map<string, string[]>} earlier  @param {{ units?: Record<string, any> }} cfg  @param {string[]} setUnits
 * @param {string} folder  @param {Set<string>} ridden
 * @returns {Map<string, { unit: string, view: string, text: string }[]>}
 */
export function carriedViews(earlier, cfg, setUnits, folder, ridden) {
  const units = Object.keys(cfg.units ?? {});
  const out = new Map();
  for (const [name, lines] of earlier) {
    if (!ridden.has(name)) continue;
    const path = `${folder}/${name}`;
    const carried = viewsOfLine(lines[0], units).filter((v) => {
      const view = cfg.units[v.unit]?.views?.[v.view];
      return !setUnits.includes(v.unit) && (view?.replay === path || view?.ride === path);
    });
    if (carried.length > 0) out.set(name, carried);
  }
  return out;
}

/** The views of a line in the plan's order of units; a unit with no plan after them, each as it came. */
function inPlanOrder(views) {
  const order = Object.keys(PLAN);
  const at = (v) => { const i = order.indexOf(v.unit); return i < 0 ? order.length : i; };
  return views.map((v, i) => ({ v, i })).sort((x, y) => at(x.v) - at(y.v) || x.i - y.i).map((x) => x.v);
}

/** The words a README's last line begins with: when the folder's replays were last recorded, on which build and data. */
export const LAST_RECORDED = 'Last recorded: ';
/** The line of a README of this command that says when its replays were last recorded, or null where it holds none. */
export function lastRecordedOf(text) {
  return String(text).split('\n').findLast((line) => line.startsWith(LAST_RECORDED)) ?? null;
}

/**
 * The folder's README: a line a replay. `kept` are the lines of replays this run did not ride and a view of
 * the config still names (Map(name -> lines), as readmeEntries gives them), so that setting one unit keeps
 * the others' lines. `last` is the line of the README before that says when its replays were last recorded
 * (lastRecordedOf): it stands where this run rode nothing, since a set of screens and routes alone records no
 * replay and the line names the build that recorded them. `carried` are the views of the units this run did
 * not set that come from a replay it rode again (carriedViews): they stand in that replay's line as they
 * stood, so that setting one unit alone keeps the other units' views of a shared replay in the list. The
 * views of a line stand in the plan's order of units, as a run that sets every unit writes them.
 * @param {string | null} [last]
 * @param {Map<string, { unit: string, view: string, text: string }[]>} [carried]
 */
export function readme(rides, found, hz, buildCommit, dataHash, kept = new Map(), last = null, carried = new Map()) {
  const lines = [
    '# The replays of the judged list',
    '',
    'The replay each fixed view of the judged list comes from (kit/07-QUALITY-BAR.md l.97; the list: `npm run view -- --list`). Each is one ride of a rider of `bots/` in the window its views are judged in, with that window\'s camera rectangle and cap row. At the first chest of a ride the rider waits through the chest\'s show as a player who presses nothing does: the replay holds the one skip the game itself sends as the show ends, and his Collect after it; at every later chest he presses as soon as the rules take a press. The rides are of one seed, the same in every window; a ride that is of another seed says under its line for which view and by which ruling. This file and the replays are written by one command and by nothing else:',
    '',
    '    node tools/judged.mjs --set <unit>[,<unit>]',
    '',
    'It rides, finds each view\'s moment in the ride by its rule (tools/lib/judged-find.mjs), and writes the views into `units.<id>.views` of config/showcase.json. After a merge that moves the rules or the data the replays are refused: run the command again; the seconds are found again by the same rules. `node tools/judged.mjs --check` holds the config against the replays without a ride. A replay no view names any longer is taken out of the folder by the same command.',
    '',
  ];
  const entries = new Map(kept);
  for (const r of rides) {
    const views = [];
    for (const [unit, vs] of Object.entries(found)) for (const [view, f] of Object.entries(vs)) if (f.ride === r) views.push({ unit, text: `${unit} ${view} at second ${f.second} (step ${f.step}; ${f.rule}: ${f.words})` });
    views.push(...(carried.get(r.name) ?? []));
    entries.set(r.name, [rideLine(r, hz, inPlanOrder(views).map((v) => v.text)), ...(r.wayOut === undefined ? [] : [wayOutWords(r.wayOut)]), ...(r.passedOver?.length ? [`  - Seeds passed over, in every window at once: ${r.passedOver.join(' | ')}.`] : []), ...(r.apart ?? []).map(apartLine)]);
  }
  for (const name of [...entries.keys()].sort()) lines.push(...entries.get(name));
  lines.push('', rides.length === 0 && typeof last === 'string' && last.startsWith(LAST_RECORDED) ? last : `${LAST_RECORDED}${mt()}, build ${buildCommit || 'not said'}, data ${dataHash}.`, '');
  return lines.join('\n');
}

/**
 * The replays of `folder` that the views of a config name, as their replay, as the ride of a route's level or as
 * the ride a road's save is made by (`road.ridden`): the file names, sorted. A ride a road names is a ride the
 * folder owes the check (screenViews: "the config's road names the ride ..., and there is no such file"), so the
 * set does not take it out from under its road.
 */
export function replaysNamed(cfg, folder) {
  const out = new Set();
  for (const unit of Object.values(cfg.units ?? {})) {
    for (const view of Object.values(unit?.views ?? {})) {
      for (const path of [view?.replay, view?.ride, view?.road?.ridden]) if (typeof path === 'string' && path.startsWith(`${folder}/`)) out.add(path.slice(folder.length + 1));
    }
  }
  return [...out].sort();
}

/** A replay's file name with its seed taken out: the same for two rides of one level, one rider and one window (replayName). */
const seedless = (name) => name.replace(/-seed-\d+-/, '-seed--');

/**
 * THE RIDE OF A ROAD'S SAVE WHEN THE FOLDER IS SET AGAIN. A view the config holds by a road is kept as it stands
 * by the set (viewsSet), and its road may name the ride its save is made by, a file of the folder. Where the set
 * passes a seed over, that file is ridden under no name any longer and no view's `replay` names it: the eighth
 * round's set (Dec 11, 2026, on the cut 13e37adf) took judged/la1-1-none-seed-20261202-ipad.json out from under
 * four roads of screens-menus and said PASS over a config whose check then refused them.
 *
 * PICK (the capture builder's own, Dec 12, 2026; rule 24 (1); no ruling names the ride of a road after a seed is
 * passed over): a road whose ride left the folder rides, of the rides of this set, one of the same level, rider
 * and window (the file's name but for its seed) that ENDS AS THE ROAD'S RIDE DID (a save after a death is another
 * save than one after a clear), the lowest seed first: with the one seed in every window that is the one seed's
 * ride. Where the road's ride is no file any longer its end is not known and is not asked. Where no ride of the
 * set stands in its place the road and its file are left as they are and the set ends NOT HELD (roadLostWords),
 * never PASS. The check walks every road on the built page and holds the screen and the moment it reaches
 * (pageRoads), so a ride taken here that leaves another save is a red there. To undo: take the call out of the
 * set; the roads are then moved by hand as they were in the eighth round.
 *
 * It moves nothing: it says what moves (followRoads does it).
 * @param {object} cfg the config, the units of this set already set
 * @param {string} folder the folder of the set's rides
 * @param {{ name: string, seed: number, replay: { end?: { route?: string } } }[]} rides the rides of this set
 * @param {(path: string) => (object | null)} fileOf the replay at a path as it lies, or null where there is none
 * @returns {{ moved: { unit: string, view: string, from: string, to: string, ended: string | null }[], lost: { unit: string, view: string, from: string, ended: string | null, passed: string[] }[] }}
 */
export function roadRidesSet(cfg, folder, rides, fileOf) {
  const moved = [];
  const lost = [];
  const named = [];
  for (const unit of Object.values(cfg.units ?? {})) {
    for (const view of Object.values(unit?.views ?? {})) for (const path of [view?.replay, view?.ride]) if (typeof path === 'string') named.push(path);
  }
  const bySeed = [...rides].sort((a, b) => a.seed - b.seed);
  for (const [unit, u] of Object.entries(cfg.units ?? {})) {
    for (const [view, v] of Object.entries(u?.views ?? {})) {
      const from = v?.road?.ridden;
      if (typeof from !== 'string' || !from.startsWith(`${folder}/`)) continue;
      const name = from.slice(folder.length + 1);
      if (named.includes(from) || rides.some((r) => r.name === name)) continue;
      const ended = fileOf(from)?.end?.route ?? null;
      const alike = bySeed.filter((r) => seedless(r.name) === seedless(name));
      const taken = alike.find((r) => ended === null || r.replay?.end?.route === ended);
      if (taken) moved.push({ unit, view, from, to: `${folder}/${taken.name}`, ended });
      else lost.push({ unit, view, from, ended, passed: alike.map((r) => `${folder}/${r.name}`) });
    }
  }
  return { moved, lost };
}

/** What the set says of a road it moved: in the unit's note (followRoads) and on its own line. */
export const roadMovedWords = (m) => `The road of ${m.view} rides ${m.to} in the place of ${m.from}, which left the folder with its seed: the same level, rider and window, ${m.ended === null ? 'its end not asked (the end of the ride that left is not known: it is no file any longer)' : `ending as that ride did (${m.ended})`}.`;

/** What the set says of a road whose ride left with none in its place: the reason the set does not end PASS. */
export const roadLostWords = (l) => `NOT HELD: the road of ${l.unit} ${l.view} names ${l.from}, which no view names and this set did not ride, and no ride of this set stands in its place (the same level, rider and window${l.ended === null ? '' : `, ending as it did: ${l.ended}`})${l.passed.length ? `; passed: ${l.passed.join(', ')}` : ''}. The road and its file are left as they are: name a ride in the config's road by hand, then run \`node tools/judged.mjs --check\`.`;

/** The moves of roadRidesSet done in the config: each road rides its new file, and its unit's note says so. */
export function followRoads(cfg, moved) {
  for (const m of moved) {
    const unit = cfg.units[m.unit];
    const view = unit.views[m.view];
    unit.views[m.view] = { ...view, road: { ...view.road, ridden: m.to } };
    unit.viewsNote = `${typeof unit.viewsNote === 'string' ? `${unit.viewsNote} ` : ''}${roadMovedWords(m)}`;
  }
}

async function set(a) {
  // `all` is every unit with a plan: the one way that keeps one seed over every window and every unit.
  // A land beyond the first is set by its name alone (unitsAsked).
  const cfg = readJson(CONFIG);
  const trial = typeof a.trial === 'string' ? a.trial.replace(/\/+$/, '') : null;
  const folder = trial === null ? FOLDER : `${trial}/replays`;
  const seed = a.seed === undefined ? cfg.seed : Number(a.seed);
  const tries = a.tries === undefined ? TRIES : Number(a.tries);
  if (!Number.isInteger(seed) || !Number.isInteger(tries) || tries < 1) throw new Error('--seed and --tries take whole numbers.');
  const jobs = jobsOf(a.jobs);
  const rules = await openRules();
  // With `--jobs N` above 1 the rides are made by N processes of this command (rideHand); with 1 or no word, here.
  const pool = jobs > 1 ? ridePool({ jobs, open: () => childHand('tools/judged.mjs', ['--ride-hand']) }) : null;
  try {
    const units = unitsAsked(a.set, cfg, rules.data);
    console.log(`judged: ${units.join(', ')} on data ${rules.data.hash.slice(0, 12)}, from seed ${seed}${trial === null ? '' : ` (a trial into ${trial}/: nothing of the repo is written)`}${pool === null ? '' : `; ${jobs} processes ride at once`}`);
    const buildCommit = git('rev-parse', '--short', 'HEAD');
    const made = await ride(units, cfg, rules, { seed, tries, buildCommit, pool });
    // Every ride the set asked is in; a ride asked ahead that no view took is let go with its hand.
    pool?.close();
    // The replays the views named before this run, read before any is written over: what they were of.
    const was = new Map();
    for (const unit of units) {
      for (const view of Object.values(cfg.units[unit].views)) {
        if (view && typeof view.replay === 'string' && !was.has(view.replay) && existsSync(at(view.replay))) was.set(view.replay, readJson(view.replay));
      }
    }
    mkdirSync(at(folder), { recursive: true });
    for (const r of made.rides) writeFileSync(at(folder, r.name), `${JSON.stringify(r.replay)}\n`);
    // The ride of each route's level (routeRideOf): of the rides of this set first, then of the replays the
    // views of the units not set now name.
    const namedNow = [...made.rides.map((r) => `${folder}/${r.name}`), ...ridesNamed(cfg, units)];
    for (const unit of units) {
      for (const f of Object.values(made.found[unit])) if (isRouteRule(f.rule)) f.ride = routeRideOf({ unit, window: f.window, seed: f.seed }, f.level, namedNow);
    }
    for (const unit of units) {
      const views = viewsSet(unit, cfg, made.found[unit], folder);
      const before = cfg.units[unit].views;
      const earlier = Object.values(before).filter((v) => v && typeof v.replay === 'string').map((v) => was.get(v.replay)).filter(Boolean);
      const moved = Object.values(before).some((v) => v && typeof v.replay === 'string') ? movedWords(before, views, earlier, { dataHash: rules.data.hash, buildCommit }) : '';
      cfg.units[unit].views = views;
      cfg.units[unit].viewsNote = `Set ${mt()} on the data set ${rules.data.hash.slice(0, 12)} by \`node tools/judged.mjs --set ${unit}\`${moved === '' ? '' : `, recorded again: ${moved}`}.${apartWords(unit, made.found[unit])}${ruledWords(unit)}${Object.entries(made.found[unit]).filter(([, f]) => isRouteRule(f.rule)).map(([name, f]) => ` Of ${name}, the route ${f.route}: ${routeRideWords(f)}.`).join('')}${roadWords(views)} First values: they may move until the unit's first round, not after.`;
      if (moved !== '') console.log(`judged:   ${unit}, recorded again: ${moved}`);
      for (const [name, f] of Object.entries(made.found[unit])) {
        console.log(`judged:   ${unit} ${name} (${f.window}): ${isRouteRule(f.rule) ? `the route ${f.route} from seed ${f.seed} for ${f.lengthSeconds} s: the built page passes ${f.walked.join(', ')} and enters ${f.level}; ${routeRideWords(f)}` : isScreenRule(f.rule) ? `the screen ${f.screen}${f.moment === null ? '' : `/${f.moment}`}` : `second ${f.second} (step ${f.step}) of seed ${f.seed}: ${f.words}`}`);
      }
      if (trial !== null) {
        mkdirSync(dirname(at(trial, `${unit}.json`)), { recursive: true });
        writeFileSync(at(trial, `${unit}.json`), `${JSON.stringify(views, null, 2)}\n`);
      }
    }
    // The roads whose ride left with its seed ride the ride of this set that stands in its place (roadRidesSet):
    // before the folder is read for what the views name. A trial writes into a folder no road names.
    const roads = roadRidesSet(cfg, folder, made.rides, (path) => (existsSync(at(path)) ? readJson(path) : null));
    followRoads(cfg, roads.moved);
    for (const m of roads.moved) console.log(`judged:   ${m.unit}: ${roadMovedWords(m)}`);
    for (const l of roads.lost) console.log(`judged:   ${roadLostWords(l)}`);
    // The folder after this run: the replays the config's views name, each with its line; the rest go.
    const readmeFile = trial === null ? README : `${trial}/README.md`;
    const named = replaysNamed(cfg, folder);
    const ridden = new Set(made.rides.map((r) => r.name));
    const stood = existsSync(at(readmeFile)) ? readFileSync(at(readmeFile), 'utf8') : '';
    const earlier = readmeEntries(stood);
    const kept = new Map([...earlier].filter(([name]) => named.includes(name) && !ridden.has(name)));
    const carried = carriedViews(earlier, cfg, units, folder, ridden);
    for (const [name, views] of carried) console.log(`judged:   ${folder}/${name}: ridden again; ${views.length} views of units not set in this run stand in its line as they stood (${views.map((v) => `${v.unit} ${v.view}`).join(', ')}): \`node tools/judged.mjs --check\` holds them against the replay`);
    writeFileSync(at(readmeFile), readme(made.rides, made.found, made.hz, buildCommit, rules.data.hash, kept, lastRecordedOf(stood), carried));
    for (const file of readdirSync(at(folder))) {
      if (!file.endsWith('.json') || named.includes(file)) continue;
      rmSync(at(folder, file));
      console.log(`judged:   ${folder}/${file}: no view names it any longer, taken out`);
    }
    if (trial === null) writeFileSync(at(CONFIG), `${JSON.stringify(cfg, null, 2)}\n`);
    const written = trial === null ? `${CONFIG}, ${README} and ${FOLDER}/ are written` : `the views are ${units.map((u) => `${trial}/${u}.json`).join(', ')}`;
    if (roads.lost.length > 0) {
      // A road names a ride that left with none in its place: the files are written, so that the rides are not
      // lost, and the set is no PASS: its config is one the check refuses.
      console.log(`judged: FAIL  ${units.length} units set from ${made.rides.length} rides, and ${roads.lost.length} ${roads.lost.length === 1 ? 'road names' : 'roads name'} a ride that left with none in its place (NOT HELD above); ${written}: commit nothing before each such road is named a ride`);
      return 1;
    }
    console.log(`judged: PASS  ${units.length} units set from ${made.rides.length} rides; ${written}${trial === null ? ': read them, then commit them' : ''}`);
    return 0;
  } finally {
    pool?.close();
    await rules.close();
  }
}

/**
 * Every view of the config that names a replay of the folder and has a rule here: found again and compared.
 * Then every view of a screen: opened on the built page and held against the config (screenViews, screenFault).
 */
async function check() {
  const cfg = readJson(CONFIG);
  const rules = await openRules();
  const hz = rules.data.stepHz;
  const io = { read: (file) => readFileSync(at(file), 'utf8'), has: (file) => existsSync(at(file)) };
  const traces = new Map();
  const measures = { ...(await traceMeasures(rules)), ...(await flashMeasures(rules)), picture: await pictureMeasures(rules), chestShow: await chestShowOf(rules) };
  const fall = { ...fallMeasures(rules, io), ...(await dropMeasures(rules)) };
  const faults = [];
  let held = 0;
  try {
    for (const [unit, plan] of plannedUnits(cfg, rules.data).map((u) => [u, planOf(u)])) {
      for (const [name, rule] of Object.entries(plan.views)) {
        const view = cfg.units?.[unit]?.views?.[name];
        if (!view || typeof view.replay !== 'string' || isScreenRule(rule)) continue;
        try {
          if (!traces.has(view.replay)) {
            if (!existsSync(at(view.replay))) throw new Error(`${view.replay} is missing`);
            const file = readJson(view.replay);
            // PICK (src/sim/contract/types.ts l.111 to l.112, "off by default and absent in every run started from a
            // screen", names no judged view): a judged view shows a run as a screen starts it, so a replay that says
            // `keptAlive` in its start is no judged view. The setter never asks for the switch.
            if (keptAlive(file)) throw new Error(`${view.replay} is a test's ride with the knight kept alive (start.keptAlive), and no run started from a screen is one`);
            traces.set(view.replay, { ...traceOf(rules, file, measures), level: file.start?.level, route: file.end?.route ?? null });
          }
          const played = traces.get(view.replay);
          if (played.level !== view.level) throw new Error(`the config holds the level ${view.level}, and ${view.replay} is a ride of ${played.level}`);
          const found = findMoment(rule, played.trace, { ...askOf(unit, hz, name), ...fall });
          const second = roundSecond(found.step, hz);
          if (second !== view.second) throw new Error(`the config holds second ${view.second}, and ${rule} finds second ${second} (step ${found.step}: ${found.words}) in ${view.replay}`);
          if (kindOf(name) === 'clip') {
            const length = Number.isInteger(found.lengthSteps) ? lengthOf(found.lengthSteps, hz) : plan.clipSeconds;
            if (length !== view.lengthSeconds) throw new Error(`the config holds a clip of ${view.lengthSeconds} s, and ${rule} gives ${length} s in ${view.replay}`);
          }
          if ((found.limit ?? null) !== (view.limit ?? null)) throw new Error(`the config says of the view's limit "${view.limit ?? 'none'}", and ${rule} says "${found.limit ?? 'none'}" in ${view.replay}`);
          // The calls of the loop after the ride's last step, where the rule gives them, and the way the ride must end for them.
          if ((found.afterEnd ?? null) !== (view.afterEnd ?? null)) throw new Error(`the config holds ${view.afterEnd === undefined ? 'no calls' : `${view.afterEnd} calls`} after the ride's end, and ${rule} gives ${found.afterEnd ?? 'none'} in ${view.replay}`);
          if (typeof found.endRoute === 'string' && played.route !== found.endRoute) throw new Error(`${rule} is of a ride that ends by ${found.endRoute}, and ${view.replay} ends by ${played.route ?? 'no end'}`);
          // A list turned is the config's own word: one of the list of such words, on a still alone, never with calls after the end.
          const lacks = view.scroll === undefined && view.afterEnd === undefined ? [] : viewLacks({ name, kind: kindOf(name), view }, Object.keys(configWindows(cfg)));
          if (lacks.length) throw new Error(`the view lacks ${lacks.join('; ')}`);
          if (found.atEnd) {
            const end = await endScreen(rules, io, played.state);
            if (view.end !== end.title) throw new Error(`the config says the ride ends on ${view.end === undefined ? 'no screen' : `the screen ${view.end}`}, and ${view.replay} ends on the screen ${end.title} (${end.route})`);
            // A rule that asks a moment of that screen: the replay must end on it, and the config must say it.
            if (typeof found.endMoment === 'string' && end.moment !== found.endMoment) throw new Error(`${rule} is the moment ${found.endMoment} of the screen ${end.title}, and ${view.replay} ends at the moment ${end.moment}`);
            if ((typeof found.endMoment === 'string' ? found.endMoment : undefined) !== view.endMoment) throw new Error(`the config says the ride ends at ${view.endMoment === undefined ? 'no named moment' : `the moment ${view.endMoment}`}, and ${rule} ${typeof found.endMoment === 'string' ? `is the moment ${found.endMoment}` : 'names no moment'}`);
          } else if (view.end !== undefined || view.endMoment !== undefined) throw new Error(`the config names an end (${view.end ?? view.endMoment}) on a view that is not a ride's end`);
          held += 1;
        } catch (e) {
          faults.push(`${unit} ${name}: ${e.message}`);
        }
      }
    }
    // The way-out reading of each replay: the README's line against the replay played again (never a second
    // call of the check: only what the hands told is read).
    const said = new Map((existsSync(at(README)) ? rideReadings(readFileSync(at(README), 'utf8')) : []).map((r) => [`${FOLDER}/${r.name}`, r.wayOut]));
    for (const [path, played] of traces) {
      // The wait through the first chest's show: a replay of the list is a judged rider's (firstChestFault).
      // PICK (the lead's order of Dec 6, 2026, 9:35 PM MT, "the judged rides are recorded anew ONCE ...; on that
      // recording the judged rider WAITS THROUGH THE SHOW OF THE FIRST CHEST of each ride"; game-plan/ holds no
      // line of the judged rider): a ride of the list that does not wait is a fault of the check, so the rides
      // recorded before the order fail it until that one recording. To undo: drop these three lines.
      const unwaited = firstChestFault(played.firstChest);
      if (unwaited !== null) faults.push(`${path}: ${unwaited}; ride it again (node tools/judged.mjs --set <unit>)`);
      const now = wayOutWords(await wayOutOf(rules, io, played.state));
      const then = said.get(path);
      if (then === undefined || wayOutWords(then) !== now) faults.push(`${path}: ${README} ${then === undefined ? 'holds no way-out reading of it' : `says "${wayOutWords(then).trim()}"`}, and the replay played again gives "${now.trim()}"`);
    }
  } finally {
    await rules.close();
  }
  // The views of a screen: each opened on the built page in its window, where it must stand as the config names it.
  const screens = screenViews(cfg, io);
  const whole = screens.filter((v) => v.fault === null);
  const openable = whole.filter((v) => v.road === undefined);
  const walkedBy = whole.filter((v) => v.road !== undefined);
  let stood = 0;
  let answers;
  try {
    answers = await pageScreens(openable.map((v) => ({ window: v.window, open: v.open })), cfg, { soft: true });
  } catch (e) {
    // No built page, no site or no browser: every view of a screen is without its proof, and each is named.
    answers = openable.map(() => ({ error: e.message ?? String(e) }));
  }
  // The views held by a road: each walked on the built page, on the save its road names.
  let roads;
  try {
    roads = await pageRoads(walkedBy.map((v) => ({ unit: v.unit, view: v.view, window: v.window, held: v.held })), cfg);
  } catch (e) {
    roads = walkedBy.map(() => ({ error: e.message ?? String(e) }));
  }
  for (const v of screens) {
    const answer = v.fault !== null ? null : v.road === undefined ? answers[openable.indexOf(v)] : roads[walkedBy.indexOf(v)];
    const fault = v.fault ?? (typeof answer.error === 'string' ? answer.error : screenFault(v, answer));
    if (fault === null) stood += 1;
    else faults.push(`${v.unit} ${v.view}: ${fault}`);
  }
  // The clips of a route: each walked on the built page in its window, where it must pass the plan's screens into a level.
  const routes = routeViews(cfg, takesFingerIn(cfg));
  const walkable = routes.filter((v) => v.fault === null);
  let walkedWell = 0;
  let walks;
  try {
    walks = await pageRoutes(walkable.map((v) => ({ window: v.window, route: v.route, seed: v.seed })), cfg, { soft: true });
  } catch (e) {
    walks = walkable.map(() => ({ error: e.message ?? String(e) }));
  }
  for (const v of routes) {
    const answer = v.fault === null ? walks[walkable.indexOf(v)] : null;
    const fault = v.fault ?? (typeof answer.error === 'string' ? answer.error : routeFault(v, answer, ridesNamed(cfg)));
    if (fault === null) walkedWell += 1;
    else faults.push(`${v.unit} ${v.view}: ${fault}`);
  }
  for (const f of faults) console.log(`judged:   FAIL  ${f}`);
  console.log(`judged: ${faults.length === 0 ? 'PASS' : 'FAIL'}  ${held} views of the config found again at their seconds in their replays; ${stood} of ${screens.length} views of a screen stand on the built page in their windows as the config names them${walkedBy.length ? ` (${walkedBy.length} of them reached by the presses of a road, as a player meets the screen)` : ''}; ${walkedWell} of ${routes.length} clips of a route pass their screens into a level on the built page and hold the ride their rule gives${faults.length ? `; ${faults.length} not` : ''}`);
  return faults.length === 0 ? 0 : 1;
}

/** The command's words: the ones that take a value, and the one that is said alone. */
/** The folder a ride outside the judged list is kept in unless `--out` names another: one git ignores. */
export const RIDES_OUT = 'out/work/rides';
/** The record beside the kept rides: one entry a replay, by the replay's file name. */
export const RIDES_RECORD = 'rides.json';
/** A folder's name as the repo holds it: no `./` before it, no `/` after it. */
const folderWord = (dir) => String(dir).replace(/^(\.\/)+/, '').replace(/\/+$/, '');

/**
 * THE WORD THAT RIDES A LEVEL OUTSIDE THE JUDGED LIST AND KEEPS ITS REPLAY (the lead's word of Dec 5, 2026,
 * 3:01 PM MT): what `--ride` was asked, read and refused before anything is ridden. The levels are the
 * data's and the riders are bots/'s, each refused by name with the list; the windows are the config's (none
 * said: every one); the seed is the config's unless said; the folder is never one of the committed replays'
 * (the riders' and the judged list's: each is written by its own command alone).
 * @param {{ ride?: unknown, rider?: unknown, window?: unknown, seed?: unknown, out?: unknown }} a the command's words
 * @param {{ seed: number, windows: Record<string, object> }} cfg config/showcase.json
 * @param {string[]} levels every level of the data
 * @param {string[]} riders the riders of bots/
 */
export function rideAsk(a, cfg, levels, riders) {
  const list = (word) => (typeof word === 'string' ? word.split(',').map((w) => w.trim()).filter(Boolean) : []);
  const asked = list(a.ride);
  const unknown = asked.filter((l) => !levels.includes(l));
  if (asked.length === 0 || unknown.length) throw new Error(`--ride takes levels of the data${unknown.length ? `, and there is no level "${unknown.join('", "')}"` : ''}. The levels are: ${levels.join(', ')}.`);
  if (typeof a.rider !== 'string' || !riders.includes(a.rider)) throw new Error(`--ride takes --rider, one of: ${riders.join(', ')}${typeof a.rider === 'string' ? `; there is no rider "${a.rider}"` : ''}.`);
  // The windows by the config's own reading (tools/lib/views-read.mjs, configWindows): a note among them is no window.
  const all = Object.keys(configWindows(cfg));
  const windows = a.window === undefined ? all : list(a.window);
  const strange = windows.filter((w) => !all.includes(w));
  if (windows.length === 0 || strange.length) throw new Error(`--window takes windows of the config${strange.length ? `, and there is no window "${strange.join('", "')}"` : ''}. The windows are: ${all.join(', ')}.`);
  const seed = a.seed === undefined ? cfg.seed : Number(a.seed);
  if (!Number.isInteger(seed)) throw new Error('--seed takes a whole number.');
  const out = a.out === undefined ? RIDES_OUT : folderWord(a.out);
  const theirs = REPLAY_DIRS.find((dir) => out === dir || out.startsWith(`${dir}/`));
  if (out === '' || theirs !== undefined) throw new Error(`--out takes a folder of its own${theirs === undefined ? '' : `, and ${theirs}/ is a folder of committed replays that its own command alone writes`}.`);
  return { levels: [...new Set(asked)], rider: a.rider, windows: [...new Set(windows)], seed, out };
}

/**
 * One kept ride: the rider rides the level in the window, the replay is played again from its file and must
 * be equal at every checkpoint and at the end, and it is played once more for its barriers (raisesOf) and
 * the screen it ends on. Gives the replay, its file name and its entry of the record. How the ride ends is
 * no reason to pass it over: a death is kept and said as a death.
 * @param {{ sim: object, data: object, load: (file: string) => Promise<object> }} rules
 * @param {object} cfg config/showcase.json
 * @param {{ read: (file: string) => string }} io
 * @param {{ level: string, rider: string, seed: number, window: string, buildCommit?: string }} ask
 */
export async function rideKept(rules, cfg, io, ask) {
  const hz = rules.data.stepHz;
  const start = await windowStart(rules, cfg, ask.window);
  // The rider of a kept ride waits through the show of the ride's first chest, as the judged rider does (the
  // lead's ruling of Dec 7, 2026, 5:54 AM MT: "made by your --ride (taught first to wait through the first
  // chests show, red first)"; tools/lib/judged-ride.mjs, waitingRun), and the ride played again from its file
  // must say so: a kept ride is a ride a player could have made, who sees a chest's show before he collects.
  // To undo: drop `waitsFirstChest` here and the reading of the first chest below.
  const replay = await recordRide(rules, io, { level: ask.level, rider: ask.rider, seed: ask.seed, start, buildCommit: ask.buildCommit ?? '', waitsFirstChest: true });
  const again = checkFile(rules, replay);
  if (!again.equal) throw new Error(`The ride of ${ask.level} (rider ${ask.rider}, seed ${ask.seed}, ${ask.window}) does not play again from its file: ${differenceWords(again)}`);
  const { raises, hash, state, firstChest } = raisesOf(rules, replay, { chestShow: await chestShowOf(rules) });
  const unwaited = firstChestFault(firstChest);
  if (unwaited !== null) throw new Error(`The ride of ${ask.level} (rider ${ask.rider}, seed ${ask.seed}, ${ask.window}): ${unwaited}`);
  const end = await endScreen(rules, io, state);
  const name = replayName(ask.level, ask.rider, ask.seed, ask.window);
  const record = {
    file: name, level: ask.level, rider: ask.rider, seed: ask.seed, window: ask.window, capRow: start.capRow,
    dataHash: rules.data.hash, buildCommit: ask.buildCommit ?? '', steps: replay.steps, lengthSeconds: roundSecond(replay.steps, hz),
    end: { ...replay.end }, endScreen: end.title, hash, checkpoints: again.checkpoints, barriers: raises,
    // The ride's first chest as the file played again shows it: the step it opens on, its places, how long a
    // rider who waits leaves its reveal standing (`due`; null where it owes no show) and how long it stood
    // (`stood`; null where the ride ends on it). null: no chest opens in the ride.
    firstChest: firstChest === null ? null : { step: firstChest.step, places: firstChest.places, due: firstChest.due, stood: firstChest.stood },
  };
  return { name, replay, record };
}

/**
 * What a kept ride's record says of the ride's first chest (rideKept, `firstChest`), in words; '' for a record
 * that says nothing of it (one written before the rider of a kept ride waited).
 * @param {{ step: number, places: number, due: number | null, stood: number | null } | null | undefined} seen
 */
export function firstChestWords(seen) {
  if (seen === undefined) return '';
  if (seen === null) return 'no chest opens in it';
  if (seen.due === null) return `its first chest (it opens on step ${seen.step}) owes no show`;
  if (seen.stood === null) return `the ride ends on the reveal of its first chest (it opens on step ${seen.step})`;
  return `the show of its first chest waited through (it opens on step ${seen.step}, its reveal stood ${seen.stood} steps)`;
}

/** One kept ride in a line: where it lies, how it ended, how many checkpoints it met again, how many barriers stood in it, and what became of its first chest. */
export function keptLine(record, folder) {
  const chest = firstChestWords(record.firstChest);
  return `${folder}/${record.file}: ${record.level}, rider ${record.rider}, seed ${record.seed}, ${record.window} (cap row ${record.capRow}): ${record.end.route} at step ${record.steps} (${record.lengthSeconds} s, world tick ${record.end.tick}), the screen ${record.endScreen}; ${record.checkpoints} checkpoints equal from its file, end hash ${record.hash}; ${record.barriers.length === 0 ? 'no barrier stands in it' : `${record.barriers.length} barrier${record.barriers.length === 1 ? '' : 's'} stood in it`}${chest === '' ? '' : `; ${chest}`}`;
}

/**
 * The record of a folder of kept rides after a run: the entries ridden now, and the earlier entries whose
 * replay still lies in the folder and was not ridden again; by file name, in name order.
 * @param {(object | null)[]} earlier the record's rides before this run (an entry that is no entry is dropped)
 * @param {object[]} ridden the entries of this run
 * @param {(file: string) => boolean} lies true for a file name that is in the folder
 */
export function ridesRecord(earlier, ridden, lies) {
  const now = new Set(ridden.map((r) => r.file));
  return [...earlier.filter((r) => r && typeof r.file === 'string' && !now.has(r.file) && lies(r.file)), ...ridden].sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
}

/** `--ride`: every level asked in every window asked, each ride kept as it ends. */
async function rideLevels(a) {
  const cfg = readJson(CONFIG);
  const rules = await openRules();
  try {
    const bots = await rules.load(BOTS);
    const ask = rideAsk(a, cfg, bots.everyLevel(rules.data), bots.RIDER_NAMES);
    const hz = rules.data.stepHz;
    const io = { read: (file) => readFileSync(at(file), 'utf8') };
    const buildCommit = git('rev-parse', '--short', 'HEAD');
    console.log(`judged: rides of ${ask.levels.join(', ')} outside the judged list, rider ${ask.rider}, seed ${ask.seed}, in ${ask.windows.join(', ')}, on data ${rules.data.hash.slice(0, 12)}, into ${ask.out}/ (nothing of ${FOLDER}/ or ${CONFIG} is written)`);
    mkdirSync(at(ask.out), { recursive: true });
    const recordFile = `${ask.out}/${RIDES_RECORD}`;
    const ridden = [];
    const write = () => {
      const earlier = existsSync(at(recordFile)) ? readJson(recordFile).rides ?? [] : [];
      writeFileSync(at(recordFile), `${JSON.stringify({ made: mt(), by: 'node tools/judged.mjs --ride', rides: ridesRecord(earlier, ridden, (file) => existsSync(at(ask.out, file))) }, null, 2)}\n`);
    };
    for (const level of ask.levels) {
      for (const window of ask.windows) {
        const began = process.hrtime.bigint();
        const made = await rideKept(rules, cfg, io, { level, rider: ask.rider, seed: ask.seed, window, buildCommit });
        writeFileSync(at(ask.out, made.name), `${JSON.stringify(made.replay)}\n`);
        ridden.push(made.record);
        // The record is written after every ride, so that a run that is stopped keeps what it rode.
        write();
        console.log(`judged:   ${keptLine(made.record, ask.out)}; ${(Number(process.hrtime.bigint() - began) / 1e9).toFixed(1)} s`);
        for (const raise of made.record.barriers) console.log(`judged:     ${raiseWords(raise, hz)}`);
      }
    }
    console.log(`judged: PASS  ${ridden.length} rides kept in ${ask.out}/ with ${recordFile}`);
    return 0;
  } finally {
    await rules.close();
  }
}

/**
 * `--names`: the files that name a stored ride the tree does not hold, read against their list; with `--write`
 * the list is written by the reading (the lead's word of Dec 12, 2026, 7:38 AM MT: "one list of every file
 * that still names a removed ride, and a test that holds it"). It rides nothing and reads no data of the game.
 * Before its last line it prints each file that gives a ride's file name bare which no folder of stored rides
 * holds (row O4415, the lead's pr443 (2): "so that no such name passes in silence"); the exit is the list's alone.
 * @param {boolean} write
 * @returns {number} the exit code
 */
export function names(write) {
  const read = namesOf(at('.'));
  if (read === null) throw new Error('git does not answer for the files of the repo: the names are NOT READ, and nothing is said of the list.');
  const said = namesWords(read);
  for (const entry of read.notTaken) console.log(`judged: ${notTakenWords(entry, read.paths)}`);
  if (write) {
    writeFileSync(at(NAMES_LIST), read.written);
    console.log(`judged: PASS  ${NAMES_LIST} is written: ${said}; read it, then commit it`);
    return 0;
  }
  for (const fault of read.faults) console.log(`judged: FAIL  ${fault}`);
  if (read.faults.length) {
    console.log(`judged: FAIL  ${read.faults.length} fault${read.faults.length === 1 ? '' : 's'} between the tree and ${NAMES_LIST}: ${said}`);
    return 1;
  }
  console.log(`judged: PASS  ${NAMES_LIST} holds them: ${said}`);
  return 0;
}

export const WORDS = { set: 'value', trial: 'value', seed: 'value', tries: 'value', jobs: 'value', check: 'alone', ride: 'value', rider: 'value', window: 'value', out: 'value', 'ride-hand': 'alone', names: 'alone', write: 'alone' };
/** The words that go with `--names`: it, and `--write`. */
const NAMES_WORDS = ['names', 'write'];
/** The words that go with `--ride`: the rider, the windows, the seed and the folder. */
const RIDE_WORDS = ['ride', 'rider', 'window', 'seed', 'out'];
/** The words that go with `--check`: it alone (a check reads the repo's own config and replays, no trial's). */
const CHECK_WORDS = { check: WORDS.check };

/** The command. @param {{ _?: string[], [word: string]: unknown }} [a] the words of the command line (tools/lib.mjs, args) */
export async function main(a = args()) {
  // Before anything is ridden, read or written: a word that is not the command's is refused (tools/lib/
  // replay-run.mjs, knownWords). A mistyped `--trial` was once nothing said, and the set went into the repo.
  knownWords(a, WORDS, { tool: 'node tools/judged.mjs', head: 'tools/judged.mjs' });
  // The names of removed rides are read from the repo's text and no data of the game: before the data's check.
  if (a.names !== undefined) {
    const more = Object.keys(a).filter((word) => word !== '_' && !NAMES_WORDS.includes(word));
    if (more.length) throw new Error(`--names goes with --write alone, and --${more.join(', --')} was given: it reads the repo's text files and the list, and rides nothing.`);
    return names(a.write !== undefined);
  }
  if (a.write !== undefined) throw new Error(`--write goes with --names alone (\`${NAMES_WRITE}\`): a set writes by itself.`);
  // Then, before a ride is played, drawn or stored: the data on disk is the data set the MANIFEST names, or
  // the command ends here with NOT JUDGED (row O2013; tools/lib/judged-data.mjs).
  refuseDataOnDisk();
  if (a['ride-hand'] !== undefined) {
    const more = Object.keys(a).filter((word) => word !== '_' && word !== 'ride-hand');
    if (more.length) throw new Error(`--ride-hand goes with no other word, and --${more.join(', --')} was given: it is the word this command starts its own riding processes with (\`--set <units> --jobs N\`).`);
    return rideHand();
  }
  if (a.check !== undefined && a.set !== undefined) throw new Error('Say --set or --check, not both: a set rides and writes, a check reads.');
  if (a.check !== undefined) {
    const more = Object.keys(a).filter((word) => word !== '_' && !Object.hasOwn(CHECK_WORDS, word));
    if (more.length) throw new Error(`--check takes no other word, and --${more.join(', --')} was given: it reads the views of the config and the replays of the repo as they stand.`);
    return check();
  }
  if (a.ride !== undefined) {
    const more = Object.keys(a).filter((word) => word !== '_' && !RIDE_WORDS.includes(word));
    if (more.length) throw new Error(`--ride goes with --${RIDE_WORDS.filter((w) => w !== 'ride').join(', --')} alone, and --${more.join(', --')} was given: it sets no view and reads nothing of the judged list.`);
    return rideLevels(a);
  }
  const strays = ['rider', 'window', 'out'].filter((word) => a[word] !== undefined);
  if (strays.length) throw new Error(`--${strays.join(', --')} go${strays.length === 1 ? 'es' : ''} with --ride alone.`);
  if (typeof a.set === 'string') {
    // Read before anything is opened: a count that is no count rides nothing.
    jobsOf(a.jobs);
    return set(a);
  }
  throw new Error(`Usage: node tools/judged.mjs --set <unit>[,<unit>]|all [--trial <dir>] [--seed N] [--tries N] [--jobs N] | --check | --names [--write] | --ride <level>[,<level>] --rider <name> [--window <w>[,<w>]] [--seed N] [--out <dir>]   (units with a plan: ${Object.keys(PLAN).join(', ')})`);
}

if (process.argv[1] && at(process.argv[1]) === at('tools/judged.mjs')) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`judged: ${e.message ?? e}`);
    process.exit(1);
  });
}
