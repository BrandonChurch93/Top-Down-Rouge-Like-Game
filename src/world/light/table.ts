// THE LIGHT'S TABLE, WITH NO DRAWING IN IT (the half of src/world/light/ that knows no canvas: index.ts lays it).
// THE LIGHT AND THE GRADE OF A LEVEL (seat Q5, piece P6 of work/SAMPLE-MAP.md, section 1.9; the lead's fb38 of
// Dec 10, 2026, 4:40 PM MT). kit/03-METHOD.md l.152: "the painted field, one light pass over it in which the
// player's weapons light the ground and the bodies near them, coded shadows, and a grade for each land. Marks,
// enemy shots and the outline pair are drawn after the light and are not changed by it." l.154, the named
// fallback: "no light map. A grade for each land and the coded shadows alone".
//
// THE FORM (kit/REQUESTS.md R2, agreed with the scene's builder on Dec 10, 2026, 4:48 to 4:54 PM MT):
//   - ONE SLOT, a node the scene adds right after the ground's item and never fills: what lies in it is laid
//     over the floor alone. Every mark, every body and every effect is drawn after it.
//   - ONE CALL a picture before the scene lays its list: `begin(state, alpha, view, before)`.
//   - ONE QUESTION a thing of the field or a body: `at(x, y, kind)` at its foot, a tint 0xRRGGBB the scene
//     multiplies into every part that thing's painter lays: a figure is lit as one flat card (kit/04-LOOK.md,
//     section 7: "the test lit its figures as flat cards"). White changes nothing.
//
// HOW IT IS MADE: ONE SMALL TABLE OF COLOURS over the view, a cell every `cellL` of the ground, fixed to the
// ground and not to the view (so the light of a place does not flicker as the view moves). A cell holds
// (ambient + what the weapons and the gems near it add) times the grade. The floor is multiplied by the table,
// stretched smooth over the view by the drawing's own filter (one quad, blend `multiply`); a figure is tinted by
// the same table read at its foot. So the floor and a figure standing on it are given one light, and the pass
// costs one quad over the view and one small upload a picture: no second drawing of the scene, no filter.
// What the light adds above white cannot brighten a multiplied floor, so a share of it (`glow`) is laid back
// over the floor as a second quad, added. The coded shadows are soft dark ovals in the same slot.
//   - ONE QUESTION MORE a thing or a body, right after `at`: `more(x, y, kind)`, the colour the scene ADDS to
//     it (the lead's fb40 (a) of Dec 10, 2026, 5:52 PM MT; the scene's builder's yes of 5:55 PM MT: each part
//     of the item laid once more over itself, added, its colour times this value). A tint can only darken, so
//     under a white ambient the bodies near a weapon are lit by this laying. The answer is the glow the ground
//     is given at that place, read as the drawing's filter stretches it: one light on the floor and on the
//     figure standing on it, and the same cap for both.
//
// IT READS THE STATE AND CHANGES NOTHING IN IT; no clock, no random number: the same state and view give the
// same table to a light that saw no tick before (tests/world/light/light.test.ts; rule 28 is the one memory).
// THE PLAYER'S WORDS (`setWords`; game-plan/GAME-PLAN-settings.md): Effect brightness (l.34) dims a weapon's
// light and nothing else; Flashing (l.36) `off` lays no weapon's light and `reduced` the look's share of it;
// Graphics quality (l.41) `low` is the named fallback. PICKS of this seat, the last two: that file's l.36 and l.41 name no light.
// THE ONE MEMORY (rule 28): where a look names `ease`, the light remembers the weapons' light of each cell of the
// ground as its last picture laid it and the rules' tick of that picture, and lets a cell move by no more than
// the look's share of its most a tick: a light rises, falls and follows, and does not flash. A light that saw no
// tick before lays the picture of its state and view alone.
// NOT HERE YET, said in the report: the lights of things that live in the scene's memory of events and not in
// the state (a burst, a spark, a trace); a weapon's own colour of light (one warm light for all); a light of a
// land's props.
import { landLook } from '../../core/look/index';
import type { LandLook, LightOf, Rgb } from '../../core/look/index';
import { settingNumber } from '../../data/index';
import { levelId } from '../../sim/contract/data';
import type { AnyShape, State } from '../../sim/contract/types';
import { FLASHING_OFF, FLASHING_REDUCED, lineColour, lineNumber } from '../bodies/plan';

/** The word of the player's `graphics_quality` at which no light map is laid (game-plan/GAME-PLAN-settings.md l.41). */
const QUALITY_LOW = 'low';

/**
 * The player's words the light reads, each for itself, as the one who shows the scene hands them to its
 * painters (src/contracts/world.ts, PictureSink: `brightnessPct`, `flashing`, `quality`). A key that is absent
 * is left as it stands; null takes it back to the setting's own start.
 */
export interface LightWords {
  /** `vfx_brightness_pct`, in hundredths as the setting is written. */
  readonly brightnessPct?: number | null;
  /** The word of `flashing`. */
  readonly flashing?: string | null;
  /** The word of `graphics_quality`. */
  readonly quality?: string | null;
}

/** The tint that changes nothing. */
export const WHITE = 0xffffff;
/** The kinds of the world that give light themselves: answered white, so a glowing thing is never dimmed. */
export const GIVES_LIGHT: readonly string[] = ['swing', 'shape', 'trace', 'spark', 'burst'];
/** The kinds drawn after the light (kit/03-METHOD.md l.152; R2's class AFTER): never asked, and white if asked. */
export const AFTER_LIGHT: readonly string[] = ['arena', 'warning', 'hazard', 'ring', 'shot', 'status', 'health', 'number'];

/** The view of one picture, as the scene hands it (src/contracts/level-scene.ts, LevelLightView, on the scene's head). */
export interface LightView {
  /** The world's point at the canvas's middle, in L. */
  readonly x: number;
  readonly y: number;
  /** The sides of the logical view about it, in L. */
  readonly w: number;
  readonly h: number;
  /** Device px of one L. */
  readonly pxPerL: number;
  /** The canvas. */
  readonly widthPx: number;
  readonly heightPx: number;
  /** How far the shake moves this picture, in L. */
  readonly shakeL: number;
}

/** The view of a state with no shake, in a canvas of the given px: for a test and a dev page (the scene hands its own). */
export function viewOfState(state: State, widthPx: number, heightPx: number): LightView {
  const v = state.view;
  return { x: v.x, y: v.y, w: v.w, h: v.h, pxPerL: Math.max(widthPx / v.w, heightPx / v.h), widthPx, heightPx, shakeL: 0 };
}

/** A coded shadow as it is laid: an oval on the ground, in L. */
export interface CastShadow {
  readonly of: 'rider' | 'enemy';
  /** The one thrown to the side of the key light, or the pool at the foot (where the land's look names one). */
  readonly part: 'thrown' | 'pool';
  /** The body's id; the knight's is -1. */
  readonly id: number;
  readonly x: number;
  readonly y: number;
  /** Half its length along the key's side and half its width across. */
  readonly long: number;
  readonly wide: number;
  /** The turn of its long side on the screen, in radians. */
  readonly rot: number;
  readonly colour: number;
  readonly alpha: number;
}

/** What the table is, for a test and a sheet. */
export interface LightFacts {
  /** Whether anything is laid at all (a land with a preset, set on). */
  readonly lit: boolean;
  /** Whether the light map is on (false: the named fallback, the grade alone). */
  readonly map: boolean;
  /** The first cell's place on the ground, the cell's side, and the count of cells each way. */
  readonly x0: number;
  readonly y0: number;
  readonly cellL: number;
  readonly cols: number;
  readonly rows: number;
  /**
   * The most cells a table of a view of this size holds each way, wherever the view's middle lies (the count
   * itself steps by one as the view moves over a cell's edge). The pictures the table is laid from are sized
   * by it, so that a picture's size follows from its own view alone. The view is taken shaken by the plan's
   * most (`camera_shake_max_L`), whatever this picture's shake: a shake makes no picture anew.
   */
  readonly mostCols: number;
  readonly mostRows: number;
  /** The lights read from the state for this picture. */
  readonly lights: number;
  readonly shadows: number;
  /** Every cell of the table is white: there is nothing to multiply the floor by, and the map is not laid. */
  readonly plain: boolean;
  /** The cells that hold any glow, as a box of the table (first column, first row, columns, rows); null where none does. */
  readonly glowBox: { readonly c0: number; readonly r0: number; readonly cols: number; readonly rows: number } | null;
}

/** A light of this picture: a shape on the ground and what it adds about it. */
interface Spot { readonly shape: AnyShape; readonly of: LightOf }

/** How far a place lies outside a shape, in L (0 inside it). A sector and a box are read as the disc about them: a light is soft, and its edge is no rule. */
function outside(shape: AnyShape, x: number, y: number): number {
  switch (shape.kind) {
    case 'circle': return Math.max(Math.hypot(x - shape.x, y - shape.y) - shape.r, 0);
    case 'capsule': {
      const dx = shape.x1 - shape.x0, dy = shape.y1 - shape.y0, len2 = dx * dx + dy * dy;
      const t = len2 === 0 ? 0 : Math.min(Math.max(((x - shape.x0) * dx + (y - shape.y0) * dy) / len2, 0), 1);
      return Math.max(Math.hypot(x - shape.x0 - t * dx, y - shape.y0 - t * dy) - shape.r, 0);
    }
    case 'sector': {
      // the disc about the sector's own middle: half way out along its direction
      const mid = (shape.rInner + shape.rOuter) / 2, half = (shape.rOuter - shape.rInner) / 2;
      return Math.max(Math.hypot(x - shape.x - Math.cos(shape.dir) * mid, y - shape.y - Math.sin(shape.dir) * mid) - half, 0);
    }
    case 'ring': {
      const d = Math.hypot(x - shape.x, y - shape.y);
      return d < shape.rInner ? shape.rInner - d : Math.max(d - shape.rOuter, 0);
    }
    case 'box': return Math.max(Math.hypot(x - shape.x, y - shape.y) - Math.max(Math.hypot(shape.hx, shape.hy), shape.w), 0);
  }
}

/** The box about a shape, grown by `by`: [x0, y0, x1, y1]. */
function boxOf(shape: AnyShape, by: number): [number, number, number, number] {
  switch (shape.kind) {
    case 'circle': return [shape.x - shape.r - by, shape.y - shape.r - by, shape.x + shape.r + by, shape.y + shape.r + by];
    case 'capsule': return [Math.min(shape.x0, shape.x1) - shape.r - by, Math.min(shape.y0, shape.y1) - shape.r - by, Math.max(shape.x0, shape.x1) + shape.r + by, Math.max(shape.y0, shape.y1) + shape.r + by];
    case 'sector':
    case 'ring': return [shape.x - shape.rOuter - by, shape.y - shape.rOuter - by, shape.x + shape.rOuter + by, shape.y + shape.rOuter + by];
    case 'box': {
      const r = Math.max(Math.hypot(shape.hx, shape.hy), shape.w) + by;
      return [shape.x - r, shape.y - r, shape.x + r, shape.y + r];
    }
  }
}

/** A light's share at `d` L outside its shape: whole at the shape, nothing at its reach, soft between. */
function fall(d: number, reach: number): number {
  if (d >= reach) return 0;
  const u = 1 - (d / reach) * (d / reach);
  return u * u;
}

const NO_FACTS: LightFacts = { lit: false, map: false, x0: 0, y0: 0, cellL: 1, cols: 0, rows: 0, mostCols: 0, mostRows: 0, lights: 0, shadows: 0, plain: true, glowBox: null };

/** The table of a level's light: what is read and answered, with no node. */
export interface LightTable {
  /** The light of this picture; false where nothing is lit (set off, or a land with no preset). */
  begin(state: State, view: Readonly<LightView>): boolean;
  at(x: number, y: number, kind: string): number;
  /** The colour to add to a thing whose foot stands at (x, y), by its kind: 0xRRGGBB, 0 where nothing is added. */
  more(x: number, y: number, kind: string): number;
  setShown(on: boolean): void;
  setMap(on: boolean): void;
  /** The player's words, from the next `begin` on. */
  setWords(words: Readonly<LightWords>): void;
  mapAt(x: number, y: number): number;
  /** The table of the last `begin`, four bytes a cell, row by row: the table's own bytes, not a copy. */
  bytes(): Uint8Array;
  /** What the light adds above white, times the look's share of it, cell by cell; and whether any cell holds any. */
  glow(): Uint8Array;
  glows(): boolean;
  shadows(): readonly CastShadow[];
  facts(): LightFacts;
}

/**
 * The table of a level's light. `lookOf` answers the look of a level's land (the look settings' own,
 * src/core/look/); a test hands another.
 */
export function createLightTable(lookOf: (level: string) => LandLook | null = landLook): LightTable {
  let shown = true, mapSet = true, mapOn = true;
  let brightnessPct: number | null = null, flashing: string | null = null, quality: string | null = null;
  let facts: LightFacts = NO_FACTS;
  let bytes = new Uint8Array(0), glow = new Uint8Array(0);
  let sum = new Float32Array(0);
  let casts: CastShadow[] = [];
  /** The lights of this picture: the weapons' first, `weapons` of them, then the gems'. */
  const spots: Spot[] = [];
  let weapons = 0;
  /** The share of the weapons' light the player's words leave (1 with no word). */
  let share = 1;
  /**
   * THE LIGHT'S ONE MEMORY (rule 28): the weapons' light of each cell of the ground as the last picture laid it
   * (held under the look's most, before the player's words), with the tick of the rules it was laid on (under
   * nought before the first picture), the cell's side and the place of its first cell, in cells of the ground.
   */
  let was = new Float32Array(0), next = new Float32Array(0);
  let wasTick = -1, wasCell = 0, wasCol0 = 0, wasRow0 = 0, wasCols = 0, wasRows = 0;

  /** The lights of this picture, from the state alone. */
  function read(state: State, look: LandLook): void {
    spots.length = 0;
    // a shape of a weapon of the player's that is live: it hurts now, and it is what the eye sees burn
    // times the player's Effect brightness (the plan: "multiplies weapon rendering by this slider") and his
    // Flashing's share; a gem's light is neither a weapon's nor a pulse, and is left
    // The share is taken in `fill` from the weapons' light of a place as it is laid with no word, after the
    // look's most (game-plan/BALANCE-weapons.md l.1209: what is drawn is multiplied by the slider): taken
    // from each weapon's light before, it took nothing away where the lights stood at the most together.
    share = (Math.max(brightnessPct ?? settingNumber('vfx_brightness_pct'), 0) / 100)
      * (flashing === FLASHING_OFF ? 0 : flashing === FLASHING_REDUCED ? look.reducedShare : 1);
    // a light that gives nothing is not a light: not read, not counted (a day land's gems; a weapon under
    // Flashing off or an Effect brightness of nothing)
    const gives = (of: LightOf): boolean => of.gain > 0 && of.reachL > 0;
    if (share > 0 && gives(look.weapon)) for (const s of state.shapes) if (s.phase === 'live') spots.push({ shape: s.shape, of: look.weapon });
    weapons = spots.length;
    if (gives(look.gem)) for (const g of state.field.gems) spots.push({ shape: { kind: 'circle', x: g.pos.x, y: g.pos.y, r: 0 }, of: look.gem });
  }

  /** The coded shadows of this picture: the knight's and each body's of the field whose foot is in or near the view. */
  function cast(state: State, look: LandLook, v: Readonly<LightView>): void {
    casts = [];
    const colour = lineColour('contact_shadow_rgb');
    const contact = lineNumber('contact_shadow_alpha_pct') / 100;
    const alpha = Math.min(contact * look.shadow.ofContact, 1);
    const pool = look.shadow.pool;
    const rot = Math.atan2(look.keyTo.y, look.keyTo.x);
    const one = (of: CastShadow['of'], id: number, x: number, y: number, r: number): void => {
      const long = r * look.shadow.longR, off = r * look.shadow.offR;
      if (Math.abs(x - v.x) > v.w / 2 + v.shakeL + long + off || Math.abs(y - v.y) > v.h / 2 + v.shakeL + long + off) return;
      casts.push({ of, part: 'thrown', id, x: x + look.keyTo.x * off, y: y + look.keyTo.y * off, long, wide: r * look.shadow.wideR, rot, colour, alpha });
      if (pool) casts.push({ of, part: 'pool', id, x, y, long: r * pool.wideR, wide: r * pool.deepR, rot: 0, colour, alpha: Math.min(contact * pool.ofContact, 1) });
    };
    const together = look.shadow.together;
    // the feet of every body of the field (a body beyond the view counts too: a shadow does not change as a
    // neighbour crosses the view's edge), each with the place of its first shadow in `casts`, -1 where none is laid
    const feet: { x: number; y: number; r: number; first: number }[] = [];
    const body = (of: CastShadow['of'], id: number, x: number, y: number, r: number): void => {
      const first = casts.length;
      one(of, id, x, y, r);
      if (together) feet.push({ x, y, r, first: casts.length > first ? first : -1 });
    };
    body('rider', -1, state.rider.pos.x, state.rider.pos.y, settingNumber('rider_body_radius_L'));
    for (const e of state.enemies) body('enemy', e.id, e.pos.x, e.pos.y, e.radius);
    if (!together) return;
    // bodies that stand together share one shadow's darkness: n shadows at 1 - (1 - a) ^ (1 / n), one over
    // the other, let through what one at `a` lets through
    const each = pool ? 2 : 1;
    for (const a of feet) {
      if (a.first < 0) continue;
      let n = 0;
      for (const b of feet) if (Math.hypot(b.x - a.x, b.y - a.y) < together.reachR * (a.r + b.r)) n += 1;
      if (n < 2) continue;
      for (let k = a.first; k < a.first + each; k++) casts[k] = { ...casts[k]!, alpha: 1 - (1 - casts[k]!.alpha) ** (1 / n) };
    }
  }

  function fill(look: LandLook, v: Readonly<LightView>, tick: number): void {
    const cell = look.cellL;
    const x0 = (Math.floor((v.x - v.w / 2 - v.shakeL) / cell) - 1) * cell;
    const y0 = (Math.floor((v.y - v.h / 2 - v.shakeL) / cell) - 1) * cell;
    const cols = Math.ceil((v.x + v.w / 2 + v.shakeL - x0) / cell) + 2;
    const rows = Math.ceil((v.y + v.h / 2 + v.shakeL - y0) / cell) + 2;
    // ceil(b) - floor(a) is at most ceil(b - a) + 1: one more than the first and the two cells of the edges make four
    // for the plan's most shake (by its name), not for this picture's: a shake that comes and goes is then laid
    // into the pictures that were there, and none is made anew while the screen shakes
    const shake = Math.max(v.shakeL, settingNumber('camera_shake_max_L'));
    const mostCols = Math.max(cols, Math.ceil((v.w + 2 * shake) / cell) + 4);
    const mostRows = Math.max(rows, Math.ceil((v.h + 2 * shake) / cell) + 4);
    const n = cols * rows;
    if (bytes.length !== n * 4) { bytes = new Uint8Array(n * 4); glow = new Uint8Array(n * 4); sum = new Float32Array(n * 3); }
    sum.fill(0);
    let plain = true;
    let gc0 = cols, gc1 = -1, gr0 = rows, gr1 = -1;
    const ease = look.ease;
    if (!mapOn || ease === undefined) wasTick = -1;
    if (mapOn) {
      const strongest = look.meet === 'strongest';
      /** Whether a cell holds light of a weapon that is listed no more (rule 28): the words are then taken though no weapon is read. */
      let falling = false;
      // RULE 28, between the weapons' lights and the player's words: the weapons' light of a cell of the
      // ground moves from one tick of the rules to the next by no more than the look's share of its most, up
      // and down, so no light of a weapon comes, goes or leaps in one step. A light that saw no tick before
      // (its first picture, a tick earlier than its last: another run, or another cell's side) knows nothing
      // of before and lays the picture of its state alone; so does a cell that was not in the last table.
      // Where the step does not bite the sum is left as it is, to the byte.
      const eased = (): void => {
        if (ease === undefined) return;
        const hz = settingNumber('sim_step_hz');
        const fresh = wasTick < 0 || tick < wasTick || wasCell !== cell;
        const ticks = fresh ? 0 : tick - wasTick;
        const up = (ticks * look.most) / (Math.max(Math.round(ease.riseS * hz), 0) + 1);
        const down = (ticks * look.most) / (Math.max(Math.round(ease.fallS * hz), 0) + 1);
        const col0 = Math.round(x0 / cell), row0 = Math.round(y0 / cell);
        if (next.length !== n * 3) next = new Float32Array(n * 3);
        for (let r = 0; r < rows; r++) {
          const pr = r + row0 - wasRow0;
          for (let c = 0; c < cols; c++) {
            const i = (r * cols + c) * 3;
            const top = Math.max(sum[i]!, sum[i + 1]!, sum[i + 2]!);
            const less = top > look.most ? look.most / top : 1;
            const pc = c + col0 - wasCol0;
            const known = !fresh && pr >= 0 && pr < wasRows && pc >= 0 && pc < wasCols;
            const j = (pr * wasCols + pc) * 3;
            let moved = false;
            for (let k = 0; k < 3; k++) {
              let value = Math.fround(sum[i + k]! * less);
              if (known) {
                const before = was[j + k]!, by = look.weapon.colour[k]!;
                if (value > before + up * by) { value = Math.fround(before + up * by); moved = true; }
                else if (value < before - down * by) { value = Math.fround(before - down * by); moved = true; }
              }
              next[i + k] = value;
            }
            if (moved) { sum[i] = next[i]!; sum[i + 1] = next[i + 1]!; sum[i + 2] = next[i + 2]!; falling = true; }
          }
        }
        const hold = was;
        was = next; next = hold;
        wasTick = tick; wasCell = cell; wasCol0 = col0; wasRow0 = row0; wasCols = cols; wasRows = rows;
      };
      // between the weapons' lights and the gems': the player's share of the weapons' light, as it would be
      // laid with no word (held under the look's most, the hue kept). With no word nothing is done here, and
      // the bytes are those of before.
      const worded = (): void => {
        if (share === 1 || (weapons === 0 && !falling)) return;
        for (let i = 0; i < n; i++) {
          const top = Math.max(sum[i * 3]!, sum[i * 3 + 1]!, sum[i * 3 + 2]!);
          const by = (top > look.most ? look.most / top : 1) * share;
          sum[i * 3] *= by; sum[i * 3 + 1] *= by; sum[i * 3 + 2] *= by;
        }
      };
      for (let at = 0; at <= spots.length; at++) {
        if (at === weapons) { eased(); worded(); }
        if (at === spots.length) break;
        const spot = spots[at]!;
        const reach = spot.of.reachL, [bx0, by0, bx1, by1] = boxOf(spot.shape, reach);
        const c0 = Math.max(Math.ceil((bx0 - x0) / cell), 0), c1 = Math.min(Math.floor((bx1 - x0) / cell), cols - 1);
        const r0 = Math.max(Math.ceil((by0 - y0) / cell), 0), r1 = Math.min(Math.floor((by1 - y0) / cell), rows - 1);
        for (let r = r0; r <= r1; r++) {
          for (let c = c0; c <= c1; c++) {
            const f = fall(outside(spot.shape, x0 + c * cell, y0 + r * cell), reach) * spot.of.gain;
            if (f <= 0) continue;
            const i = (r * cols + c) * 3;
            const l0 = f * spot.of.colour[0], l1 = f * spot.of.colour[1], l2 = f * spot.of.colour[2];
            if (strongest) {
              // lights that meet: the strongest alone, channel by channel (the look's `meet`)
              if (l0 > sum[i]!) sum[i] = l0;
              if (l1 > sum[i + 1]!) sum[i + 1] = l1;
              if (l2 > sum[i + 2]!) sum[i + 2] = l2;
            } else { sum[i] += l0; sum[i + 1] += l1; sum[i + 2] += l2; }
          }
        }
      }
    }
    const base: Rgb = mapOn ? look.ambient : [1, 1, 1];
    // the plan's most opacity of a weapon's ground effect (game-plan/BALANCE-weapons.md l.1211), by its name:
    // the glow is light a weapon lays on the ground, and a ground danger mark under it must read
    const cap = Math.floor(settingNumber('weapon_ground_alpha_max') * 255);
    for (let i = 0; i < n; i++) {
      // all the lights of this place together: no more than the look's most, the hue kept
      const top = Math.max(sum[i * 3]!, sum[i * 3 + 1]!, sum[i * 3 + 2]!);
      const less = top > look.most ? look.most / top : 1;
      let m0 = 0, m1 = 0, m2 = 0;
      for (let k = 0; k < 3; k++) {
        const value = (base[k]! + sum[i * 3 + k]! * less) * look.grade[k]!;
        const byte = Math.round(Math.min(value, 1) * 255);
        bytes[i * 4 + k] = byte;
        if (byte !== 255) plain = false;
        const more = Math.max(value - 1, 0) * look.glow * 255;
        if (k === 0) m0 = more; else if (k === 1) m1 = more; else m2 = more;
      }
      const high = Math.max(m0, m1, m2);
      const under = high > cap ? cap / high : 1;
      glow[i * 4] = Math.floor(m0 * under + 0.5); glow[i * 4 + 1] = Math.floor(m1 * under + 0.5); glow[i * 4 + 2] = Math.floor(m2 * under + 0.5);
      if (glow[i * 4]! > cap) glow[i * 4] = cap;
      if (glow[i * 4 + 1]! > cap) glow[i * 4 + 1] = cap;
      if (glow[i * 4 + 2]! > cap) glow[i * 4 + 2] = cap;
      if (glow[i * 4]! + glow[i * 4 + 1]! + glow[i * 4 + 2]! > 0) {
        const c = i % cols, r = (i - c) / cols;
        if (c < gc0) gc0 = c;
        if (c > gc1) gc1 = c;
        if (r < gr0) gr0 = r;
        if (r > gr1) gr1 = r;
      }
      bytes[i * 4 + 3] = 255;
      glow[i * 4 + 3] = 255;
    }
    glows = gc1 >= 0;
    facts = {
      lit: true, map: mapOn, x0, y0, cellL: cell, cols, rows, mostCols, mostRows, lights: mapOn ? spots.length : 0, shadows: casts.length, plain,
      glowBox: glows ? { c0: gc0, r0: gr0, cols: gc1 - gc0 + 1, rows: gr1 - gr0 + 1 } : null,
    };
  }
  let glows = false;

  /** A table read at a place as the drawing's filter reads it: between the four cells about it. */
  function read4(from: Uint8Array, x: number, y: number): number {
    const { x0, y0, cellL, cols, rows } = facts;
    const fx = Math.min(Math.max((x - x0) / cellL, 0), cols - 1), fy = Math.min(Math.max((y - y0) / cellL, 0), rows - 1);
    const c = Math.min(Math.floor(fx), cols - 2), r = Math.min(Math.floor(fy), rows - 2);
    const u = fx - c, w = fy - r;
    let out = 0;
    for (let k = 0; k < 3; k++) {
      const a = from[(r * cols + c) * 4 + k]!, b = from[(r * cols + c + 1) * 4 + k]!;
      const d = from[((r + 1) * cols + c) * 4 + k]!, e = from[((r + 1) * cols + c + 1) * 4 + k]!;
      out = (out << 8) | Math.round((a * (1 - u) + b * u) * (1 - w) + (d * (1 - u) + e * u) * w);
    }
    return out;
  }
  const sample = (x: number, y: number): number => (facts.lit ? read4(bytes, x, y) : WHITE);

  return {
    begin(state, view) {
      const look = shown ? lookOf(levelId(state.meta.level)) : null;
      if (look === null) {
        facts = NO_FACTS; casts = [];
        return false;
      }
      mapOn = mapSet && quality !== QUALITY_LOW;
      read(state, look);
      cast(state, look, view);
      fill(look, view, state.clock.tick);
      return true;
    },
    at(x, y, kind) {
      if (!facts.lit || GIVES_LIGHT.includes(kind) || AFTER_LIGHT.includes(kind)) return WHITE;
      return sample(x, y);
    },
    more(x, y, kind) {
      // the glow of the ground at that place: every cell of it lies under the cap, so what lies between does
      if (!facts.lit || !facts.map || !glows || GIVES_LIGHT.includes(kind) || AFTER_LIGHT.includes(kind)) return 0;
      return read4(glow, x, y);
    },
    setShown(on) {
      shown = on;
      if (!on) { facts = NO_FACTS; casts = []; }
    },
    setMap(on) { mapSet = on; },
    setWords(words) {
      if (words.brightnessPct !== undefined) brightnessPct = words.brightnessPct;
      if (words.flashing !== undefined) flashing = words.flashing;
      if (words.quality !== undefined) quality = words.quality;
    },
    mapAt: sample,
    bytes: () => bytes,
    glow: () => glow,
    glows: () => glows,
    shadows: () => casts,
    facts: () => facts,
  };
}
