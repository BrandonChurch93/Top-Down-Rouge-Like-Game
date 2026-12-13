// THE ONE LIST of the files that make a sim, or set a state of the rules, OUTSIDE the way a player's ride is
// made (the lead's ruling of Dec 5, 2026, 1:24 AM MT, on the survey of 1:23 AM MT, decision 283; part 3 (b) of
// the guard). A player's ride is made in two ways only: from a committed replay's WHOLE start, or from the
// app's own chain (windowStart and recordRide of tools/lib/judged-ride.mjs; barViewOf of bots/bar-view.ts).
// A file of the walk that makes a sim any other way, or that writes fightsDone, clock.wave, state.boss, a
// health or a place by hand, stands here with its reason and its owner; a new such file is red in
// outside-rides.test.ts until it is listed. The ruling: "a test bed may set a state by hand; a still or a
// figure of the game may not": a figure or a still that hangs on a file of this list is HAND-SET, and says so
// in its first words (part 4, the lead's line). The facts line beside each still (playersRide: false) is each
// owner's own, in the round it next touches its file: no file of this list is touched from here.
// No number of the game stands in this file.

/** The three makers of a sim or of a state (src/sim/loop/sim.ts; src/sim/contract/fixture.ts, state.ts). */
export const LOOP_MAKER = 'createSim';
export const BARE_MAKERS = ['makeFixture', 'makeState'] as const;
/** The two doors of the app's chain: a start made through one of them is the players'. */
export const APP_DOORS = ['windowStart', 'barViewOf'] as const;

/** Where the walk goes (the lead's words: "src/**\/dev, tools/, bots/, assets-src/, pipeline/, tests/**\/dev and tests/**\/measure"). */
export const WHOLE_ROOTS = ['tools', 'bots', 'assets-src', 'pipeline'] as const;
export const NAMED_FOLDERS = [{ under: 'src', named: ['dev'] }, { under: 'tests', named: ['dev', 'measure'] }] as const;

/**
 * What a file does that a player's ride does not:
 * start: it makes a sim of the loop from a start that is neither a replay's whole start nor made through a door of the app's chain;
 * bare: it makes a bare state or a fixture (no loop, no start of a ride);
 * fights, wave, boss, health, place: it writes fightsDone, clock.wave, state.boss, a health (.hp) or a place (.pos) by hand.
 */
export type Sets = 'start' | 'bare' | 'fights' | 'wave' | 'boss' | 'health' | 'place';

export interface Row {
  file: string;
  /** Its owner, by the folder's owner (kit/05-ARCHITECTURE.md, Folders) and the file's own head. */
  owner: string;
  /** What the walk reads in it today, in the order of Sets. */
  sets: readonly Sets[];
  /** Why it does so, and what hangs on it. */
  reason: string;
}

/** The files of the walk. */
export const ROWS: readonly Row[] = [
  {
    file: 'assets-src/body-la1-brigand-crossbowman/beside-ride.mjs', owner: 'the knight\'s painter (Q4)', sets: ['start'],
    reason: 'A ride of the rules alone, the stick never touched, in which a Crossbowman and a Herald come to stand beside a Boar Raider, kept as a replay for the game\'s own page: a stored ride\'s start with its level changed, firstRun false, the app\'s own view of the window (src/world/rider/dev/ride-view.mjs) and, with --kept, keptAlive. A replay it writes is not a player\'s ride.',
  },
  {
    file: 'assets-src/body-la1-brigand-crossbowman/landed-ride.mjs', owner: 'the knight\'s painter (Q4)', sets: ['start'],
    reason: 'A ride of the rules alone in which a baked Crossbowman or Herald is met in the states the bake\'s sheets did not show (quiet, hit, frozen, died, over a danger mark), kept as a replay and its moments (<out>.landed.json) for the game\'s own page (its head: the lead\'s yes of Dec 6, 2026, 4:55 PM MT): beside-ride.mjs\'s ride, a stored ride\'s start with its level changed, firstRun false, the app\'s own view of the window (src/world/rider/dev/ride-view.mjs) and, with --kept, keptAlive; with --chase the tool holds the stick towards the nearest such body. A replay it writes is not a player\'s ride.',
  },
  {
    file: 'assets-src/body-la1-brigand-crossbowman/lift-ride.mjs', owner: 'the knight\'s painter (Q4)', sets: ['start'],
    reason: 'A ride of the rules alone, the stick never touched, in which one Brigand Crossbowman walks, winds up, strikes and recovers whole in the window, kept as a replay and its facts for the sheet of his lifted keys (the game\'s own stills, tick by tick): beside-ride.mjs\'s ride, rule for rule, a stored ride\'s start with its level changed, firstRun false, the app\'s own view of the window (src/world/rider/dev/ride-view.mjs) and, with --kept, keptAlive. A replay it writes is not a player\'s ride. The row is carried by its file\'s owner by the lead\'s ruling of Dec 5, 2026, 3:31 PM MT.',
  },
  {
    file: 'assets-src/mount-destrier/wing-sweep-ride.mjs', owner: 'the knight\'s painter (Q4)', sets: ['start'],
    reason: 'A ride of the rules alone in which the Holy line reaches the stage of the wings and the Wings of Light sweep by themselves, kept as a scratch replay and its facts (out/work/rider/sweep/, never committed) for the game\'s own page, for the sheet and the films of the wing opening with the sweep (its head: the lead\'s order of Dec 7, 2026, 1:41 AM MT): a stored ride\'s start with a weapon of the Holy line for its starter, ridden by the automated rider of bots/; nothing of the state is written by hand, every step is the rules\' own. No figure of the game hangs on it: its stills show how the wing is painted. The facts line beside its stills (playersRide: false) is not written yet: its owner\'s, in the round he next touches the file.',
  },
  {
    file: 'assets-src/rider/death-white.mjs', owner: 'the knight\'s painter (Q4)', sets: ['start'],
    reason: 'A ride of the rules alone in which the knight is ridden to a named place of the first level and stands there until he is felled, kept as a replay and its facts (<name>.ride.json) for the game\'s own page, for the sheet of the white of the lethal hit and the first pictures of the death moment (its head: the lead\'s row O1801 of Dec 6, 2026, 5:56 PM MT): the start of replays/la1-1-death.json with the app\'s own view of the window handed (src/world/rider/dev/ride-view.mjs), as landed-ride.mjs hands it; the tool holds the stick towards the place and lets it go there. A replay it writes is not a player\'s ride.',
  },
  {
    file: 'pipeline/drawn-over-cut.mjs', owner: 'the screens\' helper (G2)', sets: ['bare'],
    reason: 'The table of what is drawn above its cut at the closer start (the lead\'s row of Dec 6, 2026, 5:18 AM MT: a table by script, nothing built): directorPlan makes the rules\' own fixture for its reader of the data alone, to ask the director\'s plan of each level\'s seconds; the fixture\'s state is not kept, no step is ridden and no figure of the table is a ride\'s ("No ride", its own words).',
  },
  {
    file: 'src/scenes/level/dev/demo-state.ts', owner: 'the scene\'s builder (F)', sets: ['bare', 'wave', 'boss', 'health'],
    reason: 'The demo states of the scene\'s dev page, stills and tests: a fixture with bodies, marks and things laid by the adders, the wave\'s clock, the boss\'s record and three healths written; "No module of the rules runs here" (its head).',
  },
  {
    file: 'src/scenes/level/dev/dev.ts', owner: 'the scene\'s builder (F)', sets: ['start', 'fights', 'wave', 'health', 'place'],
    reason: 'The scene\'s dev page: a first ride\'s start with the page\'s own view (viewOf of the canvas\'s shape and one top share: no strip of a bar, no tray); elites of the demo state placed by hand. The health the reader sees is the page\'s own memory of one (hurtOf), not the state\'s: the reader cannot tell them apart. Two rides of the page for a still and a film, kept alive, write the state by hand: foxRide (the Fox\'s trail\'s still) marks the fights before the Fox\'s done and puts the wave\'s clock one tick before his; ashRide (the ash\'s film) puts the wave\'s clock before the first fight by the director\'s quiet before a boss. "A page\'s ride for a still: nothing of it is the game\'s" (its own words): a still or a film that hangs on either is HAND-SET.',
  },
  {
    file: 'src/scenes/level/dev/lands.ts', owner: 'the scene\'s builder (F)', sets: ['boss'],
    reason: 'The dev page of the lands\' floors: the demo state emptied to the rider alone, its boss\'s record set to none.',
  },
  {
    file: 'src/world/bodies/dev/dev.ts', owner: 'the bodies\' painter (Q3)', sets: ['start'],
    reason: 'The dev page of the painted bodies: a first ride\'s start with viewOf of the canvas\'s shape alone (no top strip), kept alive where asked; ridden by inputs.',
  },
  {
    file: 'src/world/effects/dev/dev.ts', owner: 'the effects\' painter (Q7)', sets: ['start'],
    reason: 'The dev page of the effects: a first ride\'s start, or a replay\'s start with its view changed to the page\'s own field unless the page is asked for the ride as recorded.',
  },
  {
    file: 'src/world/marks/dev/cut-state.ts', owner: 'the marks\' painter (Q6)', sets: ['bare', 'place'],
    reason: 'The states of the sheet of the paint cut at walls (MARKS 22): a fixture with the view held at a wall and the rider placed in it.',
  },
  {
    file: 'src/world/marks/dev/cut.ts', owner: 'the marks\' painter (Q6)', sets: ['wave'],
    reason: 'The dev page of the cut: it draws a state at a tick it names, and writes the tick, the wave\'s clock and the gate\'s tick for the scene\'s model.',
  },
  {
    file: 'src/world/marks/dev/edge-lay.ts', owner: 'the marks\' painter (Q6)', sets: ['place'],
    reason: 'The lay of the sheets of the cut ends of a mark\'s edge lines (the fade at a box; the list of boxes): on pack-state.ts\'s state it lays a danger disk and one cut of the Greatsword by hand and places the rider on the disk\'s outline.',
  },
  {
    file: 'src/world/marks/dev/entry-lay.ts', owner: 'the marks\' painter (Q6)', sets: ['boss', 'place'],
    reason: 'The lay of the sheet of the entry marks (cards W1 and S3): it lays a boss\'s fight with its call in the role\'s bag by hand and places the rider in the ring.',
  },
  {
    file: 'src/world/marks/dev/gust-lay.ts', owner: 'the marks\' painter (Q6)', sets: ['boss', 'place'],
    reason: 'The lay of the sheet of the Rallying Roar\'s gust (card W2): it lays the Warlord\'s fight with the Roar in the role\'s bag by hand and places the rider in the ring.',
  },
  {
    file: 'src/world/marks/dev/lord-beam-still.mjs', owner: 'the marks\' painter (Q6)', sets: ['fights'],
    reason: 'The stills of the beam of a lord in the built game (the lead\'s row R-MARKS-RIDE of Dec 6, 2026, 3:04 PM MT): the level entered at its start by the app\'s own door with the rules\' test switch (the hero cannot die), the fights before the last written as done and the warning of the lord set due; from the warning on every tick is the rules\' own. No player rides it.',
  },
  {
    file: 'src/world/marks/dev/pack-state.ts', owner: 'the marks\' painter (Q6)', sets: ['bare', 'place'],
    reason: 'The state of the dev page of a pack under ice: two packs and two marks beside the rider, from the rules\' own fixture. For the lay `toll` (the sheet of the two signs of B5 The Toll Returns, the lead\'s order of Dec 9, 2026, 11:53 PM MT) it places the rider in the ring\'s dry notch by hand; a sheet made of that lay is HAND-SET and says so.',
  },
  {
    file: 'src/world/marks/dev/pack.ts', owner: 'the marks\' painter (Q6)', sets: ['wave'],
    reason: 'The dev page of a pack: it draws pack-state.ts\'s state at a tick it names, and writes the tick, the wave\'s clock and the gate\'s tick.',
  },
  {
    file: 'src/world/marks/dev/ride.mjs', owner: 'the marks\' painter (Q6)', sets: ['start'],
    reason: 'A ride of one level kept as a replay: the test rider\'s start with the window\'s view from a window rule of two words (shareOf, familyOf), so the view is w, h and the top strip, with no view of a bar\'s kind and no bar told. A replay it writes is not a player\'s ride.',
  },
  {
    file: 'src/world/marks/dev/rides-cover.mjs', owner: 'the marks\' painter (Q6)', sets: ['wave'],
    reason: 'The measure of how much of a mark the bodies cover: its stored rides are played from their whole starts; its --dense state is pack-state.ts\'s, with the tick and the wave\'s clock written for the scene\'s model.',
  },
  {
    file: 'src/world/marks/dev/status-lay.ts', owner: 'the marks\' painter (Q6)', sets: ['boss'],
    reason: 'The lay of the sheets of the status marks: for the sheet of the row under a boss\'s bar (the lead\'s order of Dec 7, 2026, 9:35 PM MT) it writes a fight by hand that names one elite hound of the lay, so that the scene\'s own rule (barAtTopShows) says the bar at the top shows that body. No boss stands and no fight of the rules runs; the stills that hang on it are HAND-SET and their sheet says so.',
  },
  {
    file: 'src/world/marks/dev/trail-lay.ts', owner: 'the marks\' painter (Q6)', sets: ['boss', 'place'],
    reason: 'The lay of the sheet of the Fox\'s dust trail: it lays the Runner\'s fight and its path by hand and places the rider on it.',
  },
  {
    file: 'src/world/rider/dev/level.ts', owner: 'the knight\'s painter (Q4)', sets: ['start', 'fights', 'wave'],
    reason: 'The painted rider in the real level: a replay\'s start, with the page\'s own view where the window has another shape (its PICK); lordStart changes the level, keeps the knight alive, and writes the fights done and the wave\'s clock to one tick before the lord.',
  },
  {
    file: 'src/world/rider/dev/wall-ride.mjs', owner: 'the knight\'s painter (Q4)', sets: ['start'],
    reason: 'The ride to a rise at the top wall, kept as a replay: a stored ride\'s start with its level changed and the app\'s own view of the window (src/world/rider/dev/ride-view.mjs: windowView under the bar\'s kind, the bar told as the app\'s step tells it). A replay it writes is not a player\'s ride.',
  },
  {
    file: 'src/world/sheets/dev/level.ts', owner: 'the sheets\' builder (Q1)', sets: ['start'],
    reason: 'The test pack in the real level: a first ride\'s start with viewOf of the canvas\'s shape alone; its replays are played from their whole starts.',
  },
  {
    file: 'tests/world/floors/dev/block.ts', owner: 'the floors\' builder (Q2)', sets: ['start'],
    reason: 'The dev page of the fallen block, a working look for a sheet: a first ride\'s start with the level changed, viewOf of the canvas\'s shape and the composed strip\'s share, and the knight kept alive by the rules\' own test switch; no view of a bar\'s kind, no bar told. Its stills ride no committed replay.',
  },
  {
    file: 'tests/world/floors/dev/courtyard-ride.ts', owner: 'the floors\' builder (Q2)', sets: ['start'],
    reason: 'The rider of the Walled Courtyard\'s dev page and of its test: a first ride\'s start with the level changed and viewOf of a shape alone.',
  },
  {
    file: 'tests/world/floors/dev/ring-wall.ts', owner: 'the floors\' builder (Q2)', sets: ['start'],
    reason: 'The dev page of the ring\'s wall and its gates, a working look for a sheet: a first ride\'s start with the level changed, viewOf of the canvas\'s shape and the composed strip\'s share, and the knight kept alive by the rules\' own test switch so the ride reaches a boss\'s minute; no view of a bar\'s kind, no bar told. Its stills ride no committed replay.',
  },
  {
    file: 'tests/world/floors/dev/walls.ts', owner: 'the floors\' builder (Q2)', sets: ['start'],
    reason: 'The dev page of the map walls: a first ride\'s start with the level changed and viewOf of the canvas\'s shape and the composed strip\'s share; no view of a bar\'s kind, no bar told.',
  },
  {
    file: 'tests/world/light/dev/light.ts', owner: 'the floors\' builder (Q5, the light and the grade)', sets: ['start'],
    reason: 'The dev page of the light and the grade of a level, a working look for a sheet: a first ride\'s start with the level changed and viewOf of the canvas\'s shape, at the whole view by name or at the setting\'s own start. A stored ride it is handed is begun by that ride\'s own start, read and never written. It stores no ride.',
  },
  {
    file: 'tests/world/sheets/dev/staged-probe.mjs', owner: 'the sheets\' builder (Q1)', sets: ['fights', 'wave'],
    reason: 'The measure of the stages of LA1.10 on a built page, in a browser: a ride begun by the page\'s own game.startRun with a judged ride\'s start, then the two middle fights written into fightsDone and the wave\'s clock moved to the last resort\'s hour and to the lord\'s, so the turn is met in a minute; for its screens it writes one hand owed, lays one chest at the knight\'s feet or raises the revive prompt. It times pictures and stores no ride.',
  },
  {
    file: 'tools/keys-laid.mjs', owner: 'the tools\' builder (tools_builder)', sets: ['start'],
    reason: 'The knight\'s painter\'s probe kept (rows O1704 and O1650): the first ride\'s start as the rules give it, laid in the lord\'s own level with the knight kept alive (RunStart.keptAlive; l.115), ridden to the lord\'s death in several ways of steering, to count for how many ticks the scene lays each key of his part. No picture and no figure of the game is made: what hangs on it is the kept record tools/keys-laid/<part>.json and tests/tools/keys-laid.test.ts, HAND-SET.',
  },
  {
    file: 'tools/playproof.mjs', owner: 'the capture\'s builder (I)', sets: ['start'],
    reason: 'handRider alone: a first ride\'s start as the rules give it, ridden by a hand-made rider that plays only with --fake or --hand-rider (its PICK). The proof\'s own rides are made through windowStart and recordRide.',
  },
];

/**
 * The test beds outside the walk that the ruling names (row 4 and the beds of row 15 of the survey): they
 * "stay as they are and stand in the list with their reason". The walk does not go through tests/ beyond its
 * dev and measure folders: a test bed may set a state by hand.
 */
export const BEDS: readonly Row[] = [
  {
    file: 'tests/ui/binders/boss_helpers.ts', owner: 'the screens\' builder (G), by its folder', sets: ['boss'],
    reason: 'Row 4 of the survey. warn() puts a boss\'s record in the state "as the boss module would hold it", with no fight done: the bed of the tests of the two boss binders.',
  },
  {
    file: 'tests/sim/boss/lords/ride-suite.ts', owner: 'the lords\' builder (L1)', sets: ['start', 'fights', 'wave', 'health', 'place'],
    reason: 'A bed of row 15. Level 10 of a land ridden to its end on the real loop: the fights before the lord written done and the wave\'s clock set one tick before him; the knight\'s health and place written where a test asks.',
  },
  {
    file: 'tests/sim/boss/lords/union-ride.ts', owner: 'the lords\' builder (L1)', sets: ['start', 'fights', 'wave', 'health'],
    reason: 'A bed of row 15. The ground of the lords\' union tests: a lord\'s fight in the real loop, begun one tick before him, the knight\'s health held.',
  },
  {
    file: 'tests/sim/boss/warlord-ride.ts', owner: 'the roles\' builder (J2)', sets: ['start', 'fights', 'wave', 'health'],
    reason: 'A bed of row 15. A ridden fight of the Skull-Banner Warchief in the real loop: begun at its fight where asked, the knight\'s health held outside the fight where asked.',
  },
  {
    file: 'tests/sim/director/driver.ts', owner: 'the enemies\' builder (D)', sets: ['start', 'fights'],
    reason: 'A bed of row 15. The bed of the director\'s tests: the loop with the two real modules of the part and a stub for every other; a fight written done where a test asks.',
  },
];
