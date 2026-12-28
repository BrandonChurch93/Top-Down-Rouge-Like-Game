// THE CINDER HATCHETS' HATCHET IN FLIGHT (game-plan/GAME-PLAN-catalogue.md l.25: "A fan of iron hatchets with
// ember edges."; game-plan/BALANCE-weapons.md l.379, l.392: "hatchet hit radius; Area scales it";
// game-plan/sound/cues.tsv l.38: "tumbling, chopping spins fanning away, their edges trailing a thin hiss of
// sparks."). THE LEAD'S RULING of Dec 6, 2026, 4:30 AM MT on the sheet of 4:12 AM MT: "CINDER HATCHETS: THE
// OTHER (148 px of the wrapped haft out, the head 1.3 times as large) and the fan born at the saddle ... Built
// red first, no take."; and his rule: "a thrown weapon's body in flight may be cut shorter in the haft by
// script so its head reads at 100 percent in the closer view; the head's pixels are never touched and the
// card's icon is never touched."
// What the painter lays for the rules' capsule `hatchet<n>` with `flight` (src/sim/weapons/cinder_hatchets.ts:
// from where it was to where it is, `from` the tick it was loosed): the shot's own shadow, the sparks its heel
// shed, the tongue off its heel, the hatchet turning.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import flight from '../../../assets-src/fx-hatchet/pieces/flight.json';
import whole from '../../../assets-src/fx-hatchet/pieces/index.json';
import hatchetPart from '../../../assets-src/fx-hatchet/part.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { weaponLines } from '../../../src/world/effects/index';
import { settingNumber, settingNumbers, weapons } from '../../../src/data/index';
import { edgeAndShadow } from '../../../src/world/bodies/plan';
import { HATCHETS, HATCHET_CUT, HATCHET_FRAME, HATCHET_LOOK, HATCHET_PART, HATCHET_PART_SETTING, HATCHET_TONGUE, saddleOfTheRig } from '../../../src/world/effects/hatchets';
import type { FrameBook } from '../../../src/world/effects/steel';
import { DIM_IN_MARK } from '../../../src/world/effects/weapons';
import rig from '../../../src/world/rider/rig.json';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Disc = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Laid = { pics: Pic[]; discs: Disc[]; order: string[] };
function sink(now: number): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], discs: [], order: [] };
  return {
    laid,
    sink: {
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha) => { laid.discs.push({ shape, x, y, sx, sy, rot, colour, alpha }); laid.order.push('shape'); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); laid.order.push(frame); },
    },
  };
}
// The hatchet's frame as the pack's own script makes it of the part (pipeline/art/pack.mjs), not as this file thinks it is.
const FRAMES = (() => {
  const read = readPart(join(ROOT, 'assets-src', HATCHET_PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const frames = (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number; img: { width: number; height: number } }[] }).frames;
  return new Map(frames.map((f) => [f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay, wPx: f.img.width, hPx: f.img.height }]));
})();
// The Fireball's ball as the common pack holds it on this main (public/assets/common/pack.json, `fx-fireball/ball`): its size in L and its anchor, the bright head.
const BALL = { wL: 1.2675, hL: 0.507, ax: 0.8, ay: 0.5, wPx: 125, hPx: 50 };
const book: FrameBook = (name) => {
  if (name === HATCHET_TONGUE) return BALL;
  const f = FRAMES.get(name);
  return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null;
};
const R = settingNumber(HATCHET_PART_SETTING);
const HZ = settingNumber('sim_step_hz');
const STEP = settingNumber('w_hatchets_speed_L_s') / HZ;
const FLIGHT = settingNumber('shot_flight_height_L');
const BORN = 400;
const AT = { x: 5, y: 6 };
/** The rules' capsule of a hatchet `age` ticks after it was loosed at AT, flying `way`: from where it was to where it is. */
const item = (age: number, way = 0, over: Partial<WorldItem> = {}): WorldItem => ({
  kind: 'shape', id: 2, x: AT.x + Math.cos(way) * STEP * age, y: AT.y + Math.sin(way) * STEP * age, x2: AT.x + Math.cos(way) * STEP * (age + 1), y2: AT.y + Math.sin(way) * STEP * (age + 1),
  size: R, size2: 0, angle: 0, arc: 0, facing: 1, look: HATCHET_LOOK, form: 'base', t: 0.1, value: 0, shape: 'capsule', stateSince: BORN, until: BORN + age, state: 'live', ...over,
} as WorldItem);
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === HATCHET_LOOK);
  if (!l) throw new Error('no line for the Cinder Hatchets');
  return l;
};
const lay = (age: number, way = 0, over: Partial<WorldItem> = {}, b: FrameBook = book, share = 0): Laid => { const s = sink(BORN + age + share); line(b).painter(item(age, way, over), s.sink); return s.laid; };
const body = (l: Laid): Pic => { const p = l.pics.filter((x) => x.frame === HATCHET_FRAME); if (p.length !== 1) throw new Error(`${p.length} hatchets laid`); return p[0]!; };
const tongues = (l: Laid): Pic[] => l.pics.filter((x) => x.frame === HATCHET_TONGUE);
const TURN = Math.PI * 2;
const near = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;
/** Ticks after which a hatchet has flown the ease and is on its lane. */
const ON_LANE = Math.ceil(HATCHETS.easeL / STEP) + 1;
const F = FRAMES.get(HATCHET_FRAME);

it('releases the packed haft at one glove and leaves no copy there once on lane', () => {
  for (const side of [-1, 1]) {
    const grip = { x: 0.16 * side, y: -0.35 };
    for (const spread of [-0.3, 0, 0.3]) {
      const way = (side < 0 ? Math.PI : 0) + spread;
      const over = { hatchetGrip: grip };
      const p = body(lay(0, way, over));
      const u = (55 - flight.middlePx[0]!) * R / flight.partRadiusPx;
      const v = (256 - flight.middlePx[1]!) * R * side / flight.partRadiusPx;
      expect(p.x + u * Math.cos(p.rot) - v * Math.sin(p.rot)).toBeCloseTo(AT.x + grip.x, 6);
      expect(p.y + u * Math.sin(p.rot) + v * Math.cos(p.rot)).toBeCloseTo(AT.y + grip.y, 6);
      expect(body(lay(ON_LANE, way, over))).toEqual(body(lay(ON_LANE, way)));
    }
  }
});

describe('the Cinder Hatchets in the weapons\' register', () => {
  it('has one line, named by the weapon\'s id of the data; the plan does not list it among the effects held down inside a danger mark (BALANCE-weapons.md l.1208)', () => {
    expect(Object.keys(weapons)).toContain(HATCHET_LOOK);
    expect(weaponLines(book).filter((l) => l.look === HATCHET_LOOK).length).toBe(1);
    expect(DIM_IN_MARK).not.toContain(HATCHET_LOOK);
  });

  it('the part is cut for the hatchet\'s hit radius of the data, and the pack makes its one frame, for the common pack', () => {
    expect(hatchetPart.size.setting).toBe(HATCHET_PART_SETTING);
    expect(hatchetPart.pack).toBe('common');
    expect(hatchetPart.frames.map((f) => `${HATCHET_PART}/${f.name}`)).toEqual([HATCHET_FRAME]);
    expect(F).toBeDefined();
    expect(hatchetPart.size.px).toBe(flight.partRadiusPx);
    expect(hatchetPart.frames[0]!.anchor).toEqual(flight.middlePx);
  });

  it('THE LEAD\'S RULE of the haft: the body in flight is the card\'s cut with a piece of its wrapped haft out, by script; no pixel of the head moved; the card\'s cut is the file it was', () => {
    expect(flight.headPxMoved).toBe(0);
    expect(flight.headPxOfPaint).toBeGreaterThan(0);
    expect(flight.takenOutOfTheHaftPx).toBeGreaterThan(0);
    expect(flight.takenOutOfTheHaftPx).toBeLessThan(flight.lengthOfTheWholePx);
    expect(flight.from).toBe('pieces/hatchet.png');
    expect(flight.made).toContain('no take');
    // the head 1.3 times as large as on the whole hatchet turned about the middle of its length in the same hit circle (the lead's word)
    expect(flight.headTimes).toBe(1.3);
    expect(flight.fromSha256.length).toBe(64);
    expect(whole.item).toBe(HATCHET_LOOK);
    // and its paint stands within the hit circle less the rim
    expect(flight.farthestSolidPaintPx).toBeLessThanOrEqual(flight.partRadiusPx * (1 - flight.rim) + 0.01);
  });

  it('the painter\'s facts of the picture are the cut\'s own: the picture\'s own turn and where its heel stands from the point it turns about, in hit radii', () => {
    expect(near(HATCHET_CUT.ownRad, flight.ownRad, 1e-6)).toBe(true);
    expect(near(HATCHET_CUT.heel[0], (flight.heelPx[0]! - flight.middlePx[0]!) / flight.partRadiusPx, 1e-4)).toBe(true);
    expect(near(HATCHET_CUT.heel[1], (flight.heelPx[1]! - flight.middlePx[1]!) / flight.partRadiusPx, 1e-4)).toBe(true);
  });

  it('a shape the rules do not lay for a hatchet in flight lays nothing (the evolved form\'s burst is a circle), nor a hatchet without a radius, nor one whose picture the pack does not hold (no shadow without its hatchet)', () => {
    for (const shape of ['ring', 'sector', 'circle', 'box']) expect(lay(ON_LANE, 0, { shape } as Partial<WorldItem>).order).toEqual([]);
    expect(lay(ON_LANE, 0, { size: 0 }).order).toEqual([]);
    expect(lay(ON_LANE, 0, {}, () => null).order).toEqual([]);
    // without the ball the hatchet flies with no tongue and no sparks
    const bare = lay(ON_LANE, 0, {}, (n) => (n === HATCHET_TONGUE ? null : book(n)));
    expect(bare.pics.map((p) => p.frame)).toEqual([HATCHET_FRAME]);
  });
});

describe('the hatchet on its lane', () => {
  it('is one picture, paint and not light, untinted and whole, turned about the frame\'s own anchor, laid last, over the place it is in the rules\' capsule, lifted by the pick\'s share of the height a shot flies at', () => {
    const l = lay(ON_LANE);
    const p = body(l);
    expect(l.order[l.order.length - 1]).toBe(HATCHET_FRAME);
    expect(p.add).toBe(false);
    expect(p.tint).toBe(0xffffff);
    expect(p.alpha).toBe(1);
    expect(p.ax).toBe(F!.ax);
    expect(p.ay).toBe(F!.ay);
    // on a whole tick it stands on the capsule's first end, and between two ticks it goes to the second by the share: never outside the capsule the rules hit with
    const it0 = item(ON_LANE);
    expect(near(p.x, it0.x)).toBe(true);
    expect(near(p.y, it0.y - FLIGHT * HATCHETS.low)).toBe(true);
    const half = body(lay(ON_LANE, 0, {}, book, 0.5));
    expect(near(half.x, (it0.x + it0.x2) / 2)).toBe(true);
    expect(HATCHETS.low).toBeGreaterThan(0);
    expect(HATCHETS.low).toBeLessThanOrEqual(1);
  });

  it('is drawn so that the px the part is cut for are the hit radius: its paint stands within the hit circle, the rim kept, and Area scales it as it scales the hit (BALANCE-weapons.md l.392)', () => {
    for (const mult of [1, 1.3, settingNumber('area_mult_cap')]) {
      const p = body(lay(ON_LANE, 0, { size: R * mult }));
      expect(near(p.sx, F!.wL * mult)).toBe(true);
      expect(near(Math.abs(p.sy), F!.hL * mult)).toBe(true);
      const paintR = (flight.farthestSolidPaintPx / flight.size[0]!) * p.sx;
      expect(paintR).toBeLessThanOrEqual(R * mult);
      expect(paintR).toBeGreaterThan(R * mult * 0.9);
    }
  });

  // THE LEAD'S BOUND of Dec 6, 2026, 2:37 AM MT: "a picture is never drawn larger than its file".
  const CLOSEST = Math.min(...settingNumbers('field_zoom_start_choices'));
  const PX_AT_CLOSEST = sharpest().pxPerL / CLOSEST;

  it('is never drawn larger than the piece it is cut to: at the closest start view, with Area at its cap, in the sharpest window; nor is its tongue larger than the ball the common pack holds', () => {
    const l = lay(ON_LANE, 0, { size: R * settingNumber('area_mult_cap') });
    const p = body(l);
    expect(p.sx * PX_AT_CLOSEST).toBeLessThanOrEqual(flight.size[0]!);
    expect(Math.abs(p.sy) * PX_AT_CLOSEST).toBeLessThanOrEqual(flight.size[1]!);
    const start = lay(ON_LANE);
    for (const t of tongues(start)) {
      expect(t.sx * PX_AT_CLOSEST).toBeLessThanOrEqual(BALL.wPx);
      expect(Math.abs(t.sy) * PX_AT_CLOSEST).toBeLessThanOrEqual(BALL.hPx);
    }
  });

  // THE WORD OF THE CLOSER CUT (pipeline/art/PACK.md, The closer view; on main since T51): this part's manifest says
  // `"size": { ..., "closer": "field_zoom_start" }`, so the packer cuts the frame at the pack's size over the game's
  // own start of the view and that view draws it at its own pixels. THE LEAD, Dec 6, 2026, 5:29 AM MT: "the bound
  // is held at field_zoom_start (0.75, the game's own start) ... the 0.67 test stays an expected fail under its
  // name until Brandon picks a start under 0.75."
  const PX_AT_START = sharpest().pxPerL / settingNumber('field_zoom_start');
  // The pack's frame is whole pixels: the packer rounds the cut to the nearest (pipeline/art/pack.mjs, `Math.round(c.img.width * k)`),
  // so a frame may be drawn up to half a pixel larger than its file by that rounding alone, and by no more.
  const ROUNDED = 0.5;

  it('is never drawn larger than the frame the pack makes of it, at the game\'s own start of the view (field_zoom_start) in the sharpest window, with the Area a knight starts with', () => {
    const p = body(lay(ON_LANE));
    expect(p.sx * PX_AT_START).toBeLessThanOrEqual(F!.wPx + ROUNDED);
    expect(Math.abs(p.sy) * PX_AT_START).toBeLessThanOrEqual(F!.hPx + ROUNDED);
    expect(CLOSEST).toBeLessThanOrEqual(settingNumber('field_zoom_start'));
  });

  // AN EXPECTED FAIL UNDER ITS NAME (the lead's ruling above): at the least of the start views a player may be
  // given (field_zoom_start_choices) the frame is drawn larger than itself. The day Brandon picks a start under
  // field_zoom_start's, the part's word names it, this passes, `it.fails` turns red, and the word `fails` goes.
  it.fails('EXPECTED FAIL until Brandon picks a start under field_zoom_start: is never drawn larger than the frame the pack makes of it at the least of field_zoom_start_choices in the sharpest window, with the Area a knight starts with', () => {
    const p = body(lay(ON_LANE));
    expect(p.sx * PX_AT_CLOSEST).toBeLessThanOrEqual(F!.wPx + ROUNDED);
    expect(Math.abs(p.sy) * PX_AT_CLOSEST).toBeLessThanOrEqual(F!.hPx + ROUNDED);
  });

  it('turns by the rules\' ticks from the tick it was loosed, the pick\'s turns a second, and by nothing else: the same item at the same tick is the same picture', () => {
    const at = (age: number) => body(lay(age)).rot;
    const step = (TURN * HATCHETS.turnsASecond) / HZ;
    const turned = (n: number): number => (((at(ON_LANE + n) - at(ON_LANE) - step * n) % TURN) + TURN) % TURN;
    for (const n of [0, 1, 7, 40, 61]) expect(Math.min(turned(n), TURN - turned(n))).toBeLessThan(1e-9);
    expect(HATCHETS.turnsASecond).toBe(3);
    expect(lay(ON_LANE + 3)).toEqual(lay(ON_LANE + 3));
  });

  it('the edge leads over the top: flying right it turns with the clock; flying left the picture is mirrored and turns against it', () => {
    const right0 = body(lay(ON_LANE, 0)), right1 = body(lay(ON_LANE + 1, 0));
    const left0 = body(lay(ON_LANE, Math.PI)), left1 = body(lay(ON_LANE + 1, Math.PI));
    const step = (TURN * HATCHETS.turnsASecond) / HZ;
    const d = (a: number, b: number): number => { const v = (((b - a) % TURN) + TURN) % TURN; return v > Math.PI ? v - TURN : v; };
    expect(near(d(right0.rot, right1.rot), step, 1e-9)).toBe(true);
    expect(near(d(left0.rot, left1.rot), -step, 1e-9)).toBe(true);
    expect(right0.sy).toBeGreaterThan(0);
    expect(left0.sy).toBeLessThan(0);
    expect(right0.sx).toBeGreaterThan(0);
    expect(left0.sx).toBeGreaterThan(0);
  });

  it('the hatchets of one fan do not stand alike: neighbouring ids stand at different turns', () => {
    for (const id of [6, 21, Number.MAX_SAFE_INTEGER - 9]) {
      const a = body(lay(ON_LANE, 0, { id })), b = body(lay(ON_LANE, 0, { id: id + 1 }));
      const apart = Math.abs(((a.rot - b.rot) % TURN + TURN) % TURN);
      expect(Math.min(apart, TURN - apart)).toBeGreaterThan(TURN / 16);
    }
  });
});

describe('the hatchet\'s shadow', () => {
  it('is the plan\'s shadow of a shot, laid first, on the ground point: as wide as the hit and the plan\'s share as tall, the contact shadow\'s colour, soft by the plan\'s feather (BALANCE-feel.md l.200)', () => {
    for (const mult of [1, settingNumber('area_mult_cap')]) {
      const r = R * mult;
      const l = lay(ON_LANE, 0, { size: r });
      const it0 = item(ON_LANE);
      expect(l.discs.length).toBeGreaterThan(0);
      expect(l.order.slice(0, l.discs.length).every((o) => o === 'shape')).toBe(true);
      const w = r * settingNumber('shot_shadow_w_share'), h = r * settingNumber('shot_shadow_h_share'), soft = settingNumber('shot_shadow_feather_L');
      let through = 1;
      for (const d of l.discs) {
        expect(d.shape).toBe('disc');
        expect(near(d.x, it0.x)).toBe(true);
        expect(near(d.y, it0.y)).toBe(true);
        expect(d.colour).toBe(edgeAndShadow().shadowRgb);
        expect(Math.abs(d.sx - w)).toBeLessThanOrEqual(soft / 2 + 1e-9);
        expect(Math.abs(d.sy - h)).toBeLessThanOrEqual(soft / 2 + 1e-9);
        through *= 1 - d.alpha;
      }
      expect(near(1 - through, settingNumber('shot_shadow_alpha'), 1e-9)).toBe(true);
    }
  });
});

describe('the fan born at the saddle (the lead, 4:30 AM MT: "the fan born at the saddle")', () => {
  it('the saddle is the knight\'s seat of the rig on the first key of his gallop, read from the rider\'s own file and typed nowhere', () => {
    const seat = rig.states[rig.gallop[0] as keyof typeof rig.states].seat;
    expect(saddleOfTheRig()).toEqual([seat[0], seat[1]]);
    expect(-seat[1]!).toBeGreaterThan(FLIGHT * HATCHETS.low);
  });

  it('on the tick it is loosed the hatchet stands at the seat over the knight\'s ground point, with no shadow yet; it comes down to its lane as it flies the pick\'s length, evenly and never back up, its shadow growing with it; its ground point is the rules\' all the while', () => {
    const [sx, sy] = saddleOfTheRig();
    const first = lay(0);
    const p0 = body(first);
    expect(near(p0.x, AT.x + sx)).toBe(true);
    expect(near(p0.y, AT.y + sy)).toBe(true);
    expect(first.discs.reduce((t, d) => t * (1 - d.alpha), 1)).toBe(1);
    // flying left the seat lies on the other side of the knight's middle
    expect(near(body(lay(0, Math.PI)).x, AT.x - sx)).toBe(true);
    let lastUp = Infinity, lastShadow = -1;
    for (let age = 0; age <= ON_LANE; age++) {
      const l = lay(age);
      const g = item(age);
      const p = body(l);
      const up = g.y - p.y;
      expect(up).toBeLessThanOrEqual(lastUp + 1e-12);
      expect(up).toBeGreaterThanOrEqual(FLIGHT * HATCHETS.low - 1e-12);
      lastUp = up;
      const shadow = 1 - l.discs.reduce((t, d) => t * (1 - d.alpha), 1);
      expect(shadow).toBeGreaterThanOrEqual(lastShadow - 1e-12);
      lastShadow = shadow;
      for (const d of l.discs) { expect(near(d.x, g.x)).toBe(true); expect(near(d.y, g.y)).toBe(true); }
    }
    expect(near(lastUp, FLIGHT * HATCHETS.low)).toBe(true);
    expect(near(lastShadow, settingNumber('shot_shadow_alpha'), 1e-9)).toBe(true);
    expect(HATCHETS.easeL).toBe(1);
  });

  it('a hatchet on its last, shorter step (the rules cut the step to what is left of its range) does not jump back up to the saddle', () => {
    const age = ON_LANE + 20;
    const g = item(age);
    const short = { x2: g.x + STEP * 0.1, y2: g.y };
    const p = body(lay(age, 0, short));
    expect(near(g.y - p.y, FLIGHT * HATCHETS.low)).toBe(true);
  });
});

describe('the tongue and the sparks (the plan\'s draft: "drags a short deep-orange tongue off its heel"; cues.tsv l.38: "a thin hiss of sparks")', () => {
  // THE LEAD'S RULING of Dec 6, 2026, 5:22 AM MT on the built sheet: "two thirds as long and laid UNDER the hatchet,
  // so the head's outline reads first ... the tongue as long as the head is what makes them a fireball at a glance".
  // First built at 1.5 of the hit radius; two thirds of that is the hit radius itself.
  it('the tongue is two thirds of the length it was first built at: as long as the hit radius, shorter than the hatchet is across, and under it', () => {
    const FIRST_BUILT = 1.5;
    expect(near(HATCHETS.tongue, FIRST_BUILT * 2 / 3)).toBe(true);
    for (const way of [0, 0.7, Math.PI, -2]) {
      const l = lay(ON_LANE, way);
      const p = body(l);
      const all = tongues(l);
      const t = all[all.length - 1]!;
      expect(near(t.sx, R)).toBe(true);
      expect(t.sx).toBeLessThan(p.sx);
      expect(l.order.indexOf(HATCHET_FRAME)).toBeGreaterThan(l.order.lastIndexOf(HATCHET_TONGUE));
    }
  });

  it('the tongue is the Fireball\'s ball, its bright head on the hatchet\'s heel, lying back along the way it flies, the pick\'s share of the hit radius long, under the hatchet', () => {
    for (const way of [0, 0.7, Math.PI, -2]) {
      const l = lay(ON_LANE, way);
      const p = body(l);
      const all = tongues(l);
      const t = all[all.length - 1]!;
      expect(l.order.indexOf(HATCHET_FRAME)).toBeGreaterThan(l.order.lastIndexOf(HATCHET_TONGUE));
      expect(near(t.sx, HATCHETS.tongue * R)).toBe(true);
      expect(near(t.sy / t.sx, BALL.hL / BALL.wL)).toBe(true);
      expect(near(t.rot, way)).toBe(true);
      expect(t.ax).toBe(BALL.ax);
      expect(t.ay).toBe(BALL.ay);
      // the heel: the cut's point, mirrored with the picture, turned with it
      const hx = HATCHET_CUT.heel[0] * R, hy = HATCHET_CUT.heel[1] * R * (p.sy < 0 ? -1 : 1);
      expect(near(t.x, p.x + hx * Math.cos(p.rot) - hy * Math.sin(p.rot), 1e-9)).toBe(true);
      expect(near(t.y, p.y + hx * Math.sin(p.rot) + hy * Math.cos(p.rot), 1e-9)).toBe(true);
    }
  });

  it('the sparks are the same ball, smaller, shed from the heel on every pick\'s tick of the flight, left where they were shed, thinning to nothing and falling a little; never more than the pick\'s count at one time', () => {
    const life = HATCHETS.sparks * HATCHETS.sparkEvery;
    for (let age = ON_LANE + life; age < ON_LANE + life + HATCHETS.sparkEvery * 2; age++) {
      const all = tongues(lay(age));
      const sparks = all.slice(0, -1);
      expect(sparks.length).toBeLessThanOrEqual(HATCHETS.sparks);
      expect(sparks.length).toBeGreaterThan(0);
      for (const s of sparks) {
        expect(near(s.sx, HATCHETS.tongue * R * HATCHETS.sparkShare)).toBe(true);
        expect(s.alpha).toBeGreaterThan(0);
        expect(s.alpha).toBeLessThanOrEqual(1);
        // behind the hatchet
        expect(s.x).toBeLessThan(item(age).x + R);
      }
    }
    // one spark, followed: it does not fly on with the hatchet, it thins and it falls
    const born = Math.ceil((ON_LANE + life) / HATCHETS.sparkEvery) * HATCHETS.sparkEvery;
    const oldest = (age: number): Pic => tongues(lay(age)).slice(0, -1).reduce((a, b) => (b.x < a.x ? b : a));
    const a = oldest(born + life - 3), b = oldest(born + life - 2);
    expect(near(a.x, b.x, 1e-9)).toBe(true);
    expect(b.alpha).toBeLessThan(a.alpha);
    expect(b.y).toBeGreaterThan(a.y);
    // none before the hatchet has flown a tick
    expect(tongues(lay(0)).length).toBe(1);
  });
});

describe('a hatchet the rules have let go', () => {
  it('goes out evenly over the time the scene lists it on, where it ended (the capsule\'s second end), its shadow and its tongue with it, and is not drawn after', () => {
    const age = ON_LANE + 30;
    const endAt = BORN + age;
    for (const kept of [1, 6, 12]) {
      const gone = { endAt, keptUntil: endAt + kept };
      let last = 1;
      for (let j = 1; j <= kept; j++) {
        const s = sink(endAt + j);
        line().painter(item(age, 0, gone), s.sink);
        const p = body(s.laid);
        expect(near(p.alpha, 1 - j / (kept + 1))).toBe(true);
        expect(p.alpha).toBeLessThan(last);
        last = p.alpha;
        expect(near(p.x, item(age).x2)).toBe(true);
        const shadow = 1 - s.laid.discs.reduce((t, d) => t * (1 - d.alpha), 1);
        expect(near(shadow, settingNumber('shot_shadow_alpha') * p.alpha, 1e-9)).toBe(true);
        for (const t of tongues(s.laid)) expect(t.alpha).toBeLessThanOrEqual(p.alpha + 1e-12);
      }
      const s = sink(endAt + kept + 1);
      line().painter(item(age, 0, gone), s.sink);
      expect(s.laid.order).toEqual([]);
    }
  });
});
