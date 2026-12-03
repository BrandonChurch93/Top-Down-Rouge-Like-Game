// The floor's own picks: how thick the land's decals lie on the field of LA1. No size or time of the rules
// is typed here: the tile's and the decals' sizes come from frames.json (made by assets-src/floor-la1/make.py
// from the pictures and from src/data by name), the player's word from `graphics_quality` of src/data.
//
// Every value below is a PICK of the floors' builder, by eye against the approved land painting
// references/approved/ LA1 (its meadow holds about 5 groups of paving, 8 worn patches and 4 clumps of
// flowers in 29 L2) and thinner than it, since the field must stay calm under a crowd
// (kit/03-ART-PIPELINE.md, the floors' block; LR330 point 1). No row of src/data holds them; they are asked
// of the lead as rows (work/reports/floors_builder.md, QUESTIONS).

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
}

/**
 * From the ground up: worn earth, then paving (each group over a stretch of worn earth of its own, so that the
 * wear joins the paving as in LA1), then loose stones, then flowers. PICK (see the head of the file).
 * A kind's cells are its own (a salt of the hash), so the kinds do not line up with each other.
 */
export const DECALS: readonly DecalKind[] = [
  { name: 'earth', frames: ['earth_a', 'earth_b', 'earth_c', 'earth_d', 'earth_e', 'earth_e'], cellL: 4.6, share: 0.45, turns: 'any', alpha: 1 },
  { name: 'paving', frames: ['paving_a', 'paving_b', 'paving_c', 'paving_d', 'paving_e'], cellL: 5.2, share: 0.42, turns: 'quarter', alpha: 1, under: ['earth_a', 'earth_b', 'earth_c', 'earth_d'], underShare: 0.8 },
  { name: 'stones', frames: ['stones_a', 'stones_b', 'stones_c', 'stones_d'], cellL: 3.1, share: 0.3, turns: 'none', alpha: 1 },
  { name: 'flowers', frames: ['flowers_yellow', 'flowers_violet', 'flowers_yellow'], cellL: 2.9, share: 0.34, turns: 'none', alpha: 1 },
];

/**
 * The share of the decals kept at each word of `graphics_quality` (GAME-PLAN-settings.md, line 41: it "scales
 * cosmetic dust, ambient particles and ground decals"; the plan names no share). PICK: all, half, a quarter;
 * the decals are the first thing the word thins (the lead's order of Q2), the base is never thinned.
 */
export const KEEP: Readonly<Record<string, number>> = { high: 1, medium: 0.5, low: 0.25 };

/**
 * The base is laid twice: once whole, and once more over it at this share of alpha, moved by these shares of a
 * tile. Each layer is the base mirrored and repeated, never stretched; the two together have no mirror line,
 * since no edge of one layer lies on an edge of the other. PICK of the floors' builder: one layer alone showed
 * its mirror lines as a four-fold figure where four tiles meet (MEASURED: tests/world/floors/readings.json,
 * "one layer alone"); the shares 0.382 and 0.618 are the two parts of the golden cut, as far from a half and
 * from each other's lines as a shift can be. The cost is one more layer the size of the view.
 */
export const SECOND_LAYER = { shiftX: 0.382, shiftY: 0.618, alpha: 0.5 } as const;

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
 * The shadow's soft edge is laid as this many discs, each smaller (the sink has no soft shape). PICK: two, the
 * least that is not a hard edge; a field can hold `gem_merge_over` gems and each step is one more shape.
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
 * A breakable prop as it breaks (kit/REQUESTS.md R17; the plan gives the break no picture and no time): it
 * is seen bursting where it stood for `burstS` seconds of the rules' clock, then as its wreck for `wreckS`,
 * which fades over its last `fadeShare`. PICK of the floors' builder: a burst as short as a hit's flash and a
 * wreck that is gone within a second, so that the loot it dropped is not hidden for long. The scene's own
 * time for a broken prop in its list (R17) ends the show earlier where it is shorter.
 */
export const BREAK = { burstS: 0.1, wreckS: 0.9, fadeShare: 0.5 } as const;

// ---------------------------------------------------------------------------------------------------
// The solid props (src/world/floors/solids.ts).

/**
 * How wide a solid's contact shadow is, as a share of its painted body's width (a wall: of its length). The
 * shadow itself is the plan's (game-plan/BALANCE-feel.md l.216). PICK of the floors' builder: a little wider
 * than the stone, so that it darkens the grass at its foot and is not seen as a shape of its own.
 */
export const SOLID_SHADOW = { wide: 1.15 } as const;

/**
 * Addendum 009 (kit/addenda/009-a-lords-ring.md, rule 3: "a short show made by code: the Builder's pick"):
 * a solid that a lord's lock cleared sinks to its foot and fades over this many ticks of the rules. The count
 * is the scene's pick as the lead mailed it on Dec 3, 2026, 3:06 AM MT ("sinks to its foot and fades over 30
 * ticks; no flash, no ring, no burst, no colour of danger, no sound, no new picture"); the plan names none.
 * It is read from the scene's own name as soon as the scene gives one (asked of F, Dec 3, 3:27 AM MT).
 */
export const CLEARED = { ticks: 30 } as const;
