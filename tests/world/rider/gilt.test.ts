// THE AURA'S CURE ON A SHEET (the manager's BUILD-40, point 7: the aura as built is `a soft lemon light round his
// outline ... NO GOLD IN IT`; the cure is `gold as the kit's gold, on his own picture and the mount's, nothing of
// it a glow on the floor`, `A SHEET FIRST`). The cure is a proof page's look (src/world/rider/index.ts, `Gilt`,
// `Proof.gilt`); the game gives none. Its shares here are THE TESTS' OWN, no number of the game.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { CAPE, FLASH_LINE, dyeToward, poseAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook, Gilt } from '../../../src/world/rider/index';

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 0, ...over });
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
const paint = (over: Partial<WorldItem>, now: number, gilt?: Gilt): Laid[] => {
  const laid: Laid[] = [];
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); } };
  riderPainter(every, CAPE, true, FLASH_LINE, gilt ? { gilt } : {})(item(over), sink);
  return laid;
};
const WHITE = 0xffffff;
const GILT: Gilt = { dye: 0.75, sheen: 0.25, rim: 0.5, dark: 0.5 };
const isLayer = (l: Laid): boolean => !l.frame.includes('/flash-') && !l.frame.includes('/edge-') && l.frame.includes('/');

describe('the cure of the aura\'s look, a proof page\'s and not the game\'s', () => {
  const plan = riderPlan();
  const life = settingNumber('revive_safety_s') * stepHz();
  const risen = { state: 'risen', stateSince: 300, until: 300 + life } as const;
  const now = 300 + life / 2;
  const built = paint(risen, now);
  const plain = paint({}, now);
  const cure = paint(risen, now, GILT);
  const reach = poseAt(item(risen), now).aura;

  it('the game gives none: with no gilt the aura is laid as built, added light round him', () => {
    expect(reach).toBeGreaterThan(0);
    expect(built.filter((l) => l.add).length).toBeGreaterThan(plain.length);
  });

  it('adds no light off his own picture: every lay that is added lies where one of his layers lies, at its size and turn', () => {
    const lights = cure.filter((l) => l.add);
    expect(lights.length).toBeGreaterThan(0);
    for (const l of lights) {
      const own = cure.find((o) => o.frame === l.frame.replace('flash-', ''))!;
      expect([l.x, l.y, l.sx, l.sy, l.rot]).toEqual([own.x, own.y, own.sx, own.sy, own.rot]);
      expect([l.tint, l.alpha]).toEqual([plan.aura.gold, GILT.sheen]);
    }
  });

  it('lays the line round him as paint, whole and not a light: the gold at the rim\'s share of the aura\'s reach, the rig\'s dark edge colour outside it by its share', () => {
    const round = cure.filter((l) => l.frame.includes('/flash-') && !l.add);
    const gold = round.filter((l) => l.tint === plan.aura.gold);
    const dark = round.filter((l) => l.tint === plan.hurt.dark);
    expect(gold.length).toBeGreaterThan(0);
    expect(gold.length + dark.length).toBe(round.length);
    for (const l of round) expect(l.alpha).toBe(1);
    const far = (l: Laid): number => { const own = cure.find((o) => o.frame === l.frame.replace('flash-', ''))!; return Math.hypot(l.x - own.x, l.y - own.y); };
    for (const l of gold) expect(far(l)).toBeCloseTo(reach * GILT.rim, 9);
    for (const l of dark) expect(far(l)).toBeCloseTo(reach * GILT.rim * (1 + GILT.dark), 9);
    // the dark lies under the gold, and both under his first layer
    const first = cure.findIndex((l, i) => i > 0 && isLayer(l));
    expect(cure.lastIndexOf(dark[dark.length - 1]!)).toBeLessThan(cure.indexOf(gold[0]!));
    expect(cure.lastIndexOf(gold[gold.length - 1]!)).toBeLessThan(first);
  });

  it('dyes each of his layers toward the gold by the dye\'s share and leaves his shadow and his outline pair as painted', () => {
    const dyed = dyeToward(plan.aura.gold, GILT.dye);
    expect(dyeToward(plan.aura.gold, 0)).toBe(WHITE);
    expect(dyeToward(plan.aura.gold, 1)).toBe(plan.aura.gold);
    expect(dyed).not.toBe(WHITE);
    const layers = cure.slice(1).filter(isLayer);
    expect(layers.map((l) => l.frame)).toEqual(plain.slice(1).filter(isLayer).map((l) => l.frame));
    for (const l of layers) expect([l.tint, l.alpha, l.add]).toEqual([dyed, 1, false]);
    expect(cure[0]).toEqual(plain[0]);
    for (const l of cure.filter((o) => o.frame.includes('/edge-'))) expect([l.tint, l.alpha, l.add]).toEqual([WHITE, 1, false]);
  });

  it('lays no line where the rim\'s share is none, and no light where the sheen\'s is none', () => {
    const bare = paint(risen, now, { dye: 1, sheen: 0, rim: 0, dark: 0 });
    expect(bare.filter((l) => l.frame.includes('/flash-'))).toEqual([]);
    expect(bare.length).toBe(plain.length);
  });

  it('stands only while the aura does: with no rise, and on the tick the safety ends, the rig is as painted', () => {
    expect(paint({}, now, GILT)).toEqual(plain);
    expect(paint(risen, 300 + life, GILT)).toEqual(paint({}, 300 + life));
  });
});
