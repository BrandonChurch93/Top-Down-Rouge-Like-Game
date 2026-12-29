#!/usr/bin/env node
// The interface kit's path from the approved kit (`UI17-1`) to the files the screens load.
//
//   node pipeline/art/ui_kit.mjs             the parts the kit's screens name, out of assets-src/ui-kit/
//                                            into public/assets/ui/ with one index, kit/register.json
//                                            (only the files that differ are written and only the files no
//                                            longer made are removed: KIT 191, `write`)
//   node pipeline/art/ui_kit.mjs --check     writes nothing; exit 0 only when what lies in public/assets/ui/
//                                            is whole and was made from the sources as they are now
//   node pipeline/art/ui_kit.mjs --list      the parts, the parts made by code and the parts the kit lacks
//   node pipeline/art/ui_kit.mjs --take      renews assets-src/ui-kit/ (kit.json, original/) from the planning
//        [--rev <commit>]                    record: the slicing record and the kit's own files, read from git
//                                            one file at a time (references/ and research/ are never checked out)
//
// WHAT IT TAKES. The names: every `part` (with its `state`) and every `icon` of the layouts of the kit's
// screens under src/ui/layouts/ (SCREENS: hud, level_up, chest, the first run's HUD, Level up and chest opening;
// victory and defeat, the run's two ends, since KIT 5; pause since KIT 6).
// And the names taken ahead of their screens (AHEAD): parts the layouts of screens outside that list name.
// And the names the plan's part list builds a thing from that no carried layout names (BUILT): the knob.
// And the names taken ahead of the carried layouts that will name them (AWAITED, KIT 21): the two mouse icons
// of the lesson of the ride, which the screens hold two moments back for.
// Since KIT 12 the stepper's plate and its two arrows too, the right arrow a piece of its own: the left one's
// picture mirrored (binds.json; assets-src/ui-kit/pieces/make.py).
// The slices: the row of that name in the compose tool's record, research/round7/compose/parts/parts.json,
// "the slices the game is built from" (game-plan/LEAD-RULINGS.md l.638, LR479 (c)). No slice, cap, size or
// colour is worked out or typed here: each is the record's own number, and the size is checked against the
// picture's header. The pictures: the kit's own files (references/kit/parts/), byte for byte.
//
// WHAT IT WRITES. public/assets/ui/kit/<name>.<png|webp>, a byte copy of the kit's file (a PNG that is let go at a
// land's load as the lossless WebP of it, the same pixels: LOSSLESS below); the face under
// public/assets/ui/fonts/ (its licence's text beside it as fonts/OFL.txt, a byte copy of the one under assets-src/ui-kit/fonts/); and public/assets/ui/kit/register.json in the shape the screens'
// painter reads (src/ui/kit-register.ts of the build team: `parts{}` by the layout's name with `file`, `size`,
// `kind` frame, plate or piece, `slice` and `slice_pt`, `caps`, `states`, `from`; `originals{}` path to sha256;
// `fonts`). A row is written only when its file is written too. Beside these it holds `frame` (the part's box
// on its file), what the record says more of the part (`floor`, `floor_inset_pt`, `floor_fill`,
// `inner_shadow_pt`, `px_per_pt`, `run`, `way`, `well`, `clear_from`, `fixed`, `middle`, `ink`, `status`, `painted_as`;
// the words of a fault stay in assets-src/ui-kit/kit.json; and of a bar's track `well_mask`, the shape of its well as a
// picture, see WELLS below; and of a frame `band_pt`, how far its painted band reaches in from each edge as drawn, see BANDS below), `by_code{}` (the parts the kit draws by code, no picture) and `lacking[]` (the names the screens
// ask and the kit does not hold, each with the screens that ask it).
// And `over_screens[]`, the screens that ask the pictures of the hold `over` before their first frame (asksOver below).
// And on every row with a `file`, `hold`: `run`, `over` or `menus`, when the picture is held (see HOLDS below); the same
// word stands on the picture's row of pack.json's `sheets`, where the ledger of picture memory reads it. Two rows
// the record gives one original ship as one file; the second row says whose it is (`copy_of`).
//
// It reads no clock and no random number: the same sources give the same bytes.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
/**
 * The kit's screens. The three of the order (the lead's package Q8: the HUD, the Level up screen, the chest opening),
 * and the run's two ends, Victory and Defeat (the lead's mail of 8:09 AM MT, Dec 3, 2026: Victory's head plate asked
 * `section.strip` in state `gold`, which a register cut for the three screens did not hold, so its dark word lay on
 * the iron strip. Defeat asks the same parts and the same state). And Pause, by the lead's order of 8:46 AM MT,
 * Dec 3, 2026 (KIT 6).
 */
export const SCREENS = ['hud', 'level_up', 'chest', 'victory', 'defeat', 'pause'];

/**
 * Names taken ahead of their screens: parts the carried layouts of screens outside SCREENS name, laid in the
 * register by the lead's order because every screen's painter reads the one register and draws a plain dark
 * plate for a name it does not hold. `well.art.chosen` and `well.art.locked`: the chosen and the locked tile
 * of every grid (the lead's order of Dec 3, 2026, 8:56 AM MT, on the screens' painter's finding: a chosen
 * tile read like a locked one). The screens that ask each are read from the layouts, not typed.
 */
export const AHEAD = [
  'well.art.chosen', 'well.art.locked',
  // KIT 6 rev 2 (the lead's order of Dec 3, 2026, 9:04 AM MT, step 2): the parts with no row, by G3's count of
  // the elements that name them (its measure 7b2aa78d), worst first: the first twenty that have a painted file.
  'tab', 'button.iconbox', 'plate.lesson.stud', 'plate.wallet', 'chip', 'header.bar', 'path.dash', 'button.dock',
  'medallion.element', 'plaque.land', 'icon.turn_left', 'key.wide', 'bar.fill.gold', 'bar.groove.track',
  'frame.page.rails.t1', 'node', 'plinth', 'cap.bumper', 'badge', 'plate.notice.stud',
  // KIT 6 rev 3: the next twenty of the same list, in its order. `cap.trigger.wide` and `panel.gold` are held by
  // the record as a proof's file (references/drafts/round-7/kit/proofs/), taken as its row names them by the
  // lead's yes of Dec 3, 2026, 9:15 AM MT; their rows of the register say so (`proof`).
  'banner.save', 'panel.parchment.ornament', 'cap.round', 'cap.trigger.wide', 'tag.new', 'panel.parchment.frame',
  'plate.name.mount', 'panel.gold', 'plate.notice', 'button.warn', 'frame.page.corners.t2', 'button.second2',
  'flourish.rule', 'plate.lesson', 'tooltip', 'tooltip.pointer', 'ring.medallion', 'card.frame.gold', 'field.text',
  'banner.danger',
  // KIT 6 rev 4: the last ten of the list. `scroll.thumb` and `scroll.track` are the two the record marks
  // `turned`; the register carries the word (the lead's yes of Dec 3, 2026, 9:15 AM MT; kit/REQUESTS.md R61).
  'base.knight', 'card.frame.evolved', 'seal.collar', 'scroll.thumb', 'scroll.track', 'button.disabled.run970',
  'pill.dark.plain.h160', 'cap.small', 'button.danger.c.t1', 'button.danger',
  // KIT 93 (the mapper's O1713; MEASURED on four stills of main d76bc4f5, Dec 6, 2026, 5:21 PM MT): the stick's
  // cap, asked by the first lesson of a ride for a controller (teach_captions, "Hold to ride": the left stick
  // with its letter). No carried layout asked it when the caps were taken, so it had no row and the painter drew
  // the plate of a missing piece. The record's own painted part, as `cap.round` is.
  'cap.stick',
];
/**
 * Names taken for the painter that no carried layout names: a part the plan's part list builds a thing from
 * (src/data/ui/kit_parts.json, `built_from_parts`: a row's `built_from` names its parts in code marks). KIT 6
 * rev 4, `knob.round`: the knob of the Slider and of the Toggle (asked by the screens' painter, G3, by mail of
 * Dec 3, 2026, 10:44 AM MT, with bar.groove.track; the lead's yes of 11:14 AM MT). The things it is built into
 * are read from the list (the register's `built_into`), not typed.
 * KIT 12, the stepper (asked by the screens' agent, G, by mail of Dec 3, 2026, 3:08 PM MT: from its rev the
 * composer draws a stepper by the record's rule, research/round7/compose/compose.py l.1320 to l.1329, and asks
 * these three names where a stepper's layout names no part): `stepper.plate` and the two arrows. The list
 * writes an icon by its words, not by its name ("the `step left` and `step right` icons"): BUILT_AS gives
 * the list's word for such a name, and the things are read by it.
 */
export const BUILT = ['knob.round', 'stepper.plate', 'icon.step_left', 'icon.step_right'];
export const BUILT_AS = { 'icon.step_left': 'step left', 'icon.step_right': 'step right' };
export const BUILT_LIST = 'src/data/ui/kit_parts.json';
/**
 * Names a layout does not ask yet, where it still holds the box as a placeholder: the placeholder's own name
 * (an element with no `part`) is read as the asking of the part that will stand there, so the register holds
 * the picture before the layout names it and after. The Defeat art (the lead's order of Dec 3, 2026, 8:14 PM
 * MT, on the manager's word of BUILD-36B: "Cut B, the knight whole, stands as the working pick"): the box
 * beside the panel of the wide window, the iPad and the sideways phone, and the band above the panel of the
 * upright phone (src/ui/layouts/defeat/). Both pictures are cuts of the picture Brandon picked, bound in
 * binds.json, NOT APPROVED. An element that names the part itself is read as every other.
 */
const DEFEAT_STOOD_FOR = {
  'PLACEHOLDER Defeat art': 'art.defeat.knight.sword',
  'PLACEHOLDER Defeat background: the knight here': 'art.defeat.knight',
};
/**
 * THE TITLE'S PAINTING AND ITS RIDER (O1228; the lead's rulings of Dec 5, 2026, 12:51, 12:59 and 1:43 AM MT:
 * "four cuts as rows art.title.<window>, the default rider's cut on clear as a row"; "the rider IS a layer
 * (SCREENS-menus.md l.86, l.116, l.624 ... LR382)"). The carried layouts of Title, Main menu, the Resume panel,
 * the save's notices and the Abandon prompt hold the painting as a placeholder named by its window's size in px
 * ("PLACEHOLDER ART OWED: Title painting, 1920 x 1080 px"), one name a family, and the rider as the layer
 * `TITLE_RIDER_AT`. Each stands for a row: the painting for `art.title.<family>`, the family whose reference
 * window has that size (src/data/ui/rules.json `shapes`: `pt` times `px_per_pt`; no size is typed here), the
 * layer for `art.title.rider`. WORKING PICTURES, NOT APPROVED, bound in binds.json.
 * A PAINTING'S ROW CARRIES THE WORD OF ITS WINDOW (`WINDOW_KEY`; the lead's ruling of Dec 4, 2026, 11:30 PM MT:
 * "a row of the kit's register may carry the word of a window's family ... such a row is fetched and decoded in
 * that family alone"; the screens' reader, src/ui/kit-register.ts on agent/screens-3-ring b2f2ada87): a bind
 * says `window`, a family of the window rule, and the row of the record and of the register say it after it.
 */
export const WINDOW_KEY = 'window';
/**
 * KIT 122, THE RECORD OF A HAND (`HAND_KEY`; the lead's kt16 and kt17 of Dec 9, 2026, 7:58 and 8:04 PM MT: "bind his
 * file as it stands, as a working picture not approved"). The Title's rider is the knight painter's picture, bound
 * from his folder as it lies there (assets-src/rider/title/rider.png, of his take assets-src/rider/original/
 * t11_title.png), no copy in the kit's folder. A bind that names the hand's record (`hand`, his rider.json) takes
 * from it, and types none of it:
 *   - `bleed`, four sides in px of the picture: what of it lies outside the box it is laid in (src/ui/kit-register.ts
 *     `lay`; the ground under his feet);
 *   - `on_painting`, by each family of the window rule, where he stands in that family's painting, in shares of the
 *     painting (`ON_PAINTING`). THE PAINTER'S OWN WORDS (the record's `on_painting_what`): "`foot_line` (of its
 *     height, from its top): the lower edge of his inner box, under which the kit lays the bleed; `foot_middle` (of
 *     its width, from its left): the middle of his picture; `height`, `width`: his inner box; `bleed`: the picture's
 *     rows under the foot's line (of the painting's height); `hooves`: the lowest row of his paint (of the painting's
 *     height), inside the bleed." So foot_line, height, bleed and hooves are shares of the painting's HEIGHT, counted
 *     from its TOP; foot_middle and width are shares of its WIDTH, counted from its LEFT. The screens app builder
 *     lays him by it (his mail of Dec 9, 2026, 7:56 PM MT: "the rider's box is made from `on_painting` on the
 *     painting AS LAID (covering the window), and `lay` puts the picture in that box with your `bleed`").
 * The record is held to the files: its sha256 is the piece's, its take's the take's, its size the picture's; the
 * painting it read each family's shares on is the piece the kit binds as that family's painting, byte for byte.
 */
export const HAND_KEY = 'hand';
export const ON_PAINTING = ['foot_line', 'foot_middle', 'height', 'width', 'bleed', 'hooves'];
const SIDES = ['left', 'top', 'right', 'bottom'];
/**
 * The path of a take from the repo's root. A take of the kit lies under the kit's folder; a hand's take lies in the
 * hand's folder (`../rider/original/...`) and is named by its own path, as its row of ASSETS.md names it.
 */
export const takeAt = (take) => posix.normalize(`${SRC}/${take}`);
const RULES = 'src/data/ui/rules.json';
/** The families of the window rule, as the data names them. */
export function familiesOf(root = ROOT) {
  return Object.keys(JSON.parse(readFileSync(join(root, RULES), 'utf8')).shapes);
}
export const TITLE_ROW = (family) => `art.title.${family}`;
export const TITLE_RIDER = 'art.title.rider';
export const TITLE_RIDER_AT = 'rider layer (knight; Greatsword rider owed)';
/**
 * KIT 164, THE TITLE'S PAINTED LETTERING (the keeper's row O2371; game-plan/LEAD-RULINGS.md LR246 (3): "The game's own
 * title lettering stays painted art and stays Brandon's to choose"; Brandon's pick of Dec 9, 2026, take 1). One row a
 * family, `art.title.lettering.<family>` (the screens app builder's name, in the giants' painter's record), each the
 * painter's cut byte for byte (assets-src/ui-kit/lettering/make.py), a working look not approved in its place, of its
 * window alone (`WINDOW_KEY`) and of the menus, as the paintings.
 * A bind that names the copy of the painter's record (`CUTS_KEY`, lettering/cuts.json) takes from it, and types none
 * of it, WHERE THE CUT LIES IN THE BOX OF THE CARRIED FILES (`IN_WORD_BOX`; the box is `TITLE_LETTERING_AT`): left,
 * top, width and height in the layout's own units, from the box's corner. The record is held to the files: its
 * sha256 of the cut is the piece's, its take's the take's, its size the picture's, its family the bind's window.
 * No carried file names a row (the box holds the words set by code, the stand-in): the rows stand on `LAID_BY_CODE`
 * and the laying is the screens app builder's (src/app/title-art.ts). tests/world/kit/ui_kit.lettering.test.ts.
 */
export const TITLE_LETTERING = (family) => `art.title.lettering.${family}`;
export const TITLE_LETTERING_AT = 'lettering word';
export const CUTS_KEY = 'cuts';
export const IN_WORD_BOX = 'in_word_box';
/**
 * KIT 192, THE BLEED A PIECE'S MAKER SAYS OF IT (`BLEED_KEY`; the keeper's row O3525; the lead's kt116 of Dec 12, 2026,
 * 11:25 PM MT, (3): "the ring of light inside the rim where it was asked around it: yours to cure inside the piece, by
 * code over the cut"). A piece whose picture is larger than the box it is laid in (a light, a shadow round it) says
 * so by its `bleed`, four sides in px of the picture (src/ui/kit-register.ts l.27), and until now only a hand's record
 * gave one (`HAND_KEY`). A bind that names the record its maker writes beside the piece (`bleed_of`, a path under
 * assets-src/ui-kit/: the lit round button's is tool_round/cut.json, by tool_round/make.py) takes the bleed from it
 * and types none of it. The record is held to the file: under `cuts`, by the bind's own name, its sha256 is the
 * piece's and its size the picture's (the maker makes his picture and his record together), and its `bleed` is four
 * sides of whole px that leave something of the picture between them. tests/world/kit/ui_kit.tool_round.test.ts.
 */
export const BLEED_KEY = 'bleed_of';
/**
 * The bleed a maker's record says of a piece, or a throw where the record is not of that piece or says none.
 * @param {string} bound the bind's name, by which the record holds the piece under `cuts`
 * @param {string} path the record's path as the bind names it (for the words of a refusal)
 * @param {unknown} said the record as read
 * @param {{ sha256: string, size: number[] }} row the piece as the kit read it
 * @returns {{ left: number, top: number, right: number, bottom: number }}
 */
export function bleedSaid(bound, path, said, row) {
  const cut = said?.cuts?.[bound];
  if (cut === null || typeof cut !== 'object' || cut.sha256 !== row.sha256 || !Array.isArray(cut.size) || cut.size[0] !== row.size[0] || cut.size[1] !== row.size[1]) throw new Error(`${BINDS}: ${bound}: the maker's record ${path} is not of this piece (sha256, size): the maker makes his picture and his record together`);
  const whole = (n) => Number.isInteger(n) && n >= 0;
  const bleed = cut.bleed;
  if (bleed === null || typeof bleed !== 'object' || Object.keys(bleed).sort().join() !== [...SIDES].sort().join() || !SIDES.every((k) => whole(bleed[k])) || bleed.left + bleed.right >= row.size[0] || bleed.top + bleed.bottom >= row.size[1]) throw new Error(`${BINDS}: ${bound}: the maker's record ${path} says a bleed that is not four sides of whole px inside its picture`);
  return Object.fromEntries(SIDES.map((k) => [k, bleed[k]]));
}
/** The placeholder a family's layouts hold for the painting: named by the px of the family's reference window. */
export function titlePaintingAt(family, root = ROOT) {
  const shape = JSON.parse(readFileSync(join(root, RULES), 'utf8')).shapes[family];
  return `PLACEHOLDER ART OWED: Title painting, ${shape.pt[0] * shape.px_per_pt} x ${shape.pt[1] * shape.px_per_pt} px`;
}
function titleStoodFor(root) {
  return { ...Object.fromEntries(familiesOf(root).map((family) => [titlePaintingAt(family, root), TITLE_ROW(family)])), [TITLE_RIDER_AT]: TITLE_RIDER };
}
/**
 * `STOOD_FOR` IS THE DEFEAT'S LIST ALONE, as it stood before KIT 31: the app's binder holds its own list to it
 * (src/ui/binders/results.ts `ART_OF`; tests/app/defeat-art.test.ts: "the binder reads the kit's own list of the
 * placeholders that stand for a part"), and KIT 31 had laid the Title's placeholders into the same name, which
 * turned that test red (MEASURED in the whole run on 6e3ec117, Dec 5, 2026: 2 failed). The Title's are a list
 * of their own, `TITLE_STOOD_FOR`, for the binder that will lay them (R132); the kit reads both (`EVERY_STOOD_FOR`).
 */
export const STOOD_FOR = DEFEAT_STOOD_FOR;
export const TITLE_STOOD_FOR = titleStoodFor(ROOT);
export const EVERY_STOOD_FOR = { ...STOOD_FOR, ...TITLE_STOOD_FOR };
/**
 * KIT 120, THE MENU LANDSCAPE BEHIND SETTINGS AND THE SAVE'S SCREENS (the look sample's line settings.170; the
 * second screens helper's ask of Dec 9, 2026, 2:09 PM MT; the lead's yes of 2:15 PM MT: "the painting held for the
 * moments opened from a menu alone, so that the holds of a ride do not grow ... over a ride no painting is laid and
 * none is loaded. For the save notices you apply the same by the plans rows"). The plan makes the Title's painting
 * and the ground behind Settings ONE picture (game-plan/SCREENS-menus.md l.496: "Title, Settings and save states |
 * Use the kept menu landscape"). The carried layouts of Settings, Delete save, Import save and the save's notices
 * hold that ground as a placeholder named by its window's size in px ("PLACEHOLDER ART OWED: the kept menu
 * landscape, 1920 x 1080 px"), one name a family, and those of Remap keys by the words alone, with no size
 * (pipeline/compose/moments/remap_keys.py l.176). Each stands for the painting of its file's OWN family,
 * `art.title.<family>`: a sized name by its size (the family whose reference window has it, src/data/ui/rules.json
 * `shapes`; no size is typed here), the name with no size by the file's `shape`.
 * A LIST OF ITS OWN, as the Title's is beside the Defeat's: the app holds its list equal to `TITLE_STOOD_FOR`
 * (tests/app/title-art.test.ts, "the kit's own list"), so the ground is in neither that list nor
 * `EVERY_STOOD_FOR`; the kit reads all three by `stoodFor`.
 * WHAT THE GROUND DOES NOT DO (`holdsOf`): it never makes a painting a picture of a ride. Where it stands is the
 * plan's (game-plan/rulings/LR508.md (2)(a): "Opened from a menu it stands on the menu landscape under black 60%;
 * opened from Pause on the stopped run under black 75%, Pause not drawn"; game-plan/GAME-PLAN-exact-rules.md l.131,
 * H7, of the save's banner: "it is not drawn over live play (LR408)", and over a prompt of a ride the ride stands
 * under it; research/round7/compose/STAND-INS.md l.348, "The ground behind Settings ... the menu's painting, as on
 * Settings (LR508)").
 */
export const LANDSCAPE_AT = 'PLACEHOLDER ART OWED: the kept menu landscape';
/** The placeholder a family's layouts hold for the ground: named by the px of the family's reference window. */
export function landscapeAt(family, root = ROOT) {
  const shape = JSON.parse(readFileSync(join(root, RULES), 'utf8')).shapes[family];
  return `${LANDSCAPE_AT}, ${shape.pt[0] * shape.px_per_pt} x ${shape.pt[1] * shape.px_per_pt} px`;
}
export const LANDSCAPE_STOOD_FOR = Object.fromEntries(familiesOf(ROOT).map((family) => [landscapeAt(family, ROOT), TITLE_ROW(family)]));
const FAMILIES_OF_THE_RULE = new Set(familiesOf(ROOT));
/**
 * KIT 189, THE SAME GROUND BEHIND THE CREDITS OPENED FROM A MENU (the lead's kt100 (3) of Dec 12, 2026: "the kept
 * menu landscape"; "where an approved Round picture holds the thing it is cut and laid and nothing is painted
 * anew"). The carried layouts of the Credits hold, on the moment opened from Settings out of a menu, a ground of
 * another name with no size (research/round7/compose/STAND-INS.md l.371: "credits 76 | The menu's landscape |
 * `from_settings`, all four shapes | A marked ground under black 60% (`w.backdrop(S, owed='the menu landscape')`) |
 * Art owed, not kit ...: the scene behind Settings"). The scene behind Settings is the ground above
 * (game-plan/SCREENS-menus.md l.496; l.590: "Credits open from Settings only, wherever Settings was opened
 * (LR457)"), so the name stands for the painting of its file's OWN family (`layout.shape`), `art.title.<family>`,
 * and for nothing in a file of no family. NOTHING IS PAINTED and no row is added.
 * A NAME OF ITS OWN, in no list: the app holds its lists equal to `TITLE_STOOD_FOR` and `LANDSCAPE_STOOD_FOR`
 * (tests/app/title-art.test.ts, tests/app/menu-landscape.test.ts), so neither takes it; the kit reads it by
 * `stoodFor`. The binder that lays the row where the name stands is the app's (kit/REQUESTS.md).
 * IT IS THE GROUND (`isLandscape`): asked, and never held by a ride, though the Credits are a row of OVER_A_RUN.
 */
export const CREDITS_GROUND_AT = 'PLACEHOLDER backdrop owed: the menu landscape';
/** Whether an element is the ground of the menu landscape (KIT 120), under any of its names (KIT 189: the Credits'). */
export function isLandscape(e) {
  return e.part === undefined && typeof e.name === 'string' && (e.name === LANDSCAPE_AT || e.name === CREDITS_GROUND_AT || Object.hasOwn(LANDSCAPE_STOOD_FOR, e.name));
}
/**
 * KIT 186, THE ENDING'S PAINTING (the keeper's rows O1727 and O1744; the lead's kt100 (1) and kt102 of Dec 12,
 * 2026: "Rows art.ending by family, as art.title stands"). WORKING PICTURES, NOT APPROVED, bound in binds.json,
 * one a family, each carrying the word of its window (`WINDOW_KEY`). The carried layouts of the Ending
 * (src/ui/layouts/campaign_ending/, every file of the four families) hold the painting as ONE placeholder of
 * one name with no size, `ENDING_AT`; it stands for the painting of its file's OWN family (`layout.shape`), and
 * for nothing in a file of no family. A LIST OF ITS OWN, as the ground's is: the app holds its lists equal to
 * `STOOD_FOR` and `TITLE_STOOD_FOR`, so the name is in neither, nor in `EVERY_STOOD_FOR`; the kit reads it by
 * `stoodFor`. The binder that lays the row where the placeholder stands is the screens' (kit/REQUESTS.md).
 * ITS HOLD is worked out, not typed: the Ending is a row of OVER_A_RUN (see there), so the painting is `over`.
 */
export const ENDING_AT = 'PLACEHOLDER backdrop owed: the Ending painting';
export const ENDING_ROW = (family) => `art.ending.${family}`;
/**
 * The row a placeholder stands for: an element that names no part and whose name is of the Defeat's list, the
 * Title's, the ground's (KIT 120; KIT 189, the Credits') or the Ending's (KIT 186). `shape` is its file's own
 * (`layout.shape`): the ground with no size and the Ending's painting stand for the painting of that family, and
 * for nothing in a file of no family.
 * @returns {string | undefined}
 */
export function stoodFor(e, shape) {
  if (e.part !== undefined || typeof e.name !== 'string') return undefined;
  if (Object.hasOwn(EVERY_STOOD_FOR, e.name)) return EVERY_STOOD_FOR[e.name];
  if (Object.hasOwn(LANDSCAPE_STOOD_FOR, e.name)) return LANDSCAPE_STOOD_FOR[e.name];
  if ((e.name === LANDSCAPE_AT || e.name === CREDITS_GROUND_AT) && FAMILIES_OF_THE_RULE.has(shape)) return TITLE_ROW(shape);
  if (e.name === ENDING_AT && FAMILIES_OF_THE_RULE.has(shape)) return ENDING_ROW(shape);
  return undefined;
}
/**
 * KIT 29, PARTS DRAWN FOR AN ELEMENT'S ROLE (the lead's question of Dec 4, 2026, 11:03 PM MT, (B): the probe of
 * T44 found that Settings, Sound draws a name and a value and no slider, track or switch). A carried layout asks
 * a slider and a toggle by `role` alone, with no `part` (settings/group_sound_computer.json: `"role": "slider",
 * "value": 1`; `"role": "toggle", "on": true`), and the record's composer draws each from parts by its own rule
 * (research/round7/compose/compose.py l.1307 to l.1319): the toggle is `toggle.track` in its state on or off, by
 * whether the element's `on` is true, with `knob.round` on it; the slider is `slider.track` where the record's
 * parts hold it as a plate (they do: research/round7/compose/parts/parts.json), the gold fill by code
 * (`bar.fill.gold`) and `knob.round`. research/round7/compose/look/settings/RULES.md l.193 to l.194 says the
 * same: "The on switch and its knob | `toggle.track.on`, `knob.round`", "The slider's track | `slider.track`".
 * So an element of such a role that names no part asks the role's part, on every screen: a row of states in
 * EVERY state `states` names, whichever a carried moment shows, because a press turns it. `field` is the
 * element's field the composer reads the state from, `states` what it reads for the field true and not true.
 * The knob is BUILT's (below); the stepper names its parts there too.
 *
 * KIT 30, THE SLIDER'S TRACK IS THE GROOVE, A MARKED DEPARTURE FROM THE RECORD. The record's `slider.track` is a
 * bright gold plate, and the gold fill laid on it does not read (the second screens helper's sheet of both
 * tracks). The lead ruled on that sheet, Dec 4, 2026, 11:48 PM MT: "RULED: B, bar.groove.track, with the fill laid
 * in the groove's well as the bars' fills are (compose's own well) ... The switch stays as it is. ... This departs
 * from the record (compose.py l.1307 to l.1319), so it goes to Brandon once ... his word replaces it." So the
 * role asks `bar.groove.track`, which is held as Settings is held (over a ride too) with its well's picture; and
 * `slider.track`, asked by nothing now, is no row of the register and no file of the pack. Its redrawn picture
 * and its row of the record (kit.json) stay, so that Brandon's word can put it back by one word here.
 */
export const ROLED = {
  slider: { part: 'bar.groove.track', by: 'a marked departure from the record (research/round7/compose/compose.py l.1312 to l.1319; research/round7/compose/look/settings/RULES.md l.194, which name slider.track): the lead\'s ruling of Dec 4, 2026, 11:48 PM MT, "B, bar.groove.track, with the fill laid in the groove\'s well as the bars\' fills are"; it goes to Brandon once and his word replaces it' },
  toggle: { part: 'toggle.track', field: 'on', states: { true: 'on', false: 'off' }, by: 'research/round7/compose/compose.py l.1307 to l.1311; research/round7/compose/look/settings/RULES.md l.193' },
};
/** The role's part an element asks by its role alone (ROLED), with the states it is asked in; null where it asks none so. */
export function roledOf(e) {
  if (e.part !== undefined || typeof e.role !== 'string' || !Object.hasOwn(ROLED, e.role)) return null;
  const r = ROLED[e.role];
  return { part: r.part, states: r.states ? Object.values(r.states) : [undefined] };
}
/**
 * Names taken ahead of the carried layouts that will name them (KIT 21): a picture the screens' agent holds a
 * moment back for until a kit holds it, so the layout cannot come first. Each name with the layout of the
 * planning record that names it as an icon; the take reads that layout from git and stops where it does not
 * name the icon, and kit.json keeps the layout and its blob (`awaited`). The screen is the layout's folder.
 * Until a carried layout names it, the row of the register says `awaited_by` with that screen, and holds its
 * picture as that screen will (see HOLDS); from then on it is asked like every other and says `asked_by`.
 * The two mouse icons of the lesson of the ride (asked by the screens' agent, G, by mail of Dec 4, 2026, 3:22 AM
 * MT: the moments teach_ride_mouse_point and teach_ride_mouse_hold of teach_captions are held back for them;
 * the lead's yes of 3:48 and 4:46 AM MT, row O1020: "carried from the record, red first, nothing generated").
 * The record's rows of the two names are its own pictures of the mouse plain and of the mouse with its left
 * button lit (research/round7/compose/parts/parts.json; references/kit/parts/redraw/icon.lesson.mouse.unlit.png
 * and icon.lesson.mouse.lit.png), status "not judged".
 * KIT 23, the seven parts of the boss's bar's kinds (asked by G by mail of Dec 4, 2026, 5:48 AM MT: its layouts
 * of boss_bar on agent/screens name them and the register holds no row, so the Dread band is not drawn, the
 * moment `Escaping` is left out of the carry, the gate clock and the Twins' divider are stand-ins; the lead's yes
 * of 6:12 AM MT: "carried from the record as the mouse icons were, red first, no take, each registered as not
 * judged"). An awaited name is a part or an icon, as the record's layout names it (the take reads which, `as`).
 * Each is the record's own row: five pictures of references/kit/parts/redraw/, one a proof's file of release 6
 * (bar.boss.dread.floor, the floor under the Dread bar's clear well: the record calls it "a stand-in"; its row
 * of the register says `not_a_part`), and one a ramp by code the record calls a PROPOSAL (bar.fill.steel; its
 * row of `by_code` keeps the record's words, `proposal`, as bar.fill.gold's does).
 * KIT 152, the track of the best lord's bar on the Land view (work/OWED.md row O2012; asked by the second
 * screens helper by mail of Dec 10, 2026, 8:38 PM MT: his binder lays the bar on `bar.boss.track` as a stand-in,
 * "the planning's module names `bar.bestlord.track` ... and the build's register holds no row of that name";
 * asked of the lead with my pick at 9:47 PM MT). The record's own row and picture
 * (references/kit/parts/redraw/bar.bestlord.track.track.png, status "not judged"), carried as the seven were:
 * nothing generated. The record's layout names beside it two marks at the thirds as `bar.boss.notch` with the
 * note "STAND-IN (K): bar.bestlord, the diamond mark at a third of the bar; it is not loaded": that mark has no
 * row of the record and is NOT taken here.
 */
const BOSS_BAR = 'research/round7/compose/layouts/boss_bar/';
export const AWAITED = {
  'bar.boss.dread': `${BOSS_BAR}bar_dread_computer.json`,
  'bar.boss.dread.floor': `${BOSS_BAR}bar_dread_computer.json`,
  'bar.bestlord.track': 'research/round7/compose/layouts/land_view/lord_level_best_bar_computer.json',
  'bar.boss.twin': `${BOSS_BAR}bar_twin_computer.json`,
  'bar.escape.track': `${BOSS_BAR}bar_runner_escaping_computer.json`,
  'bar.fill.steel': `${BOSS_BAR}bar_runner_paused_computer.json`,
  'icon.chevrons': `${BOSS_BAR}bar_runner_escaping_computer.json`,
  'icon.gate': `${BOSS_BAR}bar_runner_escaping_computer.json`,
  'icon.lesson.mouse': 'research/round7/compose/layouts/teach_captions/teach_ride_mouse_point_computer.json',
  'icon.lesson.mouse_hold': 'research/round7/compose/layouts/teach_captions/teach_ride_mouse_hold_computer.json',
};
/** The plates whose icon the layouts' notes say has no seat, and the icons they say it of (READ on the carried layouts' notes). */
const SEATED = ['button.iron', 'button.second2', 'button.gold', 'button.disabled'];
const SEAT_ICONS = ['icon.crossed_swords', 'icon.castle'];
/**
 * THE WORDS THE PAINTER LAYS A SEAT BY (KIT 38; the lead's word of Dec 5, 2026, 8:58 AM MT: the seat is laid by the
 * painter, no layout moves, "every number of the seat ... as WORDS of the row button.seat, so that he reads them
 * by name and types none"). A bind's `seat` (assets-src/ui-kit/binds.json, with its `seat_why`): each length a
 * share of the plate's drawn height, `icon` a share of the seat's own width, `rule_fill` a paint as the layouts
 * write one. The script adds `on`, the plates a seat stands on (SEATED), and `icons`, the icons a seat is for
 * (SEAT_ICONS; the third screens helper's ask of Dec 5, 2026, 9:30 AM MT: the same plates carry an icon and a word
 * with NO note on 1,200 more buttons, and a seat there is astray: a plate of `on` AND an icon of `icons` is the
 * notes' set), and holds the words to their kinds and to their order along the plate: the seat inside the plate
 * from its tip, the rule after the seat.
 *
 * KIT 41 (the third screens helper's ask of Dec 5, 2026, 10:28 AM MT, of what the lead saw on the wide window's
 * one-line plate): `across_least`, the seat's least width as a share of the plate's drawn WIDTH (UI5-1 paints one
 * socket down a column of plates of two heights), by which a seat GROWS (`seatGrows`); `rule_edge`, a paint laid
 * under the rule, `rule_edge_thick` of the plate's height wide, so that the gold rule is read on a gold plate.
 */
export const SEAT_SHARES = ['across', 'across_least', 'in', 'icon', 'rule_in', 'rule_tall', 'rule_thick', 'rule_edge_thick', 'gap'];
export const SEAT_PAINT = 'rule_fill';
export const SEAT_EDGE = 'rule_edge';
/**
 * How much a seat grows on a plate drawn `wide` by `high`: 1, or the share that makes the socket `across_least` of
 * the plate's width where that is more than `across` of its height. EVERY LENGTH OF THE SEAT ALONG THE PLATE is
 * laid by it from the plate's left tip (`across`, `in`, `rule_in`, `rule_thick`, `rule_edge_thick`, `gap`: each
 * times the plate's height times this share); `rule_tall` is not: the rule's height is the plate's.
 */
export function seatGrows(seat, wide, high) {
  return Math.max(1, (seat.across_least * wide) / (seat.across * high));
}
export const SEAT_ON = 'on';
export const SEAT_FOR = 'icons';
export function seatOf(name, seat) {
  const fault = (why) => new Error(`${BINDS}: ${name}: its seat ${why}`);
  if (seat === null || typeof seat !== 'object' || Array.isArray(seat)) throw fault('is no row of words');
  const known = [...SEAT_SHARES, SEAT_PAINT, SEAT_EDGE];
  for (const word of Object.keys(seat)) if (!known.includes(word)) throw fault(`says ${word}, no word of a seat (${known.join(', ')})`);
  for (const word of SEAT_SHARES) if (!(typeof seat[word] === 'number' && seat[word] > 0 && Number.isFinite(seat[word]))) throw fault(`gives no ${word} that is a share over nothing`);
  for (const word of [SEAT_PAINT, SEAT_EDGE]) if (!(typeof seat[word] === 'string' && seat[word].length > 0)) throw fault(`gives no ${word}`);
  // Along the plate from its left tip: the seat whole inside the plate, the rule clear of the seat; the icon inside the seat; the rule no taller than the plate.
  if (!(seat.in - seat.across / 2 > 0)) throw fault('reaches left of the plate\'s tip');
  if (!(seat.rule_edge_thick > seat.rule_thick)) throw fault('has a rule whose edge is no wider than the rule');
  if (!(seat.rule_in - seat.rule_edge_thick / 2 > seat.in + seat.across / 2)) throw fault('has its rule on the seat, not after it');
  if (!(seat.icon < 1 && seat.across < 1 && seat.rule_tall < 1 && seat.across_least < 1)) throw fault('is larger than what holds it (the icon in the seat; the seat and the rule in the plate\'s height; the seat in the plate\'s width)');
  return { [SEAT_ON]: [...SEATED], [SEAT_FOR]: [...SEAT_ICONS].sort(), ...seat };
}
/**
 * Names offered ahead of the layouts that will name them, where the planning record holds no row of the name
 * and no layout of it (KIT 24; the lead's rulings of Dec 4, 2026, 7:47 and 7:57 AM MT, on the looks he saw): a
 * carried layout still holds a STAND-IN where the piece will stand, and says so in its own `note`. Each name
 * with the beginnings of the notes it is offered for: the screens that wait for it are READ from the carried
 * layouts (every element whose `note` begins so), not typed. Until a carried layout names it as a part, its row
 * of the register says `awaited_by` with those screens and holds its picture as they will (see HOLDS); from
 * then on it is asked like every other and says `asked_by`. A name whose stand-in no layout holds any more and
 * that none names stops the build: it is offered to no one. Each is bound in binds.json, NOT APPROVED.
 * `chest.front.closed`, `chest.front.open`: the chest seen from the front (the layouts name a file that is not
 * there, art/cache/standin_chest_front_*.webp, so the game draws no chest). `divider.arm`, `divider.star`: the
 * pointed divider as three parts in one box, an arm, the star, the arm mirrored by the layout. `well.art.field`:
 * the picture's field as nine slices, where the layouts draw a tile by code (the chest's and the lessons', and
 * the low, the wide and the tall tile of the menus); `well.art.field.chosen` and `well.art.field.locked`: its two states, each the
 * kit's own tile of that state cut and drawn as the field is, where the layouts draw a gold line by code or lay
 * the padlock on a tile whose rim is drawn by code. `button.seat` (KIT 36): the round seat of a button's icon at
 * the plate's left end, where the layouts set icon and word as one centred group; the rule after it is the
 * layout's, drawn by code as its other gold lines. A stand-in is known by how its note begins.
 */
export const OFFERED = {
  'chest.front.closed': ['STAND-IN: standin_chest_front_closed'],
  'chest.front.open': ['STAND-IN: standin_chest_front_open'],
  'divider.arm': ['STAND-IN: divider.', 'STAND-IN: the plain rule by code for the painted pointed rule (kit `divider`'],
  'divider.star': ['STAND-IN: divider.', 'STAND-IN: the plain rule by code for the painted pointed rule (kit `divider`'],
  'well.art.field': ['STAND-IN: well.art.', ...['low', 'wide', 'tall'].map((shape) => `STAND-IN: the rim and the ground of a ${shape} tile are drawn by code in the colours of well.art`)],
  'well.art.field.chosen': ['STAND-IN: a gold line drawn by code over the iron rim, with the tool\'s glow, stands in for `well.art.chosen` on a tile whose rim is drawn by code'],
  'well.art.field.locked': ['STAND-IN for `well.art.locked` on a tile whose rim is drawn by code'],
  // KIT 36 (the lead's word of Dec 5, 2026, 8:26 AM MT: "the seat a kit picture, the rule drawn by the layout as
  // its other gold lines are"): the round seat of a button's icon, where the layouts set the icon and the word as
  // one centred group and say so.
  'button.seat': SEATED.flatMap((plate) => SEAT_ICONS.map((icon) => `STAND-IN on \`${plate}\`: the icon \`${icon}\` has no seat at the plate's left end with a rule after it`)),
};
/**
 * THE PICTURES OF THE RIDER'S AND THE MOUNTS' PLACES BEFORE A RIDE (O1502; the lead's ruling of Dec 5, 2026, 9:19
 * AM MT: "on the Loadout ... the riders tile and the nine mounts tiles hold no picture, in the Stable the mounts
 * well is an empty purple square ... Cuts of approved pictures as working pictures, no take without my word ...
 * the binding the apps builders"). The carried layouts lay in these places a picture of the planning's cache that
 * the game does not hold (`art/cache/<id>.webp`, or its larger copies `_1280`, `_2560`): the BODY whole, to
 * contain, and in the Loadout's tiles the same body to cover with a `crop` (the head). No layout names a part
 * there, so these are offered ahead of the layouts as OFFERED's are, and known not by a note but by the picture:
 * `picture.<id>` stands where an element lays the body whole (no `crop`) and is named as the screens' builder
 * binds it (his mail of Dec 5, 2026, 9:25 AM MT: "picture.knight (the Loadout's plinth, whole ...); picture.
 * mount_<stem> ... (the Stable's well and tiles, Mount won, whole)": READ on the layouts, the well is the element
 * `mount art ...`, a tile `tile ...`; the ride's own figure, `rider on the Destrier`, is none of them);
 * `portrait.<id>` where an element lays it with a `crop`. The ids are the planning's (research/round7/compose/
 * art/art_index.json; the layouts' `mount_ninth` is the White Hart). THE RIDER'S BODY has no row here. (Until
 * KIT 122 it was offered as the kit's `art.title.rider`, the approved KN1-1 alone on clear, "which the Loadout's
 * plinth can lay as it is"; no code laid it there. From KIT 122 that row is the Title's painted rider, the knight
 * painter's picture, and the cut of KN1-1 ships in no row: it stays in the kit's folder as the body the rider's
 * head portrait is cut from. A row `picture.knight` is not built: nobody asked it.)
 * THE BODY IS OFFERED FOR THE STABLE ALONE (`on`), not for Mount won, MY PICK: the ruling is of the places a
 * player meets before his first ride; Mount won is a screen over the ride, so a body offered there would be
 * held through the ride (the hold `over`) where the screens' builder asked the hold of the menus; and its well
 * draws a body at 2.3 to 2.5 times its cut on the judged windows (MEASURED by ui_kit.base_draws.mjs with the
 * place offered: 2.304 to 2.509 on the sideways phone for the seven of a sheet of six), which no cut of a small
 * figure gives. It stays the stand-in there until a painting of the mount is made.
 * Each is bound in binds.json, NOT APPROVED; made by assets-src/ui-kit/portraits/make.py.
 */
export const PICTURED = /^art\/cache\/([a-z_]+?)(?:_1280|_2560)?\.webp$/;
const RIDER = 'knight';
const MOUNTS = ['destrier', 'giant_boar', 'war_wolf', 'aurochs', 'sabre_cat', 'war_bear', 'wingless_drake', 'ninth', 'gryphon'].map((stem) => `mount_${stem}`);
const STALL = ['mount art ', 'tile '];
const STABLE = ['stable'];
export const PLACED = Object.fromEntries([
  ...MOUNTS.map((id) => [`picture.${id}`, { picture: id, named: STALL, on: STABLE }]),
  ...[RIDER, ...MOUNTS].map((id) => [`portrait.${id}`, { picture: id, crop: true }]),
]);
/** Whether an element of a layout of a screen is the place of a PLACED name (its mark). */
export function placedAt(e, mark, screen) {
  if (typeof e.picture !== 'string' || PICTURED.exec(e.picture)?.[1] !== mark.picture) return false;
  if (mark.on !== undefined && !mark.on.includes(screen)) return false;
  if (mark.crop === true) return Array.isArray(e.crop);
  return e.crop === undefined && typeof e.name === 'string' && mark.named.some((n) => e.name.startsWith(n));
}
/**
 * NAMES A BINDER LAYS BY CODE (KIT 42): a picture no layout of the planning record names and none will, since
 * the screen's binder makes the element that draws it. Each name with the screens whose binder lays it, and
 * what says so. The row of the register says `awaited_by` with those screens, holds its picture as they will
 * (see HOLDS), and is bound in binds.json. A carried layout that names it after all asks it like every other.
 * `icon.chevrons.danger`: the attack-entry chevrons at the window's border (game-plan/BALANCE-feel.md l.127:
 * "pulsing danger-coloured attack-entry chevrons at the HUD-safe edge where any off-screen telegraphed lane
 * enters the screen"; the lead's order of Dec 5, 2026, 12:32 PM MT: "drawn from the kits icon.chevrons, the
 * double chevron, in the styles danger colour ... with a dark edge and no box"). The screens are those of live
 * play, on each of which the chevrons are laid (src/ui/flow.ts l.60, `LIVE_SCREENS`; the app builder's word of
 * Dec 5, 2026, 1:06 PM MT: "name the seven"); tests/world/kit/ui_kit.chevrons.test.ts holds this list to that one.
 * `icon.guide_arrow.elite` (KIT 46, O1629): the elite's edge marker, the kit's guide arrow in the rim's gold on
 * the rim's dark (game-plan/LEAD-RULINGS.md l.96, LR70: "The elite's edge arrow is the same gold"; the lead's
 * ruling of Dec 5, 2026, 4:08 PM MT: "a row icon.guide_arrow.elite; ... the arrow laid WHOLE, never off"). The
 * binder lays the guide markers on every screen of live play, where it lays the chevrons (src/app/game.ts, the
 * edge markers' pass; src/ui/edge-marker.ts `guideMarkers`); tests/world/kit/ui_kit.elite_arrow.test.ts holds
 * this list to `LIVE_SCREENS`.
 * `banner.danger.tall` (KIT 47): the two-line warning plate, the kept plate `banner.danger` made taller of its own
 * px (assets-src/ui-kit/tall/make.py; the lead's order of Dec 5, 2026, 7:55 PM MT, and his ruling of 8:26 PM MT:
 * "YES banner.danger.tall, bound like the kept plate"). No layout names it: the screens' painter lays it in the
 * place of `banner.danger` where a boss's name takes two lines (src/ui/compose.ts, the third screens helper's
 * binding; the one-line plate's `words` name it, `taller`). It is a part, not an icon (`what`).
 */
const TOOLS_LAID = 'the round tools of Level up, held for the ride ahead of the screen binding (KIT 192; the keeper\'s row O3525)';
export const LAID_BY_CODE = {
  'icon.chevrons.danger': { screens: ['hud', 'boss_bar', 'boss_warning', 'teach_captions', 'post_revive', 'found_banner', 'land_rules'], by: 'src/ui/flow.ts LIVE_SCREENS; game-plan/BALANCE-feel.md l.127' },
  'icon.guide_arrow.elite': { screens: ['hud', 'boss_bar', 'boss_warning', 'teach_captions', 'post_revive', 'found_banner', 'land_rules'], by: 'src/ui/flow.ts LIVE_SCREENS; src/ui/edge-marker.ts guideMarkers; game-plan/LEAD-RULINGS.md l.96' },
  'banner.danger.tall': { screens: ['boss_warning'], what: 'part', by: 'src/ui/compose.ts, where a boss\'s name takes two lines; the lead\'s order of Dec 5, 2026, 7:55 PM MT' },
  // KIT 53: the two-line name plate of a boss, the kept plate `plate.boss_name` made taller of its own px with its studs at the middle
  // (assets-src/ui-kit/tall/make.py `taller_moved`): laid in the place of `plate.boss_name` where a boss's name takes two lines.
  'plate.boss_name.tall': { screens: ['hud'], what: 'part', by: 'src/ui/compose.ts, where a boss\'s name takes two lines on its plate (the layouts of boss_bar); the lead\'s rule of Dec 6, 2026, 1:50 AM MT, point 4, and his word of 2:05 AM MT' },
  // KIT 71: the tall chest ribbon, the kept ribbon `section.strip.iron` as the kit ships it made 32 rows higher of its own px
  // (assets-src/ui-kit/tall/ribbon.py: pieces moved and cut, none mirrored): to be laid in the place of `section.strip.iron`
  // where a chest's names stand on it. NOT WIRED: the kept ribbon stays until the third screens helper has wired every place,
  // and nothing is wired before the lead has looked (his word of Dec 6, 2026, 10:42 AM MT).
  'section.strip.iron.tall': { screens: ['chest'], what: 'part', by: 'src/ui/compose.ts, where a chest\'s names stand on the ribbon (the layouts of chest); the lead\'s row of Dec 6, 2026, 10:17 AM MT, and his word of 10:42 AM MT' },
  // KIT 120: the chest's ribbon with no rivets, the tall chest ribbon with the field of another stretch of itself laid over each
  // stud and its shade (assets-src/ui-kit/bare/make.py): to be laid in the place of `section.strip.iron.tall` on the chest, where
  // the approved picture shows a ribbon with no rivets (the look sample's line chest.282). NOT WIRED and not approved: see NOT_DRAWN_YET.
  'section.strip.iron.tall.bare': { screens: ['chest'], what: 'part', by: 'the chest\'s binder or the composer\'s table of tall kinds, where a chest\'s names stand on the ribbon (the layouts of chest); the look sample\'s line chest.282, and the lead\'s yes of Dec 9, 2026, 2:15 PM MT, (B)' },
  // KIT 121: three pieces of the hands, each a row NEW to the kit (the lead's orders of Dec 9, 2026, 2:26 and 2:55 PM MT; his word of
  // 4:26 PM MT: "each a NEW ROW beside what stands, not approved, on NOT_DRAWN_YET; the swap on a screen is the screens helpers rev").
  // No code lays one yet. (The fourth piece, the panel's frame drawn anew, is no row of this table: by his ruling R56 of 4:53 PM MT it
  // stands under the ONE row panel.frame, which the carried layouts ask.)
  'well.lined': { screens: ['delete_save', 'import_save', 'remap_keys', 'save_notices', 'settings'], what: 'part', by: 'the composer, where a lined well is drawn by code today (the elements named "... well" of those screens, one fill and one line); the look sample\'s line settings.172, and the lead\'s order of Dec 9, 2026, 2:26 PM MT' },
  'ribbon.card': { screens: ['level_up'], what: 'part', by: 'the composer, where a card of the Level up hand says its state on a tag (pill.dark.plain today); the look sample\'s line level_up.131, and the lead\'s order of Dec 9, 2026, 2:55 PM MT' },
  'divider.plain': { screens: ['defeat', 'evolve_fuse_choice', 'victory'], what: 'part', by: 'the composer, where a hair line is drawn by code today (the elements named "rule above the gold block" and "rule"); the look sample\'s lines defeat.98, victory.103 and evolve_fuse_choice.146, and the lead\'s order of Dec 9, 2026, 2:26 PM MT' },
  // KIT 120c: the scroll bar's thumb, the kit's kept `scroll.thumb` laid standing on the thumb of every list longer than its window
  // (the look sample's line settings.173; the lead's yes of Dec 9, 2026, 3:00 PM MT, kt5 (2): "scroll.thumb goes to hold run ...
  // and lands with the screens app builders rev"; the track stays by code, STAND-INS entry 3.17). A RULE OF THE COMPOSER LAYS IT, no
  // element of a layout: for an element with `clip: "y"`, and for one with `clip: true` and a `content_h`; not for `clip: "x"`, not
  // where the element says `scrollbar: false` (the screens app builder's mail of 3:28 PM MT, READ by him in src/ui/compose.ts at his
  // 399acd91: "the rule is the composer's own and names no screen"). So the screens are those whose carried layouts hold such a list:
  // tests/world/kit/ui_kit.thumb.test.ts holds this list to the layouts. Some of them stand in a ride (the chest, Pause, Settings from
  // Pause), so the picture is held for a ride from this rev, BEFORE the composer's piece joins (the lead's precedent of KIT 111, Dec
  // 7, 2026, 8:07 PM MT: "YES, the child first"); it is no row of NOT_DRAWN_YET.
  'scroll.thumb': { screens: ['abandon_confirm', 'buy_confirm', 'chest', 'codex_achievements', 'codex_armoury', 'codex_bestiary', 'controller_lost', 'credits', 'defeat', 'delete_save', 'end_run_confirm', 'evolution', 'evolve_fuse_choice', 'fusion', 'import_save', 'land_view', 'leave_prompt', 'loadout', 'main_menu', 'outfitter', 'pause', 'refund_confirm', 'remap_keys', 'restart_confirm', 'resume_panel', 'save_notices', 'settings', 'stable', 'store', 'teach_captions', 'upgrades', 'victory', 'world_map'], what: 'part', by: 'src/ui/compose.ts scrollBar, on the thumb of every list longer than its window (the screens app builder\'s 399acd91, his mails of Dec 9, 2026, 2:55, 3:25 and 3:28 PM MT); the lead\'s yes of 3:00 PM MT, kt5 (2)' },
  // KIT 85: the close mark in a light ink, the dark mark `icon.close`'s own picture drawn by code in the ink of the kit's other
  // light copies (kit.json, `copy_of`, `ink`): for the kit's dark icon box, where the dark mark is 1.26 to 1 on the face and is
  // nearly lost (KIT 82, fault 5; the lead's word of Dec 6, 2026, 2:32 PM MT: "icon.close.light, a copy by code in the light ink
  // of icon.hold.light ...; the apps builder binds it on dark boxes"). The screens are the two whose carried layouts lay the dark
  // mark on that box; tests/world/kit/ui_kit.close_light.test.ts holds this list to the layouts. NOT WIRED: the layouts name the
  // dark mark and stay byte for byte; the apps builder's binding lays this row in its place.
  'icon.close.light': { screens: ['abandon_confirm', 'resume_panel'], by: 'the apps builder\'s binding, where a carried layout lays icon.close on the kit\'s dark icon box; the lead\'s word of Dec 6, 2026, 2:32 PM MT' },
  // KIT 64: the elements' marks, laid by the results' binder in the picture's place of a mutation line's row of the
  // list "Damage by weapon" (the lead's row of Dec 6, 2026, 7:25 AM MT: "A carry row so that icon.element.<line> ...
  // is also held where the results list draws"; the second screens helper's mail of 7:34 AM MT: the screens are the
  // binder's own two, `screens` of src/ui/binders/results.ts, and no other). The Stable's layouts ask the same rows;
  // these two screens wait for them, so their pictures are held `over` (see HOLDS). A row an element of the kit's
  // binds: tests/world/kit/ui_kit.element_marks.test.ts holds this list to the register's rows and the binder's screens.
  ...Object.fromEntries(['blight', 'fire', 'frost', 'holy', 'steel', 'storm'].map((line) => [`icon.element.${line}`, { screens: ['victory', 'defeat'], by: 'src/ui/binders/results.ts bindResults; the lead\'s ruling of Dec 6, 2026, 7:25 AM MT (a)' }])),
  // KIT 101 (the pictures: KIT 99): the treasure show's four working pieces, NOT APPROVED: a single coin face on and edge on,
  // one ray of light, the chest half open (the lead's row of Dec 6, 2026, 10:49 PM MT; his ruling of 11:15 PM MT: "the four
  // rows enter the register and the pack ... red first, cut once to the widest draw"). No carried layout names one: the
  // chest's show lays them by code from the lists the second screens helper's drawer gives (his word of 10:57 PM MT: "the
  // register's piece by name is what he reads, no plain path"). Each is a part, not an icon (`what`): no glyph of the compose
  // tool stands for one. tests/world/kit/ui_kit.treasure.test.ts holds the rows.
  ...Object.fromEntries(['coin.face.not_approved', 'coin.edge.not_approved', 'light.ray.not_approved', 'chest.front.half.not_approved'].map((name) => [name, { screens: ['chest'], what: 'part', by: 'the chest\'s treasure show, laid by code from the lists of the second screens helper\'s drawer; the lead\'s row of Dec 6, 2026, 10:49 PM MT, and his ruling of 11:15 PM MT' }])),
  // KIT 110: the chosen tile of the chest's locks, the menus' large picture cut once to the widest draw of a tile of the carried
  // moment chest_lock_in, NOT APPROVED (the lead's order of Dec 7, 2026, 6:21 PM MT: "the row well.art.chosen.lock lands WITH the
  // carry of chest_lock_in"; his rulings of 6:25 and 6:29 PM MT). The carried layouts name the large picture; the chest's binder
  // gives a tile this name where the register holds the row (the kit builder's line for kit/REQUESTS.md of 6:26 PM MT, ordered
  // by the lead of the second screens helper at 6:25 PM MT "as a piece over your sha"). It is held for a ride from the rev
  // that brought the row (KIT 111, see NOT_DRAWN_YET). KIT 116: that piece is in (50290fbc), so a ride holds this cut ALONE
  // and the large picture is of the screens outside a ride again (see LAID_AS). tests/world/kit/ui_kit.lock.test.ts holds the row.
  'well.art.chosen.lock': { screens: ['chest'], what: 'part', by: 'src/ui/binders/chest.ts, where the show draws chest_lock_in: a tile whose part is well.art.chosen is given this name where the register holds the row; the lead\'s order of Dec 7, 2026, 6:21 PM MT and his ruling of 6:25 PM MT' },
  // KIT 117: the five status marks for the row under a boss's bar, NOT APPROVED (the lead's order of Dec 8, 2026, 3:31 AM MT:
  // "THE FIVE STATUS MARKS AS PARTS OF THE KIT, for the row under the bar of a boss (O2008, ruled now, built by screens_helper_3)
  // ... THE SAME PIXELS as the painted marks of look B that the marks painter draws over a foe"). Each is the marks painter's
  // file byte for byte (assets-src/ui-kit/status/make.py). No carried layout names one: the third screens helper's row lays
  // them by code (his mail of 3:46 AM MT: "reads each picture's shape from the register row's `size` and lays every part by
  // its name in a box of that shape on whole pixels, all five at ONE scale"). Drawn in a ride: held for a run, and no row of
  // NOT_DRAWN_YET. tests/world/kit/ui_kit.status.test.ts holds the rows.
  ...Object.fromEntries(['bleed', 'burn', 'chill', 'rot', 'shock'].map((look) => [`icon.status.${look}`, { screens: ['boss_bar'], by: 'src/ui/status-row.ts, the row of a boss\'s statuses under its bar (the third screens helper\'s, O2008); the lead\'s order of Dec 8, 2026, 3:31 AM MT' }])),
  // KIT 118: the six land badges of the found weapons of LA2 to LA7, NOT APPROVED (the lead's order of Dec 8, 2026, 4:39 AM MT:
  // "SIX LAND BADGES for the Land views lane ... a found weapon stands at the third level of LA2 through LA7, in this order: Iron
  // Snares, Plague Mire, Cinder Hatchets, Rime Glaive, Saints Ray, Storm Falcons ... he mends the lane by the schedule and builds
  // against THESE NAMES, ruled now"). Each is the kit's own coin of the flame badge with the dark shape of the weapon's own shipped
  // icon on it (assets-src/ui-kit/badges/make.py). No carried layout names one (they name the two that stand on seals 5 and 8
  // and stay byte for byte): the Land view's binder lays them by code. Of the menus, let go at a land's load like the two.
  // tests/world/kit/ui_kit.land_badges.test.ts holds the rows.
  ...Object.fromEntries(['snare', 'mire', 'hatchet', 'glaive', 'ray', 'falcon'].map((badge) => [`icon.land_badge.${badge}`, { screens: ['land_view'], by: 'the Land view\'s binder, the seal of the level where a land\'s weapon is found (the second screens helper\'s lane, O2028 and O2029); the lead\'s order of Dec 8, 2026, 4:39 AM MT' }])),
  // KIT 134 (O2616): the saved run's land on its card, for every land the menus' pack does not hold, NOT APPROVED IN THIS PLACE (the
  // lead's yes of Dec 10, 2026, 7:54 AM MT). Each is the approved key picture of its land whole, reduced once to the largest draw of
  // the place (assets-src/ui-kit/lands/make.py). No carried layout names one: the files lay land 1's picture in the place and the
  // binder of the saved run puts the run's own land into its name and its picture (src/ui/binders/resume_panel.ts `showLand`); the
  // page then reads the row `picture.<the land's code>` from the menus' pack first and from this register next (src/ui/
  // menu-pictures.ts `rowAddress`). The screens are those whose carried files lay the place; they are screens of the menus, so the
  // pictures are held with the menus. Drawn by the page from the rev that brings them: no row of NOT_DRAWN_YET. The codes are the
  // data's lands less the one the menus' pack holds; tests/world/kit/ui_kit.lands.test.ts holds this list and the screens to both.
  ...Object.fromEntries(['LA2', 'LA3', 'LA4', 'LA5', 'LA6', 'LA7', 'LA8'].map((code) => [`picture.${code}`, { screens: ['abandon_confirm', 'main_menu', 'resume_panel', 'save_notices'], what: 'part', by: 'src/ui/binders/resume_panel.ts showLand, the saved run\'s land on the Resume card and on the panel of the saved run; src/ui/menu-pictures.ts rowAddress' }])),
  // KIT 164 (O2371): the Title's painted lettering, one row a family (`TITLE_LETTERING`). No carried layout names one: the files hold
  // the words set by code in the box `lettering word`, the stand-in. The screens are those whose carried files hold the game's name in
  // that box (tests/world/kit/ui_kit.lettering.test.ts holds this list to the files; the Campaign ending holds other words in a box of
  // the same name and is none of them). They are screens of the menus, so the cuts are held with the menus, each in its window's family
  // alone. NOT LAID YET: the laying is the screens app builder's line in src/app/title-art.ts; no row of NOT_DRAWN_YET, which is of the
  // pictures a ride's screen waits for.
  ...Object.fromEntries(familiesOf(ROOT).map((family) => [TITLE_LETTERING(family), { screens: ['abandon_confirm', 'main_menu', 'resume_panel', 'save_notices', 'title'], what: 'part', by: 'src/app/title-art.ts, the screens app builder\'s laying of the painted lettering in the box `lettering word` (not laid yet); the giants\' painter\'s record, references/working/, `names`' }])),
  // KIT 192: THE ROUND TOOLS OF LEVEL UP, the cuts of the two sheets (assets-src/ui-kit/tool_round/make.py and cut.json): WORKING
  // PICTURES, NOT APPROVED (the lead's kt116 of Dec 12, 2026, 11:25 PM MT, (2): "after the red test you cut the pieces into the kit as
  // WORKING pictures, one head, one finished piece"; his sa145 (3): "They are drawn to the boxes the layout names and swapped in by
  // name, moving no box"). The round button of a tool with a charge left (gold), of Skip (iron; the spent one is the iron one dimmed
  // by the page, kt116 (1)) and of a tool whose card is being picked (lit, its light around it in its `bleed`); the round count plate
  // and the wide plate of what Skip gives; the four icons, each one flat ink (PICK, taken by the lead in kt116 (6): "One flat ink an
  // icon, tinted by the page"). Hold the nine cuts for a ride ahead of the Level up binding. Each light mark shares
  // its dark mark's file; only the ink changes (binds.json, as for icon.close.light). The old icons stay.
  ...Object.fromEntries(['button.round.gold', 'button.round.iron', 'button.round.lit', 'badge.count', 'badge.count.wide'].map((name) => [name, { screens: ['level_up'], what: 'part', by: TOOLS_LAID }])),
  ...Object.fromEntries(['icon.tool.reroll', 'icon.tool.hold', 'icon.tool.banish', 'icon.tool.skip']
    .flatMap((name) => [name, name + '.light']).map((name) => [name, { screens: ['level_up'], by: TOOLS_LAID }])),
};
/**
 * THE ROOMS OF THE WORDS LAID ON A PLATE (KIT 47; the lead's order of Dec 5, 2026, 7:55 PM MT: "its record names
 * the rooms: the names room for TWO lines at the names full size, and the kind words room wide enough for the
 * longest kind word of the data ..., the hairlines moved out to it"; of 8:05 PM MT: "the record names for both
 * plates the names room, the kind words room and the four studs boxes"). A row's `words`, written by hand in
 * assets-src/ui-kit/tall/words.json and held to the pictures, the carried layouts and the data by
 * assets-src/ui-kit/tall/make.py --check: `lines`, the lines of the name the plate holds; `name` and `kind`, the
 * two rooms, px of the row's own picture as px IN from its left, top, right and bottom; `studs`, the four studs'
 * boxes [x, y, w, h]; `taller`, on a one-line plate alone, the row of its taller plate. The shape is the screens'
 * reader's (src/ui/kit-register.ts; the third screens helper's mails of 8:00 and 8:12 PM MT), and is held here as
 * he holds it: `lines` a whole number from 1; every number of a room 0 or more; a stud's width and height over
 * nothing; `taller` a row that has `words` of its own. The numbers are of the picture as the record cuts it: a
 * row with `words` is not trimmed and not narrowed (a fault of the build where it is).
 */
export const WORDS = 'tall/words.json';
// KIT 53: a plate with no kind word says no `kind`; a plate with one stud at each end says two studs; and a taller
// plate whose one-line plate the kit makes smaller (so that the one-line row carries no px of rooms) says
// `one_line`, the height in px of the one-line plate at the taller picture's own scale: the painter lays the taller
// plate as high as the one-line plate's box times the taller picture's height over `one_line`.
export const WORDS_KEYS = ['lines', 'name', 'kind', 'studs', 'taller', 'one_line'];
/** The register's word for the rooms of a plate that holds a name and no kind word (see where it is laid). */
export const NAME_WORDS = 'name_words';
export function wordsOf(root = ROOT) {
  const path = join(root, SRC, WORDS);
  if (!existsSync(path)) return {};
  const rows = JSON.parse(readFileSync(path, 'utf8')).rows ?? {};
  const out = {};
  for (const [name, row] of Object.entries(rows)) {
    const w = row.words;
    const fault = (why) => new Error(`${SRC}/${WORDS}: ${name}: its words ${why}`);
    if (w === null || typeof w !== 'object' || Array.isArray(w)) throw fault('are no row of words');
    for (const word of Object.keys(w)) if (!WORDS_KEYS.includes(word)) throw fault(`say ${word}, no word of a plate's rooms (${WORDS_KEYS.join(', ')})`);
    if (!(Number.isInteger(w.lines) && w.lines >= 1)) throw fault('give no whole number of lines from 1');
    const sides = ['left', 'top', 'right', 'bottom'];
    for (const room of ['name', 'kind']) if (!(room === 'kind' && w.kind === undefined) && !(Array.isArray(w[room]) && w[room].length === sides.length && w[room].every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0))) throw fault(`give no ${room} room of four px in from the sides (${sides.join(', ')})`);
    if (!(Array.isArray(w.studs) && (w.studs.length === sides.length || w.studs.length === 2) && w.studs.every((b) => Array.isArray(b) && b.length === sides.length && b.every((n) => Number.isInteger(n) && n >= 0) && b[2] > 0 && b[3] > 0))) throw fault('give no four boxes of studs, nor two, [x, y, w, h] in whole px');
    if (w.one_line !== undefined && !(Number.isInteger(w.one_line) && w.one_line >= 1)) throw fault('give no whole px of the one-line plate\'s height');
    if (w.taller !== undefined && !(typeof w.taller === 'string' && w.taller !== name && rows[w.taller]?.words && rows[w.taller].words.taller === undefined)) throw fault(`name the taller plate ${JSON.stringify(w.taller)}, no other row with words of its own and no taller plate`);
    out[name] = w;
  }
  return out;
}
/**
 * THE PAINTED FACE OF A LABEL PLATE (KIT 53; the lead's rule of a word in its box, Dec 6, 2026, 1:50 AM MT: "a word
 * alone on a label plate stands in the middle of the plate's PAINTED FACE ... the ink ends equally far from the
 * face's painted ends or the nearest painted thing"; his word of 2:02 AM MT: a fault of lay is cured by a rule of
 * the composer, and the kit's for such a row are the red test that measures the painted still and "the rows of
 * the painted faces"). assets-src/ui-kit/faces/make.py MEASURES the face on the picture the kit ships and writes
 * faces/faces.json (held to the pictures by its --check and by tests/world/kit/ui_kit.faces.test.ts); this script
 * lays four words on the row of the register, each px of the SHIPPED picture, so no trim moves them:
 *   `face`      [left, top, right, bottom], px IN from the picture's sides to the face's painted ends: the rim's
 *               inner line, a stud's inner end, the root of a point (so it holds at any run);
 *   `face_air`  the share of the face's own height a word keeps from the face's left and right ends (my pick,
 *               KIT 53 row (d): no pt typed), where the plate is a tab or a button;
 *   `band`      the same room as a box [x, y, w, h], where the screens' builder asked it so (header.plate);
 *   `face_point` on a plate that ends in a point (plate.level): px IN from the right side to the point's inner tip
 *               on the picture's middle row. The face's right end is the point's ROOT: no letter of any height
 *               meets the slant inside it. Which of the two a figure's room ends at is the lead's to rule.
 * A build given other pictures than the kit ships (a test's, the measure's) lays none of the four.
 */
/**
 * THE FLAT FACE OF A PLATE, UP AND DOWN (KIT 65; the lead's order of Dec 6, 2026, 7:54 AM MT: "measure the face's
 * own middle (the flat field a word stands on, without rim, shadow and tail) against the frame's middle in px at the
 * cut size, and write it into the kit's table as the face's inset (top, bottom), so that the screens centre a word
 * on the FACE and not on the frame"; his yes of 8:06 AM MT to the word `face_inset`). assets-src/ui-kit/faces/
 * inset.py MEASURES it on the picture the kit ships and writes faces/insets.json (held by its --check and by
 * tests/world/kit/ui_kit.face_inset.test.ts); this script lays one word on the row of the register:
 *   `face_inset`  [top, bottom], px IN from the shipped picture's top and bottom to the first and the last row of
 *                 the flat face. A plate is drawn at any height: the two are shares of the picture's height.
 * It is a word of its own and never `face`: the composer reads a row's `face` today (src/ui/strip-words.ts), and a
 * new `face` on these rows would move words no one measured. A build given other pictures lays none.
 */
export const INSETS = 'faces/insets.json';
export const INSET_KEYS = ['file', 'sha256', 'size', 'inset'];
export function insetsOf(root = ROOT) {
  const path = join(root, SRC, INSETS);
  if (!existsSync(path)) return {};
  const rows = JSON.parse(readFileSync(path, 'utf8')).rows ?? {};
  const whole = (list, n) => Array.isArray(list) && list.length === n && list.every((v) => Number.isInteger(v) && v >= 0);
  for (const [name, row] of Object.entries(rows)) {
    const fault = (why) => new Error(`${SRC}/${INSETS}: ${name}: its inset ${why} (run python3 ${SRC}/faces/inset.py)`);
    if (row === null || typeof row !== 'object' || Array.isArray(row)) throw fault('is no row');
    for (const word of Object.keys(row)) if (!INSET_KEYS.includes(word)) throw fault(`says ${word}, no word of an inset (${INSET_KEYS.join(', ')})`);
    if (typeof row.file !== 'string' || typeof row.sha256 !== 'string' || !whole(row.size, 2)) throw fault('names no picture with its sha256 and its size');
    if (!whole(row.inset, 2) || row.inset[0] + row.inset[1] >= row.size[1]) throw fault('gives no two whole px in from the top and the bottom that leave a face');
  }
  return rows;
}
export const FACES = 'faces/faces.json';
export const FACE_KEYS = ['file', 'sha256', 'size', 'face', 'air', 'band', 'point'];
export function facesOf(root = ROOT) {
  const path = join(root, SRC, FACES);
  if (!existsSync(path)) return {};
  const rows = JSON.parse(readFileSync(path, 'utf8')).rows ?? {};
  const whole = (list, n) => Array.isArray(list) && list.length === n && list.every((v) => Number.isInteger(v) && v >= 0);
  for (const [name, row] of Object.entries(rows)) {
    const fault = (why) => new Error(`${SRC}/${FACES}: ${name}: its face ${why} (run python3 ${SRC}/faces/make.py)`);
    if (row === null || typeof row !== 'object' || Array.isArray(row)) throw fault('is no row');
    for (const word of Object.keys(row)) if (!FACE_KEYS.includes(word)) throw fault(`says ${word}, no word of a face (${FACE_KEYS.join(', ')})`);
    if (typeof row.file !== 'string' || typeof row.sha256 !== 'string' || !whole(row.size, 2)) throw fault('names no picture with its sha256 and its size');
    if (!whole(row.face, 4) || row.face[0] + row.face[2] >= row.size[0] || row.face[1] + row.face[3] >= row.size[1]) throw fault('gives no four whole px in from the sides that leave a room');
    if (row.air !== undefined && !(typeof row.air === 'number' && row.air > 0 && row.air < 1)) throw fault('gives no air as a share of its height between 0 and 1');
    if (row.point !== undefined && !(Number.isInteger(row.point) && row.point >= 0 && row.point <= row.face[2])) throw fault('gives a point\'s tip that is no whole px in from the right side, or farther in than its root');
    if (row.band !== undefined && !(whole(row.band, 4) && row.band[0] === row.face[0] && row.band[1] === row.face[1] && row.band[2] === row.size[0] - row.face[0] - row.face[2] && row.band[3] === row.size[1] - row.face[1] - row.face[3])) throw fault('gives a band that is not its face as a box');
  }
  return rows;
}
/**
 * THE KIT'S OWN CAPS OVER THE RECORD'S (the lead's yes of Dec 5, 2026, 5:12 AM MT: "THE PILLS: YES, equal caps
 * (44 and 44, 98 and 98), the kit's word over the record's, said in the register, WITH the test that lists every
 * place where a plate of the kit is drawn with no run left"). The record gives the two plain dark pills a short
 * left cap and a long right one (44 and 165 px of 381; 98 and 367 of 847: the shares of the riveted pill), so a
 * box narrower than 2.9 times its height leaves the run nothing: the painter draws both caps smaller across and
 * they meet (src/ui/kit-register.ts `lay`), a step in the gold band and the right end steeper than the left. The
 * Level up's tags, the first hand's lesson, the Banish prompt and the World map's BACK plate are such boxes
 * (pipeline/art/ui_kit.no_run.mjs, MEASURED Dec 5, 2026: 561 places). The picture is one shape mirrored: its
 * right corner is as long as its left (tests/world/kit/ui_kit.no_run.test.ts holds it on the pixels). So the
 * register gives a row named here THE RIGHT CAP AS SHORT AS THE LEFT, the record's own shorter cap twice, its run
 * what they leave, and says the record's caps beside them (`caps_record`, `caps_says`). No number is typed.
 */
export const OWN_CAPS = ['pill.dark.plain', 'pill.dark.plain.h160'];
const OWN_CAPS_SAYS = 'the right cap as short as the left: the record\'s caps left a box under 2.9 times its height no run, and the two caps met';
/** The kinds a bind may give its row (binds.json, `kind`), each with what it must carry; none given is a piece. */
export const BOUND_KINDS = { piece: [], plate: ['caps'], frame: ['slice', 'slice_pt'] };
/** The screen of an awaited name: the folder of the record's layout that names it. */
export const awaitedScreen = (layout) => layout.split('/').at(-2);
export const LAYOUTS = 'src/ui/layouts';

/**
 * A STATE OF A ROW OF STATES THAT LEAVES THE PACK: its picture is not shipped and the row holds no state of that
 * name. The lead's mail of Dec 4, 2026, 9:30 PM MT, (3): "node.open is asked by no carried layout: name the
 * screen that will ask it, or it leaves the pack" (the ruling of Dec 3, 12:03 PM MT, that kept it with the
 * menus, gives way to it). No screen will: the Land view alone draws a seal, and in three states,
 * game-plan/LEAD-RULINGS.md l.661 (LR502): "The open seal, `node.current`"; src/ui/binders/land_view.ts l.99:
 * "cleared before the frontier, current on it, locked past it".
 * PICK (`shows`): the record gives the row `node` the default state `open`, the picture it shows with no state.
 * With `open` gone the row shows `current`, which LR502 names as the open seal's picture; no carried layout
 * asks the row with no state, so nothing drawn changes. The record's row and the original stay where they lie
 * (kit.json, original/): what leaves is the shipped file. A carried layout that asks the state after all, or
 * the row with no state where the state was its default, is a fault of the build by name, not a seal drawn wrong.
 */
export const LEAVES = [
  { part: 'node', state: 'open', shows: 'current', by: 'the lead\'s mail of Dec 4, 2026, 9:30 PM MT, (3); game-plan/LEAD-RULINGS.md l.661 (LR502)' },
];

/**
 * THE HOLD OF A PICTURE (the lead's ruling of Dec 3, 2026, 12:03 PM MT; the shape agreed by mail with the
 * ledger's keeper, the sheets' painter and the screens' painter, 12:08 PM MT). Every picture of the kit has one
 * of two words: `run`, it stays loaded while the page stands; `menus`, it is released while a land is loaded
 * and loaded again when the menus stand, never held together with a land. The word is the FILE's: it stands on
 * every row of the register that has that `file` and on the file's row of pack.json's `sheets` (the ledger
 * reads it there). A track's well mask has its track's word.
 * How a picture gets its word, worked out and not typed: `run` when a carried layout of a screen that can
 * stand while a land is loaded names it, or it is built into a control (`built_into`), or such a screen
 * waits for it (`awaited_by`, AWAITED: a whole screen of the run half or of OVER_A_RUN); else `menus`.
 * The screens that can stand while a land is loaded: every screen of the run half (HALVES.run, its `screens`),
 * and the screens of the menus half listed in OVER_A_RUN, each with what lets it stand there: `by`, a cross
 * reference of the run half's own list, or `app`, the app's road as the screens' agent stated it. The build
 * fails on a cross reference of the data that no row of the list stands by, and on a name of the list the data
 * does not hold. Where a row names `moments`, only those moments of the screen stand in a run.
 * PICK (src/data/ui/screens_run.json l.13-19, `pause_settings`, "Settings opened from Pause"; the screens'
 * agent, by mail of Dec 3, 2026, 12:07 PM MT, STATED from src/app/roads.ts l.108-115, SETTINGS_OPENS and
 * NOT_IN_RUN): Settings, and from it Remap keys and Credits. Import and Delete take no press in a run.
 * PICK (src/data/ui/screens_run.json l.21-28, `progress_cannot_be_saved`, "The banner 'Progress cannot be
 * saved' over a run screen"; src/data/ui/screens_menus.json l.2120, the moment `cannot_save_banner`, "over
 * Settings Display", and the moment `other_tab`, "over Settings"): those two moments of the save notices (the
 * screens' painter's asking, 12:08 PM MT).
 * PICK (src/data/ui/screens_run.json l.30-37, `mount_won`; the screens' agent, the same mail: "keep run ...
 * the run's state stands under it", game-plan/GAME-PLAN-exact-rules.md l.172): Mount won.
 * PICK (the screens' agent, the same mail, STATED from src/app/core.ts l.596-604: "Upgrades opened from
 * Victory or Defeat ... and its two prompts buy_confirm and refund_confirm"): Upgrades, the refund prompt, and
 * of the buy prompt the moments that stand over Upgrades (src/data/ui/screens_menus.json l.4556 and l.4620,
 * `upgrade_rank` and `single_purchase`, "over Upgrades"; l.4643, `focus_trap`, names no opener and is taken
 * with them, the safe side). Its other moments stand over the Store or the Loadout, which stand only after the
 * run is left (the same mail).
 * THE SAFE SIDE: a wrong `run` costs memory; a wrong `menus` is a picture released under a screen that stands.
 *
 * KIT 26, THE THIRD WORD, `over` (the lead's order of Dec 4, 2026, 12:57 PM MT: "NO WAIT INSIDE A RIDE: nothing
 * a ride can show while it goes or stands still (the HUD, the lesson, banners, the boss bar, Level up, a chest,
 * Pause, evolution, fusion, revive) is loaded or made at its first showing; what is let go is what is never
 * drawn while a ride goes; those are let go at a land's load and awaited back before their screen shows (Defeat,
 * Victory, Mount won, Settings, and what else you find by the same test)". The name and the meaning are the
 * packs' builder's, by its mail of 1:02 PM MT, and its yes of 1:10 PM MT to the kit's one change, the save
 * notices): `over`, a picture drawn only by screens that stand over a loaded land when its ride neither goes nor
 * stands still under its own screens. It is let go at a land's load, loaded again and AWAITED before the first
 * frame of a screen that names it (beside the land), let go again when the ride goes on, and held whenever the
 * menus stand. `run` and `menus` keep their meaning. The words in the order of HOLDS: the stronger wins a file.
 * How a picture gets `over`, worked out and not typed: no screen of a going or standing ride names it or waits
 * for it and no control is built from it (those stay `run`), and a screen of RIDE_OVER or of OVER_A_RUN names it
 * or waits for it whole. The screens of a going or standing ride: every screen of the run half but those of
 * RIDE_OVER, and the rows of OVER_A_RUN that say `in_a_ride` with the plan's line that lets them stand there.
 * PICK (RIDE_OVER; the lead's own two, "Defeat, Victory"; src/data/ui/screens_run.json l.5663, `victory`, its
 * `what` l.5990, "The player reads the run's results and picks Next level, Upgrades, Retry or Main menu", and
 * l.5994, `defeat`, its `what` l.6433, "The player reads what was kept and lost and picks Retry, Upgrades or
 * Main menu"): the ride is over under both.
 * Every other screen of the run half stays `run`: the leave, end-the-run and restart prompts and the banish
 * prompt stand over Pause or Level up, controller lost and the time after a revive come with no press.
 * PICK (`in_a_ride` on the save notices; game-plan/GAME-PLAN-exact-rules.md l.131, H7: the banner "stays while
 * the condition holds ... Over a prompt it stands outside the prompt, and it is not drawn over live play
 * (LR408)"): the banner can stand over Level up, a chest or Pause, a ride that stands still, so its pictures
 * stay `run`; the packs' builder's yes, 1:10 PM MT.
 * THE SAFE SIDE, as before: a wrong `run` costs memory; a wrong `over` is a wait or a plate inside a ride.
 */
export const HOLDS = ['run', 'over', 'menus'];
/** The screens of the run half that stand only when the ride is over (see HOLDS, KIT 26). */
export const RIDE_OVER = ['victory', 'defeat'];
const H7 = 'game-plan/GAME-PLAN-exact-rules.md l.131';
export const HALVES = { run: 'src/data/ui/screens_run.json', menus: 'src/data/ui/screens_menus.json' };
const APP_ROAD = 'src/app/core.ts';
export const OVER_A_RUN = [
  { screen: 'settings', by: 'pause_settings' },
  { screen: 'remap_keys', by: 'pause_settings' },
  { screen: 'credits', by: 'pause_settings' },
  { screen: 'save_notices', moments: ['cannot_save_banner', 'other_tab'], by: 'progress_cannot_be_saved', in_a_ride: H7 },
  { screen: 'mount_won', by: 'mount_won' },
  { screen: 'upgrades', app: APP_ROAD },
  { screen: 'refund_confirm', app: APP_ROAD },
  { screen: 'buy_confirm', moments: ['upgrade_rank', 'single_purchase', 'focus_trap'], app: APP_ROAD },
  // KIT 186, PICK (src/app/core.ts, `ending`: "`over`: it stands over the ended run, whose Victory is its way
  // back"; game-plan/SCREENS-menus.md l.40: "After Gryphon reveal and before credits. Back returns to Victory;
  // the ending stays pending and the grant is kept"): the Ending of a Victory that owes it stands with the land
  // loaded under it, whole (no moment named). So what it names is let go at no time it can show: its painting
  // is `over`, awaited beside the land before its first frame. THE SAFE SIDE as above: `menus` would be a
  // painting released under a screen that stands.
  { screen: 'campaign_ending', app: APP_ROAD },
];
/**
 * THE SCREENS THAT ASK THE STATE `over` (KIT 26; the packs' builder's line to the four owners, Dec 4, 2026,
 * 1:16 PM MT: "ONE exported function beside OVER_A_RUN (a screen's id in, true or false out); the screens'
 * builder reads it and types no list"): Victory, Defeat (RIDE_OVER) and the rows of OVER_A_RUN that are not of
 * a ride (no `in_a_ride`). Before the first frame of such a screen the pictures of the word `over` are loaded
 * and awaited. The game cannot read this script (it reads files); the same list rides the register as
 * `over_screens`, sorted, written from this function.
 */
export const asksOver = (screen) => RIDE_OVER.includes(screen) || OVER_A_RUN.some((o) => o.screen === screen && o.in_a_ride === undefined);

/**
 * KIT 107, WHAT A RIDE HELD AND NO RIDE DRAWS (the lead's ruling of Dec 7, 2026, 1:33 PM MT on the kit builder's
 * read of 1:28 PM, the first of three ways the kit gives picture memory back: "A: YES, by the hold menus, your
 * pick: rows and files stay, nothing outside your folders"; his word of 1:38 PM MT: "the hand-in says for EACH ...
 * by what it is proven undrawn (the register row, the .ts of src, tallKinds), not by the column of the base
 * table"). The read named nine pictures; four stay of a run, each named by the one who draws it: banner.danger.tall
 * (the row banner.danger names it, `words.taller`, and src/ui/line-break.ts `platedWords` lays it where a boss's
 * name takes two lines: the kit builder's own mending of 1:38 PM), coin.face.not_approved, coin.edge.not_approved
 * and chest.front.half.not_approved (the Treasure show and the chest's binder: the apps' builder's mail of 1:38 PM
 * MT). FIVE are let go at a land's load, of two kinds, and neither is a fallback: the row and the file stay, and a
 * ride that drew one would show the plate of a missing piece.
 *
 * (1) LAID AS ITS TALL KIND, worked out and not typed: `TALL_TABLE`, the composer's own table (the third screens
 * helper's; src/ui/strip-words.ts `tallKinds`: "a part of the file, at any depth, that the table names a tall kind
 * for on the file's screen is laid as the tall part, with no state"). Where a carried layout of a screen lays a
 * part the table names a tall kind for on that screen, the picture that screen holds is the tall kind's, not the
 * kept part's: as the composer swaps it, by the same conditions (the element names the part itself, it has a box,
 * the register holds both rows). The kept part is still ASKED by the screen (`asked_by`: the files lay it and the
 * composer reads its row for its height). So the kept chest ribbon, section.strip iron, laid by chest and
 * teach_captions and drawn on both as section.strip.iron.tall, is of the menus; a screen of a ride that laid it
 * with no tall kind in the table would hold it for a run again. No table, no swap (the safe side).
 *
 * (2) NOT DRAWN YET, typed, each with its proof: `NOT_DRAWN_YET`, rows a ride's screen waits for (`awaited_by`:
 * AWAITED, LAID_BY_CODE) whose painter no code of the game holds. Such a row is not held as its waiters will hold
 * it: it is of the menus until `until` comes true, and then it is taken off this list IN THE SAME REV as the code
 * that draws it lands (the row's word goes back to `run` by itself). `letGoFaults` refuses a row of the list that a
 * carried layout names, that nothing waits for, that a control is built from, or that another row of the register
 * names in a field (the way banner.danger names its taller plate); tests/world/kit/ui_kit.let_go.test.ts holds
 * besides that no file of code under src names one by its whole name.
 * NOT SEEN BY ANY OF THIS: a name a painter builds from pieces at a ride's own moment.
 */
export const TALL_TABLE = 'src/ui/tail-plates.json';
const A_RULED = 'the lead\'s ruling of Dec 7, 2026, 1:33 PM MT ("A: YES, by the hold menus, your pick: rows and files stay"), and the kit builder\'s mending of 1:39 PM MT (five pictures)';
export const NOT_DRAWN_YET = {
  'plate.boss_name.tall': { by: A_RULED, proof: 'src/ui/strip-words.ts namePlates lays a name of two lines on the kept plate on a higher box ("PICK ...: the kept plate on the higher box ...; the kit\'s taller picture is not approved (KIT 53)"); no row of the register names it and no file of code under src does', until: 'the composer lays a boss\'s name of two lines on this picture' },
  'light.ray.not_approved': { by: A_RULED, proof: 'the apps\' builder\'s mail of Dec 7, 2026, 1:38 PM MT: "the show\'s lights are meshes filled in code, no kit picture"; no row of the register names it and no file of code under src does', until: 'the Treasure show draws its rays from this picture' },
  // KIT 107 held the attack-entry chevrons (icon.chevrons.danger) here, "not drawn yet": src/ui/edge-marker.ts laid the chevron from the
  // composed marker of the carried HUD, not from the row. KIT 169 takes it off BEFORE the painter's piece joins (the scene builder's ask
  // of Dec 11, 2026, 6:56 PM MT, for the keeper's row O1371, lent to him by the app's builder: his cure lays the lane's entry chevron
  // from the row, "the page hands the row to src/ui/lane-entry.ts chevronsInKitLook", and the lanes are entered in a ride; the lead's
  // precedent of KIT 111, 120c, 121 and 127: "YES, the child first"). The row's word goes back to `run` by itself, and the base of a
  // ride grows by it (assets-src/ui-kit/BASE-TABLE.md counts it). It lands TOGETHER with his head, neither alone.
  // KIT 107 held the elite's arrow (icon.guide_arrow.elite) here, "not drawn yet". KIT 120c takes it off BEFORE the painter's piece
  // joins (the screens app builder's ask of Dec 9, 2026, 3:25 PM MT: his src/ui/edge-marker.ts `guideMarkers` and `withdrawCues` lay
  // the row whole, by the lead's order of 3:17 PM MT on hud.160, "the elites marker is that gold arrow alone, no box", and his chain
  // must hold the arrow in a ride; the lead's precedent of KIT 111: "YES, the child first"). The row's word goes back to `run` by itself.
  // KIT 120: the chest's ribbon with no rivets, a working look no code lays yet (the lead's yes of Dec 9, 2026, 2:15 PM MT, (B): "you and
  // the screens helper who lays the ribbon decide between you"). By the rule of this list it is of the menus until the rev that lays it,
  // and it is taken off IN THAT REV: the base of a ride does not grow by a picture no ride draws.
  // (KIT 121: `section.strip.iron.tall.bare`, set here by KIT 120, is taken off BEFORE the chest's binder joins, the second screens
  // helper's chest.282: the lead's word of Dec 9, 2026, 4:26 PM MT, "YES, the child first". It is held for a run as the chest is.)
  // KIT 121: the pieces of the hands, working pictures no code lays yet (the lead's word of Dec 9, 2026, 4:26 PM MT: "each a NEW ROW
  // beside what stands, not approved, on NOT_DRAWN_YET; the swap on a screen is the screens helpers rev"). Each is of the menus until the
  // rev that lays it, and is taken off IN THAT REV (or in a child before it): the base of a ride does not grow by a picture no ride draws.
  // ONE of the three new rows: `well.lined` waits on screens of the menus alone (Settings and the save's screens), so it is let go at a
  // land's load by its own waiters and this list, which is of the pictures a RIDE's screen waits for, has no word on it. (The panel's
  // frame drawn anew is no new row: R56, under the one row panel.frame.) tests/world/kit/ui_kit.hands.test.ts.
  // (KIT 127: `ribbon.card`, the state tag of a Level up card, set here by KIT 121, is taken off BEFORE the binder's piece joins: the
  // screens app builder's ask of Dec 9, 2026, 10:18 PM MT, for level_up.131, "`ribbon.card` off NOT_DRAWN_YET, THE CHILD FIRST": his
  // src/ui/binders/level_up.ts will name the row, and the Level up hand opens in a ride. The lead's precedent of KIT 111, 120c and 121:
  // "YES, the child first". It is held for a run as its waiter holds it; the base of a ride grows by it, and
  // assets-src/ui-kit/BASE-TABLE.md counts it. No row of the hands stands on this list now.)
  // (`divider.plain`, the plain rule: no row of this list from the rev that brings it. It is taken off BEFORE the composer's piece
  // joins, by the third screens helper's ask of Dec 9, 2026, 5:14 PM MT for evolve_fuse_choice.146, a screen of a ride: "Have
  // `divider.plain` off NOT_DRAWN_YET in KIT 121's own sha"; the lead's word of 4:26 PM MT: "YES, the child first". It is held for
  // a run as its waiter holds it; the base of a ride grows by it, and assets-src/ui-kit/BASE-TABLE.md counts it.)
  // KIT 110 held the cut of a chosen tile for the chest's locks (well.art.chosen.lock) here, "not drawn yet". KIT 111 took it off
  // BEFORE the binder's piece joins (the lead, Dec 7, 2026, 8:07 PM MT: "YES, the child first, the lock held for a ride"): that
  // binder gives a tile the name where the register holds the row and builds the name from pieces (src/ui/binders/chest.ts
  // `LOCK_WELL`, the second screens helper's), which nothing here sees. A ROW A PAINTER DRAWS BY THE REGISTER'S WORD ALONE IS
  // NEVER SET ON THIS LIST: it is held as its waiter holds it from the rev that brings the row.
};
/**
 * KIT 116, (3) LAID BY A BINDER UNDER ANOTHER ROW'S NAME, typed, each with its proof (the lead's ruling of Dec 8, 2026,
 * 1:59 AM MT, after his look at KIT 110's sheet: "the large picture goes back to the screens outside a ride and a ride
 * holds the cut alone"). Where the carried layouts of ONE moment of a screen name a part and the screen's binder gives
 * every such element another row's name before the composer sees it, the picture that screen holds there is the other
 * row's, not the named part's: as with a tall kind (1), the part is still ASKED by the screen (`asked_by`: the files
 * lay it) and HELD as it is drawn. The swap is read here as the binder makes it: the element names the part itself
 * with no state of its own, and the register holds the other row (the binder's own condition: "where the register
 * holds that row"). A file of the screen outside the moment that names the part holds it for a ride as before, and so
 * does every other screen of a ride (the safe side).
 * WHAT HOLDS A ROW OF THIS LIST TRUE: `laidAsFaults` (the other row is in the register, a row laid by code on that
 * screen and so held as the screen holds it, not on NOT_DRAWN_YET; the binder's file names both rows whole between
 * quotes), and tests/world/kit/ui_kit.lock.test.ts, which runs the game's own binder on every carried file of the
 * moment at every count of places and every count of places locked and finds the part on no element that is shown
 * and in no piece the composer lays. NOT SEEN BY ANY OF THIS: a painter that draws the carried file of the moment in
 * a ride without its binder; none does today (the chest's show is drawn through `bind` alone).
 */
export const LAID_AS = [
  {
    part: 'well.art.chosen', screen: 'chest', moment: 'chest_lock_in', as: 'well.art.chosen.lock', code: 'src/ui/binders/chest.ts',
    by: 'the lead\'s ruling of Dec 8, 2026, 1:59 AM MT ("the large picture goes back to the screens outside a ride and a ride holds the cut alone"), on the second screens helper\'s piece 50290fbc (`LOCK_WELL`, `layLockWell`)',
    proof: 'src/ui/binders/chest.ts `bindShowItems`: a place of the show that has not begun to lock loses its part, and a locked one is given `LOCK_WELL` by `layLockWell` where the register holds that row; tests/ui/binders/chest-show.test.ts holds it on the tiles and tests/world/kit/ui_kit.lock.test.ts on every element and every composed piece',
  },
];
/** The row of LAID_AS an element of a carried file is drawn by, if any: the other row's name where the register holds it. */
export function laidAs(parts, screen, moment, e) {
  if (typeof e.part !== 'string' || e.state !== undefined) return undefined;
  const swap = LAID_AS.find((l) => l.part === e.part && l.screen === screen && l.moment === moment);
  return swap !== undefined && parts[swap.as] ? swap.as : undefined;
}
/** Why the list LAID_AS is no longer true, a line a fault (see the list). */
export function laidAsFaults(root, parts) {
  const faults = [];
  for (const { part, screen, moment, as, code } of LAID_AS) {
    const at = `LAID_AS (${part} on ${screen}/${moment})`;
    if (!parts[part]) faults.push(`${at}: the register does not hold ${part}`);
    if (!parts[as]) { faults.push(`${at}: the register does not hold ${as}: take the row off the list`); continue; }
    if (!(LAID_BY_CODE[as]?.screens ?? []).includes(screen)) faults.push(`${at}: ${as} is no row laid by code on ${screen} (LAID_BY_CODE), so nothing holds it as that screen does`);
    if (Object.hasOwn(NOT_DRAWN_YET, as)) faults.push(`${at}: ${as} stands on NOT_DRAWN_YET and is let go at a land's load`);
    if (parts[as].file === parts[part]?.file) faults.push(`${at}: ${as} lays the file of ${part} itself`);
    const path = join(root, code);
    if (!existsSync(path)) { faults.push(`${at}: ${code} is not there`); continue; }
    const text = readFileSync(path, 'utf8');
    for (const name of [part, as]) if (!['\'', '"', '`'].some((q) => text.includes(`${q}${name}${q}`))) faults.push(`${at}: ${code} does not name ${name} whole between quotes`);
  }
  return faults;
}
/** The composer's table of tall kinds, by screen: the kept part (with its state after a space) to its tall part; none where the tree holds no such table. */
export function tallKindsOf(root) {
  const path = join(root, TALL_TABLE);
  if (!existsSync(path)) return {};
  const tall = readJson(path).tall;
  return tall !== null && typeof tall === 'object' ? tall : {};
}
/**
 * Why the list NOT_DRAWN_YET is no longer true, a line a fault (see the list): none while every row of it is in
 * the register, waited for, named by no carried layout (`askedBy` of `holdsOf`), built into no control and named
 * by no other row in a field (a sentence that holds the name, `bound`, is no naming: a whole value is).
 */
export function letGoFaults(parts, askedBy) {
  const faults = [];
  /** Every whole value of every row that is a string, to where it stands. */
  const named = new Map();
  const walk = (v, row, at) => {
    if (typeof v === 'string') { const list = named.get(v) ?? []; list.push({ row, at }); named.set(v, list); }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, row, `${at}[${i}]`));
    else if (v !== null && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, row, `${at}.${k}`);
  };
  for (const [name, row] of Object.entries(parts)) walk(row, name, name);
  for (const name of Object.keys(NOT_DRAWN_YET)) {
    const row = parts[name];
    if (!row) { faults.push(`NOT_DRAWN_YET names ${name}, which the register does not hold`); continue; }
    if ((row.awaited_by ?? []).length === 0) faults.push(`NOT_DRAWN_YET names ${name}, which no screen waits for: take it off the list`);
    if (askedBy.has(row.file)) faults.push(`NOT_DRAWN_YET names ${name}, whose picture the carried layouts of ${askedBy.get(row.file).join(', ')} name: take it off the list`);
    if ((row.built_into ?? []).length > 0) faults.push(`NOT_DRAWN_YET names ${name}, which is built into a control: take it off the list`);
    for (const { row: other, at } of named.get(name) ?? []) if (other !== name) faults.push(`NOT_DRAWN_YET names ${name}, which ${at} names: a painter that follows that row would draw it; take it off the list`);
  }
  return faults;
}
/** The slicing record (LR479 (c)) and the kit's files, in the planning record. */
export const RECORD = 'research/round7/compose/parts/parts.json';
export const KIT_FILES = 'references/kit/parts/';
/** The face (kit/06-ASSETS.md l.366: the file and its licence beside the compose tool). */
/** The name the face's licence ships under, beside the face: one that src/app/doorways/rights.mjs `LICENCE_NAME` takes. */
export const LICENCE_FILE = 'OFL.txt';
export const FACE = { role: 'display', from: 'research/round7/compose/fonts/Vollkorn-wght.ttf', licence: 'research/round7/compose/fonts/Vollkorn-OFL.txt' };
/** My folder and what ships. */
export const SRC = 'assets-src/ui-kit';
export const OUT = 'public/assets/ui';
/**
 * THE PICTURES LET GO SHIP AS LOSSLESS WEBP (KIT 108; the lead's ruling of Dec 7, 2026, 1:33 PM MT: "B: YES, AFTER A").
 * A picture held for the menus or for a screen over a land (HOLDS) is let go at a land's load, and its file as
 * fetched is what stays of it through the ride (src/ui/paint.ts `browserIo`; the ledger of picture memory counts
 * those bytes beside the land). The same pixels as lossless WebP are fewer bytes, so each such PNG ships as the WebP
 * pipeline/art/ui_kit.lossless.mjs made of it, byte for byte, and the register names that file. This is the index
 * of those files under assets-src/ui-kit/: each with the sha256 of the PNG it was made of, so a picture cut
 * otherwise since is a fault of the build and never an old file shipped. No pixel moves (the script's --check).
 * Selected large run pictures stay resident but benefit from smaller transfers before the first ride.
 */
export const LOSSLESS = 'lossless/index.json';
const RUN_LOSSLESS = new Set([
  'kit/banner.danger.png',
  'kit/banner.danger.tall.png',
  'kit/bar.boss.dread.png',
  'kit/bar.boss.track.png',
  'kit/bar.escape.track.png',
  'kit/bar.groove.track.png',
  'kit/bar.health.track.png',
  'kit/button.disabled.png',
  'kit/button.iron.png',
  'kit/chest.front.closed.png',
  'kit/chest.front.half.not_approved.png',
  'kit/chest.front.open.png',
  'kit/panel.frame.png',
  'kit/pill.dark.plain.h160.png',
  'kit/pill.dark.riveted.png',
  'kit/plate.boss_name.png',
  'kit/plate.lesson.png',
  'kit/plate.notice.png',
  'kit/slot.hud.final.png',
  'kit/strip.parchment.png',
  'kit/tab.selected.png',
  'kit/tab.unselected.png',
  'kit/well.art.chosen.lock.png',
  'kit/well.art.png',
]);
export function shipsLossless(file, hold) {
  const [run, over, menus] = HOLDS;
  return file.endsWith('.png') && !Object.hasOwn(LEFT_AS_PNG, file) &&
    (hold === over || hold === menus || (hold === run && RUN_LOSSLESS.has(file)));
}
/** The pictures let go that stay PNG, each with why. */
export const LEFT_AS_PNG = {
  'icon/icon-any-512.png': 'the app\'s icon: the page\'s manifest names this file by its path and its type (public/manifest.webmanifest, "image/png"), and it is an export of assets-src/ui-kit/icon/make.py held to that record byte for byte',
};
/** Return the source cut for a re-encoded picture. Only the PNG conversions belong to asCut's rename map. */
export const cutOf = (made, file) => made.asCut?.get(file) ?? made.floorCuts?.get(file) ?? made.files.get(file);

// Only these two opaque grounds. Keep their original trace and the exact
// crop sizes; ordinary kit checks need neither Pillow nor a new encode.
export function shipCardFloors(root, files, faults) {
  const dir = join(root, SRC, 'floors');
  const index = readJson(join(dir, 'encoded.json'));
  const cuts = new Map();
  for (const name of ['floor.iron', 'floor.parchment']) {
    const file = `kit/${name}.webp`;
    const cut = files.get(file);
    if (!cut) continue;
    const row = index.files[name];
    const encoded = readFileSync(join(dir, `${name}.webp`));
    if (row?.from_sha256 !== sha256(cut) || row.sha256 !== sha256(encoded) ||
        sizeOf(cut).join() !== sizeOf(encoded).join()) {
      faults.push(`${file}: stale card floor; run python3 ${SRC}/floors/encode.py`);
      continue;
    }
    cuts.set(file, cut);
    files.set(file, encoded);
  }
  return cuts;
}
/**
 * THE PICTURES WRITTEN AS THE STRIPS OF THEIR BAND (KIT 181; kit/REQUESTS.md R210, line 1, the kit's half; the lead's
 * ruling kt90 of Dec 12, 2026, 6:27 AM MT: "YES TO THE KITS HALF [...] as a working look under the guard: the two page
 * pictures as packs by R210 line 1"). A picture loaded costs its width times its height, its clear middle as much as
 * its band. A row that carries `strips` names ONE file, the pack, which holds the band alone as four strips, and
 * keeps every number of the whole picture; the register's reader lays by it and the painter draws its crops
 * (src/ui/kit-register.ts `stripBoxes`, src/ui/paint.ts; the third screens' helper's half, on main). This is the
 * index of the packs under assets-src/ui-kit/, made by pipeline/art/ui_kit.strips.mjs: each with the sha256 of the
 * whole picture it was made of, as the kit ships it whole (the step before this one), so a picture cut otherwise
 * since is a fault of the build and never an old pack shipped. The pack unpacked is that whole px for px (the
 * script's --check; tests/world/kit/ui_kit.page_strips.test.ts). It is the last step of the WHOLE build alone,
 * after LOSSLESS; `cutOf` gives a reader of pixels the whole as cut, as before, and `made.whole` the file as it
 * shipped whole.
 */
export const STRIPS = 'strips/index.json';
/** The pictures written so, each with why. What is not named here ships whole. */
export const WRITTEN_AS_STRIPS = {
  'frame.page.corners.t2': 'the corners of the riveted frame at the page\'s edge (Mount won, the campaign\'s ending): a picture of the page\'s whole size whose middle is clear; the lead\'s ruling kt90 of Dec 12, 2026, 6:27 AM MT, a working look under the guard',
  'frame.page.rails.t1': 'the rails of the same frame: a picture of the page\'s whole size whose middle is clear; the same ruling',
};
/** The px of the whole picture a strip of a pack carries about it (src/ui/kit-register.ts `STRIP_APRON`; tests/ui/kit-register/strips.py `APRON`): the test of the packs holds the three to each other by the pack's size. */
export const STRIP_APRON = 1;
/** The size of the pack of a picture `size` px large whose strips reach `strips` px in, as the register's reader lays by it (`stripBoxes`): the two strips across one under the other, the two side strips lying turned under them, an apron about each. */
export const packOf = ([w, h], { left, top, right, bottom }) => [Math.max(w, h - top - bottom) + 2 * STRIP_APRON, top + bottom + left + right + 8 * STRIP_APRON];
/** Why a row cannot be written as strips, as the register's reader says it (`stripsFault`); null where it can. */
export const stripsFaultOf = (row, strips) => {
  if (strips === null || typeof strips !== 'object' || !SIDES.every((side) => Number.isInteger(strips[side]) && strips[side] >= 0)) return 'its strips are no four whole lengths';
  if (SIDES.every((side) => strips[side] === 0)) return 'its strips are of no thickness';
  if (strips.left + strips.right > row.size[0] || strips.top + strips.bottom > row.size[1]) return 'its strips are wider or higher than its picture';
  if (row.kind === 'plate') return 'it is a plate (a piece laid whole and a frame are written so)';
  if (row.turned === true) return 'it is turned';
  if (row.ink !== undefined) return 'it is drawn in one ink';
  if (row.kind === 'piece' && row.px_per_pt !== undefined) return 'it is a floor';
  return null;
};
/** The shape of the register. Raised when a reader of an older register would read it wrong. */
export const VERSION = 1;
/** The states the kit makes by code from the one painted piece: the rows of `states` of the styles (LR239; styles.json, `states`: a filter, an effect, a label's treatment). */
const STYLES = 'src/data/ui/styles.json';
/** The row of what ships for `npm run marks` (tools/marks.mjs, rule 3): a pack.json whose packer is a word is another script's than `npm run art` (Q1, efb9453e). */
export const PACKER = 'ui_kit';
/** The binds, written by hand (see take()), and the folder of the tool's files under original/. */
export const BINDS = 'binds.json';
export const TAKES = 'takes';
/**
 * The app's icon (game-plan/LEAD-RULINGS.md l.216, LR159; the lead's order of Dec 3, 2026, 9:17 PM MT): the
 * master and its exports are made by assets-src/ui-kit/icon/make.py and lie in that folder with their record.
 * This script ships, byte for byte, the exports the record gives a place under assets/ui/ (`ships`: the ones a
 * page names; the stores' files stay beside the sources) and writes the register's part the record names.
 */
export const ICON = 'icon/icon.json';
/** The manifest that says the register is made by code (marks reads `"made": "code"` from a part.json among the pack's `sources`). Not in the folder's root, where `npm run art` would take it for a part of its own. */
const MADE = 'made/part.json';
/**
 * The shapes of the wells (KIT 6 rev 4; asked by the screens' painter, G3, by mail of Dec 3, 2026, 11:00 AM MT:
 * "for each track with a `well` ... a picture of the well's shape and one field on the track's row,
 * `well_mask`. The picture has the track picture's own size ..., white and opaque where the well is, clear
 * everywhere else"). The pictures and their index are made by assets-src/ui-kit/wells/make.py with the record's
 * own measure and lie in that folder; this script ships each beside its track as kit/<name>.well.png, names it
 * on the track's row and gives the row the mask's own bounds as `well` (where they are not the record's, the
 * record's stay beside them as `well_record`).
 *
 * THREE TILES HAVE A SHAPE TOO (KIT 154; the lead's ruling of Dec 10, 2026, 10:57 PM MT: "the row of the tiles
 * well shape with its slanted corners (well.art, well.art.chosen, well.art.locked) ..., no picture moved"): the
 * same word on the row, the same file name beside the tile, made by the same script (its head, THE THREE TILES).
 * A picture laid to cover a tile's well is shown inside the shape and so stays off the rim at the four slanted
 * corners. The shape's bounds are the row's own `well`, so `well` does not move; a tile has no rim picture
 * (assets-src/ui-kit/rims/rims.json, `none`, says why by name).
 */
export const WELLS = 'wells/wells.json';
export const WELL_FILE = (name) => `kit/${name}.well.png`;
/**
 * The rims (row O1446 of the list of what is owed; the lead's rulings of Dec 5, 2026, 7:36 AM MT, "make the rim
 * picture in the same child", and of 7:48 AM MT, "bar.boss.dread stays as it is; no tile for the floor"). A fill
 * laid over its track and shown inside the shape of the well leaves a dark row along its edge: where the well
 * meets the rim a px of the screen holds a part of each, and under the part the fill does not cover lies the
 * track's dark floor. With the fill grown beneath a rim laid over it nothing dark is left. For every track with a `well_mask`
 * that has room for it, two pictures made by assets-src/ui-kit/rims/make.py of the track and the shape AS THIS
 * BUILD SHIPS THEM, and three words on the row:
 *   `rim`         kit/<name>.rim.png: the track with its well cut clear, the track's size; laid as the track is,
 *                 in the track's place, OVER the fill and in the fill's own holder, so that it shows only
 *                 inside the shape, and no farther along the run than the fill lies. The track stays under.
 *   `well_under`  kit/<name>.well.under.png: where the two may show, white and whole, the well grown beneath
 *                 the rim; the track's two ends px for px and a short run of one column between them, so it is
 *                 laid in the track's own slices as `well_mask` is (never whole on the track's box).
 *   `under`       how far the painter grows a fill's box toward the well's walls, in the track's px.
 * What was measured before this was picked stands in the script's head and in the kit's test of the rims.
 * Nothing of the screens reads the words yet (src/ui/kit-register.ts, `addressesOf`, loads `file` and
 * `well_mask`): a bar is drawn as it was until the painter's side swaps; then `well_mask` leaves these rows.
 * A track with neither says nothing; the index says why.
 */
export const RIMS = 'rims/rims.json';
/** The two pictures of a rim: the word of the register's row, the word of the index's row, the file. */
export const RIM_FILES = [
  ['rim', 'rim', (name) => `kit/${name}.rim.png`],
  ['well_under', 'shape', (name) => `kit/${name}.well.under.png`],
];
/** Every picture a row of the register holds: its own, the shape of its well, and the two of its rim. */
export const picturesOf = (row) => [row.file, row.well_mask, ...RIM_FILES.map(([word]) => row[word])];
/**
 * Whether the shape of today (`well_mask`, the track's own size) ships BESIDE a rim. True while the painter's side
 * reads `well_mask` (src/ui/kit-register.ts, `addressesOf`, `wellShape`): a bar is drawn as it was. False once the
 * painter's swap is on main: a row with a rim then says no `well_mask` and its file is not shipped (the lead's
 * ruling of Dec 5, 2026, 7:48 AM MT, "then file and todays well_mask of the six leave in one child", and its
 * condition of 8:07 AM MT: the swap and the dropping ride one round). A row without a rim keeps its `well_mask`.
 */
export const MASK_BESIDE_RIM = false;
/**
 * THE SOFT END OF A LIST THAT IS CUT (KIT 63). The first reader's rows P24 and P25 of Dec 6, 2026, 4:22 AM MT (on
 * the phone held sideways the Remap list is "cut through its binding buttons by the well's foot, no fade", the
 * Store's stock "cut by the window's foot through the picture, no fade"), the mapper's O1752, and the lead's
 * ruling of 4:27 AM MT: "a rule of the painter, drawn by code as the dim layers are (the third helper's), the kit
 * gives the 24 by name in kit.json with the red row". The kit paints nothing of it and ships no picture for it: it
 * NAMES the length, here once, and carries it to kit.json (`rules.list_fade`, written by --take) and to the
 * register (`list_fade`, beside `over_screens`), where the painter reads it. The red row is (l) of
 * tests/world/kit/lay_measure.mjs, on the painted still.
 * The figure 24 is the lead's (his ruling above). PICK (the unit; a question to the lead with KIT 63): `pt`, the
 * layout's own unit, as `slice_pt` of a row and every box of a carried layout are (src/ui/layouts: the phone held
 * sideways is 852 wide and drawn at three px a unit), so the soft end is as long beside a key cap on every
 * window: 24 px on the computer, 72 px of the phones' stills.
 */
export const LIST_FADE = {
  pt: 24,
  says: 'the length of the soft end of a list that is cut (the layout\'s `clip`), in the layout\'s unit: over this length, at the cut edge, what the list holds goes over into the ground behind it, none of it standing on the list\'s last row. A rule of the painter, drawn by code: the kit ships no picture for it and names the length alone (the lead\'s ruling of Dec 6, 2026, 4:27 AM MT)',
};
/** What a build says of a kit.json whose rules hold another soft end than the one named here, or none; null where they are one. */
export function listFadeFault(rules) {
  const held = rules?.list_fade;
  if (held === undefined) return `${SRC}/kit.json names no soft end of a cut list (rules.list_fade): run --take`;
  return JSON.stringify(held) === JSON.stringify(LIST_FADE) ? null : `${SRC}/kit.json holds another soft end of a cut list (rules.list_fade) than this script names: run --take`;
}
/**
 * THE HEIGHT OF A PLATE THAT HOLDS A WORD, IN ITS WORD'S SIZE (KIT 64). The lead's row of Dec 6, 2026, 6:41 AM MT
 * (on the gate clock's "Escaping": "the capitals stand on the lit face's first row and the ink fills the face, 0
 * clear rows: no line of words cures it, the plate is too low for its words. Yours: a plate one step taller or the
 * words one step smaller, your pick") and his rulings of 7:21 AM MT: "YES, the strip at 2 times its word's size,
 * its top edge kept" and "YES, way (i). One named figure, words_tall, on the row bar.escape.track; the third
 * helper's composer reads it". The kit paints nothing new for it (the strip is a plate with a run, laid at any
 * height): it NAMES the figure, here once, and carries it to kit.json (`rules.words_tall`, written by --take) and
 * to the row of the register (`words_tall`), where the composer reads it. The red row is (r) of
 * tests/world/kit/lay_measure.mjs, on the painted still.
 * PICK (the kit's, KIT 64, mailed 7:16 AM MT with the sheet assets-src/ui-kit/proof/Dusk Knight - the gate clock
 * strip Escaping as it stands and taller ...; the lead's YES above): 2, the strip taller and not the word smaller,
 * since the word is at the kit's least size on the phones already (16 of the layout's unit) and the carried
 * layouts lay the strip at 1.375 to 1.54 times its word (22 of 16, 47 of 32).
 */
export const WORDS_TALL = {
  rows: { 'bar.escape.track': 2 },
  says: 'the height of a plate where it holds a word, as a multiple of the size of that word in the layout: the composer lays the plate that many times its word\'s size high, its top edge kept where the layout has it, and the word on the plate\'s one line. A rule of the composer: the kit paints no new picture for it and names the figure alone, a row a figure (the lead\'s rulings of Dec 6, 2026, 7:21 AM MT)',
};
/** What a build says of a kit.json whose rules hold other heights than the ones named here, or none, or of a named row the kit does not hold; null where all is one. */
export function wordsTallFault(rules, rows) {
  const held = rules?.words_tall;
  if (held === undefined) return `${SRC}/kit.json names no height of a plate that holds a word (rules.words_tall): run --take`;
  if (JSON.stringify(held) !== JSON.stringify(WORDS_TALL)) return `${SRC}/kit.json holds other heights of a plate that holds a word (rules.words_tall) than this script names: run --take`;
  const lost = Object.keys(WORDS_TALL.rows).filter((name) => !rows?.[name]);
  return lost.length ? `the kit names a height in its word's size (words_tall) for ${lost.join(', ')}, and holds no row of that name` : null;
}
/** The words of a painted face on a row of the register (KIT 53): laid, as a rim's, only where the build ships the kit's own pictures. */
export const FACE_WORDS = ['face', 'face_air', 'band', 'face_point', 'face_inset'];
/**
 * A row without the words of its rim and of its painted face: what it is in a build given other pictures than the
 * kit ships, which holds no rims and no faces (both are measured on the pictures as shipped).
 */
export const withoutRim = (row) => Object.fromEntries(Object.entries(row).filter(([word]) => word !== 'under' && !RIM_FILES.some(([w]) => w === word) && !FACE_WORDS.includes(word)));
/** Whether a row of the register has a rim: both of its pictures and `under`. */
export const rimmed = (row) => typeof row.under === 'number' && RIM_FILES.every(([word]) => typeof row[word] === 'string');
/**
 * The row a build WITHOUT rims gives (no trim, or none painted again: a rim is made of the track as shipped), as the
 * shipped row `row` must hold it but for its rim's words: the same, and without the shape of today where the shipped
 * row has a rim and that shape ships no more beside it (MASK_BESIDE_RIM).
 */
export const asRimmed = (before, row, beside = MASK_BESIDE_RIM) => (rimmed(row) && !beside ? Object.fromEntries(Object.entries(before).filter(([word]) => word !== 'well_mask')) : before);
/**
 * The bands of the frames (KIT 13; the lead's order of Dec 3, 2026, 3:35 PM MT, and its ruling of 3:44 PM MT, on
 * the third screens agent's question: "THE BAND IS AS DRAWN ... band_pt is a list of four numbers in pt in the
 * order left, top, right, bottom"). How far a frame's painted band reaches in from its edge, read on the frame's
 * cut picture by assets-src/ui-kit/bands/make.py with the record's own walk and written to its index; this
 * script puts it on the frame's row: `band_pt` (the four, in pt at the row's `slice_pt`: the reach in px times
 * `slice_pt` over the top slice), `band_px` (the four reaches in px, where the picture could be read) and
 * `band_from` ("picture": read; "record": a frame whose middle is painted cannot be read and keeps its own
 * band_pt of the record, four times). A frame that cannot be read and has no band_pt in the record names none
 * of the three (KIT 14; the lead's ruling of 5:36 PM MT: "a number that is not the band as drawn is not
 * written"): its reader takes the record's floor inset, as before there was a band.
 */
export const BANDS = 'bands/bands.json';
/**
 * THE FLOOR STAYS UNDER ITS FRAME (KIT 112). The screens' painter lays what lies behind a frame as a rectangle,
 * the row's `floor_inset_pt` in from the frame's outer edge on every side (src/ui/kit-register.ts `floorOf`). A
 * frame whose corners are cut in is clear there deeper than the record's inset, and the rectangle's corners then
 * stand outside the frame's outline (card.frame.default: the parchment as four tan squares a card, SEEN by the
 * sheets builder Dec 7, 2026, 7:45 PM MT). assets-src/ui-kit/floors/make.py reads on each frame's cut picture
 * the least inset at which no px of the floor lies outside the outline and writes its index; this script puts
 * that number on the row of a frame the index CURES (`from` "picture"), in the place of the record's. Every
 * other frame keeps the record's number; one whose floor shows and is not cured says why in the index (`left`).
 * kit.json keeps the record's row as it is. PICK, NOT APPROVED until the lead has looked at the sheet.
 */
export const FLOORS = 'floors/floors.json';

/**
 * THE MOST A SIDE OF ONE PICTURE OF THE KIT MAY BE, in px of the file: the data's setting, read by its name
 * (kit/addenda/028-the-largest-side-of-a-shipped-picture.md, "## The setting" and rule 7: "once it stands they
 * read it by name"; it stands in src/data/settings.json since main e72159e3). Until then this line held the
 * number as a marked PICK (the lead's mails of Dec 4, 2026, 2:58 PM and 3:05 PM MT, (c)); no number is typed
 * here now. The plan's own ceiling stands over it and is not this (`sprite_sheet_side_max_px`;
 * game-plan/STORES.md l.175, "Sprite sheets are 4096 px a side at most").
 * A picture of the record that is wider is baked narrower by assets-src/ui-kit/narrow/make.py, which reads the
 * same setting by the same name (NARROW is its index); the build ships that file in the original's place, the
 * row says `narrowed`, and a picture over the side that is not narrowed is a fault of the build by name (overSide).
 */
export const SIDE_NAME = 'shipped_picture_side_max_px';
export const SIDE_MOST = sideOf(ROOT, SIDE_NAME);
/** A setting of the data that is a whole number of px, by its name; a name the data does not hold so is a fault said. */
function sideOf(root, name) {
  const row = JSON.parse(readFileSync(join(root, 'src/data/settings.json'), 'utf8'))[name];
  if (!row || row.kind !== 'number' || row.unitInValue !== 'px' || !Number.isInteger(row.value) || row.value <= 0) throw new Error(`src/data/settings.json holds no ${name} that is a whole number of px`);
  return row.value;
}
export const NARROW = 'narrow/narrow.json';
/** What a narrowed row says of itself, after its numbers (the lead's ruling of Dec 4, 2026, 3:05 PM MT, (a)). */
const NARROWED_SAYS = 'the run alone squeezed, the two ends pixel for pixel, the height the same; the original is untouched; this file is a working picture, not byte for byte its original';
/**
 * THE PICTURES CUT WIDER THAN ANY WINDOW DRAWS THEM, MADE SMALLER ONCE (the lead's ruling of Dec 5, 2026, 2:12 AM
 * MT: "TRIM THE 51 TO THEIR WIDEST DRAW ...: no picture under its widest draw of the table (round up so every
 * slice of binds.json stays a whole px), the slices scaled with it"). The measure and the plan are
 * pipeline/art/ui_kit.trim.mjs's (assets-src/ui-kit/trim/asked.json); the pictures are made by
 * assets-src/ui-kit/trim/make.py, whose index this is. The build ships the made file in the place of the file it
 * was made of, gives the row the made file's size and its cuts in the made file's px, and the row says `trimmed`
 * with what it was before. Nothing upstream of this step changes: kit.json, the bands, the wells and the narrowed
 * files stay in the original's px.
 */
export const TRIM = 'trim/trim.json';
/**
 * THE PICTURES PAINTED AGAIN LARGER (the lead's ruling of Dec 5, 2026, 5:03 AM MT, (a): "redraw the five met at
 * the page's own Text size (icon.castle, icon.crossed_swords, icon.coin, bar.groove.track with its well mask,
 * bar.escape.track), each at its widest judged draw and no wider. The same design: silhouette, colours, light
 * from the same side; a player must not tell the new from the old but by its sharpness"). The plan is
 * pipeline/art/ui_kit.trim.mjs's (trim/asked.json `redrawn`); the pictures are made of their kept takes by
 * assets-src/ui-kit/redrawn/make.py, whose index this is. The build ships the made file in the place of the
 * record's, with the mask of its well read on the made file; the row gives the made file's size and its cuts in
 * the made file's px, names the take it is traced to and says `redrawn`, with what the record's row held.
 * kit.json keeps the record's row and original/ the record's file: what is built of them elsewhere (the field's
 * health mark, pipeline/art/ui_kit.field.py) does not move.
 */
export const REDRAWN = 'redrawn/redrawn.json';
/**
 * The word of a bind that stands in the place of a picture of the record (binds.json; KIT 36, the square tick
 * badge: the lead's ruling of Dec 5, 2026, 8:26 AM MT, "YES, cut it and lay it"). The layouts ask `badge` in its
 * state `iron` in a square box and nowhere else (MEASURED, tests/world/kit/ui_kit.badge.test.ts), so the square
 * plate stands as that state's row and no layout is touched.
 */
export const IN_PLACE = 'in_place_of_the_record';
/** What the bound row keeps of the record's row it stands in the place of. */
const RECORD_ROW_KEEPS = ['kind', 'status', 'caps', 'size', 'source', 'original', 'sha256'];
/**
 * KIT 105. The word of a bind that stands in the place of a picture of the record WHICH THE SCREENS ASK BY ITS OWN
 * NAME, as a piece the kit's own code cuts anew of that very picture (binds.json; the name plate of the boss's bar
 * with a larger lit face: the lead's ruling of Dec 7, 2026, 10:39 AM MT after his look at the sheet of KIT 104,
 * "YES, height 261 as offered: cut it in ... (it takes the kept plates place ...)"). The bind's `take` is the
 * record's own file, which stays untouched under original/; the bound row says what the record's row held
 * (`record_row`) and keeps what the record's row says of its ends beyond a bind's own keys (CUT_ANEW_KEEPS: the
 * cut changes rows alone, so the ends, the run and the studs' columns are the record's). No layout is touched.
 */
export const CUT_ANEW = 'cut_anew_of_the_record';
const CUT_ANEW_KEEPS = ['run', 'clear_from'];
/**
 * KIT 128, THE WORD OF A FRAME WHOSE RUNS ARE LAID IN REPEATED LENGTHS (`repeat`). R210 (2) of kit/REQUESTS.md: where
 * a box is longer than a frame's painted run, the composer lays the run in whole lengths in place of one stretch.
 * The third screens helper's half (src/ui/kit-register.ts `REPEATS`, agent/screens-3-rows 22c3526a; his mail of Dec 9,
 * 2026, 10:41 PM MT): "The word on a row of kind frame: \"mirror\" (an odd count of lengths, 2 * floor(times / 2) +
 * 1, every other one turned over, evenly shared, none cut) or \"tile\" (... max(1, round(length / (run * scale))),
 * each stretched alike, none cut). No word = today. An ill word is said in the faults and left unread."
 * The lead's ruling of Dec 9, 2026, 11:44 PM MT (kt25): "I ruled MIRROR on panel.frame ..., a working look under the
 * guard; ... the word on the row of register.json is yours, or his with your written yes."
 * The word is a bind's (assets-src/ui-kit/binds.json), carried to the row of kit.json and of the register as it is
 * said; this script types no row's word. It refuses the word on a row that is no frame and a word that is none of
 * REPEATS, where the composer would only say a fault and draw the one stretch. tests/world/kit/ui_kit.repeat.test.ts
 * holds the list against the composer's own where his file exports it.
 */
export const REPEAT_KEY = 'repeat';
export const REPEATS = ['mirror', 'tile'];
export function repeatOf(name, kind, said) {
  if (kind !== 'frame') throw new Error(`${BINDS}: ${name} says ${REPEAT_KEY} and is no frame (a ${kind})`);
  if (!REPEATS.includes(said)) throw new Error(`${BINDS}: ${name} says the ${REPEAT_KEY} ${JSON.stringify(said)}, none of ${REPEATS.join(', ')}`);
  return said;
}

/**
 * KIT 121. TWO WORDS MORE OF A BIND, for the pieces the hands made (the lead's order of Dec 9, 2026, 2:26 PM MT).
 * (1) A piece MADE ANEW of the record's picture WITH ENDS OF ITS OWN (the card's ribbon: the record's `ribbon.card`, a
 * fault of its long run, made again by assets-src/ui-ribbon-card/make.py with wider ends) says CUT_ANEW and says its
 * own `run` and `clear_from` (CUT_ANEW_KEEPS), which then stand in the place of the record's: held to its picture's
 * width with its caps.
 * (2) A PICTURE DRAWN ANEW IN THE PLACE OF THE RECORD'S, under the record's own name (DRAWN_ANEW; `panel.frame`, the
 * lead's ruling R56 of Dec 9, 2026, 4:53 PM MT: "the redraw of panel.frame takes the place of the faulty picture under
 * the ONE row panel.frame in KIT 121, and the faulty take leaves in the same sha; no second row panel.frame.anew stands
 * in the kit"). The screens ask the name; the record's picture of it is a fault; the piece is drawn from another take
 * than that picture (the approved sheet), so it is no CUT_ANEW. The bound row says what the record's row held
 * (`record_row`: RECORD_ROW_KEEPS and DRAWN_ANEW_KEEPS), the record's picture stays untouched under original/ and
 * ships no more; and what the record says of how the part is LAID that is not of its picture (DRAWN_ANEW_KEEPS: the
 * scale of its slices, its floor, how far in the floor begins, its soft dark edge, its effect) is the record's still,
 * read from it and typed nowhere twice. The slices in px are the bind's own: they are of the new picture.
 */
export const DRAWN_ANEW = 'drawn_anew_in_the_place_of_the_record';
const DRAWN_ANEW_KEEPS = ['slice_pt', 'floor', 'floor_inset_pt', 'inner_shadow_pt', 'effect'];
/** What a redrawn row says of itself, after its numbers. */
const REDRAWN_SAYS = 'painted again from a kept take at the largest size a judged window draws it at, the same design, its cut lines where the record\'s lay; the record\'s file is untouched under original/; this file is a working picture, generated by a machine, NOT APPROVED';
/** What a plate painted again with a short run says of its size, before the rest (KIT 165; pipeline/art/ui_kit.trim.mjs `REDRAW_SHORT`). */
const REDRAWN_SHORT_SAYS = (px) => `, its two caps and its height at that draw and the run between them ${px} px long (the painter stretches a run along every box, so no drawing shows it at its painted length)`;
/** What a row made again larger by code says of itself, after its numbers (KIT 136: no take, the record's own picture; pipeline/art/ui_kit.trim.mjs `ENLARGE`). */
const BY_CODE_SAYS = 'made again larger by code of the record\'s own picture at the largest size a judged window draws it at, the same design canvas on canvas, its edge brought back to the record\'s sharpness; no take, nothing new was drawn; the record\'s file is untouched under original/; this file is a working picture, NOT APPROVED';
/** The status of a redrawn row: a working picture Brandon has not seen (a picture bound from a take says the same word). */
export const REDRAWN_STATUS = 'not approved';
/** What a trimmed row says of itself, after its numbers. */
const TRIMMED_SAYS = 'made smaller once to the largest size any window the game is shown or recorded in draws it at, each slice by itself so that no cut moves; the original is untouched; this file is a working picture, not byte for byte its original';
/** What a row shipped with a short run says of itself, after its numbers (the lead's ruling of Dec 6, 2026, 5:18 AM MT; pipeline/art/ui_kit.trim.mjs `SHORT`). */
const SHORT_SAYS = (px) => `its ends as the trim lays them, each by itself so that no cut moves, and the run between them made ${px} px long, across and of a frame down: the painter stretches a run along every box, so no drawing shows it at its painted length; the original is untouched; this file is a working picture, not byte for byte its original`;
/** The numbers of a row that are px of its picture: of a trimmed row each is given in the made file's px, and what it was stands under `trimmed.before`. */
export const TRIM_PX = ['slice', 'caps', 'well', 'well_record', 'band_px', 'run', 'clear_from', 'middle'];

/** The faults of the files that are pictures with a side over the most: each by its file and its size. */
export function overSide(files, side = SIDE_MOST) {
  const faults = [];
  for (const [path, bytes] of files) {
    if (!/\.(png|webp)$/i.test(path)) continue;
    const [w, h] = sizeOf(bytes, path);
    if (w > side || h > side) faults.push(`${path} is ${w} x ${h}: over the side of ${side} px a picture of the kit may have (${SRC}/narrow/make.py bakes a plate or a frame narrower)`);
  }
  return faults;
}
/**
 * What a row of the register carries over from the record as it stands. `painted_as` (the record's word of a
 * picture that is a state already, research/round7/compose/SCHEMA.md l.555: a dead plate): the lead's yes of
 * Dec 3, 2026, 2:01 PM MT, and the screens' agent's of 2:03 PM MT (its painter reads the word of a row and lays
 * that state's filter on it no second time).
 */
// `unit` and `stud` (KIT 23; release 4 of the record, research/round7/compose/SCHEMA.md l.632, held by one row,
// bar.boss.dread): the painted run of the plate is one unit of that many px over and over, a stud in each; the
// record's tool lays the run in whole units, nothing stretched through a stud. The record's own keys, as they stand.
/**
 * A plate the record holds at two heights, by the name the screens ask and the record's row of the larger cut.
 * The lead's yes of Dec 5, 2026, 2:18 AM MT, (b): "plate.level from the record's h145 cut if the two side by
 * side are one plate" (one plate: MEASURED by assets-src/ui-kit/proof_trim.py --level, the pair on the trims'
 * sheet). The level's plate is drawn at up to 1.79 times its own cut of 58 px (trim/asked.json); the larger
 * cut of 145 px holds that draw with no enlarging. Easy to undo: one line of this table and `--take`.
 */
export const LARGER_CUT = { 'plate.level': 'plate.level.h145' };
/** The word of a bound row whose picture is painted in a style's colour (KIT 42): the name of a treatment of STYLES, whose `color` the face is. */
export const FILL_OF = 'fill_of';
const CARRIED = [WINDOW_KEY, 'bleed', 'on_painting', IN_WORD_BOX, 'head', 'larger_cut', 'painted_as', 'turned', 'slice_pt', 'floor', 'floor_inset_pt', 'floor_fill', 'inner_shadow_pt', 'px_per_pt', 'run', 'unit', 'stud', 'way', 'well', 'clear_from', 'fixed', 'middle', 'status', 'bound', 'take', 'record_row', FILL_OF];
/** The record's kinds by the register's three: how the painter lays the picture. */
// `stretch` (release 6 of the record, research/round7/compose/SCHEMA.md l.634: one picture resampled whole to its
// box, once, never cut, mirrored or tiled; one row holds it, bar.boss.dread.floor): PICK (KIT 23): the register's
// kind is `piece`, the whole picture, and the row says `kit_kind: "stretch"` as a floor's row says "floor", so
// the screens' painter can lay it the record's way; easy to undo: one word of this table.
const KIND = { frame: 'frame', plate: 'plate', piece: 'piece', floor: 'piece', stretch: 'piece' };
/** The record's kinds that have no picture: drawn by code. */
const BY_CODE = ['ramp', 'dashed', 'glyph'];
/**
 * THE ROWS BY CODE THE LEAD KEEPS BY CODE (KIT 120b). The lead, Dec 9, 2026, 2:53 PM MT, on his look of the look
 * sample keeper's sheet of the five (each as the game draws it at true size in the four windows, beside the
 * approved picture where one shows it); his mail kt5 of 3:00 PM MT: "RULED at 2:53 PM on my look of the look sample
 * keepers sheet: the five by-code rows are KEPT BY CODE: bar.fill.red, bar.fill.cyan, bar.fill.gold, bar.fill.steel,
 * button.tool.spent. Write it in the kits register in your form, so that the register no longer names the 14 screens
 * stand-ins by these rows".
 *
 * THE FORM: the row of `by_code` says `status`, the word below; `ruled`, the ruling with its hour; and
 * `record_status`, the record's own word of how far the row was judged (the record is not edited). Nothing a
 * painter reads moves; `proposal`, the record's account of where the colours come from, stays.
 *
 * THE WORD is the keeper of what is owed's, not the kit's (his mail of Dec 9, 2026, 3:13 PM MT, MEASURED by him
 * in pipeline/parts.mjs l.409): his parts tool reads the `status` of a row under `by_code` and nothing else, and
 * a stand-in ends at one of its FINAL_STATUSES; "kept by code" is not one and would change nothing. The test
 * tests/world/kit/ui_kit.kept_by_code.test.ts reads his list and holds this word in it.
 *
 * NOT SAID BY IT: that Brandon has seen the five. The look is the lead's "before it is Brandons" (his mail kt2 of
 * 2:26 PM MT).
 */
export const KEPT_BY_CODE = {
  status: 'kept by the lead',
  ruled: 'the lead, Dec 9, 2026, 2:53 PM MT, on his look of the look sample keeper\'s sheet (his mail kt5 of 3:00 PM MT): "the five by-code rows are KEPT BY CODE: bar.fill.red, bar.fill.cyan, bar.fill.gold, bar.fill.steel, button.tool.spent"',
  names: ['bar.fill.red', 'bar.fill.cyan', 'bar.fill.gold', 'bar.fill.steel', 'button.tool.spent'],
};
/**
 * KIT 131, THE TWO GLYPHS THE LEAD KEEPS AS DRAWN BY CODE: a ruling of its own, with its own hour, in the same kept
 * word and the same form as KEPT_BY_CODE (the five's words are not laid on the two). On the sheet of KIT 130
 * (assets-src/ui-kit/proof_glyphs.py), looked at by the lead whole.
 *
 * NOT SAID BY IT, in the ruling's own words: that the two are finished. "a working pick under the guard, not called
 * finished before the look sample is approved". The record's own word of the two stays in the row as `record_status`.
 */
export const KEPT_GLYPHS = {
  status: KEPT_BY_CODE.status,
  ruled: 'the lead, Dec 10, 2026, 2:04 AM MT (his mail kt29), on the sheet of KIT 130: "icon.arrow and icon.plus are kept as drawn by code, as the five of KIT 120b; a working pick under the guard, not called finished before the look sample is approved"',
  names: ['icon.arrow', 'icon.plus'],
};
/** Every ruling by which the lead keeps rows by code, the oldest first. */
export const KEPT_RULINGS = [KEPT_BY_CODE, KEPT_GLYPHS];
/**
 * The ruling that keeps a row by code, or null where none names it.
 * @param {string} name the row's name
 * @returns {{ status: string, ruled: string, names: string[] } | null}
 */
export const keptBy = (name) => KEPT_RULINGS.find((r) => r.names.includes(name)) ?? null;
/** The compose tool: what it draws a ramp by where the record's row names no number (its `ramp_rows`). */
export const COMPOSE = 'research/round7/compose/compose.py';
/** What a ramp's gloss is drawn by: how strong (a share; 0 is no gloss), how high and where (shares of the fill's height). */
export const GLOSS = ['gloss_strength', 'gloss_h', 'gloss_at'];
/**
 * The compose tool's own value of each of GLOSS for a ramp whose row names none, read from the tool's text and
 * never typed here: every `e.get('<name>', <number>)` inside `def ramp_rows`. A name the function reads with two
 * different numbers, or with none, is a fault (thrown): then the tool has no one value to carry.
 * @param {string} text the compose tool's source
 * @returns {{ values: Record<string, number>, lines: [number, number] }} `lines`: the function's first and last line, from 1
 */
export function glossOfTool(text) {
  const all = text.split('\n');
  const first = all.findIndex((l) => /^\s*def ramp_rows\(/.test(l));
  if (first < 0) throw new Error(`${COMPOSE}: no ramp_rows`);
  const indent = all[first].match(/^\s*/)[0].length;
  let last = first + 1;
  while (last < all.length && !(all[last].trim() !== '' && all[last].match(/^\s*/)[0].length <= indent)) last += 1;
  while (all[last - 1].trim() === '') last -= 1;
  const body = all.slice(first, last).join('\n');
  const values = {};
  for (const name of GLOSS) {
    const found = [...body.matchAll(new RegExp(`\\.get\\('${name}', ([0-9.]+)\\)`, 'g'))].map((m) => Number(m[1]));
    if (found.length === 0 || found.some((v) => v !== found[0] || !Number.isFinite(v))) throw new Error(`${COMPOSE}: ramp_rows gives ${name} no one value (${found.join(', ') || 'none'})`);
    values[name] = found[0];
  }
  return { values, lines: [first + 1, last] };
}
/**
 * Why a row drawn by code as a ramp cannot be drawn by a painter that types no number of the compose tool
 * (the screens' reader, src/ui/kit-register.ts `codeFaultOf`): it gives `gloss_strength`, a share, and where
 * that is above 0 `gloss_h` and `gloss_at`, shares too. Empty when the rows are whole.
 * @param {Record<string, Record<string, unknown>>} byCode
 */
export function rampFaultsOf(byCode) {
  const share = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;
  const faults = [];
  for (const [name, row] of Object.entries(byCode)) {
    if (row.kind !== 'ramp') continue;
    if (!share(row.gloss_strength)) { faults.push(`${name}: a ramp with no gloss_strength (0: no gloss)`); continue; }
    if (row.gloss_strength > 0) for (const f of GLOSS.slice(1)) if (!share(row[f])) faults.push(`${name}: a ramp with a gloss and no ${f}`);
  }
  return faults;
}
/**
 * The compose tool's icons drawn by code (the lead's ruling of Dec 3, 2026, 9:21 AM MT: `icon.arrow` and
 * `icon.plus` are not lacking; the record draws them by code, so they go under `by_code` with the record's
 * numbers, as the bar fills do). The file: each glyph is the inside of an SVG the tool draws in a square box,
 * strokes in the label's colour with round ends and round joins (research/round7/compose/compose.py,
 * `icon_html`); the box's side is told by the file's own note, read here, never typed.
 */
export const GLYPHS = 'research/round7/compose/icons.json';
const GLYPH_ENDS = { cap: 'round', join: 'round' };

/** A glyph of the record as a row by code: its strokes (each path's `d` and width) and its box, from the record's own words. */
function glyphRow(icons, name, sha) {
  if (!name.startsWith('icon.')) return null;
  const short = icons.aliases?.[name.slice('icon.'.length)] ?? name.slice('icon.'.length);
  const glyph = icons.glyphs?.[short];
  if (typeof glyph !== 'string') return null;
  const box = /(\d+) by (\d+)/.exec(icons._note ?? '');
  if (!box) throw new Error(`${GLYPHS}: its note tells no box ("N by N")`);
  const strokes = [...glyph.matchAll(/<path d='([^']+)'([^>]*)\/>/g)].map(([, d, rest]) => {
    const w = /stroke-width='([\d.]+)'/.exec(rest);
    if (!w || !/fill='none'/.test(rest)) throw new Error(`${GLYPHS}: ${short} holds a path that is no plain stroke`);
    return { d, width: Number(w[1]) };
  });
  if (strokes.length === 0 || strokes.length !== (glyph.match(/</g) ?? []).length) throw new Error(`${GLYPHS}: ${short} holds a shape that is no path`);
  return { kind: 'glyph', by_code: true, box: [Number(box[1]), Number(box[2])], strokes, ...GLYPH_ENDS, ink: 'the label\'s colour', glyph, record: GLYPHS, record_sha256: sha, status: 'placeholder' };
}

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
const json = (o) => `${JSON.stringify(o, null, 2)}\n`;
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

/**
 * THE NAME A ROW'S FILE SHIPS UNDER (KIT 134). A row's file is named by the row, but for the saved run's land on its
 * card: the row must be `picture.<the land's code>` (the page asks it so, src/ui/menu-pictures.ts), and the ledger of
 * picture memory counts a picture whose path holds a land's code WITH THAT LAND (src/app/doorways/picture-memory.mjs
 * `groupOf`: "The land a picture belongs to"; MEASURED: "assets/ui/kit/picture.LA2.webp: marked menus and counted with
 * LA2"), as a land's own sheets are named. A picture of the menus is no sheet of a land, so its file carries the word
 * `land` and the land's number in the place of the code, as the menus' pack names its own (`land1.webp` for
 * `picture.LA1`, public/assets/pictures/pack.json). Every other name ships as it is.
 */
const LAND_ROW = /^(picture\.)LA([0-9]+)$/;
export const shippedName = (name) => name.replace(LAND_ROW, (_, head, number) => `${head}land${number}`);
/** The row a shipped file's name is of: `shippedName` read back. */
const LAND_FILE = /^(picture\.)land([0-9]+)$/;
export const rowOfShipped = (file) => file.replace(LAND_FILE, (_, head, number) => `${head}LA${number}`);

/** The size of a PNG or a WebP, read from its header. */
/** The size of a row's picture as its file lies: the record's `size`, turned back where the record says `turned`. */
const own = (row) => (row.turned === true ? [row.size?.[1], row.size?.[0]] : [row.size?.[0], row.size?.[1]]);

export function sizeOf(bytes, name = 'the picture') {
  const b = Buffer.from(bytes);
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.length > 30 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const kind = b.toString('latin1', 12, 16);
    if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
    if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  throw new Error(`${name}: neither a PNG nor a WebP by its header`);
}

/** The family's name and the weights of a variable face, read from the file's own `name` and `fvar` tables. */
export function faceOf(bytes) {
  const b = Buffer.from(bytes);
  const tables = {};
  for (let i = 0, n = b.readUInt16BE(4); i < n; i++) tables[b.toString('latin1', 12 + i * 16, 16 + i * 16)] = { at: b.readUInt32BE(20 + i * 16), length: b.readUInt32BE(24 + i * 16) };
  let family = null;
  if (tables.name) {
    const t = tables.name.at, strings = t + b.readUInt16BE(t + 4);
    for (let i = 0, n = b.readUInt16BE(t + 2); i < n; i++) {
      const r = t + 6 + i * 12;
      if (b.readUInt16BE(r + 6) !== 1 || b.readUInt16BE(r) !== 3) continue; // name 1, the family, of the Windows rows (UTF-16)
      family = Buffer.from(b.subarray(strings + b.readUInt16BE(r + 10), strings + b.readUInt16BE(r + 10) + b.readUInt16BE(r + 8))).swap16().toString('utf16le');
      break;
    }
  }
  let weights = null;
  if (tables.fvar) {
    const t = tables.fvar.at, axes = t + b.readUInt16BE(t + 4), size = b.readUInt16BE(t + 10);
    for (let i = 0, n = b.readUInt16BE(t + 8); i < n; i++) {
      const a = axes + i * size;
      if (b.toString('latin1', a, a + 4) === 'wght') weights = `${b.readInt32BE(a + 4) / 65536} ${b.readInt32BE(a + 12) / 65536}`;
    }
  }
  return { family, weights };
}

/**
 * The kit's name of an icon. A layout names an icon by "a part id `icon.<name>` or a picture path" (research/
 * round7/compose/SCHEMA.md l.121). Nothing of references/ ships, and the kit is asked by a part's name: a path
 * into the record's part pictures (KIT_FILES) is read as the part whose name leads the file's name
 * (`.../redraw/seal.seal.png`: the piece `seal` of the part `seal`), the longest such name of the plan's part
 * list (BUILT_LIST, `parts[].id`). Any other word, and a path that leads with no part of the list, is the name
 * as it stands (the lead's ruling of Dec 3, 2026, 6:48 PM MT: "the kit's own list reads the path of the seal's
 * file as the row seal"; before it the path stood under LACKING while the part it names was laid).
 * @param {string} icon @param {Set<string>} ids the ids of the plan's part list
 */
export function iconName(icon, ids) {
  if (!icon.startsWith(KIT_FILES)) return icon;
  const words = icon.slice(icon.lastIndexOf('/') + 1).split('.').slice(0, -1);
  for (let n = words.length; n > 0; n--) {
    const id = words.slice(0, n).join('.');
    if (ids.has(id)) return id;
  }
  return icon;
}

/**
 * What the kit's screens name: every `part` with the states it is asked in, and every `icon`, with the
 * screens that ask it. Every family and Text size of every moment is read.
 * @returns {Map<string, { name: string, what: 'part' | 'icon', states: string[], screens: string[] }>}
 */
export function asksOf(root = ROOT) {
  const asks = new Map();
  const ids = new Set((readJson(join(root, BUILT_LIST)).parts ?? []).map((one) => one.id));
  /** An icon as the kit names it: a part's own picture named by its path is that part, asked as a part. */
  const icon = (e, screen) => { const name = iconName(e.icon, ids); add(name, name === e.icon ? 'icon' : 'part', undefined, screen); };
  const add = (name, what, state, screen) => {
    const a = asks.get(name) ?? { name, what, states: [], screens: [] };
    if (state !== undefined && !a.states.includes(state)) a.states.push(state);
    // Asked as a part with no state: a row of states then shows its default state (`bare`, read by LEAVES).
    if (what === 'part' && state === undefined) a.bare = true;
    if (!a.screens.includes(screen)) a.screens.push(screen);
    asks.set(name, a);
  };
  /** An element that asks a part by its role alone (ROLED): the role's part, in every state named for it. */
  const roled = (e, screen) => { const r = roledOf(e); if (r) for (const state of r.states) add(r.part, 'part', state, screen); };
  /** The screens whose layouts hold the stand-in of an offered name (OFFERED): read from the notes. */
  const waits = new Map([...Object.keys(OFFERED), ...Object.keys(PLACED)].map((name) => [name, []]));
  const standIn = (e, screen) => {
    // (PLACED: known by the picture the element lays, not by a note.)
    for (const [name, mark] of Object.entries(PLACED)) if (placedAt(e, mark, screen) && !waits.get(name).includes(screen)) waits.get(name).push(screen);
    if (typeof e.note !== 'string') return;
    for (const [name, notes] of Object.entries(OFFERED)) if (notes.some((n) => e.note.startsWith(n)) && !waits.get(name).includes(screen)) waits.get(name).push(screen);
  };
  for (const screen of SCREENS) {
    const dir = join(root, LAYOUTS, screen);
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const layout = readJson(join(dir, f));
      const walk = (e) => {
        standIn(e, screen);
        if (typeof e.part === 'string') add(e.part, 'part', typeof e.state === 'string' ? e.state : undefined, screen);
        // A placeholder that stands for a part (`stoodFor`: the Defeat's, the Title's, and the ground of the menu landscape, KIT 120).
        else if (stoodFor(e, layout.shape) !== undefined) add(stoodFor(e, layout.shape), 'part', undefined, screen);
        roled(e, screen);
        if (typeof e.icon === 'string') icon(e, screen);
        for (const c of e.children ?? []) walk(c);
      };
      for (const e of layout.elements ?? []) walk(e);
    }
  }
  // The names taken ahead (AHEAD): asked by the screens outside the order, each read the same way.
  // And every state the other screens ask of a part the order's screens ask: a part the register holds is held
  // in every state a carried layout names, else the painter draws the part itself for that state and the
  // picture lies (an empty pip drawn filled; the lead's order of Dec 3, 2026, 9:04 AM MT, on G3's measure).
  // Such a state is added to the part's `states`, with the screens that ask it under `states_elsewhere`.
  // And every icon of every carried layout (the lead's asking of Dec 3, 2026, 9:15 AM MT): where the register
  // holds no row of an icon's name the composer lays its stand-in, a ring (src/ui/compose.ts, "every other icon
  // is a ring until the kit's icons are cut"), and the ring stood on every screen outside the order.
  // And the names taken ahead of their carried layouts (AWAITED): a carried layout of any screen that names one as a part asks it.
  // And the names offered ahead of them (OFFERED): the same, and the stand-ins they are offered for are read on every screen.
  const ahead = new Set([...AHEAD, ...Object.keys(AWAITED), ...Object.keys(OFFERED), ...Object.keys(PLACED)]);
  const held = new Set(asks.keys());
  const elsewhere = (name, state, screen) => {
    const a = asks.get(name);
    if (!a.states.includes(state)) a.states.push(state);
    const there = (a.states_elsewhere ??= {})[state] ??= [];
    if (!a.screens.includes(screen) && !there.includes(screen)) there.push(screen);
  };
  const others = readdirSync(join(root, LAYOUTS), { withFileTypes: true }).filter((d) => d.isDirectory() && !SCREENS.includes(d.name)).map((d) => d.name).sort();
  for (const screen of ahead.size ? others : []) {
    const dir = join(root, LAYOUTS, screen);
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const layout = readJson(join(dir, f));
      const walk = (e) => {
        standIn(e, screen);
        roled(e, screen);
        if (typeof e.part === 'string' && ahead.has(e.part)) add(e.part, 'part', typeof e.state === 'string' ? e.state : undefined, screen);
        // A placeholder that stands for a part (`stoodFor`: the Title's painting and its rider, and the ground of the menu landscape, KIT 120) asks that part on a screen outside the order too.
        else if (stoodFor(e, layout.shape) !== undefined) add(stoodFor(e, layout.shape), 'part', undefined, screen);
        else if (typeof e.part === 'string' && typeof e.state === 'string' && held.has(e.part)) elsewhere(e.part, e.state, screen);
        else if (typeof e.part === 'string' && held.has(e.part)) asks.get(e.part).bare = true;
        if (typeof e.icon === 'string') icon(e, screen);
        for (const c of e.children ?? []) walk(c);
      };
      for (const e of layout.elements ?? []) walk(e);
    }
  }
  for (const name of AHEAD) if (!asks.has(name)) throw new Error(`AHEAD names ${name}, which no carried layout asks`);
  // The names the plan's part list builds a thing from (BUILT): no screen asks them; the things are read from the list.
  const builds = BUILT.length ? readJson(join(root, BUILT_LIST)).built_from_parts ?? [] : [];
  for (const name of BUILT) {
    const word = BUILT_AS[name] ?? name;
    const into = builds.filter((b) => typeof b.built_from === 'string' && b.built_from.includes(`\`${word}\``)).map((b) => b.thing).sort();
    if (into.length === 0) throw new Error(`BUILT names ${name}, which ${BUILT_LIST} builds nothing from`);
    const a = asks.get(name) ?? { name, what: BUILT_AS[name] ? 'icon' : 'part', states: [], screens: [] };
    a.built_into = into;
    asks.set(name, a);
  }
  // The names taken ahead of their carried layouts (AWAITED): asked by no screen yet where none names it (as an
  // icon until the build reads from kit.json what the record's layout names it as, `awaited[name].as`).
  for (const [name, layout] of Object.entries(AWAITED)) {
    const a = asks.get(name) ?? { name, what: 'icon', states: [], screens: [] };
    a.awaited = [awaitedScreen(layout)];
    asks.set(name, a);
  }
  // The names a binder lays by code (LAID_BY_CODE): awaited by the screens whose binder lays them.
  for (const [name, laid] of Object.entries(LAID_BY_CODE)) {
    const a = asks.get(name) ?? { name, what: laid.what ?? 'icon', states: [], screens: [] };
    a.awaited = [...laid.screens];
    asks.set(name, a);
  }
  // The names offered ahead of the layouts that will name them (OFFERED): awaited by the screens whose layouts
  // hold the stand-in, until a carried layout names the part.
  for (const name of [...Object.keys(OFFERED), ...Object.keys(PLACED)]) {
    const a = asks.get(name) ?? { name, what: 'part', states: [], screens: [] };
    if (a.screens.length === 0 && waits.get(name).length === 0) throw new Error(`OFFERED or PLACED names ${name}, whose stand-in no carried layout holds and which none names`);
    a.awaited = waits.get(name).sort();
    asks.set(name, a);
  }
  for (const a of asks.values()) a.states.sort();
  return new Map([...asks].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

/**
 * What a take leaves of original/ where it lies: the tool's files of the takes (TAKES), and the folders the app
 * icon's record names its own originals in (icon/icon.json, `take` and `original`: the picked picture the icon
 * is made from is no file of the slicing record, so a take does not write it and must not clear it).
 * @returns {string[]} names directly under original/
 */
export function keptByTake(root = ROOT) {
  const kept = new Set([TAKES]);
  const at = join(root, SRC, ICON);
  if (existsSync(at)) {
    const icon = readJson(at);
    for (const f of [icon.take?.file, icon.original?.file]) if (typeof f === 'string' && f.startsWith('original/')) kept.add(f.split('/')[1]);
  }
  return [...kept].sort();
}

function recordFile(root, rev, path) {
  const here = join(root, path);
  if (existsSync(here)) return readFileSync(here);
  return execFileSync('git', ['show', `${rev}:${path}`], { cwd: root, maxBuffer: 1 << 28 });
}

/**
 * --take: renew assets-src/ui-kit/ from the planning record. For every name the screens ask, the record's
 * row, the rows it leans on (the states of a row of states, the piece a tinted copy is made of, the floor of
 * a hollow frame) and the kit's file of each, byte for byte, under original/ by its own name.
 *
 * PICK (KIT 195, the keeper's line under row O2899; no line of the plan or of an addendum says which commit a tool
 * of the kit reads): WHERE NO COMMIT IS NAMED, THE RECORD IS READ FROM HEAD, the commit the seat stands on. Before,
 * it was the remote's name for main, which a seat that fetches main by its full sha never moves: such a take read an
 * OLD main and said nothing. `--rev` still names another commit. The same pick stands in bands/make.py,
 * wells/make.py, proof_defeat_art.py, title/standin.py, proof_title.py and proof_pause.py of assets-src/ui-kit/, and
 * tests/world/kit/ui_kit.rev.test.ts holds the seven to it. TO UNDO: the one word in each of the seven and in that
 * test's `STANDS`.
 */
export function take(root = ROOT, rev = 'HEAD') {
  const recordBytes = recordFile(root, rev, RECORD);
  const record = JSON.parse(recordBytes.toString('utf8'));
  const want = new Set();
  const lean = (name) => {
    const row = record[name];
    if (!row || want.has(name)) return;
    want.add(name);
    for (const to of Object.values(row.states ?? {})) lean(to);
    if (typeof row.copy_of === 'string') lean(row.copy_of);
    if (typeof row.floor === 'string') lean(row.floor);
  };
  const asks = asksOf(root);
  for (const a of asks.values()) {
    const row = record[a.name];
    if (!row) continue;
    if (row.states) {
      // Of a row of states: the states the screens ask and the one it shows with none.
      want.add(a.name);
      for (const s of new Set([...a.states, row.default_state])) if (row.states[s]) lean(row.states[s]);
    } else lean(a.name);
  }
  // The pieces the field's pictures are cut from (binds.json, `also`): rows of the record no screen of the
  // order asks by name, taken with their files like the rest; the register lays only what a screen asks.
  const bindsFile = join(root, SRC, BINDS);
  const bindsAll = existsSync(bindsFile) ? readJson(bindsFile) : {};
  for (const name of bindsAll.also ?? []) {
    if (!record[name]) throw new Error(`${BINDS}: also names ${name}, no row of the slicing record`);
    lean(name);
  }
  // The names taken ahead of their carried layouts (AWAITED): the record's layout is read and must name the
  // part or the icon; `as` keeps which (a part where the layout names it both ways).
  const awaited = {};
  for (const [name, layout] of Object.entries(AWAITED)) {
    if (!record[name]) throw new Error(`AWAITED names ${name}, no row of the slicing record`);
    const as = new Set();
    const walk = (e) => { if (e.part === name) as.add('part'); if (e.icon === name) as.add('icon'); for (const c of e.children ?? []) walk(c); };
    for (const e of JSON.parse(recordFile(root, rev, layout).toString('utf8')).elements ?? []) walk(e);
    if (as.size === 0) throw new Error(`AWAITED: ${layout} names ${name} neither as a part nor as an icon`);
    awaited[name] = { layout, blob: execFileSync('git', ['rev-parse', `${rev}:${layout}`], { cwd: root }).toString().trim(), screen: awaitedScreen(layout), as: as.has('part') ? 'part' : 'icon' };
  }
  const rows = {};
  const files = new Map();
  for (const name of [...want].sort()) {
    // A name the record cuts at two heights (LARGER_CUT) is taken at the larger: that row and its file, under
    // the name the screens ask; the row says which row of the record it is and what the name's own cut measured.
    const larger = LARGER_CUT[name];
    if (larger !== undefined) {
      if (!record[larger]) throw new Error(`LARGER_CUT: ${name} names ${larger}, no row of the slicing record`);
      if (want.has(larger)) throw new Error(`LARGER_CUT: ${larger} is a name a screen asks of its own; it cannot stand for ${name} too`);
      if (record[larger].kind !== record[name].kind) throw new Error(`LARGER_CUT: ${larger} is a ${record[larger].kind}, ${name} a ${record[name].kind}`);
    }
    const { file, made, ...row } = record[larger ?? name];
    if (larger !== undefined) {
      // The name's own cut stays in the kit, byte for byte, beside the larger: nothing of the record is dropped.
      const own = record[name].file.slice(record[name].file.indexOf('references/'));
      if (!own.startsWith(KIT_FILES)) throw new Error(`LARGER_CUT: ${name}'s own file ${own} is no file of the kit`);
      const ownBytes = recordFile(root, rev, own);
      files.set(`original/${own.slice(KIT_FILES.length)}`, ownBytes);
      row.larger_cut = { row: larger, own: { size: record[name].size, caps: record[name].caps, original: `original/${own.slice(KIT_FILES.length)}`, sha256: sha256(ownBytes) } };
    }
    // A row by code the record's own words call a proposal (the lead's pick of Dec 3, 2026, 11:14 AM MT, of
    // bar.fill.gold: "the register takes the record's row as it stands ..., marked in the register as the
    // record's proposal, not approved"): the words are carried whole, read and not typed.
    if (BY_CODE.includes(row.kind) && typeof made === 'string' && made.includes('PROPOSAL')) row.proposal = made;
    // A ramp whose row of the record names no number of its gloss (bar.fill.gold): the compose tool draws it by
    // its own values (compose.py `ramp_rows`), and the screens' reader types none of them (src/ui/kit-register.ts
    // `codeFaultOf`), so the row carries them, read from the tool's text, with the place they were read (`gloss_from`).
    // PICK (the lead's order of Dec 3, 2026, 1:31 PM MT: "each number read from the record"): the record's row
    // names a gloss colour and no strength, so the strength is the tool's, not 0: that is the gloss the composed
    // pictures were drawn with. Easy to undo: a `gloss_strength` in the record's row is taken as it stands.
    if (row.kind === 'ramp') {
      const named = GLOSS.filter((f) => row[f] === undefined && (f === GLOSS[0] || (row[GLOSS[0]] ?? 1) > 0));
      if (named.length > 0) {
        const tool = glossOfTool(recordFile(root, rev, COMPOSE).toString('utf8'));
        for (const f of named) row[f] = tool.values[f];
        row.gloss_from = { file: COMPOSE, blob: execFileSync('git', ['rev-parse', `${rev}:${COMPOSE}`], { cwd: root }).toString().trim(), lines: tool.lines, names: named, what: 'the compose tool\'s own value for a ramp whose row of the record names none' };
      }
    }
    if (row.states) row.states = sorted(Object.fromEntries(Object.entries(row.states).filter(([, to]) => want.has(to))));
    if (typeof file === 'string') {
      // The record names its files by the path of the machine it was made on; the repo's path begins at `references/`.
      const at = file.indexOf('references/');
      if (at >= 0 && !row.placeholder) {
        const source = file.slice(at);
        const original = source.startsWith(KIT_FILES) ? `original/${source.slice(KIT_FILES.length)}` : `original/drafts/${source.slice(source.lastIndexOf('/') + 1)}`;
        const bytes = recordFile(root, rev, source);
        files.set(original, bytes);
        row.source = source;
        row.original = original;
        row.sha256 = sha256(bytes);
      } else row.no_kit_file = file; // a placeholder the compose tool drew for itself: no piece of the kit
    }
    rows[name] = row;
  }
  // The binds (assets-src/ui-kit/binds.json, written by hand, each with its why): a name the screens ask whose
  // row of the record is a placeholder, bound to a piece the kit holds under another name (`source`, taken
  // from the planning record like every other) or to a piece made here from a kept take (`piece`, a file of
  // this folder, read as it stands). The row says it is bound and why.
  const dir0 = join(root, SRC);
  const binds = bindsAll.rows ?? {};
  for (const [bound, b] of Object.entries(binds)) {
    // A bind stands for a name the screens ask. Or, where it says so (IN_PLACE), in the place of a row of the
    // record that the screens ask as a state of a part (`badge.iron`, KIT 36): the record's row and its file
    // stay in the kit, untouched under original/, and the bound row says what the record's row held (`record_row`).
    // KIT 88. A LIGHT COPY (`copy_of`, `ink_of`): no picture of its own and no take; the picture of another row of the
    // kit, drawn by code in the ink of a light copy the record holds (KIT 85's icon.close.light, which that rev wrote
    // into kit.json by hand: the next take dropped it, since this file writes kit.json whole). The row is the
    // record's own form of a light copy: `copy_of`, `ink`, `by_code`.
    if (b.copy_of !== undefined || b.ink_of !== undefined) {
      if (!asks.has(bound)) throw new Error(`${BINDS}: ${bound} is a name no screen of the order asks`);
      if (rows[bound] !== undefined) throw new Error(`${BINDS}: ${bound} is a light copy, and the kit holds a row of that name already`);
      if (rows[b.copy_of]?.original === undefined) throw new Error(`${BINDS}: ${bound} is a copy of ${JSON.stringify(b.copy_of)}, no row of the kit with a picture (a row bound before it, or one of the record)`);
      const ink = rows[b.ink_of]?.ink;
      if (typeof ink !== 'string' || typeof rows[b.ink_of]?.copy_of !== 'string') throw new Error(`${BINDS}: ${bound} takes the ink of ${JSON.stringify(b.ink_of)}, no light copy of the kit`);
      if (typeof b.why !== 'string' || b.why === '') throw new Error(`${BINDS}: ${bound} says no why`);
      rows[bound] = { copy_of: b.copy_of, ink, by_code: true };
      continue;
    }
    const cutAnew = b[CUT_ANEW] === true;
    if (cutAnew && (b[IN_PLACE] !== undefined || !asks.has(bound) || typeof rows[bound]?.original !== 'string' || typeof b.piece !== 'string' || b.take !== rows[bound].original || b.take_from !== undefined)) throw new Error(`${BINDS}: ${bound} says ${CUT_ANEW}, and is no picture of the record that the screens ask by name, cut anew as a piece whose take is that picture (${rows[bound]?.original})`);
    // KIT 121. A picture drawn anew in the place of the record's (DRAWN_ANEW): a name the screens ask, a picture of the record of the same kind.
    const drawnAnew = b[DRAWN_ANEW] === true;
    if (drawnAnew && (cutAnew || b[IN_PLACE] !== undefined || !asks.has(bound) || typeof rows[bound]?.original !== 'string' || typeof b.piece !== 'string' || typeof b.take !== 'string' || rows[bound].kind !== (b.kind ?? 'piece') || DRAWN_ANEW_KEEPS.some((k) => b[k] !== undefined && b[k] !== rows[bound][k]))) throw new Error(`${BINDS}: ${bound} says ${DRAWN_ANEW}, and is no picture of the record that the screens ask by name, drawn anew as a piece of the same kind with a take, laid as the record lays it (${DRAWN_ANEW_KEEPS.join(', ')})`);
    const inPlace = b[IN_PLACE] === true || cutAnew || drawnAnew;
    if (cutAnew || drawnAnew) { /* held above */ } else if (inPlace ? !want.has(bound) || asks.has(bound) || !rows[bound]?.original : !asks.has(bound)) throw new Error(inPlace ? `${BINDS}: ${bound} says ${IN_PLACE}, and is no picture of the record that the screens ask as a state of a part` : `${BINDS}: ${bound} is a name no screen of the order asks`);
    if (!inPlace && rows[bound]?.original !== undefined) throw new Error(`${BINDS}: ${bound} is a picture of the record (${rows[bound].original}); a bind that stands in its place says ${IN_PLACE}`);
    // A bind is a piece where it says no kind; a plate or a frame carries what the painter lays it by (BOUND_KINDS).
    const boundKind = b.kind ?? 'piece';
    if (!Object.hasOwn(BOUND_KINDS, boundKind)) throw new Error(`${BINDS}: ${bound} is of the kind ${JSON.stringify(b.kind)}, none a bind gives`);
    const row = { kind: boundKind, status: b.status, bound: b.why };
    if (inPlace) row.record_row = Object.fromEntries([...RECORD_ROW_KEEPS, ...(drawnAnew ? [...DRAWN_ANEW_KEEPS, 'slice', 'run', 'fault'] : [])].filter((k) => rows[bound][k] !== undefined).map((k) => [k, rows[bound][k]]));
    if (cutAnew) for (const k of CUT_ANEW_KEEPS) { if (b[k] !== undefined) row[k] = b[k]; else if (rows[bound][k] !== undefined) row[k] = rows[bound][k]; }
    else for (const k of CUT_ANEW_KEEPS) if (b[k] !== undefined) throw new Error(`${BINDS}: ${bound} says a ${k} of its own, and is no piece made anew of the record's picture (${CUT_ANEW})`);
    for (const key of BOUND_KINDS[boundKind]) { const said = b[key] ?? (drawnAnew && DRAWN_ANEW_KEEPS.includes(key) ? rows[bound][key] : undefined); if (said === undefined) throw new Error(`${BINDS}: ${bound} is a ${boundKind} with no ${key}`); row[key] = said; }
    if (boundKind === 'frame' && b.middle !== undefined) row.middle = b.middle;
    // KIT 128. How the runs of a frame are laid where its box is longer than the painted run (REPEAT_KEY), as the bind says it.
    if (b[REPEAT_KEY] !== undefined) row[REPEAT_KEY] = repeatOf(bound, boundKind, b[REPEAT_KEY]);
    // KIT 121. How a picture drawn anew in the record's place is laid, where that is not of its picture: the record's row's own.
    if (drawnAnew) for (const k of DRAWN_ANEW_KEEPS) if (rows[bound][k] !== undefined) row[k] = rows[bound][k];
    // The words the painter lays a seat by (`seatOf`): its numbers as the bind writes them, the plates as the script names them.
    if (b.seat !== undefined) row.seat = seatOf(bound, b.seat);
    // The style whose colour the picture's face is painted in (FILL_OF): a treatment of STYLES that gives a colour.
    if (b[FILL_OF] !== undefined) {
      if (typeof readJson(join(root, STYLES)).treatments?.[b[FILL_OF]]?.color !== 'string') throw new Error(`${BINDS}: ${bound} says its fill is of ${JSON.stringify(b[FILL_OF])}, no treatment of ${STYLES} that gives a colour`);
      row[FILL_OF] = b[FILL_OF];
    }
    // The head of a portrait (`head`): its box [x, y, w, h] in px of the piece, as assets-src/ui-kit/portraits/portraits.json reads it on the layouts' crops.
    if (b.head !== undefined) {
      if (!Array.isArray(b.head) || b.head.length !== ['x', 'y', 'w', 'h'].length || !b.head.every((n) => Number.isInteger(n) && n >= 0)) throw new Error(`${BINDS}: ${bound} says a head that is no box of whole px`);
      row.head = b.head;
    }
    // KIT 110. The well of a piece (`well`): its four sides [left, top, right, bottom] in px of the piece, as a row of the record
    // says its own (the cut of a chosen tile for the chest's locks holds the large picture's).
    if (b.well !== undefined) {
      if (boundKind !== 'piece' || !Array.isArray(b.well) || b.well.length !== ['left', 'top', 'right', 'bottom'].length || !b.well.every((n) => Number.isInteger(n) && n >= 0)) throw new Error(`${BINDS}: ${bound} says a well that is not four sides of whole px of a piece`);
      row.well = b.well;
    }
    // The word of its window (WINDOW_KEY): one family of the window rule; the row is fetched and decoded in that family alone.
    if (b[WINDOW_KEY] !== undefined) {
      if (!familiesOf(root).includes(b[WINDOW_KEY])) throw new Error(`${BINDS}: ${bound} says the window ${JSON.stringify(b[WINDOW_KEY])}, no family of the window rule (${familiesOf(root).join(', ')})`);
      row[WINDOW_KEY] = b[WINDOW_KEY];
    }
    let bytes;
    if (typeof b.source === 'string' && b.source.startsWith(KIT_FILES)) {
      bytes = recordFile(root, rev, b.source);
      row.source = b.source;
      row.original = `original/${b.source.slice(KIT_FILES.length)}`;
      files.set(row.original, bytes);
    } else if (typeof b.piece === 'string' && typeof b.take === 'string') {
      bytes = readFileSync(join(dir0, b.piece));
      row.original = b.piece;
      row.take = b.take;
      // A piece cut from a picture of the planning record that is no part of the kit (`take_from`, the Defeat
      // art): that picture is taken like every other, byte for byte, to the place `take` names under original/.
      if (typeof b.take_from === 'string') { files.set(b.take, recordFile(root, rev, b.take_from)); row.take_from = b.take_from; }
      // The take is the marked original the shipped file is traced to (tools/marks.mjs, rule 3): its sha256 is held beside the piece's.
      // (Or, of a mirrored piece, the kit's own picture it is the mirror of: a file of this take.)
      row.take_sha256 = sha256(files.get(b.take) ?? readFileSync(join(dir0, b.take)));
    } else throw new Error(`${BINDS}: ${bound} names neither a file of the kit (source) nor a piece and its take`);
    row.size = sizeOf(bytes, row.original);
    // KIT 121. The ends a piece made anew says itself are held to its picture: a plate's caps and run are its width, its face begins inside each cap.
    if (cutAnew && (b.run !== undefined || b.clear_from !== undefined)) {
      const whole = (n) => Number.isInteger(n) && n >= 0;
      if (boundKind !== 'plate' || !whole(b.run) || row.caps[0] + b.run + row.caps[1] !== row.size[0] || !Array.isArray(b.clear_from) || b.clear_from.length !== row.caps.length || !b.clear_from.every((n, i) => whole(n) && n <= row.caps[i])) throw new Error(`${BINDS}: ${bound} says ends of its own that are not its picture's: a plate whose caps and run are its ${row.size[0]} px, and where its face begins inside each cap`);
    }
    row.sha256 = sha256(bytes);
    // KIT 122. What the hand's record says of the picture (HAND_KEY): its bleed and where it stands in each family's painting.
    if (b[HAND_KEY] !== undefined) {
      const at = typeof b[HAND_KEY] === 'string' ? join(dir0, b[HAND_KEY]) : null;
      if (boundKind !== 'piece' || at === null || !existsSync(at) || typeof b.piece !== 'string' || b[WINDOW_KEY] !== undefined) throw new Error(`${BINDS}: ${bound} names a hand's record that is not there, or is no piece of every window`);
      const hand = readJson(at);
      const whole = (n) => Number.isInteger(n) && n >= 0;
      if (hand.sha256 !== row.sha256 || hand.take_sha256 !== row.take_sha256 || !Array.isArray(hand.size) || hand.size[0] !== row.size[0] || hand.size[1] !== row.size[1]) throw new Error(`${BINDS}: ${bound}: the hand's record ${b[HAND_KEY]} is not of this piece and this take (sha256, size): the hand makes his picture and his record together`);
      const bleed = hand.bleed;
      if (bleed === null || typeof bleed !== 'object' || Object.keys(bleed).sort().join() !== [...SIDES].sort().join() || !SIDES.every((k) => whole(bleed[k])) || bleed.left + bleed.right >= row.size[0] || bleed.top + bleed.bottom >= row.size[1]) throw new Error(`${BINDS}: ${bound}: the hand's record says a bleed that is not four sides of whole px inside its picture`);
      row.bleed = Object.fromEntries(SIDES.map((k) => [k, bleed[k]]));
      const families = familiesOf(root), stands = hand.on_painting;
      if (stands === null || typeof stands !== 'object' || Object.keys(stands).sort().join() !== [...families].sort().join()) throw new Error(`${BINDS}: ${bound}: the hand's record says where it stands (on_painting) for other families than those of the window rule (${families.join(', ')})`);
      row.on_painting = {};
      for (const family of families) {
        const says = stands[family], painting = binds[TITLE_ROW(family)];
        if (!ON_PAINTING.every((k) => typeof says[k] === 'number' && says[k] > 0 && says[k] < 1)) throw new Error(`${BINDS}: ${bound}: the hand's record gives the family ${family} a share that is none (${ON_PAINTING.join(', ')}: each over 0 and under 1)`);
        // The painting the shares were read on is the one the kit binds for that family, byte for byte.
        if (typeof painting?.piece !== 'string' || `${SRC}/${painting.piece}` !== says.painting || sha256(readFileSync(join(dir0, painting.piece))) !== says.painting_sha256) throw new Error(`${BINDS}: ${bound}: the hand read where it stands in the family ${family} on ${says.painting}, which is not the painting the kit binds as ${TITLE_ROW(family)} (the painting was made again under the rider: the hand reads his shares anew)`);
        row.on_painting[family] = Object.fromEntries(ON_PAINTING.map((k) => [k, says[k]]));
      }
      row[HAND_KEY] = b[HAND_KEY];
    }
    // KIT 192. What the maker's record says of the picture's bleed (BLEED_KEY): the four sides of it that lie outside the box it is laid in.
    if (b[BLEED_KEY] !== undefined) {
      const at = typeof b[BLEED_KEY] === 'string' ? join(dir0, b[BLEED_KEY]) : null;
      if (boundKind !== 'piece' || at === null || !existsSync(at) || typeof b.piece !== 'string' || b[HAND_KEY] !== undefined) throw new Error(`${BINDS}: ${bound} names a maker's record of its bleed that is not there, or is no piece, or is a hand's (whose own record says its bleed)`);
      row.bleed = bleedSaid(bound, b[BLEED_KEY], readJson(at), row);
      row[BLEED_KEY] = b[BLEED_KEY];
    }
    // KIT 164. What the copy of a painter's record of cuts says of the piece (CUTS_KEY): where it lies in the box of the carried files.
    if (b[CUTS_KEY] !== undefined) {
      const at = typeof b[CUTS_KEY] === 'string' ? join(dir0, b[CUTS_KEY]) : null;
      if (boundKind !== 'piece' || at === null || !existsSync(at) || typeof b.piece !== 'string' || b[WINDOW_KEY] === undefined) throw new Error(`${BINDS}: ${bound} names a record of cuts that is not there, or is no piece of one window`);
      const said = readJson(at), cut = said.cuts?.[bound];
      if (cut === null || typeof cut !== 'object' || cut.sha256 !== row.sha256 || said.take?.sha256 !== row.take_sha256 || !Array.isArray(cut.size) || cut.size[0] !== row.size[0] || cut.size[1] !== row.size[1] || cut.family !== b[WINDOW_KEY]) throw new Error(`${BINDS}: ${bound}: the record of cuts ${b[CUTS_KEY]} is not of this piece, this take and this window (sha256, size, family): the painter makes his cut and his record together, and the kit takes both byte for byte`);
      const box = cut[IN_WORD_BOX];
      if (!Array.isArray(box) || box.length !== ['left', 'top', 'width', 'height'].length || !box.every((n) => typeof n === 'number' && n >= 0) || !(box[2] > 0 && box[3] > 0)) throw new Error(`${BINDS}: ${bound}: the record of cuts says a place (${IN_WORD_BOX}) that is no box: left, top, width, height in the layout's units`);
      row[IN_WORD_BOX] = [...box];
      row[CUTS_KEY] = b[CUTS_KEY];
    }
    rows[bound] = row;
  }
  // The icons the record has no row for and no bind holds: the compose tool's own glyph of that name, by code.
  const iconsBytes = recordFile(root, rev, GLYPHS);
  const icons = JSON.parse(iconsBytes.toString('utf8'));
  for (const a of asks.values()) {
    if (a.what !== 'icon' || rows[a.name] || record[a.name]) continue;
    const row = glyphRow(icons, a.name, sha256(iconsBytes));
    if (row) rows[a.name] = row;
  }
  const face = recordFile(root, rev, FACE.from), licence = recordFile(root, rev, FACE.licence);
  const name = (p) => p.slice(p.lastIndexOf('/') + 1);
  files.set(`fonts/${name(FACE.from)}`, face);
  files.set(`fonts/${name(FACE.licence)}`, licence);
  const kit = {
    note: 'Written by `node pipeline/art/ui_kit.mjs --take`; never by hand. The rows are those of the slicing record as they stand (the machine path of `file` cut to the repo path `source`, the history `made` left out); `original` is the kit\'s file, byte for byte, under this folder.',
    record: { path: RECORD, sha256: sha256(recordBytes) },
    screens: SCREENS,
    fonts: { [FACE.role]: { source: FACE.from, file: `fonts/${name(FACE.from)}`, sha256: sha256(face), licence_source: FACE.licence, licence: `fonts/${name(FACE.licence)}`, licence_sha256: sha256(licence) } },
    ...(Object.keys(awaited).length ? { awaited } : {}),
    // What the kit names and paints no picture of (LIST_FADE, WORDS_TALL).
    rules: { list_fade: LIST_FADE, words_tall: WORDS_TALL },
    rows,
  };
  const dir = join(root, SRC);
  // What the take renews is the kit's files; the tool's files of a take (original/takes/) are no part of the record and stay.
  const kept = keptByTake(root);
  for (const e of existsSync(join(dir, 'original')) ? readdirSync(join(dir, 'original')) : []) if (!kept.includes(e)) rmSync(join(dir, 'original', e), { recursive: true, force: true });
  for (const [path, bytes] of files) { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), bytes); }
  writeFileSync(join(dir, 'kit.json'), json(kit));
  return { rows: Object.keys(rows).length, bound: Object.keys(binds).length, glyphs: Object.values(rows).filter((r) => r.kind === 'glyph').length, files: files.size };
}

/**
 * The hold of every picture of the register's rows (see HOLDS): the file to its word, and the screens that
 * name each file. A file no layout names and no control is built from is of the menus (the lead's ruling of
 * Dec 3, 2026, 12:03 PM MT, on node.open). A file that only screens over a land name, none of a going or
 * standing ride, is `over` (KIT 26).
 * @returns {{ holds: Map<string, string>, askedBy: Map<string, string[]>, faults: string[] }}
 */
export function holdsOf(root, parts) {
  const faults = [];
  const run = readJson(join(root, HALVES.run));
  const menus = readJson(join(root, HALVES.menus));
  const runScreens = new Set(run.screens.map((s) => s.id));
  const menuScreens = new Map(menus.screens.map((s) => [s.id, s]));
  const crosses = (run.cross_references ?? []).map((x) => x.id);
  for (const id of crosses) if (!OVER_A_RUN.some((o) => o.by === id)) faults.push(`${HALVES.run} holds the cross reference ${id}, which no row of OVER_A_RUN stands by: say which screens of the menus half it lets stand in a run`);
  for (const id of RIDE_OVER) if (!runScreens.has(id)) faults.push(`RIDE_OVER names the screen ${id}, which ${HALVES.run} does not hold`);
  const ended = new Set(RIDE_OVER);
  /** screen to its moments that can stand in a run; null, every moment. */
  const over = new Map();
  /** The screens of that list a ride that stands still can show (`in_a_ride`). */
  const inARide = new Set(OVER_A_RUN.filter((o) => o.in_a_ride !== undefined).map((o) => o.screen));
  for (const { screen, moments, by } of OVER_A_RUN) {
    if (by !== undefined && !crosses.includes(by)) faults.push(`OVER_A_RUN names the cross reference ${by}, which ${HALVES.run} does not hold`);
    const s = menuScreens.get(screen);
    if (!s) { faults.push(`OVER_A_RUN names the screen ${screen}, which ${HALVES.menus} does not hold`); continue; }
    for (const m of moments ?? []) if (!(s.moments ?? []).some((x) => x.id === m)) faults.push(`OVER_A_RUN names the moment ${m} of ${screen}, which ${HALVES.menus} does not hold`);
    over.set(screen, moments ?? null);
  }
  const askedBy = new Map();
  /** The files a screen of a going or standing ride names or waits for, and the files a screen over a land does. */
  const inRun = new Set();
  const overLand = new Set();
  /** Where a screen stands: 'ride', a ride that goes or stands still shows it; 'over', it stands over a land when the ride does neither. */
  const standing = (screen) => (runScreens.has(screen) ? (ended.has(screen) ? 'over' : 'ride') : inARide.has(screen) ? 'ride' : 'over');
  /** The names an icon's path may lead with here: the laid parts (a part not laid holds no picture). */
  const ids = new Set(Object.keys(parts));
  const folders = readdirSync(join(root, LAYOUTS), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  /** KIT 107: the composer's table of tall kinds, by screen. */
  const tall = tallKindsOf(root);
  for (const screen of folders) {
    if (!runScreens.has(screen) && !menuScreens.has(screen)) { faults.push(`the layouts' folder ${screen} is a screen of neither half of the data`); continue; }
    const dir = join(root, LAYOUTS, screen);
    const kinds = tall[screen];
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const layout = readJson(join(dir, f));
      // The moment of a layout: its file's name before its shape (the layout's own `shape`).
      const stem = f.slice(0, -'.json'.length);
      const at = typeof layout.shape === 'string' ? stem.lastIndexOf(`_${layout.shape}`) : -1;
      const moment = at > 0 ? stem.slice(0, at) : stem;
      const stands = runScreens.has(screen) || (over.has(screen) && (over.get(screen) === null || over.get(screen).includes(moment)));
      const walk = (e) => {
        // A placeholder that stands for a part (`stoodFor`) holds that part's picture where it stands, as the part will.
        const stood = stoodFor(e, layout.shape) ?? e.part;
        // KIT 120: but the ground of the menu landscape is ASKED and never HELD BY A RIDE. Over a ride no painting is
        // laid and none is loaded: Settings opened from Pause stands on the stopped run (game-plan/rulings/LR508.md
        // (2)(a)), and the save's banner over a ride has the ride under it (game-plan/GAME-PLAN-exact-rules.md l.131,
        // H7). The lead's ruling of Dec 9, 2026, 2:15 PM MT: "so that the holds of a ride do not grow".
        const ground = isLandscape(e);
        // An icon named by a path into the record's part pictures holds that part's picture (iconName), as asksOf reads it.
        // An element that asks a part by its role alone (ROLED) holds the role's part's pictures, every state's.
        const byRole = roledOf(e);
        for (const [name, state] of [[stood, e.state], [typeof e.icon === 'string' ? iconName(e.icon, ids) : undefined, undefined], ...(byRole ? byRole.states.map((st) => [byRole.part, st]) : [])]) {
          if (typeof name !== 'string' || !parts[name]) continue;
          const to = typeof state === 'string' ? parts[name].states?.[state] : undefined;
          const row = to && parts[to] ? parts[to] : parts[name];
          // A frame draws its floor behind it, another row's picture: the floor the element names, else the
          // frame's row's; none behind a hollow frame (`floor: false` on the element) nor a frame of a fixed
          // size (src/ui/kit-register.ts l.659, `floorOf`). The floor is held as its frame is (the third
          // screens agent's fault of Dec 4, 2026, 3:10 PM MT: floor.iron was let go, and Level up draws it).
          const floor = name === stood && row.kind === 'frame' && row.fixed !== true && e.floor !== false ? parts[typeof e.floor === 'string' ? e.floor : row.floor] : undefined;
          // KIT 107: a part the composer lays as its tall kind on this screen (TALL_TABLE; src/ui/strip-words.ts
          // `tallKinds`: the element names the part itself, it has a box, the register holds both rows) is ASKED
          // as the file lays it and HELD as the composer draws it: the tall kind's picture, not the kept one's.
          const tallName = name === e.part && Array.isArray(e.box) && e.box[2] > 0 && e.box[3] > 0 && e.hidden !== true ? kinds?.[typeof state === 'string' ? `${name} ${state}` : name] : undefined;
          if (tallName !== undefined && !parts[tallName]) faults.push(`${TALL_TABLE} names the tall kind ${tallName} on ${screen}, which the register does not hold`);
          // KIT 116: a part the screen's binder lays under another row's name on this moment (LAID_AS) is ASKED as the
          // file lays it and HELD as the binder gives it to the composer: the other row's picture, not the named one's.
          const asName = name === e.part && row === parts[name] ? laidAs(parts, screen, moment, e) : undefined;
          const drawn = asName !== undefined ? parts[asName] : tallName !== undefined && parts[tallName] && row.size?.[1] > 0 ? parts[tallName] : row;
          for (const file of [...picturesOf(row), floor?.file]) {
            if (!file) continue;
            const list = askedBy.get(file) ?? [];
            if (!list.includes(screen)) list.push(screen);
            askedBy.set(file, list);
          }
          if (stands && !(ground && name === stood)) for (const file of [...picturesOf(drawn), floor?.file]) if (file) (standing(screen) === 'ride' ? inRun : overLand).add(file);
        }
        for (const c of e.children ?? []) walk(c);
      };
      for (const e of layout.elements ?? []) walk(e);
    }
  }
  // A picture awaited by a screen whose carried layouts do not name it yet (AWAITED) is held as that screen will hold it.
  for (const [name, row] of Object.entries(parts)) {
    for (const screen of row.awaited_by ?? []) {
      if (!runScreens.has(screen) && !menuScreens.has(screen)) { faults.push(`${name} is awaited by ${screen}, a screen of neither half of the data`); continue; }
      // KIT 107: but a row whose painter no code holds yet (NOT_DRAWN_YET) is not held as its waiters will hold it.
      if (Object.hasOwn(NOT_DRAWN_YET, name)) continue;
      // (And the mask of its well, where it is a track: the two are laid together.)
      for (const file of picturesOf(row)) if (file && (runScreens.has(screen) || (over.has(screen) && over.get(screen) === null))) (standing(screen) === 'ride' ? inRun : overLand).add(file);
    }
  }
  const holds = new Map();
  for (const row of Object.values(parts)) {
    const built = (row.built_into ?? []).length > 0;
    for (const file of picturesOf(row)) {
      if (!file) continue;
      // The stronger word wins a file, in the order of HOLDS.
      const word = built || inRun.has(file) ? HOLDS[0] : overLand.has(file) ? HOLDS[1] : HOLDS[2];
      if (!holds.has(file) || HOLDS.indexOf(word) < HOLDS.indexOf(holds.get(file))) holds.set(file, word);
    }
  }
  return { holds, askedBy, faults };
}

/**
 * The register and the files, in memory, out of assets-src/ui-kit/ and the layouts.
 * @returns {{ register: object, files: Map<string, Uint8Array>, faults: string[], bytes: number, asCut: Map<string, Uint8Array>, floorCuts: Map<string, Uint8Array>, was: Map<string, string> }}
 * `asCut`: the PNG of every picture that ships as its lossless WebP (LOSSLESS), by the file it ships as; `was`: that PNG's name as the kit cuts it, by the same.
 */
export function build(root = ROOT, given = {}) {
  const faults = [];
  const kit = readJson(join(root, SRC, 'kit.json'));
  const codeStates = Object.keys(readJson(join(root, STYLES)).states ?? {}).filter((k) => !k.startsWith('_'));
  // `given.asks` is a test's: the build as if the layouts asked otherwise.
  const asks = given.asks ?? asksOf(root);
  // An awaited name no carried layout names yet is what the record's layout names it as (kit.json, `awaited`).
  for (const name of Object.keys(AWAITED)) { const a = asks.get(name); if (a.screens.length === 0 && kit.awaited?.[name]?.as) a.what = kit.awaited[name].as; }
  const files = new Map();
  const originals = {};
  const parts = {};
  const byCode = {};
  const lacking = [];
  const lack = (a, why) => lacking.push({ name: a.name, what: a.what, ...(a.states.length ? { states: a.states } : {}), screens: a.screens, why });
  const wells = existsSync(join(root, SRC, WELLS)) ? readJson(join(root, SRC, WELLS)).rows ?? {} : {};
  const bands = existsSync(join(root, SRC, BANDS)) ? readJson(join(root, SRC, BANDS)).rows ?? {} : {};
  const floors = existsSync(join(root, SRC, FLOORS)) ? readJson(join(root, SRC, FLOORS)).rows ?? {} : {};
  // The pictures baked narrower (SIDE_MOST), by their original. `given.narrow` is a test's: the build with other rows, or none.
  const narrow = given.narrow ?? (existsSync(join(root, SRC, NARROW)) ? readJson(join(root, SRC, NARROW)).rows ?? {} : {});
  /** The narrowed file of a row's original, held to its index and to the original; null where the row is not narrowed. */
  const narrowOf = (name) => {
    const row = kit.rows[name];
    const n = narrow[row.original];
    if (!n) return null;
    const again = `run ${SRC}/narrow/make.py`;
    const from = `${SRC}/${n.file}`;
    if (n.of_sha256 !== row.sha256 || n.from?.[0] !== row.size?.[0] || n.from?.[1] !== row.size?.[1] || row.turned === true) { faults.push(`${name}: ${from} was made of another picture than the record's (${SRC}/${NARROW}: ${again})`); return null; }
    if (!existsSync(join(root, from))) { faults.push(`${name}: its narrowed picture ${from} is not there (${again})`); return null; }
    const bytes = readFileSync(join(root, from));
    if (sha256(bytes) !== n.sha256) faults.push(`${name}: ${from} is not the file ${SRC}/${NARROW} holds (sha256)`);
    const size = sizeOf(bytes, from);
    if (size[0] !== n.from[0] - n.by || size[1] !== n.from[1] || size[0] !== n.size?.[0]) faults.push(`${name}: ${from} is ${size.join(' x ')}, and ${SRC}/${NARROW} says ${n.from.join(' x ')} narrowed by ${n.by} px`);
    const ends = Array.isArray(row.caps) ? row.caps : row.slice ? [row.slice.left, row.slice.right] : null;
    if (!ends || ends[0] > n.ends?.[0] || ends[1] > n.ends?.[1]) faults.push(`${name}: its ends are not inside what ${from} keeps pixel for pixel (${again})`);
    return { n, bytes, size, from };
  };
  /** The size of a row's picture before any trim: the record's, or the narrowed file's. */
  const sizeIn = (name) => { const row = kit.rows[name]; const n = narrow[row.original]; return n && row.turned !== true ? [row.size[0] - n.by, row.size[1]] : own(row); };
  // The pictures made smaller (TRIM), by the file they ship as. `given.trim` is a test's and the measure's: the build with other rows, or none.
  const words = given.words ?? wordsOf(root);
  const faces = given.faces ?? facesOf(root);
  const insets = given.insets ?? insetsOf(root);
  const trim = given.trim ?? (existsSync(join(root, SRC, TRIM)) ? readJson(join(root, SRC, TRIM)).rows ?? {} : {});
  /** Where the bytes of each shipped picture come from, before any trim: the path under the tree (read by pipeline/art/ui_kit.trim.mjs). */
  const sources = new Map();
  /** The file a row's picture ships as (the first name of the rows the record gives one original). */
  const shipsAs = (name) => { const row = kit.rows[name]; return `kit/${shippedName(ownerOf.get(row.original) ?? name)}${row.original.slice(row.original.lastIndexOf('.')).toLowerCase()}`; };
  // The pictures painted again larger (REDRAWN), by the file they ship as. `given.redrawn` is a test's and the measure's.
  const redrawn = given.redrawn ?? (existsSync(join(root, SRC, REDRAWN)) ? readJson(join(root, SRC, REDRAWN)).rows ?? {} : {});
  /** The size of a row's picture as its file lies in the game: the trimmed or the redrawn file's, else as before any trim. */
  const sizeOut = (name) => trim[shipsAs(name)]?.size ?? redrawn[shipsAs(name)]?.size ?? sizeIn(name);
  // The rims (RIMS), by their track. `given.rims` is the rims' own script's and a test's: the build with other rows, or none.
  // A build that is given other pictures than the kit ships (`narrow`, `trim`, `redrawn`: a measure's, a test's) is one
  // with no rims: a rim is made of the track as the kit ships it, and of no other.
  const asShipped = given.narrow === undefined && given.trim === undefined && given.redrawn === undefined;
  const ownRims = given.rims === undefined && asShipped;
  const rimsIndex = ownRims && existsSync(join(root, SRC, RIMS)) ? readJson(join(root, SRC, RIMS)) : {};
  const rims = given.rims ?? rimsIndex.rows ?? {};
  const rimless = rimsIndex.none ?? {};
  /** The shipped pictures of the rims: path to the track's name, the word and the picture's size. */
  const rimFiles = new Map();
  /** The two pictures of a track's rim, shipped beside it and held to the track and the shape they were made of; null where the track has none. */
  const rimOf = (name, file, mask) => {
    const r = rims[name];
    const again = `run ${SRC}/rims/make.py`;
    if (!r) {
      if (ownRims && typeof rimless[name] !== 'string') faults.push(`${name}: a track with the shape of a well, and ${SRC}/${RIMS} holds neither its rim nor why it has none (${again})`);
      return null;
    }
    if (r.of !== file || r.of_sha256 !== sha256(files.get(file)) || r.mask !== mask || r.mask_sha256 !== sha256(files.get(mask))) { faults.push(`${name}: its rim was made of another picture or another shape than the kit ships now (${SRC}/${RIMS}: ${again})`); return null; }
    if (!(Number.isInteger(r.under) && r.under > 0)) { faults.push(`${name}: ${SRC}/${RIMS} gives no room under its rim (${again})`); return null; }
    const [w, h] = sizeOf(files.get(file), file);
    const out = { under: r.under };
    for (const [word, key, pathOf] of RIM_FILES) {
      const from = `${SRC}/${r[key]?.file}`;
      if (!r[key] || !existsSync(join(root, from))) { faults.push(`${name}: the picture ${from} is not there (${again})`); return null; }
      const bytes = readFileSync(join(root, from));
      if (sha256(bytes) !== r[key].sha256) faults.push(`${name}: ${from} is not the file ${SRC}/${RIMS} holds (sha256)`);
      const size = sizeOf(bytes, from);
      // The rim is the track's size; the shape is narrower along the run and as tall as the track across it.
      const fits = key === 'shape' ? (r.turned === true ? size[0] === w && size[1] <= h : size[1] === h && size[0] <= w) : size[0] === w && size[1] === h;
      if (!fits) faults.push(`${name}: ${from} is ${size.join(' x ')}, its track ${w} x ${h}`);
      const path = pathOf(name);
      files.set(path, bytes);
      rimFiles.set(path, { track: name, word, size });
      out[word] = path;
    }
    return out;
  };
  /** The redrawn bytes of a shipped file, held to its index, to the record's file it stands for and to its take; null where the file is not redrawn. */
  const redrawnOf = (out, from, bytes) => {
    const r = redrawn[out];
    if (!r) return null;
    const again = `run pipeline/art/ui_kit.trim.mjs and ${SRC}/redrawn/make.py`;
    const made = `${SRC}/${r.file}`;
    const was = sizeOf(bytes, from);
    if (trim[out]) faults.push(`${out}: both ${SRC}/${TRIM} and ${SRC}/${REDRAWN} hold it: a picture is trimmed or painted again, not both`);
    if (r.of !== from || r.of_sha256 !== sha256(bytes) || r.from?.[0] !== was[0] || r.from?.[1] !== was[1]) { faults.push(`${out}: ${made} was painted for another picture than ${from} as it stands (${SRC}/${REDRAWN}: ${again})`); return null; }
    if (!existsSync(join(root, made))) { faults.push(`${out}: its redrawn picture ${made} is not there (${again})`); return null; }
    // (A row made again larger by code has no take: it says `by_code`, and is traced to the record's file alone.)
    if ((typeof r.take === 'string') === (typeof r.by_code === 'string')) faults.push(`${out}: ${SRC}/${REDRAWN} holds a take of it and that it was made by code, or neither: one of the two (${again})`);
    if (typeof r.take === 'string') {
      const takePath = join(root, SRC, r.take);
      if (!existsSync(takePath)) faults.push(`${out}: its take ${SRC}/${r.take} is not there`);
      else if (sha256(readFileSync(takePath)) !== r.take_sha256) faults.push(`${out}: ${SRC}/${r.take} is not the file ${SRC}/${REDRAWN} holds (sha256)`);
    }
    const got = readFileSync(join(root, made));
    if (sha256(got) !== r.sha256) faults.push(`${out}: ${made} is not the file ${SRC}/${REDRAWN} holds (sha256)`);
    const size = sizeOf(got, made);
    // (KIT 165: a long plate painted again with a short run, `short`, is higher than the record's and may be less wide: its run is the plan's few px.)
    if (size[0] !== r.size?.[0] || size[1] !== r.size?.[1] || (r.short === undefined && size[0] < was[0]) || size[1] < was[1]) faults.push(`${out}: ${made} is ${size.join(' x ')}, and ${SRC}/${REDRAWN} says ${r.size?.join(' x ')} for a picture of ${was.join(' x ')}`);
    return got;
  };
  /** The trimmed bytes of a shipped file, held to its index and to the bytes it was made of; null where the file is not trimmed. */
  const trimmedOf = (out, from, bytes) => {
    const t = trim[out];
    if (!t) { sources.set(out, from); return null; }
    sources.set(out, from);
    const again = `run pipeline/art/ui_kit.trim.mjs and ${SRC}/trim/make.py`;
    const made = `${SRC}/${t.file}`;
    const was = sizeOf(bytes, from);
    if (t.of !== from || t.of_sha256 !== sha256(bytes) || t.from?.[0] !== was[0] || t.from?.[1] !== was[1]) { faults.push(`${out}: ${made} was made of another picture than ${from} as it stands (${SRC}/${TRIM}: ${again})`); return null; }
    if (!existsSync(join(root, made))) { faults.push(`${out}: its trimmed picture ${made} is not there (${again})`); return null; }
    const got = readFileSync(join(root, made));
    if (sha256(got) !== t.sha256) faults.push(`${out}: ${made} is not the file ${SRC}/${TRIM} holds (sha256)`);
    const size = sizeOf(got, made);
    if (size[0] !== t.size?.[0] || size[1] !== t.size?.[1] || size[0] > was[0] || size[1] > was[1]) faults.push(`${out}: ${made} is ${size.join(' x ')}, and ${SRC}/${TRIM} says ${t.size?.join(' x ')} made of ${was.join(' x ')}`);
    return got;
  };
  /** How far in a frame's floor begins: its row of the floors' index, held to the picture, the scale and the record's number it was read with; nothing for a frame with no floor of its own. */
  const floorIn = (name) => {
    const row = kit.rows[name];
    if (row === undefined || (row.floor === undefined && row.floor_fill === undefined) || row.floor_inset_pt === undefined) return {};
    const f = floors[name];
    const again = `run ${SRC}/floors/make.py`;
    if (!f) { faults.push(`${name}: a frame with a floor and no row in ${SRC}/${FLOORS} (${again})`); return {}; }
    if (f.of !== row.original || f.of_sha256 !== row.sha256) faults.push(`${name}: its floor was read on another picture than the frame's (${SRC}/${FLOORS}: ${again})`);
    if (f.slice_pt !== row.slice_pt || f.top !== row.slice.top || f.record_pt !== row.floor_inset_pt) faults.push(`${name}: its floor was read on another scale or with another inset of the record than the frame's (${SRC}/${FLOORS}: ${again})`);
    if (typeof f.floor_inset_pt !== 'number' || !(f.floor_inset_pt >= 0)) { faults.push(`${name}: its row of ${SRC}/${FLOORS} holds no number (${again})`); return {}; }
    return { floor_inset_pt: f.floor_inset_pt };
  };
  /** The band of a frame: its row of the bands' index, held to the picture and the scale it was read on. */
  const bandOf = (name) => {
    const b = bands[name];
    const row = kit.rows[name];
    const again = `run ${SRC}/bands/make.py`;
    if (!b) { faults.push(`${name}: a frame with no row in ${SRC}/${BANDS} (${again})`); return null; }
    if (b.of !== row.original || b.of_sha256 !== row.sha256) faults.push(`${name}: its band was read on another picture than the frame's (${SRC}/${BANDS}: ${again})`);
    if (b.slice_pt !== row.slice_pt || b.top !== row.slice.top) faults.push(`${name}: its band was laid on another scale than the frame's slice_pt over its top slice (${SRC}/${BANDS}: ${again})`);
    const four = (v) => Array.isArray(v) && v.length === 4 && v.every((n) => typeof n === 'number' && n > 0);
    if (b.from === 'none') {
      if (b.band_pt !== null || b.px !== null) { faults.push(`${name}: its row of ${SRC}/${BANDS} names no band and holds one (${again})`); return null; }
      return {};
    }
    if (b.from !== 'picture' && b.from !== 'record') { faults.push(`${name}: its row of ${SRC}/${BANDS} says its band is from ${JSON.stringify(b.from)}, which is neither the picture nor the record (${again})`); return null; }
    if (!four(b.band_pt) || (b.from === 'picture') !== four(b.px)) { faults.push(`${name}: its row of ${SRC}/${BANDS} holds no four numbers (${again})`); return null; }
    return { band_pt: b.band_pt, ...(b.px ? { band_px: b.px } : {}), band_from: b.from };
  };
  /** The first name, by the alphabet, of the rows the record gives one original (rows made from a take have their own). */
  const ownerOf = new Map();
  // (A name offered ahead of its layouts, OFFERED, after every other: an offered row never renames a file the kit ships.)
  const offeredAhead = (name) => Number(Object.hasOwn(OFFERED, name) || Object.hasOwn(PLACED, name));
  const recordFirst = (a, b) => (offeredAhead(a) - offeredAhead(b)) || (a < b ? -1 : a > b ? 1 : 0);
  for (const name of Object.keys(kit.rows).sort(recordFirst)) { const r = kit.rows[name]; if (typeof r.original === 'string' && !r.take && !ownerOf.has(r.original)) ownerOf.set(r.original, name); }
  /** The shipped masks: path to the track's name. */
  const wellFiles = new Map();

  /** The mask of a track's well: shipped once, held to its index and to the track's picture it was read on. */
  const wellOf = (name) => {
    const w = wells[name];
    const row = kit.rows[name];
    if (!w) return null;
    // A track painted again larger lays the mask read on its made picture (assets-src/ui-kit/redrawn/make.py), by the same measure.
    const r = redrawn[shipsAs(name)];
    if (r) {
      const out = WELL_FILE(name);
      const m = r.mask;
      const from = `${SRC}/${m?.file}`;
      if (!m || !existsSync(join(root, from))) { faults.push(`${name}: its track is painted again, and the mask of its well is not read on the made picture (run ${SRC}/redrawn/make.py)`); return null; }
      const bytes = readFileSync(join(root, from));
      if (sha256(bytes) !== m.sha256) faults.push(`${name}: ${from} is not the file ${SRC}/${REDRAWN} holds (sha256)`);
      const size = sizeOf(bytes, from);
      if (size[0] !== r.size[0] || size[1] !== r.size[1]) faults.push(`${name}: ${from} is ${size.join(' x ')}, its redrawn track ${r.size.join(' x ')}`);
      if (narrow[row.original] || row.turned === true) faults.push(`${name}: ${SRC}/${REDRAWN} holds a track that is narrowed or turned: not painted again by the kit`);
      files.set(out, bytes);
      wellFiles.set(out, name);
      return { file: out, well: m.well, record: m.well, redrawn: true };
    }
    const from = `${SRC}/${w.file}`;
    const out = WELL_FILE(name);
    if (!existsSync(join(root, from))) { faults.push(`${name}: the picture of its well ${from} is not there (run ${SRC}/wells/make.py)`); return null; }
    const bytes = readFileSync(join(root, from));
    if (sha256(bytes) !== w.sha256) faults.push(`${name}: ${from} is not the file ${SRC}/${WELLS} holds (sha256)`);
    if (w.of !== row.original || w.of_sha256 !== row.sha256) faults.push(`${name}: ${from} was read on another picture than the track's (${SRC}/${WELLS}: run ${SRC}/wells/make.py)`);
    if (JSON.stringify(w.record_well) !== JSON.stringify(row.well)) faults.push(`${name}: ${SRC}/${WELLS} holds another well of the record than kit.json (run ${SRC}/wells/make.py)`);
    const size = sizeOf(bytes, from);
    const said = own(row);
    if (size[0] !== said[0] || size[1] !== said[1]) faults.push(`${name}: ${from} is ${size.join(' x ')}, its track ${said.join(' x ')}`);
    // A track baked narrower lays its mask cut by the same px (assets-src/ui-kit/narrow/make.py).
    const cut = narrow[row.original]?.masks?.[name];
    let ships = bytes;
    if (narrow[row.original]) {
      const cutFrom = `${SRC}/${cut?.file}`;
      if (!cut || cut.of !== w.file || cut.of_sha256 !== w.sha256 || !existsSync(join(root, cutFrom))) faults.push(`${name}: its track is narrowed, and the mask of its well is not cut with it (run ${SRC}/narrow/make.py)`);
      else {
        ships = readFileSync(join(root, cutFrom));
        if (sha256(ships) !== cut.sha256) faults.push(`${name}: ${cutFrom} is not the file ${SRC}/${NARROW} holds (sha256)`);
        const [cw, ch] = sizeOf(ships, cutFrom);
        const [tw, th] = sizeIn(name);
        if (cw !== tw || ch !== th) faults.push(`${name}: ${cutFrom} is ${cw} x ${ch}, its narrowed track ${tw} x ${th}`);
      }
    }
    files.set(out, ships);
    wellFiles.set(out, name);
    // A track with a well's mask is not trimmed, nor its mask (pipeline/art/ui_kit.trim.mjs, `MASKED`).
    if (trim[out] || trim[shipsAs(name)]) faults.push(`${name}: ${SRC}/${TRIM} trims a track with a well's mask, or the mask: neither is trimmed by the kit`);
    return { file: out, well: w.well, record: w.record_well };
  };

  /** The picture of a row: copied once, its header's size held to the record's. */
  const picture = (name) => {
    const row = kit.rows[name];
    const from = `${SRC}/${row.original}`;
    // Two rows the record gives one and the same original are one picture: it ships once, under the first of
    // their names, and the other row says `copy_of` (the lead's ruling of Dec 3, 2026, 12:03 PM MT; a picture
    // shipped twice is held twice). Each row keeps its own kind and numbers.
    const owner = ownerOf.get(row.original) ?? name;
    const out = `kit/${shippedName(owner)}${row.original.slice(row.original.lastIndexOf('.')).toLowerCase()}`;
    if (!files.has(out)) {
      const path = join(root, from);
      if (!existsSync(path)) { faults.push(`${name}: its original ${from} is not there (run --take)`); return null; }
      const bytes = readFileSync(path);
      if (sha256(bytes) !== row.sha256) faults.push(`${name}: ${from} is not the file kit.json holds (sha256)`);
      const size = sizeOf(bytes, from);
      const said = own(row);
      if (size[0] !== said[0] || size[1] !== said[1]) faults.push(`${name}: ${from} is ${size.join(' x ')}, the record says ${said.join(' x ')}${row.turned ? ' (its size, turned back)' : ''}`);
      // A picture baked narrower ships in its original's place; the original stays what it is traced to.
      const narrowed = narrowOf(name);
      // A picture made smaller (TRIM) ships in the place of the file it was made of: the original, or the narrowed file.
      if (trim[out] && row.turned === true) faults.push(`${name}: ${SRC}/${TRIM} trims a picture the record marks turned: not trimmed by the kit`);
      const trimmed = trimmedOf(out, narrowed?.from ?? from, narrowed?.bytes ?? bytes);
      // A picture painted again larger (REDRAWN) ships in the place of the record's file.
      if (redrawn[out] && (row.turned === true || narrowed || row.take)) faults.push(`${name}: ${SRC}/${REDRAWN} holds a picture that is turned, narrowed or itself made of a take: not painted again by the kit`);
      files.set(out, redrawnOf(out, from, bytes) ?? trimmed ?? narrowed?.bytes ?? bytes);
      if (row.take) {
        // A piece made from a kept take: the original is the tool's file as it came, not the piece.
        const takePath = join(root, SRC, row.take);
        if (!existsSync(takePath)) faults.push(`${name}: its take ${takeAt(row.take)} is not there`);
        else if (sha256(readFileSync(takePath)) !== row.take_sha256) faults.push(`${name}: ${takeAt(row.take)} is not the file kit.json holds (sha256)`);
        originals[takeAt(row.take)] = row.take_sha256;
      } else originals[from] = row.sha256;
    }
    // (A redrawn picture is traced to its take, the tool's file as it came; the record's file stays held beside it.)
    const again = redrawn[out];
    // (One made again larger by code has no take: it is traced to the record's file, as it was.)
    if (again?.take && !row.take) originals[`${SRC}/${again.take}`] = again.take_sha256;
    return { file: out, from: row.take ? takeAt(row.take) : again?.take ? `${SRC}/${again.take}` : from, ...(owner !== name ? { owner } : {}) };
  };

  /** The register's row of a row of the record that has a picture; null (with the reason) where it cannot be laid. */
  const rowOf = (name) => {
    const row = kit.rows[name];
    const kind = KIND[row.kind];
    if (!kind) return { why: `the record's kind "${row.kind}" is none the painter lays` };
    if (kind === 'frame' && !(row.slice && row.slice_pt > 0)) return { why: 'a frame with no slice or no slice_pt in the record' };
    if (kind === 'plate' && !Array.isArray(row.caps)) return { why: 'a plate with no caps in the record' };
    const pic = picture(name);
    if (!pic) return { why: 'its original is not there' };
    // `size` and `frame` are the picture's own, as the file lies. A row the record marks `turned` is a picture
    // painted upright that the record measured lying down: its `size` there is after a quarter turn, and its
    // caps lie along the picture's height (the first at the top, the second at the bottom). The register says
    // `turned` and gives the file's own box; the painter lays it (kit/REQUESTS.md R61).
    const [w, h] = sizeOut(name);
    const out = { file: pic.file, size: [w, h], frame: { x: 0, y: 0, w, h }, kind };
    if (kind === 'frame') out.slice = row.slice;
    if (kind === 'plate') out.caps = row.caps;
    for (const k of CARRIED) if (row[k] !== undefined) out[k] = row[k];
    if (row[REPEAT_KEY] !== undefined) out[REPEAT_KEY] = row[REPEAT_KEY]; // KIT 128, see REPEAT_KEY
    // `seat` is ONE kind in the register, the painter's (a bind's, its words by `seatOf`). The record's own
    // `seat` of a plate (four numbers of its drawing: button.gold, button.iron, button.warn) is no word of the
    // register: carried beside the painter's it read as an ill-made seat and the painter's reader dropped the row
    // (the painter's side, Dec 5, 2026, 9:42 AM MT: every iron and gold plate drawn flat on his branch).
    if (typeof row.bound === 'string' && row.seat !== undefined) out.seat = row.seat;
    // The rooms of the words laid on a plate (`wordsOf`): px of the picture as the record cuts it, so of a picture
    // the kit makes no smaller, no narrower and paints no larger.
    const said = words[name];
    if (said) {
      if (narrow[row.original] || trim[pic.file] || redrawn[pic.file] || row.turned === true) faults.push(`${name}: ${SRC}/${WORDS} gives it words, px of its picture, and the kit trims, narrows, paints again or turns that picture`);
      if (said.taller !== undefined && !kit.rows[said.taller]) faults.push(`${name}: ${SRC}/${WORDS} names its taller plate ${said.taller}, and the kit holds no row of it (bind it in ${SRC}/${BINDS} and run --take)`);
      // T51: the screens' reader as it landed on main 06f459f6 (src/ui/kit-register.ts `isPlateWords`) takes `words`
      // only with a kind word's room, and says a fault of the row where there is none. A plate with a name alone
      // (KIT 53: plate.boss_name.tall) lays its rooms under NAME_WORDS, which that reader does not read: the row is
      // whole to him, and the rooms wait for the rule that lays a boss's name on two lines.
      out[said.kind === undefined ? NAME_WORDS : 'words'] = said;
    }
    // The painted face (`facesOf`): px of the picture as the kit ships it, measured on that file.
    const face = faces[name];
    if (face && asShipped) {
      if (face.file !== pic.file || face.size[0] !== w || face.size[1] !== h) faults.push(`${name}: ${SRC}/${FACES} measured its face on ${face.file} of ${face.size.join(' x ')}, and the kit ships ${pic.file} of ${w} x ${h} (run python3 ${SRC}/faces/make.py)`);
      out.face = face.face;
      if (face.air !== undefined) out.face_air = face.air;
      if (face.band !== undefined) out.band = face.band;
      if (face.point !== undefined) out.face_point = face.point;
    }
    // The flat face up and down (`insetsOf`): px of the picture as the kit ships it, measured on that file.
    const inset = insets[name];
    if (inset && asShipped) {
      if (inset.file !== pic.file || inset.size[0] !== w || inset.size[1] !== h) faults.push(`${name}: ${SRC}/${INSETS} measured its inset on ${inset.file} of ${inset.size.join(' x ')}, and the kit ships ${pic.file} of ${w} x ${h} (run python3 ${SRC}/faces/inset.py)`);
      out.face_inset = inset.inset;
    }
    // The height of the plate where it holds a word, in its word's size (WORDS_TALL): a rule of the composer.
    if (WORDS_TALL.rows[name] !== undefined) out.words_tall = WORDS_TALL.rows[name];
    // The kit's own caps (OWN_CAPS): the right cap as short as the left, the run what they leave; the record's said beside them.
    if (kind === 'plate' && OWN_CAPS.includes(name)) {
      const cap = Math.min(...row.caps);
      out.caps_record = row.caps;
      out.caps = [cap, cap];
      out.caps_says = OWN_CAPS_SAYS;
      if (typeof out.run === 'number') out.run += row.caps[0] + row.caps[1] - cap - cap;
    }
    // A row whose picture is baked narrower says so, and by how much; its run is shorter by the same px.
    const n = narrow[row.original];
    if (n && row.turned !== true) {
      out.narrowed = { from: own(row), by: n.by, original: `${SRC}/${row.original}`, says: `narrowed by ${n.by} px of ${n.from[0]} to ${n.from[0] - n.by}: ${NARROWED_SAYS}` };
      if (Array.isArray(out.run)) out.run = [out.run[0] - n.by, ...out.run.slice(1)];
      else if (typeof out.run === 'number') out.run -= n.by;
    }
    if (kind === 'frame') Object.assign(out, bandOf(name) ?? {});
    if (kind === 'frame') Object.assign(out, floorIn(name));
    if (row.kind !== kind) out.kit_kind = row.kind;
    const mask = wellOf(name);
    if (mask) {
      out.well = mask.well;
      if (JSON.stringify(mask.well) !== JSON.stringify(mask.record)) out.well_record = mask.record;
      out.well_mask = mask.file;
      // The rim and the narrow shape (RIMS) ride beside the two; nothing of the screens reads them yet.
      const rim = rimOf(name, pic.file, mask.file);
      if (rim) for (const [word] of RIM_FILES) out[word] = rim[word];
      if (rim) out.under = rim.under;
      // Once the painter's side has swapped (MASK_BESIDE_RIM), the shape of today leaves a row that has a rim.
      if (rim && !(given.maskBeside ?? MASK_BESIDE_RIM)) { delete out.well_mask; files.delete(mask.file); wellFiles.delete(mask.file); }
    }
    // A row whose picture is made smaller (TRIM) gives every px of its picture in the made file's px, and says
    // what it was. (The numbers in pt, `slice_pt` and `band_pt`, are of the drawing and do not move.)
    const t = trim[pic.file];
    if (t && row.turned !== true) {
      const mine = t.rows?.[name];
      if (!mine) faults.push(`${name}: its picture is trimmed, and ${SRC}/${TRIM} holds no numbers of this row (run pipeline/art/ui_kit.trim.mjs and ${SRC}/trim/make.py)`);
      else {
        const before = {};
        for (const k of TRIM_PX) {
          if (out[k] === undefined || typeof out[k] === 'string') continue;
          if (mine[k] === undefined) { faults.push(`${name}: its picture is trimmed, and ${SRC}/${TRIM} holds no ${k} of this row (run pipeline/art/ui_kit.trim.mjs and ${SRC}/trim/make.py)`); continue; }
          before[k] = out[k];
          out[k] = mine[k];
        }
        // (A picture shipped with a short run, pipeline/art/ui_kit.trim.mjs `SHORT`: the row says how many px its run holds.)
        out.trimmed = { from: t.from, of: t.of, scale: t.scale, widest: t.widest, ...(t.short !== undefined ? { short: t.short } : {}), before, says: `made of ${t.from.join(' x ')} px at ${t.size.join(' x ')}: ${t.short !== undefined ? SHORT_SAYS(t.short) : TRIMMED_SAYS}` };
      }
    }
    // A row whose picture is painted again larger (REDRAWN): every px of its picture in the made file's px, the
    // take it is traced to, and what the record's row held.
    const again = redrawn[pic.file];
    if (again && row.turned !== true) {
      const mine = again.rows?.[name];
      if (!mine) faults.push(`${name}: its picture is painted again, and ${SRC}/${REDRAWN} holds no numbers of this row (run pipeline/art/ui_kit.trim.mjs and ${SRC}/redrawn/make.py)`);
      else {
        const before = {};
        for (const k of TRIM_PX) {
          if (out[k] === undefined || typeof out[k] === 'string') continue;
          // (The well is the mask's own, read on the made picture: set above; the record's stands under `before`.)
          if (k === 'well' && mask?.redrawn) { before[k] = row.well; continue; }
          if (mine[k] === undefined) { faults.push(`${name}: its picture is painted again, and ${SRC}/${REDRAWN} holds no ${k} of this row (run pipeline/art/ui_kit.trim.mjs and ${SRC}/redrawn/make.py)`); continue; }
          before[k] = out[k];
          out[k] = mine[k];
        }
        before.status = out.status;
        out.status = REDRAWN_STATUS;
        if (again.take) out.take = again.take;
        out.redrawn = { from: again.from, of: again.of, of_sha256: again.of_sha256, scale: again.scale, widest: again.widest, before, ...(again.short !== undefined ? { short: again.short } : {}), says: again.take ? `painted for ${again.from.join(' x ')} px at ${again.size.join(' x ')}${again.short !== undefined ? REDRAWN_SHORT_SAYS(again.short) : ''}: ${REDRAWN_SAYS}` : `${again.from.join(' x ')} px made ${again.size.join(' x ')}: ${BY_CODE_SAYS}` };
      }
    }
    // A row whose file the record holds outside the kit's parts (references/kit/parts/): a draft's or a proof's
    // file, not a part's. The row says so by the record's path, so that Brandon's list can name it (the lead's
    // word of Dec 3, 2026, 9:15 AM MT).
    if (typeof row.source === 'string' && !row.source.startsWith(KIT_FILES)) out.not_a_part = row.source;
    out.from = pic.from;
    if (pic.owner) out.copy_of = pic.owner;
    return { row: out };
  };

  const lay = (name) => {
    if (parts[name] || byCode[name]) return true;
    const row = kit.rows[name];
    if (!row) return false;
    // A row by code: the record's numbers. Where the record calls the row a proposal the row keeps the record's
    // words (`proposal`) and the record's own word of how far it is judged (`status`).
    // A row the lead keeps by code (KEPT_BY_CODE) says so: the kept word, his ruling, and the record's word before it.
    if (BY_CODE.includes(row.kind)) {
      const { status, by_code: _b, ...rest } = row;
      const kept = keptBy(name);
      if (kept) byCode[name] = { ...rest, status: kept.status, ruled: kept.ruled, record_status: status };
      else byCode[name] = typeof rest.proposal === 'string' ? { ...rest, status } : rest;
      return true;
    }
    if (typeof row.copy_of === 'string') {
      // The same picture in another colour: one file, the colour given by the code (`ink`).
      const base = kit.rows[row.copy_of];
      if (!base?.original) return false;
      const made = rowOf(row.copy_of);
      if (!made.row) return false;
      parts[name] = { ...made.row, copy_of: row.copy_of, ...(row.ink !== undefined ? { ink: true, ink_colour: row.ink } : {}) };
      return true;
    }
    if (!row.original) return false;
    const made = rowOf(name);
    if (!made.row) { faults.push(`${name}: ${made.why}`); return false; }
    parts[name] = made.row;
    if (typeof row.floor === 'string' && !lay(row.floor)) faults.push(`${name}: its floor ${row.floor} has no picture`);
    return true;
  };

  for (const a of asks.values()) {
    const row = kit.rows[a.name];
    if (!row) { lack(a, 'the slicing record holds no row of this name'); continue; }
    if (row.states) {
      // A row of states has no picture of its own: it shows its default state's, and names the others.
      // A state that leaves the pack (LEAVES) is not laid; where it was the default the row shows the state named for it.
      const left = {};
      let shows = row.default_state;
      for (const l of LEAVES.filter((one) => one.part === a.name)) {
        const asked = a.states.includes(l.state) ? `its state ${l.state}` : a.bare && row.default_state === l.state ? `it with no state, which shows ${l.state}` : null;
        if (asked !== null) { faults.push(`${a.name}: a carried layout asks ${asked} (${a.screens.join(', ')}), and LEAVES names that state as leaving the pack: the row goes out of LEAVES, or the layout names another state`); continue; }
        if (!row.states[l.state] || !row.states[l.shows]) { faults.push(`LEAVES names ${a.name} with ${l.state} and ${l.shows}: not both are states of the record's row`); continue; }
        left[l.state] = row.states[l.state];
        if (shows === l.state) shows = l.shows;
      }
      const states = {};
      for (const [state, to] of Object.entries(row.states)) if (!Object.hasOwn(left, state) && lay(to)) states[state] = to;
      const first = parts[row.states[shows]];
      const missing = a.states.filter((s) => !states[s] && !codeStates.includes(s));
      if (!first || missing.length) { lack({ ...a, states: missing.length ? missing : a.states }, !first ? `its default state "${shows}" has no picture` : 'the record holds no picture of these states'); if (!first) continue; }
      parts[a.name] = { ...first, states: sorted(states), default_state: shows, ...(Object.keys(left).length ? { left_out: sorted(left) } : {}) };
      continue;
    }
    if (!lay(a.name)) { lack(a, row.placeholder ? 'the record holds only a placeholder the compose tool drew by code, no piece of the kit' : row.copy_of ? `the piece it is a copy of, ${row.copy_of}, has no picture` : 'the record names no file of the kit for it'); continue; }
    // A state the layouts ask that is neither a picture nor a state the kit makes by code.
    const odd = a.states.filter((s) => !codeStates.includes(s));
    if (odd.length) lack({ ...a, states: odd }, 'a state that is neither a picture of the record nor a state the styles make by code (src/data/ui/styles.json, states)');
  }

  // The face.
  const fonts = {};
  const licences = new Map();
  for (const [role, f] of Object.entries(kit.fonts ?? {})) {
    const path = join(root, SRC, f.file), lic = join(root, SRC, f.licence);
    if (!existsSync(path) || !existsSync(lic)) { faults.push(`the face ${f.file} or its licence is not there (run --take)`); continue; }
    const bytes = readFileSync(path), text = readFileSync(lic);
    if (sha256(bytes) !== f.sha256 || sha256(text) !== f.licence_sha256) faults.push(`the face ${f.file} or its licence is not the file kit.json holds (sha256)`);
    const { family, weights } = faceOf(bytes);
    if (!family) { faults.push(`the face ${f.file} names no family`); continue; }
    // The licence's text ships beside the face, under a licence's own name (the lead's ruling of Dec 3, 2026,
    // 5:09 AM MT, by game-plan/STORES.md l.180: "Licence files stand beside the fonts"; the name is one that
    // src/app/doorways/rights.mjs `LICENCE_NAME` takes, held by the kit's test). It is the one shipped text
    // that may name an outside address: the licence names its home. The face must also carry the licence's
    // name in its own name table: checked here, by the licence's name as the text's heading writes it.
    const heading = text.toString('utf8').split('\n').map((l) => l.trim()).find((l) => /^SIL OPEN FONT LICENSE/i.test(l)) ?? '';
    const words = heading.split(/\s+/).slice(0, 4).join(' ');
    const held = words !== '' && bytes.toString('latin1').replaceAll('\0', '').toLowerCase().includes(words.toLowerCase());
    if (!held) faults.push(`the face ${f.file} does not carry its licence's name in itself`);
    const licenceFile = `${f.file.slice(0, f.file.lastIndexOf('/') + 1)}${LICENCE_FILE}`;
    files.set(licenceFile, text);
    licences.set(licenceFile, { from: `${SRC}/${f.licence}`, sha256: f.licence_sha256 });
    files.set(f.file, bytes);
    // The features the screens were composed and measured with (research/round7/compose/SCHEMA.md l.268:
    // the lining, even figures): the styles' own word, carried so that the painter can hand it to the face.
    const features = readJson(join(root, STYLES)).features;
    fonts[role] = { family, file: f.file, ...(weights ? { weights } : {}), ...(typeof features === 'string' && features !== '' ? { features } : {}), licence: heading, licence_file: licenceFile, licence_in: 'the file beside the face, and the face itself (its name table)', licence_text: `${SRC}/${f.licence}`, licence_sha256: f.licence_sha256, from: `${SRC}/${f.file}`, sha256: f.sha256 };
  }

  const asked = (name) => asks.get(name)?.screens;
  for (const [name, row] of Object.entries(parts)) { const s = asked(name); if (s) row.asked_by = s; const into = asks.get(name)?.built_into; if (into) row.built_into = into; }
  // A name taken ahead of its carried layouts (AWAITED) says who waits for it, until a carried layout names it.
  // (A row by code has no asker written on it: it says who waits for it the same way.)
  for (const name of Object.keys(AWAITED)) {
    const held = kit.awaited?.[name];
    const row = parts[name] ?? byCode[name];
    if (!held || held.layout !== AWAITED[name] || !row) { faults.push(`${name}: taken ahead of its layouts (AWAITED), and kit.json holds no row of it or another layout than ${AWAITED[name]} (run --take)`); continue; }
    if (asks.get(name).screens.length === 0) row.awaited_by = asks.get(name).awaited;
  }
  // A name a binder lays by code (LAID_BY_CODE) says who waits for it the same way: the screens whose binder lays it.
  for (const name of Object.keys(LAID_BY_CODE)) {
    const row = parts[name];
    if (!row) { faults.push(`${name}: laid by a binder's code (LAID_BY_CODE), and the kit holds no row of it (bind it in ${SRC}/${BINDS} and run --take)`); continue; }
    // KIT 64: a name the carried layouts of ONE screen ask and a binder lays by code on OTHERS (the elements' marks:
    // the Stable's layouts name them, the results' binder lays them) is awaited by those others beside what asks it.
    const waited = asks.get(name).awaited.filter((screen) => !asks.get(name).screens.includes(screen));
    if (waited.length > 0) row.awaited_by = waited;
  }
  // A face (`facesOf`) is a row of the register.
  if (asShipped) for (const name of Object.keys(faces)) if (!parts[name]) faults.push(`${name}: ${SRC}/${FACES} gives it a face, and the register holds no row of it`);
  // An inset (`insetsOf`) is a row of the register.
  if (asShipped) for (const name of Object.keys(insets)) if (!parts[name]) faults.push(`${name}: ${SRC}/${INSETS} gives it an inset, and the register holds no row of it`);
  // A row of words (`wordsOf`) is a row of the register.
  for (const name of Object.keys(words)) if (!parts[name]) faults.push(`${name}: ${SRC}/${WORDS} gives it words, and the register holds no row of it`);
  // A name offered ahead of its layouts (OFFERED) says who waits for it the same way: the screens that hold its stand-in.
  for (const name of [...Object.keys(OFFERED), ...Object.keys(PLACED)]) {
    const row = parts[name];
    if (!row) { faults.push(`${name}: offered ahead of its layouts (OFFERED, PLACED), and the kit holds no row of it (bind it in ${SRC}/${BINDS} and run --take)`); continue; }
    if (asks.get(name).screens.length === 0) row.awaited_by = asks.get(name).awaited;
  }
  // A row that shares its picture with a row the register does not hold says no `copy_of` (nothing to point at).
  for (const row of Object.values(parts)) if (typeof row.copy_of === 'string' && !parts[row.copy_of]) delete row.copy_of;
  // The app's icon: the exports that ship, each held to the bytes its record names, and the register's part.
  const iconFiles = new Map();
  if (existsSync(join(root, SRC, ICON))) {
    const icon = readJson(join(root, SRC, ICON));
    const again = `run ${SRC}/icon/make.py`;
    const from = [icon.take?.file, icon.original?.file].map((f) => `${SRC}/${f}`);
    for (const [f, sha] of [[icon.take?.file, icon.take?.sha256], [icon.original?.file, icon.original?.sha256]]) {
      const path = join(root, SRC, String(f));
      if (!existsSync(path)) faults.push(`the icon: ${SRC}/${f} is not there`);
      else if (sha256(readFileSync(path)) !== sha) faults.push(`the icon: ${SRC}/${f} is not the file ${SRC}/${ICON} holds (sha256: ${again})`);
      else originals[`${SRC}/${f}`] = sha;
    }
    for (const e of icon.exports ?? []) {
      if (typeof e.ships !== 'string') continue;
      const path = join(root, SRC, e.file);
      if (!existsSync(path)) { faults.push(`the icon: ${SRC}/${e.file} is not there (${again})`); continue; }
      const bytes = readFileSync(path);
      if (sha256(bytes) !== e.sha256) faults.push(`the icon: ${SRC}/${e.file} is not the file ${SRC}/${ICON} holds (sha256: ${again})`);
      files.set(e.ships, bytes);
      iconFiles.set(e.ships, { size: e.size, from });
    }
    const part = icon.part;
    const shown = (icon.exports ?? []).find((e) => e.ships === part?.file);
    if (!part || typeof part.name !== 'string' || !shown) faults.push(`the icon: ${SRC}/${ICON} names no part, or a part whose file does not ship (${again})`);
    else if (parts[part.name]) faults.push(`the icon: the register holds a part ${part.name} already`);
    else parts[part.name] = { file: shown.ships, size: shown.size, frame: { x: 0, y: 0, w: shown.size[0], h: shown.size[1] }, kind: 'piece', status: icon.status, bound: `the app's icon, ${icon.ruling}: the master made by ${SRC}/icon/make.py, cut to this size`, take: icon.take.file, from: from[0] };
  }
  // The hold of every picture, on every row of it (see HOLDS).
  const held = holdsOf(root, parts);
  faults.push(...held.faults, ...letGoFaults(parts, held.askedBy), ...laidAsFaults(root, parts));
  for (const row of Object.values(parts)) if (row.file) row.hold = held.holds.get(row.file);
  // THE PICTURES LET GO SHIP AS LOSSLESS WEBP (LOSSLESS): the file made of the PNG as it is cut here, in its place and
  // under its own name on every row. It is the last step of the WHOLE build alone. `given.lossless === false` is the
  // making script's, a measure's and a test's: the kit as cut, every picture by the name its tables are keyed by.
  // A build that is given anything else (other asks, other trims: a measure's, a test's) is the kit as cut as well,
  // so that two such builds are told apart by what they were given and by nothing else.
  const asCut = new Map();
  const wasOf = new Map();
  const whole = Object.keys(given).every((word) => word === 'lossless' || word === 'strips');
  const floorCuts = whole && given.lossless !== false ? shipCardFloors(root, files, faults) : new Map();
  if (given.lossless ?? whole) {
    const index = existsSync(join(root, SRC, LOSSLESS)) ? readJson(join(root, SRC, LOSSLESS)).files ?? {} : {};
    const again = 'run node pipeline/art/ui_kit.lossless.mjs';
    const swapped = new Map();
    for (const [was, hold] of [...held.holds]) {
      if (!shipsLossless(was, hold) || !files.has(was)) continue;
      const row = index[was];
      const cut = files.get(was);
      if (!row || row.from_sha256 !== sha256(cut)) { if (whole) faults.push(`${was}: let go at a land's load, a PNG, and ${SRC}/${LOSSLESS} holds ${row ? 'a WebP made of another PNG than the kit cuts now' : 'no row of it'} (${again})`); continue; }
      const path = join(root, SRC, String(row.file));
      if (!existsSync(path)) { faults.push(`${was}: its lossless WebP ${SRC}/${row.file} is not there (${again})`); continue; }
      const webp = readFileSync(path);
      if (sha256(webp) !== row.sha256) { faults.push(`${was}: ${SRC}/${row.file} is not the file ${SRC}/${LOSSLESS} holds (sha256)`); continue; }
      if (sizeOf(webp, row.file).join() !== sizeOf(cut, was).join()) { faults.push(`${was}: ${SRC}/${row.file} is of another size than the PNG (${again})`); continue; }
      if (files.has(row.ships)) { faults.push(`${was}: the kit ships a file ${row.ships} already`); continue; }
      swapped.set(was, row.ships);
      wasOf.set(row.ships, was);
      asCut.set(row.ships, cut);
      files.delete(was);
      files.set(row.ships, webp);
      held.holds.delete(was);
      held.holds.set(row.ships, hold);
    }
    if (whole) for (const was of Object.keys(index)) if (!swapped.has(was)) faults.push(`${was}: ${SRC}/${LOSSLESS} holds a row of it, and the kit ${Object.hasOwn(LEFT_AS_PNG, was) ? 'leaves it as PNG (LEFT_AS_PNG)' : 'lets no such PNG go now'} (${again})`);
    for (const row of Object.values(parts)) for (const word of ['file', 'well_mask', ...RIM_FILES.map(([w]) => w)]) if (swapped.has(row[word])) row[word] = swapped.get(row[word]);
  }
  // THE PICTURES WRITTEN AS THE STRIPS OF THEIR BAND (STRIPS): the pack made of the picture as it ships whole, in its
  // place and under its own name, and `strips` on every row that names it. After LOSSLESS, of the WHOLE build alone.
  // `given.strips === false` is the making script's and a test's: the kit as it ships whole.
  const wholeOf = new Map();
  if (given.strips ?? given.lossless ?? whole) {
    const index = existsSync(join(root, SRC, STRIPS)) ? readJson(join(root, SRC, STRIPS)).files ?? {} : {};
    const again = 'run node pipeline/art/ui_kit.strips.mjs';
    const packed = new Set();
    for (const name of Object.keys(WRITTEN_AS_STRIPS)) {
      const row = parts[name];
      if (!row?.file || !files.has(row.file)) { faults.push(`${name}: written as strips (WRITTEN_AS_STRIPS), and the kit ships no picture of that name`); continue; }
      const others = Object.entries(parts).filter(([other, r]) => other !== name && r.file === row.file).map(([other]) => other);
      if (others.length > 0) { faults.push(`${name}: written as strips, and ${others.join(', ')} ${others.length === 1 ? 'names' : 'name'} its file ${row.file} too: a file is a pack for every row that names it or for none, and one row is ruled`); continue; }
      const told = index[row.file];
      const shipped = files.get(row.file);
      if (!told || told.from_sha256 !== sha256(shipped)) { if (whole) faults.push(`${row.file}: written as strips, and ${SRC}/${STRIPS} holds ${told ? 'a pack made of another picture than the kit ships whole now' : 'no row of it'} (${again})`); continue; }
      const cannot = stripsFaultOf(row, told.strips);
      if (cannot) { faults.push(`${name}: written as strips, and ${cannot}`); continue; }
      if (told.size?.join() !== row.size.join()) { faults.push(`${row.file}: its pack was made of a picture of ${told.size?.join(' x ')}, the row tells ${row.size.join(' x ')} (${again})`); continue; }
      const path = join(root, SRC, String(told.file));
      if (!existsSync(path)) { faults.push(`${row.file}: its pack ${SRC}/${told.file} is not there (${again})`); continue; }
      const pack = readFileSync(path);
      if (sha256(pack) !== told.sha256) { faults.push(`${row.file}: ${SRC}/${told.file} is not the file ${SRC}/${STRIPS} holds (sha256)`); continue; }
      if (sizeOf(pack, told.file).join() !== packOf(row.size, told.strips).join()) { faults.push(`${row.file}: ${SRC}/${told.file} is ${sizeOf(pack, told.file).join(' x ')}, and the register's reader lays its strips by a pack of ${packOf(row.size, told.strips).join(' x ')} (${again})`); continue; }
      wholeOf.set(row.file, shipped);
      files.set(row.file, pack);
      row.strips = Object.fromEntries(SIDES.map((side) => [side, told.strips[side]]));
      packed.add(row.file);
    }
    if (whole) for (const file of Object.keys(index)) if (!packed.has(file)) faults.push(`${file}: ${SRC}/${STRIPS} holds a row of it, and the kit writes no such picture as strips now (${again})`);
  }
  // A ramp by code gives every number of its gloss: the screens' reader types none.
  faults.push(...rampFaultsOf(byCode));
  for (const name of KEPT_RULINGS.flatMap((r) => r.names)) if (!byCode[name]) faults.push(`${name}: kept by code by the lead's ruling (KEPT_RULINGS), and the register holds no row by code of it`);
  // The soft end of a cut list is the one this script names, in kit.json as here.
  { const fault = listFadeFault(kit.rules); if (fault) faults.push(fault); }
  // The height of a plate that holds a word is the one this script names, in kit.json as here, on a row the kit holds.
  { const fault = wordsTallFault(kit.rules, kit.rows); if (fault) faults.push(fault); }
  const register = {
    version: VERSION,
    note: 'Written by `node pipeline/art/ui_kit.mjs`; never by hand. The interface kit\'s parts for the HUD, the Level up screen, the chest opening, Victory and Defeat: each row is a part by the layout\'s name, its file under assets/ui/, its box on that file (`frame`), how it is laid (`kind`, `slice` with `slice_pt`, `caps`; of a frame `band_pt`, how far its painted band reaches in from the left, the top, the right and the bottom edge in pt at its `slice_pt`, as drawn), and the original it is a byte copy of (`from`, with its sha256 under `originals`). The numbers are those of the slicing record.',
    record: kit.record,
    screens: kit.screens,
    originals: sorted(originals),
    fonts,
    parts: sorted(parts),
    by_code: sorted(byCode),
    lacking,
    // The screens that ask the state `over` (asksOver), for the game, which cannot read this script.
    over_screens: [...RIDE_OVER, ...OVER_A_RUN.map((o) => o.screen)].filter((id, i, a) => a.indexOf(id) === i && asksOver(id)).sort(),
    // The soft end of a list that is cut: the length the kit names for the painter's rule (LIST_FADE).
    list_fade: LIST_FADE,
  };
  files.set('kit/register.json', Buffer.from(json(register)));
  // THE GUARD: no picture that ships has a side over the most (SIDE_MOST); each that has is named.
  faults.push(...overSide(files));
  // No shipped text names an outside address but a face's licence: the build would fail on it (tools/build.mjs).
  for (const [path, bytes] of files) {
    if (!licences.has(path) && /\.(html|js|css|json|svg|txt|map)$/.test(path) && /https?:\/\//i.test(bytes.toString('utf8'))) faults.push(`${path} names an outside address: the built site may name none`);
  }

  // The row of what ships, in the shape `npm run marks` reads (rule 3): every file by name, each with the
  // original it is a byte copy of; the register is made by code and says so through its manifest.
  const made = readJson(join(root, SRC, MADE));
  const sheets = [];
  const frames = {};
  const packOriginals = { ...originals };
  /** What a picture painted again larger (REDRAWN) is made of: its take, the tool's file as it came; and the record's
   * picture too where its colours were set to the record's (`tone`: the rule is read on the record's pixels). Null for any other. */
  const againFrom = (file, name) => {
    const again = redrawn[file];
    if (!again?.take || kit.rows[name]?.take) return null;
    return [`${SRC}/${again.take}`, ...(again.tone ? [again.of] : [])];
  };
  for (const [path, bytes] of [...files].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const at = sheets.length;
    // A picture that ships as the lossless WebP of its PNG (LOSSLESS) is traced as its PNG is: by that file's name.
    const was = wasOf.get(path) ?? path;
    // A picture of one window's family says so on its row of the pack too (WINDOW_KEY): the picture ledger reads the
    // pack alone (src/app/doorways/picture-memory.mjs), and a window holds its own painting and none of the others'.
    const windowOf = Object.values(register.parts).find((row) => row.file === path && row[WINDOW_KEY] !== undefined)?.[WINDOW_KEY];
    sheets.push({ file: path, bytes: bytes.length, sha256: sha256(bytes), ...(held.holds.has(path) ? { hold: held.holds.get(path) } : {}), ...(windowOf !== undefined ? { [WINDOW_KEY]: windowOf } : {}) });
    if (path === 'kit/register.json') { frames[`${made.part}/whole`] = { sheet: at }; continue; }
    const font = Object.values(kit.fonts ?? {}).find((f) => f.file === path);
    if (font) {
      const from = `${SRC}/${path}`;
      frames[`${path.slice(path.lastIndexOf('/') + 1)}/whole`] = { sheet: at, from: [from] };
      packOriginals[from] = font.sha256;
      continue;
    }
    // A licence's text: a byte copy written by this script, a text and no picture. `npm run marks` holds it as a
    // text original (tools/marks.mjs l.43 to l.47, R49 of kit/REQUESTS.md): its frame names the text kept beside
    // the sources, and `originals` holds that text's sha256, as for the face. The kit's test holds the bytes.
    const licence = licences.get(path);
    if (licence) {
      frames[`${path.slice(path.lastIndexOf('/') + 1)}/whole`] = { sheet: at, from: [licence.from] };
      packOriginals[licence.from] = licence.sha256;
      continue;
    }
    // The picture of a well: made by assets-src/ui-kit/wells/make.py from its track's picture, which is its original.
    const track = wellFiles.get(was);
    // (The mask of a track painted again larger, REDRAWN, is read on the made picture: traced as that picture is.)
    if (track) { const [w, h] = sizeOut(track); frames[`${track}.well/whole`] = { sheet: at, x: 0, y: 0, w, h, from: againFrom(`kit/${track}${was.slice(was.lastIndexOf('.'))}`, track) ?? [`${SRC}/${kit.rows[track].original}`] }; continue; }
    // A picture of a rim: made by assets-src/ui-kit/rims/make.py from its track's picture and the shape of its well: traced as the track is.
    const rim = rimFiles.get(was);
    if (rim) { const [w, h] = rim.size; frames[`${path.slice('kit/'.length, path.lastIndexOf('.'))}/whole`] = { sheet: at, x: 0, y: 0, w, h, from: againFrom(shipsAs(rim.track), rim.track) ?? [`${SRC}/${kit.rows[rim.track].original}`] }; continue; }
    // An export of the app's icon: made by assets-src/ui-kit/icon/make.py from the take and the picked original.
    const cut = iconFiles.get(was);
    if (cut) { frames[`${path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.'))}${path.endsWith('.ico') ? '.ico' : ''}/whole`] = { sheet: at, ...(path.endsWith('.ico') ? {} : { x: 0, y: 0, w: cut.size[0], h: cut.size[1] }), from: cut.from }; continue; }
    const name = rowOfShipped(path.slice('kit/'.length, path.lastIndexOf('.')));
    // A picture written as strips (STRIPS): its frame on the sheet is the pack's own box; the whole's size is the register's.
    const [w, h] = wholeOf.has(path) ? sizeOf(bytes, path) : sizeOut(name);
    frames[`${name}/whole`] = { sheet: at, x: 0, y: 0, w, h, from: againFrom(was, name) ?? [kit.rows[name].take ? takeAt(kit.rows[name].take) : `${SRC}/${kit.rows[name].original}`] };
  }
  const pack = {
    packer: PACKER,
    note: 'Written by `node pipeline/art/ui_kit.mjs`; never by hand. The row of what ships under this folder for `npm run marks`: every file, and the original each is a byte copy of: a picture, the face, or the face\'s licence, a text kept beside the sources. The one file with no original is the register, made by code. The screens read kit/register.json, not this file.',
    sources: { [`${SRC}/${MADE}`]: sha256(readFileSync(join(root, SRC, MADE))), [`${SRC}/kit.json`]: sha256(readFileSync(join(root, SRC, 'kit.json'))) },
    originals: sorted(packOriginals),
    sheets,
    frames,
  };
  addMenuScenes(root, register, pack, files);
  files.set('pack.json', Buffer.from(json(pack)));
  let bytes = 0;
  for (const b of files.values()) bytes += b.length;
  return { register, files, faults, bytes, sources, asCut, floorCuts, was: wasOf, whole: wholeOf };
}

// Ship the existing family cuts intact. The forge can also open from Defeat;
// the Stable is a menu only. Never load another window's painting.
export function addMenuScenes(root, register, pack, files) {
  const families = { wide: 'computer', sideways: 'sideways_phone', upright: 'upright_phone' };
  for (const folder of ['stall', 'forge']) {
    const stable = folder === 'stall';
    const hold = stable ? 'menus' : 'over';
    const asked_by = stable ? ['stable'] : ['buy_confirm', 'refund_confirm', 'upgrades'];
    const cuts = readJson(join(root, SRC, folder, 'trial.json')).parts;
    for (const [name, row] of Object.entries(cuts)) {
      const suffix = name.split('.').at(-1);
      const window = families[suffix] ?? suffix;
      const file = `kit/${name}.webp`;
      const bytes = readFileSync(join(root, row.from));
      const hash = sha256(bytes);
      files.set(file, bytes);
      register.parts[name] = { ...row, file, hold, window, asked_by };
      register.originals[row.from] = pack.originals[row.from] = hash;
      const sheet = pack.frames[`${name}/whole`]?.sheet ?? pack.sheets.length;
      pack.sheets[sheet] = { file, bytes: bytes.length, sha256: hash, hold, window };
      pack.frames[`${name}/whole`] = { sheet, ...row.frame, from: [row.from] };
    }
  }
  const bytes = Buffer.from(json(register));
  files.set('kit/register.json', bytes);
  Object.assign(pack.sheets.find(s => s.file === 'kit/register.json'), { bytes: bytes.length, sha256: sha256(bytes) });
}

const walk = (dir, under = '') => (existsSync(dir) ? readdirSync(dir).sort().flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n), `${under}${n}/`) : [`${under}${n}`])) : []);

/** --check: what lies in public/assets/ui/ against what the sources give now. The faults by name; none when whole. */
export function check(root = ROOT, out = join(root, OUT), made = build(root)) {
  const faults = [...made.faults];
  const have = walk(out);
  for (const [path, bytes] of made.files) {
    if (!have.includes(path)) faults.push(`${OUT}/${path} is not there`);
    else if (!Buffer.from(bytes).equals(readFileSync(join(out, path)))) faults.push(`${OUT}/${path} is not what the sources give now`);
  }
  for (const path of have) if (!made.files.has(path)) faults.push(`${OUT}/${path} is a file the kit did not write`);
  return { ...made, faults };
}

/**
 * Write public/assets/ui/: ONLY THE FILES THAT DIFFER, and what is no longer made goes (KIT 191, the keeper's row
 * O3514; the lead's kt114 of Dec 12, 2026: "The make writes only the files that differ and removes only the files
 * it no longer makes"). Before KIT 191 the folder was removed whole and every file written anew, 281 files for a
 * change of two: a removal nobody asked for on a seat whose tree leaves pictures out, and every file's time moved
 * though its bytes did not.
 *
 * THE RULE: a file under `out` that this build does not make is removed, and with it each folder that removal
 * left empty (never `out` itself; an empty folder nobody made is not the make's and stays); then a file is
 * written only where none lies or its bytes are other than the build's. A file left alone keeps its bytes, its
 * time and its place on the disk; a second make right after the first writes nothing. What was done is said:
 * `wrote` and `removed`, the paths from `out`, each sorted. A build at fault writes nothing and removes nothing,
 * as before. Held by tests/world/kit/ui_kit.make_differs.test.ts.
 */
export function write(root = ROOT, out = join(root, OUT), made = build(root)) {
  if (made.faults.length) return { ...made, wrote: [], removed: [] };
  const removed = walk(out).filter((path) => !made.files.has(path)).sort();
  for (const path of removed) {
    rmSync(join(out, path));
    const under = path.split('/');
    for (let n = under.length - 1; n > 0; n--) {
      const dir = join(out, ...under.slice(0, n));
      if (readdirSync(dir).length) break;
      rmdirSync(dir);
    }
  }
  const wrote = [];
  for (const [path, bytes] of made.files) {
    const at = join(out, path);
    if (existsSync(at) && statSync(at).isFile() && Buffer.from(bytes).equals(readFileSync(at))) continue;
    mkdirSync(dirname(at), { recursive: true });
    writeFileSync(at, bytes);
    wrote.push(path);
  }
  return { ...made, wrote: wrote.sort(), removed };
}

/** The list a reader wants: what is laid, what is by code, what the kit lacks. */
export function listOf(register) {
  const lines = [];
  const rows = Object.entries(register.parts);
  lines.push(`PARTS (${rows.length}):`);
  for (const [name, r] of rows) lines.push(`  ${name}: ${r.kind}${r.kit_kind ? ` (${r.kit_kind})` : ''}, ${r.size.join(' x ')}${r.slice ? `, slice ${r.slice.left} ${r.slice.top} ${r.slice.right} ${r.slice.bottom} at ${r.slice_pt} pt, ${r.band_pt ? `band ${r.band_px ? `${r.band_px.join(' ')} px, ` : ''}${r.band_pt.join(' ')} pt (${r.band_from})` : 'band not read, none named'}` : ''}${r.caps ? `, caps ${r.caps.join(' ')}` : ''}${r.states ? `, states ${Object.keys(r.states).join(', ')}` : ''}${r.copy_of ? `, ${r.copy_of} in another ink` : ''}, ${r.status ?? 'no status'}${r.asked_by ? `; asked by ${r.asked_by.join(', ')}` : '; leaned on'}`);
  const code = Object.keys(register.by_code);
  lines.push(`BY CODE (${code.length}): ${code.join(', ')}`);
  lines.push(`LACKING (${register.lacking.length}):`);
  for (const l of register.lacking) lines.push(`  ${l.name}${l.states ? ` [${l.states.join(', ')}]` : ''} (${l.what}; asked by ${l.screens.join(', ')}): ${l.why}`);
  return lines.join('\n');
}

function main(argv) {
  const has = (flag) => argv.includes(flag);
  const value = (flag) => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] : undefined);
  if (has('--take')) {
    const t = take(ROOT, value('--rev') ?? 'HEAD');
    console.log(`ui kit: took ${t.rows} rows (${t.rows - t.bound - t.glyphs} of ${RECORD}, ${t.bound} bound by ${BINDS}, ${t.glyphs} glyphs by code of ${GLYPHS}) and ${t.files} files into ${SRC}/`);
  }
  const made = has('--check') ? check(ROOT) : has('--list') ? build(ROOT) : write(ROOT); // the list alone writes nothing and asks nothing of the folder
  if (has('--list')) console.log(listOf(made.register));
  const pictures = [...made.files.keys()].filter((p) => /\.(png|webp)$/.test(p)).length;
  console.log(`ui kit: ${Object.keys(made.register.parts).length} parts on ${pictures} pictures, ${Object.keys(made.register.by_code).length} by code, ${made.register.lacking.length} lacking, ${made.files.size} files, ${made.bytes} bytes${has('--check') ? made.faults.length ? '' : ', whole' : ''}`);
  for (const f of made.faults) console.error(`ui kit: FAULT: ${f}`);
  if (made.faults.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
