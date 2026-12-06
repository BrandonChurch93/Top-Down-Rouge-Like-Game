// THE RING'S WALL OF LAND 1, A WORKING LOOK FOR ONE SHEET (the lead's order of Dec 5, 2026, 3:44 AM MT: "ONE
// SHEET FIRST, nothing built into the game"; O1225). NOT IN THE GAME: no file of src/ names this one, it is in
// no register and in no pack the game loads; the dev page ring-wall.ts alone calls it, with a pack of its own
// under out/ (assets-src/walls-la1/ring.py).
//
// THE PLAN: "Above the band a low wall of the land's own material rises ...: Borderland Keep, sharpened stakes
// and torn blue banners" (game-plan/ENEMIES-bosses.md l.83; boss-cards/LA1-borderland-keep.md l.5); a Runner's
// ring has "two gates on opposite sides, at the top and the bottom of the ring (LR277), drawn as barred gaps in
// the wall" (ENEMIES-bosses.md l.540), and "The gate farthest from the knight unbars" (l.542).
//
// HOW IT IS LAID (every value of RING_WALL a PICK of this sheet, a look value the plan does not name; with the
// build they go to src/world/floors/look.ts):
//   1. The ground is flat to the screen (LR230): the ring is a true circle and every stake stands upright, a
//      picture of its own with its foot on the ground.
//   2. THE WALL STANDS IN THE BAND AND HIDES NO FLOOR OF THE RING. The plan calls the band of the rules "a
//      `0.40 L` outer stake/wall band on each side" (game-plan/BALANCE-feel.md l.132) and fits the camera to
//      the band's outer edge (the same lines' table: a computer's clear view is as tall as the outer ring), so
//      a wall that stood outside the band would lie under the window's lower edge on a computer. On the upper
//      half and at the two sides a stake's foot stands in the band (footInBand of its width from the solid
//      edge) and the stake rises up the screen, away from the ring. On the lower half the foot stands lower by
//      the sine of its place, so that at the lowest point the stake's tip lies tipInBand of the band from the
//      solid edge and the stake hangs down the screen: no px of a stake lies inside the solid edge r anywhere
//      (the walled maps' lower wall, the lead's ruling 2a of Dec 4, 2026: "their tops alone, which hide no
//      floor and no body"; work/manager/BUILD-57.md, 9 (a): "NO PART OF A DANGER MARK IS HIDDEN BY A PROP").
//      What it does hide is the band's own outer part, and at the lowest point all of the band but its inner
//      edge: said on the sheet.
//   3. The stakes are walked along that foot line at one pitch, the same in every picture (a hash of the
//      place's count picks which of the twelve; no clock, no random number), and laid from the highest foot to
//      the lowest, so that a lower one lies over a higher one where the wall runs down the screen.
//   4. Torn banners hang on it to each side of the highest and of the lowest point, where the wall runs across
//      the screen, each with its spar on the stakes' tips.
//   5. A Runner's ring: at the top and at the bottom the stakes leave the gate's place free; the gate barred
//      is one picture between the two posts' feet, the gate unbarred its two posts, the bars leaning outside.
//      The clear way between the posts is look.ts RING_GATE.widthL (`runner_ring_gate_width_L`).
//   6. THREE LOOKS for the twenty-eighth sheet (the lead's rulings of Dec 5, 2026, 4:39 AM MT), `RingLook`: the
//      twenty-seventh sheet's (take 7's banners, the neat picket), take 10's bluer banners, and with them the
//      uneven picket (RING_WALL.uneven: a size and a lean for each stake from the hash of its place).
// It reads what it is handed and changes nothing; it keeps nothing between two pictures.
import type { WorldSink } from '../../../../src/contracts/world';
import { mix32 } from '../../../../src/core/rng';
import { frameInfo, lay } from '../../../../src/world/index';
import { RING_GATE } from '../../../../src/world/floors/look';

export const RING_WALL = {
  /** The part of the working pictures (assets-src/walls-la1/ring.py writes it under out/). */
  part: 'ring-la1',
  stakes: 12,
  banners: 4,
  /** Where a foot stands in the band on the upper half and at the sides, and where a tip lies in it at the lowest point: shares of the band from the solid edge. */
  footInBand: 0.5,
  tipInBand: 0.2,
  /** How far two stakes' feet stand apart, as a share of a stake's width: under one, they touch. */
  pitchShare: 0.9,
  /** How many places the foot line is measured in, a turn. */
  fine: 1440,
  /**
   * Where the banners hang, in turns from the ring's right, down the screen first: to each side of the lowest
   * and of the highest point, where the wall runs across the screen. A banner's spar lies on the stakes' tips,
   * or as much farther from the ring as keeps its whole picture outside the line the tips stand on at the
   * lowest point: it hides no floor.
   */
  bannerAt: [0.25 - 0.125, 0.25 - 0.068, 0.25 + 0.068, 0.25 + 0.125, 0.75 - 0.125, 0.75 - 0.068, 0.75 + 0.068, 0.75 + 0.125],
  /** The shade at a stake's foot: a flat dark disc; its colour, its strength, half its width and half its depth as shares of the stake's width. */
  shade: { colour: 0x141008, alpha: 0.3, wide: 0.75, deep: 0.3 },
  /** How far past a gate's post the stakes begin, as a share of a stake's width. */
  gateGap: 0.2,
  /** Take 10's banners (assets-src/walls-la1/ring.py, `blue_<i>`): how many were cut. */
  blues: 5,
  /**
   * THE UNEVEN PICKET (the lead's word of Dec 5, 2026, 4:39 AM MT: "uneven heights and a lean of a few degrees
   * picked by the same hash of the place"; no take, the same twelve pictures): a stake stands at a size from
   * `small` to `large` of its picture's own and leans up to `leanDeg` to either side, about its foot; both
   * from the hash of its place's count, the same in every picture. The foot line is laid for the largest, so
   * that no tip comes nearer the ring than the neat picket's; the feet stand nearer each other (`pitchShare`
   * of a stake's width), so that the smallest two side by side still touch.
   */
  uneven: { small: 0.86, large: 1.1, leanDeg: 3.5, pitchShare: 0.82 },
  /** How near the solid edge a banner of the upper half may hang: a share of the band (the lower half's hang from the tips' line, tipInBand). */
  bannerInBand: 0.05,
} as const;

/** Which banners hang and how the stakes stand: the twenty-seventh sheet's look is `grey` and `neat`. */
export interface RingLook { banners: 'grey' | 'blue' | 'none'; picket: 'neat' | 'uneven' }
export const RING_LOOK_27: RingLook = { banners: 'grey', picket: 'neat' };

/** The gates of the ring drawn: none (a boss's ring), both barred, or the one named unbarred. */
export type RingGates = 'none' | 'barred' | 'top' | 'bottom';

interface Piece { frame: string; x: number; y: number; key: number; scale: number; rot: number }

const TURN = Math.PI * 2;
const DEG = TURN / 360;

/** The wall of a ring, whole: its stakes, banners and gates. Gives how many pictures it laid. */
export function ringWall(sink: WorldSink, ring: { x: number; y: number; r: number }, bandL: number, gates: RingGates, look: RingLook = RING_LOOK_27): number {
  const part = RING_WALL.part;
  const first = frameInfo(`${part}/stake_0`);
  if (first === null) return 0;
  let tall = 0, wide = 0;
  for (let i = 0; i < RING_WALL.stakes; i++) {
    const f = frameInfo(`${part}/stake_${i}`);
    if (f === null) return 0;
    tall = Math.max(tall, f.hL);
    wide += f.wL / RING_WALL.stakes;
  }
  const un = RING_WALL.uneven;
  const uneven = look.picket === 'uneven';
  // A banner's spar lies on the tips of the stakes as painted; the foot line of the lower half is laid for the
  // tallest a stake can stand.
  const tips = tall;
  if (uneven) tall *= un.large;
  const foot = ring.r + bandL * RING_WALL.footInBand;
  const low = ring.r + bandL * RING_WALL.tipInBand;
  /** The foot of a thing `h` tall at the place `a` of the ring (see 2). */
  const footOf = (a: number, h: number): { x: number; y: number } => {
    const s = Math.sin(a);
    const d = s > 0 ? foot + (low + h - foot) * s : foot;
    return { x: ring.x + Math.cos(a) * d, y: ring.y + s * d };
  };
  // The foot line's length, from the top, clockwise on the screen.
  const n = RING_WALL.fine;
  const along = new Float64Array(n + 1);
  let before = footOf(-TURN / 4, tall);
  for (let i = 1; i <= n; i++) {
    const at = footOf(-TURN / 4 + (i / n) * TURN, tall);
    along[i] = along[i - 1]! + Math.hypot(at.x - before.x, at.y - before.y);
    before = at;
  }
  const whole = along[n]!;
  const count = Math.max(1, Math.round(whole / (wide * (uneven ? un.pitchShare : RING_WALL.pitchShare))));
  const pieces: Piece[] = [];
  const barred = frameInfo(`${part}/gate_barred`);
  const openLeft = frameInfo(`${part}/gate_open_left`);
  const openRight = frameInfo(`${part}/gate_open_right`);
  // How far to each side of a gate's middle no stake stands: half the clear way, a post, and a little.
  const post = barred === null ? 0 : (barred.wL - RING_GATE.widthL) / 2;
  const free = gates === 'none' ? 0 : RING_GATE.widthL / 2 + post + wide * RING_WALL.gateGap;
  let j = 0;
  for (let k = 0; k < count; k++) {
    const want = ((k + 0.5) / count) * whole;
    while (j < n && along[j + 1]! < want) j++;
    const a = -TURN / 4 + ((j + (want - along[j]!) / Math.max(along[j + 1]! - along[j]!, 1e-9)) / n) * TURN;
    const which = mix32(k + 1) >>> 0;
    const frame = `${part}/stake_${which % RING_WALL.stakes}`;
    const at = footOf(a, tall);
    if (free > 0 && Math.abs(at.x - ring.x) < free + wide / 2) continue;
    // Two more numbers of the same hash, each 0 to 1: the size and the lean.
    const u = ((which >>> 8) & 0xff) / 0xff, v = ((which >>> 16) & 0xff) / 0xff;
    const scale = uneven ? un.small + (un.large - un.small) * u : 1;
    const rot = uneven ? (v * 2 - 1) * un.leanDeg * DEG : 0;
    pieces.push({ frame, x: at.x, y: at.y, key: at.y, scale, rot });
  }
  // The banners: each with its spar on the tips of the stakes at its place, laid after the stakes it hangs on.
  for (let b = 0; look.banners !== 'none' && b < RING_WALL.bannerAt.length; b++) {
    const name = look.banners === 'blue' ? `${part}/blue_${b % RING_WALL.blues}` : `${part}/banner_${b % RING_WALL.banners}`;
    const f = frameInfo(name);
    if (f === null) continue;
    const at = footOf(RING_WALL.bannerAt[b]! * TURN, tall);
    if (free > 0 && Math.abs(at.x - ring.x) < free + f.wL / 2) continue;
    // The corner of the picture nearest the ring's middle is kept outside the circle `low` (see 2).
    const near = Math.max(0, Math.abs(at.x - ring.x) - f.wL / 2);
    const lower = Math.sin(RING_WALL.bannerAt[b]! * TURN) > 0;
    // Take 10's banners on the upper half hang to just outside the solid edge; the twenty-seventh sheet's to the tips' line.
    const keep = lower || look.banners === 'grey' ? low : ring.r + bandL * RING_WALL.bannerInBand;
    const reach = Math.sqrt(Math.max(0, keep * keep - near * near));
    const y = lower ? Math.max(at.y - tips, ring.y + reach) : Math.min(at.y - tips, ring.y - reach - f.hL);
    pieces.push({ frame: name, x: at.x, y, key: at.y + f.wL, scale: 1, rot: 0 });
  }
  // The gates of a Runner's ring: at the top and at the bottom (LR277).
  if (gates !== 'none' && barred !== null) {
    for (const side of ['top', 'bottom'] as const) {
      const open = gates === side;
      const list = open ? [[`${part}/gate_open_left`, -RING_GATE.widthL / 2, openLeft], [`${part}/gate_open_right`, RING_GATE.widthL / 2, openRight]] as const : [[`${part}/gate_barred`, 0, barred]] as const;
      for (const [frame, dx, f] of list) {
        if (f === null) continue;
        const y = side === 'top' ? ring.y - foot : ring.y + low + f.hL;
        pieces.push({ frame, x: ring.x + dx, y, key: y, scale: 1, rot: 0 });
      }
    }
  }
  pieces.sort((p, q) => p.key - q.key || p.x - q.x);
  const sh = RING_WALL.shade;
  for (const p of pieces) if (p.frame.includes('/stake_')) sink.add('disc', p.x, p.y, wide * sh.wide, wide * sh.deep, 0, sh.colour, sh.alpha);
  let laid = 0;
  for (const p of pieces) if (lay(sink, p.frame, p.x, p.y, p.scale, false, p.rot)) laid++;
  return laid;
}
