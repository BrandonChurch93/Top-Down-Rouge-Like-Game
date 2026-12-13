// THE LORD'S DEATH IS SEEN, IN EVERY WINDOW (rows O3245 and O3274 of the keeper's list).
// O3245, the upright phone (the lead's ruling of Dec 11,
// 2026, 8:02 PM MT, on game-plan/ENEMIES-lords.md l.847, "Hold through the visible six-pose death and ring
// release (`lord_death_s`, 3.0 s)", and game-plan/BALANCE-feel.md l.176, which keeps the camera on the knight
// on the upright phone): "(a) UPRIGHT PHONE: A FAULT. ... a death outside the window is not visible;
// BALANCE-feel.md l.176 keeps the camera on the knight on the upright phone, which serves the fight and not his
// death. THE CURE I SET, a working pick, logged: on the upright phone, from the final hit the camera eases to
// the lord so that his picture stands whole inside the HUD-clear rectangle from his second key (0.50 s; the
// keys stand at 0.00 to 2.50 s by l.43) to his last, and goes back to the knight for the settle; where he
// stands whole in it already nothing moves."
// O3274, the sideways windows (the lead's word of Dec 12, 2026, 4:09 PM MT, as the keeper gave it at 4:33 PM
// MT): "O3274: YES, one rule ... O3245: under Reduce Motion the plain step": the upright phone's rule holds on
// the three sideways windows too, the same cure. So the cure reads no shape of a window: it reads the window
// of the tick, whatever it is. (Till that word the wide windows stayed as built, and this step asked a window
// taller than wide.)
//
// HOW IT IS BUILT. The camera's step (index.ts, camera) makes the rectangle of the tick as before, the hold at
// a map's wall included, and hands its middle here last. In a lord's death (the fight's stage 'dying', a stage
// a lord alone has), in a window of any shape, the middle is moved toward the NEAREST middle that holds his
// picture box whole inside the HUD-clear rectangle (the window of this tick under its top strip: the view's
// own sides and strip, read anew on every tick, nothing of a window kept), by the camera's own smooth step
// t x t x (3 - 2t) of the way, t running from the tick of the final hit to the first tick of his second key
// (lord_death_key_every_s). From that tick to his last he is held whole in it on every tick, whatever the
// camera under it does. Where the rectangle of the tick holds him whole already the way is nothing: the
// middle is the camera's own to the bit and no key is written, so no state of such a death moves. What the
// middle was moved by is kept (`gaze`), and from the first tick that is no tick of his death (the ring broken,
// the settle) it is let go by the same curve over the same time, back to the camera's own middle, the
// knight's.
// The tick of the final hit is the contract's record of it (state.stats.bossKillTicks, src/sim/contract/
// types.ts: the lord's lock writes it on the tick of the hit), so the way ends on his second key's own first
// tick whichever step of the tick the hit fell in; this step 5 first sees the stage on the tick after.
// PICK (the ruling says "eases to the lord so that his picture stands whole inside the HUD-clear rectangle"
// and names no place in it): the nearest place, his box on the rectangle's side he lay beyond, so that the
// knight stays in the picture wherever the two can both be. To undo: his box's middle on the rectangle's.
// PICK (the ruling names no curve and no time but the second key's): the camera's own smooth step, done on
// the second key's first tick. To undo: another curve in `smooth`.
// PICK (the ruling: "goes back to the knight for the settle"; it names no time): the way back takes the time
// of the way there (lord_death_key_every_s), so that the settle's pickup cue (victory_settle_s, the gems to
// the rider) has him in the picture for the most of it. To undo: another setting's name in the way back.
// PICK (the lead's word of Dec 12, 4:09 PM MT: "under Reduce Motion the plain step"; BALANCE-feel.md l.178,
// "replaces zoom swoops with a gentle opacity cross-fade or step cut"; ENEMIES-lords.md l.848, "No pulse,
// shake or zoom"): I read "the plain step" as the step cut, no ease: under Reduce motion both ways are a cut,
// on the first tick of each, as built for O3245. To undo: `still` taken out of the two shares.
// PICK (the plan's rows give a body a drawn length and no width, BALANCE-feel.md l.233; the scene's box,
// src/ui/edge-marker.ts pictureBox by src/scenes/level/bodies.ts drawnHeightL, is its builder's marked pick
// and the rules may not read a scene): the box is said again here, the same sum, and a test holds the two
// equal (tests/sim/rider/lord-death-seen.test.ts). To undo: one function of the contract that both read.
import { planTable } from '../../data/index';
import { enemyById, optionOn } from '../contract/index';
import type { Ctx, State, Vec } from '../contract/index';

/** What the camera keeps of it (rider.own.cam): how far the middle stands off the camera's own, and the tick the way back counts from. */
export interface LordSeenKept {
  gaze?: Vec;
  gazeAt?: number;
}

/** A rectangle on the ground, in L; y grows down the screen. */
export interface GroundBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * How far inside the rectangle's sides his box is held: of the arithmetic, no measure of the game (the sum of
 * a side and a half span, taken back, may fall a bit short of the side).
 */
const INSIDE = 1 / (1 << 30);

const CLASS_COLUMN = 'Enemy class';
const DRAWN_COLUMN = 'Drawn length (L)';
const RADIUS_COLUMN = 'Body radius (L)';
let drawnRows: { radius: number; drawn: number }[] | null = null;

/** The rows of the plan's table of body classes (BALANCE-feel.md l.233): the body's radius and the drawn length, in L, the shortest drawn first. */
function drawnTable(): { radius: number; drawn: number }[] {
  if (drawnRows) return drawnRows;
  const table = planTable('BALANCE-feel').tables.find((t) => t.header[0] === CLASS_COLUMN && t.header.includes(DRAWN_COLUMN) && t.header.includes(RADIUS_COLUMN));
  if (!table) throw new Error(`The plan's BALANCE-feel has no table of "${CLASS_COLUMN}" with the columns "${DRAWN_COLUMN}" and "${RADIUS_COLUMN}" (game-plan/BALANCE-feel.md l.233)`);
  const rows = table.rows.map((r) => ({ radius: Number(r[table.header.indexOf(RADIUS_COLUMN)]), drawn: Number(r[table.header.indexOf(DRAWN_COLUMN)]) }));
  for (const r of rows) if (!(r.radius > 0) || !(r.drawn > 0)) throw new Error(`A row of the plan's table of "${CLASS_COLUMN}" gives no radius or no drawn length above 0 (game-plan/BALANCE-feel.md l.233)`);
  if (rows.length === 0) throw new Error(`The plan's table of "${CLASS_COLUMN}" has no row (game-plan/BALANCE-feel.md l.233)`);
  drawnRows = rows.sort((a, b) => a.drawn - b.drawn);
  return drawnRows;
}

/**
 * The picture box of a body on the ground, in L, as the scene lays it (src/ui/edge-marker.ts, pictureBox): as
 * high over its feet as its class is drawn and as wide, the feet in the middle of its foot. The drawn length
 * is the scene's reading of the table (src/scenes/level/bodies.ts, drawnHeightL): the rows of the least body
 * radius that is no smaller than the body's, and of them the tallest; a body wider than every row takes the
 * tallest row's length grown by its radius over that row's.
 */
export function pictureBoxOf(body: { pos: Vec; radius: number }): GroundBox {
  const rows = drawnTable();
  let radius = Infinity;
  for (const row of rows) if (row.radius >= body.radius && row.radius < radius) radius = row.radius;
  let drawn = 0;
  for (const row of rows) if (row.radius === radius && row.drawn > drawn) drawn = row.drawn;
  if (!(drawn > 0)) {
    const last = rows[rows.length - 1]!;
    drawn = (last.drawn * body.radius) / last.radius;
  }
  return { left: body.pos.x - drawn / 2, right: body.pos.x + drawn / 2, top: body.pos.y - drawn, bottom: body.pos.y };
}

/** The camera's own smooth step. */
const smooth = (t: number): number => t * t * (3 - (t + t));

/**
 * The nearest middle to `at` whose span holds [lo, hi], the span reaching `before` to the low side of its
 * middle and `after` to the high side. A box longer than the span stands with its middle on the span's.
 */
function holding(at: number, lo: number, hi: number, before: number, after: number): number {
  const least = hi - after + INSIDE;
  const most = lo + before - INSIDE;
  if (least > most) return (lo + hi) / 2 + (before - after) / 2;
  return Math.max(least, Math.min(most, at));
}

/**
 * The rectangle's middle of this tick with the lord's death in it: `x`, `y` are the middle the camera made
 * (the hold at a map's wall included), `w` and `h` the rectangle's sides and `strip` the top strip's depth, all
 * in L at this tick's zoom. Null where the middle stands: no lord's death and nothing kept, or he whole in it.
 */
export function lordSeenStep(state: State, ctx: Ctx, kept: LordSeenKept, x: number, y: number, w: number, h: number, strip: number): Vec | null {
  const fight = state.boss;
  const tick = state.clock.tick;
  const ticks = ctx.ticks(ctx.data.number('lord_death_key_every_s'));
  const still = optionOn(state, ctx.data, 'reduceMotion');
  const lord = fight !== null && fight.stage === 'dying' ? enemyById(state, fight.enemyId) : undefined;
  if (lord !== undefined) {
    const box = pictureBoxOf(lord);
    const kills = state.stats.bossKillTicks;
    // No record of the hit (a fight laid by hand): he is held at once.
    const t = still || ticks <= 0 || kills.length === 0 ? 1 : Math.max(0, Math.min(1, (tick - kills[kills.length - 1]!) / ticks));
    const share = t >= 1 ? 1 : smooth(t);
    const gx = (holding(x, box.left, box.right, w / 2, w / 2) - x) * share;
    const gy = (holding(y, box.top, box.bottom, h / 2 - strip, h / 2) - y) * share;
    delete kept.gazeAt;
    if (gx === 0 && gy === 0) {
      delete kept.gaze;
      return null;
    }
    kept.gaze = { x: gx, y: gy };
    return { x: x + gx, y: y + gy };
  }
  const gaze = kept.gaze;
  if (gaze === undefined) return null;
  if (kept.gazeAt === undefined) kept.gazeAt = tick - 1;
  const t = still || ticks <= 0 ? 1 : Math.min(1, (tick - kept.gazeAt) / ticks);
  if (t >= 1) {
    delete kept.gaze;
    delete kept.gazeAt;
    return null;
  }
  const left = 1 - smooth(t);
  return { x: x + gaze.x * left, y: y + gaze.y * left };
}
