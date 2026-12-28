// The big painted bodies of LA1.1 (work/SAMPLE-MAP.md, P9): the Giant Boar Raider, the Siege-Breaker Ogre, the
// Ironclad Captain, and the land's two further giants, the Giant Gargoyle Hound and the Giant Battering Rammer;
// land 2's three giants: the Giant Briar Thrall, the Giant Dire Wolf and the Giant Barkskin Treant; land 1's
// second named elite, the Houndmaster; and land 3's three giants: the Giant Bog Drowned, the Giant Marsh Leech and
// the Giant Mire Troll; and land 4's three giants: the Giant Sand Skitterer, the Giant Jackal Raider and the Giant
// Sandstone Golem; and land 5's three giants: the Giant Frost Draugr, the Giant Snow Stalker and the Giant Glacial Ram;
// and the first body painted in layers, land 1's Marksman, the Brigand Quarrelmaster (./layered.ts).
// Two doors, one list:
//   BODIES        the lines /root/bodies_builder's `installBodies()` names after its own (src/world/bodies/index.ts);
//   installBig()  the pack's install line (/root/sheets_builder's): names the same lines, safe to call twice,
//                 loads nothing.
// Each line hangs on its pack, so a body whose sheet is not loaded keeps the scene's stand-in.
import { frameInfo, paint } from '../../index';
import { paintedAs } from '../plan';
import type { BodyLine } from '../index';
import type { FrameBook } from '../regular';
import { deathTicks } from './big';
import { CAPTAIN_PART, captainBody } from './captain';
import { warchiefPainter } from './carried';
import { GIANT_LANCER_PART, GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_JUGGERNAUT_PART, chargerGiantBody } from './charger';
import type { EliteBody } from './elite';
import { BADGER_PART, badgerBody, strongerBadgerKey } from './badger';
import { elitePainter } from './elite';
import { FOX_PART, foxBody, saddleRiseL } from './fox';
import { GIANT_GLOAM_PART, GIANT_HOUND_PART, GIANT_JACKAL_PART, GIANT_LEECH_PART, GIANT_STALKER_PART, GIANT_HELLHOUND_PART, GIANT_WHEEL_PART, GIANT_WOLF_PART, flankerGiantBody } from './flanker';
import { GIANT_ACOLYTE_PART, GIANT_BOAR_PART, GIANT_DRAUGR_PART, GIANT_ASH_PART, GIANT_DROWNED_PART, GIANT_REDCAP_PART, GIANT_SKITTERER_PART, GIANT_THRALL_PART, giantBody } from './giant';
import { GIANT_GOLEM_PART, GIANT_KNIGHT_PART, GIANT_TREANT_PART, GIANT_TROLL_PART, heavyGiantBody } from './heavy';
import { HOUNDMASTER_PART, houndmasterBody } from './houndmaster';
import type { LayeredBody } from './layered';
import { isStrongerFrame, layeredPainter, layeredTopL } from './layered';
import { OGRE_PART, ogreBody } from './ogre';
import type { BigBody } from './painter';
import { bigPainter } from './painter';
import { codeMotionOfBig, partKeys } from './plan';
import type { PartName } from './plan';
import { QUARRELMASTER_PART, quarrelmasterBody } from './quarrelmaster';
import type { StandardBody } from './standard';
import { STANDARD_PART, standardBody, standardDeathBox, standardPainter, strongerStandardKey } from './standard';
import { partPaintedTopL, partTopL, partWholeTopL } from './top';
import { WARCHIEF_PART, strongerKey, warchiefBody } from './warchief';

let giant: BigBody | null = null;
/** The giant's body, made at the first asking: the data is read then and not when the file is loaded. */
function giantOnce(): BigBody {
  giant ??= giantBody(GIANT_BOAR_PART);
  return giant;
}

let ogre: BigBody | null = null;
function ogreOnce(): BigBody {
  ogre ??= ogreBody(OGRE_PART);
  return ogre;
}

let captain: EliteBody | null = null;
function captainOnce(): EliteBody {
  captain ??= captainBody(CAPTAIN_PART);
  return captain;
}

let hound: BigBody | null = null;
function houndOnce(): BigBody {
  hound ??= flankerGiantBody(GIANT_HOUND_PART);
  return hound;
}

let rammer: BigBody | null = null;
function rammerOnce(): BigBody {
  rammer ??= chargerGiantBody(GIANT_RAMMER_PART);
  return rammer;
}

/** A body made at the first asking: the data is read then and not when the file is loaded. */
function once(make: () => BigBody): () => BigBody {
  let body: BigBody | null = null;
  return () => (body ??= make());
}
const thrallOnce = once(() => giantBody(GIANT_THRALL_PART));
const wolfOnce = once(() => flankerGiantBody(GIANT_WOLF_PART));
const treantOnce = once(() => heavyGiantBody(GIANT_TREANT_PART));
const drownedOnce = once(() => giantBody(GIANT_DROWNED_PART));
const leechOnce = once(() => flankerGiantBody(GIANT_LEECH_PART));
const trollOnce = once(() => heavyGiantBody(GIANT_TROLL_PART));
const skittererOnce = once(() => giantBody(GIANT_SKITTERER_PART));
const jackalOnce = once(() => flankerGiantBody(GIANT_JACKAL_PART));
const golemOnce = once(() => heavyGiantBody(GIANT_GOLEM_PART));
const draugrOnce = once(() => giantBody(GIANT_DRAUGR_PART));
const stalkerOnce = once(() => flankerGiantBody(GIANT_STALKER_PART));
const ramOnce = once(() => chargerGiantBody(GIANT_RAM_PART));
const ashOnce = once(() => giantBody(GIANT_ASH_PART));
const hellhoundOnce = once(() => flankerGiantBody(GIANT_HELLHOUND_PART));
const juggernautOnce = once(() => chargerGiantBody(GIANT_JUGGERNAUT_PART));

let houndmaster: EliteBody | null = null;
function houndmasterOnce(): EliteBody {
  houndmaster ??= houndmasterBody(HOUNDMASTER_PART);
  return houndmaster;
}

let quarrelmaster: LayeredBody | null = null;
function quarrelmasterOnce(): LayeredBody {
  quarrelmaster ??= quarrelmasterBody(QUARRELMASTER_PART);
  return quarrelmaster;
}

let badger: BigBody | null = null;
function badgerOnce(): BigBody {
  badger ??= badgerBody(BADGER_PART);
  return badger;
}

const warchiefOnce = once(() => warchiefBody(WARCHIEF_PART));
const foxOnce = once(() => foxBody(FOX_PART));
const redcapOnce = once(() => giantBody(GIANT_REDCAP_PART));
const gloamOnce = once(() => flankerGiantBody(GIANT_GLOAM_PART));
const knightOnce = once(() => heavyGiantBody(GIANT_KNIGHT_PART));
const acolyteOnce = once(() => giantBody(GIANT_ACOLYTE_PART));
const wheelOnce = once(() => flankerGiantBody(GIANT_WHEEL_PART));
const lancerOnce = once(() => chargerGiantBody(GIANT_LANCER_PART));
let standard: StandardBody | null = null;
function standardOnce(): StandardBody {
  standard ??= standardBody(STANDARD_PART);
  return standard;
}

const GIANT = partKeys(GIANT_BOAR_PART);
const OGRE = partKeys(OGRE_PART);
const CAPTAIN = partKeys(CAPTAIN_PART);
const HOUND = partKeys(GIANT_HOUND_PART);
const RAMMER = partKeys(GIANT_RAMMER_PART);
const THRALL = partKeys(GIANT_THRALL_PART);
const WOLF = partKeys(GIANT_WOLF_PART);
const TREANT = partKeys(GIANT_TREANT_PART);
const HOUNDMASTER = partKeys(HOUNDMASTER_PART);
const DROWNED = partKeys(GIANT_DROWNED_PART);
const LEECH = partKeys(GIANT_LEECH_PART);
const TROLL = partKeys(GIANT_TROLL_PART);
const SKITTERER = partKeys(GIANT_SKITTERER_PART);
const JACKAL = partKeys(GIANT_JACKAL_PART);
const GOLEM = partKeys(GIANT_GOLEM_PART);
const DRAUGR = partKeys(GIANT_DRAUGR_PART);
const STALKER = partKeys(GIANT_STALKER_PART);
const RAM = partKeys(GIANT_RAM_PART);
const ASH = partKeys(GIANT_ASH_PART);
const HELLHOUND = partKeys(GIANT_HELLHOUND_PART);
const JUGGERNAUT = partKeys(GIANT_JUGGERNAUT_PART);
const QUARRELMASTER = partKeys(QUARRELMASTER_PART);
const BADGER = partKeys(BADGER_PART);
const WARCHIEF = partKeys(WARCHIEF_PART);
const STANDARD = partKeys(STANDARD_PART);
const FOX = partKeys(FOX_PART);
const REDCAP = partKeys(GIANT_REDCAP_PART);
const GLOAM = partKeys(GIANT_GLOAM_PART);
const KNIGHT = partKeys(GIANT_KNIGHT_PART);
const ACOLYTE = partKeys(GIANT_ACOLYTE_PART);
const WHEEL = partKeys(GIANT_WHEEL_PART);
const LANCER = partKeys(GIANT_LANCER_PART);

/** Every big body that has a painter, whether a pack of the game holds its frames or not. The dev page draws from this list. */
export const LINES: readonly BodyLine[] = [
  { pack: GIANT.pack, look: GIANT.look, form: GIANT.form, painter: (frames: FrameBook) => bigPainter(giantOnce(), frames) },
  { pack: OGRE.pack, look: OGRE.look, form: OGRE.form, painter: (frames: FrameBook) => bigPainter(ogreOnce(), frames) },
  { pack: CAPTAIN.pack, look: CAPTAIN.look, form: CAPTAIN.form, painter: (frames: FrameBook) => elitePainter(captainOnce(), frames) },
  { pack: HOUND.pack, look: HOUND.look, form: HOUND.form, painter: (frames: FrameBook) => bigPainter(houndOnce(), frames) },
  { pack: RAMMER.pack, look: RAMMER.look, form: RAMMER.form, painter: (frames: FrameBook) => bigPainter(rammerOnce(), frames) },
  { pack: THRALL.pack, look: THRALL.look, form: THRALL.form, painter: (frames: FrameBook) => bigPainter(thrallOnce(), frames) },
  { pack: WOLF.pack, look: WOLF.look, form: WOLF.form, painter: (frames: FrameBook) => bigPainter(wolfOnce(), frames) },
  { pack: TREANT.pack, look: TREANT.look, form: TREANT.form, painter: (frames: FrameBook) => bigPainter(treantOnce(), frames) },
  { pack: HOUNDMASTER.pack, look: HOUNDMASTER.look, form: HOUNDMASTER.form, painter: (frames: FrameBook) => elitePainter(houndmasterOnce(), frames) },
  { pack: DROWNED.pack, look: DROWNED.look, form: DROWNED.form, painter: (frames: FrameBook) => bigPainter(drownedOnce(), frames) },
  { pack: LEECH.pack, look: LEECH.look, form: LEECH.form, painter: (frames: FrameBook) => bigPainter(leechOnce(), frames) },
  { pack: TROLL.pack, look: TROLL.look, form: TROLL.form, painter: (frames: FrameBook) => bigPainter(trollOnce(), frames) },
  { pack: SKITTERER.pack, look: SKITTERER.look, form: SKITTERER.form, painter: (frames: FrameBook) => bigPainter(skittererOnce(), frames) },
  { pack: JACKAL.pack, look: JACKAL.look, form: JACKAL.form, painter: (frames: FrameBook) => bigPainter(jackalOnce(), frames) },
  { pack: GOLEM.pack, look: GOLEM.look, form: GOLEM.form, painter: (frames: FrameBook) => bigPainter(golemOnce(), frames) },
  { pack: DRAUGR.pack, look: DRAUGR.look, form: DRAUGR.form, painter: (frames: FrameBook) => bigPainter(draugrOnce(), frames) },
  { pack: STALKER.pack, look: STALKER.look, form: STALKER.form, painter: (frames: FrameBook) => bigPainter(stalkerOnce(), frames) },
  { pack: RAM.pack, look: RAM.look, form: RAM.form, painter: (frames: FrameBook) => bigPainter(ramOnce(), frames) },
  { pack: ASH.pack, look: ASH.look, form: ASH.form, painter: (frames: FrameBook) => bigPainter(ashOnce(), frames) },
  { pack: HELLHOUND.pack, look: HELLHOUND.look, form: HELLHOUND.form, painter: (frames: FrameBook) => bigPainter(hellhoundOnce(), frames) },
  { pack: JUGGERNAUT.pack, look: JUGGERNAUT.look, form: JUGGERNAUT.form, painter: (frames: FrameBook) => bigPainter(juggernautOnce(), frames) },
  { pack: QUARRELMASTER.pack, look: QUARRELMASTER.look, form: QUARRELMASTER.form, painter: (frames: FrameBook) => layeredPainter(quarrelmasterOnce(), frames) },
  { pack: BADGER.pack, look: BADGER.look, form: BADGER.form, painter: (frames: FrameBook) => bigPainter(badgerOnce(), frames) },
  { pack: WARCHIEF.pack, look: WARCHIEF.look, form: WARCHIEF.form, painter: (frames: FrameBook) => warchiefPainter(warchiefOnce(), standardOnce(), frames) },
  // his standard: a part of the boss, of his look under the rules' form `part`, laid as an item of its own (./standard.ts)
  { pack: STANDARD.pack, look: STANDARD.look, form: STANDARD.form, painter: (frames: FrameBook) => standardPainter(standardOnce(), frames) },
  // the Fox Plunder-Rider: the rider's layer over the galloping boar, and whole baked keys (./fox.ts; BigPose.over)
  { pack: FOX.pack, look: FOX.look, form: FOX.form, painter: (frames: FrameBook) => bigPainter(foxOnce(), frames) },
  // land 7's three giants (game-plan/boss-cards/LA7-gloaming-glade.md l.204 to l.242)
  { pack: REDCAP.pack, look: REDCAP.look, form: REDCAP.form, painter: (frames: FrameBook) => bigPainter(redcapOnce(), frames) },
  { pack: GLOAM.pack, look: GLOAM.look, form: GLOAM.form, painter: (frames: FrameBook) => bigPainter(gloamOnce(), frames) },
  { pack: KNIGHT.pack, look: KNIGHT.look, form: KNIGHT.form, painter: (frames: FrameBook) => bigPainter(knightOnce(), frames) },
  // land 8's three giants (game-plan/boss-cards/LA8-dawnreach-terrace.md l.209 to l.249)
  { pack: ACOLYTE.pack, look: ACOLYTE.look, form: ACOLYTE.form, painter: (frames: FrameBook) => bigPainter(acolyteOnce(), frames) },
  { pack: WHEEL.pack, look: WHEEL.look, form: WHEEL.form, painter: (frames: FrameBook) => bigPainter(wheelOnce(), frames) },
  { pack: LANCER.pack, look: LANCER.look, form: LANCER.form, painter: (frames: FrameBook) => bigPainter(lancerOnce(), frames) },
];

/** A line that waits: a body whose painter stands and whose frames the pack on disk does not hold. */
export interface WaitingLine { readonly look: string; readonly form: string; readonly why: string }

/**
 * The lines that wait for their pack. The door (src/world/index.ts, `stand`) registers every line named for a
 * pack that stands, whether the pack holds the line's frames or not, and a painter whose frames no pack holds
 * lays nothing (src/world/sheets/pack.ts, `lay`): the body would not be seen at play. So a body whose pack is
 * on the game's list (src/world/sheets/packs.json) while its frames are not in that pack is named here: it is
 * left out of BODIES and of TOPS, the scene draws its stand-in and asks no top of it, as before its painter
 * was written. Its row leaves this list in the rev that follows the pack that holds its frames.
 * tests/world/bodies/big/packed.test.ts reads the packs on disk and fails where a line of BODIES asks for a
 * frame its pack does not hold. A body of a pack that is not on the list needs no row: the door never asks
 * for that pack.
 */
export const WAITING: readonly WaitingLine[] = [
  // the Brigand Quarrelmaster left this list on Dec 5, 2026: the pack la1 of main c2535c66 (T48) holds every frame of his part
  // the Skull-Banner Warchief and his standard left it on Dec 5, 2026: the pack la1 of the T49 trial (06dea629) holds every frame of both parts
  // the Powder-Badger left it on Dec 6, 2026: the pack la1 of agent/world-sheets-t51 f1b3788f (for T51) holds every frame of his part.json
  // the Fox of the Plunder Riders left it on Dec 6, 2026, with him: the same pack holds every frame of his part
];
const waits = (look: string, form: string): boolean => WAITING.some((w) => w.look === look && w.form === form);

/** A line whose part holds frames of a further picture that its pack does not hold: `is` says which frames of the part they are. */
export interface FurtherFrames { readonly look: string; readonly form: string; readonly is: (frame: string) => boolean; readonly why: string }

/**
 * The lines whose part holds a FURTHER PICTURE of the body (a boss's stronger form; src/contracts/world.ts,
 * WorldItem.picture) that the pack does not hold yet. WHERE THE FRAMES STAND: in assets-src/<part>/further.json,
 * beside part.json and in its words, and part.json names none of them, so the game's packer, which reads
 * part.json alone, packs none (the lead's ruling of Dec 5, 2026, 8:48 PM MT: "NOTHING A PLAYER CANNOT SEE IS
 * PACKED"; ./whole-part.mjs reads the two files as one for the counts, the tops and the tests). They move into
 * part.json in the round in which the scene shows the stronger form. Such a line does NOT wait: its painter lays a
 * further picture only where the book holds it and the body's first picture otherwise, frame by frame
 * (./layered.ts, strongerLaid; ./painter.ts with ./big.ts, BigPose.plain; ./standard.ts; the contract: "A
 * painter that has no further picture of a body draws its first"), so the body is seen at play with the pack
 * as it stands, in its first picture.
 * tests/world/bodies/big/packed.test.ts asks of the pack every OTHER frame of the part, holds a row's frames
 * to be further.json's and no other, and holds the painter to that fallback. A pack that holds the further
 * frames is no fault of a row here (a list that fails on the
 * pack turns a round red, as WAITING did in T49): the row then says nothing and leaves at leisure.
 */
/** A frame's key: its name without the word of a baked edge before it (the painters ask `edge-<key>` beside `<key>`). */
const EDGE_WORD = 'edge-';
const keyOfFrame = (frame: string): string => (frame.startsWith(EDGE_WORD) ? frame.slice(EDGE_WORD.length) : frame);

export const FURTHER: readonly FurtherFrames[] = [
  { look: QUARRELMASTER.look, form: QUARRELMASTER.form, is: isStrongerFrame, why: 'the frames of his stronger form (EN9-2, the doubled crossbow) stand in further.json, which the packer does not read, until a scene shows it' },
  { look: WARCHIEF.look, form: WARCHIEF.form, is: (frame) => strongerKey(keyOfFrame(frame)), why: 'the frames of his stronger form (EN10-2, the three-tier standard in his arrival and in the Muster Line) stand in further.json, which the packer does not read, until a scene shows it' },
  { look: STANDARD.look, form: STANDARD.form, is: (frame) => strongerStandardKey(keyOfFrame(frame)), why: 'the frames of the stronger form\'s standard (EN10-2, three crossbars and three banners) stand in further.json, which the packer does not read, until a scene shows it' },
  { look: BADGER.look, form: BADGER.form, is: (frame) => strongerBadgerKey(keyOfFrame(frame)), why: 'the frames of his stronger form (EN9-3, the one great barrel in his arrival and in the Great Barrel) stand in further.json, which the packer does not read, until a scene shows it' },
];

/** The lines the game names (src/world/bodies/index.ts reads this list): every line of LINES that does not wait. */
export const BODIES: readonly BodyLine[] = LINES.filter((l) => !waits(l.look, l.form));

/** A body's highest drawn top: its look, its form and the number, in L above the item's place (its ground point). */
export interface BigTop { readonly look: string; readonly form: string; readonly topL: number }

/**
 * `topL`, where a line has one: the top of a body whose keys alone do not say it. A body painted in layers
 * raises its weapon by code, higher than any of its frames stands as painted (./layered.ts, layeredTopL).
 */
const TOP_LINES: readonly { part: PartName; keys: { look: string; form: string }; radiusL: () => number; deathTicks: () => number; topL?: () => number; deathBox?: (frames: FrameBook) => BigDeathBox | null }[] = [
  { part: GIANT_BOAR_PART, keys: GIANT, radiusL: () => giantOnce().radiusL, deathTicks: () => deathTicks(giantOnce().clips) },
  { part: OGRE_PART, keys: OGRE, radiusL: () => ogreOnce().radiusL, deathTicks: () => deathTicks(ogreOnce().clips) },
  { part: CAPTAIN_PART, keys: CAPTAIN, radiusL: () => captainOnce().radiusL, deathTicks: () => captainOnce().clips.death.ticks },
  { part: GIANT_HOUND_PART, keys: HOUND, radiusL: () => houndOnce().radiusL, deathTicks: () => deathTicks(houndOnce().clips) },
  { part: GIANT_RAMMER_PART, keys: RAMMER, radiusL: () => rammerOnce().radiusL, deathTicks: () => deathTicks(rammerOnce().clips) },
  { part: GIANT_THRALL_PART, keys: THRALL, radiusL: () => thrallOnce().radiusL, deathTicks: () => deathTicks(thrallOnce().clips) },
  { part: GIANT_WOLF_PART, keys: WOLF, radiusL: () => wolfOnce().radiusL, deathTicks: () => deathTicks(wolfOnce().clips) },
  { part: GIANT_TREANT_PART, keys: TREANT, radiusL: () => treantOnce().radiusL, deathTicks: () => deathTicks(treantOnce().clips) },
  { part: HOUNDMASTER_PART, keys: HOUNDMASTER, radiusL: () => houndmasterOnce().radiusL, deathTicks: () => houndmasterOnce().clips.death.ticks },
  { part: GIANT_DROWNED_PART, keys: DROWNED, radiusL: () => drownedOnce().radiusL, deathTicks: () => deathTicks(drownedOnce().clips) },
  { part: GIANT_LEECH_PART, keys: LEECH, radiusL: () => leechOnce().radiusL, deathTicks: () => deathTicks(leechOnce().clips) },
  { part: GIANT_TROLL_PART, keys: TROLL, radiusL: () => trollOnce().radiusL, deathTicks: () => deathTicks(trollOnce().clips) },
  { part: GIANT_SKITTERER_PART, keys: SKITTERER, radiusL: () => skittererOnce().radiusL, deathTicks: () => deathTicks(skittererOnce().clips) },
  { part: GIANT_JACKAL_PART, keys: JACKAL, radiusL: () => jackalOnce().radiusL, deathTicks: () => deathTicks(jackalOnce().clips) },
  { part: GIANT_GOLEM_PART, keys: GOLEM, radiusL: () => golemOnce().radiusL, deathTicks: () => deathTicks(golemOnce().clips) },
  { part: GIANT_DRAUGR_PART, keys: DRAUGR, radiusL: () => draugrOnce().radiusL, deathTicks: () => deathTicks(draugrOnce().clips) },
  { part: GIANT_STALKER_PART, keys: STALKER, radiusL: () => stalkerOnce().radiusL, deathTicks: () => deathTicks(stalkerOnce().clips) },
  { part: GIANT_RAM_PART, keys: RAM, radiusL: () => ramOnce().radiusL, deathTicks: () => deathTicks(ramOnce().clips) },
  { part: GIANT_ASH_PART, keys: ASH, radiusL: () => ashOnce().radiusL, deathTicks: () => deathTicks(ashOnce().clips) },
  { part: GIANT_HELLHOUND_PART, keys: HELLHOUND, radiusL: () => hellhoundOnce().radiusL, deathTicks: () => deathTicks(hellhoundOnce().clips) },
  { part: GIANT_JUGGERNAUT_PART, keys: JUGGERNAUT, radiusL: () => juggernautOnce().radiusL, deathTicks: () => deathTicks(juggernautOnce().clips) },
  {
    part: QUARRELMASTER_PART, keys: QUARRELMASTER, radiusL: () => quarrelmasterOnce().radiusL, deathTicks: () => deathTicks(quarrelmasterOnce().clips),
    topL: () => layeredTopL(quarrelmasterOnce().layers, partTopL(QUARRELMASTER_PART), codeMotionOfBig().squashShare),
  },
  // he shows a key outside its own clip (./badger.ts, SHOWN): every key with both limits whole
  // THE PLAIN FORM'S TOP, for both forms, as the Warchief's below (the scene asks a top by the look, the form and the
  // size, and by no picture: bigTopL): the keys the stronger form alone shows are left out, the great barrel on his
  // back and in his arms among them. WOULD FAULT: in the stronger form a thing the scene lifts by this top lies on
  // the great barrel's fuses while he carries it in. To undo: no `keep` here.
  { part: BADGER_PART, keys: BADGER, radiusL: () => badgerOnce().radiusL, deathTicks: () => deathTicks(badgerOnce().clips), topL: () => partWholeTopL(BADGER_PART, (key) => !strongerBadgerKey(key)) },
  // he shows a key outside its own clip (./warchief.ts, SHOWN): every key with both limits whole
  // THE PLAIN FORM'S TOP, for both forms. PICK (the scene asks a top by the look, the form and the size, and by no
  // picture: bigTopL): the keys the stronger form alone shows are left out, the three-tier standard lifted in its
  // arrival and in the Muster Line, so that the plain Warchief's top is the top of what he shows. WHAT A FRESH EYE
  // WOULD FAULT: in the stronger form a thing the scene lifts by this top lies on the taller standard while he
  // holds it up. To undo: no `keep` here, and the plain form's top rises with the stronger form's keys.
  { part: WARCHIEF_PART, keys: WARCHIEF, radiusL: () => warchiefOnce().radiusL, deathTicks: () => deathTicks(warchiefOnce().clips), topL: () => partWholeTopL(WARCHIEF_PART, (key) => !strongerKey(key)) },
  // the standard stands as painted, by no squash and no lean (./standard.ts); it has no death key of its own: it tilts, falls and
  // pales with its boss in the keys it lives in, and its death box is the box of that whole fall (./standard.ts, standardDeathBox)
  // the plain standard's top, as painted, for both forms (the Warchief's line above: the same pick and the same undo)
  { part: STANDARD_PART, keys: STANDARD, radiusL: () => standardOnce().radiusL, deathTicks: () => standardOnce().death.hitstop + standardOnce().death.fall, deathBox: (frames) => standardDeathBox(standardOnce(), frames), topL: () => partPaintedTopL(STANDARD_PART, (key) => !strongerStandardKey(key)) },
  // the rider's keys ride over the boar's by the saddle (./fox.ts): every key with both limits whole, and over it the saddle's highest rise, stretched by the whole squash limit
  {
    part: FOX_PART, keys: FOX, radiusL: () => foxOnce().radiusL, deathTicks: () => deathTicks(foxOnce().clips),
    topL: () => partWholeTopL(FOX_PART) + saddleRiseL(FOX_PART) * (1 + codeMotionOfBig().squashShare),
  },
  { part: GIANT_REDCAP_PART, keys: REDCAP, radiusL: () => redcapOnce().radiusL, deathTicks: () => deathTicks(redcapOnce().clips) },
  { part: GIANT_GLOAM_PART, keys: GLOAM, radiusL: () => gloamOnce().radiusL, deathTicks: () => deathTicks(gloamOnce().clips) },
  { part: GIANT_KNIGHT_PART, keys: KNIGHT, radiusL: () => knightOnce().radiusL, deathTicks: () => deathTicks(knightOnce().clips) },
  { part: GIANT_ACOLYTE_PART, keys: ACOLYTE, radiusL: () => acolyteOnce().radiusL, deathTicks: () => deathTicks(acolyteOnce().clips) },
  { part: GIANT_WHEEL_PART, keys: WHEEL, radiusL: () => wheelOnce().radiusL, deathTicks: () => deathTicks(wheelOnce().clips) },
  { part: GIANT_LANCER_PART, keys: LANCER, radiusL: () => lancerOnce().radiusL, deathTicks: () => deathTicks(lancerOnce().clips) },
];
const topOf = (line: (typeof TOP_LINES)[number]): number => (line.topL ? line.topL() : partTopL(line.part));

/**
 * The highest drawn top of each big body, one line a body as BODIES holds them (src/world/bodies/big/top.ts):
 * over every frame of its sheet and every pose of its painter, at the size it is drawn where the item's size is
 * the body's radius of the data. The number is read at the asking, not when the file is loaded.
 * /root/bodies_builder's `bodyTopL(look, form)` (src/world/bodies/top.ts) reads these lines, so the scene asks
 * one name for every body.
 */
export const TOPS: readonly BigTop[] = TOP_LINES.filter((line) => !waits(line.keys.look, line.keys.form)).map((line) => ({ look: line.keys.look, form: line.keys.form, get topL(): number { return topOf(line); } }));

/**
 * The highest drawn top of a big body, in L above the item's place (the ground point its keys hang on): the same
 * for every pose, so a mark lifted above it lies on no raised weapon and does not hop. `size`, where given, is
 * the item's size: a body the rules made larger than its radius of the data is drawn larger by that share, and
 * so is its top. Undefined for a look and form no big body has, and for a body that waits for its pack (WAITING).
 */
export function bigTopL(look: string, form: string, size?: number): number | undefined {
  const line = TOP_LINES.find((l) => l.keys.look === look && l.keys.form === form);
  if (!line || waits(look, form)) return undefined;
  const radius = line.radiusL();
  const scale = size !== undefined && size > 0 && radius > 0 ? size / radius : 1;
  return topOf(line) * scale;
}

/** The box of a dying big body's picture about its place, in L, at facing 1: each side a length; and the ticks its death is drawn. */
export interface BigDeathBox { readonly left: number; readonly right: number; readonly up: number; readonly down: number; readonly ticks: number }

/** The first key of a death, as the frames name it (big.ts and elite.ts, `death-<n>`). */
const FIRST_DEATH_KEY = 'death-1';

/**
 * The box of a dying big body's own picture (work/OWED.md, O1098; the lead's order of Dec 5, 2026, 3:53 AM MT:
 * by the form of /root/bodies_builder's `deathBoxL`, src/world/bodies/index.ts, which answers null for the big
 * bodies): the body's first death key, trimmed to its paint as the pack holds it, about the item's place at
 * facing 1, at the size the painter draws it. `size`, where given, is the item's size: a body the rules made
 * larger than its radius of the data is drawn larger by that share (big.ts, elite.ts, layered.ts), and so is
 * its box. `ticks`: the death as its painter plays it (a giant's and a boss's hitstop and fall, big.ts
 * `deathTicks`; an elite's death clip).
 * PICK (the seam's words name "the picture a body is drawn as on the tick of its death"; a giant and a boss hold,
 * through the hitstop, the pose of the tick they died, whichever it was, and the first death key follows it): the
 * box is the first death key's, as for the small bodies, so one box answers every death of a body.
 * A PART WITH NO DEATH KEY OF ITS OWN (the Warchief's standard: it tilts, falls and pales with its boss in the
 * keys it lives in): the box of every picture its painter can lay through that death, about the item's place, and
 * its boss's ticks (./standard.ts, standardDeathBox, with its picks).
 * NULL for a look and form no big body has, for a body that waits for its pack (WAITING), and while the pack is
 * not entered or holds no such key. NOT IN THE BOX: an elite's rim and ring, and the contact shadow.
 * Reads the register's frames and changes nothing.
 */
export function bigDeathBoxL(look: string, form: string, size?: number, frames: FrameBook | undefined = frameInfo): BigDeathBox | null {
  const line = TOP_LINES.find((l) => l.keys.look === look && l.keys.form === form);
  if (!line || waits(look, form) || !frames) return null;
  const radius = line.radiusL();
  const scale = size !== undefined && size > 0 && radius > 0 ? size / radius : 1;
  if (line.deathBox) {
    const own = line.deathBox(frames);
    return own && { left: own.left * scale, right: own.right * scale, up: own.up * scale, down: own.down * scale, ticks: own.ticks };
  }
  if (partKeys(line.part).clips['death'] === undefined) return null;
  const f = frames(`${line.part}/${FIRST_DEATH_KEY}`);
  if (!f) return null;
  // the anchor is a share of the frame and may lie off the paint (src/world/sheets/pack.ts, FrameInfo): no side under 0
  const side = (l: number): number => Math.max(0, l) * scale;
  return { left: side(f.wL * f.ax), right: side(f.wL * (1 - f.ax)), up: side(f.hL * f.ay), down: side(f.hL * (1 - f.ay)), ticks: line.deathTicks() };
}

/** Name the big bodies' painters in the register. Answers how many lines were named. */
export function installBig(): number {
  // each line draws as a body of its form (../plan.ts, paintedAs: the hit of a boss is the capped pulse with Flashing on too)
  for (const line of BODIES) paint(line.pack, 'enemy', line.look, line.form, paintedAs(line.form, line.painter(frameInfo)));
  return BODIES.length;
}

export { giantBody, GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_ASH_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART } from './giant';
export { ogreBody, OGRE_PART } from './ogre';
export { captainBody, CAPTAIN_PART } from './captain';
export { houndmasterBody, HOUNDMASTER_PART } from './houndmaster';
export { quarrelmasterBody, QUARRELMASTER_PART } from './quarrelmaster';
export { warchiefBody, WARCHIEF_PART } from './warchief';
export { warchiefPainter, carriedAt, carriedTopL, FIST, GRIP_PX } from './carried';
export { foxBody, saddlesOf, saddleRiseL, FOX_PART } from './fox';
export type { Saddles, SaddledPart } from './fox';
export { standardBody, standardPainter, standardKeyAt, standardSkullUnderL, rippleOf, STANDARD_PART } from './standard';
export type { StandardBody } from './standard';
export { badgerBody, BADGER_PART } from './badger';
export { layeredPainter, layeredPoseAt, layeredTopL, aimOf, aimMarginRad, bowAt, mouthOf, shoulderOf, layersOf, strongerLaid, isStrongerFrame } from './layered';
export type { LayeredBody, LayeredPart, Layers, Laid, BowLay, BowLayer } from './layered';
export { namedEliteBody } from './named';
export type { CardPrefix } from './named';
export { flankerGiantBody, GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_HELLHOUND_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART } from './flanker';
export { heavyGiantBody, GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART } from './heavy';
export { chargerGiantBody, GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_JUGGERNAUT_PART, GIANT_LANCER_PART } from './charger';
export { elitePainter, elitePoseAt, eliteMomentOf, eliteAttackOf, eliteRingOf, eliteRingSteps } from './elite';
export type { EliteBody, EliteClips, EliteAttack, EliteMoment, ElitePose } from './elite';
export { bigPainter } from './painter';
export type { BigBody } from './painter';
export { bigPoseAt, bigMomentOf, attackOf, deathShares } from './big';
export { deathTicks };
export type { BigMoment, BigPose, BigClips, BigAttack, BigOwnClip, BigPace } from './big';
export { drawnTopL, keyMotion, keyTopL, partReach, partTopL } from './top';
export type { KeyMotion, PartReach } from './top';
