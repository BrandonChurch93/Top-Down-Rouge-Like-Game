// THE JUDGE OF A BODY'S OUTLINE AS BAKED (the lead's ruling of Dec 4, 2026, 2:47 PM MT, THE OUTLINE, point 3:
// "3.0 to 1 stays the number REPORTED for every body on every painted floor of its land; the judge's GATE for a
// body with the dark edge alone is 2.0 to 1 ... A body that falls under its gate on a floor of its own land is
// not packed before the lead has looked").
// The judge is assets-src/body-common/outline-judge.py: it measures the game's own stills of every painted body
// (a browser's work, no test's) and writes proof/outline-judge.json. What is held here: that the file speaks of
// the frames as they lie (one sha256 over each part's edge folder, said by the judge and read here, so a bake
// after the judge's run is red until the judge has run again), of the data's strength, of the four windows and
// both places of land 1's painted floor, and that no number of it is under the gate.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { BODY_TEST_LIMIT_MS } from './limit';
import { viewOf } from '../../../src/sim/contract/fixture';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const FILE = join(ROOT, 'assets-src/body-common/proof/outline-judge.json');
/** The bodies' painter's parts, each with the form the dev page lays it in. */
const MINE: [string, string][] = [
  ['body-la1-boar-raider', 'regular'], ['body-la1-gargoyle-hound', 'regular'],
  ['body-la1-boar-raider-elite', 'elite'], ['body-la1-gargoyle-hound-elite', 'elite'], ['body-la1-ogre-knight', 'regular'],
  // the knight's painter's two parts, whose lines of the register are this folder's (index.ts, PAINTED): judged
  // before they are packed (rule 7 of kit/addenda/027-the-outlines-pale-line.md), and held as the five are, so
  // a bake of theirs after the judge's run is red here until the judge has run again
  ['body-la1-brigand-crossbowman', 'regular'], ['body-la1-warhorn-herald', 'regular'],
  // the giants' painter's regular Battering Rammer, whose line of the register is this folder's too (the lead's
  // order of Dec 5, 2026, 3:44 AM MT): judged before he is packed, and held as the others
  ['body-la1-battering-rammer', 'regular'],
  // the two elites and the Siege Sapper of the hand-in of T48 (the lead's words of Dec 5, 2026, 4:45 AM and
  // 9:15 AM MT: "the outline judge with him (rule 7)", "the outline judge ... before he is packed")
  ['body-la1-ogre-knight-elite', 'elite'], ['body-la1-brigand-crossbowman-elite', 'elite'], ['body-la1-siege-sapper', 'regular'], ['body-la1-rookery-gargoyle', 'regular'], ['body-la1-camp-looter', 'regular'],
  // the one crow of the Carrion Crow-Swarm (the lead's ruling of Dec 5, 2026, 4:05 PM MT): judged before it is packed
  ['body-la1-carrion-crow-swarm', 'regular'],
];
/** The bodies with a painter of their own that the bodies' painter hands in: the look, the form, the part. */
const OWN: [string, string, string][] = [['enemy_la1_battlement_gargoyle', 'boss', 'body-la1-battlement-gargoyle']];
interface Place { worst: number; best: number; patches: number[] }
interface Cut { sidePx: number; sideL: number; midPx: number; placePx: [number, number] }
interface At { atPx: [number, number]; p10: number; solid: { id: number; class: string; gapL: number; still?: string } | null }
interface Whole { worst: number; atPx: [number, number]; places: number; under: number; underAt: At[]; forbidden: number; forbiddenUnder: number; forbiddenUnderAt: At[]; radiusL: number }
interface Touching { atPx: [number, number] | null; solid: At['solid']; places: number; worst: number | null; under: number; underAt: At[]; behind: { places: number; worst: number | null; under: number }; byClass: Record<string, { worst: number; places: number; under: number }> }
interface InWindow { pxPerL: number; palest: Place; darkest: Place; beside: Record<string, Record<string, number>>; whole: Whole; touching: Touching }
interface Judge {
  strength: number; line: number; gate: number; patches: number; windows: string[]; floors: string[]; underGate: string[]; checkWorst: number;
  underGateTouching: string[]; touches: number; behind: number; behindUnder: number;
  search: { L: number; setting: string; px: Record<string, number>; pxPerL: Record<string, number> };
  walk: Record<string, { still: string; file: string; sha256: string; over: { id: number; class: string } | null; walked: number[] }[]>;
  tick: number; besideL: number; cuts: Record<string, Record<string, Cut>>; underGateWhole: string[]; forbidden: number; forbiddenUnder: number;
  solids: Record<string, { tick: number; solids: { id: number; class: string; cleared: boolean }[] }>;
  cutsBeside: Record<string, Record<string, { sideL: number; sidePx: number; palest: [number, number]; darkest: [number, number] }>>;
  bodies: Record<string, { part: string; cut: { pack: string; sizeL: number; pxPerL: number; baked: boolean }; edges: string | null; windows: Record<string, InWindow> }>;
  land: string; notJudged: { why: string; bodies: string[] };
}
/**
 * THE PLACES OF THE WHOLE FLOOR UNDER THE GATE THAT THE RULES ALLOW A BODY TO STAND AT, as named to the lead on Dec 5,
 * 2026 (rule 7 of kit/addenda/027-the-outlines-pale-line.md: a body under its gate on a floor of its own land is named
 * to the lead; the lead's rulings of that day, 2:46 and 2:48 AM MT: no cure now, they stand as findings for Phase 3's
 * look, and the held list is of the ALLOWED places). The judge sweeps the window's whole still of land 1's painted floor
 * and names these without stopping; a (body, window) more is red here until it is named too, one fewer is red until
 * this list is shortened. A place where the body's ground point lies inside a solid of the level grown by the body's
 * radius is forbidden by the rules (game-plan/BALANCE-feel.md l.326) and is counted beside, never held.
 */
// AT T50'S CLOSER VIEW (MEASURED by the judge on the trial's head b3531f06, Dec 6, 2026, 1:58 AM MT; named to the lead
// by the mail of 1:59 AM MT): the three named on Dec 5 (the Boar Raider on the computer, the Warhorn Herald on both
// phones) hold the gate, and two others stand under it at places the rules allow: the Gargoyle Hound on the sideways
// phone (1.98, one place) and the Boar Raider's elite on the iPad (1.99, two places).
// BY THE BAR'S READING IN LENGTHS (the lead's ruling of Dec 6, 2026, 2:37 AM MT): MEASURED by the judge, 0 (a body, a window) under the
// gate on the whole floor; by the old reading of 2 px: body-la1-gargoyle-hound.regular, phoneSideways (1.98, now 2.19), body-la1-boar-raider-elite.elite, ipad (1.99, now 2.45).
// ON THE CUT OF T64 (MEASURED by the judge on 932aadc73663e2912df2035289db7c95cc6d1c49, Dec 10, 2026, 11:25 to 11:55 AM MT; named to the
// lead and to the landing builder by the mails of noon; RULED BY THE LEAD Dec 10, 2026, 12:15 PM MT: "the round goes with the
// Crow-Swarms 1.97 named in NAMED_WHOLE and held by the test ... the cure leads the round after", the keeper's row O2763,
// owners the bodies' builder and the floors' builder): the Carrion Crow-Swarm on the computer holds ONE place of
// 555 of the whole floor under the gate, 1.97 at (901, 901) of the still, plain grass; on main 57b00891's floor it held the gate
// there (the lowest of the whole floor was 2.18, another body). Its source did not move in the round; src/world/floors did.
// ON THE DRY CUT OF THE FIFTH ROUND (MEASURED by the judge on 16dba55d0a74fd2d21327e11b56d6aacd44548b9, Dec 10, 2026, 6:15 to
// 6:44 PM MT; the lead's order of 6:00 PM MT): 0 (a body, a window) under the gate on the whole floor. The Carrion Crow-Swarm
// on the computer left the list: 2.14 at (901, 901) of the still, the lowest of the whole floor (it was 1.97 there). Its
// source did not move; src/world/floors did (the floors builder's head 537b2143 lies in that cut). The row O2763 is the keeper's to close.
const NAMED_WHOLE: string[] = [];
/**
 * The same of a body pressed against a solid of the level from every side (the judge's walk round each solid).
 * One, NAMED to the lead with the hand-in of T48 (rule 7 of kit/addenda/027-the-outlines-pale-line.md): the Siege
 * Sapper on the upright phone, at one of the 21 places round the level's small solid (id 5), a gap of 0.04 L from
 * it: 1.96 beside the gate 2.0 (MEASURED by the judge on 80a6fc1f, Dec 5, 2026). On the open floor he holds the gate
 * in all four windows (the lowest 2.36). PICK: packed as he is, a row of the Phase 3 look list.
 * Another, NAMED to the lead by the mail of Dec 5, 2026, 10:21 PM MT (rule 7 again): the Carrion Crow-Swarm's bird hung
 * three quarters of its drawn length (clip.ts, LEVEL_HANG: the painter's PICK, to be ruled), on the upright phone, at one
 * of the 20 places round the same small solid (id 5), a gap of 0.03 L from it: 1.97 beside the gate 2.0 (MEASURED by
 * the judge on 078e7468, Dec 5, 2026). Hung the half the lead ruled the same walk gave 2.06, but the judge STOPPED on
 * the bird at a cut of the open floor (1.95): assets-src/body-la1-carrion-crow-swarm/proof/hang-measures.json.
 */
// AT T50'S CLOSER VIEW, ON THE STILLS WITH THE VIEW OVER A SOLID (the lead's order of Dec 6, 2026, 1:59 AM MT: "a still that
// holds a solid at the closer view, so that the walk measures the Sapper's and the Crow's named places again and
// touches is held over zero by a test once more"). No solid of the level stands in the window of the judge's tick at this
// view, so the floor's still-maker writes of the same tick a picture more for each class of solid the level holds, its
// view set over the nearest such solid to the rider (still.mjs --floor painted, `over`; dev.ts viewOver: a copy of the
// state is shown, the rules' own is not moved). The walk holds the places IN FRONT of a solid alone (the body's ground
// point at or below the solid's middle: the scene draws a body lower on the screen over a standing solid,
// src/scenes/level/kinds.ts l.730); a place behind is counted beside and held against nothing, since the game draws the
// solid over the body there and this laying does not. MEASURED by the judge, Dec 6, 2026: 5410 places in front,
// 21 (a body, a window) with one under the gate, the lowest 1.65 (body-la1-rookery-gargoyle.regular, phoneUpright); 5503 places behind.
// NAMED to the lead with this rev's mail (rule 7 of kit/addenda/027-the-outlines-pale-line.md); the Siege Sapper and the
// Carrion Crow-Swarm of the lists above are among them, at other windows than on Dec 5. The sheet of each body's lowest
// place: assets-src/body-common/proof/under-bar.json names it. To be ruled; no picture is mended here.
// BY THE BAR'S READING IN LENGTHS (the lead's ruling of Dec 6, 2026, 2:37 AM MT, condition 3: "THE 14 that stay under 2.0 in
// front of a solid stay named in the test's list, each with its place and figure; they are a row of the Phase 3 look
// list; no picture is mended now"): each with the lowest figure of its walk (`p10`, to two places), the corner of the
// body's box on the still (`px`), the solid it stands in front of and the still. (The same by the old reading of 2 px,
// `was`, stood here for one round and is out with that reading.)
// WITH THE DARK EDGE BAKED INTO THE KEYS of the eleven parts of the baked-edge row (the judge's run of Dec 6, 2026, 3:58 to
// 4:11 AM MT on d4c2891d): 13. The Gargoyle Hound on the upright phone (1.99 to 2.08) and the Siege Sapper on the computer
// (1.82 to 2.10) left the list; the Camp Looter on the computer (2.06 to 1.96) entered it, NAMED to the lead with that rev's
// mail (rule 7 of kit/addenda/027). No other body's figure moved.
// ON THE JOINED PAIR (the bodies' T53 and the knight painter's bake b2ab5f53 over trial/t52 797e7172; the judge's run of
// Dec 6, 2026, 10:10 to 10:25 AM MT on 76b5123e, the pack made of that tree; the lead's order of 9:58 AM MT: "the judge is
// run again on the joined pair; say the counts"): 13. The Quarrelmaster on the sideways phone left the list (1.93 to 2.02);
// none entered it. The stills are of the joined tree, so the places and figures of 9 of the 13 moved (the table below is
// the record's, written from it by script, 10:29 AM MT): warhorn-herald.regular, ipad 1.90 to 1.82; warhorn-
// herald.regular, phoneUpright 1.93 to 1.94; warhorn-herald.regular, phoneSideways 1.83 to 1.95; carrion-crow-
// swarm.regular, wide 1.82 to 1.80; carrion-crow-swarm.regular, ipad 1.75 to 1.89; carrion-crow-swarm.regular,
// phoneSideways 1.72 to 1.95; siege_breaker_ogre.boss, ipad 1.94 to 2.00; brigand_quarrelmaster.boss, phoneUpright 1.86
// to 1.93. WHY they moved is not separated by a measure (STATED: the Herald is baked now; the rest is the trial's tree
// under the same judge).
// ON THE SHEETS BUILDER'S CLOSER TRIAL (agent/world-sheets-closer 17a8a7a7 with the bodies' T53 head 14b3fded merged in;
// the judge's run of Dec 6, 2026, 1:45 to 1:59 PM MT on c9a0d19e, the pack that trial commits: the Boar-Raider and the
// Gargoyle Hound cut closer, and land 1's floor of that head): 15. Neither of the two bodies cut closer is on the list.
// Left it: carrion-crow-swarm.regular, phoneSideways (was 1.95); siege_breaker_ogre.boss, ipad (was 2.00);
// fox_plunder_rider.boss, wide (was 1.89). Entered it: brigand_quarrelmaster.boss, phoneSideways (1.95). Of the rest the
// figures that moved: warhorn-herald.regular, ipad 1.82 to 1.84; warhorn-herald.regular, phoneUpright 1.94 to 1.96;
// warhorn-herald.regular, phoneSideways 1.95 to 1.88; brigand_quarrelmaster.boss, phoneUpright 1.93 to 1.84. WHY the
// others moved is not separated by a measure (STATED: the floor's pictures of that head are not main's; the record's
// floorPictures differ).
// ON THE TRIAL OF ROUND T54 (trial/t54 e962ba75; the judge's run of Dec 6, 2026, 5:51 to 6:05 PM MT on that head, the pack
// made of that tree; the lead's order of 5:49 PM MT: "the judge on this head"): 15, the same fifteen; none entered the
// list and none left it. Of them the figures that moved: warhorn-herald.regular, ipad 1.84 to 1.86; carrion-crow-
// swarm.regular, phoneUpright 1.94 to 1.91; brigand_quarrelmaster.boss, phoneUpright 1.84 to 1.88; and one place with its
// figure unmoved: warhorn-herald.regular, phoneSideways (1199, 572) to (1263, 540), 1.88. WHY: MEASURED, the four stills of
// land 1's painted floor have another sha256 on that head than on main d76bc4f5 (the record's floorPictures differ);
// which commit of the round moved the floor's pixels is not separated by a measure.
// AT THE CLOSER CUT OF THE EIGHT (the sheets builder's agent/world-sheets-closer-eight 9a31575d, one commit over the pack
// 4ee5ee4a: the Ogre-Knight, the Crossbowman, the Sapper, the regular Rammer, the Herald, the Rookery Gargoyle, the
// Crow-Swarm and the Camp Looter packed at 131.38 px a L where they were packed at 98.53; the judge's run of Dec 7, 2026,
// 11:13 to 11:29 PM MT on that head; the lead's order of 11:11 PM MT): 15 again, and NOT the same fifteen.
// ENTERED: carrion-crow-swarm.regular, phoneSideways (1.80; was 2.03) and siege-sapper.regular, ipad (1.90; was 2.29).
// LEFT: rookery-gargoyle.regular, wide (2.00; was 1.95) and camp-looter.regular, wide (2.10; was 1.96).
// Of the rest the figures that moved: warhorn-herald.regular, ipad 1.86 to 1.75, (946, 753) to (1012, 720): THE LOWEST OF
// ALL; warhorn-herald.regular, wide 1.92 to 1.91; phoneUpright 1.96 to 1.99, now against small 5; phoneSideways 1.88 to
// 1.95; carrion-crow-swarm.regular, ipad 1.89 to 1.86; phoneUpright 1.91 to 1.97, now against small 5. The Herald's
// tougher part and the Quarrelmaster (not cut closer): to the last digit as they were.
// WHY: MEASURED, the cut alone. The record's floorPictures are those of the record of 13ce5729 by their sha256, and every
// number of the 20 bodies not cut closer is as it was; every number that moved is of one of the eight.
const NAMED_TOUCHING_AT: { at: string; p10: string; px: [number, number]; solid: string; still: string }[] = [
  { at: 'body-la1-warhorn-herald.regular, wide', p10: '1.91', px: [1033, 449], solid: 'long 3', still: 'over-long' },
  { at: 'body-la1-warhorn-herald.regular, ipad', p10: '1.75', px: [1012, 720], solid: 'long 3', still: 'over-long' },
  // on the dry cut of the fifth round (16dba55d, Dec 10, 2026): 1.99 beside the small solid 5, as before T64; on the cut of T64
  // (932aadc7) it was 1.98 at (671, 1196) beside the long solid 3
  { at: 'body-la1-warhorn-herald.regular, phoneUpright', p10: '1.99', px: [579, 1233], solid: 'small 5', still: 'over-small' },
  { at: 'body-la1-warhorn-herald.regular, phoneSideways', p10: '1.95', px: [1327, 508], solid: 'long 3', still: 'over-long' },
  // ENTERED AT THE CLOSER CUT OF THE EIGHT (9a31575d): named to the lead Dec 7, 2026, 11:30 PM MT; RULED BY THE LEAD 12:04 AM
  // Dec 8, in his words of 12:18 AM: "the two new pairs read and named in your row as ruled by the lead, no cure; the closer
  // cut not taken yet". Nothing mended; in front of a solid alone: its open floor and its whole floor are over the gate in
  // every window.
  { at: 'body-la1-siege-sapper.regular, ipad', p10: '1.90', px: [1054, 723], solid: 'small 5', still: 'over-small' },
  { at: 'body-la1-carrion-crow-swarm.regular, wide', p10: '1.80', px: [972, 528], solid: 'small 5', still: 'over-small' },
  { at: 'body-la1-carrion-crow-swarm.regular, ipad', p10: '1.86', px: [938, 752], solid: 'small 5', still: 'over-small' },
  // on the dry cut of the fifth round (16dba55d, Dec 10, 2026): 1.97 beside the small solid 5, as before T64; on the cut of T64
  // (932aadc7) it was 1.95 at (500, 1287) beside the long solid 3
  { at: 'body-la1-carrion-crow-swarm.regular, phoneUpright', p10: '1.97', px: [505, 1260], solid: 'small 5', still: 'over-small' },
  // ENTERED AT THE CLOSER CUT OF THE EIGHT (9a31575d), as the Sapper above: named Dec 7, 2026, 11:30 PM MT; RULED BY THE LEAD
  // 12:04 AM Dec 8.
  { at: 'body-la1-carrion-crow-swarm.regular, phoneSideways', p10: '1.80', px: [1193, 572], solid: 'small 5', still: 'over-small' },
  // THE HERALD'S TOUGHER FORM (the knight painter's part) STOOD HERE in its four windows since Dec 6, 2026 (T53, main
  // 7e5612b0). It left the list on Dec 9, 2026: at the closer cut of the two tougher forms (the knight painter's
  // b6e80638, in the sheets builder's pack 0dbcadd2) the judge names it under the gate against no solid (MEASURED by the
  // judge on 0dbcadd2, 4:49 to 5:15 PM MT). The list is held exactly, so a pair that comes back turns this test red.
  // THE QUARRELMASTER (the giants painter's part) STOOD HERE on both phones since Dec 6, 2026 (1.88 at (312, 1133) and 1.95 at
  // (1001, 444), each beside the small solid 5). It left the list on Dec 10, 2026: on the dry cut of the fifth round
  // (16dba55d, the giants painter's head 8291a632 in it) the judge names it under the gate against no solid in any window
  // (the lowest of its walk 2.17, wide). The list is held exactly, so a pair that comes back turns this test red.
  // IT CAME BACK on Dec 12, 2026, AND STANDS HERE AS OPEN (the lead's bod218 of 8:13 AM MT: \"the two pairs go back on the
  // list as they stood, under my condition 3 of Dec 6 ... the cause is not ruled away ... the two pairs stand on the
  // list as OPEN with those words ... No picture is mended now\"). On the sheets builder's head 9008c6fa (one pack of
  // Land 1 over the giants painter's tip b4dfd631 and the bodies' O3336; the judge's run of 7:31 to 8:02 AM MT on
  // 60bf1d02, one commit of the judge's page over it) the judge names it on both phones again, to the digit and the
  // pixel as it stood from Dec 6 to Dec 10; in the computer's window and the iPad's its walk stays over the gate (2.14,
  // 2.13). The judge's one run on the sheets builder's packed head 4080f517 (Dec 12, 2026, 5:00 to 5:30 PM MT) names it
  // the same, to the digit and the pixel. OPEN: THE CAUSE IS READ, NOT MEASURED (the keeper's row O3363; the lead's
  // bod221 (3) of 11:38 AM MT keeps the two rows open for the look sample). READ by the giants painter on his tree
  // (9:01 AM MT) and by this painter on 4080f517: a big body that says no way and no speed walks at its whole lean
  // (src/world/bodies/big/big.ts l.550, way.ts l.60 to 62: the lead's gp176), and the judge's item says neither.
  // MEASURED: its contour on the phones is 1,212 px where the record of 16dba55d held
  // 1,161 (computer 965 to 1,003, iPad 1,185 to 1,235; the nine other bodies of the big page moved by 24 px at most, the
  // 18 others by none); the four frames the judge draws it of (move-1, bow-1 and the edge frame of each) have the same
  // place, size and anchor in the packs of both trees, and the record's hash of its edge frames is the same. NOT
  // MEASURED: which of the lines that moved between the two trees lays it otherwise (src/world/bodies/big/big.ts,
  // layered.ts and way.ts, the giants painter's; src/world/bodies/dev/dev.ts and still.mjs, the judge's page). The
  // measure that parts it is named in work/reports/bodies_builder.md (Dec 12, 2026) and rides on the lead's word.
  // ON THE SHEETS BUILDER'S PACKED HEAD 389f0fad (the giants painter's O3439 packed over the join 417b9af9; the
  // judge's one run of Dec 12, 2026, 10:34 to 11:03 PM MT, on his seat by this painter's leave) the sideways phone's
  // figure is 1.98 where it stood at 1.95: the same place (1001, 444), the same solid, the same still; the upright
  // phone's row and every other row stand to the digit. MEASURED by that run's record; this painter has not run the
  // judge on that tree. THE CAUSE, in the sheets builder's words (MEASURED by his reads of the two packs and the two
  // trees, Dec 12, 2026, 11:16 PM MT; the lead's pr241 of 11:17 PM MT: a figure made anew, the bar not moved): the
  // giants painter's O3439 narrowed the gaps of his own edge frames (39 edge pictures of this part painted anew,
  // 22,327 pixels of them differ, ink taken off); no key picture of his and no neighbour moved (his 26 key frames are
  // the same to the pixel in both packs, his sheet holds his part alone), and the packer did not move. NOT MEASURED:
  // the pair ridden with and without that pack. Both rows stay under the gate and stay OPEN (O3363).
  { at: 'enemy_la1_brigand_quarrelmaster.boss, phoneUpright', p10: '1.88', px: [312, 1133], solid: 'small 5', still: 'over-small' },
  { at: 'enemy_la1_brigand_quarrelmaster.boss, phoneSideways', p10: '1.98', px: [1001, 444], solid: 'small 5', still: 'over-small' },
];
const NAMED_TOUCHING: string[] = NAMED_TOUCHING_AT.map((n) => n.at);
const judge = (existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : null) as Judge | null;
const config = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, unknown> };
const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8')) as Record<string, { value: unknown }>;

/**
 * One sha256 over the files of a part that hold its outline AS THE GAME LAYS IT, by part.json alone (the lead, Dec 6, 2026,
 * 1:50 AM MT: "the record's sum reads the edge files part.json names, so a further form's frame turns nothing red until it
 * is packed, with the condition that the pack refuses a frame the judge has not measured"): the file of every frame named
 * `edge-<key>`, and of a frame baked of two (`of`) the baked picture and the edge it was baked of; each file's path in its
 * part and its bytes, by path (outline-judge.py, edge_files). THE CONDITION IS HELD HERE: the day part.json names a file
 * more, this sum moves and the body is red below until the judge has run again.
 */
function edgesSha(part: string): string {
  const said = JSON.parse(readFileSync(join(ROOT, 'assets-src', part, 'part.json'), 'utf8')) as { frames: { name: string; file: string; of?: [string, string] }[] };
  const files = new Set<string>();
  for (const f of said.frames) {
    if (f.name.startsWith('edge-')) files.add(f.file);
    else if (f.of !== undefined) { files.add(f.file); files.add(f.of[1]); }
  }
  const h = createHash('sha256');
  for (const name of [...files].sort()) { h.update(Buffer.from(name, 'utf8')); h.update(readFileSync(join(ROOT, 'assets-src', part, name))); }
  return h.digest('hex');
}

describe('the judge of the outline as baked', () => {
  it('has run: its file stands, on the data\'s strength, in the four windows, on both places of land 1\'s painted floor, nine patches each', () => {
    expect(judge, 'assets-src/body-common/proof/outline-judge.json is not there: run outline-still.mjs --judge, then outline-judge.py').not.toBeNull();
    expect(judge!.strength).toBe(settings['edge_ivory_strength']!.value);
    expect([...judge!.windows].sort()).toEqual(Object.keys(config.windows).filter((w) => typeof config.windows[w] === 'object').sort());
    expect(judge!.floors).toEqual(['palest', 'darkest']);
    expect(judge!.patches).toBe(9);
    // the plan's line is the number reported (game-plan/BALANCE-feel.md l.217); the gate is the lead's, and never over the line
    expect(judge!.line).toBe(3);
    expect(judge!.gate).toBeLessThanOrEqual(judge!.line);
  });

  it.each(MINE)('%s (%s): the judge measured the edge frames as they lie, and none of its numbers is under the gate', (part, form) => {
    const b = judge?.bodies[`${part}.${form}`];
    expect(b, `the judge names no ${part}.${form}`).toBeDefined();
    expect(b!.edges, `${part}: baked after the judge's run; run the judge again`).toBe(edgesSha(part));
    const under: string[] = [];
    for (const w of judge!.windows) for (const f of judge!.floors) {
      const place = b!.windows[w]![f as 'palest' | 'darkest'];
      expect(place.patches.length).toBe(judge!.patches);
      expect(place.worst).toBe(Math.min(...place.patches));
      if (place.worst < judge!.gate) under.push(`${w}, ${f}: ${place.worst.toFixed(2)}`);
    }
    expect(under, `${part}: under the gate ${judge!.gate}`).toEqual([]);
  });

  // THE BOSS THAT FLIES (../../../src/world/bodies/battlement.ts): the judge names a body with a painter of its own by its
  // look and its form, its edge frames by its part (the lead's order of Dec 5, 2026, 4:09 PM MT: "THIS BOSS INTO LAND 1S PACK")
  it.each(OWN)('%s (%s), of the part %s: the judge measured the edge frames as they lie, and none of its numbers is under the gate', (look, form, part) => {
    const b = judge?.bodies[`${look}.${form}`];
    expect(b, `the judge names no ${look}.${form}`).toBeDefined();
    expect(b!.part).toBe(part);
    expect(b!.edges, `${part}: baked after the judge's run; run the judge again`).toBe(edgesSha(part));
    const under: string[] = [];
    for (const w of judge!.windows) for (const f of judge!.floors) {
      const place = b!.windows[w]![f as 'palest' | 'darkest'];
      expect(place.patches.length).toBe(judge!.patches);
      expect(place.worst).toBe(Math.min(...place.patches));
      if (place.worst < judge!.gate) under.push(`${w}, ${f}: ${place.worst.toFixed(2)}`);
    }
    expect(under, `${part}: under the gate ${judge!.gate}`).toEqual([]);
  });

  // The lead's ruling of Dec 5, 2026, 2:15 AM MT: "the cut's size into the judge's file, and one line more: the judge
  // prints the floor's cut, the window and the tick it read, so a moved number names its cause next time" (MEASURED that
  // day: the numbers of 1:05 AM had moved because the judge read the ice's floors, cut 7.0 L, for its own of 5.4 L).
  it('says what it read: the tick, and in each window each cut\'s side in L and in px, its middle and its place in the still', () => {
    expect(Number.isInteger(judge!.tick)).toBe(true);
    const sides = new Set<number>();
    for (const w of judge!.windows) for (const f of judge!.floors) {
      const cut = judge!.cuts[w]![f]!;
      sides.add(cut.sideL);
      const pxPerL = Object.values(judge!.bodies)[0]!.windows[w]!.pxPerL;
      expect(cut.sidePx, `${w}, ${f}: the side in px is the side in L at the window's px a L`).toBe(Math.round(cut.sideL * pxPerL));
      expect(cut.midPx).toBeGreaterThan(0);
      expect(cut.midPx).toBeLessThan(cut.sidePx);
      expect(cut.placePx.every((n) => Number.isInteger(n) && n >= 0)).toBe(true);
    }
    expect(sides.size, 'one side in L for every window and both places').toBe(1);
  });

  // The same ruling: "say which of the five would fall under 2.0 on a floor cut 1 L larger or smaller; a gate held by
  // 0.08 on an unkept cut is not held". The cut is kept above; the cuts a L beside it gate as it does.
  it('holds the gate on the cut a L smaller and a L larger, found by the same search of the same still', () => {
    const [side] = [...new Set(judge!.windows.flatMap((w) => judge!.floors.map((f) => judge!.cuts[w]![f]!.sideL)))];
    const under: string[] = [];
    for (const w of judge!.windows) {
      expect(judge!.cutsBeside[w]!['smaller']!.sideL).toBeCloseTo(side! - judge!.besideL, 9);
      expect(judge!.cutsBeside[w]!['larger']!.sideL).toBeCloseTo(side! + judge!.besideL, 9);
      for (const [name, b] of Object.entries(judge!.bodies)) for (const n of ['smaller', 'larger']) for (const f of judge!.floors) {
        const v = b.windows[w]!.beside[n]![f]!;
        if (!(v >= judge!.gate)) under.push(`${name}, ${w}, a L ${n}, ${f}: ${v}`);
      }
    }
    expect(judge!.besideL).toBeGreaterThan(0);
    expect(under, `under the gate ${judge!.gate} on a cut beside the kept one`).toEqual([]);
  });

  it('sweeps the whole floor of every window, and names under the gate there no (body, window) but those named to the lead', () => {
    expect(judge!.underGateWhole).toEqual(NAMED_WHOLE);
    const found: string[] = [];
    for (const [name, b] of Object.entries(judge!.bodies)) for (const w of judge!.windows) {
      const whole = b.windows[w]!.whole;
      expect(whole.places).toBeGreaterThan(0);
      expect(whole.underAt.length).toBe(whole.under);
      expect(whole.underAt.every((at) => at.p10 < judge!.gate)).toBe(true);
      // a place held against the gate is one the rules allow: the body's ground point outside every solid grown by its radius
      expect(whole.radiusL).toBeGreaterThan(0);
      expect(whole.underAt.every((at) => at.solid === null || at.solid.gapL >= 0), `${name}, ${w}: a held place lies inside a solid`).toBe(true);
      expect(whole.forbiddenUnderAt.length).toBe(whole.forbiddenUnder);
      expect(whole.forbiddenUnderAt.every((at) => at.solid !== null && at.solid.gapL < 0 && at.p10 < judge!.gate)).toBe(true);
      if (whole.worst < judge!.gate) found.push(`${name}, ${w}`);
    }
    expect(found).toEqual(NAMED_WHOLE);
    // the solids are the rules' own list of the tick the floor's still was read at, a window a list
    for (const w of judge!.windows) expect(judge!.solids[w]!.tick).toBe(judge!.tick);
    expect(Object.values(judge!.bodies).reduce((n, b) => n + judge!.windows.reduce((m, w) => m + b.windows[w]!.whole.forbidden, 0), 0)).toBe(judge!.forbidden);
  });

  // THE BAR'S READING (the lead's ruling of Dec 6, 2026, 2:37 AM MT, on the judge's sheet of the bodies under the bar): the
  // plan gives the dark edge and the search for its ink in LENGTHS (game-plan/BALANCE-feel.md l.214: `0.0207 L` across,
  // "2 px at 96.4 px/L"; l.217 "the best actual rendered ink within 2 px" at 91 px of rig height), so the judge searches
  // the data's edge_dark_L, turned into pixels by each window's own px a L. (1) "The pixels are COMPUTED from the same px a
  // length the scene draws that window with, never typed, and a test is red if a window's figure is typed": held here from
  // the window's size (config/showcase.json), the rules' own view of it (viewOf, view_area_L2) and field_zoom_start.
  // (2) "For ONE round the record prints BOTH readings beside each other for every body and window": that round is over
  // (the old reading of 2 px stood beside the new from Dec 6, 2:37 AM MT, through the judge's run of 10:25 AM MT on the
  // joined pair of T53, and what it moved is written above each list). THE OLD READING IS OUT of the judge and of its
  // record: one reading, the plan's length, and the record names no other.
  it('searches the ink within the plan\'s length of the dark edge in the pixels of each window\'s own size, never typed, and holds no other reading beside it', () => {
    const L = settings['edge_dark_L']!.value as number;
    expect(judge!.search.setting).toBe('edge_dark_L');
    expect(judge!.search.L).toBe(L);
    const windows = config.windows as Record<string, { width: number; height: number }>;
    for (const w of judge!.windows) {
      // the px a L the scene draws the window with at the judge's tick: the window's width over the rules' view of its
      // shape, over the zoom a ride starts at
      const drawn = windows[w]!.width / viewOf(windows[w]!.width / windows[w]!.height).w / (settings['field_zoom_start']!.value as number);
      expect(judge!.search.pxPerL[w]).toBeCloseTo(drawn, 9);
      expect(judge!.search.px[w], `${w}: the search in px is the plan's length times the window's px a L, rounded`).toBe(Math.max(1, Math.round(L * drawn)));
      for (const [name, b] of Object.entries(judge!.bodies)) expect(b.windows[w]!.pxPerL, `${name}, ${w}`).toBe(judge!.search.pxPerL[w]);
    }
    // the old reading's words are in the record nowhere
    const text = readFileSync(FILE, 'utf8');
    for (const word of ['at2px', 'beside2px', 'oldPx', 'reachPx']) expect(text.includes(`"${word}"`), word).toBe(false);
  });

  it('walks round every solid of the stills with every body, and names under the gate there no (body, window) but those named to the lead', () => {
    expect(judge!.underGateTouching).toEqual(NAMED_TOUCHING);
    expect(judge!.touches, 'no solid of the level stands in any still: the walk measured nothing').toBeGreaterThan(0);
    // every window has, beside its first still, a still of the same floor with the view over a solid of each class the
    // level holds, and that solid is walked on it; every body is walked in front of a solid of each such class
    for (const w of judge!.windows) {
      const classes = [...new Set(judge!.solids[w]!.solids.filter((o) => !o.cleared).map((o) => o.class))].sort();
      expect(classes.length, `${w}: the level holds no solid`).toBeGreaterThan(0);
      expect(judge!.walk[w]![0]!.still).toBe('first');
      expect(judge!.walk[w]!.slice(1).map((k) => k.over!.class).sort(), `${w}: a still over a solid of each class`).toEqual(classes);
      for (const k of judge!.walk[w]!.slice(1)) expect(k.walked, `${w}, ${k.still}`).toContain(k.over!.id);
      for (const [name, b] of Object.entries(judge!.bodies)) expect(Object.keys(b.windows[w]!.touching.byClass).sort(), `${name}, ${w}`).toEqual(classes);
    }
    const found: string[] = [];
    let places = 0;
    let behind = 0;
    for (const [name, b] of Object.entries(judge!.bodies)) for (const w of judge!.windows) {
      const t = b.windows[w]!.touching;
      places += t.places;
      behind += t.behind.places;
      // a named place is on a still the walk names, in front of a solid walked on that still
      for (const at of t.underAt) expect(judge!.walk[w]!.find((k) => k.still === at.solid!.still)?.walked, `${name}, ${w}`).toContain(at.solid!.id);
      expect(t.underAt.length).toBe(t.under);
      // a place of the walk is outside the solid it is walked round, and no farther than the walk's step
      expect(t.underAt.every((at) => at.solid !== null && at.solid.gapL >= 0 && at.p10 < judge!.gate)).toBe(true);
      if (t.worst !== null && t.worst < judge!.gate) found.push(`${name}, ${w}`);
    }
    expect(places).toBe(judge!.touches);
    expect(behind).toBe(judge!.behind);
    expect(found).toEqual(NAMED_TOUCHING);
    // each named one's place and figure, as the judge found them
    for (const n of NAMED_TOUCHING_AT) {
      const [name, w] = n.at.split(', ') as [string, string];
      const t = judge!.bodies[name]!.windows[w]!.touching;
      expect({ at: n.at, p10: t.worst!.toFixed(2), px: t.atPx, solid: `${t.solid!.class} ${t.solid!.id}`, still: t.solid!.still }).toEqual(n);
    }
  });

  // THE CUT (the lead, Dec 6, 2026, 2:03 AM MT: "whether the outline's judge then measures them at the larger cut"): the
  // judge reads the page's own stills, drawn from the pack the still-maker makes of the tree, so a part cut closer is
  // measured at its larger cut; the record says each body's cut, and this is red where the game's pack cuts a part at
  // another size than the judge measured it at, or where a part was baked or unbaked since.
  it('measured every body at the cut the game\'s pack holds it at, and baked where its part says the word', () => {
    const packs = new Map<string, { parts: Record<string, { sizeL: number; pxPerL: number }> }>();
    let held = 0;
    for (const [name, b] of Object.entries(judge!.bodies)) {
      const file = join(ROOT, 'public/assets', b.cut.pack, 'pack.json');
      if (!packs.has(b.cut.pack)) packs.set(b.cut.pack, JSON.parse(readFileSync(file, 'utf8')) as { parts: Record<string, { sizeL: number; pxPerL: number }> });
      const said = packs.get(b.cut.pack)!.parts[b.part]!;
      expect(`${name} ${b.cut.sizeL} L at ${b.cut.pxPerL} px a L`).toBe(`${name} ${said.sizeL} L at ${said.pxPerL} px a L`);
      // a part of another owner may be outside a sparse tree: only a part.json that is here is asked
      const part = join(ROOT, 'assets-src', b.part, 'part.json');
      if (!existsSync(part)) continue;
      expect(`${name} baked ${b.cut.baked}`).toBe(`${name} baked ${(JSON.parse(readFileSync(part, 'utf8')) as { edge?: string }).edge === 'baked'}`);
      held++;
    }
    expect(held).toBeGreaterThan(0);
  });

  it('names no body under the gate, the giants\' painter\'s among them, and measured each one\'s edge frames as they lie', () => {
    expect(judge!.underGate).toEqual([]);
    const stale = Object.entries(judge!.bodies).filter(([, b]) => b.edges !== edgesSha(b.part)).map(([name]) => name);
    expect(stale, 'baked after the judge\'s run; run the judge again').toEqual([]);
    for (const [name, b] of Object.entries(judge!.bodies)) for (const w of judge!.windows) for (const f of judge!.floors) {
      expect(b.windows[w]![f as 'palest' | 'darkest'].worst, `${name}, ${w}, ${f}`).toBeGreaterThanOrEqual(judge!.gate);
    }
  });

  // EVERY PAINTED BODY THE PACKS HOLD (the lead, Dec 6, 2026, 5:19 AM MT: "the judge's test asks every painted body the
  // packs hold, so a record that lacks a body is red"). THE GAP IT CLOSES: the record names the bodies the judge's
  // still-maker found on the tree it ran on, and every line above asks the bodies OF THE RECORD; a body packed after
  // the judge's last run was asked by none of them (the Fox Plunder-Rider and the Powder-Badger on the first head of
  // T51, found only because the judge was run again by hand). Asked here of the game's own packs: a part named
  // `body-<land>-...` of the judged land is a body of the record or is named below with its reason; a part of another
  // land is a body the record says it did not judge.
  it('asks every painted body the packs hold: each is in the record, or the record says it is of another land, or it is named here with its reason', () => {
    const packs = packedBodyParts();
    expect(packs.length).toBeGreaterThan(0);
    expect(lackingOf(judge!, packs)).toEqual([]);
    // a name of the list that the packs hold no more, or that the record has since judged, comes off the list
    const held = new Set(packs.map((p) => p.part));
    const judged = new Set(Object.values(judge!.bodies).map((b) => b.part));
    for (const [part, why] of Object.entries(NOT_JUDGED_PARTS)) {
      expect(why.trim().length, `${part}: no reason`).toBeGreaterThan(0);
      expect(held.has(part), `${part} is named not judged and no pack holds it`).toBe(true);
      expect(judged.has(part), `${part} is named not judged and the record judges it`).toBe(false);
    }
  });

  it('RED CONTROL: the same question of the same packs names a body the record has lost, and a body of another land the record does not name', () => {
    const packs = packedBodyParts();
    const [lostName, lost] = Object.entries(judge!.bodies).find(([, b]) => packs.some((p) => p.part === b.part))!;
    const fewer = { ...judge!, bodies: Object.fromEntries(Object.entries(judge!.bodies).filter(([name]) => name !== lostName)) };
    expect(lackingOf(fewer, packs)).toEqual([`${lost.part} (pack ${lost.cut.pack}): no body of the record is of this part`]);
    const other = packs.find((p) => p.land !== judge!.land.toLowerCase());
    if (other !== undefined) {
      const silent = { ...judge!, notJudged: { ...judge!.notJudged, bodies: [] } };
      expect(lackingOf(silent, packs)).toContain(`${other.part} (pack ${other.pack}): of another land, and the record does not say it left it unjudged`);
    }
  });
});

/**
 * THE PARTS NAMED `body-<land>-...` OF THE JUDGED LAND THAT THE RECORD HOLDS NO BODY OF, each with its reason. A PICK of
 * the bodies' painter (Dec 6, 2026; named to the lead in the hand-in of T52): the judge's still-maker
 * (src/world/bodies/dev/outline-still.mjs) asks the dev page for the bodies of the register and of the giants' painter's
 * book, and these stand in neither.
 */
const NOT_JUDGED_PARTS: Readonly<Record<string, string>> = {
  'body-la1-warchief-standard': 'a thing a boss stands up, no body of the rules\' roster: the record names it (notJudged, "a boss\'s part, no body")',
  'body-la1-castellan-vane-pikes': 'the lord\'s pikes, a thing he sets down, no body of the rules\' roster; NOT JUDGED (the lord himself is judged since Dec 6, 2026, the lead\'s order for T53)',
  'body-la1-great-barrel': 'the Powder-Badger\'s barrel, a thing he sets down, no body of the rules\' roster; NOT JUDGED (its edge is its own part\'s, the giants\' painter\'s; in pack la1 since the round of Dec 9, 2026)',
};

/** Every part named `body-<land>-...` of every pack of the game (public/assets/<pack>/pack.json), with its land. */
function packedBodyParts(): { pack: string; part: string; land: string }[] {
  const out: { pack: string; part: string; land: string }[] = [];
  const base = join(ROOT, 'public/assets');
  for (const pack of readdirSync(base).sort()) {
    const file = join(base, pack, 'pack.json');
    if (!existsSync(file)) continue;
    const parts = (JSON.parse(readFileSync(file, 'utf8')) as { parts?: Record<string, unknown> }).parts;
    if (parts === undefined) continue;
    for (const part of Object.keys(parts).sort()) {
      const land = /^body-(la\d+)-/.exec(part)?.[1];
      if (land !== undefined) out.push({ pack, part, land });
    }
  }
  return out;
}

/** The packed bodies a record does not answer for, each in one line. */
function lackingOf(record: Pick<Judge, 'bodies' | 'land' | 'notJudged'>, packs: readonly { pack: string; part: string; land: string }[]): string[] {
  const judged = new Set(Object.values(record.bodies).map((b) => b.part));
  const lacking: string[] = [];
  for (const p of packs) {
    if (p.land === record.land.toLowerCase()) {
      if (!judged.has(p.part) && NOT_JUDGED_PARTS[p.part] === undefined) lacking.push(`${p.part} (pack ${p.pack}): no body of the record is of this part`);
    } else {
      // the giants' painter names a body `enemy_<land>_<name>`, its part `body-<land>-<name>`
      const id = `enemy_${p.part.slice('body-'.length).replace(/-/g, '_')}.`;
      if (!record.notJudged.bodies.some((b) => b.startsWith(id))) lacking.push(`${p.part} (pack ${p.pack}): of another land, and the record does not say it left it unjudged`);
    }
  }
  return lacking;
}
