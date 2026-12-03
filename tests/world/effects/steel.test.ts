// The Steel effects: what each painter lays, that it reads nothing but its item, and that the player's two
// settings do what the plan says of them.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingFlag, settingNumber } from '../../../src/data/index';
import { ANY, lookFor } from '../../../src/world/index';
import { GUARD, PACK, effects, installEffects, paintedForL, setEffects, settingsAtStart } from '../../../src/world/effects/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { LOOK, PART, guardSpark, hitSpark, shareOf, steelDeath } from '../../../src/world/effects/steel';
import part from '../../../assets-src/fx-steel/part.json';

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
function sink(now = 0): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  return {
    laid,
    sink: {
      now,
      add: () => { throw new Error('an effect lays no stand-in shape'); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); },
    },
  };
}
const every: FrameBook = () => ({ wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'burst', id: 7, x: 3, y: 4, x2: 0, y2: 0, size: paintedForL(), size2: 0, angle: 0, arc: 0, facing: 1, look: 'regular', form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);
const on = (): EffectSettings => ({ blood: true, brightness: 1 });
const off = (): EffectSettings => ({ blood: false, brightness: 1 });
const names = (l: Laid[]): string[] => l.map((x) => x.frame.slice(PART.length + 1));
const SHARES = [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
const GLOW = ['spark-1', 'spark-2', 'spark-3', 'guard-1', 'guard-2', 'embers'];

describe('the pieces of assets-src/fx-steel', () => {
  it('names every frame a painter lays, each made from an original of the tool', () => {
    const frames = new Set(part.frames.map((f) => f.name));
    for (const need of [...GLOW, 'dust-1', 'dust-2', 'shards', 'blood-1', 'blood-2', 'grit']) expect(frames.has(need), need).toBe(true);
    for (const f of part.frames) expect(f.from).toMatch(/^original\/t\d+_[a-z]+\.png$/);
    expect(part.part).toBe(PART);
    expect(part.pack).toBe(PACK);
  });
  it('is sized by the setting the painters read, and by no number typed', () => {
    expect(part.size.setting).toBe('enemy_fodder_body_radius_L');
    expect(paintedForL()).toBe(settingNumber('enemy_fodder_body_radius_L'));
  });
});

describe('the death of a body by Steel', () => {
  const death = (s: () => EffectSettings) => steelDeath(every, s, paintedForL());

  it('with blood on lays the spray and no dark dust; with blood off the dark dust and embers in its place, and no red', () => {
    for (const t of SHARES) {
      const a = sink(), b = sink();
      death(on)(item({ t }), a.sink);
      death(off)(item({ t }), b.sink);
      expect(names(b.laid).some((n) => n.startsWith('blood')), `blood off at ${t}`).toBe(false);
      expect(names(a.laid).includes('grit'), `blood on at ${t}`).toBe(false);
      if (t > 0 && t < 1) {
        expect(names(a.laid).some((n) => n.startsWith('blood')), `blood on at ${t}`).toBe(true);
        expect(names(b.laid).includes('grit'), `blood off at ${t}`).toBe(true);
        // the light is gone before the body's last key ends; the grit stays to the end
        expect(names(b.laid).includes('embers'), `blood off at ${t}`).toBe(t < LOOK.emberGone);
      }
    }
  });

  it('lays the glow added and the matter over, the dust first and the flash last', () => {
    for (const t of SHARES) {
      const s = sink();
      death(on)(item({ t }), s.sink);
      for (const l of s.laid) expect(l.add, `${l.frame} at ${t}`).toBe(GLOW.includes(l.frame.slice(PART.length + 1)));
      const n = names(s.laid);
      if (n.length) expect(n[0]!.startsWith('dust')).toBe(true);
    }
    const first = sink();
    death(on)(item({ t: 0 }), first.sink);
    expect(names(first.laid).at(-1)).toBe('spark-1');
  });

  it('is gone at the end of its life: nothing is left on the ground (no pool)', () => {
    for (const s of [on, off]) {
      const end = sink();
      death(s)(item({ t: 1 }), end.sink);
      expect(end.laid).toEqual([]);
    }
  });

  it('the flash ends early and the spray fades from the share the look names', () => {
    const late = sink();
    death(on)(item({ t: LOOK.flashEnds + 0.01 }), late.sink);
    expect(names(late.laid).includes('spark-1')).toBe(false);
    const a = sink(), b = sink();
    death(on)(item({ t: LOOK.fadeFrom }), a.sink);
    death(on)(item({ t: (1 + LOOK.fadeFrom) / 2 }), b.sink);
    const alphaOf = (l: Laid[]) => l.filter((x) => x.frame.endsWith('blood-2')).map((x) => x.alpha);
    expect(Math.max(...alphaOf(a.laid))).toBe(1);
    expect(Math.max(...alphaOf(b.laid))).toBeCloseTo(0.5, 9);
  });

  it('is larger for a larger body by the same share, and stays about the body', () => {
    const small = sink(), big = sink();
    death(on)(item({ t: 0.2 }), small.sink);
    death(on)(item({ t: 0.2, size: paintedForL() * 2 }), big.sink);
    expect(big.laid.length).toBe(small.laid.length);
    big.laid.forEach((l, i) => {
      expect(Math.abs(l.sx)).toBeCloseTo(Math.abs(small.laid[i]!.sx) * 2, 9);
      expect(l.y - 4).toBeCloseTo((small.laid[i]!.y - 4) * 2, 9);
    });
  });

  it('gives the same picture for the same item whatever the moment of the sink, and another for another body', () => {
    const a = sink(0), b = sink(987654), c = sink(0);
    death(on)(item({ t: 0.4 }), a.sink);
    death(on)(item({ t: 0.4 }), b.sink);
    death(on)(item({ t: 0.4, id: 8 }), c.sink);
    expect(b.laid).toEqual(a.laid);
    expect(c.laid).not.toEqual(a.laid);
  });

  it('dims its glow by the brightness and leaves the matter as it is', () => {
    const full = sink(), half = sink();
    death(off)(item({ t: 0.1 }), full.sink);
    steelDeath(every, () => ({ blood: false, brightness: 0.5 }), paintedForL())(item({ t: 0.1 }), half.sink);
    full.laid.forEach((l, i) => expect(half.laid[i]!.alpha).toBeCloseTo(l.add ? l.alpha * 0.5 : l.alpha, 9));
  });
});

describe('the sparks', () => {
  it('a weapon\'s hit lays warm glow only, added, and fades to nothing', () => {
    for (const t of SHARES) {
      const s = sink();
      hitSpark(every, on, paintedForL())(item({ kind: 'spark', look: '', t }), s.sink);
      for (const l of s.laid) { expect(l.add).toBe(true); expect(['spark-1', 'spark-2', 'embers']).toContain(l.frame.slice(PART.length + 1)); }
      if (t === 1) expect(s.laid).toEqual([]);
    }
  });
  it('a guarded hit lays the cold glint and its ring, and no warm piece', () => {
    for (const t of SHARES) {
      const s = sink();
      guardSpark(every, on, paintedForL())(item({ kind: 'spark', look: GUARD, t }), s.sink);
      for (const l of s.laid) expect(l.frame.slice(PART.length + 1)).toMatch(/^guard-[12]$/);
      if (t > 0 && t < 1) expect(s.laid.length).toBeGreaterThan(0);
    }
  });
  it('stand on the chest of a regular body, above the hit\'s place on the ground', () => {
    const s = sink();
    hitSpark(every, on, paintedForL())(item({ kind: 'spark', look: '', t: 0 }), s.sink);
    expect(s.laid[0]!.y).toBeCloseTo(4 - paintedForL() * LOOK.hitLift, 9);
  });
  it('are dimmed by the brightness', () => {
    const full = sink(), dim = sink();
    hitSpark(every, on, paintedForL())(item({ kind: 'spark', t: 0.3 }), full.sink);
    hitSpark(every, () => ({ blood: true, brightness: 0.25 }), paintedForL())(item({ kind: 'spark', t: 0.3 }), dim.sink);
    full.laid.forEach((l, i) => expect(dim.laid[i]!.alpha).toBeCloseTo(l.alpha * 0.25, 9));
  });
});

describe('the share of an id', () => {
  it('lies in 0 to 1, is the same for the same id, and spreads near ids', () => {
    const seen = new Set<number>();
    let low = 0;
    for (let id = 0; id < 2000; id++) {
      const v = shareOf(id, 1);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      expect(shareOf(id, 1)).toBe(v);
      seen.add(v);
      if (v < 0.5) low++;
    }
    expect(seen.size).toBeGreaterThan(1990);
    expect(low).toBeGreaterThan(900);
    expect(low).toBeLessThan(1100);
  });
});

describe('installEffects', () => {
  it('reads the two settings at the plan\'s start, and takes the player\'s', () => {
    expect(settingsAtStart()).toEqual({ blood: settingFlag('blood_effects'), brightness: settingNumber('vfx_brightness_pct') / 100 });
    setEffects(false, 50);
    expect(effects()).toEqual({ blood: false, brightness: 0.5 });
    setEffects(true, 1000);
    expect(effects().brightness).toBe(1);
    const s = settingsAtStart();
    setEffects(s.blood, s.brightness * 100);
  });
  it('names three lines for the shared pack, twice as once, and none stands while the pack is not entered', () => {
    const lines: string[] = [];
    const reg = { paint: (pack: string, kind: string, look: string, form: string) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: every, ANY };
    expect(installEffects(reg as never)).toBe(3);
    expect(lines).toEqual([`${PACK}|burst|${ANY}|${ANY}`, `${PACK}|spark||${ANY}`, `${PACK}|spark|${GUARD}|${ANY}`]);
    expect(installEffects()).toBe(3);
    expect(installEffects()).toBe(3);
    // under Node no pack is entered: the scene keeps its stand-ins
    expect(lookFor('burst', 'regular', '')).toBeNull();
    expect(lookFor('spark', '', '')).toBeNull();
    expect(lookFor('spark', GUARD, '')).toBeNull();
  });
  it('lays nothing where the pack holds no frame', () => {
    const s = sink();
    steelDeath(() => null, on, paintedForL())(item({ t: 0.2 }), s.sink);
    expect(s.laid).toEqual([]);
  });
});
