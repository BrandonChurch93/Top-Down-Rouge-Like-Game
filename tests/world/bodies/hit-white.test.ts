// THE WHITE OF A HIT FOE UNDER FLASHING ON: 0.70 OF THE WHOLE FORM (the keeper's row O2983 (b)).
// RULED by the lead, fx192 of Dec 13, 2026, 1:57 PM MT, on the effects painter's sheet, "a working look of mine and
// Brandons to refuse": (2) "UNDER FLASHING ON THE WHITE OF A HIT FOE IS LAID AT 0.70 OF THE WHOLE FORM."; (3) "one
// strength for the three forms that keep the whole form (a regular, an elite, a captain)"; (4) "WHAT DOES NOT MOVE:
// the colour of kit text 047; the length of 0.05 s and the count; the capped pulse of a boss and a giant; off; and
// reduced, which keeps 0.35 OF THE WHOLE FORM as drawn today. So reduced is now half of ons strength: the edge of my
// never above half of Dec 4, not over it."; (5) "in HIT_LOOK a second number beside reducedAlpha, under a name of
// your pick".
// OF THE BODIES THE REGULARS' PAINTER LAYS ALONE (src/world/bodies/regular.ts): the lead's bod276b of Dec 13, 2026,
// 2:01 PM MT, (2)(A): "A failing measure first, for the bodies your file lays; the bodies laid under big/ are left
// out of it BY NAME with this tag as the ground, so your head is green alone." They are named in the last case. A
// body laid by regular.ts keeps the whole form in every role and takes the one strength (the lead's bod277a (6):
// "Your measure asks the three roles by name": a regular, an event's body, a helper).
// WHAT DOES NOT MOVE is held where it stood: the capped pulse under on and the tint under reduced in
// hit-colour.test.ts, off in boss-hit-cap.test.ts, the reduced look in reduced-hit.test.ts and hit-look.test.ts.
// No number of the look is typed here: the strength is read by its name (HIT_LOOK.onAlpha, plan.ts).
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { FLAG } from '../../../src/world/index';
import { bodyLines } from '../../../src/world/bodies/index';
import type { BodyLine } from '../../../src/world/bodies/index';
import { BODIES as GREAT } from '../../../src/world/bodies/big/index';
import { LORDS } from '../../../src/world/bodies/lord';
import * as plan from '../../../src/world/bodies/plan';
import { FLASHING_REDUCED, eliteRim, hitCapped, hitPulseRgb, reducedHitTint, veteranRing } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** The look values of the hit, as plan.ts names them: read where they stand, so this file builds before and after them. */
type Look = { reducedAlpha: number; onAlpha?: number };
const look = (): Look => (plan as unknown as { HIT_LOOK: Look }).HIT_LOOK;
const ON_WAS = look().onAlpha;
afterEach(() => { if (ON_WAS !== undefined) look().onAlpha = ON_WAS; });

const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 1 });
/** The setting's start of Flashing: on. */
const ON = settingWord('flashing');
type Laid = { frame: string; tint: number; alpha: number };
/** The body's own shape (its flash frame) as a painter lays it for a body hit now, under this word of Flashing (absent: no word). */
function shapesOf(paint: WorldPainter, body: string, form: string, flashing: string | undefined): Laid[] {
  const laid: Laid[] = [];
  const sink = withWord({
    now: 0, add: () => { /* no shape is asked of here */ },
    picture: (frame: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, tint: number, alpha: number) => { laid.push({ frame, tint, alpha }); },
    ...(flashing === undefined ? {} : { flashing }),
  } as unknown as WorldSink);
  paint({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: body, form, t: 0, value: 1, flags: FLAG.flash } as WorldItem, sink);
  return laid.filter((l) => l.frame.includes('/flash-'));
}
/** The lines an elite wears round its body are laid of the same shape in their own colours (regular.ts, eliteLines): not the hit's. */
const lineColours = (): number[] => [eliteRim().goldRgb, eliteRim().darkRgb, veteranRing().lightRgb, veteranRing().darkRgb];
/** What the hit lays of a line under a word of Flashing, each a colour and a strength, once each. */
const hitOf = (line: BodyLine, flashing: string | undefined): string[] =>
  [...new Set(shapesOf(line.painter(every), line.look, line.form, flashing).filter((l) => !lineColours().includes(l.tint)).map((l) => `${l.tint} at ${l.alpha}`))];
const name = (line: BodyLine): string => `${line.look} as ${line.form}`;
const same = (a: { look: string; form: string }, b: { look: string; form: string }): boolean => a.look === b.look && a.form === b.form;
/** The lines of the register that regular.ts and battlement.ts lay: every line but the big bodies' (big/) and the lords'. */
const mine = (): BodyLine[] => bodyLines().filter((l) => !GREAT.some((g) => same(g, l)) && !LORDS.some((lord) => lord.id === l.look));
/** Of them, the uncapped: the bodies the regulars' painter lays, each under a form that keeps the whole form. */
const whole = (): BodyLine[] => mine().filter((l) => !hitCapped(l.form));

describe('the white of a hit foe under Flashing on: a part of the whole form by its own name (O2983 (b), fx192)', () => {
  it('the strength under on stands by its own name beside the reduced one: under the whole form, and the reduced no more than half of it', () => {
    const on = look().onAlpha;
    expect(on).toBeDefined();
    expect(on!).toBeLessThan(1);
    expect(look().reducedAlpha).toBeLessThanOrEqual(on! / 2);
  });

  it('with Flashing on, and with no word, every body the regulars\' painter lays (a regular, an event\'s body, a helper, an elite) lays its hit at that strength, in the pulse\'s colour', () => {
    const lines = whole();
    expect([...new Set(lines.map((l) => l.form))].sort()).toEqual(['elite', 'event', 'helper', 'regular']);
    for (const line of lines) for (const word of [ON, undefined]) expect(hitOf(line, word), `${name(line)}, Flashing ${word}`).toEqual([`${hitPulseRgb()} at ${look().onAlpha}`]);
  });

  it('moving the strength under on moves the white of a body that keeps the whole form, and neither the reduced tint nor a capped body\'s pulse', () => {
    const was = look().onAlpha;
    expect(was).toBeDefined();
    const tint = reducedHitTint().alpha;
    look().onAlpha = was! / 2;
    const line = whole()[0]!, capped = mine().filter((l) => hitCapped(l.form))[0]!;
    expect(hitOf(line, ON), name(line)).toEqual([`${hitPulseRgb()} at ${was! / 2}`]);
    expect(reducedHitTint().alpha).toBe(tint);
    expect([hitOf(line, FLASHING_REDUCED), hitOf(capped, ON)], `${name(line)} under reduced, ${name(capped)} under on`).toEqual([[`${hitPulseRgb()} at ${tint}`], [`${hitPulseRgb()} at ${tint}`]]);
  });

  it('LEFT OUT BY NAME (the lead\'s bod276b (2)(A)): the bodies of a form that keeps the whole form laid under big/, the giants painter\'s, and no other line of the register', () => {
    const out = bodyLines().filter((l) => !hitCapped(l.form) && !whole().some((w) => same(w, l)));
    expect(out.map(name).sort()).toEqual([
      // the two captains (big/elite.ts): head (B) of bod276b, the giants painter's
      'enemy_la1_houndmaster as namedElite',
      'enemy_la1_ironclad_captain as namedElite',
      // the Warchief's standard, a boss's part laid as an item of its own (big/standard.ts): the giants painter's pick (the lead's bod277a (5))
      'enemy_la1_skull_banner_warchief as part',
    ]);
  });
});
