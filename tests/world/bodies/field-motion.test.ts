import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { blankItem } from '../../../src/scenes/level/kinds';
import { layItem } from '../../../src/scenes/level/table';
import { FLAG, frame, install, leave, lookFor, register, SHARED, unregister } from '../../../src/world/index';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { drop, dropGroup, hold, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { edgeAndShadow, eliteClipTable, flierClipTable, heavyClipTable, regularClipTable } from '../../../src/world/bodies/plan';
import { wingBeat } from '../../../src/world/bodies/wing-clock';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { settingNumber } from '../../../src/data/settings';
import { recorder } from '../marks/raster';

// Real cuts as single-frame sheets, independent of the atlas arrangement.
const look = 'enemy_la2_dire_wolf', key = 'field-la2/' + look;
const lord = 'enemy_la2_the_horned_warden', lordKey = 'field-la2/' + lord;

function fieldDraw(row: ReturnType<typeof blankItem>, now: number) {
  const { sink, parts } = recorder(0, now);
  const pictures: Parameters<WorldSink['picture']>[] = [];
  const masks: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
  sink.picture = (...args) => { pictures.push(args); };
  sink.shapeOf = (...args) => { masks.push(args); };
  layItem(row, sink);
  return { body: pictures.at(-1)!, parts, masks, pictures };
}

it('keeps Foldwing on the moving shadow as the Owl sheets arrive, except during its hidden crossing', ({ onTestFinished }) => {
  const owl = 'enemy_la2_hollowmoon_owl', base = 'field-la2/' + owl;
  const common: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  hold(common);
  showSheet(pack, pack.frames[base]!.sheet, true);
  onTestFinished(() => { drop(pack); drop(common); });
  const paint = fieldPainter(owl)!;
  const row = { ...blankItem(), kind: 'enemy' as const, look: owl, form: 'boss', size: .7,
    x: 3, y: 2, facing: -1 as const, card: 'S1', state: 'tell', stateSince: 0, until: 100, pose: 'out' };
  function draw(now: number, change: Partial<WorldItem> = {}) {
    const pictures: Parameters<WorldSink['picture']>[] = [];
    paint({ ...row, ...change }, { now, add() {}, picture(...p) { pictures.push(p); } });
    return pictures;
  }
  expect(draw(60).map(p => p[0])).toEqual(['body-common/shadow']);
  const strike = { pose: 'air', state: 'strike', stateSince: 100, until: 140 };
  expect(draw(110, strike).find(p => p[0] === base)?.[2]).toBe(row.y);
  for (const [at, suffix] of [[10, '_tell'], [95, '_strike']] as const) {
    const before = draw(at);
    expect(before.map(p => p[0])).toEqual(['body-common/shadow', base]);
    expect(before[1]![2]).toBeLessThan(row.y);
    expect(before[1]![3]).toBeLessThan(0);
    showSheet(pack, pack.frames[base + suffix]!.sheet, true);
    const after = draw(at);
    expect(after.map(p => p[0])).toEqual(['body-common/shadow', base + suffix]);
    expect(after[1]![2]).toBe(before[1]![2]);
    expect(after[1]![7]).toBe(before[1]![7]);
  }
  expect(draw(60).map(p => p[0])).toEqual(['body-common/shadow']);
  expect(draw(95, { pose: 'under' })).toEqual([]);
  expect(draw(110, strike).find(p => p[0] === base + '_strike')?.[2]).toBe(row.y);
  const fallAt = 110 + ticksOf(settingNumber('boss_death_hitstop_s')) + .7 * ticksOf(settingNumber('boss_death_fall_s'));
  const killed = { ...strike, diedIn: 'strike', deadAt: 110 };
  const falling = draw(fallAt, killed).find(p => p[0] === base + '_strike')!;
  expect(falling[7]).toBeCloseTo(.5);
  showSheet(pack, pack.frames[base + '_fall']!.sheet, true);
  expect(draw(fallAt, killed).find(p => p[0] === base + '_fall')?.[7]).toBe(falling[7]);
});

it('takes a hit on the current wolf stride or idle cut and settles on the clip boundary', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const wolf = Object.assign(blankItem(), { kind: 'enemy' as const, look, form: 'regular',
    size: .24, id: 2, x: 6, y: 3, facing: 1 as const, since: 0 });
  const end = 100 + ticksOf(regularClipTable().hitS);
  hold(pack);
  try {
    for (const speed of [0, 3]) {
      const live = { ...wolf, speed };
      const hit = { ...live, hitAt: 100 };
      const before = fieldDraw(live, 100).body;
      const first = fieldDraw(hit, 100).body;
      expect(first.slice(0, 12)).toEqual(before.slice(0, 12));
      expect(first[12]!.dx).toBeLessThan(before[12]?.dx ?? 0);
      expect(fieldDraw(hit, end - 1).body[12]).not.toEqual(fieldDraw(live, end - 1).body[12]);
      for (const now of [99, end, end + 1]) expect(fieldDraw(hit, now).body).toEqual(fieldDraw(live, now).body);
      for (const stop of [{ heldSince: 99 }, { flags: FLAG.stunned }, { flags: FLAG.reduceMotion }]) {
        expect(fieldDraw({ ...hit, ...stop }, 100).body).toEqual(fieldDraw({ ...live, ...stop }, 100).body);
      }
    }
  } finally { drop(pack); }
});

it('tucks the moving Owlkin wing on either side of the hinge without losing the elite outline', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const owl = Object.assign(blankItem(), { kind: 'enemy' as const, look: 'enemy_la2_night_owlkin',
    form: 'elite', id: 2, x: 6, y: 4, speed: 0, size: .4, since: 100, flags: FLAG.flash });
  hold(pack);
  try {
    for (const now of [110, 113]) {
      const flight = fieldDraw(owl, now).body;
      const { body, masks } = fieldDraw({ ...owl, hitAt: now }, now);
      expect(body[0].endsWith('_stride')).toBe(now === 110);
      expect(body.slice(0, 12)).toEqual(flight.slice(0, 12));
      const bend = body[12]!;
      expect(bend.from).toBe(flight[12]!.from);
      expect(bend.to).toBe(flight[12]!.to);
      expect(bend.to > bend.from).toBe(now === 110);
      expect(bend.dx).not.toBe(flight[12]!.dx);
      expect(masks.length).toBeGreaterThan(1);
      for (const mask of masks) expect(mask[11]).toBe(bend);
    }
  } finally { drop(pack); }
});

it('keeps the Dread Sentinel’s B2 windup moving under a burst and reacts on the struck Forge hammer', () => {
  const wood = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const forge = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const boss = Object.assign(blankItem(), { kind: 'enemy' as const, look: 'enemy_la2_hollow_sentinel',
    form: 'boss', size: .6, picture: 2, x: 6, y: 3, state: 'tell', card: 'B2',
    stateSince: 88, until: 148, flags: FLAG.flash });
  const end = 100 + ticksOf(settingNumber('boss_flinch_s'));
  hold(wood); hold(forge);
  try {
    const hit = { ...boss, hitAt: 100, flinchAt: 100 };
    const attack = fieldDraw(boss, 102).body;
    const { body, masks } = fieldDraw({ ...hit, hitAt: 102 }, 102);
    expect(body[0]).toBe('field-la2-dread/' + boss.look + '_tell');
    expect(body.slice(0, 12)).toEqual(attack.slice(0, 12));
    expect(body[12]!.from).toBe(attack[12]!.from);
    expect(body[12]!.dx).not.toBe(attack[12]!.dx);
    expect(masks.at(-1)![11]).toBe(body[12]);
    expect(body).toEqual(fieldDraw(hit, 102).body);
    expect(body[12]).not.toEqual(fieldDraw({ ...hit, flinchAt: 102 }, 102).body[12]);
    expect(fieldDraw({ ...hit, hitAt: end - 1 }, end).body).toEqual(fieldDraw(boss, end).body);
    const hammer = { ...boss, look: 'enemy_la6_twin_forge_wardens', form: 'part', state: 'rest', card: '' };
    const struck = fieldDraw({ ...hammer, flinchAt: 100, hitAt: 101 }, 101).body;
    expect(struck[0]).toBe('field-la6-dread/' + hammer.look + '_hammer');
    expect(struck[12]).toBeDefined();
    expect(struck[12]).not.toEqual(fieldDraw(hammer, 101).body[12]);
    expect(fieldDraw({ ...hammer, form: 'boss' }, 101).body[12]).toBeUndefined();
  } finally { drop(forge); drop(wood); }
});

it('plants the Horned Warden through a cardless approach and a hit in the live phase', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const warden = Object.assign(blankItem(), { kind: 'enemy' as const, look: lord, form: 'boss',
    size: .72, id: 21, x: 6, y: 3, speed: 2, state: 'approach', stateSince: 100, until: 160 });
  hold(pack);
  try {
    for (const picture of [2, 3]) {
      const row = { ...warden, picture };
      const step = fieldDraw(row, 109).body;
      expect(step[0]).toBe(lordKey + '_phase' + picture);
      expect(step[2]).toBe(row.y);
      expect(step[5]).toBe(0);
      expect(step[12]).toBeDefined();
      const next = fieldDraw(row, 113).body;
      expect(next.slice(1, 6)).toEqual(step.slice(1, 6));
      expect(next[12]).not.toEqual(step[12]);
      const hit = fieldDraw({ ...row, flinchAt: 109, hitAt: 109 }, 109).body;
      expect(hit.slice(0, 12)).toEqual(step.slice(0, 12));
      expect(hit[12]!.from).toBe(step[12]!.from);
      expect(hit[12]!.dx).not.toBe(step[12]!.dx);
      for (const inactive of [{ speed: 0 }, { card: 'W2' }, { flags: FLAG.reduceMotion }, { heldSince: 105 }]) {
        expect(fieldDraw({ ...row, ...inactive }, 109).body[12]).toBeUndefined();
      }
    }
    drop({ ...pack, frames: { [lordKey + '_phase2']: pack.frames[lordKey + '_phase2']! } });
    const fallback = fieldDraw({ ...warden, picture: 2, hitAt: 109 }, 109).body;
    expect(fallback[0]).toBe(lordKey);
    expect(fallback[12]).toBeUndefined();
  } finally { drop(pack); }
});

it('plants a wolf on entry until 24 live ticks, without stealing a tell or an unsupported gait', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const wolf = Object.assign(blankItem(), { kind: 'enemy' as const, look, form: 'regular',
    size: .24, id: 2, x: 6, y: 3, speed: 3, since: 100 });
  hold(pack);
  try {
    const first = fieldDraw(wolf, 100).body;
    expect(first[0]).toBe(key);
    expect(first[2]).toBe(wolf.y);
    expect(first[12]!.dy).toBeLessThan(0);
    const plant = fieldDraw(wolf, 108).body;
    expect(plant[12]!.dy).toBeGreaterThan(0);
    expect(fieldDraw({ ...wolf, heldTicks: 32 }, 140).body).toEqual(plant);
    expect(fieldDraw(wolf, 123).body[0]).toBe(key);
    expect(fieldDraw(wolf, 124).body).toEqual(fieldDraw({ ...wolf, since: 0 }, 24).body);
    expect(fieldDraw(wolf, 124).body[12]).not.toEqual(plant[12]);
    expect(fieldDraw({ ...wolf, state: 'tell' }, 101).body[0]).toBe(key + '_tell');
    expect(fieldDraw({ ...wolf, flags: FLAG.stunned }, 102).body[12]).toBeUndefined();
    expect(fieldDraw({ ...wolf, flags: FLAG.reduceMotion }, 102).body[12]).toBeUndefined();
    expect(fieldDraw({ ...wolf, form: 'child' }, 100).body[0]).toBe(key + '_stride');
    const archer = { ...wolf, look: 'enemy_la2_thorn_archer' };
    expect(fieldDraw(archer, 100).body[0]).toBe('field-la2/' + archer.look + '_stride');
  } finally { drop(pack); }
});

it('keeps a hovering Owlkin above its shadow, with both elite rim and hit on the moving wings', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const common = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const owl = Object.assign(blankItem(), { kind: 'enemy' as const, look: 'enemy_la2_night_owlkin',
    form: 'elite', id: 2, x: 6, y: 4, speed: 0, size: .4, since: 100, flags: FLAG.flash });
  const base = 'field-la2/' + owl.look;
  hold(pack); hold(common);
  try {
    const first = fieldDraw(owl, 100);
    const shadow = first.pictures[0]!;
    expect(shadow.slice(0, 3)).toEqual(['body-common/shadow', owl.x, owl.y]);
    expect(shadow[7]).toBe(edgeAndShadow().aloftShadowAlpha);
    expect(first.body[2]).toBeLessThan(owl.y);
    expect(first.body[0]).toBe(base + '_stride');
    expect(first.body[12]).toBeDefined();
    expect(first.masks.length).toBeGreaterThan(1);
    for (const mask of first.masks) {
      expect(mask[0]).toBe(first.body[0]);
      expect(mask[11]).toEqual(first.body[12]);
    }
    const hover = fieldDraw(owl, 110);
    expect(hover.pictures[0]).toEqual(shadow);
    expect(hover.body[0]).toBe(base + '_stride');
    expect(hover.body[2]).not.toBe(first.body[2]);
    expect(fieldDraw(owl, 113).body[0]).toBe(base);
    expect(fieldDraw({ ...owl, speed: 3 }, 110).body[0]).toBe(base);
    expect(fieldDraw({ ...owl, heldTicks: 20 }, 130).body).toEqual(hover.body);
    expect(wingBeat(owl, 112).arrival).toBe(.5);
    expect(wingBeat(owl, 124).arrival).toBe(1);
    expect(wingBeat(owl, 145).cycle).toBeCloseTo(wingBeat(owl, 100).cycle);
    for (const flags of [FLAG.stunned, FLAG.reduceMotion]) {
      const still = { ...owl, flags };
      expect(fieldDraw(still, 100).body).toEqual(fieldDraw(still, 113).body);
      expect(fieldDraw(still, 100).body[12]).toBeUndefined();
    }
  } finally { drop(common); drop(pack); }
});

it('keeps the same single glint on the Stag’s coffer through a stride and a Back Kick, with or without a bonus coin', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const stag = Object.assign(blankItem(), { kind: 'enemy' as const, look: 'enemy_la2_relic_stag', form: 'regular',
    size: .4, id: 2, facing: -1 as const, x: 3, y: 4, speed: 3, angle: Math.PI });
  hold(pack);
  try {
    for (const kick of [false, true]) {
      if (kick) Object.assign(stag, { card: 'Back Kick, Plunderer', state: 'strike', stateSince: 0, until: 12 });
      const struck = { ...stag, hitAt: 0 };
      const { body, parts } = fieldDraw(struck, 0);
      expect(body[0]).toBe('field-la2/' + stag.look + (kick ? '_strike' : '_stride'));
      if (!kick) expect(body[12]).not.toEqual(fieldDraw(stag, 0).body[12]);
      expect(fieldDraw({ ...struck, flags: FLAG.carriesGold }, 0).parts).toEqual(parts);
      expect(parts).toHaveLength(5);
      const [, x, y, w, h, rot] = body;
      const u = (kick ? -23 : -21) * w / 192, v = (kick ? -89 : -92) * h / 144;
      const bend = body[12]!;
      for (const part of parts) {
        expect(part.x).toBeCloseTo(x + u * Math.cos(rot) - v * Math.sin(rot) + bend.dx, 6);
        expect(part.y).toBeCloseTo(y + u * Math.sin(rot) + v * Math.cos(rot) + bend.dy, 6);
      }
    }
    expect(fieldDraw({ ...stag, deadAt: 0 }, 1).parts).toEqual([]);
  } finally { drop(pack); }
});

it('keeps the free wolf’s landing, flinch and fall distinct from a scripted crossing', () => {
  const wood = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const wolf = Object.assign(blankItem(), { kind: 'enemy' as const, look, form: 'regular', id: 2,
    size: .24, x: 6, y: 4, speed: 3, since: 100, facing: 1 as const });
  hold(wood);
  try {
    for (const form of ['helper', 'event']) {
      const row = { ...wolf, form, fieldRecruit: true };
      expect(fieldDraw(row, 108).body[12]).toBeDefined();
      for (const now of [108, 137, 152]) expect(fieldDraw(row, now).body).toEqual(fieldDraw(wolf, now).body);
      expect(fieldDraw({ ...row, hitAt: 137 }, 137).body).toEqual(fieldDraw({ ...wolf, hitAt: 137 }, 137).body);
      const fallen = { speed: 0, deadAt: 138, lastMoveSpeed: 3 };
      expect(fieldDraw({ ...row, ...fallen }, 140).body).toEqual(fieldDraw({ ...wolf, ...fallen }, 140).body);
      expect(fieldDraw({ ...row, fieldRecruit: undefined }, 108).body).not.toEqual(fieldDraw(row, 108).body);
    }
  } finally { drop(wood); }
});

it('kicks sand behind the vertical Scorpion Ram and brakes at its stopped feet, not the predicted endpoint', () => {
  const sand = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  hold(sand);
  try {
    const row = Object.assign(blankItem(), { kind: 'enemy' as const, form: 'regular', look: 'enemy_la4_dune_scorpion',
      card: 'Ram, Telegraphed Charger', size: .3, id: 4, x: 2, y: 4, facing: -1 as const,
      angle: Math.PI / 2, stateSince: 100, until: 133 });
    const grit = (state: string, now: number, y = row.y) =>
      fieldDraw({ ...row, state, y }, now).pictures.filter(([key]) => key.startsWith('floor-la4/grit_'));
    expect(grit('tell', 100)).toHaveLength(0);
    const launch = grit('strike', 100);
    expect(launch).toHaveLength(2);
    expect(launch.every(([, , y]) => y < row.y)).toBe(true);
    const stop = grit('recover', 100, row.y + 1);
    expect(stop).toHaveLength(2);
    expect(stop.every(([, , y]) => Math.abs(y - row.y - 1) < row.size)).toBe(true);
    expect(grit('recover', 132)).toHaveLength(0);
  } finally { drop(sand); }
});

it('only warns for a committed charge or dive and follows the called owl down to its mark', () => {
  const wood = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const sand = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  hold(wood); hold(sand);
  try {
    for (const [form, look, card] of [
      ['helper', 'enemy_la2_night_owlkin', 'Dive, Flier'],
      ['event', 'enemy_la4_dune_scorpion', 'Ram, Telegraphed Charger'],
    ] as const) {
      const row = Object.assign(blankItem(), { kind: 'enemy' as const, form, look, card, size: .3,
        x: 2, y: 4, id: 4, facing: 1 as const, fieldRecruit: true, state: 'tell', stateSince: 100, until: 134 });
      const key = 'field-' + look.slice(6, 9) + '/' + look;
      expect(fieldDraw(row, 122).body[0]).toBe(key + '_tell');
      expect(fieldDraw(row, 122).body[12]).toBeDefined();
      expect(fieldDraw({ ...row, fieldRecruit: undefined }, 122).body[0]).toBe(key);
      expect(fieldDraw({ ...row, flags: FLAG.leaving }, 122).body[0]).toBe(key);
      if (form === 'helper') {
        const moving = { ...row, state: undefined, card: undefined, since: 75 };
        expect(fieldDraw(moving, 122).body[2]).toBeLessThan(row.y);
        const strike = fieldDraw({ ...row, flags: FLAG.untargetable, state: 'strike' }, 101).body;
        expect(strike[0]).toBe(key + '_strike');
        expect(strike[12]!.dy).toBeLessThan(0);
      }
    }
  } finally { drop(sand); drop(wood); }
});

it('shows a reinforcement drawing and releasing a locked shot, never a passive crossing', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const archer = Object.assign(blankItem(), { kind: 'enemy' as const, look: 'enemy_la2_thorn_archer',
    form: 'helper', facing: 1 as const, size: .3, state: 'tell', angle: .29, stateSince: 10, until: 30 });
  const base = 'field-la2/' + archer.look;
  hold(pack);
  try {
    for (const form of ['event', 'helper']) {
      const shot = { ...archer, form, card: 'Single Bolt, Skirmisher' };
      const tell = fieldDraw(shot, 20);
      expect(tell.body[0]).toBe(base + '_tell');
      expect(tell.parts.find(p => p.shape === 'tri')!.rot).toBeCloseTo(shot.angle);
      for (const passive of [{ ...archer, form }, { ...shot, flags: FLAG.untargetable }]) {
        const { body, parts } = fieldDraw(passive, 20);
        expect(body[0]).toBe(base);
        expect(parts).toEqual([]);
      }
      const release = fieldDraw({ ...shot, state: 'strike' }, 20);
      expect(release.body[0]).toBe(base + '_strike');
      expect(release.body[12]?.dx).toBeLessThan(0);
      expect(release.parts).toEqual([]);
    }
  } finally { drop(pack); }
});

it('keeps plain and tougher wolves independent through movement, attacks and falling', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const toughKey = 'field-la2-tough/' + look;
  const frames: Record<string, PackJson['frames'][string]> = {};
  for (const suffix of ['', '_stride', '_tell', '_strike', '_fall']) {
    const pose = key + suffix;
    frames[pose] = pack.frames[pose]!;
    frames[toughKey + suffix] = { ...frames[pose]!, ax: 0.2, ay: 0.6, w: 17 };
  }
  const cuts = { ...pack, frames };
  const plain = Object.assign(blankItem(), { kind: 'enemy' as const, look, form: 'regular', id: 2,
    size: 0.24, facing: -1 as const, flags: FLAG.flash });
  const tough = { ...plain, picture: 2, id: 4 };
  function pair(now = 0) {
    const bodies: Parameters<WorldSink['picture']>[] = [];
    const hits: string[] = [];
    const sink: WorldSink = { now, add: () => { throw new Error('stand-in'); },
      picture: (...args) => { bodies.push(args); }, shapeOf: name => { hits.push(name); } };
    for (const item of [plain, tough]) {
      hits.length = 0;
      layItem(item, sink);
      expect(hits.at(-1)).toBe(bodies.at(-1)![0]);
      expect(bodies.at(-1)!.slice(8, 10)).toEqual(bodies[0]!.slice(8, 10));
    }
    return bodies.map(body => body[0]);
  }
  hold(cuts);
  try {
    expect(pair()).toEqual([key, toughKey]);
    plain.speed = tough.speed = 3;
    // IDs 2 and 4 both plant the near foot at tick zero.
    expect(pair()).toEqual([key + '_stride', toughKey + '_stride']);
    plain.speed = tough.speed = 0;
    for (const state of ['tell', 'strike']) {
      plain.state = tough.state = state;
      expect(pair()).toEqual([key + '_' + state, toughKey + '_' + state]);
    }
    for (const form of ['event', 'child']) {
      tough.form = form;
      expect(pair()[1]).toBe(toughKey + '_strike');
    }
    for (const form of ['boss', 'elite', 'namedElite', 'lord']) {
      tough.form = form;
      expect(pair()[1]).not.toContain('-tough/');
    }
    tough.form = 'regular';
    plain.deadAt = tough.deadAt = 0;
    const settled = Math.ceil(ticksOf(regularClipTable().deathS) * 0.65);
    expect(pair(settled)).toEqual([key + '_fall', toughKey + '_fall']);
    drop({ ...pack, frames: { [toughKey + '_fall']: frames[toughKey + '_fall']! } });
    expect(pair(settled)).toEqual([key + '_fall', key + '_fall']);
  } finally { drop(cuts); }
});

it('shows a live strike through six recovery ticks without requiring a rendered impact', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const strike = key + '_strike', base = pack.frames[key]!;
  const poses = { ...pack, frames: {
    [strike]: { ...base, ax: 0.2, ay: 0.7 },
    [lordKey + '_strike']: pack.frames[lordKey]!,
  } };
  const item = blankItem();
  Object.assign(item, { kind: 'enemy', look, form: 'elite', size: 0.24, facing: -1,
    flags: FLAG.flash, stateSince: 20, until: 60 });
  function draw(state: string, now = 20) {
    item.state = state;
    const calls: Parameters<WorldSink['picture']>[] = [];
    const shapes: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
    layItem(item, { now, add: () => { throw new Error('stand-in'); },
      picture: (...args) => { calls.push(args); }, shapeOf: (...args) => { shapes.push(args); } });
    return { body: calls.at(-1)!, shapes };
  }
  hold(pack);
  hold(poses);
  try {
    for (const state of ['recover', 'recovery']) {
      expect(draw(state, 19).body[0]).toBe(key);
      expect(draw(state, 20).body[0]).toBe(strike);
      expect(draw(state, 25.9).body[0]).toBe(strike);
      expect(draw(state, 26).body[0]).toBe(key);
    }
    item.stateSince = undefined;
    expect(draw('recover').body[0]).toBe(key);
    for (const state of ['strike', 'charge', 'slam']) {
      const { body, shapes } = draw(state, 40);
      expect(body[0]).toBe(strike);
      expect(body[3]).toBeLessThan(0);
      expect(body.slice(8, 10)).toEqual([base.ax, base.ay]);
      expect(shapes.length).toBeGreaterThan(1);
      for (const shape of shapes) {
        expect(shape[0]).toBe(strike);
        expect(shape.slice(8, 10)).toEqual(body.slice(8, 10));
      }
    }
    for (const state of ['entry', 'beat', 'recoil']) expect(draw(state).body[0]).toBe(key);
    for (const flag of [FLAG.stunned, FLAG.leaving]) {
      item.flags = flag;
      expect(draw('strike').body[0]).toBe(key);
    }
    Object.assign(item, { flags: 0, look: lord, form: 'boss', size: 0.72, picture: 1 });
    expect(draw('strike').body[0]).toBe(lordKey + '_strike');
    item.deadAt = 20;
    expect(draw('strike').body[0]).toBe('finale-la2/' + lord + '_k6');
    dropGroup(pack, 'lord-finale');
    expect(draw('strike').body[0]).toBe(lordKey + '_fall');
    item.deadAt = undefined;
    drop(poses);
    expect(draw('strike').body[0]).toBe(lordKey);
  } finally { drop(poses); drop(pack); }
});

it('folds the last arrow and veteran lunge into the landing without restarting a live attack', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const archer = Object.assign(blankItem(), { kind: 'enemy' as const, form: 'regular',
    look: 'enemy_la2_thorn_archer', picture: 2, size: .24, flags: FLAG.flash,
    x: 3, y: 4, deadAt: 100, stateSince: 95, until: 120, card: 'Single Bolt, Skirmisher' });
  const base = 'field-la2-tough/' + archer.look;
  hold(pack);
  try {
    for (const diedIn of ['tell', 'strike', 'recover']) {
      const dead = { ...archer, diedIn };
      const pose = base + (diedIn === 'tell' ? '_tell' : '_strike');
      expect(fieldDraw(dead, 100).body[0]).toBe(pose);
      const { body, masks, parts } = fieldDraw(dead, 105);
      expect(body[0]).toBe(pose);
      expect(body[12]!.dy).toBeGreaterThan(0);
      expect(masks.at(-1)![11]).toEqual(body[12]);
      expect(parts).toEqual([]);
      const floor = fieldDraw(dead, 107).body;
      expect(floor[0]).toBe(base + '_fall');
      expect(floor[12]).toBeUndefined();
    }
    expect(fieldDraw({ ...archer, diedIn: 'recover', stateSince: 94 }, 103).body[0]).toBe(base);
    expect(fieldDraw({ ...archer, diedIn: 'tell', until: 99 }, 103).body[0]).toBe(base);
    for (const flags of [FLAG.reduceMotion, FLAG.stunned]) {
      expect(fieldDraw({ ...archer, flags, diedIn: 'tell' }, 105).body[12]).toBeUndefined();
    }
    const alpha = { ...archer, look: 'enemy_la2_alpha_dire_wolf', form: 'namedElite',
      flags: FLAG.flash | FLAG.veteran, diedIn: 'charge', card: 'Triple Briar Lunge, Alpha Dire Wolf' };
    const { body, masks, parts } = fieldDraw(alpha, 108);
    expect(body[0]).toBe('field-la2-veteran/' + alpha.look + '_strike');
    expect(body[12]).toBeDefined();
    expect(masks.length).toBeGreaterThan(1);
    for (const mask of masks) expect(mask[11]).toBe(body[12]);
    expect(parts).toEqual([]);
  } finally { drop(pack); }
});

it('keeps the last live foot through a kill, but never invents a stride mid-arrival', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const wolf = Object.assign(blankItem(), { kind: 'enemy' as const, form: 'regular', look,
    size: .24, id: 2, x: 6, y: 3, speed: 3, since: 100, heldTicks: 12 });
  hold(pack);
  try {
    const dead = { ...wolf, speed: 0, heldTicks: undefined, lastMoveSpeed: 3, lastMoveHeldTicks: 12 };
    expect(fieldDraw({ ...dead, deadAt: 113 }, 116).body[0]).toBe(key);
    // Kill on the exact tick the live animal would change feet.
    let at = 137;
    while (at < 220 && !(fieldDraw(wolf, at - 1).body[0] === key + '_stride' &&
        fieldDraw(wolf, at).body[0] === key)) at++;
    expect(at).toBeLessThan(220);
    for (const offset of [0, 3, 6]) {
      const { body } = fieldDraw({ ...dead, deadAt: at }, at + offset);
      expect(body[0]).toBe(key + '_stride');
      expect(body[2]).toBe(wolf.y);
    }
    expect(fieldDraw({ ...dead, deadAt: at, flags: FLAG.reduceMotion }, at + 2).body[0]).toBe(key);
    expect(fieldDraw({ ...dead, deadAt: at }, at + 7).body[0]).toBe(key + '_fall');
  } finally { drop(pack); }
});

it('closes a hovering wing onto its shadow and retires each body on its own clip clock', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const common = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const owl = Object.assign(blankItem(), { kind: 'enemy' as const, form: 'regular', id: 2,
    look: 'enemy_la2_night_owlkin', x: 6, y: 4, speed: 0, size: .24, since: 100, heldTicks: 20 });
  const dead = { ...owl, heldTicks: undefined, deadAt: 131, lastMoveSpeed: 0, lastMoveHeldTicks: 20, state: 'aloft' };
  hold(pack); hold(common);
  try {
    const live = fieldDraw(owl, 130).body;
    expect(live[0]).toContain('_stride');
    expect(fieldDraw(dead, 131).body.slice(0, 3)).toEqual(live.slice(0, 3));
    const middle = fieldDraw(dead, 135);
    expect(middle.body[0]).toBe(live[0]);
    expect(middle.body[2]).toBeGreaterThan(live[2]);
    expect(middle.body[2]).toBeLessThan(owl.y);
    expect(middle.pictures[0]![2]).toBe(owl.y);
    expect(middle.body[12]).toBeDefined();
    const landed = fieldDraw(dead, 131 + Math.ceil(.35 * ticksOf(flierClipTable().deathS))).body;
    expect(landed[0]).toContain('_fall');
    expect(landed[2]).toBe(owl.y);
    expect(landed[12]).toBeUndefined();
    for (const [skin, form, table] of [
      [look, 'regular', regularClipTable()], ['enemy_la2_relic_stag', 'regular', heavyClipTable()],
      [owl.look, 'regular', flierClipTable()], [owl.look, 'elite', eliteClipTable()],
    ] as const) {
      const row = { ...owl, form, look: skin, deadAt: 100 };
      const end = 100 + ticksOf(table.deathS);
      expect(fieldDraw(row, end - 1).body[0]).toContain('_fall');
      expect(fieldDraw(row, end).pictures).toEqual([]);
    }
  } finally { drop(common); drop(pack); }
});

it('holds the actual Dread attack or open pose through hitstop, including both Forge roles', () => {
  const wood = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const forge = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const start = 100 + ticksOf(settingNumber('boss_death_hitstop_s'));
  const landing = start + Math.ceil(.35 * ticksOf(settingNumber('boss_death_fall_s')));
  const boss = Object.assign(blankItem(), { kind: 'enemy' as const, form: 'boss', size: .6, picture: 2,
    x: 6, y: 3, deadAt: 100, stateSince: 88, until: 148, diedIn: 'tell', flags: FLAG.flash });
  const twins = 'enemy_la6_twin_forge_wardens', sentinel = 'enemy_la2_hollow_sentinel';
  hold(wood); hold(forge);
  try {
    for (const [row, root, cut] of [
      [{ ...boss, look: sentinel }, 'field-la2-dread/' + sentinel, '_tell'],
      [{ ...boss, look: sentinel, flags: FLAG.open | FLAG.flash }, 'field-la2-dread/' + sentinel, '_open'],
      [{ ...boss, look: twins }, 'field-la6-dread/' + twins + '_cannon', '_tell'],
      [{ ...boss, look: twins, form: 'part', diedIn: 'slam' }, 'field-la6-dread/' + twins + '_hammer', '_strike'],
    ] as const) {
      const first = fieldDraw(row, 100).body;
      expect(first[0]).toBe(root + cut);
      expect(first[12]).toBeUndefined();
      expect(fieldDraw(row, start - 1).body).toEqual(first);
      const { body, masks } = fieldDraw(row, landing - 2);
      expect(body[0]).toBe(first[0]);
      expect(body[12]!.dy).toBeGreaterThan(0);
      expect(masks.at(-1)![11]).toBe(body[12]);
      const floor = fieldDraw(row, landing).body;
      expect(floor[0]).toBe(root + '_fall');
      expect(floor[12]).toBeUndefined();
    }
  } finally { drop(forge); drop(wood); }
});

it('grounds the Dire Wolf and phase-three Warden after impact, then fades their real fallen cuts', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const three = lordKey + '_phase3', wolfFall = key + '_fall', lordFall = lordKey + '_fall';
  const falls = { ...pack, frames: { [wolfFall]: pack.frames[wolfFall]!, [lordFall]: pack.frames[lordFall]! } };
  const item = blankItem();
  Object.assign(item, { kind: 'enemy', look, form: 'regular', size: 0.24, x: 4, y: 7, facing: 1, deadAt: 0 });
  function draw(now: number, quiet = false) {
    item.flags = quiet ? FLAG.reduceMotion : 0;
    const calls: Parameters<WorldSink['picture']>[] = [];
    layItem(item, { now, add: () => { throw new Error('stand-in'); }, picture: (...args) => { calls.push(args); } });
    return calls.at(-1);
  }
  // Exercise the fallback even after the optional finale group ships.
  hold({ ...pack, frames: { ...falls.frames, [key]: pack.frames[key]!,
    [lordKey]: pack.frames[lordKey]!, [three]: pack.frames[three]! } });
  try {
    const life = ticksOf(regularClipTable().deathS);
    const hit = draw(0)!;
    expect(hit[0]).toBe(key);
    const settled = draw(Math.ceil(life * 0.65))!;
    expect(settled.slice(0, 6)).toEqual([wolfFall, 4, 7, hit[3], hit[4], 0]);
    expect(settled.slice(8, 10)).toEqual([0.5, 1]);
    expect(draw(Math.ceil(life * 0.4), true)!.slice(0, 6)).toEqual(settled.slice(0, 6));
    expect(draw(life - 1)![7]).toBeLessThan(settled[7]);
    expect(draw(life)).toBeUndefined();

    Object.assign(item, { look: lord, form: 'boss', size: 0.72, picture: 3,
      state: 'dying', stateSince: 0, until: 100, deadAt: undefined });
    expect(draw(0)![0]).toBe(three);
    expect(draw(34)![0]).toBe(three);
    const landed = draw(35)!;
    expect(landed[0]).toBe(lordFall);
    const still = draw(100)!;
    expect(still.slice(0, 3)).toEqual([lordFall, 4, 7]);
    expect(still[5]).toBe(0);
    expect(landed[4]).toBeLessThan(still[4]);
    expect(draw(35, true)).toEqual(still);
    item.state = undefined; item.deadAt = 100;
    expect(draw(100)).toEqual(still);
    const end = 100 + ticksOf(settingNumber('boss_death_fall_s'));
    expect(draw(end - 1)![7]).toBeLessThan(still[7]);
    expect(draw(end)).toBeUndefined();
    drop(falls);
    expect(draw(100)![0]).toBe(three);
  } finally { drop(pack); }
});

it('holds the six timed lord cuts through the dead handoff without replaying a hit or standing up', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const phase = pack.frames[lordKey + '_phase3']!;
  const prefix = 'finale-la2/' + lord + '_k';
  const keys = { ...pack, frames: Object.fromEntries(Array.from({ length: 6 }, (_, i) => [prefix + (i + 1), phase])) };
  const item = blankItem();
  const start = 91, end = start + ticksOf(3);
  Object.assign(item, { kind: 'enemy', look: lord, form: 'boss', size: 0.72, picture: 3, facing: -1,
    state: 'dying', stateSince: start, until: end, x: 4, y: 7, flags: FLAG.flash });
  const draw = (now: number) => {
    const bodies: Parameters<WorldSink['picture']>[] = [];
    layItem(item, { now, add: () => { throw new Error('stand-in'); },
      picture: (...args) => { bodies.push(args); }, shapeOf: () => { throw new Error('duplicate hit'); } });
    return bodies.at(-1);
  };
  hold(pack);
  hold(keys);
  try {
    for (let i = 0; i < 6; i++) {
      const at = start + i * ticksOf(0.5);
      const pose = draw(at)!;
      expect(pose.slice(0, 3)).toEqual([prefix + (i + 1), 4, 7]);
      expect(pose.slice(8, 10)).toEqual([phase.ax, phase.ay]);
      expect(draw(at + ticksOf(0.5) - 0.01)).toEqual(pose);
    }
    const last = draw(end - 1);
    item.flags = FLAG.reduceMotion | FLAG.hitTint;
    expect(draw(end - 1)).toEqual(last);
    item.state = undefined; item.picture = undefined; item.deadAt = end;
    expect(draw(end)).toEqual(last);
    const gone = end + ticksOf(settingNumber('boss_death_fall_s'));
    expect(draw(gone - 1)![7]).toBeLessThan(1);
    expect(draw(gone)).toBeUndefined();
    drop({ ...keys, frames: { [prefix + 2]: phase } });
    item.flags = 0;
    expect(draw(end)![0]).toBe(lordKey + '_fall');
  } finally { drop(keys); drop(pack); }
});

it('uses the live lord picture for the body, flash and fall, falling directly back to base when absent', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const base = pack.frames[lordKey]!;
  const two = lordKey + '_phase2', three = lordKey + '_phase3', tell = lordKey + '_tell';
  // Supply different trim and anchors without depending on the phase art landing first.
  const initial = { ...pack, frames: { [lordKey]: base, [two]: { ...base, ax: 0.32, ay: 0.91, w: 100 } } };
  const last = { ...pack, frames: { [three]: { ...base, ax: 0.64, ay: 0.95 } } };
  const warning = { ...pack, frames: { [tell]: { ...base, ax: 0.21, ay: 0.87 } } };
  hold(initial);
  try {
    const item = blankItem();
    Object.assign(item, { kind: 'enemy', look: lord, form: 'boss', id: 21, size: 0.72, facing: 1, flags: FLAG.flash });
    const draw = (picture?: number, now = 20) => {
      item.picture = picture;
      const bodies: Parameters<WorldSink['picture']>[] = [];
      const flashes: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
      layItem(item, { now, add: () => { throw new Error('stand-in'); },
        picture: (...args) => { bodies.push(args); }, shapeOf: (...args) => { flashes.push(args); } });
      return { body: bodies.at(-1), flash: flashes.at(-1) };
    };
    expect(draw(1).body?.[0]).toBe(lordKey);
    item.state = 'tell';
    const withoutArt = draw();
    expect(withoutArt.body?.[0]).toBe(lordKey);
    hold(warning);
    const early = draw(); // The live scene omits picture for phase one.
    for (const call of [early.body, early.flash]) {
      expect(call?.[0]).toBe(tell);
      expect(call?.slice(8, 10)).toEqual([base.ax, base.ay]);
    }
    expect(draw(1).body?.[0]).toBe(tell);
    item.state = 'entry';
    expect(draw().body?.[0]).toBe(lordKey);
    item.state = 'strike';
    expect(draw().body?.[0]).toBe(lordKey);
    item.state = 'tell';
    const changed = draw(2);
    for (const call of [changed.body, changed.flash]) {
      expect(call?.[0]).toBe(two);
      expect(call?.slice(8, 10)).toEqual([0.32, 0.91]);
    }
    expect(draw(3).body?.[0]).toBe(lordKey);
    hold(last);
    expect(draw(3).body?.[0]).toBe(three);
    for (const [picture, standing, feet] of [[2, two, [0.32, 0.91]], [3, three, [0.64, 0.95]]] as const) {
      const actions = { ...pack, frames: {
        [standing + '_tell']: base, [standing + '_strike']: base, [lordKey + '_strike']: base,
      } };
      hold(actions);
      try {
        item.stateSince = 20;
        for (const state of ['tell', 'strike', 'recovery']) {
          item.state = state;
          const { body, flash } = draw(picture, 25.9);
          for (const call of [body, flash]) {
            expect(call?.[0]).toBe(standing + (state === 'tell' ? '_tell' : '_strike'));
            expect(call?.slice(8, 10)).toEqual(feet);
          }
          for (const flag of [FLAG.stunned, FLAG.leaving]) {
            item.flags = flag;
            expect(draw(picture).body?.[0]).toBe(standing);
          }
          item.flags = FLAG.flash;
        }
        expect(draw(picture, 26).body?.[0]).toBe(standing);
        for (const state of ['entry', 'break', 'rest', 'dying']) {
          item.state = state;
          expect(draw(picture).body?.[0]).toBe(standing);
        }
        item.state = 'strike';
        drop({ ...pack, frames: { [standing + '_strike']: base } });
        expect(draw(picture).body?.[0]).toBe(standing);
      } finally { drop(actions); }
    }
    item.stateSince = undefined;
    item.size = 0.60; // A stronger non-lord boss also gets picture 2.
    item.state = 'strike';
    expect(draw(2).body?.[0]).toBe(lordKey);
    item.size = 0.72;
    item.state = 'tell';
    drop(warning);
    expect(draw()).toEqual(withoutArt);
    item.state = 'dying'; item.stateSince = 0; item.until = 20; item.flags = 0;
    const fallen = draw(3).body!;
    expect(fallen[0]).toBe(three);
    item.state = undefined; item.deadAt = 20;
    expect(draw(3).body).toEqual(fallen);
    expect(draw(3, 25).body![7]).toBeLessThan(fallen[7]);
    drop(last);
    expect(draw(3).body?.[0]).toBe(lordKey);
  } finally { drop(warning); drop(last); drop(initial); }
});

it('uses a field boss tell only during its attack warning, including the stronger form', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const boss = 'enemy_la2_briar_huntmistress', base = 'field-la2/' + boss, tell = base + '_tell';
  const frame = pack.frames[base]!;
  const standing = { ...pack, frames: { [base]: frame } };
  const warning = { ...pack, frames: { [tell]: { ...frame, ax: 0.3, ay: 0.8 } } };
  const item = blankItem();
  Object.assign(item, { kind: 'enemy', look: boss, form: 'boss', size: 0.60, facing: -1 });
  function draw(state: string) {
    item.state = state;
    const calls: Parameters<WorldSink['picture']>[] = [];
    layItem(item, { now: 20, add: () => undefined, picture: (...args) => { calls.push(args); } });
    return calls.at(-1)!;
  }
  hold(standing);
  try {
    const fallback = draw('tell');
    expect(fallback[0]).toBe(base);
    hold(warning);
    expect(draw('tell')).toEqual([tell, ...fallback.slice(1)]);
    item.picture = 2;
    expect(draw('tell')[0]).toBe(tell);
    for (const state of ['entry', 'strike', 'recovery', 'dying']) expect(draw(state)[0]).toBe(base);
    item.deadAt = 20;
    expect(draw('tell')[0]).toBe(base);
  } finally { drop(warning); drop(standing); }
});

it('swaps only a Dread boss’s resolved poses, never the lord’s second phase', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const boss = 'enemy_la2_briar_huntmistress';
  const base = 'field-la2/' + boss, dread = 'field-la2-dread/' + boss;
  const frame = pack.frames[base]!;
  const frames: Record<string, typeof frame> = {};
  for (const suffix of ['', '_tell', '_strike', '_fall']) {
    frames[base + suffix] = frame;
    frames[dread + suffix] = { ...frame, ax: 0.1, ay: 0.4, w: 19 };
  }
  frames[lordKey] = frames[lordKey + '_phase2'] = frames['field-la2-dread/' + lord + '_phase2'] = frame;
  const cuts = { ...pack, frames };
  const item = Object.assign(blankItem(), { kind: 'enemy' as const, look: boss, form: 'boss', size: 0.60,
    facing: -1 as const, stateSince: 10, until: 40, flags: FLAG.flash });
  const draw = (state: string, now = 12) => {
    item.state = state;
    const bodies: Parameters<WorldSink['picture']>[] = [];
    const hits: string[] = [];
    layItem(item, { now, add: () => { throw new Error('stand-in'); },
      picture: (...args) => { bodies.push(args); }, shapeOf: name => { hits.push(name); } });
    const body = bodies.at(-1)!;
    expect(hits).toEqual([body[0]]);
    return body;
  };
  hold(cuts);
  try {
    const plain = draw('rest');
    expect(plain[0]).toBe(base);
    item.picture = 2;
    expect(draw('rest')).toEqual([dread, ...plain.slice(1)]);
    expect(draw('tell')[0]).toBe(dread + '_tell');
    expect(draw('strike')[0]).toBe(dread + '_strike');
    expect(draw('recovery')[0]).toBe(dread + '_strike');
    expect(draw('recovery', 16)[0]).toBe(dread);
    drop({ ...pack, frames: { [dread + '_tell']: frame } });
    expect(draw('tell')[0]).toBe(base + '_tell');
    item.deadAt = 10;
    const landing = 10 + ticksOf(settingNumber('boss_death_hitstop_s')) + ticksOf(settingNumber('boss_death_fall_s')) / 2;
    expect(draw('rest', landing)[0]).toBe(dread + '_fall');
    item.deadAt = undefined;
    item.form = 'giant';
    expect(draw('rest')[0]).toBe(base);
    Object.assign(item, { look: lord, form: 'boss', size: 0.72 });
    expect(draw('rest')[0]).toBe(lordKey + '_phase2');
  } finally { drop(cuts); }
});

it('alternates the wolf stride on the walking beat, keeping both rims and hits on the moving silhouette', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const base = pack.frames[key]!, step = key + '_stride', tell = key + '_tell';
  const standing = { ...pack, frames: { [key]: base } };
  const moving = { ...pack, frames: { [step]: pack.frames[step]!, [tell]: { ...base, ax: 0.3, ay: 0.8 } } };
  const item = blankItem();
  Object.assign(item, { kind: 'enemy', look, form: 'elite', id: 2, x: 9, y: 2, facing: -1, size: 0.24,
    speed: 3, since: 0, flags: FLAG.flash, hitAt: 0 });
  function draw(now: number) {
    const bodies: Parameters<WorldSink['picture']>[] = [];
    const shapes: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
    layItem(item, { now, add: () => { throw new Error('stand-in'); },
      picture: (...args) => { bodies.push(args); }, shapeOf: (...args) => { shapes.push(args); } });
    const body = bodies.at(-1)!;
    expect(body.slice(8, 10)).toEqual([base.ax, base.ay]);
    for (const shape of shapes) {
      expect(shape[0]).toBe(body[0]);
      expect(shape.slice(8, 10)).toEqual(body.slice(8, 10));
    }
    return { body, shapes };
  }
  hold(standing);
  try {
    const fallback = draw(0).body;
    expect(fallback[0]).toBe(key);
    hold(moving);
    const first = draw(0);
    expect(first.body).toEqual([step, ...fallback.slice(1)]);
    expect(first.body[3]).toBeLessThan(0);
    expect(first.shapes.length).toBeGreaterThan(1);
    expect(first.body[12]).toBeDefined();
    for (const shape of first.shapes) expect(shape[11]).toEqual(first.body[12]);
    expect(draw(10).body[0]).toBe(key);
    item.heldTicks = 10;
    expect(draw(10).body[0]).toBe(step);
    item.flags = FLAG.stunned;
    expect(draw(7).body).toEqual(draw(15).body);
    item.flags = FLAG.reduceMotion;
    expect(draw(7).body[0]).toBe(key);
    item.flags = 0;
    item.form = 'regular';
    item.speed = 0;
    expect(draw(7).body[0]).toBe(key);
    item.speed = 3;
    item.state = 'tell';
    expect(draw(7).body[0]).toBe(tell);
    for (const state of ['strike', 'recover', 'opening', 'charge', 'dying']) {
      item.state = state;
      expect(draw(7).body[0]).toBe(key);
    }
    item.state = undefined;
    item.deadAt = 7;
    expect(draw(7).body[0]).toBe(key);
    item.deadAt = undefined;
    drop(moving);
    expect(draw(7).body[0]).toBe(key);
  } finally { drop(moving); drop(standing); }
});

it('shows the Alpha Dire Wolf warning only during each live named elite tell', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const wolf = 'enemy_la2_alpha_dire_wolf', base = 'field-la2/' + wolf, tell = base + '_tell';
  const frame = pack.frames[base]!;
  const standing = { ...pack, frames: { [base]: frame } };
  const warning = { ...pack, frames: { [tell]: { ...frame, ax: 0.3, ay: 0.8 } } };
  const item = blankItem();
  Object.assign(item, { kind: 'enemy', look: wolf, form: 'namedElite', size: 0.38, facing: 1 });
  function draw(state?: string) {
    item.state = state;
    const calls: Parameters<WorldSink['picture']>[] = [];
    const rims: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
    layItem(item, { now: 20, add: () => undefined, picture: (...args) => { calls.push(args); },
      shapeOf: (...args) => { rims.push(args); } });
    const body = calls.at(-1)!;
    expect(rims[0]?.[0]).toBe(body[0]);
    expect(rims[0]?.slice(8, 10)).toEqual(body.slice(8, 10));
    return body[0];
  }
  hold(standing);
  try {
    expect(draw('tell')).toBe(base);
    hold(warning);
    expect(draw('tell')).toBe(tell);
    item.flags = FLAG.veteran;
    for (const state of ['strike', 'recover', undefined]) expect(draw(state)).toBe(base);
    expect(draw('tell')).toBe(tell);
    item.deadAt = 20;
    expect(draw('tell')).toBe(base);
  } finally { drop(warning); drop(standing); }
});

vi.mock('pixi.js', () => ({
  Assets: {
    load: async ({ src }: { src: string }) => ({ source: { label: src, pixels: decodePng(readFileSync(src.slice(src.indexOf('/') + 1))) } }),
    unload: async () => undefined,
  },
  Rectangle: class {},
  Texture: class {
    constructor(readonly options: { source: unknown }) {}
    get source() { return this.options.source; }
    destroy() {}
  },
}));

it('installs a real field cut, paints moving live items behind dedicated art, and releases it', async () => {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => {
    const pack = url.split('/')[0];
    const cuts = pack === 'la2' ? [
      [key, 'assets-src/field-la2/regular/' + look + '.png'],
      [lordKey, 'assets-src/field-la2/chiefs/' + lord + '.png'],
    ] : [['body-common/shadow', 'assets-src/body-common/shadow.png']];
    const frames: Record<string, unknown> = {};
    const sheets = cuts.map(([name, file], sheet) => {
      const bytes = readFileSync(file!);
      const { width: w, height: h } = decodePng(bytes);
      frames[name!] = { sheet, x: 0, y: 0, w, h, ax: 0.5, ay: pack === 'la2' ? 1 : 0.5, wL: w / 100, hL: h / 100 };
      return { file, width: w, height: h, bytes: bytes.length };
    });
    return Response.json({ pack, packer: 1, frames, sheets, parts: {}, looks: [] });
  });
  const door = install('', ['common', 'la2']);
  try {
    expect(lookFor('enemy', look, 'regular')).toBeNull();
    expect(await door.enter('LA2.1'), door.faults().join('; ')).toBe(true);
    expect(door.faults()).toEqual([]);
    expect(frame(key)).not.toBeNull();
    const item = blankItem();
    Object.assign(item, { kind: 'enemy', id: 7, look, form: 'regular', size: 0.24, x: 1, y: 2, facing: 1, speed: 3 });
    const draw = (now: number) => {
      const calls: Parameters<WorldSink['picture']>[] = [];
      const shapes: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
      expect(layItem(item, {
        now, add: () => { throw new Error('stand-in'); },
        picture: (...args) => { calls.push(args); }, shapeOf: (...args) => { shapes.push(args); },
      })).toBe(true);
      return { calls, shapes, body: calls.find(c => c[0] === 'field-la2/' + item.look)! };
    };
    const first = draw(0);
    expect(first.calls.map(c => c[0])).toEqual(['body-common/shadow', key]);
    expect(first.body.slice(8, 10)).toEqual([0.5, 1]);
    expect(draw(6).body).not.toEqual(first.body);
    item.facing = -1;
    expect(draw(0).body[3]).toBe(-first.body[3]);
    item.facing = 1;
    item.stateSince = 0; item.until = 20; item.state = 'tell';
    expect(draw(15).body[5]).toBeLessThan(0);
    item.state = 'strike';
    expect(draw(15).body[5]).toBeGreaterThan(0);
    item.flags = FLAG.stunned;
    expect(draw(10).body).toEqual(draw(15).body);
    item.flags = FLAG.flash;
    expect(draw(15).shapes[0]?.[0]).toBe(key);
    item.flags = 0; item.deadAt = 20;
    expect(draw(30).body[4]).toBeLessThan(draw(20).body[4]);
    expect(draw(200).calls).toEqual([]);
    for (const form of ['boss', 'namedElite', 'elite', 'helper', 'event', 'regular']) {
      expect(lookFor('enemy', look, form)).not.toBeNull();
    }
    Object.assign(item, { look: lord, form: 'boss', state: 'dying', size: 0.72, flags: FLAG.untargetable,
      deadAt: undefined, stateSince: 50, until: 230 });
    const fallen = draw(230).body;
    expect(fallen[0]).toBe(lordKey);
    expect(fallen[4]).toBeLessThan(draw(50).body[4]);
    item.state = undefined; item.deadAt = 230; item.flags = 0;
    expect(draw(230).body).toEqual(fallen);
    expect(draw(255).body[7]).toBeLessThan(fallen[7]);
    expect(draw(400).calls).toEqual([]);
    const dedicated = () => {};
    register('enemy', look, 'regular', dedicated);
    expect(lookFor('enemy', look, 'regular')).toBe(dedicated);
    unregister('enemy', look, 'regular');
    door.leave('LA2.1');
    expect(lookFor('enemy', look, 'regular')).toBeNull();
  } finally {
    unregister('enemy', look, 'regular');
    leave('la2'); leave(SHARED);
    vi.unstubAllGlobals();
  }
});
