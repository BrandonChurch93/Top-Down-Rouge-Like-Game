// The field's small lights (a gem or a pickup taken, a chest dropped, a heal, a level, a revive): each is a
// painted piece laid at the item's place, sized by the item, opening and fading with the item's share of life,
// and a function of the item alone.
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { RINGS, RINGS_PART, RINGS_PART_SETTING, RING_LOOKS, ringLight } from '../../../src/world/effects/rings';
import type { RingLook } from '../../../src/world/effects/rings';
import { PACK, installEffects } from '../../../src/world/effects/index';
import { RING_LOOKS as SCENE_RING_LOOKS } from '../../../src/scenes/level/kinds';
import part from '../../../assets-src/fx-rings/part.json';
import pieces from '../../../assets-src/fx-rings/pieces/index.json';

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; ax: number; ay: number; add: boolean };
function run(look: RingLook, item: WorldItem, settings: () => EffectSettings = bright, now = 0): Laid[] {
  const laid: Laid[] = [];
  ringLight(look, book, settings, UNIT)(item, {
    now,
    add: () => { throw new Error('a ring lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, _tint, alpha, ax, ay, add) => { laid.push({ frame, x, y, sx, sy, rot, alpha, ax: ax ?? 0.5, ay: ay ?? 0.5, add: add === true }); },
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
  return { wL: s[0]! * perPx, hL: s[1]! * perPx, ax: 0.5, ay: 0.5 };
};
const sizeOf = (look: RingLook): number => (look === 'gem' || look === 'pickup' || look === 'chest' ? LOOSE : UNIT);
/** The radius in L of the line of a ring piece as laid: the painted radius (pieces/index.json) by the laid width over the piece's. */
const lineL = (p: Laid, piece: 'heal' | 'level'): number => (pieces.radiusPx * (p.sx / pieces.sizePx[piece][0]!));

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
    expect([...RING_LOOKS].sort()).toEqual(SCENE_RING_LOOKS.filter((l) => l !== 'riderHit').sort());
    const named: string[] = [];
    installEffects({ paint: (pack, kind, look, form) => { if (kind === 'ring') named.push([pack, look, form].join('|')); }, frameInfo: book, ANY: '*' });
    expect(named).toEqual(RING_LOOKS.map((l) => `${PACK}|${l}|*`));
    expect(named.some((n) => n.includes('riderHit'))).toBe(false);
  });
});

describe('every light', () => {
  it('is laid at the item\'s place as light over the picture, of pieces of its own part only', () => {
    for (const look of RING_LOOKS) {
      const laid = run(look, item({ look, x: 7, y: -3, size: sizeOf(look), t: 0.2 }));
      expect(laid.length, look).toBeGreaterThan(0);
      for (const p of laid) {
        expect(p.frame.startsWith(`${RINGS_PART}/`)).toBe(true);
        expect(p.x).toBe(7);
        expect(p.y).toBe(-3);
        expect(p.add).toBe(true);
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

describe('the three lights round the rider', () => {
  it('a ring\'s line begins at the rider\'s edge and opens away from him', () => {
    for (const [look, piece, pick] of [['heal', 'heal', RINGS.heal], ['level', 'level', RINGS.level], ['revive', 'level', RINGS.revive]] as const) {
      const at = (t: number): Laid => run(look, item({ look, size: UNIT, t })).find((p) => p.frame === `${RINGS_PART}/${piece}`)!;
      expect(lineL(at(0), piece), look).toBeCloseTo(UNIT * pick.from, 9);
      expect(lineL(at(0), piece)).toBeGreaterThanOrEqual(UNIT);
      expect(lineL(at(0.5), piece)).toBeCloseTo(UNIT * (pick.from + (pick.to - pick.from) * 0.5), 9);
      expect(lineL(at(0.999), piece)).toBeLessThanOrEqual(UNIT * pick.to);
      // never larger than painted
      expect(at(0.999).sx / book(at(0.999).frame)!.wL).toBeLessThanOrEqual(1);
    }
  });
  it('a level is a ring and nothing on the rider; a revive is the larger ring and a starburst that is gone first', () => {
    expect(run('level', item({ look: 'level', size: UNIT, t: 0.1 })).map((p) => p.frame)).toEqual([`${RINGS_PART}/level`]);
    expect(run('heal', item({ look: 'heal', size: UNIT, t: 0.1 })).map((p) => p.frame)).toEqual([`${RINGS_PART}/heal`]);
    expect(run('revive', item({ look: 'revive', size: UNIT, t: 0.1 })).map((p) => p.frame)).toEqual([`${RINGS_PART}/level`, `${RINGS_PART}/burst`]);
    expect(run('revive', item({ look: 'revive', size: UNIT, t: RINGS.revive.burstEnds })).map((p) => p.frame)).toEqual([`${RINGS_PART}/level`]);
    expect(RINGS.revive.to).toBeGreaterThan(RINGS.level.to);
    expect(RINGS.level.to).toBeGreaterThan(RINGS.heal.to);
    expect(RINGS.revive.to).toBeLessThanOrEqual(RINGS.reach);
  });
});
