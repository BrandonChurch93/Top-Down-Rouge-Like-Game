// The fit between the scene's kind `shape` (kit/REQUESTS.md R24) and the weapons' painters: each weapon's
// line is named by its id of the data, answers the geometry its rules lay and no other, and turns the scene's
// item into the item its painter reads.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { fusions, settingNumber, weapons } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { lookFor, register, unregister } from '../../../src/world/index';
import { curseLifeTicks, installEffects, mutationLines, shapeFacts, WAITS_ON_A_LOOK, weaponLines } from '../../../src/world/effects/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { AFTER, DIM_IN_MARK, TELL, lightLeft, listed, shapeLines } from '../../../src/world/effects/weapons';
import type { ShapePainters } from '../../../src/world/effects/weapons';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: 'base', t: 0, value: 0, flags: 0, ...over } as WorldItem);
type Seen = { who: string; item: WorldItem; brightness: number };
/** Painters that only say what they were given: the item, and the brightness their reader of the settings answers. */
function spies(seen: Seen[]): ShapePainters {
  const spy = (who: string) => (s?: (sink?: WorldSink) => EffectSettings): WorldPainter => (it, sink) => { seen.push({ who, item: it, brightness: s ? s(sink).brightness : 1 }); };
  return {
    // the reach's two painters (reach.ts; tests/world/effects/reach.test.ts holds them) say nothing here: this file reads what the blow's own painters are given
    greatswordReach: () => () => undefined, lanceBand: () => () => undefined,
    stormwardJump: spy('stormwardJump'),
    greatsword: spy('greatsword'), lance: spy('lance'), sunder: spy('sunder'), flail: spy('flail'), arrow: () => spy('arrow')(), fireballBlast: spy('blast'),
    fireballFlight: spy('flight'), horn: spy('horn'), bulwark: spy('bulwark'), bell: spy('bell'), censer: spy('censer'), curse: spy('curse'), unbrokenWave: spy('unbrokenWave'), unbrokenBlock: spy('unbrokenBlock'), pyre: spy('pyre'), stone: () => spy('stone')(), hatchet: () => spy('hatchet')(), hatchetBurst: spy('hatchetBurst'), glaive: () => spy('glaive')(), falcon: spy('falcon'), ray: spy('ray'), snare: spy('snare'), mire: spy('mire'), comet: spy('comet'), cathedralSmoke: spy('cathedralSmoke'), cathedralStar: spy('cathedralStar'), huntArrow: spy('huntArrow'), ice: spy('ice'), shatter: spy('shatter'), huntMark: spy('huntMark'),
  };
}
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const FACTS = { fireballHitTicks: 12, fireballLobShare: 0.5, sunderLifeTicks: 8, curseLifeTicks: 6 };
function lay(look: string, it: Partial<WorldItem>, now: number): Seen[] {
  const seen: Seen[] = [];
  const line = shapeLines(spies(seen), bright, FACTS).find((l) => l.look === look);
  if (!line) throw new Error(`no line for ${look}`);
  line.painter(item({ look, ...it }), { now, add: () => { throw new Error('no stand-in shape'); }, picture: () => undefined });
  return seen;
}

describe('the lines of the weapons', () => {
  it('each is named by a weapon id or a fusion id of the data, once: the ten weapons of the look sample that lay a shape, the Pyre Nova and the Rune Stones (the lead\'s order of Dec 6, 2026, 12:30 AM MT), the Cinder Hatchets and the Rime Glaive (his ruling of 4:30 AM MT), the Unbroken Charge (O961), the Storm Falcons, the Saint\'s Ray, the Iron Snares, the Comet Flail, the Cathedral of Dawn and The Wild Hunt (his order of Dec 9, 2026, 3:57 AM MT)', () => {
    const looks = shapeLines(spies([]), bright, FACTS).map((l) => l.look);
    expect(new Set(looks).size).toBe(looks.length);
    for (const l of looks) expect([...Object.keys(weapons), ...Object.keys(fusions)]).toContain(l);
    expect(looks.filter((l) => l in fusions)).toEqual(['unbroken_charge', 'comet_flail', 'cathedral_of_dawn', 'the_wild_hunt', 'stormward_snares', 'frostfire_maelstrom']);
    expect(looks.sort()).toEqual(['blight_curse', 'cathedral_of_dawn', 'censer', 'cinder_hatchets', 'comet_flail', 'fireball', 'frost_horn', 'frostfire_maelstrom', 'greatsword', 'iron_bulwark', 'iron_snares', 'knight_lance', 'longbow', 'plague_mire', 'pyre_nova', 'rime_glaive', 'rune_stones', 'saints_ray', 'spiked_flail', 'storm_falcons', 'stormward_snares', 'the_wild_hunt', 'thunder_bell', 'unbroken_charge']);
  });
  it('the numbers of the fit are read from the data by name', () => {
    const f = shapeFacts();
    expect(f.fireballHitTicks).toBe(ticksOf(settingNumber('w_fireball_hit_s')));
    expect(f.sunderLifeTicks).toBe(ticksOf(settingNumber('w_lance_hit_s')));
    expect(f.curseLifeTicks).toBe(curseLifeTicks());
    expect(f.curseLifeTicks).toBeGreaterThan(1);
    // a thread still shows when the next one leaves: the chain reads as a chain
    expect(f.curseLifeTicks).toBeGreaterThan(ticksOf(settingNumber('w_curse_jump_gap_s')));
    expect(f.fireballLobShare).toBeCloseTo(settingNumber('w_fireball_lob_s') / (settingNumber('w_fireball_lob_s') + settingNumber('w_fireball_windup_s')), 12);
  });
  it('over a book with no frame every line lays nothing and throws nothing; but the Saint\'s Ray, which is laid by code alone and asks no frame (ray.ts; tests/world/effects/ray.test.ts holds that it lays no picture), and the Plague Mire, which lays a pool of code where the pack holds no picture (the lead\'s yes of Dec 9, 2026, 9:11 AM MT, 4; mire.ts) and no picture', () => {
    const none: FrameBook = () => null;
    const coded = ['saints_ray'];
    const pooled = ['plague_mire'];
    for (const l of weaponLines(none)) {
      if (coded.includes(l.look)) continue;
      if (pooled.includes(l.look)) {
        const shapes: string[] = [];
        l.painter(item({ look: l.look, shape: 'circle', x2: 3, size: 1, arc: 1, state: 'live', stateSince: 0, until: 99 }), { now: 40, add: (shape) => { shapes.push(shape); }, picture: () => { throw new Error('laid a picture without a frame'); } });
        expect(shapes.length, l.look).toBeGreaterThan(0);
        expect(shapes.every((sh) => sh === 'disc'), l.look).toBe(true);
        continue;
      }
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
  it('the shape of a wind-up is not drawn at all: the Lance\'s lane and the Bulwark\'s circle in the phase tell lay nothing, listed or let go (WEAPONS 12)', () => {
    expect(TELL).toBe('tell');
    for (const [look, shape] of [['knight_lance', 'capsule'], ['knight_lance', 'circle'], ['iron_bulwark', 'circle']] as const) {
      for (const now of [0, 3, 7]) {
        expect(lay(look, { shape, state: TELL, stateSince: 0, until: 7 }, now), `${look} ${shape} at ${now}`).toEqual([]);
        expect(lay(look, { shape, state: TELL, stateSince: 0, until: 7, endAt: 7 }, 7 + now), `${look} ${shape} let go`).toEqual([]);
      }
    }
    // the blow itself is drawn from its first live tick
    expect(lay('knight_lance', { shape: 'capsule', state: 'live', stateSince: 8, until: 20 }, 8).length).toBe(1);
    expect(lay('iron_bulwark', { shape: 'circle', state: 'live', stateSince: 8, until: 20 }, 8).length).toBe(1);
    // a Fireball's tell is its flight and is drawn still (fireballOf)
    expect(lay('fireball', { shape: 'circle', state: TELL, stateSince: 0, until: 40, x2: 3 }, 30).length).toBeGreaterThan(0);
  });
  it('THE TELL BEFORE THE HIT is not painted as the blow (the weapons builder\'s row of Dec 6, 2026, 5:41 PM MT by the lead; his word of 5:57 PM MT: a shape of its own in the phase tell, the hit\'s whole shape, ending the tick before the first live tick): the Greatsword\'s sector, the Frost Horn\'s sector and the Pyre Nova\'s circle in that phase lay nothing of the cut, the gust or the ring', () => {
    for (const [look, shape] of [['greatsword', 'sector'], ['frost_horn', 'sector'], ['pyre_nova', 'circle'], ['pyre_nova', 'ring']] as const) {
      for (const form of ['base', 'evolved']) {
        for (const now of [0, 3, 7]) {
          expect(lay(look, { shape, form, state: TELL, stateSince: 0, until: 7, size: 2, arc: 1 }, now), `${look} ${shape} ${form} at ${now}`).toEqual([]);
          expect(lay(look, { shape, form, state: TELL, stateSince: 0, until: 7, endAt: 7, size: 2, arc: 1 }, 7 + now), `${look} ${shape} ${form} let go`).toEqual([]);
        }
      }
    }
    // the blow itself is drawn from its first live tick, as before
    expect(lay('greatsword', { shape: 'sector', state: 'live', stateSince: 8, until: 20, size: 2, arc: 1 }, 8).map((s) => s.who)).toEqual(['greatsword']);
    expect(lay('frost_horn', { shape: 'sector', state: 'live', stateSince: 8, until: 20, size: 2, arc: 1 }, 8).map((s) => s.who)).toEqual(['horn']);
    expect(lay('pyre_nova', { shape: 'ring', state: 'live', stateSince: 8, until: 20, size: 2, size2: 1 }, 8).map((s) => s.who)).toEqual(['pyre']);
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
  it('the player\'s slider dims a fading shape too: its painter reads the slider\'s share times what is left (row O4123; game-plan/GAME-PLAN-settings.md l.34)', () => {
    // A reader under the whole, of this case alone (as `dim` of tests/world/effects/reach.test.ts l.39): under the reader of the whole, which the other cases of this file ride, the product and what is left are one number.
    // PICK: the share of this reader is the test's own, a place the slider allows (game-plan/GAME-PLAN-settings.md l.34: 25 to 100, step 5); the plan names no share for a test. To undo: any other place of the slider under the whole.
    const dim = (): EffectSettings => ({ blood: true, brightness: 0.5 });
    const seen: Seen[] = [];
    const line = shapeLines(spies(seen), dim, FACTS).find((l) => l.look === 'greatsword')!;
    const gone = item({ ...cut, endAt: 19 }), sink = { now: 21, add: () => undefined, picture: () => undefined };
    line.painter(gone, sink);
    expect(seen[0]!.brightness).toBeCloseTo(dim().brightness * lightLeft(gone, sink), 12);
  });
  it('the ball of iron and the arrow of wood are where the rules say and nowhere after', () => {
    expect(lay('spiked_flail', { shape: 'circle', endAt: 30 }, 31)).toEqual([]);
    expect(lay('longbow', { shape: 'capsule', x2: 2, endAt: 30 }, 31)).toEqual([]);
    expect(lay('censer', { shape: 'circle', endAt: 30 }, 31)).toEqual([]);
  });
});

describe("the Blight Curse's thread", () => {
  // one capsule of radius 0 a strike, listed on the strike's one tick (40) and kept on by the scene with endAt
  const thread = { shape: 'capsule', x: 1, y: 2, x2: 4, y2: 6, size: 0, stateSince: 40, until: 40, t: 1 };
  it('answers a capsule alone, with the two ends as the rules lay them and the share of its own shown life', () => {
    const first = lay('blight_curse', thread, 40);
    expect(first.map((s) => s.who)).toEqual(['curse']);
    expect([first[0]!.item.x, first[0]!.item.y, first[0]!.item.x2, first[0]!.item.y2, first[0]!.item.t]).toEqual([1, 2, 4, 6, 0]);
    const later = lay('blight_curse', { ...thread, endAt: 40 }, 43);
    expect(later[0]!.item.t).toBeCloseTo(3 / FACTS.curseLifeTicks, 12);
    expect(lay('blight_curse', { ...thread, shape: 'circle' }, 40)).toEqual([]);
  });
  it('is over after its life, listed or let go, and is not shown where the tick it was laid cannot be told', () => {
    expect(lay('blight_curse', { ...thread, endAt: 40 }, 40 + FACTS.curseLifeTicks)).toEqual([]);
    expect(lay('blight_curse', thread, 40 + FACTS.curseLifeTicks)).toEqual([]);
    expect(lay('blight_curse', { shape: 'capsule', x2: 2 }, 3)).toEqual([]);
  });
  it('a return, both ends on the one body, is given to the painter as it is', () => {
    const [r] = lay('blight_curse', { ...thread, x2: 1, y2: 2 }, 41);
    expect([r!.item.x, r!.item.y, r!.item.x2, r!.item.y2]).toEqual([1, 2, 1, 2]);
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

describe('R88: the looks that are held down inside a danger mark say so on their painter (src/contracts/world.ts, WorldPainter.dimInMark)', () => {
  const none: FrameBook = () => null;
  /** What installEffects names, as the register is given it: kind|look -> the painter. */
  const named = (): Map<string, WorldPainter> => {
    const out = new Map<string, WorldPainter>();
    installEffects({ paint: (_pack, kind, look, _form, painter) => { out.set(_form === '*' ? `${kind}|${look}` : `${kind}|${look}|${_form}`, painter); }, frameInfo: none, ANY: '*' });
    return out;
  };
  it('the plan\'s list (game-plan/BALANCE-weapons.md l.1208: "must hold their brightness down inside a mark: Greatsword (Crimson Oath circle), Knight\'s Lance (Sunderlance line and burst), Fireball, ... Frost Horn, Iron Bulwark, Thunder Bell, ... Censer"): the seven looks of it this folder paints, the Lance\'s two pictures under its one look', () => {
    // and the Rune Stones, which the plan's line does not name: a working pick of the lead (Dec 7, 2026, 1:13 AM MT, on the sheet of row O1895)
    // the Storm Falcons, the same line's "Storm Falcons (Storm Eagles' bolts)", are NOT listed whole: their evolved form alone says the word (falcons.ts, FALCON_HELD_FORM; tests/world/effects/falcons.test.ts)
    // and the Saint's Ray, the same line's "Saint's Ray", whole (ray.ts; tests/world/effects/ray.test.ts)
    // and the Plague Mire, the same line's "Plague Mire", whole (mire.ts; tests/world/effects/mire.test.ts)
    // and the Comet Flail, of the same line's "and all six fusions", whole (comet.ts; tests/world/effects/comet.test.ts)
    // and the Cathedral of Dawn, of the same words, whole (cathedral.ts; tests/world/effects/cathedral.test.ts)
    // and The Wild Hunt, of the same words, whole (hunt.ts; tests/world/effects/hunt.test.ts)
    // and the Stormward Snares, of the same words, whole (weapons.ts, stormwardOf; tests/world/effects/stormward.test.ts)
    expect([...DIM_IN_MARK]).toEqual(['greatsword', 'knight_lance', 'fireball', 'pyre_nova', 'frost_horn', 'iron_bulwark', 'thunder_bell', 'censer', 'unbroken_charge', 'rune_stones', 'saints_ray', 'plague_mire', 'comet_flail', 'cathedral_of_dawn', 'the_wild_hunt', 'stormward_snares', 'frostfire_maelstrom']);
    expect(weaponLines(none).filter((l) => l.forms !== undefined).map((l) => [l.look, Object.keys(l.forms!)])).toEqual([['storm_falcons', ['evolved']]]);
    for (const p of Object.values(weaponLines(none).find((l) => l.look === 'storm_falcons')!.forms!)) expect(p.dimInMark).toBe(true);
    for (const l of weaponLines(none)) expect(l.painter.dimInMark, l.look).toBe(DIM_IN_MARK.includes(l.look) ? true : undefined);
    // the weapons of the opening that the plan's line does not name are drawn as they are
    for (const look of ['spiked_flail', 'longbow', 'blight_curse']) expect('dimInMark' in weaponLines(none).find((l) => l.look === look)!.painter, look).toBe(false);
  });
  it('the manager\'s BUILD-56 ("Inside a danger mark and round a drawn enemy shot the field effects of a mutation line draw at effect_in_mark_alpha"): every mutation line\'s shapes', () => {
    const lines = mutationLines(none);
    expect(lines.length).toBe(6);
    for (const l of lines) expect(l.painter.dimInMark, l.look).toBe(true);
  });
  it('the word reaches the register on the very painter it is given, on the kind `shape` alone: a death, a spark, a ring, a mark of a body, a swing and the trace say nothing', () => {
    const got = named();
    let shapes = 0;
    for (const [key, painter] of got) {
      const [kind, look, form] = key.split('|') as [string, string, string | undefined];
      if (kind === 'shape' && form === undefined) { shapes++; expect(painter.dimInMark, key).toBe(DIM_IN_MARK.includes(look) || look.startsWith('mutation_') ? true : undefined); }
      else if (kind === 'shape') {
        shapes++;
        const family = Object.keys(weapons).find(id => weapons[id]!.armoury['Evolved ID'] === look);
        if (family) {
          expect(form).toBe('evolved');
          expect(painter, look).toBe(got.get(`shape|${family}|evolved`) ?? got.get(`shape|${family}`));
        } else expect(painter.dimInMark, key).toBe(true);
      }
      else expect('dimInMark' in painter, key).toBe(false);
    }
    // a line: its painter for every form, and one more for each form it names a painter of its own for
    const handed = [...weaponLines(none), ...mutationLines(none)].filter((l) => !WAITS_ON_A_LOOK.includes(l.look));
    expect(shapes).toBe(handed.reduce((n, l) => n + 1 + Object.keys(l.forms ?? {}).length, Object.keys(weapons).length));
  });
  it('resolves each evolved cast by its own armoury line without redirecting base casts', () => {
    const got = named();
    for (const [family, data] of Object.entries(weapons)) {
      const id = data.armoury['Evolved ID']!;
      const evolved = got.get(`shape|${id}|evolved`)!;
      expect(evolved, id).toBeDefined();
      const base = got.get(`shape|${family}`)!;
      register('shape', family, '*', base);
      expect(lookFor('shape', family, 'evolved')).toBe(base);
      // A distinct forwarding function proves the named line, not the family fallback, won.
      const forward: WorldPainter = (item, sink) => evolved(item, sink);
      register('shape', id, 'evolved', forward);
      expect(lookFor('shape', family, 'evolved')).toBe(forward);
      expect(lookFor('shape', family, 'base')).toBe(base);
      unregister('shape', id, 'evolved');
      unregister('shape', family, '*');
    }
  });
  it('a look whose sheets wait on the lead\'s look is built and tested and NOT in the game\'s register (the lead, Dec 6, 2026, 2:27 and 3:29 AM MT: the Pyre Nova; Dec 9, 2026, 3:57 AM MT: the Storm Falcons, the Saint\'s Ray and the Iron Snares; 9:11 AM MT: the Plague Mire; 3:57 AM MT, the fusions: the Comet Flail and the Cathedral of Dawn); every other line is', () => {
    const got0 = named();
    // the Storm Falcons have left it, base and evolved together (the lead, Dec 9, 2026, 9:05 AM MT, row O2275; tests/world/effects/falcons.test.ts)
    // the Saint's Ray has left it, base and evolved together (my pick by the lead's Rule 24 of Dec 9, 2026, 1:08 PM MT; tests/world/effects/ray.test.ts)
    // the Pyre Nova has left it, base and evolved together (the lead's fx20 of Dec 9, 2026, 1:51 PM MT: "my hold is lifted; your pick stands"; tests/world/effects/pyre.test.ts)
    // the Iron Snares have left it, base and the Maw of the Pit together (my pick by the lead's Rule 24; the two parts in the shared pack since f7e6cb2c; tests/world/effects/snares.test.ts)
    // the Stormward Snares joined it and have left it: the word `bolt` of the rules and the scene's ground row stand on main since round B2 (817cc4b7; tests/world/effects/stormward.test.ts)
    // the Plague Mire has left it, base and the Drowned Fen together (my pick by the lead's Rule 24; the part's two frames in the shared pack since f7e6cb2c; tests/world/effects/mire.test.ts)
    // the Comet Flail has left it (my pick by the lead's Rule 24; its ten frames in the shared pack since f7e6cb2c; tests/world/effects/comet.test.ts)
    // the Cathedral of Dawn has left it (my pick by the lead's Rule 24; its one frame in the shared pack since f7e6cb2c; tests/world/effects/cathedral.test.ts)
    // the Frostfire Maelstrom joined it and has left it: the words `ice` and `fire` of the rules and its ice's two frames in the shared pack stand on main 57b00891 (tests/world/effects/maelstrom.test.ts)
    expect([...WAITS_ON_A_LOOK]).toEqual([]);
    expect(got0.has('shape|frostfire_maelstrom')).toBe(true);
    expect(got0.has('shape|stormward_snares')).toBe(true);
    expect(got0.has('shape|cathedral_of_dawn')).toBe(true);
    expect(got0.has('shape|comet_flail')).toBe(true);
    expect(got0.has('shape|pyre_nova')).toBe(true);
    expect(got0.has('shape|plague_mire')).toBe(true);
    expect(got0.has('shape|iron_snares')).toBe(true);
    expect(got0.has('shape|saints_ray')).toBe(true);
    expect(got0.has('shape|storm_falcons')).toBe(true);
    expect(got0.has('shape|storm_falcons|evolved')).toBe(true);
    const got = got0;
    for (const l of [...weaponLines(none), ...mutationLines(none)]) expect(got.has(`shape|${l.look}`), l.look).toBe(!WAITS_ON_A_LOOK.includes(l.look));
    expect(got.has('shape|rune_stones')).toBe(true);
    for (const look of WAITS_ON_A_LOOK) expect(weaponLines(none).filter((l) => l.look === look).length, look).toBe(1);
  });
  it('`listed` says the word and changes nothing the painter lays; nothing of this folder dims a picture by the word (the scene\'s sink does, to the pixel: the lead, Dec 4, 2026, 4:46 AM MT)', () => {
    const laid: unknown[][] = [];
    const sink = { now: 4, add: () => undefined, picture: (...a: unknown[]) => { laid.push(a); } } as unknown as WorldSink;
    const plain: WorldPainter = (it0, s) => s.picture('a/b', it0.x, it0.y, 1, 1, 0, 0xffffff, 0.8);
    plain(item({ x: 2, y: 3 }), sink);
    const said = listed((it0, s) => s.picture('a/b', it0.x, it0.y, 1, 1, 0, 0xffffff, 0.8));
    expect(said.dimInMark).toBe(true);
    said(item({ x: 2, y: 3 }), sink);
    expect(laid[1]).toEqual(laid[0]);
    // inside a mark or out of it the painter lays the same: it asks the sink nothing
    said(item({ x: 2, y: 3 }), { ...sink, inMark: () => true } as unknown as WorldSink);
    expect(laid[2]).toEqual(laid[0]);
  });
});
