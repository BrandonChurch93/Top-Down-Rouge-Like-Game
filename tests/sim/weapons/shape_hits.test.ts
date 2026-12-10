// THE DOOR `WeaponsModule.shapeHits` (the mapper's row O580; the lead's ruling of Dec 5, 2026, 4:39 AM MT;
// src/sim/contract/modules.ts, WeaponsModule.shapeHits; src/sim/contract/shapes.ts, `shapeHits`): is this
// shape of state.shapes a box of a rider's weapon that hits, as it stands in the list? The contract's
// sentence, word for word the weapons' own of 4:42 AM MT: "True for a box that hits; a field that stands
// between its beats stays true. False for a picture that hits nothing, whatever its `phase` says (a mutation
// line's pushed path, flash and searched circle; a thread of no width; a flight that hits nothing), and for
// a shape in its tell or armed."
// Every answer is asked the one way a rule that is not the weapons' asks it: `shapeHits(state, ctx, shape)`
// of the contract, on the weapons' real shapes, on the tick they were written. WHICH SHAPE IS A PICTURE is
// said here once, by the name the weapon gives it (`PICTURES` below: names, no number of the game), and
// each picture's own describe shows why it is one where the shape itself shows it.
// Every number is read from the data or from the state.
import { describe, expect, it, vi } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { catalogue, fusions, settingNumber, settings, weapons as weaponRows } from '../../../src/data/index';
import { hashState, shapeHits } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, WeaponShape } from '../../../src/sim/contract/index';
import { DEG, LEFT, facingAngle } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId, power } from '../../../src/sim/weapons/mutation';
import { planWord, planWords } from '../../../src/sim/weapons/plan_words';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { checkRows, forward, fusionRow, rideStraight, run, still, weaponFixture } from './helper';
import type { CheckRow, Form, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/**
 * THE PICTURES: the shapes that hit nothing though their phase says 'live', by the id they are said under
 * and the first word of the name the weapon gives them. `flight`: a picture only while it is a shot in
 * flight (WeaponShape.flight); landed, the same shape is the strike's own area.
 */
const PICTURES: { weapon: string; word: string; flight?: true; why: string }[] = [
  { weapon: mutationId('steel'), word: 'pushed', why: 'the path a pushed body takes: it shows where the pulse sent it and hits nothing' },
  { weapon: mutationId('storm'), word: 'arc', why: 'a leap of the arc: two ends and no width' },
  { weapon: mutationId('storm'), word: 'jump', why: 'a jump of the arc: two ends and no width' },
  { weapon: mutationId('holy'), word: 'glory', why: 'the flash on a chosen body: a direct hit with no place on the ground' },
  { weapon: mutationId('blight'), word: 'puff', why: 'the circle the puff searches: it marks the nearest few in it, not every body in it' },
  { weapon: mutationId('blight'), word: 'spread', why: 'the circle the spread searches round a corpse: the nearest few, not every body in it' },
  { weapon: 'blight_curse', word: 'thread', why: 'a strike of a curse as a thread: two ends and no width' },
  { weapon: 'storm_falcons', word: 'dive', flight: true, why: 'a falcon in flight hits nothing until it lands' },
  { weapon: 'the_wild_hunt', word: 'dive', flight: true, why: 'the Hunt\'s falcon in flight hits nothing until it lands' },
  { weapon: 'the_wild_hunt', word: 'mark', why: 'the circle of a mark on a marked body: it shows which body the arrows home on and hits nothing' },
];

/** The name a weapon gave a shape of the list: the weapons keep it beside the shape's id (build.own.shapeIds, frame.ts). */
function nameOf(fx: Fixture, shape: WeaponShape): string {
  const ids = fx.state.build.own['shapeIds'] as Record<string, number>;
  const lead = `${shape.weapon}|`;
  const key = Object.keys(ids).find((k) => k.startsWith(lead) && ids[k] === shape.id);
  expect(key, `the shape ${shape.id} of ${shape.weapon} has a name`).toBeDefined();
  return key!.slice(lead.length);
}

/** The first word of a name: its letters before the first sign or figure. */
const wordOf = (name: string): string => /^[A-Za-z]*/.exec(name)![0];

/** The picture a shape is, or none. */
function pictureOf(fx: Fixture, shape: WeaponShape) {
  const word = wordOf(nameOf(fx, shape));
  return PICTURES.find((p) => p.weapon === shape.weapon && p.word === word && (p.flight !== true || shape.flight === true));
}

/** What the door is asked to say of a shape of the list: the contract's sentence. */
const asked = (fx: Fixture, shape: WeaponShape): boolean => shape.phase === 'live' && pictureOf(fx, shape) === undefined;

/** One shape as it was seen, with the door's answer on its tick. */
interface Seen { shape: WeaponShape; name: string; word: string; answer: boolean; asked: boolean; tick: number }

/** Step 7 alone for `ticks` ticks, as helper.ts's `run`; after each, every shape of the list is asked of the door. */
function watch(fx: Fixture, ticks: number, each?: (fx: Fixture) => void, seen: Seen[] = []): Seen[] {
  run(fx, ticks, (f) => {
    // The shapes the tick before wrote, as a rule of the next tick meets them (the Glamour reads in step 6).
    for (const shape of f.state.shapes) {
      const name = nameOf(f, shape);
      seen.push({ shape: { ...shape }, name, word: wordOf(name), answer: shapeHits(f.state, f.ctx, shape), asked: asked(f, shape), tick: f.state.clock.tick });
    }
    each?.(f);
  });
  return seen;
}

/** A span every weapon starts an attack in, and a snare's whole armed life (contract3.test.ts, `span`). */
const span = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_armed_s'));
const reach = settingNumber('aim_reach_nearest_L');
const body = settingNumber('rider_body_radius_L');
const cap = settingNumber('rank_cap');

/** Still bodies for every weapon to act on (contract3.test.ts, `field`). */
function field(fx: Fixture): Enemy[] {
  const facing = forward(fx).x;
  const jaw = facingAngle(fx.state) + LEFT * planWords('w_snares_ring_deg_evolved')[0]! * DEG;
  const ring = planWord('w_snares_ring_L_evolved');
  return [
    still(fx, body * facing, 0),
    still(fx, (reach / 2) * facing, 0),
    still(fx, 0, body + body),
    still(fx, -planWord('w_snares_line_first_L') * facing, 0),
    still(fx, cos(jaw) * ring, sin(jaw) * ring),
  ];
}

interface Carried { id: string; row: CheckRow }
/** Every weapon at its first rank and its evolved row, and every fusion that has a file. */
const CARRIED: Carried[] = [
  ...Object.keys(weaponRows).flatMap((id) => [checkRows(id)[0]!, checkRows(id).at(-1)!].map((row) => ({ id, row }))),
  ...Object.keys(fusions).filter((id) => WEAPONS[id] !== undefined).map((id) => ({ id, row: fusionRow(id) })),
];

const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
const lines = [...new Set(pool.map((id) => factsOf(id)!.element.toLowerCase()))];
/** The stages by their order (mutation.test.ts, AT): carried at the first rank, at the middle rank, evolved. */
const AT: [number, Form][] = [[checkRows(pool[0]!)[0]!.rank, 'base'], [Math.ceil(cap / 2), 'base'], [cap, 'evolved']];

/** A run that carries a line's weapon at the rank and form of a stage, the line shown (mutation.test.ts, `line`). */
function line(name: string, stage: number): WeaponFixture {
  const [rank, form] = AT[stage - 1]!;
  const fx = weaponFixture(pool.find((id) => factsOf(id)!.element.toLowerCase() === name)!, rank, form);
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  return fx;
}

/** A hit that took the knight's health, as the lines read it (mutation.ts: stats.hitsTaken rose since the tick before). */
const hurt = (fx: Fixture) => { fx.state.stats.hitsTaken += 1; };

const tuple = (name: string) => (settings as Record<string, { value: unknown }>)[name]!.value as number[];

describe('the door is filled', () => {
  it('the weapons\' module holds shapeHits, and the contract\'s reader gives its answer', () => {
    expect(typeof weapons.shapeHits).toBe('function');
    const fx = weaponFixture(pool[0]!, cap, 'base');
    field(fx);
    const seen = watch(fx, span(fx));
    expect(seen.length).toBeGreaterThan(0);
    run(fx, 1);
    for (const shape of fx.state.shapes) expect(shapeHits(fx.state, fx.ctx, shape)).toBe(weapons.shapeHits!(fx.state, shape));
  });
});

describe('every carried weapon: a shape in its tell or armed hits nothing, a live box hits, a picture does not', () => {
  const phases = new Set<string>();
  const pictures = new Set<string>();

  for (const c of CARRIED) {
    it(`${c.id}, ${c.row.label}: every shape of a ride among still bodies is answered as the contract's sentence asks`, () => {
      const fx = weaponFixture(c.id, c.row.rank, c.row.form);
      field(fx);
      const seen = watch(fx, span(fx));
      expect(seen.length, 'the ride shows a shape').toBeGreaterThan(0);
      for (const s of seen) {
        expect(s.answer, `${c.id} ${s.name}, ${s.shape.phase}${s.shape.flight ? ', in flight' : ''}, tick ${s.tick}`).toBe(s.asked);
        phases.add(s.shape.phase);
        if (s.shape.phase === 'live' && !s.asked) pictures.add(`${s.shape.weapon} ${s.word}`);
      }
      // A weapon of no picture: every live shape is a box that hits.
      if (!PICTURES.some((p) => p.weapon === c.id)) expect(seen.filter((s) => s.shape.phase === 'live').every((s) => s.answer)).toBe(true);
    });
  }

  it('the rides above showed a tell, an armed shape and a live one, and every picture of a carried weapon', () => {
    expect([...phases].sort()).toEqual(['armed', 'live', 'tell']);
    expect([...pictures].sort()).toEqual(PICTURES.filter((p) => WEAPONS[p.weapon] !== undefined).map((p) => `${p.weapon} ${p.word}`).sort());
  });
});

describe('the mount\'s lines: the area of an effect is a box that hits, its picture is not', () => {
  const pictures = new Set<string>();
  const boxes = new Set<string>();

  for (const name of lines) {
    it(`${name}: every shape of the line at each stage, the knight hurt now and then, is answered as the contract's sentence asks`, () => {
      AT.forEach((_, at) => {
        const fx = line(name, at + 1);
        field(fx);
        // Hurt once a second of the game: the Steel line's pulse and the Blight line's puff answer a hit on the knight.
        const each = fx.ctx.ticks(1);
        const seen = watch(fx, span(fx) * cap, (f) => { rideStraight(f); if (f.state.clock.tick % each === 0) hurt(f); });
        for (const s of seen.filter((x) => x.shape.weapon === mutationId(name))) {
          expect(s.answer, `${name} stage ${at + 1} ${s.name}, tick ${s.tick}`).toBe(s.asked);
          (s.answer ? boxes : pictures).add(`${s.shape.weapon} ${s.word}`);
        }
      });
    });
  }

  it('the Blight line\'s spread, round the corpse of a Rotted body: its searched circle hits nothing', () => {
    // The scene of mutation.test.ts (`spreadScene`): a body in the path of the line's own weapon is Rotted by it and dies to it.
    const [range] = tuple('mutation_blight_blightborn');
    const far = (() => {
      const fx = line('blight', AT.length);
      const within = range! * power(fx.state).G;
      for (let i = 1; i <= cap; i++) still(fx, 0, (-within * i) / cap);
      const own = () => fx.hits.find((h) => h.weapon !== mutationId('blight'));
      for (let t = span(fx) * cap; t > 0 && !own(); t--) run(fx, 1);
      const struck = fx.state.enemies.find((e) => e.id === own()!.enemyId)!;
      return Math.hypot(struck.pos.x - fx.state.rider.pos.x, struck.pos.y - fx.state.rider.pos.y);
    })();
    const fx = line('blight', AT.length);
    const doomed = still(fx, 0, -far);
    for (let t = span(fx) * cap; t > 0 && !fx.hits.some((h) => h.enemyId === doomed.id); t--) run(fx, 1);
    doomed.hp = Number.MIN_VALUE;
    const seen: Seen[] = [];
    for (let t = span(fx) * cap; t > 0 && !seen.some((s) => s.word === 'spread'); t--) watch(fx, 1, undefined, seen);
    const spread = seen.filter((s) => s.word === 'spread');
    expect(spread.length).toBeGreaterThan(0);
    for (const s of spread) {
      expect(s.shape.phase).toBe('live');
      expect(s.answer).toBe(false);
      pictures.add(`${s.shape.weapon} ${s.word}`);
    }
  });

  it('the rides above showed every picture of a line, and a box of every line that has one', () => {
    expect([...pictures].sort()).toEqual(PICTURES.filter((p) => WEAPONS[p.weapon] === undefined).map((p) => `${p.weapon} ${p.word}`).sort());
    // The areas: the Steel line's pulse, the Storm line's sparks, the Frost line's breath, the Fire line's trail, the Holy line's wings.
    expect([...boxes].map((b) => b.split(' ')[0]).filter((v, i, all) => all.indexOf(v) === i).sort())
      .toEqual(lines.filter((name) => name !== 'blight').map((name) => mutationId(name)).sort());
  });
});

describe('why a picture is one, where the shape itself shows it', () => {
  it('a thread, a leap and a jump have no width: no body can stand in them', () => {
    const seen: Seen[] = [];
    for (const r of [checkRows('blight_curse')[0]!, checkRows('blight_curse').at(-1)!]) {
      const fx = weaponFixture('blight_curse', r.rank, r.form);
      field(fx);
      watch(fx, span(fx), undefined, seen);
    }
    const storm = line('storm', AT.length);
    field(storm);
    watch(storm, span(storm) * cap, rideStraight, seen);
    for (const word of ['thread', 'arc', 'jump']) {
      const those = seen.filter((s) => s.word === word);
      expect(those.length, word).toBeGreaterThan(0);
      for (const s of those) {
        expect(s.shape.shape.kind === 'capsule' && s.shape.shape.r).toBe(0);
        expect(s.answer).toBe(false);
      }
    }
  });

  for (const id of PICTURES.filter((p) => p.flight === true).map((p) => p.weapon)) {
    it(`${id}: a dive hits nothing while the falcon rises or flies, and is a box that hits once it has landed, the same shape of the list`, () => {
      const row = WEAPONS[id] !== undefined && fusions[id] !== undefined ? fusionRow(id) : checkRows(id)[0]!;
      const fx = weaponFixture(id, row.rank, row.form);
      field(fx);
      const seen = watch(fx, span(fx)).filter((s) => s.word === 'dive');
      const flying = seen.filter((s) => s.shape.phase === 'live' && s.shape.flight === true);
      const landed = seen.filter((s) => s.shape.phase === 'live' && s.shape.flight !== true);
      expect(seen.filter((s) => s.shape.phase === 'tell').length).toBeGreaterThan(0);
      expect(flying.length).toBeGreaterThan(0);
      expect(landed.length).toBeGreaterThan(0);
      expect(seen.filter((s) => s.shape.phase === 'tell').every((s) => !s.answer)).toBe(true);
      expect(flying.every((s) => !s.answer)).toBe(true);
      expect(landed.every((s) => s.answer)).toBe(true);
      // One dive's life in the list: the same id from its tell to its strike.
      const first = landed[0]!;
      expect(seen.some((s) => s.shape.id === first.shape.id && s.shape.flight === true && s.tick < first.tick)).toBe(true);
    });
  }

  it('the Unbroken Charge couched: the lane it waits with is armed, and hits nothing', () => {
    const id = Object.keys(fusions).find((f) => fusions[f]!.parents.includes('knight_lance') && WEAPONS[f] !== undefined)!;
    const fx = weaponFixture(id, fusionRow(id).rank, fusionRow(id).form);
    const armed = watch(fx, span(fx), rideStraight).filter((s) => s.shape.phase === 'armed');
    expect(armed.length).toBeGreaterThan(0);
    expect(armed.every((s) => !s.answer)).toBe(true);
  });

  it('a field that stands between its beats stays a box that hits: the Censer\'s smoke on a tick it burns nothing', () => {
    const fx = weaponFixture('censer', checkRows('censer')[0]!.rank, 'base');
    field(fx);
    const smoke = watch(fx, span(fx));
    expect(smoke.length).toBeGreaterThan(0);
    expect(smoke.every((s) => s.shape.phase === 'live' && s.answer)).toBe(true);
    // The tick a shape was asked on is the tick after it was written.
    const quiet = smoke.filter((s) => !fx.hits.some((h) => h.tick === s.tick - 1));
    expect(quiet.length).toBeGreaterThan(0);
    expect(fx.hits.length).toBeGreaterThan(0);
  });
});

describe('the door reads and writes nothing it should not', () => {
  it('asked twice of one shape on one tick it answers the same, and the state and the shape stand as they stood', () => {
    const fx = line('storm', AT.length);
    field(fx);
    run(fx, span(fx), rideStraight);
    let asks = 0;
    for (let t = span(fx) * cap; t > 0 && asks === 0; t--) {
      run(fx, 1, rideStraight);
      const before = hashState(fx.state);
      for (const shape of fx.state.shapes) {
        const kept = JSON.stringify(shape);
        expect(shapeHits(fx.state, fx.ctx, shape)).toBe(shapeHits(fx.state, fx.ctx, shape));
        expect(JSON.stringify(shape)).toBe(kept);
        asks += 1;
      }
      expect(hashState(fx.state)).toBe(before);
      expect(fx.ctx.takeEvents().every((e) => e.tick < fx.state.clock.tick)).toBe(true);
    }
    expect(asks).toBeGreaterThan(0);
  });

  it('a shape that is not of the list (no name is kept for it) is answered by the word of its phase, as the contract reads an absent door', () => {
    const fx = line('storm', AT.length);
    field(fx);
    let thread: WeaponShape | undefined;
    for (let t = span(fx) * cap; t > 0 && thread === undefined; t--) {
      run(fx, 1, rideStraight);
      thread = fx.state.shapes.find((s) => ['arc', 'jump'].includes(wordOf(nameOf(fx, s))));
    }
    expect(thread).toBeDefined();
    expect(shapeHits(fx.state, fx.ctx, thread!)).toBe(false);
    // The same shape under an id the weapons gave to none: no name, so the phase's word.
    const ids = Object.values(fx.state.build.own['shapeIds'] as Record<string, number>);
    const stranger: WeaponShape = { ...thread!, id: Math.max(...ids) + ids.length };
    expect(shapeHits(fx.state, fx.ctx, stranger)).toBe(true);
    expect(shapeHits(fx.state, fx.ctx, { ...stranger, phase: 'tell' })).toBe(false);
    expect(shapeHits(fx.state, fx.ctx, { ...stranger, phase: 'armed' })).toBe(false);
  });
});
