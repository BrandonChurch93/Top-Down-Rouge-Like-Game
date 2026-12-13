// WHAT THE PAINTER LAYS ABOUT HIM AND NOT ON HIM (the lead's ruling of Dec 4, 2026, 8:23 AM MT: `The count is of
// what is laid ON him: his body, his mount, the outline, the gold light on his body. What the painter lays ABOUT
// him (the shadow, the ring's segment, the flecks) is left out`; `knight-reach.ts leaves out every frame of ONE
// list the painter exports; ABOUT_HIM_FRAMES`). The list is the painter's own word for those frames, so that a
// measure of the painted knight (tests/sim/rider/knight-reach.ts, the rider and field agent's) types no frame
// name. No frame name and no number of the game is typed here: his keys are read from the two parts' own lists, and
// the raised wings' and the ring's names and stages from the painter's own rig (src/world/rider/rig.json `wing`).
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { FLAG } from '../../../src/world/index';
import * as painter from '../../../src/world/rider/index';
import type { FrameBook, RiderPlan } from '../../../src/world/rider/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. These tests read
// four small files and ride no loop.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const { CAPE, FLASH_LINE, FLECK_FRAME, HOLY, KNIGHT, MOUNT, SAFETY_RING, SEGMENT_FRAME, SHADOW_FRAME, WING, riderPainter, riderPlan } = painter;
const ABOUT: readonly string[] = (painter as { ABOUT_HIM_FRAMES?: readonly string[] }).ABOUT_HIM_FRAMES ?? [];

const read = (path: string): unknown => JSON.parse(readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf8'));
/**
 * THE HOLY LINE'S OWN PICTURES ON HIS MOUNT (row O3712, the keeper, Dec 13, 2026, 9:43 AM MT: `a moment at a holy stage`): from `wing.fromStage`
 * on the painter lays the wing at the shoulder (`wing-...-horse-<key>`, a key's own by its name), and from `wing.raised.fromStage` on the raised
 * wing, the far wing and the rayed ring (src/world/rider/index.ts l.1224, l.1299, l.1307, l.1308), no key of keys/index.json. PICK (the painter's,
 * l.26 to l.36; the lead's ruling above names no wing and no rayed ring; the ring it names is the one on the ground): laid among his mount's layers, not on the ground, they are HIS here.
 */
const WINGS = (read('src/world/rider/rig.json') as { wing: { fromStage: number; raised: { fromStage: number; near: string; far: string; ring: string } } }).wing;
const RAISED = [WINGS.raised.near, WINGS.raised.far, WINGS.raised.ring];
/** The frames of his body and his mount: each key of the two parts, and its hurt's flash, its dark edge and its light; and the raised three of his mount. */
const HIS = new Set([MOUNT, KNIGHT].flatMap((part) => {
  const keys = Object.keys((read(`assets-src/${part}/keys/index.json`) as { keys: Record<string, unknown> }).keys).concat(part === MOUNT ? RAISED : []);
  const made = (read(`assets-src/${part}/part.json`) as { frames: { name: string }[] }).frames.map((f) => f.name);
  return made.filter((name) => keys.some((key) => name === key || name.endsWith(`-${key}`))).map((name) => `${part}/${name}`);
}));

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 0, ...over });
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
const hz = stepHz();
const SINCE = 300;
const life = settingNumber('revive_safety_s') * hz;
const hurt = settingNumber('safety_after_hit_s') * hz;
/** The ring as wide as the push of a revive is by the data, read and not typed (as tests/world/rider/aura.test.ts has it). */
const planned: RiderPlan = { ...riderPlan(), aura: { ...riderPlan().aura, acrossL: settingNumber('revive_push_radius_l') } };
const laid = (over: Partial<WorldItem>, now: number, sinceEnd?: number): string[] => {
  const names: string[] = [];
  const sink: WorldSink = { now, ...(sinceEnd === undefined ? {} : { sinceEnd }), add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (frame) => { names.push(frame); } } as WorldSink;
  riderPainter(every, CAPE, true, FLASH_LINE, { plan: planned })(item(over), sink);
  return names;
};
const risen = { state: 'risen', stateSince: SINCE, until: SINCE + life };
const holy = (stage: number): string => `${HOLY}${stage}`;
/** Every moment the painter knows: riding and standing, after a hit, risen through the whole safety, the ring's own item, fallen; and riding and standing at the Holy line's stages. */
const MOMENTS: { name: string; frames: string[] }[] = [
  { name: 'riding', frames: Array.from({ length: hz }, (_, t) => laid({ speed: 1, since: 0 }, SINCE + t)).flat() },
  { name: 'standing', frames: Array.from({ length: hz }, (_, t) => laid({ speed: 0, since: 0 }, SINCE + t)).flat() },
  { name: 'after a hit', frames: Array.from({ length: hurt }, (_, t) => laid({ speed: 1, hitAt: SINCE, endAt: SINCE + hurt, angle: 1, flags: FLAG.hitTint }, SINCE + t)).flat() },
  { name: 'risen, riding', frames: Array.from({ length: life }, (_, t) => laid({ ...risen, speed: 1 }, SINCE + t)).flat() },
  { name: 'risen, standing', frames: Array.from({ length: life }, (_, t) => laid({ ...risen, speed: 0 }, SINCE + t)).flat() },
  { name: 'fallen', frames: Array.from({ length: riderPlan().deathTicks }, (_, t) => laid({ state: 'down', stateSince: SINCE, flags: FLAG.down }, SINCE, t)).flat() },
  { name: 'winged, riding', frames: Array.from({ length: hz }, (_, t) => laid({ speed: 1, since: 0, look: holy(WINGS.fromStage) }, SINCE + t)).flat() },
  { name: 'wings raised, riding', frames: Array.from({ length: hz }, (_, t) => laid({ speed: 1, since: 0, look: holy(WINGS.raised.fromStage) }, SINCE + t)).flat() },
  { name: 'wings raised, standing', frames: Array.from({ length: hz }, (_, t) => laid({ speed: 0, since: 0, look: holy(WINGS.raised.fromStage) }, SINCE + t)).flat() },
];
const RING = Array.from({ length: life }, (_, t) => laid({ ...risen, form: SAFETY_RING }, SINCE + t)).flat();

describe('what the painter lays about him and not on him: one list of its own', () => {
  it('names the shadow, the segment of the ring and the fleck, each once', () => {
    expect([...ABOUT].sort()).toEqual([SHADOW_FRAME, SEGMENT_FRAME, FLECK_FRAME].sort());
  });

  it('names no frame of his body or his mount: no key of the two parts, nor its flash, its dark edge or its light', () => {
    expect(HIS.size).toBeGreaterThan(0);
    expect(ABOUT.length).toBeGreaterThan(0);
    expect(ABOUT.filter((name) => HIS.has(name))).toEqual([]);
  });

  it('and misses nothing: in every moment each frame the painter lays is one of his own or one of the list', () => {
    for (const m of MOMENTS) expect([...new Set(m.frames)].filter((name) => !HIS.has(name) && !ABOUT.includes(name)), m.name).toEqual([]);
    expect([...new Set(RING)].filter((name) => !ABOUT.includes(name)), "the ring's own item lays the list's frames alone").toEqual([]);
  });

  it('can never swallow him: with the list left out he is laid in every moment, mount and knight both', () => {
    for (const m of MOMENTS) {
      const his = m.frames.filter((name) => !ABOUT.includes(name));
      expect(his.some((name) => name.startsWith(`${MOUNT}/`)), `${m.name}: his mount`).toBe(true);
      expect(his.some((name) => name.startsWith(`${KNIGHT}/`)), `${m.name}: the knight`).toBe(true);
    }
  });

  it('is laid: the shadow under him as he rides, the fleck as he is risen, the segment in the ring\'s own item', () => {
    expect(ABOUT.length).toBeGreaterThan(0);
    expect(MOMENTS[0].frames).toContain(SHADOW_FRAME);
    expect(MOMENTS[3].frames).toContain(FLECK_FRAME);
    expect(RING).toContain(SEGMENT_FRAME);
  });

  it('is ridden at the Holy line\'s stages too, and no such moment is hollow: the wing is laid at its stage, the raised wings and the ring at theirs', () => {
    const at = (name: string): string[] => MOMENTS.find((m) => m.name === name)!.frames;
    expect(at('winged, riding').some((name) => name.startsWith(`${MOUNT}/${WING}-`)), 'the wing at the shoulder').toBe(true);
    for (const name of RAISED) {
      expect(at('wings raised, riding'), name).toContain(`${MOUNT}/${name}`);
      expect(at('wings raised, standing'), name).toContain(`${MOUNT}/${name}`);
    }
  });
});
