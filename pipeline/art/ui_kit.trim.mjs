// THE PICTURES OF THE BASE CUT WIDER THAN ANY WINDOW DRAWS THEM: THE MEASURE AND THE PLAN OF THEIR TRIM (the
// lead's ruling of Dec 5, 2026, 2:12 AM MT: "TRIM THE 51 TO THEIR WIDEST DRAW ...: no picture under its widest
// draw of the table (round up so every slice of binds.json stays a whole px), the slices scaled with it, --check
// of the table before and after"; and of 2:18 AM MT, (a): "the four icons (resume, restart, quit, close) cut
// again from their 1254 px takes at their widest draw, in the trims' rev: free and exact").
//
//   node pipeline/art/ui_kit.trim.mjs            writes assets-src/ui-kit/trim/asked.json
//   node pipeline/art/ui_kit.trim.mjs --only kit/<file> ...   writes the rows of these files alone into the plan as
//                                                it stands; every other row stays as it is. A piece cut again
//                                                from its take is named by its part (`--only button.seat`):
//                                                its row of `recut` alone
//   node pipeline/art/ui_kit.trim.mjs --check    writes nothing; exit 1 where a trimmed or recut picture is drawn
//                                                larger than it is cut in some window, or the made pictures are
//                                                not those of asked.json
//   node pipeline/art/ui_kit.trim.mjs --where kit/<file> ...   writes nothing; where the page draws each file
//                                                largest in each window, as JSON (for the proof sheet)
//
// THE MEASURE is ui_kit.base_draws.mjs's (the game's own composer, every carried layout in every window the game
// is shown or recorded in: the four judged, the stores' two more, the film's). It is taken on the kit built with
// NO trim (`build(root, { trim: {} })`), so that a plan never stands on its own result.
//
// WHICH PICTURES. A picture of the base (its hold `run`, as BASE-TABLE.md counts it) that the page draws, and
// draws nowhere as large as it is cut. Not one the record marks `turned`, not a floor (`px_per_pt`: the lead,
// 2:18 AM MT, (d): "the floors stay as their row lays them"), not a plate laid in units (`unit`). Not a track
// with a well's mask, nor the mask (`MASKED`).
//
// THE PLAN OF ONE PICTURE. Its cut lines are those of every row that draws the file: a frame's four slices, a
// plate's two caps, a middle the record gives in px. ONE scale is taken for the file, the largest it is drawn
// at, rounded UP so that the one measure the game scales the picture by comes out a whole px: a frame's top
// slice (src/ui/kit-register.ts `lay`: its corners are drawn `slice_pt` over its top slice), a plate's height,
// a whole picture's longer side. Every stretch between two cut lines is then that scale of its own length,
// rounded up to a whole px, and is made by itself (assets-src/ui-kit/trim/make.py): so every cut lies on a whole
// px, at the very place of the picture it lay on before, and no stretch has fewer px than its widest draw.
// The numbers of a row that are px of its picture are given in the made file's px: the cuts exactly (they are
// lines of the plan), the others (a well, a band, a note of the record) by the plan's lines and rounded to the
// nearest px.
//
// THE ICONS CUT AGAIN FROM THEIR TAKES (`RECUT`): a piece that assets-src/ui-kit/pieces/make.py reduces once from
// a take is not trimmed (that would be a second reduction) and not enlarged: it is made again from the take at
// the height of its widest draw, which this script gives pieces/make.py under `recut`.
//
// A PIECE CUT AGAIN THAT NO LAYOUT LAYS (`RECUT_AS`, KIT 46): a piece a binder lays by code (ui_kit.mjs
// `LAID_BY_CODE`) in a box as high as another part's has no draw of its own on the page; it is made at the height
// of that other part's widest draw, in every window the game is shown or recorded in, and its row of `recut`
// names the part (`as`). So no window lays it in a box larger than its cut.
//
// THE PICTURES PAINTED AGAIN LARGER (`REDRAWN`; the lead's ruling of Dec 5, 2026, 5:03 AM MT, (a): "redraw the
// five met at the page's own Text size (icon.castle, icon.crossed_swords, icon.coin, bar.groove.track with its
// well mask, bar.escape.track), each at its widest judged draw and no wider"). The reverse of a trim, by the same
// measure and the same plan: a picture of the record that a JUDGED window draws larger than it is cut is made
// from a kept take at the size of its widest draw in the four judged windows (`judged`, any Text size the
// carried layouts hold; MY PICK, said with the rev: not the page's own Text size alone, so that the new picture
// is itself drawn soft in no judged window), its cut lines where the record's lay. The size of a whole picture
// is taken by its HEIGHT (the page lays an icon by its height and gives it the width its picture's proportions
// ask, src/ui/beside.ts `iconWidth`), a whole px, and its width is the record's proportion of that, rounded up:
// so the plan does not move when it is made again on its own result. The measure is taken on the kit built
// with NO trim and NO redrawn picture: against the record's own cut. The plan stands in asked.json under
// `redrawn`, by the file the picture ships as; assets-src/ui-kit/redrawn/make.py makes the pictures.
// Reads no clock and no random number.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { REDRAWN, ROOT, SRC, TRIM, build, sizeOf } from './ui_kit.mjs';
import { HOW, drawsOf } from './ui_kit.base_draws.mjs';

export const ASKED = 'trim/asked.json';
/** The hold of the base (pipeline/PICTURE-MEMORY.tsv: "The base stays loaded (a pack's hold "run", or none)"). */
const BASE = 'run';
/** Less than this of a px is no px more (a scale is a quotient of two sizes). */
const HAIR = 1e-6;
/** A box of the page is compared to this many places of a px. */
const BOX_PLACES = 4;
/** The pieces made from a take by one reduction (assets-src/ui-kit/pieces/make.py, its last branch): made again at their widest draw. */
export const RECUT = ['button.seat', 'icon.close', 'icon.guide_arrow', 'icon.quit', 'icon.restart', 'icon.resume'];
// (KIT 36, `button.seat`, the round seat of a button's icon: offered ahead of the layouts, ui_kit.mjs `OFFERED`.
// Until a layout lays it the measure lays it in its stand-in's own box, a button's whole box
// (ui_kit.base_draws.mjs, HOW `stand-in`), so it is made as high as the tallest of those buttons is drawn: no
// window can draw it under its cut. From the day a layout lays it, it is made at its own widest draw.)
/**
 * The pieces cut again from a take that no layout lays, each with the part beside which its binder lays it, in a
 * square box as high as that part is drawn. `icon.guide_arrow.elite`, the elite's edge marker (O1629; the lead's
 * order of Dec 5, 2026, 2:51 PM MT: "at the chest markers height"; src/ui/edge-marker.ts, the elite's marker, a
 * box as high as the chest's composed marker): the chest's marker's plate, which fills that marker's box
 * (tests/world/kit/ui_kit.elite_arrow.test.ts holds both).
 */
export const RECUT_AS = { 'icon.guide_arrow.elite': 'marker.chest' };
/**
 * A PIECE THAT NO LAYOUT LAYS, SHIPPED AT A SIZE THIS TABLE NAMES (`CUT_TO`, KIT 101). The treasure show's four
 * working pieces are laid by the chest's show by code (ui_kit.mjs `LAID_BY_CODE`), so the measure finds no draw of
 * them; whole, as they are cut from their takes, they would load about ten megabytes through every ride. Each is
 * reduced once by the plan of a whole picture, as the trimmed pictures are (trim/make.py), its piece left whole.
 * `as` with `across`: as wide as that share of the part `as` AS IT SHIPS (that part's cut at its widest draw of
 * every window the game is shown or recorded in), taken on this piece's width; `long`: its longer side that many px.
 * The half-open chest: the open chest's own canvas at the open chest's own scale (`across` 1), so that the two
 * ship on one canvas and a box that lays the one whole lays the other on the same px (the lead's word of Dec 6,
 * 2026, 11:15 PM MT: "one foot and one body width through shut, half open and open").
 * The coin's two views: an eighth of the open chest (the second screens helper's word of 10:57 PM MT, STATED by
 * him: "a coin across at most about an eighth of the chest's drawn width ... face and edge alike"), so that a coin
 * drawn at that share of the chest is never drawn larger than it is cut.
 * The ray: 1024 px long (the same mail: "a ray is soft, so it may be stretched ... my pick 1024 long as made and
 * stretched"). PICKS of the second screens helper for his show, taken as he said them; figures of the pipeline, a
 * share of a file and px of a file: no size of the game. tests/world/kit/ui_kit.treasure.test.ts holds the cuts.
 */
export const CUT_TO = {
  'chest.front.half.not_approved': { as: 'chest.front.open', across: 1 },
  'coin.edge.not_approved': { as: 'chest.front.open', across: 1 / 8 },
  'coin.face.not_approved': { as: 'chest.front.open', across: 1 / 8 },
  'light.ray.not_approved': { long: 1024 },
  // KIT 110. `drawn_as` with `on`: A SECOND CUT OF A PICTURE OF THE KIT FOR THE LAYOUTS OF ONE MOMENT. The carried layouts whose
  // name begins with `on` lay the part `drawn_as`, the menus' large picture, far smaller than the menus do; a binder gives those
  // elements this row's name instead (ui_kit.mjs `LAID_BY_CODE`). The piece is that picture's own px, and it is cut to the
  // widest those layouts draw the part `drawn_as` in ANY window the game is shown or recorded in (the lead's rule of Dec 5, 2026,
  // 1:53 AM MT; his ruling of Dec 7, 2026, 6:29 PM MT on this row: "the row is cut 400 x 383, the widest it is drawn in any
  // window the game is shown or recorded in"). The size is the composer's measure, not typed.
  // tests/world/kit/ui_kit.lock.test.ts holds the cut.
  'well.art.chosen.lock': { drawn_as: 'well.art.chosen', on: 'chest/chest_lock_in_' },
};
/**
 * A TRIMMED PICTURE THAT NO LAYOUT DRAWS ANY MORE AND ANOTHER PICTURE OF THE KIT IS MADE OF (`KEPT_UNDRAWN`, KIT 105).
 * The measure asks a trim of what the page draws; from the main c1274b26 no layout draws the chest's ribbon
 * `kit/section.strip.iron.webp` (MEASURED Dec 7, 2026: its draws are none, every chest ribbon is the tall one), so
 * the measure made again would drop its row, trim/make.py its file, and the tall ribbon, which is made of that
 * trimmed file row for row (assets-src/ui-kit/tall/ribbon.py, ribbon.json), would stand on nothing
 * (assets-src/ui-kit/red/, KIT 105). PICK (the lead's standing word: "What reads well as it is stays; nothing is made
 * again for its own sake"): while the page draws none of it, its row of asked.json stays word for word as it
 * stands, if it is still a row of the same file (`of_sha256`); the day a layout draws it again the measure rules.
 * Easy to undo: an empty table. Each with the file that is made of it.
 */
export const KEPT_UNDRAWN = { 'kit/section.strip.iron.webp': 'tall/ribbon.json' };
/**
 * The pictures painted again larger, each with its kept take (the tool's file, untouched, under original/takes/;
 * the words of each call, the model and the measures of each take: assets-src/ui-kit/RECIPE.md, KIT 34 and KIT 163).
 */
export const REDRAW = {
  'bar.escape.track': 'original/takes/bar_escape_track_t1.png',
  'bar.groove.track': 'original/takes/bar_groove_track_t1.png',
  'icon.castle': 'original/takes/icon_castle_t2.png',
  'icon.coin': 'original/takes/icon_coin_t2.png',
  'icon.crossed_swords': 'original/takes/icon_crossed_swords_t2.png',
  // KIT 163 (the keeper's row O1401; RECIPE.md, KIT 163): two of the eight a judged window draws at one and a half
  // times their cut or more at a larger Text size, painted again the same way.
  'icon.hits_taken': 'original/takes/icon_hits_taken_t1.png',
  'icon.warning': 'original/takes/icon_warning_t1.png',
  // KIT 165 (O1401 again; RECIPE.md, KIT 165): two long plates of the six KIT 163 left, each with a short run
  // (`REDRAW_SHORT`, below).
  'pill.dark.plain.h160': 'original/takes/pill_dark_plain_h160_t2.png',
  // KIT 166 (O1401; RECIPE.md, KIT 166): the third long plate. KIT 165 tried four takes of it on a clear ground and
  // none could be laid; this take stands on a flat ground and is cut free of it by code (`REDRAW_HOW`, below).
  'plate.note': 'original/takes/plate_note_t5.png',
  'strip.parchment': 'original/takes/strip_parchment_t1.png',
};
/**
 * THE PLATES PAINTED AGAIN LARGER WITH A SHORT RUN (KIT 165; the keeper's row O1401; the lead's mail kt77 of Dec 11,
 * 2026, 12:37 PM MT: "go on with your list"; named to him in one line at 12:43 PM MT before the work).
 * A long plate painted again at one scale, its run with its caps, costs megabytes of the base for px no drawing
 * shows: a plate is two caps and a run, and the painter stretches the run along every box it lays (src/ui/paint.ts,
 * a nine-slice; `SHORT`, below, says the same of the card frames). So a plate named here is planned as every picture
 * painted again is (its caps and its height at its widest judged draw and no wider), BUT ITS RUN IS `run` PX OF THE
 * MADE FILE and no more. `take_run`: the px of the record's run that the picture passed in to the tool held between
 * the record's two caps (the take is of that picture's proportions: assets-src/ui-kit/redrawn/make.py holds its
 * `stretch` to it).
 * THE BOUND the lead set on a short cut (Dec 6, 2026, 5:18 AM MT: "a short cut rides only where the pixels that
 * differ are 0, or I have looked and said yes") stands here too: these are working pictures, NOT APPROVED, and the
 * sheet is his to look at.
 * PICK (mine, rule 24, said with the rev): 64 px of the made file, the figure of the card frames' short run (`SHORT`,
 * below: "64 px of a card's frame"); 24 px of the record's run passed in, which is 64 px at the two's draws (2.70
 * and 2.81 times their cut), so a take is reduced by one factor each way and its run is not drawn out. Figures of
 * the pipeline, in px of a file: no size of the game. Easy to undo: an empty table and the two rows of REDRAW out.
 */
export const REDRAW_SHORT = {
  'pill.dark.plain.h160': { run: 64, take_run: 24 },
  'plate.note': { run: 64, take_run: 24 },
  'strip.parchment': { run: 64, take_run: 24 },
};
/**
 * A TAKE THAT STANDS ON A FLAT GROUND OF ONE COLOUR, CUT FREE BY CODE, AND ITS COLOURS SET BY A RULE OF ONE LINE A
 * CHANNEL (KIT 166; the keeper's row O1401; named to the lead in one line at 2:29 PM MT, Dec 11, 2026, before the work).
 * WHY A GROUND: the picture tool, asked for a clear ground, tears holes into a flat dark face (KIT 165: four of six
 * takes of a dark face; RECIPE.md). A take named here is asked WHOLE, on a ground of the colour `ground` (red,
 * green, blue of 255), and assets-src/ui-kit/redrawn/make.py makes its alpha of that colour by code: no net, and
 * no alpha of a tool's lies in the tree. The colour is one no px of the record's plate comes near (MEASURED on the
 * note's plate: in every whole px blue stands under the greater of red and green by 7 of 255 or more).
 * WHY ANOTHER RULE OF COLOUR (`tone`: 'channel'): the one rule of twelve numbers that sets a plate's colours to the
 * record's is ill-conditioned on a plate that is nearly one colour (MEASURED in KIT 165 on the note: its weights
 * reached 6.63 and drew the face's grain out four times). 'channel': each channel of the record a straight line of
 * the same channel of the made picture and of nothing else, fitted twice (make.py, its head, (9)).
 * Figures of the pipeline: no size and no colour of the game. Easy to undo: an empty table and the row of REDRAW out.
 */
export const REDRAW_HOW = {
  'plate.note': { ground: [0, 0, 255], tone: 'channel' },
};
/**
 * THE PICTURES MADE AGAIN LARGER BY CODE (KIT 136; O1401; the lead's mail kt44 of Dec 10, 2026, 11:09 AM MT):
 * the hand's three tools. Each is a flat shape of one ink, cut smaller than the judged windows draw it (and its
 * light copy on a spent tool lays the same file). They take a row of the plan as a picture painted again does
 * (`redrawn`, by the file they ship as; held by the same checks: under its widest judged draw in no judged
 * window, and no box of the page moved), but NO TAKE: the row says `by_code`, and assets-src/ui-kit/redrawn/make.py
 * makes the picture of the record's own and of nothing else (its head, BY CODE). Nothing is generated.
 * A PICK OF MINE, said with the rev. Easy to undo: an empty list, and the three ship as the record cut them.
 */
export const ENLARGE = ['icon.banish', 'icon.hold', 'icon.reroll'];
/**
 * THE BAR OF A PICTURE DRAWN LARGER THAN CUT (the lead's ruling of Dec 5, 2026, 5:03 AM MT, (c), as RECIPE.md, KIT 163,
 * carries it: a picture a judged window draws at one and a half times its cut or more, at any Text size the carried
 * layouts hold, is owed a larger cut; everything under it stands as drawn). A px of the picture drawn as this many
 * px of the window, or more, is over the bar. A figure of the pipeline's judging, no size of the game. Named in
 * KIT 176 (the keeper's row O2051) so that a test can hold a picture to it; until then it stood in words alone.
 */
export const OWED_LARGER_AT = 1.5;
const BY_CODE = 'made again larger by code of the record\'s own picture, its edge brought back to the record\'s sharpness; no take, nothing generated';
/**
 * A TRACK WITH A WELL'S MASK IS LEFT AS IT IS, AND ITS MASK (MY PICK, Dec 5, 2026, said to the lead with the rev):
 * the two wells were ruled pixel by pixel (KIT 6 rev 4: the stub cut, the mask white and whole or clear, its
 * bounds the row's `well`), and a mask made smaller moves the well's edge and its first row (MEASURED on a
 * first making: tests/world/kit/ui_kit.wells.test.ts, the first row steps in 3 px against 2). The two tracks and
 * their masks are 4 files of the 51.
 */
const MASKED = 'a track with a well\'s mask: its well was ruled pixel by pixel, the track and its mask stay as they are';
/**
 * A PICTURE A TEST OF THE SCREENS MEASURES IN PX OF ITS CUT IS LEFT AS IT IS: the table stands, and NAMES NOTHING
 * since KIT 40. KIT 32 left kit/panel.frame.webp as cut because tests/ui/binders/codex_bestiary.test.ts held the
 * band of the page's frame "in px of the picture" of 1439 by 917 (tests/ui/binders/codex_band.json), and its trim
 * turned that test red (MEASURED, Dec 5, 2026, 4:12 AM MT). Since the third screens helper's d669ea3e (on main
 * 1fe21cdc) that test reads the row's own px and what the row says it was, and the line is gone (his mail of
 * Dec 5, 2026, 6:20 AM MT). A picture named here is left out of the plan with the why written beside it.
 */
export const MEASURED_AS_CUT = {};
/**
 * THE PICTURES HELD OVER A RIDE THAT ARE TRIMMED BY THE SAME PLAN (KIT 132; the lead's mail kt31 of Dec 10, 2026,
 * 2:18 AM MT, on the prober's reading of the picture memory: its peak is a sum of worst cases with 1.6 megabytes of
 * room, and a picture held `over` counts whole in it): each is cut far larger than any window draws it, and is
 * reduced once to its widest draw of every window, by the plan of its kind. Named by the file the plan reads (a
 * picture let go at a land's load ships as the lossless WebP of the PNG named here, the same pixels).
 * LEFT OUT OF THE LEAD'S LIST, MY PICK: kit/tooltip.pointer.webp. Its elements carry a `rotate` the composer does
 * not turn by today (src/ui/compose.ts `TURNING_PARTS`: "`tooltip.pointer` and `path.dash` carry a turn in the
 * committed files too and stay as they were"), so its widest draw is not settled; it is 207,452 bytes as cut.
 */
export const HELD_OVER = ['kit/cap.trigger.wide.png', 'kit/pips.square.empty.webp', 'kit/pips.square.filled.webp', 'kit/cap.small.webp', 'kit/flourish.rule.png'];
/**
 * A PICTURE OUTSIDE THE BASE THAT IS TRIMMED BY THE SAME PLAN (KIT 36): the square tick badge is a plate made of
 * its take as the tool drew it, 1151 by 1061 px (assets-src/ui-kit/pieces/make.py), held with the menus, and the
 * page draws it no taller than a small part of that. Shipped whole it would be loaded at more than four megabytes
 * and laid many times smaller than it is cut; it is reduced once, by the plan of a plate (its height a whole px,
 * each cap and its run made by itself), to its widest draw of every window.
 */
/**
 * THE PICTURES HELD FOR THE MENUS THAT ARE TRIMMED BY THE SAME PLAN (KIT 159; the keeper's rows O1954 and O3095: room
 * under the line of the pictures' memory; named to the lead before it was begun, Dec 11, 2026, 5:30 AM MT). With
 * the pictures held over a ride cut down (HELD_OVER), the ledger's peak is the menus' side (MEASURED Dec 11, 2026,
 * on bb6e0308 by `node src/app/doorways/picture-memory.mjs`: 297.8 of 300 megabytes), and a picture held `menus`
 * counts whole in it. These two are cut far larger than any window draws them (MEASURED the same day by this
 * script's `--where`: the Loadout's plinth at most at 0.604 of its cut, in the film's window; the wide red button
 * of the last step of deleting a save at most at 0.609, on the stores' iPad) and are reduced once to their widest
 * draw of every window, by the plan of their kind: a whole picture, a plate. Named by the file the plan reads.
 * NOT NAMED, MY PICK (what was not proposed stays not built): the other pictures of the menus the measure finds
 * drawn under their cut (panel.gold, the two nodes, field.text, button.dock, button.danger, the achievements'
 * icons); and scroll.track, a track with a well's mask, which the plan leaves as it leaves every such track.
 */
export const HELD_FOR_MENUS = ['kit/plinth.webp', 'kit/button.danger.c.t1.webp'];
/**
 * THREE MORE HELD OVER A RIDE, TRIMMED BY THE SAME PLAN (KIT 160; the keeper's row O3095, laid on the kit's builder
 * Dec 11, 2026, 5:33 AM MT: a named owner keeps room under the line of the pictures' memory; named to the lead
 * before it was begun, the same day, 7:07 AM MT). After KIT 159 the ledger's peak is Land 1's side again (MEASURED
 * Dec 11, 2026, on 265245a0 by `node src/app/doorways/picture-memory.mjs --check`: 296.0 of 300 megabytes), and a
 * picture held `over` counts whole in it. These three no window draws as large as they are cut (MEASURED the same
 * day by this script's `--where`: the parchment panel's frame at most at 0.763 of its cut and its corner ornament
 * at 0.501, both on the stores' upright phone; the tooltip's plate at 0.656, there too). The two frames are laid
 * by the pt of their rows' `slice_pt` and the window's px a pt, whatever box a screen or a binder gives them, so
 * their widest draw is the same on a page no carried layout holds (src/ui/binders/hand-detail.ts lays `tooltip`).
 * NOT NAMED, MY PICK, each with its reason (what was not proposed stays not built): the six element marks (drawn
 * at most at 0.629 on the Stable; Victory and Defeat wait for them, at a size no carried layout says);
 * kit/tooltip.pointer.webp (its widest draw is not settled: HELD_OVER above); the boss's track and the health
 * track (`MASKED`); kit/plate.boss_name.png, trimmed on Dec 5 and drawn smaller since (the rows of the kit's lay
 * test that wait on a rule of the composer stand on it: the keeper's row O3097).
 */
export const HELD_OVER_MORE = ['kit/panel.parchment.frame.webp', 'kit/panel.parchment.ornament.png', 'kit/tooltip.webp'];
export const BESIDE_THE_BASE = ['kit/badge.iron.png', ...HELD_OVER, ...HELD_FOR_MENUS, ...HELD_OVER_MORE];
/**
 * THE PICTURES SHIPPED WITH A SHORT RUN (the megabytes of the base; the lead's ruling of Dec 6, 2026, 5:18 AM MT:
 * "yours by way (a), one picture a commit, red first, each after ONE sheet with the short cut beside the whole in
 * the four windows and the script's count of pixels that differ: card.frame.default first; then the three other
 * card frames ONLY if the first shows 0 pixels differing at the four windows; then panel.frame with a 256 px
 * middle (the grain decides: I look before it rides); then the tall plate short. box.block and the iron strip stay
 * whole. THE BOUND: a short cut rides only where the pixels that differ are 0, or I have looked and said yes").
 * A frame or a plate is two ends and a run between them, and the painter stretches the run along every box it lays
 * (src/ui/paint.ts, a nine-slice): no drawing of the game shows a run at its painted length. A file named here
 * ships with its ends as the plan lays them and the stretch between its two ends, across (and of a frame down as
 * well), at this many px of the made file and no more. The memory a picture takes is its width times its height
 * times four (pipeline/PICTURE-MEMORY.tsv), so the run is what a long picture costs.
 * PICK (mine, in the megabytes' line to the lead of Dec 6, 2026, about 5:14 AM MT, which the ruling above orders
 * by): 64 px of a card's frame; 256 is the lead's own of the page's frame. A figure of the pipeline, in px of a
 * file: no size of the game.
 * panel.frame (KIT 65): at 256 the grain of its iron showed stretched (the sheets of KIT 64); at a 512 px middle the
 * lead looked and said "YES, it may ride" (Dec 6, 2026, 7:59 AM MT; one commit, red first, his 8:06 AM MT).
 */
// KIT 121 (the lead's ruling R56 of Dec 9, 2026, 4:53 PM MT, the swap): `kit/panel.frame.webp`, the record's picture shipped with a
// middle of 512 px, ships no more. The picture drawn anew in its place (kit/panel.frame.png, the tools builder's) is MADE at the size
// that one shipped at, its middle those same 512 px each way, and is no trim of anything: so it has no row here, and none in the plan.
// KIT 167 (the keeper's row O3095, the room under the line of the pictures' memory; named to the lead Dec 11, 2026, 3:29 PM MT,
// before it was begun): THE PLATES WITH A PLAIN RUN, one picture a commit, red first, each after one sheet, by the bound of the
// ruling above as it stands. A plate rides here only where its run is plain by measure on the whole picture
// (tests/world/kit/ui_kit.short.test.ts, `PLAIN_DEV`). The run's px are the record's own, cut by code: no take, nothing generated.
// PICK (mine): the 64 px of a card's frame, a figure of the pipeline in px of a file and no size of the game.
// NOT AMONG THEM, tried and taken out again the same hour (Dec 11, 2026): kit/plate.boss_name.png. Its row of the plan stands at
// 0.5597 of the record (147 px high), planned at the draw of an earlier day; `--only` planned it anew with its short run at the draw of
// this day (0.4061: 106 px high, its caps cut anew), and the page moved. Held at its 147 px with its run short it moved still: the
// shade of its left end reaches into its run, so tests/ui/fit/part-edges.py read its lit face 2 px further in on the short file
// (`flat_ends` [37, 37] became [39, 37]) and the composer drew its box a px wider in 180 of its 231 places, the name on it a px off.
// A SHORT RUN TAKES PX OF A PLATE'S LENGTH ALONE AND MOVES NO BOX: tests/world/kit/ui_kit.short.test.ts holds the height.
export const SHORT = { 'kit/card.frame.default.png': 64, 'kit/card.frame.gold.png': 64, 'kit/card.frame.evolved.webp': 64, 'kit/card.frame.dark.png': 64, 'kit/header.plate.png': 64, 'kit/banner.save.png': 64, 'kit/button.small.iron.png': 64, 'kit/button.gold.png': 64, 'kit/button.small.gold.png': 64, 'kit/section.pill.png': 64 };
const NOTE = 'Written by `node pipeline/art/ui_kit.trim.mjs`; never by hand. The plan of the trim: every picture of the base that no window draws as large as it is cut, and the pictures outside the base that BESIDE_THE_BASE names (`rows`, by the file it ships as), with the file it is made of (`of`), its size (`from`), the largest scale it is drawn at and where (`scale`, `widest`), its cut lines and where each comes to lie (`x`, `y`: px of the file, px of the made file), the made size, and the numbers of each row that draws it in the made file\'s px. `recut`: the pieces made again from their takes, each with the height of its widest draw. `redrawn`: the pictures painted again larger, by the file each ships as: the kept take it is made of (`take`), the record\'s picture it stands for (`of`, `from`), the largest scale a judged window draws that picture at and where (`scale`, `widest`), the record\'s cut lines and where each comes to lie, the made size, and the numbers of each row in the made file\'s px. Read by assets-src/ui-kit/trim/make.py, assets-src/ui-kit/pieces/make.py and assets-src/ui-kit/redrawn/make.py.';

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const whole = (v) => Math.max(1, Math.ceil(v - HAIR));

/** Where a place of the file comes to lie on the made file, by the plan's lines (between two lines, in proportion). */
const at = (lines, v) => {
  for (let i = 1; i < lines.length; i++) {
    const [a, a2] = lines[i - 1], [b, b2] = lines[i];
    if (v <= b || i === lines.length - 1) return a2 + ((v - a) * (b2 - a2)) / (b - a);
  }
  return v;
};

/** The plan of one file: null where nothing of it would be smaller. `rows` are the register's rows (no trim) that draw it. */
export function planOf(W, H, rows, scale, { larger = false, short } = {}) {
  const frames = rows.filter(([, r]) => r.kind === 'frame' && r.slice);
  const plates = rows.filter(([, r]) => r.kind === 'plate' && Array.isArray(r.caps));
  const xs = new Set([0, W]), ys = new Set([0, H]);
  for (const [, r] of frames) { xs.add(r.slice.left); xs.add(W - r.slice.right); ys.add(r.slice.top); ys.add(H - r.slice.bottom); }
  for (const [, r] of plates) { xs.add(r.caps[0]); xs.add(W - r.caps[1]); }
  for (const [, r] of rows) if (Array.isArray(r.middle)) for (const m of r.middle) xs.add(m);
  for (const v of [...xs, ...ys]) if (!Number.isInteger(v)) throw new Error(`a cut at ${v} px is no whole px`);
  for (const v of xs) if (v < 0 || v > W) throw new Error(`a cut at ${v} px lies outside a width of ${W}`);
  for (const v of ys) if (v < 0 || v > H) throw new Error(`a cut at ${v} px lies outside a height of ${H}`);
  // The one scale: the measure the game scales the picture by, a whole px.
  const [by, of] = frames.length > 0 ? ['the top slice of a frame', frames[0][1].slice.top] : plates.length > 0 ? ['the height of a plate', H] : ['the longer side of a whole picture', Math.max(W, H)];
  // (A whole picture painted again larger is taken by its height: see the head, REDRAWN.)
  const whole1 = frames.length === 0 && plates.length === 0;
  // (A picture with a short run is planned where no window draws its ends smaller too: its ends then stay as cut.)
  const k1 = larger && whole1 ? whole(H * scale) / H : whole(of * scale) / of;
  // (KIT 165: a PLATE painted again larger with a short run, `REDRAW_SHORT`, is planned at its draw, as every picture
  // painted again: its caps and its height larger, its run the few px named.)
  const k = short !== undefined && !larger ? Math.min(k1, 1) : k1;
  if ((short === undefined || larger) && (larger ? !(k > 1) : !(k < 1))) return null;
  if (short !== undefined && ((larger && (frames.length > 0 || plates.length === 0)) || !Number.isInteger(short) || short < 1 || xs.size !== 4 || (frames.length > 0 && ys.size !== 4))) throw new Error('a picture with a short run is a frame or a plate with two ends and one run between them, its run a whole px; made larger, a plate alone');
  // A whole picture painted again larger: its width is the whole px nearest the record's proportions, and never
  // under its widest draw. A line of words lays an icon by its width to its height, so the word beside it stays
  // where it stood (MEASURED on the stills of KIT 34: the coin made a px wider than its proportions moved the
  // price beside it; assets-src/ui-kit/RECIPE.md, KIT 34).
  const across = (v) => { const n = Math.max(1, Math.round(v)); return larger && whole1 && n >= W * scale - HAIR ? n : whole(v); };
  // (`run`: the most px the stretch between the two ends is given, SHORT; it is never given more than its scale asks.)
  const lines = (set, step, run) => {
    const places = [...set].sort((a, b) => a - b);
    const out = [[0, 0]];
    for (let i = 1; i < places.length; i++) {
      const asked = step((places[i] - places[i - 1]) * k);
      out.push([places[i], out[i - 1][1] + (run !== undefined && places.length === 4 && i === 2 ? Math.min(asked, run) : asked)]);
    }
    return out;
  };
  const x = lines(xs, across, short), y = lines(ys, whole, frames.length > 0 ? short : undefined);
  const [W2, H2] = [x[x.length - 1][1], y[y.length - 1][1]];
  if (!larger && W2 >= W && H2 >= H) return null;
  const X = (v) => at(x, v), Y = (v) => at(y, v);
  const near = (v) => Math.round(v);
  const sides = (four) => [near(X(four[0])), near(Y(four[1])), W2 - near(X(W - four[2])), H2 - near(Y(H - four[3]))];
  const numbers = {};
  for (const [name, r] of rows) {
    const n = {};
    if (r.slice) n.slice = { left: X(r.slice.left), top: Y(r.slice.top), right: W2 - X(W - r.slice.right), bottom: H2 - Y(H - r.slice.bottom) };
    if (Array.isArray(r.caps)) n.caps = [X(r.caps[0]), W2 - X(W - r.caps[1])];
    if (Array.isArray(r.well)) n.well = sides(r.well);
    if (Array.isArray(r.well_record)) n.well_record = sides(r.well_record);
    if (Array.isArray(r.band_px)) n.band_px = sides(r.band_px);
    if (Array.isArray(r.clear_from)) n.clear_from = [near(X(r.clear_from[0])), W2 - near(X(W - r.clear_from[1]))];
    if (Array.isArray(r.middle)) n.middle = r.middle.map((m) => X(m));
    // A run is the record's note of how long the picture's middle is: the made file's, by its own ends where the
    // note was the file less its ends, else in proportion.
    const ends = Array.isArray(r.caps) ? r.caps : r.slice ? [r.slice.left, r.slice.right] : null;
    const ends2 = n.caps ?? (n.slice ? [n.slice.left, n.slice.right] : null);
    if (typeof r.run === 'number') n.run = ends && r.run === W - ends[0] - ends[1] ? W2 - ends2[0] - ends2[1] : near((r.run * W2) / W);
    // (Of a frame with a short run the note down is the made file's by its own ends too, where it was the file less its ends: no proportion of the whole holds there.)
    else if (Array.isArray(r.run)) n.run = [ends && r.run[0] === W - ends[0] - ends[1] ? W2 - ends2[0] - ends2[1] : near((r.run[0] * W2) / W), ...r.run.slice(1).map((v) => (short !== undefined && r.slice && v === H - r.slice.top - r.slice.bottom ? H2 - n.slice.top - n.slice.bottom : near((v * H2) / H)))];
    for (const v of [...Object.values(n.slice ?? {}), ...(n.caps ?? []), ...(n.middle ?? [])]) if (!Number.isInteger(v)) throw new Error(`${name}: a cut comes to lie at ${v} px, no whole px`);
    numbers[name] = n;
  }
  return { by: larger && whole1 ? 'the height of a whole picture' : by, x, y, size: [W2, H2], rows: numbers };
}

/** The plan of the whole kit, measured on the kit with no trim. */
export async function planOfKit(root = ROOT) {
  // (`lossless: false`, here and at every build of this script: the kit as it is cut, by the names its tables are keyed by, before a picture let go ships as its lossless WebP, pipeline/art/ui_kit.mjs LOSSLESS.)
  const made = build(root, { trim: {}, redrawn: {}, lossless: false });
  if (made.faults.length > 0) throw new Error(`the kit has faults: ${made.faults[0]}`);
  const parts = made.register.parts;
  const { windows, draws } = await drawsOf(root, made);
  /** file to its rows, its hold, and the tracks whose well's mask it is */
  const of = new Map();
  const maskOf = new Map();
  for (const [name, row] of Object.entries(parts)) {
    const f = of.get(row.file) ?? { rows: [], hold: row.hold };
    f.rows.push([name, row]);
    of.set(row.file, f);
    if (row.well_mask) maskOf.set(row.well_mask, { track: name, file: row.file });
  }
  const fileOf = (name) => parts[name]?.file;
  const recutFiles = new Set([...RECUT, ...Object.keys(RECUT_AS)].map(fileOf));
  const recut = {};
  for (const name of RECUT) {
    const row = parts[name];
    const d = row ? draws.get(row.file) : undefined;
    if (!row || !d) throw new Error(`${name}: a piece cut again from its take, and the page draws none of that name`);
    recut[name] = { high: whole(row.size[1] * d.all.scale), scale: d.all.scale, widest: { window: d.all.window, layout: d.all.layout, how: d.all.how } };
  }
  // A piece no layout lays: as high as the part it is laid beside is drawn at its widest (the scale is that
  // part's draw over that part's cut; the piece itself is made at that height, so nothing draws it larger).
  for (const [name, as] of Object.entries(RECUT_AS)) {
    const beside = parts[as];
    const d = beside ? draws.get(beside.file) : undefined;
    if (!beside || !d) throw new Error(`${name}: a piece cut again as high as ${as} is drawn, and the page draws none of that name`);
    recut[name] = { high: whole(beside.size[1] * d.all.scale), as, scale: d.all.scale, widest: { window: d.all.window, layout: d.all.layout, how: d.all.how } };
  }
  // The pictures painted again larger: the plan of each, against the record's cut, in the judged windows.
  const redrawn = {};
  for (const name of ENLARGE) if (Object.hasOwn(REDRAW, name)) throw new Error(`${name}: painted again from a take and made again by code, one of the two`);
  for (const [name, s] of Object.entries(REDRAW_SHORT)) if (!Object.hasOwn(REDRAW, name) || parts[name]?.kind !== 'plate' || ![s.run, s.take_run].every((v) => Number.isInteger(v) && v >= 1)) throw new Error(`${name}: painted again with a short run (REDRAW_SHORT): a plate of REDRAW, its run and its take's run whole px`);
  for (const [name, h] of Object.entries(REDRAW_HOW)) if (!Object.hasOwn(REDRAW, name) || parts[name]?.kind !== 'plate' || h.ground?.length !== 3 || !h.ground.every((v) => Number.isInteger(v) && v >= 0 && v <= 255) || h.tone !== 'channel') throw new Error(`${name}: a take on a flat ground (REDRAW_HOW): a plate of REDRAW, its ground three whole numbers of 255, its rule of colour 'channel'`);
  for (const [name, take] of [...Object.entries(REDRAW), ...ENLARGE.map((n) => [n, null])]) {
    const row = parts[name];
    const d = row ? draws.get(row.file) : undefined;
    if (!row || !d?.judged) throw new Error(`${name}: a picture painted again larger, and no judged window draws one of that name`);
    if (row.turned === true || row.narrowed || row.kind === 'frame') throw new Error(`${name}: a picture painted again larger is a whole picture or a plate, as the record lays it, not turned and not narrowed`);
    const f = of.get(row.file);
    const from = made.sources.get(row.file);
    const bytes = made.files.get(row.file);
    const [W, H] = sizeOf(bytes, row.file);
    const scale = d.judged.scale;
    const short = Object.hasOwn(REDRAW_SHORT, name) ? REDRAW_SHORT[name] : undefined;
    const how = Object.hasOwn(REDRAW_HOW, name) ? REDRAW_HOW[name] : undefined;
    const plan = planOf(W, H, f.rows, scale, { larger: true, short: short?.run });
    if (plan === null) throw new Error(`${name}: a picture painted again larger, and no judged window draws it larger than it is cut (${scale})`);
    if (take === null && (plan.x.length !== 2 || plan.y.length !== 2)) throw new Error(`${name}: made again larger by code, and the plan cuts it: a whole flat picture is made so`);
    redrawn[row.file] = { ...(take === null ? { by_code: BY_CODE } : { take, take_sha256: sha256(readFileSync(join(root, SRC, take))) }), of: from, of_sha256: sha256(bytes), from: [W, H], scale, widest: { window: d.judged.window, layout: d.judged.layout, how: d.judged.how }, by: plan.by, x: plan.x, y: plan.y, size: plan.size, ...(short !== undefined ? { short: short.run, take_run: short.take_run } : {}), ...(how !== undefined ? { ground: how.ground, tone_by: how.tone } : {}), rows: plan.rows };
  }
  for (const file of Object.keys(SHORT)) if (!of.has(file) || !draws.get(file)) throw new Error(`${file}: named with a short run (SHORT), and the kit ships no picture of that name that the page draws`);
  const rows = {};
  const left = [];
  /** asked.json as it stands (KEPT_UNDRAWN) */
  const standing = existsSync(join(root, SRC, ASKED)) ? JSON.parse(readFileSync(join(root, SRC, ASKED), 'utf8')) : {};
  /** file to the name and the cut of a piece CUT_TO names */
  const cutTo = new Map();
  for (const [name, to] of Object.entries(CUT_TO)) {
    if (!parts[name]) throw new Error(`${name}: a piece cut to a named size (CUT_TO), and the kit holds no row of that name`);
    cutTo.set(parts[name].file, [name, to]);
  }
  for (const [file, f] of [...of].sort(([a], [b]) => (a < b ? -1 : 1))) {
    // A piece no layout lays, shipped at the size CUT_TO names (see there): the plan of a whole picture at that scale.
    if (cutTo.has(file)) {
      const [name, to] = cutTo.get(file);
      const from = made.sources.get(file);
      const bytes = made.files.get(file);
      const [W, H] = sizeOf(bytes, file);
      let scale, widest;
      if (to.as !== undefined) {
        const beside = parts[to.as];
        const d = beside ? draws.get(beside.file) : undefined;
        if (!beside || !d) throw new Error(`${name}: a piece cut to a share of ${to.as} as it ships, and the page draws none of that name`);
        scale = (sizeOf(made.files.get(beside.file), beside.file)[0] * d.all.scale * to.across) / W;
        widest = { window: d.all.window, layout: d.all.layout, how: d.all.how };
      } else if (to.drawn_as !== undefined) {
        // The widest the layouts of one moment draw another part of the same px: the largest of every place of every window.
        const other = parts[to.drawn_as];
        const d = other ? draws.get(other.file) : undefined;
        const [w0, h0] = other ? sizeOf(made.files.get(other.file), other.file) : [0, 0];
        if (!other || w0 !== W || h0 !== H) throw new Error(`${name}: a piece cut to the widest draw of ${to.drawn_as}, and the kit holds no picture of that name of this piece's own size (${W} x ${H})`);
        const at = Object.values(d?.places ?? {}).filter((p) => p.layout.startsWith(to.on) && p.how === HOW[0]).sort((a, b) => b.scale - a.scale || (a.window < b.window ? -1 : 1) || (a.layout < b.layout ? -1 : 1))[0];
        if (at === undefined) throw new Error(`${name}: a piece cut to the widest draw of ${to.drawn_as} on the layouts ${to.on}*, and the page draws none there`);
        scale = at.scale;
        widest = { window: at.window, layout: at.layout, how: at.how };
      } else {
        scale = to.long / Math.max(W, H);
        widest = { how: 'laid by code and stretched: no layout draws it' };
      }
      const plan = planOf(W, H, f.rows, scale);
      if (plan === null) continue;
      rows[file] = { of: from, of_sha256: sha256(bytes), from: [W, H], scale, to, widest, by: plan.by, x: plan.x, y: plan.y, size: plan.size, rows: plan.rows };
      continue;
    }
    const d = draws.get(file);
    // KEPT_UNDRAWN: the row as it stands, while it is a row of the same file. (KIT 110: asked BEFORE the hold is. Since KIT 107 a
    // picture no layout draws is let go at a land's load, so the kept ribbon is no picture of the base any more and the line under
    // this one passed it by: the plan written anew dropped its row and trim/make.py its file, the very thing this table is for.
    // MEASURED Dec 7, 2026, on the first plan written since KIT 107; `--check` did not see it, it holds no row the plan lacks.)
    if (!d && Object.hasOwn(KEPT_UNDRAWN, file)) {
      const stands = standing.rows?.[file];
      if (stands !== undefined && stands.of === made.sources.get(file) && stands.of_sha256 === sha256(made.files.get(file))) rows[file] = stands;
      continue;
    }
    if ((f.hold !== BASE && !BESIDE_THE_BASE.includes(file)) || recutFiles.has(file) || maskOf.has(file) || Object.hasOwn(redrawn, file)) continue;
    if (!d) continue;
    const scale = d.all.scale;
    const short = Object.hasOwn(SHORT, file) ? SHORT[file] : undefined;
    if (!(scale < 1 - HAIR) && short === undefined) continue;
    const why = Object.hasOwn(MEASURED_AS_CUT, file) ? MEASURED_AS_CUT[file] : f.rows.some(([, r]) => typeof r.well_mask === 'string') ? MASKED : f.rows.some(([, r]) => r.turned === true) ? 'the record marks it turned' : f.rows.some(([, r]) => typeof r.px_per_pt === 'number') ? 'a floor, laid as its row lays it' : f.rows.some(([, r]) => r.unit !== undefined) ? 'a plate laid in units' : null;
    if (why !== null && short !== undefined) throw new Error(`${file}: named with a short run (SHORT), and left as it is: ${why}`);
    if (why !== null) { left.push({ file, why }); continue; }
    const from = made.sources.get(file);
    const bytes = made.files.get(file);
    const [W, H] = sizeOf(bytes, file);
    const plan = planOf(W, H, f.rows, scale, { short });
    if (plan === null) continue;
    const row = { of: from, of_sha256: sha256(bytes), from: [W, H], scale, widest: { window: d.all.window, layout: d.all.layout, how: d.all.how }, by: plan.by, x: plan.x, y: plan.y, size: plan.size, ...(short !== undefined ? { short } : {}), rows: plan.rows };
    rows[file] = row;
  }
  return { asked: { note: NOTE, windows: windows.map((w) => w.name), recut, redrawn, rows, ...(left.length > 0 ? { left } : {}) }, made };
}

const json = (o) => `${JSON.stringify(o, null, 2)}\n`;

async function main(argv) {
  const check = argv.includes('--check');
  const path = join(ROOT, SRC, ASKED);
  // --where <file> ...: every layout that draws each of these files, by window (the scale and the element's
  // box in px of the window), as JSON on the standard output: read by the trim's proof sheet.
  if (argv.includes('--where')) {
    const made = build(ROOT, { lossless: false });
    const { windows, draws } = await drawsOf(ROOT, made);
    // (a part's name or a file it ships as)
    const names = argv.slice(argv.indexOf('--where') + 1);
    const fileOf = (n) => made.register.parts[n]?.file ?? n;
    console.log(JSON.stringify({ windows, where: Object.fromEntries(names.map((n) => [n, { file: fileOf(n), kind: made.register.parts[n]?.kind ?? null, size: made.register.parts[n]?.size ?? null, places: Object.values(draws.get(fileOf(n))?.places ?? {}) }])) }, null, 1));
    return;
  }
  if (!check) {
    const planned = (await planOfKit(ROOT)).asked;
    // --only <file> ...: the plan as it stands, with the rows of these files alone taken from the plan made now. So a
    // picture that stands trimmed is not made again because the measure would today ask another size of it (what
    // reads well as it is stays; `--check` says which those are and holds that none lies under its widest draw).
    const only = argv.includes('--only') ? argv.slice(argv.indexOf('--only') + 1) : null;
    if (only !== null && (only.length === 0 || !existsSync(path))) throw new Error('--only: name the files of the plan to write, on a plan that stands');
    // (KIT 136: a file named may be one painted again or made again larger by code: its row of `redrawn` is taken so.)
    // (KIT 185: or a piece cut again from its take, by its part's name: its row of `recut` is taken so, in the place it
    // stands in. Until then a piece of `recut` could be asked larger by the whole plan alone, which moves every picture
    // the measure would today ask another size of.)
    for (const f of only ?? []) if (!Object.hasOwn(planned.rows, f) && !Object.hasOwn(planned.redrawn, f) && !Object.hasOwn(planned.recut, f)) throw new Error(`--only ${f}: the plan made now holds no row of it`);
    const stands = only !== null ? JSON.parse(readFileSync(path, 'utf8')) : null;
    const byName = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
    const asked = only === null ? planned : { ...stands, recut: { ...stands.recut, ...Object.fromEntries(only.filter((f) => Object.hasOwn(planned.recut, f)).map((f) => [f, planned.recut[f]])) }, redrawn: byName({ ...stands.redrawn, ...Object.fromEntries(only.filter((f) => Object.hasOwn(planned.redrawn, f)).map((f) => [f, planned.redrawn[f]])) }), rows: byName({ ...stands.rows, ...Object.fromEntries(only.filter((f) => Object.hasOwn(planned.rows, f)).map((f) => [f, planned.rows[f]])) }) };
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, json(asked));
    const files = Object.values(asked.rows);
    const sum = (list, f) => list.reduce((s, r) => s + f(r), 0);
    console.log(`trim: ${files.length} pictures asked smaller, ${(asked.left ?? []).length} left as they are (${(asked.left ?? []).map((l) => l.file).join(', ')}), ${sum(files, (r) => r.from[0] * r.from[1] * 4)} bytes loaded now, ${sum(files, (r) => r.size[0] * r.size[1] * 4)} after; ${Object.keys(asked.recut).length} pieces cut again from their takes: ${Object.entries(asked.recut).map(([n, r]) => `${n} ${r.high} px high`).join(', ')}; ${Object.keys(asked.redrawn).length} pictures painted again larger: ${Object.entries(asked.redrawn).map(([f, r]) => `${f} ${r.from.join(' x ')} at ${r.scale.toFixed(3)} to ${r.size.join(' x ')}`).join(', ')}`);
    return;
  }
  // --check: the kit as it is built now, with its trims, in every window.
  const faults = [];
  if (!existsSync(path)) faults.push(`${SRC}/${ASKED} is not there`);
  const asked = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : { rows: {}, recut: {}, redrawn: {} };
  const again = existsSync(join(ROOT, SRC, REDRAWN)) ? JSON.parse(readFileSync(join(ROOT, SRC, REDRAWN), 'utf8')) : { rows: {} };
  const index = existsSync(join(ROOT, SRC, TRIM)) ? JSON.parse(readFileSync(join(ROOT, SRC, TRIM), 'utf8')) : { rows: {} };
  const bare = (rows) => JSON.stringify(Object.fromEntries(Object.entries(rows).map(([f, r]) => { const { file: _f, sha256: _s, well: _w, ...rest } = r; return [f, { ...rest, rows: rest.rows && Object.fromEntries(Object.entries(rest.rows).map(([n, v]) => { const { well: _well, ...numbers } = v; return [n, numbers]; })) }]; })));
  if (bare(asked.rows) !== bare(index.rows)) faults.push(`${SRC}/${TRIM} is not made of ${SRC}/${ASKED} as it stands (run ${SRC}/trim/make.py)`);
  // (A redrawn row of the index holds, past the plan, its file, its mask and what was done to the take: the plan's own keys are held.)
  const plain = (rows, keys) => JSON.stringify(Object.fromEntries(Object.entries(rows ?? {}).map(([f, r]) => [f, Object.fromEntries(keys.map((k) => [k, k === 'rows' ? Object.fromEntries(Object.entries(r.rows ?? {}).map(([n, v]) => { const { well: _well, ...numbers } = v; return [n, numbers]; })) : r[k]]))])));
  const PLAN = ['take', 'take_sha256', 'by_code', 'of', 'of_sha256', 'from', 'scale', 'widest', 'by', 'x', 'y', 'size', 'short', 'take_run', 'ground', 'tone_by', 'rows'];
  if (plain(asked.redrawn, PLAN) !== plain(again.rows, PLAN)) faults.push(`${SRC}/${REDRAWN} is not made of ${SRC}/${ASKED} as it stands (run ${SRC}/redrawn/make.py)`);
  const made = build(ROOT, { lossless: false });
  for (const f of made.faults) faults.push(f);
  const parts = made.register.parts;
  const { draws } = await drawsOf(ROOT, made);
  let most = 0;
  const held = [...Object.keys(index.rows), ...Object.keys(asked.recut ?? {}).map((n) => parts[n]?.file).filter(Boolean)];
  // A picture shipped with a short run (`SHORT`) whose ends the plan left as cut is no trimmed picture by its ends:
  // where a window draws them larger than cut, that is the record's own cut, as it was before the run was made
  // short (the base's table says it of the file, and it is the redraw's row, not the trim's). Said, and no fault.
  const asCut = (file) => { const r = index.rows[file]; return r?.short !== undefined && [r.x, r.y].every((l) => l.length !== 4 || (l[1][1] === l[1][0] && l[3][1] - l[2][1] === l[3][0] - l[2][0])); };
  const notes = [];
  for (const file of held) {
    const d = draws.get(file);
    if (!d) continue;
    if (asCut(file)) { if (d.all.scale > 1 + HAIR) notes.push(`${file} has a short run and its ends as the record cuts them, drawn at ${d.all.scale.toFixed(4)} times that cut (${d.all.window}; ${d.all.layout}): the record's cut, not the trim's`); continue; }
    most = Math.max(most, d.all.scale);
    if (d.all.scale > 1 + HAIR) faults.push(`${file} is drawn at ${d.all.scale.toFixed(4)} times its cut (${d.all.window}; ${d.all.layout}): under its widest draw (run pipeline/art/ui_kit.trim.mjs, then ${SRC}/trim/make.py or ${SRC}/pieces/make.py)`);
  }
  // A picture painted again larger is held to the judged windows, as it was ordered: under its draw in none of them.
  let mostRedrawn = 0;
  for (const file of Object.keys(again.rows ?? {})) {
    const d = draws.get(file);
    if (!d?.judged) { faults.push(`${file} is painted again larger, and no judged window draws it`); continue; }
    mostRedrawn = Math.max(mostRedrawn, d.judged.scale);
    if (d.judged.scale > 1 + HAIR) faults.push(`${file} is drawn at ${d.judged.scale.toFixed(4)} times its cut in a judged window (${d.judged.window}; ${d.judged.layout}): painted again, and under its widest judged draw (run pipeline/art/ui_kit.trim.mjs, then ${SRC}/redrawn/make.py)`);
  }
  // NO BOX MOVES WITH THEM: every place the page gives a picture of the kit is the same box with the pictures painted
  // again as with the record's in their place (the lead: "a player must not tell the new from the old but by its
  // sharpness"). The page is composed once more, on the kit built with none painted again.
  let placesHeld = 0;
  if (Object.keys(again.rows ?? {}).length > 0) {
    const boxes = (ds) => {
      const out = new Map();
      for (const [file, d] of ds) for (const [key, p] of Object.entries(d.places ?? {})) out.set(`${file} ${key}`, p.rect.map((v) => v.toFixed(BOX_PLACES)).join(', '));
      return out;
    };
    const [with_, without] = [boxes(draws), boxes((await drawsOf(ROOT, build(ROOT, { redrawn: {}, lossless: false }))).draws)];
    placesHeld = with_.size;
    const other = [...new Set([...with_.keys(), ...without.keys()])].filter((k) => with_.get(k) !== without.get(k));
    if (other.length > 0) faults.push(`${other.length} places of the page are laid in another box with the pictures painted again than with the record's (the first: ${other[0]}: [${without.get(other[0]) ?? 'no place'}] with the record's, [${with_.get(other[0]) ?? 'no place'}] with them)`);
  }
  for (const [name, r] of Object.entries(asked.recut ?? {})) if (parts[name] && parts[name].size[1] !== r.high) faults.push(`${name} is ${parts[name].size[1]} px high, and ${SRC}/${ASKED} asks ${r.high} (run ${SRC}/pieces/make.py and the kit's --take)`);
  // What the measure would ask now, where it is not what stands: said, and no fault while nothing is under its draw.
  const now = (await planOfKit(ROOT)).asked;
  const moved = Object.keys({ ...now.rows, ...asked.rows }).filter((f) => JSON.stringify(now.rows[f]?.size) !== JSON.stringify(asked.rows[f]?.size));
  // A picture painted again is held to its plan: the plan is of the record's cut and the judged windows, and does not stand on its own result.
  for (const f of Object.keys({ ...now.redrawn, ...asked.redrawn })) if (JSON.stringify(now.redrawn[f]?.size) !== JSON.stringify(asked.redrawn?.[f]?.size)) faults.push(`${f}: the measure asks it painted again at ${now.redrawn[f]?.size?.join(' x ') ?? 'no size'}, and ${SRC}/${ASKED} holds ${asked.redrawn?.[f]?.size?.join(' x ') ?? 'no row of it'} (run pipeline/art/ui_kit.trim.mjs, then ${SRC}/redrawn/make.py)`);
  // KIT 110. A second cut for the layouts of one moment (CUT_TO `drawn_as`) has no draw of its own to be held by: it is held to
  // the plan, never under what those layouts ask of it now in any window.
  for (const [name, to] of Object.entries(CUT_TO)) {
    if (to.drawn_as === undefined || !parts[name]) continue;
    const [want, has] = [now.rows[parts[name].file]?.size, asked.rows[parts[name].file]?.size];
    if (!want || !has || has[0] < want[0] || has[1] < want[1]) faults.push(`${name}: the layouts ${to.on}* draw ${to.drawn_as} ${want?.join(' x ') ?? 'at no size'} px at their widest, and ${SRC}/${ASKED} cuts it ${has?.join(' x ') ?? 'at no size'}: under its widest draw (run pipeline/art/ui_kit.trim.mjs, then ${SRC}/trim/make.py)`);
  }
  if (moved.length > 0) console.log(`trim: NOTE: the measure would now ask another size of ${moved.length} pictures (${moved.slice(0, 6).join(', ')}${moved.length > 6 ? ', ...' : ''}); none is a fault while no picture is under its widest draw`);
  for (const n of notes) console.log(`trim: NOTE: ${n}`);
  for (const f of faults) console.error(`trim: FAULT: ${f}`);
  console.log(`trim: ${Object.keys(index.rows).length} trimmed pictures and ${Object.keys(asked.recut ?? {}).length} pieces cut again, the largest drawn at ${most.toFixed(4)} times its cut; ${Object.keys(again.rows ?? {}).length} painted again larger, the largest drawn at ${mostRedrawn.toFixed(4)} times its cut in a judged window; ${placesHeld} places the page gives a picture of the kit compared with them and with the record's${faults.length === 0 ? ': no box moved, whole' : ''}`);
  if (faults.length > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await main(process.argv.slice(2));
