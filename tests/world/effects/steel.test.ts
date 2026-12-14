// The Steel effects: what each painter lays, that it reads nothing but its item, and that the player's two
// settings do what the plan says of them.
import { SMITE } from '../../../src/world/effects/smite';
import { describe, expect, it, vi } from 'vitest';
import { FALCON_HELD_FORM, FALCON_LOOK } from '../../../src/world/effects/falcons';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingFlag, settingNumber } from '../../../src/data/index';
import { settingWord } from '../../../src/data/settings';
import { KEEP } from '../../../src/world/floors/look';
import { ANY, lookFor } from '../../../src/world/index';
import { DEATH_AND_HIT_LINES, GUARD, PACK, STONE, deathFacts, dustKept, effects, installEffects, packedUpToL, paintedForL, setEffects, settingsAtStart } from '../../../src/world/effects/index';
import { KEG_KIND, KEG_LOOKS } from '../../../src/world/effects/kegs';
import { CHAIN_KIND, CHAIN_LOOK } from '../../../src/world/effects/haulchain';
import { OUTRIDER_KIND, RIBBON_LOOK, SNAP_LOOK } from '../../../src/world/effects/outrider';
import { DEAD_FUSE_KIND, DEAD_FUSE_LOOKS } from '../../../src/world/effects/deadfuse';
import { GREAT_KIND, GREAT_LOOKS } from '../../../src/world/effects/great';
import { MUSTER_BAND_FORM, MUSTER_BAND_KIND, MUSTER_BAND_LOOK } from '../../../src/world/effects/muster';
import { STRAY_KIND, STRAY_LOOKS } from '../../../src/world/effects/strays';
import { CUTOFF_ARROW_KIND, CUTOFF_ARROW_LOOK } from '../../../src/world/effects/cutoff';
import { HOOF_DUST_LOOK } from '../../../src/world/effects/hoof';
import { RING_LOOKS } from '../../../src/world/effects/rings';
import { DUST_CLOUD_LOOK } from '../../../src/world/effects/cloud';
import { SHUFFLE_DUST_LOOK } from '../../../src/world/effects/ogre';
import { STONE_BOUNCE_LOOK } from '../../../src/world/effects/stones';
import { RALLIED_LOOK, STATUS_KIND, STATUS_LOOKS } from '../../../src/world/effects/status';
import { SWING_KIND } from '../../../src/world/effects/swing';
import { RALLY_LOOK } from '../../../src/world/effects/banner';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { deathBurstTicks } from '../../../src/scenes/level/kinds';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { eliteClipTable, regularClipTable } from '../../../src/world/bodies/plan';
import { LOOK, PART, guardSpark, hitSpark, shareOf, steelDeath } from '../../../src/world/effects/steel';
import part from '../../../assets-src/fx-steel/part.json';

// Every test of this file reads a carried file, the pack's register or the data: its time limit is a named number of its own (the lead's
// rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 ms for a test that reads a pack or a carried file; none stands on vitest's own).
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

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
/** The first body ids whose death carries the flash and whose does not (LOOK.flashShare, by the id). */
const LIT = Array.from({ length: 64 }, (_, i) => i + 1).find((id) => shareOf(id, 5) < LOOK.flashShare)!;
const DARK = Array.from({ length: 64 }, (_, i) => i + 1).find((id) => shareOf(id, 5) >= LOOK.flashShare)!;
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
    death(on)(item({ t: 0, id: LIT }), first.sink);
    expect(names(first.laid).at(-1)).toBe('spark-1');
  });

  it('is gone at the end of its life: nothing is left on the ground (no pool)', () => {
    for (const s of [on, off]) {
      const end = sink();
      death(s)(item({ t: 1 }), end.sink);
      expect(end.laid).toEqual([]);
    }
  });

  it('where the scene shows the burst LONGER than the death (the plan\'s Steel fade, `steel_blood_fade_s`, game-plan/ENEMIES-behaviours.md l.63: src/scenes/level/kinds.ts, deathBurstTicks): the dust, the splinters, the flash and the embers are over by the death\'s end, tick for tick as when the burst lived the death alone; the spray flies and parts by the death and fades over the WHOLE life, to nothing at its end (no pool)', () => {
    const shortest = Math.min(ticksOf(regularClipTable().deathS), ticksOf(eliteClipTable().deathS));
    const life = deathBurstTicks();
    expect(life).toBe(ticksOf(settingNumber('steel_blood_fade_s')));
    expect(life).toBeGreaterThan(shortest);
    const share = deathFacts().clipShare;
    expect(share).toBeCloseTo(shortest / life, 12);
    const SPRAY = ['blood-1', 'blood-2', 'grit'];
    /** The pieces whose strength the longer life changes: the spray's fading piece, with blood and without. */
    const FADES = ['blood-2', 'grit'];
    const SEEN = 1e-9;
    const pieceOf = (x: Laid): string => x.frame.slice(PART.length + 1);
    let cases = 0;
    for (const s of [on, off]) for (const form of ['regular', 'elite', 'giant']) for (const id of [LIT, DARK]) {
      const turned = steelDeath(every, s, paintedForL(), deathFacts()), was = steelDeath(every, s, paintedForL(), { ...deathFacts(), clipShare: 1 });
      const fading: number[] = [];
      for (let n = 0; n <= life; n++) {
        const got = sink(); turned(item({ id, form, t: n / life }), got.sink);
        const shown = got.laid.filter((x) => x.alpha > SEEN);
        const strength = Math.max(0, ...shown.filter((x) => FADES.includes(pieceOf(x))).map((x) => x.alpha));
        fading.push(strength);
        if (n >= shortest) { expect(shown.filter((x) => !SPRAY.includes(pieceOf(x))).map(pieceOf), `${form} ${id} tick ${n}`).toEqual([]); continue; }
        const want = sink(); was(item({ id, form, t: n / shortest }), want.sink);
        const before = want.laid.filter((x) => x.alpha > SEEN || FADES.includes(pieceOf(x)));
        const now = got.laid.filter((x) => x.alpha > SEEN || FADES.includes(pieceOf(x)));
        expect(now.map(pieceOf), `${form} ${id} tick ${n}`).toEqual(before.map(pieceOf));
        now.forEach((x, k) => {
          const w = before[k]!;
          // Since Dec 10, 2026 the spray FALLS once it has flown apart, by the burst's whole life and not by the death
          // (tests/world/effects/spray-fall.test.ts holds its height): the height of the spray's pieces is not read
          // here; every other piece stands tick for tick where it stood, and the spray's place across, size and turn too.
          for (const key of ['x', 'y', 'sx', 'sy', 'rot'] as const) {
            if (key === 'y' && SPRAY.includes(pieceOf(x))) continue;
            expect(x[key], `${form} ${id} tick ${n} ${pieceOf(x)} ${key}`).toBeCloseTo(w[key], 9);
          }
          expect(x.add).toBe(w.add);
          if (FADES.includes(pieceOf(x))) expect(x.alpha, `${form} ${id} tick ${n} ${pieceOf(x)}`).toBeGreaterThanOrEqual(w.alpha - SEEN);
          else expect(x.alpha, `${form} ${id} tick ${n} ${pieceOf(x)}`).toBeCloseTo(w.alpha, 9);
        });
        cases++;
      }
      const end = sink(); turned(item({ id, form, t: 1 }), end.sink);
      expect(end.laid).toEqual([]);
      // a giant's, a lord's and a part's death lays no spray here (theirs comes at the end of their own death)
      if (form === 'giant') { expect(Math.max(...fading)).toBe(0); continue; }
      // the spray is still seen at the death's end and on the last tick before the life's end, and from the death's end on it only thins
      expect(fading[shortest]!, `${form} ${id}`).toBeGreaterThan(0);
      expect(fading[life - 1]!, `${form} ${id}`).toBeGreaterThan(0);
      for (let n = shortest + 1; n <= life; n++) expect(fading[n]!, `${form} ${id} tick ${n}`).toBeLessThan(fading[n - 1]!);
      expect(fading[life]).toBe(0);
    }
    expect(cases).toBeGreaterThan(0);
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

describe('what a death reads of its item (kit/REQUESTS.md R15, R16)', () => {
  // the shares of this block are shares of the DEATH (clipShare 1: the burst lives the death alone); what the longer life the scene
  // shows since Dec 7, 2026 does to them is held in the block above, tick for tick
  const death = steelDeath(every, on, paintedForL(), { ...deathFacts(), clipShare: 1 });
  const TURN = Math.PI * 2;
  /** The spray thrown the blow's way: the last piece of blood laid (whole at first, flown apart after). */
  const main = (l: Laid[]): Laid => l.filter((x) => /blood-[12]$/.test(x.frame)).at(-1)!;

  it('throws the spray to the side the blow went, and what flies off the body the blow\'s way', () => {
    const right = sink(), left = sink(), still = sink();
    death(item({ t: 0.5, angle: 0, id: LIT }), right.sink);
    death(item({ t: 0.5, angle: Math.PI, id: LIT }), left.sink);
    death(item({ t: 0, angle: 0, id: LIT }), still.sink);
    expect(main(right.laid).sx).toBeGreaterThan(0);
    expect(main(left.laid).sx).toBeLessThan(0);
    const at = (l: Laid[], piece: string): Laid => l.find((x) => x.frame.endsWith(piece))!;
    for (const piece of ['shards', 'spark-3']) {
      expect(at(right.laid, piece).x, piece).toBeGreaterThan(3);
      expect(at(left.laid, piece).x, piece).toBeLessThan(3);
      expect(at(right.laid, piece).x - 3, piece).toBeCloseTo(3 - at(left.laid, piece).x, 9);
    }
    // nothing is thrown at the tick of the blow, and the dust stays at the feet
    expect(at(still.laid, 'shards').x).toBe(3);
    expect(at(right.laid, 'dust-2').x).toBe(3);
    // no farther than the look says, in radii of the body
    expect(at(right.laid, 'spark-3').x - 3).toBeLessThanOrEqual(paintedForL() * LOOK.throwBy);
  });

  it('lights a share of the regular deaths by the body\'s id, an elite\'s and a big body\'s always, and never lays two sets of embers', () => {
    const light = (over: Partial<WorldItem>): string[] => { const s = sink(); death(item({ t: 0.1, ...over }), s.sink); return s.laid.map((l) => l.frame.slice(PART.length + 1)).filter((n) => n.startsWith('spark')); };
    expect(light({ id: LIT })).toEqual(['spark-1', 'spark-3']);
    expect(light({ id: DARK })).toEqual([]);
    // the spray, the splinters and the dust are on every death
    const dark = sink();
    death(item({ t: 0.1, id: DARK }), dark.sink);
    for (const piece of ['dust-1', 'shards', 'blood-1']) expect(dark.laid.some((l) => l.frame.endsWith(piece)), piece).toBe(true);
    // about the look's share of many ids, the same ids every time
    const ids = Array.from({ length: 400 }, (_, i) => i + 1);
    const lit = ids.filter((id) => light({ id }).length > 0);
    expect(lit.length / ids.length).toBeGreaterThan(LOOK.flashShare - 0.1);
    expect(lit.length / ids.length).toBeLessThan(LOOK.flashShare + 0.1);
    expect(ids.filter((id) => light({ id }).length > 0)).toEqual(lit);
    for (const form of ['elite', 'namedElite', 'giant']) expect(light({ id: DARK, form }), form).toContain('spark-1');
    // a body of stone: grit and its embers in the spray's place; where the flash is laid, its own embers are not laid over them
    const stone = [...deathFacts().dry!][0]!;
    for (const id of [LIT, DARK]) {
      const s = sink();
      death(item({ t: 0.5, id, look: stone }), s.sink);
      const n = s.laid.map((l) => l.frame.slice(PART.length + 1));
      expect(n.filter((x) => x === 'embers' || x === 'spark-3'), String(id)).toEqual(['embers']);
    }
  });

  it('stands the spray up for a blow up the screen and lays it flat for a blow down it', () => {
    const up = sink(), flat = sink(), down = sink();
    death(item({ t: 0.2, angle: -TURN / 8 }), up.sink);
    death(item({ t: 0.2, angle: 0 }), flat.sink);
    death(item({ t: 0.2, angle: TURN / 8 }), down.sink);
    // the piece is not mirrored (the blow goes right): turned against the clock is more upright
    expect(main(up.laid).rot).toBeLessThan(main(flat.laid).rot);
    expect(main(flat.laid).rot).toBeLessThan(main(down.laid).rot);
    expect(main(flat.laid).rot - main(up.laid).rot).toBeCloseTo(Math.sin(TURN / 8) * LOOK.blowLean * TURN, 9);
  });

  it('takes the side from the body\'s id where the blow names none', () => {
    const sides = new Set<boolean>();
    for (let id = 1; id <= 12; id++) {
      const s = sink();
      death(item({ t: 0.2, id, angle: Math.PI / 2 }), s.sink);
      sides.add(main(s.laid).sx > 0);
      const none = sink();
      death(item({ t: 0.2, id, angle: Number.NaN }), none.sink);
      expect(none.laid.every((l) => Number.isFinite(l.x) && Number.isFinite(l.y) && Number.isFinite(l.rot))).toBe(true);
    }
    expect(sides.size).toBe(2);
  });

  it('a body of stone throws grit and never blood, with blood on', () => {
    for (const look of STONE) {
      for (const t of SHARES) {
        const s = sink();
        death(item({ t, look }), s.sink);
        expect(names(s.laid).some((n) => n.startsWith('blood')), `${look} at ${t}`).toBe(false);
        if (t > 0 && t < 1) expect(names(s.laid).includes('grit'), `${look} at ${t}`).toBe(true);
      }
    }
    const boar = sink();
    death(item({ t: 0.2, look: 'enemy_la1_boar_raider' }), boar.sink);
    expect(names(boar.laid).some((n) => n.startsWith('blood'))).toBe(true);
  });

  it('an elite\'s death is larger by its radius and lays no second spray towards the knight', () => {
    const regular = sink(), elite = sink();
    const big = settingNumber('enemy_elite_body_radius_L');
    death(item({ t: 0.1, form: 'regular' }), regular.sink);
    for (const form of ['elite', 'namedElite']) {
      const s = sink();
      death(item({ t: 0.1, form, size: big }), s.sink);
      expect(names(s.laid).filter((n) => n === 'blood-1').length, form).toBe(1);
      expect(main(s.laid).sx, form).toBeGreaterThan(0);
    }
    death(item({ t: 0.1, form: 'elite', size: big }), elite.sink);
    expect(names(regular.laid).filter((n) => n === 'blood-1').length).toBe(2);
    expect(Math.abs(main(elite.laid).sx)).toBeCloseTo(Math.abs(main(regular.laid).sx) * (big / paintedForL()), 9);
  });

  it('a giant\'s, a lord\'s and a part\'s lays the blow alone, no piece larger than the pack holds pixels for', () => {
    const giant = settingNumber('enemy_giant_body_radius_L');
    const elite = sink();
    death(item({ t: 0.1, form: 'elite', size: packedUpToL() }), elite.sink);
    const flashOf = (l: Laid[]): number => Math.abs(l.find((x) => x.frame.endsWith('spark-1'))!.sx);
    for (const form of ['giant', 'boss', 'part']) {
      for (const t of SHARES) {
        const s = sink();
        death(item({ t, form, size: giant }), s.sink);
        expect(names(s.laid).some((n) => n.startsWith('blood') || n === 'grit'), `${form} at ${t}`).toBe(false);
      }
      const s = sink();
      death(item({ t: 0.1, form, size: giant }), s.sink);
      expect(names(s.laid)).toEqual(expect.arrayContaining(['dust-1', 'shards', 'spark-1']));
      expect(giant).toBeGreaterThan(packedUpToL());
      expect(flashOf(s.laid), form).toBeCloseTo(flashOf(elite.laid), 9);
    }
  });

  it('a hit\'s embers fly the blow\'s way and its heart stays on the chest', () => {
    const a = sink(), b = sink();
    hitSpark(every, on, paintedForL())(item({ kind: 'spark', look: '', t: 0.5, angle: 0 }), a.sink);
    hitSpark(every, on, paintedForL())(item({ kind: 'spark', look: '', t: 0.5, angle: Math.PI / 2 }), b.sink);
    expect(a.laid[0]!.x).toBe(3);
    expect(b.laid[0]!.x).toBe(3);
    expect(a.laid[1]!.x).toBeGreaterThan(3);
    expect(b.laid[1]!.y).toBeGreaterThan(a.laid[1]!.y);
  });
});

describe('the player\'s two settings on the sink (kit/REQUESTS.md R14)', () => {
  it('reads each from the sink for itself, and what was said last where the sink says nothing', () => {
    const start = settingsAtStart();
    expect(effects({})).toEqual(start);
    expect(effects({ blood: !start.blood })).toEqual({ ...start, blood: !start.blood });
    expect(effects({ brightnessPct: 50 })).toEqual({ ...start, brightness: 0.5 });
    expect(effects({ blood: false, brightnessPct: 1000 })).toEqual({ ...start, blood: false, brightness: 1 });
    expect(effects({ brightnessPct: -5 }).brightness).toBe(0);
    setEffects(false, 25);
    expect(effects({})).toEqual({ ...start, blood: false, brightness: 0.25 });
    expect(effects({ blood: true })).toEqual({ ...start, blood: true, brightness: 0.25 });
    setEffects(start.blood, start.brightness * 100);
    expect(effects()).toEqual(start);
  });

  it('the word of the graphics quality thins the dust and the loose embers only, the same bodies every time (GAME-PLAN-settings.md l.41)', () => {
    // the shares are the floors' own for the ground's decals: one word thins both alike
    for (const word of Object.keys(KEEP)) expect(dustKept(word), word).toBe(KEEP[word]);
    expect(dustKept('a word nobody knows')).toBe(1);
    expect(dustKept(settingWord('graphics_quality'))).toBe(1);
    expect(effects({ quality: 'low' }).dust).toBe(KEEP.low);
    expect(effects({ quality: 'low' }).blood).toBe(settingsAtStart().blood);
    const ids = Array.from({ length: 400 }, (_, i) => i + 1);
    const death = steelDeath(every, effects, paintedForL(), deathFacts());
    const hit = hitSpark(every, effects, paintedForL());
    const laid = (paint: typeof death, id: number, quality: string, t: number): string[] => {
      const s = sink();
      (s.sink as { quality?: string }).quality = quality;
      paint(item({ id, t, look: 'regular' }), s.sink);
      return names(s.laid);
    };
    const signal = (n: string[]): string[] => n.filter((x) => !x.startsWith('dust') && x !== 'spark-3' && x !== 'embers');
    let before = ids.length + 1;
    for (const word of ['high', 'medium', 'low']) {
      const dusty = ids.filter((id) => laid(death, id, word, 0.5).some((x) => x.startsWith('dust')));
      expect(dusty.length / ids.length, word).toBeGreaterThan(KEEP[word]! - 0.1);
      expect(dusty.length / ids.length, word).toBeLessThanOrEqual(1);
      expect(dusty.length, word).toBeLessThanOrEqual(before);
      before = dusty.length;
      expect(ids.filter((id) => laid(death, id, word, 0.5).some((x) => x.startsWith('dust')))).toEqual(dusty);
      for (const id of ids.slice(0, 40)) {
        // what a blow is read by stands at every word: the spray, the splinters, the flash's heart, the hit's heart
        for (const t of [0.05, 0.5]) expect(signal(laid(death, id, word, t)), `${word} ${id} ${t}`).toEqual(signal(laid(death, id, 'high', t)));
        expect(signal(laid(hit, id, word, 0.3)), `${word} ${id}`).toEqual(signal(laid(hit, id, 'high', 0.3)));
        // a lower word only takes away: nothing is laid at low that is not laid at high
        expect(laid(death, id, word, 0.5).length).toBeLessThanOrEqual(laid(death, id, 'high', 0.5).length);
      }
    }
    expect(ids.every((id) => laid(death, id, 'high', 0.5).some((x) => x.startsWith('dust')))).toBe(true);
    const embers = (word: string): number => ids.filter((id) => laid(hit, id, word, 0.5).includes('embers')).length;
    expect(embers('high')).toBe(ids.length);
    expect(embers('low')).toBeLessThan(embers('medium'));
    expect(embers('medium')).toBeLessThan(embers('high'));
  });

  it('a painter lays what its own sink says: one picture with blood, the next without', () => {
    const death = steelDeath(every, effects, paintedForL(), deathFacts());
    const a = sink(), b = sink(), c = sink();
    death(item({ t: 0.2 }), { ...a.sink, blood: true, brightnessPct: 100 });
    death(item({ t: 0.2 }), { ...b.sink, blood: false, brightnessPct: 100 });
    death(item({ t: 0.2 }), { ...c.sink, blood: false, brightnessPct: 50 });
    expect(names(a.laid).some((n) => n.startsWith('blood'))).toBe(true);
    expect(names(b.laid).some((n) => n.startsWith('blood'))).toBe(false);
    expect(names(b.laid).includes('grit')).toBe(true);
    b.laid.forEach((l, i) => expect(c.laid[i]!.alpha).toBeCloseTo(l.add ? l.alpha * 0.5 : l.alpha, 9));
    const spark = sink(), dim = sink();
    hitSpark(every, effects, paintedForL())(item({ kind: 'spark', t: 0.3 }), { ...spark.sink, brightnessPct: 100 });
    hitSpark(every, effects, paintedForL())(item({ kind: 'spark', t: 0.3 }), { ...dim.sink, brightnessPct: 25 });
    spark.laid.forEach((l, i) => expect(dim.laid[i]!.alpha).toBeCloseTo(l.alpha * 0.25, 9));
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
    expect(settingsAtStart()).toEqual({ blood: settingFlag('blood_effects'), brightness: settingNumber('vfx_brightness_pct') / 100, dust: dustKept(settingWord('graphics_quality')) });
    setEffects(false, 50);
    expect(effects()).toEqual({ blood: false, brightness: 0.5, dust: settingsAtStart().dust });
    setEffects(true, 1000);
    expect(effects().brightness).toBe(1);
    const s = settingsAtStart();
    setEffects(s.blood, s.brightness * 100);
  });
  it('names its lines for the shared pack, a death, a hit and a blocked hit first, twice as once, and none stands while the pack is not entered', () => {
    const lines: string[] = [];
    const reg = { paint: (pack: string, kind: string, look: string, form: string) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: every, ANY };
    const n = installEffects(reg as never);
    expect(lines.slice(0, DEATH_AND_HIT_LINES)).toEqual([`${PACK}|burst|${ANY}|${ANY}`, `${PACK}|spark||${ANY}`, `${PACK}|spark|${GUARD}|${ANY}`, `${PACK}|spark|${SMITE}|${ANY}`]);
    // then the weapons' lines on the kind `shape` (weapons.test.ts)
    expect(n).toBe(lines.length);
    // RESTATED Dec 6, 2026 for the Rune Stones' bounce (stone-bounce.test.ts): one line more on the kind `ring` after the field's small lights
    // RESTATED Dec 7, 2026 for the Ogre's shuffle dust (shuffle-dust.test.ts): one line more on the kind `ring` after the bounce's
    // RESTATED Dec 13, 2026 for the Deathshead's dust cloud (dust-cloud.test.ts; the keeper's row O3531): one line more on the kind `ring` after the shuffle dust's
    const rings = [...RING_LOOKS.map((look) => `${PACK}|ring|${look}|${ANY}`), `${PACK}|ring|${STONE_BOUNCE_LOOK}|${ANY}`, `${PACK}|ring|${SHUFFLE_DUST_LOOK}|${ANY}`, `${PACK}|ring|${DUST_CLOUD_LOOK}|${ANY}`];
    // the marks of a body, then the one line of a regular's swing (status.test.ts, swing.test.ts)
    const marks = STATUS_LOOKS.map((look) => `${PACK}|${STATUS_KIND}|${look}|${ANY}`);
    const swing = `${PACK}|${SWING_KIND}|${ANY}|${ANY}`;
    // and after the swing the one line of the War Banner's outline (banner.test.ts), the last of all
    const outline = `${PACK}|warning|${RALLY_LOOK}|${ANY}`;
    // and after it the one line of the pennant of a body the Rally stands on (pennant.test.ts), the last of all
    const pennant = `${PACK}|${STATUS_KIND}|${RALLIED_LOOK}|${ANY}`;
    // and after it the one line of an enemy's shot in flight (shots.test.ts), the last of all
    const shot = `${PACK}|shot|${ANY}|${ANY}`;
    // and between the lights and the marks the Powder-Badger's four kegs on the kind `burst`, a line a look (kegs.test.ts)
    // then the two stray looks on the same kind (strays.test.ts); they are counted with the kegs here: one run of lines on `burst`
    // and between the kegs and the strays the Dead Fuse's two looks on the same kind (deadfuse.test.ts)
    // RESTATED Dec 7, 2026 for the Badger's hoof-dust (hoof-dust.test.ts; the lead's order of 11:53 AM MT): one line on the kind `ring` after his kegs' four, counted with this run
    // RESTATED Dec 10, 2026 for the chain of the censer hauled back (haulchain.test.ts; the keeper's row O2857): one line on the kind `burst` straight after the kegs' four, counted with this run
    // RESTATED Dec 11, 2026 for the Hart's pale arrow (cutoff.test.ts; kit/REQUESTS.md R45): one line on the kind `burst` straight after the strays' two, counted with this run
    // RESTATED Dec 11, 2026 for the Outrider's ribbon and its snap (outrider.test.ts; the keeper's row O3222; the folder owner's yes of 7:20 PM MT): two lines on the kind `burst` straight after the chain's, counted with this run
    const kegs = [...KEG_LOOKS.map((look) => `${PACK}|${KEG_KIND}|${look}|${ANY}`), `${PACK}|${CHAIN_KIND}|${CHAIN_LOOK}|${ANY}`, `${PACK}|${OUTRIDER_KIND}|${RIBBON_LOOK}|${ANY}`, `${PACK}|${OUTRIDER_KIND}|${SNAP_LOOK}|${ANY}`, `${PACK}|ring|${HOOF_DUST_LOOK}|${ANY}`, ...DEAD_FUSE_LOOKS.map((look) => `${PACK}|${DEAD_FUSE_KIND}|${look}|${ANY}`), ...STRAY_LOOKS.map((look) => `${PACK}|${STRAY_KIND}|${look}|${ANY}`), `${PACK}|${CUTOFF_ARROW_KIND}|${CUTOFF_ARROW_LOOK}|${ANY}`, ...GREAT_LOOKS.map((look) => `${PACK}|${GREAT_KIND}|${look}|${ANY}`),
      // RESTATED Dec 6, 2026 for the Muster Line's pale band (muster.test.ts; the lead's ruling of 4:51 PM MT): one line more at the end of the run on `burst`, in the form `live` alone
      `${PACK}|${MUSTER_BAND_KIND}|${MUSTER_BAND_LOOK}|${MUSTER_BAND_FORM}`];
    const tail = rings.length + kegs.length + marks.length + 1 + 1 + 1 + 1;
    const weapons = lines.slice(DEATH_AND_HIT_LINES, -1 - tail);
    expect(weapons.length).toBeGreaterThan(0);
    // every weapon's line in every form; and, RESTATED Dec 9, 2026 for the Storm Falcons (the lead's ruling of 9:05 AM MT, row O2275: they have left the list of looks that wait),
    // one line more for a form that has a painter of its own, laid straight after its look's: the Eagles' (falcons.test.ts)
    expect(weapons.every((l) => l.startsWith(`${PACK}|shape|`))).toBe(true);
    const own = weapons.filter((l) => !l.endsWith(`|${ANY}`));
    expect(own).toEqual([`${PACK}|shape|${FALCON_LOOK}|${FALCON_HELD_FORM}`]);
    expect(weapons[weapons.indexOf(own[0]!) - 1]).toBe(`${PACK}|shape|${FALCON_LOOK}|${ANY}`);
    // and the scene's line from the knight to a hit, which stood for the weapons, is laid no more
    expect(lines.at(-1 - tail)).toBe(`${PACK}|trace|${ANY}|${ANY}`);
    // then the field's small lights, the marks of a body, the swing, the Banner's outline, its pennant, and last the shot
    expect(lines.slice(-tail, -kegs.length - marks.length - 4)).toEqual(rings);
    expect(lines.slice(-kegs.length - marks.length - 4, -marks.length - 4)).toEqual(kegs);
    expect(lines.slice(-marks.length - 4, -4)).toEqual(marks);
    expect(lines.at(-4)).toBe(swing);
    expect(lines.at(-3)).toBe(outline);
    expect(lines.at(-2)).toBe(pennant);
    expect(lines.at(-1)).toBe(shot);
    expect(installEffects()).toBe(n);
    expect(installEffects()).toBe(n);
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
