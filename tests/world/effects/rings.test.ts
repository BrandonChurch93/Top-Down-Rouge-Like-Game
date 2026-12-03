// The field's small lights (a gem or a pickup taken, a chest dropped, a heal, a level, a revive): each is a
// painted piece laid at the item's place, sized by the item, opening and fading with the item's share of life,
// and a function of the item alone.
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { REDUCE_MOTION, REVIVE_FLOOR, RINGS, RINGS_PART, RINGS_PART_SETTING, RING_LOOKS, ringLight } from '../../../src/world/effects/rings';
import type { RingLook } from '../../../src/world/effects/rings';
import { PACK, installEffects } from '../../../src/world/effects/index';
import { RING_LOOKS as SCENE_RING_LOOKS } from '../../../src/scenes/level/kinds';
import part from '../../../assets-src/fx-rings/part.json';
import pieces from '../../../assets-src/fx-rings/pieces/index.json';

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
  it('answers every ring of the scene but the hit on the rider, which is the marks painter\'s', () => {
    // every look the scene lists is answered; the one look of mine the scene may not hold yet is the floor
    // paint of a revive, the word of its rev 9 (a pair: SCENE 29 rev 9 dc5147cc lists it)
    const scene = SCENE_RING_LOOKS.filter((l) => l !== 'riderHit');
    for (const look of scene) expect(RING_LOOKS as readonly string[], look).toContain(look);
    expect((RING_LOOKS as readonly string[]).filter((l) => !(scene as readonly string[]).includes(l) && l !== REVIVE_FLOOR)).toEqual([]);
    expect(REVIVE_FLOOR).toBe('reviveFloor');
    const named: string[] = [];
    installEffects({ paint: (pack, kind, look, form) => { if (kind === 'ring') named.push([pack, look, form].join('|')); }, frameInfo: book, ANY: '*' });
    expect(named).toEqual(RING_LOOKS.map((l) => `${PACK}|${l}|*`));
    expect(named.some((n) => n.includes('riderHit'))).toBe(false);
  });
});

describe('every light', () => {
  it('is laid of pieces of its own part only; a thing taken at the item\'s place; all light but a revive\'s dashes', () => {
    for (const look of RING_LOOKS) {
      const laid = run(look, item({ look, x: 7, y: -3, size: sizeOf(look), t: 0.2 }));
      expect(laid.length, look).toBeGreaterThan(0);
      for (const p of laid) {
        expect(p.frame.startsWith(`${RINGS_PART}/`)).toBe(true);
        if (look === 'gem' || look === 'pickup' || look === 'chest') { expect(p.x).toBe(7); expect(p.y).toBe(-3); }
        expect(p.add, `${look} ${p.frame}`).toBe(p.frame !== DASH);
        expect(p.alpha).toBeGreaterThan(0);
        expect(p.alpha).toBeLessThanOrEqual(1);
      }
    }
  });
  it('fades with its share of life and is gone at its end', () => {
    for (const look of RING_LOOKS) {
      const at = (t: number): number => Math.max(0, ...run(look, item({ look, size: sizeOf(look), t })).map((p) => p.alpha));
      expect(at(0), look).toBeGreaterThan(at(0.5));
      expect(at(0.5), look).toBeGreaterThan(at(0.9));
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

describe('the three lights of a thing taken', () => {
  it('a gem\'s glint is the smallest, a pickup\'s larger, a chest\'s starburst the largest, each from tip to tip in the item\'s size', () => {
    const w = (look: RingLook, size: number, t: number): number => run(look, item({ look, size, t }))[0]!.sx;
    expect(w('gem', LOOSE, 0.999)).toBeCloseTo(LOOSE * RINGS.gem.across, 3);
    expect(w('pickup', LOOSE, 0.999)).toBeCloseTo(LOOSE * RINGS.pickup.across, 3);
    expect(w('chest', LOOSE, 0.999)).toBeCloseTo(LOOSE * RINGS.chest.across, 3);
    expect(w('gem', LOOSE, 0.3)).toBeLessThan(w('pickup', LOOSE, 0.3));
    expect(w('pickup', LOOSE, 0.3)).toBeLessThan(w('chest', LOOSE, 0.3));
    // twice the item, twice the light
    expect(w('chest', LOOSE * 2, 0.3)).toBeCloseTo(w('chest', LOOSE, 0.3) * 2, 9);
  });
  it('each opens from its first share and keeps the piece\'s own shape', () => {
    for (const [look, piece, pick] of [['gem', 'gem', RINGS.gem], ['pickup', 'pickup', RINGS.pickup], ['chest', 'burst', RINGS.chest]] as const) {
      const first = run(look, item({ look, size: LOOSE, t: 0 }))[0]!;
      expect(first.frame).toBe(`${RINGS_PART}/${piece}`);
      expect(first.sx).toBeCloseTo(LOOSE * pick.across * pick.from, 9);
      const f = book(first.frame)!;
      expect(first.sy / first.sx).toBeCloseTo(f.hL / f.wL, 9);
    }
  });
  it('no piece is laid larger than it is painted for', () => {
    // the pack keeps the pieces at their cut size for the part's setting: a laid width over the book's is the scale
    for (const look of ['gem', 'pickup', 'chest'] as const) {
      const p = run(look, item({ look, size: LOOSE * (look === 'chest' ? 1.5 : 1), t: 0.999 }))[0]!;
      expect(p.sx / book(p.frame)!.wL, look).toBeLessThanOrEqual(1);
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
          // a mote is known by its place of birth (its x), the other pieces by their order
          const key = p.frame.endsWith('/spark') ? `${p.frame}@${p.x}` : `${p.frame}#${i}`;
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
  it('without the bit the motes rise and the things taken open, as before', () => {
    expect(moving('heal', 0.5).map((p) => p.y)).not.toEqual(still('heal', 0.5).map((p) => p.y));
    expect(moving('gem', 0.1)[0]!.sx).toBeLessThan(still('gem', 0.1)[0]!.sx);
  });
});

describe('a heal, a level and a revive, inside LR290 and LR328 (game-plan/LEAD-RULINGS.md l.377, l.415)', () => {
  const at = (look: RingLook, t: number): Laid[] => run(look, item({ look, x: 3, y: 4, size: UNIT, t }));
  const SHARES = Array.from({ length: 41 }, (_, i) => i / 40);

  it('none lays the unbroken ring of the first take: no closed loop', () => {
    for (const look of ON_KNIGHT) for (const t of SHARES) for (const p of at(look, t)) expect([`${RINGS_PART}/heal`, `${RINGS_PART}/level`], `${look} at ${t}`).not.toContain(p.frame);
  });
  it('a heal is green motes alone; a level the starburst and gold motes; a revive the starburst and gold motes, and on the floor under him the dashes alone', () => {
    const names = (look: RingLook, t: number): string[] => [...new Set(at(look, t).map((p) => p.frame.slice(RINGS_PART.length + 1)))];
    expect(names('heal', 0.2)).toEqual(['spark']);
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
