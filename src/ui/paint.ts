// The composed items of a screen put on the canvas with PixiJS: faces and lines by Graphics, words by Text,
// and a part of the interface kit by its picture where the kit's register has one (kit/REQUESTS.md R5;
// src/ui/kit-register.ts): a frame or a plate as a nine-slice, a piece as a sprite. A part with no picture in
// the register is the stand-in of compose.ts, as before. Behind a frame lies its floor, cropped from the floor's
// picture and never stretched, with the soft dark edge inside it (kit-register.ts `floorOf`).
// THE FACE: the words are set in the display face of the register when its file is committed and has loaded
// (from the site's own folder, never from an outside address); with no file, or until it has loaded, in the
// browser's own serif face (the stand-in). A word wider than its box is scaled down to fit, so no word leaves
// its box.
// BY CODE: a part the slicing record draws by code and the register carries under `by_code` (a bar's fill, the
// spent tool's dashed plate) is drawn here from the record's own numbers, where the register has no picture of
// that name; the sums are kit-register.ts `rampBands` and `dashesOf`, the compose tool's own.
// THE STATES OF THE STYLES: a part drawn by its own picture in a state the register names no other picture for
// takes the state's look from src/data/ui/styles.json (src/ui/state-look.ts): its filter as one colour matrix
// on the part and its floor, its glow as soft copies of the part's shape under it. A part painted dead takes no
// filter a second time.
// AN ICON BESIDE WORDS (R58): the word carries its icon (compose.ts `Beside`); the two are one group, placed by
// the words' drawn width (src/ui/beside.ts). The icon is the kit's picture of its name, else its strokes, else a
// ring in its ink (the STAND-IN of an icon the kit has not cut).
// IN ITS TRACK'S WELL (SCHEMA.md l.544): a fill whose item names its track (`well`: the track's piece and rect) is
// shown only inside the well's own shape, where the register gives the track one (`well_mask`).
// UNDER ITS TRACK'S RIM (row O1446, the dark row along a fill; kit/REQUESTS.md, Q8's ask of Dec 5, 2026): where
// the track's row holds a rim (src/ui/kit-register.ts `KitPart.rim`) the fill is drawn in a box grown toward the
// well's walls and the rim over it, both in the one holder and shown inside the grown shape (`rimOver`).
// IN ITS SEAT (the lead's ruling of Dec 5, 2026, 8:58 AM MT; src/ui/seat.ts): a word that carries an icon and
// stands on a plate the kit's seat is for is drawn with the icon in the seat's socket at the plate's left end,
// one upright rule after it and the word after the rule (`seated`); where the kit holds no seat, or the layout
// lays one itself, the two are one group as before.
// MIRRORED (O539): a part whose item carries `flip` is drawn mirrored in its own box, before any `clip` cuts it.
// BY STROKES: an icon the record draws by strokes in the label's colour (src/ui/icon-strokes.ts: icon.arrow,
// icon.plus) is drawn from its glyph in the data, where the register has no picture of that name.
// LIT (the record's `hl`, src/ui/lit.ts): a word in one colour whose item carries `hl` is drawn twice at one
// place, in its own colour and in the `hl` colour, and each is shown where its letters are (`LitWord`): no
// letter moves, each letter is drawn in one colour as any word is, and the shadow is the word's.
import { AlphaMask, Assets, BlurFilter, BufferImageSource, ImageSource, CanvasTextMetrics, ColorMatrixFilter, Container, FillGradient, Graphics, Mesh, MeshGeometry, NineSliceSprite, Rectangle, RenderTexture, Sprite, Text, TextStyle, Texture, type ColorMatrix , TexturePool } from 'pixi.js';
import styles from '../data/ui/styles.json';
import { artSprite } from './art-fill';
import { groupOf, iconWidth, wordsRoom, type IconRoom } from './beside';
import { PAINTED_DEAD, parsePaint, washOf, type Art, type Beside, type Composed, type Depth, type Fade, type HeldOff, type Item, type Paint, type Radial, type SoftEnds, type Sweep, type Wash } from './compose';
import { glyphStrokes, iconShapes, iconStrokes, STROKED_ICONS } from './icon-strokes';
import { litBands, litRuns, type Lit } from './lit';
import { addressOf, addressesOf, codeOf, fillUnder, heldIn, COMMITTED, dashesOf, floorOf, inkMatrix, lay, rampBands, rimOf, rowOf, shadowSteps, wellOf, wellShape, framePieces, type FloorTile, type Hold, type KitRegister, type Laid, type Piece } from './kit-register';
import { wholeBox } from './whole-px';
import { GAP_YIELDS, HAIR_PX, iconIn, lineFrom, seatIn, seatOf, seatTall, wordFrom, type SeatOf, type Seated } from './seat';
import { glowMatrix, stateLook, type Look } from './state-look';
import { rampDown, treatmentDress, treatmentShadow, type Dress, type Shadow } from './treatment';
import { baseUnder, capsOf, faceEnds, inkColumn, inkPlace, inkRow, paintedClear, wordInk } from './strip-words';
import type { Family, Rect } from './window-rule';

/** PICK (the task's "safest way that keeps the build's check"): a generic family name; nothing is fetched. */
export const STAND_IN_FACE = 'serif';

/**
 * The kit as the painter sees it: the register, a picture by its address once it has loaded (undefined before,
 * and the part is then its stand-in), the face of the words, and a count that moves when either has changed.
 */
export interface Kit {
  register: KitRegister;
  texture(address: string): Texture | undefined;
  face(): string;
  stamp(): number;
  /** Settles when every picture and the face have loaded or failed: a still taken after it shows the kit as it will stay. */
  ready: Promise<void>;
  /** The addresses that did not load (each part of them stays its stand-in). */
  faults(): readonly string[];
  /**
   * The pictures held from now, by the word of the register's rows (`heldIn`): `run` at a land's load lets go
   * every picture a ride never draws while it goes or stands still (the rows of hold "menus" and "over");
   * `over` (the ride is over, or a screen behind its pause is opened) loads those of "over" again; `menus` at
   * the ride's end loads all. Settles when the letting go and the loading are done: the caller waits for it
   * before the first frame of a screen of that time, so no part of it is its stand-in (a part asked meanwhile
   * is). One call follows another in their order, the first after the kit is ready. Absent on a kit that loads
   * nothing of its own (a test's).
   * `asked`, with `run`: the single pictures this ride can show (`ask`), by their addresses. They have come
   * when the call settles (NO WAIT INSIDE A RIDE, the lead's order of Dec 4, 2026, 12:57 PM MT: nothing a ride
   * can show is loaded at its first showing), and every other single picture held is let go.
   * PICK (game-plan/STORES.md l.175, the line of picture memory; the lead's order of Dec 4, 2026, 12:57 PM MT,
   * "awaits them back before their screen shows"): a ride told with NO list is told by an app that does not
   * speak the third word yet. It never tells `over`, so a picture of that word let go would leave Defeat,
   * Victory and the screens behind a pause bare. Such a ride lets go what it let go before the word (the rows
   * of hold "menus") and the single pictures stay as they are; the list (an empty one is a list) is the app's
   * yes to the whole of it.
   * A ride told, with a list or with none, frees the card's copy of every picture it still holds that no row
   * of a ride reads (`CARD_FREED_AT_RIDE`); a single picture asked for after the telling is not touched.
   */
  hold?(word: Hold, asked?: readonly string[]): Promise<void>;
  /** How many times the holding has turned: a word told that was not the word before. A painter lets its idle words go by it. */
  turn?(): number;
  /** The textures of words held now, idle and on a stage (`wordsHeld`): for the page and the picture ledger. */
  words?(): Words;
  /**
   * `redraw` is called when pictures are about to be let go, after `texture` has stopped giving them and before
   * they are destroyed: a painter draws its screen again then, so no sprite on the stage keeps a picture that is
   * gone. Gives the call that ends the watching.
   */
  watch?(redraw: () => void): () => void;
  /**
   * A picture that is no part of the register (an item's own file, src/ui/item-art.ts) is wanted by a screen:
   * it is loaded once, and `texture` gives it and the count moves when it has come. A file that failed is named
   * in `faults`; it is not fetched again at every drawing of a screen that asks for it (the HUD is drawn many
   * times a second), but when the holding turns (`hold`: a ride begun or left), as a part's picture that failed
   * is. Absent on a kit that loads nothing of its own.
   * A picture asked for is kept until a ride is told with its list or a ride is left (`hold`,
   * `RIDE_LEFT_FREES_SINGLES`): over a ride it stays, and in the menus what their screens asked for. One asked
   * for in a ride that is not of the ride's list is loaded all the same (the screen is not left bare; the
   * played check counts it), and goes when the ride is left or told again.
   * PICK (pipeline/art/PACK.md, The single pictures: "picture memory if all 54 are held at once ... this is the
   * worst case and the ledger's row (`pipeline/PICTURE-MEMORY.tsv`, group `base`) until the screens' hold is
   * measured"): a ride told with no list keeps every picture asked for, through the ride and after it, as the
   * ledger counted it; the list is the app's to give.
   */
  ask?(address: string): void;
  /** Settles when every picture asked for so far has come or failed (a still taken after it shows them). */
  asked?(): Promise<void>;
  /**
   * THE LATE ASKS (the lead's ruling of Dec 4, 2026, 6:32 PM MT: "a number in your loader of the single
   * pictures FETCHED between a ride's telling and its end, each still served as today (never a hole); the
   * played check and any test that plays a ride read it as zero"): the address of every single picture a screen
   * asked for (`ask`) while the word held was a ride's and the kit neither held it nor had it on its way, in
   * their order, since the kit was made. Each is fetched and served as before. With a list wide enough it is
   * empty; a ride told with no list counts every single picture it shows first.
   * COUNTED: a fetch `ask` begins in a ride, each address once a telling (a picture that failed is not fetched
   * again at every drawing, so it is counted once). NOT COUNTED: a picture of the register's rows; a picture of
   * the ride's list, which comes with the telling; a picture asked for outside a ride (the menus, the time
   * over a ride); a picture the kit holds that the library lays on the card again in the frame it is drawn
   * (`CARD_FREED_AT_RIDE`: that is no fetch and the kit does not see it). Absent on a kit that loads nothing.
   */
  late?(): readonly string[];
  /**
   * THE ROWS ASKED FOR AND NOT HELD (the keeper's row O2001; the lead's order of Dec 11, 2026, 7:54 AM MT:
   * "one count more beside late for a part of a row not held in a ride, a failing test first"): the address of
   * every picture of the register's rows that a painter asked the kit for (`texture`) while a ride's holding
   * stood, the word of a ride or of the time over one, and that this holding does not name (`heldIn`: the
   * telling let it go), in their order, since the kit was made. The painter is given nothing for it, as before,
   * and lays the part as its stand-in or as nothing: the counting changes no answer. The played check and any
   * test that plays a ride read it as empty, as they read `late`.
   * COUNTED: each address once a telling, however many times its screen is drawn. NOT COUNTED: a row the
   * holding names (one that failed stands in `faults`; one on its way comes); a single picture (`late`); a row
   * of another window or another land; an asking in the menus or before any telling; an asking while a telling
   * is being carried out (the screen of the time before is drawn again without its rows then: "a part asked
   * meanwhile is" its stand-in, `hold`). A kit that loads nothing of its own counts none.
   * PICKS J41 to J44 (the lead's order above names "one count more beside late" and nothing of its shape):
   *  J41. The name `unheld`.
   *  J42. Counted under the word of a ride AND of the time over one, both being a ride's holdings that let
   *       rows go. To undo: the ride's word alone.
   *  J43. Not counted while a telling is being carried out (`hold`'s own word of the stand-in).
   *  J44. Each address once a telling, as `late`.
   */
  unheld?(): readonly string[];
  /**
   * A LAYING THAT IS NOT SHOWN (`unheld`; MEASURED in a played ride on the line before this, the computer's
   * window: the count held the Title's two paintings at a ride's first picture, asked by no screen a player
   * saw). A painter that lays a screen no picture shows says so here, `true` before it and `false` after:
   * what is asked of the kit meanwhile is not counted. Layings aside may lie in each other; the kit counts
   * again when the last has ended. Nothing else of the kit hears it: what `texture` gives is the same.
   * PICK J45 (`ScreenPainter.ahead`'s own word, "The kit hears nothing of the screen laid ahead"; the order of
   * `unheld` names no way): the painter TELLS the kit of a laying that is not shown; the kit does not guess it
   * from the calls it hears. To undo: take this call and its callers' lines out; `unheld` then counts
   * what a laying not shown asks.
   */
  aside?(on: boolean): void;
  /**
   * THE KIT IN TWO PARTS (the lead's ruling of Dec 6, 2026, 12:48 AM MT on the first load: "(1) the kit in two
   * parts"; MEASURED by the sheets builder at 12:44 AM MT on the built site, the iPad's window: the kit's 220
   * pictures are 26,413,464 B before the Title, the Title's own about 15 files). A kit made `behind` (`kitOf`'s
   * fifth word) asks for no picture when it is made. `take` asks for the pictures named, of the register's own
   * and those alone, each once, and settles when they have come or failed: the page takes what the screen that
   * stands asks for (`asksOf`, `lacks`) and lays the screen when it lacks nothing. `rest` then asks for every
   * other picture of the window, the rows of a ride first (a ride is what a player presses for first), no more
   * than `REST_AT_ONCE` on their way at once, so that a picture taken meanwhile waits behind few; it gives
   * `ready`, and told twice it is the same coming. `whole`: the rest has come (every picture of the window
   * has come or failed). The tellings of `hold` stand in their queue behind the rest, as they stood behind the
   * whole loading: the menus told at boot are answered when the kit is whole.
   * On a kit not made `behind` every picture is asked for when it is made, as before: `take` then finds them
   * on their way, `rest` is `ready`, and `whole` is true once it has settled.
   * All absent on a kit that loads nothing of its own (a test's).
   */
  take?(addresses: readonly string[]): Promise<void>;
  rest?(): Promise<void>;
  whole?(): boolean;
  /**
   * THE REST CUT SHORT FOR A RIDE (the lead's YES of Dec 6, 2026, 8:13 AM MT: "the Title's pictures let go at
   * the press of RIDE and a ride skipping the menus' rows"; his ruling of 9:59 AM MT: "no menus' file asked
   * from a ride's beginning on ... the menus' files are asked from the step the ride ENDS"; MEASURED by the
   * prober on the landed T52 page, tests/doorways/ride-first-measure.mjs, RIDE pressed as the Title stood: the
   * door into the ride waited for every picture of the window, the menus' too, each made a picture only to be
   * let go by the ride's telling; his ruling of 12:29 PM MT: "the bytes alone from the first step of the ride,
   * a gang of 6, no picture made, nothing to the card").
   * `short`: from its telling on the rest asks for no row of the menus alone (a row neither a ride nor the time
   * over one holds); the rows of a ride and of the time over it are still asked for, and it settles, and with
   * it `ready` and `whole`, when those and whatever was on its way have come or failed. The menus told before
   * a ride (at boot, answered then) ask for none of the rows left either. Told on a kit whose rest was never
   * told it begins that short rest itself; on a kit not made `behind` it is `ready`.
   * `rest` told after it (the way back to the Title out of the wait) asks for the rows left: the kit is not
   * `whole` until they have come, and what it gives settles then.
   * `bring` (the ride has taken its first step): the BYTES of the rows left are asked of the loader by its word `keep`, no
   * more than `REST_AT_ONCE` at once; no picture is made, so nothing is added to what the card or the page
   * holds unpacked beside the land. The menus told after the ride make their pictures of those bytes. Settles
   * when each has come or failed; at once on a loader that keeps no bytes.
   * The menus told after a ride load every row of the window, as before, and end the cut.
   */
  short?(): Promise<void>;
  bring?(): Promise<void>;
  /** The rows left whose bytes `bring` would ask for now, in its order: none where no row was skipped, each has come, or the loader keeps no bytes. Absent on a kit that tells none. */
  toBring?(): readonly string[];
  /** Of the addresses named, the register's own pictures the kit neither holds nor has failed to load (one that failed is its stand-in and is waited for no more), in the order named. */
  lacks?(addresses: readonly string[]): string[];
  /** The pictures of the window's family as the register names them, and how many of them have come or failed. */
  tally?(): { asked: number; come: number };
  /** The face of the words has come or failed (true where the kit asks for none): `take` waits for it with the pictures named, so a screen laid on what it took is laid in its words' own face. */
  faced?(): boolean;
  /**
   * THE RIDE'S PICTURES ARE SENT TO THE CARD AT ITS TELLING (the lead's ruling of Dec 4, 2026, 9:22 PM MT: "A
   * picture that goes to the card inside a ride is a wait inside a ride; the ride's held kit pictures are sent
   * through card at the telling"). The page gives the renderer's call here once, when its stage is made. From
   * then a ride's telling (`hold` with the word of a ride) sends every picture the ride can show before it
   * settles: the pictures of the rows of a ride, and, where the ride is told with its list, the single
   * pictures of the list. MEASURED before it (the built page, the stored ride la1-1-all-seed-0, software GL):
   * at the first Level up seven pictures of the kit went to the card in that frame, 33 ms of it in the wide
   * window and 56.5 ms on the iPad; no fetch and no late ask, the library lays a held picture on the card in
   * the frame that first draws it.
   * WHAT IS SENT STAYS ON THE CARD WHILE THE RIDE IS HELD: READ in pixi.js 8.23.0 (GCSystem, `gcMaxUnusedTime`
   * a minute, `gcFrequency` half of one): the library unloads from the card a picture not drawn for a minute
   * whose source says `autoGarbageCollect`, and lays it again in the frame that next draws it, which would be
   * the same wait a minute into a ride. So each picture sent has that word off from the telling until the
   * word after it (`over`, `menus`, a ride told again), where it is given back as it was.
   * The single pictures of a ride's list are therefore no longer freed from the card at the telling
   * (`CARD_FREED_AT_RIDE`): what is freed is what the ride cannot show, the rows of over and, in a ride told
   * with no list, every single picture. NOT SENT: a picture of over; a single picture of a ride told with no
   * list; one asked for after the telling (`late`). A call that throws stops neither the pictures after it
   * nor the telling: the library lays that picture at its first drawing, as before. Absent on a kit that
   * loads nothing; a kit given no call sends nothing and holds as before.
   * `closes` (row O1871, the lead's ruling of Dec 10, 2026, 10:57 PM MT: "no bitmap stays alive beside its texture
   * when nothing reads it again"): THE BITMAP OF A PICTURE SENT IS CLOSED. The library reads a picture's bitmap
   * when it lays the picture on the card; a picture sent here lies there and is held there, so its bitmap is a
   * second copy of its pixels, four bytes each, that nothing reads again (MEASURED by floor reader 8 on main
   * caf5e0f3: 169 such bitmaps alive in a ride, 115.7 to 136.6 megabytes by window). The loader closes it and
   * puts its one blank in its place (`KitIo.carded`). FROM THEN THE PICTURE STAYS ON THE CARD FOR AS LONG AS THE
   * KIT HOLDS IT: the library's word is not given back at the word after and the kit does not free it from the
   * card, since nothing could lay it there again; it leaves the card when the kit lets it go whole. PICK (the
   * ruling names no way; easiest to undo: the page's one word): kept on the card, over a bitmap made anew of
   * bytes fetched anew at every ride's end, which would be a fetch and an unpacking of every row of a ride each
   * time a ride ends, to save the card what it held through the ride. THE PAGE THAT GIVES THIS WORD CALLS
   * `again` WHEN ITS CARD COMES BACK AFTER A LOSS. Not given, or false (the driven drive: the lead's ruling of
   * Dec 6, 2026, 9:51 PM MT on the sheets, "its bitmaps stay, and a recording is the same whether or not its
   * card was lost"): nothing is closed and every word above stands as before.
   * WHAT IS NOT CLOSED, since it IS read again: a picture the kit does not hold on the card. The library frees
   * such a picture from the card after a minute undrawn and lays it again from its bitmap in the frame that
   * next draws it: every picture of the menus, the rows of over, a picture asked late in a ride.
   * PICK J23 (the ruling of the sheets above; row O1871 names no drive): the driven drive closes nothing, so no
   * stored ride and no judged look moves. To undo: the page gives `closes` on the driven drive too.
   */
  card?(send: (picture: Texture) => void, closes?: boolean): void;
  /**
   * THE CARD WAS LOST AND IS BACK (row O1871; game-plan/STORES.md l.174: "A lost graphics context is noticed and
   * survived: the pictures load again"). Every picture whose bitmap the kit closed (`card` with `closes`) is given
   * a bitmap again, made of its file's bytes (kept, or fetched anew), the library is told it changed, it is sent
   * to the card through the page's call and closed anew. Answers when every such picture has been tried: one
   * whose file did not come stays as it was (empty on the new card) and stops no other; asked again, it is tried
   * again. On a kit that closed nothing it answers at once. The page waits for it before it lets the game go on.
   * PICK J24 (STORES.md l.174 names no case of a file that does not come): the answer does not wait for such a
   * picture, a game held for good being worse than a plate not drawn; the files come from the browser's own
   * store in the common case. NOT PROVED on a page with the net cut. To undo: answer when every file has come.
   * PICK J25 (the same line): every return makes every closed picture anew, with no memory of which came at
   * the return before, a return being a new card. To undo: keep which came and make the others alone.
   */
  again?(): Promise<void>;
  /**
   * THE ITEM PICTURES GO TO THE CARD AT THE HAND THAT SHOWS THEM (`ITEMS_AT_THE_HAND`; the lead's order of
   * Dec 7, 2026, 4:28 AM MT). The page tells here, once a picture drawn and before its painter is shown, every
   * single picture the interface shows or is about to show: what the knight holds, and what the hand, the
   * chest or the reveal that stands open names, from its first step, before a card of it has risen. More than
   * is shown costs a sending; less is caught by `beat`. Heard in a ride alone, of the ride's list alone.
   */
  shows?(coming: readonly string[]): void;
  /**
   * The painter's word, once a picture drawn (`ScreenPainter.show`), of the single pictures it has laid. With
   * the switch on, in a ride: a picture of the list laid and not on the card is sent now (the library would
   * lay it in this picture's drawing: never an empty well); else the first picture told as coming that is not
   * on the card is sent, ONE a picture drawn; and each picture sent here that is neither told nor laid any
   * more is let go (its copy on the card freed by the library's own call, the picture the kit's as before).
   */
  beat?(laid: Iterable<string>): void;
  /** What the kit handed to the card at the hands, since it was made (`Handed`): for the page's measure and the played check. */
  handed?(): Handed;
}

/** The count of `Kit.handed`. */
export interface Handed {
  /** The pictures sent at a picture drawn. */
  sent: number;
  /** The most sent at one picture drawn. */
  most: number;
  /** Those sent in the very picture that laid them: they were not told as coming in time. */
  drawnFirst: number;
  /** Those let go. */
  freed: number;
}

/** The word of a ride: the time its list of single pictures is told with. */
const RIDE: Hold = 'run';
/** The word of the time over a ride: what a ride told with no list still holds (the pick at `Kit.hold`). */
const OVER_RIDE: Hold = 'over';
/** The word of the menus: everything outside a ride. */
const MENUS: Hold = 'menus';

/**
 * A RIDE LEFT LETS ITS SINGLE PICTURES GO (the lead's order of Dec 4, 2026, 11:27 PM MT: "at menus a picture
 * goes only if it is neither held nor in wanted; the ride's list sits in wanted and is narrowed only when the
 * NEXT ride is told with a list, so after a run is left 122.4 MB of the ride's single pictures stay held ...
 * THE CURE: at a word that is not a ride's the loader empties wanted first"; the 122.4 MB is the sheets
 * builder's count, STATED there). On: where the word of `Kit.hold` turns to the menus' from a ride's time (a
 * ride, or the time over one), every single picture asked for is asked for no more and the kit lets go each
 * it holds: the ride's list and what a screen asked for beside it. A screen of the menus asks again for what
 * it shows (`Kit.ask`) and has it of the bytes kept, with no network. Off: they stay until the next ride is
 * told with its list, as before.
 * PICK (src/app/world.ts `holds`, the app's own word: "`run` after `over` with the same list (a screen behind
 * the pause is shut): the ride's pictures never went", so that telling is not waited for; the order's "a word
 * that is not a ride's" would take the time over a ride in): the time OVER a ride lets none of them go. A
 * screen behind a pause would otherwise cost the ride its whole list, loaded again inside the ride it goes
 * back to, and Defeat and Victory would be drawn bare of the build they show. What the order names, the
 * pictures held after a run is left, is the menus' time.
 * PICK (the same order names no place in the call): they go when the menus' own pictures have come, the last
 * thing before the call settles, so the screen that is left keeps its pictures until the menus can be drawn;
 * the menus' pictures and the ride's are held together for that while, as they were through all the menus
 * before this. What the painters ask for while they draw that screen again without them is not fetched back.
 * NOT CURED HERE: a ride begun from the time over a ride with no menus between (the next land from Victory)
 * still holds the old list until the new ride is told, which the app does after the land has answered.
 */
export const RIDE_LEFT_FREES_SINGLES = true;

/**
 * THE SWITCH of the card's copy (the lead's ruling of Dec 4, 2026, 5:04 PM MT: "the freeing hangs on ONE named
 * word (a switch, on by default), so that a real phone's finding at Defeat's or Victory's first frame can be
 * answered in one line"). On: when a ride is told (`Kit.hold` with the word of a ride), the card's copy of
 * every picture held that no row of a ride reads (the rows of hold "over" still held, and every single picture)
 * is freed by the library's own call (`TextureSource.unload`); the kit keeps the picture and the library lays
 * it on the card again in the frame that first draws it. No picture of a ride's row is touched (the same
 * ruling: "NOT the rows of run"). Off: nothing is freed from the card by the loader, as before.
 * NAMED FAULT (the same ruling): the frame in which the pictures of over are laid again was measured on
 * software GL alone (no cost seen over the spread of the frames; 3 pictures, 0.5 MB); a phone's time UNKNOWN.
 */
export const CARD_FREED_AT_RIDE = true;

/**
 * THE SWITCH of the item pictures (the lead's order of Dec 7, 2026, 4:28 AM MT: "item pictures are sent to the
 * card at the hand that shows them, not at the hold ... behind ONE named switch, OFF by default until measured;
 * with it OFF the build draws and sends byte for byte as today"). THE FINDING (the sandbox's prober, his report
 * of Dec 7, 4:03 AM MT): at the hold of a ride every single picture of the ride's list is kept on the card and
 * sent, whether a hand ever shows it or not. Off: as before (`Kit.card`). On: a ride's telling sends none of the
 * list's single pictures and frees their copies on the card; they go there at the hand that shows them
 * (`Kit.shows`, `Kit.beat`), one a picture drawn, and are let go when it closes.
 */
export const ITEMS_AT_THE_HAND = false;

/** A colour's channel at its whole (the white a tint leaves a picture as it is). */
const WHITE_LEVEL = 0xff;

/** How a kit's pictures are loaded and let go: the canvas's own loader in a browser; a test gives its own. */
export interface KitIo {
  load(address: string): Promise<Texture>;
  unload(address: string): Promise<void>;
  /** The bytes of a file alone, fetched and kept: no picture is made of them (`Kit.bring`). Absent on a loader that keeps no bytes. */
  keep?(address: string): Promise<void>;
  /**
   * THE PICTURE IS ON THE CARD AND HELD THERE (`Kit.card`, O1871): its bitmap is closed and the one blank stands in
   * its place. True where it was closed now; false where it was closed before, is not this loader's, has no
   * bitmap that can be closed, or the browser makes no blank. Absent on a loader that cannot make a closed
   * picture anew: nothing is closed there.
   */
  carded?(address: string): boolean;
  /**
   * A CLOSED PICTURE HAS A BITMAP AGAIN (`Kit.again`): made of the file's bytes, the kept ones or, for a file whose
   * bytes are not kept, fetched anew, and set in the picture's source; nothing is told to the library. True where
   * the picture has it now; false where it was not closed, or was let go while its bytes came. Rejects where the
   * file did not come: the picture stays closed.
   */
  again?(address: string): Promise<boolean>;
}
const ASSETS: KitIo = { load: (address) => Assets.load<Texture>(address), unload: (address) => Assets.unload(address) };

/** How a file's bytes are fetched and a picture is made of them: the browser's own; a test gives its own. */
export interface KitBytes {
  fetch(address: string): Promise<Blob>;
  picture(bytes: Blob): Promise<Texture>;
  /** The bitmap alone of a file's bytes, as `picture` makes it (`KitIo.again`). Absent: no closed picture can be made anew, and none is closed. */
  unpack?(bytes: Blob): Promise<Unpacked>;
  /** The one blank that stands in a closed bitmap's place; null where the browser makes none. Absent: none is closed. */
  blank?(): Promise<Unpacked | null>;
}
/** An unpacked picture: what the browser makes of a file's bytes, four bytes a pixel, until it is closed. */
export interface Unpacked { close(): void }
const BROWSER: KitBytes = {
  fetch: async (address) => {
    const got = await fetch(address);
    if (!got.ok) throw new Error(`${got.status} ${address}`);
    return got.blob();
  },
  // As the canvas's own loader makes a picture of a file (pixi.js, loadTextures): the bitmap as it is, its alpha multiplied in when it is sent to the card.
  picture: async (bytes) => new Texture({ source: new ImageSource({ resource: await createImageBitmap(bytes), alphaMode: 'premultiply-alpha-on-upload' }) }),
  unpack: (bytes) => createImageBitmap(bytes),
  // One pixel is the smallest bitmap there is; a browser with no ImageData makes none, and nothing is closed there.
  blank: () => (typeof ImageData === 'function' ? createImageBitmap(new ImageData(1, 1)).then((made) => made, () => null) : Promise.resolve(null)),
};

/** A loader that keeps the bytes of some files, with what it has fetched and what it keeps, for a test and the ledger. */
export interface KeptIo extends KitIo { /** How many times each address was fetched. */ fetched(): ReadonlyMap<string, number>; /** The bytes kept, by address. */ kept(): ReadonlyMap<string, number> }

/**
 * A loader that fetches a file once (O732: after a ride the Main menu's first frame held none of the menus'
 * pictures while every one of their files was fetched again; MEASURED by the prober, Dec 3, 2026, 54 files,
 * 7,060,924 bytes, 34.6 s at 1.6 Mbit/s). The packed bytes of a file `keep` names are kept when its picture is
 * let go, and the picture is made of them again with no network; a file `keep` does not name is fetched and its
 * bytes dropped once its picture is made (it is never let go, or is fetched again if it is). Letting a picture
 * go destroys it and closes its bitmap: the unpacked picture leaves memory, the packed file stays.
 * The canvas's own `Assets.unload` drops the bytes with the picture, so it cannot do this.
 *
 * THE UNPACKED PICTURE OF A PICTURE HELD ON THE CARD IS LET GO (`carded`, `again`; row O1871, the lead's ruling of
 * Dec 10, 2026, 10:57 PM MT, on floor reader 8's measure on main caf5e0f3: "169 bitmaps of the kit and the single
 * pictures stand alive in a ride [...], none closed, 115.7 to 136.6 megabytes by window, each a second copy of
 * pixels that are on the graphics card already"; his working pick: "no bitmap stays alive beside its texture when
 * nothing reads it again"). In the form of the sheets' loader (src/world/sheets/load.ts, the lead's ruling of
 * Dec 6, 2026, 9:00 PM MT): the bitmap is closed and ONE blank of one pixel stands in its place, the same for
 * every picture, never closed (a closed bitmap sent to a card is a fault of the card, the blank is none: MEASURED
 * there). The library reads a picture's bitmap again only when it lays the picture on a card anew: `again` gives
 * it one, made of the file's bytes, for the card that came back after a loss (game-plan/STORES.md l.174).
 * The blank is asked for with the first picture; until it has come, and in a browser that makes none, nothing is closed.
 */
export function keptIo(keep: (address: string) => boolean, bytes: KitBytes = BROWSER): KeptIo {
  const held = new Map<string, Blob>();
  const made = new Map<string, Texture>();
  // The pictures whose bitmap is closed (`carded`): the blank stands in their source.
  const closed = new Set<string>();
  let blank: Unpacked | null = null;
  let blankAsked = false;
  const askBlank = (): void => {
    if (blankAsked || bytes.blank === undefined || bytes.unpack === undefined) return;
    blankAsked = true;
    void bytes.blank().then((got) => { blank = got; }, () => undefined);
  };
  const fetched = new Map<string, number>();
  // The files on their way, each once: bytes asked for again while they come (`keep`, then `load`) are that same coming.
  const fetching = new Map<string, Promise<Blob>>();
  const packedOf = (address: string): Promise<Blob> => {
    const packed = held.get(address);
    if (packed !== undefined) return Promise.resolve(packed);
    const going = fetching.get(address);
    if (going !== undefined) return going;
    fetched.set(address, (fetched.get(address) ?? 0) + 1);
    const comes = bytes.fetch(address).then((got) => {
      fetching.delete(address);
      if (keep(address)) held.set(address, got);
      return got;
    }, (fault: unknown) => { fetching.delete(address); throw fault; });
    fetching.set(address, comes);
    return comes;
  };
  return {
    load: async (address) => {
      askBlank();
      const picture = await bytes.picture(await packedOf(address));
      made.set(address, picture);
      // A picture made anew has a bitmap of its own.
      closed.delete(address);
      return picture;
    },
    // THE BYTES ALONE (`Kit.bring`): a file `keep` names is fetched and kept, and no picture is made; one not named is not fetched (its bytes would be dropped).
    keep: (address) => (keep(address) ? packedOf(address).then(() => undefined) : Promise.resolve()),
    unload: (address) => {
      const picture = made.get(address);
      made.delete(address);
      // A closed picture holds the blank, which is every closed picture's: it is never closed.
      const shut = closed.delete(address);
      if (picture !== undefined && !picture.destroyed) {
        const bitmap = picture.source.resource as { close?: () => void } | null;
        picture.destroy(true);
        if (!shut && bitmap !== blank) bitmap?.close?.();
      }
      return Promise.resolve();
    },
    carded: (address) => {
      const picture = made.get(address);
      if (picture === undefined || picture.destroyed || blank === null || closed.has(address)) return false;
      const bitmap = picture.source.resource as Partial<Unpacked> | null;
      if (bitmap === null || bitmap === blank || typeof bitmap.close !== 'function') return false;
      picture.source.resource = blank;
      closed.add(address);
      bitmap.close();
      return true;
    },
    again: async (address) => {
      const picture = made.get(address);
      if (picture === undefined || picture.destroyed || !closed.has(address) || bytes.unpack === undefined) return false;
      const bitmap = await bytes.unpack(await packedOf(address));
      // Let go, loaded anew or given a bitmap by another asking while this one came: this bitmap is no one's.
      if (made.get(address) !== picture || picture.destroyed || !closed.has(address)) { bitmap.close(); return false; }
      closed.delete(address);
      picture.source.resource = bitmap;
      return true;
    },
    fetched: () => fetched,
    kept: () => new Map([...held].map(([address, packed]) => [address, packed.size])),
  };
}

/** The bytes of a pixel of a texture: a colour's four channels, a byte each. */
const PIXEL_BYTES = 4;

/** Textures counted: how many, and the bytes of their pixels. */
export interface Words { textures: number; bytes: number }

/**
 * THE WORDS' POOL (the lead's order of Dec 4, 2026, 12:57 PM MT: "the textures the page makes itself (the
 * lettering ...) are counted, pooled and let go like pictures"). READ in pixi.js 8.23.0: the texture of a word
 * that is destroyed is given back to the library's one pool (`TexturePool`, AbstractTextSystem.returnTexture)
 * and lies there for the next word of its size; the pool never lets a texture go by itself, so after every
 * screen was shown the page held the lettering of all of them (MEASURED by the prober, the iPad: 52.9 MB in
 * 188 textures). Here the idle textures are counted (`idleWords`, `wordsHeld`), let go all at a turn of the
 * holding (`Kit.hold`, and a painter's first new screen after it), and between two turns once those of words
 * weigh more than `IDLE_WORDS_BYTES` (`spillWords`; the other users' idle textures by `spillOthers`). A word's texture is made by the library in the frame the
 * word is first drawn; none is made ahead but those of a screen the caller has laid ahead (`ScreenPainter.ahead`),
 * which lie in no pool: they are counted with the words held, and are let go on the caller's word alone.
 * The pool as this file reads it: `_buckets`, its idle textures by size, and `_dropTextures`, its own letting
 * go (both private there; tests/ui/paint-words.test.ts holds them to the library's own doing).
 */
interface IdlePool { _buckets?: Map<number, Texture[]>; _dropTextures?(textures: Texture[], destroy: boolean): void }
const POOL = TexturePool as unknown as IdlePool;
/** A texture a word gave back wears the mark the library sets then (AbstractTextSystem.returnTexture); a filter's does not. */
const isWords = (texture: Texture): boolean => texture.source.alphaMode === 'no-premultiply-alpha';
const pixelBytes = (texture: Texture): number => texture.source.pixelWidth * texture.source.pixelHeight * PIXEL_BYTES;
const idleLists = (): Texture[][] => (POOL._buckets instanceof Map ? [...POOL._buckets.values()] : []);

/**
 * The most bytes of idle word textures kept between two turns of the holding: the pool spares the making of a
 * texture for a word that changes (a count of the HUD), and holds no more than this.
 * PICK (game-plan/STORES.md l.175, "A written ledger of picture memory, with a danger line at about 300 MB",
 * gives the line and no share of it to the lettering): eight of the ledger's megabytes, the painter's own
 * number and none of the game's.
 */
export const IDLE_WORDS_BYTES = 8_000_000;

/** The textures of destroyed words that lie idle in the library's pool. */
export function idleWords(): Words {
  const idle = idleLists().flat().filter(isWords);
  return { textures: idle.length, bytes: idle.reduce((sum, texture) => sum + pixelBytes(texture), 0) };
}

/** Lets every idle word texture go where they weigh more than `most` bytes together; gives what was let go. Another user's idle texture (a filter's) stays. */
export function spillWords(most: number): Words {
  const idle = idleWords();
  if (idle.bytes <= most || POOL._dropTextures === undefined) return { textures: 0, bytes: 0 };
  for (const list of idleLists()) {
    const gone = list.filter(isWords);
    if (gone.length === 0) continue;
    const stay = list.filter((texture) => !isWords(texture));
    list.length = 0;
    list.push(...stay);
    POOL._dropTextures(gone, true);
  }
  return idle;
}

/** A texture the library has not drawn through yet, or has unloaded from the card: its own mark (`TextureSource._gcLastUsed`). */
const NEVER_DRAWN = -1;
/**
 * The picture a texture was last drawn through, READ in pixi.js 8.23.0: the library stamps a texture's source at
 * each binding with its renderer's stamp of the picture being drawn (GlTextureSystem.bindSource and getGlSource,
 * GpuTextureSystem), one stamp a picture, each later than the last. Read here for the ORDER alone: which idle
 * textures the latest picture was drawn through and which an earlier one.
 */
const drawnAt = (texture: Texture): number => (texture.source as unknown as { _gcLastUsed?: number })._gcLastUsed ?? NEVER_DRAWN;

/**
 * THE OTHER USERS' IDLE TEXTURES (a filter's, a soft mask's; the mappers' row "the idle filter textures spilled",
 * floor reader 8's failing test, tests/ui/paint-idle-others.test.ts). A part in a state of the styles is drawn
 * through textures of the library's pool (`inState`: a glow's colour and blur, a state's colour matrix; an icon's
 * ink), each the part's box in the window's pixels with each side rounded up to a power of two; the pool keeps
 * them when the picture is drawn, for the next. The menus are one holding, so every such part ever shown there
 * left its textures in the pool until a ride began (MEASURED by floor reader 8 on the fifth round's page: 44.6 to
 * 94.6 MB in 26 to 33 textures after every moment was shown once).
 * Here: where they weigh more than `most` bytes together, those the latest picture was NOT drawn through are let
 * go; those it was drawn through stay, so a screen that changes every picture (a list that scrolls, a count that
 * runs) keeps its own and makes none anew. Gives what was let go.
 */
export function spillOthers(most: number): Words {
  const idle = idleLists().flat().filter((texture) => !isWords(texture));
  const bytes = idle.reduce((sum, texture) => sum + pixelBytes(texture), 0);
  if (bytes <= most || POOL._dropTextures === undefined) return { textures: 0, bytes: 0 };
  const latest = idle.reduce((at, texture) => Math.max(at, drawnAt(texture)), NEVER_DRAWN);
  const stale = (texture: Texture): boolean => !isWords(texture) && (drawnAt(texture) === NEVER_DRAWN || drawnAt(texture) < latest);
  const out: Words = { textures: 0, bytes: 0 };
  for (const list of idleLists()) {
    const gone = list.filter(stale);
    if (gone.length === 0) continue;
    const stay = list.filter((texture) => !stale(texture));
    list.length = 0;
    list.push(...stay);
    out.textures += gone.length;
    out.bytes += gone.reduce((sum, texture) => sum + pixelBytes(texture), 0);
    POOL._dropTextures(gone, true);
  }
  return out;
}

/** Lets every idle texture of the library's pool go, a word's and a filter's: at a turn of the holding, when what is drawn changes whole. */
function spillAll(): void {
  TexturePool.clear();
}

/** The painters that stand, for the count of the words on their stages and of those they keep off them (`ScreenPainter.ahead`). */
const PAINTERS = new Set<{ root: Container; keptOff(): Iterable<Text> }>();

/** The textures of words held now: those idle in the pool, those of the words on a painter's stage and those of the words a painter keeps off it, each texture once. */
export function wordsHeld(): Words {
  const shown = new Set<Texture>();
  const walk = (holder: Container): void => {
    // The library notes a word's texture on the word once it has drawn it, a renderer a note.
    if (holder instanceof Text) for (const drawn of Object.values(holder._gpuData as Record<number, { texture?: Texture } | undefined>)) if (drawn?.texture) shown.add(drawn.texture);
    for (const child of holder.children) walk(child);
  };
  for (const painter of PAINTERS) { walk(painter.root); for (const kept of painter.keptOff()) walk(kept); }
  const idle = idleWords();
  return { textures: idle.textures + shown.size, bytes: idle.bytes + [...shown].reduce((sum, texture) => sum + pixelBytes(texture), 0) };
}

/** A quarter of a full turn, in the canvas's angles. */
const QUARTER_TURN = Math.PI / 2;

/** How many bands the soft edge inside a frame is drawn in (a fineness of the drawing, no number of the game). */
const SHADOW_STEPS = 12;

/**
 * THE ROW'S WORD OF ITS WINDOW (the lead's ruling of Dec 4, 2026, 11:30 PM MT: "a row of the kit's register may
 * carry the word of a window's family, read in kit-register.ts and obeyed by the loader, and such a row is
 * fetched and decoded in that family alone; a row without the word is as today"). The teller gives the family
 * of the window the page is drawn in now, or null where it is not known yet. The kit reads it at boot and at
 * EVERY telling (`Kit.hold`): a row of another family is not asked of the loader, so it is neither fetched nor
 * decoded, and one held from a family the window has since left is let go at the next telling.
 * PICKS: a kit given no teller, and one whose teller answers null, loads every row, as before the word (no
 * painting is ever bare for a family not told); the family is read at a ride's telling and at the time over one
 * as at the menus', so one rule holds for a painting of any time. NOT DONE HERE: a window that turns between two
 * tellings (a phone laid on its side at a menu) shows the stand-in of its new family's row until the app tells
 * the word again; the app tells (src/app, not this file's).
 */
export type WindowTeller = () => Family | null;

/**
 * THE ROW'S WORD OF ITS LAND (R225 of kit/REQUESTS.md; the lead's mail g3p24 of Dec 10, 2026, 2:39 PM MT: "a row
 * bearing the word land is loaded only while that land is the one the standing screen shows, and is let go at a
 * change of land ... the eight whole land pictures ... cannot stand in the menus all at once"). The teller gives
 * the `code` of the land the standing screen shows (src/data/levels.json), or null where it shows none. The kit
 * reads it at boot and at EVERY telling (`Kit.hold`), as the window's family: a row of another land is not asked
 * of the loader, so it is neither fetched nor decoded; one held from a land the screen has since left is let go
 * at the next telling; and a row of a land that is not the one told is not taken ahead, not named among what a
 * screen lacks and not fetched at a screen's asking (`Kit.take`, `Kit.lacks`, `Kit.ask`).
 * PICKS (the form mailed to the kit builder and the prober, Dec 10, 2026, 3:07 PM MT): a kit given no teller of
 * the land, and one whose teller names none, fetches NO row with the word: not as the window's word, where no
 * teller loads all, for the reason of this word is the memory. ONE LAND'S ROWS ALONE STAND AT EVERY INSTANT (the
 * prober's word of Dec 10, 2026, 3:12 PM MT, whose ledger counts the rows of one land alone: "let the left land
 * go first (the stand-in ground until the new has come)"): at a telling the rows of a land that is not the one
 * told go BEFORE the told land's are fetched, not after as a window that turned, and the screen that stands is
 * drawn again on its stand-in until the new painting has come; a row of a left land still on its way at the
 * change is not held when it comes. To undo: give the kit no teller and write no row with the word.
 * NOT DONE HERE: the telling. The app says which land the standing screen shows and tells the kit again when
 * it changes (src/app, not this file's); until it does a row with the word stays its stand-in.
 */
export type LandTeller = () => string | null;

/**
 * THE ROW'S WORD OF ITS PAGE (the keeper's row O3483; the lead's ruling kt110 (4) of Dec 12, 2026: "the page
 * paintings that never stand together (the Ending, the forge, Mount won and the like) are held ONE AT A TIME:
 * the app takes a page painting up when its page opens and lets it go when the page closes ... THE MEASURE
 * NEVER COUNTS LESS THAN THE APP HOLDS: the test shows the first painting let go before the second is held").
 * The teller gives the `id` of the screen that stands (src/data/ui), or null where none is told. The kit reads
 * it at boot and at EVERY telling (`Kit.hold`), AND NOT BETWEEN: the page the kit obeys is the one last read
 * (`pageTold`). A row whose list of screens (`KitPart.screens`) does not name that page is not asked of the
 * loader, so it is neither fetched nor decoded; one held from a page since left is let go at the next telling;
 * and such a row is not taken ahead, not named among what a screen lacks and not fetched at a screen's asking
 * (`Kit.take`, `Kit.lacks`, `Kit.ask`).
 * PICKS (the scaffold builder's): a kit given no teller of the page, and one whose teller names none, fetches
 * NO row with the word, as with the land, for the reason of this word is the memory. ONE PAGE'S ROWS ALONE
 * STAND AT EVERY INSTANT, BY THE KIT ITSELF: at a telling the rows the told page does not lay go BEFORE the told
 * page's are fetched, and the screen that stands is drawn again on its stand-in until the new painting has
 * come; a row of a left page still on its way at the change is not held when it comes; a row both pages lay
 * stays, neither let go nor fetched again; and a page that stands but is NOT YET TOLD is not open (not as the
 * land, which is read as it is asked): were it open, a screen laid ahead of the telling (the kit in two parts,
 * while the rest comes) would take its painting up beside the one not yet let go. To undo: give the kit no
 * teller of the page and write no row with the word.
 * NOT DONE HERE: the telling. The app says which screen stands and tells the kit again when it changes
 * (src/app, not this file's); until it does a row with the word stays its stand-in.
 */
export type ScreenTeller = () => string | null;

/**
 * The kit of a register: its pictures and its face are loaded once, in a browser; nothing is asked for a
 * register with nothing, and nothing outside a browser unless `io` is given.
 */
export function kitOf(register: KitRegister, io: KitIo | null = typeof document !== 'undefined' ? browserIo(register) : null, frees: boolean = CARD_FREED_AT_RIDE, teller: WindowTeller | null = null, behind = false, atHand: boolean = ITEMS_AT_THE_HAND, lands: LandTeller | null = null, pages: ScreenTeller | null = null): Kit {
  // THE ROW'S WORD OF ITS WINDOW (`WindowTeller`): the family now, read at boot and at every telling; null where none is told.
  const family = (): Family | null => (teller === null ? null : teller());
  // THE ROW'S WORD OF ITS LAND (`LandTeller`): the land the standing screen shows now; null where none is told or none is shown.
  const land = (): string | null => (lands === null ? null : lands());
  // THE ROW'S WORD OF ITS PAGE (`ScreenTeller`): the screen that stands, as last read: at boot, here, and at
  // every telling (`hold`), not between; null where none is told.
  let pageTold: string | null = pages === null ? null : pages();
  const textures = new Map<string, Texture>();
  let face = STAND_IN_FACE;
  let stamp = 0;
  const waits: Promise<void>[] = [];
  const faults: string[] = [];
  const watchers = new Set<() => void>();
  const own = new Set(addressesOf(register));
  // THE ROW'S WORD OF ITS LAND AND OF ITS PAGE: the register's pictures that the land and the page told now
  // leave the kit (a row without either word, a row of that land, a row that page lays; by address, whatever
  // the window: a picture another row reads too is among them). Worked out once a land and a page: it is asked
  // at every picture that comes and at every asking of a screen.
  let landedOf: string | null | undefined;
  let pagedOf: string | null | undefined;
  let landedNow = new Set<string>();
  const landed = (): Set<string> => {
    const here = land();
    if (here !== landedOf || pageTold !== pagedOf) { landedOf = here; pagedOf = pageTold; landedNow = new Set(addressesOf(register, null, here, pageTold)); }
    return landedNow;
  };
  // The pictures on their way, each once: a picture asked again while it comes is that same coming.
  const coming = new Map<string, Promise<void>>();
  const load = (from: KitIo, address: string): Promise<void> => {
    const going = coming.get(address);
    if (going !== undefined) return going;
    const comes = from.load(address).then((texture) => {
      coming.delete(address);
      // A single picture let go while it was on its way (`hold` with a ride's list) is not held when it comes.
      if (!own.has(address) && !wanted.has(address)) { void from.unload(address).catch(() => undefined); return; }
      // Nor is a row of a land or of a page the screen left while it was on its way (`LandTeller`, `ScreenTeller`: one land's rows alone, one page's).
      if (own.has(address) && !landed().has(address)) { void from.unload(address).catch(() => undefined); return; }
      textures.set(address, texture);
      stamp += 1;
      const failed = faults.indexOf(address);
      if (failed >= 0) faults.splice(failed, 1);
    }, () => { coming.delete(address); if (!faults.includes(address)) faults.push(address); });
    coming.set(address, comes);
    return comes;
  };
  // THE KIT IN TWO PARTS (`Kit.take`): a kit made behind asks for nothing here; its pictures are taken, and the rest told.
  if (io !== null && !behind) for (const address of addressesOf(register, family(), land(), pageTold)) waits.push(load(io, address));
  // THE FACE OF THE WORDS, on its way from here: `faced` when it has come or failed (true where none is asked for).
  let faced = true;
  let faceComes: Promise<void> = Promise.resolve();
  if (typeof document !== 'undefined') {
    const display = register.fonts.display;
    if (display !== undefined && typeof FontFace !== 'undefined') {
      // The face's own figures are old-style; the screens were composed with the styles' features (lining, tabular).
      const font = new FontFace(display.family, `url(${JSON.stringify(addressOf(display.file))})`, { weight: display.weights, ...(display.features !== undefined ? { featureSettings: display.features } : {}) });
      faced = false;
      faceComes = font.load().then((loaded) => {
        document.fonts.add(loaded);
        face = `${JSON.stringify(display.family)}, ${STAND_IN_FACE}`;
        stamp += 1;
        faced = true;
      }, () => { faults.push(addressOf(display.file)); faced = true; });
      waits.push(faceComes);
    }
  }
  // THE REST (`Kit.rest`): every picture of the window not held and not on its way, the rows of a ride first,
  // a gang of `REST_AT_ONCE` on their way at once; a kit not made behind has none (all were asked for above).
  let rested = false;
  let restCome: () => void = () => undefined;
  const restComes = new Promise<void>((come) => { restCome = come; });
  const ready: Promise<void> = Promise.all(behind && io !== null ? [...waits, restComes] : waits).then(() => { rested = true; });
  // The list of the rest and how far the gang has gone through it; null until the rest is told.
  let queue: string[] | null = null;
  let reached = 0;
  let going = 0;
  // The coming of the telling that stands: the first is `ready`; `rest` told after `short` has one of its own.
  let round: Promise<void> = ready;
  let roundCome: () => void = restCome;
  // THE REST CUT SHORT (`Kit.short`): while `cut`, a row that is not of `rides` (a ride's or the time's over one) is not asked for but noted in `skipped`.
  let cut = false;
  let rides = new Set<string>();
  let skipped: string[] = [];
  const next = (): void => {
    if (io === null || queue === null) return;
    while (going < REST_AT_ONCE && reached < queue.length) {
      const address = queue[reached++]!;
      // One held, one that failed or one on its way (taken ahead) is not asked for a second time.
      if (textures.has(address) || faults.includes(address) || coming.has(address)) continue;
      if (cut && !rides.has(address)) { skipped.push(address); continue; }
      going += 1;
      void load(io, address).then(() => { going -= 1; next(); });
    }
    // The gang has gone through the list: what was taken ahead and is still on its way is waited for as well.
    if (going === 0 && reached >= queue.length) { const come = roundCome; void Promise.all([...coming.values()]).then(come); }
  };
  /** The list of the first telling: the rows of a ride first, then every other of the window. */
  const begin = (): void => {
    const mine = family();
    const here = land();
    const first = heldIn(register, RIDE, mine, here, pageTold);
    const seen = new Set(first);
    rides = new Set(heldIn(register, OVER_RIDE, mine, here, pageTold));
    queue = [...first, ...addressesOf(register, mine, here, pageTold).filter((address) => !seen.has(address))];
  };
  const rest = (): Promise<void> => {
    if (!behind || io === null) return ready;
    // Told again and not cut short: the same coming.
    if (queue !== null && !cut) return round;
    if (queue === null) begin();
    else {
      // Told after `short`: the rows left are asked for, before what the gang had not reached; a kit that was whole is not until they have come.
      queue = [...skipped, ...queue.slice(reached)];
      reached = 0;
      skipped = [];
      if (rested) {
        rested = false;
        round = new Promise<void>((come) => { roundCome = come; }).then(() => { rested = true; });
      }
    }
    cut = false;
    next();
    return round;
  };
  const short = (): Promise<void> => {
    if (!behind || io === null) return ready;
    cut = true;
    if (queue === null) { begin(); next(); }
    return round;
  };
  /** The rows `bring` asks for now (`Kit.toBring`): those skipped by the cut that are neither held, on their way nor failed. */
  const toBring = (): string[] => io === null || io.keep === undefined ? [] : skipped.filter((address) => !textures.has(address) && !coming.has(address) && !faults.includes(address));
  const bring = (): Promise<void> => {
    if (io === null || io.keep === undefined) return Promise.resolve();
    const keep = (address: string): Promise<void> => io.keep!(address).catch(() => undefined);
    const list = toBring();
    return new Promise<void>((done) => {
      let flying = 0;
      let reachedOf = 0;
      const more = (): void => {
        while (flying < REST_AT_ONCE && reachedOf < list.length) {
          flying += 1;
          void keep(list[reachedOf++]!).then(() => { flying -= 1; more(); });
        }
        if (flying === 0 && reachedOf >= list.length) done();
      };
      more();
    });
  };
  const take = (addresses: readonly string[]): Promise<void> => {
    if (io === null) return Promise.resolve();
    const open = landed();
    // The face is waited for with them: a screen laid on what it took is laid in the face of its words.
    return Promise.all([faceComes, ...addresses.filter((address) => open.has(address) && !textures.has(address) && !faults.includes(address)).map((address) => load(io, address))]).then(() => undefined);
  };
  const lacks = (addresses: readonly string[]): string[] => {
    if (io === null) return [];
    const open = landed();
    return addresses.filter((address) => open.has(address) && !textures.has(address) && !faults.includes(address));
  };
  const tally = (): { asked: number; come: number } => {
    // While the rest is cut short (`Kit.short`) the rows left are not asked for and are not counted: the count is of what the wait waits for.
    const all = addressesOf(register, family(), land(), pageTold).filter((address) => !cut || rides.has(address) || textures.has(address) || faults.includes(address) || coming.has(address));
    return { asked: all.length, come: all.filter((address) => textures.has(address) || faults.includes(address)).length };
  };
  let last = ready;
  let at: Hold | null = null;
  let turns = 0;
  // THE RIDE'S PICTURES ON THE CARD (`Kit.card`): the page's call, and each picture the ride told holds there with the library's word of it as it was.
  let toCard: ((picture: Texture) => void) | null = null;
  const onCard = new Map<Texture, boolean>();
  // THE BITMAPS CLOSED (`Kit.card` with `closes`, O1871): the page's leave, and each picture closed with the library's word of it as it was before the kit first held it on the card.
  let closes = false;
  const shut = new Map<Texture, boolean>();
  // THE ITEM PICTURES AT THE HAND (`ITEMS_AT_THE_HAND`): the list of the ride told, what the page told as
  // coming and the painter as laid at the last picture drawn, and each single picture a hand has on the card
  // with the library's word of it as it was.
  let listed: ReadonlySet<string> | null = null;
  let toCome: readonly string[] = [];
  let laidLast: ReadonlySet<string> = new Set();
  const shown = new Map<string, { picture: Texture; was: boolean }>();
  const handedSo: Handed = { sent: 0, most: 0, drawnFirst: 0, freed: 0 };
  const sendAll = (): void => {
    if (toCard === null) return;
    const names = new Map([...textures].map(([address, picture]) => [picture, address] as const));
    for (const [picture, was] of onCard) {
      let lies = true;
      try { toCard(picture); } catch { lies = false; /* the library lays it in the frame that first draws it */ }
      // It lies on the card and is held there: its bitmap is a second copy nothing reads again (O1871). One that was not sent keeps its bitmap: the library lays it from that.
      const address = names.get(picture);
      if (lies && closes && address !== undefined && !shut.has(picture) && io?.carded?.(address) === true) shut.set(picture, was);
    }
    for (const held of shown.values()) {
      try { toCard(held.picture); } catch { /* the library lays it in the frame that first draws it */ }
    }
  };
  const again = (): Promise<void> => {
    // After the telling that stands, so that no picture is let go under it.
    last = last.catch(() => undefined).then(async () => {
      const from = io;
      if (from === null || from.again === undefined) return;
      await Promise.all([...textures].filter(([, picture]) => shut.has(picture) && !picture.destroyed).map(([address, picture]) => from.again!(address).then((has) => {
        if (!has || picture.destroyed || textures.get(address) !== picture) return;
        const was = shut.get(picture) ?? true;
        shut.delete(picture);
        // The library's own word for a picture changed by another hand: a card that holds its empty copy takes it anew.
        picture.source.update();
        let lies = toCard !== null;
        try { toCard?.(picture); } catch { lies = false; }
        if (lies && closes && from.carded?.(address) === true) { shut.set(picture, was); return; }
        // Not closed anew: it has its bitmap, and is the library's to let go again unless a ride holds it on the card.
        if (!onCard.has(picture)) picture.source.autoGarbageCollect = was;
      }).then(undefined, () => undefined)));
    });
    // It never fails: a picture that did not come stays as it was, and the page goes on.
    return last.then(undefined, () => undefined);
  };
  /** A single picture of the list is held on the card for a hand, the library's word of it kept; false where the kit has it not. */
  const keep = (address: string): boolean => {
    const picture = textures.get(address);
    if (picture === undefined || picture.destroyed) return false;
    shown.set(address, { picture, was: picture.source.autoGarbageCollect });
    picture.source.autoGarbageCollect = false;
    return true;
  };
  const shows = (told: readonly string[]): void => { if (atHand) toCome = [...told]; };
  const beat = (laid: Iterable<string>): void => {
    if (!atHand) return;
    const list = listed;
    // Outside a ride, in a ride told with no list, and on a page that gave no call: as before.
    if (at !== RIDE || list === null || toCard === null) return;
    const of = (address: string): boolean => list.has(address) && !own.has(address);
    laidLast = new Set([...laid].filter(of));
    const send = (address: string): boolean => {
      if (!keep(address)) return false;
      try { toCard?.(shown.get(address)!.picture); } catch { /* the library lays it in the frame that first draws it */ }
      handedSo.sent += 1;
      return true;
    };
    let now = 0;
    // What this picture draws goes first, all of it: the library would lay it in this drawing.
    for (const address of laidLast) if (!shown.has(address) && send(address)) { now += 1; handedSo.drawnFirst += 1; }
    // Else ONE of what is coming.
    if (now === 0) for (const address of toCome) if (of(address) && !shown.has(address) && send(address)) { now += 1; break; }
    handedSo.most = Math.max(handedSo.most, now);
    // The hand closed: what is neither told nor laid any more is let go; what the knight holds is told on.
    const told = new Set(toCome);
    for (const [address, held] of [...shown]) {
      if (told.has(address) || laidLast.has(address)) continue;
      shown.delete(address);
      // (A picture whose bitmap is closed stays on the card: nothing could lay it there again.)
      if (!held.picture.destroyed && !shut.has(held.picture)) { held.picture.source.autoGarbageCollect = held.was; held.picture.source.unload(); }
      handedSo.freed += 1;
    }
  };
  // THE ROWS ASKED FOR AND NOT HELD (`Kit.unheld`): what a painter asked for under a ride's holding that the
  // holding does not name. `rows`: every row of the window and the land at the telling that stands; `named`:
  // those of them its holding keeps; `counted`: those counted since that telling; `tellings`: the tellings
  // begun and not yet carried out (an asking meanwhile is not counted).
  const unheld: string[] = [];
  let rows: ReadonlySet<string> = new Set();
  let named: ReadonlySet<string> = new Set();
  let counted = new Set<string>();
  let tellings = 0;
  // The layings that are not shown, begun and not ended (`Kit.aside`): an asking meanwhile is not counted.
  let asides = 0;
  const aside = (on: boolean): void => { asides = on ? asides + 1 : Math.max(0, asides - 1); };
  const give = (address: string): Texture | undefined => {
    const texture = textures.get(address);
    if (texture !== undefined) given?.add(address);
    if (texture === undefined && io !== null && tellings === 0 && asides === 0 && at !== null && at !== MENUS && rows.has(address) && !named.has(address) && !counted.has(address)) {
      counted.add(address);
      unheld.push(address);
    }
    return texture;
  };
  const hold = (word: Hold, asked?: readonly string[]): Promise<void> => {
    // What the kit has or has on its way at the telling itself, before the page draws on (`quiet`).
    const had = new Set([...textures.keys(), ...wanted.keys()]);
    // A telling begun: until it is carried out, a row asked for is not counted (`Kit.unheld`).
    tellings += 1;
    // What the kit gives from here to the end of the telling's own turn (`given`, `quiet`): the pictures of a
    // screen that is laid after the telling, before the page's turn is over.
    const since = new Set<string>();
    given = since;
    void Promise.resolve().then(() => { if (given === since) given = null; });
    // A call that failed (a loader that threw) does not stop the calls after it.
    last = last.catch(() => undefined).then(async () => {
      const turned = word !== at;
      // A RIDE LEFT (`RIDE_LEFT_FREES_SINGLES`): the word turns to the menus' from a ride's time.
      const left = RIDE_LEFT_FREES_SINGLES && turned && word === MENUS && at !== null;
      // A RIDE BEGUN WHILE ANOTHER TIME'S SCREEN STANDS (`quiet`, below): the word turns to the ride's.
      const begun = turned && word === RIDE;
      // THE MENUS TOLD AT THE MENUS, or first (a window that turned to another family): what the family left
      // held stays until the new family's has come, so the screen that stands is never drawn without its painting.
      const stays = left || (word === MENUS && (at === null || at === MENUS));
      // THE REST CUT SHORT (`Kit.short`): the menus told after a ride end the cut, and every row of the window
      // is loaded, as before; told first or at the menus while it stands (the boot's telling, answered when
      // the short rest has come) they ask for none of the rows left.
      if (turned && word === MENUS && at !== null) { cut = false; skipped = []; }
      const shortened = cut && word === MENUS;
      at = word;
      if (turned) turns += 1;
      if (io === null) { if (turned) spillAll(); return; }
      // A ride told with no list keeps the pictures of the time over it (the pick at `Kit.hold`).
      const mine = family();
      const here = land();
      // THE PAGE IS READ HERE, in this telling's own turn (`ScreenTeller`): what the page before left held goes below, before any of this page's is fetched.
      if (pages !== null) pageTold = pages();
      const held = new Set(heldIn(register, word === RIDE && asked === undefined ? OVER_RIDE : word, mine, here, pageTold).filter((address) => !shortened || rides.has(address) || textures.has(address) || coming.has(address)));
      // What this telling's holding names of the rows of the window and the land, and a new count of the rows asked for beside it (`Kit.unheld`).
      rows = new Set(addressesOf(register, mine, here));
      named = held;
      counted = new Set();
      // A ride told with its list: the single pictures follow the list, those of it loaded with the rest below.
      if (word === RIDE && asked !== undefined) {
        const list = new Set(asked);
        for (const address of [...wanted.keys()]) if (!list.has(address)) wanted.delete(address);
        for (const address of list) if (!wanted.has(address)) wanted.set(address, load(io, address));
      }
      // A ride left asks for none of its single pictures any more: one still on its way is not held when it comes.
      if (left) wanted.clear();
      const letGo = async (): Promise<void> => {
        // A SCREEN OF THE RIDE LAID IN THE TELLING'S OWN TURN (`quiet`, below; row O3070): a picture the time
        // before had, that the list does not name and that the kit gave after the telling, stays: it is counted
        // a late ask here, once, and is held through the ride as a late ask is, with nothing fetched.
        if (begun) for (const address of since) if (textures.has(address) && !held.has(address) && !wanted.has(address)) { late.push(address); wanted.set(address, Promise.resolve()); }
        const gone = [...textures.keys()].filter((address) => !held.has(address) && !wanted.has(address));
        if (gone.length === 0) return;
        for (const address of gone) textures.delete(address);
        stamp += 1;
        // The screen that is left is drawn again without them; what that drawing asks for is not fetched back.
        leaving = left;
        // The screen a ride begins under is drawn again without them too, and asks for none of them back (`quiet`).
        quiet = begun ? new Set(gone.filter((address) => had.has(address))) : null;
        try { for (const redraw of [...watchers]) redraw(); } finally { leaving = false; quiet = null; }
        await Promise.all(gone.map((address) => io.unload(address).catch(() => undefined)));
      };
      // ONE LAND'S ROWS ALONE, ONE PAGE'S (`LandTeller`, `ScreenTeller`): what a land or a page that is not the
      // one told left held goes before the told one's is fetched, whatever stays beside it; the screen that
      // stands is drawn again on its stand-in.
      const open = landed();
      // What a screen asked for while its page stood (`ask`) is asked no more once that page has been left:
      // kept among the wanted it would be fetched again below, and decoded beside the told page's painting.
      for (const address of [...wanted.keys()]) if (own.has(address) && !open.has(address)) wanted.delete(address);
      const leftLand = [...textures.keys()].filter((address) => own.has(address) && !open.has(address));
      if (leftLand.length > 0) {
        for (const address of leftLand) textures.delete(address);
        stamp += 1;
        for (const redraw of [...watchers]) redraw();
        await Promise.all(leftLand.map((address) => io.unload(address).catch(() => undefined)));
      }
      if (!stays) await letGo();
      // The words of the time before go with its pictures, before the pictures of this time are made.
      if (turned) spillAll();
      await Promise.all([...held, ...wanted.keys()].filter((address) => !textures.has(address)).map((address) => load(io, address)));
      // A ride left: its single pictures go when the menus' own have come, so the screen that is left keeps its pictures until the menus can be drawn. A turn at the menus: the same of the family left.
      if (stays) await letGo();
      // What the ride before held on the card is the library's to let go again, as it was (`Kit.card`).
      // But a picture whose bitmap is closed (`Kit.card` with `closes`) stays on the card while the kit holds it: nothing could lay it there again.
      for (const [picture, was] of onCard) if (!picture.destroyed && !shut.has(picture)) picture.source.autoGarbageCollect = was;
      onCard.clear();
      for (const picture of [...shut.keys()]) if (picture.destroyed) shut.delete(picture);
      // So is what a hand held there (`ITEMS_AT_THE_HAND`); a ride left takes with it what it was told and what it laid.
      for (const held of shown.values()) if (!held.picture.destroyed && !shut.has(held.picture)) held.picture.source.autoGarbageCollect = held.was;
      const near = new Set(left ? [] : [...toCome, ...laidLast, ...shown.keys()]);
      shown.clear();
      if (left) { toCome = []; laidLast = new Set(); }
      const list = word === RIDE && asked !== undefined ? new Set(asked) : null;
      listed = list;
      if (word === RIDE) {
        const rides = new Set(heldIn(register, RIDE, mine, here, pageTold));
        for (const [address, texture] of textures) {
          if (texture.destroyed) continue;
          const single = asked !== undefined && wanted.has(address);
          // What the ride can show, the rows of a ride and the single pictures of its list, stays on the card through it.
          if (rides.has(address) || (single && !atHand)) {
            // (Of a picture closed in a ride before, the library's word as it was before the kit first held it.)
            onCard.set(texture, shut.get(texture) ?? texture.source.autoGarbageCollect);
            texture.source.autoGarbageCollect = false;
          // `ITEMS_AT_THE_HAND`: of the list's single pictures the telling holds there only what the ride left off
          // showing (a screen of over behind a pause was closed): what was told or laid last. The rest go at their hand.
          } else if (single && atHand && list !== null && list.has(address) && near.has(address)) keep(address);
          // The card's copy of what a going ride never draws (`CARD_FREED_AT_RIDE`): the picture stays the kit's.
          else if (frees && !shut.has(texture)) texture.source.unload();
        }
        sendAll();
      }
    });
    // The telling carried out, or failed: a row asked for from now is counted again.
    const done = (): void => { tellings -= 1; };
    void last.then(done, done);
    return last;
  };
  const watch = (redraw: () => void): (() => void) => { watchers.add(redraw); return () => { watchers.delete(redraw); }; };
  // The pictures asked for (`Kit.ask`): each is on its way, has come, or failed and waits for the next `hold`.
  const wanted = new Map<string, Promise<void>>();
  // THE LATE ASKS (`Kit.late`): what a screen asked for inside a ride that the kit neither held nor had on its way.
  const late: string[] = [];
  // True while the painters draw the screen a ride is left from, its single pictures gone (`hold`).
  let leaving = false;
  /**
   * A RIDE TOLD WHILE A SCREEN OF THE TIME BEFORE IT STANDS (the lead's order of Dec 11, 2026, 2:36 AM MT, the
   * red of the fifth round; tests/ui/paint-ride-from-menu.test.ts). The telling lets go what the ride neither
   * holds nor lists and has every painter draw again; the screen that still stands (the Loadout a ride is begun
   * from, the screen of a ride's end) then lacks its own single pictures and asked for them, the word held was
   * the ride's already, and each was counted a late ask, fetched back and held through the ride. So: while the
   * painters draw again at a telling that TURNS to the ride, an asking for a picture that this telling has just
   * let go AND that the kit had, or had on its way, when the ride was told (`had`, read in the telling's own
   * turn) is not heard: it is not counted, not fetched and not held. Every other asking is heard as before,
   * in that drawing too (a screen of the ride laid after the telling, in the page's same turn, that lacks a
   * picture: counted and served) and at every drawing after it (the Pause, a Level up, the Treasure show).
   * A ride LEFT is `leaving`, as it was.
   * PICK J32 (the lead's g3p32 (2), "The cure over it, yours to choose", names no word turned from): a turn to
   * a ride from ANY word (a menu, a ride that is over) is such a turn (`begun`); a ride left is not. To undo:
   * `begun` from the menus' word alone.
   * PICK (the order names what must hold and leaves the cure to this file's owner): the pictures go where they
   * went, before the ride's own are waited for, so no picture of a menu is held beside a ride's any longer than
   * before (the lead's order of Dec 6, 2026, 5:32 AM MT: "no frame holds both"); the screen under the telling
   * is drawn without them exactly as it was drawn without its ROWS before this cure (`heldIn`), in the same
   * drawing.
   * A SCREEN OF THE RIDE THAT DRAWS A PICTURE THE TIME BEFORE THE TELLING HAD and the list does not name (row
   * O3070; tests/ui/paint-ride-screen-keeps-picture.test.ts). This rule used to leave it out: the screen, laid
   * in the page's own turn after the telling, was drawn with the picture, lost it at the telling, was not heard
   * in that drawing and asked at its next one. Now the kit notes what it gives from the telling to the end of
   * the telling's own turn (`given`): of what the telling would let go, a picture given in that time is one a
   * screen laid after the telling draws, and it STAYS (`hold`, `letGo`): never gone, so the screen is never
   * drawn without it, nothing is fetched back, and it is counted a late ask at the telling, once (the list
   * lacks it; `Kit.late`). PICK (the row asks that the case be held and names no way): by the turn, since an
   * asking carries no word of who asks; a screen that stood BEFORE the telling and is drawn again by it is the
   * screen the ride is begun from, and is not heard, as above. NOT HELD: a screen of the ride laid in a LATER
   * turn while the telling is not yet answered (the page lays none: src/app/game.ts waits for `world.holding`).
   */
  let quiet: ReadonlySet<string> | null = null;
  // What the kit has given since the last telling, to the end of that telling's own turn; null after it.
  let given: Set<string> | null = null;
  const ask = (address: string): void => {
    if (io === null || leaving || quiet?.has(address) === true || wanted.has(address)) return;
    // A row of a land or of a page that is not the one told is not fetched at a screen's asking (`LandTeller`, `ScreenTeller`).
    if (own.has(address) && !landed().has(address)) return;
    if (at === RIDE) late.push(address);
    wanted.set(address, load(io, address));
  };
  const asked = (): Promise<void> => Promise.all([...wanted.values()]).then(() => undefined);
  const card = (send: (picture: Texture) => void, leave = false): void => {
    toCard = send;
    closes = leave;
    // A ride told before the page had its renderer is sent now.
    sendAll();
  };
  return { register, texture: give, face: () => face, stamp: () => stamp, ready, faults: () => faults, hold, turn: () => turns, words: wordsHeld, watch, ask, asked, late: () => late, unheld: () => unheld, aside, card, again, take, rest, short, bring, toBring, whole: () => rested, lacks, tally, faced: () => faced, shows, beat, handed: () => ({ ...handedSo }) };
}

/**
 * How many pictures of the rest of a kit made behind are on their way at once (`Kit.rest`). A picture a screen
 * takes while the rest comes is asked for at once; the browser serves what was asked first, so the fewer of the
 * rest stand before it, the sooner it comes. PICK (no line of the plan names a number; kit/03-METHOD.md l.184
 * has only "never stall the frame while secondary assets load"): six, the count of files most browsers fetch
 * from one site at once over the older protocol; a number of the loading, none of the game.
 */
export const REST_AT_ONCE = 6;

/**
 * THE PICTURES A SCREEN ASKS THE KIT FOR (the kit in two parts, `Kit.take`): every address a painting of
 * `composed` asks the kit for, sorted, each once. No rule of the painting is said a second time here: the
 * painter itself lays the screen, on a root of its own that no stage holds, with a kit that hears what is
 * asked; nothing is drawn, no picture is made and none is asked of the loader (a single picture a screen asks
 * for by `Kit.ask` is not asked for here either). A painting short of a picture may ask for less than it will
 * with the picture (a fill's well is not asked for where its track is missing): the page asks again when what
 * was taken has come, until the screen lacks nothing.
 */
export function asksOf(kit: Kit, composed: Composed): string[] {
  const asked = new Set<string>();
  const hears: Kit = { register: kit.register, texture: (address) => { asked.add(address); return kit.texture(address); }, face: kit.face, stamp: kit.stamp, ready: kit.ready, faults: kit.faults };
  const painter = new ScreenPainter(hears);
  // No picture shows this laying: what it asks for is not counted among the rows not held (`Kit.aside`).
  kit.aside?.(true);
  try { painter.show(composed, null, null); } finally { painter.destroy(); kit.aside?.(false); }
  return [...asked].sort();
}

/**
 * A browser's loader for a register: the bytes of the pictures a ride lets go (the register's rows of hold
 * "menus" and "over", and every single picture asked for: every address `heldIn` does not hold in a ride) are kept, so the menus come back with no network.
 * A register that lets nothing go keeps nothing and is loaded by the canvas's own loader, as before.
 */
function browserIo(register: KitRegister): KitIo {
  const stays = new Set(heldIn(register, 'run'));
  const goes = addressesOf(register).filter((address) => !stays.has(address));
  // A browser that cannot make a picture of bytes itself is loaded as before (its menus are fetched again).
  return goes.length === 0 || typeof createImageBitmap !== 'function' ? ASSETS : keptIo((address) => !stays.has(address));
}

let committed: Kit | null = null;
/** The kit committed in the tree, loaded on its first use; `teller` (heard at that first use alone) tells the family of the page's window (`WindowTeller`), `behind` (heard then alone as well) makes it in two parts (`Kit.take`), and `atHand` (heard then alone too) is the switch of the item pictures where the page says it (`ITEMS_AT_THE_HAND`; unsaid: the switch's own word). */
export function committedKit(teller: WindowTeller | null = null, behind = false, atHand: boolean = ITEMS_AT_THE_HAND, lands: LandTeller | null = null, pages: ScreenTeller | null = null): Kit {
  committed ??= kitOf(COMMITTED, undefined, undefined, teller, behind, atHand, lands, pages);
  return committed;
}

/** The part of a composed item, where compose.ts tells it (an item of a layout's `part`). */
const pieceOf = (item: Item): Piece | undefined => (item as { piece?: Piece }).piece;
/** The track a fill lies in, told on the fill's item: the track's piece and the rect the track is drawn in. */
const trackOf = (item: Item): { piece: Piece; rect: Rect } | undefined => (item.kind !== 'text' ? item.well : undefined);
/** The treatment of the styles a word is drawn in, told on the word's item by its name (compose.ts: the style's own, or the dead label's). */
const treatmentOf = (item: Item & { kind: 'text' }): string | undefined => item.treatment;
/**
 * The strings of a word that are drawn in another colour, told on the word's item (`hl`: the element's strings
 * and its `hl_color`, else the styles'; the composer's to hand, the lead's ruling of Dec 4, 2026, 5:09 AM MT).
 * Null where the item carries none or no string of it is a letter.
 */
const litOf = (item: Item & { kind: 'text' }): Lit | null => {
  const lit: Lit | undefined = item.hl;
  return lit !== undefined && lit.words.some((word) => word !== '') ? lit : null;
};
/**
 * The lines of a word as the compose tool's page lays them, in the pixels of the word's own canvas: `top` is
 * where the first line begins under the canvas's top (over it where negative), `height` all the lines, each
 * `line` high. The page centres the FACE's rise and fall on each line (the baseline lies half the line and half
 * of rise less fall under the line's top); the canvas lays a line from the rise of four letters it measures
 * (`laid.ascent`; `laid.content` their rise and fall), centred only where the line is the taller. MEASURED Dec 3,
 * 2026 on the record's proof of hud wave, upright phone: the page's words stood about a tenth of their size
 * lower than the proof's; by this box they stand where the page's own CSS lays them. With no face to measure
 * (`face` null: no canvas) the lines are the canvas's own box, as before.
 *
 * The page is laid in POINTS and shown larger (compose.py l.1583: the viewport in points, `device_scale_factor`
 * the pixels of a point), and the browser lays a line in whole points: the face's rise and fall are whole at the
 * word's size in points, and of what the line is taller than the two, half goes over the rise, FLOORED to a whole
 * point. So where the face is told in points (`unit`) the baseline lies `(floor(half) + rise) * unit` under the
 * line's top. MEASURED Dec 3, 2026 in the build's own browser with the kit's face: a 14 pt word in a 21 pt room at
 * 3 px a point stands on rows 256 to 284, the same word at 42 px in a 63 px room on 258 to 286; the record's
 * proof of hud wave, upright phone, has `624` on 256 to 284 and the page had it on 259 to 287.
 */
export interface LineBox { top: number; height: number; /** What the canvas is wider than its letters, at their right: a shadow's reach. None where not given. */ spare?: number; /** The first line's baseline under the line's top, where the face was told in points: the browser puts a baseline on a whole point. */ base?: number; /** The pixels of a point, told with `base`. */ unit?: number }
/** A face's rise and fall. With `unit` (the pixels of a point) the two are the face's at the word's size in points, whole as the browser rounds them. */
export interface FaceLine { rise: number; fall: number; unit?: number }
// The browser's layout counts in parts of a point; a half that is a whole point but for the arithmetic's last digit stays whole (src/ui/strip-words.ts `baseUnder`, `LAYOUT_PARTS`: one sum for the painter and for the composer's reckoning of main's line).
export function lineBox(line: number, lines: number, laid: { ascent: number; content: number }, face: FaceLine | null): LineBox {
  const more = line * (Math.max(1, lines) - 1);
  if (face === null) return { top: 0, height: Math.max(line, laid.content) + more };
  const under = baseUnder(line, face);
  return { top: laid.ascent + Math.max(0, (line - laid.content) / 2) - under, height: line + more, ...(face.unit !== undefined ? { base: under, unit: face.unit } : {}) };
}

/** Where a word's canvas is put so its lines stand in the room as told: left, middle or right; top, middle or foot. `width` is the canvas's, drawn; `fit` the scale it is drawn at. */
export function wordPlace(rect: Rect, align: 'left' | 'center' | 'right', valign: 'top' | 'middle' | 'bottom', width: number, box: LineBox, fit: number): { x: number; y: number } {
  const h = box.height * fit;
  const top = valign === 'top' ? rect.y : valign === 'bottom' ? rect.y + rect.height - h : rect.y + (rect.height - h) / 2;
  const x = align === 'left' ? rect.x : align === 'right' ? rect.x + rect.width - width : rect.x + (rect.width - width) / 2;
  // The browser puts a line's baseline on a whole POINT of its layout, then the letters on it: the same here, the baseline first, then the canvas.
  // MEASURED Dec 3, 2026 in the build's browser, twelve words of 12 to 34 pt at 1, 2 and 3 px a point: each baseline on the row this gives.
  const unit = box.unit ?? 1;
  // The canvas draws its own letters on a whole row, a half going down (MEASURED the same day: filled at 60.5 the last row of ink is 60, at 60.375 it is 59).
  const y = box.base === undefined ? Math.round(top - box.top * fit) : Math.round(Math.round((top + box.base * fit) / unit) * unit - Math.round(box.top + box.base) * fit);
  return { x: Math.round(x), y };
}

/**
 * Where a word's canvas is put, by all the painter's rules of a word alone (`ScreenPainter.word`). `drawn`: the
 * string the canvas draws; `letters`: the width of its letters in the canvas, the letter spacing after the last
 * letter counted (as a browser counts it); `spacing`: that spacing; `fit`: the scale the canvas is drawn at;
 * `oneLine`: the canvas drew one line; `byLine`: the word is set up and down by its line though it is marked.
 */
export function wordSpot(item: Pick<Item & { kind: 'text' }, 'rect' | 'align' | 'valign' | 'sizePx' | 'weight' | 'ink' | 'caps' | 'lift'>, drawn: string, letters: number, spacing: number, box: LineBox, fit: number, oneLine: boolean, byLine: boolean): { x: number; y: number } {
  // A word set by its ink (a word of the run's top strip, src/ui/strip-words.ts): the middle of its letters'
  // ink at the middle of its room, both ways, where the face's ink is told and the canvas's baseline is known.
  const inked = item.ink === true && box.base !== undefined ? wordInk(drawn, item.sizePx, item.weight) : null;
  const at = inked !== null ? inkPlace(item.rect, inked, letters - spacing, box.top + box.base!, fit) : wordPlace(item.rect, item.align, item.valign, letters * fit, box, fit);
  // A word in the middle of its box (the composer's mark, `caps`) that is drawn on one line: up and down, the middle of its
  // capitals' height at the middle of its box, where the canvas's baseline is known (the same ruling, (1)).
  const caps = inked === null && !byLine && item.caps === true && oneLine && box.base !== undefined ? capsOf(item.sizePx, item.weight) : null;
  // ACROSS THE SAME (the rule of the lead of Dec 7, 2026, 1:00 PM MT: "up and down and across"): a word so marked
  // and set in the middle has the middle of its INK at the middle of its box. By its letters, the spacing after the
  // last one counted, its ink stood left by half that spacing and half of what its last letter's own margin is more
  // than its first's (MEASURED Dec 8, 2026 on the built page: 2.5 px, the gold button's word of Title and Credits
  // on the upright phone). Left by its letters: a word whose first or last letter the face's table does not tell.
  const across = caps !== null && item.align === 'center' ? wordInk(drawn, item.sizePx, item.weight) : null;
  // A word with a tail is set `lift` higher, clear of the foot of its plate's face (the composer's tail rule).
  return { x: across !== null ? inkColumn(item.rect, across, letters - spacing, fit) : at.x, y: caps !== null ? inkRow(item.rect, caps, box.top + box.base!, fit) - (item.lift ?? 0) : at.y };
}

/** How a word's lines are made and its letters spaced. */
export interface Laying { /** The page breaks the lines itself, at the room's width. */ wrap: boolean; /** The word may stand on more lines than one. */ many: boolean; /** Between the letters, in px of the word's size (0: none). */ spacing: number; /** The string the canvas draws: the word's lines with a line end between them where they are told, else its text. */ drawn: string }
/**
 * A word whose lines are told (`told`: the record's lines of it, src/ui/line-break.ts, by the composer) is not
 * wrapped by the page: the canvas would break it by its own measure, at other places. Its `text` stays the words
 * as given; the lines are drawn, a line end between them. Its letter spacing is its `tracking`, in em of its
 * size (styles.json `tracking_em`, compose.py l.944 `letter-spacing`).
 */
export function layingOf(item: { text: string; lines: number; sizePx: number; told?: readonly string[]; tracking?: number }): Laying {
  const many = item.lines > 1;
  const told = item.told;
  return { wrap: many && told === undefined, many, spacing: (item.tracking ?? 0) * item.sizePx, drawn: told !== undefined ? told.join('\n') : item.text };
}

/** A shadow of the styles as the canvas casts one: its lengths times `unit` (the word's size for em, the layout's unit for its px), its reach and the way it falls. */
export interface Soft { color: number; alpha: number; blur: number; distance: number; angle: number }
export function softOf(shadow: Shadow | null, unit: number): Soft | null {
  if (shadow === null) return null;
  return { color: shadow.color.color, alpha: shadow.color.alpha, blur: shadow.blur * unit, distance: Math.hypot(shadow.dx, shadow.dy) * unit, angle: Math.atan2(shadow.dy, shadow.dx) };
}

/** A face's own rise and fall at a size and weight (the canvas's font line), as the browser lays its lines; null with no canvas to ask. */
type Pen = { font: string; measureText(text: string): { fontBoundingBoxAscent: number; fontBoundingBoxDescent: number } };
let pen: Pen | null | undefined;
const faces = new Map<string, { rise: number; fall: number } | null>();
function faceOf(font: string): { rise: number; fall: number } | null {
  if (pen === undefined) pen = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  if (pen === null) return null;
  let face = faces.get(font);
  if (face === undefined) {
    pen.font = font;
    const m = pen.measureText(' ');
    face = Number.isFinite(m.fontBoundingBoxAscent) && Number.isFinite(m.fontBoundingBoxDescent) ? { rise: m.fontBoundingBoxAscent, fall: m.fontBoundingBoxDescent } : null;
    faces.set(font, face);
  }
  return face;
}

/**
 * The ramp of a treatment's fill down the lines of a word's canvas: laid again on each line, or once down all of
 * them where the row says so. One a treatment, box and count of lines, shared by the words that have the three.
 */
const ramps = new Map<string, FillGradient>();
export function rampFill(name: string, dress: Dress, box: LineBox, lines: number): FillGradient {
  const n = dress.perLine ? Math.max(1, lines) : 1;
  const key = JSON.stringify([name, box.top, box.height, n]);
  let ramp = ramps.get(key);
  if (ramp === undefined) {
    // In the canvas's own pixels (`global`), so the ramp lies on the page's lines and not on the canvas's box.
    ramp = new FillGradient({ type: 'linear', start: { x: 0, y: box.top }, end: { x: 0, y: box.top + box.height }, textureSpace: 'global', colorStops: rampDown(dress.fill, n).map((stop) => ({ offset: stop.at, color: stop.color })) });
    ramps.set(key, ramp);
  }
  return ramp;
}

/**
 * The holder of an item that carries a `clip` (src/ui/compose.ts: a word or a mark kept in a window that cuts,
 * a list or a pane, and reaching past it: lore grown past a pane's foot, a chip's word past its row). The item
 * is drawn whole and the holder shows no more of it than the part the composer names, in window pixels.
 */
export class Cut extends Container {
  readonly window: Graphics;
  constructor(readonly clip: Rect, drawn: readonly Container[]) {
    super();
    this.window = new Graphics().rect(clip.x, clip.y, clip.width, clip.height).fill();
    for (const one of drawn) this.addChild(one);
    this.addChild(this.window);
    this.mask = this.window;
  }
}

/**
 * A word with lit strings (src/ui/lit.ts): the word in its own colour and a copy of it in the lit colour, the
 * same letters at the same place and scale, each with the word's shadow. The copy is shown inside the bands of
 * the lit runs and the word outside them, so every pixel is the one's or the other's as it would stand alone.
 * The bands are in the pixels the two are placed in. The words go back to the pool by `release`.
 */
export class LitWord extends Container {
  readonly inside: Graphics;
  readonly outside: Graphics;
  constructor(readonly word: Text, readonly lit: Text, readonly bands: readonly Rect[]) {
    super();
    this.inside = new Graphics();
    this.outside = new Graphics();
    for (const band of bands) {
      this.inside.rect(band.x, band.y, band.width, band.height);
      this.outside.rect(band.x, band.y, band.width, band.height);
    }
    this.inside.fill();
    this.outside.fill();
    this.addChild(word, lit, this.inside, this.outside);
    lit.mask = this.inside;
    word.setMask({ mask: this.outside, inverse: true });
  }
  /** The two words, each without its mask and out of this holder. */
  release(): Text[] {
    this.word.mask = null;
    this.lit.mask = null;
    this.removeChild(this.word, this.lit);
    return [this.word, this.lit];
  }
}

/**
 * What is drawn of a fill is shown only inside a shape: the well of its track. The shape is the holder's last child
 * and masks it by its own alpha (`by`). The mask is asked by its name and not through `mask`: Pixi masks by alpha
 * only where the mask is a Sprite (`AlphaMask.test`) and by the drawn boxes of anything else, so a shape laid in
 * slices, as its track is, would show the fill in its whole box. SEEN so on the experience bar with the kit's own
 * shape, Dec 3, 2026: the fill's left end stood square across the well's pointed end.
 */
export class Shaped extends Container {
  readonly by: AlphaMask;
  constructor(readonly shape: Container, drawn: readonly Container[]) {
    super();
    for (const one of drawn) this.addChild(one);
    this.addChild(shape);
    this.by = new AlphaMask({ mask: shape });
    this.addEffect(this.by);
  }
  /** The shape, out of this holder and no longer its mask: the well of a bar is kept (`ScreenPainter.wellOver`); the holder is then let go. */
  release(): Container {
    this.removeEffect(this.by);
    this.removeChild(this.shape);
    return this.shape;
  }
}

/**
 * A GUEST CUT TO A WORD'S LETTERS (`ScreenPainter.guest`, `by`): the guest's own Container and, last, a copy of
 * the word in one colour, laid on the holder by its light. The guest is not the painter's: `release` takes it
 * out whole and gives the copy back for the pool; the holder is then let go.
 */
export class Guested extends Container {
  readonly by: AlphaMask;
  constructor(readonly guest: Container, readonly shape: Text) {
    super();
    this.addChild(guest, shape);
    this.by = new AlphaMask({ mask: shape });
    this.addEffect(this.by);
  }
  release(): Text {
    this.removeEffect(this.by);
    this.removeChild(this.guest, this.shape);
    return this.shape;
  }
}

/**
 * A band of a fade's mask: its box, and how much of the row shows at its left and at its right edge (0 none, 1 all);
 * with `down`, a band of a list's soft ends (`endBands`), at its top and at its foot.
 */
export interface Band { rect: Rect; from: number; to: number; down?: true }

/**
 * The bands of the mask of a row that fades at its window's sides (src/ui/compose.ts, `Fade`; research/round7/
 * compose/SCHEMA.md l.627: "the row is clear at the window's edge and whole at that width inward, in a straight
 * ramp"): the ramp at the left, the whole middle, the ramp at the right, from `top` down `height`. A side with no
 * fade has no band; two fades wider than the window between them meet in its middle.
 */
export function fadeBands(fade: Fade, top: number, height: number): Band[] {
  const { x, width } = fade.rect;
  const asked = Math.max(0, fade.left) + Math.max(0, fade.right);
  const fit = asked > width && asked > 0 ? width / asked : 1;
  const left = Math.max(0, fade.left) * fit;
  const right = Math.max(0, fade.right) * fit;
  const bands: Band[] = [];
  if (left > 0) bands.push({ rect: { x, y: top, width: left, height }, from: 0, to: 1 });
  if (width - left - right > 0) bands.push({ rect: { x: x + left, y: top, width: width - left - right, height }, from: 1, to: 1 });
  if (right > 0) bands.push({ rect: { x: x + width - right, y: top, width: right, height }, from: 1, to: 0 });
  return bands;
}

/**
 * THE SOFT END OF A CUT LIST (row O1740 of work/OWED.md; src/ui/compose.ts, `SoftEnds`; the lead's ruling of Dec 6,
 * 2026, 4:21 AM MT, as the row holds it: "a soft fade over the last 24 px at a cut edge"; of 4:27 AM MT: "a rule
 * of the painter, drawn by code"): the bands of the mask of a list that scrolls up and down, from `left` across
 * `width`. At an edge that cuts a thing of the list, a straight ramp `length` long (the kit's length at the
 * list's scale, public/assets/ui/kit/register.json `list_fade.pt`; no number of it is typed here), clear at the
 * window's edge and whole at that length inward, so that none of the list stands on its last row (the kit's own
 * measure of it: tests/world/kit/lay_measure.mjs, `softEnd`); the whole middle between. An edge that cuts nothing
 * has no ramp, and the whole band reaches one length past it (what the painter lays past a box there, a shadow
 * or a glow, stays as it was). Two ramps longer than the window between them meet in its middle.
 */
export function endBands(ends: SoftEnds, length: number, left: number, width: number): Band[] {
  const { y, height } = ends.rect;
  const long = Math.max(0, length);
  const asked = (ends.top ? long : 0) + (ends.bottom ? long : 0);
  const fit = asked > height && asked > 0 ? height / asked : 1;
  const top = ends.top ? long * fit : 0;
  const foot = ends.bottom ? long * fit : 0;
  const start = ends.top ? y + top : y - long;
  const end = ends.bottom ? y + height - foot : y + height + long;
  const bands: Band[] = [];
  if (top > 0) bands.push({ rect: { x: left, y, width, height: top }, from: 0, to: 1, down: true });
  if (end - start > 0) bands.push({ rect: { x: left, y: start, width, height: end - start }, from: 1, to: 1, down: true });
  if (foot > 0) bands.push({ rect: { x: left, y: y + height - foot, width, height: foot }, from: 1, to: 0, down: true });
  return bands;
}

/** The mask's two inks: none of the row shows under the first, all of it under the second (Pixi's mask reads the red). */
const CLEAR = 0x000000;
const WHOLE = 0xffffff;
const inkOf = (share: number): number => (share > 0 ? WHOLE : CLEAR);
const bytesOf = (ink: number): number[] => [(ink >> 16) & 0xff, (ink >> 8) & 0xff, ink & 0xff, 0xff];

/**
 * The two ramps of a mask, as pictures: one row of three dots (clear, whole, clear), and of it the stretch from the
 * middle of a dot to the middle of the next. Stretched over a band, the picture's own smoothing is the straight
 * ramp from the one ink to the other, edge to edge. Made of bytes, so it asks no canvas; one for every mask.
 * `down`: the same three dots one under another, for the ramps of a list's soft ends (`endBands`), which run down.
 */
interface Ramps { rise: Texture; fall: Texture }
let rampPictures: (Ramps & { down: Ramps }) | null = null;
function rampsOf(): Ramps & { down: Ramps } {
  if (rampPictures === null) {
    const dots = [CLEAR, WHOLE, CLEAR];
    const bytes = (): Uint8Array => new Uint8Array(dots.flatMap(bytesOf));
    const source = new BufferImageSource({ resource: bytes(), width: dots.length, height: 1, scaleMode: 'linear', addressMode: 'clamp-to-edge' });
    const upright = new BufferImageSource({ resource: bytes(), width: 1, height: dots.length, scaleMode: 'linear', addressMode: 'clamp-to-edge' });
    const half = 1 / 2;
    rampPictures = {
      rise: new Texture({ source, frame: new Rectangle(half, 0, 1, 1) }), fall: new Texture({ source, frame: new Rectangle(1 + half, 0, 1, 1) }),
      down: { rise: new Texture({ source: upright, frame: new Rectangle(0, half, 1, 1) }), fall: new Texture({ source: upright, frame: new Rectangle(0, 1 + half, 1, 1) }) },
    };
  }
  return rampPictures;
}
/** The pieces of a mask, one a band on the band's box: a ramp's picture where the band's two edges differ, a plain shape where they do not. */
function layBands(ramp: Container, bands: readonly Band[]): void {
  for (const band of bands) {
    const { x, y, width, height } = band.rect;
    if (band.from === band.to) { ramp.addChild(new Graphics().rect(x, y, width, height).fill(inkOf(band.from))); continue; }
    const ramps = band.down === true ? rampsOf().down : rampsOf();
    const piece = new Sprite(band.from < band.to ? ramps.rise : ramps.fall);
    piece.position.set(x, y);
    piece.width = width;
    piece.height = height;
    ramp.addChild(piece);
  }
}

/**
 * The holder of the things one window keeps of a row that fades at its sides (`Item.fade`, the same object on each
 * of them): one mask a window. The things are drawn as they would be without it, each cut word or mark in its own
 * `Cut`; the mask is the holder's last child (`ramp`), a piece a band of `bands`, and is laid on the holder by its light
 * (`by`), so nothing is laid over the ground and what lies under the row shows through as it is.
 * With a window that cuts sideways only, "what hangs out over and under the window (a ring, a glow) stays whole
 * there and fades with the row at the sides" (the same line): the mask is as high as the things it holds and the
 * window, and as much again of the window's height over and under them.
 * PICK (research/round7/compose/SCHEMA.md l.627 names no reach for what hangs out): the window's own height over
 * and under the things' boxes, for a shadow or a glow the painter lays past a box. Pixi draws the mask into a
 * picture of its own size on every frame, so it is not made as high as the page.
 */
export class Faded extends Container {
  readonly ramp = new Container();
  readonly by: AlphaMask;
  bands: Band[] = [];
  private top: number;
  private bottom: number;
  constructor(readonly fade: Fade) {
    super();
    this.top = fade.rect.y;
    this.bottom = fade.rect.y + fade.rect.height;
    this.by = new AlphaMask({ mask: this.ramp });
  }
  /** One more thing of the row is held: the mask reaches as far up and down as its box. */
  keep(item: Item): void {
    this.top = Math.min(this.top, item.rect.y);
    this.bottom = Math.max(this.bottom, item.rect.y + item.rect.height);
  }
  /** The mask laid, after the last thing of the row. */
  close(): void {
    const reach = this.fade.rect.height;
    this.bands = fadeBands(this.fade, this.top - reach, this.bottom - this.top + reach + reach);
    layBands(this.ramp, this.bands);
    this.addChild(this.ramp);
    this.addEffect(this.by);
  }
}

/**
 * The holder of the things a list that scrolls up and down keeps where its window cuts a thing of it (`Item.ends`,
 * the same object on each of them; row O1740 of work/OWED.md): one mask a list, laid as a fading row's is
 * (`Faded`): the things are drawn as they would be without it, each cut word or part in its own `Cut`; the mask
 * is the holder's last child (`ramp`), a piece a band of `bands` (`endBands`), laid on the holder by its light
 * (`by`), so nothing is laid over the ground and what lies under the list shows through as it is. `length`: the
 * kit's length of a soft end at this list's scale, in px.
 * PICK (research/round7/compose/SCHEMA.md l.627 names no reach for what hangs out, and its fade is a row's; the
 * ruling of the row names the length alone): the mask is as wide as the things it holds and the window, and one
 * soft end's length more at each side, for a shadow or a glow the painter lays past a box. Not the window's own
 * width, which a fading row's holder takes of its height: Pixi draws the mask into a picture of its own size on
 * every frame, and a list is most of a page wide. Cost: what the painter lays further than that past a row of a
 * list is cut there. To undo: `reach` below.
 * NOT MEASURED: what the one more masked picture a list costs a frame on a phone (the page was not ridden).
 */
export class Ended extends Container {
  readonly ramp = new Container();
  readonly by: AlphaMask;
  bands: Band[] = [];
  private left: number;
  private right: number;
  constructor(readonly ends: SoftEnds, readonly length: number) {
    super();
    this.left = ends.rect.x;
    this.right = ends.rect.x + ends.rect.width;
    this.by = new AlphaMask({ mask: this.ramp });
  }
  /** One more thing of the list is held: the mask reaches as far to each side as its box. */
  keep(item: Item): void {
    this.left = Math.min(this.left, item.rect.x);
    this.right = Math.max(this.right, item.rect.x + item.rect.width);
  }
  /** The mask laid, after the last thing of the list. */
  close(): void {
    const reach = this.length;
    this.bands = endBands(this.ends, this.length, this.left - reach, this.right - this.left + reach + reach);
    layBands(this.ramp, this.bands);
    this.addChild(this.ramp);
    this.addEffect(this.by);
  }
}

/**
 * How the stroke of an outlined word turns its corners: round, so the outline stands half its width out of a
 * letter at every corner and no further (the lead's order of Dec 5, 2026, 11:40 AM MT: "a round join ... for
 * every outlined word, not the clock alone").
 * PICK (no line of game-plan/SCREENS-run.md names the join of an outlined word's stroke; the order offers "a
 * round join (or a mitre limit that cannot spike)"): round, which no shape of a letter can make stand further
 * out. Cost: an outline's outer corners are round where the composed record's are square. To undo: this word.
 */
export const OUTLINE_JOIN: CanvasLineJoin = 'round';

/** The dots a side of a fading ground's picture: the painter's own fineness, not a number of the game. */
export const GLOW_SIDE = 256;
const BYTE_TOP = 0xff;
const CHANNELS = 4;

/**
 * The picture of a ground that fades round a middle (compose.ts `Radial`), over the item's rect: a square of
 * dots, each the gradient's colour at the dot's middle, as a page draws it (the colours are mixed with their
 * strength laid in, so a clear stop pulls no colour of its own into the fade). The bytes carry the strength laid
 * in; made of bytes, so it asks no canvas. A ground that is held off an oval (compose.ts `Radial.hold`) lays
 * nothing on a dot whose middle is inside the oval's clear radii, is whole at and past its whole radii, and
 * comes in evenly between the two along the line from the oval's middle.
 */
export function glowBytes(rect: Rect, glow: Radial, side: number = GLOW_SIDE): Uint8Array {
  const bytes = new Uint8Array(side * side * CHANNELS);
  const laid = glow.stops.map(({ at, paint }) => ({ at, a: paint.alpha, r: ((paint.color >> 16) & BYTE_TOP) * paint.alpha, g: ((paint.color >> 8) & BYTE_TOP) * paint.alpha, b: (paint.color & BYTE_TOP) * paint.alpha }));
  const first = laid[0]!;
  const last = laid[laid.length - 1]!;
  for (let row = 0; row < side; row += 1) {
    const y = (rect.y + ((row + 1 / 2) / side) * rect.height - glow.centre.y) / glow.radii.y;
    for (let col = 0; col < side; col += 1) {
      const x = (rect.x + ((col + 1 / 2) / side) * rect.width - glow.centre.x) / glow.radii.x;
      const t = Math.hypot(x, y);
      let from = first;
      let to = first;
      if (t >= last.at) { from = last; to = last; }
      else if (t > first.at) for (let i = 1; i < laid.length; i += 1) if (t <= laid[i]!.at) { from = laid[i - 1]!; to = laid[i]!; break; }
      const share = to.at > from.at ? (t - from.at) / (to.at - from.at) : 0;
      const kept = glow.hold === undefined ? 1 : keptBy(glow.hold, rect.x + ((col + 1 / 2) / side) * rect.width, rect.y + ((row + 1 / 2) / side) * rect.height);
      const mix = (a: number, b: number): number => (a + (b - a) * share) * kept;
      const at = (row * side + col) * CHANNELS;
      bytes[at] = Math.round(mix(from.r, to.r));
      bytes[at + 1] = Math.round(mix(from.g, to.g));
      bytes[at + 2] = Math.round(mix(from.b, to.b));
      bytes[at + 3] = Math.round(mix(from.a, to.a) * BYTE_TOP);
    }
  }
  return bytes;
}

/**
 * The share of a held ground's strength a point keeps (compose.ts `HeldOff`): nothing inside the clear oval, all of
 * it at and past the whole one, and between them the share of the way from the one to the other along the line
 * from the middle (the point is `inner` clear radii and `outer` whole radii out, so the clear oval's edge lies
 * 1 / inner of the way to the point and the whole one's 1 / outer).
 */
function keptBy(hold: HeldOff, x: number, y: number): number {
  const inner = Math.hypot((x - hold.centre.x) / hold.clear.x, (y - hold.centre.y) / hold.clear.y);
  if (inner <= 1) return 0;
  const outer = Math.hypot((x - hold.centre.x) / hold.whole.x, (y - hold.centre.y) / hold.whole.y);
  return outer >= 1 || outer >= inner ? 1 : (outer * (inner - 1)) / (inner - outer);
}

type Laid4 = { at: number; a: number; r: number; g: number; b: number };

/** What the painter reads of the seat a word stands by (`ScreenPainter.seatUnder`): the seat, its plate, where it is laid, where the room after its rule ends, and how far the plate's face is clear in a word's rows. */
/** The lines of a seated plate: each made once; how far they are moved together (`lead`), and of the line that is pushed that far its lean and the middle of its own room. */
type Stack = { lead: number; lean: number; letters: boolean; middle: number; from: number; clear: number; texts: Map<Item, Text> };
type SeatUnder = { of: SeatOf; plate: Item; laid: Seated; to: number | null; clearTo: ((top: number, foot: number) => number) | null; faceTo: ((top: number, foot: number) => number) | null };
const laidStops = (stops: Radial['stops']): Laid4[] => stops.map(({ at, paint }) => ({ at, a: paint.alpha, r: ((paint.color >> 16) & BYTE_TOP) * paint.alpha, g: ((paint.color >> 8) & BYTE_TOP) * paint.alpha, b: (paint.color & BYTE_TOP) * paint.alpha }));

/**
 * The picture of a ground of fading layers (compose.ts `Wash`), over the item's rect: a square of dots as
 * glowBytes makes, each the layers' colours at the dot's middle laid one over the other from the ground up, the
 * file's first on top, as a page draws a fill of several. The bytes carry the strength laid in.
 */
export function washBytes(rect: Rect, wash: Wash, side: number = GLOW_SIDE): Uint8Array {
  const bytes = new Uint8Array(side * side * CHANNELS);
  // From the lowest layer up.
  const layers = [...wash.layers].reverse().map((layer) => {
    const laid = laidStops(layer.stops);
    if ('radii' in layer) return { laid, t: (x: number, y: number): number => Math.hypot((x - layer.centre.x) / layer.radii.x, (y - layer.centre.y) / layer.radii.y) };
    const dx = layer.to.x - layer.from.x;
    const dy = layer.to.y - layer.from.y;
    const long = dx * dx + dy * dy;
    return { laid, t: (x: number, y: number): number => (long > 0 ? ((x - layer.from.x) * dx + (y - layer.from.y) * dy) / long : 0) };
  });
  const ground = wash.ground === null ? null : laidStops([{ at: 0, paint: wash.ground }])[0]!;
  for (let row = 0; row < side; row += 1) {
    const y = rect.y + ((row + 1 / 2) / side) * rect.height;
    for (let col = 0; col < side; col += 1) {
      const x = rect.x + ((col + 1 / 2) / side) * rect.width;
      let r = ground?.r ?? 0;
      let g = ground?.g ?? 0;
      let b = ground?.b ?? 0;
      let a = ground?.a ?? 0;
      for (const { laid, t } of layers) {
        const at = t(x, y);
        const first = laid[0]!;
        const last = laid[laid.length - 1]!;
        let from = first;
        let to = first;
        if (at >= last.at) { from = last; to = last; }
        else if (at > first.at) for (let i = 1; i < laid.length; i += 1) if (at <= laid[i]!.at) { from = laid[i - 1]!; to = laid[i]!; break; }
        const share = to.at > from.at ? (at - from.at) / (to.at - from.at) : 0;
        const over = from.a + (to.a - from.a) * share;
        r = from.r + (to.r - from.r) * share + r * (1 - over);
        g = from.g + (to.g - from.g) * share + g * (1 - over);
        b = from.b + (to.b - from.b) * share + b * (1 - over);
        a = over + a * (1 - over);
      }
      const dot = (row * side + col) * CHANNELS;
      bytes[dot] = Math.round(r);
      bytes[dot + 1] = Math.round(g);
      bytes[dot + 2] = Math.round(b);
      bytes[dot + 3] = Math.round(a * BYTE_TOP);
    }
  }
  return bytes;
}

/**
 * A fading ground as it lies in its own box, the box's corner at nothing and its far corner at one: two boxes
 * with the same picture have the same words, wherever they stand and however a list has slid them.
 */
function inBox(rect: Rect, ground: Radial | Wash): string {
  const DIGITS = 6;
  const near = (n: number): number => Number(n.toFixed(DIGITS));
  const px = (p: { x: number; y: number }) => [near((p.x - rect.x) / rect.width), near((p.y - rect.y) / rect.height)];
  const held = (hold: HeldOff | undefined) => (hold === undefined ? [] : [px(hold.centre), near(hold.clear.x / rect.width), near(hold.clear.y / rect.height), near(hold.whole.x / rect.width), near(hold.whole.y / rect.height)]);
  const one = (layer: Radial | Sweep) => ('radii' in layer ? ['r', px(layer.centre), near(layer.radii.x / rect.width), near(layer.radii.y / rect.height), layer.stops, ...held(layer.hold)] : ['s', px(layer.from), px(layer.to), layer.stops]);
  return JSON.stringify('layers' in ground ? [ground.layers.map(one), ground.ground] : one(ground));
}

/** The name a fading ground's picture goes by among what a painter has laid. */
export const GLOW = 'glow';

/**
 * A MOVE OF WHAT THE PAINTER LAID (`ScreenPainter.move`; the lead's order of Dec 6, 2026, 10:49 PM MT, the
 * treasure show's seam): everything laid of the depth `depth` (a binder's name, `Composed.depths`) is scaled by
 * `sx`, `sy` about the point `about` of the picture, then moved by `dx`, `dy`, and drawn at `alpha` of its own
 * light. The shape of src/ui/chest-show-look.ts `ChestShowMove`; the painter reads no drawer.
 */
export interface Move { depth: string; about: { x: number; y: number }; sx: number; sy: number; dx: number; dy: number; alpha: number }

/**
 * The holder of what the painter laid of one depth that moves: it stands on the painter's root in the place of
 * the depth's items, in their order, and is the one thing a move touches. With no move it stands as laid.
 */
export class Moved extends Container {
  constructor(readonly depth: string) {
    super();
    this.label = `moved:${depth}`;
  }
  /** As the move says: scaled about its point, then moved, at the move's share of its own light. None: as laid. */
  take(move: Move | undefined): void {
    this.pivot.set(move?.about.x ?? 0, move?.about.y ?? 0);
    this.position.set((move?.about.x ?? 0) + (move?.dx ?? 0), (move?.about.y ?? 0) + (move?.dy ?? 0));
    this.scale.set(move?.sx ?? 1, move?.sy ?? 1);
    this.alpha = move?.alpha ?? 1;
  }
}

/** What a painter has laid, in its order, with the things a fading row's holder, a soft-ended list's holder and a moved depth's holder keep in the holder's place. */
export function laidOf(root: Container): Container[] {
  return root.children.flatMap((child) => (child instanceof Moved ? laidOf(child) : child instanceof Faded || child instanceof Ended ? child.children.filter((inner) => inner !== child.ramp) : [child]));
}

/**
 * What makes a word's texture its own: its letters as drawn, size, weight, colour or treatment, the width it
 * wraps in, its lines' setting, the face, its shadow and spacing. Two words of one label are drawn from one
 * texture; a word whose label was not on the stage is a texture made in the frame it is first drawn.
 */
export function wordLabel(item: Item & { kind: 'text' }, face: string): string {
  const { wrap, spacing, drawn } = layingOf(item);
  const name = treatmentOf(item);
  const dress: Dress | null = treatmentDress(name);
  const cast = dress === null && item.unit !== undefined ? softOf(treatmentShadow(name), item.unit) : null;
  return JSON.stringify([drawn, Math.round(item.sizePx), item.weight, dress !== null ? name : item.color.color, wrap ? Math.round(item.rect.width) : 0, item.align, item.lineHeight, face, cast, spacing, item.unit ?? 0]);
}

/** A line of the focus ring: the rounded rectangle its middle runs on, and how wide it is drawn. With `cut` the corners are cut and not rounded: so far in from each corner along both sides (`octagonOf`). */
export interface RingLine { rect: Rect; radius: number; width: number; cut?: number }

/** How much a corner's cut grows for each unit its box grows by, so that the cut's line moves out as far as the sides do (compose.py l.1402, `g = 2 - 2 ** 0.5`): plane geometry, no number of the game. */
const CUT_GROWS = 2 - Math.SQRT2;

/** The eight corners of a box whose four corners are cut at 45 degrees, `cut` in from each corner along both sides (compose.py `octagon`, the same order): x and y in turn, the first right of the top left corner. */
export function octagonOf(rect: Rect, cut: number): number[] {
  const c = Math.max(0, cut);
  const [x0, y0, x1, y1] = [rect.x, rect.y, rect.x + rect.width, rect.y + rect.height];
  return [x0 + c, y0, x1 - c, y0, x1, y0 + c, x1, y1 - c, x1 - c, y1, x0 + c, y1, x0, y1 - c, x0, y0 + c];
}
/**
 * THE TWO LINES OF THE FOCUS RING (the lead's order of Dec 4, 2026, 7:40 PM MT: "the focus ring's dark line of
 * 1 ... as the kit's style has it, drawn by your painter in src/ui/paint.ts from the rectangle and width the
 * app's game.ts gives"). `focus` and `width` are the page's: the gold line is `width` wide and its middle runs
 * `width` outside `focus`, as before. The dark line is the style's `focus_ring.dark`, `dark_w` wide where the
 * gold is `gold_w` (so it is in the units the page gave the width in), and it lies against the gold's OUTER
 * edge, its corner round the same middle. READ in the kit's own drawing of the ring (research/round7/compose/
 * compose.py l.1399 to l.1408): the gold is a border from `offset` to `offset + gold_w` outside the control and
 * the dark is a spread shadow of `dark_w` round that border; with a cut corner, "the line between the box
 * grown by" `offset + gold_w + dark_w` "and the box grown by" `offset + gold_w`. The ring's reach of LR515
 * (7 pt: 3 and 3 and 1) counts it so.
 * `round`: the control is a round one (the kit's `50%` of compose.py l.1399: a seal, an ellipse, a ring), and
 * each line turns by half its own shorter side: a circle round a square control. The page says it
 * (`ScreenPainter.show`, the ring's `round`); a rectangle alone does not tell it.
 * `cut` (the lead's ruling of Dec 4, 2026, 11:12 PM MT, fault 4 of the ring's sheet; compose.py l.1400 to l.1406,
 * ruling 25 (d): "the focus ring of an element with cut corners is cut with it: the same two lines at the same
 * distances, each as thick along the cut as along the sides"): the control's own cut, in the units of `focus`,
 * never more than half its shorter side. Each line's middle is then a box of eight corners, its cut the
 * control's and what the middle lies outside the control times `CUT_GROWS`; the control is `focus` less what the
 * page grew it by (the style's offset less half the line: src/app/focus-ring.ts `ringAt`). A cut comes before
 * `round`, as in the kit (l.1400 is asked first). The page says it (`ScreenPainter.show`, the ring's `cut`).
 */
export function ringLines(focus: Rect, width: number, round: boolean = false, cut: number = 0): { gold: RingLine; dark: RingLine & { color: number } } {
  const grown = (by: number): Rect => ({ x: focus.x - by, y: focus.y - by, width: focus.width + by * 2, height: focus.height + by * 2 });
  // The gold's corner is the kit's: its outer edge round by the style's radius, offset and gold_w (compose.py l.1399), in the units of the width given.
  const gold: RingLine = { rect: grown(width), radius: ((styles.focus_ring.radius + styles.focus_ring.offset + styles.focus_ring.gold_w) * width) / styles.focus_ring.gold_w - width / 2, width };
  const line = (width * styles.focus_ring.dark_w) / styles.focus_ring.gold_w;
  // The dark line's middle: past the gold's outer half and its own inner half.
  const past = width / 2 + line / 2;
  const dark: RingLine & { color: number } = { rect: grown(width + past), radius: gold.radius + past, width: line, color: parsePaint(styles.focus_ring.dark)!.color };
  if (cut > 0) {
    // The control: the page's rectangle less what the page grew it by, so the gold's inner edge is the style's offset outside it.
    const grew = (styles.focus_ring.offset * width) / styles.focus_ring.gold_w - width / 2;
    const own = Math.min(cut, (Math.min(focus.width, focus.height) - grew * 2) / 2);
    for (const one of [gold, dark]) one.cut = Math.max(0, own + (focus.x - one.rect.x + grew) * CUT_GROWS);
    return { gold, dark };
  }
  if (round) for (const one of [gold, dark]) one.radius = Math.min(one.rect.width, one.rect.height) / 2;
  return { gold, dark };
}

/**
 * EVERY PROGRAM OF THE PAINTER IS MADE BEFORE A RIDE (the lead's ruling of Dec 4, 2026, 11:29 PM MT: "(a) every
 * program made before a ride (colour matrix, blur, mask, unbatched shape; at the painter's first show on the
 * Title): YES, yours, paint.ts, red first, moves no picture"; the packs' order, NO WAIT INSIDE A RIDE: "nothing
 * a ride can show ... is loaded or made at its first showing").
 * MEASURED before it (the built page, the stored ride la1-1-all-seed-0, the software card, by the clock): the
 * first Level up's second picture took 847 ms of script in the wide window, 949 on the iPad and 1,095 on the
 * upright phone; 649, 829 and 975 ms of it were the making of ONE program of the card, the colour matrix's
 * (a part in a state, an inked icon), which the painter first asked for there. Live it was made at the first
 * picture of a Pause instead (384 ms), with the program of a shape the library does not batch. The program
 * itself is 14 to 50 ms (the same card, a canvas a quarter the size): the rest is its first question to the
 * card, which the library asks at once and which waits for every picture still in the card's queue.
 * On: at the first drawing of a renderer that draws a painter's root (the library's `Container.onRender`, which
 * gives the renderer), the painter gives that renderer `warmPicture` to draw into a texture of its own, off
 * the screen, in the turn after that drawing; both are let go then. Once a renderer. Nothing of it is a child
 * of a painter's root and nothing is drawn onto the canvas, so no picture of a screen moves. Off: each program
 * is made in the frame that first draws a thing of its kind, as before.
 * NOT CURED HERE: a card that loses its programs (a lost context) makes each again at its first use.
 */
export const PROGRAMS_BEFORE_A_RIDE = true;

/** What the painter asks of the page's renderer: a thing drawn into a texture (the library's own `render`). */
export interface DrawsOff { render(options: { container: Container; target: Texture }): void }

/** The side of the texture the programs' picture is drawn into, in px, and the side of its things (a size of this drawing alone, no number of the game). */
const WARM_PX = 16;
const WARM_THING_PX = 4;

/**
 * One of each thing the painter draws by a program of the card other than the library's batch: a part under a
 * colour matrix and a blur (`inState`, an icon's ink), a thing masked by a picture's alpha (`Shaped`, `Faded`,
 * a lit word), a shape the library does not batch (a screen's many shapes in one `Graphics`), and a mesh the
 * library does not batch.
 * THE MESH (the lead's order of Dec 8, 2026, 5:02 AM MT, the trial of T59: "MADE INSIDE THE RIDE: step 16307,
 * screen chest: a program of 2045 + 700 letters ...; words new with it: mesh, uTextureMatrix"; "the program
 * is made before the ride, where the other 11 are made, for every Mesh the app draws"). The library lays a
 * mesh of few corners into its batch and draws one of more by the mesh's own program (`Mesh.batched`), which
 * the card made at the first chest: the lights of the Treasure show (src/app/chest-show-paint.ts) are such a
 * mesh. The program is one for every mesh that brings no program of its own, whatever its picture and its
 * corners, so one small mesh named `no-batch` makes it for all of them.
 */
export function warmPicture(): Container {
  const picture = new Container();
  const thing = (): Sprite => {
    const one = new Sprite(Texture.WHITE);
    one.position.set(WARM_THING_PX, WARM_THING_PX);
    one.setSize(WARM_THING_PX, WARM_THING_PX);
    return one;
  };
  const inState = thing();
  inState.filters = [new ColorMatrixFilter(), new BlurFilter({ strength: 1 })];
  // The thing and its mask are both children of a holder, as `Shaped` holds them: the library lets a child be
  // added to a Container alone (a Sprite given one makes it warn of a leave it will take away).
  const masked = new Container();
  const by = thing();
  masked.addChild(thing(), by);
  masked.addEffect(new AlphaMask({ mask: by }));
  const shape = new Graphics();
  shape.context.batchMode = 'no-batch';
  shape.rect(WARM_THING_PX, WARM_THING_PX, WARM_THING_PX, WARM_THING_PX).fill({ color: WHOLE });
  // One triangle beside the things: its three corners, each with its place in the picture, and their order.
  const far = WARM_THING_PX + WARM_THING_PX;
  const mesh = new Mesh({
    geometry: new MeshGeometry({ positions: new Float32Array([WARM_THING_PX, WARM_THING_PX, far, WARM_THING_PX, WARM_THING_PX, far]), uvs: new Float32Array([0, 0, 1, 0, 0, 1]), indices: new Uint32Array([0, 1, 2]) }),
    texture: Texture.WHITE,
  });
  mesh.geometry.batchMode = 'no-batch';
  picture.addChild(inState, masked, shape, mesh);
  return picture;
}

/** The renderers that have drawn the programs' picture: each once. */
const WARMED = new WeakSet<object>();

/** The first drawing of a renderer: the programs' picture is drawn by it in the turn after (never inside a drawing). */
function warm(renderer: unknown): void {
  if (!PROGRAMS_BEFORE_A_RIDE || typeof renderer !== 'object' || renderer === null || WARMED.has(renderer)) return;
  WARMED.add(renderer);
  if (typeof (renderer as Partial<DrawsOff>).render !== 'function') return;
  queueMicrotask(() => {
    const picture = warmPicture();
    const target = RenderTexture.create({ width: WARM_PX, height: WARM_PX });
    try { (renderer as DrawsOff).render({ container: picture, target }); } catch { /* each program is made at its first use, as before */ }
    picture.destroy({ children: true });
    target.destroy(true);
  });
}

/**
 * A MASK OF LIGHT INSIDE A HOLDER UNDER A MASK OF LIGHT (the kit builder's sight of Dec 10, 2026, 6:09 AM MT:
 * the Achievements of the Codex on the computer and the iPad stood with their rows over the header and the
 * tabs; the Settings' rows the same). A list that is cut keeps its things in one holder under a mask of light
 * (`Ended`); a bar's fill in it is held in its well by a second (`Shaped`, its shape no Sprite). The library
 * draws such a shape into a picture of its own first, and when that is done it goes back to the surface at
 * the top of its own stack, the canvas, and not to the picture the outer holder is being drawn into: its
 * filters bind their picture and put nothing on that stack (READ in pixi.js 8.23.0: lib/filters/
 * FilterSystem.mjs, `renderTarget.bind`; lib/rendering/mask/alpha/AlphaMaskPipe.mjs, `renderTarget.push` and
 * `pop`; lib/rendering/renderers/shared/renderTarget/RenderTargetSystem.mjs, `pop`). So every thing of the
 * list after its first fill was drawn straight on the canvas, cut by nothing and shifted by the holder's own
 * corner. MEASURED on the built page (tests/app/page-check.mjs `only=cut`): 22 screens of 81 in the four
 * windows drew outside their lists.
 * THE MEND: on a renderer that draws a painter's root, what stood bound before a `push` is noted (the
 * library's own `getBindState`), and after the matching `pop` it is bound again where the library went back
 * to something else. Where the two are the same, as they are for every drawing that is not inside a filter,
 * nothing more is done than the library does. Once a renderer; a renderer without these four calls is left
 * as it is.
 * PICK (no line of the plan names it; it is the painter's own): the library's fault is mended where it lies,
 * for every holder under a mask in a holder under a mask, and the soft end of a list (row O1740) stays. The
 * other way, a list with a fill in it cut hard as before O1740, would take the soft end from the Settings
 * and the Achievements. To undo: this word; the 22 screens then stand as measured.
 */
export const TARGETS_MENDED = true;

/** The library's keeper of the surface it draws into, as far as the mend reads it. */
interface Targets {
  readonly renderSurface: unknown;
  getBindState(): { target: unknown };
  bind(options: { target: unknown }): unknown;
  push(...told: unknown[]): unknown;
  pop(): unknown;
  renderStart(...told: unknown[]): unknown;
}

/** The keepers that are mended: each once. */
const MENDED = new WeakSet<object>();

/** The mend of `TARGETS_MENDED`, laid on a renderer's keeper of its surfaces. */
export function mendTargets(renderer: unknown): void {
  if (!TARGETS_MENDED || typeof renderer !== 'object' || renderer === null) return;
  const targets = (renderer as { renderTarget?: Targets | null }).renderTarget;
  if (typeof targets !== 'object' || targets === null || MENDED.has(targets)) return;
  MENDED.add(targets);
  const { push, pop, bind, getBindState, renderStart } = targets;
  if ([push, pop, bind, getBindState, renderStart].some((call) => typeof call !== 'function')) return;
  /** What stood bound before each push that waits for its pop; null where nothing was bound yet. */
  const stood: ({ target: unknown } | null)[] = [];
  // A picture begins: the library empties its stack and pushes the root, which no pop follows.
  targets.renderStart = function started(this: Targets, ...told: unknown[]): unknown {
    stood.length = 0;
    return renderStart.apply(this, told);
  };
  targets.push = function pushed(this: Targets, ...told: unknown[]): unknown {
    stood.push(this.renderSurface === null || this.renderSurface === undefined ? null : getBindState.call(this));
    return push.apply(this, told);
  };
  targets.pop = function popped(this: Targets): unknown {
    const back = pop.call(this);
    const was = stood.pop() ?? null;
    return was !== null && was.target !== this.renderSurface ? bind.call(this, was) : back;
  };
}

/** The first drawing of a renderer that draws a painter's root: its surfaces mended, its programs made. */
function first(renderer: unknown): void {
  mendTargets(renderer);
  warm(renderer);
}

/** The layer's name of a word's copy that a guest is cut to, and its one whole colour (a mask is read by its light). */
const SHAPE_LAYER = 'shape';
const SHAPE_PAINT: Paint = { color: 0xffffff, alpha: 1 };

/** The key of a screen laid ahead (`ScreenPainter.ahead`): the key of no screen shown, which is none or a list. */
const AHEAD_KEY = 'ahead';

export class ScreenPainter {
  readonly root = new Container();
  private key = '';
  /** The single pictures laid in the screen that stands (`art`), told to the kit at every showing (`Kit.beat`). */
  private readonly arts = new Set<string>();
  private pool = new Map<string, Text[]>();
  /** The crops of the floors' pictures, by picture and crop; one not used by the screen shown is let go. */
  private crops = new Map<string, Texture>();
  private used = new Set<string>();
  /** The pictures of the grounds that fade round a middle, by rect and gradient; one not used by the screen shown is let go. */
  private glows = new Map<string, Texture>();
  private glowsUsed = new Set<string>();
  /**
   * THE WELL OF A BAR IS PUT TOGETHER ONCE AND KEPT (row O1664 of work/OWED.md; tests/ui/bar-well-kept.test.ts,
   * floor reader 4's red): the shapes of the wells of the screen that stands, each in its holder (`wellsOn`),
   * and between a screen let go and the one laid after it the shapes taken out of their holders, by the well
   * they are the shape of (`wellsIdle`: the register's laying of it, whole, so a well in another place or of
   * another size is another well). A bar that stands in the screen laid after takes its own shape again
   * (`wellOver`); a shape no bar took is let go (`drain`).
   */
  private wellsOn: Shaped[] = [];
  private wellsIdle = new Map<string, Container[]>();
  /** The well a kept shape is the shape of, and the picture it was made with: a picture loaded anew makes a new shape. */
  private readonly wellKept = new WeakMap<Container, { key: string; texture: Texture }>();
  /**
   * WHAT WAS MADE AHEAD OF A SCREEN (`ahead`): every word made then, on the stage or off it (`aheadWords`);
   * those of them that lie off the stage, by their label (`aheadIdle`); the fading grounds, by their keys of
   * `glows` (`aheadGlows`). While a screen is laid ahead the kit hears nothing of it (`quiet`).
   */
  private aheadWords = new Set<Text>();
  private aheadIdle = new Map<string, Text[]>();
  private aheadGlows = new Set<string>();
  private quiet = false;
  /** The lines of each word made here, in its own canvas (`lineBox`). */
  private boxes = new WeakMap<Text, LineBox>();
  /** The words whose canvas holds one line: such a word, in the middle of its box, is set by its capitals (`word`). */
  private oneLine = new WeakSet<Text>();

  /** What was shown last, kept so the screen can be drawn again when the kit lets pictures go (`Kit.watch`). */
  private shown: [Composed | null, Rect | null, { color: number; width: number } | null, readonly Item[]] | null = null;
  private readonly unwatch: (() => void) | undefined;

  /** The turn of the kit's holding this painter last let its idle words go at, and the screen it last laid (without the kit's count). */
  private turn: number;
  private laid = '';
  /**
   * THE GUESTS OF THE PICTURE, by the depth each is seated at (`guest`). A guest is a Container that is not the
   * painter's (the paint of the Level Up moment, src/app/level-up-show.ts): it is seated among what the
   * painter lays, where the composed screen names its depth (`Composed.depths`), is never let go here, and is
   * in no picture whose screen does not name its depth.
   */
  private guests = new Map<string, { layer: Container; by: string | null }>();
  /**
   * THE MOVES OF THE PICTURE (`move`): the move that stands for each depth, the depths that were ever moved
   * (what is laid of one stands in a holder of its own from then on, `Moved`), and the holders of the screen
   * that is laid.
   */
  private moves = new Map<string, Move>();
  private movable = new Set<string>();
  private holders: Moved[] = [];

  constructor(private readonly kit: Kit = committedKit()) {
    this.unwatch = kit.watch?.(() => { if (this.shown !== null) this.show(...this.shown); });
    this.turn = kit.turn?.() ?? 0;
    PAINTERS.add(this);
    // The renderer that draws this root has its surfaces mended (`TARGETS_MENDED`) and makes the painter's programs
    // (`PROGRAMS_BEFORE_A_RIDE`) at its first drawing.
    this.root.onRender = first;
  }

  /**
   * The idle textures after a screen was laid: the first new screen after a turn of the holding lets every one
   * go (the words of the screen that stood at the turn lie idle only now); any other lets the words' go once
   * they weigh more than the cap, and a new screen the other users' by the same cap (`spillOthers`: those the
   * latest picture was not drawn through).
   * PICK: the others are held to the words' own cap, `IDLE_WORDS_BYTES`, the one figure this file holds for idle
   * textures (the plan gives the filters no share of its line, game-plan/STORES.md l.175). UNDO: a figure of
   * their own in the call below.
   */
  private spill(laid: string): void {
    const turn = this.kit.turn?.() ?? this.turn;
    const fresh = laid !== this.laid;
    this.laid = laid;
    if (turn !== this.turn && fresh) { this.turn = turn; spillAll(); return; }
    spillWords(IDLE_WORDS_BYTES);
    if (fresh) spillOthers(IDLE_WORDS_BYTES);
  }

  /** A word made and not drawn goes back to lie idle under its label: the next asked for like it is that one, and none is left behind. */
  private rest(text: Text): void {
    const list = this.pool.get(text.label) ?? [];
    list.push(text);
    this.pool.set(text.label, list);
  }

  /** A word that lies idle under a label, taken out of where it lay: one of the screen before, else one made ahead; none where none lies. */
  protected idle(label: string): Text | undefined {
    return this.pool.get(label)?.pop() ?? this.aheadIdle.get(label)?.pop();
  }

  /** The kit hears what the picture shown draws of the single pictures (`Kit.beat`); nothing of a screen laid ahead. */
  private tell(): void {
    if (!this.quiet) this.kit.beat?.(this.arts);
  }

  /**
   * WHAT IS MADE AHEAD OF A SCREEN (O1894; the row of the hand's first picture, tests/doorways/hand-paint.mjs:
   * "what a hand needs of such is made before the ride's clock begins (the land's first picture, which the
   * plan's line leaves out)"). MEASURED on main d84a114e, the computer's window: the picture a hand opens in
   * made 46 textures, wrote 226 texts on a canvas and worked two grounds out in script, all in that one picture.
   * `composed` is laid as a screen is, `draw` is called once while it stands (the caller has the page draw the
   * stage: the library makes each word's texture and lays every picture on the card in that drawing), and it
   * is taken off again: what stood before stands again, laid anew. From then on
   * - a word made in it is KEPT: when its screen leaves it lies off the stage (`aheadIdle`) and not in the pool
   *   that is let go at every screen, and a later screen that lays a word of its label takes it (`idle`), so
   *   at every showing after, not the first alone; no more of a label are kept than were made here;
   * - the library is told to leave a kept word's texture (READ in pixi.js 8.23.0, GCSystem.runOnResource: a
   *   word no picture drew for `gcMaxUnusedTime`, a minute, is unloaded unless its `autoGarbageCollect` is off);
   * - a fading ground made in it (`glow`) is kept in the same way.
   * The kit hears nothing of the screen laid ahead: no showing (`Kit.beat`) and no asking for a picture it does
   * not hold (`Kit.ask`), so no picture is fetched for it and none is held as shown.
   * With null, and at every new making ahead, what was made ahead before is let go: at once where it lies
   * idle, and with its screen where it stands in the one shown.
   * PICK (game-plan/STORES.md l.175, "A written ledger of picture memory, with a danger line at about 300 MB",
   * names no share of the lettering, and the pool's order of Dec 4 lets idle textures go at a turn of the
   * holding): what is kept here is not idle in the library's pool, so neither a turn nor the cap lets it go; it
   * is counted with the words held (`wordsHeld`, the page's ledger) and let go on the caller's word alone.
   * NOT DONE HERE: after the card's context was lost the library makes every word again at its next drawing
   * (CanvasTextPipe.contextChange), a kept word at the showing that next lays it.
   */
  ahead(composed: Composed | null, draw: () => void = () => undefined): void {
    this.letAhead();
    if (composed === null) return;
    const stood = this.shown;
    this.quiet = true;
    this.kit.aside?.(true);
    try {
      this.key = AHEAD_KEY;
      this.show(composed, null, null);
      draw();
      // A guest is its owner's (`guest`): no word of it is kept here.
      const guests = new Set([...this.guests.values()].map((guest) => guest.layer));
      const keep = (holder: Container): void => {
        if (guests.has(holder)) return;
        if (holder instanceof Text) { this.aheadWords.add(holder); holder.autoGarbageCollect = false; }
        for (const child of holder.children) keep(child);
      };
      keep(this.root);
      for (const key of this.glowsUsed) this.aheadGlows.add(key);
      // What stood stands again, laid anew: the key of no screen is the one set here.
      this.key = AHEAD_KEY;
      if (stood === null) this.show(null, null, null); else this.show(...stood);
      this.shown = stood;
    } finally {
      this.quiet = false;
      this.kit.aside?.(false);
    }
  }

  /** The words made ahead that lie off the stage (`wordsHeld` counts their textures). */
  keptOff(): Text[] {
    return [...this.aheadIdle.values()].flat();
  }

  /** What was made ahead is let go: an idle word at once, one that stands in the screen shown with its screen (the library's to let go again), a ground no screen shown uses at once. */
  private letAhead(): void {
    for (const list of this.aheadIdle.values()) for (const text of list) { this.aheadWords.delete(text); text.destroy(); }
    this.aheadIdle.clear();
    for (const text of this.aheadWords) text.autoGarbageCollect = true;
    this.aheadWords.clear();
    for (const key of this.aheadGlows) {
      if (this.glowsUsed.has(key)) continue;
      this.glows.get(key)?.destroy(true);
      this.glows.delete(key);
    }
    this.aheadGlows.clear();
  }

  /**
   * Seat a guest at a depth: from the next screen laid, `layer` stands in the picture where the composed
   * screen names the depth `depth` (before everything laid at it), straight on the painter's root, under no
   * mask and no filter of the painter's. With `by`, the name of another depth that is a word: the guest is
   * drawn only on that word's letters (`Guested`), and not at all where the screen lays no such word.
   * The guest stays its owner's: the painter adds it and takes it out, and lets nothing of it go.
   */
  guest(depth: string, layer: Container, by: string | null = null): void {
    this.guests.set(depth, { layer, by });
    this.key = '';
  }

  /**
   * Move what the painter laid, by the depths' names: the list is the whole of what moves now, and a depth it
   * does not name stands as laid. Told before `show`: a depth named for the first time is laid in a holder of
   * its own at that showing (the screen is laid anew once); after that a move costs no laying, it sets its
   * holder alone. A depth the screen does not name moves nothing. The painter reads no drawer and no clock:
   * the same list gives the same picture.
   */
  move(moves: readonly Move[]): void {
    this.moves = new Map(moves.map((one) => [one.depth, one]));
    for (const one of moves) {
      if (this.movable.has(one.depth)) continue;
      this.movable.add(one.depth);
      this.key = '';
    }
    for (const holder of this.holders) holder.take(this.moves.get(holder.depth));
  }

  /**
   * Draw the composed screen, and a ring round the control in focus (keys and controller). `over` are the
   * focused control's own parts that stand over its edge (the tags of a card): they are drawn again on the ring.
   * PICK (game-plan/GAME-PLAN-settings.md l.317, "a high-contrast warm-gold outer border", names no place for
   * the ring where a control's tags stand on its edge; game-plan/SCREENS-run.md l.1282, the ring's picture
   * is still to draw): the ring passes under the tags, as the card's own edge does.
   */
  show(composed: Composed | null, focus: Rect | null, ring: { color: number; width: number; /** The control in focus is a round one: the ring is round (`ringLines`). */ round?: boolean; /** The control in focus has cut corners: its cut, in the units of `focus` (`ringLines`). */ cut?: number } | null, over: readonly Item[] = []): void {
    this.shown = [composed, focus, ring, over];
    const laid = composed === null ? '' : JSON.stringify([composed.items, focus, focus === null ? 0 : over.length]);
    // What the page says of the ring is a part of the drawing: another width, or none, round the same control is drawn again.
    const key = composed === null ? '' : JSON.stringify([laid, this.kit.stamp(), focus === null ? null : ring, composed.depths ?? null]);
    if (key === this.key) { this.tell(); return; }
    this.key = key;
    const put = (child: Container): void => {
      // A lit word's two words go back to the pool; its holder and the holder's two masks are let go.
      if (child instanceof LitWord) { for (const inner of child.release()) put(inner); child.destroy({ children: true }); return; }
      if (child instanceof Text) {
        const list = this.pool.get(child.label) ?? [];
        list.push(child);
        this.pool.set(child.label, list);
        // A holder (a part in a state, a mirrored part, a fill in its well) is let go with what it holds; no word lies in one.
      } else child.destroy({ children: true });
    };
    const guests = new Set([...this.guests.values()].map((guest) => guest.layer));
    const free = (child: Container): void => {
      // A guest is its owner's: taken out, not let go; the copy of the word it was cut to goes back to the pool.
      if (guests.has(child)) return;
      if (child instanceof Guested) { put(child.release()); child.destroy(); return; }
      // A moved depth's holder is let go; what it held is let go as it would be on the root.
      if (child instanceof Moved) { for (const inner of child.removeChildren()) free(inner); child.destroy(); return; }
      // A cut word goes back to the pool as any other; its holder and the holder's window are let go.
      if (child instanceof Cut) { child.mask = null; for (const inner of child.removeChildren()) put(inner); }
      // So do the words of a row that fades, and the row's cut words: its holder and the holder's mask are let go.
      if (child instanceof Faded || child instanceof Ended) { child.removeEffect(child.by); for (const inner of child.removeChildren()) free(inner); }
      put(child);
    };
    // The wells come out of their holders before the holders are let go with what they hold (O1664).
    for (const holder of this.wellsOn) {
      const shape = holder.release();
      const key = this.wellKept.get(shape)!.key;
      const idle = this.wellsIdle.get(key) ?? [];
      idle.push(shape);
      this.wellsIdle.set(key, idle);
    }
    this.wellsOn = [];
    for (const child of this.root.removeChildren()) free(child);
    this.holders = [];
    this.used.clear();
    this.glowsUsed.clear();
    this.arts.clear();
    if (composed === null) { this.drain(); this.spill(laid); this.tell(); return; }
    this.lay(composed.items, composed.depths);
    if (focus !== null && ring !== null) {
      const { gold, dark } = ringLines(focus, ring.width, ring.round === true, ring.cut ?? 0);
      const f = new Graphics();
      // A line's middle: a box of eight corners where the control is cut (mitred, so the line is as thick along the cut as along the sides), else a rounded box.
      const trace = (line: RingLine): Graphics => (line.cut !== undefined ? f.poly(octagonOf(line.rect, line.cut), true) : f.roundRect(line.rect.x, line.rect.y, line.rect.width, line.rect.height, line.radius));
      const join = (line: RingLine): { join?: 'miter' } => (line.cut !== undefined ? { join: 'miter' } : {});
      if (dark.width > 0) trace(dark).stroke({ color: dark.color, width: dark.width, ...join(dark) });
      trace(gold).stroke({ color: ring.color, width: gold.width, ...join(gold) });
      this.root.addChild(f);
      this.lay(over);
    }
    this.drain();
    this.spill(laid);
    // The kit hears what this picture draws of the single pictures, once a showing (`ITEMS_AT_THE_HAND`).
    this.tell();
  }

  /**
   * The items in their order: the shapes that follow one another share one Graphics; a word or a painted part
   * stands between, and so does an item that carries a `clip`, alone in its holder (`Cut`), and one that carries
   * a `turn`, alone in its (`turned`; K2 of O1280). The items that follow
   * one another with one window's `fade` are laid so in that window's holder (`Faded`), under its one mask.
   * PICK of row O915 (the lead's ruling of 11:59 PM MT in the third screens' helper's record of Dec 4, 2026,
   * 12:00 AM MT: not built now, "built then if a critic's comparison or a page check of the gate fails by a
   * line's drift"): A CANVAS A LINE IS NOT BUILT. A word of many lines is made by this painter as one canvas
   * (`layingOf`), so its later lines stand 1 to 3 px under the record's
   * rows on a phone; the page's check of the words reads the painted pixels, the drift in them, and holds
   * every judged word within its bound at Text 100 in the four windows, so the term is not met. To build it:
   * each line of such a word a canvas of its own at its own row of the layout.
   */
  private lay(items: readonly Item[], depths: readonly Depth[] = []): void {
    // The guests this screen names a depth for, in the order of their places (`Depth.at`).
    const due = [...this.guests].flatMap(([name, guest]) => {
      const depth = depths.find((d) => d.name === name);
      return depth === undefined ? [] : [{ at: depth.at, ...guest }];
    }).sort((a, b) => a.at - b.at);
    /** The word drawn for each item of a depth a guest is cut to, by the item's place. */
    const cutTo = due.flatMap((guest) => (guest.by === null ? [] : depths.filter((d) => d.name === guest.by)));
    const words = new Map<number, Text>();
    let next = 0;
    /** Seat the guests whose place is before item `i`: each alone on the root, between what lies under and over it. */
    const seat = (i: number): void => {
      while (next < due.length && due[next]!.at <= i) {
        const { layer, by } = due[next]!;
        next += 1;
        // The guest stands in no window's row and in no moved depth's holder, straight on the root; the shapes
        // after it begin a drawing of their own, and a moved depth it stands inside goes on over it in a holder anew.
        const inside = open;
        hold(null);
        if (by === null) this.root.addChild(layer);
        else {
          const word = depths.find((d) => d.name === by);
          const at = word === undefined ? -1 : items.findIndex((item, j) => j >= word.from && j < word.to && item.kind === 'text' && words.has(j));
          const item = items[at];
          if (item !== undefined && item.kind === 'text') this.root.addChild(new Guested(layer, this.shapeOf(item, words.get(at)!)));
        }
        if (inside !== null) hold(inside);
      }
    };
    let g: Graphics | null = null;
    /** Where the items are laid: the root, or the holder of the moved depth that stands open (`hold`). */
    let base: Container = this.root;
    let into: Container = this.root;
    let row: Faded | Ended | null = null;
    // THE SOFT END OF A CUT LIST (`Ended`): the kit's length, by name. A kit that names none leaves the hard cut of before.
    const softPt = this.kit.register.list_fade?.pt;
    const turn = (fade: Fade | undefined, ends?: SoftEnds): void => {
      // A row that fades at its sides keeps its own holder; a list cut at no edge, or a kit with no length, has none.
      const soft = fade === undefined && ends !== undefined && softPt !== undefined && (ends.top || ends.bottom) ? ends : undefined;
      const now = row instanceof Faded ? row.fade : row instanceof Ended ? row.ends : undefined;
      if (now === (fade ?? soft)) return;
      if (row !== null) row.close();
      row = fade !== undefined ? new Faded(fade) : soft !== undefined && softPt !== undefined ? new Ended(soft, softPt * soft.unit) : null;
      if (row !== null) base.addChild(row);
      into = row ?? base;
      g = null;
    };
    /** The depths of this screen that move (`move`), each with items of its own, in their order. */
    const moving = depths.filter((d) => this.movable.has(d.name) && d.to > d.from).sort((a, b) => a.from - b.from);
    // (Told its type by its first value: it is set in `hold` alone, which the checker does not follow.)
    let open = null as Depth | null;
    /** Begin the holder of a moved depth, or go back to the root: no window's row and no shared drawing crosses its edge. */
    const hold = (depth: Depth | null): void => {
      turn(undefined);
      g = null;
      open = depth;
      base = this.root;
      if (depth !== null) {
        const holder = new Moved(depth.name);
        holder.take(this.moves.get(depth.name));
        this.holders.push(holder);
        this.root.addChild(holder);
        base = holder;
      }
      into = base;
    };
    const add = (item: Item, made: readonly Container[], rim: Rimmed | null = null): void => {
      g = null;
      const shape = item.kind !== 'text' ? this.wellOver(item) : null;
      // Under a rim the fill and the rim are drawn whole and the shape carries the fill's strength: the canvas
      // multiplies the holder by the shape's alpha, so the two are made clear as one picture (a fill made clear
      // alone under a whole rim, or each made clear by itself, shows the track's dark row by the share it is clear).
      if (shape !== null && rim !== null) shape.alpha = item.alpha;
      const held = shape !== null ? new Shaped(shape, rim !== null ? [...made, rim.over()] : made) : null;
      if (held !== null) this.wellsOn.push(held);
      const inWell = held !== null ? [held] : made;
      const flipped = item.kind !== 'text' && item.flip !== undefined ? [mirrored(item.rect, item.flip, inWell)] : inWell;
      const drawn = item.turn !== undefined ? [turned(item.about ?? { x: item.rect.x + item.rect.width / 2, y: item.rect.y + item.rect.height / 2 }, item.turn, flipped)] : flipped;
      if (item.clip !== undefined) into.addChild(new Cut(item.clip, drawn));
      else for (const one of drawn) into.addChild(one);
    };
    this.stacks.clear();
    this.talls.clear();
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i]!;
      // A moved depth ends before the item after its last; one begins at its first, over a guest seated at it.
      if (open !== null && i >= open.to) hold(null);
      seat(i);
      const begins = open === null ? moving.find((d) => i >= d.from && i < d.to) : undefined;
      if (begins !== undefined) hold(begins);
      turn(item.fade, item.ends);
      (row as Faded | Ended | null)?.keep(item);
      if (item.kind === 'text') {
        const made = item.icon !== undefined ? this.seated(item, item.icon, items, i) ?? this.beside(item, item.icon) : this.dressed(item, this.underSeat(item, items, i) ?? this.word(item));
        // The word itself, where a guest is cut to its letters: the last of its layers (its shadows lie under it).
        if (cutTo.some((d) => i >= d.from && i < d.to)) {
          const top = made[made.length - 1];
          const own = top instanceof Text ? top : top instanceof LitWord ? top.word : null;
          if (own !== null) words.set(i, own);
        }
        add(item, made);
        continue;
      }
      // An item's own picture, where the kit has it: it stands for the item's plain plate.
      const art = item.kind === 'rect' && item.art !== undefined ? this.art(item, item.art) : null;
      if (art !== null) { add(item, [art]); continue; }
      // A ground that fades round a middle: its own picture, made of bytes.
      if (item.kind === 'rect' && item.glow !== undefined) { add(item, [this.glow(item.rect, item.glow, item.alpha)]); continue; }
      if ((item.kind === 'rect' || item.kind === 'ellipse') && item.wash !== undefined) { add(item, [this.glow(item.rect, item.wash, item.alpha)]); continue; }
      // A fill lies in its track as the track is drawn (`inTrack`), and under its track's rim it is painted whole
      // in its grown box; the rim goes into its holder with it.
      const fill = item.kind === 'rect' ? this.inTrack(item) : item;
      const rim = fill.kind === 'rect' ? this.rimOver(fill) : null;
      const painted = fill.kind === 'rect' ? this.painted(rim !== null ? { ...fill, rect: rim.rect, alpha: 1 } : fill) : null;
      if (painted !== null) { add(fill, painted, rim); continue; }
      // An icon by strokes stands for its stand-in ring, the item after its box: the ring is left out.
      const stroked = item.kind === 'rect' ? this.stroked(item, items[i + 1]) : null;
      if (stroked !== null) { add(item, [stroked.drawn]); if (stroked.ring) i += 1; continue; }
      // A plain shape that is cut or turned is drawn alone: a Graphics shared with its neighbours takes neither.
      if (item.clip !== undefined || item.turn !== undefined) {
        const own = new Graphics();
        shape(own, item);
        add(item, [own]);
        continue;
      }
      if (g === null) { g = new Graphics(); into.addChild(g); }
      shape(g, item);
    }
    if (open !== null) hold(null);
    seat(items.length);
    turn(undefined);
    // A line made for a seated plate and drawn by no word of it goes back to the pool: none is left behind.
    for (const stack of this.stacks.values()) for (const text of stack.texts.values()) {
      if (text.parent !== null) continue;
      const list = this.pool.get(text.label) ?? [];
      list.push(text);
      this.pool.set(text.label, list);
    }
    this.stacks.clear();
    this.talls.clear();
  }

  /**
   * An item's own picture (compose.ts `Art`): whole in the item's rect with its shape kept, in the middle
   * (research/round7/compose/SCHEMA.md l.95, `contain`), at the item's strength, the layout's share of black
   * laid over it as a tint, which leaves the clear of the picture clear (l.97). Null while the kit does not have
   * the file: the kit is asked for it and the item's plate is drawn.
   */
  private art(item: Item, art: Art): Container | null {
    const texture = this.kit.texture(art.address);
    if (texture === undefined) { if (!this.quiet) this.kit.ask?.(art.address); return null; }
    this.arts.add(art.address);
    // The spot that stays in view where the picture fills its box and its element names one (SCHEMA.md l.96; row O2806).
    const drawn = artSprite(texture, item.rect, art.fit === 'cover', art.anchor);
    drawn.label = art.address;
    drawn.alpha = item.alpha;
    const level = Math.round((1 - art.darken) * WHITE_LEVEL);
    drawn.tint = (level << 16) | (level << 8) | level;
    return drawn;
  }

  /**
   * The pictures of an item's part in their order (a frame's floor, the soft edge inside it, then the part), or
   * null where the register has none or it has not loaded: the stand-in is drawn.
   */
  private painted(item: Item): Container[] | null {
    const piece = pieceOf(item);
    const laid = lay(this.kit.register, piece, boxDrawn(this.kit.register, piece, item.rect));
    if (laid.kind === 'stand_in') return this.coded(item, piece);
    const texture = this.kit.texture(laid.address);
    if (texture === undefined) return null;
    if (laid.kind === 'tiles') return this.tiles(laid.part, laid.address, texture, laid.tiles, item.alpha);
    const made: Container[] = [];
    // The part's picture in its place; a glow is a second one of it.
    const picture = (): Container => {
      const part = pictureOf(laid, texture);
      part.alpha = item.alpha;
      return part;
    };
    if (laid.kind === 'slices') made.push(...this.floor(item, piece));
    made.push(picture());
    const look = this.look(piece, laid.part);
    return look === null || piece === undefined ? made : this.inState(look, made, picture, piece);
  }

  /**
   * The look the styles give the part's state, or null: no state, a state the register draws by another
   * picture (`drawn` is then that picture's name), a part painted dead in that state (the register's
   * `painted_as`, or compose.ts PAINTED_DEAD: the dead plates), a state that changes no picture.
   */
  private look(piece: Piece | undefined, drawn: string): Look | null {
    if (piece === undefined || piece.state === undefined || drawn !== piece.part) return null;
    if (PAINTED_DEAD.includes(piece.part) || rowOf(this.kit.register, piece)?.row.painted_as === piece.state) return null;
    return stateLook(piece.state);
  }

  /**
   * A part in a state of the styles: the glows first, the widest lowest (each a copy of the part's picture in the
   * glow's colour, blurred; the styles' px are units of the layout), then the part and its floor in one holder
   * that carries the state's colour matrix. STATED, not measured against the compose tool's page: CSS lays each
   * `drop-shadow` on the picture with the shadows before it, and blurs by a Gaussian of half the blur; here each
   * glow is a copy of the part alone, blurred by the canvas's own blur at the blur's length.
   */
  private inState(look: Look, made: Container[], picture: () => Container, piece: Piece): Container[] {
    const unit = piece.unit ?? piece.pt;
    const out: Container[] = [];
    for (const glow of [...look.glows].reverse()) {
      const under = picture();
      under.label = `${under.label}:glow`;
      under.position.set(under.x + glow.dx * unit, under.y + glow.dy * unit);
      const colour = new ColorMatrixFilter();
      colour.matrix = glowMatrix(glow) as ColorMatrix;
      under.filters = glow.blur > 0 ? [colour, new BlurFilter({ strength: glow.blur * unit })] : [colour];
      out.push(under);
    }
    if (look.matrix === null) return [...out, ...made];
    const holder = new Container();
    holder.label = `${piece.part}:${piece.state}`;
    for (const one of made) holder.addChild(one);
    const colour = new ColorMatrixFilter();
    colour.matrix = look.matrix as ColorMatrix;
    holder.filters = [colour];
    return [...out, holder];
  }

  /**
   * A part the record draws by code (the register's `by_code`), or null where the register names none for the
   * part: a bar's fill as its bands over the item's box (compose.ts has cut the box to the bar's amount; the
   * look does not depend on its length), the spent tool's plate as its face and its dashes.
   */
  private coded(item: Item, piece: Piece | undefined): Container[] | null {
    const code = codeOf(this.kit.register, piece);
    if (code === null || piece === undefined) return null;
    const g = new Graphics();
    g.label = code.name;
    if (code.row.kind === 'ramp') {
      const bands = rampBands(code.row, item.rect);
      if (bands.length === 0) return null;
      for (const band of bands) g.rect(band.rect.x, band.rect.y, band.rect.width, band.rect.height).fill({ color: band.color, alpha: item.alpha });
      return [g];
    }
    // A glyph is strokes in the label's colour, which this box does not know: `stroked` draws it.
    if (code.row.kind !== 'dashed') return null;
    const dashes = dashesOf(code.row, piece.pt, item.rect);
    const face = dashes !== null ? parsePaint(dashes.face.color) : null;
    const stroke = dashes !== null ? parsePaint(dashes.stroke) : null;
    if (dashes === null || face === null || stroke === null) return null;
    const r = dashes.face.rect;
    if (dashes.face.radius > 0) g.roundRect(r.x, r.y, r.width, r.height, dashes.face.radius);
    else g.rect(r.x, r.y, r.width, r.height);
    g.fill({ color: face.color, alpha: dashes.face.alpha * item.alpha });
    for (const line of dashes.lines) g.moveTo(line.x1, line.y1).lineTo(line.x2, line.y2);
    for (const arc of dashes.arcs) {
      const from = arc.quarter * QUARTER_TURN;
      g.moveTo(arc.x + arc.radius * Math.cos(from), arc.y + arc.radius * Math.sin(from)).arc(arc.x, arc.y, arc.radius, from, from + QUARTER_TURN);
    }
    g.stroke({ color: stroke.color, alpha: item.alpha, width: dashes.line, cap: 'butt' });
    return [g];
  }

  /**
   * An icon the record draws by strokes (the register's row of kind glyph under `by_code`, else the glyph of
   * the data) or as filled shapes (the data's glyph of an icon of `FILLED_ICONS`), or null: any other part, an icon with no glyph of strokes, or no
   * colour to draw it in. STAND-IN of the label's colour: compose.ts tells the icon's box and no ink; the ink
   * is that of the stand-in ring it lays next on the same box (the ink it picks for the plate under the icon),
   * until the box carries the label's colour itself (asked of G, Dec 3, 2026, 10:07 AM MT).
   */
  private stroked(item: Item, next: Item | undefined): { drawn: Graphics; ring: boolean } | null {
    const piece = pieceOf(item);
    if (piece === undefined || item.kind === 'text') return null;
    // The stand-in ring of the icon: the item after its box, on the same box.
    const ring = next !== undefined && next.kind === 'ring' && next.stroke !== null
      && next.rect.x === item.rect.x && next.rect.y === item.rect.y && next.rect.width === item.rect.width && next.rect.height === item.rect.height ? next : null;
    // The strokes' colour: the one the composer tells on the icon's box (`ink`), else the stand-in ring's.
    const ink = item.ink !== undefined ? { color: item.ink.color, alpha: item.ink.alpha * item.alpha } : ring !== null ? { color: ring.stroke!.color, alpha: ring.stroke!.alpha * ring.alpha } : null;
    if (ink === null) return null;
    // The register's own row of the icon (by_code, kind glyph) comes first; else the glyph of the data.
    const code = codeOf(this.kit.register, piece);
    const glyph = code !== null && code.row.kind === 'glyph' ? code.row : null;
    const strokes = glyph !== null ? glyphStrokes(glyph, item.rect) : iconStrokes(piece.part, item.rect);
    // An icon the data draws as filled shapes (a stepper's two arrows): its shapes in the same ink, no line.
    const shapes = strokes === null && glyph === null ? iconShapes(piece.part, item.rect) : null;
    if (strokes === null && shapes === null) return null;
    const g = new Graphics();
    g.label = piece.part;
    if (strokes === null) {
      for (const points of shapes!) g.poly(points.flat(), true).fill({ color: ink.color, alpha: ink.alpha });
      return { drawn: g, ring: ring !== null };
    }
    for (const stroke of strokes) {
      stroke.points.forEach(([x, y], at) => (at === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
      // The register's row names its ends and joins; the data's glyphs are stroked with round ends and round joins (compose.py `icon_html`).
      g.stroke({ color: ink.color, alpha: ink.alpha, width: stroke.width, cap: glyph?.cap ?? 'round', join: glyph?.join ?? 'round' });
    }
    return { drawn: g, ring: ring !== null };
  }

  /** What lies behind a frame: its floor's crops (or a flat fill) and the soft dark edge; nothing for any other part, or until the floor's picture has loaded. */
  private floor(item: Item, piece: Piece | undefined): Container[] {
    const floor = floorOf(this.kit.register, piece, item.rect);
    if (floor === null) return [];
    const made: Container[] = [];
    if (floor.address !== null && floor.part !== null) {
      const texture = this.kit.texture(floor.address);
      if (texture === undefined) return [];
      made.push(...this.tiles(floor.part, floor.address, texture, floor.tiles, item.alpha));
    }
    const g = new Graphics();
    const r = floor.rect;
    const fill = floor.fill !== null ? parsePaint(floor.fill) : null;
    if (fill !== null) g.rect(r.x, r.y, r.width, r.height).fill({ color: fill.color, alpha: fill.alpha * item.alpha });
    const dark = parsePaint(styles.inner_shadow);
    if (dark !== null) {
      const most = Math.min(r.width, r.height) / 2;
      for (const step of shadowSteps(floor.shadow, SHADOW_STEPS)) {
        const from = Math.min(step.from, most);
        const to = Math.min(step.to, most);
        if (to <= from) break;
        const band = to - from;
        const alpha = dark.alpha * step.share * item.alpha;
        // The band as four strips that do not overlap: top and foot across, left and right between them.
        g.rect(r.x + from, r.y + from, r.width - from * 2, band).fill({ color: dark.color, alpha });
        g.rect(r.x + from, r.y + r.height - to, r.width - from * 2, band).fill({ color: dark.color, alpha });
        g.rect(r.x + from, r.y + to, band, r.height - to * 2).fill({ color: dark.color, alpha });
        g.rect(r.x + r.width - to, r.y + to, band, r.height - to * 2).fill({ color: dark.color, alpha });
      }
    }
    g.label = 'floor.edge';
    made.push(g);
    return made;
  }

  /** The crops of a floor's picture, each a sprite of its own crop at the picture's own scale (a mirror tile is turned). */
  private tiles(part: string, address: string, texture: Texture, tiles: readonly FloorTile[], alpha: number): Container[] {
    return tiles.map((tile) => {
      const key = JSON.stringify([address, tile.source]);
      let crop = this.crops.get(key);
      if (crop === undefined) {
        crop = new Texture({ source: texture.source, frame: new Rectangle(texture.frame.x + tile.source.x, texture.frame.y + tile.source.y, tile.source.width, tile.source.height) });
        this.crops.set(key, crop);
      }
      this.used.add(key);
      const sprite = new Sprite(crop);
      sprite.anchor.set(0.5);
      sprite.width = tile.rect.width;
      sprite.height = tile.rect.height;
      if (tile.flipX) sprite.scale.x = -sprite.scale.x;
      if (tile.flipY) sprite.scale.y = -sprite.scale.y;
      sprite.position.set(tile.rect.x + tile.rect.width / 2, tile.rect.y + tile.rect.height / 2);
      sprite.alpha = alpha;
      sprite.label = part;
      return sprite;
    });
  }

  /** A fading ground laid over its rect at the item's strength: one picture, stretched, smoothed by the page. */
  private glow(rect: Rect, glow: Radial | Wash, alpha: number): Sprite {
    const key = inBox(rect, glow);
    let picture = this.glows.get(key);
    if (picture === undefined) {
      picture = new Texture({ source: new BufferImageSource({ resource: 'layers' in glow ? washBytes(rect, glow) : glowBytes(rect, glow), width: GLOW_SIDE, height: GLOW_SIDE, alphaMode: 'premultiplied-alpha', scaleMode: 'linear', addressMode: 'clamp-to-edge' }) });
      this.glows.set(key, picture);
    }
    this.glowsUsed.add(key);
    const drawn = new Sprite(picture);
    drawn.label = GLOW;
    drawn.position.set(rect.x, rect.y);
    drawn.width = rect.width;
    drawn.height = rect.height;
    drawn.alpha = alpha;
    return drawn;
  }

  private drain(): void {
    for (const [key, picture] of this.glows) {
      if (this.glowsUsed.has(key) || this.aheadGlows.has(key)) continue;
      picture.destroy(true);
      this.glows.delete(key);
    }
    // A word made ahead goes back off the stage (`ahead`); any other is let go.
    for (const [label, list] of this.pool) for (const t of list) {
      if (!this.aheadWords.has(t)) { t.destroy(); continue; }
      const kept = this.aheadIdle.get(label) ?? [];
      kept.push(t);
      this.aheadIdle.set(label, kept);
    }
    this.pool.clear();
    // A well no bar of the screen laid took again is let go (O1664: kept while its bar stands, no longer).
    for (const list of this.wellsIdle.values()) for (const shape of list) shape.destroy({ children: true });
    this.wellsIdle.clear();
    for (const [key, crop] of this.crops) {
      if (this.used.has(key)) continue;
      crop.destroy(false);
      this.crops.delete(key);
    }
  }

  /** A fill in its track as the track is drawn (`fillDrawn`), by the register this painter draws by. */
  private inTrack<T extends Exclude<Item, { kind: 'text' }>>(item: T): T {
    return fillDrawn(this.kit.register, item);
  }

  /**
   * The shape of the well of the track a fill names, laid over the track, or null: no track named, no shape in
   * the register, its picture not loaded. A track with a rim has a grown shape, which is the rim's to cover: it
   * is laid only while the rim's picture is loaded too, else a fill would stand over the track's edge.
   */
  private wellOver(item: Item): Container | null {
    const track = trackOf(item);
    if (track === undefined) return null;
    // The track's box as the track itself is drawn (`boxDrawn`): its shape and its rim lie where it lies.
    const on = boxDrawn(this.kit.register, track.piece, track.rect);
    const laid = wellShape(this.kit.register, track.piece, on);
    const texture = laid === null ? undefined : this.kit.texture(laid.address);
    const rim = rimOf(this.kit.register, track.piece, on);
    if (laid === null || texture === undefined || (rim !== null && this.kit.texture(rim.address) === undefined)) return null;
    // The well this bar had in the screen let go, made with the picture that stands, is its well again (O1664).
    const key = JSON.stringify(laid);
    const idle = this.wellsIdle.get(key);
    const at = idle?.findIndex((one) => this.wellKept.get(one)!.texture === texture) ?? -1;
    if (idle !== undefined && at !== -1) {
      const [kept] = idle.splice(at, 1);
      // The strength a fill under a rim laid on it is the laying's, not the well's (`add`).
      kept!.alpha = 1;
      return kept!;
    }
    const shape = pictureOf(laid, texture);
    shape.label = `${laid.part}:well`;
    this.wellKept.set(shape, { key, texture });
    return shape;
  }

  /**
   * A fill under its track's rim (row O1446; src/ui/kit-register.ts `fillUnder`, `rimOf`), or null: no track
   * named, a track with no rim, an empty fill, or the rim's or the grown shape's picture not loaded (the fill is
   * then drawn as before). `rect`: the box the fill is painted in. `over`: the rim, made when the fill has been
   * painted: the track's own laying with the rim's picture, the last thing drawn in the fill's holder; where the
   * fill ends short of the well's wall the rim is shown no farther than the fill (`Cut`), so both end at the one
   * place and the track stands alone beyond it.
   */
  private rimOver(item: Item): Rimmed | null {
    const track = trackOf(item);
    if (track === undefined) return null;
    // The track's box as the track itself is drawn (`boxDrawn`): its rim and its shape lie where it lies.
    const on = boxDrawn(this.kit.register, track.piece, track.rect);
    const under = fillUnder(this.kit.register, track.piece, on, item.rect);
    const laid = under === null ? null : rimOf(this.kit.register, track.piece, on);
    const shape = laid === null ? null : wellShape(this.kit.register, track.piece, on);
    if (under === null || laid === null || shape === null) return null;
    const texture = this.kit.texture(laid.address);
    if (texture === undefined || this.kit.texture(shape.address) === undefined) return null;
    const whole = sameBox(under.span, boxOf(laid));
    return {
      rect: under.rect,
      over: () => {
        const rim = pictureOf(laid, texture);
        rim.label = `${laid.part}:rim`;
        return whole ? rim : new Cut(under.span, [rim]);
      },
    };
  }

  /** True where the register's seat is for an icon: one of the seat's own `icons`, at the left of its word. */
  private seatFor(icon: Beside): boolean {
    return icon.side === 'left' && seatOf(this.kit.register)?.seat.icons.includes(icon.piece.part) === true;
  }

  /**
   * The seat a word stands by: the register's seat laid on the word's plate (the last thing drawn before the
   * word whose box holds the word's middle, where that is a plate of the seat's), or null: no seat in the
   * register, the word stands on no such plate, or a seat the layout itself lays in that plate.
   * `to`: where the room after the rule ends, the inner rim of the plate's face at its right (src/ui/strip-words.ts
   * `faceEnds`); null where the table tells no face of the plate.
   * `clearTo`: how far right the face is clear of what is painted ON it (a rivet, a stud) in EVERY row from `top`
   * to `foot` (src/ui/strip-words.ts `paintedClear`, read a row at a time: a rivet stands in a few of a word's
   * rows, and the middle one of them does not tell it), no end where nothing is painted on it in those rows;
   * null where the table tells no rows of the face. A thing painted on the face is told from the plate's own
   * shape (a cut corner, where the face narrows to its top and its foot and nothing is painted): a row where the
   * face ends further in than in a row above it AND in a row below it, by more than the seat's own rule is thick
   * (the grain of the table's reading is finer than that). The shape is read past the ends the plate is drawn in
   * slices by, where `faceAt` tells the whole face's end, which is no row's.
   */
  private seatUnder(item: Item & { kind: 'text' }, items: readonly Item[], at: number): SeatUnder | null {
    const of = seatOf(this.kit.register);
    if (of === null) return null;
    const holds = (rect: Rect, inner: Rect): boolean => { const x = inner.x + inner.width / 2, y = inner.y + inner.height / 2; return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height; };
    // What the word stands on: the last thing drawn before it that holds its middle. A panel drawn over a covered button is not the button's plate.
    let plate: Exclude<Item, { kind: 'text' }> | null = null;
    for (let i = at - 1; i >= 0 && plate === null; i -= 1) {
      const one = items[i]!;
      if (one.kind !== 'text' && holds(one.rect, item.rect)) plate = one;
    }
    if (plate === null || plate.piece === undefined || !of.seat.on.includes(plate.piece.part)) return null;
    const on = plate.rect;
    if (items.some((one) => one.kind !== 'text' && one.piece?.part === of.part && holds(on, one.rect))) return null;
    const drawn = lay(this.kit.register, plate.piece, on);
    const face = paintedClear(drawn, on, { kind: 'plate', left: 0, right: 0 });
    const faceAt = face !== null && face.kind === 'plate' ? face.faceAt : undefined;
    const laid = seatIn(on, of, HAIR_PX, this.tallOf(plate, items));
    const whole = 'cut' in drawn ? paintedClear({ ...drawn, cut: { left: Number.POSITIVE_INFINITY, right: Number.POSITIVE_INFINITY } }, on, { kind: 'plate', left: 0, right: 0 }) : null;
    const shapeAt = whole !== null && whole.kind === 'plate' && whole.faceAt !== undefined ? whole.faceAt : faceAt;
    const first = Math.floor(on.y);
    let painted: boolean[] | null = null;
    const paintedOn = (): boolean[] => {
      if (painted !== null) return painted;
      const shape: number[] = [];
      for (let row = first; row < on.y + on.height; row += 1) shape.push(on.x + on.width - shapeAt!(row - on.y, row + 1 - on.y).right);
      const above: number[] = [];
      const below: number[] = new Array<number>(shape.length);
      shape.forEach((end, i) => above.push(i === 0 ? end : Math.max(above[i - 1]!, end)));
      for (let i = shape.length - 1; i >= 0; i -= 1) below[i] = i === shape.length - 1 ? shape[i]! : Math.max(below[i + 1]!, shape[i]!);
      painted = shape.map((end, i) => Math.min(above[i]!, below[i]!) - end > laid.rule.width);
      return painted;
    };
    const clearTo = faceAt === undefined ? null : (top: number, foot: number): number => {
      let end = Number.POSITIVE_INFINITY;
      const rows = paintedOn();
      for (let row = Math.floor(top); row < foot; row += 1) if (rows[row - first] === true) end = Math.min(end, on.x + on.width - faceAt(row - on.y, row + 1 - on.y).right);
      return end;
    };
    // `faceTo`: where the face itself ends in EVERY row from `top` to `foot`, its own shape (a cut corner) and what is painted on it alike.
    const faceTo = faceAt === undefined ? null : (top: number, foot: number): number => {
      let end = Number.POSITIVE_INFINITY;
      for (let row = Math.max(first, Math.floor(top)); row < foot && row < on.y + on.height; row += 1) end = Math.min(end, on.x + on.width - faceAt(row - on.y, row + 1 - on.y).right);
      return end;
    };
    return { of, plate, laid, to: faceEnds(drawn, on)?.right ?? null, clearTo, faceTo };
  }

  /** The height each seated plate of the drawing being laid is reckoned from, by the plate: read once. */
  private readonly talls = new Map<Item, number>();

  /**
   * The height a plate's seat is reckoned from (src/ui/seat.ts `seatTall`; the keeper's row O3220): the plate's
   * own, less what the lines beyond the first under its seated word add to it. The plate's words are those it is
   * the plate of by the seat's own rule (the last thing drawn before a word that holds the word's middle); the
   * seated word is the first of them that carries an icon of the seat's, the lines those that carry none.
   */
  private tallOf(plate: Exclude<Item, { kind: 'text' }>, items: readonly Item[]): number {
    const had = this.talls.get(plate);
    if (had !== undefined) return had;
    const holds = (rect: Rect, inner: Rect): boolean => { const x = inner.x + inner.width / 2, y = inner.y + inner.height / 2; return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height; };
    const from = items.indexOf(plate);
    let word: Rect | null = null;
    const lines: Rect[] = [];
    for (let i = from + 1; i < items.length; i += 1) {
      const one = items[i]!;
      if (one.kind !== 'text' || !holds(plate.rect, one.rect)) continue;
      // Another thing drawn between the plate and the word that holds the word's middle is the word's plate, not this one.
      let covered = false;
      for (let k = i - 1; k > from && !covered; k -= 1) covered = items[k]!.kind !== 'text' && holds(items[k]!.rect, one.rect);
      if (covered) continue;
      if (one.icon === undefined) lines.push(one.rect);
      else if (word === null && this.seatFor(one.icon)) word = one.rect;
    }
    // The lines a list's window leaves wholly out of sight are the plate's lines still (src/ui/compose.ts `hid`): the seat of a plate so cut is that of the plate whole in sight.
    if (plate.kind === 'rect' && plate.hid !== undefined) for (const one of plate.hid) if (one.kind === 'text' && one.icon === undefined) lines.push(one.rect);
    const tall = word === null ? plate.rect.height : seatTall(plate.rect, word, lines);
    this.talls.set(plate, tall);
    return tall;
  }

  /**
   * The line under a seated word (UI5-1's RESUME: the socket and the rule stand left of both lines of a plate):
   * a word with no icon whose plate carries a word the painter seats, wherever the two stand in the list. It is
   * fitted in the room after the rule and stays where its own room lays it while that is clear of the rule.
   * Null, and the word is laid as before: its plate has no seat, no word of the plate carries an icon of the
   * seat's at its left, the socket's picture is not loaded, or the rule's paint cannot be read (what `seated` draws nothing for).
   */
  private underSeat(item: Item & { kind: 'text' }, items: readonly Item[], at: number): Text | null {
    const on = this.seatUnder(item, items, at);
    if (on === null) return null;
    const seats = (one: Item, i: number): boolean => one.kind === 'text' && one.icon !== undefined && this.seatFor(one.icon) && this.seatUnder(one, items, i)?.plate === on.plate;
    if (!items.some(seats)) return null;
    const fill = on.of.seat.rule_fill;
    if (washOf(fill, on.laid.rule, { width: on.laid.rule.width, height: on.laid.rule.height }, false) === null && parsePaint(fill) === null) return null;
    const socket = lay(this.kit.register, { part: on.of.part, pt: 1 }, on.laid.seat);
    if (socket.kind === 'stand_in' || this.kit.texture(socket.address) === undefined) return null;
    return this.after(item, on, items);
  }

  /** The lines of each seated plate of the drawing being laid, by the plate: each made once, how far they are moved together, and the lean of the line that is pushed that far. */
  private readonly stacks = new Map<Item, Stack>();

  /** Where the room of a line ends that stands at its size in the room of its word, past its own box (`stackOn`, row O2902): by the line, told anew each time its plate's lines are made. */
  private readonly pastOwn = new WeakMap<Item, number>();

  /**
   * The lines of a seated plate (the word the painter seats and the words with no icon on the same plate), each
   * fitted in the room after the rule, and their `lead`: the most any of them is pushed by the rule. They are
   * moved by it together (src/ui/seat.ts `lineFrom`), so a word and the line under it stand over one another as
   * the layout lays them, by their ink (`lean`: that of the line pushed furthest). Made once a plate for a
   * drawing; asked only where the seat is drawn.
   */
  private stackOn(on: SeatUnder, items: readonly Item[]): Stack {
    const had = this.stacks.get(on.plate);
    if (had !== undefined) return had;
    const from = on.laid.from;
    const stack: Stack = { lead: 0, lean: 0, letters: false, middle: 0, from, clear: Number.POSITIVE_INFINITY, texts: new Map<Item, Text>() };
    const lines: (Item & { kind: 'text' })[] = [];
    const take = (one: Item & { kind: 'text' }): void => {
      const text = this.word({ ...one, rect: { ...one.rect, x: from, width: Math.max(0, one.rect.x + one.rect.width - from) } }, true);
      stack.texts.set(one, text);
      lines.push(one);
      // THE LINES OF A PLATE STAND IN ONE ROOM (`roomAfter`): it ends at what is painted on the face in the rows of any of them.
      const rows = this.rowsAfter(one, text);
      stack.clear = Math.min(stack.clear, on.clearTo?.(rows.top, rows.foot) ?? Number.POSITIVE_INFINITY);
    };
    items.forEach((one, i) => {
      if (one.kind !== 'text' || (one.icon !== undefined && !this.seatFor(one.icon)) || this.seatUnder(one, items, i)?.plate !== on.plate) return;
      take(one);
    });
    // THE LINES A LIST'S WINDOW LEAVES WHOLLY OUT OF SIGHT ARE THE PLATE'S LINES STILL (src/ui/compose.ts `hid`; row O3220): they end the room and lead as they do in
    // sight, so the word does not leap as the window crosses the line under it. They are measured and never drawn.
    // PICK J83 (row O2901's rule, a word stands a pixel higher for each pixel its list has moved, names no word out of sight): read here and in `seatUnder`, as
    // src/ui/compose.ts `hid` carries them. To undo: read the lines in sight alone at both places.
    const hid = on.plate.kind === 'rect' ? (on.plate.hid ?? []).filter((one): one is Item & { kind: 'text' } => one.kind === 'text' && one.icon === undefined) : [];
    for (const one of hid) take(one);
    this.wordRoom(on, stack, lines);
    // PICK J108 (the third screens helper's, the join of the cards builder's 800de67b under the lead's ruling pr300 of Dec 13, 2026, which gives the join and names no
    // order of the two): the loop of row O2902 stands AFTER `wordRoom` and after the lines out of sight are taken, so its room of the order is the room as the seated
    // word's own rows end it (J79), and a line the list's window leaves out of sight is made as it is in sight (J83: the word does not leap). The loop's own lines are
    // the cards builder's, word for word. To undo: set the loop before the lines out of sight are taken.
    // THE LINE UNDER A SEATED WORD STANDS UNDER IT, AT ITS SIZE (row O2902: on the sideways phone at Text 150 the
    // line of the land under LEVEL SELECT stood up to 8 px left of its word). A line with no picture, one line set
    // in the middle, that the layout lays on the middle of its seated word, and that its OWN room after the rule
    // made smaller, filled that room: its middle was its own room's, and its word stands in the middle of the room
    // of the order (`roomAfter`). Where the room of the order holds such a line at its size it is drawn at its size
    // in that room (`pastOwn`: `roomAfter` reads its end there), and so goes with its word by its ink (`after`);
    // where it does not, it is laid as before.
    // PICK (the lead's ruling pr296 of Dec 13, 2026, 5:44 AM MT, on his order of Dec 8, 2026, 12:16 AM MT, which
    // says where the line's ink stands and not whether the line may leave its own box to stand so; no line of the
    // plan says it): "a line under its word MAY END PAST ITS OWN BOX, on these bounds: (1) never past the room of
    // the order: the inner rim of the plate's face, or where the face is clear of what is painted in the rows of
    // the lines ..., the lesser of the two; no ink on a rivet, a stud or another piece of the button; (2) nothing
    // drawn smaller than today, and the line never larger than the size its layout names for it at that Text size
    // ...; (3) a line that does not fit that room at its size stays where it is today ...: no cure by size".
    // TO UNDO: take this loop out (`pastOwn` then holds nothing, and `roomAfter` reads every line's own box's end);
    // every line is fitted in its own room as before, and tests/ui/land-line-under-word.test.ts names the lines
    // that stand off again.
    // The rows of the line as it stands at its size are asked too (it is taller there than it was): where a thing
    // is painted on the face in them before that room's end, the line is laid as before.
    const to = on.to === null ? null : Math.min(on.to, stack.clear);
    const seatedMiddles = lines.filter((one) => one.icon !== undefined).map((one) => one.rect.x + one.rect.width / 2);
    for (const one of lines) {
      this.pastOwn.delete(one);
      const own = one.rect.x + one.rect.width;
      if (to === null || one.icon !== undefined || one.align !== 'center' || one.lines !== 1 || stack.texts.get(one)!.scale.x >= 1 || to <= own) continue;
      if (!seatedMiddles.some((middle) => Math.abs(one.rect.x + one.rect.width / 2 - middle) <= HAIR_PX)) continue;
      const laidIn = (width: number): Text => { this.rest(stack.texts.get(one)!); const made = this.word({ ...one, rect: { ...one.rect, x: from, width } }, true); stack.texts.set(one, made); return made; };
      const made = laidIn(to - from);
      const rows = this.rowsAfter(one, made);
      if (made.scale.x < 1 || (on.clearTo?.(rows.top, rows.foot) ?? Number.POSITIVE_INFINITY) < to) laidIn(Math.max(0, own - from));
      else this.pastOwn.set(one, to);
    }
    // A LINE THE PLATE'S ROOM DOES NOT HOLD LEADS NO OTHER (row O3220): where the room ends before the face's end (a rivet, the word's own rows), the lines it holds are
    // set in its middle and go together; one it does not hold fills its own room (a line made smaller by it) and would push them to the room's end. Where it holds none
    // that the rule pushes, every line may lead, as before.
    // PICKS J80, J81 (row O3220 names the fault and no rule of which line leads): a line the plate's room does not hold leads no other; a line with a word laid by
    // letters goes by letters, as the word (`stack.letters`). To undo: `leads(false)` alone.
    const leads = (heldOnly: boolean): void => {
      for (const one of lines) {
        const text = stack.texts.get(one)!;
        const width = text.width - (this.boxOf(text).spare ?? 0) * text.scale.y;
        if (heldOnly && (on.to === null || stack.clear >= on.to || width > stack.clear - stack.from)) continue;
        const room = this.roomAfter(one, on, width, stack, text);
        const pushed = wordFrom(one.rect, stack.from, width, one.align, room.to, room.lean) - wordFrom(one.rect, Number.NEGATIVE_INFINITY, width, one.align);
        if (pushed > stack.lead) [stack.lead, stack.lean, stack.letters, stack.middle] = [pushed, room.lean, room.letters, one.rect.x + one.rect.width / 2];
      }
    };
    leads(true);
    if (stack.lead === 0) leads(false);
    for (const one of hid) { stack.texts.get(one)?.destroy(); stack.texts.delete(one); }
    this.stacks.set(on.plate, stack);
    return stack;
  }

  /**
   * THE SEATED WORD'S OWN ROWS END THE ROOM OF ITS PLATE'S LINES (row O3220: a plate grown for a second line under
   * its word; MEASURED on the second screens' helper's twins of 645d1f08, the sideways phone at Text 150). A
   * plate's picture is laid by its height, so on the grown plate its ends stand further in, and the word stands
   * in the upper rows, where the face narrows to a cut corner or bears the upper rivet:
   * (a) where the word's ink, set in the middle of the room so far, would end past the face's end in the rows of
   * its own capitals (`faceTo`: the plate's shape and what is painted on it alike), the room ends there, for
   * every line of the plate (they go together): the second plate, the word 611.9 px wide, 5.5 px of its ink on
   * the corner's rim, in a room of 625.9 to it;
   * (b) where the room to that end does not hold the word at its size, THE GAP AFTER THE RULE YIELDS what lacks,
   * no more than `GAP_YIELDS` of itself: the room begins that much nearer the rule and the word fills it, the
   * socket and the rule stay where every other button of the column has them, nothing is made smaller and no
   * ink lies on a rivet: the gold plate, 602.6 px to the rivet for the same word.
   * Only the seated word is read: no line under a word of main's is moved by this. A word neither holds is laid
   * as before (`roomAfter`).
   * PICK J79 (row O3220 names the fault; UI5-1's RESUME paints one line under a word and no word in a corner's
   * rows): (a) above, the seated word's own rows end the room of its plate's lines; (b) is J78, at
   * src/ui/seat.ts `GAP_YIELDS`. To undo: leave this function at its first line.
   */
  private wordRoom(on: SeatUnder, stack: Stack, lines: readonly (Item & { kind: 'text' })[]): void {
    const word = lines.find((one) => one.icon !== undefined);
    if (word === undefined || on.to === null || on.faceTo === null || word.align !== 'center' || word.lines !== 1) return;
    const from = on.laid.from;
    const text = stack.texts.get(word)!;
    const width = text.width - (this.boxOf(text).spare ?? 0) * text.scale.y;
    const own = word.rect.x + word.rect.width;
    if (width > Math.min(own, on.to) - from) return;
    const ink = wordInk(word.text, word.sizePx * text.scale.y, word.weight);
    if (ink === null) return;
    const rows = this.rowsAfter(word, text);
    const mine = on.faceTo(rows.top, rows.foot);
    // The room so far: to a rivet in the rows of any line where that holds the word, else to the end of the face.
    const held = stack.clear < on.to && width <= stack.clear - from;
    const room = Math.min(own, held ? stack.clear : on.to);
    const lean = (ink.left - ink.right) / 2;
    const inkEnd = Math.max(from, from + (room - from - width) / 2 - lean) + width - ink.right;
    if (inkEnd <= mine) return;
    const gap = from - (on.laid.rule.x + on.laid.rule.width);
    if (width <= mine - from) stack.clear = mine;
    else if (width <= mine - from + gap * GAP_YIELDS) [stack.clear, stack.from] = [mine, mine - width];
  }

  /**
   * THE ROOM AFTER A SEAT'S RULE FOR A LINE (the lead's order of Dec 8, 2026, 12:16 AM MT: "the ink's middle of a
   * pushed word, and of the line under it, on the middle of the room between rule plus gap and the end of the
   * plate's face"). `to`: where the room the line is set in ends, the inner rim of the plate's face (`on.to`) or
   * what is painted on the face in the rows of the plate's lines (`clear`, the least of them all: `stackOn`).
   * `end`: where the line itself may end at the furthest, never past its own room. `lean`: how far the middle of
   * a one-line word's ink stands right of the middle of its letters as drawn (`wordFrom`'s `lean`), nothing
   * where the face's ink is not told.
   * AS IT WAS LAID BEFORE THAT ORDER, to its own room's end and by its letters: a line on a plate the table tells
   * no face of, and a line `width` wide that the room between the rule and that rim does not hold at its size
   * ("where a word would not fit that room at its size: ... make nothing smaller").
   */
  private roomAfter(item: Item & { kind: 'text' }, on: SeatUnder, width: number, stack: Stack, text: Text): { to: number; end: number; lean: number; letters: boolean } {
    // Its own room's end; of a line under its word that stands at its size in the room of the order, that room's (`stackOn`, `pastOwn`: the lead's ruling pr296 of Dec 13, 2026, 5:44 AM MT).
    const own = this.pastOwn.get(item) ?? item.rect.x + item.rect.width;
    // Where the room begins: after the rule's gap, or nearer the rule by what the gap yields to the plate's word (`wordRoom`).
    const from = stack.from;
    const clear = stack.clear;
    if (on.to === null || width > Math.min(own, on.to) - from) return { to: own, end: own, lean: 0, letters: true };
    const size = item.sizePx * text.scale.y;
    const ink = item.lines === 1 ? wordInk(item.text, size, item.weight) : null;
    const lean = ink === null ? 0 : (ink.left - ink.right) / 2;
    // THE RIVET ENDS THE ROOM AT EVERY TEXT SIZE (the lead's ruling of Dec 8, 2026, 1:54 AM MT, (b): "on a plate
    // whose face bears a picture in the rows of the word (ruling (C) at 100, 125 and 150 alike, one rule and no
    // case by size)"): where a thing is painted on the face in the lines' rows, the room ends where the face is
    // clear of it in them, and the line stands in the middle of the room it leaves. Their rows: those of the body
    // of the capitals of every line of the plate (`clear`, `stackOn`: the lines are moved together, so a rivet in
    // the rows of the word ends the room of the line that is pushed under it). A line that room does not hold at
    // its size stays in the room to the face's end.
    const face = clear < on.to && width <= clear - from ? clear : on.to;
    // THE ROOM IS THE PLATE'S, NOT THE LINE'S OWN: a line set in the middle stands in the middle of the room
    // between the rule's gap and that end, and no further right than its own room ends (`most`: the room whose
    // middle lays its last letter on its own room's end). Set in the middle of the room to its OWN end instead, a
    // line the layout lays in a room short of the face's end stood left of the room's middle, and its word with
    // it (MEASURED on the built page of 7faa1b4a, iPad, Main Menu at Text 150: "LEVEL SELECT" 6.3 px left on the
    // gold plate, the line under it in a room that ends 8 px before the rivet).
    const end = Math.min(own, face);
    if (item.align !== 'center') return { to: end, end, lean, letters: false };
    const most = own + lean + (own + lean - from - width);
    return { to: Math.min(face, Math.max(own, most)), end, lean, letters: false };
  }

  /**
   * Where a line of a seated plate is put down the screen (`y`, as `after` puts it), and the rows the body of its
   * capitals then stands in (`top` to `foot`): over its baseline where its face tells one; about the middle of
   * its line where the face tells none; its whole lines where it has more than one.
   */
  private rowsAfter(item: Item & { kind: 'text' }, text: Text): { y: number; top: number; foot: number } {
    const lines = this.boxOf(text);
    const fit = text.scale.y;
    const words = { width: text.width - (lines.spare ?? 0) * fit, height: lines.height * fit };
    const down = groupOf(item.rect, NO_ICON, words, item.align, item.valign).words.y;
    // After a seat's rule a one-line word the composer marks stands by its capitals as on a plate with no seat
    // (the lead's order of Dec 6, 2026, 4:25 AM MT, (iv)): the capitals' middle at the middle of its box, less its lift.
    const caps = item.caps === true && this.oneLine.has(text) && lines.base !== undefined ? capsOf(item.sizePx, item.weight) : null;
    // A word with no mark stands on its LINE as on a plate with no seat (row O2130, the third piece): its baseline on a whole point of the layout, the painter's own
    // `wordPlace`, by which the composer reckons two words of one button as a block (src/ui/strip-words.ts `lineBase`). On a whole pixel of the canvas instead, a line
    // stood a pixel off that reckoning where a point is 2 or 3 px (MEASURED on the built page of 20e698f7a, iPad, the Main Menu's button of two lines at Text 125 and
    // 150: a pixel higher than reckoned, 2.3 and 2.5 px over the middle of its plate). Where the face tells no baseline the row is the one it was.
    const y = caps !== null ? inkRow(item.rect, caps, lines.top + lines.base!, fit) - (item.lift ?? 0) : lines.base !== undefined ? wordPlace(item.rect, item.align, item.valign, words.width, lines, fit).y : Math.round(down - lines.top * fit);
    const body = item.lines === 1 ? capsOf(item.sizePx * fit, item.weight) : null;
    if (body === null) return { y, top: y + lines.top * fit, foot: y + (lines.top + lines.height) * fit };
    if (this.oneLine.has(text) && lines.base !== undefined) { const base = y + Math.round(lines.top + lines.base) * fit; return { y, top: base - body, foot: base }; }
    const middle = y + (lines.top + lines.height / 2) * fit;
    return { y, top: middle - body / 2, foot: middle + body / 2 };
  }

  /**
   * A line of a seated plate, fitted in the room after the rule (`from`): where its own room lays it while the
   * plate's lines are clear of the rule, else moved with them (`stackOn`, src/ui/seat.ts `lineFrom`).
   */
  private after(item: Item & { kind: 'text' }, on: SeatUnder, items: readonly Item[]): Text {
    const from = on.laid.from;
    const stack = this.stackOn(on, items);
    const text = stack.texts.get(item) ?? this.word({ ...item, rect: { ...item.rect, x: from, width: Math.max(0, item.rect.x + item.rect.width - from) } }, true);
    const width = text.width - (this.boxOf(text).spare ?? 0) * text.scale.y;
    // The lines go together by their ink: a line is moved as far as the one pushed furthest, less what its own ink leans more than that one's.
    const room = this.roomAfter(item, on, width, stack, text);
    // A line the layout lays on the middle of that one (within a hair: a line under its word, its box a part of a point aside) stands on it by its ink.
    const aside = item.rect.x + item.rect.width / 2 - stack.middle;
    // A line that goes with one laid by its letters (`letters`: the room after the rule does not hold that one at its size) goes by its letters too, as the layout lays the two.
    const lead = stack.lead > 0 ? stack.lead + stack.lean - (stack.letters ? 0 : room.lean) - (item.align === 'center' && Math.abs(aside) <= HAIR_PX ? aside : 0) : 0;
    // No line ends past its own room (`end`), however far it goes with the others: the room it is set in the middle of may end after it (`to`).
    // Only the plate's word starts nearer the rule than its gap, where the gap yields to it (`wordRoom`): a line under it is set in the same room and starts no nearer than the gap.
    const least = item.icon !== undefined ? stack.from : from;
    const at = lineFrom(item.rect, stack.from, width, item.align, lead, room.to, room.lean);
    text.position.set(Math.round(Math.max(least, Math.min(at, Math.max(least, room.end - width)))), this.rowsAfter(item, text).y);
    return text;
  }

  /**
   * A word and its icon on a plate with a seat (src/ui/seat.ts; the lead's ruling of Dec 5, 2026, 8:58 AM MT):
   * the socket at the plate's left end, the icon in it, the rule after it, the word after the rule, in that
   * order, the socket and the rule at the icon's strength. `at`: the word's place among `items`; its plate is
   * the last thing drawn before it whose box holds the word's middle, where that is a plate of the seat's. Null, and the two are drawn
   * as one group (`beside`): the register holds no seat; the icon is not one of the seat's `icons`, or not at
   * the left of its word (the kit is then not asked for the socket: no menu's picture inside a ride); the word
   * stands on no such plate; the layout itself lays a seat in that plate (so nothing is drawn twice the day the
   * planning lays it); the socket's picture is not loaded (the kit is asked for it); the rule's paint cannot be
   * read.
   */
  private seated(item: Item & { kind: 'text' }, icon: Beside, items: readonly Item[], at: number): Container[] | null {
    const on = this.seatFor(icon) ? this.seatUnder(item, items, at) : null;
    if (on === null) return null;
    const { of, laid } = on;
    const fade = washOf(of.seat.rule_fill, laid.rule, { width: laid.rule.width, height: laid.rule.height }, false);
    const plain = fade === null ? parsePaint(of.seat.rule_fill) : null;
    if (fade === null && plain === null) return null;
    const box = (rect: Rect, piece: Piece, ink?: Paint): Item & { kind: 'rect' } => ({ kind: 'rect', rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: icon.alpha, piece, ...(ink !== undefined ? { ink } : {}) });
    // The socket is the seat's own part in no state: an icon's state is the icon's.
    const socket = this.painted(box(laid.seat, { part: of.part, pt: icon.piece.pt, ...(icon.piece.unit !== undefined ? { unit: icon.piece.unit } : {}) }));
    if (socket === null) return null;
    const inSeat = box(iconIn(laid.seat, of.seat.icon, iconWidth(this.kit.register, icon.piece, 1)), icon.piece, icon.ink);
    const drawn = this.painted(inSeat) ?? [this.stroked(inSeat, undefined)?.drawn ?? standIn(inSeat, icon)];
    // A bar of the seat in a paint of the row's: a fading paint by a picture of bytes, a plain one by a shape, at the icon's strength.
    const bar = (rect: Rect, wash: Wash | null, flat: Paint | null, label: string): Container => {
      let made: Container;
      if (wash !== null) made = this.glow(rect, wash, icon.alpha);
      else {
        const g = new Graphics();
        shape(g, { kind: 'rect', rect, fill: flat, stroke: null, strokeW: 0, radius: 0, alpha: 1 });
        g.alpha = icon.alpha;
        made = g;
      }
      made.label = label;
      return made;
    };
    // KIT 41: the edge under the rule (a gold rule is read on a gold plate); a paint that cannot be read leaves the edge out alone.
    const under: Container[] = [];
    if (laid.edge !== null && of.seat.rule_edge !== undefined) {
      const wash = washOf(of.seat.rule_edge, laid.edge, { width: laid.edge.width, height: laid.edge.height }, false);
      const flat = wash === null ? parsePaint(of.seat.rule_edge) : null;
      if (wash !== null || flat !== null) under.push(bar(laid.edge, wash, flat, `${of.part}:edge`));
    }
    const rule = bar(laid.rule, fade, plain, `${of.part}:rule`);
    // The word is fitted in the room after the rule, so it can always stand clear of it.
    return [...socket, ...drawn, ...under, rule, ...this.dressed(item, this.after(item, on, items))];
  }

  /**
   * A word and the icon beside it, as one group: the words are fitted in the room the icon and the gap leave,
   * then both are placed by the words' drawn size. The icon is under its words in the list (it is drawn first).
   */
  private beside(item: Item & { kind: 'text' }, icon: Beside): Container[] {
    const room: IconRoom = { width: iconWidth(this.kit.register, icon.piece, icon.h), height: icon.h, gap: icon.gap, side: icon.side };
    const text = this.word({ ...item, rect: wordsRoom(item.rect, room) });
    // The words' lines, not their canvas, stand beside the icon (the page lays the two on one line).
    const lines = this.boxOf(text);
    const fit = text.scale.y;
    const set = groupOf(item.rect, room, { width: text.width - (lines.spare ?? 0) * fit, height: lines.height * fit }, item.align, item.valign);
    // The two as one group by their INK (the composer's `across`, src/ui/strip-words.ts `besideInk`): both moved as far.
    const across = item.across ?? 0;
    // Beside its icon a one-line word in the middle of its box stands by its capitals as well (the composer's mark, `caps`): the icon's middle is the box's.
    const caps = item.caps === true && this.oneLine.has(text) && lines.base !== undefined ? capsOf(item.sizePx, item.weight) : null;
    // A one-line word that is not set by its capitals holds its line, and its picture comes up to the middle of its capitals (the composer's `iconRise`, src/ui/strip-words.ts `besideRows`).
    const up = caps === null && this.oneLine.has(text) ? item.iconRise ?? 0 : 0;
    const at = { icon: { ...set.icon, x: set.icon.x + across, y: set.icon.y - up }, words: { x: set.words.x + across, y: set.words.y } };
    text.position.set(Math.round(at.words.x), caps !== null ? inkRow(item.rect, caps, lines.top + lines.base!, fit) - (item.lift ?? 0) : Math.round(at.words.y - lines.top * fit));
    const box: Item & { kind: 'rect' } = { kind: 'rect', rect: at.icon, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: icon.alpha, piece: icon.piece, ink: icon.ink };
    const drawn = this.painted(box) ?? [this.stroked(box, undefined)?.drawn ?? standIn(box, icon)];
    return [...drawn, ...this.dressed(item, text)];
  }

  /**
   * A word in its treatment (src/ui/treatment.ts): the base and the edge under the word, each the same letters
   * at the word's own place and scale, shifted by the row's em of the word's size. A stroked copy is drawn half
   * its stroke in from its own corner, so it is laid half a stroke out: its letters lie on the word's. A word
   * of a treatment in one colour, or of none, is the word alone. STATED: on a word drawn at part alpha each
   * copy is drawn at that alpha, one over another; the compose tool's page dims the three as one picture.
   */
  private dressed(item: Item & { kind: 'text' }, text: Text): Container[] {
    const dress = treatmentDress(treatmentOf(item));
    // A word in one colour: itself, or with its lit strings (compose.py l.949: a style drawn in layers takes none).
    if (dress === null) return [this.lit(item, text) ?? text];
    const fit = text.scale.x;
    const em = item.sizePx * fit;
    const out: Container[] = [];
    if (dress.base !== null) {
      const stroke = dress.base.stroke * item.sizePx;
      const base = this.copy(item, 'base', dress.base.color, stroke, dress.base.shadow);
      base.scale.set(fit);
      base.position.set(text.x - (stroke / 2) * fit, text.y - (stroke / 2) * fit + dress.base.dy * em);
      base.alpha = item.alpha * dress.base.color.alpha;
      out.push(base);
    }
    if (dress.edge !== null) {
      const edge = this.copy(item, 'edge', dress.edge.color, 0, null);
      edge.scale.set(fit);
      edge.position.set(text.x, text.y + dress.edge.dy * em);
      edge.alpha = item.alpha * dress.edge.color.alpha;
      out.push(edge);
    }
    return [...out, text];
  }

  /**
   * A word whose item carries lit strings, as the word and its copy in the lit colour (`LitWord`). Null where
   * the item carries none, where no string stands in the drawn lines, or with no canvas to measure the lines on
   * (a test under Node): the word is then drawn alone.
   */
  private lit(item: Item & { kind: 'text' }, text: Text): LitWord | null {
    const lit = litOf(item);
    if (lit === null || typeof document === 'undefined') return null;
    const style = text.style;
    const laid = CanvasTextMetrics.measureText(text.text, style);
    const runs = litRuns(laid.lines, lit.words);
    if (runs.length === 0) return null;
    // The widths of a line's first letters, by the canvas's own measure of the word's face, on one line.
    const single = style.clone();
    single.wordWrap = false;
    single.dropShadow = false;
    const wide = (line: number, upTo: number): number => (upTo <= 0 ? 0 : CanvasTextMetrics.measureText((laid.lines[line] ?? '').slice(0, upTo), single).lineWidths[0] ?? 0);
    const left = (line: number): number => (style.align === 'center' ? (laid.maxLineWidth - (laid.lineWidths[line] ?? 0)) / 2 : style.align === 'right' ? laid.maxLineWidth - (laid.lineWidths[line] ?? 0) : 0);
    // The canvas's room about the lines (a shadow's reach) and a pixel more: the outer bands cover it.
    const room = Math.ceil(style.padding) + 1;
    const fit = text.scale.x;
    const bands = litBands(runs, { lines: laid.lines, wide, left, lineHeight: laid.lineHeight, spacing: style.letterSpacing, pad: room, width: laid.width + room * 2, height: laid.height + room * 2 })
      .map((band) => ({ x: text.x + (band.x - room) * fit, y: text.y + (band.y - room) * fit, width: band.width * fit, height: band.height * fit }));
    const label = JSON.stringify([text.label, 'lit', lit.color.color]);
    let copy = this.idle(label);
    if (!copy) {
      const inLit = style.clone();
      inLit.fill = lit.color.color;
      copy = new Text({ text: text.text, style: inLit });
      copy.label = label;
    }
    copy.scale.set(fit);
    copy.position.set(text.x, text.y);
    copy.alpha = item.alpha * lit.color.alpha;
    return new LitWord(text, copy, bands);
  }

  /** A copy of a word's letters in one colour, with a stroke of that colour and a soft shadow where given: a layer of its treatment. From the pool like any word. */
  private copy(item: Item & { kind: 'text' }, layer: string, paint: Paint, stroke: number, shadow: Shadow | null): Text {
    const { wrap, spacing, drawn } = layingOf(item);
    const face = this.kit.face();
    const label = JSON.stringify([drawn, Math.round(item.sizePx), item.weight, layer, paint.color, stroke, shadow, wrap ? Math.round(item.rect.width) : 0, item.align, item.lineHeight, face, spacing]);
    let text = this.idle(label);
    if (!text) {
      const soft = softOf(shadow, item.sizePx);
      text = new Text({
        text: drawn,
        style: {
          fontFamily: face, fontSize: Math.max(1, item.sizePx), fontWeight: String(item.weight) as '700', fill: paint.color,
          align: item.align, wordWrap: wrap, wordWrapWidth: Math.max(1, item.rect.width), lineHeight: Math.max(1, item.sizePx * Math.max(item.lineHeight, 1)), letterSpacing: spacing,
          // The outline's corners are round (O1631): with no join named the canvas joins with a mitre, which at a
          // sharp corner of a letter stands far out of the outline (the dark spike from the clock's 5 up to the XP bar).
          ...(stroke > 0 ? { stroke: { color: paint.color, width: stroke, join: OUTLINE_JOIN } } : {}),
          // The canvas is made wider by the shadow's reach, so its soft edge is not cut.
          ...(soft !== null ? { dropShadow: soft, padding: Math.ceil(soft.blur + soft.distance) } : {}),
        },
      });
      text.label = label;
    }
    return text;
  }

  /** The letters of a word as drawn, in one whole colour, where the word stands: what a guest is cut to (`Guested`). From the pool like any word. */
  private shapeOf(item: Item & { kind: 'text' }, drawn: Text): Text {
    const shape = this.copy(item, SHAPE_LAYER, SHAPE_PAINT, 0, null);
    shape.scale.copyFrom(drawn.scale);
    shape.position.copyFrom(drawn.position);
    shape.alpha = 1;
    return shape;
  }

  /** The lines of a word in its canvas; of a word not made here (a test's, with no canvas), the canvas's own box. */
  private boxOf(text: Text): LineBox {
    return this.boxes.get(text) ?? { top: 0, height: text.height / (text.scale.y || 1) };
  }

  /**
   * A word of the screen, from the pool where one like it lies there. Open to a test, which has no canvas to measure a word on.
   * `byLine`: the word is set up and down by its line though the composer marks it for its capitals (a title in
   * the band of its header plate: the lead's ruling of Dec 5, 2026, 11:52 PM MT, (3), "no move").
   */
  protected word(item: Item & { kind: 'text' }, byLine = false): Text {
    const { wrap, many, spacing, drawn } = layingOf(item);
    const face = this.kit.face();
    // A word of a treatment with a fill is filled with its ramp; any other with its one colour.
    const name = treatmentOf(item);
    const dress: Dress | null = treatmentDress(name);
    // A word of a treatment in one colour wears that row's shadow, its lengths the layout's (compose.py l.1513, `text-shadow`).
    const cast = dress === null && item.unit !== undefined ? softOf(treatmentShadow(name), item.unit) : null;
    const label = wordLabel(item, face);
    let text = this.idle(label);
    if (!text) {
      const style = new TextStyle({
        fontFamily: face, fontSize: Math.max(1, item.sizePx), fontWeight: String(item.weight) as '700', fill: item.color.color,
        align: item.align, wordWrap: wrap, wordWrapWidth: Math.max(1, item.rect.width), lineHeight: Math.max(1, item.sizePx * Math.max(item.lineHeight, 1)), letterSpacing: spacing,
      });
      // Measured before the shadow is told: the canvas counts a shadow's reach to the word's width and height.
      const laid = CanvasTextMetrics.measureText(drawn, style);
      // The face is asked at the word's size in points where the item tells the pixels of a point: the page's lines are laid in points.
      const inPoints = item.unit !== undefined && item.unit > 0 ? faceOf(new TextStyle({ fontFamily: face, fontSize: Math.max(1, item.sizePx) / item.unit, fontWeight: String(item.weight) as '700' })._fontString) : null;
      const faceLine: FaceLine | null = inPoints !== null ? { ...inPoints, unit: item.unit! } : faceOf(style._fontString);
      const box: LineBox = { ...lineBox(laid.lineHeight, laid.lines.length, { ascent: laid.fontProperties.ascent, content: laid.fontProperties.fontSize }, faceLine), ...(cast !== null ? { spare: cast.distance } : {}) };
      if (cast !== null) { style.dropShadow = cast; style.padding = Math.ceil(cast.blur + cast.distance); }
      // The ramp runs down the word's lines as the page lays them.
      if (dress !== null && name !== undefined) style.fill = rampFill(name, dress, box, laid.lines.length);
      text = new Text({ text: drawn, style });
      this.boxes.set(text, box);
      if (laid.lines.length === 1) this.oneLine.add(text);
      text.label = label;
    }
    text.scale.set(1);
    const box = this.boxOf(text);
    // A browser counts the letter spacing after a line's last letter to the line (dk/measure.py `width`); the canvas does not.
    const letters = text.width - (box.spare ?? 0) + spacing;
    const fit = Math.min(1, item.rect.width > 0 ? item.rect.width / Math.max(1, letters) : 1, many && item.rect.height > 0 ? Math.max(item.rect.height, item.sizePx * item.lines) / Math.max(1, box.height) : 1);
    text.scale.set(fit);
    const at = wordSpot(item, drawn, letters, spacing, box, fit, this.oneLine.has(text), byLine);
    text.position.set(at.x, at.y);
    text.alpha = item.alpha * item.color.alpha;
    return text;
  }

  destroy(): void {
    this.unwatch?.();
    PAINTERS.delete(this);
    this.shown = null;
    this.used.clear();
    this.glowsUsed.clear();
    this.letAhead();
    this.drain();
    // A guest is its owner's: taken out before the root is let go with all it holds.
    for (const { layer } of this.guests.values()) layer.parent?.removeChild(layer);
    this.guests.clear();
    // The wells that stand are let go with the root, in their holders.
    this.wellsOn = [];
    this.root.destroy({ children: true });
  }
}

/** The upright strips cut from a picture for a run laid in units, kept by the picture: a strip is made once. */
const strips = new WeakMap<Texture, Map<string, Texture>>();
/** The strip of a picture `width` px wide from its column `from`, at the picture's whole height. */
function partOf(texture: Texture, from: number, width: number): Texture {
  const key = `${from}/${width}`;
  let cut = strips.get(texture);
  if (cut === undefined) { cut = new Map(); strips.set(texture, cut); }
  let strip = cut.get(key);
  if (strip === undefined) {
    const frame = texture.frame;
    strip = new Texture({ source: texture.source, frame: new Rectangle(frame.x + from, frame.y, width, frame.height) });
    cut.set(key, strip);
  }
  return strip;
}

/** Pixi's word for a crop that lies in its file a quarter turned with the clock (its groupD8; what a packer's `rotated` is read as). */
const LYING = 2;
/**
 * The crop of a picture at a box of its own px, kept by the picture: a crop is made once. One that lies a quarter
 * turned with the clock in its file (a side strip of a pack) is read upright: as wide as its box is high.
 */
function cropOf(texture: Texture, box: Rect, lying: boolean): Texture {
  const key = `crop/${box.x}/${box.y}/${box.width}/${box.height}/${lying}`;
  let cut = strips.get(texture);
  if (cut === undefined) { cut = new Map(); strips.set(texture, cut); }
  let crop = cut.get(key);
  if (crop === undefined) {
    const frame = new Rectangle(texture.frame.x + box.x, texture.frame.y + box.y, box.width, box.height);
    crop = lying ? new Texture({ source: texture.source, frame, orig: new Rectangle(0, 0, box.height, box.width), rotate: LYING }) : new Texture({ source: texture.source, frame });
    cut.set(key, crop);
  }
  return crop;
}

/**
 * THE BOX A PART IS DRAWN ON (src/ui/whole-px.ts; tests/ui/paint-whole-px.test.ts): a picture laid by its slices
 * (a frame, a plate) stands on the box of whole pixels, so its rim, about one pixel thick as drawn, lies in a
 * row of the canvas and not between two; every other part (a picture laid whole, tiles, a stand-in) on its box
 * as it came. The box is the element's own, before the picture's bleed: the rim is painted at its edge.
 */
function boxDrawn(register: KitRegister, piece: Piece | undefined, rect: Rect): Rect {
  if (lay(register, piece, rect).kind !== 'slices') return rect;
  const to = wholeBox(rect);
  return to === rect || lay(register, piece, to).kind !== 'slices' ? rect : to;
}

/**
 * A FILL LIES IN ITS TRACK AS THE TRACK IS DRAWN (tests/ui/fill-whole-px.test.ts, tests/ui/fill-in-track-walk.test.ts;
 * the kit builder's finding of Dec 10, 2026: one dark row of the track's floor under a full slider's fill, since
 * the tracks stand on whole pixels). The composer gives a fill the well of its track's box as the box came
 * (./compose.ts); the track, the shape of its well and its rim are drawn on the box of whole pixels
 * (`boxDrawn`). So the fill is laid from the one well into the other, side for side: a side on the well's wall
 * stands on the wall as drawn (and is grown under the rim there, `fillUnder`), and a bar's own end stands at
 * its own share of the run. The item itself where it names no track, or its track is drawn on its box as it came.
 */
export function fillDrawn<T extends Exclude<Item, { kind: 'text' }>>(register: KitRegister, item: T): T {
  const track = trackOf(item);
  if (track === undefined) return item;
  const on = boxDrawn(register, track.piece, track.rect);
  if (on === track.rect) return item;
  const from = wellOf(register, track.piece, track.rect);
  const to = wellOf(register, track.piece, on);
  if (!(from.width > 0) || !(from.height > 0)) return item;
  const across = (x: number): number => to.x + ((x - from.x) / from.width) * to.width;
  const down = (y: number): number => to.y + ((y - from.y) / from.height) * to.height;
  const [x, y] = [across(item.rect.x), down(item.rect.y)];
  return { ...item, rect: { x, y, width: across(item.rect.x + item.rect.width) - x, height: down(item.rect.y + item.rect.height) - y } };
}

/** A picture laid as the register lays it: by its slices or whole, turned where the row is. */
function pictureOf(laid: Exclude<Laid, { kind: 'stand_in' | 'tiles' }>, texture: Texture): Container {
  // A turned part's file stands upright and is read lying down, its top at the left (the compose tool turns
  // it a quarter against the clock, compose.py l.146): the file's left is the read picture's foot, its top the
  // left, its right the top, its foot the right. The file is laid in its own shape and turned a quarter back
  // about its top left corner, which lies at the read picture's left foot.
  const turned = laid.turned === true;
  let part: Container;
  let foot = laid.height;
  // The crops the register lays the picture by (kit/REQUESTS.md R210; src/ui/kit-register.ts `framePieces`):
  // none of a row with no such word, and none of a turned one (no row is both).
  const crops = turned ? [] : framePieces(laid, [texture.width, texture.height]);
  if (laid.kind === 'slices' && laid.units !== undefined && !turned) {
    // A plate painted as one unit over and over (the register's `unit`): the two caps whole and the run piece by
    // piece, each at its painted size, in the picture's own px; the whole is drawn at the plate's scale.
    const run = new Container();
    const high = laid.height;
    const put = (from: number, width: number, at: number): void => {
      if (!(width > 0)) return;
      const piece = new Sprite(partOf(texture, from, width));
      piece.position.set(at, 0);
      piece.width = width;
      piece.height = high;
      run.addChild(piece);
    };
    put(0, laid.cut.left, 0);
    for (const unit of laid.units) put(unit.from, unit.width, laid.cut.left + unit.at);
    put(texture.width - laid.cut.right, laid.cut.right, laid.width - laid.cut.right);
    run.scale.set(laid.scale);
    part = run;
  } else if (crops.length > 0) {
    // A picture drawn by its crops (tests/ui/paint-crops.test.ts): a frame with `repeat`, its corners as painted
    // and each run in repeated lengths, in the place of the nine slices, whose one run is stretched; a piece or
    // a frame written as `strips`, whose file is the pack and is never drawn whole. Each crop over its place,
    // mirrored where the register says so.
    // PICK (no line of the plan names a pixel; the third screens helper's finding of Dec 9, 2026, 11:40 PM MT,
    // proved by him on stills against the nine slices): the crops are laid inside the picture's box by their
    // shares as the register tells them, none rounded by itself, so two crops that meet share their edge and no
    // seam opens. The box of a frame is the box of whole pixels as before (`boxDrawn`). To undo: this branch.
    const frame = new Container();
    for (const tile of crops) {
      const crop = new Sprite(cropOf(texture, tile.source, tile.turned === true));
      crop.anchor.set(0.5);
      crop.width = tile.rect.width;
      crop.height = tile.rect.height;
      if (tile.flipX) crop.scale.x = -crop.scale.x;
      if (tile.flipY) crop.scale.y = -crop.scale.y;
      crop.position.set(tile.rect.x - laid.x + tile.rect.width / 2, tile.rect.y - laid.y + tile.rect.height / 2);
      frame.addChild(crop);
    }
    part = frame;
  } else if (laid.kind === 'slices') {
    const cut = turned ? { left: laid.cut.bottom, top: laid.cut.left, right: laid.cut.top, bottom: laid.cut.right } : laid.cut;
    const slices = new NineSliceSprite({ texture, leftWidth: cut.left, topHeight: cut.top, rightWidth: cut.right, bottomHeight: cut.bottom });
    slices.width = turned ? laid.height : laid.width;
    slices.height = turned ? laid.width : laid.height;
    slices.scale.set(laid.scale);
    foot = laid.height * laid.scale;
    part = slices;
  } else {
    const whole = new Sprite(texture);
    whole.width = turned ? laid.height : laid.width;
    whole.height = turned ? laid.width : laid.height;
    part = whole;
  }
  part.label = laid.part;
  part.position.set(laid.x, turned ? laid.y + foot : laid.y);
  if (turned) part.rotation = -QUARTER_TURN;
  if (laid.ink !== undefined) {
    // An icon the register draws in one ink (`ink_colour`): the picture's shape in that colour, its alpha kept.
    const ink = new ColorMatrixFilter();
    ink.matrix = inkMatrix(laid.ink) as ColorMatrix;
    part.filters = [ink];
  }
  return part;
}

/** No icon beside a word: the word alone in its room, laid by the rule of a group (src/ui/beside.ts `groupOf`). */
const NO_ICON: IconRoom = { width: 0, height: 0, gap: 0, side: 'left' };

/** A fill under its track's rim, for the painter (`ScreenPainter.rimOver`): the box the fill is painted in, and the rim to lay over it. */
interface Rimmed { rect: Rect; over(): Container }

/** The box a laid picture covers on the canvas. */
function boxOf(laid: Exclude<Laid, { kind: 'stand_in' | 'tiles' }>): Rect {
  return laid.kind === 'slices' ? { x: laid.x, y: laid.y, width: laid.width * laid.scale, height: laid.height * laid.scale } : { x: laid.x, y: laid.y, width: laid.width, height: laid.height };
}
const sameBox = (a: Rect, b: Rect): boolean => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;

/** The pictures of a part mirrored in its own box: left to right ('h') or top to bottom ('v'). */
function mirrored(rect: Rect, flip: 'h' | 'v', drawn: readonly Container[]): Container {
  const holder = new Container();
  holder.label = `flip:${flip}`;
  for (const one of drawn) holder.addChild(one);
  if (flip === 'h') { holder.scale.x = -1; holder.x = rect.x + rect.x + rect.width; } else { holder.scale.y = -1; holder.y = rect.y + rect.y + rect.height; }
  return holder;
}

/**
 * The pictures of an item turned about a point, by degrees clockwise on the screen (compose.ts `turn`, a
 * layout's `rotate`): the point the item names (`about`: the middle of the turned element that holds it), else
 * the middle of its own box; a word is turned as any other item. An item mirrored too is mirrored first and
 * the mirrored holder turned.
 */
function turned(about: { x: number; y: number }, degrees: number, drawn: readonly Container[]): Container {
  const holder = new Container();
  holder.label = `turn:${degrees}`;
  for (const one of drawn) holder.addChild(one);
  holder.pivot.set(about.x, about.y);
  holder.position.set(about.x, about.y);
  holder.angle = degrees;
  return holder;
}

/**
 * STAND-IN: an icon beside words that the kit has no picture of and that is not drawn by strokes is a ring in
 * its ink on its box, as the composer's stand-in of an icon alone is; its line is the line of the icons drawn by
 * strokes at that size (the first stroked icon's own line in the glyph's box).
 */
function standIn(box: Item & { kind: 'rect' }, icon: Beside): Graphics {
  const g = new Graphics();
  g.label = `${icon.piece.part}:stand-in`;
  const line = STROKED_ICONS.map((part) => iconStrokes(part, box.rect)?.[0]?.width).find((w) => w !== undefined) ?? 1;
  shape(g, { kind: 'ring', rect: box.rect, fill: null, stroke: icon.ink, strokeW: line, radius: 0, alpha: icon.alpha });
  return g;
}

/**
 * A line of the layouts (compose.ts `Line`; K3 of O1280): one stroke from its first point to its second, as
 * thick as told, with the ends told; a dashed one is its dashes from the first point on, each as long as told
 * with the gap told between, the last no further than the second point (the record's `stroke-dasharray`:
 * research/round7/compose/compose.py l.1259 on). No box is drawn.
 */
function stroke(g: Graphics, item: Item & { kind: 'rect' | 'ellipse' | 'ring' }, line: NonNullable<(Item & { kind: 'rect' })['line']>): void {
  if (item.stroke === null || item.strokeW <= 0) return;
  const { from, to } = line;
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const [on, off] = line.dash ?? [];
  if (on === undefined || on <= 0 || length <= 0) g.moveTo(from.x, from.y).lineTo(to.x, to.y);
  else {
    const step = on + Math.max(0, off ?? on);
    const way = { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
    for (let i = 0; i < Math.ceil(length / step); i += 1) {
      const [a, b] = [i * step, Math.min(length, i * step + on)];
      g.moveTo(from.x + way.x * a, from.y + way.y * a).lineTo(from.x + way.x * b, from.y + way.y * b);
    }
  }
  g.stroke({ color: item.stroke.color, alpha: item.stroke.alpha * item.alpha, width: item.strokeW, cap: line.cap });
}

function shape(g: Graphics, item: Item & { kind: 'rect' | 'ellipse' | 'ring' }): void {
  if (item.line !== undefined) { stroke(g, item, item.line); return; }
  const r = item.rect;
  if (r.width <= 0 || r.height <= 0) return;
  if (item.kind === 'rect') {
    if (item.radius > 0) g.roundRect(r.x, r.y, r.width, r.height, Math.min(item.radius, r.width / 2, r.height / 2));
    else g.rect(r.x, r.y, r.width, r.height);
  } else g.ellipse(r.x + r.width / 2, r.y + r.height / 2, r.width / 2, r.height / 2);
  if (item.fill !== null) g.fill({ color: item.fill.color, alpha: item.fill.alpha * item.alpha });
  if (item.stroke !== null) g.stroke({ color: item.stroke.color, alpha: item.stroke.alpha * item.alpha, width: Math.max(1, item.strokeW) });
}
