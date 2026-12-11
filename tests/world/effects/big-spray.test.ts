// The spray at the end of a big body's death: several spurts of the regular size, one after another, mirrored
// with the body's facing, grit with blood off, and nothing read but the item.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { bigDeathSpray as joined, packedUpToL, paintedForL } from '../../../src/world/effects/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { BIG, LOOK, PART, bigDeathSpray, bigDeathSprayWith } from '../../../src/world/effects/steel';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; add: boolean };
function sink(): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  return {
    laid,
    sink: {
      now: 0,
      add: () => { throw new Error('an effect lays no stand-in shape'); },
      picture: (frame, x, y, sx, sy, rot, _tint, alpha, _ax, _ay, add) => { laid.push({ frame: frame.slice(PART.length + 1), x, y, sx, sy, rot, alpha, add: add === true }); },
    },
  };
}
const every: FrameBook = () => ({ wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const unit = paintedForL();
const on = (): EffectSettings => ({ blood: true, brightness: 1 });
const off = (): EffectSettings => ({ blood: false, brightness: 1 });
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'enemy', id: 31, x: 10, y: 20, x2: 0, y2: 0, size: unit * 3, size2: 0, angle: 0, arc: 0, facing: 1, look: 'enemy_la1_giant_boar_raider', form: 'giant', t: 0, value: 0, flags: 0, ...over } as WorldItem);
const lay = (over: Partial<WorldItem>, s = on, book = every): Laid[] => {
  const k = sink();
  bigDeathSpray(book, s, unit, packedUpToL())(item(over), k.sink);
  return k.laid;
};
const spurts = (l: Laid[]): Laid[] => l.filter((x) => x.frame !== 'dust-2');
// The measures of this file's own clauses (no number of the game): the steps a fade is read at; a puff begins at least this share of its spurt's own life
// after it; a puff's first and last moments are under this share of its fullest.
const FINE = 2000, AFTER_AT_LEAST = 0.2, FAINT = 0.1;

describe('the spray at the end of a big body\'s death', () => {
  it('throws a spurt for each painted radius of the body\'s, within its bounds, none drawn larger than painted', () => {
    for (const [k, n] of [[0.5, BIG.fewest], [1, BIG.fewest], [3, Math.round(3 * BIG.each)], [40, BIG.most]] as const) {
      const places = new Set(spurts(lay({ size: unit * k, t: 0.99 })).map((s) => s.x));
      expect(places.size, `a body of ${k} radii`).toBe(n);
    }
    for (let i = 0; i <= 20; i++) for (const s of spurts(lay({ t: i / 20 }))) {
      expect(Math.abs(s.sx)).toBeLessThanOrEqual(1);
      expect(Math.abs(s.sy)).toBeLessThanOrEqual(1);
    }
  });
  it('begins with one spurt and brings the others one after another; all are gone at the end', () => {
    let last = 0;
    for (let i = 0; i < 100; i++) {
      const t = i / 100;
      const n = new Set(spurts(lay({ t })).map((s) => s.x)).size;
      expect(n).toBeGreaterThanOrEqual(last);
      last = n;
      if (t < BIG.stagger / 3) expect(n).toBeLessThan(3);
    }
    expect(new Set(spurts(lay({ t: 0 })).map((s) => s.x)).size).toBe(1);
    expect(last).toBe(Math.round(3 * BIG.each));
    expect(lay({ t: 1 }).length).toBe(0);
  });
  it('rises about the place given, within the body', () => {
    const size = unit * 3;
    // Since Dec 10, 2026 a spurt falls once it has flown apart (tests/world/effects/spray-fall.test.ts), so the
    // height it rises at is read of the WHOLE spurt, at every step of the spray; the place across of every one.
    let whole = 0;
    for (const id of [1, 2, 3, 500, 99999]) for (let i = 0; i < FINE; i++) for (const s of spurts(lay({ id, t: i / FINE }))) {
      expect(Math.abs(s.x - 10)).toBeLessThanOrEqual(size * BIG.spread);
      if (s.frame !== 'blood-1' || !(s.alpha >= 1)) continue;
      whole++;
      expect(20 - s.y).toBeGreaterThanOrEqual(size * BIG.lift[0]);
      expect(20 - s.y).toBeLessThanOrEqual(size * BIG.lift[1]);
    }
    expect(whole).toBeGreaterThan(0);
  });
  it('is the same picture mirrored about the place for a body that faces the other way', () => {
    for (const t of [0, 0.3, 0.6, 0.9]) {
      const a = lay({ t, facing: 1 }), b = lay({ t, facing: -1 });
      expect(b.length).toBe(a.length);
      a.forEach((p, i) => {
        const q = b[i]!;
        expect(q.frame).toBe(p.frame);
        expect(q.x - 10).toBeCloseTo(-(p.x - 10), 12);
        expect(q.y).toBe(p.y);
        expect(q.sx).toBeCloseTo(-p.sx, 12);
        expect(q.sy).toBe(p.sy);
        expect(q.rot).toBeCloseTo(-p.rot, 12);
        expect(q.alpha).toBe(p.alpha);
      });
    }
  });
  it('lays blood with blood on and dark grit in its place with blood off: no light, nothing added', () => {
    for (let i = 0; i < 20; i++) {
      const t = i / 20;
      const a = lay({ t }), b = lay({ t }, off);
      expect(spurts(a).every((s) => s.frame === 'blood-1' || s.frame === 'blood-2')).toBe(true);
      expect(spurts(b).every((s) => s.frame === 'grit')).toBe(true);
      expect(spurts(b).length).toBeGreaterThan(0);
      expect([...a, ...b].every((s) => !s.add)).toBe(true);
      // the same places either way
      expect([...new Set(spurts(b).map((s) => s.x))]).toEqual([...new Set(spurts(a).map((s) => s.x))]);
    }
  });
  it('has a puff of dust under every spurt, none stretched past what the pack holds, thinning to nothing', () => {
    const cap = packedUpToL() / unit;
    for (const t of [0, 0.3, 0.6, 0.9, 0.99]) {
      const l = lay({ t });
      const puffs = l.filter((x) => x.frame === 'dust-2');
      // the puffs lie first, under the spurts, each at a spurt's place, in the spurts' order; near the end one for every spurt
      expect(l.slice(0, puffs.length)).toEqual(puffs);
      const places = [...new Set(spurts(l).map((s) => s.x))];
      expect(places.slice(0, puffs.length)).toEqual(puffs.map((p) => p.x));
      if (t === 0.99) expect(puffs.length).toBe(places.length);
      for (const p of puffs) {
        expect(Math.abs(p.sx)).toBeLessThanOrEqual(cap * BIG.puff * LOOK.dustGrow[1] + 1e-12);
        expect(p.y - 20).toBeCloseTo(unit * 3 * BIG.puffDrop, 12);
      }
    }
    // the first puff, at the moment it begins, at its fullest, and near the end
    const firstAt = BIG.puffAfter, fullAt = firstAt + (1 - firstAt) * Math.max(BIG.puffRise, LOOK.fadeFrom / 2);
    const first = lay({ t: firstAt + 1e-9 })[0]!, full = lay({ t: fullAt })[0]!, late = lay({ t: 0.99 })[0]!;
    expect(first.frame).toBe('dust-2');
    expect(first.sx).toBeCloseTo(Math.min(3, cap) * BIG.puff * LOOK.dustGrow[0], 6);
    expect(full.alpha).toBeCloseTo(LOOK.dustAlpha * BIG.puffAlpha, 12);
    expect(late.alpha).toBeLessThan(full.alpha);
    // a small body's puff is the body's own size, not the cap's
    expect(lay({ t: firstAt + 1e-9, size: unit })[0]!.sx).toBeCloseTo(BIG.puff * LOOK.dustGrow[0], 6);
  });
  // THE DUST OF A BIG BODY HID ITS WRECK AND READ BEFORE ITS BLOOD (the giants painter's fault of Dec 10, 2026, 7:56 AM MT: "over a big body the dust
  // reads before the blood does, and by the middle of the fade the dust hides most of the wreck"; the card, game-plan/boss-cards/LA1-borderland-keep.md
  // l.27: "it crumbles into a short dark-red spray and dust that fades"). Three clauses of what a player sees, each red before the cure.
  it('the blood reads first: no puff of dust at a spurt\'s first moment; each puff begins after its own spurt', () => {
    const only = lay({ t: 0 });
    expect(only.length).toBeGreaterThan(0);
    expect(only.some((x) => x.frame === 'dust-2'), 'at the first moment').toBe(false);
    // the moment each place's spurt and each place's puff is first laid
    const spurtAt = new Map<number, number>(), puffAt = new Map<number, number>();
    for (let i = 0; i <= FINE; i++) for (const l of lay({ t: i / FINE })) {
      const at = l.frame === 'dust-2' ? puffAt : spurtAt;
      if (!at.has(l.x)) at.set(l.x, i / FINE);
    }
    expect(puffAt.size).toBe(spurtAt.size);
    for (const [x, at] of puffAt) expect(at, `the puff at ${x}`).toBeGreaterThan(spurtAt.get(x)! + AFTER_AT_LEAST * (1 - spurtAt.get(x)!));
  });
  it('a puff comes in from nothing and goes out to nothing: none pops in', () => {
    const first = new Map<number, number>(), most = new Map<number, number>(), last = new Map<number, number>();
    for (let i = 0; i <= FINE; i++) for (const l of lay({ t: i / FINE })) {
      if (l.frame !== 'dust-2') continue;
      if (!first.has(l.x)) first.set(l.x, l.alpha);
      most.set(l.x, Math.max(most.get(l.x) ?? 0, l.alpha));
      last.set(l.x, l.alpha);
    }
    expect(first.size).toBeGreaterThan(0);
    for (const [x, a] of first) {
      expect(a, `the first moment of the puff at ${x}`).toBeLessThan(most.get(x)! * FAINT);
      expect(last.get(x)!, `the last moment of the puff at ${x}`).toBeLessThan(most.get(x)! * FAINT);
    }
  });
  it('the dust lies low, in the lower half of the body, thinner than a regular death\'s and no larger than the body', () => {
    const size = unit * 3;
    for (let i = 0; i <= 50; i++) for (const p of lay({ t: i / 50 }).filter((x) => x.frame === 'dust-2')) {
      expect(p.y - 20, 'under the place by half the radius or more').toBeGreaterThanOrEqual(size / 2);
      expect(p.y - 20, 'not under the body').toBeLessThanOrEqual(size);
      expect(p.alpha).toBeLessThan(LOOK.dustAlpha);
      // the book of this file holds a piece one L wide (MEASURED on assets-src/fx-steel/original's dust-2: its paint is 0.98 L wide at the size it was
      // painted for), so a puff's breadth is its `sx`: no puff wider than the body's two radii
      expect(Math.abs(p.sx), 'no wider than the body').toBeLessThanOrEqual(size * 2);
    }
  });
  it('under BIG the painter of a sheet\'s offer is the game\'s own, and other words move the picture', () => {
    for (const t of [0, 0.2, 0.5, 0.8, 0.99]) for (const s of [on, off]) {
      const a = sink(), b = sink(), c = sink();
      bigDeathSpray(every, s, unit, packedUpToL())(item({ t }), a.sink);
      bigDeathSprayWith(BIG, every, s, unit, packedUpToL())(item({ t }), b.sink);
      bigDeathSprayWith({ ...BIG, puffAlpha: 0 }, every, s, unit, packedUpToL())(item({ t }), c.sink);
      expect(b.laid).toEqual(a.laid);
      expect(c.laid).toEqual(spurts(a.laid));
    }
  });
  it('keeps every spurt at a lower word of the graphics quality and thins the puffs of dust only', () => {
    const thin = (dust: number) => (): EffectSettings => ({ blood: true, brightness: 1, dust });
    let puffs = 0, spurtsKept = 0, all = 0;
    for (let id = 1; id <= 60; id++) {
      const whole = lay({ t: 0.9, id }), less = lay({ t: 0.9, id }, thin(0.25));
      expect(spurts(less), String(id)).toEqual(spurts(whole));
      for (const l of less) expect(whole).toContainEqual(l);
      puffs += less.length - spurts(less).length;
      all += whole.length - spurts(whole).length;
      spurtsKept += spurts(less).length;
    }
    expect(spurtsKept).toBeGreaterThan(0);
    expect(puffs / all).toBeGreaterThan(0.1);
    expect(puffs / all).toBeLessThan(0.4);
    expect(lay({ t: 0.9 }, thin(1))).toEqual(lay({ t: 0.9 }));
  });
  it('reads nothing but its item, and lays nothing without the pack or without a size', () => {
    const p = bigDeathSpray(every, on, unit, packedUpToL());
    const a = sink(), b = sink();
    p(item({ t: 0.5 }), a.sink);
    p(item({ t: 0.8, id: 2 }), b.sink);
    p(item({ t: 0.5 }), b.sink);
    expect(b.laid.slice(b.laid.length - a.laid.length)).toEqual(a.laid);
    expect(lay({ t: 0.5 }, on, () => null).length).toBe(0);
    expect(lay({ t: 0.5, size: 0 }).length).toBe(0);
    // the join of index.ts: a painter whatever the register holds; nothing laid while no pack is entered
    const k = sink();
    joined()(item({ t: 0.5 }), k.sink);
    expect(k.laid.length).toBe(0);
    joined(every)(item({ t: 0.5 }), k.sink);
    expect(k.laid.length).toBeGreaterThan(0);
  });
  it('a giant of stone crumbles to grit and never to blood, with blood on (the look its painter hands over)', () => {
    const stone = new Set(['enemy_la1_giant_gargoyle_hound']);
    for (const t of [0, 0.3, 0.6, 0.9]) {
      const k = sink();
      bigDeathSpray(every, on, unit, packedUpToL(), stone)(item({ t, look: 'enemy_la1_giant_gargoyle_hound' }), k.sink);
      expect(k.laid.some((l) => l.frame.startsWith('blood')), `at ${t}`).toBe(false);
      expect(k.laid.some((l) => l.frame === 'grit'), `at ${t}`).toBe(true);
      const boar = sink();
      bigDeathSpray(every, on, unit, packedUpToL(), stone)(item({ t }), boar.sink);
      expect(boar.laid.some((l) => l.frame.startsWith('blood')), `the boar at ${t}`).toBe(true);
    }
  });
});
