// THE LIGHT AND THE GRADE (seat Q5, piece P6 of work/SAMPLE-MAP.md, section 1.9; the lead's fb38 of Dec 10, 2026,
// 4:40 PM MT; kit/03-METHOD.md l.152 to l.154; kit/04-LOOK.md, sections 3 and 5). What src/world/light/ lays and
// answers, held on a run of the real rules at the first level of the first land (no level's number is typed: the
// first land of the data, its level one by the contract's own count). No picture is drawn here: the light is a
// small table of colours the floor is multiplied by and the figures are tinted by, so its values are read as
// numbers. Not about the view: the bed lays its view at 1 BY NAME (the contract's ZOOM_NONE), and the one test
// that is about the view rides at the data's `field_zoom_start` as it stands and at the whole view.
// THE RULES HELD (each from a line of the kit or of the form agreed with the scene's builder on Dec 10, 2026,
// 4:48 to 4:54 PM MT, kit/REQUESTS.md R2):
//   1. it reads the state and changes nothing in it; the same state gives the same light (no clock, no random number);
//   2. set off, every answer is white and both nodes are hidden: the picture is today's;
//   3. the floor and a figure standing on it are given ONE light: the tint asked at a place is the colour the
//      floor's map holds there;
//   4. where no weapon lights, the light is the land's ambient light times its grade, on floor and figure alike;
//   5. a live shape of a weapon of the player's lights the ground and the bodies near it (kit/03-METHOD.md l.152):
//      brighter at the shape than far from it, never darker than without it, never above white;
//   6. the kinds that give light themselves, and the kinds drawn after the light (marks, shots, the bars), are
//      answered white whatever the light: they are "not changed by it" (l.152) even if asked;
//   7. the named fallback (l.154): no light map; the grade alone on floor and figures, and the coded shadows stay;
//   8. the coded shadows: one for the knight and one for each body of the field in view, in the plan's own
//      contact-shadow colour (read by its name), each falling to the side the land's key light throws it;
//   9. a land with no preset is not lit: white, as set off;
//  10. the map covers the whole view at the closer start and at the whole view;
//  11. nothing is laid for no picture: a table that is white all over lays no map (a floor times one is the
//      floor), and the glow's quad lies over the cells that hold any glow and no farther (in software a quad
//      over the whole view cost a fifth and more of a picture, tests/world/light/proof/, the first sheet);
//  12. the glow the lights lay over the ground never passes the plan's most opacity of a weapon's ground effect
//      (`weapon_ground_alpha_max`, game-plan/BALANCE-weapons.md l.1211, read by its name), however many lights
//      meet and however strong the look makes them: a ground danger mark under it reads. (Three weapons live
//      at once washed the ground out on the first stills, Dec 10, 2026.)
//  16. a pool at the foot (the lead's fb40 of Dec 10, 2026, 5:52 PM MT: "On SC1 every body stands on a small
//      dark pool at its feet"; one of the three ways of the shadows' leaf): where the land's look names one,
//      each body in view has a second coded shadow after its thrown one, its middle the body's foot, lying
//      across the screen with no turn, its sides the look's shares of the body's radius, in the plan's
//      contact-shadow colour; a look that names none lays one a body, as before.
//  17. the bodies near a weapon are lit by a second, ADDED laying (the lead's fb40 (a) of Dec 10, 2026, 5:52 PM
//      MT: kit/03-METHOD.md l.152 asks that the weapons light "the ground and the bodies near them", and under a
//      white ambient a tint can only darken). `more(x, y, kind)` (R2's one line more, agreed with the scene's
//      builder at 5:55 PM MT: asked once an item right after `at`, each part laid once more over itself, ADDED,
//      its colour times this value): the colour to add, 0xRRGGBB, 0 where nothing is added. It is THE GLOW THE
//      GROUND IS GIVEN AT THAT PLACE (one light on the floor and on the figure standing on it), so it lies
//      under the same cap as the glow (rule 12); it is 0 far from every light, 0 for the kinds that give light
//      themselves and for the kinds drawn after the light, 0 in the named fallback and set off; and the
//      player's words govern it as they govern the glow.
//  18. THE FIRST LAND'S OWN LOOK LAYS THE SHADOWS OF THE THIRD WAY (the lead's fb41 of Dec 10, 2026, 6:35 PM MT, on
//      the shadows' leaf: "YES, the third: the pool at the foot holds the body to the ground, and the thrown
//      oval stays pale. A WORKING PICK, not approved"): the look of the first land names a pool, the pool is
//      the darker of the two and the thrown one the paler, and a light made with no look handed lays both for
//      every body in view.
//  19. BODIES THAT STAND TOGETHER DO NOT STACK THEIR SHADOWS INTO ONE BLACK MASS (the lead's fb41, condition 1:
//      "say whether the thrown ovals run into one dark mass, and if they do, offer a cure"; they do, on the
//      thickest crowd of the first level, tests/world/light/proof/). Where the look names `together`, a body
//      stands together with every other body of the field whose foot is nearer than `reachR` times the sum of the
//      two radii; each of n that stand together is laid at the share that makes n such shadows, one over the
//      other, as dark as one alone: 1 - (1 - its own) ^ (1 / n), the thrown one and the pool alike. A body
//      that stands alone is laid as before; a look that names none lays all as before.
//  20. THE QUADS FOLLOW THE TABLE FROM ONE PICTURE TO THE NEXT. The glow's quad lies over the box of the cells
//      that glow, and that box moves and changes its size with the lights; the map's with the table. A quad
//      that keeps the corners of the picture before lays the glow beside its lights (seen on a still of
//      Dec 10, 2026, 6:47 PM MT: a second look offered to one page laid the gems' halos away from the gems).
//      Held on the quads' own bounds, which the drawing lays them by: after every picture the glow's quad is
//      as many cells wide and high as the glow's box, and the map's as the table.
//  21. ON THE FIRST LAND, A DAY LAND, A GEM GIVES NO LIGHT (a PICK of this seat, asked of the lead in FB36 of
//      Dec 10, 2026, 7:04 PM MT and built on it until he says no; kit/03-METHOD.md l.152 names the player's
//      weapons alone). Late in a level hundreds of gems lie, their halos meet and lay a pale veil over the
//      ground, and the glow's quad grows to the whole view (tests/world/light/proof/, the gems' leaf). The
//      look keeps the gem's line for the dark lands. And a light that gives nothing is not a light: it is not
//      read into the table and not counted.
//  22. THE FIRST LAND'S OWN LOOK NAMES THE CURE OF RULE 19 (a PICK of this seat, asked of the lead in FB36 of
//      Dec 10, 2026, 7:04 PM MT and built on it until he says no; his fb41: "if they do, offer a cure"): a
//      light made with no look handed lays the shadows of bodies that stand together paler, by the look's own
//      reach, and a body alone as before.
//  23. A PICTURE IS THE PICTURE OF ITS OWN STATE AND VIEW, WHATEVER WAS LAID BEFORE IT (the class of rule 20;
//      found by the check of a game in play, tests/world/light/proof/in-play.json: on the thickest crowd of
//      the first level the lit still after 30 pictures differed from a fresh page's in 17 px by 1 of 255.
//      MEASURED cause, Dec 10, 2026, 7:22 PM MT: the pictures the map and the glow are laid from kept the
//      size of the widest table laid before, so the drawing's filter read the same cells at other fractions
//      of a larger picture). They are as large as a light that laid nothing before makes them, and hold the
//      same bytes.
//  24. LIGHTS THAT MEET (an OFFER of this seat, in no land's look until the lead says so; found on the leaves
//      of a boss's danger mark, tests/world/light/proof/: with the fourteen lights of a late build each
//      added to the others the light stands at the look's most over a wide flat field, and kit/03-METHOD.md
//      l.152 asks for the ground and the bodies NEAR the weapons). Where a look says `meet: 'strongest'`, the
//      table of two lights is, cell by cell and channel by channel, the larger of the tables of each alone;
//      a look that says nothing adds them, as before.
//  28. A WEAPON'S LIGHT COMES, GOES AND MOVES OVER THE LOOK'S TIMES, BY THE RULES' TICKS (MY FAULT, found on
//      Dec 10, 2026, 9:35 PM MT by the first reading of the light IN TIME: until then it was judged on stills
//      alone. MEASURED on replays/la1-1-death.json, wide, every step: of the 2,049 shapes the light saw live,
//      653 were live for ONE tick (a thread, a burst: a show of the rules, whose picture the scene keeps on a
//      short time after its tick, src/scenes/level/kinds.ts SHAPE_KEPT_S) and 418 for nine (a swing); the
//      light stood whole on the first tick and was gone on the tick after the last, so the ground's glow
//      about the knight flashed some five times a second). Where a look names `ease`, the weapons' light of
//      a cell of the ground moves from one tick of the rules to the next by no more than the look's most over
//      the ticks of `riseS` and one, upwards, and over the ticks of `fallS` and one, downwards (each channel
//      by the weapon's colour): a light takes those times to come and to go, and one that leaps or sweeps is
//      followed. The light's one memory is its last picture's light and that picture's tick of the rules (no
//      wall clock: on the same tick, under a hand, it stands as the world does), so the same ticks seen give
//      the same light. A light that saw no tick before (its first picture, or a tick earlier than its last:
//      another run) lays the picture of its state alone, as before: a still laid by a fresh light is the
//      light at rest. A look that names no `ease` is laid as before. This is the one thing rule 23 gives way
//      to: what was laid before moves no picture but by the weapons' light of the tick before.
// THE PLAYER'S WORDS (game-plan/GAME-PLAN-settings.md; handed to the light by `setWords`, each for itself, as the
// scene hands them to its painters; null or absent is the setting's own start):
//  13. `vfx_brightness_pct` (l.34: "Dims player weapon, explosion and mutation layers without dimming ...
//      pickups or the knight"; BALANCE-weapons.md l.1209): a weapon's light is its light times the slider; a
//      gem's is not touched; nothing else of the picture is dimmed by it;
//  14. `flashing` (l.36: "`reduced` caps luminance pulses ...; `off` removes all flashes"): a weapon's light
//      comes and goes with its shape, a pulse of luminance: `off` lays none of it, `reduced` the look's share
//      of it (a PICK of the look: no line of the plan gives the share), `on` all of it;
//  15. `graphics_quality` (l.41, a cosmetic layer scaled by the tier): `low` is the named fallback (no light
//      map; the grade and the coded shadows stay), `medium` and `high` lay the map. A PICK.
//  27. A WORD TAKES ITS SHARE WHERE THE LIGHTS STAND AT THE LOOK'S MOST TOO (found on the leaf of the player's
//      words, tests/world/light/proof/words-leaf.json, Dec 10, 2026, 9:14 PM MT: at the low end of Effect
//      brightness the light still added more than the slider's share of what it adds with no word. MEASURED
//      cause: the share was taken from each weapon's light BEFORE the lights of a place were held under the
//      look's `most`, so where they stood at the most together the slider took nothing away). The plan's line
//      is of what is drawn (game-plan/BALANCE-weapons.md l.1209: "every weapon effect's opacity is multiplied
//      by the player's slider"): the weapons' light of a place, as it is laid with no word, times the share.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, buildModules, createSim, firstRideStart, viewOf } from '../../../src/sim/index';
import type { Sim, State } from '../../../src/sim/index';
import { levelId } from '../../../src/sim/contract/data';
import { lineColour, lineNumber } from '../../../src/world/bodies/plan';
import { landLook } from '../../../src/core/look/index';
import type { Sprite } from 'pixi.js';
import type { LandLook } from '../../../src/core/look/index';
import { AFTER_LIGHT, GIVES_LIGHT, WHITE, createLightTable, viewOfState } from '../../../src/world/light/table';
import { holdUntil } from '../floors/dev/courtyard-ride';

// The half that lays the table holds PixiJS, which only wants a `navigator` to be imported under Node
// (tests/scenes/level/view.test.ts, the same habit): no canvas is made and nothing is drawn.
type LightModule = typeof import('../../../src/world/light/index');
let createLevelLight: LightModule['createLevelLight'];
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  ({ createLevelLight } = await import('../../../src/world/light/index'));
});

/**
 * THE BED'S DUSK. The first land's own ambient light may be white (its floor holds its day already), and under a
 * white ambient no tint tells a lit place from an unlit one. The rules of the mechanism are held on the land's
 * own look with its ambient set under white: a value of this bed, of no land and of no rule of the game. And
 * its gems give a light, a share of a weapon's (the first land's own give none, rule 21; the rules of a gem's
 * light are held for the dark lands): the bed's own share, of no land.
 */
const DUSK: readonly [number, number, number] = [0.5, 0.5, 0.5];
const dusk = (level: string): ReturnType<typeof landLook> => {
  const look = landLook(level);
  return look === null ? null : { ...look, ambient: DUSK, gem: { ...look.gem, gain: look.weapon.gain / 3 } };
};

const SEED = 20261202;
/** The window of the bed: the wide one's sides over each other (config/showcase.json); no number of the game. */
const ASPECT = 1920 / 1080;
/** The longest the bed waits for a live shape of a weapon, in seconds of the rules: the test's own patience. */
const WAIT_S = 30;
const RIDE_MS = 120_000;

function start(view: 'one' | 'data'): Sim {
  const level = levelId({ land: levels[0]!.number, level: 1 });
  const s = { ...firstRideStart(), level, view: viewOf(ASPECT) };
  return createSim(view === 'one' ? { ...s, fieldZoomStart: ZOOM_NONE } : s, SEED, 'computer', buildModules());
}

/** The run held still until a shape of a weapon is live and a body of the field stands in the view. */
function bed(view: 'one' | 'data' = 'one'): Sim {
  const sim = start(view);
  const hz = settingNumber('sim_step_hz');
  for (let s = 1; s <= WAIT_S; s++) {
    holdUntil(sim, s);
    for (let k = 0; k < hz && !ready(sim.state); k++) sim.step([]);
    if (ready(sim.state)) return sim;
  }
  throw new Error(`no step of the first ${WAIT_S} s holds a live shape of a weapon and a body in view`);
}
/** The bed ridden on until a gem lies in the view beside a live shape (the walk of the case of the gems' light, lifted as it stood there); the case asks that it does. */
function bedWithGem(): Sim {
  const sim = bed();
  const hz = settingNumber('sim_step_hz');
  for (let k = 0; k < WAIT_S * hz && !(ready(sim.state) && gemInView(sim.state)); k++) sim.step([]);
  return sim;
}
function ready(state: State): boolean {
  return state.run.overlay === null && state.shapes.some((s) => s.phase === 'live') && inView(state).length > 0;
}
function inView(state: State): State['enemies'] {
  const v = state.view;
  return state.enemies.filter((e) => Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2);
}
/** Whether a gem of the field lies in the view (lifted from the case of the gems' light, as it stood there). */
const gemInView = (s: State): boolean => s.field.gems.some((g) => Math.abs(g.pos.x - s.view.x) < s.view.w / 2 && Math.abs(g.pos.y - s.view.y) < s.view.h / 2);
const rgb = (c: number): [number, number, number] => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const luma = (c: number): number => rgb(c).reduce((a, b) => a + b, 0);
/** A place of the view far from every live shape: the corner of the view farthest from them all. */
function farPlace(state: State): { x: number; y: number } {
  const v = state.view;
  const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => ({ x: v.x + (sx! * v.w) / 2, y: v.y + (sy! * v.h) / 2 }));
  const mids = state.shapes.filter((s) => s.phase === 'live').map((s) => middleOf(s.shape));
  return corners.map((c) => ({ c, d: Math.min(...mids.map((m) => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((a, b) => b.d - a.d)[0]!.c;
}
function middleOf(shape: State['shapes'][number]['shape']): { x: number; y: number } {
  if (shape.kind === 'capsule') return { x: (shape.x0 + shape.x1) / 2, y: (shape.y0 + shape.y1) / 2 };
  return { x: shape.x, y: shape.y };
}

describe('the light and the grade of a level (kit/03-METHOD.md l.152 to l.154; kit/REQUESTS.md R2)', () => {
  it('reads the state and changes nothing in it; the same state gives the same light, twice', () => {
    const sim = bed();
    const before = JSON.stringify(sim.state);
    const a = createLevelLight(), b = createLevelLight();
    a.begin(sim.state, 0, viewOfState(sim.state, 1920, 1080), false);
    expect(JSON.stringify(sim.state)).toBe(before);
    b.begin(sim.state, 0, viewOfState(sim.state, 1920, 1080), false);
    a.begin(sim.state, 0, viewOfState(sim.state, 1920, 1080), false);
    expect(a.facts()).toEqual(b.facts());
    expect([...a.mapBytes()]).toEqual([...b.mapBytes()]);
    expect(a.shadows()).toEqual(b.shadows());
  }, RIDE_MS);

  it('set off: every answer is white and both nodes are hidden', () => {
    const sim = bed();
    const light = createLevelLight();
    light.setShown(false);
    light.begin(sim.state, 0, viewOfState(sim.state, 1920, 1080), false);
    const m = middleOf(sim.state.shapes.find((s) => s.phase === 'live')!.shape);
    expect(light.at(m.x, m.y, 'enemy')).toBe(WHITE);
    expect(light.at(sim.state.view.x, sim.state.view.y, 'solid')).toBe(WHITE);
    expect(light.node.visible).toBe(false);
    expect(light.nodeBefore.visible).toBe(false);
  }, RIDE_MS);

  it('gives the floor and a figure on it one light: the tint asked at a place is the colour the map holds there; far from every weapon it is the land\'s ambient light times its grade', () => {
    const sim = bed();
    const light = createLevelLight();
    const view = viewOfState(sim.state, 1920, 1080);
    light.begin(sim.state, 0, view, false);
    const look = landLook(levelId(sim.state.meta.level))!;
    expect(look, 'the first land has a preset').not.toBeNull();
    const far = farPlace(sim.state);
    // a little inside the view, so that the place is the map's own
    const p = { x: far.x + (sim.state.view.x - far.x) / 100, y: far.y + (sim.state.view.y - far.y) / 100 };
    expect(light.at(p.x, p.y, 'enemy')).toBe(light.mapAt(p.x, p.y));
    const still = rgb(light.at(p.x, p.y, 'enemy'));
    const want = look.ambient.map((a, k) => Math.round(Math.min(a * look.grade[k]!, 1) * 255));
    expect(still).toEqual(want);
    // every kind of the field and of the bodies that gives no light of its own is given the same
    for (const kind of ['solid', 'prop', 'arenaWall', 'gem', 'coin', 'pickup', 'chest', 'rider']) expect(light.at(p.x, p.y, kind), kind).toBe(light.at(p.x, p.y, 'enemy'));
  }, RIDE_MS);

  it('a live shape of a weapon lights the ground and the bodies near it: brighter at the shape than far from it, nowhere darker than the ambient light, nowhere above white', () => {
    const sim = bed();
    const light = createLevelLight(dusk);
    light.begin(sim.state, 0, viewOfState(sim.state, 1920, 1080), false);
    const m = middleOf(sim.state.shapes.find((s) => s.phase === 'live')!.shape);
    const far = farPlace(sim.state);
    const inside = { x: far.x + (sim.state.view.x - far.x) / 100, y: far.y + (sim.state.view.y - far.y) / 100 };
    const near = light.at(m.x, m.y, 'enemy'), away = light.at(inside.x, inside.y, 'enemy');
    expect(luma(near), 'at the shape').toBeGreaterThan(luma(away));
    for (const [k, c] of rgb(near).entries()) expect(c, `channel ${k} at the shape`).toBeGreaterThanOrEqual(rgb(away)[k]!);
    const bytes = light.mapBytes();
    const ambient = rgb(away);
    for (let i = 0; i < bytes.length; i += 4) {
      for (let k = 0; k < 3; k++) {
        if (bytes[i + k]! < ambient[k]!) throw new Error(`the map's cell ${i / 4} is darker than the ambient light: ${bytes[i + k]} < ${ambient[k]}`);
      }
      expect(bytes[i + 3]).toBe(255);
    }
    // and the floor there is the figure's light: one table
    expect(light.mapAt(m.x, m.y)).toBe(near);
  }, RIDE_MS);

  it('answers white for the kinds that give light themselves and for the kinds drawn after the light, whatever the light there', () => {
    const sim = bed();
    const light = createLevelLight(dusk);
    light.begin(sim.state, 0, viewOfState(sim.state, 1920, 1080), false);
    const far = farPlace(sim.state);
    const p = { x: far.x + (sim.state.view.x - far.x) / 100, y: far.y + (sim.state.view.y - far.y) / 100 };
    expect(light.at(p.x, p.y, 'enemy'), 'the bed bites: a figure there is not white').not.toBe(WHITE);
    expect(GIVES_LIGHT.length).toBeGreaterThan(0);
    expect(AFTER_LIGHT.length).toBeGreaterThan(0);
    for (const kind of [...GIVES_LIGHT, ...AFTER_LIGHT]) expect(light.at(p.x, p.y, kind), kind).toBe(WHITE);
    // the words of kit/03-METHOD.md l.152: marks, enemy shots and the outline pair are not changed by the light
    for (const kind of ['arena', 'warning', 'hazard', 'ring', 'shot']) expect(AFTER_LIGHT, kind).toContain(kind);
  }, RIDE_MS);

  it('the named fallback: no light map, the grade alone on floor and figures, the coded shadows as with the light', () => {
    const sim = bed();
    const light = createLevelLight();
    const view = viewOfState(sim.state, 1920, 1080);
    light.begin(sim.state, 0, view, false);
    const withLight = light.shadows();
    light.setMap(false);
    light.begin(sim.state, 0, view, false);
    const look = landLook(levelId(sim.state.meta.level))!;
    const grade = (Math.round(look.grade[0] * 255) << 16) | (Math.round(look.grade[1] * 255) << 8) | Math.round(look.grade[2] * 255);
    const m = middleOf(sim.state.shapes.find((s) => s.phase === 'live')!.shape);
    expect(light.at(m.x, m.y, 'enemy')).toBe(grade);
    expect(light.mapAt(m.x, m.y)).toBe(grade);
    expect(light.facts().map).toBe(false);
    expect(light.shadows()).toEqual(withLight);
    expect(withLight.length).toBeGreaterThan(0);
  }, RIDE_MS);

  it('the coded shadows: the knight\'s and one for each body of the field in view, in the plan\'s contact-shadow colour, each thrown to the side of the land\'s key light', () => {
    const sim = bed();
    const light = createLevelLight();
    light.begin(sim.state, 0, viewOfState(sim.state, 1920, 1080), false);
    const look = landLook(levelId(sim.state.meta.level))!;
    const shadows = light.shadows();
    const bodies = [{ id: -1, pos: sim.state.rider.pos }, ...inView(sim.state)];
    expect(Math.hypot(look.keyTo.x, look.keyTo.y)).toBeCloseTo(1, 6);
    for (const b of bodies) {
      const s = shadows.find((q) => q.of === (b.id < 0 ? 'rider' : 'enemy') && q.id === b.id);
      if (!s) throw new Error(`no shadow of the body ${b.id}`);
      expect(s.colour).toBe(lineColour('contact_shadow_rgb'));
      expect(s.alpha).toBeGreaterThan(0);
      expect(s.alpha).toBeLessThanOrEqual(1);
      // its middle lies from the body's foot toward where the key throws it, and nowhere else
      const dx = s.x - b.pos.x, dy = s.y - b.pos.y, far = Math.hypot(dx, dy);
      expect(far).toBeGreaterThan(0);
      expect((dx * look.keyTo.x + dy * look.keyTo.y) / far).toBeCloseTo(1, 6);
    }
  }, RIDE_MS);

  it('a pool at the foot where the look names one: after each body\'s thrown shadow, at its foot, across the screen; none named, one a body as before', () => {
    const sim = bed();
    const look = landLook(levelId(sim.state.meta.level))!;
    const view = viewOfState(sim.state, 1920, 1080);
    const bodies = [{ id: -1, pos: sim.state.rider.pos, radius: settingNumber('rider_body_radius_L') }, ...inView(sim.state)];
    // a look with no pool: one shadow a body, each the thrown one
    const { pool: _none, ...thrownAlone } = look.shadow;
    const plain = createLevelLight(() => ({ ...look, shadow: thrownAlone }));
    plain.begin(sim.state, 0, view, false);
    for (const b of bodies) expect(plain.shadows().filter((q) => q.id === b.id).map((q) => q.part)).toEqual(['thrown']);
    // a look with a pool: the thrown one as it was, then the pool
    const pool = { wideR: 0.75, deepR: 0.25, ofContact: 1.25 };
    const pooled = createLevelLight(() => ({ ...look, shadow: { ...thrownAlone, pool } }));
    pooled.begin(sim.state, 0, view, false);
    expect(pooled.facts().shadows).toBe(pooled.shadows().length);
    for (const b of bodies) {
      const of = pooled.shadows().filter((q) => q.id === b.id);
      expect(of.map((q) => q.part)).toEqual(['thrown', 'pool']);
      expect(of[0]).toEqual(plain.shadows().find((q) => q.id === b.id));
      const p = of[1]!;
      expect(p.x).toBe(b.pos.x);
      expect(p.y).toBe(b.pos.y);
      expect(p.rot).toBe(0);
      expect(p.long).toBeCloseTo(b.radius * pool.wideR, 9);
      expect(p.wide).toBeCloseTo(b.radius * pool.deepR, 9);
      expect(p.colour).toBe(lineColour('contact_shadow_rgb'));
      expect(p.alpha).toBeCloseTo(Math.min((lineNumber('contact_shadow_alpha_pct') / 100) * pool.ofContact, 1), 9);
    }
  }, RIDE_MS);

  it('the first land\'s own look lays the third way of the shadows: a pool at the foot, darker than the thrown one, for every body in view', () => {
    const sim = bed();
    const look = landLook(levelId(sim.state.meta.level))!;
    expect(look.shadow.pool, 'the look of the first land names a pool at the foot').toBeDefined();
    expect(look.shadow.pool!.ofContact, 'the pool is the darker, the thrown one stays pale').toBeGreaterThan(look.shadow.ofContact);
    const light = createLevelLight();
    light.begin(sim.state, 0, viewOfState(sim.state, 1920, 1080), false);
    const bodies = [{ id: -1 }, ...inView(sim.state)];
    expect(bodies.length).toBeGreaterThan(1);
    for (const b of bodies) expect(light.shadows().filter((q) => q.id === b.id).map((q) => q.part), `body ${b.id}`).toEqual(['thrown', 'pool']);
  }, RIDE_MS);

  it('bodies that stand together share one shadow\'s darkness: each of n is laid at 1 - (1 - its own) ^ (1 / n); a body alone, and a look that names none, as before', () => {
    const sim = bed();
    const look = landLook(levelId(sim.state.meta.level))!;
    const view = viewOfState(sim.state, 1920, 1080);
    const pool = { wideR: 0.75, deepR: 0.25, ofContact: 1.25 };
    const before = createLevelLight(() => ({ ...look, shadow: { ...look.shadow, pool } }));
    before.begin(sim.state, 0, view, false);
    const knight = { id: -1, pos: sim.state.rider.pos, radius: settingNumber('rider_body_radius_L') };
    const bodies = [knight, ...inView(sim.state)], all = [knight, ...sim.state.enemies];
    expect(bodies.length).toBeGreaterThan(1);
    // the reaches of the bed: too short for any two; long enough for the nearest two; long enough for all
    const gaps = all.flatMap((a, i) => all.slice(i + 1).map((b) => Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y) / (a.radius + b.radius))).sort((a, b) => a - b);
    for (const reachR of [gaps[0]! / 2, gaps[0]! * 1.001, gaps[gaps.length - 1]! * 2]) {
      const light = createLevelLight(() => ({ ...look, shadow: { ...look.shadow, pool, together: { reachR } } as typeof look.shadow }));
      light.begin(sim.state, 0, view, false);
      let most = 1;
      for (const b of bodies) {
        const n = all.filter((o) => Math.hypot(o.pos.x - b.pos.x, o.pos.y - b.pos.y) < reachR * (o.radius + b.radius)).length;
        most = Math.max(most, n);
        const was = before.shadows().filter((q) => q.id === b.id), is = light.shadows().filter((q) => q.id === b.id);
        expect(is.map((q) => q.part)).toEqual(['thrown', 'pool']);
        for (let k = 0; k < was.length; k++) {
          expect(is[k]!.alpha, `body ${b.id}, ${was[k]!.part}, ${n} together`).toBeCloseTo(1 - (1 - was[k]!.alpha) ** (1 / n), 9);
          expect({ ...is[k]!, alpha: 0 }).toEqual({ ...was[k]!, alpha: 0 });
        }
      }
      // the reaches bite: none together at the shortest, all together at the longest
      if (reachR === gaps[0]! / 2) expect(most).toBe(1);
      else if (reachR === gaps[gaps.length - 1]! * 2) expect(most).toBe(all.length);
      // a body alone is laid as before (1 - (1 - a) ^ 1 is a), bodies together paler
      if (most > 1) expect(light.shadows().some((q, k) => q.alpha < before.shadows()[k]!.alpha)).toBe(true);
    }
  }, RIDE_MS);

  it('the picture before a cut (Reduce motion\'s cross-fade, kit/REQUESTS.md R2): `begin` with `before` lays the other node and leaves the picture\'s own as it was; the next picture leaves the kept one as it was laid; `at` answers for the picture of the last `begin`', () => {
    const sim = bed();
    const light = createLevelLight(dusk), alone = createLevelLight(dusk);
    const m = middleOf(sim.state.shapes.find((s) => s.phase === 'live')!.shape);
    const quad = (node: typeof light.node): [number, number] => { const b = node.children[1]!.getLocalBounds(); return [b.width, b.height]; };
    // the picture before the cut, in the wide window
    light.begin(sim.state, 0, viewOfState(sim.state, 1920, 1080), true);
    const kept = light.facts();
    expect(light.nodeBefore.visible, 'the kept picture\'s node is laid').toBe(true);
    expect(light.node.visible, 'the picture\'s own node is not touched: nothing was laid into it yet').toBe(false);
    expect(quad(light.nodeBefore)).toEqual([kept.cols, kept.rows]);
    alone.begin(sim.state, 0, viewOfState(sim.state, 1920, 1080), false);
    expect(light.at(m.x, m.y, 'enemy'), 'the answer for the kept picture is that of a light that laid it alone').toBe(alone.at(m.x, m.y, 'enemy'));
    expect(light.at(m.x, m.y, 'enemy'), 'the bed bites: the weapon lights a body at its shape').not.toBe(light.at(farPlace(sim.state).x, farPlace(sim.state).y, 'enemy'));
    // the picture after it, of half the view: its own node, and the kept one as it was laid
    const wide = viewOfState(sim.state, 1920, 1080);
    light.begin(sim.state, 0, { ...wide, w: wide.w / 2, h: wide.h / 2 }, false);
    const next = light.facts();
    expect([next.cols, next.rows], 'the bed bites: the two pictures\' tables are not of one size').not.toEqual([kept.cols, kept.rows]);
    expect(light.node.visible).toBe(true);
    expect(quad(light.node)).toEqual([next.cols, next.rows]);
    expect(light.nodeBefore.visible, 'the kept picture stays laid').toBe(true);
    expect(quad(light.nodeBefore), 'and as it was laid').toEqual([kept.cols, kept.rows]);
  }, RIDE_MS);

  it('the quads follow the table from one picture to the next: the glow\'s is as wide and high as the glow\'s box, the map\'s as the table, after every picture', () => {
    const sim = bed();
    const own = landLook(levelId(sim.state.meta.level))!;
    // one light, three pictures of one state: the weapon's reach as the look has it, a part of it, then far wider
    // (the rule is not about time: the bed's look names no times, BY NAME, so that three pictures of one tick
    // of the rules may differ; with the look's times the light of one tick stands, rule 28)
    let reach = 1;
    const { ease: _times, ...still } = own;
    const light = createLevelLight(() => ({ ...still, ambient: [1, 1, 1], grade: [1, 1, 1], weapon: { ...still.weapon, reachL: still.weapon.reachL * reach } }));
    const mapQuad = light.node.children[1]!, glowQuad = light.node.children[2]!;
    const boxes: string[] = [];
    for (const [share, w, h] of [[1, 1920, 1080], [0.25, 1920, 1080], [4, 1179, 2556]] as const) {
      reach = share;
      light.begin(sim.state, 0, viewOfState(sim.state, w, h), false);
      const f = light.facts(), box = f.glowBox!;
      expect(box, 'the bed bites: a weapon is live, the glow has a box').not.toBeNull();
      boxes.push(`${box.cols}x${box.rows}`);
      const g = glowQuad.getLocalBounds(), m = mapQuad.getLocalBounds();
      expect([g.width, g.height], `the glow's quad, reach times ${share}`).toEqual([box.cols, box.rows]);
      expect([m.width, m.height], `the map's quad, reach times ${share}`).toEqual([f.cols, f.rows]);
    }
    expect(new Set(boxes).size, 'the bed bites: the glow\'s box changed between the pictures').toBeGreaterThan(1);
  }, RIDE_MS);

  it('the first land\'s own look names the cure of the crowd: with no look handed, bodies that stand together are laid paler by the look\'s own reach, a body alone as before', () => {
    const sim = bed();
    const look = landLook(levelId(sim.state.meta.level))!;
    expect(look.shadow.together, 'the look of the first land names `together`').toBeDefined();
    const reachR = look.shadow.together!.reachR;
    expect(reachR).toBeGreaterThan(0);
    const knight = (s: State) => ({ id: -1, pos: s.rider.pos, radius: settingNumber('rider_body_radius_L') });
    const count = (s: State, b: { pos: { x: number; y: number }; radius: number }): number =>
      [knight(s), ...s.enemies].filter((o) => Math.hypot(o.pos.x - b.pos.x, o.pos.y - b.pos.y) < reachR * (o.radius + b.radius)).length;
    // the bed ridden on until a body of the view stands together with another by the look's reach
    const hz = settingNumber('sim_step_hz');
    const some = (s: State): boolean => [knight(s), ...inView(s)].some((b) => count(s, b) > 1);
    for (let k = 0; k < WAIT_S * hz && !some(sim.state); k++) sim.step([]);
    const state = sim.state, view = viewOfState(state, 1920, 1080);
    expect(some(state), 'the bed bites: two bodies stand together by the look\'s reach').toBe(true);
    const { together: _none, ...apart } = look.shadow;
    const before = createLevelLight(() => ({ ...look, shadow: apart })), light = createLevelLight();
    before.begin(state, 0, view, false);
    light.begin(state, 0, view, false);
    expect(light.shadows().length).toBe(before.shadows().length);
    let paler = 0;
    for (const b of [knight(state), ...inView(state)]) {
      const n = count(state, b);
      const was = before.shadows().filter((q) => q.id === b.id), is = light.shadows().filter((q) => q.id === b.id);
      expect(is.length, `body ${b.id}`).toBe(was.length);
      for (let k = 0; k < was.length; k++) {
        expect(is[k]!.alpha, `body ${b.id}, ${was[k]!.part}, ${n} together`).toBeCloseTo(1 - (1 - was[k]!.alpha) ** (1 / n), 9);
        if (is[k]!.alpha < was[k]!.alpha) paler += 1;
      }
    }
    expect(paler).toBeGreaterThan(0);
  }, RIDE_MS);

  it('on the first land, a day land, a gem gives no light: the table and the glow are those of gems that give none, and a light that gives nothing is not counted', () => {
    // the bed ridden on until a gem lies in the view beside a live shape
    const sim = bedWithGem();
    const state = sim.state, view = viewOfState(state, 1920, 1080);
    expect(ready(state) && gemInView(state), 'the bed: a live shape, a body and a gem in the view').toBe(true);
    const own = landLook(levelId(state.meta.level))!;
    const live = state.shapes.filter((q) => q.phase === 'live').length;
    const of = (look: LandLook): { bytes: number[]; glow: number[]; lights: number } => {
      const t = createLightTable(() => look);
      t.begin(state, view);
      return { bytes: [...t.bytes()], glow: [...t.glow()], lights: t.facts().lights };
    };
    const land = of(own), none = of({ ...own, gem: { ...own.gem, gain: 0 } }), lit = of({ ...own, gem: { ...own.gem, gain: own.weapon.gain } });
    expect(lit.glow, 'the bed bites: a gem that gives light is seen in the glow').not.toEqual(none.glow);
    expect(lit.lights, 'and is counted').toBe(live + state.field.gems.length);
    expect(own.gem.gain, 'the look of the first land: a gem gives no light').toBe(0);
    expect(land.bytes).toEqual(none.bytes);
    expect(land.glow).toEqual(none.glow);
    expect(land.lights, 'a light that gives nothing is not a light: the live shapes alone').toBe(live);
    expect(none.lights).toBe(live);
  }, RIDE_MS);

  it('a picture after a wider one is laid from pictures as large as those of a light that laid none before, with the same bytes', () => {
    const sim = bed();
    const near = viewOfState(sim.state, 1920, 1080);
    // the same middle seen from twice as far: a table of about twice the cells each way (the bed's own, no view of the game)
    const far = { ...near, w: near.w * 2, h: near.h * 2, pxPerL: near.pxPerL / 2 };
    const pictures = (light: ReturnType<typeof createLevelLight>) => [1, 2].map((i) => {
      const source = (light.node.children[i] as Sprite).texture.source;
      return { width: source.width, height: source.height, bytes: Array.from(source.resource as Uint8Array) };
    });
    const fresh = createLevelLight(dusk), played = createLevelLight(dusk);
    fresh.begin(sim.state, 0, near, false);
    played.begin(sim.state, 0, far, false);
    expect(pictures(played)[0]!.width, 'the bed bites: the wider view is laid from a wider picture').toBeGreaterThan(pictures(fresh)[0]!.width);
    played.begin(sim.state, 0, near, false);
    expect(played.facts(), 'the bed bites: the same table').toEqual(fresh.facts());
    const a = pictures(played), b = pictures(fresh);
    expect(a.map((p) => [p.width, p.height]), 'the sizes of the map\'s and the glow\'s picture').toEqual(b.map((p) => [p.width, p.height]));
    expect(a.map((p) => p.bytes), 'their bytes').toEqual(b.map((p) => p.bytes));
    // and no new picture for a step of the camera: the table's own count steps by one as the view moves over
    // a cell's edge, the pictures' size does not, at any width of the view (32 widths a cell apart, each a whole count
    // of cells and a half so that the count must step, and the sevenths of a cell are the bed's own: among the widths is one whose count steps over any round figure
    // the pictures might grow by)
    const cell = fresh.facts().cellL;
    const sizeOf = (light: ReturnType<typeof createLevelLight>): string => [1, 2].map((i) => {
      const source = (light.node.children[i] as Sprite).texture.source;
      return `${source.width}x${source.height}`;
    }).join(' ');
    let stepped = 0;
    const moved: string[] = [];
    for (let j = 0; j < 32; j++) {
      const counts = new Set<number>(), sizes = new Set<string>();
      for (let k = 0; k < 14; k++) {
        fresh.begin(sim.state, 0, { ...near, w: (Math.floor(near.w / cell) + j + 0.5) * cell, x: near.x + (k * cell) / 7 }, false);
        counts.add(fresh.facts().cols);
        sizes.add(sizeOf(fresh));
      }
      if (counts.size > 1) stepped += 1;
      if (sizes.size > 1) moved.push(`${j} cells wider: ${[...sizes].join(', ')}`);
    }
    expect(stepped, 'the bed bites: the table\'s count stepped as the view moved, at every width').toBe(32);
    expect(moved, 'the widths at which the pictures\' size changed over two cells of the camera\'s way').toEqual([]);
  }, RIDE_MS);

  it('a shake lays no new picture: the pictures are as large as the view shaken by the plan\'s most needs, so a shake that comes and goes is laid into the pictures that were there', () => {
    const sim = bed();
    const light = createLevelLight();
    const own = landLook(levelId(sim.state.meta.level))!;
    const most = settingNumber('camera_shake_max_L');
    expect(most, 'the bed bites: the plan names a shake').toBeGreaterThan(0);
    const wide = viewOfState(sim.state, 1920, 1080);
    const mapQuad = light.node.children[1]! as Sprite, glowQuad = light.node.children[2]! as Sprite;
    // views a cell wider each, over a run long enough to hold every place a picture's size can step at: the
    // bed's own count, of no rule of the game
    const RUN = 64;
    const first = Math.ceil(wide.w / own.cellL);
    const news: string[] = [];
    for (let cols = first; cols < first + RUN; cols++) {
      const view = { ...wide, w: cols * own.cellL, h: (cols * own.cellL * wide.h) / wide.w };
      light.begin(sim.state, 0, { ...view, shakeL: 0 }, false);
      const still = [mapQuad.texture.source, glowQuad.texture.source];
      // the shake at its most, then on its way out
      for (const share of [1, 0.5, 0.1]) {
        light.begin(sim.state, 0, { ...view, shakeL: most * share }, false);
        if (mapQuad.texture.source !== still[0] || glowQuad.texture.source !== still[1]) news.push(`${cols} cells wide, the shake at ${share} of its most`);
      }
    }
    expect(news, 'the views in which a shake laid a new picture').toEqual([]);
  }, RIDE_MS);

  it('lights that meet: where the look says so the table of two is the stronger of each alone, cell by cell; a look that says nothing adds them as before', () => {
    const sim = bed();
    const state = sim.state, view = viewOfState(state, 1920, 1080);
    const look = dusk(levelId(state.meta.level))!;
    const one = state.shapes.find((q) => q.phase === 'live')!;
    // the bed's own second light: the same live shape once more, half its light's reach to the side
    const by = look.weapon.reachL / 2;
    const shape = one.shape.kind === 'capsule' ? { ...one.shape, x0: one.shape.x0 + by, x1: one.shape.x1 + by } : { ...one.shape, x: one.shape.x + by };
    // with an id of its own, as every shape of the rules has (the light remembers a shape by it: rule 28)
    const two = { ...one, id: one.id + 1, shape } as typeof one;
    const of = (l: LandLook, shapes: State['shapes']): number[] => {
      const t = createLightTable(() => l);
      t.begin({ ...state, shapes }, view);
      return [...t.bytes()];
    };
    const strongest = { ...look, meet: 'strongest' } as LandLook;
    const a = of(strongest, [one]), b = of(strongest, [two]), both = of(strongest, [one, two]), added = of(look, [one, two]);
    expect(of(look, [one]), 'one light alone: the same either way').toEqual(a);
    expect(added.every((v, i) => v >= Math.max(a[i]!, b[i]!)), 'added: no cell under the stronger of the two').toBe(true);
    expect(added.some((v, i) => v > Math.max(a[i]!, b[i]!)), 'the bed bites: the two lights meet, and added they are more than the stronger').toBe(true);
    expect(both, 'the strongest alone').toEqual(a.map((v, i) => Math.max(v, b[i]!)));
  }, RIDE_MS);

  it('a land with no preset is not lit: white, both nodes hidden', () => {
    const sim = bed();
    const light = createLevelLight(() => null);
    light.begin(sim.state, 0, viewOfState(sim.state, 1920, 1080), false);
    expect(light.at(sim.state.view.x, sim.state.view.y, 'enemy')).toBe(WHITE);
    expect(light.node.visible).toBe(false);
    expect(light.shadows()).toEqual([]);
  }, RIDE_MS);

  it('lays nothing for no picture: a table white all over lays no map, and the glow lies over the cells that glow and no farther', () => {
    const sim = bed();
    const view = viewOfState(sim.state, 1920, 1080);
    const white = (level: string): ReturnType<typeof landLook> => {
      const look = landLook(level);
      return look === null ? null : { ...look, ambient: [1, 1, 1], grade: [1, 1, 1] };
    };
    // the floor's map is the slot's second child and the glow its third (src/world/light/index.ts, Slot)
    const mapOf = (l: ReturnType<typeof createLevelLight>) => l.node.children[1]!, glowOf = (l: ReturnType<typeof createLevelLight>) => l.node.children[2]!;
    const day = createLevelLight(white);
    day.setMap(false);
    day.begin(sim.state, 0, view, false);
    expect(day.facts().plain, 'the fallback of a white grade: every cell white').toBe(true);
    expect(day.node.visible, 'the shadows are still laid').toBe(true);
    expect(mapOf(day).visible, 'no map over a white table').toBe(false);
    expect(glowOf(day).visible, 'no glow without the light map').toBe(false);
    expect(day.facts().glowBox).toBeNull();
    const night = createLevelLight(dusk);
    night.begin(sim.state, 0, view, false);
    expect(night.facts().plain).toBe(false);
    expect(mapOf(night).visible).toBe(true);
    // a white ambient and a live weapon: all of the weapon's light stands above white, as glow
    day.setMap(true);
    day.begin(sim.state, 0, view, false);
    const f = day.facts();
    expect(f.glowBox, 'a live weapon over a white ambient glows').not.toBeNull();
    const box = f.glowBox!;
    expect(box.cols * box.rows, 'the glow is no quad over the whole table').toBeLessThan(f.cols * f.rows);
    const look = white(levelId(sim.state.meta.level))!;
    // every cell that the weapon or a gem lifts above white lies in the box: read from the table's own rule,
    // a cell whose tint is white and whose place is within a light's reach
    const m = middleOf(sim.state.shapes.find((q) => q.phase === 'live')!.shape);
    const c = Math.round((m.x - f.x0) / f.cellL), r = Math.round((m.y - f.y0) / f.cellL);
    expect(c >= box.c0 && c < box.c0 + box.cols && r >= box.r0 && r < box.r0 + box.rows, 'the cell at the live shape lies in the glow\'s box').toBe(true);
    expect(look.glow).toBeGreaterThan(0);
    const g = glowOf(day);
    expect(g.visible).toBe(true);
    expect(g.x, 'the glow begins half a cell before its first cell').toBeCloseTo(f.x0 + (box.c0 - 0.5) * f.cellL, 9);
    expect(g.y).toBeCloseTo(f.y0 + (box.r0 - 0.5) * f.cellL, 9);
  }, RIDE_MS);

  it('the glow over the ground never passes the plan\'s most opacity of a weapon\'s ground effect, however strong the lights', () => {
    const sim = bed();
    const view = viewOfState(sim.state, 1920, 1080);
    const most = Math.round(settingNumber('weapon_ground_alpha_max') * 255);
    // a look far too strong, of this test alone: every light a hundred times the land's, all of it laid back as glow
    const glare = (level: string): ReturnType<typeof landLook> => {
      const look = landLook(level);
      return look === null ? null : { ...look, ambient: [1, 1, 1], grade: [1, 1, 1], glow: 1, most: 100, weapon: { ...look.weapon, gain: look.weapon.gain * 100 }, gem: { ...look.gem, gain: look.gem.gain * 100 } };
    };
    for (const lookOf of [landLook, glare]) {
      const table = createLightTable(lookOf);
      expect(table.begin(sim.state, view)).toBe(true);
      expect(table.glows(), 'the bed bites: a live weapon glows').toBe(true);
      const glow = table.glow();
      let top = 0;
      for (let i = 0; i < glow.length; i += 4) top = Math.max(top, glow[i]!, glow[i + 1]!, glow[i + 2]!);
      expect(top, 'the strongest glow of the table, of 255').toBeLessThanOrEqual(most);
      expect(top).toBeGreaterThan(0);
    }
  }, RIDE_MS);

  it('more: what is added to a body is the glow the ground is given at its foot, under the glow\'s cap; nothing far from a light, for a kind that gives light or is drawn after it, in the fallback, set off', () => {
    const sim = bed();
    const view = viewOfState(sim.state, 1920, 1080);
    const most = Math.round(settingNumber('weapon_ground_alpha_max') * 255);
    const glare = (level: string): ReturnType<typeof landLook> => {
      const look = landLook(level);
      return look === null ? null : { ...look, ambient: [1, 1, 1], grade: [1, 1, 1], glow: 1, most: 100, weapon: { ...look.weapon, gain: look.weapon.gain * 100 }, gem: { ...look.gem, gain: look.gem.gain * 100 } };
    };
    /** The cell of the table that glows most, and its place on the ground. */
    const brightest = (table: ReturnType<typeof createLightTable>): { x: number; y: number; cell: number; sum: number } => {
      const glow = table.glow(), f = table.facts();
      let best = -1, sum = 0;
      for (let i = 0; i < f.cols * f.rows; i++) {
        const v = glow[i * 4]! + glow[i * 4 + 1]! + glow[i * 4 + 2]!;
        if (v > sum) { sum = v; best = i; }
      }
      const c = best % f.cols, r = (best - c) / f.cols;
      return { x: f.x0 + c * f.cellL, y: f.y0 + r * f.cellL, cell: best, sum };
    };
    const far = farPlace(sim.state);
    for (const lookOf of [landLook, glare]) {
      const table = createLightTable(lookOf);
      expect(table.more(0, 0, 'enemy'), 'before any picture').toBe(0);
      expect(table.begin(sim.state, view)).toBe(true);
      const at = brightest(table), glow = table.glow();
      expect(at.sum, 'the bed bites: a live weapon glows').toBeGreaterThan(0);
      for (const kind of ['enemy', 'rider', 'gem', 'coin', 'pickup', 'chest', 'solid', 'prop', 'arenaWall']) {
        // on a cell's own place the answer is that cell's glow, channel by channel
        expect(rgb(table.more(at.x, at.y, kind)), kind).toEqual([glow[at.cell * 4], glow[at.cell * 4 + 1], glow[at.cell * 4 + 2]]);
      }
      for (const kind of [...GIVES_LIGHT, ...AFTER_LIGHT]) expect(table.more(at.x, at.y, kind), kind).toBe(0);
      expect(table.more(far.x, far.y, 'enemy'), 'far from every light').toBe(0);
      // under the cap at every place asked: the cells' own and half way between them, each way
      const f = table.facts();
      let top = 0;
      for (let r = 0; r < f.rows * 2; r++) for (let c = 0; c < f.cols * 2; c++) top = Math.max(top, ...rgb(table.more(f.x0 + (c * f.cellL) / 2, f.y0 + (r * f.cellL) / 2, 'enemy')));
      expect(top).toBeGreaterThan(0);
      expect(top, 'the most added to a body, of 255').toBeLessThanOrEqual(most);
      // between two cells the answer lies between theirs (the drawing's own filter, as the ground's glow is stretched)
      const right = at.cell + 1;
      const mid = rgb(table.more(at.x + f.cellL / 2, at.y, 'enemy'));
      for (let k = 0; k < 3; k++) {
        const a = glow[at.cell * 4 + k]!, b = glow[right * 4 + k]!;
        expect(mid[k]).toBeGreaterThanOrEqual(Math.min(a, b));
        expect(mid[k]).toBeLessThanOrEqual(Math.max(a, b));
      }
      // twice the same
      expect(table.begin(sim.state, view)).toBe(true);
      expect(brightest(table)).toEqual(at);
      // the named fallback, by hand and by the player's tier; the weapon's light off by his Flashing; set off
      table.setMap(false);
      table.begin(sim.state, view);
      expect(table.more(at.x, at.y, 'enemy'), 'no light map').toBe(0);
      table.setMap(true);
      table.setWords({ quality: 'low' });
      table.begin(sim.state, view);
      expect(table.more(at.x, at.y, 'enemy'), 'graphics quality low').toBe(0);
      table.setWords({ quality: null, brightnessPct: 0 });
      table.begin(sim.state, view);
      expect(rgb(table.more(at.x, at.y, 'enemy')), 'the answer follows the glow under the player\'s words').toEqual([table.glow()[at.cell * 4], table.glow()[at.cell * 4 + 1], table.glow()[at.cell * 4 + 2]]);
      // (held on the land's own look alone: the glare's gems reach the cap without the weapon)
      if (lookOf === landLook) expect(luma(table.more(at.x, at.y, 'enemy')), 'Effect brightness at nothing: less is added').toBeLessThan(at.sum);
      table.setWords({ brightnessPct: null });
      table.setShown(false);
      expect(table.more(at.x, at.y, 'enemy'), 'set off').toBe(0);
    }
    // the light as it is laid answers the same
    const light = createLevelLight(landLook), table = createLightTable(landLook);
    light.begin(sim.state, 0, view, false);
    table.begin(sim.state, view);
    const at = brightest(table);
    expect(light.more(at.x, at.y, 'enemy')).toBe(table.more(at.x, at.y, 'enemy'));
    expect(light.more(at.x, at.y, 'enemy')).toBeGreaterThan(0);
  }, RIDE_MS);

  describe('the player\'s words', () => {
    /** The land's look in the bed's dusk, its weapon's light times `share`. */
    const duskAt = (share: number) => (level: string): ReturnType<typeof landLook> => {
      const look = dusk(level);
      return look === null ? null : { ...look, weapon: { ...look.weapon, gain: look.weapon.gain * share } };
    };
    /** The table's bytes of the bed for a light made with `lookOf` and handed `words`. */
    const bytesOf = (sim: Sim, lookOf: (level: string) => ReturnType<typeof landLook>, words?: Parameters<ReturnType<typeof createLevelLight>['setWords']>[0]): number[] => {
      const light = createLevelLight(lookOf);
      if (words) light.setWords(words);
      light.begin(sim.state, 0, viewOfState(sim.state, 1920, 1080), false);
      return [...light.mapBytes()];
    };
    /** Two tables alike within one of 255 a channel (a product of two shares rounds either way). */
    const alike = (a: number[], b: number[]): boolean => a.length === b.length && a.every((v, k) => Math.abs(v - b[k]!) <= 1);

    it('Effect brightness: a weapon\'s light is its light times the slider, a gem\'s is not touched, and the start is the setting\'s own', () => {
      const sim = bedWithGem();
      // a find of this seat's sweep of its own tests, Dec 14, 2026: the gem's half of the title is asked of something only where the bed holds a gem in the view
      expect(gemInView(sim.state), 'the bed: a gem lies in the view, so that a gem\'s light is asked of something').toBe(true);
      const start = settingNumber('vfx_brightness_pct');
      const whole = bytesOf(sim, dusk), none = bytesOf(sim, duskAt(0));
      expect(alike(whole, none), 'the bed bites: the weapon lights something').toBe(false);
      expect(bytesOf(sim, dusk, { brightnessPct: null })).toEqual(whole);
      expect(bytesOf(sim, dusk, { brightnessPct: start })).toEqual(bytesOf(sim, duskAt(start / 100)));
      const half = start / 2;
      expect(alike(bytesOf(sim, dusk, { brightnessPct: half }), bytesOf(sim, duskAt(half / 100))), 'at half the slider, half the weapon\'s light').toBe(true);
      expect(alike(bytesOf(sim, dusk, { brightnessPct: half }), whole), 'and that is not the whole light').toBe(false);
      // at nothing of the slider the gems still light: the table is the one of a weapon that gives no light
      expect(bytesOf(sim, dusk, { brightnessPct: 0 })).toEqual(none);
      expect(none.some((v, k) => k % 4 !== 3 && v !== none[k % 4]), 'a gem lights its place without the weapon').toBe(true);
    }, RIDE_MS);

    it('Flashing: off lays none of a weapon\'s light, reduced the look\'s share of it, on all of it', () => {
      const sim = bed();
      const look = landLook(levelId(sim.state.meta.level))!;
      expect(look.reducedShare).toBeGreaterThan(0);
      expect(look.reducedShare).toBeLessThan(1);
      const whole = bytesOf(sim, dusk);
      expect(bytesOf(sim, dusk, { flashing: 'on' })).toEqual(whole);
      expect(bytesOf(sim, dusk, { flashing: null })).toEqual(whole);
      expect(bytesOf(sim, dusk, { flashing: 'off' })).toEqual(bytesOf(sim, duskAt(0)));
      expect(alike(bytesOf(sim, dusk, { flashing: 'reduced' }), bytesOf(sim, duskAt(look.reducedShare)))).toBe(true);
      expect(alike(bytesOf(sim, dusk, { flashing: 'reduced' }), whole), 'reduced is less than the whole').toBe(false);
      // the two words together: each takes its own share
      const half = settingNumber('vfx_brightness_pct') / 2;
      expect(alike(bytesOf(sim, dusk, { flashing: 'reduced', brightnessPct: half }), bytesOf(sim, duskAt((look.reducedShare * half) / 100)))).toBe(true);
    }, RIDE_MS);

    it('a word takes its share where the lights stand at the look\'s most too: what the weapons add to a place under Effect brightness or Flashing reduced is what they add with no word, times the share', () => {
      const sim = bed();
      // a look of this test alone: its most is a quarter of one weapon's light, so the most bites all about the
      // shape; its gems give none, so all that is added is the weapons'
      const tight = (level: string): ReturnType<typeof landLook> => {
        const look = dusk(level);
        return look === null ? null : { ...look, most: look.weapon.gain / 4, gem: { ...look.gem, gain: 0 } };
      };
      const tightAt = (share: number) => (level: string): ReturnType<typeof landLook> => {
        const look = tight(level);
        return look === null ? null : { ...look, weapon: { ...look.weapon, gain: look.weapon.gain * share } };
      };
      const loose = (level: string): ReturnType<typeof landLook> => {
        const look = dusk(level);
        return look === null ? null : { ...look, gem: { ...look.gem, gain: 0 } };
      };
      const whole = bytesOf(sim, tight), none = bytesOf(sim, tightAt(0));
      expect(alike(whole, bytesOf(sim, loose)), 'the bed bites: the most holds the light down').toBe(false);
      /** The cells where a table adds other than `share` of what the whole one adds, beyond the rounding of the three tables (a half of 255 each). */
      const off = (table: number[], share: number): number => {
        let n = 0;
        for (let k = 0; k < table.length; k++) if (k % 4 !== 3 && Math.abs((table[k]! - none[k]!) - (whole[k]! - none[k]!) * share) > 2) n += 1;
        return n;
      };
      const look = landLook(levelId(sim.state.meta.level))!;
      const half = settingNumber('vfx_brightness_pct') / 2;
      expect(off(bytesOf(sim, tight, { brightnessPct: half }), half / 100), 'cells off at half the slider').toBe(0);
      expect(off(bytesOf(sim, tight, { flashing: 'reduced' }), look.reducedShare), 'cells off under Flashing reduced').toBe(0);
      expect(off(bytesOf(sim, tight, { flashing: 'reduced', brightnessPct: half }), (look.reducedShare * half) / 100), 'cells off under both').toBe(0);
      // and the test tells a share from none: the whole table is not half of itself
      expect(off(whole, half / 100)).toBeGreaterThan(0);
      // no word, or every word at its start: the bytes of before
      expect(bytesOf(sim, tight, { brightnessPct: settingNumber('vfx_brightness_pct'), flashing: 'on' })).toEqual(whole);
    }, RIDE_MS);

    it('Graphics quality: low is the named fallback, medium and high lay the map; the shadows stay at every tier', () => {
      const sim = bed();
      const view = viewOfState(sim.state, 1920, 1080);
      const fallback = createLevelLight(dusk);
      fallback.setMap(false);
      fallback.begin(sim.state, 0, view, false);
      for (const [quality, map] of [['low', false], ['medium', true], ['high', true], [null, true]] as const) {
        const light = createLevelLight(dusk);
        light.setWords({ quality });
        light.begin(sim.state, 0, view, false);
        expect(light.facts().map, String(quality)).toBe(map);
        expect(light.shadows(), String(quality)).toEqual(fallback.shadows());
        if (!map) expect([...light.mapBytes()]).toEqual([...fallback.mapBytes()]);
      }
      // the map set off by hand stays off whatever the tier
      const off = createLevelLight(dusk);
      off.setMap(false);
      off.setWords({ quality: 'high' });
      off.begin(sim.state, 0, view, false);
      expect(off.facts().map).toBe(false);
    }, RIDE_MS);
  });

  it('a weapon\'s light comes and goes over the look\'s times, by the rules\' ticks: no tick moves a place by more than the look\'s share of its most; a light that saw no tick before lays the picture of its state alone; a look with no times, as before', () => {
    const sim = bed();
    const own = landLook(levelId(sim.state.meta.level))!;
    expect(own.ease, 'the first land\'s look names the times of a weapon\'s light').toBeDefined();
    const hz = settingNumber('sim_step_hz');
    const rise = Math.round(own.ease!.riseS * hz), fall = Math.round(own.ease!.fallS * hz);
    expect(rise, 'the rise, in ticks').toBeGreaterThan(0);
    expect(fall, 'the fall, in ticks').toBeGreaterThan(0);
    const look = dusk(levelId(sim.state.meta.level))!;
    const live = sim.state.shapes.find((s) => s.phase === 'live')!;
    const m = middleOf(live.shape);
    const t0 = sim.state.clock.tick;
    const view = viewOfState(sim.state, 1920, 1080);
    // the bed's states: the bed's own, with the one shape listed or not, at a tick of the bed's
    const at = (tick: number, on: boolean): State => {
      const s = structuredClone(sim.state);
      s.clock.tick = tick;
      s.shapes = on ? [structuredClone(live)] : [];
      return s;
    };
    type Table = ReturnType<typeof createLightTable>;
    const value = (table: Table, s: State): number => { table.begin(s, view); return luma(table.mapAt(m.x, m.y)); };
    const plain = (level: string): LandLook | null => {
      const l = dusk(level);
      if (l === null) return null;
      const { ease: _none, ...rest } = l;
      return rest;
    };
    const dark = value(createLightTable(dusk), at(t0, false));
    // a light that saw no tick before lays the picture of its state alone: the bytes of a look with no times
    const fresh = createLightTable(dusk), before = createLightTable(plain);
    const whole = value(fresh, at(t0, true));
    expect(value(before, at(t0, true))).toBe(whole);
    expect([...fresh.bytes()]).toEqual([...before.bytes()]);
    // the most a tick moves a place, as the sum of its three bytes: the look's most over the ticks and one, each channel by the weapon's colour and the grade
    const full = look.weapon.colour.reduce((a, c, k) => a + c * look.grade[k]!, 0) * look.most * 255;
    const up = full / (rise + 1), down = full / (fall + 1);
    // the rounding of three channels of a byte each: the bed's own slack
    const SLACK = 3;
    expect(whole - dark, 'the bed bites: the shape\'s light at its middle is more than two ticks\' rise').toBeGreaterThan(2 * Math.max(up, down) + SLACK);
    // a light that saw the tick before: the shape comes, stands, and goes
    const table = createLightTable(dusk);
    expect(value(table, at(t0 - 1, false))).toBe(dark);
    const life = rise + 3;
    const seen: number[] = [dark];
    for (let k = 0; k < life; k++) {
      const v = value(table, at(t0 + k, true));
      expect(v, `tick ${k} of its life: no more than the rise of ${k + 1} ticks`).toBeLessThanOrEqual(dark + Math.min(whole - dark, (k + 1) * up) + SLACK);
      expect(v, `tick ${k} of its life: no darker than the tick before`).toBeGreaterThanOrEqual(seen[seen.length - 1]!);
      seen.push(v);
    }
    expect(seen[1]!, 'on its first tick: lit').toBeGreaterThan(dark);
    expect(seen[1]!, 'on its first tick: under the whole').toBeLessThan(whole - SLACK);
    expect(seen[rise + 1]!, 'risen after the look\'s time').toBe(whole);
    // on the same tick, under a hand: it stands as the world does
    const stood = createLightTable(dusk);
    value(stood, at(t0 - 1, false));
    const first = value(stood, at(t0, true));
    expect(value(stood, at(t0, true)), 'the same tick twice: the same light').toBe(first);
    expect([...stood.bytes()]).toEqual((() => { const again = createLightTable(dusk); value(again, at(t0 - 1, false)); value(again, at(t0, true)); return [...again.bytes()]; })());
    expect(value(stood, at(t0, false)), 'the shape gone on the same tick: the light stands').toBe(first);
    for (let k = 1; k <= fall + 2; k++) {
      const v = value(table, at(t0 + life - 1 + k, false));
      expect(v, `tick ${k} after its last: no less than the fall of ${k} ticks leaves`).toBeGreaterThanOrEqual(dark + Math.max(whole - dark - k * down, 0) - SLACK);
      expect(v, `tick ${k} after its last: no brighter than the tick before`).toBeLessThanOrEqual(seen[seen.length - 1]!);
      seen.push(v);
    }
    expect(seen[life + 1]!, 'on the tick after its last: not gone').toBeGreaterThan(dark + SLACK);
    expect(seen[life + fall + 1]!, 'gone after the look\'s time').toBe(dark);
    expect(table.facts().lights, 'and counted no more').toBe(0);
    expect([...table.bytes()], 'and the table is that of a light that never saw the shape').toEqual((() => { const never = createLightTable(dusk); never.begin(at(t0 + life + fall + 1, false), view); return [...never.bytes()]; })());
    // no tick moves the place by more than the look's share
    for (let k = 1; k < seen.length; k++) {
      const by = seen[k]! - seen[k - 1]!;
      expect(by, `step ${k}, upwards`).toBeLessThanOrEqual(up + SLACK);
      expect(-by, `step ${k}, downwards`).toBeLessThanOrEqual(down + SLACK);
    }
    // a show of one tick: one tick's rise, then its fall from there
    const show = createLightTable(dusk);
    value(show, at(t0 - 1, false));
    const flash = value(show, at(t0, true));
    expect(flash).toBeGreaterThan(dark);
    expect(flash).toBeLessThanOrEqual(dark + up + SLACK);
    const after = value(show, at(t0 + 1, false));
    expect(after).toBeLessThanOrEqual(flash);
    expect(after).toBeGreaterThanOrEqual(Math.max(flash - down, dark) - SLACK);
    // a picture two ticks after the last: the rise of two ticks
    const skips = createLightTable(dusk);
    value(skips, at(t0 - 1, false));
    const two = value(skips, at(t0 + 1, true));
    expect(two).toBeGreaterThan(dark + up + SLACK);
    expect(two).toBeLessThanOrEqual(dark + 2 * up + SLACK);
    // under Flashing off a light that falls is not laid, and the table is plain
    const off = createLightTable(dusk);
    value(off, at(t0 - 1, true));
    off.setWords({ flashing: 'off' });
    expect(value(off, at(t0, false)), 'Flashing off: nothing of a falling light').toBe(dark);
    // a tick earlier than its last: another run; it lays the picture of its state alone
    expect(value(table, at(t0 - 2, true))).toBe(whole);
  }, RIDE_MS);

  it('the map covers the whole view, at the closer start of the field and at the whole view', () => {
    // v.shakeL is nought here by viewOfState (src/world/light/table.ts l.94): this case asks the cover of a view held still; the cover of a view grown by a shake is asked on a ride, tests/world/light/light-ride.test.ts l.220 to l.225 and l.309
    for (const view of ['data', 'one'] as const) {
      const sim = bed(view);
      const light = createLevelLight();
      const v = viewOfState(sim.state, 1920, 1080);
      light.begin(sim.state, 0, v, false);
      const f = light.facts();
      expect(f.x0, `${view}: left`).toBeLessThanOrEqual(v.x - v.w / 2 - v.shakeL);
      expect(f.y0, `${view}: top`).toBeLessThanOrEqual(v.y - v.h / 2 - v.shakeL);
      expect(f.x0 + (f.cols - 1) * f.cellL, `${view}: right`).toBeGreaterThanOrEqual(v.x + v.w / 2 + v.shakeL);
      expect(f.y0 + (f.rows - 1) * f.cellL, `${view}: bottom`).toBeGreaterThanOrEqual(v.y + v.h / 2 + v.shakeL);
    }
  }, 2 * RIDE_MS);
});
