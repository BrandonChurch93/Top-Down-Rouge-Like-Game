// The fit between the scene's kind `shape` (kit/REQUESTS.md R24) and the weapons' painters: each weapon's
// line is named by its id of the data, answers the geometry its rules lay and no other, and turns the scene's
// item into the item its painter reads.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, weapons } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { shapeFacts, weaponLines } from '../../../src/world/effects/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { AFTER, lightLeft, shapeLines } from '../../../src/world/effects/weapons';
import type { ShapePainters } from '../../../src/world/effects/weapons';

const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: 'base', t: 0, value: 0, flags: 0, ...over } as WorldItem);
type Seen = { who: string; item: WorldItem; brightness: number };
/** Painters that only say what they were given: the item, and the brightness their reader of the settings answers. */
function spies(seen: Seen[]): ShapePainters {
  const spy = (who: string) => (s?: (sink?: WorldSink) => EffectSettings): WorldPainter => (it, sink) => { seen.push({ who, item: it, brightness: s ? s(sink).brightness : 1 }); };
  return {
    greatsword: spy('greatsword'), lance: spy('lance'), sunder: spy('sunder'), flail: spy('flail'), arrow: () => spy('arrow')(), fireballBlast: spy('blast'),
    fireballFlight: spy('flight'), horn: spy('horn'), bulwark: spy('bulwark'), bell: spy('bell'), censer: spy('censer'),
  };
}
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const FACTS = { fireballHitTicks: 12, fireballLobShare: 0.5, sunderLifeTicks: 8 };
function lay(look: string, it: Partial<WorldItem>, now: number): Seen[] {
  const seen: Seen[] = [];
  const line = shapeLines(spies(seen), bright, FACTS).find((l) => l.look === look);
  if (!line) throw new Error(`no line for ${look}`);
  line.painter(item({ look, ...it }), { now, add: () => { throw new Error('no stand-in shape'); }, picture: () => undefined });
  return seen;
}

describe('the lines of the weapons', () => {
  it('each is named by a weapon id of the data, once; the Blight Curse, which lays no shape, has none', () => {
    const looks = shapeLines(spies([]), bright, FACTS).map((l) => l.look);
    expect(new Set(looks).size).toBe(looks.length);
    for (const l of looks) expect(Object.keys(weapons)).toContain(l);
    expect(looks).not.toContain('blight_curse');
    expect(looks.sort()).toEqual(['censer', 'fireball', 'frost_horn', 'greatsword', 'iron_bulwark', 'knight_lance', 'longbow', 'spiked_flail', 'thunder_bell']);
  });
  it('the numbers of the fit are read from the data by name', () => {
    const f = shapeFacts();
    expect(f.fireballHitTicks).toBe(ticksOf(settingNumber('w_fireball_hit_s')));
    expect(f.sunderLifeTicks).toBe(ticksOf(settingNumber('w_lance_hit_s')));
    expect(f.fireballLobShare).toBeCloseTo(settingNumber('w_fireball_lob_s') / (settingNumber('w_fireball_lob_s') + settingNumber('w_fireball_windup_s')), 12);
  });
  it('over a book with no frame every line lays nothing and throws nothing', () => {
    const none: FrameBook = () => null;
    for (const l of weaponLines(none)) {
      for (const shape of ['circle', 'capsule', 'sector', 'ring', 'box']) {
        l.painter(item({ look: l.look, shape, x2: 3, size: 1, arc: 1, state: 'live', stateSince: 0, until: 9 }), { now: 4, add: () => { throw new Error('no stand-in shape'); }, picture: () => { throw new Error('laid a picture without a frame'); } });
      }
    }
  });
});

describe('a line answers the geometry its rules lay', () => {
  it('the Greatsword and the Frost Horn a sector, the Lance and the arrow a capsule, the others a circle', () => {
    const want: Record<string, string> = { greatsword: 'sector', frost_horn: 'sector', knight_lance: 'capsule', longbow: 'capsule', spiked_flail: 'circle', iron_bulwark: 'circle', thunder_bell: 'circle', censer: 'circle', fireball: 'circle' };
    for (const [look, shape] of Object.entries(want)) {
      for (const s of ['circle', 'capsule', 'sector', 'ring', 'box']) {
        const seen = lay(look, { shape: s, state: 'live', stateSince: 0, until: 20 }, 15);
        // the Lance answers a circle too: the burst its evolved line ends in (below)
        if (look === 'knight_lance' && s === 'circle') continue;
        expect(seen.length, `${look} on ${s}`).toBe(s === shape ? 1 : 0);
      }
    }
  });
  it("the Sunder's one-tick circle at the lane's end is the burst's and not a thrust: its share of life is counted from the tick it was laid", () => {
    const circle = { shape: 'circle', stateSince: 5, until: 5, t: 1 };
    const first = lay('knight_lance', circle, 5);
    expect(first.map((s) => s.who)).toEqual(['sunder']);
    expect(first[0]!.item.t).toBe(0);
    // let go by the rules and listed on by the scene: the burst goes on, by the ticks since it was laid
    const later = lay('knight_lance', { ...circle, endAt: 5 }, 9);
    expect(later.map((s) => s.who)).toEqual(['sunder']);
    expect(later[0]!.item.t).toBeCloseTo(4 / FACTS.sunderLifeTicks);
    expect(later[0]!.brightness).toBe(1);
    // its life over, nothing; a circle that names no tick, nothing
    expect(lay('knight_lance', { ...circle, endAt: 5 }, 5 + FACTS.sunderLifeTicks)).toEqual([]);
    expect(lay('knight_lance', { shape: 'circle' }, 9)).toEqual([]);
  });
});

describe('a shape the rules let go', () => {
  const cut = { shape: 'sector', arc: 1, stateSince: 10, until: 19 };
  it('keeps its whole light while it is listed', () => {
    expect(lightLeft(item(cut), { now: 15 })).toBe(1);
    expect(lay('greatsword', cut, 15)[0]!.brightness).toBe(1);
  });
  it('goes out over a share of its own life after its last tick, and is not laid when nothing is left', () => {
    const life = 10, span = life * AFTER.share;
    const gone = { ...cut, t: 1, endAt: 19 };
    expect(lay('greatsword', gone, 19)[0]!.brightness).toBe(1);
    expect(lay('greatsword', gone, 19 + span / 2)[0]!.brightness).toBeCloseTo(0.5, 12);
    expect(lay('greatsword', gone, 19 + span)).toEqual([]);
    expect(lay('greatsword', gone, 19 + span * 3)).toEqual([]);
  });
  it('a hit of one tick still fades over a tick', () => {
    expect(lightLeft(item({ stateSince: 7, until: 7, endAt: 7 }), { now: 7.5 })).toBeCloseTo(0.5, 12);
  });
  it('the fade is forgotten at the next item: a listed shape after a fading one has its whole light', () => {
    const seen: Seen[] = [];
    const line = shapeLines(spies(seen), bright, FACTS).find((l) => l.look === 'greatsword')!;
    const sink = { now: 21, add: () => undefined, picture: () => undefined };
    line.painter(item({ ...cut, endAt: 19 }), sink);
    line.painter(item({ ...cut, id: 2 }), sink);
    expect(seen.map((s) => s.brightness)).toEqual([0.6, 1]);
  });
  it('the ball of iron and the arrow of wood are where the rules say and nowhere after', () => {
    expect(lay('spiked_flail', { shape: 'circle', endAt: 30 }, 31)).toEqual([]);
    expect(lay('longbow', { shape: 'capsule', x2: 2, endAt: 30 }, 31)).toEqual([]);
    expect(lay('censer', { shape: 'circle', endAt: 30 }, 31)).toEqual([]);
  });
});

describe("the Longbow's arrow", () => {
  it('is where the capsule ends and points from where it began', () => {
    const [a] = lay('longbow', { shape: 'capsule', x: 1, y: 2, x2: 4, y2: 6, size: 0.1 }, 3);
    expect([a!.item.x, a!.item.y, a!.item.x2, a!.item.y2]).toEqual([4, 6, 1, 2]);
  });
});

describe('the Fireball', () => {
  // cast at 100; the blast hurts for 12 ticks, the last of them 141: it lands at 130. The ball is in the air for the last half of the tell: from 115.
  const one = { shape: 'circle', x: 5, y: 6, x2: 5, y2: 6, size: 2, stateSince: 100, until: 141 };
  it('shows no ball in the windup, then the ball, then the blast with the share of its own life', () => {
    expect(lay('fireball', { ...one, state: 'tell' }, 105)).toEqual([]);
    expect(lay('fireball', { ...one, state: 'tell' }, 120).map((s) => s.who)).toEqual(['flight']);
    const live = lay('fireball', { ...one, state: 'live', t: 0.9 }, 136);
    expect(live.map((s) => s.who)).toEqual(['blast']);
    expect(live[0]!.item.t).toBeCloseTo(0.5, 12);
    expect(lay('fireball', { ...one, state: 'live' }, 130)[0]!.item.t).toBe(0);
  });
  it('with no place it was thrown from, the ball falls straight onto its place, nose down, and is on it when it lands', () => {
    const early = lay('fireball', { ...one, state: 'tell' }, 115)[0]!.item, late = lay('fireball', { ...one, state: 'tell' }, 130)[0]!.item;
    expect(early.x).toBe(5);
    expect(early.y).toBeCloseTo(6 - AFTER.fallFrom * 2, 12);
    expect(late.y).toBeCloseTo(6, 12);
    expect(Math.atan2(early.y - early.y2, early.x - early.x2)).toBeCloseTo(Math.PI / 2, 12);
    expect(early.t).toBe(1);
  });
  it('with the place it was thrown from (x2, y2), the ball flies from there to its place', () => {
    const from = { ...one, x2: 1, y2: 6, state: 'tell' };
    const a = lay('fireball', from, 115)[0]!.item, b = lay('fireball', from, 122.5)[0]!.item, c = lay('fireball', from, 130)[0]!.item;
    expect([a.x, b.x, c.x]).toEqual([1, 3, 5]);
    expect([a.t, b.t, c.t]).toEqual([0, 0.5, 1]);
    expect([b.x2, b.y2]).toEqual([1, 6]);
  });
  it('after the rules let it go the blast is at its end', () => {
    expect(lay('fireball', { ...one, state: 'live', endAt: 141, t: 1 }, 143)[0]!.item.t).toBe(1);
  });
});
