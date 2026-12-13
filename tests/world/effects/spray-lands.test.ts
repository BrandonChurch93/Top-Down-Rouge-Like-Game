// THE SPRAY OF A DEATH LANDS: once the body is gone no fan of specks stands in the air over bare ground.
// The fault (the keeper's row O2814, "the fan of a death's spray stands in the air for the first ticks after the
// body"; my own record of Dec 10, 2026, what a fresh eye would fault, 1, ONE THING READS AS ANOTHER: "once the body
// is gone the spray is still a fan of specks over bare ground. It now comes down as it thins, but at the first
// moment after the body is gone it stands about one body radius lower and is a fan in the air still.").
// The plan: game-plan/ENEMIES-behaviours.md l.63 (Steel: "a small dark spray in the hit direction, under hoof
// height ... `steel_blood_fade_s` 0.50 s; no pools, stains or limbs"). Approved FX4-3: its first moment has the
// spray whole at the chest; in its third the bodies lie and a few specks are left (steel.ts, LOOK.fadeFrom).
// What is asked here: from the moment the spray has flown apart to the death's end it comes down to the feet, where
// the dust lies, and is laid level and flat as a thing that lies on the ground; from the death's end it lies still
// and thins to nothing. The fall before the death's end stays held by tests/world/effects/spray-fall.test.ts.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { deathFacts, paintedForL } from '../../../src/world/effects/index';
import { deathBurstTicks } from '../../../src/scenes/level/kinds';
import { PUFF } from '../../../src/world/effects/mutations';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { LOOK, PART, steelDeath } from '../../../src/world/effects/steel';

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
// every picture one unit wide and one tall: what is laid flatter than painted is laid less tall than wide
const every: FrameBook = () => ({ wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const unit = paintedForL();
const on = (): EffectSettings => ({ blood: true, brightness: 1 });
const off = (): EffectSettings => ({ blood: false, brightness: 1 });
const AT = { x: 3, y: 4 };
const burst = (over: Partial<WorldItem>): WorldItem => ({ kind: 'burst', id: 7, ...AT, x2: 0, y2: 0, size: unit, size2: 0, angle: 0, arc: 0, facing: 1, look: 'regular', form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);

// The measures of this file's own clauses (no number of the game): the ways of a blow tried (to the right, down
// the screen, to the left, up the screen, none), the bodies' ids tried, how near the end "the end" is read (a
// share of the life; at the end itself nothing is laid), and how near two numbers are "the same" (decimal places).
const QUARTER = Math.PI / 2;
const WAYS = [0, QUARTER, 2 * QUARTER, -QUARTER, Number.NaN];
const IDS = [1, 2, 7, 500, 99999];
const FORMS = ['', 'elite'];
const NEAR_END = 1e-6;
const SAME = 12;
/** The pieces of a spray once it has flown apart: the drops, or the grit with blood off. */
const LOOSE = new Set(['blood-2', 'grit']);
const WHOLE = 'blood-1';
/** How tall a piece is laid over its length, as a share of its painted shape (the book above: one by one). */
const tall = (p: Laid): number => Math.abs(p.sy / p.sx);

describe('a regular death\'s spray lands', () => {
  const life = deathBurstTicks();
  const share = deathFacts().clipShare ?? 1;
  const death = Math.round(life * share);
  /** The last tick at which the spray is whole or only parting: the fall begins after it (LOOK.sprayParts of the death). */
  const parted = Math.floor(life * share * LOOK.sprayParts);

  it('what the clauses below stand on: the burst outlives the death, the death ends on a whole tick, and the spray flies apart before it', () => {
    expect(life).toBeGreaterThan(death);
    expect(death / life / share).toBeCloseTo(1, SAME);
    expect(parted).toBeGreaterThan(0);
    expect(parted + 1).toBeLessThan(death);
  });

  for (const [word, set] of [['blood on', on], ['blood off', off]] as const) {
    const paint = steelDeath(every, set, unit, deathFacts());
    const loose = (over: Partial<WorldItem>): Laid[] => run(paint, burst(over)).filter((p) => LOOSE.has(p.frame));

    it(`${word}: at the death's end the spray has LANDED: the foot of every piece stands at the feet, where the dust lies (LOOK.dustDrop of the radius under the body's place), the blow's throw of the larger spray apart`, () => {
      for (const form of FORMS) for (const angle of WAYS) for (const id of IDS) {
        const uy = Number.isFinite(angle) ? Math.sin(angle) : 0;
        const at = loose({ t: death / life, angle, id, form });
        expect(at.length).toBeGreaterThan(0);
        const feet = AT.y + unit * LOOK.dustDrop;
        at.forEach((p, i) => {
          // the larger spray is laid last and is carried the blow's way (LOOK.sprayThrow); the smaller, where one is laid, is not
          const thrown = i === at.length - 1 ? uy * unit * LOOK.sprayThrow : 0;
          expect(p.y, `way ${angle}, id ${id}, form "${form}", piece ${i}`).toBeCloseTo(feet + thrown, SAME);
        });
      }
    });

    it(`${word}: landed, it is no fan standing: every piece lies level, turned by nothing, and no taller over its length than the rot's stain is laid on the same ground (PUFF.stainFlat of its painted shape)`, () => {
      for (const form of FORMS) for (const angle of WAYS) for (const id of IDS) {
        const at = loose({ t: death / life, angle, id, form });
        expect(at.length).toBeGreaterThan(0);
        at.forEach((p, i) => {
          expect(Math.abs(p.rot), `the turn: way ${angle}, id ${id}, form "${form}", piece ${i}`).toBeCloseTo(0, SAME);
          expect(tall(p), `how tall: way ${angle}, id ${id}, form "${form}", piece ${i}`).toBeGreaterThan(0);
          expect(tall(p), `how tall: way ${angle}, id ${id}, form "${form}", piece ${i}`).toBeLessThanOrEqual(PUFF.stainFlat + 10 ** -SAME);
        });
      }
    });

    it(`${word}: from the death's end to the end of the burst's life it lies STILL: no piece moves, turns or grows on any tick, and it thins on every tick`, () => {
      for (const form of FORMS) for (const angle of WAYS) for (const id of IDS) {
        const at = loose({ t: death / life, angle, id, form });
        expect(at.length).toBeGreaterThan(0);
        let was = at;
        const read = (now: Laid[], when: string): void => {
          expect(now.length, when).toBe(at.length);
          now.forEach((p, i) => {
            const say = `${when}, way ${angle}, id ${id}, form "${form}", piece ${i}`;
            expect(p.x, say).toBeCloseTo(at[i]!.x, SAME);
            expect(p.y, say).toBeCloseTo(at[i]!.y, SAME);
            expect(p.rot, say).toBeCloseTo(at[i]!.rot, SAME);
            expect(p.sx, say).toBeCloseTo(at[i]!.sx, SAME);
            expect(p.sy, say).toBeCloseTo(at[i]!.sy, SAME);
            expect(p.alpha, say).toBeGreaterThan(0);
            expect(p.alpha, say).toBeLessThan(was[i]!.alpha);
          });
          was = now;
        };
        for (let k = death + 1; k < life; k++) read(loose({ t: k / life, angle, id, form }), `tick ${k} of ${life}`);
        read(loose({ t: 1 - NEAR_END, angle, id, form }), 'the end');
      }
    });

    it(`${word}: it is laid flatter on EVERY tick from the first after it has flown apart to the death's end, and never turned further: it does not come down as a standing fan and tip over at the last`, () => {
      for (const form of FORMS) for (const angle of WAYS) for (const id of IDS) {
        // the drops are laid before the spray has flown apart (they come as the whole spray goes), so each piece is read against itself one tick before
        let was = loose({ t: parted / life, angle, id, form });
        expect(was.length, `tick ${parted}: the loose pieces stand`).toBeGreaterThan(0);
        for (let k = parted + 1; k <= death; k++) {
          const now = loose({ t: k / life, angle, id, form });
          expect(now.length, `tick ${k}`).toBe(was.length);
          now.forEach((p, i) => {
            const say = `tick ${k} of ${life}, way ${angle}, id ${id}, form "${form}", piece ${i}`;
            expect(tall(p), say).toBeLessThan(tall(was[i]!));
            expect(Math.abs(p.rot), say).toBeLessThanOrEqual(Math.abs(was[i]!.rot) + 10 ** -SAME);
          });
          was = now;
        }
      }
    });
  }

  it('THE CONTROL: until it has flown apart nothing of this touches the spray: every piece is laid at its painted shape and at the one turn the blow and the body\'s id give it (FX4-3 moment 1 as approved)', () => {
    for (const set of [on, off]) {
      const paint = steelDeath(every, set, unit, deathFacts());
      for (const form of FORMS) for (const angle of WAYS) for (const id of IDS) {
        const turnOf = new Map<string, number>();
        let seen = 0;
        for (let k = 0; k <= parted; k++) {
          for (const p of run(paint, burst({ t: k / life, angle, id, form })).filter((q) => q.frame === WHOLE || LOOSE.has(q.frame))) {
            const say = `tick ${k} of ${life}, way ${angle}, id ${id}, form "${form}", ${p.frame}`;
            expect(tall(p), say).toBeCloseTo(1, SAME);
            // the larger spray and the smaller are mirrored against each other: the side tells them apart
            const key = `${p.sx < 0 ? 'left' : 'right'}`;
            if (!turnOf.has(key)) turnOf.set(key, p.rot);
            expect(p.rot, say).toBeCloseTo(turnOf.get(key)!, SAME);
            seen++;
          }
        }
        expect(seen).toBeGreaterThan(0);
      }
    }
  });
});
