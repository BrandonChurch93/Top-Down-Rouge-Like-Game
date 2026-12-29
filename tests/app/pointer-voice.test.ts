// WHEN THE POINTER TELLS (kit/addenda/065-on-a-computer-the-pointer-aims-the-forward-weapons-from-the-first-
// ride.md, rules 3, 4 and 5; the lead's cm298 and cm299 of Dec 17, 2026).
// Rule 3: "In each ride the pointer is silent at the start ... It begins to tell when, in a live stretch of the
// field (no pause, hand, chest or prompt over it), it has moved further across the window than
// `mouse_steer_deadzone_L` is long there ... A move of the pointer under a screen does not count. Once it has
// told, it tells for the rest of that ride, until rule 4 silences it. Where it leaves the window, its last
// place holds."
// Rule 4: "Where a touch lands in a ride, or a controller is used in it, the pointer is silent until it moves
// again as rule 3 has it. The keyboard does not silence it". cm298: the move is "counted from the place where
// the pointer lay when the touch landed or the controller was last used; a shorter move is no move".
// Rule 5: "While the pointer lies within `mouse_steer_deadzone_L` of the knight's place, the last direction
// told holds".
// Held here: the one file of the page that keeps this for a ride (src/app/inputs/pointer-voice.ts, new with
// the cure), asked as the page asks it: a step's facts in, the place that tells out.
// NOT held here: the lines of src/app/game.ts that tell it a ride began, a touch landed and a controller was
// used, and that hand its answer to `faceTold` and `faceBearing`; they ride a page (tests/app/page-check.mjs).
// The keys are not told to it at all: that they do not silence it is its form, not a case.
// THE PICKS, the team's, each said at its case: P1 the straight distance from where it lay, not the path;
// P2 the first place heard is where it lay; P3 a live stretch that comes again begins at the place it lies
// then, for one silenced by rule 4 as for one that has not told; P4 inside the dead zone of the knight with
// nothing told yet it tells nothing; P5 a controller silences at every step it is used, so a pointer moved
// while a button or a stick is still held does not wake (ONE case, at its name; the other cases stand either
// way). To P2: a place the page heard before the ride began is where it lay; the page hands it at the first step.
// Two more, each at its case: a move past the measure that ends out of the window wakes it; the measure is
// that of the step at hand. And `aim` keeps and tells a reach only at a step where `step` told a place.
// No number of the game is typed: the dead zone is the data's; the places and the scale are lengths of the test.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';

interface Place { x: number; y: number }
/** What the page knows of the pointer at a step (src/app/inputs/pointer-voice.ts `VoiceStep`). */
interface VoiceStep { live: boolean; at: Place | null; out: boolean; touched: boolean; padUsed: boolean; deadPx: number }
interface Voice {
  begin(): void;
  firstMove(): void;
  step(f: VoiceStep): Place | null;
  aim(pointer: Place, mount: Place, deadL: number): Place | null;
}

const DEAD_L = settingNumber('mouse_steer_deadzone_L');
/** Pixels of the window to one L, and places in it: lengths of the test, not of the game. */
const PX_PER_L = 64;
const DEAD_PX = DEAD_L * PX_PER_L;
const HAIR = 1;
const HERE: Place = { x: 300, y: 200 };
const FAR: Place = { x: HERE.x + DEAD_PX * 4, y: HERE.y + DEAD_PX * 3 };
const MOUNT: Place = { x: DEAD_L, y: -DEAD_L };

const found = import.meta.glob('../../src/app/inputs/pointer-voice.ts');
/** A voice at the start of a ride. */
async function voice(): Promise<Voice> {
  const load = Object.values(found)[0];
  expect(typeof load, 'src/app/inputs/pointer-voice.ts stands').toBe('function');
  const made = (await load!()) as { PointerVoice?: new () => Voice };
  expect(typeof made.PointerVoice, 'src/app/inputs/pointer-voice.ts exports PointerVoice').toBe('function');
  const v = new made.PointerVoice!();
  v.begin();
  return v;
}
const live = (at: Place | null, more: Partial<VoiceStep> = {}): VoiceStep => ({ live: true, at, out: false, touched: false, padUsed: false, deadPx: DEAD_PX, ...more });
const under = (at: Place | null, more: Partial<VoiceStep> = {}): VoiceStep => live(at, { live: false, ...more });
const across = (p: Place, px: number): Place => ({ x: p.x + px, y: p.y });
const beyond = (p: Place): Place => across(p, DEAD_PX + HAIR);
/** A voice that has told: it lay at `from` and moved beyond the measure. */
async function awake(from: Place = HERE): Promise<Voice> {
  const v = await voice();
  v.step(live(from));
  expect(v.step(live(beyond(from)))).toStrictEqual(beyond(from));
  return v;
}

describe('065 rule 3: silent at the start, it tells once it has moved further than the dead zone is long there', () => {
  it('a pointer that lies still tells nothing, step after step', async () => {
    const v = await voice();
    for (let n = 0; n < 3; n++) expect(v.step(live(HERE))).toBeNull();
  });
  it('a move as long as the dead zone is no move; a hair longer tells its place', async () => {
    const v = await voice();
    expect(v.step(live(HERE))).toBeNull();
    expect(v.step(live(across(HERE, DEAD_PX)))).toBeNull();
    expect(v.step(live(beyond(HERE)))).toStrictEqual(beyond(HERE));
  });
  it('P1: the move is counted from the place where it lay, not along the path: short moves to and fro tell nothing', async () => {
    const v = await voice();
    v.step(live(HERE));
    for (let n = 0; n < 4; n++) {
      expect(v.step(live(across(HERE, DEAD_PX)))).toBeNull();
      expect(v.step(live(across(HERE, -DEAD_PX)))).toBeNull();
    }
    // The control: one step a hair further from where it lay tells.
    expect(v.step(live(across(HERE, -DEAD_PX - HAIR)))).toStrictEqual(across(HERE, -DEAD_PX - HAIR));
  });
  it('up and down the window as across it: the distance is the straight one', async () => {
    const v = await voice();
    v.step(live(HERE));
    const [three, four, five] = [3, 4, 5];
    const short = { x: HERE.x + ((DEAD_PX - five) * three) / five, y: HERE.y + ((DEAD_PX - five) * four) / five };
    const long = { x: HERE.x + ((DEAD_PX + five) * three) / five, y: HERE.y + ((DEAD_PX + five) * four) / five };
    // The test's own triangle: the two parts of the short move sum to more than the measure, and each part of
    // the long one is less than it, so neither a sum of the parts nor the longer part is the measure asked.
    expect(short.x - HERE.x + (short.y - HERE.y)).toBeGreaterThan(DEAD_PX);
    expect(long.y - HERE.y).toBeLessThan(DEAD_PX);
    expect(v.step(live(short))).toBeNull();
    expect(v.step(live(long))).toStrictEqual(long);
  });
  it('once it has told it tells for the rest of the ride: lying still, and back where it lay', async () => {
    const v = await awake();
    expect(v.step(live(beyond(HERE)))).toStrictEqual(beyond(HERE));
    expect(v.step(live(HERE))).toStrictEqual(HERE);
  });
  it('a sampled position alone is not a live move', async () => {
    const v = await voice();
    expect(v.step(live(null))).toBeNull();
    expect(v.step(live(FAR))).toBeNull();
    expect(v.step(live(across(FAR, DEAD_PX)))).toBeNull();
    expect(v.step(live(beyond(FAR)))).toStrictEqual(beyond(FAR));
  });
  it('the first free move aims immediately unless touch or controller is using this step', async () => {
    for (const input of [{}, { touched: true }, { padUsed: true }]) {
      const v = await voice();
      expect(v.step(live(null))).toBeNull();
      v.firstMove();
      const target = Object.keys(input).length ? null : FAR;
      expect(v.step(live(FAR, input))).toStrictEqual(target);
      expect(v.step(live(FAR))).toStrictEqual(target);
    }
  });
  it('P3: a move under a screen does not count; the live stretch that comes again begins where it lies then', async () => {
    const v = await voice();
    v.step(live(HERE));
    expect(v.step(under(FAR))).toBeNull();
    expect(v.step(live(FAR))).toBeNull();
    expect(v.step(live(across(FAR, DEAD_PX)))).toBeNull();
    expect(v.step(live(beyond(FAR)))).toStrictEqual(beyond(FAR));
  });
  it('the control of the case before: the same move in a live stretch tells', async () => {
    const v = await voice();
    v.step(live(HERE));
    expect(v.step(live(FAR))).toStrictEqual(FAR);
  });
  it('a screen over a pointer that has told does not silence it: it tells again when the field is live', async () => {
    const v = await awake();
    expect(v.step(under(FAR))).toBeNull();
    expect(v.step(live(FAR))).toStrictEqual(FAR);
  });
  it('where it leaves the window its last place holds', async () => {
    const v = await awake();
    expect(v.step(live(beyond(HERE), { out: true }))).toStrictEqual(beyond(HERE));
    expect(v.step(live(beyond(HERE), { out: true }))).toStrictEqual(beyond(HERE));
  });
  it('out of the window before it has told: nothing', async () => {
    const v = await voice();
    v.step(live(HERE));
    expect(v.step(live(HERE, { out: true }))).toBeNull();
  });
  it('PICK: a move past the measure that ends out of the window wakes it: the last place heard lay in the window, and it holds', async () => {
    const v = await voice();
    v.step(live(HERE));
    expect(v.step(live(beyond(HERE), { out: true }))).toStrictEqual(beyond(HERE));
    expect(v.step(live(beyond(HERE), { out: true }))).toStrictEqual(beyond(HERE));
  });
  it('PICK: the measure is that of the step at hand, not of the step where it lay', async () => {
    const v = await voice();
    v.step(live(HERE));
    const at = beyond(HERE);
    // The window grew between the two steps: the dead zone is twice as long in it, and the move is short there.
    expect(v.step(live(at, { deadPx: DEAD_PX * 2 }))).toBeNull();
    expect(v.step(live(at))).toStrictEqual(at);
    // And the other way about: a move that is short by the first measure is long by a smaller one.
    const w = await voice();
    w.step(live(HERE, { deadPx: DEAD_PX * 2 }));
    expect(w.step(live(at))).toStrictEqual(at);
  });
  it('each ride starts silent: a pointer that told in the last ride tells nothing at the start of the next', async () => {
    const v = await awake();
    v.begin();
    expect(v.step(live(beyond(HERE)))).toBeNull();
    expect(v.step(live(across(beyond(HERE), DEAD_PX)))).toBeNull();
    expect(v.step(live(beyond(beyond(HERE))))).toStrictEqual(beyond(beyond(HERE)));
  });
});

describe('065 rule 4: a touch that lands or a controller that is used silences it until it moves again', () => {
  for (const [what, word] of [['a touch that lands', 'touched'], ['a controller that is used', 'padUsed']] as const) {
    it(`${what} silences a pointer that told, at that step and while it lies still`, async () => {
      const v = await awake();
      expect(v.step(live(beyond(HERE), { [word]: true }))).toBeNull();
      expect(v.step(live(beyond(HERE)))).toBeNull();
    });
    it(`behind ${what} the move is counted from where it lay then: a shorter move is no move, a longer one tells`, async () => {
      const v = await awake();
      const lay = beyond(HERE);
      v.step(live(lay, { [word]: true }));
      expect(v.step(live(across(lay, -DEAD_PX)))).toBeNull();
      // The place of the ride's start lies a hair further than the measure from where it lay at that step.
      expect(v.step(live(HERE))).toStrictEqual(HERE);
    });
    it(`${what} under a screen silences it too`, async () => {
      const v = await awake();
      v.step(under(beyond(HERE), { [word]: true }));
      expect(v.step(live(beyond(HERE)))).toBeNull();
    });
  }
  it('the control: with no touch and no controller the same steps tell', async () => {
    const v = await awake();
    expect(v.step(live(beyond(HERE)))).toStrictEqual(beyond(HERE));
    expect(v.step(live(across(beyond(HERE), -DEAD_PX)))).toStrictEqual(across(beyond(HERE), -DEAD_PX));
  });
  it('P5: a pointer moved while a controller is still in use does not wake; its move is counted from where it lay when that was last used', async () => {
    const v = await awake();
    const lay = beyond(HERE);
    expect(v.step(live(lay, { padUsed: true }))).toBeNull();
    const last = beyond(lay);
    // THE ONE EXPECT OF P5: by the other way (silenced at the step its use begins) the pointer tells here.
    expect(v.step(live(last, { padUsed: true }))).toBeNull();
    expect(v.step(live(across(last, DEAD_PX)))).toBeNull();
    expect(v.step(live(beyond(last)))).toStrictEqual(beyond(last));
  });
  it('P3 for a silenced one: its move under a screen does not count; the live stretch begins where it lies then', async () => {
    const v = await awake();
    v.step(live(beyond(HERE), { touched: true }));
    expect(v.step(under(FAR))).toBeNull();
    expect(v.step(live(FAR))).toBeNull();
    expect(v.step(live(across(FAR, DEAD_PX)))).toBeNull();
    expect(v.step(live(beyond(FAR)))).toStrictEqual(beyond(FAR));
  });
  it('the control of the case before: the same move in a live stretch wakes it', async () => {
    const v = await awake();
    v.step(live(beyond(HERE), { touched: true }));
    expect(v.step(live(FAR))).toStrictEqual(FAR);
  });
});

describe('065 rule 5: within the dead zone of the knight the last direction told holds', () => {
  const from = (dx: number, dy: number): Place => ({ x: MOUNT.x + dx, y: MOUNT.y + dy });
  /** The reach from the knight to a place, made as the page makes it. */
  const reach = (p: Place): Place => ({ x: p.x - MOUNT.x, y: p.y - MOUNT.y });
  const RIGHT = from(DEAD_L * 2, 0);
  it('beyond the dead zone the reach from the knight is told, as it lies', async () => {
    const v = await awake();
    expect(v.aim(RIGHT, MOUNT, DEAD_L)).toStrictEqual(reach(RIGHT));
    expect(v.aim(from(0, -DEAD_L * 3), MOUNT, DEAD_L)).toStrictEqual(reach(from(0, -DEAD_L * 3)));
    expect(reach(RIGHT).x).toBeGreaterThan(DEAD_L);
  });
  it('within it, and at its edge, the last reach told holds, though the pointer lies on his other side', async () => {
    const v = await awake();
    v.aim(RIGHT, MOUNT, DEAD_L);
    expect(v.aim(from(-DEAD_L / 2, 0), MOUNT, DEAD_L)).toStrictEqual(reach(RIGHT));
    expect(v.aim(from(-DEAD_L, 0), MOUNT, DEAD_L)).toStrictEqual(reach(RIGHT));
    expect(v.aim(from(0, 0), MOUNT, DEAD_L)).toStrictEqual(reach(RIGHT));
  });
  it('the control: a hair beyond its edge on his other side the reach is told anew', async () => {
    const v = await awake();
    v.aim(RIGHT, MOUNT, DEAD_L);
    expect(v.aim(from(-DEAD_L * 2, 0), MOUNT, DEAD_L)).toStrictEqual(reach(from(-DEAD_L * 2, 0)));
  });
  it('silenced by rule 4 and awake again within the dead zone of the knight: the last reach told in this ride holds', async () => {
    const v = await awake();
    v.aim(RIGHT, MOUNT, DEAD_L);
    expect(v.step(live(beyond(HERE), { touched: true }))).toBeNull();
    expect(v.step(live(HERE))).toStrictEqual(HERE);
    expect(v.aim(from(-DEAD_L / 2, 0), MOUNT, DEAD_L)).toStrictEqual(reach(RIGHT));
  });
  it('P4: within it with nothing told yet in this ride: nothing; and a new ride forgets the reach of the last', async () => {
    const v = await awake();
    expect(v.aim(from(DEAD_L / 2, 0), MOUNT, DEAD_L)).toBeNull();
    expect(v.aim(RIGHT, MOUNT, DEAD_L)).toStrictEqual(reach(RIGHT));
    v.begin();
    // The new ride's pointer wakes by its own move, so that it is asked at a step where it tells.
    v.step(live(HERE));
    expect(v.step(live(beyond(HERE)))).toStrictEqual(beyond(HERE));
    expect(v.aim(from(DEAD_L / 2, 0), MOUNT, DEAD_L)).toBeNull();
  });
  it('a reach seen at a step where it told nothing is no reach told: it is not answered and not kept', async () => {
    const v = await awake();
    v.aim(RIGHT, MOUNT, DEAD_L);
    const LEFT = from(-DEAD_L * 2, 0);
    expect(v.step(live(beyond(HERE), { touched: true }))).toBeNull();
    expect(v.aim(LEFT, MOUNT, DEAD_L)).toBeNull();
    expect(v.step(under(HERE))).toBeNull();
    expect(v.aim(LEFT, MOUNT, DEAD_L)).toBeNull();
    expect(v.step(live(HERE))).toBeNull();
    expect(v.step(live(across(HERE, -DEAD_PX - HAIR)))).toStrictEqual(across(HERE, -DEAD_PX - HAIR));
    expect(v.aim(from(DEAD_L / 2, 0), MOUNT, DEAD_L)).toStrictEqual(reach(RIGHT));
  });
  it('the control of the case before: asked at a step where it tells, that reach is kept', async () => {
    const v = await awake();
    v.aim(RIGHT, MOUNT, DEAD_L);
    const LEFT = from(-DEAD_L * 2, 0);
    expect(v.aim(LEFT, MOUNT, DEAD_L)).toStrictEqual(reach(LEFT));
    expect(v.aim(from(DEAD_L / 2, 0), MOUNT, DEAD_L)).toStrictEqual(reach(LEFT));
  });
});
