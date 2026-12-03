// The floor's own picks: how thick the land's decals lie on the field of LA1. No size or time of the rules
// is typed here: the tile's and the decals' sizes come from frames.json (made by assets-src/floor-la1/make.py
// from the pictures and from src/data by name), the player's word from `graphics_quality` of src/data.
//
// Every value below is a PICK of the floors' builder, by eye against the approved land painting
// references/approved/ LA1 laid beside the floor at one size (the wide window's pixels a L). Since floor
// pass 4 (the lead's order of Dec 3, 2026, 5:07 AM MT: "the slabs toward LA1's flat tan squares in loose
// grids ... the wear's cover toward LA1's 0.34 at its cost") the field is laid toward LA1's own thickness and
// no longer thinner than it; `graphics_quality` thins it (KEEP below). No row of src/data holds these values.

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
   * (paving: its slabs keep LA1's set on a corner), or 'none' (painted with a side to it: only mirrored).
   */
  readonly turns: 'any' | 'quarter' | 'none';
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
}

/**
 * How solid the wear lies on the grass at its middle. PICK of the floors' builder, by eye beside the approved
 * LA1 at one size and MEASURED on it (assets-src/floor-la1/RECIPE.md, FLOOR 4, the wear): a third of LA1's
 * ground is worn by the pixel, but thinly: grass shows through nearly all of it. The tool's worn ground
 * (floor_earth_t7) is (205, 151, 78) and the base's grass about (133, 125, 42); at 0.52 the base's own blades
 * show through the whole of a path, and the worn pixels of the floor come to (171, 139, 65) where LA1's are
 * (177, 141, 69). Before pass 4: 0.72, which read as bare earth once the wear covered a third of the field.
 */
const WEAR_ALPHA = 0.52;

/**
 * From the ground up: the wear (broad worn paths, turned any way, so that they cross and join), then the
 * paving (each group over a patch of wear of its own, so that the wear joins the paving as in LA1), then
 * loose stones, then flowers. PICK (see the head of the file). The paving is not turned: its slabs are
 * seen from the front corner and steeply from above as LA1's, with a thin side face on their two lower
 * edges, and a turn would put that face on an upper edge. A kind's cells are its own (a salt of the hash),
 * so the kinds do not line up.
 */
export const DECALS: readonly DecalKind[] = [
  { name: 'wear', frames: ['wear_a', 'wear_b', 'wear_c', 'wear_d', 'wear_e', 'wear_b'], cellL: 4.5, share: 0.8, turns: 'any', alpha: WEAR_ALPHA },
  { name: 'paving', frames: ['paving_a', 'paving_b', 'paving_c', 'paving_d', 'paving_e', 'paving_f'], cellL: 2.3, share: 0.95, turns: 'none', alpha: 1, under: ['wear_e'], underShare: 0.7, underAlpha: WEAR_ALPHA, stretchL: 6.9, stretchShare: 0.5, thin: 0.3 },
  { name: 'stones', frames: ['stones_a', 'stones_b', 'stones_c', 'stones_d'], cellL: 3.1, share: 0.3, turns: 'none', alpha: 1 },
  { name: 'flowers', frames: ['flowers_yellow', 'flowers_violet', 'flowers_yellow'], cellL: 2.9, share: 0.34, turns: 'none', alpha: 1 },
];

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
 * assets-src/props-la1/make.py into things.json); the plan sizes it for a rider and an enemy only (0.75 L),
 * so its width under a thing is a PICK: a little wider than the body that stands on it, so that it shows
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
