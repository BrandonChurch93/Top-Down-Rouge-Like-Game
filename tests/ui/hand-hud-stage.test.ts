// 037, 057: the actual HUD behind a generated hand. No live selector; the
// generated header, cards and tools remain their own stages' samples here.
import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { makeCore, stepTo } from '../app/helpers';
import { momentData, partsData, stageData } from '../../src/app/hand-moment/data';
import { partsOf } from '../../src/app/hand-moment/parts';
import { stageOf } from '../../src/app/hand-moment/stage';
import { catalogue } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import type { HandCard, Slot, State } from '../../src/sim/contract/types';
import { factsOf } from '../../src/sim/weapons/recipes';
import { bindHud, clockText, coins, count, healthVars, named, rankPlaces, xpShare } from '../../src/ui/bind';
import { bind as carried } from '../../src/ui/binders/level_up';
import { fightsOf } from '../../src/ui/binders/boss_warning';
import { handParts, handRestStrip } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import { freshRunUi, runScreen } from '../../src/ui/flow';
import { loadLayout } from '../../src/ui/layouts';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { layoutWindow, pinnedRect, referenceSize, referenceWindow } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

const core = makeCore();
core.act('menu.title.ride');
stepTo(core, 'level_up');
const open = structuredClone(core.state()!);
const live = core.ui();
const family = 'sideways_phone';
const { width, height, pxPerPt } = referenceSize(family);
const lay = layoutWindow(referenceWindow(family, { width: width * pxPerPt, height: height * pxPerPt }));
const draw = (file: LayoutFile) => compose(file, lay, { overScene: true, deviceScale: pxPerPt, words, nameOf });
const folder = 'src/ui/laid/level_up/';
const files = readdirSync(folder).sort().map((n): LayoutFile => JSON.parse(readFileSync(folder + n, 'utf8')));
const standard = files.find(f => f.screen.endsWith('hand_standard') && f.text_scale === 1)!;
const slot = (e: LayoutElement) => /^(weapon|relic) slot \d+$/.test(e.name);
const row = (e: LayoutElement) => /^(weapon|relic) slot /.test(e.name);
const dimAt = (es: LayoutElement[]) => es.findIndex(e => e.dim === 'play');
const at = (es: LayoutElement[], name: string) => named(es, name)!;
const centre = (es: LayoutElement[]) => es.slice(1, dimAt(es)).filter(e => e.pin === 'top' && !e.hidden);

// Temporary G4 seam: actual HUD binding on just the folded HUD (including
// insertions), the carried play dim in isolation, and G4's two centre roads.
function bindGeneratedHud(es: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts, _flashing?: string) {
  const dim = dimAt(es);
  const lane = es.slice(1, dim + 1 + es.filter(row).length);
  bindHud(lane, state);
  carried([es[dim]!], { file, ui, state: null, screen: file.screen_id });
  const frame = ui.handMoment;
  const on = frame ? handParts(lane, frame.parts, false, frame) : handRestStrip(lane);
  es.splice(1, dim + es.filter(row).length, ...on);
}

// Read the G4 destination from its actual last flight and lit slot. No
// invention of the missing build strip and no insertion in the input.
function generatedHudTarget(es: LayoutElement[], _state: State, card: HandCard) {
  const on = handParts(es, { cards: [], tools: 1, swap: null, flight: 1, slotLit: true },
    false, { chosen: 0, before: [card] });
  const ring = on.find(e => e.name.endsWith(' slot lit'));
  const picture = on.find(e => e.name.endsWith(' in flight'));
  return ring && picture ? { about: ring.box, to: picture.box, pin: ring.pin } : null;
}

function bind(file: LayoutFile, state: State, ui: RunUiFacts = freshRunUi(), flashing?: string) {
  const es = structuredClone(file.elements);
  bindGeneratedHud(es, file, state, ui, flashing);
  return es;
}

function entrance(step: number, reduced = false): RunUiFacts {
  const data = momentData();
  const steps = ticksOf(reduced ? data.reduceMotionInputOpensS : data.inputOpensS);
  const now = { name: 'entrance' as const, step, steps, since: step };
  return { ...freshRunUi(), handMoment: { ...now, chosen: null, by: null, before: null,
    parts: partsOf(now, 3, reduced, partsData()), stage: stageOf(now, reduced, stageData()) } };
}

it('binds the open ride under all 24 hands without changing other stages or controls', () => {
  expect(open.run.overlay?.kind).toBe('hand');
  const before = structuredClone(open);
  expect(files).toHaveLength(24);
  for (const scale of [1, 1.25, 1.5]) expect(files.filter(f => f.text_scale === scale)).toHaveLength(8);
  for (const file of files) {
    const snapshot = structuredClone(file);
    const es = bind(file, open, live);
    const page = draw({ ...file, elements: es });
    const dim = dimAt(es);
    expect(es.filter(e => e.dim === 'play')).toHaveLength(1);
    expect(es[dim]!.light).toBe(live.handMoment?.parts.field ?? partsData().fieldLight);
    expect(es[0]).toEqual(snapshot.elements[0]);
    const after = (list: LayoutElement[]) => list.slice(dimAt(list) + 1).filter(e => !row(e));
    expect(after(es)).toEqual(after(snapshot.elements));
    expect(es.filter(slot)).toHaveLength(12);
    expect(es.filter(row).every(e => es.indexOf(e) > dim && (e.opacity ?? 1) === 1)).toBe(true);
    expect(named(es, 'build strip')).toBeNull();
    for (const e of snapshot.elements.filter((e, i) => (i > 0 && i < dimAt(snapshot.elements)) || slot(e))) {
      const bound = at(es, e.name);
      expect([bound.box, bound.pin]).toEqual([e.box, e.pin]);
      expect(es.indexOf(bound) < dim).toBe(!slot(e));
    }
    const readings = [
      ['health', healthVars(open.rider)], ['level', { run_level: open.xp.level }],
      ['gold', { gold: coins(open.gold.collected) }], ['kills', { kills: count(open.stats.kills) }],
    ] as const;
    for (const [name, vars] of readings) {
      expect(at(es, name).vars).toEqual(vars);
      expect(page.items.some(i => i.kind === 'text' && i.alpha > 0 && i.text === words('run.hud.' + name, vars))).toBe(true);
    }
    expect(at(es, 'experience bar fill').amount).toBe(open.xp.handQueue.length ? 1 : xpShare(open));
    expect(page.items.filter(i => i.kind !== 'text' && i.piece?.part === 'bar.xp.track')).toHaveLength(1);
    const controls = (p: typeof page) => p.controls.map(c => [c.id, c.enabled, c.drawn, c.hit]);
    expect(controls(page)).toEqual(controls(draw(file)));
    const pause = page.controls.find(c => c.id === 'pause')!;
    expect(pause.enabled).toBe(false);
    // stripWords centres Pause on the plates' row before pinning. Check the
    // raw box AND its drawn position against independently composed play.
    expect(at(es, 'Pause')).toMatchObject({ box: [745, 12, 48, 48], pin: 'top_right' });
    const tail = file.text_scale === 1 ? '' : '_t' + Math.round(file.text_scale * 100);
    const wave: LayoutFile = JSON.parse(readFileSync('src/ui/layouts/hud/hud_wave_sideways_phone' + tail + '.json', 'utf8'));
    expect(pause.drawn).toEqual(draw(wave).controls.find(c => c.id === 'pause')!.drawn);
    for (const plate of ['gold plate', 'kills plate']) {
      const [x, y, width, height] = at(wave.elements, plate).box!;
      const box = pinnedRect(lay, { x, y, width, height }, 'top_right');
      expect(pause.drawn.y + pause.drawn.height / 2).toBe(box.y + box.height / 2);
    }
    expect(page.controls.filter(c => c.id.startsWith('run.card.tool_'))).toHaveLength(4);
    const cards = es.filter(e => e.role === 'row' && e.name.startsWith('card '));
    expect(page.controls.filter(c => c.enabled && c.id.startsWith('card:')).map(c => c.id)).toEqual(cards.map((_, i) => 'card:' + i));
    expect(file).toEqual(snapshot);
  }
  expect(open).toEqual(before);
});

const held = (item: string, rank: number, form: Slot['form'] = 'base'): Slot => ({ item, rank, form, since: 0, own: {} });
function built() {
  const state = structuredClone(open);
  state.build.weapons = [held('greatsword', 5), held('knight_lance', 5, 'evolved')];
  state.build.relics = [held(factsOf('greatsword')!.relic, 2)];
  return state;
}

it('keeps small health positive, floors gold, fills queued XP and moves ready art off final slots', () => {
  const state = built();
  state.rider.hp = 0.35;
  state.rider.maxHp = 109.75;
  state.gold.collected = 399.99;
  state.stats.kills = 1264;
  state.xp.level = 17;
  state.xp.handQueue = [{ level: 18, cost: 10 }];
  const before = structuredClone(state);
  const es = bind(standard, state, entrance(0));
  expect(at(es, 'health').vars).toEqual({ hp: '1', max_hp: '109' });
  expect(at(es, 'health bar fill').amount).toBe(0.35 / 109.75);
  expect(at(es, 'level').vars).toEqual({ run_level: 17 });
  expect(at(es, 'gold').vars).toEqual({ gold: '399' });
  expect(at(es, 'kills').vars).toEqual({ kills: '1,264' });
  expect(at(es, 'experience bar fill').amount).toBe(1);
  expect(es.filter(e => row(e) && e.name.includes(' ready ') && !e.hidden).map(e => e.name))
    .toEqual(['weapon slot 1 ready frame', 'weapon slot 1 ready star']);
  expect(at(es, 'weapon slot 2').part).toBe('slot.hud.final');
  expect(at(es, 'weapon slot 2 art').picture).toContain('/' + factsOf('knight_lance')!.evolvedId + '.');
  expect(rankPlaces(at(es, 'weapon slot 2'))).toHaveLength(0);
  expect(rankPlaces(at(es, 'relic slot 1')).filter(p => p.state?.includes('filled'))).toHaveLength(2);
  expect(at(es, 'weapon slot 3').children).toBeUndefined();
  expect(state).toEqual(before);
});

it('uses the scheduled centre and field light and suppresses the resting timer', () => {
  for (const ui of [entrance(0), entrance(1), freshRunUi()] as RunUiFacts[]) {
    const es = bind(standard, open, ui);
    const light = ui.handMoment?.stage.centre ?? 0;
    expect(at(es, 'dim layer').light).toBe(ui.handMoment?.parts.field ?? partsData().fieldLight);
    expect(centre(es).map(e => e.opacity ?? 1)).toEqual(light ? [light, light, light] : []);
    const page = draw({ ...standard, elements: es });
    const clock = words('run.hud.clock', { clock: clockText(open.clock.wave) });
    expect(page.items.filter(i => i.kind === 'text' && i.text === clock).map(i => i.alpha)).toEqual(light ? [light] : []);
  }
});

it('shows the standing boss centre during entrance before hiding it at rest', async () => {
  const state = structuredClone(open);
  const body = state.enemies.find(e => !e.gone);
  state.boss = { fight: 0, card: fightsOf(state)[0]!.card, last: false, enemyId: body?.id ?? -1, stage: 'fight',
    warningUntil: 0, ring: null, open: false, openUntil: 0, own: {} };
  const route = runScreen({ ...state, run: { ...state.run, overlay: null } }, freshRunUi());
  expect(route.id).toBe('boss_bar');
  const file = await loadLayout(route.id, route.moment!, family, 100);
  const snapshot = structuredClone(file);
  const es = bind(standard, state, entrance(0));
  expect(centre(es).some(e => e.name === 'boss health bar'), 'standing boss centre missing').toBe(true);
  expect(at(es, 'boss health bar fill').amount).toBe(body ? body.hp / body.maxHp : 0);
  expect(centre(es).filter(e => e.name === 'clock')).toHaveLength(1);
  expect(centre(bind(standard, state))).toEqual([]);
  expect(file).toEqual(snapshot);
});

it('composes one gold pulse in the existing XP well only during the scheduled entrance', () => {
  const end = ticksOf(partsData().xpPulseS);
  const steps = [0, Math.floor(end / 2), end, end + 1];
  for (const reduced of [false, true]) {
    for (const step of steps) {
      const ui = entrance(step, reduced);
      const es = bind(standard, open, ui, 'on');
      const track = at(es, 'experience bar');
      const page = draw({ ...standard, elements: es });
      const pulse = ui.handMoment!.parts.xpPulse;
      const gold = page.items.filter(i => i.kind !== 'text' && i.piece?.part === 'bar.fill.gold' && i.well?.piece.part === 'bar.xp.track' && i.alpha > 0);
      const active = pulse !== null && pulse > 0;
      expect(gold.length, 'XP pulse absent from the scheduled well').toBe(active ? 1 : 0);
      expect(track.children!.filter(e => e.part === 'bar.fill.cyan')).toHaveLength(1);
      expect(es.filter(e => e.part === 'bar.xp.track')).toHaveLength(1);
    }
  }
});

it('keeps the XP well steady with Flashing reduced or off', () => {
  const end = ticksOf(partsData().xpPulseS);
  for (const mode of ['reduced', 'off']) {
    const track = (step: number) => at(bind(standard, open, entrance(step), mode), 'experience bar');
    const middle = track(Math.floor(end / 2));
    expect(middle).toEqual(track(0));
    expect(middle.children!.filter(e => e.part === 'bar.fill.gold').length, 'steady XP highlight missing').toBe(1);
    expect(track(end).children!.some(e => e.part === 'bar.fill.gold')).toBe(false);
  }
});

const choice = (kind: HandCard['kind'], item: string | null, isNew = true): HandCard =>
  ({ kind, item, rank: isNew ? 1 : 3, isNew, held: false, guaranteed: false });
const weapons = catalogue['Armoury and build IDs']!.order.filter(id => factsOf(id));
it('does not land a new weapon on an occupied or opposite-kind slot', () => {
  const state = structuredClone(open);
  state.build.weapons = weapons.slice(0, 6).map(id => held(id, 1));
  state.build.relics = [];
  expect(weapons.length).toBeGreaterThan(6);
  const es = bind(standard, state);
  expect(generatedHudTarget(es, state, choice('weapon', weapons[6]!))).toBeNull();
});

it('returns pinned slot and inset art destinations without drawing a second strip', () => {
  const state = built();
  state.build.weapons[0]!.rank = 2;
  const es = bind(standard, state);
  const before = structuredClone(es);
  const cases = [
    [choice('weapon', 'greatsword', false), 'weapon slot 1', 'weapon slot 1 art'],
    [choice('weapon', weapons.find(id => !state.build.weapons.some(s => s.item === id))!), 'weapon slot 3', null],
    [choice('relic', factsOf('greatsword')!.relic, false), 'relic slot 1', 'relic slot 1 art'],
    [choice('relic', factsOf('knight_lance')!.relic), 'relic slot 2', null],
  ] as const;
  for (const [card, name, art] of cases) {
    const s = at(es, name);
    const about = s.box!;
    const child = art && at(es, art).box!;
    const to = child ? child.map((v, i) => i < 2 ? v + about[i]! : v) : about;
    expect(generatedHudTarget(es, state, card), 'no generated slot target').toEqual({ about, to, pin: s.pin });
  }
  expect(es).toEqual(before);
});

it('keeps the fallback square centred and carries the track or figure pin', () => {
  const fallback = files.find(f => f.screen.endsWith('hand_fallback_only'))!;
  const es = bind(fallback, open);
  const before = structuredClone(es);
  for (const [kind, name] of [['heal', 'health bar'], ['gold', 'gold']] as const) {
    const e = at(es, name);
    const [x, y, w, h] = e.box!;
    const found = generatedHudTarget(es, open, choice(kind, null));
    expect(found?.about).toEqual(e.box);
    expect(found?.to).toEqual([x + (w - h) / 2, y, h, h]);
    expect(found?.pin, 'fallback landing lost its pin').toBe(e.pin);
  }
  expect(es).toEqual(before);
});
