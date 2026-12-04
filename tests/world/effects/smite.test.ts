// The spark of a hit that took the Smite bonus: "a short burst of rays at the hit"
// (game-plan/GAME-PLAN-systems.md l.177): a cross of four rays and a round heart, each the gold starburst of
// the rings' part, where a plain spark stands; the rays laid as paint under their light for the ticks the
// body's white flash stands, so that they are seen on white (the manager's BUILD-36B, the lead's YES to the
// cure C of Dec 3, 2026, 9:17 PM MT); a function of the item alone.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { LOOK } from '../../../src/world/effects/steel';
import { REDUCE_MOTION, RINGS_PART, RINGS_PART_SETTING } from '../../../src/world/effects/rings';
import { SMITE, SMITE_FRAME, SMITE_LOOK, smiteSpark } from '../../../src/world/effects/smite';
import { ANY } from '../../../src/world/index';
import { GUARD, PACK, installEffects, paintedForL, smiteSparkPainter } from '../../../src/world/effects/index';
import ringsPart from '../../../assets-src/fx-rings/part.json';
import pieces from '../../../assets-src/fx-rings/pieces/index.json';

// Every test of this file reads a carried file, the pack's register or the data: its time limit is a named number of its own (the lead's
// rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 ms for a test that reads a pack or a carried file; none stands on vitest's own).
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const dim = (): EffectSettings => ({ blood: true, brightness: 0.5 });
const UNIT = paintedForL();
// the rings' pieces as the pack gives them: in L by the part's own size
const perPx = settingNumber(RINGS_PART_SETTING) / ringsPart.size.px;
const book: FrameBook = (name) => {
  if (name !== SMITE_FRAME) return null;
  const [w, h] = pieces.sizePx.burst as [number, number];
  return { wL: w * perPx, hL: h * perPx, ax: 0.5, ay: 0.5 };
};
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'spark', id: 1, x: 3, y: 4, x2: 0, y2: 0, size: 0.2, size2: 0, angle: 0, arc: 0, facing: 1, look: SMITE, form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);
function run(it0: WorldItem, settings: () => EffectSettings = bright, books: FrameBook = book, now = 0, flashing?: string): Laid[] {
  const laid: Laid[] = [];
  smiteSpark(books, settings, UNIT)(it0, {
    now,
    ...(flashing !== undefined ? { flashing } : {}),
    add: () => { throw new Error('the rays lay no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); },
  });
  return laid;
}

const QUARTER = Math.PI / 2;
const F = book(SMITE_FRAME)!;
/** The share of the rays' whole width at a share of the life (they shoot out). */
const grown = (t: number): number => { const s = Math.min(1, t / SMITE_LOOK.out); return SMITE_LOOK.from + (1 - SMITE_LOOK.from) * (1 - (1 - s) * (1 - s)); };
/** What is laid, by its kind: the paint under the light, the light's two rays, the heart. */
const parts = (laid: Laid[]): { paint: Laid[]; rays: Laid[]; heart: Laid[] } => ({
  paint: laid.filter((p) => !p.add),
  rays: laid.filter((p) => p.add && p.sy < p.sx * (F.hL / F.wL) * 0.99),
  heart: laid.filter((p) => p.add && !(p.sy < p.sx * (F.hL / F.wL) * 0.99)),
});
/** The shares of the life the tests look at: on the tick of the hit, while the rays are held, while the paint goes, after it. */
const HELD = [0, SMITE_LOOK.holds / 3, SMITE_LOOK.holds];
const GOING = [SMITE_LOOK.holds + SMITE_LOOK.paintGone / 4, SMITE_LOOK.holds + SMITE_LOOK.paintGone / 2];
const AFTER = [SMITE_LOOK.holds + SMITE_LOOK.paintGone, (SMITE_LOOK.holds + SMITE_LOOK.paintGone + 1) / 2, 0.95];

describe('the Smite\'s rays', () => {
  it('answers the look the scene names and lays one piece of the rings\' part, the gold starburst, as it is painted', () => {
    expect(SMITE).toBe('smite');
    expect(SMITE_FRAME).toBe(`${RINGS_PART}/burst`);
    expect(ringsPart.frames.map((f) => f.name)).toContain('burst');
    for (const t of [...HELD, ...GOING, ...AFTER]) {
      const laid = run(item({ t }));
      expect(laid.length, `at ${t}`).toBeGreaterThan(0);
      for (const p of laid) { expect(p.frame).toBe(SMITE_FRAME); expect(p.tint).toBe(0xffffff); }
    }
  });
  it('is a cross: four rays upright, the piece squeezed thin and laid twice at a right angle, and a round heart, where a plain spark stands', () => {
    for (const t of [...HELD, ...GOING, ...AFTER]) {
      const { rays, heart } = parts(run(item({ t })));
      expect(rays.map((p) => p.rot), `at ${t}`).toEqual([0, QUARTER]);
      for (const p of rays) {
        expect(p.sx).toBeCloseTo(SMITE_LOOK.long * UNIT * grown(t), 12);
        expect(p.sy / p.sx).toBeCloseTo(SMITE_LOOK.thin * (F.hL / F.wL), 12);
      }
      expect(heart.length).toBe(1);
      expect(heart[0]!.sx).toBeCloseTo(SMITE_LOOK.heart * UNIT * grown(t), 12);
      expect(heart[0]!.sy / heart[0]!.sx).toBeCloseTo(F.hL / F.wL, 12);   // the piece's own shape
      for (const p of [...rays, ...heart]) {
        expect(p.add).toBe(true);
        expect(p.x).toBe(3);
        expect(p.y).toBeCloseTo(4 - UNIT * LOOK.hitLift, 12);   // on the chest, never at the feet
      }
    }
    // told from a plain spark by its shape: the rays reach past the heart, and a ray is thin
    expect(SMITE_LOOK.long).toBeGreaterThan(SMITE_LOOK.heart);
    expect(SMITE_LOOK.thin).toBeLessThan(0.5);
  });
  it('lays the rays as paint under their light while the body\'s white flash stands: first, not as light, the same rays, and gone soon after', () => {
    for (const t of [...HELD, ...GOING]) {
      const laid = run(item({ t }));
      const { paint, rays } = parts(laid);
      expect(paint.length, `at ${t}`).toBe(2);
      // under the light: laid before every piece of light
      expect(laid.slice(0, 2).every((p) => !p.add)).toBe(true);
      expect(laid.slice(2).every((p) => p.add)).toBe(true);
      // the same rays: place, size and turn
      expect(paint.map(({ x, y, sx, sy, rot }) => ({ x, y, sx, sy, rot }))).toEqual(rays.map(({ x, y, sx, sy, rot }) => ({ x, y, sx, sy, rot })));
    }
    const paintAt = (t: number): number => parts(run(item({ t }))).paint[0]?.alpha ?? 0;
    for (const t of HELD) expect(paintAt(t), `at ${t}`).toBeCloseTo(SMITE_LOOK.paint, 12);
    expect(SMITE_LOOK.paint).toBeGreaterThan(0.5);
    expect(SMITE_LOOK.paint).toBeLessThanOrEqual(1);
    let before = paintAt(SMITE_LOOK.holds);
    for (const t of GOING) { expect(paintAt(t), `at ${t}`).toBeLessThan(before); expect(paintAt(t)).toBeGreaterThan(0); before = paintAt(t); }
    // gone: no paint is laid on a body whose flash is over, the rays are light alone
    expect(SMITE_LOOK.holds + SMITE_LOOK.paintGone).toBeLessThan(1);
    for (const t of AFTER) {
      const { paint, rays, heart } = parts(run(item({ t })));
      expect(paint, `at ${t}`).toEqual([]);
      expect(rays.length).toBe(2);
      expect(heart.length).toBe(1);
    }
  });
  it('is held and then fades: the light whole from the tick of the hit while it is held, fainter with every share after, gone at the end of the spark\'s life', () => {
    const at = (t: number): number[] => run(item({ t })).filter((p) => p.add).map((p) => p.alpha);
    for (const t of HELD) expect(at(t), `at ${t}`).toEqual([1, 1, 1]);
    let before = 1;
    for (const t of [...GOING, ...AFTER]) {
      const a = at(t);
      expect(new Set(a).size, `at ${t}`).toBe(1);
      expect(a[0]!).toBeLessThan(before);
      expect(a[0]!).toBeGreaterThan(0);
      before = a[0]!;
    }
    expect(run(item({ t: 1 }))).toEqual([]);
    expect(run(item({ t: 7 }))).toEqual([]);
  });
  it('shoots out: smallest on the tick of the hit, its whole width from `out` of the life on, and never larger than painted', () => {
    const at = (t: number): number => parts(run(item({ t }))).rays[0]!.sx;
    const whole = SMITE_LOOK.long * UNIT;
    expect(at(0)).toBeCloseTo(whole * SMITE_LOOK.from, 12);
    expect(at(SMITE_LOOK.out / 2)).toBeGreaterThan(at(0));
    expect(at(SMITE_LOOK.out / 2)).toBeLessThan(at(SMITE_LOOK.out));
    expect(at(SMITE_LOOK.out)).toBeCloseTo(whole, 12);
    expect(at((SMITE_LOOK.out + 1) / 2)).toBeCloseTo(whole, 12);
    expect(whole).toBeLessThanOrEqual(F.wL);
    // a book that holds the piece smaller: laid as large as it is held, no larger
    const small: FrameBook = (name) => (name === SMITE_FRAME ? { wL: whole / 2, hL: whole / 2, ax: 0.5, ay: 0.5 } : null);
    for (const p of run(item({ t: SMITE_LOOK.out }), bright, small)) expect(p.sx).toBeLessThanOrEqual(whole / 2 + 1e-12);
    expect(run(item({ t: SMITE_LOOK.out }), bright, small).filter((p) => p.add)[0]!.sx).toBeCloseTo(whole / 2, 12);
  });
  it('THE MEND (the manager\'s BUILD-55, Dec 4, 2026, 9:44 AM MT): under Reduce Motion the cross keeps its whole size, comes in by its weight alone and fades, and at every share of the life it lays no more light and no more paint than the same hit without it, piece by piece', () => {
    /** What a laid picture gives: its opacity over the ground it covers. */
    const given = (l: Laid[]): number => l.reduce((a, p) => a + p.alpha * p.sx * p.sy, 0);
    const EVERY = Array.from({ length: 200 }, (_, i) => i / 200);
    for (const t of EVERY) {
      const moving = run(item({ t }));
      const still = run(item({ t, flags: REDUCE_MOTION }));
      const { paint, rays, heart } = parts(still);
      // its whole size, on every share of the life
      for (const p of [...paint, ...rays]) expect(p.sx, `at ${t}`).toBeCloseTo(SMITE_LOOK.long * UNIT, 12);
      expect(heart[0]!.sx, `at ${t}`).toBeCloseTo(SMITE_LOOK.heart * UNIT, 12);
      // the same pieces at the same places and turns
      expect(still.map((p) => ({ ...p, sx: 0, sy: 0, alpha: 0 })), `at ${t}`).toEqual(moving.map((p) => ({ ...p, sx: 0, sy: 0, alpha: 0 })));
      // no piece stronger at any point than without the setting, and no kind of piece gives more over its ground
      still.forEach((p, i) => expect(p.alpha, `piece ${i} at ${t}`).toBeLessThanOrEqual(moving[i]!.alpha + 1e-12));
      const was = parts(moving);
      expect(given(paint), `paint at ${t}`).toBeLessThanOrEqual(given(was.paint) + 1e-12);
      expect(given(rays), `rays at ${t}`).toBeLessThanOrEqual(given(was.rays) + 1e-12);
      expect(given(heart), `heart at ${t}`).toBeLessThanOrEqual(given(was.heart) + 1e-12);
      // AND FAR LESS THAN ITS GROUND'S SHARE (MEASURED on the drawn stills of the four windows, Dec 4, 2026: light is
      // added and a pixel is full at white, so the small cross, whose pieces lie on each other and on the body's
      // white flash, shows less than it lays. Against the opening cross's light the whole-size cross showed: at the
      // ground's share alone up to 1.9 times (a body that does not flash, the tick of the hit); at that share taken
      // twice 1.25 times, taken three times still 1.03 times (a body that flashes, two ticks after the hit)): what
      // the whole-size cross gives is at the most what the opening one gives times the share of the whole ground
      // the opening one covers, taken three times.
      const open = SMITE_LOOK.from + (1 - SMITE_LOOK.from) * (1 - (1 - Math.min(1, t / SMITE_LOOK.out)) ** 2);
      const thrice = (open * open) ** 3;
      expect(given(rays), `rays under the ground's share three times at ${t}`).toBeLessThanOrEqual(given(was.rays) * thrice + 1e-12);
      expect(given(heart), `heart under the ground's share three times at ${t}`).toBeLessThanOrEqual(given(was.heart) * thrice + 1e-12);
      expect(given(paint), `paint under the ground's share three times at ${t}`).toBeLessThanOrEqual(given(was.paint) * thrice + 1e-12);
    }
    // it comes in: weaker on the tick of the hit than a moment later, and whole by the share at which the cross without the setting is open
    const light = (t: number): number => parts(run(item({ t, flags: REDUCE_MOTION }))).rays[0]!.alpha;
    expect(light(0)).toBeCloseTo(SMITE_LOOK.from ** SMITE_LOOK.comesIn, 12);
    expect(SMITE_LOOK.comesIn).toBeGreaterThanOrEqual(8);
    expect(light(0)).toBeLessThan(light(SMITE_LOOK.holds / 2));
    expect(light(SMITE_LOOK.holds / 2)).toBeLessThan(light(SMITE_LOOK.holds));
    for (const t of [SMITE_LOOK.out, ...AFTER.filter((v) => v >= SMITE_LOOK.out)]) expect(run(item({ t, flags: REDUCE_MOTION })), `at ${t}`).toEqual(run(item({ t })));
    // and fades: from the share at which it is whole, never stronger again, to nothing at the end of the life
    let before = Infinity;
    for (const t of EVERY.filter((v) => v >= SMITE_LOOK.out)) { const now = light(t); expect(now, `at ${t}`).toBeLessThanOrEqual(before + 1e-12); before = now; }
    expect(before).toBeLessThan(light(SMITE_LOOK.out) / 10);
    expect(run(item({ t: 1, flags: REDUCE_MOTION }))).toEqual([]);
  });
  it('stays with Flashing off and with Flashing reduced: the same pieces as with it on (the rays are a hit\'s effect, no pulse of the screen)', () => {
    for (const flags of [0, REDUCE_MOTION]) for (const t of [...HELD, ...GOING, ...AFTER]) {
      const on = run(item({ t, flags }), bright, book, 0, 'on');
      expect(on.length).toBeGreaterThan(0);
      expect(run(item({ t, flags }), bright, book, 0, 'off'), `off at ${t}`).toEqual(on);
      expect(run(item({ t, flags }), bright, book, 0, 'reduced'), `reduced at ${t}`).toEqual(on);
      expect(run(item({ t, flags })), `no word at ${t}`).toEqual(on);
    }
  });
  it('dims with the player\'s slider, the paint as the light, with no floor: every piece\'s opacity is multiplied by it', () => {
    for (const t of [...HELD, ...GOING, ...AFTER]) {
      const whole = run(item({ t }));
      for (const share of [0.5, 0.25, 0.01]) {
        const dimmed = run(item({ t }), () => ({ blood: true, brightness: share }));
        expect(dimmed.length, `at ${t}, ${share}`).toBe(whole.length);
        dimmed.forEach((p, i) => {
          expect(p.alpha).toBeCloseTo(whole[i]!.alpha * share, 12);
          expect({ ...p, alpha: 0 }).toEqual({ ...whole[i]!, alpha: 0 });
        });
      }
      expect(run(item({ t }), () => ({ blood: true, brightness: 0 })), `at ${t}, nothing`).toEqual([]);
    }
    expect(run(item({ t: 0.2 }), dim).map((p) => p.alpha)).toEqual(run(item({ t: 0.2 })).map((p) => p.alpha * 0.5));
  });
  it('reads the slider from the sink that shows the scene, as the game hands it (vfx_brightness_pct in hundredths)', () => {
    const lay = (brightnessPct: number): Laid[] => {
      const laid: Laid[] = [];
      smiteSparkPainter(book)(item({ t: SMITE_LOOK.holds / 2 }), {
        now: 0, brightnessPct,
        add: () => { throw new Error('the rays lay no stand-in shape'); },
        picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); },
      });
      return laid;
    };
    const whole = lay(settingNumber('vfx_brightness_pct'));
    const low = lay(settingNumber('vfx_brightness_pct') / 4);
    expect(parts(whole).paint.length).toBe(2);
    expect(low.map((p) => p.alpha)).toEqual(whole.map((p) => p.alpha / 4));
  });
  it('lays its paint for the look `smite` alone (the scene names it where the rules\' event says smite: a hit on an elite, a boss or a lord): no plain spark and no guard\'s spark lays a piece that is not light', () => {
    const every: FrameBook = () => ({ wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
    const table = new Map<string, (it0: WorldItem, sink: never) => void>();
    const reg = { paint: (pack: string, kind: string, look: string, form: string, painter: (it0: WorldItem, sink: never) => void) => { table.set([pack, kind, look, form].join('|'), painter); }, frameInfo: every, ANY };
    installEffects(reg as never);
    const sparks = [...table.keys()].filter((k) => k.startsWith(`${PACK}|spark|`));
    expect(sparks.sort()).toEqual([`${PACK}|spark||${ANY}`, `${PACK}|spark|${GUARD}|${ANY}`, `${PACK}|spark|${SMITE}|${ANY}`].sort());
    const paintOf = (look: string): number => {
      let n = 0;
      for (const t of [...HELD, ...GOING, ...AFTER]) for (let id = 1; id <= 8; id++) {
        table.get(`${PACK}|spark|${look}|${ANY}`)!(item({ id, look, t }), {
          now: 0,
          add: () => undefined,
          picture: (_f: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, _tint: number, _alpha: number, _ax: number, _ay: number, add?: boolean) => { if (add !== true) n += 1; },
        } as never);
      }
      return n;
    };
    expect(paintOf(SMITE)).toBe(2 * (HELD.length + GOING.length) * 8);
    expect(paintOf('')).toBe(0);
    expect(paintOf(GUARD)).toBe(0);
  });
  it('turns its heart by the item\'s id alone, to one of the picked turns; the cross stands upright whatever the id', () => {
    const turns = new Set<number>();
    for (let id = 1; id <= 60; id++) {
      const { rays, heart } = parts(run(item({ id, t: 0.1 })));
      expect(rays.map((p) => p.rot)).toEqual([0, QUARTER]);
      const rot = heart[0]!.rot;
      expect(Number.isInteger(Math.round((rot / (2 * Math.PI)) * SMITE_LOOK.turns * 1e9) / 1e9)).toBe(true);
      turns.add(Math.round((rot / (2 * Math.PI)) * SMITE_LOOK.turns));
    }
    expect(turns.size).toBeGreaterThan(SMITE_LOOK.turns / 2);
  });
  it('is a function of the item alone: the same twice, whatever the sink\'s clock says, and not of the blow\'s way', () => {
    const a = run(item({ id: 9, t: 0.3 }), bright, book, 0);
    expect(a.length).toBe(5);
    expect(run(item({ id: 9, t: 0.3 }), bright, book, 123456)).toEqual(a);
    expect(run(item({ id: 9, t: 0.3, angle: 2 }), bright, book, 0)).toEqual(a);
  });
  it('lays nothing where the pack does not hold the piece', () => {
    expect(run(item({ t: 0.1 }), bright, () => null)).toEqual([]);
  });
});
