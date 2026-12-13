// The field's small lights (a gem or a pickup taken, a chest dropped, a heal, a level, a revive): each is a
// painted piece laid at the item's place, sized by the item, opening and fading with the item's share of life,
// and a function of the item alone.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { LOOK } from '../../../src/world/effects/steel';
import { REDUCE_MOTION, REVIVE_FLOOR, RINGS, RINGS_PART, RINGS_PART_SETTING, RING_LOOKS, ringLight } from '../../../src/world/effects/rings';
import type { RingLook } from '../../../src/world/effects/rings';
import { HOOF_DUST_LOOK } from '../../../src/world/effects/hoof';
import { PACK, installEffects } from '../../../src/world/effects/index';
import { DUST_CLOUD_LOOK } from '../../../src/world/effects/cloud';
import { SHUFFLE_DUST_LOOK } from '../../../src/world/effects/ogre';
import { STONE_BOUNCE_LOOK } from '../../../src/world/effects/stones';
import { RING_LOOKS as SCENE_RING_LOOKS } from '../../../src/scenes/level/kinds';
import part from '../../../assets-src/fx-rings/part.json';
import pieces from '../../../assets-src/fx-rings/pieces/index.json';

/**
 * The time limit of every test of this file, in milliseconds, a number of its own and not vitest's: the file
 * reads carried files (part.json, pieces/index.json) (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least
 * 60,000 for a test that reads a carried file).
 */
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number; ay: number; add: boolean };
function run(look: RingLook, item: WorldItem, settings: () => EffectSettings = bright, now = 0): Laid[] {
  const laid: Laid[] = [];
  ringLight(look, book, settings, UNIT)(item, {
    now,
    add: () => { throw new Error('a ring lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, ax: ax ?? 0.5, ay: ay ?? 0.5, add: add === true }); },
  });
  return laid;
}
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const dim = (): EffectSettings => ({ blood: true, brightness: 0.5 });
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'ring', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);

const UNIT = settingNumber(RINGS_PART_SETTING);
const LOOSE = settingNumber('pickup_collect_radius_L');
// a book in the pack's manner: the pieces' sizes as cut (pieces/index.json), in L by the part's size
const perPx = UNIT / part.size.px;
const book: FrameBook = (name) => {
  const piece = name.slice(RINGS_PART.length + 1) as keyof typeof pieces.sizePx;
  const s = pieces.sizePx[piece];
  if (!name.startsWith(`${RINGS_PART}/`) || !s) return null;
  // the anchor is the canvas's middle (part.json), given as the pack gives it: in shares of the piece's painted box
  const [x0, y0, x1, y1] = pieces.pieces[piece].paintBox as [number, number, number, number];
  return { wL: s[0]! * perPx, hL: s[1]! * perPx, ax: (part.anchor[0]! - x0) / (x1 - x0), ay: (part.anchor[1]! - y0) / (y1 - y0) };
};
const sizeOf = (look: RingLook): number => (look === 'gem' || look === 'pickup' || look === 'chest' ? LOOSE : UNIT);
/** The radius in L of the dash's line as laid: the painted radius (pieces/index.json) by the laid width over the piece's. */
const lineL = (p: Laid): number => pieces.radiusPx * perPx * (p.sx / book(p.frame)!.wL);
/** The three looks that follow the knight. */
const ON_KNIGHT = ['heal', 'level', 'revive'] as const;
const DASH = `${RINGS_PART}/dash`;
const BURST = `${RINGS_PART}/burst`;
/** The pieces laid as paint: a revive's dash, the three inked pieces (BUILD-37 13) and a heal's glint (O2735: green light added over his red caparison came out yellow; heal-reads.test.ts). */
const PAINT = ['dash', 'chip', 'tick', 'star', 'pickup'].map((n) => `${RINGS_PART}/${n}`);

describe('the part and its pieces', () => {
  it('is sized by a setting of the data, never by a typed length, for the shared pack', () => {
    expect(part.part).toBe(RINGS_PART);
    expect(part.pack).toBe(PACK);
    expect(part.size.setting).toBe(RINGS_PART_SETTING);
    expect(part.size.px).toBe(pieces.unitPx);
    expect(pieces.reach).toBe(RINGS.reach);
    expect(pieces.radiusPx).toBe(RINGS.reach * part.size.px);
    expect(part.frames.map((f) => f.name).sort()).toEqual(Object.keys(pieces.sizePx).sort());
    for (const f of part.frames) expect(f.from).toBe(pieces.sheet);
  });
  it('answers every ring look of the scene\'s list', () => {
    // every look the scene lists is answered; the one look of mine the scene may not hold yet is the floor
    // paint of a revive, the word of its rev 9 (a pair: SCENE 29 rev 9 dc5147cc lists it)
    const scene: readonly string[] = SCENE_RING_LOOKS;
    for (const look of scene) expect(RING_LOOKS as readonly string[], look).toContain(look);
    expect((RING_LOOKS as readonly string[]).filter((l) => !(scene as readonly string[]).includes(l) && l !== REVIVE_FLOOR)).toEqual([]);
    expect(REVIVE_FLOOR).toBe('reviveFloor');
    const named: string[] = [];
    installEffects({ paint: (pack, kind, look, form) => { if (kind === 'ring') named.push([pack, look, form].join('|')); }, frameInfo: book, ANY: '*' });
    // RESTATED Dec 6, 2026 for the Rune Stones' bounce (stone-bounce.test.ts): after the field's small lights one line more on the kind `ring`, of a look that is
    // none of RING_LOOKS on either side (src/scenes/level/kinds.ts l.1034 to l.1037)
    // RESTATED Dec 7, 2026 for the Ogre's shuffle dust (shuffle-dust.test.ts; the lead's order of 8:42 AM MT): one line more after the bounce's, of the look
    // RING_SHUFFLE_DUST, none of RING_LOOKS on either side either
    // RESTATED Dec 7, 2026 for the Badger's hoof-dust (hoof-dust.test.ts; the lead's order of 11:53 AM MT): one line more on the kind `ring`, after his kegs' lines,
    // of the look proposed to the scene, none of RING_LOOKS on either side either
    // (the two joined where main d84a114e, which holds the shuffle dust, was merged under the hoof dust: the scene builder's join, both lines kept)
    // RESTATED Dec 13, 2026 for the Deathshead's dust cloud (dust-cloud.test.ts; the keeper's row O3531; the lead's sm113 of Dec 12, 2026, 11:50 PM MT): one line
    // more on the kind `ring`, after the shuffle dust's, of the scene's look RING_DUST_CLOUD (his row O338), none of RING_LOOKS on either side either
    expect(named).toEqual([...RING_LOOKS.map((l) => `${PACK}|${l}|*`), `${PACK}|${STONE_BOUNCE_LOOK}|*`, `${PACK}|${SHUFFLE_DUST_LOOK}|*`, `${PACK}|${DUST_CLOUD_LOOK}|*`, `${PACK}|${HOOF_DUST_LOOK}|*`]);
  });
});

describe('every light', () => {
  it('is laid of pieces of its own part only; light, but for a revive\'s dashes, the inked pieces of a gem, a pickup and a chest and a heal\'s glints, which are paint', () => {
    for (const look of RING_LOOKS) {
      const laid = run(look, item({ look, x: 7, y: -3, size: sizeOf(look), t: 0.2 }));
      expect(laid.length, look).toBeGreaterThan(0);
      for (const p of laid) {
        expect(p.frame.startsWith(`${RINGS_PART}/`)).toBe(true);
        expect(p.add, `${look} ${p.frame}`).toBe(!PAINT.includes(p.frame));
        expect(p.alpha).toBeGreaterThan(0);
        expect(p.alpha).toBeLessThanOrEqual(1);
      }
    }
  });
  it('fades with its share of life and is gone at its end', () => {
    for (const look of RING_LOOKS) {
      const at = (t: number): number => Math.max(0, ...run(look, item({ look, size: sizeOf(look), t })).map((p) => p.alpha));
      // a light fades from its first tick; the inked paint of a pickup and a chest is whole at first and fades later (their `holds`)
      expect(at(0), look).toBeGreaterThanOrEqual(at(0.5));
      expect(at(0.5), look).toBeGreaterThan(at(0.95));
      if (look !== 'pickup' && look !== 'chest') expect(at(0), look).toBeGreaterThan(at(0.5));
      expect(run(look, item({ look, size: sizeOf(look), t: 1 })), look).toEqual([]);
    }
  });
  it('dims with the brightness of the player\'s effects', () => {
    for (const look of RING_LOOKS) {
      const a = run(look, item({ look, size: sizeOf(look), t: 0.1 }));
      const b = run(look, item({ look, size: sizeOf(look), t: 0.1 }), dim);
      expect(b.length).toBe(a.length);
      b.forEach((p, i) => expect(p.alpha).toBeCloseTo(a[i]!.alpha * 0.5, 9));
    }
  });
  it('is a function of its item alone: the same item twice, at any tick, is the same picture', () => {
    for (const look of RING_LOOKS) {
      const it0 = item({ look, id: 44, x: 2, y: 5, size: sizeOf(look), t: 0.37 });
      expect(run(look, it0, bright, 0)).toEqual(run(look, it0, bright, 9001));
    }
  });
  it('lays nothing for an item without a size and nothing where the pack holds no piece', () => {
    for (const look of RING_LOOKS) {
      expect(run(look, item({ look, size: 0, t: 0.2 }))).toEqual([]);
      const laid: unknown[] = [];
      ringLight(look, () => null, bright, UNIT)(item({ look, size: sizeOf(look), t: 0.2 }), { now: 0, add: () => { throw new Error('no stand-in'); }, picture: () => { laid.push(1); } });
      expect(laid).toEqual([]);
    }
  });
});

describe('a gem and a pickup taken and a chest dropped: inked paint, read at the game\'s size in a crowd (BUILD-37 13: the lead, Dec 3, 2026, 10:48 PM and Dec 4, 12:13 AM MT)', () => {
  const SPARK = `${RINGS_PART}/spark`;
  const CHIP = `${RINGS_PART}/chip`;
  const TICK = `${RINGS_PART}/tick`;
  const STAR = `${RINGS_PART}/star`;
  const SHARES = Array.from({ length: 41 }, (_, i) => i / 40);
  const CHEST = LOOSE * 1.5;
  const X = 7, Y = -3;
  /** The share of the chip's frame that is painted, from top to foot (pieces/index.json). */
  const CHIP_PAINTED = (pieces.pieces.chip.paintBox[3]! - pieces.pieces.chip.paintBox[1]!) / pieces.sizePx.chip[1]!;
  /** The share of the tick's frame that is painted, across (pieces/index.json). */
  const TICK_PAINTED = (pieces.pieces.tick.paintBox[2]! - pieces.pieces.tick.paintBox[0]!) / pieces.sizePx.tick[0]!;
  const at = (look: RingLook, t: number, size = LOOSE, flags = 0): Laid[] => run(look, item({ look, x: X, y: Y, size, t, flags }));
  /** A tick's foot and tip: it points away from the crown's middle, `rot` from straight up. */
  const tipOf = (p: Laid, far: number): { x: number; y: number } => ({ x: p.x + Math.sin(p.rot) * far, y: p.y - Math.cos(p.rot) * far });

  it('(1) each is PAINT of its own inked piece, never light: a gem chips, a pickup ticks, a chest the star; only a chest\'s rising flecks are light', () => {
    for (const t of SHARES) {
      for (const p of at('gem', t)) { expect(p.frame).toBe(CHIP); expect(p.add).toBe(false); expect(p.tint).toBe(0xffffff); }
      for (const p of at('pickup', t)) { expect(p.frame).toBe(TICK); expect(p.add).toBe(false); expect(p.tint).toBe(0xffffff); }
      for (const p of at('chest', t, CHEST)) { expect([STAR, SPARK]).toContain(p.frame); expect(p.add).toBe(p.frame === SPARK); }
    }
    // the inked pieces carry an edge of ink as cut (assets-src/fx-rings/cut.py, INKED): a line of at least one pixel of the pack
    for (const name of ['chip', 'tick', 'star'] as const) expect(pieces.inked[name].linePx, name).toBeGreaterThanOrEqual(1);
  });
  it('(1) a gem\'s is the smallest, a chest\'s the largest: by the count of pieces and by how wide the whole lies about its place', () => {
    const wide = (look: RingLook, size: number): number => Math.max(...SHARES.flatMap((t) => at(look, t, size).filter((p) => p.frame !== SPARK).map((p) => Math.abs(p.x - X) + p.sx / 2)));
    expect(RINGS.gem.count).toBeLessThan(RINGS.pickup.count);
    expect(wide('gem', LOOSE)).toBeLessThan(wide('pickup', LOOSE));
    expect(wide('pickup', LOOSE)).toBeLessThan(wide('chest', CHEST));
    // no inked piece is laid larger than it is cut for
    for (const look of ['gem', 'pickup', 'chest'] as const) for (const t of SHARES) for (const p of at(look, t, look === 'chest' ? CHEST : LOOSE)) expect(p.sx / book(p.frame)!.wL, `${look} ${p.frame}`).toBeLessThanOrEqual(1);
  });
  it('(2) a pickup is ANOTHER FORM than a gem: a crown, every tick at one distance from one middle, evenly round it, pointing away from it, the middle empty', () => {
    const c = RINGS.pickup;
    for (const t of SHARES.filter((v) => v < 1)) {
      const laid = at('pickup', t);
      expect(laid.length, `at ${t}`).toBe(c.count);
      const mx = laid.reduce((v, p) => v + p.x, 0) / laid.length, my = laid.reduce((v, p) => v + p.y, 0) / laid.length;
      const out = laid.map((p) => Math.hypot(p.x - mx, p.y - my));
      for (const d of out) expect(d).toBeCloseTo(out[0]!, 9);
      // the foot of each tick (half its length nearer the middle) is no nearer than the pick: the middle is empty
      expect(out[0]! - (c.long * LOOSE) / 2).toBeGreaterThanOrEqual(c.from * LOOSE - 1e-9);
      laid.forEach((p, i) => {
        // pointing away from the middle, and a step of the round apart
        expect(Math.atan2(p.x - mx, -(p.y - my))).toBeCloseTo(Math.atan2(Math.sin(p.rot), Math.cos(p.rot)), 9);
        expect(p.rot).toBeCloseTo(((i + c.turn) / c.count) * 2 * Math.PI, 9);
      });
    }
    // a gem's chips are no crown: they do not lie at one distance from their middle
    const chips = at('gem', 0.5);
    const gx = chips.reduce((v, p) => v + p.x, 0) / chips.length, gy = chips.reduce((v, p) => v + p.y, 0) / chips.length;
    const far = chips.map((p) => Math.hypot(p.x - gx, p.y - gy));
    expect(Math.max(...far) - Math.min(...far)).toBeGreaterThan(0.01 * LOOSE);
  });
  it('(i) the crown lies at the knight\'s feet: its middle below the place, and no tick reaches higher above the place than the horse\'s legs stand', () => {
    const c = RINGS.pickup;
    expect(c.drop).toBeGreaterThan(0);
    for (const t of SHARES.filter((v) => v < 1)) {
      const laid = at('pickup', t);
      const my = laid.reduce((v, p) => v + p.y, 0) / laid.length;
      expect(my - Y).toBeCloseTo(c.drop * LOOSE, 9);
      for (const p of laid) expect(Y - tipOf(p, (c.long * LOOSE) / 2).y, `at ${t}`).toBeLessThanOrEqual(RINGS.feet.legs * LOOSE + 1e-9);
    }
  });
  it('(i) a gem\'s chips stay low: each above the place, the upper tip of its paint no higher than the horse\'s legs stand, none farther aside than the pick', () => {
    const g = RINGS.gem;
    let most = 0;
    for (const t of SHARES) {
      const laid = at('gem', t);
      most = Math.max(most, laid.length);
      for (const p of laid) {
        expect(Y - p.y).toBeGreaterThanOrEqual(g.from * LOOSE - 1e-9);
        expect(Y - p.y + (p.sy / 2) * CHIP_PAINTED, `at ${t}`).toBeLessThanOrEqual(RINGS.feet.legs * LOOSE + 1e-9);
        expect(Math.abs(p.x - X)).toBeLessThanOrEqual(g.spread * LOOSE + 1e-9);
      }
    }
    expect(most).toBeGreaterThan(0);
    expect(most).toBeLessThanOrEqual(g.count);
  });
  it('(ii) a gem and a pickup taken on one tick at one place: no chip stands in the crown\'s empty middle, and none on a tick', () => {
    const c = RINGS.pickup;
    for (const t of SHARES.filter((v) => v < 1)) {
      const ticks = at('pickup', t), chips = at('gem', t);
      const mx = X, my = Y + c.drop * LOOSE;
      const foot = Math.hypot(ticks[0]!.x - mx, ticks[0]!.y - my) - (c.long * LOOSE) / 2;
      for (const chip of chips) {
        // outside the round the ticks' feet stand on
        expect(Math.hypot(chip.x - mx, chip.y - my), `at ${t}`).toBeGreaterThan(foot);
        // and its middle on no tick's paint: farther from every tick's axis than half the tick's painted width as laid (pieces/index.json, paintBox)
        for (const p of ticks) {
          const a = tipOf(p, -(c.long * LOOSE) / 2), b = tipOf(p, (c.long * LOOSE) / 2);
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const u = Math.max(0, Math.min(1, ((chip.x - a.x) * (b.x - a.x) + (chip.y - a.y) * (b.y - a.y)) / (len * len)));
          expect(Math.hypot(chip.x - (a.x + (b.x - a.x) * u), chip.y - (a.y + (b.y - a.y) * u)), `at ${t}`).toBeGreaterThan((p.sx / 2) * TICK_PAINTED);
        }
      }
    }
  });
  it('(iii) a chest\'s starburst stands ABOVE the chest and does not cover its picture: its lowest tip no lower than the chest\'s upper edge; it does not grow', () => {
    const c = RINGS.chest;
    const star = at('chest', 0, CHEST).find((p) => p.frame === STAR)!;
    expect(star).toBeDefined();
    expect(star.x).toBe(X);
    expect(star.sx).toBeCloseTo(CHEST * c.across, 9);
    expect(Y - star.y).toBeCloseTo(CHEST * c.lift, 9);
    // the lowest tip of the star, whichever way it is turned, stands on or above the chest's upper edge
    expect(c.lift - c.across / 2).toBeGreaterThanOrEqual(c.clear - 1e-9);
    expect(c.clear).toBeGreaterThan(0);
    for (const t of SHARES) for (const p of at('chest', t, CHEST)) if (p.frame === STAR) { expect(p.sx).toBeCloseTo(star.sx, 9); expect(p.y).toBeCloseTo(star.y, 9); }
  });
  it('(5) a chest\'s starburst is not lost among the sparks of the death that dropped it: AFTER them, whole until the pick, then fading to the end', () => {
    const c = RINGS.chest;
    const strength = (t: number): number => at('chest', t, CHEST).find((p) => p.frame === STAR)?.alpha ?? 0;
    for (const t of SHARES.filter((v) => v <= c.holds)) expect(strength(t), `at ${t}`).toBe(1);
    expect(c.holds).toBeGreaterThanOrEqual(0.5);
    expect(strength((c.holds + 1) / 2)).toBeGreaterThan(0);
    expect(strength((c.holds + 1) / 2)).toBeLessThan(1);
    expect(strength(1)).toBe(0);
    // a pickup's crown too is whole at first and fades after its pick
    const crown = (t: number): number => Math.max(0, ...at('pickup', t).map((p) => p.alpha));
    expect(crown(RINGS.pickup.holds / 2)).toBe(1);
    expect(crown((RINGS.pickup.holds + 1) / 2)).toBeLessThan(1);
  });
  it('none of the three lays a glint with a halo: the first take\'s gem, pickup and burst are laid for none of them', () => {
    for (const look of ['gem', 'pickup', 'chest'] as const) for (const t of SHARES) for (const p of at(look, t, look === 'chest' ? CHEST : LOOSE)) {
      expect([`${RINGS_PART}/gem`, `${RINGS_PART}/pickup`, BURST], `${look} at ${t}`).not.toContain(p.frame);
    }
  });
});

describe('under Reduce Motion (the bit on the item; the lead\'s order of Dec 3, 2026, 2:40 PM MT)', () => {
  const SHARES = [0, 0.1, 0.3, 0.5, 0.7, 0.9];
  const still = (look: RingLook, t: number): Laid[] => run(look, item({ look, x: 3, y: 4, size: sizeOf(look), t, flags: REDUCE_MOTION }));
  const moving = (look: RingLook, t: number): Laid[] => run(look, item({ look, x: 3, y: 4, size: sizeOf(look), t }));
  it('nothing grows, turns or travels: every piece lies where and as large as on its first tick, for as long as it is laid', () => {
    for (const look of RING_LOOKS) {
      const seen = new Map<string, string>();
      for (const t of SHARES) {
        still(look, t).forEach((p, i) => {
          // a mote is known by its place of birth (its x), the other pieces by their order; a heal's glint (the
          // piece `pickup`, O2735) is a mote too: born one after another, each at its own place
          const key = p.frame.endsWith('/spark') || p.frame.endsWith('/chip') || p.frame.endsWith('/pickup') ? `${p.frame}@${p.x}` : `${p.frame}#${i}`;
          const where = JSON.stringify([p.x, p.y, p.sx, p.sy, p.rot]);
          if (seen.has(key)) expect(where, `${look} ${key} at ${t}`).toBe(seen.get(key));
          else seen.set(key, where);
        });
      }
    }
  });
  it('lays the same pieces at the same strength as without it, and still fades', () => {
    for (const look of RING_LOOKS) {
      for (const t of SHARES) {
        expect(still(look, t).map((p) => [p.frame, p.alpha, p.add]), `${look} at ${t}`).toEqual(moving(look, t).map((p) => [p.frame, p.alpha, p.add]));
      }
      expect(still(look, 1)).toEqual([]);
    }
  });
  it('the starburst of a level and of a revive is the same with it and without: it never grew or travelled', () => {
    for (const look of ['level', 'revive'] as const) for (const t of SHARES) {
      expect(still(look, t).filter((p) => p.frame === BURST)).toEqual(moving(look, t).filter((p) => p.frame === BURST));
    }
  });
  it('without the bit the motes and a gem\'s chips rise, a pickup\'s crown opens and the chest\'s starburst turns', () => {
    for (const look of ['heal', 'gem', 'pickup', 'chest'] as const) expect(moving(look, 0.5).map((p) => p.y), look).not.toEqual(still(look, 0.5).map((p) => p.y));
    const STAR = `${RINGS_PART}/star`;
    expect(moving('chest', 0.3).find((p) => p.frame === STAR)!.rot).not.toBe(0);
    expect(still('chest', 0.3).find((p) => p.frame === STAR)!.rot).toBe(0);
  });
});

describe('a heal, a level and a revive, inside LR290 and LR328 (game-plan/LEAD-RULINGS.md l.377, l.415)', () => {
  const at = (look: RingLook, t: number): Laid[] => run(look, item({ look, x: 3, y: 4, size: UNIT, t }));
  const SHARES = Array.from({ length: 41 }, (_, i) => i / 40);

  it('none lays the unbroken ring of the first take: no closed loop', () => {
    for (const look of ON_KNIGHT) for (const t of SHARES) for (const p of at(look, t)) expect([`${RINGS_PART}/heal`, `${RINGS_PART}/level`], `${look} at ${t}`).not.toContain(p.frame);
  });
  it('a heal is green motes and green glints alone (O2735: the four-pointed glint beside the motes, tests/world/effects/heal-reads.test.ts); a level the starburst and gold motes; a revive the starburst and gold motes, and on the floor under him the dashes alone', () => {
    const names = (look: RingLook, t: number): string[] => [...new Set(at(look, t).map((p) => p.frame.slice(RINGS_PART.length + 1)))];
    expect(names('heal', 0.2).sort()).toEqual(['pickup', 'spark']);
    expect(new Set(at('heal', 0.2).map((p) => p.tint))).toEqual(new Set([RINGS.heal.tint]));
    // a heal's motes are the gold mote in a green: less red and less blue than green; a level's and a revive's as painted
    const ch = (c: number, at: number): number => (c >> at) & 0xff;
    expect(ch(RINGS.heal.tint, 8)).toBeGreaterThan(ch(RINGS.heal.tint, 16));
    expect(ch(RINGS.heal.tint, 8)).toBeGreaterThan(ch(RINGS.heal.tint, 0));
    expect(RINGS.level.tint).toBe(0xffffff);
    expect(RINGS.revive.tint).toBe(0xffffff);
    expect(names('level', 0.2)).toEqual(['burst', 'spark']);
    expect(names('revive', 0.2)).toEqual(['burst', 'spark']);
    expect(names(REVIVE_FLOOR, 0.2)).toEqual(['dash']);
    // the starburst is gone first
    expect(names('level', RINGS.levelBurst.ends)).toEqual(['spark']);
    expect(names('revive', RINGS.reviveBurst.ends)).toEqual(['spark']);
    expect(names(REVIVE_FLOOR, RINGS.reviveBurst.ends)).toEqual(['dash']);
  });
  it('the motes are things in motion on the knight: each rises straight up from within his body, none below his place, none beside him', () => {
    for (const look of ON_KNIGHT) {
      const pick = RINGS[look];
      const name = `${RINGS_PART}/${pick.piece}`;
      const seen = new Map<number, number>();   // a mote by its x: the last y it was laid at
      let most = 0;
      for (const t of SHARES) {
        const laid = at(look, t).filter((p) => p.frame === name);
        most = Math.max(most, laid.length);
        for (const p of laid) {
          expect(Math.abs(p.x - 3), look).toBeLessThanOrEqual(pick.spread * UNIT + 1e-9);
          expect(p.y).toBeLessThanOrEqual(4);
          expect(4 - p.y).toBeGreaterThanOrEqual(pick.from * UNIT - 1e-9);
          expect(4 - p.y).toBeLessThanOrEqual((pick.to + pick.rise) * UNIT + 1e-9);
          expect(p.tint).toBe(pick.tint);
          expect(p.add).toBe(true);
          expect(p.rot).toBe(0);
          expect(p.sx).toBeCloseTo(pick.across * UNIT, 9);
          const before = seen.get(p.x);
          if (before !== undefined) expect(p.y, `${look} at ${t}`).toBeLessThan(before);   // up the screen, and its x never moves
          seen.set(p.x, p.y);
        }
      }
      expect(seen.size, look).toBe(pick.count);          // every mote was laid, each at its own x
      expect(most).toBeLessThanOrEqual(pick.count);
      expect(most).toBeGreaterThan(1);
    }
  });
  it('a mote is never laid larger than it is painted for', () => {
    for (const look of ON_KNIGHT) {
      const name = `${RINGS_PART}/${RINGS[look].piece}`;
      const p = at(look, 0.3).find((q) => q.frame === name)!;
      expect(p.sx / book(name)!.wL, look).toBeLessThanOrEqual(1);
    }
  });
  it('the starburst sits on the knight\'s body, above his place, and a level\'s is the smaller', () => {
    for (const [look, pick] of [['level', RINGS.levelBurst], ['revive', RINGS.reviveBurst]] as const) {
      const p = at(look, 0.1).find((q) => q.frame === `${RINGS_PART}/burst`)!;
      expect(p.x).toBe(3);
      expect(p.y).toBeCloseTo(4 - pick.lift * UNIT, 9);
      expect(p.sx).toBeCloseTo(pick.across * UNIT, 9);
      expect(p.sx / book(p.frame)!.wL).toBeLessThanOrEqual(1);
    }
    expect(RINGS.levelBurst.across).toBeLessThan(RINGS.reviveBurst.across);
  });
  it('a revive\'s ring is separated dashes: paint, never light; one a slot of the round; a gap between every two', () => {
    const r = RINGS.reviveRing;
    const dashes = at(REVIVE_FLOOR, 0.1).filter((p) => p.frame === DASH);
    expect(dashes.length).toBe(r.slots);
    expect(at(REVIVE_FLOOR, 0.1).length).toBe(r.slots);
    for (const p of dashes) expect(p.add).toBe(false);
    // the piece is so much of a round each way from its middle (cut.py); two slots lie a round over `slots` apart
    expect(pieces.redraw.dash.halfDeg * 2).toBeLessThan(360 / r.slots);
    const turns = dashes.map((p) => p.rot).sort((a, b) => a - b);
    for (let i = 1; i < turns.length; i++) expect(turns[i]! - turns[i - 1]!).toBeCloseTo((2 * Math.PI) / r.slots, 9);
  });
  it('the dashes stand still: one radius and the same turns from the first share to the last, about the knight\'s place', () => {
    const first = at(REVIVE_FLOOR, 0).filter((p) => p.frame === DASH);
    for (const t of SHARES.filter((v) => v < 1)) {
      const now = at(REVIVE_FLOOR, t).filter((p) => p.frame === DASH);
      if (!now.length) continue;
      expect(now.map((p) => [p.x, p.y, p.sx, p.sy, p.rot])).toEqual(first.map((p) => [p.x, p.y, p.sx, p.sy, p.rot]));
    }
    expect(lineL(first[0]!)).toBeCloseTo(RINGS.reviveRing.at * UNIT, 9);
    expect(lineL(first[0]!)).toBeGreaterThanOrEqual(UNIT);                       // off his body's circle
    expect(first[0]!.sx / book(DASH)!.wL).toBeLessThanOrEqual(1);              // never larger than painted
    expect(first[0]!.x).toBe(3);
    expect(first[0]!.y).toBe(4);
  });
  it('the item over the knight lays no dash: the floor\'s paint is the floor item\'s alone, under every body', () => {
    for (const t of SHARES) expect(at('revive', t).some((p) => p.frame === DASH)).toBe(false);
  });
  it('the dashes are whole for their first share, then fade', () => {
    const a = (t: number): number => at(REVIVE_FLOOR, t).find((p) => p.frame === DASH)?.alpha ?? 0;
    expect(a(0)).toBe(RINGS.reviveRing.alpha);
    expect(a(RINGS.reviveRing.holds)).toBe(RINGS.reviveRing.alpha);
    expect(a(0.7)).toBeLessThan(a(RINGS.reviveRing.holds));
    expect(a(0.95)).toBeLessThan(a(0.7));
  });
});

describe('the lights under the word of flashing (O234; the lead\'s ruling of Dec 5, 2026, 4:33 AM MT)', () => {
  const TIMES = [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
  function under(look: RingLook, t: number, flashing?: string): Laid[] {
    const laid: Laid[] = [];
    ringLight(look, book, bright, UNIT)(item({ look, size: sizeOf(look), t }), {
      now: 0,
      add: () => { throw new Error('a ring lays no stand-in shape'); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, ax: ax ?? 0.5, ay: ay ?? 0.5, add: add === true }); },
      ...(flashing !== undefined ? { flashing } : {}),
    });
    return laid;
  }
  const light = (l: Laid[]): number => l.filter((p) => p.add).reduce((sum, p) => sum + p.alpha, 0);
  const paint = (l: Laid[]): Laid[] => l.filter((p) => !p.add);

  it('with no word and with `on` nothing changes', () => {
    for (const look of RING_LOOKS) for (const t of TIMES) expect(under(look, t, 'on')).toEqual(under(look, t));
  });

  it('`reduced` lays every light where it lay, at or under the Steel death\'s cap; the paint as with `on`', () => {
    let capped = 0;
    for (const look of RING_LOOKS) for (const t of TIMES) {
      const on = under(look, t, 'on'), red = under(look, t, 'reduced');
      expect(red.length).toBe(on.length);
      expect(paint(red)).toEqual(paint(on));
      red.forEach((p, i) => {
        const was = on[i]!;
        expect({ ...p, alpha: 0 }).toEqual({ ...was, alpha: 0 });
        if (!p.add) return;
        expect(p.alpha).toBe(Math.min(was.alpha, LOOK.reducedCap));
        if (was.alpha > LOOK.reducedCap) capped++;
      });
    }
    expect(capped).toBeGreaterThan(0);
  });

  it('`off` lays no light at all; the paint (a gem\'s chips, a pickup\'s ticks, a chest\'s star, a revive\'s dashes) as with `on`', () => {
    let dropped = 0, kept = 0;
    for (const look of RING_LOOKS) for (const t of TIMES) {
      const on = under(look, t, 'on'), off = under(look, t, 'off');
      expect(off).toEqual(paint(on));
      dropped += on.length - off.length;
      kept += off.length;
    }
    expect(dropped).toBeGreaterThan(0);
    expect(kept).toBeGreaterThan(0);
  });

  it('the light added over a life: `on` over `reduced` over `off`, and `off` adds none, for every look that lays light', () => {
    let lit = 0;
    for (const look of RING_LOOKS) {
      const sum = (word: string): number => TIMES.reduce((all, t) => all + light(under(look, t, word)), 0);
      expect(sum('off')).toBe(0);
      if (sum('on') === 0) continue;
      expect(sum('on')).toBeGreaterThan(sum('reduced'));
      expect(sum('reduced')).toBeGreaterThan(sum('off'));
      lit++;
    }
    expect(lit).toBeGreaterThan(0);
  });
});
