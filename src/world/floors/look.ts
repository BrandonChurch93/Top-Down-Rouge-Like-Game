// The floor's own picks: how thick the land's decals lie on the field of LA1. No size or time of the rules
// is typed here: the tile's and the decals' sizes come from frames.json (made by assets-src/floor-la1/make.py
// from the pictures and from src/data by name), the player's word from `graphics_quality` of src/data.
//
// Every value below is a PICK of the floors' builder, by eye against the approved land painting
// references/approved/ LA1 laid beside the floor at one size (the wide window's pixels a L). Since floor
// pass 4 (the lead's order of Dec 3, 2026, 5:07 AM MT: "the slabs toward LA1's flat tan squares in loose
// grids ... the wear's cover toward LA1's 0.34 at its cost") the field is laid toward LA1's own thickness and
// no longer thinner than it; `graphics_quality` thins it (KEEP below). No row of src/data holds these values.
// Floor pass 5 (the lead's word of Dec 3, 2026, 1:58 PM MT: "the floor's paving and worn earth beside LA1 by
// layout and look.ts first, with no new take"): the wear roams and lies thicker, the paving lies loosely and
// never one group on another; what was MEASURED for it stands at each pick below and in
// assets-src/floor-la1/RECIPE.md (floor pass 5), read by assets-src/floor-la1/look_measure.py.

/**
 * THE LAY OF THE BASE: the side of the tile as it is laid, as a share of the side it was painted for (frames.json,
 * `tileL`: its pixels at the sharpest window's pixels a L when the whole field is in view).
 * PICK (the lead's ruling of Dec 6, 2026, 7:23 AM MT, on the dry sheet of the base at 8.33 L: "THE DENSER LAY ...
 * GOES INTO THE GAME as the working lay, your one figure of the lay, a named figure with its pick line"; Brandon
 * of the closer view: "You really don't get to see the beautiful quality of the assets"). Three quarters: with it
 * the tile's pixels meet the sharpest window's one to one where the field starts closer (src/data/settings.json
 * l.2724, `field_zoom_start`, 0.75 today; game-plan addendum 035), so the grass is no longer drawn larger than
 * it was painted beside a rider drawn sharp, and with the whole field in view it is drawn at three quarters of
 * its pixels. A look's figure and no reading of the data: were it read from the start of the view, the lay and
 * every stored picture of it would move with a player's choice of start. tests/world/floors/floor.test.ts holds
 * it to the data: at the data's start no window draws the tile larger than it was painted. The picture is not
 * made again and no byte of picture memory is added: the same frame, laid closer.
 */
export const BASE_LAY = { side: 0.75 } as const;

/** One kind of decal: the frames it draws from and how it lies. */
export interface DecalKind {
  readonly name: string;
  /** The names of its frames in frames.json. */
  readonly frames: readonly string[];
  /** The side of a square cell of the ground, in L: one decal of this kind at most in a cell. */
  readonly cellL: number;
  /** The share of the cells that hold one, at `graphics_quality` high. */
  readonly share: number;
  /**
   * How it may be turned: 'any' angle (a patch with no side to it: earth), by 'quarter' turns
   * (no row of this file names it today), or 'none' (painted with a side to it: only mirrored; the paving is such).
   */
  readonly turns: 'any' | 'quarter' | 'none';
  /**
   * Each picture of the kind at a size of its own: the least and the greatest share of the sides it was painted at,
   * a cell's by a number of its own (layout.ts). None: as painted. The small stones and the flowers name it (TUFT).
   */
  readonly sizes?: readonly [number, number];
  /**
   * A kind that is not turned leans: at most this far either way, in radians, a cell's by a number of its own
   * (layout.ts). None: upright. The small stones and the flowers name it (TUFT).
   */
  readonly lean?: number;
  /** How solid it is drawn, 0 to 1: under 1 the grass under it shows through. */
  readonly alpha: number;
  /** Frames of which one lies under it at its own place, turned any way (the worn earth under a group of paving). */
  readonly under?: readonly string[];
  /** The share of this kind's decals that have one under them. */
  readonly underShare?: number;
  /** How solid the one under it is drawn; the kind's own `alpha` where none is given. */
  readonly underAlpha?: number;
  /**
   * The side, in L, of the larger squares in which this kind lies thick or thin (LA1's paving lies in
   * stretches, several groups together, with open grass between). None given: the same share everywhere.
   */
  readonly stretchL?: number;
  /** The share of those squares in which it lies thick, at `share`. */
  readonly stretchShare?: number;
  /** What `share` is multiplied by in the other squares. */
  readonly thin?: number;
  /**
   * True: its centre lies anywhere in its cell, whatever its size. For a kind that may lie over its neighbours
   * (the wear, which crosses and joins): without it a picture larger than its cell lies mid cell, and a kind of
   * such pictures stands on the cells' own even grid.
   */
  readonly roam?: boolean;
  /**
   * The clear ground, in L, between two of this kind, box to box: of two that would lie nearer, only one lies
   * (layout.ts). With `roam` it lets a kind of large pictures lie loosely and never one on another.
   */
  readonly apartL?: number;
  /**
   * With `apartL`: the share of the cells that try for one, at `graphics_quality` high. `share` stays what the
   * field holds after the ones too near have gone (MEASURED by tests/world/floors/floor.test.ts on a field of
   * 40 tiles a side).
   */
  readonly tries?: number;
  /** The height of a cell, in L, where its cells are no squares (`cellL` is then their width). */
  readonly cellHL?: number;
  /** True: every other row of its cells lies half a cell on along x, as the courses of a paved way do. */
  readonly bond?: boolean;
  /**
   * True: none of this kind lies nearer the foot of a standing solid the lay knows (layout.ts, feetOf: a Walled
   * Courtyard's pinned pillars) than that solid's painted height, box to foot. The lead's ruling of Dec 6, 2026,
   * 5:20 AM MT: "no loose paving slab of the pillar's stone colour is laid nearer a pillar's foot than the
   * pillar's own height" (beside a pillar a group of slabs read as a piece fallen from it).
   */
  readonly offFeet?: boolean;
  /**
   * True: none of this kind lies with its box over the box of a piece of a laid lot of the kind of lots (the
   * paving), box to box (layout.ts, onLot). Seen Dec 12, 2026, on a still of the first Walled Courtyard: a scatter
   * of small stones, each painted with grass at its foot, lay on the slabs of a lot. THE LEAD'S RULING of Dec 12, 2026, 6:11 AM MT (row O3352:
   * "YES, your pick: ... the stones only taken away"): it only takes such a scatter away, as `offFeet` takes a lot from a
   * pillar's foot; nothing moves and nothing is brought. tests/world/floors/stones-off-paving.test.ts holds it.
   * THE FLOWERS TOO, since the lead's fb74 of Dec 12, 2026, 7:38 AM MT (floor reader 8 named 8 tufts of flowers on
   * slabs): "flowers on a slab come off the paving lots by the rule of the stones ... on grass they stay"
   * (tests/world/floors/flowers-off-paving.test.ts). ON A BRIDGE'S DECK, by the same mail ("YES, land it ... the deck
   * holds none"), such a kind keeps off the deck as the field's lots keep off it (layout.ts, lay: the deck and half
   * a cell of the deck's own row past it): the deck is paved in courses, so it holds none of such a kind
   * (tests/world/floors/stones-off-deck.test.ts). PICK in how it is held: box over the deck's pictures left one
   * scatter of 265 in a gap of the courses. On the field, what is laid of such a kind is what its cells try for less
   * exactly those over the paving (tests/world/floors/off-paving-laid.test.ts).
   */
  readonly offLots?: boolean;
  /**
   * True: none of this kind is drawn with its box reaching inside a lord's locked ring (layout.ts, lay: the ring the
   * ground's item carries, src/contracts/world.ts, `lordRing`). kit/addenda/009-a-lords-ring.md l.22 (rule 5): "a decal
   * that the card's own Arena line puts outside its rim ... is not drawn inside the locked ring"; Land 1's lord's card,
   * game-plan/ENEMIES-lords.md l.53: "grass and whole pieces of rubble stay beyond the rim". THE LEAD'S RULING (fb78,
   * Dec 12, 2026, 4:18 PM MT, row O244), a WORKING PICK that is his: "inside a lords locked ring the small stones and
   * the flowers are not drawn; the paving and the wear stay; the bed stays as it is"; its undo is the narrower reading,
   * the small stones alone. It only takes such a tuft away, as `offFeet` and `offLots` do: nothing moves and nothing is
   * brought, and with no ring locked nothing changes. tests/world/floors/lord-ring-tufts.test.ts holds it. A WORKING
   * LOOK, not a finished one.
   */
  readonly offRing?: boolean;
  /**
   * The kind lies as LOTS of its groups' pieces (the lead's ruling of Dec 6, 2026, 10:18 AM MT, on the sheet of two
   * ways to break the paving groups' repeat: "WAY B ...: the pieces in place of the groups (about 0 MB), a few more
   * lots so the slabs cover today's share of the window, the worn earth cut to the pieces"). Each group is cut by
   * script along its joints into pieces, and a lot is some of one group's pieces that hang together, or the whole
   * group (assets-src/floor-la1/pieces.py; frames.json, `lots`). A cell's lot is the one its place in the lots'
   * row gives it (layout.ts): six outlines become as many as there are lots, and the same lot comes again only far
   * off. `frames` names the groups the lots are of. What lies under a lot is drawn smaller as the lot is smaller
   * than its whole group. A kind of lots is not turned.
   */
  readonly lots?: boolean;
}

/**
 * THE TWO BOUNDS OF THE LOTS (the lead's ruling of Dec 6, 2026, 10:18 AM MT): `least`, "no lot of fewer than 3 slabs
 * (the crumbs: a lone or a double slab is joined to a neighbour or left out)"; `twins`, "at the whole field on the
 * wide window no more than a quarter of the lots wholly in view have a twin". Held by tests/world/floors/lots.test.ts
 * on the lots as made and on the lay; the lay's own picks stand in PAVING and in assets-src/floor-la1/pieces.py.
 */
export const LOT_BOUNDS = { least: 3, twins: 0.25 } as const;

/**
 * How solid the wear lies on the grass at its cores. PICK of the floors' builder, by eye beside the approved
 * LA1 at one size and MEASURED on both by assets-src/floor-la1/look_measure.py at the wide window (floor
 * pass 5). LA1's meadow is 0.344 earth by the pixel, 0.110 of it dense (bare cores), and its dense earth is
 * (176, 137, 69). Pass 4 (0.52, a thin wash of the take's yellow tan in broad even sheets) read 0.334 to 0.367
 * earth, 0.213 to 0.235 dense, its dense earth (168, 138, 60). Now the wear's own alpha breaks it into small
 * places with grass standing in them (assets-src/floor-la1/make.py, WEAR_LOOK), its colour is browner, and
 * at 0.7 the floor reads 0.299 to 0.329 earth, 0.127 to 0.145 dense, its dense earth (173, 135, 64).
 */
const WEAR_ALPHA = 0.7;

/** The paving of the field (its picks: the comment over DECALS). */
const PAVING: DecalKind = { name: 'paving', frames: ['paving_a', 'paving_d', 'paving_e', 'paving_f', 'paving_b', 'paving_e', 'paving_d', 'paving_f', 'paving_c', 'paving_a'], lots: true, cellL: 2.3, share: 0.73, tries: 1, turns: 'none', alpha: 1, under: ['wear_e'], underShare: 0.7, underAlpha: WEAR_ALPHA, stretchL: 8.4, stretchShare: 0.65, thin: 0.4, roam: true, apartL: 0.2, offFeet: true };

/**
 * From the ground up: the wear (broad worn paths, turned any way, so that they cross and join), then the
 * paving (each group over a patch of wear of its own, so that the wear joins the paving as in LA1), then
 * loose stones, then flowers. PICK (see the head of the file). The paving is not turned: its slabs are
 * seen from the front corner and steeply from above as LA1's, with a thin side face on their two lower
 * edges, and a turn would put that face on an upper edge. A kind's cells are its own (a salt of the hash),
 * so the kinds do not line up.
 * Floor pass 5. The wear `roam`s: its paths are longer than a cell, so each lay mid cell and the field of
 * them stood on the cells' even grid (MEASURED in tests/world/floors/layouts.json of pass 4: every path's
 * middle at a whole cell and a half); its cell is 4 L, from 4.5, and its share 0.9, from 0.8, for LA1's cover.
 * The paving lies loosely: a group's middle anywhere in its cell (`roam`), of two groups nearer than `apartL`
 * only one lies, and every cell of a thick stretch tries for one (`tries`); `share` is what then lies
 * (MEASURED: 0.605 of the cells, which is 0.77 times the stretches' 0.65 + 0.35 x 0.4). Before, a group nearly
 * filled its cell of 2.3 L and the groups stood in rows and columns. The cell is 2.8 L so that the widest
 * group (2.46 L) and `apartL` fit in one: then a cell's eight neighbours are all that can lie too near.
 * The two long strips of slabs (paving_b, paving_c) are each one frame of ten, the four blocks two of ten:
 * LA1's groups are blocks; a strip seen often reads as one stamp.
 * THE LOTS (the lead's ruling of Dec 6, 2026, 10:18 AM MT; `lots` of DecalKind): the paving lies as lots of its
 * groups' pieces, a cell's lot by its place in the lots' row and no longer by `frames`' order (which still names the
 * groups, and the deck's row by it). PICK: the cell is 2.3 L, from 2.8, so that with lots smaller than their groups
 * the slabs cover nearer today's share of the window ("a few more lots"; the thick and thin stretches as before);
 * a lot wider than a cell is kept apart from the cells two away as well (layout.ts). The same figure stands in
 * assets-src/floor-la1/pieces.py, where the row's order is searched for it (frames.json, lots.cellL): a test holds
 * the two equal. `share` is, as before, what then lies and no hand on the lay (`tries` is): of the smaller cells the
 * lots, kept apart box to box, fill 0.580 (MEASURED by tests/world/floors/floor.test.ts on the lay), which is 0.73
 * times the stretches' 0.65 + 0.35 x 0.4, from 0.77 with the groups.
 * THE MEND OF THE STRETCH (Dec 6, 2026): until it a lot was drawn 3 to 7 of 100 larger than painted (the sides of
 * its group's FILE, where the pack keeps the box of its paint) and 0.560 of the cells held one (MEASURED on the
 * same field of 40 tiles a side); drawn as painted the lots are smaller, fewer lie too near another, and 0.580
 * hold one. No hand was laid on the lay for it (`tries` and `apartL` stand): `share` alone says what lies, 0.73,
 * from 0.65, whose 0.65 x 0.79 = 0.513 already stood 0.047 under what lay.
 * THE TUFTS NOT ALL ALIKE (blind reading 3, reader 8: the same small flower tuft marked as a repeat, the yellow one 6
 * to 10 times in a picture, the violet 2 to 8 times, one group of four pebbles four times; the lead's ruling of Dec
 * 7, 2026, 1:35 AM MT: "the cure that costs no byte first (size by the number of the cell, a small lean, the violet
 * named as often as the yellow), on ONE sheet before it is cut in"; the lead on that sheet, 2:33 AM MT: "Q1 YES, the
 * least size about 0.8 of the painted size (the violet no longer a speck) ... cut it in"). The same cells hold a tuft
 * as before, each still as painted or mirrored by its cell's number; the same six pictures, no byte of the pack.
 * PICK (TUFT and the flowers' row), none a number of the game:
 *  - `sizes`: 0.8 to 1 of the painted sides (the least by the lead's ruling), never larger than painted (at the
 *    closer start a tuft is already drawn larger than it was cut, and a larger one is softer);
 *  - `lean`: 0.2 radians either way (about 11 degrees): a flower still stands and a stone's shade still falls its way;
 *  - the flowers' row names the violet as often as the yellow (until Dec 7, 2026 the yellow twice of three).
 * tests/world/floors/tufts.test.ts holds the row and that the cut moved the tufts alone.
 * TWO PICTURES OF TUFTS MORE (the same finding of blind reading 3; the lead's ruling of Dec 7, 2026, 2:33 AM MT,
 * "two or three more pictures of tufts on ONE sheet first", and on that sheet, 5:44 AM MT: "the two violet tufts (4)
 * and the six cobbles (6) are cut in, the yellow crescent stays out"): `flowers_violet_b` and `stones_e`, cut by
 * assets-src/floor-la1/make.py from the take of tufts at their kin's scale. Two frames more for land 1's pack.
 * PICK (the two rows' order, none a number of the game):
 *  - the flowers' row is the row of two said twice with the new violet in the second violet place: a cell of
 *    flowers keeps its colour (the lay takes a cell's picture by its number over the row's length, layout.ts,
 *    spotOf), a yellow cell holds the picture it held, the violet is still named as often as the yellow, and of the
 *    violet cells half hold the new picture;
 *  - the small stones' row names the new scatter last: five pictures, each in a fifth of the stones' cells, so
 *    nearly every scatter of the field takes another picture than it had (as on the sheet the lead looked at).
 * tests/world/floors/tufts.test.ts holds both rows and that this cut changed pictures alone.
 */
const TUFT = { sizes: [0.8, 1], lean: 0.2 } as const;
export const DECALS: readonly DecalKind[] = [
  { name: 'wear', frames: ['wear_a', 'wear_b', 'wear_c', 'wear_d', 'wear_e', 'wear_b'], cellL: 4, share: 0.9, turns: 'any', alpha: WEAR_ALPHA, roam: true },
  PAVING,
  { name: 'stones', frames: ['stones_a', 'stones_b', 'stones_c', 'stones_d', 'stones_e'], cellL: 3.1, share: 0.3, turns: 'none', alpha: 1, offLots: true, offRing: true, ...TUFT },
  { name: 'flowers', frames: ['flowers_yellow', 'flowers_violet', 'flowers_yellow', 'flowers_violet_b'], cellL: 2.9, share: 0.34, turns: 'none', alpha: 1, offLots: true, offRing: true, ...TUFT },
];

/**
 * THE BRIDGE'S DECK (the lead's word of Dec 4, 2026, 10:00 AM MT, (b): "the kept floor with its paving laid denser
 * on the Bridge's levels by script, no take"; the plan's Bridge is a way between two parapets, BALANCE-feel.md
 * l.306). On a ground that is open along x and walled above and below, a kind named here lies by this row in
 * every cell whose middle lies between the two walls, and its field's row lies there no more; a kind not
 * named lies as on the field. No new take enters the pack: until Dec 4, 2026, 4:00 PM MT the frames were the
 * field's own; since the lead's ruling of that hour on the sixteenth sheet ("MEND 2 ALONE, at the share shown
 * (each px of the six paving pieces half the way to its piece's own middle colour, alpha untouched, the same
 * laying)") the deck's paving is laid from the QUIET TWINS of the field's six pieces, made by script from the
 * same take (assets-src/floor-la1/make.py, QUIET), piece for piece in the field's order; the field's own six
 * stay as they are (PICK, mailed 4:06 PM MT).
 * PICK, B (the lead's ruling of Dec 4, 2026, 11:07 AM MT, after the eleventh sheet: "B, AS YOU PICKED, as the
 * working look (A reads as islands of paving in a field; B reads as a worn paved way, nearer a deck)"; Brandon's
 * eye at the play review is the pass): the paving in COURSES along the way, as a paved way is laid: a cell
 * narrower than the widest group (2.46 L) and half as high as the highest (1.16 L), every other course half
 * a cell on, each group on the middle of its own course, no thin stretches, each group over its patch of
 * wear; `share` of the cells hold one. A group so lies over the course before it: the courses are laid from
 * the upper wall down, so a group covers only what lies farther up the picture (layout.ts, lay), and its own
 * patch of wear dims the slabs it lies on, as earth over old stone.
 * (A, until the ruling: a cell as large as the largest group, 2.6 by 1.25 L, 0.86 of the cells: no group on
 * another; slab tops MEASURED 14.4 percent of the deck in the wide window where B holds 28.6.)
 * NAMED AS IT IS (the same ruling, (b) and (c)): slabs of a course are cut by the slabs of the next; six
 * groups recur, each mirrored in about half of its cells by the script (layout.ts, lay: `sx`) and none
 * turned, because the pictures' slabs carry their side faces on their two lower edges.
 */
/** What a paving piece's quiet twin adds to its name (assets-src/floor-la1/make.py, QUIET_SUFFIX; frames.json, quiet.suffix). */
export const QUIET_TWIN = '_quiet';
export const DECK: Readonly<Record<string, DecalKind>> = {
  paving: { name: PAVING.name, frames: PAVING.frames.map((f) => `${f}${QUIET_TWIN}`), cellL: 2.2, cellHL: 0.55, share: 0.94, turns: PAVING.turns, alpha: PAVING.alpha, under: ['wear_e'], underShare: 1, underAlpha: WEAR_ALPHA, bond: true },
};

/**
 * The share of the decals kept at each word of `graphics_quality` (GAME-PLAN-settings.md, line 41: it "scales
 * cosmetic dust, ambient particles and ground decals"; the plan names no share). PICK: all, half, a quarter;
 * the decals are the first thing the word thins (the lead's order of Q2), the base is never thinned.
 */
export const KEEP: Readonly<Record<string, number>> = { high: 1, medium: 0.5, low: 0.25 };

// ---------------------------------------------------------------------------------------------------
// The things on the ground (src/world/floors/things.ts): the props, the gems, the gold.

/**
 * How wide a thing's contact shadow is, as a share of its painted body's width, by its kind. The shadow's
 * colour, shape, opacity and soft edge are the plan's (game-plan/BALANCE-feel.md l.216, read by
 * assets-src/props-la1/make.py into things.json); the plan sizes it for a rider and an enemy only (0.75 L).
 * PICK, its width under a thing (that l.216 names none): a little wider than the body that stands on it, so that it shows
 * round the foot of a thing seen from above (MEASURED in the scene's fixture: as wide as the body, the body
 * hides it whole), and narrower under a gem, which stands on its point.
 */
export const SHADOW_WIDE: Readonly<Record<string, number>> = { prop: 1.3, coin: 1.25, gem: 0.7, chest: 1.2, pickup: 1.2 };

/**
 * Where the shared pack with the bodies' soft shadow frame does not stand (no pack on disk, a test), the
 * shadow's soft edge is laid as this many discs, each smaller (the sink has no soft shape). PICK: two, the
 * least that is not a hard edge; a field can hold `gem_merge_over` gems and each step is one more shape.
 * Where it stands, the shadow is that one frame (things.ts, shadowOf).
 */
export const SHADOW_STEPS = 2;

/**
 * A gem's small motion (kit/03-METHOD.md l.131, "a small coded motion"; the plan gives no size or time for
 * it): it stands between `lowL` and `highL` over its ground pivot and goes up and down once in `periodS`
 * seconds of the rules' clock; two gems are `apart` of a beat from each other by their ids, so that a field of
 * gems does not rise as one. PICK of the floors' builder.
 */
export const HOVER = { lowL: 0.03, highL: 0.08, periodS: 1.6, apart: 0.382 } as const;

/**
 * A breakable prop as it breaks (kit/REQUESTS.md R17; the plan gives the break no picture and no time). The
 * scene lists a prop that broke for its own short named time and hands `t`, the share of that time that is
 * spent (src/contracts/world.ts): no time is typed here. The prop is seen bursting where it stood for the
 * first `burstShare` of the show, then as its wreck, which fades over the show's last `fadeShare`. PICK of
 * the floors' builder: a burst as short as a hit's flash, and a wreck that is fading for half the show, so
 * that the loot it dropped is not hidden for long.
 */
export const BREAK = { burstShare: 0.2, fadeShare: 0.5 } as const;

// ---------------------------------------------------------------------------------------------------
// The solid props (src/world/floors/solids.ts).

/**
 * How wide a solid's contact shadow is, as a share of its painted body's width (a wall: of its length). The
 * shadow itself is the plan's (game-plan/BALANCE-feel.md l.216). PICK of the floors' builder: a little wider
 * than the stone, so that it darkens the grass at its foot and is not seen as a shape of its own.
 */
export const SOLID_SHADOW = { wide: 1.15 } as const;

/**
 * How wide the contact shadow of a Walled Courtyard's PILLAR is, as a share of its painted body's width: a value
 * of its own (the lead's ruling of Dec 7, 2026, 10:39 AM MT, after his look at the sheet of the widths: "width
 * 1.9 for the pillar alone ... a WORKING PICK"; at `SOLID_SHADOW.wide` the pillar "sits like a sticker", one
 * step narrower than this is "too faint to tell", one wider "a stain of its own"). The plan gives a contact
 * shadow for the rider alone (game-plan/BALANCE-feel.md l.216: "Shadows are for grounding, not substitutes for
 * outline contrast") and no width for a pillar. PICK OF THE BUILD (that l.216 gives none): THE WIDTH. The fallen block, the pikes and
 * every other solid keep `SOLID_SHADOW.wide`.
 * TWO FAULTS THAT STAY, named with the ruling: the shadow is the plan's oval and the pillar's base a square block
 * seen cornerwise, so the dark shows as two wings beside the base and not before its near corner; and it darkens
 * the lit side of the pillar as much as the far side.
 * WHO LAYS IT (the lead's ruling of Dec 7, 2026, 11:18 AM MT, on the builder's finding that a danger mark
 * across the shadow was dimmed by it): the GROUND's painter, flat with the ground and under every mark and
 * every body (solids.ts, pillarShadows; index.ts, paintGround); the pillar's own painter lays none.
 */
export const PILLAR_SHADOW = { wide: 1.9 } as const;

/**
 * The map walls of land 1 (kit/addenda/016-the-hold-under-the-strip.md, rule 6; game-plan/BALANCE-feel.md
 * l.175; kit/02-SUBJECT.md l.21). WORKING picks of the floors' builder for the first sheet (the lead's order
 * of Dec 4, 2026, 1:06 AM MT): nothing here is in the game until the lead's word on the sheet and the
 * manager's on the look. No depth of a wall is typed: the scene gives each wall's depth with its item, the
 * pictures' sizes are the pack's.
 *  - `tuft`: the small things at a wall's foot (the kept floor's own stones and flowers, pack la1): one cell
 *    of `cellL` along the wall holds one at most, `share` of the cells do, and it lies at most `outL` into
 *    the field from the foot line, past `inShare` of its own depth. By eye beside the approved LA1, where loose blocks and flowers lie at the
 *    feet of its ruins. `inShare` is a half since Dec 4, 2026 (from 0.3): its middle half its depth in, so all of
 *    it lies on the ground's side of the face line. The small things are the foot's now, laid under the marks
 *    (walls.ts, MAP_WALL_FOOT), and the wall, laid over the marks, would cut what of one lay past the line.
 *  - `seamSalt`: the salt of the tufts' hash, so that they are not the floor's own cells.
 *  - `beyond`: the dusk laid over the floor past a wall: one box of `colour` at `alpha` (darker and cooler
 *    than the field: the ground out there is not the field), and over it `steps` more of `stepAlpha`, the
 *    first begun `fromL` past the face and each next `stepL` farther, so that the ground is lost in the dusk
 *    the farther out it lies (the mend by script of the lead's eye of Dec 4, 2026, 2:31 AM MT). By eye on
 *    the dev page's stills beside the approved LA1, whose ground falls darker and bluer toward its upper edge.
 *  - `past`: the things of the land that stand in the ground past a wall, under that dusk (the manager's word
 *    of work/manager/BUILD-43.md, 7, point 5; game-plan/BALANCE-feel.md l.175: no empty void beyond the wall):
 *    the kept floor's own solids (pack la1; a frame named twice is laid twice as often). One cell of `cellL`
 *    along the wall holds one at most, `share` of the cells do; its foot lies `gapL` to `gapL + reachL` past
 *    the wall's own picture. By eye beside the approved LA1, whose ruins stand in loose groups.
 *  - `gate`: a gate of the rules that no run of the wall paints (walls.ts, gatePainter): a dark opening and pale
 *    bars across it, `bars` of them, each `barShare` of its step wide. By eye: iron in shade, as the painted
 *    gates' bars; never drawn where a run holds its gate.
 *  - `river`: the water past a Bridge's rail (walls.ts, 1r): the colour of the one box laid under the river's
 *    tile, so that no line of the floor shows where two tiles meet between two pixels. It is the tile's own
 *    mean colour as assets-src/walls-la1/make.json reads it back (`rail.river.mean_rgb`; a test holds the two
 *    together), which is the look's own water (the lead's "a river in shade past it", Dec 4, 2026, 10:00 AM MT).
 */
export const WALL_LOOK = {
  tuft: { cellL: 1.6, share: 0.55, outL: 0.22, inShare: 0.5, frames: ['stones_a', 'stones_b', 'stones_c', 'stones_d', 'flowers_violet', 'flowers_yellow'] },
  seamSalt: 0x77a11,
  /** A wall of the field that is no edge of a walled map and has no picture of the land: a flat of the stone's own grey, so that what stops a body is never unseen. */
  plain: { colour: 0x6e6c70, edge: 0x3c3a40, edgeShare: 0.18 },
  beyond: { colour: 0x081426, alpha: 0.4, fromL: 0.9, stepL: 0.3, steps: 6, stepAlpha: 0.13 },
  river: { colour: 0x1c3132 },
  gate: { opening: 0x17130f, bar: 0x8f8a80, bars: 5, barShare: 0.36 },
  past: { cellL: 2.3, share: 0.5, gapL: 0.1, reachL: 2.0, frames: ['solid_pillar_a', 'solid_small_stone', 'solid_pillar_c', 'solid_medium_rubble', 'solid_small_stump', 'solid_pillar_b', 'solid_small_stone', 'solid_small_pillar', 'solid_medium_rubble', 'solid_pillar_c'] },
} as const;

/**
 * A RING'S GATES (the lead's mail of Dec 4, 2026, 12:17 PM MT, with work/manager/BUILD-57.md, 1: "the floors'
 * builder paints a ring's gates"; game-plan/ENEMIES-bosses.md l.540: "two gates on opposite sides, at the top
 * and the bottom of the ring (LR277), drawn as barred gaps in the wall"; l.542: "The gate farthest from the
 * knight unbars"; l.1212 lists them as still to be drawn). A WORKING look, on a sheet first, not in the game.
 *
 * The ring's wall is the marks' painter's band (the plan's `boss_arena_band_L`, in the plan's two neutral cue
 * colours); a gate is laid over it in the same two colours, read by name, so that it belongs to the wall in
 * every land and is never the colour of a hurt. Flat on the ground as the band is: it hides no body.
 *
 *  - `widthL`: PICK, ONE NAME: `runner_ring_gate_width_L` = 2.7 L, the clear way between the two posts,
 *    measured straight across at the wall's inner face. The plan gives a ring's gate no width (BUILD-57, 1 (b);
 *    game-plan/BALANCE-feel.md l.307 is the walls' gate). Why 2.7: a Boss is drawn 1.85 L long
 *    (BALANCE-feel.md l.241) and bodies are drawn sideways whichever way they ride, so the Runner's picture
 *    fills 1.85 L of the gap as it passes; the boss's builder's sweep puts it up to 0.42 L to the side of the
 *    gate's point where a medium solid stands by (BUILD-57, 1 (c)): 1.85 + 2 x 0.42 = 2.69. A test holds the
 *    width over the plan's drawn length and hurt circle of a Boss, read from the data. It stands HERE until the
 *    data holds the name (asked of the lead in one line); the rules' lock needs the same number.
 *  - `post`: a post at each end of the gap: `alongL` wide along the wall, reaching `overL` past the band on
 *    both sides; dark with a pale core (`coreShare` of its sides) and a pale rim `rimL` wide. By eye: the
 *    heaviest thing of the gate, so the gap's two ends are told on any floor (the dark holds on a pale floor,
 *    the rim on a dark one, where the first look's posts sank into the ground).
 *  - `sill`: the ground of the gap, laid over the band from post to post, `overL` past the band on both sides:
 *    barred, the dark (a shut way); unbarred, `open` (PICK, by eye: a worn pale threshold, paler than the band
 *    and duller than the pale cue) at `openAlpha`.
 *  - `bars`: barred, `count` pale bars across the wall, each `share` of its step wide, and one pale rail along
 *    the wall, `railL` thick. By eye: iron seen from above, as the map wall's gate reads (WALL_LOOK.gate).
 *  - `leaf`: unbarred, the two leaves swung outward from the posts, each `share` of half the gap long, `turn`
 *    radians from the wall, `thickL` thick with a pale core of `coreShare`. They lie outside the ring alone.
 */
export const RING_GATE = {
  widthName: 'runner_ring_gate_width_L',
  widthL: 2.7,
  post: { alongL: 0.36, overL: 0.14, rimL: 0.035, coreShare: 0.5 },
  sill: { overL: 0.06, open: 0xa9a394, openAlpha: 0.9 },
  bars: { count: 7, share: 0.3, railL: 0.07 },
  leaf: { share: 0.86, turn: 1.25, thickL: 0.18, coreShare: 0.4 },
} as const;

/**
 * THE WALL OF A BOSS'S RING, LAND 1 (ring-wall.ts; the pieces by assets-src/walls-la1/ring.py). The plan:
 * "Above the band a low wall of the land's own material rises in 0.5 s at the end of the warning: Borderland
 * Keep, sharpened stakes and torn blue banners" (game-plan/ENEMIES-bosses.md l.83); "When the boss dies the
 * wall breaks apart ... and the band fades" (l.86); a Runner's gates l.540, l.542. A WORKING look: the
 * twenty-eighth sheet's, by the lead's word of Dec 5, 2026, 4:59 AM MT ("B's BANNERS, AND THE PICKET UNEVEN IN
 * HEIGHT ALONE, NO LEAN ... four of the five"). PICKS of that sheet or of this build, every value, a look the
 * plan does not name:
 *  - `part`: the part of the land's pack that holds its pictures, the map wall's own (walls.ts, WALLS_PART; a test
 *    holds the two alike), named here so that no file but the solids' painter names the map wall's painter's.
 *  - `stakes`, `blues`: how many stakes and blue banners the part holds (takes 7 and 10 of the walls).
 *  - `footInBand`, `tipInBand`: where a foot stands in the band on the upper half and at the sides, and where
 *    a tip lies in it at the lowest point, as shares of the band from the solid edge: the wall stands in the
 *    band and no px of it lies inside the solid edge (the lead's ruling of 4:39 AM MT, "wall under every
 *    body": it hides no floor of the ring).
 *  - `pitchShare`: how far two feet stand apart, as a share of a stake's width; `fine`: the places a turn the
 *    foot line is measured in.
 *  - `sinkL`: PICK of the build, THE UNEVEN PICKET (the lead, 4:59 AM MT: "the sizes drawn in closer, between
 *    0.92 and 1.06 of the picture's own ...; if a whole-pixel sink of the foot ... gives the uneven tips with
 *    no scaling at all, that is better still and yours to choose"): the sink is chosen. No stake is scaled or
 *    turned; each stands a whole number of device px down the screen from the neat line, at most `sinkL`: the
 *    spread of 0.92 to 1.06 of a stake as painted (0.14 of its height), as a length.
 *  - `bannerAt`: where the banners hang, in turns from the ring's right, down the screen first: to each side
 *    of the lowest and of the highest point; `bannerInBand`: how near the solid edge a banner of the upper
 *    half may hang, a share of the band.
 *  - `shade`: the shade at a stake's foot, a flat dark disc: its colour, its strength, half its width and half
 *    its depth as shares of a stake's width.
 *  - `gateGap`: how far past a gate's post the stakes begin, as a share of a stake's width.
 *  - `rise`: THE RISE over the item's share (the scene's, over the plan's `boss_arena_wall_rises_s`): each
 *    stake grows from its foot to its whole height over `each` of the share, eased out, the highest point of
 *    the ring first and the lowest last (the far side stands before the near one); a banner unrolls from its
 *    spar over `banner` of the share once its stakes are half up.
 *  - `fall`: THE BREAK over the item's share (the scene's, over the plan's `boss_arena_band_fades_s`): each
 *    stake breaks at a moment of its own before `by` of the share and a picture of a broken stake lies at its
 *    foot from then; a banner falls with its stakes (the lead's ruling of Dec 5, 2026, 5:23 PM MT): from a
 *    moment of its own it comes down over `banner` of the share, and all are down by `by`; what lies and the
 *    gates fade from `fadeFrom` to nothing at the share's end.
 */
export const RING_WALL = {
  part: 'walls-la1',
  frames: {
    stake: 'ring_stake_', blue: 'ring_blue_',
    barred: 'ring_gate_barred', openLeft: 'ring_gate_open_left', openRight: 'ring_gate_open_right',
    broken: ['ring_broken_lying', 'ring_broken_stump', 'ring_broken_loose'],
  },
  stakes: 12,
  blues: 4,
  footInBand: 0.5,
  tipInBand: 0.2,
  pitchShare: 0.9,
  fine: 1440,
  sinkL: 0.11,
  bannerAt: [0.25 - 0.125, 0.25 - 0.068, 0.25 + 0.068, 0.25 + 0.125, 0.75 - 0.125, 0.75 - 0.068, 0.75 + 0.068, 0.75 + 0.125],
  bannerInBand: 0.05,
  shade: { colour: 0x141008, alpha: 0.3, wide: 0.75, deep: 0.3 },
  gateGap: 0.2,
  rise: { each: 0.4, banner: 0.25 },
  fall: { by: 0.4, fadeFrom: 0.5, banner: 0.2 },
} as const;

/**
 * THE RAISED SOLIDS (a barrier of the field, src/sim/field/barriers.ts): the scene's own words for them, named
 * here so that the floors' painter and its tests say them once.
 *  - `look`: the look of a raised solid's item (src/scenes/level/kinds.ts, BARRIER: its class).
 *  - `foot`: the form of the item the scene lists once more under every body (kit/REQUESTS.md R116's habit; the
 *    scene's builder's mail of Dec 5, 2026, stamped 9:14 AM MT, (4)).
 *  - `passing`, `shattered`: the words of `state` (the same mail, (2): the rider stands in it; the scene's
 *    gone-barriers.ts, BARRIER_END: it went before its own time). Every other end is drawn as one whose time ran out.
 *  - `sunk`: the word of `state` of a gone barrier whose end the rules tell a sinking (R181: src/sim/contract/
 *    types.ts, BARRIER_ENDS, the contract builder's ba538c8dd447da2027c09fda4e6d9bbe3ef01b55; src/contracts/world.ts,
 *    "THE WORDS OF AN END"; the scene's builder's mail of Dec 10, 2026, 10:26 PM MT). A row so told sinks where it
 *    stood, as one told `shattered` does; a round block so told is drawn as one whose time ran out.
 *  - `falling`: the word of `form` AND of `state` of a block while it falls (the lead's ruling of Dec 5, 2026,
 *    9:29 AM MT, (5): "solid item, look barrier, state falling, over the bodies until it lands"; the scene's
 *    skylord-blocks.ts, BARRIER_FALLING; its builder's mails of 11:39 and 11:41 AM MT: the item is listed only
 *    where a painter of its own answers for the form, as the foot's does).
 */
export const RAISED = { look: 'barrier', foot: 'foot', passing: 'passing', shattered: 'shattered', sunk: 'sunk', falling: 'falling' } as const;

/**
 * THE PIKE ROW OF LAND 1 (Castellan Vane's Pike Wall; game-plan/ENEMIES-lords.md, V3; the lead's rulings of Dec
 * 5, 2026, 8:29 AM and 9:02 AM MT: "THE PIKES ARE THE KNIGHTS' PAINTER'S PART", "the laying by code is yours":
 * "clumps side by side on the row's spine one row deep, the gap bare; the band as a flat layer under every body
 * from rise-1's first tick to the sinking's last, fading in over rise-1's three ticks and out over the
 * sinking's last three"). The pictures and every word below are the knights' painter's part's
 * (assets-src/body-la1-castellan-vane-pikes/, RECIPE.md "For whoever lays it", part.json, keys/index.json; its
 * mail of Dec 5, 2026, 8:58 AM MT), copied here and held to that part by a test (tests/world/floors/
 * raised.test.ts), which asks that the part stands on the tree (row O3988); none is a number of the plan:
 *  - `part`, `rise`, `stand`, `band`: the part and its frames: the three keys of the rise (the sinking is the
 *    same keys last to first), the clump that stands, the three flat pieces of the band (clump n takes
 *    band (n mod 3) + 1).
 *  - `keyTicks`: the ticks of the rules a key of the rise and of the sinking is shown.
 *  - `pitch`: the step from clump to clump AT MOST, in px of the part's canvas (`px`, keys/index.json,
 *    clumpPitchPx), beside the part's size (`sizePx` px are `sizeL` L: part.json, the lead's ruling of 8:29 AM
 *    MT); `pitchL`: the same step in L. A row takes its length over that step rounded UP, spread evenly: the
 *    clumps' bar runs off both sides of a clump and joins the next.
 *  - `bandTicks`: the ticks the band fades in over from a clump's first tick, and out over before its last (the
 *    lead's word: rise-1's three, the sinking's last three).
 * PICK of the floors (tests/world/floors/raised.test.ts holds it): `plain`, the row where the pack holds none of the part's frames (so that a solid that
 * stops a body is never unseen): a flat along the spine in the plain wall's colours (WALL_LOOK.plain).
 */
const PIKE_PITCH = { px: 129.27, sizePx: 324, sizeL: 1.17 } as const;
export const PIKE_ROW = {
  part: 'body-la1-castellan-vane-pikes',
  rise: ['rise-1', 'rise-2', 'rise-3'],
  stand: 'stand-1',
  band: ['band-1', 'band-2', 'band-3'],
  keyTicks: 3,
  pitch: PIKE_PITCH,
  pitchL: PIKE_PITCH.px * PIKE_PITCH.sizeL / PIKE_PITCH.sizePx,
  bandTicks: 3,
} as const;

/**
 * THE BATTLEMENT GARGOYLE'S FALLEN BLOCK OF LAND 1 (game-plan/boss-cards/LA1-borderland-keep.md l.121 to
 * l.125; the lead's ruling of Dec 5, 2026, 9:02 AM MT: "the five pictures in land 1's pack, whole on landing,
 * cracked from the step a lane ends at it, then chunks, stones and grit as its life runs out, the contact
 * shadow as every solid of your painter"). Its frames in the walls' part (assets-src/walls-la1/block.py through
 * make.py). PICKS of the floors, the look values the plan does not name:
 *  - `shattered`: a block that went before its time (a dive ended against it, l.122, l.125 "the block bursting
 *    into chunks"): which heap lies over which share of the scene's show of a gone barrier (`t`): each heap
 *    until its share, the last to the end.
 *  - `spent`: a block whose time ran out, and one taken by a signature (the lead's yes of 9:14 AM MT: "A block
 *    taken by a signature drawn as spent"): it crumbles, no burst: stones, then grit.
 *  - `fadeFrom`: the share of that show from which what lies fades to nothing at its end.
 *  - `fall`: the block while it falls (game-plan/ENEMIES-bosses.md l.444, card S2: "Strike, 0.15 s: the block
 *    lands. Heavy."; l.442: "the block's shadow grows inside it as the fill closes"; the plan names no height and
 *    no share). `fromL`: how far over its place the block stands at the fall's first tick; it comes down as a
 *    thing let go, faster with every step, and is whole from that first tick (the lead's ruling of Dec 5, 2026,
 *    4:11 PM MT: "the faint first ticks go"). `shadowFrom`: the share of the lying block's shadow, in width and
 *    in darkness, that lies on the ground at THE TELL'S first tick (the same ruling: "the foot item is listed
 *    from the tells first tick ..., your painter grows the shadow through the tell"); it grows evenly to the
 *    whole as the block lands. PICK of the floors (that l.442 names no share): a small dark spot at first, so that it is seen to grow.
 */
export const FALLEN_BLOCK = {
  part: 'walls-la1',
  whole: 'block_whole',
  cracked: 'block_cracked',
  heaps: ['block_heap_chunks', 'block_heap_stones', 'block_heap_grit'],
  shattered: [{ heap: 0, until: 1 / 3 }, { heap: 1, until: 2 / 3 }, { heap: 2, until: 1 }],
  spent: [{ heap: 1, until: 1 / 2 }, { heap: 2, until: 1 }],
  fadeFrom: 0.8,
  fall: { fromL: 3, shadowFrom: 0.2 },
} as const;
