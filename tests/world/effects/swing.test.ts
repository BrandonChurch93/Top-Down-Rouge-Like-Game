// The swing of a regular's Hook (kit/REQUESTS.md R72): one thin crescent at the far edge of the card's cone
// that follows the swing over the strike's ticks, "does not hit beyond the Cone"
// (game-plan/ENEMIES-behaviours.md l.84), is never the danger colour and adds no light. The crescent is the
// Greatsword's own piece, so the proof of the edge is made on the piece's own pixels: every painted pixel
// of each key, through the placement the painter asks of the sink, lies in the cone and inside the reach.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { enemyAttackNumber, settingNumber } from '../../../src/data/index';
import { HOOK_CARD, PACK, hookSwingPainter, installEffects, swingFacts, swingPaintedForL, wingArcDeg } from '../../../src/world/effects/index';
import { PART, SWING, lightAt } from '../../../src/world/effects/greatsword';
import type { FrameBook } from '../../../src/world/effects/steel';
import { HOOK, STRIKE, SWING_KIND, fitOf, hookKeyAt, hookSwing, senseOfAim } from '../../../src/world/effects/swing';
import { dangerPalette } from '../../../src/world/marks/numbers';
import part from '../../../assets-src/fx-greatsword/part.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// Every test of this file reads a carried file, the pack's register or the data: its time limit is a named number of its own (the lead's
// rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 ms for a test that reads a pack or a carried file; none stands on vitest's own).
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean; ax: number; ay: number };
function run(painter: (item: WorldItem, sink: WorldSink) => void, it: WorldItem, now = 0): Laid[] {
  const laid: Laid[] = [];
  const sink = {
    now,
    add: () => { throw new Error('the swing lays no stand-in shape'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, ax: ax ?? 0.5, ay: ay ?? 0.5 }); },
  };
  painter(it, sink as unknown as WorldSink);
  return laid;
}

const REACH = enemyAttackNumber(HOOK_CARD, 'reach_L');
const HALF = (enemyAttackNumber(HOOK_CARD, 'cone_deg') * Math.PI) / 360;
const ARC = wingArcDeg();
const KEYS = Array.from({ length: SWING.keys }, (_, i) => i + 1);

// the frames as the pack's own script makes them of the part (trimmed to their paint, anchored as part.json says)
const PACKED = (() => {
  const read = readPart(join(ROOT, 'assets-src', PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const frames = (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames;
  return new Map(frames.map((f) => [f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay }]));
})();
const book: FrameBook = (name) => PACKED.get(name) ?? null;

// the painted pixels of each key of the piece the swing uses, as offsets from the part's anchor in L at the
// frame's own size: the four corners of every pixel that holds any paint at all
const L_PER_PX = swingPaintedForL() / part.size.px;
const PAINT = new Map(KEYS.map((k) => {
  const img = decodePng(readFileSync(join(ROOT, 'assets-src', PART, 'pieces', `cut-${ARC}-${k}.png`))) as { width: number; height: number; data: Uint8Array };
  const at: number[] = [];
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
    if (img.data[(y * img.width + x) * 4 + 3]! === 0) continue;
    for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) at.push((x + cx - part.anchor[0]!) * L_PER_PX, (y + cy - part.anchor[1]!) * L_PER_PX);
  }
  return [k, at] as const;
}));

/** Where the sink puts a point of a frame that lies (dx, dy) L from the frame's anchor at the frame's own size. */
function placed(p: Laid, dx: number, dy: number): [number, number] {
  const f = book(p.frame)!;
  const u = (dx * p.sx) / f.wL, v = (dy * p.sy) / f.hL;
  const c = Math.cos(p.rot), s = Math.sin(p.rot);
  return [p.x + u * c - v * s, p.y + u * s + v * c];
}
/** The furthest a laid picture's paint lies from the body, and the widest it stands off the aim, over every painted pixel. */
function extent(p: Laid, key: number, bx: number, by: number, aim: number): { far: number; off: number; behind: number; n: number } {
  const at = PAINT.get(key)!;
  let far = 0, off = 0, behind = 0;
  for (let i = 0; i < at.length; i += 2) {
    const [x, y] = placed(p, at[i]!, at[i + 1]!);
    const dx = x - bx, dy = y - by;
    const along = dx * Math.cos(aim) + dy * Math.sin(aim), across = -dx * Math.sin(aim) + dy * Math.cos(aim);
    far = Math.max(far, Math.hypot(dx, dy));
    off = Math.max(off, Math.abs(Math.atan2(across, along)));
    behind = Math.min(behind, along);
  }
  return { far, off, behind, n: at.length / 2 };
}

const item = (over: Partial<WorldItem>): WorldItem => ({ kind: SWING_KIND, id: 7, x: 3, y: -2, x2: 0, y2: 0, size: 0.3, size2: 0, angle: 0, arc: 0, facing: 1, look: 'enemy_la1_boar_raider', form: 'regular', t: 0, value: 0, flags: 0, state: STRIKE, stateSince: 100, until: 106, card: HOOK_CARD, ...over } as unknown as WorldItem);
const painter = hookSwingPainter(book);
const EPS = 1e-9;
// The fit knows the piece by its frame alone (the furthest of its paint along its own axis); a pixel's corner
// off that axis can lie a hair further from the piece's middle. The room given: a hundred-thousandth of the
// reach, far under a thousandth of a pixel of any window.
const HAIR = REACH * 1e-5;

describe('the facts of the swing', () => {
  it('reads the reach and the cone of the Hook from the card by name, and the piece from the Greatsword\'s data', () => {
    const f = swingFacts();
    expect(f.card(HOOK_CARD)).toEqual({ reachL: REACH, halfAngle: HALF });
    expect(f.card('Ram, Charger')).toBeNull();
    expect(f.card('')).toBeNull();
    expect(f.pieceArcDeg).toBe(ARC);
    expect(f.pieceRadiusL).toBe(settingNumber('w_greatsword_radius_L_evolved'));
    expect(part.size.setting).toBe('w_greatsword_radius_L_evolved');
    expect(f.untargetableShare).toBeGreaterThan(0);
    expect(f.untargetableShare).toBeLessThan(1);
    for (const k of KEYS) expect(book(`${PART}/cut-${ARC}-${k}`)).not.toBeNull();
  });
  it('is named by installEffects for the scene\'s kind swing, any look and any form (the lead\'s ruling of Dec 3, 2026, 1:52 PM MT)', () => {
    const named: string[] = [];
    installEffects({ paint: (pack, kind, look, form) => { if ((kind as string) === SWING_KIND) named.push([pack, look, form].join('|')); }, frameInfo: book, ANY: '*' });
    expect(named).toEqual([`${PACK}|*|*`]);
  });
});

describe('the fit of the piece on a cone', () => {
  const HALF_PIECE = (ARC * Math.PI) / 360;
  /** The arc of the rim after the fit, sampled: the furthest it lies from the body and the widest off the aim. */
  const rim = (fit: { along: number; across: number; ahead: number }, rOut: number): { far: number; off: number } => {
    let far = 0, off = 0;
    for (let i = 0; i <= 2000; i++) {
      const phi = -HALF_PIECE + (2 * HALF_PIECE * i) / 2000;
      const x = fit.ahead + fit.along * rOut * Math.cos(phi), y = fit.across * rOut * Math.sin(phi);
      far = Math.max(far, Math.hypot(x, y)); off = Math.max(off, Math.abs(Math.atan2(y, x)));
    }
    return { far, off };
  };
  it('lays the far point on the reach and the tips on the cone\'s sides, and nothing past either, at every depth', () => {
    for (const deep of [0.5, 1, HOOK.deep, 2, 3, 5]) {
      for (const [reach, half] of [[REACH, HALF], [2, 0.2], [0.4, 1.2]] as const) {
        const fit = fitOf(reach, half, HALF_PIECE, 2.1, deep)!;
        const r = rim(fit, 2.1);
        expect(r.far).toBeLessThanOrEqual(reach + EPS);
        expect(r.far).toBeGreaterThan(reach * (1 - 1e-9));
        expect(r.off).toBeCloseTo(half, 9);
      }
    }
  });
  it('THE CONTROL: at the depth where the rim follows the edge, an arc through the far point and the tips alone would bulge past the reach; the fit draws it in', () => {
    // the same three points with no drawing in: the half axes of fitOf before its last step
    const versP = 1 - Math.cos(HALF_PIECE);
    const a = (REACH * (1 - Math.cos(HALF))) / versP, tipX = REACH - a * versP, b = (tipX * Math.tan(HALF)) / Math.sin(HALF_PIECE);
    const bare = rim({ along: a / 2.1, across: b / 2.1, ahead: REACH - a }, 2.1);
    expect(bare.far).toBeGreaterThan(REACH + 1e-4);
    expect(rim(fitOf(REACH, HALF, HALF_PIECE, 2.1, 1)!, 2.1).far).toBeLessThanOrEqual(REACH + EPS);
  });
  it('answers null where a number is not usable', () => {
    expect(fitOf(0, HALF, HALF_PIECE, 2.1, 1)).toBeNull();
    expect(fitOf(REACH, 0, HALF_PIECE, 2.1, 1)).toBeNull();
    expect(fitOf(REACH, Math.PI / 2, HALF_PIECE, 2.1, 1)).toBeNull();
    expect(fitOf(REACH, HALF, HALF_PIECE, 0, 1)).toBeNull();
    expect(fitOf(REACH, HALF, HALF_PIECE, 2.1, 0)).toBeNull();
    expect(fitOf(Number.NaN, HALF, HALF_PIECE, 2.1, 1)).toBeNull();
  });
});

describe('the swing of a Hook', () => {
  it('is drawn only while the body\'s act is in strike, only for the Hook, and never for a dead body', () => {
    expect(run(painter, item({ t: 0.4 }))).toHaveLength(1);
    for (const state of ['move', 'tell', 'recover', undefined]) expect(run(painter, item({ state: state as never, t: 0.4 }))).toHaveLength(0);
    expect(run(painter, item({ card: 'Ram, Charger', t: 0.4 }))).toHaveLength(0);
    expect(run(painter, item({ card: undefined, t: 0.4 }))).toHaveLength(0);
    expect(run(painter, item({ deadAt: 103, t: 0.4 }))).toHaveLength(0);
  });
  it('is one picture of the piece, laid over and never added, in the pick\'s tone, which is no danger colour', () => {
    for (const t of [0, 0.2, 0.5, 0.9, 1]) {
      const [p, ...more] = run(painter, item({ t }));
      expect(more).toHaveLength(0);
      expect(p!.add).toBe(false);
      expect(p!.tint).toBe(HOOK.tint);
      expect(p!.alpha).toBeGreaterThan(0);
      expect(p!.alpha).toBeLessThanOrEqual(1);
    }
    // a pale, nearly grey tone: the three channels close together and bright; a danger colour's red stands far over its green
    // PICK (game-plan/GAME-PLAN-settings.md l.197 to l.199 name the danger colours and give the tone no bound; the tone is the pick of src/world/effects/swing.ts l.34 to l.37): pale is the least channel over 180, near grey the channels within 40 of each other. To undo: turn the two bounds below; no src moves.
    const r = (HOOK.tint >> 16) & 255, g = (HOOK.tint >> 8) & 255, b = HOOK.tint & 255;
    expect(Math.min(r, g, b)).toBeGreaterThan(180);
    expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThan(40);
  });
  it('is no colour of the plan\'s three danger palettes: neither the pick\'s tone nor the tint of the picture laid', () => {
    // game-plan/GAME-PLAN-settings.md l.197 to l.199, by the marks' own reader, as haulchain.test.ts reads them
    const danger = ['default', 'red_green', 'blue_yellow'].flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    expect(danger).not.toContain(HOOK.tint);
    for (const t of [0, 0.2, 0.5, 0.9, 1]) {
      const laid = run(painter, item({ t }));
      expect(laid).toHaveLength(1);
      expect(danger).not.toContain(laid[0]!.tint);
    }
  });
  it('follows the swing: the keys split the strike evenly, each tick of the strike the key of its share, the whole arc last', () => {
    const ticks = 6, seen: number[] = [];
    for (let k = 0; k < ticks; k++) {
      const [p] = run(painter, item({ t: k / ticks }));
      const key = Number(p!.frame.split('-').pop());
      expect(key).toBe(hookKeyAt(k / ticks));
      seen.push(key);
    }
    expect(seen).toEqual([1, 1, 2, 2, 3, 3]);
    expect(hookKeyAt(-1)).toBe(1);
    expect(hookKeyAt(1)).toBe(SWING.keys);
    expect(hookKeyAt(7)).toBe(SWING.keys);
    // the same placement for every key: the crescent grows in place, it does not jump
    const at = KEYS.map((k) => run(painter, item({ t: (k - 0.5) / SWING.keys }))[0]!);
    for (const p of at) { expect(p.x).toBeCloseTo(at[0]!.x, 12); expect(p.y).toBeCloseTo(at[0]!.y, 12); expect(p.rot).toBe(at[0]!.rot); }
    const sizes = at.map((p) => [p.sx / book(p.frame)!.wL, p.sy / book(p.frame)!.hL]);
    for (const s of sizes) { expect(s[0]).toBeCloseTo(sizes[0]![0]!, 12); expect(s[1]).toBeCloseTo(sizes[0]![1]!, 12); }
  });
  it('thins to the strike\'s last tick and is never nothing while the strike hurts', () => {
    expect(run(painter, item({ t: 0 }))[0]!.alpha).toBeCloseTo(HOOK.body, 12);
    for (const t of [0.75, 5 / 6, 1]) expect(run(painter, item({ t }))[0]!.alpha).toBeCloseTo(HOOK.body * lightAt(t), 12);
    expect(run(painter, item({ t: 1 }))[0]!.alpha).toBeLessThan(run(painter, item({ t: 0.5 }))[0]!.alpha);
    // PICK (game-plan/ENEMIES-behaviours.md l.84 says the crescent follows the swing and is silent on how faint it may end): on the strike's last tick the paint is over a fifth of whole. To undo: turn the bound below; the paint is HOOK.body and lightAt of src.
    expect(run(painter, item({ t: 1 }))[0]!.alpha).toBeGreaterThan(0.2);
  });
  it('is fainter on a body the rider cannot hit now, by the data\'s share', () => {
    const whole = run(painter, item({ t: 0.5 }))[0]!.alpha;
    expect(run(painter, item({ t: 0.5, flags: 8 }))[0]!.alpha).toBeCloseTo(whole * swingFacts().untargetableShare, 12);
  });
  it('sweeps from the upper side of the screen to the lower, whichever way the body aims', () => {
    expect(senseOfAim(0)).toBe(1);
    expect(senseOfAim(Math.PI)).toBe(-1);
    for (const aim of [0, 0.6, -0.6, 1.2, -1.2, Math.PI, 2.4, -2.4, 1.9, -1.9]) {
      const first = run(painter, item({ angle: aim, t: 0 }))[0]!;
      // the first key holds one end of the arc alone: the middle of its paint lies above the body's aim line's middle on the screen (y down)
      const at = PAINT.get(1)!;
      let sum = 0;
      for (let i = 0; i < at.length; i += 2) sum += placed(first, at[i]!, at[i + 1]!)[1];
      const whole = run(painter, item({ angle: aim, t: 0.9 }))[0]!;
      const all = PAINT.get(SWING.keys)!;
      let sumAll = 0;
      for (let i = 0; i < all.length; i += 2) sumAll += placed(whole, all[i]!, all[i + 1]!)[1];
      expect(sum / (at.length / 2)).toBeLessThan(sumAll / (all.length / 2));
    }
  });
  it('NEVER WIDER THAN THE CONE NOR FURTHER THAN THE REACH: every painted pixel of every key, at every aim', () => {
    let most = 0, widest = 0, pixels = 0;
    for (let i = 0; i < 16; i++) {
      const aim = -Math.PI + (i * Math.PI * 2) / 16 + 0.07;
      for (const k of KEYS) {
        const it0 = item({ angle: aim, t: (k - 0.5) / SWING.keys });
        const [p] = run(painter, it0);
        expect(Number(p!.frame.split('-').pop())).toBe(k);
        const e = extent(p!, k, it0.x, it0.y, aim);
        expect(e.far).toBeLessThanOrEqual(REACH + HAIR);
        expect(e.off).toBeLessThanOrEqual(HALF + EPS);
        expect(e.behind).toBe(0);
        most = Math.max(most, e.far); widest = Math.max(widest, e.off); pixels += e.n;
      }
    }
    // and it is at the edge: the paint reaches the reach within a hundredth of it, and the cone's sides within a degree
    expect(most).toBeGreaterThan(REACH * 0.99);
    expect(widest).toBeGreaterThan(HALF - Math.PI / 180);
    expect(pixels).toBeGreaterThan(1e5);
  });
  it('THE CONTROL: the piece laid as the Greatsword lays it, unsqueezed at the Hook\'s reach, stands wider than the cone', () => {
    const plain = hookSwing(book, { ...swingFacts(), card: () => ({ reachL: REACH, halfAngle: (ARC * Math.PI) / 360 - 1e-6 }) });
    const it0 = item({ t: 0.9 });
    const [p] = run(plain, it0);
    const e = extent(p!, SWING.keys, it0.x, it0.y, 0);
    expect(e.far).toBeLessThanOrEqual(REACH + HAIR);
    expect(e.off).toBeGreaterThan(HALF + 0.3);
  });
  it('is thin: the deepest of its paint is a small share of the reach', () => {
    const it0 = item({ t: 0.9 });
    const [p] = run(painter, it0);
    const at = PAINT.get(SWING.keys)!;
    // along the aim itself: the paint that lies within a hundredth of the reach of the aim line
    let near = Infinity, far = 0;
    for (let i = 0; i < at.length; i += 2) {
      const [x, y] = placed(p!, at[i]!, at[i + 1]!);
      if (Math.abs(y - it0.y) > REACH / 100) continue;
      near = Math.min(near, x - it0.x); far = Math.max(far, x - it0.x);
    }
    expect(far).toBeGreaterThan(REACH * 0.99);
    // PICK (game-plan/ENEMIES-behaviours.md l.84 says "One thin crescent at the edge" and gives thin no measure): along the aim the paint is under 0.3 of the reach deep. To undo: turn the bound below.
    expect((far - near) / REACH).toBeLessThan(0.3);
  });
  it('is a function of its item: the same item gives the same picture, and the sink\'s clock is not read', () => {
    const a = run(painter, item({ t: 0.4, angle: 1 }), 5), b = run(painter, item({ t: 0.4, angle: 1 }), 99999);
    expect(a).toEqual(b);
  });
});
