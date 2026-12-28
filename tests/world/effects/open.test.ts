// The six weapons a run opens: each piece is laid on the shape its item carries, sized by the item over the
// setting its part.json names, and is a function of the item (and of the sink's `now`) alone.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import {
  BELL, BELL_PART, BELL_PART_SETTING, BULWARK, BULWARK_PART, BULWARK_PART_SETTING, CENSER, CENSER_PART, CENSER_PART_SETTING, CURSE, CURSE_PART, CURSE_PART_SETTING,
  CENSER_FRAME, FIREBALL, FIREBALL_ENDS_AT, FIREBALL_PAINT_REACH, FIREBALL_PART, FIREBALL_PART_SETTING, HORN, HORN_PART, HORN_PART_SETTING, bellBolt, bulwarkWave, censerSmoke, curseVine, fireballBlast, fireballFlight, hornGust,
} from '../../../src/world/effects/open';
import { censerTurnTicks, hornAnglesOfTheData, installEffects } from '../../../src/world/effects/index';
import fireballPart from '../../../assets-src/fx-fireball/part.json';
import hornPart from '../../../assets-src/fx-horn/part.json';
import bulwarkPart from '../../../assets-src/fx-bulwark/part.json';
import bellPart from '../../../assets-src/fx-bell/part.json';
import censerPart from '../../../assets-src/fx-censer/part.json';
import cursePart from '../../../assets-src/fx-curse/part.json';
import fireballPieces from '../../../assets-src/fx-fireball/pieces/index.json';
import hornPieces from '../../../assets-src/fx-horn/pieces/index.json';
import bulwarkPieces from '../../../assets-src/fx-bulwark/pieces/index.json';
import bellPieces from '../../../assets-src/fx-bell/pieces/index.json';
import censerPieces from '../../../assets-src/fx-censer/pieces/index.json';
import cursePieces from '../../../assets-src/fx-curse/pieces/index.json';
import { raised } from './flare-pairs';

// Every test of this file reads a carried file, the pack's register or the data: its time limit is a named number of its own (the lead's
// rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 ms for a test that reads a pack or a carried file; none stands on vitest's own).
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; ax: number; ay: number; add: boolean };
function run(painter: (item: WorldItem, sink: WorldSink) => void, item: WorldItem, now = 0): Laid[] {
  const laid: Laid[] = [];
  painter(item, {
    now,
    add: () => { throw new Error('a weapon piece lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, _tint, alpha, ax, ay, add) => { laid.push({ frame, x, y, sx, sy, rot, alpha, ax: ax ?? 0.5, ay: ay ?? 0.5, add: add === true }); },
  });
  return laid;
}
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const dim = (): EffectSettings => ({ blood: true, brightness: 0.5 });
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'trace', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);
// (with Flashing on the light is laid at its share and the paint under it raised by what the light gave up, held at 1: flare.ts, FLARE; `raised`, tests/world/effects/flare-pairs.ts)
const of = (l: Laid[], end: string): Laid[] => l.filter((p) => p.frame.endsWith(end));

const R_FIRE = settingNumber(FIREBALL_PART_SETTING), L_HORN = settingNumber(HORN_PART_SETTING), R_WAVE = settingNumber(BULWARK_PART_SETTING);
const R_BELL = settingNumber(BELL_PART_SETTING), R_SMOKE = settingNumber(CENSER_PART_SETTING), RANGE = settingNumber(CURSE_PART_SETTING);
// a book in the pack's manner: sizes in L for each part's setting, the anchors where the pieces' origins lie
const book: FrameBook = (name) => {
  if (name === `${FIREBALL_PART}/blast`) return { wL: R_FIRE * 2.5, hL: R_FIRE * 2.5, ax: 0.5, ay: 0.5 };
  if (name === `${FIREBALL_PART}/embers`) return { wL: R_FIRE * 2.2, hL: R_FIRE * 2.3, ax: 0.5, ay: 0.5 };
  if (name === `${FIREBALL_PART}/ball`) return { wL: R_FIRE, hL: R_FIRE * 0.4, ax: 0.8, ay: 0.5 };
  if (name.startsWith(`${HORN_PART}/`)) { const deg = Number(name.split('-').pop()); return { wL: L_HORN * 1.02, hL: 2 * L_HORN * Math.sin((deg * Math.PI) / 360), ax: 0, ay: 0.5 }; }
  if (name === `${BULWARK_PART}/wave`) return { wL: R_WAVE * 2.1, hL: R_WAVE * 2.2, ax: 0.5, ay: 0.5 };
  if (name === `${BELL_PART}/bolt`) return { wL: R_BELL * 2.4, hL: R_BELL * 5.8, ax: 0.5, ay: 1 };
  if (name === `${BELL_PART}/strike`) return { wL: R_BELL * 3.2, hL: R_BELL * 2.8, ax: 0.5, ay: 0.5 };
  if (name === CENSER_FRAME) return { wL: R_SMOKE * 1.85, hL: R_SMOKE * 1.84, ax: 0.5, ay: 0.5 };
  if (name === `${CURSE_PART}/vine`) return { wL: RANGE, hL: RANGE * 0.2, ax: 0.5, ay: 0.5 };
  if (name === `${CURSE_PART}/strike`) return { wL: RANGE * 0.5, hL: RANGE * 0.45, ax: 0.5, ay: 0.5 };
  return null;
};

describe('the parts name the settings the code reads', () => {
  it('each part.json sizes its pieces by the setting its painter is given, in the pack common', () => {
    const parts = [fireballPart, hornPart, bulwarkPart, bellPart, censerPart, cursePart];
    expect(parts.map((p) => p.size.setting)).toEqual([FIREBALL_PART_SETTING, HORN_PART_SETTING, BULWARK_PART_SETTING, BELL_PART_SETTING, CENSER_PART_SETTING, CURSE_PART_SETTING]);
    expect(parts.map((p) => p.part)).toEqual([FIREBALL_PART, HORN_PART, BULWARK_PART, BELL_PART, CENSER_PART, CURSE_PART]);
    for (const p of parts) { expect(p.pack).toBe('common'); expect(p.alpha).toBe('asis'); expect(p.anchor).toEqual([512, 512]); }
    // each setting is one number, and no rank's shape is larger than what the pieces were laid for
    expect(Math.max(...settingNumbers('w_fireball_radius_L'))).toBeLessThanOrEqual(R_FIRE);
    expect(Math.max(...settingNumbers('w_horn_length_L'))).toBeLessThanOrEqual(L_HORN);
    expect(Math.max(...settingNumbers('w_bulwark_radius_L'))).toBeLessThanOrEqual(R_WAVE);
    expect(Math.max(...settingNumbers('w_censer_radius_L'))).toBeLessThanOrEqual(R_SMOKE);
  });
  it('the pixels of each part.json are the pixels its cut script laid the shape at', () => {
    expect(fireballPart.size.px).toBe(fireballPieces.radiusPx);
    expect(hornPart.size.px).toBe(hornPieces.lengthPx);
    expect(bulwarkPart.size.px).toBe(bulwarkPieces.rimPx);
    expect(bellPart.size.px).toBe(bellPieces.radiusPx);
    expect(censerPart.size.px).toBe(censerPieces.rimPx);
    expect(cursePart.size.px).toBe(cursePieces.vinePx[0]);
  });
  it("the horn's pieces are bent for the angles of the data, a pair for each", () => {
    expect(hornPieces.angles).toEqual(hornAnglesOfTheData());
    // and the two halves of the second cut, the Frostfire Maelstrom's ice (cut_front.py; tests/world/effects/maelstrom.test.ts holds them)
    expect(hornPart.frames.map((f) => f.name).sort()).toEqual([...hornAnglesOfTheData().flatMap((d) => [`after-${d}`, `gust-${d}`]), 'front-a', 'front-b'].sort());
  });
  it('all six are named for the shapes the rules lay, each once', () => {
    const named: string[] = [];
    installEffects({ paint: (_pack, kind, look) => { if (kind === 'shape') named.push(look); }, frameInfo: book, ANY: '*' });
    for (const w of ['fireball', 'frost_horn', 'iron_bulwark', 'thunder_bell', 'censer', 'blight_curse']) expect(named.filter((n) => n === w)).toHaveLength(1);
  });
});

describe("the Fireball's blast and ball", () => {
  const r = settingNumbers('w_fireball_radius_L')[0]!;
  const paint = fireballBlast(book, bright, R_FIRE);
  const blast = (over: Partial<WorldItem>, p = paint): Laid[] => run(p, item({ x: 5, y: 6, size: r, ...over }));
  it('lays nothing without a radius or its frames', () => {
    expect(blast({ size: 0 })).toEqual([]);
    expect(run(fireballBlast(() => null, bright, R_FIRE), item({ size: r }))).toEqual([]);
  });
  it('is on the middle of the circle, sized by the radius over the setting, whole at fullBy and never larger', () => {
    const whole = of(blast({ t: FIREBALL.fullBy }), '/blast')[0]!;
    expect([whole.x, whole.y]).toEqual([5, 6]);
    // whole, the picture is laid so much smaller than it was cut that its farthest seen paint ends at the picked share of the circle (the lead's fx92)
    expect(whole.sx).toBeCloseTo(((R_FIRE * 2.5 * r) / R_FIRE) * (FIREBALL_ENDS_AT / FIREBALL_PAINT_REACH), 12);
    let before = 0;
    for (let i = 0; i <= 20; i++) {
      const b = of(blast({ t: i / 20 }), '/blast')[0];
      if (!b) continue;
      expect(b.sx).toBeLessThanOrEqual(whole.sx + 1e-9);
      expect(b.sx).toBeGreaterThanOrEqual(before - 1e-9);
      before = b.sx;
    }
    expect(of(blast({ t: 0 }), '/blast')[0]!.sx).toBeCloseTo(whole.sx * FIREBALL.from, 12);
  });
  it('thins to nothing at the end, when only its dying ring is left; the ring is not there at first', () => {
    expect(of(blast({ t: 0 }), '/embers')).toEqual([]);
    const last = blast({ t: 1 });
    expect(of(last, '/blast')).toEqual([]);
    expect(of(last, '/embers').map((p) => p.add)).toEqual([false, true]);
    expect(of(last, '/embers')[0]!.alpha).toBeCloseTo(raised(FIREBALL.embersEnd * FIREBALL.body, FIREBALL.embersEnd * FIREBALL.glow), 12);
    expect(of(blast({ t: FIREBALL.embersAt }), '/embers')[0]!.alpha).toBeCloseTo(raised(FIREBALL.body, FIREBALL.glow), 12);
  });
  it('is the same picture for the same item, and dimmer by the setting', () => {
    expect(blast({ t: 0.3 })).toEqual(blast({ t: 0.3 }));
    const a = of(blast({ t: 0.2 }), '/blast')[0]!, b = of(blast({ t: 0.2 }, fireballBlast(book, dim, R_FIRE)), '/blast')[0]!;
    expect(b.alpha).toBeCloseTo(a.alpha / 2, 12);
  });
  it('two blasts in two places are turned two ways', () => {
    expect(of(blast({ x: 5 }), '/blast')[0]!.rot).not.toBeCloseTo(of(blast({ x: 5.9 }), '/blast')[0]!.rot, 6);
  });
  it('the ball points the way it flies and rises over its place by the lob, highest half way', () => {
    const fly = fireballFlight(book, bright, R_FIRE);
    const at = (t: number): Laid => run(fly, item({ x: 4, y: 9, x2: 3.9, y2: 9, size: r, t }))[0]!;
    expect(at(0).y).toBeCloseTo(9, 12);
    expect(at(1).y).toBeCloseTo(9, 12);
    expect(at(0.5).y).toBeCloseTo(9 - FIREBALL.rise * r, 12);
    expect(at(0.5).rot).toBeCloseTo(0, 12);
    expect(at(0.5).x).toBe(4);
    const down = run(fly, item({ x: 4, y: 9, x2: 4, y2: 8.9, size: r, t: 0 }))[0]!;
    expect(down.rot).toBeCloseTo(Math.PI / 2, 12);
    expect(run(fly, item({ x: 4, y: 9, x2: 4, y2: 9, size: r, angle: 1.25 }))[0]!.rot).toBe(1.25);
    expect(run(fly, item({ x: 4, y: 9, size: 0 }))).toEqual([]);
  });
});

describe("the Frost Horn's gust", () => {
  const angles = hornAnglesOfTheData();
  const length = settingNumbers('w_horn_length_L')[0]!;
  const half = (settingNumbers('w_horn_angle_deg')[0]! * Math.PI) / 360;
  const paint = hornGust(book, bright, angles, L_HORN);
  const gust = (over: Partial<WorldItem>): Laid[] => run(paint, item({ x: 2, y: 3, size: length, angle: 0.7, arc: half, ...over }));
  it('lays nothing without a length, an angle, the angles of the data or its frames', () => {
    expect(gust({ size: 0 })).toEqual([]);
    expect(gust({ arc: 0 })).toEqual([]);
    expect(run(hornGust(book, bright, [], L_HORN), item({ size: length, arc: half }))).toEqual([]);
    expect(run(hornGust(() => null, bright, angles, L_HORN), item({ size: length, arc: half }))).toEqual([]);
  });
  it("lies with its point on the cone's point, along the cone's direction, with the piece of the cone's own angle", () => {
    const l = gust({ t: 0 });
    const deg = settingNumbers('w_horn_angle_deg')[0]!;
    for (const p of l) { expect([p.x, p.y]).toEqual([2, 3]); expect(p.rot).toBe(0.7); expect(p.ax).toBe(0); expect(p.frame.endsWith(`-${deg}`)).toBe(true); }
    const g = of(l, `gust-${deg}`)[0]!;
    expect(g.sx).toBeCloseTo((L_HORN * 1.02 * length) / L_HORN, 12);
    // no wider and no narrower than painted where the cone is the data's own
    expect(g.sy).toBeCloseTo((2 * L_HORN * Math.sin(half) * length) / L_HORN, 12);
  });
  it('takes the wider pair for the evolved cone', () => {
    const wide = settingNumber('w_horn_angle_deg_evolved');
    const l = gust({ arc: (wide * Math.PI) / 360, size: settingNumber('w_horn_length_L_evolved') });
    expect(l.every((p) => p.frame.endsWith(`-${wide}`))).toBe(true);
  });
  it.each([
    ['Chill', length, half],
    ['Freeze', L_HORN, settingNumber('w_horn_angle_deg_evolved') * Math.PI / 360],
  ] as const)('%s reaches the live sector front from the first hit through a moving turn', (_, reach, arc) => {
    // Use the untrimmed source frame: the cone ends at lengthPx, not the padded image edge.
    const span = hornPieces.canvas * L_HORN / hornPieces.lengthPx;
    const cast = hornGust(() => ({ wL: span, hL: span, ax: 0.5, ay: 0.5 }), bright, angles, L_HORN);
    const size = reach * 1.15;
    for (const t of [0, 0.1, 0.5, 1]) {
      const x = 2 + t, y = 3 - t, angle = 0.7 + t * Math.PI;
      const pieces = run(cast, item({ x, y, angle, arc, size, t }));
      expect(pieces.length).toBeGreaterThan(0);
      for (const p of pieces) {
        expect([p.x, p.y, p.rot]).toEqual([x, y, angle]);
        expect(p.sx * hornPieces.lengthPx / hornPieces.canvas).toBeCloseTo(size, 12);
        expect(p.sy).toBeCloseTo(p.sx, 12);
      }
    }
  });
  it('shows its dying gust only late, under the gust, growing to the end', () => {
    expect(gust({ t: HORN.fadeFrom }).filter((p) => p.frame.includes('/after'))).toEqual([]);
    const late = gust({ t: 1 });
    expect(late[0]!.frame.includes('/after')).toBe(true);
    expect(late[0]!.alpha).toBeCloseTo(raised(HORN.after * HORN.body, HORN.after * HORN.glow), 12);
    expect(late.filter((p) => p.frame.includes('/gust'))[0]!.alpha).toBeCloseTo(raised(HORN.fadeTo * HORN.body, HORN.fadeTo * HORN.glow), 12);
  });
});

describe("the Iron Bulwark's wave", () => {
  const paint = bulwarkWave(book, bright, R_WAVE);
  it("lies round its middle with its rim on the front the item gives, and grows only as the item's front does", () => {
    const small = run(paint, item({ x: 1, y: 2, size: R_WAVE / 4, t: 0.1 })), whole = run(paint, item({ x: 1, y: 2, size: R_WAVE, t: 0.1 }));
    expect(small.map((p) => p.add)).toEqual([false, true]);
    for (const p of [...small, ...whole]) expect([p.x, p.y, p.rot]).toEqual([1, 2, 0]);
    expect(whole[0]!.sx).toBeCloseTo(R_WAVE * 2.1, 12);
    expect(small[0]!.sx).toBeCloseTo(whole[0]!.sx / 4, 12);
    expect(run(paint, item({ size: R_WAVE, t: 0.4 }))[0]!.sx).toBe(run(paint, item({ size: R_WAVE, t: 0.2 }))[0]!.sx);
  });
  it('is whole until fadeFrom and thins to fadeTo; nothing without a front or its frame', () => {
    expect(run(paint, item({ size: 1, t: BULWARK.fadeFrom }))[0]!.alpha).toBeCloseTo(raised(BULWARK.body, BULWARK.glow), 12);
    expect(run(paint, item({ size: 1, t: 1 }))[0]!.alpha).toBeCloseTo(raised(BULWARK.fadeTo * BULWARK.body, BULWARK.fadeTo * BULWARK.glow), 12);
    expect(run(paint, item({ size: 0 }))).toEqual([]);
    expect(run(bulwarkWave(() => null, bright, R_WAVE), item({ size: 1 }))).toEqual([]);
  });
});

describe("the Thunder Bell's bolt", () => {
  // the span's ticks by name, as index.ts hands them (since Dec 12, 2026: the keeper's row O2879)
  const paint = bellBolt(book, bright, R_BELL, ticksOf(settingNumber('w_bell_hit_s')));
  const bolt = (t: number): Laid[] => run(paint, item({ x: 7, y: 8, size: R_BELL, t }));
  it('stands upright with its foot on the place, over its strike on the ground', () => {
    const l = bolt(0);
    expect(l.map((p) => p.frame.split('/')[1])).toEqual(['strike', 'strike', 'bolt', 'bolt']);
    const b = of(l, '/bolt')[0]!;
    expect([b.x, b.y, b.rot, b.ay]).toEqual([7, 8, 0, 1]);
    expect(b.sy).toBeCloseTo(R_BELL * 5.8, 12);
  });
  // CHANGED Dec 12, 2026 (the keeper's row O2879; tests/world/effects/bell-reads.test.ts holds how the bolt leaves): this
  // clause said "and is gone before the strike is" by the share BELL.boltGone, which is no more: the bolt leaves in even
  // steps to the life's last tick and goes out WITH its strike there, never after it.
  it('flickers: the one piece is laid mirrored from the flip on, and goes out with the strike at the life\'s end', () => {
    expect(of(bolt(0), '/bolt')[0]!.sx).toBeGreaterThan(0);
    expect(of(bolt(BELL.flip), '/bolt')[0]!.sx).toBeLessThan(0);
    expect(of(bolt(BELL.wholeThrough), '/bolt')[0]!.alpha).toBe(of(bolt(0), '/bolt')[0]!.alpha);
    expect(of(bolt(1), '/bolt')).toEqual([]);
    expect(of(bolt(1), '/strike')).toEqual([]);
  });
  it('the strike grows from its share to its share of the radius and lies on the place', () => {
    const s0 = of(bolt(0), '/strike')[0]!, s1 = of(bolt(0.9), '/strike')[0]!;
    expect([s0.x, s0.y]).toEqual([7, 8]);
    expect(s0.sx).toBeCloseTo(R_BELL * 3.2 * BELL.from, 12);
    expect(s1.sx).toBeGreaterThan(s0.sx);
    expect(run(paint, item({ size: 0 }))).toEqual([]);
  });
});

describe("the Censer's circle of smoke", () => {
  const turn = censerTurnTicks();
  const MOST = settingNumber('weapon_ground_alpha_max');
  const paint = censerSmoke(book, bright, R_SMOKE, turn, MOST);
  const smoke = (t: number, now: number): Laid[] => run(paint, item({ x: 3, y: 3, size: settingNumbers('w_censer_radius_L')[0]!, t }), now);
  it('is smoke and nothing else: one picture laid once round the knight, as paint, never added (the lead\'s order of Dec 3, 2026, 2:35 PM MT)', () => {
    for (const [t, now] of [[0, 0], [0.5, 9], [1, 40]] as const) {
      const l = smoke(t, now);
      expect(l.map((p) => p.frame)).toEqual([CENSER_FRAME]);
      expect(l.map((p) => p.add)).toEqual([false]);
      expect([l[0]!.x, l[0]!.y]).toEqual([3, 3]);
    }
    expect(smoke(0, 0)[0]!.sx).toBeCloseTo((R_SMOKE * 1.85 * settingNumbers('w_censer_radius_L')[0]!) / R_SMOKE, 12);
  });
  it('its picture is the curls that draw the reach (BUILD-37 4): the frame is in the part, and the first take with its closed rim and the wisps cut from it are in the pack no more (measured on the pixels in censer-curls.test.ts)', () => {
    const names = censerPart.frames.map((f) => f.name);
    expect(CENSER_FRAME).toBe(`${CENSER_PART}/curls`);
    expect(names).toContain('curls');
    expect(names).not.toContain('smoke');
    expect(names).not.toContain('wisps');
    expect(censerPieces.curls.curls).toBeGreaterThan(1);
  });
  it('stands at its share under the plan\'s most for a ground effect on the tick of its damage and at its rest share before the next, never fainter between', () => {
    const sum = (l: Laid[]): number => l.reduce((a, p) => a + p.alpha, 0);
    expect(sum(smoke(0, 0))).toBeCloseTo(MOST * CENSER.under, 12);
    expect(CENSER.under).toBeLessThan(1);
    expect(sum(smoke(1, 0))).toBeCloseTo(MOST * CENSER.under * CENSER.rest, 12);
    expect(sum(smoke(0.5, 0))).toBeGreaterThanOrEqual(sum(smoke(1, 0)) - 1e-12);
    expect(sum(smoke(0.5, 0))).toBeLessThanOrEqual(sum(smoke(0, 0)) + 1e-12);
  });
  it('never passes the plan\'s most opacity of a ground effect on any place: its one lay is at the most or under (BALANCE-weapons.md l.1211)', () => {
    for (const t of [0, 0.1, 0.25, 0.5, 0.75, 1]) {
      const l = smoke(t, 7);
      expect(l.length).toBe(1);
      expect(l[0]!.alpha, String(t)).toBeLessThanOrEqual(MOST + 1e-12);
    }
    // a brighter slider than whole does not lift it, a cap of nothing lays nothing
    const loud = censerSmoke(book, () => ({ blood: true, brightness: 4 }), R_SMOKE, turn, MOST);
    expect(run(loud, item({ x: 3, y: 3, size: R_SMOKE, t: 0 }), 0).reduce((a, p) => a + p.alpha, 0)).toBeLessThanOrEqual(MOST + 1e-12);
    expect(run(censerSmoke(book, bright, R_SMOKE, turn, 0), item({ x: 3, y: 3, size: R_SMOKE, t: 0 }), 0)).toEqual([]);
  });
  it('turns by the tick of the rules and by nothing else: once in the ticks it is given', () => {
    expect(smoke(0, 0)[0]!.rot).toBe(0);
    expect(smoke(0, turn / 4)[0]!.rot).toBeCloseTo(Math.PI / 2, 12);
    expect(smoke(0.3, 17)).toEqual(smoke(0.3, 17));
    expect(turn).toBeGreaterThan(0);
    expect(Number.isInteger(turn)).toBe(true);
  });
});

describe("the Blight Curse's vine", () => {
  const paint = curseVine(book, bright, RANGE);
  const vine = (over: Partial<WorldItem>): Laid[] => run(paint, item({ x: 1, y: 1, x2: 1 + RANGE * 0.8, y2: 1, t: CURSE.outBy, ...over }));
  it('lays no vine where the two bodies are one place (a return: the strike alone, flashes.test.ts), and nothing without its frames', () => {
    expect(vine({ x2: 1, y2: 1 }).map((p) => p.frame)).toEqual([`${CURSE_PART}/strike`, `${CURSE_PART}/strike`]);
    expect(run(curseVine(() => null, bright, RANGE), item({ x2: 2 }))).toEqual([]);
  });
  it('once out it spans the two bodies end to end, as thick as painted, along their line, the strike on the struck body', () => {
    const l = vine({});
    const lengths = of(l, '/vine').filter((p) => !p.add);
    const from = Math.min(...lengths.map((p) => p.x - p.sx / 2)), to = Math.max(...lengths.map((p) => p.x + p.sx / 2));
    expect(from).toBeCloseTo(1, 12);
    expect(to).toBeCloseTo(1 + RANGE * 0.8, 12);
    for (const p of lengths) { expect(Math.abs(p.sy)).toBeCloseTo(RANGE * 0.2, 12); expect(p.rot).toBeCloseTo(0, 12); expect(p.y).toBeCloseTo(1, 12); }
    const s = of(l, '/strike')[0]!;
    expect([s.x, s.y]).toEqual([1 + RANGE * 0.8, 1]);
  });
  it('a long jump is whole lengths end to end, every other one upside down; no length is stretched to twice its painting', () => {
    const lengths = of(vine({ x2: 1 + RANGE * 2.4 }), '/vine').filter((p) => !p.add);
    expect(lengths.length).toBe(2);
    expect(lengths[0]!.sy).toBeGreaterThan(0);
    expect(lengths[1]!.sy).toBeLessThan(0);
    expect(lengths[0]!.x + lengths[0]!.sx / 2).toBeCloseTo(lengths[1]!.x - lengths[1]!.sx / 2, 12);
    for (const p of lengths) expect(p.sx / RANGE).toBeLessThan(2);
  });
  it('grows from the body it leaves: no strike before it arrives; thins to fadeTo at the end', () => {
    expect(of(vine({ t: CURSE.outBy / 4 }), '/strike')).toEqual([]);
    expect(of(vine({ t: CURSE.outBy / 4 }), '/vine')[0]!.alpha).toBeLessThan(raised(CURSE.body, CURSE.glow));
    expect(of(vine({ t: 1 }), '/vine')[0]!.alpha).toBeCloseTo(raised(CURSE.fadeTo * CURSE.body, CURSE.fadeTo * CURSE.glow), 12);
  });
  it('lies along any line: straight down it is turned a quarter', () => {
    const down = of(vine({ x2: 1, y2: 1 + RANGE }), '/vine')[0]!;
    expect(down.rot).toBeCloseTo(Math.PI / 2, 12);
    expect(down.x).toBeCloseTo(1, 12);
  });
});
