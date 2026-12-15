// THE RUNE STONES' STONE IN FLIGHT (game-plan/GAME-PLAN-catalogue.md l.22: "Chipped stones with bright storm
// runes."; game-plan/BALANCE-weapons.md l.699 to l.749, l.136, l.716: "stone hit radius; Area scales it"; the
// lead's order of Dec 6, 2026, 12:30 AM MT: on a sheet first, then built red first; his word of 2:48 AM MT:
// "the hit-size stone with its shadow ... rocking, not turning whole, until the take", the take then made).
// What the painter lays for the rules' circle `stone<n>` with `flight`: the shot's own shadow on the ground
// point, then one stone seen from above, lifted, turning by the rules' ticks; no trace and no flash until the
// scene says the stone's way and its bounces (asked for kit/REQUESTS.md, Dec 6, 2026, 2:47 AM MT).
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import stonePieces from '../../../assets-src/fx-stone/pieces/index-above.json';
import stonePart from '../../../assets-src/fx-stone/part.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers, weapons } from '../../../src/data/index';
import { edgeAndShadow } from '../../../src/world/bodies/plan';
import { weaponLines } from '../../../src/world/effects/index';
import type { FrameBook } from '../../../src/world/effects/steel';
import { STONES, STONE_FRAMES, STONE_LOOK, STONE_PART, STONE_PART_SETTING, planShadow, runeStone } from '../../../src/world/effects/stones';
import { DIM_IN_MARK } from '../../../src/world/effects/weapons';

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
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); laid.order.push('picture'); },
    },
  };
}
// The stones' frames as the pack's own script makes them of the part (pipeline/art/pack.mjs), not as this file thinks they are.
const FRAMES = (() => {
  const read = readPart(join(ROOT, 'assets-src', STONE_PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const frames = (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number; img: { width: number; height: number } }[] }).frames;
  return new Map(frames.map((f) => [f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay, wPx: f.img.width, hPx: f.img.height }]));
})();
const book: FrameBook = (name) => { const f = FRAMES.get(name); return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };
const R = settingNumber(STONE_PART_SETTING);
const FLIGHT = settingNumber('shot_flight_height_L');
const AT = { x: 5, y: 6 };
const BORN = 400;
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'shape', id: 2, x: AT.x, y: AT.y, x2: 1, y2: 1, size: R, size2: 0, angle: 0, arc: 0, facing: 1, look: STONE_LOOK, form: 'base', t: 0.1, value: 0, shape: 'circle', stateSince: BORN, until: BORN + 179, ...over } as WorldItem);
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === STONE_LOOK);
  if (!l) throw new Error('no line for the Rune Stones');
  return l;
};
const lay = (it: Partial<WorldItem> = {}, now = BORN + 10, b: FrameBook = book): Laid => { const s = sink(now); line(b).painter(item(it), s.sink); return s.laid; };
const TURN = Math.PI * 2;
const near = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;

describe('the Rune Stones in the weapons\' register', () => {
  it('has one line, named by the weapon\'s id of the data; the plan does not list it among the effects held down inside a danger mark (BALANCE-weapons.md l.1208), and the code\'s list holds it all the same, by a working pick of the lead (his ruling of Dec 7, 2026, 1:13 AM MT, on the sheet of row O1895: the same line opens "Enemy danger marks must stay readable over every weapon effect")', () => {
    expect(Object.keys(weapons)).toContain(STONE_LOOK);
    expect(weaponLines(book).filter((l) => l.look === STONE_LOOK).length).toBe(1);
    expect(DIM_IN_MARK).toContain(STONE_LOOK);
    expect(weaponLines(book).find((l) => l.look === STONE_LOOK)!.painter.dimInMark).toBe(true);
  });

  it('the part is cut for the stone\'s hit radius of the data, by the measured circle of the left stone\'s paint, and the pack makes both frames of it', () => {
    expect(stonePart.size.setting).toBe(STONE_PART_SETTING);
    expect(stonePart.size.px).toBe(stonePieces.stones['above-a'].roundRadiusPx);
    expect(STONE_FRAMES.length).toBe(2);
    for (const f of STONE_FRAMES) expect(FRAMES.has(f)).toBe(true);
    expect(STONE_FRAMES.map((f) => f.split('/')[1])).toEqual(stonePart.frames.map((f) => f.name));
  });

  it('a shape the rules do not lay for it lays nothing, nor a circle without a radius, nor a stone whose pictures the pack does not hold (no shadow without its stone)', () => {
    for (const shape of ['ring', 'sector', 'capsule', 'box']) expect(lay({ shape } as Partial<WorldItem>).order).toEqual([]);
    expect(lay({ size: 0 }).order).toEqual([]);
    expect(lay({}, BORN + 10, () => null).order).toEqual([]);
  });
});

describe('the stone in flight', () => {
  it('is one picture, paint and not light, untinted and whole, at the frame\'s own anchor, lifted over its ground point by the pick\'s share of the height a shot flies at', () => {
    const l = lay();
    expect(l.pics.length).toBe(1);
    const p = l.pics[0]!;
    expect(STONE_FRAMES).toContain(p.frame);
    const f = FRAMES.get(p.frame)!;
    expect(p.add).toBe(false);
    expect(p.tint).toBe(0xffffff);
    expect(p.alpha).toBe(1);
    expect(p.ax).toBe(f.ax);
    expect(p.ay).toBe(f.ay);
    expect(p.x).toBe(AT.x);
    expect(near(p.y, AT.y - FLIGHT * STONES.low)).toBe(true);
    expect(STONES.low).toBeGreaterThan(0);
    expect(STONES.low).toBeLessThanOrEqual(1);
  });

  it('is drawn at the pick\'s share of the hit circle: the circle of the stone\'s paint has that share of the rule\'s radius, and Area scales it as it scales the hit (BALANCE-weapons.md l.716)', () => {
    for (const mult of [1, 1.3, settingNumber('area_mult_cap')]) {
      const p = lay({ size: R * mult }).pics[0]!;
      const f = FRAMES.get(p.frame)!;
      expect(near(p.sx, f.wL * mult * STONES.share)).toBe(true);
      expect(near(p.sy, f.hL * mult * STONES.share)).toBe(true);
      // the frame's width in L over the piece's width in px is the L one px stands for: the paint's circle, measured on the piece
      const name = p.frame.split('/')[1] as keyof typeof stonePieces.stones;
      const piece = stonePieces.stones[name];
      const paintR = (piece.roundRadiusPx / piece.frame[0]) * p.sx;
      const want = R * mult * STONES.share;
      // the packer rounds a frame to whole px: within a px of the pack either way
      expect(Math.abs(paintR - want)).toBeLessThan(want * 0.06);
    }
    expect(STONES.share).toBeGreaterThan(0);
    expect(STONES.share).toBeLessThanOrEqual(1);
  });

  // THE LEAD'S BOUND of Dec 6, 2026, 2:37 AM MT: "a picture is never drawn larger than its file". Two files: the
  // piece the take was cut to, and the frame the pack makes of it for the game (pipeline/art/pack.mjs: at the
  // sharpest window's px for 1 L, with the view not drawn in).
  const CLOSEST = Math.min(...settingNumbers('field_zoom_start_choices'));
  const PX_AT_CLOSEST = sharpest().pxPerL / CLOSEST;

  it('is never drawn larger than the piece it is cut from: at the closest start view, with Area at its cap, in the sharpest window', () => {
    for (const id of [6, 7]) {
      const p = lay({ id, size: R * settingNumber('area_mult_cap') }).pics[0]!;
      const piece = stonePieces.stones[p.frame.split('/')[1] as keyof typeof stonePieces.stones];
      expect(p.sx * PX_AT_CLOSEST).toBeLessThanOrEqual(piece.frame[0]!);
      expect(p.sy * PX_AT_CLOSEST).toBeLessThanOrEqual(piece.frame[1]!);
    }
  });

  it('is never drawn larger than the frame the pack makes of it, at the closest start view in the sharpest window, with the Area a knight starts with', () => {
    for (const id of [6, 7]) {
      const p = lay({ id }).pics[0]!;
      const f = FRAMES.get(p.frame)!;
      expect(p.sx * PX_AT_CLOSEST).toBeLessThanOrEqual(f.wPx);
      expect(p.sy * PX_AT_CLOSEST).toBeLessThanOrEqual(f.hPx);
      // and it is the pick's share that keeps it so: at the whole hit circle the same frame would be drawn larger than itself
      expect((p.sx / STONES.share) * PX_AT_CLOSEST).toBeGreaterThan(f.wPx);
    }
  });

  it('turns by the rules\' ticks from the tick it was thrown, one turn in the pick\'s ticks, and by nothing else: the same item at the same tick is the same picture', () => {
    const at = (now: number) => lay({}, now).pics[0]!.rot;
    const step = (TURN * STONES.turnsASecond) / settingNumber('sim_step_hz');
    const turned = (n: number): number => (((at(BORN + n) - at(BORN) - step * n) % TURN) + TURN) % TURN;
    for (const n of [0, 1, 7, 40, 61]) expect(Math.min(turned(n), TURN - turned(n))).toBeLessThan(1e-9);
    expect(step).toBeGreaterThan(0);
    expect(lay({}, BORN + 33)).toEqual(lay({}, BORN + 33));
    // a stone the scene gives no tick of birth does not turn and is still drawn
    const still = { stateSince: undefined } as Partial<WorldItem>;
    expect(lay(still, BORN + 5).pics[0]!.rot).toBe(lay(still, BORN + 50).pics[0]!.rot);
  });

  it('the two stones of one throw are not one stone twice: neighbouring ids take the two pictures, and stand at different turns', () => {
    // small ids, and ids as large as a whole number can be (a dev page's stand-ins): the turn is not reckoned on the id itself
    for (const id of [6, 21, Number.MAX_SAFE_INTEGER - 9]) {
      const a = lay({ id }).pics[0]!, b = lay({ id: id + 1 }).pics[0]!;
      expect(a.frame).not.toBe(b.frame);
      expect(new Set([a.frame, b.frame])).toEqual(new Set(STONE_FRAMES));
      const apart = Math.abs(((a.rot - b.rot) % TURN + TURN) % TURN);
      expect(Math.min(apart, TURN - apart)).toBeGreaterThan(TURN / 16);
    }
  });
});

describe('the stone\'s shadow', () => {
  it('is the plan\'s shadow of a shot, laid before the stone, on the ground point: as wide as the hit and the plan\'s share as tall, the contact shadow\'s colour, soft by the plan\'s feather; side to side the shadow is what can hit (BALANCE-feel.md l.200)', () => {
    for (const mult of [1, settingNumber('area_mult_cap')]) {
      const r = R * mult;
      const l = lay({ size: r });
      expect(l.discs.length).toBeGreaterThan(0);
      expect(l.order.slice(0, l.discs.length).every((o) => o === 'shape')).toBe(true);
      expect(l.order[l.order.length - 1]).toBe('picture');
      const w = r * settingNumber('shot_shadow_w_share'), h = r * settingNumber('shot_shadow_h_share'), soft = settingNumber('shot_shadow_feather_L');
      let through = 1;
      for (const d of l.discs) {
        expect(d.shape).toBe('disc');
        expect(d.x).toBe(AT.x);
        expect(d.y).toBe(AT.y);
        expect(d.colour).toBe(edgeAndShadow().shadowRgb);
        expect(Math.abs(d.sx - w)).toBeLessThanOrEqual(soft / 2 + 1e-9);
        expect(Math.abs(d.sy - h)).toBeLessThanOrEqual(soft / 2 + 1e-9);
        through *= 1 - d.alpha;
      }
      expect(near(1 - through, settingNumber('shot_shadow_alpha'), 1e-9)).toBe(true);
      expect(l.discs.some((d) => near(d.sx, w) && near(d.sy, h))).toBe(true);
    }
  });
});

describe('another shadow, for a sheet', () => {
  it('the game names none: the line of the register lays the plan\'s; a painter made with another lays that one, and the stone over it is the same', () => {
    expect(planShadow()).toEqual({ wide: settingNumber('shot_shadow_w_share'), tall: settingNumber('shot_shadow_h_share'), strength: settingNumber('shot_shadow_alpha') });
    const other = { wide: 1, tall: 1, strength: 0.25 };
    const s = sink(BORN + 10);
    runeStone(book, R, settingNumber('sim_step_hz'), () => other)(item(), s.sink);
    const game = lay();
    expect(s.laid.pics).toEqual(game.pics);
    expect(s.laid.discs).not.toEqual(game.discs);
    expect(s.laid.discs.some((d) => near(d.sx, R) && near(d.sy, R))).toBe(true);
    expect(near(1 - s.laid.discs.reduce((t, d) => t * (1 - d.alpha), 1), other.strength, 1e-9)).toBe(true);
  });
});

describe('a stone the rules have let go', () => {
  it('goes out over the time the scene lists it on, tick by tick and never stronger than an even fall would leave it, its shadow with it, and is not drawn after', () => {
    // THE STAGE of this clause, not a thing it holds: the last tick of a stone's life after its birth, by the plan's own names (`w_runestones_life_s` at `sim_step_hz`); until Dec 12, 2026
    // the figure 179 stood typed here. The clause holds the fall FROM endAt on, whatever endAt is (MEASURED that day: with endAt one tick late it stays green; read one tick early it is red).
    const endAt = BORN + Math.round(settingNumber('w_runestones_life_s') * settingNumber('sim_step_hz')) - 1;
    for (const kept of [1, 6, 12]) {
      const gone = { endAt, keptUntil: endAt + kept };
      let last = 1;
      for (let j = 1; j <= kept; j++) {
        const l = lay(gone, endAt + j);
        // the stone is the LAST picture laid: its grit lies under it and is laid before it (row O2866; tests/world/effects/stone-grit.test.ts). Until Dec 12, 2026 this read the first, `l.pics[0]`.
        // THE CLAUSE MOVED with that row (the lead's fx152): until then the stone stood at the even share exactly, `near(a, 1 - j / (kept + 1))`; a stone let go now goes sooner than evenly, so
        // that it does not stand as a ghost over its grit. Held here: over nothing, at or under the even share. Its successor that can fail, how much sooner and with no step too large, is
        // tests/world/effects/stone-grit.test.ts ('the stone itself, let go, does not stand as a ghost over its grit').
        const a = l.pics.at(-1)!.alpha;
        expect(a).toBeGreaterThan(0);
        expect(a).toBeLessThanOrEqual(1 - j / (kept + 1) + 1e-9);
        expect(a).toBeLessThan(last);
        last = a;
        const shadow = 1 - l.discs.reduce((t, d) => t * (1 - d.alpha), 1);
        expect(near(shadow, settingNumber('shot_shadow_alpha') * a, 1e-9)).toBe(true);
      }
      expect(lay(gone, endAt + kept + 1).order).toEqual([]);
    }
  });
});
