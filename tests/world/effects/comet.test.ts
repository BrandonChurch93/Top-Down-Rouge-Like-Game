// THE COMET FLAIL (game-plan/BALANCE-weapons.md l.1134 to l.1139, the fusion of the Spiked Flail and the Fireball:
// "Keeps from the Flail: one ball on a 2.1 L chain, one circle a second, Rot. From the Fireball: a blast at the
// densest group, push, Burn."; "The ball is a burning comet, radius 0.5 L ... Each full circle hurls one fireball at
// the densest group within 6.0 L: blast 1.3 L"; l.126: the Flail's ball turns clockwise; game-plan/SOUND.md l.353,
// W079: "A burning ball 0.5 L wide circles the knight once a second on a 2.1 L chain; each full circle it hurls one
// fireball"; game-plan/GAME-PLAN-catalogue.md l.204, the picture WE-FU4-3).
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the five fusions, the Comet Flail first ... the look BUILT as your
// line on your own head ..., a failing test first for each rule the look must hold"; the rules he names:
// BALANCE-weapons.md l.1208 ("... and all six fusions" hold their brightness down inside a danger mark), l.1209
// (brightness), l.1211 (the cap of a ground effect: the comet is none), l.1212 (never the danger colour).
// What the rules list for the look `comet_flail` (src/sim/weapons/comet_flail.ts): the ball, ONE circle where the
// ball is, live, for as long as the weapon is carried (the Flail's own `swing`); and for each fireball hurled ONE
// circle at the landing place, r the blast's, a tell while the ball is in the air and live while it hurts (the
// Fireball's own `burst`). Every circle names the knight's shown place as x2, y2.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import cometCut from '../../../assets-src/fx-comet/pieces/index.json';
import cometPart from '../../../assets-src/fx-comet/part.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { fusions, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { COMET, COMET_AREA_CAP_SETTING, COMET_BALL, COMET_BLAST_SETTING, COMET_CUT, COMET_LOOK, COMET_PART, COMET_PART_SETTING, COMET_WREATH, cometTail } from '../../../src/world/effects/comet';
import { PACK, WAITS_ON_A_LOOK, installEffects, cometPartRadiusL, weaponLines } from '../../../src/world/effects/index';
import { FLAIL, FLAIL_PART } from '../../../src/world/effects/starters';
import type { FrameBook } from '../../../src/world/effects/steel';
import { DIM_IN_MARK } from '../../../src/world/effects/weapons';
import { dangerPalette } from '../../../src/world/marks/numbers';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Laid = { pics: Pic[]; parts: Part[] };
function sink(now: number, over: Partial<WorldSink> = {}): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], parts: [] };
  return {
    laid,
    sink: {
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha) => { laid.parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); },
      ...over,
    } as WorldSink,
  };
}
// The frames of the three parts the look lays (its own, the Flail's chain, the Fireball's ball and blast) as the pack's own script makes them.
const FIREBALL_PART = 'fx-fireball';
const FRAMES = (() => {
  const all = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
  for (const name of [COMET_PART, FLAIL_PART, FIREBALL_PART]) {
    const read = readPart(join(ROOT, 'assets-src', name)) as { part: unknown; faults: string[] };
    if (read.faults.length) throw new Error(read.faults.join('; '));
    for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) all.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  }
  return all;
})();
const book: FrameBook = (name) => FRAMES.get(name) ?? null;
const none: FrameBook = () => null;
/** The pack as it stands before the comet's part is in it: the Flail's and the Fireball's frames and none of the comet's. */
const unpacked: FrameBook = (name) => (name.startsWith(`${COMET_PART}/`) ? null : FRAMES.get(name) ?? null);

const R = settingNumber('f_comet_comet_radius_L');
const CHAIN = settingNumber('f_comet_chain_L');
const BLAST = settingNumber('f_comet_blast_radius_L');
const AREA_CAP = settingNumber('area_mult_cap');
const HIT = ticksOf(settingNumber('w_fireball_hit_s'));
const WINDUP = ticksOf(settingNumber('w_fireball_windup_s'));
const LOB = ticksOf(settingNumber('w_fireball_lob_s'));
const TURN = Math.PI * 2;
const KNIGHT = { x: 3, y: -2 };
const SINCE = 40;
const TAILS = Array.from({ length: COMET.segments }, (_, i) => cometTail(i));
/** The ball as the rules list it on the tick `now` (spiked_flail.ts, swing: `ball0`), at the angle `at` about the knight. */
const ball = (now: number, at = 0.7, over: Partial<WorldItem> = {}, area = 1): WorldItem => ({
  kind: 'shape', id: 1, x: KNIGHT.x + Math.cos(at) * CHAIN * area, y: KNIGHT.y + Math.sin(at) * CHAIN * area, x2: KNIGHT.x, y2: KNIGHT.y, angle: 0, arc: 0, facing: 1, size2: 0,
  size: R * area, look: COMET_LOOK, form: 'base', t: 0, value: 0, shape: 'circle', stateSince: SINCE, until: now, state: 'live', ...over,
} as WorldItem);
const CAST = 300;
const LANDS = CAST + WINDUP + LOB;
/** A fireball of a full circle as the rules list it (fireball.ts, burst): one circle at the landing place from the cast to the blast's last tick. */
const blast = (now: number, over: Partial<WorldItem> = {}, area = 1): WorldItem => ({
  kind: 'shape', id: 32, x: KNIGHT.x + 4, y: KNIGHT.y + 1.5, x2: KNIGHT.x, y2: KNIGHT.y, angle: 0, arc: 0, facing: 1, size2: 0,
  size: BLAST * area, look: COMET_LOOK, form: 'base', t: 0, value: 0, shape: 'circle', stateSince: now < LANDS ? CAST : LANDS, until: LANDS + HIT - 1, state: now < LANDS ? 'tell' : 'live', ...over,
} as WorldItem);
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === COMET_LOOK);
  if (!l) throw new Error('no line for the Comet Flail');
  return l;
};
const lay = (it: WorldItem, now: number, over: Partial<WorldSink> = {}, b: FrameBook = book): Laid => { const s = sink(now, over); line(b).painter(it, s.sink); return s.laid; };
const near = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;
const PALETTES = ['default', 'red_green', 'blue_yellow'];
const isFlame = (p: Pic): boolean => p.frame === COMET_WREATH || TAILS.includes(p.frame);
const isIron = (p: Pic): boolean => p.frame === COMET_BALL || p.frame === `${FLAIL_PART}/chain`;
/** The angle of a place about the knight, as the ball's own is measured. */
const about = (x: number, y: number): number => Math.atan2(y - KNIGHT.y, x - KNIGHT.x);
/** The way from angle b round to angle a, anticlockwise as the player sees it (y is down), in [0, TURN). */
const behind = (a: number, b: number): number => (((b - a) % TURN) + TURN) % TURN;
/** Every state of the ball: [what, the item, the tick it is drawn on]. */
const every: [string, WorldItem, number][] = [
  ['the tick the fusion is made', ball(SINCE, 0.1), SINCE],
  ['a quarter round', ball(SINCE + 15, 0.1 + TURN / 4), SINCE + 15],
  ['left of the knight', ball(SINCE + 77, 3.0), SINCE + 77],
  ['above the knight', ball(SINCE + 301, -1.6), SINCE + 301],
  ['the largest ball the rules can lay (the cap of Area)', ball(SINCE + 500, 0.7, {}, AREA_CAP), SINCE + 500],
  ['the largest ball on the chain as written (a chain the window holds short)', ball(SINCE + 501, 2.2, { x: KNIGHT.x + Math.cos(2.2) * CHAIN, y: KNIGHT.y + Math.sin(2.2) * CHAIN, size: R * AREA_CAP }), SINCE + 501],
];

describe('the Comet Flail in the weapons\' register', () => {
  it('has one line, named by the fusion\'s id of the data, for every form; the plan\'s list of the weapons held down inside a danger mark names it ("and all six fusions", BALANCE-weapons.md l.1208): its painter says the word', () => {
    expect(weaponLines(none).filter((l) => l.look === COMET_LOOK).length).toBe(1);
    expect(COMET_LOOK).toBe('comet_flail');
    expect(Object.keys(fusions)).toContain(COMET_LOOK);
    expect(DIM_IN_MARK).toContain(COMET_LOOK);
    expect(line().painter.dimInMark).toBe(true);
    expect(line().forms).toBeUndefined();
  });
  it('NO TAKE, ONE PART: cut by script from the fusion\'s own icon (assets-src/fx-comet/cut.py) into the ball, its wreath and the tail\'s straight pieces; the part\'s radius stands for THE LARGEST BALL THE RULES CAN LAY, read by name (the comet\'s radius by the cap of Area); the ball\'s paint inside the circle that hits and the wreath\'s outside it; the painter\'s shares and colours are the cut\'s own', () => {
    expect(cometPart.part).toBe(COMET_PART);
    expect(cometPart.pack).toBe('common');
    expect(cometPart.size.setting).toBe(COMET_PART_SETTING);
    expect(cometPart.size.px).toBe(cometCut.partRadiusPx);
    expect([COMET_PART_SETTING, COMET_AREA_CAP_SETTING, COMET_BLAST_SETTING]).toEqual(['f_comet_comet_radius_L', 'area_mult_cap', 'f_comet_blast_radius_L']);
    expect(near(cometPart.size.times * settingNumber(COMET_PART_SETTING), R * AREA_CAP)).toBe(true);
    expect(near(cometPartRadiusL(), R * AREA_CAP)).toBe(true);
    expect(cometPart.frames.map((f) => `${COMET_PART}/${f.name}`)).toEqual([COMET_BALL, COMET_WREATH, ...TAILS]);
    for (const f of cometPart.frames) expect(f.from, f.name).toBe(cometCut.icon);
    expect(cometCut.ball.farthestPaintPx).toBeLessThanOrEqual(cometCut.partRadiusPx + 1);
    expect(cometCut.wreath.nearestPaintPx).toBeGreaterThanOrEqual(cometCut.partRadiusPx - 1);
    expect(COMET.segments).toBe(cometCut.read.segments);
    expect(COMET.segments).toBe(cometCut.tail.segments.length);
    expect(COMET.rootAt).toBe(cometCut.read.rootAt);
    expect(COMET.step).toBe(cometCut.tail.stepInRadii);
    const hex = (c: number[]): number => (c[0]! << 16) | (c[1]! << 8) | c[2]!;
    expect(COMET_CUT).toEqual({ pale: hex(cometCut.colours.pale), ember: hex(cometCut.colours.ember) });
    // every piece of the tail has paint, and less of it the farther behind the ball from the second on (the comet's tail thins)
    const paint = cometCut.tail.segments.map((s) => s.paint);
    for (const p of paint) expect(p).toBeGreaterThan(0);
    for (let i = 2; i < paint.length; i++) expect(paint[i]!, `tail-${i}`).toBeLessThan(paint[i - 1]!);
  });
  it('THE BALL IS NEVER TAKEN FOR A BLAST: the largest ball the rules can lay is smaller than the smallest blast (the comet\'s radius by the cap of Area under the blast\'s radius; Area never under 1, src/sim/weapons/stats.ts)', () => {
    expect(R * AREA_CAP).toBeLessThan(BLAST);
  });
  it('a shape the rules do not lay for the look lays nothing, nor a circle of no size', () => {
    for (const shape of ['sector', 'capsule', 'ring', 'box']) expect(lay(ball(SINCE + 9, 0.7, { shape } as Partial<WorldItem>), SINCE + 9), shape).toEqual({ pics: [], parts: [] });
    expect(lay(ball(SINCE + 9, 0.7, { size: 0 }), SINCE + 9)).toEqual({ pics: [], parts: [] });
  });
});

// THE COMET FLAIL HAS LEFT THE LIST OF LOOKS THAT WAIT (the lead's RULE 24 of Dec 9, 2026, 1:08 PM MT: "(1) YOU
// DECIDE INSIDE YOUR OWN PIECE by the kit and the plan: looks inside your files"; "(4) ... A question of yours
// still open with me that lies inside your piece: your own pick stands, build on it"; my record of 1:41 PM (5):
// "Each look leaves the list in one sha with its test and a sheet from the pack, as the Falcons did"). Its ten
// frames stand in the shared pack since the sheets builder's f7e6cb2c, with the Flail's chain and the Fireball's
// three. The comet is no ground look (l.1211 does not name it): the scene lays it where it lays a weapon's own
// shape, and holds it down inside a danger mark by the painter's word (l.1208). A WORKING LOOK under the guard of
// the lead's fx20 (1:51 PM MT), never a finished one.
describe('the Comet Flail in the game\'s register', () => {
  const COMMON = (JSON.parse(readFileSync(join(ROOT, 'public/assets/common/pack.json'), 'utf8')) as { sheets: unknown[]; parts: Record<string, unknown>; frames: Record<string, { sheet: number; wL: number; hL: number; ax: number; ay: number }> });
  const packed: FrameBook = (name) => { const f = COMMON.frames[name]; return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };
  /** Every state of the look: the ball's, and the fireball of a full circle from its cast to its blast's last tick. */
  const states: [string, WorldItem, number][] = [
    ...every,
    ...[CAST, CAST + WINDUP + 2, LANDS - 1, LANDS, LANDS + HIT - 1].map((now): [string, WorldItem, number] => [`the fireball of a full circle on tick ${now}`, blast(now), now]),
  ];

  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT (one painter for every form, for the common pack): the game\'s register is handed the look\'s painter, it says the word of a look held down inside a danger mark (l.1208, "and all six fusions"), and it lays in every state of the ball and of its fireball what this file\'s clauses measure, the ball a picture and never the ball of code', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(COMET_LOOK);
    const got = new Map<string, { pack: string; painter: WorldPainter }>();
    installEffects({ paint: (pack, kind, look, form, painter) => { got.set(`${kind}|${look}|${form}`, { pack, painter }); }, frameInfo: packed, ANY: '*' });
    const handed = got.get(`shape|${COMET_LOOK}|*`);
    expect(handed).toBeDefined();
    expect([...got.keys()].filter((k) => k.startsWith(`shape|${COMET_LOOK}|`))).toEqual([`shape|${COMET_LOOK}|*`]);
    expect(handed!.pack).toBe(PACK);
    expect((handed!.painter as { dimInMark?: boolean }).dimInMark).toBe(true);
    for (const [what, it, now] of states) {
      const a = sink(now); handed!.painter(it, a.sink);
      expect(a.laid, what).toEqual(lay(it, now, {}, packed));
    }
    for (const [what, it, now] of every) {
      const a = sink(now); handed!.painter(it, a.sink);
      expect(a.laid.pics.filter((p) => p.frame === COMET_BALL).length, what).toBe(1);
      expect(a.laid.pics.filter((p) => p.frame === COMET_WREATH).length, what).toBeGreaterThan(0);
    }
  });

  it('EVERY PICTURE IT LAYS STANDS IN THE COMMON PACK OF THIS TREE (public/assets/common/pack.json; no frame read from assets-src), on a sheet the pack names, and the pack is on the game\'s list: the comet\'s ten, the Flail\'s chain and the Fireball\'s own, and no other; the comet\'s each as the pack\'s own script cuts it from its part', () => {
    const listed = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    expect(listed).toContain(PACK);
    expect(COMMON.parts[COMET_PART]).toBeDefined();
    const seen = new Set<string>();
    for (const [what, it, now] of states) {
      const laid = lay(it, now, {}, packed);
      for (const pic of laid.pics) {
        seen.add(pic.frame);
        expect(COMMON.frames[pic.frame], `${what}: ${pic.frame}`).toBeDefined();
        expect(COMMON.sheets[COMMON.frames[pic.frame]!.sheet], `${what}: ${pic.frame}`).toBeDefined();
      }
    }
    const comets = [COMET_BALL, COMET_WREATH, ...TAILS];
    for (const frame of comets) expect(seen.has(frame), frame).toBe(true);
    expect(seen.has(`${FLAIL_PART}/chain`)).toBe(true);
    for (const frame of seen) expect(comets.includes(frame) || frame === `${FLAIL_PART}/chain` || frame.startsWith(`${FIREBALL_PART}/`), frame).toBe(true);
    for (const frame of comets) {
      const f = COMMON.frames[frame]!, own = FRAMES.get(frame)!;
      expect([f.wL, f.hL, f.ax, f.ay].every((v, i) => near(v, [own.wL, own.hL, own.ax, own.ay][i]!, 1e-6)), frame).toBe(true);
    }
  });
});

describe('the comet', () => {
  it('THE BALL IS ONE PICTURE ON THE RULES\' PLACE, AS LARGE AS THE CIRCLE THAT HITS (l.1137: "a burning comet, radius 0.5 L"): about its measured middle, untinted, whole, turned with its chain (its left toward the knight), and laid LAST, over its chain, its wreath and its tail', () => {
    for (const [what, it, now] of every) {
      const l = lay(it, now), balls = l.pics.filter((p) => p.frame === COMET_BALL), f = FRAMES.get(COMET_BALL)!;
      expect(balls.length, what).toBe(1);
      const b = balls[0]!;
      expect(l.pics[l.pics.length - 1], what).toBe(b);
      expect([b.x, b.y], what).toEqual([it.x, it.y]);
      expect(near(b.sx, (f.wL * it.size) / cometPartRadiusL()), what).toBe(true);
      expect(near(b.sy, (f.hL * it.size) / cometPartRadiusL()), what).toBe(true);
      expect(near(b.rot, about(it.x, it.y)), what).toBe(true);
      expect([b.tint, b.alpha, b.ax, b.ay, b.add], what).toEqual([0xffffff, 1, f.ax, f.ay, false]);
    }
  });
  it('THE WREATH is the flame about the ball: one picture on the same place, the same size and the same turn, under the ball', () => {
    for (const [what, it, now] of every) {
      const l = lay(it, now), w = l.pics.filter((p) => p.frame === COMET_WREATH), b = l.pics.find((p) => p.frame === COMET_BALL)!, f = FRAMES.get(COMET_WREATH)!;
      expect(w.length, what).toBe(1);
      expect([w[0]!.x, w[0]!.y, w[0]!.rot], what).toEqual([b.x, b.y, b.rot]);
      expect(near(w[0]!.sx, (f.wL * it.size) / cometPartRadiusL()), what).toBe(true);
      expect(l.pics.indexOf(w[0]!), what).toBeLessThan(l.pics.indexOf(b));
    }
  });
  it('HANGS ON THE FLAIL\'S OWN CHAIN (l.1136: "Keeps from the Flail: one ball on a 2.1 L chain"): the Flail\'s links end to end on the line from the knight\'s hand to the ball\'s circle, the last ending on the circle that hits, as thick as the Flail\'s at the same Area and never thicker than its file', () => {
    for (const [what, it, now] of every) {
      const l = lay(it, now), links = l.pics.filter((p) => p.frame === `${FLAIL_PART}/chain`), f = FRAMES.get(`${FLAIL_PART}/chain`)!;
      const reach = Math.hypot(it.x - KNIGHT.x, it.y - KNIGHT.y), at = about(it.x, it.y);
      expect(links.length, what).toBeGreaterThan(0);
      const each = links[0]!.sx;
      links.forEach((p, i) => {
        const d = Math.hypot(p.x - KNIGHT.x, p.y - KNIGHT.y);
        expect(near(about(p.x, p.y), at, 1e-6), what).toBe(true);
        expect(near(d, reach * FLAIL.chainFrom + each * (i + 0.5), 1e-6), what).toBe(true);
        expect(near(p.rot, at), what).toBe(true);
        expect(near(p.sy, (f.hL * it.size) / R), what).toBe(true);
        expect([p.tint, p.alpha, p.add], what).toEqual([0xffffff, 1, false]);
      });
      expect(near(reach * FLAIL.chainFrom + each * links.length, reach - it.size, 1e-6), what).toBe(true);
      expect(it.size / R, what).toBeLessThanOrEqual(AREA_CAP + 1e-9);
      for (const p of links) expect(l.pics.indexOf(p), what).toBeLessThan(l.pics.indexOf(l.pics.find((q) => q.frame === COMET_BALL)!));
    }
  });
  it('THE TAIL LIES ON THE BALL\'S OWN CIRCLE, BEHIND IT (l.126: the ball turns clockwise as the player sees it, so the tail lies anticlockwise of it): every piece once, each on the circle about the knight at the ball\'s own reach, turned along the circle, a step behind the one before from the cut\'s root, the farthest laid first; the whole tail under half a turn', () => {
    for (const [what, it, now] of every) {
      const l = lay(it, now), reach = Math.hypot(it.x - KNIGHT.x, it.y - KNIGHT.y), at = about(it.x, it.y);
      const tails = l.pics.filter((p) => TAILS.includes(p.frame));
      expect(tails.map((p) => p.frame), what).toEqual([...TAILS].reverse());
      const k = it.size / cometPartRadiusL();
      const step = COMET.step * it.size;
      for (const p of tails) {
        const i = TAILS.indexOf(p.frame), f = FRAMES.get(p.frame)!;
        expect(near(Math.hypot(p.x - KNIGHT.x, p.y - KNIGHT.y), reach, 1e-6), `${what} ${p.frame}`).toBe(true);
        const back = behind(about(p.x, p.y), at);
        expect(near(back * reach, COMET.rootAt * it.size + (i + 0.5) * step, 1e-6), `${what} ${p.frame}`).toBe(true);
        expect(back, `${what} ${p.frame}`).toBeLessThan(TURN / 2);
        // its picture's right is the way the ball goes (the tangent, clockwise), its foot the knight's side
        expect(near(Math.cos(p.rot), Math.cos(about(p.x, p.y) + TURN / 4), 1e-9) && near(Math.sin(p.rot), Math.sin(about(p.x, p.y) + TURN / 4), 1e-9), `${what} ${p.frame}`).toBe(true);
        expect(near(p.sx, f.wL * k), `${what} ${p.frame}`).toBe(true);
        expect([p.tint, p.ax, p.ay, p.add], `${what} ${p.frame}`).toEqual([0xffffff, f.ax, f.ay, false]);
        expect(l.pics.indexOf(p), what).toBeLessThan(l.pics.indexOf(l.pics.find((q) => q.frame === `${FLAIL_PART}/chain`)!));
      }
      // the step the painter reads from the frame is the cut's own
      expect(near(step / it.size, cometCut.tail.stepInRadii, 0.02), what).toBe(true);
    }
  });
  it('THE TAIL LIVES BY THE TICK ALONE: each piece is as long as it was cut and narrows and widens across, never wider than it was cut for the ball\'s size and never under the pick\'s share of that, once in the pick\'s count of ticks; two pieces do not breathe together', () => {
    const it0 = ball(SINCE + 100, 0.7);
    const widths = (now: number): number[] => lay({ ...it0, until: now }, now).pics.filter((p) => TAILS.includes(p.frame)).map((p) => p.sy / (FRAMES.get(p.frame)!.hL * (it0.size / cometPartRadiusL())));
    const seen = Array.from({ length: COMET.breathTicks }, (_, t) => widths(SINCE + 100 + t));
    for (const w of seen) for (const v of w) { expect(v).toBeLessThanOrEqual(1 + 1e-9); expect(v).toBeGreaterThanOrEqual(1 - COMET.breath - 1e-9); }
    for (let i = 0; i < COMET.segments; i++) expect(Math.max(...seen.map((w) => w[i]!)) - Math.min(...seen.map((w) => w[i]!)), `piece ${i}`).toBeGreaterThan(COMET.breath * 0.5);
    widths(SINCE + 100).forEach((v, i) => expect(near(v, widths(SINCE + 100 + COMET.breathTicks)[i]!, 1e-9), `piece ${i}`).toBe(true));
    expect(near(seen[3]![0]!, seen[3]![1]!, 1e-6)).toBe(false);
  });
  it('SHEDS SPARKS: the pick\'s count of small discs of the cut\'s own two colours behind the ball, between its circle and outside it, none larger than the pick\'s share of the ball, each smaller and fainter the farther behind, moved by the tick alone', () => {
    for (const [what, it, now] of every) {
      const l = lay(it, now), reach = Math.hypot(it.x - KNIGHT.x, it.y - KNIGHT.y), at = about(it.x, it.y);
      expect(l.parts.length, what).toBe(COMET.sparks);
      expect(l.parts.length, what).toBeGreaterThan(0);
      for (const p of l.parts) {
        expect(p.shape, what).toBe('disc');
        expect([COMET_CUT.pale, COMET_CUT.ember], what).toContain(p.colour);
        expect(p.sx, what).toBeLessThanOrEqual(it.size * COMET.sparkSize + 1e-9);
        expect(p.alpha, what).toBeLessThanOrEqual(1);
        const d = Math.hypot(p.x - KNIGHT.x, p.y - KNIGHT.y);
        expect(d, what).toBeGreaterThanOrEqual(reach - 1e-9);
        expect(d, what).toBeLessThanOrEqual(reach + it.size * COMET.sparkOut + 1e-9);
        expect(behind(about(p.x, p.y), at), what).toBeLessThan(TURN / 2);
      }
      // each spark by its own place in the row, a tick on, the ball held where it is: one that lies farther behind than it lay is the same spark gone on, not one born anew at the ball (comet.ts l.135: "smaller and fainter as it goes")
      const next = lay({ ...it, until: now + 1 }, now + 1).parts, back = (p: Part): number => behind(about(p.x, p.y), at);
      const gone = l.parts.flatMap((p, n) => { const q = next[n]; return q !== undefined && back(q) > back(p) ? [[p, q] as const] : []; });
      if (gone.length === 0) throw new Error(`${what}: no spark lies farther behind a tick on, so nothing is held smaller or fainter`);
      for (const [p, q] of gone) {
        expect(q.sx, what).toBeLessThan(p.sx);
        expect(q.alpha, what).toBeLessThan(p.alpha);
      }
    }
    const a = lay(ball(SINCE + 100, 0.7), SINCE + 100).parts, b = lay(ball(SINCE + 103, 0.7), SINCE + 103).parts;
    expect(a).not.toEqual(b);
  });
  it('keeps the fused orbit visible when the consumed Flail sheet is late and rejoins its chain on recovery', () => {
    const now = SINCE + 1, orbit = ball(now);
    let online = false;
    const live: FrameBook = name => !online && name.startsWith(FLAIL_PART + '/') ? null : book(name);
    const waiting = lay(orbit, now, {}, live);
    expect(waiting.pics.at(-1)).toMatchObject({ frame: COMET_BALL, x: orbit.x, y: orbit.y });
    expect(waiting.pics.some(p => p.frame === COMET_WREATH)).toBe(true);
    expect(waiting.pics.some(p => p.frame === FLAIL_PART + '/chain')).toBe(false);
    online = true;
    expect(lay(ball(now + 1), now + 1, {}, live).pics.some(p => p.frame === FLAIL_PART + '/chain')).toBe(true);
  });

  it('where the pack holds no frame of the comet NOTHING of the comet is laid, no chain alone; the look waits and the game draws as today', () => {
    for (const [what, it, now] of every) {
      expect(lay(it, now, {}, none), what).toEqual({ pics: [], parts: [] });
      expect(lay(it, now, {}, unpacked), what).toEqual({ pics: [], parts: [] });
    }
  });
  it('let go by the rules (the fusion gone) it is nowhere: iron is where the rules say and nowhere after', () => {
    expect(lay(ball(SINCE + 100, 0.7, { endAt: SINCE + 100, keptUntil: SINCE + 106 }), SINCE + 102)).toEqual({ pics: [], parts: [] });
  });
});

describe('the fireball of each full circle (l.1137: "Each full circle hurls one fireball at the densest group within 6.0 L: blast 1.3 L")', () => {
  it('IS THE FIREBALL\'S OWN, by the Fireball\'s painters: in the tell nothing through the wind-up and then the Fireball\'s ball on its way from the knight to the landing place; live, the Fireball\'s blast on the rules\' place; nothing of the comet\'s part', () => {
    expect(lay(blast(CAST), CAST)).toEqual({ pics: [], parts: [] });
    const flying = lay(blast(LANDS - 3), LANDS - 3);
    expect(flying.pics.length).toBeGreaterThan(0);
    for (const p of flying.pics) expect(p.frame.startsWith(`${FIREBALL_PART}/`)).toBe(true);
    const head = flying.pics[flying.pics.length - 1]!;
    expect(Math.hypot(head.x - KNIGHT.x, head.y - KNIGHT.y)).toBeGreaterThan(0);
    expect(Math.hypot(head.x - blast(LANDS - 3).x, head.y - blast(LANDS - 3).y)).toBeLessThan(Math.hypot(KNIGHT.x - blast(0).x, KNIGHT.y - blast(0).y));
    const burst = lay(blast(LANDS + 1), LANDS + 1);
    expect(burst.pics.some((p) => p.frame === `${FIREBALL_PART}/blast` && p.x === blast(LANDS + 1).x && p.y === blast(LANDS + 1).y)).toBe(true);
    for (const l of [flying, burst]) for (const p of l.pics) expect(p.frame.startsWith(`${COMET_PART}/`) || p.frame.startsWith(`${FLAIL_PART}/`)).toBe(false);
  });
  it('keeps the Fireball flight and fade, picture for picture', () => {
    const fire = weaponLines(book).find((x) => x.look === 'fireball')!;
    for (const now of [CAST, CAST + WINDUP + 2, LANDS - 1, LANDS + HIT - 1]) for (const area of [1, AREA_CAP]) {
      const s = sink(now);
      fire.painter({ ...blast(now, {}, area), look: 'fireball' } as WorldItem, s.sink);
      expect(lay(blast(now, {}, area), now), `tick ${now} area ${area}`).toEqual(s.laid);
    }
  });
  it('covers the full hit on landing, including a second landing away from the rider', () => {
    const fire = weaponLines(book).find((x) => x.look === 'fireball')!;
    for (const area of [1, 1.28, AREA_CAP]) for (const x of [-3.41257, 2]) {
      const impact = blast(LANDS, { x, y: -6.52902, stateSince: CAST }, area);
      const full = sink(LANDS + Math.floor(HIT / 2));
      fire.painter({ ...impact, look: 'fireball' }, full.sink);
      const frame = FIREBALL_PART + '/blast';
      const expected = full.laid.pics.find(p => p.frame === frame)!;
      for (const now of [LANDS, LANDS + 1]) {
        const first = lay(impact, now).pics.find(p => p.frame === frame)!;
        expect([first.x, first.y]).toEqual([impact.x, impact.y]);
        expect([first.sx, first.sy]).toEqual([expected.sx, expected.sy]);
      }
    }
  });
});

describe('the rules of the plan on every state', () => {
  it('NEVER THE DANGER COLOUR (l.1212): every coded part is laid in a colour the cut MEASURED on the icon\'s own flame, none a colour of any of the three danger palettes; the pictures are laid untinted', () => {
    const danger = PALETTES.flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    for (const [what, it, now] of every) {
      const l = lay(it, now);
      for (const p of l.parts) { expect(danger, what).not.toContain(p.colour); expect([COMET_CUT.pale, COMET_CUT.ember], what).toContain(p.colour); }
      for (const p of l.pics) expect(p.tint, what).toBe(0xffffff);
    }
    for (const c of [COMET_CUT.pale, COMET_CUT.ember]) expect(danger).not.toContain(c);
  });
  it('THE FLAME answers to the player\'s Effect brightness and THE IRON does not (l.1209; as the Flail\'s ball: iron, not light): at half, the wreath, every piece of the tail and every spark at half its strength, the ball and its chain whole, nothing else changed; at nought no flame is laid and the ball still hangs on its chain', () => {
    for (const [what, it, now] of every) {
      const whole = lay(it, now, { brightnessPct: 100 }), half = lay(it, now, { brightnessPct: 50 });
      expect(half.pics.length, what).toBe(whole.pics.length);
      expect(half.parts.length, what).toBe(whole.parts.length);
      half.pics.forEach((p, i) => { const w = whole.pics[i]!; expect(near(p.alpha, isFlame(p) ? w.alpha / 2 : w.alpha), `${what} ${p.frame}`).toBe(true); expect({ ...p, alpha: 0 }, what).toEqual({ ...w, alpha: 0 }); });
      half.parts.forEach((p, i) => { const w = whole.parts[i]!; expect(near(p.alpha, w.alpha / 2), what).toBe(true); expect({ ...p, alpha: 0 }, what).toEqual({ ...w, alpha: 0 }); });
      const dark = lay(it, now, { brightnessPct: 0 });
      expect(dark.parts, what).toEqual([]);
      expect(dark.pics.every(isIron), what).toBe(true);
      expect(dark.pics.filter((p) => p.frame === COMET_BALL).length, what).toBe(1);
      expect(dark.pics, what).toEqual(whole.pics.filter(isIron));
    }
  });
  it('lays NO ADDED LIGHT and nothing that flashes: under the player\'s Flashing reduced and off it lays what it lays under on (GAME-PLAN-settings.md l.36; the lead, Dec 6, 2026: the light is not laid, the paint stays; this is all paint)', () => {
    for (const [what, it, now] of every) {
      const on = lay(it, now, { flashing: 'on' } as Partial<WorldSink>);
      for (const p of on.pics) expect(p.add, what).toBe(false);
      for (const word of ['reduced', 'off']) expect(lay(it, now, { flashing: word } as Partial<WorldSink>), `${what} ${word}`).toEqual(on);
    }
  });
  it('NEVER LARGER THAN ITS FILE: no picture of the comet\'s part is drawn wider or higher than the pack holds its frame, in any state, the largest ball the rules can lay among them; and a flame is never laid stronger than whole', () => {
    // (the Flail's own chain is held by its own clause above: as thick as the Flail lays it at the same Area)
    for (const [what, it, now] of every) for (const p of lay(it, now).pics.filter((q) => q.frame.startsWith(`${COMET_PART}/`))) {
      const whole = FRAMES.get(p.frame)!;
      expect(Math.abs(p.sx), `${what} ${p.frame}`).toBeLessThanOrEqual(whole.wL + 1e-9);
      expect(Math.abs(p.sy), `${what} ${p.frame}`).toBeLessThanOrEqual(whole.hL + 1e-9);
      expect(p.alpha, `${what} ${p.frame}`).toBeLessThanOrEqual(1);
    }
    const big = lay(ball(SINCE + 500, 0.7, {}, AREA_CAP), SINCE + 500).pics.find((p) => p.frame === COMET_BALL)!;
    expect(near(big.sx, FRAMES.get(COMET_BALL)!.wL)).toBe(true);
  });
  it('reads the item and the tick and nothing else: the same item on the same tick lays the same', () => {
    for (const [what, it, now] of every) expect(lay(it, now), what).toEqual(lay(it, now));
  });
});
