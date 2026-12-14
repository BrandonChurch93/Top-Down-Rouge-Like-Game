// THE LOOK SETTINGS OF THE LIGHT AND THE GRADE, a land at a time (seat Q5, piece P6 of work/SAMPLE-MAP.md, section
// 1.9; the lead's fb38 of Dec 10, 2026, 4:40 PM MT: "in src/core/look/ (the look settings, one owner at a time:
// you)"). kit/03-METHOD.md l.152: "The values of the light are the quality team's look settings and are tuned on
// the look sample." kit/04-LOOK.md, section 3: "A key light direction, a colour temperature, a fill and a rim are
// UNKNOWN: no plan file states them. The Builder reads them from the approved land pictures at the look sample,
// sets one light preset for each land, and logs each".
//
// EVERY VALUE HERE IS A WORKING PICK, NOT A NUMBER OF THE GAME: nothing of the rules reads this file, and no value
// of it is called finished before Brandon has approved the look sample (the guard of fb8). Each is read from a
// picture or a file named beside it; the reading itself is tests/world/light/dev/read-land.py and its record
// tests/world/light/proof/. To undo a land: its line of PRESETS (a land without one is not lit at all).
//
// It reads no clock, no random number and no state: plain values.

/** A colour as three shares of one, red, green, blue, in the colour space of the pictures themselves. */
export type Rgb = readonly [number, number, number];

/** A kind of light a thing of the field gives. */
export interface LightOf {
  /** Its colour at full strength, as shares of one. */
  readonly colour: Rgb;
  /** How far beyond the thing's own shape it lights the ground, in L. */
  readonly reachL: number;
  /** Its strength at the thing: what it adds to the light there, as a share of one. */
  readonly gain: number;
}

/** The light preset and the grade of one land. */
export interface LandLook {
  /**
   * The light where no weapon lights: what the floor and the figures are multiplied by, before the grade.
   * It is at most one a channel, so the land's own painting is the brightest the floor can be.
   */
  readonly ambient: Rgb;
  /** The land's grade: a colour the lit picture is multiplied by, floor and figures alike. */
  readonly grade: Rgb;
  /**
   * The side the land's key light throws a shadow to ON THE SCREEN, a unit vector (x to the right, y down): a
   * shadow of a standing thing falls from its foot this way.
   */
  readonly keyTo: { readonly x: number; readonly y: number };
  /** The light of a live shape of one of the player's weapons. */
  readonly weapon: LightOf;
  /** The light of a gem lying on the field. */
  readonly gem: LightOf;
  /**
   * The most all the lights together add at one place, above the ambient light (its largest channel; the hue is
   * kept): three weapons live at once do not add up to a glare.
   */
  readonly most: number;
  /**
   * How lights that meet at one place go together. Absent: each is added to the others, up to `most`. With the
   * many lights of a late build that sum stands at `most` over a wide flat field. `strongest`: the strongest
   * alone, channel by channel, so the light stays about each weapon however many burn (an offer of the light's
   * owner, in no land's look until the lead says so).
   */
  readonly meet?: 'strongest';
  /**
   * The share of the light above white that is laid back over the floor as a glow (the floor alone; no figure).
   * Whatever this says, the glow never passes the plan's `weapon_ground_alpha_max` (src/world/light/table.ts).
   */
  readonly glow: number;
  /**
   * The coded cast shadow of a standing body, in shares of the body's own radius: its half length along the
   * key's side, its half width across, how far its middle lies from the foot; and its strength as a share of the
   * plan's contact shadow's own (so no second number of a shadow's darkness is typed).
   */
  readonly shadow: {
    readonly longR: number; readonly wideR: number; readonly offR: number; readonly ofContact: number;
    /**
     * A second coded shadow, a pool at the body's foot (the lead's fb40 of Dec 10, 2026: "On SC1 every body
     * stands on a small dark pool at its feet"), lying across the screen: its half width and half depth in
     * shares of the body's radius, its strength as a share of the plan's contact shadow's own. Absent: none.
     */
    readonly pool?: { readonly wideR: number; readonly deepR: number; readonly ofContact: number };
    /**
     * Bodies that stand together share one shadow's darkness (the lead's fb41 of Dec 10, 2026, condition 1:
     * in a thick crowd the shadows of many bodies, one over the other, run into one dark mass). A body stands
     * together with every other body of the field whose foot is nearer than `reachR` times the sum of the two
     * radii; each of n that stand together is laid at 1 - (1 - its own) ^ (1 / n): n such, one over the other,
     * are as dark as one alone. Absent: every shadow at its own strength, however many meet.
     */
    readonly together?: { readonly reachR: number };
  };
  /** The side of one cell of the light's table on the ground, in L: the light is no finer than this. */
  readonly cellL: number;
  /**
   * The share of a weapon's light that is laid under the player's Flashing `reduced` (game-plan/
   * GAME-PLAN-settings.md l.36, "`reduced` caps luminance pulses"): a weapon's light comes and goes with its
   * shape, a pulse of luminance. Above nothing and under one; `off` lays none of it and `on` all of it.
   */
  readonly reducedShare: number;
  /**
   * How long a weapon's light takes to come and to go, in seconds of the rules (rule 28 of the light's tests):
   * a shape of a weapon is live from one tick of the rules to another, many for one tick alone, and a light
   * that stands whole on that tick and is gone on the next is a flash over the ground about it. The weapons'
   * light of a cell of the ground moves from one tick of the rules to the next by no more than the look's
   * `most` over the ticks of `riseS` and one, upwards, and over the ticks of `fallS` and one, downwards: a
   * light takes those times to come and to go. Absent: a light comes and goes with its shape, as before.
   */
  readonly ease?: { readonly riseS: number; readonly fallS: number };
}

/**
 * LAND 1, BORDERLAND KEEP. Read from the approved land picture `assets-src/pictures/original/Dusk Knight -
 * Approved - LA1 - Land 1 Borderland Keep - 1672x941.png` (LA1), beside SC1 and FX7-1.
 *  - ambient: PICK, WHITE. The floor of this land is painted from LA1 and already holds its daylight: read by
 *    tests/world/light/dev/read-land.py on Dec 10, 2026, the ground of a still of the game stands within five of
 *    255 a channel of LA1's own ground (the record: tests/world/light/proof/read-land.json). An ambient under
 *    white takes the ground AWAY from LA1 (with ACE2's own, research/motion-test/README.md "0.90/0.875/0.82",
 *    by a tenth and more), so the day is left as painted. What this costs: a tint can only darken, so with a
 *    white ambient no figure is lit by a weapon; the ground is, by the glow.
 *  - grade: PICK, white, for the same reading: there is nothing of the ground for a grade to move towards LA1.
 *  - keyTo: PICK. Read from LA1's stone (read-land.py): the shaded faces of its blocks lie DOWN the page from
 *    the lit ones; whether they lean left or right is not settled by the reading (the reader says a little
 *    left, the eye on the single blocks a little right). SC1's bodies throw their pools down the page and a
 *    little to the right: that is taken.
 *  - temperature, read and not yet used by any value: LA1's lit stone is a little warm (red over blue 1.09) and
 *    its shaded stone warmer still (1.21): a near white key and warm shades, no cool fill.
 *  - weapon: PICK, a warm light (FX7-1's steel and embers; ACE2: "fire lights the ground and the enemies near it").
 *  - gem: PICK: ON THIS DAY LAND A GEM GIVES NO LIGHT (gain nothing; asked of the lead in FB36 of Dec 10, 2026,
 *    7:04 PM MT, built on until he says no). ACE2 says "gems give small cool lights", and early in a level each
 *    has a small halo; late, with hundreds lying, the halos meet into a pale veil over the ground and the glow
 *    grows to the whole view, the dear part of the light's cost (tests/world/light/proof/, the gems' leaf).
 *    kit/03-METHOD.md l.152 names the player's weapons alone. The colour and the reach stay for a dark land.
 *  - most, glow, cellL: PICKS, mine; no file names them. The glow's ceiling is the plan's (game-plan/
 *    BALANCE-weapons.md l.1211, `weapon_ground_alpha_max`), read by its name where the glow is made.
 *  - reducedShare: PICK, the share the bodies' hit flash is laid at under Flashing reduced (src/world/bodies/
 *    plan.ts, HIT_LOOK.reducedAlpha, ruled in BUILD-47 and BUILD-49: "about a third of on's, never above
 *    half"); no line of the plan gives a share for a light.
 *  - ease: PICK, mine (rule 28 of the light's tests; asked of the lead in FB39 of Dec 10, 2026, built on until
 *    he says no). No line of the plan gives a light's times. The fall is the time the scene keeps the picture
 *    of a short show on after its tick (src/scenes/level/kinds.ts l.1342, SHAPE_KEPT_S), so a thread's light
 *    dies with its picture; the rise is the length of the plan's hit pulse (game-plan/GAME-PLAN-settings.md
 *    l.96, "0.05 s local warm-white hit pulse"). To undo: this one line; the light then comes and goes with
 *    its shape, as before.
 *  - shadow: THE THIRD WAY of the shadows' leaf (tests/world/light/proof/, "the coded shadow three ways on a
 *    crowd beside SC1"), the lead's fb41 of Dec 10, 2026, 6:35 PM MT: "YES, the third: the pool at the foot
 *    holds the body to the ground, and the thrown oval stays pale. A WORKING PICK, not approved". PICKS by eye,
 *    its values, from SC1 beside the game at the same size; each strength is a share of the plan's
 *    contact shadow's own (game-plan/BALANCE-feel.md l.216). `together`: THE CURE OF THE CROWD (rule 19 of the
 *    light's tests), offered to the lead on the leaf of the thickest crowd of the first level and asked in
 *    FB36 of Dec 10, 2026, 7:04 PM MT; built on until he says no. PICK by eye of the leaf of FB36, its reach
 *    (1, 1.5 and 2 looked at): at 1 a body at a horde's rim keeps its pool.
 */
const LA1: LandLook = {
  ambient: [1, 1, 1],
  grade: [1, 1, 1],
  keyTo: { x: 0.352, y: 0.936 },
  weapon: { colour: [1, 0.78, 0.5], reachL: 3, gain: 0.3 },
  gem: { colour: [0.6, 0.85, 1], reachL: 0.9, gain: 0 },
  most: 0.3,
  glow: 0.5,
  shadow: { longR: 1.8, wideR: 1, offR: 0.8, ofContact: 1.2, pool: { wideR: 1.9, deepR: 0.85, ofContact: 2.4 }, together: { reachR: 1 } },
  cellL: 0.5,
  reducedShare: 0.35,
  ease: { riseS: 0.05, fallS: 0.1 },
};

/** The presets, by the land's code as the levels name it (`LA1.1` is of `LA1`). A land not named here is not lit. */
const PRESETS: Readonly<Record<string, LandLook>> = { LA1 };

/** The look of the land of a level (its id, `LA1.1`, or the land's code): null where the land has no preset yet. */
export function landLook(level: string): LandLook | null {
  const dot = level.indexOf('.');
  return PRESETS[(dot < 0 ? level : level.slice(0, dot)).toUpperCase()] ?? null;
}
