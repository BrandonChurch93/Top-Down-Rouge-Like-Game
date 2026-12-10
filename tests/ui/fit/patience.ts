// The time limit of each walk of tests/ui that reads every carried file: its own, named here, and sized by the
// time that walk took on a loaded machine; no one number for all (the lead's ruling of Dec 3, 2026, 1:58 PM MT:
// "Each walk of tests/ui gets its own time limit, named and sized by its measured time on a loaded machine").
// A walk whose limit runs out is run again alone on the same tree before it is called red (the same ruling).
//
// These are numbers of the tests' own patience, none of the game's.

/**
 * What each walk took, in ms: the greater of two whole `npm test` on four cores, Dec 3, 2026. The first ran
 * beside a quick list, stills and three browser checks of the same tree (1:26 to 1:53 PM MT: the loaded
 * machine; ten files of the run timed out in it); the second alone (1:59 to 2:18 PM MT). The scroll bar's three
 * were in the second alone. Read from vitest's own line of each test.
 */
export const WALK_TOOK_MS = {
  /** code-marks: every layout that bears a composer's mark draws it inside its cap. */
  codeMarksInCap: 3_392,
  /** compose-clip: a word or a mark kept in a window that cuts is drawn no further than the window. */
  clipInWindow: 2_433,
  /** compose-controls: the size of a word is its Text size's on every element. */
  textSizeEveryElement: 1_381,
  /** compose-dead: every word of a dead state and every `as_label` child. */
  deadWords: 1_276,
  /** compose-fade: every carried file, with a fade and with none (the greatest of three taken alone beside a whole test of another tree, 2:43 to 2:45 PM MT). */
  fadeEveryFile: 4_552,
  /** compose-frame: each window of the page frame shows its picture at the picture's own size. */
  frameWindows: 1_004,
  /** compose-icon: the icon rides on its word. */
  iconOnWord: 11_841,
  /** compose-icon: an icon alone has its own box. */
  iconAlone: 3_274,
  /** compose-icon: an icon named by a picture path is asked by its part (the greatest of five taken alone, 3:28 to 3:29 PM MT; not yet taken inside a whole test). */
  iconByPath: 791,
  /** compose-icon: an icon the record draws by strokes lays no stand-in ring. */
  iconByStrokes: 8_725,
  /** compose-icon: a part in a dim state is told whole where the kit has its picture. */
  iconDimState: 6_153,
  /** compose-pad: a word with a `pad` is no wider than its box less the pad. */
  padEveryWord: 1_968,
  /** compose-room: a word that names top or bottom stands there, every other in the middle. */
  roomPlace: 3_021,
  /** compose-room: a word a pane cuts carries the part of it in sight. */
  roomCutWord: 1_756,
  /** compose-scroll-bar: each list that scrolls carries one bar by the record's rule. */
  scrollBarEveryList: 3_508,
  /** compose-scroll-bar: the bar under a mouse. */
  scrollBarMouse: 999,
  /** compose-scroll-bar: a list told to carry no bar draws none. */
  scrollBarNone: 1_228,
  /** compose-stepper: every stepper of every carried file (the greater of two taken alone beside a whole test of another tree, 2:36 and 2:38 PM MT). */
  stepperEveryFile: 2_622,
  /** compose-treatment: a word the breaker breaks is told its lines. */
  treatmentLinesTold: 3_806,
  /** compose-treatment: each word names the treatment its file asks. */
  treatmentEveryWord: 2_924,
  /** compose-treatment: a word tells the px of one unit and its line's height. */
  treatmentUnit: 2_861,
  /** compose-well: a fill lies in the well of its track's picture. */
  wellEveryFill: 5_048,
  /** compose-well: a track with its fill in a list that scrolls. */
  wellInList: 2_757,
  /** piece: a part's item carries the layout's unit, slice_pt and floor. */
  pieceUnit: 5_718,
  /** piece: an icon standing alone is one item of its own box. */
  pieceIconAlone: 3_476,
  /** fit-measure: a miss for every one-line word once its box is as narrow as the word less a hair. */
  fitMeasureMiss: 1_491,

  // The painter's walks and the Codex's (the third screens agent's rows). Each is the greatest that vitest
  // printed for the walk in the quick lists of Dec 3, 2026 on a sandbox of two cores, the whole quick list
  // running beside it (1:46 PM and 2:27 PM MT; paint-beside's is the first screens agent's of 1:26 PM MT).
  /** paint-clip: each word or mark that carries a clip is drawn under a mask of it. */
  paintClipMask: 3_862,
  /** paint-beside: every word that carries an icon is laid as a group, the icon first. */
  paintBesideGroup: 2_406,
  /** paint-fill-rows: a fill in the well of a track asks a part the register draws by code. */
  paintFillRows: 1_733,
  /** paint-fill-rows: one track, one fill part, read off every carried file. Sized as the walk above, which reads the same files (alone 664 ms, the greatest of three, Dec 3, 2026, 9:33 PM MT); it stood on vitest's own limit (the lead's order of 8:51 PM MT). */
  paintFillOneTrack: 1_733,
  /** paint-states: how many elements carry each owed pair. */
  paintStatesOwed: 794,
  /** paint-icons: how many elements name each icon drawn by strokes. */
  paintIconsNamed: 757,
  /** paint-ink: how many drawn parts ask a row in one ink. */
  paintInkAsked: 782,
  /** paint-hold-ride: a ride walked in one window, every screen drawn for the pictures it asks. */
  holdRideWalk: 10_736,
  /** paint-hold-ride: the red control, the first ride on a register with every row let go. */
  holdRideRedControl: 762,
  /** own-words: the Bestiary's page of one kind in one window, every body's own words. */
  ownWordsBestiary: 1_885,
  /** own-words: the Armoury in one window, every entry's own words. */
  ownWordsArmoury: 738,
  /** own-words: the Armoury's binder lays the road's view in one window. */
  ownWordsArmouryView: 1_109,
  /** codex_bestiary: each body on every file of one page kind in one window. */
  bestiaryEveryBody: 2_254,
  /** codex_bestiary_unmet: the lock's detail on every file of the plain body's page, a body of every kind. */
  bestiaryUnmetEveryFile: 15_475,
  /** codex_bestiary_pairs: every land of the page's kind with every body of the pane's kind on each laid file. */
  bestiaryPairsEveryLand: 3_938,
  /** own-words: no head the lists composed is changed by the reach, on every file of the Bestiary. */
  ownWordsReachComposed: 331,
  /** paint-filled: every element of every composed file is read for its stepper and its icon's name. */
  paintFilledNamed: 985,
  /** paint-hold-ride: three rides with the controller lost, walked in one window (two busy loops beside it, Dec 3, 2026, 3:14 PM MT). */
  holdRideLost: 3_224,
  /** paint-hold-ride: two rides of a page that cannot save, walked in one window (the same run). */
  holdRideUnsaved: 638,
  /** paint-fade: every carried file whose window names a fade is laid, one mask a window (two busy loops beside it, Dec 3, 2026, 3:28 PM MT). */
  paintFadeEveryFile: 2_579,
  /** codex_bestiary: the panel that grows, run alone so that it lays every body on every file of its page itself (two busy loops beside it, Dec 3, 2026, 3:54 PM MT). */
  bestiaryPanelGrows: 4_135,
  /** kit_lacking: every element of every carried file is asked of the reader (the greatest of three taken alone, two and three busy loops beside it, Dec 3, 2026, 7:02 to 7:03 PM MT; not yet taken inside a whole test). */
  kitLackingCount: 984,
  /** kit_lacking: a carried file of each part with no row is composed and laid (the same three runs). */
  kitLackingByCode: 594,
  /** kit_lacking: a carried file of each state with no part named is composed and laid twice, in the state and plain (the same three runs). */
  kitLackingByState: 1_457,
  /**
   * carry: every name has its copy and no copy is there unnamed (every copy asked of the disk, every folder listed).
   * Sized as the bytes' walk below, which asks the same disk for the same files: its own time beside a whole
   * test of another tree, 155 ms (Dec 3, 2026, 8:53 PM MT), would name a limit under vitest's own.
   * The four of carry and the two below read every carried file from the disk and stood on vitest's own limit:
   * two of them ran out of it in the contract agent's whole run of Dec 3, 2026, 8:29 to 8:50 PM MT (the lead's
   * mail of 8:51 PM MT), where the disk's file pages were slow, not the code (alone on the same tree 681 and 864 ms).
   */
  carryCopiesThere: 5_061,
  /** carry: every copy is the bytes its manifest names (5,061 ms in that run, STATED by the contract agent; alone 681). */
  carryCopyBytes: 5_061,
  /** carry: no string of any carried file is a path from a root (6,007 ms in that run, STATED by the contract agent; alone 864). */
  carryNoRootPath: 6_007,
  /** carry: where both sources hold a file of one name the planning's is the copy (skipped where research/ is not checked out; sized as the bytes' walk, which reads the same files once). */
  carryBothSources: 5_061,
  /**
   * carry: a copy of the build's own source is named not approved by file (each such copy asked of the disk twice
   * and held to the build's source to the byte). Sized as the bytes' walk, its fellow, which reads the same disk.
   * It stood on vitest's own limit and ran out of it in the sheets' painter's loaded whole run of Dec 3, 2026,
   * 11:31 PM to Dec 4, 12:00 AM MT (STATED by it: alone 2,491 ms; the lead's order of Dec 4, 12:34 AM MT).
   */
  carryNotApproved: 5_061,
  /** compose-controls: the Back of every carried file is pressed by the id "back" (beside a whole test of another tree, Dec 3, 2026, 8:53 PM MT). */
  backIdEveryFile: 1_391,
  /** compose-dead: the dead plate of a live plate, read off every carried file (the same run). */
  deadPlateOfLive: 1_193,
  /** rules: every piece of one linear gradient in every carried file is read as a line (inside a quick list on four cores, Dec 4, 2026, 1:10 to 1:14 AM MT; alone 1,138; not yet taken inside a whole test). */
  rulesEveryPiece: 1_167,
  /** rules: every carried file is composed and its rules counted (the same quick list; alone 2,758). */
  rulesEveryFile: 3_223,
} as const;

export type Walk = keyof typeof WALK_TOOK_MS;

/**
 * How many times over its loaded time a walk may take. The lead's machine has two cores where these were taken
 * on four (twice), runs the trial's whole test beside a build (twice again), and a limit that only just holds
 * is no limit (twice more).
 */
export const TIMES_OVER = 2 * 2 * 2;

/**
 * The least limit of a test that reads a pack, a carried file or decodes pictures, in ms, and of every other
 * test of these folders that rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: "A TEST'S TIME LIMIT IS
 * A NAMED NUMBER OF MILLISECONDS OF ITS OWN: at least 240,000 for a test that rides the real loop, at least
 * 60,000 for one that reads a pack, a carried file or decodes pictures; none stands on vitest's own 5,000").
 */
export const READS_FILES_MS = 60_000;

/** The least limit of a test that rides the real loop, in ms (the same rule). */
export const RIDES_LOOP_MS = 240_000;

/**
 * The time limit of a walk, in ms, for the last argument of its `it`: its loaded time so many times over, and
 * never under the least of a test that reads the carried files.
 */
export const patience = (walk: Walk): number => Math.max(READS_FILES_MS, WALK_TOOK_MS[walk] * TIMES_OVER);

/**
 * THE LIMIT OF A CASE THAT PLAYS A WHOLE STORED RIDE, A PICTURE A STEP, IS SIZED BY THE RIDE (the lead's orders of
 * Dec 7, 2026, 4:44 and 4:50 AM MT: "a walk that plays a whole stored ride a picture a step wants a number of its
 * own, sized by its measure"; "ONE named number of milliseconds a step and ONE function of the steps"; his ruling
 * of Dec 3 on a walk's own number). `RIDES_LOOP_MS` stays the least: a short ride stands on it.
 * `RIDE_STEP_TOOK_MS`: the slowest whole ride measured, in ms a step. MEASURED Dec 7, 2026, on the joined head
 * 86ef8dca, each file alone, niced, on four cores, the iPad's window: the longest stored ride, of 46,401 steps,
 * took 261,451 ms in tests/ui/ride-list.test.ts (floor reader 4) and 256,905 ms in tests/ui/words-made.test.ts
 * (floor reader 3): 5.63 ms a step at the most, and both cases failed on the least limit with no assertion
 * differing. The five shorter rides took 3.0 to 4.3 ms a step. In a crowd (three workers at once) a ride took
 * about 1.6 times its time alone (STATED by floor reader 3).
 * `RIDE_STEP_TIMES_OVER`: how many times over that measure a ride may take (the lead's pick: "four times over the
 * slowest alone measure", which with the crowd leaves about two and a half times of room).
 * THE NUMBER A STEP IS THE TWO TOGETHER: 5.63 times 4, 22.52 ms a step; the longest ride's limit 1,044,951 ms. It
 * stands over the lead's floor of Dec 7, 5:05 AM MT: "sized on the LOADED case and not on the lone one: no less
 * than 15 ms a step" (696,015 ms for 46,401 steps). The measures he rules on: the longest ride alone 251,170 to
 * 261,451 ms; loaded, a ride of 39,304 steps took 258,048 ms against 153 to 156 s alone, a factor of about 1.65
 * (MEASURED by floor reader 3 on 20350da9), so the longest ride in a whole run may want about 415 to 425 s
 * (STATED by him, a sum). 22.52 ms a step is about 2.5 times that sum and about 4 times the lone run. G3's own
 * run on four cores niced 15, each file alone: the longest ride 267.6 s in ride-list and 270.0 s in words-made.
 * Numbers of these walks on a machine, none of the game.
 */
export const RIDE_STEP_TOOK_MS = 5.63;
export const RIDE_STEP_TIMES_OVER = 4;

/** The time limit of a case that plays a whole stored ride of so many steps, in ms, for the last argument of its `it`: never under the least of a test that rides the real loop. */
export const ridePatience = (steps: number): number => Math.max(RIDES_LOOP_MS, Math.ceil(steps * RIDE_STEP_TOOK_MS * RIDE_STEP_TIMES_OVER));
