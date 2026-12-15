// THE SPRAY OF A DEATH FALLS: it does not hang in the air once the body under it is gone.
// The fault (my own sheet of Dec 7, 2026, "a death's burst tick by tick", fault 1, MOTION THAT FLOATS: "from tick 18
// to tick 29 the specks of the spray stand where they stopped at the death's end and only thin ... they read as
// crumbs hung in the air, not as drops still flying"; my leaves of Dec 10, the Giant Boar Raider's death in the
// game: "once the body has faded the spurts stand alone in the air over bare grass and read as two dark tufts, a
// swarm of flies, dry thorn twigs, not as blood"; the lead, Dec 10, 9:50 AM MT: "the spurts that hang in the air
// after the body has faded and read as tufts or flies are the first to cure").
// The plan: game-plan/ENEMIES-behaviours.md l.63 (Steel: "a small dark spray in the hit direction, under hoof
// height ... `steel_blood_fade_s` 0.50 s; no pools, stains or limbs"); the Boar's card, game-plan/boss-cards/
// LA1-borderland-keep.md l.27 ("it crumbles into a short dark-red spray and dust that fades").
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { deathFacts, packedUpToL, paintedForL } from '../../../src/world/effects/index';
import { deathBurstTicks } from '../../../src/scenes/level/kinds';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { BIG, LOOK, PART, bigDeathSpray, steelDeath } from '../../../src/world/effects/steel';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number };
function run(paint: (item: WorldItem, sink: WorldSink) => void, it0: WorldItem): Laid[] {
  const laid: Laid[] = [];
  paint(it0, {
    now: 0,
    add: () => { throw new Error('an effect lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, _tint, alpha) => { laid.push({ frame: frame.slice(PART.length + 1), x, y, sx, sy, rot, alpha }); },
  });
  return laid;
}
const every: FrameBook = () => ({ wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const unit = paintedForL();
const on = (): EffectSettings => ({ blood: true, brightness: 1 });
const off = (): EffectSettings => ({ blood: false, brightness: 1 });
const AT = { x: 3, y: 4 };
const burst = (over: Partial<WorldItem>): WorldItem => ({ kind: 'burst', id: 7, ...AT, x2: 0, y2: 0, size: unit, size2: 0, angle: 0, arc: 0, facing: 1, look: 'regular', form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);
const giant = (over: Partial<WorldItem>): WorldItem => ({ kind: 'enemy', id: 31, ...AT, x2: 0, y2: 0, size: unit * 3, size2: 0, angle: 0, arc: 0, facing: 1, look: 'enemy_la1_giant_boar_raider', form: 'giant', t: 0, value: 0, flags: 0, ...over } as WorldItem);

// The measures of this file's own clauses (no number of the game): the ways of a blow tried (to the right, down
// the screen, to the left, up the screen, none), the bodies' ids tried, the steps a big spray's life is read at,
// and how near the end "the end" is read (a share of the life; at the end itself nothing is laid).
const QUARTER = Math.PI / 2;
const WAYS = [0, QUARTER, 2 * QUARTER, -QUARTER, Number.NaN];
const IDS = [1, 2, 7, 500, 99999];
const STEPS = 60;
const NEAR_END = 1e-6;
/** The pieces of a spray once it has flown apart: the drops, or the grit with blood off. */
const LOOSE = new Set(['blood-2', 'grit']);
const WHOLE = 'blood-1';

describe('a regular death\'s spray falls', () => {
  const life = deathBurstTicks();
  const share = deathFacts().clipShare ?? 1;
  const death = Math.round(life * share);
  for (const [word, set] of [['blood on', on], ['blood off', off]] as const) {
    const paint = steelDeath(every, set, unit, deathFacts());
    const loose = (over: Partial<WorldItem>): Laid[] => run(paint, burst(over)).filter((p) => LOOSE.has(p.frame));

    it(`${word}: the burst outlives the death (the plan's Steel fade), so there are ticks at which the body is gone and the spray is not`, () => {
      expect(life).toBeGreaterThan(death);
      expect(death).toBeGreaterThan(0);
      for (let k = death; k < life; k++) expect(loose({ t: k / life }).length, `tick ${k} of ${life}`).toBeGreaterThan(0);
    });

    // TURNED Dec 12, 2026 (row O2814). Until then: "from the death's end to the end of the burst's life the spray stands
    // lower on EVERY tick" (ticks 19 to 29 of 30). The spray now LANDS at the death's end, so the fall is read where it
    // is: on every tick from the first after it has flown apart to the death's end; what it does from the death's end
    // on (it has landed at the feet, level and flat; it lies still and thins) is held by spray-lands.test.ts.
    it(`${word}: from the first tick after it has flown apart to the death's end the spray stands lower on EVERY tick, the blow's throw apart: it falls, it does not hang`, () => {
      /** The last tick at which the spray is whole or only parting (LOOK.sprayParts of the death). */
      const parted = Math.floor(life * share * LOOK.sprayParts);
      expect(parted).toBeGreaterThan(0);
      expect(parted + 1).toBeLessThan(death);
      /** What the blow's throw alone has carried the larger spray's foot up or down the screen at this tick (LOOK.sprayThrow, fast at first). */
      const carried = (k: number, angle: number): number => {
        const t = Math.min(1, k / life / share);
        return (Number.isFinite(angle) ? Math.sin(angle) : 0) * unit * LOOK.sprayThrow * (1 - (1 - t) * (1 - t));
      };
      for (const form of ['', 'elite']) for (const angle of WAYS) for (const id of IDS) {
        let was = loose({ t: parted / life, angle, id, form });
        expect(was.length).toBeGreaterThan(0);
        for (let k = parted + 1; k <= death; k++) {
          const now = loose({ t: k / life, angle, id, form });
          expect(now.length).toBe(was.length);
          now.forEach((p, i) => {
            // the larger spray is laid last and it alone is thrown
            const own = i === now.length - 1 ? 1 : 0;
            expect(p.y - own * carried(k, angle), `tick ${k} of ${life}, way ${angle}, id ${id}, form "${form}", piece ${i}`).toBeGreaterThan(was[i]!.y - own * carried(k - 1, angle));
          });
          was = now;
        }
      }
    });

    it(`${word}: by the end of the life its foot has come down from the chest to the body's place on the ground, or lower`, () => {
      for (const form of ['', 'elite']) for (const angle of WAYS) for (const id of IDS) {
        const end = loose({ t: 1 - NEAR_END, angle, id, form });
        expect(end.length).toBeGreaterThan(0);
        // a blow up the screen carries the foot up the screen by LOOK.sprayThrow of the radius: the fall is more than that
        for (const p of end) expect(p.y, `way ${angle}, id ${id}, form "${form}"`).toBeGreaterThanOrEqual(AT.y);
      }
    });

    it(`${word}: it falls straight down: the fall moves no piece across the screen, and neither turns nor grows it`, () => {
      for (const angle of WAYS) for (const id of IDS) {
        const at = loose({ t: death / life, angle, id });
        for (let k = death + 1; k < life; k++) {
          loose({ t: k / life, angle, id }).forEach((p, i) => {
            expect(p.x).toBe(at[i]!.x);
            expect(p.rot).toBe(at[i]!.rot);
            expect([p.sx, p.sy]).toEqual([at[i]!.sx, at[i]!.sy]);
          });
        }
      }
    });
  }

  it('the WHOLE spray stands at the chest as approved (FX4-3 moment 1) and does not fall: the fall begins when it has flown apart', () => {
    const paint = steelDeath(every, on, unit, deathFacts());
    for (const angle of WAYS) for (const id of IDS) {
      const uy = Number.isFinite(angle) ? Math.sin(angle) : 0;
      // until LOOK.sprayParts of the death every piece of the spray, whole or loose, stands where the blow's throw
      // alone has carried its foot: the chest, LOOK.sprayLift of the radius over the body's place
      for (let k = 0; k <= Math.floor(life * share * LOOK.sprayParts); k++) {
        const t = k / life / share;
        const fly = 1 - (1 - t) * (1 - t);
        const laid = run(paint, burst({ t: k / life, angle, id })).filter((p) => p.frame === WHOLE || LOOSE.has(p.frame));
        expect(laid.length).toBeGreaterThan(0);
        const first = laid[laid.length - 1]!;
        expect(first.y, `tick ${k}, way ${angle}`).toBeCloseTo(AT.y - unit * LOOK.sprayLift + uy * unit * LOOK.sprayThrow * fly, 12);
      }
    }
  });
});

describe('the spurts of a big body\'s death fall', () => {
  const paint = bigDeathSpray(every, on, unit, packedUpToL());
  const dry = bigDeathSpray(every, off, unit, packedUpToL());
  /** The spurts laid at this share of the spray's life, by the place across the body each rises at (no two rise at one place). */
  const spurts = (p: typeof paint, t: number, over: Partial<WorldItem> = {}): Map<number, Laid> => {
    const m = new Map<number, Laid>();
    for (const l of run(p, giant({ t, ...over }))) if (LOOSE.has(l.frame) && l.alpha > 0) m.set(l.x, l);
    return m;
  };

  it('a spurt stands where it rose until it has flown apart, and from then on lower at EVERY step to the end of the spray: none hangs over the wreck as it pales', () => {
    for (const p of [paint, dry]) for (const facing of [1, -1] as const) for (const id of IDS) {
      const size = giant({}).size;
      const rose = new Map<number, number>();
      let was = new Map<number, Laid>();
      let fell = 0;
      for (let i = 1; i < STEPS; i++) {
        const now = spurts(p, i / STEPS, { id, facing });
        for (const [x, l] of now) {
          if (!rose.has(x)) {
            rose.set(x, l.y);
            // it rises within the body (BIG.lift), as before
            expect(AT.y - l.y).toBeGreaterThanOrEqual(size * BIG.lift[0] - 1e-9);
            expect(AT.y - l.y).toBeLessThanOrEqual(size * BIG.lift[1] + 1e-9);
          }
          const before = was.get(x);
          if (before === undefined) continue;
          expect(l.y, `step ${i} of ${STEPS}, id ${id}`).toBeGreaterThanOrEqual(before.y);
          if (l.y > before.y) fell++;
          // once it falls it does not stop
          if (before.y > rose.get(x)!) expect(l.y, `step ${i} of ${STEPS}, id ${id}: a spurt that fell stands still`).toBeGreaterThan(before.y);
        }
        was = now;
      }
      expect(fell, `id ${id}`).toBeGreaterThan(0);
    }
  });

  it('by the end of the spray every spurt has come down to the foot of the body, where its dust lies (BIG.puffDrop of the radius under the place)', () => {
    for (const p of [paint, dry]) for (const id of IDS) {
      const size = giant({}).size;
      const end = spurts(p, 1 - NEAR_END, { id });
      expect(end.size).toBeGreaterThan(1);
      for (const l of end.values()) expect(l.y, `id ${id}`).toBeCloseTo(AT.y + size * BIG.puffDrop, 4);
    }
  });

  it('no spurt is stronger than the first to rise, at any step: the late ones thin with the whole spray, none stands at full strength over a wreck that is nearly gone', () => {
    // the strength of a spurt: its pieces' together (blood on, the whole one gives way to the parted one)
    const strengths = (p: typeof paint, t: number, id: number): Map<number, number> => {
      const m = new Map<number, number>();
      for (const l of run(p, giant({ t, id }))) if (l.frame === WHOLE || LOOSE.has(l.frame)) m.set(l.x, (m.get(l.x) ?? 0) + l.alpha);
      return m;
    };
    for (const p of [paint, dry]) for (const id of IDS) {
      const first = [...strengths(p, 1 / STEPS, id).keys()];
      expect(first.length, `id ${id}: one spurt rises first`).toBe(1);
      let thinned = 0, late = 0;
      for (let i = 1; i < STEPS; i++) {
        const now = strengths(p, i / STEPS, id);
        const lead = now.get(first[0]!)!;
        if (lead < 1) thinned++;
        for (const [x, s] of now) {
          if (x === first[0]) continue;
          late++;
          expect(s, `step ${i} of ${STEPS}, id ${id}`).toBeLessThanOrEqual(lead + 1e-9);
        }
      }
      expect(thinned, `id ${id}: the first spurt thins`).toBeGreaterThan(0);
      expect(late, `id ${id}: later spurts rise`).toBeGreaterThan(0);
    }
  });

  it('the WHOLE spurt (blood on) stands where it rose: the fall begins when it has flown apart', () => {
    for (const id of IDS) {
      const size = giant({}).size;
      for (let i = 0; i < STEPS; i++) for (const l of run(paint, giant({ t: i / STEPS, id }))) {
        if (l.frame !== WHOLE || !(l.alpha >= 1)) continue;
        expect(AT.y - l.y).toBeGreaterThanOrEqual(size * BIG.lift[0] - 1e-9);
        expect(AT.y - l.y).toBeLessThanOrEqual(size * BIG.lift[1] + 1e-9);
      }
    }
  });
});
